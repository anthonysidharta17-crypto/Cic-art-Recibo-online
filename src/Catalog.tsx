import {useState} from 'react';
const metadata: Record<string,{category:string,reference:string}> = {
  "sptrans-cavalete-frontal": {
    "category": "Itinerários",
    "reference": "DV.01.012"
  },
  "sptrans-cavalete-lateral": {
    "category": "Itinerários",
    "reference": "DV.01.011"
  },
  "sptrans-placa-de-itinerario-frontal": {
    "category": "Itinerários",
    "reference": "DV.01.012"
  },
  "sptrans-placa-de-itinerario-lateral": {
    "category": "Itinerários",
    "reference": "DV.01.011"
  },
  "sptrans-placa-de-itinerario-traseiro": {
    "category": "Itinerários",
    "reference": "DV.01.022"
  },
  "sptrans-placa-de-itinerario-interna": {
    "category": "Itinerários",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-de-numero-da-linha-frontal": {
    "category": "Itinerários",
    "reference": "DV.01.012"
  },
  "sptrans-adesivo-de-via-principal-frontal": {
    "category": "Itinerários",
    "reference": "DV.01.012"
  },
  "sptrans-adesivo-de-referencia-da-linha-frontal": {
    "category": "Itinerários",
    "reference": "DV.01.012"
  },
  "sptrans-adesivo-de-numero-da-linha-lateral": {
    "category": "Itinerários",
    "reference": "DV.01.011"
  },
  "sptrans-adesivo-de-codigo-de-atendimento-lateral": {
    "category": "Itinerários",
    "reference": "DV.01.011"
  },
  "sptrans-adesivo-de-destino-lateral": {
    "category": "Itinerários",
    "reference": "DV.01.011"
  },
  "sptrans-adesivo-de-itinerario-lateral-ida": {
    "category": "Itinerários",
    "reference": "DV.01.011"
  },
  "sptrans-adesivo-de-itinerario-lateral-volta": {
    "category": "Itinerários",
    "reference": "DV.01.011"
  },
  "sptrans-adesivo-de-linha-e-atendimento-traseiro": {
    "category": "Itinerários",
    "reference": "DV.01.022"
  },
  "sptrans-adesivo-de-divisao-de-ponto-de-parada": {
    "category": "Itinerários",
    "reference": "DV.01.023"
  },
  "sptrans-logomarca-prefeitura-lateral": {
    "category": "Identificação externa",
    "reference": "DV.01.003"
  },
  "sptrans-logomarca-prefeitura-traseira": {
    "category": "Identificação externa",
    "reference": "DV.01.002"
  },
  "sptrans-logomarca-sptrans": {
    "category": "Identificação externa",
    "reference": "ENG.01.002.26"
  },
  "sptrans-logomarca-da-operadora": {
    "category": "Identificação externa",
    "reference": "DV.01.026"
  },
  "sptrans-faixa-lateral-sptrans": {
    "category": "Identificação externa",
    "reference": "DV.01.050"
  },
  "sptrans-emblema-sptrans": {
    "category": "Identificação externa",
    "reference": "DV.01.050"
  },
  "sptrans-adesivo-institucional-de-direito-ao-transporte": {
    "category": "Identificação externa",
    "reference": "DV.01.007"
  },
  "sptrans-adesivo-sp156-externo": {
    "category": "Identificação externa",
    "reference": "DV.01.008"
  },
  "sptrans-adesivo-veiculo-longo": {
    "category": "Identificação externa",
    "reference": "DV.01.009"
  },
  "sptrans-adesivo-endereco-do-site-sptrans": {
    "category": "Identificação externa",
    "reference": "DV.01.010"
  },
  "sptrans-adesivo-ano-modelo": {
    "category": "Identificação externa",
    "reference": "DV.01.018"
  },
  "sptrans-logomarca-fabricante-do-chassi": {
    "category": "Identificação externa",
    "reference": "DV.01.019"
  },
  "sptrans-logomarca-fabricante-da-carroceria": {
    "category": "Identificação externa",
    "reference": "DV.01.019"
  },
  "sptrans-adesivo-certificacao-iso": {
    "category": "Identificação externa",
    "reference": "DV.01.020"
  },
  "sptrans-logomarca-bndes": {
    "category": "Identificação externa",
    "reference": "ENG.01.001.25"
  },
  "sptrans-simbolo-internacional-de-acesso-frontal": {
    "category": "Acessibilidade",
    "reference": "DV.01.004"
  },
  "sptrans-simbolo-internacional-de-acesso-lateral": {
    "category": "Acessibilidade",
    "reference": "DV.01.004"
  },
  "sptrans-simbolo-internacional-de-acesso-traseiro": {
    "category": "Acessibilidade",
    "reference": "DV.01.004"
  },
  "sptrans-adesivo-assentos-reservados-conjunto": {
    "category": "Acessibilidade",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-assento-reservado-idoso": {
    "category": "Acessibilidade",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-assento-reservado-gestante": {
    "category": "Acessibilidade",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-assento-reservado-pessoa-obesa": {
    "category": "Acessibilidade",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-assento-reservado-pessoa-com-deficiencia": {
    "category": "Acessibilidade",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-assento-reservado-autismo": {
    "category": "Acessibilidade",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-area-reservada-para-cadeira-de-rodas": {
    "category": "Acessibilidade",
    "reference": "DV.02.006"
  },
  "sptrans-adesivo-instrucoes-de-fixacao-da-cadeira-de-rodas": {
    "category": "Acessibilidade",
    "reference": "DV.02.006"
  },
  "sptrans-adesivo-desembarque-acessivel-fora-do-ponto": {
    "category": "Acessibilidade",
    "reference": "DV.02.002"
  },
  "sptrans-seta-de-entrada": {
    "category": "Segurança e portas",
    "reference": "DV.01.005"
  },
  "sptrans-seta-de-saida": {
    "category": "Segurança e portas",
    "reference": "DV.01.005"
  },
  "sptrans-adesivo-perigo-trolebus": {
    "category": "Segurança e portas",
    "reference": "DV.01.013"
  },
  "sptrans-adesivo-refletivo": {
    "category": "Segurança e portas",
    "reference": "DV.01.021"
  },
  "sptrans-adesivo-identificacao-de-velocidade-maxima": {
    "category": "Segurança e portas",
    "reference": "DV.01.031"
  },
  "sptrans-adesivo-ponto-cego-modelo-atualizado": {
    "category": "Segurança e portas",
    "reference": "ENG.01.003.26"
  },
  "sptrans-adesivo-bloqueio-de-porta": {
    "category": "Segurança e portas",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-cuidado-com-as-portas": {
    "category": "Segurança e portas",
    "reference": "DV.02.008"
  },
  "sptrans-adesivo-aviso-de-proibicao-de-fumar": {
    "category": "Segurança e portas",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-aviso-de-uso-de-fones-de-ouvido": {
    "category": "Segurança e portas",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-respeito-ao-idoso": {
    "category": "Segurança e portas",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-desembarque-seguro-noturno": {
    "category": "Segurança e portas",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-combinado-de-desembarque-seguro-e-acessivel": {
    "category": "Segurança e portas",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-disque-denuncia-modelo-1": {
    "category": "Informativos",
    "reference": "DV.01.014"
  },
  "sptrans-adesivo-disque-denuncia-modelo-2": {
    "category": "Informativos",
    "reference": "DV.01.014"
  },
  "sptrans-adesivo-denuncia-de-violencia-contra-a-mulher-180": {
    "category": "Informativos",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-sp156-interno": {
    "category": "Informativos",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-desinsetizacao": {
    "category": "Informativos",
    "reference": "DV.02.009"
  },
  "sptrans-adesivo-aviso-de-filmagem-smart-sampa": {
    "category": "Informativos",
    "reference": "DV.01.010.25"
  },
  "sptrans-adesivo-aviso-de-filmagem-e-wi-fi": {
    "category": "Informativos",
    "reference": "DV.01.029"
  },
  "sptrans-adesivo-unificado-modelo-2026": {
    "category": "Informativos",
    "reference": "DV.01.003.26"
  },
  "sptrans-adesivo-unificado-modelo-anterior": {
    "category": "Informativos",
    "reference": "DV.02.003"
  },
  "sptrans-adesivo-prefixo-interno": {
    "category": "Informativos",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-assento-exclusivo-para-cobrador": {
    "category": "Informativos",
    "reference": "DV.02.010"
  },
  "sptrans-adesivo-catraca-exclusiva": {
    "category": "Informativos",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-gratuidades-no-transporte": {
    "category": "Informativos",
    "reference": "DV.02.004"
  },
  "sptrans-adesivo-ar-condicionado": {
    "category": "Tarifa e tecnologias",
    "reference": "DV.01.015"
  },
  "sptrans-adesivo-usb": {
    "category": "Tarifa e tecnologias",
    "reference": "DV.01.015"
  },
  "sptrans-adesivo-wi-fi-lateral": {
    "category": "Tarifa e tecnologias",
    "reference": "DV.01.015"
  },
  "sptrans-adesivo-recarga-do-bilhete-unico": {
    "category": "Tarifa e tecnologias",
    "reference": "DV.01.033"
  },
  "sptrans-adesivo-tarifa-porta-de-embarque": {
    "category": "Tarifa e tecnologias",
    "reference": "DV.01.033"
  },
  "sptrans-adesivo-tarifa-interno": {
    "category": "Tarifa e tecnologias",
    "reference": "DV.02.002"
  },
  "sptrans-adesivo-pagamento-por-cartao": {
    "category": "Tarifa e tecnologias",
    "reference": "DV.01.033"
  },
  "sptrans-adesivo-pagamento-por-qr-code": {
    "category": "Tarifa e tecnologias",
    "reference": "DV.01.033"
  },
  "sptrans-adesivo-wi-fi-porta-de-embarque": {
    "category": "Tarifa e tecnologias",
    "reference": "DV.01.033"
  },
  "sptrans-adesivo-uso-de-mascara-modelo-historico": {
    "category": "Tarifa e tecnologias",
    "reference": "DV.01.033"
  },
  "sptrans-adesivo-ecofrota": {
    "category": "Comunicação especial",
    "reference": "DV.01.025"
  },
  "sptrans-letra-s-veiculo-eletrico": {
    "category": "Comunicação especial",
    "reference": "ENG.01.002.25"
  },
  "sptrans-adesivo-bicicleta-embarcada-externo": {
    "category": "Comunicação especial",
    "reference": "DV.01.028"
  },
  "sptrans-adesivo-bicicleta-embarcada-interno": {
    "category": "Comunicação especial",
    "reference": "DV.02.012"
  },
  "sptrans-adesivo-campanha-institucional": {
    "category": "Comunicação especial",
    "reference": "DV.01.024"
  },
  "sptrans-adesivo-campanha-comemorativa": {
    "category": "Comunicação especial",
    "reference": "DV.01.024"
  },
  "sptrans-adesivo-identificacao-veiculo-eletrico": {
    "category": "Comunicação especial",
    "reference": "MIV V.E. 07/2026"
  },
  "sptrans-adesivo-mensagem-institucional-interna": {
    "category": "Comunicação especial",
    "reference": "EP.04.001"
  },
  "d7009adb-6be0-444b-bebd-5a7d63bb9d55": {
    "category": "Acessibilidade",
    "reference": "DV.02.007"
  }
};
export const categories = Array.from(new Set(Object.values(metadata).map(m=>m.category))).sort().concat('Outros materiais');
export const categoryOf = (m:any) => metadata[m.id]?.category || 'Outros materiais';
const norm = (s:string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const matchesMaterial = (m:any,search:string,category:string) =>
 (!category || categoryOf(m)===category) && norm(m.name+' '+(metadata[m.id]?.reference||'')).includes(norm(search.trim()));
export function CatalogSearch({search,setSearch,category,setCategory}:any) {
 return <div className="catalog-search"><label>Pesquisar material<input type="search" placeholder="Ex.: cavalete, faixa, itinerário…" value={search} onChange={e=>setSearch(e.target.value)}/></label><label>Categoria<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">Todas as categorias</option>{categories.map(x=><option key={x}>{x}</option>)}</select></label></div>
}
const brl=(value:number)=>value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function CatalogRow({m,qty,unit,admin,api,load}:any){
 const [amount,setAmount]=useState(''),[price,setPrice]=useState(m.price==null?'':String(m.price)),[name,setName]=useState(m.name),[busy,setBusy]=useState(false),[msg,setMsg]=useState('');
 const run=async(action:string,body:any,clear?:()=>void)=>{setBusy(true);setMsg('');try{await api(action,body);clear?.();await load();setMsg('Salvo.')}catch(e:any){setMsg(e.message)}finally{setBusy(false)}};
 return <article className="catalog-card">
  <div className="catalog-head"><span className="catalog-tag">{categoryOf(m)}</span>{metadata[m.id]&&<small>{metadata[m.id].reference}</small>}</div>
  <h3>{m.name}</h3><div className="catalog-balance"><div><small>Estoque nesta garagem</small><strong className={qty<=0?'c-pend':''}>{qty} {m.measure==='un.'?'un.':m.measure}</strong></div>{admin&&<div><small>Preço unitário</small><strong>{m.price==null?'A definir':brl(m.price)}</strong></div>}</div>
  <form onSubmit={e=>{e.preventDefault();const n=Number(amount);if(!Number.isSafeInteger(n)||n<1){setMsg('Informe uma quantidade inteira positiva.');return}run('supply',{unit_id:unit,material_id:m.id,amount:n},()=>setAmount(''))}}><label>Quantidade a adicionar<input type="number" min="1" max="1000000" step="1" required value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0"/></label><button disabled={busy}>Adicionar ao estoque</button></form>
  {admin&&<><form onSubmit={e=>{e.preventDefault();run('price',{id:m.id,price})}}><label>Preço unitário (R$)<input type="number" min="0" max="999999999" step=".01" value={price} onChange={e=>setPrice(e.target.value)} placeholder="Sem preço"/></label><button disabled={busy}>Salvar preço</button></form><details><summary>Editar nome do material</summary><form onSubmit={e=>{e.preventDefault();run('material',{id:m.id,name})}}><label>Nome<input required maxLength={200} value={name} onChange={e=>setName(e.target.value)}/></label><button disabled={busy}>Salvar nome</button></form></details></>}
  <p role="status" className="catalog-msg">{msg}</p>
 </article>
}
export default function Catalog({data,unit,admin,api,load}:any){
 const [search,setSearch]=useState(''),[category,setCategory]=useState(''),[filter,setFilter]=useState('all'),[adding,setAdding]=useState(false),[message,setMessage]=useState('');
 const [name,setName]=useState(''),[price,setPrice]=useState(''),[busy,setBusy]=useState(false);
 const stock=(m:any)=>data.stock.find((x:any)=>x.unit_id===unit&&x.material_id===m.id)?.qty??0;
 const visible=data.materials.filter((m:any)=>matchesMaterial(m,search,category)&&(filter==='all'||(filter==='zero'?stock(m)<=0:filter==='in'?stock(m)>0:m.price==null)));
 const create=async(e:any)=>{e.preventDefault();setBusy(true);try{await api('materials',{name,price});setName('');setPrice('');await load();setMessage('Material cadastrado.')}catch(x:any){setMessage(x.message)}finally{setBusy(false)}};
 return <section className="catalog"><div className="catalog-hero"><div><small>COMUNICAÇÃO VISUAL • ESTOQUE</small><h2>Catálogo de materiais</h2><p>Selecione os adesivos, placas e cavaletes da garagem. Cadastre preços e quantidades sem recriar os itens.</p></div><a href="https://www.sptrans.com.br/manuais-tecnicos-e-resolucoes/manual-de-identidade-visual-dos-veiculos/" target="_blank" rel="noreferrer">Manual SPTrans ↗</a></div>
 <div className="catalog-kpis"><div><small>Materiais cadastrados</small><strong>{data.materials.length}</strong></div><div><small>Com estoque</small><strong>{data.materials.filter((m:any)=>stock(m)>0).length}</strong></div><div><small>Sem estoque</small><strong>{data.materials.filter((m:any)=>stock(m)<=0).length}</strong></div>{admin&&<div><small>Sem preço</small><strong>{data.materials.filter((m:any)=>m.price==null).length}</strong></div>}</div>
 <CatalogSearch search={search} setSearch={setSearch} category={category} setCategory={setCategory}/>
 <div className="catalog-tools"><label>Situação<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Todos</option><option value="in">Com estoque</option><option value="zero">Sem estoque</option>{admin&&<option value="price">Sem preço</option>}</select></label>{admin&&<button type="button" onClick={()=>setAdding(!adding)}>{adding?'Fechar cadastro':'+ Novo material'}</button>}</div>
 {adding&&admin&&<form className="catalog-card" onSubmit={create}><label>Nome do material<input required maxLength={200} value={name} onChange={e=>setName(e.target.value)}/></label><label>Preço inicial (opcional)<input type="number" min="0" step=".01" value={price} onChange={e=>setPrice(e.target.value)}/></label><button disabled={busy}>Cadastrar</button><p role="status">{message}</p></form>}
 <p>{visible.length} material(is) encontrado(s)</p><div className="catalog-grid">{visible.map((m:any)=><CatalogRow key={unit+':'+m.id+':'+m.price+':'+m.name} m={m} qty={stock(m)} unit={unit} admin={admin} api={api} load={load}/>)}</div>{!visible.length&&<p>Nenhum material corresponde aos filtros.</p>}</section>
}
