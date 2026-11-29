# Arquitetura proposta

## Visão geral
- Frontend: React + TypeScript + Vite.
- Web/iPhone: PWA, cache do shell e recursos estáticos.
- Android: Capacitor 8 empacotando a aplicação web.
- Windows: Electron empacotando a mesma aplicação web.
- Backend: API HTTPS independente, banco relacional e armazenamento privado de objetos para fotos.
- Banco: PostgreSQL é a proposta inicial; validar custo operacional, backups e hospedagem antes de contratar.
- Fotos: bucket privado, URLs temporárias assinadas emitidas após autorização da API.

A hospedagem estática (por exemplo, GitHub Pages) serve somente os arquivos do frontend. Ela não é o servidor da API nem o banco de dados.

## Segurança obrigatória
- Toda autorização validada no servidor; o frontend apenas adapta a experiência.
- Escopo de unidade e propriedade do recibo aplicados em cada consulta e mutação.
- Respostas para funcionário/estoque não incluem campos de preço, subtotal ou total.
- Hash de senha com algoritmo moderno apropriado (Argon2id recomendado), nunca criptografia reversível.
- Sessões revogáveis, expiração, limite de tentativas, HTTPS e logs de auditoria.
- Fotos privadas; validar tipo/tamanho e autorização em cada acesso.
- Segredos, credenciais e chave de assinatura nunca entram no Git.
- Backup automático e teste periódico de restauração.

## Domínio sugerido
Entidades: companies, units, users, vehicles, services, materials, service_materials, receipts, receipt_services, receipt_materials, receipt_photos, inventory_balances, inventory_movements, equipment, equipment_events, billing_batches, billing_batch_receipts, audit_events, sync_devices.

Dinheiro deve ser armazenado em centavos inteiros ou tipo decimal exato, nunca ponto flutuante. Preço e descrição do serviço devem ser fotografados no momento do lançamento (snapshot), preservando preço antigo em recibos históricos. Serviços mantidos durante edição conservam o preço original.

## Idempotência e sincronização
- UUID local por recibo.
- Endpoint de sincronização aceita chave idempotente e registra processamento.
- Foto e saída de estoque vinculadas ao UUID e à operação, sem repetir efeito em reenvio.
- Conflitos com baixa/devolução retornam conflito explícito; nunca sobrescrever silenciosamente.
- Fila local IndexedDB com estados, tentativas, erro legível e reenvio manual.
- Sincronização do lançamento de material ocorre mesmo se o recibo ainda não tiver sido enviado à administração, conforme regra-base.
- Data do aparelho e data de recebimento do servidor armazenadas separadamente.

## Desktop e dispositivos
- Capacitor para Android com plugins nativos quando necessário (câmera, notificações, armazenamento seguro).
- Electron para Windows; assinar instalador e planejar atualização automática segura.
- PWA/Safari para iPhone. Não prometer paridade nativa sem testar câmera, instalação, notificações e limites de execução em segundo plano no iOS.
- A assinatura do APK deve ser fixa e guardada em GitHub Secrets; sem a mesma chave não há atualização in-place garantida.


## API (fundação 0.4.1)
A pasta `api/` contém serviço Fastify + TypeScript, Prisma/PostgreSQL, autenticação JWT curta com sessão persistida/revogável e autorização inicial por empresa/unidade. `docker-compose.yml` sobe API e PostgreSQL para desenvolvimento/homologação local. O workflow do GitHub Actions compila web e API. O armazenamento de fotos deve ser S3 compatível privado; não salvar imagens em pasta pública do frontend.
