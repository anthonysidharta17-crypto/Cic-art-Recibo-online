# CIC Art API — fundação técnica

API REST inicial em Fastify + TypeScript, PostgreSQL + Prisma. Inclui autenticação inicial, sessão revogável registrada no banco, limitação de tentativas, cabeçalhos de segurança, consulta de unidades e leitura de estoque com verificação de vínculo.

## Desenvolvimento local
1. Copie `api/.env.example` para `api/.env` e ajuste `DATABASE_URL` e `JWT_SECRET`.
2. Inicie PostgreSQL.
3. `cd api && npm install`
4. `npx prisma generate && npx prisma migrate dev --name initial`
5. Configure `SEED_COMPANY_NAME`, `SEED_ADMIN_EMAIL` e `SEED_ADMIN_PASSWORD` (mínimo 12 caracteres) e execute `npm run db:seed`.
6. `npm run dev` — API em `http://localhost:3333`; verificação em `/health`.

## Docker
Na raiz, crie `.env` com `POSTGRES_PASSWORD` e `JWT_SECRET` (segredo aleatório forte) e execute `docker compose up --build -d`. Antes do primeiro uso, aplique migrações e crie o administrador conforme o procedimento de seed.

## Importante
Esta é a fundação da API, não um backend pronto para produção. Ainda faltam rotas completas de cadastro/edição, recibos e fotos, upload privado S3, sincronização offline/idempotência operacional, auditoria automática em todas as mutações, política de 48 horas, cobrança e testes de integração. Nunca publique `.env` nem credenciais no GitHub. Não existe administrador/senha padrão embutido.
