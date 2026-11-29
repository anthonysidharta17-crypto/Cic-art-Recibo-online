import type { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { id, text, fail, audit, unitAccess } from './common.js';

export function operationRoutes(app: any, db: PrismaClient) {
  const pre = { preHandler: app.authenticate };
  const include = { items: true, vehicle: true };
  const qty = z.number().positive().max(1_000_000).multipleOf(0.001);

  app.post('/receipts', pre, async (r: any) => {
    const u = r.authUser;
    if (u.role === 'SUPPLY') throw fail(403, 'Este perfil apenas consulta recibos.');
    const { items, ...d } = z.object({ clientUuid: id, unitId: id, vehicleId: id, osNumber: text, description: text, signedPaper: z.boolean().default(false),
      deviceCreatedAt: z.coerce.date().optional(), items: z.array(z.object({ description: text, quantity: qty })).max(100).default([]) }).parse(r.body);
    const old = await db.receipt.findUnique({ where: { clientUuid: d.clientUuid }, include });
    if (old) { if (old.authorId !== u.id) throw fail(409, 'Identificador já utilizado.'); return old; }
    const unit = await unitAccess(db, u, d.unitId);
    if (!await db.vehicle.findFirst({ where: { id: d.vehicleId, unitId: unit.id, active: true } })) throw fail(400, 'Veículo não pertence à unidade.');
    if (unit.requiresSignature && !d.signedPaper) throw fail(400, 'Esta unidade exige papel assinado.');
    return db.$transaction(async tx => {
      const row = await tx.receipt.create({ data: { ...d, companyId: u.companyId, unitNameSnapshot: unit.name, authorId: u.id, status: 'PENDING_PHOTO', items: { create: items } }, include });
      await audit(tx, u, 'Receipt', row.id, 'CREATE'); return row;
    });
  });

  const page = z.object({ search: z.string().trim().optional(), skip: z.coerce.number().int().min(0).default(0) });
  const list = (where: object, q: unknown) => { const { search, skip } = page.parse(q);
    return db.receipt.findMany({ where: { ...where, ...(search ? { OR: [{ osNumber: { contains: search, mode: 'insensitive' as const } }, { vehicle: { prefix: { contains: search, mode: 'insensitive' as const } } }] } : {}) }, include, orderBy: { serverCreatedAt: 'desc' }, take: 50, skip }); };
  app.get('/receipts/mine', pre, (r: any) => list({ authorId: r.authUser.id, companyId: r.authUser.companyId }, r.query));
  app.get('/units/:id/receipts', pre, async (r: any) => { const unitId = id.parse(r.params.id);
    await unitAccess(db, r.authUser, unitId, 'canViewReceipts'); return list({ unitId }, r.query); });

  app.patch('/receipts/:id/status', pre, async (r: any) => {
    const u = r.authUser; if (u.role !== 'ADMIN') throw fail(403, 'Acesso exclusivo do administrador.');
    const key = id.parse(r.params.id);
    const { status, reason } = z.object({ status: z.enum(['RETURNED', 'CLEARED', 'OPEN', 'CANCELED']), reason: text.optional() }).parse(r.body);
    const old = await db.receipt.findFirst({ where: { id: key, companyId: u.companyId }, include: { photos: true } });
    if (!old) throw fail(404, 'Recibo não encontrado.');
    if (status === 'RETURNED' && !reason) throw fail(400, 'Informe o motivo da devolução.');
    if (status === 'CLEARED' && (old.status !== 'OPEN' || !old.photos.length)) throw fail(409, 'Baixa exige recibo aberto e com foto.');
    if (status === 'OPEN' && !old.photos.length) throw fail(409, 'Recibo sem foto não pode ser aberto.');
    return db.$transaction(async tx => {
      const row = await tx.receipt.update({ where: { id: key }, data: { status, returnedReason: status === 'RETURNED' ? reason : null,
        clearedAt: status === 'CLEARED' ? new Date() : null, clearedById: status === 'CLEARED' ? u.id : null } });
      await audit(tx, u, 'Receipt', key, status, { from: old.status, reason }); return row;
    });
  });

  app.post('/shortages', pre, async (r: any) => {
    const u = r.authUser;
    const d = z.object({ clientUuid: id, unitId: id, productId: id, quantity: qty, note: text.optional() }).parse(r.body);
    await unitAccess(db, u, d.unitId);
    const old = await db.shortageRequest.findUnique({ where: { clientUuid: d.clientUuid } });
    if (old) { if (old.authorId !== u.id) throw fail(409, 'Identificador já utilizado.'); return old; }
    if (!await db.product.findFirst({ where: { id: d.productId, companyId: u.companyId, active: true } })) throw fail(400, 'Produto inválido.');
    const row = await db.shortageRequest.create({ data: { ...d, authorId: u.id } });
    await audit(db, u, 'Shortage', row.id, 'CREATE'); return row;
  });
  app.get('/units/:id/shortages', pre, async (r: any) => { const unitId = id.parse(r.params.id); await unitAccess(db, r.authUser, unitId);
    return db.shortageRequest.findMany({ where: { unitId, ...(r.authUser.role === 'EMPLOYEE' ? { authorId: r.authUser.id } : {}) }, include: { product: true }, orderBy: { createdAt: 'desc' }, take: 100 }); });
  app.patch('/shortages/:id', pre, async (r: any) => {
    const u = r.authUser; if (u.role === 'EMPLOYEE') throw fail(403, 'Sem permissão.');
    const key = id.parse(r.params.id);
    const d = z.object({ status: z.enum(['CHECKED', 'PREPARING', 'SENT', 'DELIVERED', 'DENIED']), checkedQuantity: z.number().min(0).optional() }).parse(r.body);
    const old = await db.shortageRequest.findUnique({ where: { id: key } });
    if (!old) throw fail(404, 'Pedido não encontrado.');
    await unitAccess(db, u, old.unitId, 'canRegisterSupply');
    const row = await db.shortageRequest.update({ where: { id: key }, data: d });
    await audit(db, u, 'Shortage', key, d.status, { from: old.status }); return row;
  });

  app.post('/stock/movements', pre, async (r: any) => {
    const u = r.authUser; if (u.role === 'EMPLOYEE') throw fail(403, 'Sem permissão.');
    const d = z.object({ idempotencyKey: id, type: z.enum(['EXTERNAL_ENTRY', 'TRANSFER', 'ADJUSTMENT']), unitId: id, originUnitId: id.optional(), productId: id,
      quantity: z.number().min(-1_000_000).max(1_000_000).multipleOf(0.001).refine(n => n !== 0), note: text.optional() }).parse(r.body);
    const transfer = d.type === 'TRANSFER';
    if (d.type !== 'ADJUSTMENT' && d.quantity < 0) throw fail(400, 'Quantidade deve ser positiva.');
    if (d.type === 'ADJUSTMENT' && !d.note) throw fail(400, 'Ajuste exige observação.');
    if (transfer && (!d.originUnitId || d.originUnitId === d.unitId)) throw fail(400, 'Informe uma origem diferente do destino.');
    const flag = transfer ? 'canTransferStock' : d.type === 'ADJUSTMENT' ? 'canAdjustStock' : 'canRegisterSupply';
    await unitAccess(db, u, d.unitId, flag);
    if (transfer) await unitAccess(db, u, d.originUnitId!, flag);
    if (!await db.product.findFirst({ where: { id: d.productId, companyId: u.companyId, active: true } })) throw fail(400, 'Produto inválido.');
    const key = d.idempotencyKey + (transfer ? ':in' : '');
    const old = await db.stockMovement.findUnique({ where: { idempotencyKey: key } });
    if (old) { if (old.authorId !== u.id) throw fail(409, 'Identificador já utilizado.'); return old; }
    return db.$transaction(async tx => {
      const move = async (unitId: string, delta: number, type: any, idempotencyKey: string) => {
        const where = { unitId_productId: { unitId, productId: d.productId } };
        if (delta > 0) await tx.stockBalance.upsert({ where, create: { unitId, productId: d.productId, quantity: delta }, update: { quantity: { increment: delta } } });
        else if (!(await tx.stockBalance.updateMany({ where: { unitId, productId: d.productId, quantity: { gte: -delta } }, data: { quantity: { increment: delta } } })).count) throw fail(409, 'Saldo insuficiente.');
        return tx.stockMovement.create({ data: { unitId, productId: d.productId, authorId: u.id, type, idempotencyKey, note: d.note, originUnitId: d.originUnitId,
          quantity: type === 'ADJUSTMENT' ? delta : Math.abs(delta) } });
      };
      if (transfer) await move(d.originUnitId!, -d.quantity, 'TRANSFER_OUT', d.idempotencyKey + ':out');
      const row = await move(d.unitId, d.quantity, transfer ? 'TRANSFER_IN' : d.type, key);
      await audit(tx, u, 'StockMovement', row.id, d.type); return row;
    });
  });
  app.get('/units/:id/movements', pre, async (r: any) => { const unitId = id.parse(r.params.id);
    if (r.authUser.role === 'EMPLOYEE') throw fail(403, 'Sem permissão.');
    await unitAccess(db, r.authUser, unitId);
    return db.stockMovement.findMany({ where: { unitId }, include: { product: true, author: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, take: 100 }); });
}
