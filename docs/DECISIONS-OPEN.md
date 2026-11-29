# Decisões pendentes — confirmação do responsável

O documento-base marca os itens abaixo como proposta. Não converter em regra definitiva sem confirmação:
1. Login individual por pessoa.
2. Preço padrão com exceção por unidade.
3. Definir se o responsável pelo fornecimento poderá registrar entradas, transferências e ajustes; o vínculo com várias unidades e a consulta de saldos por unidade estão confirmados, mas cada permissão de movimentação deve ser habilitada pelo administrador.
4. Funcionário consultar saldo da própria unidade (somente leitura).
6. Recibo devolvido reabrir edição mesmo após 48 horas.
7. Aceitar lançamento que deixe estoque negativo e alertar administrador/estoque.
8. Regras exatas de fechamento e reabertura de cobrança.
9. Lista inicial de unidades, veículos, serviços, preços, materiais e utensílios.

## Regras confirmadas nesta revisão
- O perfil será chamado **Responsável pelo fornecimento**, não Estoquista. O administrador cadastra a pessoa e decide suas unidades e permissões.
- O funcionário vê “Meus recibos” e “Histórico da unidade” separadamente. O histórico coletivo é da unidade atual; cada recibo preserva a unidade em que foi criado.
- O histórico da unidade pode ser pesquisado pelo número da O.S. ou prefixo do veículo e começa pelos lançamentos mais recentes.
- O responsável pelo fornecimento pode estar vinculado a várias unidades ao mesmo tempo; o administrador escolhe os vínculos e permissões.
- O funcionário pode solicitar materiais em falta; o pedido aparece para administrador e responsáveis autorizados, agrupado por unidade. Solicitação não altera estoque.
- O painel de faltas compara quantidade solicitada com saldo registrado, para conferência física.
- Administrador e responsável podem registrar fornecimentos conforme as permissões atribuídas; toda movimentação deve identificar produto, quantidade, origem/destino, autor e data.

## Decisões técnicas antes de produção
- Aprovar provedor e custo mensal de API, banco, armazenamento de fotos, backups e tráfego.
- Definir política LGPD: prazo de retenção de fotos, nomes e assinaturas e autorização formal das garagens para fotografar documentos.
- Definir política de sessão e prazo de “manter conectado”.
- Definir comportamento de edição offline realizada dentro de 48h e recebida pelo servidor depois do prazo.
- Definir tolerância para divergência entre hora do aparelho e servidor.
- Definir plataforma desktop inicial: este plano assume Windows primeiro; macOS/Linux podem ser adicionados após validação.
