import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthorizedContextOrNull, recordAuditLog } from '@/server/dal/auth-dal';
import {
  createRecurringCashflowRule,
  deleteRecurringRuleForUser,
  materializeRecurringForMonth
} from '@/server/dal/cashflow-dal';

const recurringActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('create'),
    type: z.enum(['income', 'expense']),
    nature: z.enum(['income', 'essential', 'lifestyle', 'leak']).default('essential'),
    category: z.string().trim().min(1).max(60),
    title: z.string().trim().min(1, 'Informe o título da conta fixa').max(140),
    amountBrl: z.coerce.number().positive('O valor deve ser maior que zero').max(999_999_999),
    dayOfMonth: z.coerce.number().int().min(1).max(31).default(5),
    applyToMonth: z
      .string()
      .regex(/^\d{4}-\d{2}$/)
      .optional()
  }),
  z.object({
    action: z.literal('materialize'),
    referenceMonth: z.string().regex(/^\d{4}-\d{2}$/, 'Mês inválido (use AAAA-MM)')
  })
]);

const deleteRuleSchema = z.object({
  id: z.coerce.number().int().positive()
});

export async function POST(request: Request) {
  const ctx = await getAuthorizedContextOrNull();
  if (!ctx) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  try {
    const raw = await request.json();
    const parsed = recurringActionSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Parâmetros inválidos para item recorrente.'
        },
        { status: 400 }
      );
    }

    if (parsed.data.action === 'materialize') {
      const count = await materializeRecurringForMonth(
        ctx.portfolioOwner.id,
        parsed.data.referenceMonth
      );
      await recordAuditLog({
        actorUserId: ctx.actor.id,
        targetUserId: ctx.portfolioOwner.id,
        action: 'CASHFLOW_RECURRING_MATERIALIZE',
        metadata: { referenceMonth: parsed.data.referenceMonth, insertedCount: count }
      });
      return NextResponse.json({ ok: true, insertedCount: count });
    }

    const ruleId = await createRecurringCashflowRule({
      userId: ctx.portfolioOwner.id,
      type: parsed.data.type,
      nature: parsed.data.type === 'income' ? 'income' : parsed.data.nature,
      category: parsed.data.category,
      title: parsed.data.title,
      amountBrl: parsed.data.amountBrl,
      dayOfMonth: parsed.data.dayOfMonth
    });

    if (parsed.data.applyToMonth) {
      await materializeRecurringForMonth(ctx.portfolioOwner.id, parsed.data.applyToMonth);
    }

    await recordAuditLog({
      actorUserId: ctx.actor.id,
      targetUserId: ctx.portfolioOwner.id,
      action: 'CASHFLOW_RECURRING_CREATE',
      metadata: { ruleId, type: parsed.data.type, category: parsed.data.category }
    });

    return NextResponse.json({ ok: true, id: ruleId }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Falha ao processar regra recorrente.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const ctx = await getAuthorizedContextOrNull();
  if (!ctx) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const parsed = deleteRuleSchema.safeParse({ id: searchParams.get('id') });
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', message: 'ID de item recorrente inválido.' },
        { status: 400 }
      );
    }

    const removed = await deleteRecurringRuleForUser(ctx.portfolioOwner.id, parsed.data.id);
    if (!removed) {
      return NextResponse.json(
        { error: 'NOT_FOUND', message: 'Regra recorrente não encontrada.' },
        { status: 404 }
      );
    }

    await recordAuditLog({
      actorUserId: ctx.actor.id,
      targetUserId: ctx.portfolioOwner.id,
      action: 'CASHFLOW_RECURRING_DELETE',
      metadata: { ruleId: parsed.data.id }
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Falha ao excluir regra recorrente.' },
      { status: 500 }
    );
  }
}
