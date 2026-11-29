import type { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { id, text, fail, audit, unitAccess } from './common.js';

export function adminRoutes(app: any, db: PrismaClient) {
  const pre = { preHandler: [app.authenticate, async (r: any) => { if (r.authUser.role !== 'ADMIN') throw fail(403, 'Acesso exclusivo do administrador.'); }] };
  const userView = { id: true, name: true, email: true, role: true, active: true, memberships: true };
  const own = async (model: 'unit' | 'user' | 'product', key: string, u: any) => {
    if (!await (db[model] as any).findFirst({ where: { id: key, companyId: u.companyId } })) throw fail(404, 'Registro não encontrado.');
  };
  const save = async (r: any, type: string, op: Promise<any>) => {
    const row = await op; await audit(db, r.authUser, type, row.id, r.method); return row;
  };

  app.get('/company', pre, (r: any) => db.company.findUnique({ where: { id: r.authUser.companyId } }));
  app.patch('/company', pre, (r: any) => save(r, 'Company', db.company.update({ where: { id: r.authUser.companyId },
    data: z.object({ name: text.optional(), document: text.optional() }).parse(r.body) })));

  const unit = z.object({ name: text, requiresSignature: z.boolean().optional() });
  app.post('/units', pre, (r: any) => save(r, 'Unit', db.unit.create({ data: { ...unit.parse(r.body), companyId: r.authUser.companyId } })));
  app.patch('/units/:id', pre, async (r: any) => { const key = id.parse(r.params.id); await own('unit', key, r.authUser);
    return save(r, 'Unit', db.unit.update({ where: { id: key }, data: unit.partial().extend({ active: z.boolean().optional() }).parse(r.body) })); });

  const product = z.object({ name: text, unitOfMeasure: text });
  app.get('/products', { preHandler: app.authenticate }, (r: any) => db.product.findMany({ where: { companyId: r.authUser.companyId, active: true }, orderBy: { name: 'asc' } }));
  app.post('/products', pre, (r: any) => save(r, 'Product', db.product.create({ data: { ...product.parse(r.body), companyId: r.authUser.companyId } })));
  app.patch('/products/:id', pre, async (r: any) => { const key = id.parse(r.params.id); await own('product', key, r.authUser);
    return save(r, 'Product', db.product.update({ where: { id: key }, data: product.partial().extend({ active: z.boolean().optional() }).parse(r.body) })); });

  app.get('/units/:id/vehicles', { preHandler: app.authenticate }, async (r: any) => { const unitId = id.parse(r.params.id);
    await unitAccess(db, r.authUser, unitId); return db.vehicle.findMany({ where: { unitId, active: true }, orderBy: { prefix: 'asc' } }); });
  app.post('/units/:id/vehicles', pre, async (r: any) => { const unitId = id.parse(r.params.id); await own('unit', unitId, r.authUser);
    return save(r, 'Vehicle', db.vehicle.create({ data: { ...z.object({ prefix: text, description: text.optional() }).parse(r.body), unitId } })); });

  const password = z.string().min(12).max(72);
  app.get('/users', pre, (r: any) => db.user.findMany({ where: { companyId: r.authUser.companyId }, select: userView, orderBy: { name: 'asc' } }));
  app.post('/users', pre, (r: any) => {
    const { password: p, email, ...d } = z.object({ name: text, email: z.string().email(), role: z.enum(['ADMIN', 'EMPLOYEE', 'SUPPLY']), password }).parse(r.body);
    return save(r, 'User', bcrypt.hash(p, 12).then(passwordHash => db.user.create({ data: { ...d, email: email.toLowerCase(), passwordHash, companyId: r.authUser.companyId }, select: userView })));
  });
  app.patch('/users/:id', pre, async (r: any) => { const key = id.parse(r.params.id); await own('user', key, r.authUser);
    const { password: p, ...d } = z.object({ name: text.optional(), active: z.boolean().optional(), password: password.optional() }).parse(r.body);
    if (key === r.authUser.id && d.active === false) throw fail(400, 'Você não pode desativar a si mesmo.');
    const passwordHash = p ? await bcrypt.hash(p, 12) : undefined;
    if (p || d.active === false) await db.session.updateMany({ where: { userId: key, revokedAt: null }, data: { revokedAt: new Date() } });
    return save(r, 'User', db.user.update({ where: { id: key }, data: { ...d, passwordHash }, select: userView })); });

  app.put('/users/:id/units/:unitId', pre, async (r: any) => {
    const userId = id.parse(r.params.id), unitId = id.parse(r.params.unitId);
    await own('user', userId, r.authUser); await own('unit', unitId, r.authUser);
    const flag = z.boolean().default(false);
    const d = z.object({ active: z.boolean().default(true), canViewReceipts: flag, canRegisterSupply: flag, canTransferStock: flag, canAdjustStock: flag }).parse(r.body ?? {});
    const target = await db.user.findUniqueOrThrow({ where: { id: userId } });
    const employee = target.role === 'EMPLOYEE';
    const data = employee ? { active: d.active, isCurrent: d.active, canViewReceipts: false, canRegisterSupply: false, canTransferStock: false, canAdjustStock: false } : d;
    return save(r, 'UserUnit', db.$transaction(async tx => {
      if (employee && d.active) await tx.userUnit.updateMany({ where: { userId }, data: { active: false, isCurrent: false } });
      return tx.userUnit.upsert({ where: { userId_unitId: { userId, unitId } }, update: data, create: { ...data, userId, unitId } });
    }));
  });
}
