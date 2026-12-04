import {useEffect,useRef,useState} from 'react';
import * as I from 'lucide-react';
import {report} from './report';
import Catalog from './Catalog';
import VehicleLayouts from './VehicleLayouts';
import InstallApp from './InstallApp';
import AdminWorkspace,{AdminDashboard,GarageCards,SupplyDashboard,SupplyGarage} from './AdminWorkspace';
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
const supplyMenu:[string,any][]=[['Enviar recibo',I.Camera],['Meus recibos',I.ReceiptText],['OS pendentes',I.AlertCircle],['Consulta de O.S.',I.ReceiptText],['Frota por garagem',I.Bus],['Estoque por unidade',I.Boxes],['Pedidos de material',I.AlertCircle],['Faltas das unidades',I.AlertTriangle],['Registrar fornecimento',I.Truck],['Histórico de fornecimentos',I.History],['Funcionários e garagens',I.Users]];
const menuFor=(me:any,admin:boolean):any[]=>{const l:any[]=me.role==='SUPPLY'?[...supplyMenu]:menu.filter(m=>admin?m[2]:!m[2]&&(m[0]!=='Histórico da unidade'||me.history));if(['EMPLOYEE','SUPPLY'].includes(me.role))l.push(['Layouts dos ônibus',I.Bus]);if(!admin&&me.role!=='SUPPLY'&&me.can_edit)l.push(['Editar O.S.',I.Pencil]);return l};
export default function Cloud(){
 const [,tick]=useState(0),[intro,setIntro]=useState(()=>!sessionStorage.getItem('cic-intro')),[restored,setRestored]=useState(false),[data,setData]=useState<any>(null),[page,setPage]=useState(''),[msg,setMsg]=useState(''),[setup,setSetup]=useState(false),[unit,setUnit]=useState('');
 const load=()=>api('data').then(setData),endIntro=()=>{sessionStorage.setItem('cic-intro','1');setIntro(false)};
 useEffect(()=>{if(tok())load().catch(clearTok);const t=setTimeout(endIntro,3200);return ()=>clearTimeout(t)},[]);
 useEffect(()=>{const f=(e:any)=>{if(e.data?.type==='push'){ping();setMsg([e.data.title,e.data.body].filter(Boolean).join(' — '));load().catch(()=>{})}};navigator.serviceWorker?.addEventListener('message',f);window.addEventListener('pointerdown',unlock);return()=>{navigator.serviceWorker?.removeEventListener('message',f);window.removeEventListener('pointerdown',unlock)}},[]);
 useEffect(()=>{if(data&&pushOk()&&Notification.permission==='granted')pushOn(false).catch(()=>{})},[data?.me?.id]);
 useEffect(()=>{if(!data||restored)return;setRestored(true);const n=saved('nav',null);if(n&&n.uid===data.me.id&&(menuFor(data.me,data.me.role==='ADMIN').some(m=>m[0]===n.page)||(data.me.role==='SUPPLY'&&n.page==='Garagem'))){setPage(n.page);setUnit(n.unit||'')}},[data?.me?.id]);
 useEffect(()=>{if(data&&restored)keep('nav',{uid:data.me.id,page,unit})},[page,unit,restored,data?.me?.id]);
 const submit=(path:string,after?:()=>any)=>async(e:any)=>{e.preventDefault();const el=e.currentTarget;setMsg('Enviando…');try{const b:any=Object.fromEntries(new FormData(el)),r=await api(path,b);if(r.token){clearTok();(b.remember?localStorage:sessionStorage).setItem(key,r.token);if(b.remember)localStorage.setItem(mail,String(b.email||''));else localStorage.removeItem(mail)}el.reset();setMsg('Salvo.');await after?.()}catch(x:any){setMsg(x.message)}};
 const brand=<div className="c-brand"><img src="/assets/intro-cic-art-static.jpg" alt="Personagem do CIC Art"/><h1>CIC <span>ART</span></h1></div>;
 if(intro)return <div className="c c-brand c-intro" onClick={endIntro}><img src="/assets/intro-cic-art.gif" alt="Abertura do CIC Art"/><h1>CIC <span>ART</span></h1><div className="c-bar"><i/></div></div>;
 if(!data)return <div className="c">{brand}<form autoComplete="on" onSubmit={submit(setup?'setup':'login',async()=>{if(setup){setSetup(false);setMsg('Administrador criado. Entre.')}else{await load();setMsg('')}})}>
  {setup&&<><input name="key" type="password" placeholder="Chave de instalação" required/><input name="name" placeholder="Seu nome" required/></>}
  <input name="email" type="email" placeholder="E-mail" autoComplete="username" defaultValue={localStorage.getItem(mail)||''} required/><input name="password" type="password" placeholder="Senha" autoComplete={setup?'new-password':'current-password'} required/>{!setup&&<label className="c-chk"><input type="checkbox" name="remember" defaultChecked/> Manter conectado neste aparelho</label>}<button>{setup?'Criar administrador':'Entrar'}</button></form><p role="status">{msg}</p><small className="c-ver">Versão 0.8.7</small><br/><a onClick={()=>setSetup(!setup)}>{setup?'Voltar ao login':'Primeira instalação'}</a><InstallApp/></div>;
 const {me}=data,admin=me.role==='ADMIN',supply=me.role==='SUPPLY',workspace=admin||supply,scoped=workspace&&unit&&unit!=='ALL'&&data.units.some((u:any)=>u.id===unit)?unit:'',unitName=scoped?data.units.find((u:any)=>u.id===scoped)?.name:'Todas as unidades';
 const items=menuFor(me,admin);
 const needsGarage=admin?!['Unidades','Meus dados'].includes(page):supply&&['Garagem','Layouts dos ônibus','Enviar recibo','Meus recibos','OS pendentes','Consulta de O.S.','Frota por garagem','Estoque por unidade','Faltas das unidades','Registrar fornecimento','Pedidos de material','Histórico de fornecimentos','Funcionários e garagens'].includes(page);
 const openGarage=(id:string,target:string)=>{setPage(target);setUnit(id);setMsg('');load().catch(()=>{})};
 const navigate=(n:string)=>{setPage(n);if(!supply||!n)setUnit('');setMsg('');load().catch(()=>{})};
 const shell=(content:any)=>workspace?<AdminWorkspace key={me.id} data={data} page={page} unitId={scoped} unitName={scoped?unitName:undefined} items={items} navigate={navigate} openGarage={openGarage} leave={leave}>{content}</AdminWorkspace>:content;
 const leave=async()=>{try{const g=await navigator.serviceWorker?.getRegistration(),sb=await g?.pushManager.getSubscription();if(sb)await api('push-off',{endpoint:sb.endpoint})}catch{}await api('logout').catch(()=>{});clearTok();drop('nav');setRestored(false);setData(null);setPage('');setMsg('');setUnit('')};
 if(!page&&workspace)return shell(<div className="c admin-home">{admin?<AdminDashboard data={data} navigate={navigate} setGarage={openGarage}/>:<SupplyDashboard data={data} navigate={navigate} setGarage={openGarage}/>}{pushOk()&&Notification.permission!=='granted'&&<button type="button" className="c-pick" onClick={()=>pushOn(true).then(r=>{tick(x=>x+1);setMsg(r==='granted'?'Notificações ativadas neste aparelho.':r==='denied'?'Notificações bloqueadas. Libere nas configurações do navegador.':'Este aparelho não aceita notificações.')})}>Ativar notificações</button>}{msg&&<p role="status">{msg}</p>}<InstallApp/></div>);
 if(!page)return shell(<div className="c"><div className="c-top"><span>{me.name}</span><button onClick={leave} aria-label="Sair"><I.LogOut/></button></div>{brand}{pushOk()&&Notification.permission!=='granted'&&<button type="button" className="c-pick c-wide" onClick={()=>pushOn(true).then(r=>{tick(x=>x+1);setMsg(r==='granted'?'Notificações ativadas neste aparelho.':r==='denied'?'Notificações bloqueadas. Libere nas configurações do navegador.':'Este aparelho não aceita notificações.')})}>🔔 Ativar notificações</button>}{msg&&<p role="status">{msg}</p>}<div className="c-grid">{items.map(([n,Icon])=><button key={n} onClick={()=>{setPage(n);setMsg('');setUnit('');load().catch(leave)}}><Icon size={admin?36:52} strokeWidth={1.5}/>{n}{data.pending>0&&(n==='OS pendentes'||(!admin&&n==='Meus recibos'))&&<span className="c-badge" aria-label={data.pending+' pendente(s)'}>{data.pending}</span>}{data.requests>0&&n==='Pedidos de material'&&<span className="c-badge" aria-label={data.requests+' aberto(s)'}>{data.requests}</span>}</button>)}</div><InstallApp/><p className="c-ver">Versão 0.8.7</p></div>);
 if(needsGarage&&!scoped&&!(admin&&unit==='ALL')){const all=admin&&['Relatórios','Cobrança'].includes(page);return shell(<div className="c"><div className="c-top"><button onClick={()=>{setPage('');setMsg('')}} aria-label="Voltar"><I.ArrowLeft/></button><b>{page}</b><span/></div><div className="admin-section-heading"><div><h2>Escolha a garagem</h2><p>Selecione a unidade que deseja consultar.</p></div></div><GarageCards data={data} onSelect={id=>supply?openGarage(id,'Garagem'):setUnit(id)} compact showShortages={supply}/>{all&&<button type="button" className="c-pick c-wide" onClick={()=>setUnit('ALL')}><I.Warehouse size={18}/> Todas as unidades</button>}{!data.units.length&&<p>{admin?'Cadastre uma garagem em Empresas e garagens.':'Nenhuma garagem vinculada. Solicite a vinculação ao administrador.'}</p>}</div>)}
 if(supply&&page==='Garagem'&&scoped)return shell(<div className="c admin-home"><SupplyGarage data={data} unit={scoped} items={items} navigate={n=>openGarage(scoped,n)} back={()=>navigate('')}/></div>);
 const units=<select name="unit_id" required defaultValue={scoped}><option value="">Unidade</option>{data.units.map((u:any)=><option key={u.id} value={u.id}>{u.name}</option>)}</select>;
 const rows=(list:any[],f:(x:any)=>string)=><ul>{list.map(x=><li key={x.id}>{f(x)}</li>)}</ul>;
 const input=(name:string,placeholder:string,type='text')=><input name={name} type={type} placeholder={placeholder} required/>;
 const cad=(path:string,fields:any,list:any)=><><form onSubmit={submit(path,load)}>{fields}<button>Cadastrar</button></form>{list}</>;
 return shell(<div className="c"><div className="c-top"><button onClick={()=>{if(supply&&scoped)openGarage(scoped,'Garagem');else navigate('')}} aria-label="Voltar"><I.ArrowLeft/></button><b>{page}</b><span/></div>{needsGarage&&<button type="button" className="c-pick c-wide" onClick={()=>supply?navigate(''):setUnit('')}>Unidade: {unitName} · trocar</button>}<p role="status">{msg}</p>{
  page==='Enviar recibo'?<Send key={scoped||me.id} data={data} unit={scoped} setMsg={setMsg} load={load}/>:
  page==='Layouts dos ônibus'&&['EMPLOYEE','SUPPLY'].includes(me.role)?<VehicleLayouts token={tok()||''}/>:
  page==='OS pendentes'?<List key={page+'-'+scoped} userId={me.id} admin={admin} scope="pending" refresh={load} unit={scoped} materials={data.materials}/>:
  ['Meus recibos','Histórico da unidade','Recibos / O.S.','Consulta de O.S.'].includes(page)?<List key={page+'-'+scoped} userId={me.id} admin={admin} cats={admin&&page!=='Meus recibos'} scope={page==='Meus recibos'?'mine':admin?'all':'unit'} refresh={load} unit={scoped} materials={data.materials}/>:
  page==='Cobrança'?<Pay unit={scoped}/>:
  page==='Relatórios'?<Report units={data.units} unit0={scoped}/>:
  page==='Materiais e preços'?<Catalog key={scoped} data={data} unit={scoped} admin={true} api={api} load={load}/>:
  page==='Meus dados'?<Me data={data} submit={submit} load={load}/>:
  page==='Unidades'?cad('units',input('name','Nome da unidade'),rows(data.units,u=>u.name)):
  page==='Veículos'||page==='Frota por garagem'?<Fleet data={data} unit={scoped} admin={admin} submit={submit} load={load}/>:
  page==='Estoque por unidade'?supply?<GarageStock key={scoped} data={data} unit={scoped} onSupply={()=>openGarage(scoped,'Registrar fornecimento')}/>:<Stock key={scoped} data={data} admin={admin} submit={submit} load={load} unit={scoped}/>:

  page==='Editar O.S.'?<List key={page+'-'+scoped} userId={me.id} admin={false} editable scope="edit" refresh={load} materials={data.materials}/>:
  page==='Faltas das unidades'?<GarageStock key={scoped} data={data} unit={scoped} missingOnly onSupply={()=>openGarage(scoped,'Registrar fornecimento')}/>:
  page==='Registrar fornecimento'?<SupplyForm key={scoped} data={data} unit={scoped} submit={submit} load={load}/>:
  page==='Histórico de fornecimentos'?<Fornecimentos key={scoped} unit={scoped} setMsg={setMsg}/>:
  page==='Solicitar materiais'?<Requests data={data} setMsg={setMsg} load={load} send/>:
  page==='Pedidos de material'?<Requests key={scoped} data={data} setMsg={setMsg} load={load} unit={scoped} answer/>:
  page==='Funcionários e garagens'?(data.users.length?<ul>{data.users.filter((u:any)=>!scoped||u.unit_id===scoped).map((u:any)=><li key={u.id}><b>{u.name}</b><Move u={u} units={data.units} setMsg={setMsg} load={load}/></li>)}</ul>:<p>Nenhum funcionário nas suas garagens.</p>):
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

const compactPrefix=(v:string)=>String(v||'').replace(/[\s-]+/g,'').toUpperCase();
function PrefixField({value,onChange,vehicles}:{value:string,onChange:(v:string)=>void,vehicles:any[]}){
 const [focus,setFocus]=useState(false),q=compactPrefix(value);const exact=vehicles.some(v=>compactPrefix(v.prefix)===q);
 const suggestions=focus&&q.length>=2&&!exact?vehicles.filter(v=>compactPrefix(v.prefix).includes(q)).slice(0,8):[];
 return <div className="prefix-field"><label>Prefixo do veículo<input name="prefix" placeholder="Ex.: 68001" autoComplete="off" maxLength={20} required value={value} onFocus={()=>setFocus(true)} onChange={e=>{setFocus(true);onChange(e.target.value)}}/></label>{suggestions.length>0&&<div className="prefix-suggestions" aria-label="Prefixos cadastrados">{suggestions.map(v=><button type="button" key={v.id} onClick={()=>{onChange(v.prefix);setFocus(false)}}>{v.prefix}<I.ChevronRight size={16}/></button>)}</div>}{exact&&<small className="prefix-confirm"><I.CheckCircle size={15}/> Prefixo cadastrado nesta garagem</small>}</div>
}
function Fleet({data,unit,admin,submit,load}:any){
 const [selected,setSelected]=useState(unit||''),[search,setSearch]=useState(''),[page,setPage]=useState(0),[add,setAdd]=useState(false);const active=selected||unit||'';
 const name=(v:any)=>data.units.find((u:any)=>u.id===v.unit_id)?.name||'';
 const items=data.vehicles.filter((v:any)=>(!active||v.unit_id===active)&&compactPrefix(v.prefix).includes(compactPrefix(search)));
 const fleetCount=items.filter((v:any)=>v.id.startsWith('fleet-20261116-')).length;
 return <section className="fleet"><div className="fleet-heading"><I.Bus size={27}/><div><h2>Frota por garagem</h2><small>Prefixos cadastrados e separados por unidade.</small></div></div>
 {!unit&&<div className="fleet-units">{data.units.map((u:any)=><button type="button" key={u.id} className={active===u.id?'c-pick on':'c-pick'} onClick={()=>{setSelected(active===u.id?'':u.id);setPage(0)}}>{u.name}<small>{data.vehicles.filter((v:any)=>v.unit_id===u.id).length} veículos</small></button>)}</div>}
 <label className="receipt-search"><I.Search size={20}/><input type="search" placeholder="Pesquisar prefixo" value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}} aria-label="Pesquisar prefixo na frota"/></label>
 <div className="receipt-count"><strong>{items.length} veículos</strong><span>{fleetCount} referência de frota</span></div>
 {admin&&<><button className="c-pick" type="button" onClick={()=>setAdd(v=>!v)}>{add?'Fechar cadastro':'+ Cadastrar prefixo'}</button>{add&&<form onSubmit={submit('vehicles',load)}><select name="unit_id" required defaultValue={active}><option value="">Garagem</option>{data.units.map((u:any)=><option key={u.id} value={u.id}>{u.name}</option>)}</select><input name="prefix" placeholder="Prefixo" maxLength={20} required/><button>Cadastrar</button></form>}</>}
 <div className="receipt-prefixes">{items.slice(page*60,(page+1)*60).map((v:any)=><div className="fleet-row" key={v.id}><strong>{v.prefix}</strong>{!active&&<small>{name(v)}</small>}{!v.id.startsWith('fleet-20261116-')&&<small className="fleet-manual">Cadastro local</small>}</div>)}</div>
 {!items.length&&<p>Nenhum prefixo encontrado.</p>}{items.length>60&&<div className="receipt-pagination"><button type="button" className="c-pick" disabled={page<=0} onClick={()=>setPage(p=>p-1)}>Anterior</button><span>{page+1} / {Math.ceil(items.length/60)}</span><button type="button" className="c-pick" disabled={(page+1)*60>=items.length} onClick={()=>setPage(p=>p+1)}>Próxima</button></div>}
 <small className="layout-note">Referência pública SPTrans/Businfo de 16/11/2026. Cadastros locais anteriores são preservados, mesmo que a referência atual indique outra área.</small></section>
}

function Send({data,setMsg,load,unit}:any){const fresh=()=>({os:'',prefix:'',qty:{},id:crypto.randomUUID()}),[d,setD]=useDraft('send-'+data.me.id+(unit?'-'+unit:''),fresh()),qty=d.qty as Record<string,string>,[busy,setBusy]=useState(false);
 const send=async(e:any)=>{e.preventDefault();const el=e.currentTarget,f=new FormData(el);f.set('id',d.id);if(unit)f.set('unit_id',unit);
  const items=data.materials.map((m:any)=>({id:m.id,quantity:parseInt(qty[m.id]||'0',10)||0})).filter((i:any)=>i.quantity>0);
  if(!items.length){setMsg('Informe a quantidade de ao menos um material.');return}
  f.set('items',JSON.stringify(items));setBusy(true);
  try{const p=pickPhoto(f);if(p&&p.size)f.set('photo',await shrink(p),'os.jpg');else f.delete('photo');
   await api('receipts',f);ping();const pend=!String(f.get('os')||'').trim();el.reset();setD(fresh());
   setMsg(pend?'Recibo enviado como PENDENTE (falta o número da O.S.). Complete em "Meus recibos".':'Recibo enviado.');load().catch(()=>{})}catch(x:any){setMsg(x.message)}setBusy(false)};
 return <form onSubmit={send}><small>O que você digitar fica salvo, mesmo se sair do app.</small><input name="os" placeholder="Número da O.S. (sem número = pendente)" value={d.os} onChange={e=>setD({...d,os:e.target.value})}/><PrefixField value={d.prefix} onChange={prefix=>setD({...d,prefix})} vehicles={data.vehicles.filter((v:any)=>!unit||v.unit_id===unit)}/><small>Se o prefixo for novo, ele fica salvo para os próximos recibos.</small>
  <b>O que foi colocado no ônibus (digite a quantidade)</b>{!data.materials.length&&<p>Nenhum material cadastrado.</p>}
  <small>{data.materials.length} materiais disponíveis para registro · {Object.values(qty).filter(v=>Number(v)>0).length} itens selecionados</small>
  {data.materials.map((m:any)=><label key={m.id} className="c-qty"><span>{m.name}</span><input type="number" inputMode="numeric" min="0" max="999" step="1" placeholder="0" value={qty[m.id]??''} onChange={e=>setD({...d,qty:{...qty,[m.id]:e.target.value}})} aria-label={'Quantidade de '+m.name}/></label>)}
  <label>Tirar foto da O.S. agora (câmera)<input name="cam" type="file" accept="image/*" capture="environment"/></label><label>ou escolher foto da galeria<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"/></label><button disabled={busy}>Enviar recibo</button></form>}
function SupplyForm({data,submit,load,unit}:any){return <form onSubmit={submit('supply',()=>{ping();return load()})}><small>Registre o material que você levou para a unidade. A quantidade entra no estoque e fica no histórico.</small>{unit?<input type="hidden" name="unit_id" value={unit}/>:<select name="unit_id" required defaultValue={data.units.length===1?data.units[0].id:''}><option value="">Unidade</option>{data.units.map((u:any)=><option key={u.id} value={u.id}>{u.name}</option>)}</select>}<select name="material_id" required><option value="">Material</option>{data.materials.map((m:any)=><option key={m.id} value={m.id}>{m.name}</option>)}</select><input name="amount" type="number" inputMode="numeric" min="1" step="1" placeholder="Quantidade fornecida" required/><button>Registrar fornecimento</button></form>}
function Fornecimentos({unit,setMsg}:any){const [list,setList]=useState<any[]>();useEffect(()=>{api('supplies').then(setList).catch((e:any)=>setMsg(e.message))},[]);const rows=list?.filter((x:any)=>!unit||x.unit_id===unit);
 return <><p>{!rows?'Carregando…':!rows.length?'Nenhum fornecimento registrado.':''}</p><ul>{rows?.map((x:any)=><li key={x.id}><b>{x.material} × {x.qty}</b><br/>{x.unit} · {x.author} · {new Date(x.created).toLocaleString('pt-BR')}</li>)}</ul></>}
function GarageStock({data,unit,missingOnly=false,onSupply}:any){
 const [filter,setFilter]=useState(missingOnly?'missing':'all'),[search,setSearch]=useState('');
 const u=data.units.find((u:any)=>u.id===unit);
 if(!u)return <p>Escolha uma garagem autorizada.</p>;
 const balances=new Map(data.stock.filter((s:any)=>s.unit_id===unit).map((s:any)=>[s.material_id,Number(s.qty)]));
 const rows=data.materials.map((m:any)=>({m,n:Number(balances.get(m.id)??0)})).sort((a:any,b:any)=>a.n-b.n||a.m.name.localeCompare(b.m.name,'pt-BR'));
 const missing=rows.filter((x:any)=>x.n<=0).length;
 const norm=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const visible=rows.filter((x:any)=>(filter==='all'||(filter==='missing'?x.n<=0:x.n>0))&&norm(x.m.name).includes(norm(search)));
 return <section className="fleet"><h2>{u.name} — estoque</h2><p><strong>{missing}</strong> materiais em falta · {rows.length-missing} com estoque</p>
 <div className="receipt-tabs">{[['all','Todos'],['missing','Em falta'],['available','Disponíveis']].map(([k,label])=><button key={k} type="button" className={filter===k?'c-pick on':'c-pick'} onClick={()=>setFilter(k)} aria-pressed={filter===k}>{label}</button>)}</div>
 <label className="receipt-search"><I.Search size={20}/><input type="search" placeholder="Pesquisar adesivo nesta garagem" value={search} onChange={e=>setSearch(e.target.value)}/></label>
 <button type="button" onClick={onSupply}>Registrar fornecimento nesta garagem</button>
 <div className="receipt-prefixes">{visible.map(({m,n}:any)=><div key={m.id} className="fleet-row"><span>{m.name}</span><strong className={n<=0?'c-neg':''}>{n} un.{n<=0?' · Em falta':''}</strong></div>)}</div>{!visible.length&&<p>Nenhum material neste filtro.</p>}</section>
}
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
function List({scope,admin,cats,refresh,unit,materials,editable,userId}:{scope:string,admin:boolean,cats?:boolean,refresh?:()=>any,unit?:string,materials?:any[],editable?:boolean,userId:string}){
 const [result,setResult]=useState<any>(),[details,setDetails]=useState<any>(),[search,setSearch]=useState(''),[status,setStatus]=useState('all'),[tab,setTab]=useState('open'),[groupPage,setGroupPage]=useState(0),[detailPage,setDetailPage]=useState(0),[group,setGroup]=useState<any>(null),[activeId,setActiveId]=useState(''),[revision,setRevision]=useState(0),[error,setError]=useState(''),[photo,setPhoto]=useState(''),[photoLoading,setPhotoLoading]=useState(''),[editing,setEditing]=useState('');
 const photoAbort=useRef<AbortController|null>(null);
 const days=(r:any)=>Math.floor((Date.now()-r.created)/864e5);
 const tabs=[['open','A pagar'],['late','Atrasadas (+40 dias)'],['paid','Pagas']].filter(([k])=>status==='all'||(status==='paid')===(k==='paid'));
 const current=tabs.some(([k])=>k===tab)?tab:tabs[0][0],category=cats?current:'all';
 const params=()=>new URLSearchParams({scope,unit:unit||'',search:search.trim(),category});
 const reset=()=>{setGroupPage(0);setGroup(null);setDetails(undefined);setActiveId('');setEditing('');setError('')};
 useEffect(()=>{let live=true;setResult(undefined);setError('');const t=setTimeout(()=>{const p=params();p.set('page',String(groupPage));api('receipt-prefixes?'+p).then(x=>{if(!live)return;setResult(x);setGroup((g:any)=>g&&x.groups.some((a:any)=>a.vehicle_id===g.vehicle_id)?g:null);if(x.total>0&&groupPage>=Math.ceil(x.total/100))setGroupPage(Math.max(0,Math.ceil(x.total/100)-1));}).catch(e=>{if(live)setError(e.message)})},search?180:0);return()=>{live=false;clearTimeout(t)}},[scope,unit,search,category,groupPage,revision]);
 useEffect(()=>{if(!group){setDetails(undefined);return}let live=true;setDetails(undefined);setError('');const p=params();p.set('vehicle',group.vehicle_id);p.set('page',String(detailPage));api('receipt-details?'+p).then(x=>{if(!live)return;setDetails(x);setActiveId(old=>x.items.some((r:any)=>r.id===old)?old:(x.items[0]?.id||''));if(x.total>0&&detailPage>=Math.ceil(x.total/30))setDetailPage(Math.max(0,Math.ceil(x.total/30)-1))}).catch(e=>{if(live)setError(e.message)});return()=>{live=false}},[group?.vehicle_id,scope,unit,search,category,detailPage,revision]);
 useEffect(()=>()=>{photoAbort.current?.abort()},[]);
 useEffect(()=>()=>{if(photo)URL.revokeObjectURL(photo)},[photo]);
 const toggle=(g:any)=>{setEditing('');setActiveId('');setDetailPage(0);setDetails(undefined);setError('');setGroup(group?.vehicle_id===g.vehicle_id?null:g)};
 const reload=()=>{setError('');setRevision(x=>x+1)};
 const done=async()=>{reload();await refresh?.()};
 const open=async(id:string)=>{photoAbort.current?.abort();const controller=new AbortController();photoAbort.current=controller;setPhotoLoading(id);setError('');try{const r=await fetch('/api/photos/'+encodeURIComponent(id),{headers:{authorization:'Bearer '+tok()},signal:controller.signal});if(!r.ok)throw Error('Foto não disponível.');const blob=await r.blob();if(!controller.signal.aborted)setPhoto(URL.createObjectURL(blob))}catch(e:any){if(!controller.signal.aborted)setError(e.message||'Falha ao carregar foto.')}finally{if(!controller.signal.aborted)setPhotoLoading('')}};
 const pay=async(r:any)=>{if(!confirm('Registrar pagamento da O.S. '+r.os+'? O documento assinado será preservado.'))return;try{await api('pay',{ids:[r.id]});await done()}catch(e:any){setError(e.message)}};
 const del=async(r:any)=>{if(!confirm('Excluir '+(r.os?'a O.S. '+r.os:'este recibo pendente')+' ('+r.prefix+')? Os materiais voltam para o estoque da unidade e a foto é apagada. Esta ação não pode ser desfeita.'))return;try{await api('receipt-delete',{id:r.id,confirm:true});setEditing('');await done()}catch(e:any){setError(e.message)}};
 const active=details?.items.find((r:any)=>r.id===activeId);
 const statusText=(r:any)=>!r.os?'Pendente':r.paid?'Pago':days(r)>40?'Atrasada':'Em aberto';
 return <section className="receipt-browser">
 {photo&&<DocumentView url={photo} close={()=>setPhoto('')}/>}
 {cats&&<div className="receipt-filters"><select value={status} onChange={e=>{reset();setStatus(e.target.value)}} aria-label="Situação"><option value="all">Todas</option><option value="unpaid">Não pagas</option><option value="paid">Pagas</option></select><div className="receipt-tabs">{tabs.map(([k,n])=><button type="button" key={k} aria-pressed={current===k} className={current===k?'c-pick on':'c-pick'} onClick={()=>{reset();setTab(k)}}>{n} ({result?.counts?.[k]??'–'})</button>)}</div></div>}
 <label className="receipt-search"><I.Search size={20}/><input type="search" placeholder="Pesquisar prefixo ou número da O.S." aria-label="Pesquisar prefixo" value={search} onChange={e=>{reset();setSearch(e.target.value)}}/>{search&&<button type="button" aria-label="Limpar pesquisa" onClick={()=>{reset();setSearch('')}}><I.X size={18}/></button>}</label>
 {error&&<div role="alert" className="receipt-alert">{error} <button type="button" className="c-pick" onClick={reload}>Tentar novamente</button></div>}
 <div className="receipt-count" role="status">{result?<><strong>{result.total} prefixo(s)</strong><span>Toque para consultar</span></>:!error?'Carregando prefixos…':''}</div>
 {result&&result.groups.length===0&&<p className="receipt-empty">{search?'Nenhuma O.S. encontrada para essa pesquisa.':scope==='pending'?'Nenhuma O.S. pendente.':'Nenhuma O.S. nesta consulta.'}</p>}
 <div className="receipt-prefixes">{result?.groups.map((g:any)=>{
 const expanded=group?.vehicle_id===g.vehicle_id,duplicate=result.groups.some((other:any)=>other.vehicle_id!==g.vehicle_id&&other.prefix===g.prefix);
 return <article key={g.vehicle_id} className={'receipt-prefix'+(expanded?' expanded':'')}>
 <button type="button" className="receipt-prefix-toggle" onClick={()=>toggle(g)} aria-expanded={expanded} aria-label={'Prefixo '+g.prefix+', '+g.count+' O.S., '+g.unit}><strong>{g.prefix}</strong>{duplicate&&<small>{g.unit}</small>}<span>{g.count} O.S.</span>{expanded?<I.ChevronDown size={18}/>:<I.ChevronRight size={18}/>}</button>
 {expanded&&<div className="receipt-expanded"><div className="receipt-unit"><I.Warehouse size={16}/><b>{g.unit}</b></div>
 {!details?<p role="status">Carregando O.S.…</p>:details.items.length===0?<p>Nenhuma O.S. disponível.</p>:<>
 {details.items.length>1&&<div className="receipt-os-list">{details.items.map((r:any)=><button type="button" key={r.id} aria-pressed={activeId===r.id} className={activeId===r.id?'receipt-os active':'receipt-os'} onClick={()=>{setActiveId(r.id);setEditing('');setError('')}}><span>{r.os?'O.S. '+r.os:'Sem número de O.S.'}<small>{new Date(r.created).toLocaleDateString('pt-BR')}</small></span><small>{statusText(r)}</small><I.ChevronRight size={16}/></button>)}</div>}
 {active&&<div className="receipt-detail" key={active.id}><div className="receipt-detail-head"><div><small>ORDEM DE SERVIÇO</small><h3>{active.os?'O.S. '+active.os:'Sem número de O.S.'}</h3></div><span className={'receipt-state '+(active.paid?'paid':!active.os?'pending':'')}>{statusText(active)}</span></div>
 <dl><div><dt>Funcionário</dt><dd>{active.author}</dd></div><div><dt>Registro</dt><dd>{new Date(active.created).toLocaleString('pt-BR')}</dd></div>{active.paid&&active.paid>1e12&&<div><dt>Pagamento</dt><dd>{new Date(active.paid).toLocaleDateString('pt-BR')}</dd></div>}</dl>
 <h4>Materiais aplicados</h4><div className="receipt-materials">{JSON.parse(active.items).map((i:any,k:number)=><div key={i.id||k}><span>{i.name}</span><b>{i.quantity||1} un.</b></div>)}</div>
 <div className="receipt-actions">{active.photo?<button type="button" onClick={()=>open(active.id)} disabled={photoLoading===active.id}><I.Camera size={18}/> {photoLoading===active.id?'Abrindo…':'Ver foto da O.S.'}</button>:<small>Sem fotografia registrada.</small>}
 {!active.paid&&admin&&active.os&&<button type="button" className="c-pick" onClick={()=>pay(active)}>Marcar como pago</button>}</div>
 {!active.paid&&!active.os&&(admin||active.author_id===userId)&&<><small>Complete o número da O.S. para permitir a baixa:</small><Complete key={active.id} r={active} onDone={done} fail={setError}/></>}
 {admin&&<ReceiptPricing receipt={active}/>}
 {!active.paid&&(admin||editable)&&<div className="receipt-actions"><button type="button" className="c-pick" onClick={()=>setEditing(editing===active.id?'':active.id)}>{editing===active.id?'Fechar edição':'Editar O.S.'}</button>{admin&&<button type="button" className="c-danger" onClick={()=>del(active)}>Excluir</button>}</div>}
 {!active.paid&&(admin||editable)&&editing===active.id&&<EditReceipt r={active} materials={materials||[]} onDone={()=>{setEditing('');done()}} fail={setError}/>}</div>}
 {details.total>30&&<div className="receipt-pagination"><button type="button" className="c-pick" disabled={detailPage===0} onClick={()=>{setDetailPage(p=>p-1);setEditing('')}}>Anterior</button><span>{detailPage+1} / {Math.ceil(details.total/30)}</span><button type="button" className="c-pick" disabled={(detailPage+1)*30>=details.total} onClick={()=>{setDetailPage(p=>p+1);setEditing('')}}>Próxima</button></div>}
 </>}</div>}</article>})}</div>
 {result?.total>100&&<div className="receipt-pagination"><button type="button" className="c-pick" disabled={groupPage===0} onClick={()=>{setGroup(null);setGroupPage(p=>p-1)}}>Anterior</button><span>{groupPage+1} / {Math.ceil(result.total/100)}</span><button type="button" className="c-pick" disabled={(groupPage+1)*100>=result.total} onClick={()=>{setGroup(null);setGroupPage(p=>p+1)}}>Próxima</button></div>}
 </section>
}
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














