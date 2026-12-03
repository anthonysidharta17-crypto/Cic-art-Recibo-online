# CIC ART — Versão 0.8.2 (03/12/2026)

- Cadastro inicial de referência: 2.090 prefixos distintos por garagem, a partir da relação pública e-Mobi SP / SPTrans / Businfo de 16/11/2026: A2 Transportes 603 (68xxx), União–Transwolff 593 (66xxx), Olivia–Transwolff 522 (78xxx), Auto Bless 372 (85xxx).
- Nomes e IDs das garagens existentes mantidos. Dois cadastros antigos da A2 (66306 e 66890) foram preservados, mesmo que a referência os associe à área 6; um deles possui recibo. O vínculo histórico não foi modificado. Total após carga: 2.092 cadastros. A lista é uma referência de frota, não uma garantia de titularidade ou operação atual de cada ônibus.
- A migração de carga é idempotente e não substitui registros. Backup/PITR anterior à carga registrado no Cloudflare D1.
- Administrador: seleção da garagem em Veículos e lista com pesquisa. Responsável: Frota por garagem e Layouts dos ônibus, com acesso limitado às unidades vinculadas. Funcionário: sugestões de prefixos da própria garagem no recibo; cadastro de novos prefixos permanece possível.
- Consulta de O.S. por prefixo com expansão e fotografia sob demanda, busca, paginação e permissões de unidade. Preservação das operações de recibos existentes.
- Validação isolada: 61 chamadas de API verificadas por testes automatizados, incluindo autorização, isolamento entre garagens, normalização de prefixo, busca, paginação, visualização de foto, layouts, consumo, preços e pagamento. Nenhum recibo de teste na produção.
- Referências de layout: PDFs técnicos oficiais da SPTrans; na validação automatizada o serviço upstream é simulado. O cadastro de frota é estático, não uma integração de rastreamento em tempo real.
