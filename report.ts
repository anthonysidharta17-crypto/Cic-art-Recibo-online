// Monta a planilha: aba Resumo (total por material) e aba Recibos (um material por linha).
import {xlsx,type Cell,type Sheet} from './xlsx';
export function report(list:any[]){
 const head=(...t:string[]):Cell[]=>t.map(v=>({v,s:2})),sum=new Map<string,{name:string,n:number,due:number,paid:number,missing:number}>();
 const lines:Cell[][]=[];
 for(const r of list)for(const i of JSON.parse(r.items)){
  const has=i.price!=null,cents=has?Math.round(i.price*100):0,q=Number(i.quantity)||1,row=lines.length+2,value=Math.round(cents*q)/100;
  const m=sum.get(i.id||i.name)||{name:i.name,n:0,due:0,paid:0,missing:0};sum.set(i.id||i.name,m);m.n+=q;if(r.paid)m.paid+=Math.round(cents*q);else m.due+=Math.round(cents*q);if(!has)m.missing+=q;
  lines.push([new Date(r.created).toLocaleString('pt-BR'),r.unit,r.prefix,r.os,i.name,q,has?{v:cents/100,s:1}:'sem preço',has?{v:value,f:`F${row}*G${row}`,s:1}:'',r.author,r.paid?'Pago':'A pagar'])}
 const all=[...sum.values()],end=all.length+1,t=(k:'n'|'due'|'paid'|'missing')=>all.reduce((a,m)=>a+m[k],0);
 const total=(col:string,v:number,s:number):Cell=>({v,f:`SUM(${col}2:${col}${end})`,s});
 const summary:Cell[][]=[head('Material','Quantidade','A pagar','Pago','Total','Sem preço'),
  ...all.map((m,k):Cell[]=>[m.name,m.n,{v:m.due/100,s:1},{v:m.paid/100,s:1},{v:(m.due+m.paid)/100,f:`C${k+2}+D${k+2}`,s:1},m.missing]),
  [{v:'TOTAL GERAL',s:2},total('B',t('n'),2),total('C',t('due')/100,3),total('D',t('paid')/100,3),total('E',(t('due')+t('paid'))/100,3),total('F',t('missing'),2)]];
 // primeira aba: uma linha por recibo, só data, prefixo, O.S. e valor
 const per=list.map(x=>{const items=JSON.parse(x.items),priced=items.filter((i:any)=>i.price!=null);
  const cents=priced.reduce((a:number,i:any)=>a+Math.round(Math.round(i.price*100)*(Number(i.quantity)||1)),0);
  return {id:x.id,date:new Date(x.created).toLocaleDateString('pt-BR'),prefix:x.prefix,os:x.os,service:items.map((i:any)=>i.name+((Number(i.quantity)||1)>1?' x'+i.quantity:'')).join(', '),value:priced.length?cents/100:null,partial:priced.length<items.length}});
 const first:Cell[][]=[head('Data','Prefixo','O.S.','Serviço feito','Valor','Observação'),...per.map((p):Cell[]=>[p.date,p.prefix,p.os,p.service,p.value==null?'sem preço':{v:p.value,s:1},p.partial?'falta preço':'']),
  [{v:'TOTAL',s:2},'','','',{v:(t('due')+t('paid'))/100,f:`SUM(E2:E${per.length+1})`,s:3}]];
 const sheets:Sheet[]=[{name:'Prefixos e OS',widths:[14,12,14,40,16,16],rows:first},{name:'Resumo',widths:[28,12,16,16,16,12],rows:summary},
  {name:'Recibos',widths:[18,20,12,14,28,8,16,14,24,12],rows:[head('Data','Unidade','Prefixo','O.S.','Material','Qtd','Valor unitário','Total','Funcionário','Situação'),...lines,
   [{v:'TOTAL',s:2},'','','','','','',{v:(t('due')+t('paid'))/100,f:`SUM(H2:H${lines.length+1})`,s:3}]]}];
 return {per,blob:xlsx(sheets),due:t('due')/100,total:(t('due')+t('paid'))/100,missing:t('missing')}}
