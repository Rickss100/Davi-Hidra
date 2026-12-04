import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthorizedContextOrNull, recordAuditLog } from '@/server/dal/auth-dal';
import {
  createCashflowEntry,
  deleteCashflowEntryForUser,
  getCashflowDashboard,
  getCurrentYearMonth,
  upsertQuickCashBalance
} from '@/server/dal/cashflow-dal';

const createEntrySchema = z.object({
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida (use AAAA-MM-DD)'),
  type: z.enum(['income', 'expense']),
  nature: z.enum(['income', 'essential', 'lifestyle', 'leak']).default('essential'),
  category: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1, 'Informe uma descrição').max(140),
  amountBrl: z.coerce.number().positive('O valor deve ser maior que zero').max(999_999_999),
  notes: z.string().trim().max(300).optional().nullable()
});

const quickCashSchema = z.object({
  quickCashBalanceBrl: z.coerce.number().min(0).max(999_999_999),
  quickCashNotes: z.string().trim().max(200).optional().nullable()
});

const deleteEntrySchema = z.object({
  id: z.coerce.number().int().positive()
});

export async function GET(request: Request) {
  const ctx = await getAuthorizedContextOrNull();
  if (!ctx) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const monthParam = searchParams.get('month') || getCurrentYearMonth();
    const dashboard = await getCashflowDashboard(ctx.portfolioOwner.id, monthParam);
    return NextResponse.json(dashboard);
  } catch {
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Não foi possível carregar os dados do orçamento.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const ctx = await getAuthorizedContextOrNull();
  if (!ctx) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  try {
    const raw = await request.json();
    const parsed = createEntrySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Dados de lançamento inválidos.'
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const referenceMonth = data.entryDate.slice(0, 7);
    const entryId = await createCashflowEntry({
      userId: ctx.portfolioOwner.id,
      referenceMonth,
      entryDate: data.entryDate,
      type: data.type,
      nature: data.type === 'income' ? 'income' : data.nature,
      category: data.category,
      title: data.title,
      amountBrl: data.amountBrl,
      notes: data.notes ?? null
    });

    await recordAuditLog({
      actorUserId: ctx.actor.id,
      targetUserId: ctx.portfolioOwner.id,
      action: 'CASHFLOW_ENTRY_CREATE',
      metadata: { entryId, referenceMonth, type: data.type, category: data.category }
    });

    return NextResponse.json({ ok: true, id: entryId }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Falha ao salvar lançamento no orçamento.' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const ctx = await getAuthorizedContextOrNull();
  if (!ctx) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  try {
    const raw = await request.json();
    const parsed = quickCashSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Saldo de caixa rápido inválido.'
        },
        { status: 400 }
      );
    }

    await upsertQuickCashBalance({
      userId: ctx.portfolioOwner.id,
      quickCashBalanceBrl: parsed.data.quickCashBalanceBrl,
      quickCashNotes: parsed.data.quickCashNotes ?? null
    });

    await recordAuditLog({
      actorUserId: ctx.actor.id,
      targetUserId: ctx.portfolioOwner.id,
      action: 'QUICK_CASH_UPDATE',
      metadata: { updated: true }
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Falha ao atualizar o Caixa Rápido.' },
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
    const parsed = deleteEntrySchema.safeParse({ id: searchParams.get('id') });
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', message: 'ID de lançamento inválido.' },
        { status: 400 }
      );
    }

    const removed = await deleteCashflowEntryForUser(ctx.portfolioOwner.id, parsed.data.id);
    if (!removed) {
      return NextResponse.json(
        { error: 'NOT_FOUND', message: 'Lançamento não encontrado.' },
        { status: 404 }
      );
    }

    await recordAuditLog({
      actorUserId: ctx.actor.id,
      targetUserId: ctx.portfolioOwner.id,
      action: 'CASHFLOW_ENTRY_DELETE',
      metadata: { entryId: parsed.data.id }
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Falha ao remover lançamento.' },
      { status: 500 }
    );
  }
}
