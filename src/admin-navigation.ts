export const ADMIN_GROUPS = [
  {title:'Visão geral', pages:['','OS pendentes']},
  {title:'Operacional', pages:['Recibos / O.S.','Unidades','Veículos','Funcionários']},
  {title:'Estoque e fornecimento', pages:['Materiais e preços','Estoque por unidade','Pedidos de material','Histórico de fornecimentos']},
  {title:'Financeiro', pages:['Cobrança']},
  {title:'Documentos', pages:['Relatórios']},
  {title:'Administração', pages:['Meus dados']},
] as const;
export const adminLabel=(page:string)=>page==='OS pendentes'?'O.S. pendentes':page==='Unidades'?'Empresas e garagens':page==='Veículos'?'Frota e veículos':page==='Relatórios'?'Relatórios e planilhas':page==='Cobrança'?'Cobranças':page||'Dashboard';
export const adminGroup=(page:string)=>ADMIN_GROUPS.find(g=>g.pages.some(p=>p===page))?.title||'Visão geral';
export const adminSearch=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
