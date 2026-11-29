# CIC Art — resumo consolidado para desenvolvimento

Revisão consolidada: 0.3.0 — 27/11/2026

Este documento reúne as regras de produto confirmadas na conversa e serve como referência para implementação. O documento `PRODUCT.md` contém os detalhes de experiência; `DECISIONS-OPEN.md` lista o que ainda depende de decisão.

## Objetivo
Aplicativo para registrar serviços executados pela CIC Art, associar o registro à O.S. física emitida pela garagem e guardar fotos como comprovante para conferência e cobrança. A CIC Art não cria, emite ou numera a O.S.; o funcionário digita o número que já existe no papel.

## Perfis
1. **Administrador (ADM):** controle global; cadastra empresas, unidades, funcionários, responsáveis pelo fornecimento, veículos, produtos, materiais, serviços, preços, equipamentos e acessos. Confere recibos, devolve com motivo, dá/desfaz baixa, controla relatórios e cobrança, consulta auditoria e administra estoque.
2. **Funcionário:** registra recibos e fotos, consulta seus recibos e o histórico coletivo da unidade atual, solicita materiais em falta. Não vê preço/valores, não dá baixa e não acessa outras unidades.
3. **Responsável pelo fornecimento:** o ADM cadastra e associa uma ou várias unidades ao mesmo usuário. Consulta O.S./recibos e saldos das unidades permitidas; vê faltas por unidade; registra fornecimentos/movimentações somente quando o ADM habilitar as permissões. Não edita O.S. e não vê preço/valores.

## Empresas, unidades e pessoas
- Menu próprio para Empresas, Unidades, Funcionários e Responsáveis pelo fornecimento.
- O funcionário pode ser cadastrado pelo menu Funcionários ou a partir da página de uma unidade.
- O administrador pode transferir o funcionário para outra unidade.
- A transferência muda a unidade atual para novos lançamentos e para o Histórico da unidade exibido; não move registros antigos.
- Cada recibo guarda `unit_id_at_creation`/snapshot da unidade original, autor e datas.
- Responsável pelo fornecimento pode atuar em várias unidades simultaneamente. O ADM controla cada vínculo e permissão.

## Recibos e O.S.
- Número da O.S. digitado manualmente, tipo texto (aceitar zeros à esquerda, letras, barras e símbolos permitidos); sistema nunca gera número.
- Campos: unidade automática, veículo por prefixo da unidade, um ou mais serviços, descrição, materiais/quantidades, múltiplas fotos, assinatura em papel quando exigida, autor, UUID local, data do aparelho e data do servidor.
- Número repetido na mesma unidade avisa, mas não impede salvar; servidor sinaliza duplicidade.
- Estados previstos: rascunho, na fila, pendente de foto, aberto, devolvido, baixado e cancelado.
- Baixa somente pelo ADM, com requisitos: recibo recebido, número, serviço, foto, sem devolução em aberto e assinatura se exigida. Baixado fica bloqueado; desfazer baixa exige auditoria.
- Devolução exige motivo e mantém histórico.

## Históricos
- Funcionário tem **Meus recibos** e **Histórico da unidade** em áreas separadas.
- Meus recibos são registros do funcionário, com unidade original visível em cada linha.
- Histórico da unidade mostra todos os recibos da unidade atual, mais recentes primeiro, independente de quem lançou.
- Busca do histórico da unidade por número da O.S. ou prefixo do veículo.
- Após transferência, o histórico coletivo acompanha a nova unidade; registros antigos permanecem na garagem de origem e não são misturados.
- Responsável pelo fornecimento consulta registros das unidades que lhe foram atribuídas.

## Materiais, estoque e pedidos de falta
- ADM cadastra produtos/materiais (incluindo adesivos e canaletas) e unidade de medida.
- Saldo é separado por produto e unidade; nunca somar/mesclar garagens como se fossem um único estoque.
- ADM e responsável pelo fornecimento podem registrar fornecimento/entrada conforme permissões. Exemplo: enviar 30 adesivos à unidade deve registrar produto, quantidade, origem (se houver), destino, autor, data e observação.
- Transferência entre unidades é uma operação atômica: saída da origem + entrada no destino. Entrada externa não inventa saída de estoque de origem.
- Funcionário tem opção **Solicitar materiais / Informar faltas**: material, quantidade, observação e foto opcional. Unidade vem do vínculo atual.
- Pedido aparece para ADM e responsáveis vinculados àquela unidade.
- Painel de faltas é organizado por unidade, com seções independentes (ex.: Olívia, Fernando de Noronha, João Garage), mostrando solicitado, saldo do sistema e diferença para conferência.
- Solicitação não muda o saldo. Só movimentação confirmada cria entrada/saída/transferência/ajuste.
- Estados sugeridos: pendente de conferência, conferido, separando, enviado, entregue, não autorizado. Guardar autor e data em cada mudança.
- Responsável só vê unidades autorizadas; ADM vê todas.

## Utensílios e equipamentos
Controle separado de materiais consumíveis: cadastro, patrimônio/identificação, unidade, retirada, devolução, condição, responsável e histórico.

## Financeiro e permissões
- Não há perfil Financeiro separado; ADM administra valores e cobrança.
- Preços e totais são exclusivos do ADM. Não enviar campos financeiros nas respostas para funcionário ou responsável pelo fornecimento.
- Preço é congelado no recibo no momento do lançamento; alterações futuras do catálogo não mudam registros antigos.
- Relatórios por unidade, veículo e período; PDF, planilha e impressão; recibo em PDF para a garagem. Lotes de cobrança estão previstos, regras de fechamento/reabertura ainda precisam de validação.

## Offline, sincronização e auditoria
- PWA/offline: IndexedDB para rascunhos, fotos e fila; UUID por recibo; reenvio automático e manual; API idempotente; sem senha local.
- Não duplicar recibo nem movimentação de estoque em reenvios.
- Guardar horário do aparelho e recebimento do servidor.
- Conflitos com baixa/devolução devem ser explícitos, sem sobrescrita silenciosa.
- API valida janela de edição de 48 horas; definir tratamento de operação criada offline dentro do prazo e sincronizada depois.
- Auditoria para baixa/desfazer, transferência, movimentação, mudança de unidade, permissões, alteração de catálogo e cobrança.

## Plataformas e arquitetura proposta
- React + TypeScript + Vite para interface compartilhada.
- Android: Capacitor 8, APK assinado.
- Windows: Electron e instalador.
- iPhone: PWA/Safari.
- Backend independente com API HTTPS, PostgreSQL e armazenamento privado de fotos. GitHub Pages hospeda apenas frontend estático, não API nem banco.
- Aprovar custo de backend, banco, fotos, backups e tráfego antes de provisionar.
- Logo original fornecida deve ser preservada. Abertura com personagem/pincelada é planejada, com alternativa estática e respeito a redução de movimento.

## Segurança e LGPD
Autorização no servidor por perfil, unidade e autoria; hash de senha moderno; sessão revogável/expirável; HTTPS; limite de tentativas; fotos privadas; URLs temporárias autorizadas; backups testados; não incluir segredos no Git. Definir retenção e autorização das garagens para fotografar documentos.

## Estado real desta revisão
Este ZIP é uma fundação visual/documental. O seletor de perfil é apenas demonstração; não existe login real, API, banco, sincronização, armazenamento privado, operação de estoque, envio de recibos ou APK/instalador pronto. As telas de estoque e faltas exibem dados fictícios para validar a organização. A implementação funcional vem nas próximas etapas do roadmap.
