import {useEffect,useState} from 'react';
import * as I from 'lucide-react';
import {report} from './report';
const key='cic-token',mail='cic-email';
const tok=()=>localStorage.getItem(key)||sessionStorage.getItem(key)||'';
const clearTok=()=>{localStorage.removeItem(key);sessionStorage.removeItem(key)};
const names=(r:any)=>JSON.parse(r.items).map((i:any)=>i.name+((Number(i.quantity)||1)>1?' ×'+i.quantity:'')).join(', ');
async function api(path:string,body?:any):Promise<any>{const form=body instanceof FormData;
 const r=await fetch('/api/'+path,{method:body?'POST':'GET',body:body?(form?body:JSON.stringify(body)):undefined,headers:{authorization:'Bearer '+tok(),...(body&&!form?{'content-type':'application/json'}:{})}});
 const d:any=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Falha na conexão.');return d}
const menu:[string,any,number?][]=[['Enviar recibo',I.Camera],['Meus recibos',I.ReceiptText],['Histórico da unidade',I.History],['Solicitar materiais',I.PaintBucket],
 ...['OS pendentes','Unidades','Funcionários','Veículos','Materiais e preços','Recibos / O.S.','Estoque por unidade','Relatórios','Cobrança'].map((n,i):[string,any,number]=>[n,[I.AlertCircle,I.Warehouse,I.Users,I.Bus,I.PaintBucket,I.ReceiptText,I.Boxes,I.ChartNoAxesCombined,I.FileText][i],1])];
export default function Cloud(){
 const [intro,setIntro]=useState(true),[data,setData]=useState<any>(null),[page,setPage]=useState(''),[msg,setMsg]=useState(''),[setup,setSetup]=useState(false),[unit,setUnit]=useState('');
 const load=()=>api('data').then(setData);
 useEffect(()=>{if(tok())load().catch(clearTok);const t=setTimeout(()=>setIntro(false),15000);return ()=>clearTimeout(t)},[]);
 const submit=(path:string,after?:()=>any)=>async(e:any)=>{e.preventDefault();const el=e.currentTarget;setMsg('Enviando…');try{const b:any=Object.fromEntries(new FormData(el)),r=await api(path,b);if(r.token){clearTok();(b.remember?localStorage:sessionStorage).setItem(key,r.token);if(b.remember)localStorage.setItem(mail,String(b.email||''));else localStorage.removeItem(mail)}el.reset();setMsg('Salvo.');await after?.()}catch(x:any){setMsg(x.message)}};
 const brand=<div className="c-brand"><img src="/assets/intro-cic-art-static.jpg" alt="Personagem do CIC Art"/><h1>CIC <span>ART</span></h1></div>;
 if(intro)return <div className="c c-brand c-intro" onClick={()=>setIntro(false)}><img src="/assets/intro-cic-art.gif" alt="Abertura do CIC Art"/><h1>CIC <span>ART</span></h1><div className="c-bar"><i/></div></div>;
 if(!data)return <div className="c">{brand}<form autoComplete="on" onSubmit={submit(setup?'setup':'login',async()=>{if(setup){setSetup(false);setMsg('Administrador criado. Entre.')}else{await load();setMsg('')}})}>
  {setup&&<><input name="key" type="password" placeholder="Chave de instalação" required/><input name="name" placeholder="Seu nome" required/></>}
  <input name="email" type="email" placeholder="E-mail" autoComplete="username" defaultValue={localStorage.getItem(mail)||''} required/><input name="password" type="password" placeholder="Senha" autoComplete={setup?'new-password':'current-password'} required/>{!setup&&<label className="c-chk"><input type="checkbox" name="remember" defaultChecked/> Manter conectado neste aparelho</label>}<button>{setup?'Criar administrador':'Entrar'}</button></form><p role="status">{msg}</p><small className="c-ver">Versão 0.7.2</small><br/><a onClick={()=>setSetup(!setup)}>{setup?'Voltar ao login':'Primeira instalação'}</a></div>;
 const {me}=data,admin=me.role==='ADMIN',scoped=admin&&unit&&unit!=='ALL'?unit:'',unitName=scoped?data.units.find((u:any)=>u.id===scoped)?.name:'Todas as unidades';
 const supplyMenu:[string,any][]=[['Consulta de O.S.',I.ReceiptText],['Estoque por unidade',I.Boxes],['Faltas das unidades',I.AlertTriangle],['Funcionários e garagens',I.Users],['Registrar fornecimento',I.Truck],['Histórico de fornecimentos',I.History]];
 const items:any[]=me.role==='SUPPLY'?supplyMenu:menu.filter(m=>admin?m[2]:!m[2]&&(m[0]!=='Histórico da unidade'||me.history));
 if(!admin&&me.can_edit)items.push(['Editar adesivos',I.Pencil]);
 const leave=async()=>{await api('logout').catch(()=>{});clearTok();setData(null);setPage('');setMsg('');setUnit('')};
 if(!page)return <div className="c"><div className="c-top"><span>{me.name}</span><button onClick={leave} aria-label="Sair"><I.LogOut/></button></div>{brand}<div className={admin?'c-grid three':'c-grid'}>{items.map(([n,Icon])=><button key={n} onClick={()=>{setPage(n);setMsg('');setUnit('');load().catch(leave)}}><Icon size={admin?36:52} strokeWidth={1.5}/>{n}{data.pending>0&&(n==='OS pendentes'||(!admin&&n==='Meus recibos'))&&<span className="c-badge" aria-label={data.pending+' pendente(s)'}>{data.pending}</span>}</button>)}</div><p className="c-ver">Versão 0.7.2</p></div>;
 if(admin&&page!=='Unidades'&&!unit){const all=['Relatórios','Cobrança'].includes(page);return <div className="c"><div className="c-top"><button onClick={()=>{setPage('');setMsg('')}} aria-label="Voltar"><I.ArrowLeft/></button><b>{page}</b><span/></div><p><b>Escolha a unidade</b></p><ul>{data.units.map((u:any)=><li key={u.id}><button type="button" className="c-pick c-wide" onClick={()=>setUnit(u.id)}>{u.name}</button></li>)}{all&&<li><button type="button" className="c-pick c-wide" onClick={()=>setUnit('ALL')}>Todas as unidades</button></li>}</ul>{!data.units.length&&<p>Nenhuma unidade cadastrada. Volte e use "Unidades" para cadastrar.</p>}</div>}
 const units=<select name="unit_id" required defaultValue={scoped}><option value="">Unidade</option>{data.units.map((u:any)=><option key={u.id} value={u.id}>{u.name}</option>)}</select>;
 const rows=(list:any[],f:(x:any)=>string)=><ul>{list.map(x=><li key={x.id}>{f(x)}</li>)}</ul>;
 const input=(name:string,placeholder:string,type='text')=><input name={name} type={type} placeholder={placeholder} required/>;
 const cad=(path:string,fields:any,list:any)=><><form onSubmit={submit(path,load)}>{fields}<button>Cadastrar</button></form>{list}</>;
 return <div className="c"><div className="c-top"><button onClick={()=>{setPage('');setMsg('');setUnit('')}} aria-label="Voltar"><I.ArrowLeft/></button><b>{page}</b><span/></div>{admin&&page!=='Unidades'&&<button type="button" className="c-pick c-wide" onClick={()=>setUnit('')}>Unidade: {unitName} · trocar</button>}<p role="status">{msg}</p>{
  page==='Enviar recibo'?<Send data={data} setMsg={setMsg} load={load}/>:
  page==='OS pendentes'?<List key={page} admin={admin} scope="pending" refresh={load} unit={scoped}/>:
  ['Meus recibos','Histórico da unidade','Recibos / O.S.','Consulta de O.S.'].includes(page)?<List key={page} admin={admin} cats={admin&&page!=='Meus recibos'} scope={page==='Meus recibos'?'mine':admin?'all':'unit'} refresh={load} unit={scoped}/>:
  page==='Cobrança'?<Pay unit={scoped}/>:
  page==='Relatórios'?<Report units={data.units} unit0={scoped}/>:
  page==='Materiais e preços'?cad('materials',<>{input('name','Nome do material')}<input name="price" type="number" min="0" step="0.01" placeholder="Preço em R$ (opcional)"/></>,
   <><small>Nome e preço valem para todas as unidades. A quantidade é a da unidade escolhida.</small><ul>{data.materials.map((m:any)=><li key={m.id+':'+m.price+m.name}><p>{m.name}: <b>{data.stock.find((x:any)=>x.unit_id===scoped&&x.material_id===m.id)?.qty??0}</b> nesta unidade</p><Edit m={m} submit={submit} load={load}/><form onSubmit={submit('price',load)}><input type="hidden" name="id" value={m.id}/><input name="price" type="number" min="0" step="0.01" placeholder="Sem preço (R$)" defaultValue={m.price??''}/><button>Salvar preço</button></form></li>)}</ul></>):
  page==='Unidades'?cad('units',input('name','Nome da unidade'),rows(data.units,u=>u.name)):
  page==='Veículos'?cad('vehicles',<>{units}{input('prefix','Prefixo')}</>,rows(data.vehicles.filter((v:any)=>!scoped||v.unit_id===scoped),v=>v.prefix+' · '+(data.units.find((u:any)=>u.id===v.unit_id)?.name||''))):
  page==='Estoque por unidade'?<Stock data={data} admin={admin} submit={submit} load={load} unit={scoped}/>:

  page==='Editar adesivos'?<ul>{data.materials.map((m:any)=><li key={m.id+m.name}><Edit m={m} submit={submit} load={load}/></li>)}</ul>:
  page==='Funcionários e garagens'?(data.users.length?<ul>{data.users.map((u:any)=><li key={u.id}><b>{u.name}</b><Move u={u} units={data.units} setMsg={setMsg} load={load}/></li>)}</ul>:<p>Nenhum funcionário nas suas garagens.</p>):
  page==='Funcionários'?<Staff data={data} units={units} submit={submit} load={load} setMsg={setMsg} scoped={scoped}/>:
  <p>Esta função ainda não está disponível.</p>}</div>}
function Report({units,unit0}:any){const [from,setFrom]=useState(''),[to,setTo]=useState(''),[unit,setUnit]=useState(unit0||''),[file,setFile]=useState<any>(),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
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
function Staff({data,units,submit,load,setMsg,scoped}:any){const [kind,setKind]=useState('EMPLOYEE');
 return <><form onSubmit={submit('users',load)}><select name="role" value={kind} onChange={e=>setKind(e.target.value)}><option value="EMPLOYEE">Funcionário</option><option value="SUPPLY">Responsável pelas garagens</option></select>
  <input name="name" placeholder="Nome" required/><input name="email" type="email" placeholder="E-mail" required/><input name="password" type="password" placeholder="Senha (12 ou mais)" required/>
  {kind==='EMPLOYEE'?<>{units}<label><input type="checkbox" name="history"/> Ver histórico da unidade</label></>:<><b>Unidades sob responsabilidade</b>{data.units.map((u:any)=><label key={u.id}><input type="checkbox" name={'unit_'+u.id} defaultChecked={u.id===scoped}/> {u.name}</label>)}</>}<button>Cadastrar</button></form>
  <ul>{data.users.filter((u:any)=>u.role!=='ADMIN'&&(!scoped||(u.role==='SUPPLY'?data.links.some((l:any)=>l.user_id===u.id&&l.unit_id===scoped):u.unit_id===scoped))).map((u:any)=><li key={u.id}>{u.role==='SUPPLY'?<>{u.name} — Garagens: {data.units.filter((n:any)=>data.links.some((l:any)=>l.user_id===u.id&&l.unit_id===n.id)).map((n:any)=>n.name).join(', ')}</>:<label>{u.name} — ver histórico <input type="checkbox" checked={!!u.history} onChange={e=>api('history',{id:u.id,history:e.target.checked}).then(load).catch(x=>setMsg(x.message))}/></label>}{u.role!=='SUPPLY'&&<Move u={u} units={data.units} setMsg={setMsg} load={load}/>}<label style={{display:'block',marginTop:10}}><input type="checkbox" checked={!!u.can_edit} onChange={e=>api('editor',{id:u.id,can_edit:e.target.checked}).then(load).catch(x=>setMsg(x.message))}/> Pode editar adesivos</label></li>)}</ul></>}
function Move({u,units,setMsg,load}:any){return <label style={{display:'block',marginTop:10}}>Garagem <select value={u.unit_id||''} onChange={e=>api('move',{id:u.id,unit_id:e.target.value}).then(load).then(()=>setMsg('Garagem alterada.')).catch(x=>setMsg(x.message))}><option value="" disabled>Escolha</option>{units.map((n:any)=><option key={n.id} value={n.id}>{n.name}</option>)}</select></label>}
function Edit({m,submit,load}:any){return <form onSubmit={submit('material',load)}><input type="hidden" name="id" value={m.id}/><input name="name" aria-label="Nome do adesivo" defaultValue={m.name} required/><button>Salvar nome</button></form>}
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
function Stock({data,admin,submit,load,unit}:any){const only=unit||(data.units.length===1?data.units[0].id:''),[mode,setMode]=useState(admin?'':'search'),[uid,setUid]=useState(only),sel=data.units.find((u:any)=>u.id===uid);
 const qty=(u:string,m:string)=>data.stock.find((x:any)=>x.unit_id===u&&x.material_id===m)?.qty??0;
 const opts=data.units.map((u:any)=><option key={u.id} value={u.id}>{u.name}</option>);
 if(!mode)return <><button type="button" className="c-big" onClick={()=>setMode('launch')}>Fazer lançamentos</button><button type="button" className="c-big" onClick={()=>setMode('search')}>Pesquisar quantidade por unidade</button></>;
 const back=admin&&<button type="button" onClick={()=>setMode('')}>‹ Estoque</button>;
 if(mode==='launch')return <>{back}<form onSubmit={submit('stock',load)}><select name="unit_id" required defaultValue={uid}><option value="">Unidade</option>{opts}</select><select name="material_id" required><option value="">Material</option>{data.materials.map((m:any)=><option key={m.id} value={m.id}>{m.name}</option>)}</select><input name="amount" type="number" step="1" placeholder="Quantidade que entrou (use - para corrigir)" required/><button>Lançar no estoque</button></form></>;
 if(!sel)return <>{back}<p>Toque na unidade para ver as quantidades.</p><ul>{data.units.map((u:any)=><li key={u.id}><button type="button" className="c-wide" onClick={()=>setUid(u.id)}>{u.name}</button></li>)}</ul></>;
 return <>{back}{!only&&<button type="button" onClick={()=>setUid('')}>‹ Todas as unidades</button>}<h3>{sel.name}</h3>
  <ul>{data.materials.map((m:any)=>{const n=qty(sel.id,m.id);return <li key={m.id} className={n<0?'c-neg':''}>{m.name}: <b>{n}</b>{n<0&&' (negativo, conferir)'}</li>})}</ul></>}

function Pay({unit}:{unit?:string}){const [week,setWeek]=useState(0),[list,setList]=useState<any[]>(),[sel,setSel]=useState<string[]>([]),[msg,setMsg]=useState(''),[photo,setPhoto]=useState(''),[busy,setBusy]=useState(false),[version,setVersion]=useState(0);
 const now=new Date(),monday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+6)%7+week*7),next=new Date(monday.getFullYear(),monday.getMonth(),monday.getDate()+7);
 useEffect(()=>{let on=true;setList(undefined);setSel([]);setPhoto('');api(`receipts?scope=week&from=${monday.getTime()}&to=${next.getTime()}`).then(l=>on&&setList(l)).catch(e=>on&&setMsg(e.message));return ()=>{on=false}},[week,version]);
 const rowsU=list?.filter(r=>!unit||r.unit_id===unit),open=rowsU?.filter(r=>!r.paid)||[];
 const view=async(id:string)=>{const r=await fetch('/api/photos/'+id,{headers:{authorization:'Bearer '+tok()}});if(r.ok)setPhoto(URL.createObjectURL(await r.blob()));else setMsg('Foto não disponível.')};
 const pay=async()=>{if(!confirm(`Marcar ${sel.length} recibo(s) como pago(s)? As fotos serão apagadas e não poderão ser recuperadas.`))return;setBusy(true);
  try{for(let i=0;i<sel.length;i+=50)await api('pay',{ids:sel.slice(i,i+50)});setMsg('Pagamento registrado.')}catch(e:any){setMsg(e.message)}setBusy(false);setVersion(v=>v+1)};
 return <><div className="c-top"><button disabled={busy} onClick={()=>setWeek(week-1)}>‹ Anterior</button><b>{monday.toLocaleDateString('pt-BR')} a {new Date(next.getTime()-1).toLocaleDateString('pt-BR')}</b><button disabled={busy||week>=0} onClick={()=>setWeek(week+1)}>Próxima ›</button></div>
  <p role="status">{msg}</p>{photo&&<img className="c-photo" src={photo} alt="Foto da O.S." onClick={()=>setPhoto('')}/>}
  <p>{!list?'Carregando…':`${open.length} a pagar`}{list?.length===500&&' · limite de 500 atingido'}</p>
  {open.length>0&&<label><input type="checkbox" disabled={busy} checked={sel.length===open.length} onChange={e=>setSel(e.target.checked?open.map(r=>r.id):[])}/> Selecionar todos</label>}
  <ul>{rowsU?.map(r=><li key={r.id}><label>{!r.paid&&<input type="checkbox" disabled={busy} checked={sel.includes(r.id)} onChange={e=>setSel(s=>e.target.checked?[...s,r.id]:s.filter(x=>x!==r.id))}/>} <b>O.S. {r.os} · {r.prefix}</b> · {r.unit}</label><br/>{names(r)}<br/>{Date.now()-r.created>40*864e5&&<b>Atrasada · </b>}<a onClick={()=>view(r.id)}>Ver foto</a></li>)}</ul>
  <button disabled={busy||!sel.length} onClick={pay}>Marcar como pago ({sel.length})</button></>}
async function shrink(file:File):Promise<Blob>{const img=await createImageBitmap(file);
 for(const [max,q] of [[1600,.75],[1280,.65],[1000,.55]]){const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d')!.drawImage(img,0,0,c.width,c.height);
  const b=await new Promise<Blob|null>(r=>c.toBlob(r,'image/jpeg',q));if(b&&b.size<=900000)return b}
 throw new Error('Não foi possível reduzir a foto.')}
function List({scope,admin,cats,refresh,unit}:{scope:string,admin:boolean,cats?:boolean,refresh?:()=>any,unit?:string}){const [list,setList]=useState<any[]>(),[error,setError]=useState(''),[search,setSearch]=useState(''),[photo,setPhoto]=useState(''),[status,setStatus]=useState('all'),[tab,setTab]=useState('open');
 const reload=()=>api('receipts?scope='+scope).then(setList).catch(e=>setError(e.message));
 useEffect(()=>{reload()},[]);
 const DAY=864e5,days=(r:any)=>Math.floor((Date.now()-r.created)/DAY),cat=(r:any)=>r.paid?'paid':days(r)>40?'late':'open';
 // abas por situação; o filtro escolhe quais abas aparecem: todas, só não pagas ou só pagas
 const tabs=[['open','A pagar'],['late','Atrasadas (+40 dias)'],['paid','Pagas']].filter(([k])=>status==='all'||(status==='paid')===(k==='paid')),current=tabs.some(([k])=>k===tab)?tab:tabs[0][0];
 const base=list?.filter(r=>!unit||r.unit_id===unit),shown=base?.filter(r=>(!cats||cat(r)===current)&&(r.os+' '+r.prefix).toLowerCase().includes(search));
 const open=async(id:string)=>{const r=await fetch('/api/photos/'+id,{headers:{authorization:'Bearer '+tok()}});if(r.ok)setPhoto(URL.createObjectURL(await r.blob()));else setError('Foto não disponível.')};
 const pay=async(r:any)=>{if(!confirm('Marcar a O.S. '+r.os+' como paga? A foto será apagada e não poderá ser recuperada.'))return;
  try{await api('pay',{ids:[r.id]});setPhoto('');setList(l=>l?.map(x=>x.id===r.id?{...x,paid:Date.now()}:x))}catch(e:any){setError(e.message)}};
 const done=async()=>{setError('');await reload();await refresh?.()};
 return <>{photo&&<img className="c-photo" src={photo} alt="Foto da O.S." onClick={()=>setPhoto('')}/>}
  {cats&&<><select value={status} onChange={e=>setStatus(e.target.value)} aria-label="Situação"><option value="all">Todas</option><option value="unpaid">Não pagas</option><option value="paid">Pagas</option></select>
   <div>{tabs.map(([k,n])=><button type="button" key={k} aria-pressed={current===k} className={current===k?'c-pick on':'c-pick'} onClick={()=>setTab(k)}>{n} ({base?.filter(r=>cat(r)===k).length??0})</button>)}</div></>}
  <input placeholder="Buscar O.S. ou prefixo" onChange={e=>setSearch(e.target.value.toLowerCase())}/><p>{error||(!shown?'Carregando…':!shown.length?(scope==='pending'?'Nenhuma O.S. pendente.':cats?'Nenhum recibo nesta aba.':'Nenhum recibo.'):'')}</p>
  <ul>{shown?.map(r=><li key={r.id}>{r.os?<b>O.S. {r.os} · {r.prefix}</b>:<b className="c-pend">PENDENTE · {r.prefix} · sem número de O.S.</b>}<br/>{r.unit} · {r.author} · {new Date(r.created).toLocaleString('pt-BR')}<br/>{names(r)}<br/>
   {r.paid?<b>Pago{r.paid>1e12?' em '+new Date(r.paid).toLocaleDateString('pt-BR'):''} · foto apagada</b>:<>{r.os&&days(r)>40&&<b>Atrasada há {days(r)} dias · </b>}{r.photo&&<a onClick={()=>open(r.id)}>Ver foto</a>} {admin&&r.os&&<button onClick={()=>pay(r)}>Marcar como pago</button>}
    {!r.os&&<><br/><small>Sem número de O.S. não dá baixa. Preencha abaixo:</small><Complete r={r} onDone={done} fail={setError}/></>}</>}</li>)}</ul></>}













