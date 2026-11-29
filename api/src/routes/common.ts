import { z } from 'zod';
export const id = z.string().uuid();
export const text = z.string().trim().min(1).max(2000);
export const fail = (statusCode: number, message: string) => Object.assign(new Error(message), { statusCode });
export const audit = (db: any, u: any, entityType: string, entityId: string, action: string, details?: object) =>
  db.auditEvent.create({ data: { companyId: u.companyId, actorId: u.id, entityType, entityId, action, details } });
type Flag = 'canViewReceipts' | 'canRegisterSupply' | 'canTransferStock' | 'canAdjustStock';
/** Valida empresa e vínculo; funcionário só acessa a unidade atual. */
export async function unitAccess(db: any, u: any, unitId: string, flag?: Flag) {
  const unit = await db.unit.findFirst({ where: { id: unitId, companyId: u.companyId, active: true } });
  if (!unit) throw fail(404, 'Unidade não encontrada.');
  if (u.role === 'ADMIN') return unit;
  const link = await db.userUnit.findFirst({ where: { userId: u.id, unitId, active: true } });
  if (!link || (u.role === 'EMPLOYEE' && !link.isCurrent) || (u.role === 'SUPPLY' && flag && !link[flag]))
    throw fail(403, 'Sem permissão para esta ação na unidade.');
  return unit;
}
