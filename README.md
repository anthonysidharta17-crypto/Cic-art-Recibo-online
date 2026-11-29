# CIC Art — projeto inicial

**Versão:** 0.7.0 (ver docs/CLOUDFLARE.md) · **Idioma:** pt-BR · **Estado:** protótipo visual + fundação inicial da API e banco.

O CIC Art registra serviços executados e guarda fotos da O.S. em papel emitida pela garagem. O sistema não cria nem numera a O.S.; o funcionário informa o número existente.

## Como colocar no GitHub sem editar código

1. Baixe este ZIP e extraia todo o conteúdo.
2. Crie um repositório novo no GitHub.
3. Envie **o conteúdo extraído** para a raiz do repositório. A pasta `.github` também precisa ser enviada; se o seletor não mostrar arquivos ocultos, habilite a exibição de arquivos ocultos.
4. Abra a aba **Actions** e acompanhe `Construir CIC Art (Web)`.
5. Quando terminar, abra a execução e baixe o artefato `cic-art-web-dist`. Ele contém a versão web compilada.

O workflow compila a versão web automaticamente. Ele **não gera ainda APK Android nem instalador Windows**. Essas embalagens serão adicionadas em etapas próprias, depois de integrar Capacitor/Electron e configurar assinatura. Não é preciso editar arquivos para rodar o workflow web.

## Rodar localmente (opcional)
Requer Node.js 22:

```bash
npm install
npm run dev
```

Para compilar:

```bash
npm run build
```

## O que esta versão contém
- Interface responsiva React + TypeScript + Vite.
- Pré-visualização dos três perfis: Administrador, Funcionário e Responsável pelo fornecimento.
- Menus separados e documentação consolidada em `docs/RESUMO-DESENVOLVEDOR.md`.
- Protótipos de histórico de recibos, faltas por unidade, estoque separado e fornecimento multiunidade.
- Identidade visual recebida.

## Limitações importantes
Esta versão ainda é uma fundação visual. O seletor de perfil é demonstrativo, não é login nem segurança. Cadastros, recibos, fotos, estoque, pedidos, sincronização offline e permissões ainda não gravam em servidor. Não use dados reais nem trate os números exibidos como estoque real. A API e o esquema do banco estão iniciados, mas ainda não há fluxos operacionais completos nem armazenamento privado de fotos. Também não há APK ou instalador desktop.

## Plataformas e arquitetura previstas
- Android: APK com Capacitor 8.
- Windows: instalador desktop.
- iPhone: web/PWA pelo Safari.
- Backend independente: API HTTPS, PostgreSQL e armazenamento privado de fotos.

A hospedagem estática do GitHub não substitui o backend. Custo de infraestrutura e armazenamento deve ser aprovado antes de contratar ou provisionar serviços.


## API e banco de dados (fundação 0.4.1)

O repositório agora inclui `api/` com API Node.js/Fastify, esquema PostgreSQL/Prisma, autenticação inicial, sessão revogável, proteção de tentativas, consulta de unidades/estoque e Docker Compose. Consulte `api/README.md`. O GitHub Actions também verifica a compilação da API.

**Atenção:** a API ainda não está conectada às telas do aplicativo e não implementa todos os fluxos operacionais. Fotos privadas, cadastro completo, recibos, solicitações, movimentos transacionais, cobrança, sincronização offline e testes de integração ainda precisam ser concluídos. O Docker prepara uma instância local; para acesso real pela internet será necessário contratar/configurar hospedagem, domínio/HTTPS e armazenamento privado. Nunca envie `.env` com segredos ao GitHub.


### Introdução animada
A abertura do aplicativo utiliza o GIF original `public/assets/intro-cic-art.gif`, enviado para o projeto. Ela aparece ao iniciar o app, pode ser pulada e dura aproximadamente 3,2 segundos. Em dispositivos configurados para reduzir movimento, a abertura é ignorada para respeitar a preferência de acessibilidade. A imagem estática de primeiro quadro também fica disponível em `public/assets/intro-cic-art-static.jpg`.
