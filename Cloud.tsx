import {useEffect,useState} from 'react';
import * as I from 'lucide-react';
import {report} from './report';
const key='cic-token';
const names=(r:any)=>JSON.parse(r.items).map((i:any)=>i.name+((Number(i.quantity)||1)>1?' ×'+i.quantity:'')).join(', ');
async function api(path:string,body?:any):Promise<any>{const form=body instanceof FormData;
 const r=await fetch('/api/'+path,{method:body?'POST':'GET',body:body?(form?body:JSON.stringify(body)):undefined,headers:{authorization:'Bearer '+(sessionStorage.getItem(key)||''),...(body&&!form?{'content-type':'application/json'}:{})}});
 const d:any=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Falha na conexão.');return d}
const menu:[string,any,number?][]=[['Enviar recibo',I.Camera],['Meus recibos',I.ReceiptText],['Histórico da unidade',I.History],['Solicitar materiais',I.PaintBucket],
 ...['Visão geral','OS pendentes','Unidades','Funcionários','Veículos','Materiais e preços','Serviços','Recibos / O.S.','Pendentes e devolvidos','Faltas e solicitações','Estoque por unidade','Relatórios','Cobrança','Equipamentos','Usuários e acessos','Auditoria e configurações'].map((n,i):[string,any,number]=>[n,[I.LayoutDashboard,I.AlertCircle,I.Warehouse,I.Users,I.Bus,I.PaintBucket,I.PaintRoller,I.ReceiptText,I.Clock3,I.AlertTriangle,I.Boxes,I.ChartNoAxesCombined,I.FileText,I.Wrench,I.KeyRound,I.ShieldCheck][i],1])];
export default function Cloud(){
 const [intro,setIntro]=useState(true),[data,setData]=useState<any>(null),[page,setPage]=useState(''),[msg,setMsg]=useState(''),[setup,setSetup]=useState(false);
 const load=()=>api('data').then(setData);
 useEffect(()=>{if(sessionStorage.getItem(key))load().catch(()=>sessionStorage.removeItem(key));const t=setTimeout(()=>setIntro(false),3200);return ()=>clearTimeout(t)},[]);
 const submit=(path:string,after?:()=>any)=>async(e:any)=>{e.preventDefault();const el=e.currentTarget;setMsg('Enviando…');try{const r=await api(path,Object.fromEntries(new FormData(el)));if(r.token){sessionStorage.setItem(key,r.token)}el.reset();setMsg('Salvo.');await after?.()}catch(x:any){setMsg(x.message)}};
 const brand=<div className="c-brand"><img src="/assets/intro-cic-art-static.jpg" alt="Personagem do CIC Art"/><h1>CIC <span>ART</span></h1></div>;
 if(intro)return <div className="c c-brand" onClick={()=>setIntro(false)}><img src="/assets/intro-cic-art.gif" alt="Abertura do CIC Art"/><h1>CIC <span>ART</span></h1><small>Toque para pular</small></div>;
 if(!data)return <div className="c">{brand}<form onSubmit={submit(setup?'setup':'login',async()=>{if(setup){setSetup(false);setMsg('Administrador criado. Entre.')}else{await load();setMsg('')}})}>
  {setup&&<><input name="key" type="password" placeholder="Chave de instalação" required/><input name="name" placeholder="Seu nome" required/></>}
  <input name="email" type="email" placeholder="E-mail" required/><input name="password" type="password" placeholder="Senha" required/><button>{setup?'Criar administrador':'Entrar'}</button></form><p role="status">{msg}</p><a onClick={()=>setSetup(!setup)}>{setup?'Voltar ao login':'Primeira instalação'}</a></div>;
 const {me}=data,admin=me.role==='ADMIN';
 const supplyMenu:[string,any][]=[['Consulta de O.S.',I.ReceiptText],['Estoque por unidade',I.Boxes],['Faltas das unidades',I.AlertTriangle],['Funcionários e garagens',I.Users],['Registrar fornecimento',I.Truck],['Histórico de fornecimentos',I.History]];
 const items:any[]=me.role==='SUPPLY'?supplyMenu:menu.filter(m=>admin?m[2]:!m[2]&&(m[0]!=='Histórico da unidade'||me.history));
 if(!admin&&me.can_edit)items.push(['Editar adesivos',I.Pencil]);
 const leave=async()=>{await api('logout').catch(()=>{});sessionStorage.removeItem(key);setData(null);setPage('');setMsg('')};
 if(!page)return <div className="c"><div className="c-top"><span>{me.name}</span><button onClick={leave} aria-label="Sair"><I.LogOut/></button></div>{brand}<div className={admin?'c-grid three':'c-grid'}>{items.map(([n,Icon])=><button key={n} onClick={()=>{setPage(n);setMsg('');load().catch(leave)}}><Icon size={admin?36:52} strokeWidth={1.5}/>{n}{data.pending>0&&(n==='OS pendentes'||(!admin&&n==='Meus recibos'))&&<span className="c-badge" aria-label={data.pending+' pendente(s)'}>{data.pending}</span>}</button>)}</div></div>;
 const units=<select name="unit_id" required><option value="">Unidade</option>{data.units.map((u:any)=><option key={u.id} value={u.id}>{u.name}</option>)}</select>;
 const rows=(list:any[],f:(x:any)=>string)=><ul>{list.map(x=><li key={x.id}>{f(x)}</li>)}</ul>;
 const input=(name:string,placeholder:string,type='text')=><input name={name} type={type} placeholder={placeholder} required/>;
 const cad=(path:string,fields:any,list:any)=><><form onSubmit={submit(path,load)}>{fields}<button>Cadastrar</button></form>{list}</>;
 return <div className="c"><div className="c-top"><button onClick={()=>{setPage('');setMsg('')}} aria-label="Voltar"><I.ArrowLeft/></button><b>{page}</b><span/></div><p role="status">{msg}</p>{
  page==='Enviar recibo'?<Send data={data} setMsg={setMsg} load={load}/>:
  page==='OS pendentes'?<List key={page} admin={admin} scope="pending" refresh={load}/>:
  ['Meus recibos','Histórico da unidade','Recibos / O.S.','Consulta de O.S.'].includes(page)?<List key={page} admin={admin} cats={admin&&page!=='Meus recibos'} scope={page==='Meus recibos'?'mine':admin?'all':'unit'} refresh={load}/>:
  page==='Cobrança'?<Pay/>:
  page==='Relatórios'?<Report units={data.units}/>:
  page==='Materiais e preços'?cad('materials',<>{input('name','Nome do material')}{input('measure','Unidade de medida (un., m, L)')}<input name="price" type="number" min="0" step="0.01" placeholder="Preço em R$ (opcional)"/><b>Em quais unidades esse material existe? Digite a quantidade enviada em cada uma (0 = ainda sem estoque). Deixe em branco onde ele não existe.</b>{data.units.map((u:any)=><label key={u.id} className="c-qty"><span>{u.name}</span><input name={'qty_'+u.id} type="number" min="0" step="1" placeholder="—" aria-label={'Quantidade na unidade '+u.name}/></label>)}</>,
   <ul>{data.materials.map((m:any)=><li key={m.id+':'+m.price+m.name+m.measure}>{m.name} ({m.measure})<Edit m={m} submit={submit} load={load}/><form onSubmit={submit('price',load)}><input type="hidden" name="id" value={m.id}/><input name="price" type="number" min="0" step="0.01" placeholder="Sem preço (R$)" defaultValue={m.price??''}/><button>Salvar preço</button></form></li>)}</ul>):
  page==='Unidades'?cad('units',input('name','Nome da unidade'),rows(data.units,u=>u.name)):
  page==='Veículos'?cad('vehicles',<>{units}{input('prefix','Prefixo')}</>,rows(data.vehicles,v=>v.prefix+' · '+(data.units.find((u:any)=>u.id===v.unit_id)?.name||''))):
  page==='Estoque por unidade'?<Stock data={data} admin={admin} submit={submit} load={load}/>:

  page==='Editar adesivos'?<ul>{data.materials.map((m:any)=><li key={m.id+m.name+m.measure}><Edit m={m} submit={submit} load={load}/></li>)}</ul>:
  page==='Funcionários e garagens'?(data.users.length?<ul>{data.users.map((u:any)=><li key={u.id}><b>{u.name}</b><Move u={u} units={data.units} setMsg={setMsg} load={load}/></li>)}</ul>:<p>Nenhum funcionário nas suas garagens.</p>):
  page==='Funcionários'?<Staff data={data} units={units} submit={submit} load={load} setMsg={setMsg}/>:
  <p>Esta função ainda não está disponível.</p>}</div>}
function Report({units}:any){const [from,setFrom]=useState(''),[to,setTo]=useState(''),[unit,setUnit]=useState(''),[file,setFile]=useState<any>(),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 const change=(f:(v:string)=>void)=>(e:any)=>{f(e.target.value);setFile(undefined);setMsg('')};
 const make=async(e:any)=>{e.preventDefault();setBusy(true);setMsg('');setFile(undefined);
  try{const start=from?new Date(from+'T00:00').getTime():0,end=to?new Date(to+'T00:00'):null;end?.setDate(end.getDate()+1);
   const all:any[]=await api(`receipts?scope=export&from=${start}&to=${end?end.getTime():''}`);
   if(all.length>5000)throw new Error('Mais de 5.000 recibos. Escolha um período menor.');
   const list=all.filter(r=>!unit||r.unit_id===unit);if(!list.length)throw new Error('Nenhum recibo nesse filtro.');
   const out=report(list);setFile({...out,url:URL.createObjectURL(out.blob),name:'cic-art-recibos.xlsx',n:list.length})}catch(x:any){setMsg(x.message)}setBusy(false)};
 return <><form onSubmit={make}><label>De (opcional)<input type="date" value={from} onChange={change(setFrom)}/></label><label>Até (opcional)<input type="date" value={to} onChange={change(setTo)}/></label>
  <select value={unit} onChange={change(setUnit)}><option value="">Todas as unidades</option>{units.map((u:any)=><option key={u.id} value={u.id}>{u.name}</option>)}</select><button disabled={busy}>Gerar planilha</button></form><p role="status">{msg}</p>
  {file&&<ul>{file.per.map((p:any,k:number)=><li key={p.id||k}><b>Prefixo {p.prefix} · O.S. {p.os}</b><br/>Serviço feito: {p.service}<br/>{p.date} · {p.value==null?'sem preço':p.value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}{p.partial&&p.value!=null?' (falta preço)':''}</li>)}</ul>}
  {file&&<p>{file.n} recibo(s).<br/>Total: <b>{file.total.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</b><br/>A pagar: <b>{file.due.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</b>{file.missing>0&&<><br/><b>Atenção: {file.missing} item(ns) sem preço fora da soma.</b></>}<br/><a href={file.url} download={file.name}>Baixar planilha (Excel)</a></p>}</>}
function Staff({data,units,submit,load,setMsg}:any){const [kind,setKind]=useState('EMPLOYEE');
 return <><form onSubmit={submit('users',load)}><select name="role" value={kind} onChange={e=>setKind(e.target.value)}><option value="EMPLOYEE">Funcionário</option><option value="SUPPLY">Responsável pelas garagens</option></select>
  <input name="name" placeholder="Nome" required/><input name="email" type="email" placeholder="E-mail" required/><input name="password" type="password" placeholder="Senha (12 ou mais)" required/>
  {kind==='EMPLOYEE'?<>{units}<label><input type="checkbox" name="history"/> Ver histórico da unidade</label></>:<><b>Unidades sob responsabilidade</b>{data.units.map((u:any)=><label key={u.id}><input type="checkbox" name={'unit_'+u.id}/> {u.name}</label>)}</>}<button>Cadastrar</button></form>
  <ul>{data.users.filter((u:any)=>u.role!=='ADMIN').map((u:any)=><li key={u.id}>{u.role==='SUPPLY'?<>{u.name} — Garagens: {data.units.filter((n:any)=>data.links.some((l:any)=>l.user_id===u.id&&l.unit_id===n.id)).map((n:any)=>n.name).join(', ')}</>:<label>{u.name} — ver histórico <input type="checkbox" checked={!!u.history} onChange={e=>api('history',{id:u.id,history:e.target.checked}).then(load).catch(x=>setMsg(x.message))}/></label>}{u.role!=='SUPPLY'&&<Move u={u} units={data.units} setMsg={setMsg} load={load}/>}<label style={{display:'block',marginTop:10}}><input type="checkbox" checked={!!u.can_edit} onChange={e=>api('editor',{id:u.id,can_edit:e.target.checked}).then(load).catch(x=>setMsg(x.message))}/> Pode editar adesivos</label></li>)}</ul></>}
function Move({u,units,setMsg,load}:any){return <label style={{display:'block',marginTop:10}}>Garagem <select value={u.unit_id||''} onChange={e=>api('move',{id:u.id,unit_id:e.target.value}).then(load).then(()=>setMsg('Garagem alterada.')).catch(x=>setMsg(x.message))}><option value="" disabled>Escolha</option>{units.map((n:any)=><option key={n.id} value={n.id}>{n.name}</option>)}</select></label>}
function Edit({m,submit,load}:any){return <form onSubmit={submit('material',load)}><input type="hidden" name="id" value={m.id}/><input name="name" aria-label="Nome do adesivo" defaultValue={m.name} required/><input name="measure" aria-label="Unidade de medida" defaultValue={m.measure} required/><button>Salvar nome</button></form>}
function Send({data,setMsg,load}:any){const [qty,setQty]=useState<Record<string,string>>({}),[id,setId]=useState(()=>crypto.randomUUID()),[busy,setBusy]=useState(false);
 const send=async(e:any)=>{e.preventDefault();const el=e.currentTarget,f=new FormData(el);f.set('id',id);
  const items=data.materials.map((m:any)=>({id:m.id,quantity:parseInt(qty[m.id]||'0',10)||0})).filter((i:any)=>i.quantity>0);
  if(!items.length){setMsg('Informe a quantidade de ao menos um material.');return}
  f.set('items',JSON.stringify(items));setBusy(true);
  try{const p=f.get('photo') as File;if(p&&p.size)f.set('photo',await shrink(p),'os.jpg');else f.delete('photo');
   await api('receipts',f);const pend=!String(f.get('os')||'').trim();el.reset();setQty({});setId(crypto.randomUUID());
   setMsg(pend?'Recibo enviado como PENDENTE (falta o número da O.S.). Complete em "Meus recibos".':'Recibo enviado.');load().catch(()=>{})}catch(x:any){setMsg(x.message)}setBusy(false)};
 return <form onSubmit={send}><input name="os" placeholder="Número da O.S. (sem número = pendente)"/><input name="prefix" list="prefixos" placeholder="Prefixo do veículo (digite)" autoComplete="off" maxLength={20} required/><datalist id="prefixos">{data.vehicles.map((v:any)=><option key={v.id} value={v.prefix}/>)}</datalist><small>Se o prefixo for novo, ele fica salvo para os próximos recibos.</small>
  <b>O que foi colocado no ônibus (digite a quantidade)</b>{!data.materials.length&&<p>Nenhum material cadastrado.</p>}
  {data.materials.map((m:any)=><label key={m.id} className="c-qty"><span>{m.name}</span><input type="number" inputMode="numeric" min="0" max="999" step="1" placeholder="0" value={qty[m.id]??''} onChange={e=>setQty({...qty,[m.id]:e.target.value})} aria-label={'Quantidade de '+m.name}/></label>)}
  <label>Foto da O.S. (opcional)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"/></label><button disabled={busy}>Enviar recibo</button></form>}
function Complete({r,onDone,fail}:any){const [busy,setBusy]=useState(false);
 const go=async(e:any)=>{e.preventDefault();const f=new FormData(e.currentTarget);f.set('id',r.id);setBusy(true);
  try{const p=f.get('photo') as File;if(p&&p.size)f.set('photo',await shrink(p),'os.jpg');else f.delete('photo');await api('complete',f);await onDone()}catch(x:any){fail(x.message)}setBusy(false)};
 return <form onSubmit={go}><input name="os" placeholder="Número da O.S." defaultValue={r.os}/><label>Foto da O.S. (opcional)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"/></label><button disabled={busy}>Salvar O.S.</button></form>}
function Stock({data,admin,submit,load}:any){const [uid,setUid]=useState(''),unit=data.units.find((u:any)=>u.id===uid);
 const qty=(u:string,m:string)=>data.stock.find((x:any)=>x.unit_id===u&&x.material_id===m)?.qty??0;
 if(!unit)return <><p>Toque na unidade para ver o estoque dela.</p><ul>{data.units.map((u:any)=><li key={u.id}><button type="button" style={{width:'100%'}} onClick={()=>setUid(u.id)}>{u.name}</button></li>)}</ul></>;
 return <><button type="button" onClick={()=>setUid('')}>‹ Todas as unidades</button><h3>{unit.name}</h3>
  {admin&&<form onSubmit={submit('stock',load)}><input type="hidden" name="unit_id" value={unit.id}/><select name="material_id" required><option value="">Material</option>{data.materials.map((m:any)=><option key={m.id} value={m.id}>{m.name}</option>)}</select><input name="amount" type="number" step="1" placeholder="Quantidade enviada (use - para corrigir)" required/><button>Lançar no estoque</button></form>}
  <ul>{data.materials.filter((m:any)=>data.avail.some((a:any)=>a.unit_id===unit.id&&a.material_id===m.id)).map((m:any)=>{const n=qty(unit.id,m.id);return <li key={m.id} className={n<0?'c-neg':''}>{m.name}: <b>{n}</b>{n<0&&' (negativo, conferir)'}</li>})}</ul></>}





function Pay(){const [week,setWeek]=useState(0),[list,setList]=useState<any[]>(),[sel,setSel]=useState<string[]>([]),[msg,setMsg]=useState(''),[photo,setPhoto]=useState(''),[busy,setBusy]=useState(false),[version,setVersion]=useState(0);
 const now=new Date(),monday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+6)%7+week*7),next=new Date(monday.getFullYear(),monday.getMonth(),monday.getDate()+7);
 useEffect(()=>{let on=true;setList(undefined);setSel([]);setPhoto('');api(`receipts?scope=week&from=${monday.getTime()}&to=${next.getTime()}`).then(l=>on&&setList(l)).catch(e=>on&&setMsg(e.message));return ()=>{on=false}},[week,version]);
 const open=list?.filter(r=>!r.paid)||[];
 const view=async(id:string)=>{const r=await fetch('/api/photos/'+id,{headers:{authorization:'Bearer '+sessionStorage.getItem(key)}});if(r.ok)setPhoto(URL.createObjectURL(await r.blob()));else setMsg('Foto não disponível.')};
 const pay=async()=>{if(!confirm(`Marcar ${sel.length} recibo(s) como pago(s)? As fotos serão apagadas e não poderão ser recuperadas.`))return;setBusy(true);
  try{for(let i=0;i<sel.length;i+=50)await api('pay',{ids:sel.slice(i,i+50)});setMsg('Pagamento registrado.')}catch(e:any){setMsg(e.message)}setBusy(false);setVersion(v=>v+1)};
 return <><div className="c-top"><button disabled={busy} onClick={()=>setWeek(week-1)}>‹ Anterior</button><b>{monday.toLocaleDateString('pt-BR')} a {new Date(next.getTime()-1).toLocaleDateString('pt-BR')}</b><button disabled={busy||week>=0} onClick={()=>setWeek(week+1)}>Próxima ›</button></div>
  <p role="status">{msg}</p>{photo&&<img className="c-photo" src={photo} alt="Foto da O.S." onClick={()=>setPhoto('')}/>}
  <p>{!list?'Carregando…':`${open.length} a pagar`}{list?.length===500&&' · limite de 500 atingido'}</p>
  {open.length>0&&<label><input type="checkbox" disabled={busy} checked={sel.length===open.length} onChange={e=>setSel(e.target.checked?open.map(r=>r.id):[])}/> Selecionar todos</label>}
  <ul>{list?.map(r=><li key={r.id}><label>{!r.paid&&<input type="checkbox" disabled={busy} checked={sel.includes(r.id)} onChange={e=>setSel(s=>e.target.checked?[...s,r.id]:s.filter(x=>x!==r.id))}/>} <b>O.S. {r.os} · {r.prefix}</b> · {r.unit}</label><br/>{names(r)}<br/>{Date.now()-r.created>40*864e5&&<b>Atrasada · </b>}<a onClick={()=>view(r.id)}>Ver foto</a></li>)}</ul>
  <button disabled={busy||!sel.length} onClick={pay}>Marcar como pago ({sel.length})</button></>}
async function shrink(file:File):Promise<Blob>{const img=await createImageBitmap(file);
 for(const [max,q] of [[1600,.75],[1280,.65],[1000,.55]]){const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d')!.drawImage(img,0,0,c.width,c.height);
  const b=await new Promise<Blob|null>(r=>c.toBlob(r,'image/jpeg',q));if(b&&b.size<=900000)return b}
 throw new Error('Não foi possível reduzir a foto.')}
function List({scope,admin,cats,refresh}:{scope:string,admin:boolean,cats?:boolean,refresh?:()=>any}){const [list,setList]=useState<any[]>(),[error,setError]=useState(''),[search,setSearch]=useState(''),[photo,setPhoto]=useState(''),[status,setStatus]=useState('all'),[tab,setTab]=useState('open');
 const reload=()=>api('receipts?scope='+scope).then(setList).catch(e=>setError(e.message));
 useEffect(()=>{reload()},[]);
 const DAY=864e5,days=(r:any)=>Math.floor((Date.now()-r.created)/DAY),cat=(r:any)=>r.paid?'paid':days(r)>40?'late':'open';
 // abas por situação; o filtro escolhe quais abas aparecem: todas, só não pagas ou só pagas
 const tabs=[['open','A pagar'],['late','Atrasadas (+40 dias)'],['paid','Pagas']].filter(([k])=>status==='all'||(status==='paid')===(k==='paid')),current=tabs.some(([k])=>k===tab)?tab:tabs[0][0];
 const shown=list?.filter(r=>(!cats||cat(r)===current)&&(r.os+' '+r.prefix).toLowerCase().includes(search));
 const open=async(id:string)=>{const r=await fetch('/api/photos/'+id,{headers:{authorization:'Bearer '+sessionStorage.getItem(key)}});if(r.ok)setPhoto(URL.createObjectURL(await r.blob()));else setError('Foto não disponível.')};
 const pay=async(r:any)=>{if(!confirm('Marcar a O.S. '+r.os+' como paga? A foto será apagada e não poderá ser recuperada.'))return;
  try{await api('pay',{ids:[r.id]});setPhoto('');setList(l=>l?.map(x=>x.id===r.id?{...x,paid:Date.now()}:x))}catch(e:any){setError(e.message)}};
 const done=async()=>{setError('');await reload();await refresh?.()};
 return <>{photo&&<img className="c-photo" src={photo} alt="Foto da O.S." onClick={()=>setPhoto('')}/>}
  {cats&&<><select value={status} onChange={e=>setStatus(e.target.value)} aria-label="Situação"><option value="all">Todas</option><option value="unpaid">Não pagas</option><option value="paid">Pagas</option></select>
   <div>{tabs.map(([k,n])=><button type="button" key={k} aria-pressed={current===k} className={current===k?'c-pick on':'c-pick'} onClick={()=>setTab(k)}>{n} ({list?.filter(r=>cat(r)===k).length??0})</button>)}</div></>}
  <input placeholder="Buscar O.S. ou prefixo" onChange={e=>setSearch(e.target.value.toLowerCase())}/><p>{error||(!shown?'Carregando…':!shown.length?(scope==='pending'?'Nenhuma O.S. pendente.':cats?'Nenhum recibo nesta aba.':'Nenhum recibo.'):'')}</p>
  <ul>{shown?.map(r=><li key={r.id}>{r.os?<b>O.S. {r.os} · {r.prefix}</b>:<b className="c-pend">PENDENTE · {r.prefix} · sem número de O.S.</b>}<br/>{r.unit} · {r.author} · {new Date(r.created).toLocaleString('pt-BR')}<br/>{names(r)}<br/>
   {r.paid?<b>Pago{r.paid>1e12?' em '+new Date(r.paid).toLocaleDateString('pt-BR'):''} · foto apagada</b>:<>{r.os&&days(r)>40&&<b>Atrasada há {days(r)} dias · </b>}{r.photo&&<a onClick={()=>open(r.id)}>Ver foto</a>} {admin&&r.os&&<button onClick={()=>pay(r)}>Marcar como pago</button>}
    {!r.os&&<><br/><small>Sem número de O.S. não dá baixa. Preencha abaixo:</small><Complete r={r} onDone={done} fail={setError}/></>}</>}</li>)}</ul></>}













