import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

async function main() {
  const companyName = process.env.SEED_COMPANY_NAME;
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!companyName || !adminEmail || !adminPassword || adminPassword.length < 12) {
    throw new Error('Defina SEED_COMPANY_NAME, SEED_ADMIN_EMAIL e SEED_ADMIN_PASSWORD (mínimo 12 caracteres) antes de executar o seed.');
  }
  const company = await prisma.company.upsert({ where: { id: '00000000-0000-4000-8000-000000000001' }, update: { name: companyName }, create: { id: '00000000-0000-4000-8000-000000000001', name: companyName } });
  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await prisma.user.upsert({ where: { companyId_email: { companyId: company.id, email: adminEmail } }, update: { name:'Administrador', passwordHash, role:Role.ADMIN, active:true }, create: { companyId:company.id, name:'Administrador', email:adminEmail, passwordHash, role:Role.ADMIN } });
  console.log('Empresa e administrador inicial preparados.');
}
main().finally(async () => prisma.$disconnect());
