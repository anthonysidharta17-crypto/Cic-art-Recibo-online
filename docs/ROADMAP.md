# Plano de construção e aceite

## Etapa 0 — fundação visual (este ZIP, revisão 0.3.0)
- [x] Estrutura inicial React/TypeScript/Vite.
- [x] Navegação inicial por perfil (somente demonstração).
- [x] Menus separados para empresas, unidades, funcionários e responsáveis pelo fornecimento.
- [x] Protótipo de histórico pessoal e histórico coletivo da unidade, com regra de preservação da unidade de origem.
- [x] Protótipo de consulta de O.S. para responsável pelo fornecimento.
- [x] Protótipo de responsável vinculado a múltiplas unidades.
- [x] Protótipo de estoque separado por unidade e painel de faltas agrupado por garagem.
- [x] Opção de solicitar materiais no menu do funcionário.
- [x] Layout responsivo e marca recebida.
- [ ] Testes funcionais e validação visual em dispositivos reais.

## Etapa 1 — infraestrutura, login e segurança
- [ ] Aprovar orçamento e provedor.
- [ ] Criar API, PostgreSQL, migrações e ambientes dev/staging/prod.
- [ ] Login individual, sessão, redefinição e desativação.
- [ ] Autorização no servidor por perfil, unidade e autoria.
- [ ] Testes negativos: funcionário não acessa unidade alheia, preço ou baixa.

## Etapa 2 — recibos, fotos e offline
- [ ] Formulário completo sem criar número de O.S.
- [ ] Seleção de prefixo e serviços.
- [ ] Materiais/quantidades sugeridas por serviço.
- [ ] Fotos múltiplas, compressão, prévia e anexo posterior.
- [ ] IndexedDB, fila automática, reenvio e idempotência.
- [ ] Repetição de número sinalizada sem bloquear lançamento.
- [ ] Auditoria de alterações e conflitos.

## Etapa 3 — cadastros e usuários
- [ ] Empresa, unidades, veículos e importação de planilha.
- [ ] Serviços, materiais, utensílios e preços.
- [ ] Usuários, perfis, redefinição, desativação e histórico.

## Etapa 4 — conferência, cobrança e relatórios
- [ ] Pendentes, devolução com motivo, baixa e desfazer baixa.
- [ ] Baixa bloqueada sem foto, número, serviços e assinatura exigida.
- [ ] Busca geral e detalhe completo com histórico.
- [ ] Relatórios por unidade, carro e período; PDF, impressão e planilha.
- [ ] Fechamento de cobrança sem duplicar recibos e reabertura auditada.

## Etapa 5 — materiais e equipamentos
- [ ] Estoque por unidade, vários materiais por serviço, adesivos e canaletas.
- [ ] Pedidos de falta, conferência com saldo, separação, envio e confirmação de entrega.
- [ ] Entradas, transferências, ajustes justificados, mínimo e alertas.
- [ ] Saída/estorno idempotentes e reconciliação offline.
- [ ] Utensílios/equipamentos com retirada, devolução, condição e histórico.

## Etapa 6 — distribuição e produção
- [ ] PWA Safari/iPhone testada.
- [ ] APK Android com Capacitor 8, câmera e armazenamento seguro.
- [ ] Aplicativo Windows com Electron e instalador.
- [ ] Chaves de assinatura em secrets, atualização e preservação da fila.
- [ ] Backup restaurado em teste documentado.
- [ ] Testes em celulares reais e aceite do responsável.

## Testes de aceite obrigatórios
- [ ] Lançar offline, fechar/reabrir e sincronizar sem duplicar recibo ou saída.
- [ ] Enviar sem foto, bloquear baixa, anexar foto depois e permitir conferência.
- [ ] Recusar edição fora de prazo e após baixa no servidor.
- [ ] Confirmar que funcionário/estoque nunca recebem preços nas respostas.
- [ ] Confirmar isolamento de unidade e ausência de permissão de baixa para funcionário.
- [ ] Alterar preço e confirmar recibos antigos intactos.
- [ ] Cancelar e confirmar estorno.
- [ ] Desativar usuário e preservar autoria/histórico.
- [ ] Atualizar APK sem perder fila offline.
- [ ] Testar permissões, câmera, impressão, exportação e comportamento sem internet.
