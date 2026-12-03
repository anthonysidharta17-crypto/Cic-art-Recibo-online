-- CIC ART: catálogo inicial de comunicação visual, fonte: https://www.sptrans.com.br/manuais-tecnicos-e-resolucoes/manual-de-identidade-visual-dos-veiculos/
-- Não altera preços, materiais existentes, estoque ou histórico.
-- Itens novos sem preço: NULL. Estoque inicial implícito zero por unidade.
-- Itinerários | DV.01.012
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-cavalete-frontal','Cavalete frontal','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Cavalete frontal'));
-- Itinerários | DV.01.011
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-cavalete-lateral','Cavalete lateral','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Cavalete lateral'));
-- Itinerários | DV.01.012
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-placa-de-itinerario-frontal','Placa de itinerário frontal','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Placa de itinerário frontal'));
-- Itinerários | DV.01.011
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-placa-de-itinerario-lateral','Placa de itinerário lateral','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Placa de itinerário lateral'));
-- Itinerários | DV.01.022
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-placa-de-itinerario-traseiro','Placa de itinerário traseiro','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Placa de itinerário traseiro'));
-- Itinerários | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-placa-de-itinerario-interna','Placa de itinerário interna','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Placa de itinerário interna'));
-- Itinerários | DV.01.012
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-de-numero-da-linha-frontal','Adesivo de número da linha frontal','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo de número da linha frontal'));
-- Itinerários | DV.01.012
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-de-via-principal-frontal','Adesivo de via principal frontal','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo de via principal frontal'));
-- Itinerários | DV.01.012
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-de-referencia-da-linha-frontal','Adesivo de referência da linha frontal','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo de referência da linha frontal'));
-- Itinerários | DV.01.011
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-de-numero-da-linha-lateral','Adesivo de número da linha lateral','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo de número da linha lateral'));
-- Itinerários | DV.01.011
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-de-codigo-de-atendimento-lateral','Adesivo de código de atendimento lateral','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo de código de atendimento lateral'));
-- Itinerários | DV.01.011
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-de-destino-lateral','Adesivo de destino lateral','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo de destino lateral'));
-- Itinerários | DV.01.011
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-de-itinerario-lateral-ida','Adesivo de itinerário lateral — ida','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo de itinerário lateral — ida'));
-- Itinerários | DV.01.011
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-de-itinerario-lateral-volta','Adesivo de itinerário lateral — volta','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo de itinerário lateral — volta'));
-- Itinerários | DV.01.022
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-de-linha-e-atendimento-traseiro','Adesivo de linha e atendimento traseiro','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo de linha e atendimento traseiro'));
-- Itinerários | DV.01.023
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-de-divisao-de-ponto-de-parada','Adesivo de divisão de ponto de parada','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo de divisão de ponto de parada'));
-- Identificação externa | DV.01.003
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-logomarca-prefeitura-lateral','Logomarca Prefeitura — lateral','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Logomarca Prefeitura — lateral'));
-- Identificação externa | DV.01.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-logomarca-prefeitura-traseira','Logomarca Prefeitura — traseira','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Logomarca Prefeitura — traseira'));
-- Identificação externa | ENG.01.002.26
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-logomarca-sptrans','Logomarca SPTrans','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Logomarca SPTrans'));
-- Identificação externa | DV.01.026
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-logomarca-da-operadora','Logomarca da operadora','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Logomarca da operadora'));
-- Identificação externa | DV.01.050
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-faixa-lateral-sptrans','Faixa lateral SPTrans','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Faixa lateral SPTrans'));
-- Identificação externa | DV.01.050
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-emblema-sptrans','Emblema SPTrans','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Emblema SPTrans'));
-- Identificação externa | DV.01.007
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-institucional-de-direito-ao-transporte','Adesivo institucional de direito ao transporte','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo institucional de direito ao transporte'));
-- Identificação externa | DV.01.008
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-sp156-externo','Adesivo SP156 externo','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo SP156 externo'));
-- Identificação externa | DV.01.009
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-veiculo-longo','Adesivo veículo longo','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo veículo longo'));
-- Identificação externa | DV.01.010
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-endereco-do-site-sptrans','Adesivo endereço do site SPTrans','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo endereço do site SPTrans'));
-- Identificação externa | DV.01.018
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-ano-modelo','Adesivo ano-modelo','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo ano-modelo'));
-- Identificação externa | DV.01.019
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-logomarca-fabricante-do-chassi','Logomarca fabricante do chassi','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Logomarca fabricante do chassi'));
-- Identificação externa | DV.01.019
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-logomarca-fabricante-da-carroceria','Logomarca fabricante da carroceria','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Logomarca fabricante da carroceria'));
-- Identificação externa | DV.01.020
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-certificacao-iso','Adesivo certificação ISO','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo certificação ISO'));
-- Identificação externa | ENG.01.001.25
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-logomarca-bndes','Logomarca BNDES','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Logomarca BNDES'));
-- Acessibilidade | DV.01.004
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-simbolo-internacional-de-acesso-frontal','Símbolo internacional de acesso — frontal','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Símbolo internacional de acesso — frontal'));
-- Acessibilidade | DV.01.004
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-simbolo-internacional-de-acesso-lateral','Símbolo internacional de acesso — lateral','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Símbolo internacional de acesso — lateral'));
-- Acessibilidade | DV.01.004
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-simbolo-internacional-de-acesso-traseiro','Símbolo internacional de acesso — traseiro','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Símbolo internacional de acesso — traseiro'));
-- Acessibilidade | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-assentos-reservados-conjunto','Adesivo assentos reservados — conjunto','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo assentos reservados — conjunto'));
-- Acessibilidade | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-assento-reservado-idoso','Adesivo assento reservado — idoso','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo assento reservado — idoso'));
-- Acessibilidade | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-assento-reservado-gestante','Adesivo assento reservado — gestante','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo assento reservado — gestante'));
-- Acessibilidade | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-assento-reservado-pessoa-obesa','Adesivo assento reservado — pessoa obesa','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo assento reservado — pessoa obesa'));
-- Acessibilidade | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-assento-reservado-pessoa-com-deficiencia','Adesivo assento reservado — pessoa com deficiência','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo assento reservado — pessoa com deficiência'));
-- Acessibilidade | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-assento-reservado-autismo','Adesivo assento reservado — autismo','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo assento reservado — autismo'));
-- Acessibilidade | DV.02.006
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-area-reservada-para-cadeira-de-rodas','Adesivo área reservada para cadeira de rodas','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo área reservada para cadeira de rodas'));
-- Acessibilidade | DV.02.006
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-instrucoes-de-fixacao-da-cadeira-de-rodas','Adesivo instruções de fixação da cadeira de rodas','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo instruções de fixação da cadeira de rodas'));
-- Acessibilidade | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-desembarque-acessivel-fora-do-ponto','Adesivo desembarque acessível fora do ponto','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo desembarque acessível fora do ponto'));
-- Segurança e portas | DV.01.005
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-seta-de-entrada','Seta de entrada','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Seta de entrada'));
-- Segurança e portas | DV.01.005
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-seta-de-saida','Seta de saída','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Seta de saída'));
-- Segurança e portas | DV.01.013
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-perigo-trolebus','Adesivo perigo — trólebus','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo perigo — trólebus'));
-- Segurança e portas | DV.01.021
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-refletivo','Adesivo refletivo','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo refletivo'));
-- Segurança e portas | DV.01.031
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-identificacao-de-velocidade-maxima','Adesivo identificação de velocidade máxima','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo identificação de velocidade máxima'));
-- Segurança e portas | ENG.01.003.26
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-ponto-cego-modelo-atualizado','Adesivo ponto cego — modelo atualizado','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo ponto cego — modelo atualizado'));
-- Segurança e portas | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-bloqueio-de-porta','Adesivo bloqueio de porta','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo bloqueio de porta'));
-- Segurança e portas | DV.02.008
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-cuidado-com-as-portas','Adesivo cuidado com as portas','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo cuidado com as portas'));
-- Segurança e portas | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-aviso-de-proibicao-de-fumar','Adesivo aviso de proibição de fumar','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo aviso de proibição de fumar'));
-- Segurança e portas | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-aviso-de-uso-de-fones-de-ouvido','Adesivo aviso de uso de fones de ouvido','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo aviso de uso de fones de ouvido'));
-- Segurança e portas | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-respeito-ao-idoso','Adesivo respeito ao idoso','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo respeito ao idoso'));
-- Segurança e portas | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-desembarque-seguro-noturno','Adesivo desembarque seguro noturno','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo desembarque seguro noturno'));
-- Segurança e portas | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-combinado-de-desembarque-seguro-e-acessivel','Adesivo combinado de desembarque seguro e acessível','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo combinado de desembarque seguro e acessível'));
-- Informativos | DV.01.014
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-disque-denuncia-modelo-1','Adesivo Disque Denúncia — modelo 1','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo Disque Denúncia — modelo 1'));
-- Informativos | DV.01.014
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-disque-denuncia-modelo-2','Adesivo Disque Denúncia — modelo 2','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo Disque Denúncia — modelo 2'));
-- Informativos | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-denuncia-de-violencia-contra-a-mulher-180','Adesivo denúncia de violência contra a mulher — 180','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo denúncia de violência contra a mulher — 180'));
-- Informativos | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-sp156-interno','Adesivo SP156 interno','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo SP156 interno'));
-- Informativos | DV.02.009
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-desinsetizacao','Adesivo desinsetização','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo desinsetização'));
-- Informativos | DV.01.010.25
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-aviso-de-filmagem-smart-sampa','Adesivo aviso de filmagem Smart Sampa','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo aviso de filmagem Smart Sampa'));
-- Informativos | DV.01.029
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-aviso-de-filmagem-e-wi-fi','Adesivo aviso de filmagem e Wi-Fi','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo aviso de filmagem e Wi-Fi'));
-- Informativos | DV.01.003.26
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-unificado-modelo-2026','Adesivo unificado — modelo 2026','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo unificado — modelo 2026'));
-- Informativos | DV.02.003
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-unificado-modelo-anterior','Adesivo unificado — modelo anterior','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo unificado — modelo anterior'));
-- Informativos | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-prefixo-interno','Adesivo prefixo interno','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo prefixo interno'));
-- Informativos | DV.02.010
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-assento-exclusivo-para-cobrador','Adesivo assento exclusivo para cobrador','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo assento exclusivo para cobrador'));
-- Informativos | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-catraca-exclusiva','Adesivo catraca exclusiva','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo catraca exclusiva'));
-- Informativos | DV.02.004
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-gratuidades-no-transporte','Adesivo gratuidades no transporte','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo gratuidades no transporte'));
-- Tarifa e tecnologias | DV.01.015
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-ar-condicionado','Adesivo ar-condicionado','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo ar-condicionado'));
-- Tarifa e tecnologias | DV.01.015
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-usb','Adesivo USB','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo USB'));
-- Tarifa e tecnologias | DV.01.015
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-wi-fi-lateral','Adesivo Wi-Fi lateral','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo Wi-Fi lateral'));
-- Tarifa e tecnologias | DV.01.033
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-recarga-do-bilhete-unico','Adesivo recarga do Bilhete Único','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo recarga do Bilhete Único'));
-- Tarifa e tecnologias | DV.01.033
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-tarifa-porta-de-embarque','Adesivo tarifa — porta de embarque','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo tarifa — porta de embarque'));
-- Tarifa e tecnologias | DV.02.002
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-tarifa-interno','Adesivo tarifa — interno','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo tarifa — interno'));
-- Tarifa e tecnologias | DV.01.033
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-pagamento-por-cartao','Adesivo pagamento por cartão','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo pagamento por cartão'));
-- Tarifa e tecnologias | DV.01.033
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-pagamento-por-qr-code','Adesivo pagamento por QR Code','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo pagamento por QR Code'));
-- Tarifa e tecnologias | DV.01.033
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-wi-fi-porta-de-embarque','Adesivo Wi-Fi — porta de embarque','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo Wi-Fi — porta de embarque'));
-- Tarifa e tecnologias | DV.01.033
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-uso-de-mascara-modelo-historico','Adesivo uso de máscara — modelo histórico','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo uso de máscara — modelo histórico'));
-- Comunicação especial | DV.01.025
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-ecofrota','Adesivo EcoFrota','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo EcoFrota'));
-- Comunicação especial | ENG.01.002.25
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-letra-s-veiculo-eletrico','Letra S — veículo elétrico','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Letra S — veículo elétrico'));
-- Comunicação especial | DV.01.028
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-bicicleta-embarcada-externo','Adesivo bicicleta embarcada — externo','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo bicicleta embarcada — externo'));
-- Comunicação especial | DV.02.012
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-bicicleta-embarcada-interno','Adesivo bicicleta embarcada — interno','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo bicicleta embarcada — interno'));
-- Comunicação especial | DV.01.024
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-campanha-institucional','Adesivo campanha institucional','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo campanha institucional'));
-- Comunicação especial | DV.01.024
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-campanha-comemorativa','Adesivo campanha comemorativa','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo campanha comemorativa'));
-- Comunicação especial | MIV V.E. 07/2026
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-identificacao-veiculo-eletrico','Adesivo identificação veículo elétrico','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo identificação veículo elétrico'));
-- Comunicação especial | EP.04.001
INSERT OR IGNORE INTO materials(id,name,measure,price) SELECT 'sptrans-adesivo-mensagem-institucional-interna','Adesivo mensagem institucional interna','un.',NULL WHERE NOT EXISTS (SELECT 1 FROM materials WHERE lower(trim(name))=lower('Adesivo mensagem institucional interna'));
