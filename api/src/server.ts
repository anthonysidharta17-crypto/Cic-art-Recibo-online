import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import sensible from '@fastify/sensible';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { adminRoutes } from './routes/admin.js';
import { operationRoutes } from './routes/operations.js';
import { unitAccess } from './routes/common.js';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';

const env = z.object({
  NODE_ENV: z.enum(['development','test','production']).default('development'),
  PORT: z.coerce.number().default(3333), HOST: z.string().default('0.0.0.0'),
  DATABASE_URL: z.string().min(1), JWT_SECRET: z.string().min(32),
  CORS_ORIGIN: z.string().default('http://localhost:5173')
}).parse(process.env);
const prisma = new PrismaClient();
const app = Fastify({ logger: true, bodyLimit: 5 * 1024 * 1024, trustProxy: env.NODE_ENV === 'production' });

await app.register(helmet);
await app.register(cors, { origin: env.CORS_ORIGIN.split(',').map(v => v.trim()), credentials: true, methods: ['GET','HEAD','POST','PUT','PATCH'] });
await app.register(sensible);
await app.register(rateLimit, { max: 100, timeWindow: '1 minute' });
await app.register(jwt, { secret: env.JWT_SECRET, sign: { expiresIn: '15m' } });

app.decorate('authenticate', async function (request: any, reply: any) {
  try {
    await request.jwtVerify();
    const user = await prisma.user.findFirst({ where: { id: request.user.sub, active: true }, select: { id:true, companyId:true, role:true, name:true } });
    if (!user) return reply.unauthorized('Sessão inválida ou usuário inativo.');
    const session = request.user.sid ? await prisma.session.findFirst({ where: { id: request.user.sid, userId: user.id, revokedAt: null, expiresAt: { gt: new Date() } } }) : null;
    if (!session) return reply.unauthorized('Sessão encerrada ou expirada.');
    request.authUser = user;
  } catch { return reply.unauthorized('Autenticação necessária.'); }
});
app.decorate('requireAdmin', async function (request: any, reply: any) {
  await (app as any).authenticate(request, reply);
  if (request.authUser?.role !== 'ADMIN') return reply.forbidden('Acesso exclusivo do administrador.');
});

app.setErrorHandler((error: any, _request, reply) => {
  app.log.error(error);
  const status = error instanceof z.ZodError ? 400 : error.code === 'P2002' ? 409 : error.statusCode ?? 500;
  reply.code(status).send({ error: status >= 500 ? 'Erro interno do servidor.' : error instanceof z.ZodError ? 'Dados inválidos.' : error.code === 'P2002' ? 'Registro duplicado.' : error.message });
});
app.get('/health', async () => ({ status: 'ok', service: 'cic-art-api', timestamp: new Date().toISOString() }));

app.post('/auth/login', { config: { rateLimit: { max: 8, timeWindow: '15 minutes' } } }, async (request, reply) => {
  const input = z.object({ companyId: z.string().uuid(), email: z.string().email(), password: z.string().min(1) }).safeParse(request.body);
  if (!input.success) return reply.badRequest('Informe empresa, e-mail e senha válidos.');
  const user = await prisma.user.findUnique({ where: { companyId_email: { companyId: input.data.companyId, email: input.data.email.toLowerCase() } } });
  if (!user || !user.active || !(await bcrypt.compare(input.data.password, user.passwordHash))) return reply.unauthorized('E-mail ou senha incorretos.');
  const sessionSecret = randomBytes(32).toString('hex');
  const tokenHash = createHash('sha256').update(sessionSecret).digest('hex');
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const session = await prisma.session.create({ data: { userId: user.id, tokenHash, expiresAt } });
  const accessToken = app.jwt.sign({ sub: user.id, companyId: user.companyId, role: user.role, sid: session.id });
  return { accessToken, expiresAt, user: { id:user.id, name:user.name, role:user.role, companyId:user.companyId } };
});

app.post('/auth/logout', { preHandler: (app as any).authenticate }, async (request: any) => {
  const sid = request.user.sid;
  if (sid) await prisma.session.updateMany({ where: { id: sid, userId: request.authUser.id, revokedAt: null }, data: { revokedAt: new Date() } });
  return { ok: true };
});

app.get('/auth/me', { preHandler: (app as any).authenticate }, async (request: any) => ({ user: request.authUser }));

app.get('/units', { preHandler: (app as any).authenticate }, async (request: any) => {
  const where = request.authUser.role === 'ADMIN'
    ? { companyId: request.authUser.companyId, active: true }
    : { companyId: request.authUser.companyId, active: true, memberships: { some: { userId: request.authUser.id, active: true } } };
  return prisma.unit.findMany({ where, select: { id:true, name:true, companyId:true, requiresSignature:true }, orderBy: { name:'asc' } });
});

app.get('/stock/:unitId', { preHandler: (app as any).authenticate }, async (request: any, reply) => {
  const { unitId } = z.object({ unitId:z.string().uuid() }).parse(request.params);
  if (request.authUser.role === 'EMPLOYEE') return reply.forbidden('Sem acesso ao estoque.');
  await unitAccess(prisma, request.authUser, unitId, 'canViewReceipts');
  return prisma.stockBalance.findMany({ where: { unitId, product: { active:true } }, select: { quantity:true, product: { select: { id:true, name:true, unitOfMeasure:true } } }, orderBy: { product: { name:'asc' } } });
});

adminRoutes(app, prisma);
operationRoutes(app, prisma);

app.addHook('onClose', async () => { await prisma.$disconnect(); });

try { await app.listen({ port: env.PORT, host: env.HOST }); }
catch (error) { app.log.error(error); process.exit(1); }
