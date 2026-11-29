# Produto e experiência CIC Art

## Princípio central
O aplicativo registra o serviço executado pela CIC Art e guarda evidência para cobrança. A garagem continua responsável pela O.S. física. O campo “Número da O.S.” é texto digitado pelo funcionário, aceita letras, barras e zeros à esquerda e nunca é gerado pelo sistema.

## Perfis
### Administrador
Acesso global às unidades. Confere recibos, vê valores, define preços, dá/desfaz baixa, devolve com motivo, administra cobrança, cadastros, usuários, estoque, utensílios e auditoria.

### Funcionário
Acesso limitado à própria unidade e aos próprios recibos. Cria recibos, informa veículo por prefixo selecionado da lista da unidade, escolhe serviços, descreve o trabalho, informa quantidades de materiais, fotografa a O.S. e acompanha a fila. Não recebe preços ou totais.

### Responsável pelo fornecimento
O nome do perfil no aplicativo será **Responsável pelo fornecimento** (não “Estoquista”). O administrador cadastra a pessoa, associa uma ou mais unidades e define as permissões. A pessoa pode consultar O.S. e recibos das unidades autorizadas, sem alterar os lançamentos e sem visualizar preços ou valores financeiros. Conforme a decisão do administrador, poderá também registrar fornecimentos e movimentações de materiais. Não presumir permissão para entradas, transferências ou ajustes: essas ações dependem da configuração explícita do administrador.

## Navegação pretendida
- **Funcionário:** Início, Enviar recibo, Meus recibos, Histórico da unidade. A tela identifica a unidade atual do funcionário.
- **Administrador:** Visão geral, Recibos/O.S., Pendentes e devolvidos, Unidades e veículos, Relatórios, Cobrança, Materiais, Utensílios e equipamentos, Usuários e acessos, Catálogos e preços, Auditoria e configurações.
- **Responsável pelo fornecimento:** Visão geral, Consulta de O.S., Recibos da unidade, Materiais e fornecimento, Histórico de fornecimentos. O administrador decide as unidades e permissões.

Cada tela deve ter título claro, contexto, ações primárias visíveis, filtros próximos da lista que afetam, estados vazios explicativos, confirmação para ações irreversíveis e feedback de sucesso/erro. Em celular, navegação recolhida e ações principais acessíveis com uma mão; em desktop, menu lateral persistente.

## Recibo — formulário planejado
1. Unidade preenchida pelo vínculo do usuário (não editável pelo funcionário).
2. Número da O.S. em papel, digitado manualmente.
3. Veículo selecionado por prefixo com busca, restrito à unidade.
4. Um ou mais serviços do catálogo.
5. Descrição “O que foi feito”.
6. Materiais consumidos e quantidades sugeridas pelo serviço, ajustáveis.
7. Uma ou mais fotografias, frente/verso, pré-visualização, remoção e substituição.
8. Marcação “papel assinado” quando a unidade exigir assinatura.
9. Identidade do autor e horários do aparelho e servidor.
10. Identificador UUID gerado no aparelho para sincronização idempotente.

A interface não deve chamar o recibo de “O.S. emitida”. Termos recomendados: “Novo recibo”, “Número da O.S. da garagem”, “Foto da O.S. assinada”, “Serviço realizado” e “Comprovante para cobrança”.

## Identidade
Usar a logo original fornecida. A abertura animada planejada deve mostrar o personagem original movimentando o braço/pincel, revelar a marca por uma pincelada e encerrar rapidamente antes do login. A animação precisa respeitar redução de movimento, não bloquear o acesso e ter alternativa estática. A imagem atualmente incluída é a referência de marca; não se deve redesenhar o personagem sem aprovação.

## Login e sessão
Login individual por pessoa é proposta no documento-base. “Manter conectado” deve persistir uma sessão revogável e expirá­vel em armazenamento seguro, nunca a senha em texto. Implementar sair, expiração, revogação, bloqueio por tentativas e redefinição pelo administrador. Não guardar senha no IndexedDB.

## Empresas, unidades e pessoas
O administrador tem itens de menu separados para Empresas, Unidades, Funcionários e Responsáveis pelo fornecimento. O cadastro de funcionário pode ser iniciado pelo menu Funcionários ou dentro da página de uma unidade. A transferência altera a unidade atual do funcionário, mas não move nem reclassifica recibos antigos. Cada recibo mantém uma cópia imutável da unidade em que foi lançado.

## Histórico do funcionário e da unidade
No aplicativo do funcionário, exibir a unidade atual em destaque e oferecer duas consultas distintas: **Meus recibos** (registros pessoais, mantendo a unidade de origem de cada recibo) e **Histórico da unidade** (todos os recibos lançados na unidade atual, independentemente do funcionário que lançou). Ao transferir o funcionário, a unidade atual e o histórico coletivo exibido passam a refletir a nova unidade; recibos antigos continuam vinculados à garagem original e não se misturam. A pesquisa do histórico da unidade aceita número da O.S. e prefixo do veículo, com os lançamentos mais recentes primeiro.

## Consulta de O.S. pelo responsável pelo fornecimento
O responsável pelo fornecimento poderá visualizar O.S. e recibos nas unidades designadas, em modo de consulta, sem editar os lançamentos e sem acessar preços ou totais. O administrador decide quem será cadastrado nessa função e quais ações adicionais de fornecimento serão permitidas.


## Responsável pelo fornecimento — múltiplas unidades (regra confirmada)
O responsável pode estar vinculado simultaneamente a uma ou várias unidades. No cadastro desse perfil, o administrador seleciona as unidades autorizadas e pode ativar/desativar o vínculo por unidade. O painel apresenta o estoque e as solicitações de cada unidade separadamente. Não misturar saldos entre unidades.

### Estoque por unidade
- O administrador cadastra os produtos/materiais e suas unidades de medida.
- Cada unidade possui saldo independente por produto.
- Administrador e responsável pelo fornecimento podem registrar fornecimentos/entradas conforme as permissões do perfil.
- Exemplo: registrar envio de 30 adesivos para uma unidade deve gerar uma movimentação identificável (origem, destino, produto, quantidade, responsável, data e observação). Se for transferência entre estoques, debitar a origem e creditar o destino na mesma operação transacional. Se for recebimento externo, registrar entrada sem inventar uma baixa de origem.
- Movimentações precisam ser auditáveis e idempotentes; reenvio offline não pode duplicar entrada/saída.

### Pedidos de falta
- O funcionário terá a opção **Solicitar materiais / Informar faltas** no aplicativo.
- O pedido contém unidade automática, material, quantidade solicitada, observação e foto opcional.
- O pedido aparece para o administrador e para os responsáveis pelo fornecimento autorizados naquela unidade.
- O painel de faltas agrupa solicitações por unidade, com páginas/seções separadas: por exemplo, Olívia, Fernando de Noronha e João Garage.
- Cada linha permite comparar quantidade solicitada com saldo registrado e indicar a diferença para conferência física.
- Solicitação não é movimentação: não altera saldo automaticamente. Só entrada, saída, transferência ou ajuste confirmado cria movimento de estoque.
- Fluxo sugerido: pendente de conferência, conferido, separando, enviado, entregue ou não autorizado. Registrar quem atualizou e quando.
- O responsável só enxerga as unidades que o administrador atribuiu; o administrador enxerga todas.

## Menus atualizados
- **Administrador:** mantém opções separadas para Empresas, Unidades, Funcionários, Responsáveis pelo fornecimento, Produtos e materiais, Serviços, Veículos, Recibos/O.S., Pendentes e devolvidos, Faltas e solicitações, Estoque por unidade, Relatórios, Cobrança, Utensílios e equipamentos, Usuários e acessos, Catálogos e preços, Auditoria e configurações.
- **Funcionário:** Início, Enviar recibo, Meus recibos, Histórico da unidade e Solicitar materiais.
- **Responsável pelo fornecimento:** Visão geral, Consulta de O.S., Recibos das unidades, Estoque por unidade, Faltas das unidades, Registrar fornecimento e Histórico de fornecimentos.

## Regras de consulta e isolamento
- Funcionário: unidade atual determina o Histórico da unidade e o destino dos novos recibos/pedidos. Meus recibos podem mostrar registros pessoais, mas cada um exibe e preserva a unidade original; não reclassificar recibos antigos após transferência.
- Responsável pelo fornecimento: pode ter várias unidades ativas simultaneamente. Consultas e mutações devem validar no servidor a associação com a unidade de cada registro.
- Administrador: acesso global e gestão de todas as associações e permissões.
- Nenhuma resposta enviada ao funcionário ou responsável pelo fornecimento pode incluir preços, subtotais ou totais financeiros.
