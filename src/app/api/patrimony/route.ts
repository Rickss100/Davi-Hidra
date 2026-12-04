import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthorizedContextOrNull, recordAuditLog } from '@/server/dal/auth-dal';
import {
  deletePatrimonyItemForUser,
  getPatrimony360Overview,
  upsertPatrimonyItemForUser
} from '@/server/dal/patrimony-dal';

const upsertPatrimonySchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  itemType: z.enum([
    'imovel',
    'veiculo',
    'fgts_previdencia',
    'participacao',
    'reserva_fisica',
    'divida_avulsa',
    'outros'
  ]),
  name: z.string().trim().min(1, 'Informe o nome do bem ou passivo').max(140),
  acquisitionValueBrl: z.coerce.number().min(0).max(999_999_999_999).default(0),
  estimatedCurrentValueBrl: z.coerce.number().min(0).max(999_999_999_999).default(0),
  acquisitionDate: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Data inválida')
    .optional()
    .nullable(),
  monthlyMaintenanceCostBrl: z.coerce.number().min(0).max(999_999_999).default(0),
  hasFinancing: z.boolean().default(false),
  outstandingDebtBalanceBrl: z.coerce.number().min(0).max(999_999_999_999).default(0),
  monthlyInstallmentBrl: z.coerce.number().min(0).max(999_999_999).default(0),
  remainingInstallments: z.coerce.number().int().min(0).max(1200).default(0),
  annualInterestCetPercent: z.coerce.number().min(0).max(9999).optional().nullable(),
  syncToBudget: z.boolean().default(false),
  irpfDescription: z.string().trim().max(500).optional().nullable()
});

const deletePatrimonySchema = z.object({
  id: z.coerce.number().int().positive()
});

export async function GET() {
  const ctx = await getAuthorizedContextOrNull();
  if (!ctx) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  try {
    const overview = await getPatrimony360Overview(ctx.portfolioOwner.id);
    return NextResponse.json(overview);
  } catch {
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Não foi possível consolidar Bens & Direitos.' },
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
    const parsed = upsertPatrimonySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Dados patrimoniais inválidos.'
        },
        { status: 400 }
      );
    }

    const itemId = await upsertPatrimonyItemForUser(ctx.portfolioOwner.id, parsed.data);

    await recordAuditLog({
      actorUserId: ctx.actor.id,
      targetUserId: ctx.portfolioOwner.id,
      action: parsed.data.id ? 'PATRIMONY_ITEM_UPDATE' : 'PATRIMONY_ITEM_CREATE',
      metadata: {
        itemId,
        itemType: parsed.data.itemType,
        hasFinancing: parsed.data.hasFinancing,
        syncToBudget: parsed.data.syncToBudget
      }
    });

    return NextResponse.json({ ok: true, id: itemId }, { status: parsed.data.id ? 200 : 201 });
  } catch {
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Falha ao salvar item em Bens & Direitos.' },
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
    const parsed = deletePatrimonySchema.safeParse({ id: searchParams.get('id') });
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', message: 'ID patrimonial inválido.' },
        { status: 400 }
      );
    }

    const removed = await deletePatrimonyItemForUser(ctx.portfolioOwner.id, parsed.data.id);
    if (!removed) {
      return NextResponse.json(
        { error: 'NOT_FOUND', message: 'Item patrimonial não encontrado.' },
        { status: 404 }
      );
    }

    await recordAuditLog({
      actorUserId: ctx.actor.id,
      targetUserId: ctx.portfolioOwner.id,
      action: 'PATRIMONY_ITEM_DELETE',
      metadata: { itemId: parsed.data.id }
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Falha ao excluir item patrimonial.' },
      { status: 500 }
    );
  }
}
