export const ADMIN_GROUPS = [
  {title:'Visão geral', pages:['','OS pendentes']},
  {title:'Operacional', pages:['Recibos / O.S.','Unidades','Veículos','Funcionários']},
  {title:'Estoque e fornecimento', pages:['Materiais e preços','Estoque por unidade','Pedidos de material','Histórico de fornecimentos']},
  {title:'Financeiro', pages:['Cobrança']},
  {title:'Documentos', pages:['Relatórios']},
  {title:'Administração', pages:['Meus dados']},
] as const;
export const SUPPLY_GROUPS = [
 {title:'Visão geral',pages:['','OS pendentes']},
 {title:'Operacional',pages:['Enviar recibo','Meus recibos','Consulta de O.S.','Frota por garagem','Layouts dos ônibus','Funcionários e garagens']},
 {title:'Estoque e fornecimento',pages:['Estoque por unidade','Faltas das unidades','Registrar fornecimento','Pedidos de material','Histórico de fornecimentos']},
] as const;
export const SUPPLY_PAGES=SUPPLY_GROUPS.flatMap(g=>[...g.pages]).filter(p=>p!=='');
export const adminLabel=(page:string)=>page==='Garagem'?'Painel da garagem':page==='Faltas das unidades'?'Faltas de adesivos':page==='OS pendentes'?'O.S. pendentes':page==='Unidades'?'Empresas e garagens':page==='Veículos'?'Frota e veículos':page==='Relatórios'?'Relatórios e planilhas':page==='Cobrança'?'Cobranças':page||'Dashboard';
export const adminGroup=(page:string)=>[...ADMIN_GROUPS,...SUPPLY_GROUPS].find(g=>g.pages.some(p=>p===page))?.title||'Visão geral';
export const adminSearch=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
