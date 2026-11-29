# 0.7.6 — notificações push com som e vibração; câmera; fornecimento e histórico; faltas; confirmação ao trocar garagem; logo da abertura. 0.7.5 — senha de 6+; pedidos de material (funcionário → responsável pelas garagens); funcionário liberado edita O.S. (no lugar de adesivos); app guarda tela, unidade e rascunhos. 0.7.4 — admin edita e exclui recibos (estoque acompanha; exclusão sempre pede confirmação). 0.7.3 — admin vê e edita nome, e-mail e senha de funcionários e responsáveis, e os próprios dados (menu Meus dados). 0.7.2 — admin escolhe a unidade ao entrar em cada função (OS, materiais, estoque, funcionários, veículos, cobrança, relatórios); menu só com o que funciona; Materiais só nome e preço; Estoque com submenu; funcionário vê todos os materiais; abertura de 15 s; "Manter conectado"; versão visível na tela
# 0.7.0 — editar nome/medida dos adesivos; o Adm define quem pode (preço só Adm)
# 0.6.9 — coluna e linha "Serviço feito" com o nome do adesivo
# 0.6.8 — primeira aba e tela do relatório com data, prefixo, O.S. e valor
# 0.6.7 — planilha com valor unitário, total por material e total geral (preço do dia do envio)
# 0.6.6 — Relatórios: planilha .xlsx com prefixos e O.S. (só Adm)
# 0.6.5 — material marcado vale 1 e baixa do estoque da unidade ao enviar o recibo; entrada de estoque pelo Adm
# 0.6.4 — fornecimento dentro de Funcionários (só consulta de O.S.); preços dentro de Materiais, visíveis só ao Adm
# 0.6.3 — Cobrança por semana (segunda a domingo, pela data de envio), com seleção
# 0.6.2 — ao marcar como pago, a foto é apagada e o registro permanece
# 0.6.1 — Cloudflare gratuito (Workers + D1, sem R2)
Fotos reduzidas no aparelho e salvas no D1 (espaço limitado). Não troque SETUP_KEY depois de criar usuários: as senhas dependem dela.
Funciona no código: login, unidades, veículos, funcionários, permissão de histórico, materiais, envio de recibo com foto, consultas.
Pendente: demais itens do menu, responsável pelo fornecimento, estoque, edição/desativação/senha, baixa e devolução, offline, APK, Windows.
A pasta `api/` e `src/App.tsx` (protótipo) foram preservadas, mas o app agora usa `worker/` e `src/Cloud.tsx`.
Instalação: importar o repositório em Workers & Pages; build `npm run build`; deploy `npx wrangler deploy`; criar o segredo SETUP_KEY (16+ caracteres).
