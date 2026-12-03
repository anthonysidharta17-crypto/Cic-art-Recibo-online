import {useEffect,useState} from 'react';
import * as I from 'lucide-react';
import {report} from './report';
import Catalog from './Catalog';
import VehicleLayouts from './VehicleLayouts';
const key='cic-token',mail='cic-email';
const saved=(k:string,d:any)=>{try{const v=localStorage.getItem('cic-'+k);return v==null?d:JSON.parse(v)}catch{return d}};
const keep=(k:string,v:any)=>{try{localStorage.setItem('cic-'+k,JSON.stringify(v))}catch{}};
const drop=(k:string)=>{try{localStorage.removeItem('cic-'+k)}catch{}};
const useDraft=(k:string,init:any):[any,(x:any)=>void]=>{const [v,set]=useState(()=>saved('draft-'+k,init));useEffect(()=>{keep('draft-'+k,v)},[v]);return [v,set]};
let ac:any;
const unlock=()=>{try{ac=ac||new ((window as any).AudioContext||(window as any).webkitAudioContext)();ac.resume?.()}catch{}};
const ping=()=>{try{navigator.vibrate?.([150,80,150])}catch{}try{unlock();const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(950,t);o.frequency.exponentialRampToValueAtTime(380,t+.12);g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.2)}catch{}};
const pushOk=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const b64=(x:string)=>Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function pushOn(ask:boolean):Promise<string>{if(!pushOk())return 'unsupported';let p=Notification.permission;if(p==='default'&&ask)p=await Notification.requestPermission();if(p!=='granted')return p;
 const reg=await navigator.serviceWorker.getRegistration();if(!reg)return 'unsupported';let sub=await reg.pushManager.getSubscription();
 if(!sub){const {key}=await api('push-key');sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(key) as any})}
 await api('push-subscribe',sub.toJSON());return 'granted'}
const pickPhoto=(f:FormData)=>{const c=f.get('cam') as File,p=f.get('photo') as File;f.delete('cam');return c&&c.size?c:p};
const tok=()=>localStorage.getItem(key)||sessionStorage.getItem(key)||'';
const clearTok=()=>{localStorage.removeItem(key);sessionStorage.removeItem(key)};
const names=(r:any)=>JSON.parse(r.items).map((i:any)=>i.name+((Number(i.quantity)||1)>1?' ×'+i.quantity:'')).join(', ');
async function api(path:string,body?:any):Promise<any>{const form=body instanceof FormData;
 const r=await fetch('/api/'+path,{method:body?'POST':'GET',body:body?(form?body:JSON.stringify(body)):undefined,headers:{authorization:'Bearer '+tok(),...(body&&!form?{'content-type':'application/json'}:{})}});
 const d:any=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Falha na conexão.');return d}
const menu:[string,any,number?][]=[['Enviar recibo',I.Camera],['Meus recibos',I.ReceiptText],['Histórico da unidade',I.History],['Solicitar materiais',I.PaintBucket],
 ...['OS pendentes','Pedidos de material','Unidades','Funcionários','Veículos','Materiais e preços','Recibos / O.S.','Estoque por unidade','Histórico de fornecimentos','Relatórios','Cobrança','Meus dados'].map((n,i):[string,any,number]=>[n,[I.AlertCircle,I.AlertTriangle,I.Warehouse,I.Users,I.Bus,I.PaintBucket,I.ReceiptText,I.Boxes,I.History,I.ChartNoAxesCombined,I.FileText,I.KeyRound][i],1])];
const supplyMenu:[string,any][]=[['Consulta de O.S.',I.ReceiptText],['Estoque por unidade',I.Boxes],['Pedidos de material',I.AlertCircle],['Faltas das unidades',I.AlertTriangle],['Registrar fornecimento',I.Truck],['Histórico de fornecimentos',I.History],['Funcionários e garagens',I.Users]];
const menuFor=(me:any,admin:boolean):any[]=>{const l:any[]=me.role==='SUPPLY'?[...supplyMenu]:menu.filter(m=>admin?m[2]:!m[2]&&(m[0]!=='Histórico da unidade'||me.history));if(me.role==='EMPLOYEE')l.push(['Layouts dos ônibus',I.Bus]);if(!admin&&me.role!=='SUPPLY'&&me.can_edit)l.push(['Editar O.S.',I.Pencil]);return l};
export default function Cloud(){
 const [,tick]=useState(0),[intro,setIntro]=useState(()=>!sessionStorage.getItem('cic-intro')),[restored,setRestored]=useState(false),[data,setData]=useState<any>(null),[page,setPage]=useState(''),[msg,setMsg]=useState(''),[setup,setSetup]=useState(false),[unit,setUnit]=useState('');
 const load=()=>api('data').then(setData),endIntro=()=>{sessionStorage.setItem('cic-intro','1');setIntro(false)};
 useEffect(()=>{if(tok())load().catch(clearTok);const t=setTimeout(endIntro,3200);return ()=>clearTimeout(t)},[]);
 useEffect(()=>{const f=(e:any)=>{if(e.data?.type==='push'){ping();setMsg([e.data.title,e.data.body].filter(Boolean).join(' — '));load().catch(()=>{})}};navigator.serviceWorker?.addEventListener('message',f);window.addEventListener('pointerdown',unlock);return()=>{navigator.serviceWorker?.removeEventListener('message',f);window.removeEventListener('pointerdown',unlock)}},[]);
 useEffect(()=>{if(data&&pushOk()&&Notification.permission==='granted')pushOn(false).catch(()=>{})},[data?.me?.id]);
 useEffect(()=>{if(!data||restored)return;setRestored(true);const n=saved('nav',null);if(n&&n.uid===data.me.id&&menuFor(data.me,data.me.role==='ADMIN').some(m=>m[0]===n.page)){setPage(n.page);setUnit(n.unit||'')}},[data?.me?.id]);
 useEffect(()=>{if(data&&restored)keep('nav',{uid:data.me.id,page,unit})},[page,unit,restored,data?.me?.id]);
 const submit=(path:string,after?:()=>any)=>async(e:any)=>{e.preventDefault();const el=e.currentTarget;setMsg('Enviando…');try{const b:any=Object.fromEntries(new FormData(el)),r=await api(path,b);if(r.token){clearTok();(b.remember?localStorage:sessionStorage).setItem(key,r.token);if(b.remember)localStorage.setItem(mail,String(b.email||''));else localStorage.removeItem(mail)}el.reset();setMsg('Salvo.');await after?.()}catch(x:any){setMsg(x.message)}};
 const brand=<div className="c-brand"><img src="/assets/intro-cic-art-static.jpg" alt="Personagem do CIC Art"/><h1>CIC <span>ART</span></h1></div>;
 if(intro)return <div className="c c-brand c-intro" onClick={endIntro}><img src="/assets/intro-cic-art.gif" alt="Abertura do CIC Art"/><h1>CIC <span>ART</span></h1><div className="c-bar"><i/></div></div>;
 if(!data)return <div className="c">{brand}<form autoComplete="on" onSubmit={submit(setup?'setup':'login',async()=>{if(setup){setSetup(false);setMsg('Administrador criado. Entre.')}else{await load();setMsg('')}})}>
  {setup&&<><input name="key" type="password" placeholder="Chave de instalação" required/><input name="name" placeholder="Seu nome" required/></>}
  <input name="email" type="email" placeholder="E-mail" autoComplete="username" defaultValue={localStorage.getItem(mail)||''} required/><input name="password" type="password" placeholder="Senha" autoComplete={setup?'new-password':'current-password'} required/>{!setup&&<label className="c-chk"><input type="checkbox" name="remember" defaultChecked/> Manter conectado neste aparelho</label>}<button>{setup?'Criar administrador':'Entrar'}</button></form><p role="status">{msg}</p><small className="c-ver">Versão 0.8.1</small><br/><a onClick={()=>setSetup(!setup)}>{setup?'Voltar ao login':'Primeira instalação'}</a></div>;
 const {me}=data,admin=me.role==='ADMIN',scoped=admin&&unit&&unit!=='ALL'?unit:'',unitName=scoped?data.units.find((u:any)=>u.id===scoped)?.name:'Todas as unidades';
 const items=menuFor(me,admin);
 const navigate=(n:string)=>{setPage(n);setUnit('');setMsg('');load().catch(()=>{})};
 const shell=(content:any)=>admin?<div className="admin-shell"><aside className="admin-sidebar"><div className="admin-brand"><img src="/assets/logo-cic-art.jpg" alt="CIC ART"/><div><strong>CIC ART</strong><small>Comunicação visual</small></div></div><p className="admin-section">GESTÃO EMPRESARIAL</p><button className={!page?'active':''} onClick={()=>navigate('')}>Visão geral</button>{items.map(([n,Icon])=><button key={n} className={page===n?'active':''} onClick={()=>navigate(n)}><Icon size={18}/>{n}</button>)}<p className="admin-section">CONTA</p><button onClick={leave}><I.LogOut size={18}/> Sair</button></aside><main className="admin-main">{content}</main></div>:content;
 const leave=async()=>{try{const g=await navigator.serviceWorker?.getRegistration(),sb=await g?.pushManager.getSubscription();if(sb)await api('push-off',{endpoint:sb.endpoint})}catch{}await api('logout').catch(()=>{});clearTok();drop('nav');setRestored(false);setData(null);setPage('');setMsg('');setUnit('')};
 if(!page)return shell(<div className="c"><div className="c-top"><span>{me.name}</span><button onClick={leave} aria-label="Sair"><I.LogOut/></button></div>{brand}{admin&&<div className="catalog-kpis"><div><small>Materiais do catálogo</small><strong>{data.materials.length}</strong></div><div><small>Garagens</small><strong>{data.units.length}</strong></div><div><small>O.S. pendentes</small><strong>{data.pending}</strong></div><div><small>Pedidos abertos</small><strong>{data.requests}</strong></div></div>}{pushOk()&&Notification.permission!=='granted'&&<button type="button" className="c-pick c-wide" onClick={()=>pushOn(true).then(r=>{tick(x=>x+1);setMsg(r==='granted'?'Notificações ativadas neste aparelho.':r==='denied'?'Notificações bloqueadas. Libere nas configurações do navegador.':'Este aparelho não aceita notificações.')})}>🔔 Ativar notificações</button>}{msg&&<p role="status">{msg}</p>}<div className={admin?'c-grid three':'c-grid'}>{items.map(([n,Icon])=><button key={n} onClick={()=>{setPage(n);setMsg('');setUnit('');load().catch(leave)}}><Icon size={admin?36:52} strokeWidth={1.5}/>{n}{data.pending>0&&(n==='OS pendentes'||(!admin&&n==='Meus recibos'))&&<span className="c-badge" aria-label={data.pending+' pendente(s)'}>{data.pending}</span>}{data.requests>0&&n==='Pedidos de material'&&<span className="c-badge" aria-label={data.requests+' aberto(s)'}>{data.requests}</span>}</button>)}</div><p className="c-ver">Versão 0.8.1</p></div>);
 if(admin&&!['Unidades','Meus dados'].includes(page)&&!unit){const all=['Relatórios','Cobrança'].includes(page);return shell(<div className="c"><div className="c-top"><button onClick={()=>{setPage('');setMsg('')}} aria-label="Voltar"><I.ArrowLeft/></button><b>{page}</b><span/></div><p><b>Escolha a unidade</b></p><ul>{data.units.map((u:any)=><li key={u.id}><button type="button" className="c-pick c-wide" onClick={()=>setUnit(u.id)}>{u.name}</button></li>)}{all&&<li><button type="button" className="c-pick c-wide" onClick={()=>setUnit('ALL')}>Todas as unidades</button></li>}</ul>{!data.units.length&&<p>Nenhuma unidade cadastrada. Volte e use "Unidades" para cadastrar.</p>}</div>)}
 const units=<select name="unit_id" required defaultValue={scoped}><option value="">Unidade</option>{data.units.map((u:any)=><option key={u.id} value={u.id}>{u.name}</option>)}</select>;
 const rows=(list:any[],f:(x:any)=>string)=><ul>{list.map(x=><li key={x.id}>{f(x)}</li>)}</ul>;
 const input=(name:string,placeholder:string,type='text')=><input name={name} type={type} placeholder={placeholder} required/>;
 const cad=(path:string,fields:any,list:any)=><><form onSubmit={submit(path,load)}>{fields}<button>Cadastrar</button></form>{list}</>;
 return shell(<div className="c"><div className="c-top"><button onClick={()=>{setPage('');setMsg('');setUnit('')}} aria-label="Voltar"><I.ArrowLeft/></button><b>{page}</b><span/></div>{admin&&!['Unidades','Meus dados'].includes(page)&&<button type="button" className="c-pick c-wide" onClick={()=>setUnit('')}>Unidade: {unitName} · trocar</button>}<p role="status">{msg}</p>{
  page==='Enviar recibo'?<Send data={data} setMsg={setMsg} load={load}/>:
  page==='Layouts dos ônibus'&&me.role==='EMPLOYEE'?<VehicleLayouts token={tok()||''}/>:
  page==='OS pendentes'?<List key={page} admin={admin} scope="pending" refresh={load} unit={scoped} materials={data.materials}/>:
  ['Meus recibos','Histórico da unidade','Recibos / O.S.','Consulta de O.S.'].includes(page)?<List key={page} admin={admin} cats={admin&&page!=='Meus recibos'} scope={page==='Meus recibos'?'mine':admin?'all':'unit'} refresh={load} unit={scoped} materials={data.materials}/>:
  page==='Cobrança'?<Pay unit={scoped}/>:
  page==='Relatórios'?<Report units={data.units} unit0={scoped}/>:
  page==='Materiais e preços'?<Catalog key={scoped} data={data} unit={scoped} admin={true} api={api} load={load}/>:
  page==='Meus dados'?<Me data={data} submit={submit} load={load}/>:
  page==='Unidades'?cad('units',input('name','Nome da unidade'),rows(data.units,u=>u.name)):
  page==='Veículos'?cad('vehicles',<>{units}{input('prefix','Prefixo')}</>,rows(data.vehicles.filter((v:any)=>!scoped||v.unit_id===scoped),v=>v.prefix+' · '+(data.units.find((u:any)=>u.id===v.unit_id)?.name||''))):
  page==='Estoque por unidade'?<Stock data={data} admin={admin} submit={submit} load={load} unit={scoped}/>:

  page==='Editar O.S.'?<List key={page} admin={false} editable scope="edit" refresh={load} materials={data.materials}/>:
  page==='Faltas das unidades'?<Faltas data={data}/>:
  page==='Registrar fornecimento'?<SupplyForm data={data} submit={submit} load={load}/>:
  page==='Histórico de fornecimentos'?<Fornecimentos unit={scoped} setMsg={setMsg}/>:
  page==='Solicitar materiais'?<Requests data={data} setMsg={setMsg} load={load} send/>:
  page==='Pedidos de material'?<Requests data={data} setMsg={setMsg} load={load} unit={scoped} answer/>:
  page==='Funcionários e garagens'?(data.users.length?<ul>{data.users.map((u:any)=><li key={u.id}><b>{u.name}</b><Move u={u} units={data.units} setMsg={setMsg} load={load}/></li>)}</ul>:<p>Nenhum funcionário nas suas garagens.</p>):
  page==='Funcionários'?<Staff data={data} units={units} submit={submit} load={load} setMsg={setMsg} scoped={scoped}/>:
  <p>Esta função ainda não está disponível.</p>}</div>)}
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
  <input name="name" placeholder="Nome" required/><input name="email" type="email" placeholder="E-mail" required/><input name="password" type="password" placeholder="Senha (6 ou mais)" required/>
  {kind==='EMPLOYEE'?<>{units}<label><input type="checkbox" name="history"/> Ver histórico da unidade</label></>:<><b>Unidades sob responsabilidade</b>{data.units.map((u:any)=><label key={u.id}><input type="checkbox" name={'unit_'+u.id} defaultChecked={u.id===scoped}/> {u.name}</label>)}</>}<button>Cadastrar</button></form>
  <ul>{data.users.filter((u:any)=>u.role!=='ADMIN'&&(!scoped||(u.role==='SUPPLY'?data.links.some((l:any)=>l.user_id===u.id&&l.unit_id===scoped):u.unit_id===scoped))).map((u:any)=><li key={u.id}>{u.role==='SUPPLY'?<>{u.name} — Garagens: {data.units.filter((n:any)=>data.links.some((l:any)=>l.user_id===u.id&&l.unit_id===n.id)).map((n:any)=>n.name).join(', ')}</>:<label>{u.name} — ver histórico <input type="checkbox" checked={!!u.history} onChange={e=>api('history',{id:u.id,history:e.target.checked}).then(load).catch(x=>setMsg(x.message))}/></label>}{u.role!=='SUPPLY'&&<Move u={u} units={data.units} setMsg={setMsg} load={load}/>}<label style={{display:'block',marginTop:10}}><input type="checkbox" checked={!!u.can_edit} onChange={e=>api('editor',{id:u.id,can_edit:e.target.checked}).then(load).catch(x=>setMsg(x.message))}/> Pode editar O.S.</label><details style={{marginTop:10}}><summary>Dados de acesso: {u.email}</summary><form key={u.name+u.email} onSubmit={submit('profile',load)}><input type="hidden" name="id" value={u.id}/><input name="name" defaultValue={u.name} placeholder="Nome" required/><input name="email" type="email" defaultValue={u.email} placeholder="E-mail (login)" required/><input name="password" type="password" autoComplete="new-password" placeholder="Nova senha (vazio mantém a atual)"/><small>A senha atual não pode ser exibida (fica criptografada). Aqui você define uma nova. Salvar também destrava o login, se estiver bloqueado.</small><button>Salvar dados</button></form></details></li>)}</ul></>}
function Me({data,submit,load}:any){const u=data.users.find((x:any)=>x.id===data.me.id)||data.me;
 return <form key={u.name+u.email} onSubmit={submit('profile',load)}><input type="hidden" name="id" value={u.id}/><input name="name" defaultValue={u.name} placeholder="Nome" required/><input name="email" type="email" autoComplete="username" defaultValue={u.email} placeholder="E-mail (login)" required/><small>Para trocar a senha, preencha a atual e a nova. Para mudar só nome ou e-mail, deixe esses campos vazios.</small><input name="current" type="password" autoComplete="current-password" placeholder="Senha atual"/><input name="password" type="password" autoComplete="new-password" placeholder="Nova senha (6 ou mais)"/><button>Salvar meus dados</button></form>}
function Move({u,units,setMsg,load}:any){const change=(e:any)=>{const to=units.find((n:any)=>n.id===e.target.value);
 if(!to||!confirm('Mudar '+u.name+' para a garagem "'+to.name+'"? A garagem atual do funcionário será substituída.'))return;
 api('move',{id:u.id,unit_id:to.id}).then(load).then(()=>setMsg('Garagem alterada.')).catch(x=>setMsg(x.message))};
 return <label style={{display:'block',marginTop:10}}>Garagem <select value={u.unit_id||''} onChange={change}><option value="" disabled>Escolha</option>{units.map((n:any)=><option key={n.id} value={n.id}>{n.name}</option>)}</select></label>}
function Edit({m,submit,load}:any){return <form onSubmit={submit('material',load)}><input type="hidden" name="id" value={m.id}/><input name="name" aria-label="Nome do adesivo" defaultValue={m.name} required/><button>Salvar nome</button></form>}
function Send({data,setMsg,load}:any){const fresh=()=>({os:'',prefix:'',qty:{},id:crypto.randomUUID()}),[d,setD]=useDraft('send-'+data.me.id,fresh()),qty=d.qty as Record<string,string>,[busy,setBusy]=useState(false);
 const send=async(e:any)=>{e.preventDefault();const el=e.currentTarget,f=new FormData(el);f.set('id',d.id);
  const items=data.materials.map((m:any)=>({id:m.id,quantity:parseInt(qty[m.id]||'0',10)||0})).filter((i:any)=>i.quantity>0);
  if(!items.length){setMsg('Informe a quantidade de ao menos um material.');return}
  f.set('items',JSON.stringify(items));setBusy(true);
  try{const p=pickPhoto(f);if(p&&p.size)f.set('photo',await shrink(p),'os.jpg');else f.delete('photo');
   await api('receipts',f);ping();const pend=!String(f.get('os')||'').trim();el.reset();setD(fresh());
   setMsg(pend?'Recibo enviado como PENDENTE (falta o número da O.S.). Complete em "Meus recibos".':'Recibo enviado.');load().catch(()=>{})}catch(x:any){setMsg(x.message)}setBusy(false)};
 return <form onSubmit={send}><small>O que você digitar fica salvo, mesmo se sair do app.</small><input name="os" placeholder="Número da O.S. (sem número = pendente)" value={d.os} onChange={e=>setD({...d,os:e.target.value})}/><input name="prefix" list="prefixos" placeholder="Prefixo do veículo (digite)" autoComplete="off" maxLength={20} required value={d.prefix} onChange={e=>setD({...d,prefix:e.target.value})}/><datalist id="prefixos">{data.vehicles.map((v:any)=><option key={v.id} value={v.prefix}/>)}</datalist><small>Se o prefixo for novo, ele fica salvo para os próximos recibos.</small>
  <b>O que foi colocado no ônibus (digite a quantidade)</b>{!data.materials.length&&<p>Nenhum material cadastrado.</p>}
  <small>{data.materials.length} materiais disponíveis para registro · {Object.values(qty).filter(v=>Number(v)>0).length} itens selecionados</small>
  {data.materials.map((m:any)=><label key={m.id} className="c-qty"><span>{m.name}</span><input type="number" inputMode="numeric" min="0" max="999" step="1" placeholder="0" value={qty[m.id]??''} onChange={e=>setD({...d,qty:{...qty,[m.id]:e.target.value}})} aria-label={'Quantidade de '+m.name}/></label>)}
  <label>Tirar foto da O.S. agora (câmera)<input name="cam" type="file" accept="image/*" capture="environment"/></label><label>ou escolher foto da galeria<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"/></label><button disabled={busy}>Enviar recibo</button></form>}
function SupplyForm({data,submit,load}:any){return <form onSubmit={submit('supply',()=>{ping();return load()})}><small>Registre o material que você levou para a unidade. A quantidade entra no estoque e fica no histórico.</small><select name="unit_id" required defaultValue={data.units.length===1?data.units[0].id:''}><option value="">Unidade</option>{data.units.map((u:any)=><option key={u.id} value={u.id}>{u.name}</option>)}</select><select name="material_id" required><option value="">Material</option>{data.materials.map((m:any)=><option key={m.id} value={m.id}>{m.name}</option>)}</select><input name="amount" type="number" inputMode="numeric" min="1" step="1" placeholder="Quantidade fornecida" required/><button>Registrar fornecimento</button></form>}
function Fornecimentos({unit,setMsg}:any){const [list,setList]=useState<any[]>();useEffect(()=>{api('supplies').then(setList).catch((e:any)=>setMsg(e.message))},[]);const rows=list?.filter((x:any)=>!unit||x.unit_id===unit);
 return <><p>{!rows?'Carregando…':!rows.length?'Nenhum fornecimento registrado.':''}</p><ul>{rows?.map((x:any)=><li key={x.id}><b>{x.material} × {x.qty}</b><br/>{x.unit} · {x.author} · {new Date(x.created).toLocaleString('pt-BR')}</li>)}</ul></>}
function Faltas({data}:any){const qty=(u:string,m:string)=>data.stock.find((x:any)=>x.unit_id===u&&x.material_id===m)?.qty??0;
 return <><small>Falta = material com quantidade zero ou negativa na unidade.</small>{!data.units.length&&<p>Nenhuma unidade sob sua responsabilidade.</p>}{data.units.map((u:any)=>{const miss=data.materials.map((m:any)=>({m,n:qty(u.id,m.id)})).filter((x:any)=>x.n<=0);return <section key={u.id}><h3>{u.name}</h3>{miss.length?<ul>{miss.map((x:any)=><li key={x.m.id} className={x.n<0?'c-neg':''}>{x.m.name}: <b>{x.n}</b></li>)}</ul>:<p>Nenhuma falta: todos os materiais têm estoque.</p>}</section>})}</>}
function Requests({data,setMsg,load,send,answer,unit}:any){const [list,setList]=useState<any[]>(),[d,setD]=useDraft('req-'+data.me.id,{mat:'',text:'',qty:'1'}),[busy,setBusy]=useState(false);
 const reload=()=>api('requests').then(setList).catch((e:any)=>setMsg(e.message));useEffect(()=>{reload()},[]);
 const go=async(e:any)=>{e.preventDefault();setBusy(true);try{await api('request',{material_id:d.mat,text:d.text,qty:d.qty});setD({mat:'',text:'',qty:'1'});ping();setMsg('Pedido enviado ao responsável pelas garagens.');await reload()}catch(x:any){setMsg(x.message)}setBusy(false)};
 const mark=async(x:any)=>{try{await api('request-done',{id:x.id,done:!x.done});await reload();load().catch(()=>{})}catch(e:any){setMsg(e.message)}};
 const rows=list?.filter((x:any)=>!unit||x.unit_id===unit);
 return <>{send&&<form onSubmit={go}><small>Escolha o material, digite o que precisa, ou os dois. O pedido chega ao responsável pelas garagens.</small><select value={d.mat} onChange={e=>setD({...d,mat:e.target.value})}><option value="">Escolher material (opcional)</option>{data.materials.map((m:any)=><option key={m.id} value={m.id}>{m.name}</option>)}</select><input value={d.text} maxLength={200} placeholder="Ou digite o que precisa" onChange={e=>setD({...d,text:e.target.value})}/><input type="number" inputMode="numeric" min="1" max="999" aria-label="Quantidade" value={d.qty} onChange={e=>setD({...d,qty:e.target.value})}/><button disabled={busy}>Enviar pedido</button></form>}
  <p>{!rows?'Carregando…':!rows.length?'Nenhum pedido.':''}</p>
  <ul>{rows?.map((x:any)=><li key={x.id}><b>{[x.material,x.text].filter(Boolean).join(' — ')} × {x.qty}</b><br/>{x.unit} · {x.author} · {new Date(x.created).toLocaleString('pt-BR')}<br/>{x.done?<b>Atendido{x.answered?' em '+new Date(x.answered).toLocaleDateString('pt-BR'):''}</b>:<b className="c-pend">Aguardando</b>} {answer&&<button type="button" onClick={()=>mark(x)}>{x.done?'Reabrir':'Marcar como atendido'}</button>}</li>)}</ul></>}
function Complete({r,onDone,fail}:any){const [busy,setBusy]=useState(false);
 const go=async(e:any)=>{e.preventDefault();const f=new FormData(e.currentTarget);f.set('id',r.id);setBusy(true);
  try{const p=pickPhoto(f);if(p&&p.size)f.set('photo',await shrink(p),'os.jpg');else f.delete('photo');await api('complete',f);ping();await onDone()}catch(x:any){fail(x.message)}setBusy(false)};
 return <form onSubmit={go}><input name="os" placeholder="Número da O.S." defaultValue={r.os}/><label>Tirar foto da O.S. (câmera)<input name="cam" type="file" accept="image/*" capture="environment"/></label><label>ou escolher da galeria<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"/></label><button disabled={busy}>Salvar O.S.</button></form>}
function Stock({data,admin,submit,load,unit}:any){const only=unit||(data.units.length===1?data.units[0].id:''),[mode,setMode]=useState(admin?'':'search'),[uid,setUid]=useState(only),sel=data.units.find((u:any)=>u.id===uid);
 const qty=(u:string,m:string)=>data.stock.find((x:any)=>x.unit_id===u&&x.material_id===m)?.qty??0;
 const opts=data.units.map((u:any)=><option key={u.id} value={u.id}>{u.name}</option>);
 if(!mode)return <><button type="button" className="c-big" onClick={()=>setMode('launch')}>Fazer lançamentos</button><button type="button" className="c-big" onClick={()=>setMode('search')}>Pesquisar quantidade por unidade</button></>;
 const back=admin&&<button type="button" onClick={()=>setMode('')}>‹ Estoque</button>;
 if(mode==='launch'&&sel)return <>{back}<Catalog key={sel.id} data={data} unit={sel.id} admin={admin} api={api} load={load}/></>;
 if(mode==='launch')return <>{back}<form onSubmit={submit('supply',()=>{ping();return load()})}><select name="unit_id" required defaultValue={uid}><option value="">Unidade</option>{opts}</select><select name="material_id" required><option value="">Material</option>{data.materials.map((m:any)=><option key={m.id} value={m.id}>{m.name}</option>)}</select><input name="amount" type="number" step="1" placeholder="Quantidade que entrou (use - para corrigir)" required/><button>Lançar no estoque</button></form></>;
 if(!sel)return <>{back}<p>Toque na unidade para ver as quantidades.</p><ul>{data.units.map((u:any)=><li key={u.id}><button type="button" className="c-wide" onClick={()=>setUid(u.id)}>{u.name}</button></li>)}</ul></>;
 return <>{back}{!only&&<button type="button" onClick={()=>setUid('')}>‹ Todas as unidades</button>}<h3>{sel.name}</h3>
  <ul>{data.materials.map((m:any)=>{const n=qty(sel.id,m.id);return <li key={m.id} className={n<0?'c-neg':''}>{m.name}: <b>{n}</b>{n<0&&' (negativo, conferir)'}</li>})}</ul></>}

function Pay({unit}:{unit?:string}){const [week,setWeek]=useState(0),[list,setList]=useState<any[]>(),[sel,setSel]=useState<string[]>([]),[msg,setMsg]=useState(''),[photo,setPhoto]=useState(''),[busy,setBusy]=useState(false),[version,setVersion]=useState(0);
 const now=new Date(),monday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+6)%7+week*7),next=new Date(monday.getFullYear(),monday.getMonth(),monday.getDate()+7);
 useEffect(()=>{let on=true;setList(undefined);setSel([]);setPhoto('');api(`receipts?scope=week&from=${monday.getTime()}&to=${next.getTime()}`).then(l=>on&&setList(l)).catch(e=>on&&setMsg(e.message));return ()=>{on=false}},[week,version]);
 const rowsU=list?.filter(r=>!unit||r.unit_id===unit),open=rowsU?.filter(r=>!r.paid)||[];
 const view=async(id:string)=>{const r=await fetch('/api/photos/'+id,{headers:{authorization:'Bearer '+tok()}});if(r.ok)setPhoto(URL.createObjectURL(await r.blob()));else setMsg('Foto não disponível.')};
 const pay=async()=>{if(!confirm(`Registrar o pagamento de ${sel.length} recibo(s)? Os documentos assinados serão preservados.`))return;setBusy(true);
  try{for(let i=0;i<sel.length;i+=50)await api('pay',{ids:sel.slice(i,i+50)});setMsg('Pagamento registrado.')}catch(e:any){setMsg(e.message)}setBusy(false);setVersion(v=>v+1)};
 return <><div className="c-top"><button disabled={busy} onClick={()=>setWeek(week-1)}>‹ Anterior</button><b>{monday.toLocaleDateString('pt-BR')} a {new Date(next.getTime()-1).toLocaleDateString('pt-BR')}</b><button disabled={busy||week>=0} onClick={()=>setWeek(week+1)}>Próxima ›</button></div>
  <p role="status">{msg}</p>{photo&&<DocumentView url={photo} close={()=>{URL.revokeObjectURL(photo);setPhoto('')}}/>}
  <p>{!list?'Carregando…':`${open.length} a pagar`}{list?.length===500&&' · limite de 500 atingido'}</p>
  {open.length>0&&<label><input type="checkbox" disabled={busy} checked={sel.length===open.length} onChange={e=>setSel(e.target.checked?open.map(r=>r.id):[])}/> Selecionar todos</label>}
  <ul>{rowsU?.map(r=><li key={r.id}><label>{!r.paid&&<input type="checkbox" disabled={busy} checked={sel.includes(r.id)} onChange={e=>setSel(s=>e.target.checked?[...s,r.id]:s.filter(x=>x!==r.id))}/>} <b>O.S. {r.os} · {r.prefix}</b> · {r.unit}</label><br/>{names(r)}<br/>{Date.now()-r.created>40*864e5&&<b>Atrasada · </b>}<a onClick={()=>view(r.id)}>Ver foto</a></li>)}</ul>
  <button disabled={busy||!sel.length} onClick={pay}>Marcar como pago ({sel.length})</button></>}
async function shrink(file:File):Promise<Blob>{const img=await createImageBitmap(file);
 for(const [max,q] of [[1600,.75],[1280,.65],[1000,.55]]){const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d')!.drawImage(img,0,0,c.width,c.height);
  const b=await new Promise<Blob|null>(r=>c.toBlob(r,'image/jpeg',q));if(b&&b.size<=900000)return b}
 throw new Error('Não foi possível reduzir a foto.')}
function List({scope,admin,cats,refresh,unit,materials,editable}:{scope:string,admin:boolean,cats?:boolean,refresh?:()=>any,unit?:string,materials?:any[],editable?:boolean}){const [list,setList]=useState<any[]>(),[error,setError]=useState(''),[search,setSearch]=useState(''),[photo,setPhoto]=useState(''),[status,setStatus]=useState('all'),[tab,setTab]=useState('open'),[editing,setEditing]=useState('');
 const reload=()=>api('receipts?scope='+scope).then(setList).catch(e=>setError(e.message));
 useEffect(()=>{reload()},[]);
 const DAY=864e5,days=(r:any)=>Math.floor((Date.now()-r.created)/DAY),cat=(r:any)=>r.paid?'paid':days(r)>40?'late':'open';
 // abas por situação; o filtro escolhe quais abas aparecem: todas, só não pagas ou só pagas
 const tabs=[['open','A pagar'],['late','Atrasadas (+40 dias)'],['paid','Pagas']].filter(([k])=>status==='all'||(status==='paid')===(k==='paid')),current=tabs.some(([k])=>k===tab)?tab:tabs[0][0];
 const base=list?.filter(r=>!unit||r.unit_id===unit),shown=base?.filter(r=>(!cats||cat(r)===current)&&(r.os+' '+r.prefix).toLowerCase().includes(search));
 const open=async(id:string)=>{const r=await fetch('/api/photos/'+id,{headers:{authorization:'Bearer '+tok()}});if(r.ok)setPhoto(URL.createObjectURL(await r.blob()));else setError('Foto não disponível.')};
 const pay=async(r:any)=>{if(!confirm('Registrar pagamento da O.S. '+r.os+'? O documento assinado será preservado.'))return;
  try{await api('pay',{ids:[r.id]});setPhoto('');setList(l=>l?.map(x=>x.id===r.id?{...x,paid:Date.now()}:x))}catch(e:any){setError(e.message)}};
 const done=async()=>{setError('');await reload();await refresh?.()};
 const del=async(r:any)=>{if(!confirm('Excluir '+(r.os?'a O.S. '+r.os:'este recibo pendente')+' ('+r.prefix+')? Os materiais voltam para o estoque da unidade e a foto é apagada. Esta ação não pode ser desfeita.'))return;
  try{await api('receipt-delete',{id:r.id,confirm:true});setPhoto('');setEditing('');await done()}catch(e:any){setError(e.message)}};
 return <>{photo&&<DocumentView url={photo} close={()=>{URL.revokeObjectURL(photo);setPhoto('')}}/>}
  {cats&&<><select value={status} onChange={e=>setStatus(e.target.value)} aria-label="Situação"><option value="all">Todas</option><option value="unpaid">Não pagas</option><option value="paid">Pagas</option></select>
   <div>{tabs.map(([k,n])=><button type="button" key={k} aria-pressed={current===k} className={current===k?'c-pick on':'c-pick'} onClick={()=>setTab(k)}>{n} ({base?.filter(r=>cat(r)===k).length??0})</button>)}</div></>}
  <input placeholder="Buscar O.S. ou prefixo" onChange={e=>setSearch(e.target.value.toLowerCase())}/><p>{error||(!shown?'Carregando…':!shown.length?(scope==='pending'?'Nenhuma O.S. pendente.':cats?'Nenhum recibo nesta aba.':'Nenhum recibo.'):'')}</p>
  <ul>{shown?.map(r=><li key={r.id}>{r.os?<b>O.S. {r.os} · {r.prefix}</b>:<b className="c-pend">PENDENTE · {r.prefix} · sem número de O.S.</b>}<br/>{r.unit} · {r.author} · {new Date(r.created).toLocaleString('pt-BR')}<br/>{names(r)}<br/>
   {r.paid?<><b>Pago{r.paid>1e12?' em '+new Date(r.paid).toLocaleDateString('pt-BR'):''}</b>{r.photo&&<> · <button type="button" onClick={()=>open(r.id)}>Ver comprovante</button></>}</>:<>{r.os&&days(r)>40&&<b>Atrasada há {days(r)} dias · </b>}{r.photo&&<a onClick={()=>open(r.id)}>Ver foto</a>} {admin&&r.os&&<button onClick={()=>pay(r)}>Marcar como pago</button>}
    {!r.os&&<><br/><small>Sem número de O.S. não dá baixa. Preencha abaixo:</small><Complete r={r} onDone={done} fail={setError}/></>}</>}
   {admin&&<ReceiptPricing receipt={r}/>}{!r.paid&&(admin||editable)&&<div style={{marginTop:10}}><button type="button" onClick={()=>setEditing(editing===r.id?'':r.id)}>{editing===r.id?'Fechar edição':'Editar'}</button>{admin&&<> <button type="button" className="c-danger" onClick={()=>del(r)}>Excluir</button></>}</div>}
   {!r.paid&&(admin||editable)&&editing===r.id&&<EditReceipt r={r} materials={materials||[]} onDone={()=>{setEditing('');done()}} fail={setError}/>}</li>)}</ul></>}
function ReceiptPricing({receipt}:any){const [open,setOpen]=useState(false),[items,setItems]=useState<any[]>([]),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 const reload=()=>api('receipt-price?id='+encodeURIComponent(receipt.id)).then(setItems).catch(e=>setMsg(e.message));
 const total=items.reduce((a,i)=>a+(i.price==null?0:Math.round(Number(i.price)*100)*Number(i.quantity)),0)/100;
 const missing=items.some(i=>i.price==null);
 return <div className="receipt-pricing"><button type="button" className="c-pick" onClick={()=>{setOpen(!open);if(!open)reload()}}>{open?'Fechar precificação':'Ver / precificar comprovante'}</button>{open&&<><p>Valor {missing?'parcial':'total'}: <b>{total.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</b>{missing&&' • Há material sem preço'}</p>{items.map(i=><form key={i.id+':'+i.price} onSubmit={async e=>{e.preventDefault();const v=new FormData(e.currentTarget).get('price');setBusy(true);try{await api('receipt-price',{id:receipt.id,material_id:i.id,price:v});await reload();setMsg('Preço salvo neste comprovante.')}catch(x:any){setMsg(x.message)}finally{setBusy(false)}}}><label>{i.name} × {i.quantity}<input name="price" type="number" min="0" step=".01" required disabled={!!receipt.paid} defaultValue={i.price??''} placeholder="Preço por unidade"/></label>{!receipt.paid&&<button disabled={busy}>Salvar neste comprovante</button>}</form>)}<p role="status">{msg}</p></>}</div>
}
function DocumentView({url,close}:any){const [zoom,setZoom]=useState(1),[rotate,setRotate]=useState(0);return <div className="document-view" role="dialog" aria-modal="true" aria-label="Visualizador de comprovante"><div className="document-tools"><b>Comprovante de serviço</b><button onClick={()=>setZoom(x=>Math.max(.5,x-.25))}>−</button><span>{Math.round(zoom*100)}%</span><button onClick={()=>setZoom(x=>Math.min(3,x+.25))}>+</button><button onClick={()=>setRotate(x=>x+90)}>Girar</button><a href={url} download="comprovante.jpg">Baixar foto</a><button onClick={close}>Fechar</button></div><div className="document-body"><img src={url} alt="Ordem de serviço assinada" style={{transform:'scale('+zoom+') rotate('+rotate+'deg)'}}/></div></div>}

function EditReceipt({r,materials,onDone,fail}:any){const [qty,setQty]=useState<Record<string,string>>(()=>Object.fromEntries(JSON.parse(r.items).map((i:any)=>[i.id,String(i.quantity)]))),[os,setOs]=useState<string>(r.os),[prefix,setPrefix]=useState<string>(r.prefix),[busy,setBusy]=useState(false);
 const save=async(e:any)=>{e.preventDefault();const items=materials.map((m:any)=>({id:m.id,quantity:parseInt(qty[m.id]||'0',10)||0})).filter((i:any)=>i.quantity>0);setBusy(true);
  try{await api('receipt-edit',{id:r.id,os,prefix,items});onDone()}catch(x:any){fail(x.message)}finally{setBusy(false)}};
 return <form onSubmit={save}><small>Ao salvar, o estoque da unidade é ajustado pela diferença.</small><input value={os} onChange={e=>setOs(e.target.value)} placeholder="Número da O.S."/><input value={prefix} onChange={e=>setPrefix(e.target.value)} placeholder="Prefixo do veículo" required/>{materials.map((m:any)=><label key={m.id} style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center'}}>{m.name}<input type="number" min="0" max="999" inputMode="numeric" style={{width:90}} value={qty[m.id]??''} onChange={e=>setQty({...qty,[m.id]:e.target.value})}/></label>)}<button disabled={busy}>{busy?'Salvando…':'Salvar alterações'}</button></form>}













