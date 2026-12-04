import {useEffect,useRef,useState,type ReactNode} from 'react';
import * as I from 'lucide-react';
import {ADMIN_GROUPS,SUPPLY_GROUPS,adminGroup,adminLabel,adminSearch} from './admin-navigation';
import {GARAGE_BRANDING,orderedGarages} from './garage-branding';
import {GARAGE_LOGOS} from './garage-brand-assets';

type Props={children:ReactNode;data:any;page:string;unitName?:string;items:any[];navigate:(page:string)=>void;leave:()=>void};
const desktopQuery='(min-width: 850px)';
const isDesktop=()=>typeof window!=='undefined'&&window.matchMedia(desktopQuery).matches;
function storedCollapsed(uid:string){try{return localStorage.getItem('cic-admin-sidebar-'+uid)==='1'}catch{return false}}
export default function AdminWorkspace({children,data,page,unitName,items,navigate,leave}:Props){
 const [desktop,setDesktop]=useState(isDesktop),[collapsed,setCollapsed]=useState(()=>storedCollapsed(data.me.id)),[drawer,setDrawer]=useState(false),[search,setSearch]=useState('');
 const menuButton=useRef<HTMLButtonElement>(null),drawerClose=useRef<HTMLButtonElement>(null),sidebar=useRef<HTMLElement>(null),wasOpen=useRef(false);
 const mobileOpen=!desktop&&drawer,wide=desktop&&!collapsed;
 useEffect(()=>{const mq=window.matchMedia(desktopQuery);const change=()=>{setDesktop(mq.matches);setDrawer(false)};change();mq.addEventListener('change',change);return()=>mq.removeEventListener('change',change)},[]);
 useEffect(()=>{try{localStorage.setItem('cic-admin-sidebar-'+data.me.id,collapsed?'1':'0')}catch{}},[collapsed,data.me.id]);
 useEffect(()=>{if(!mobileOpen){if(wasOpen.current){wasOpen.current=false;menuButton.current?.focus()}return}wasOpen.current=true;drawerClose.current?.focus();
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();setDrawer(false);return}
   if(e.key==='Tab'){const focusable=Array.from(sidebar.current?.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),a[href]')||[]);if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
  document.addEventListener('keydown',key);const previous=document.body.style.overflow;document.body.style.overflow='hidden';
  return()=>{document.removeEventListener('keydown',key);document.body.style.overflow=previous};
 },[mobileOpen]);
 const close=()=>setDrawer(false);
 const go=(next:string)=>{if(mobileOpen)close();setSearch('');navigate(next);window.scrollTo({top:0,behavior:'auto'})};
 const toggle=()=>{if(desktop){setCollapsed(v=>!v);setSearch('')}else setDrawer(v=>!v)};
 const icons=new Map(items.map(([name,Icon])=>[name,Icon]));
 const q=adminSearch(search),supply=data.me.role==='SUPPLY',roleLabel=supply?'Responsável pelas garagens':'Administrador';
 const groups=(supply?SUPPLY_GROUPS:ADMIN_GROUPS).map(g=>({...g,pages:g.pages.filter(p=>(p===''||icons.has(p))&&(!q||adminSearch(g.title+' '+p+' '+adminLabel(p)).includes(q)))})).filter(g=>g.pages.length);
 const badge=(p:string)=>p==='OS pendentes'?data.pending:p==='Pedidos de material'?data.requests:0;
 const showSidebar=desktop||mobileOpen;
 return <div className={'admin-workspace'+(desktop&&collapsed?' admin-collapsed':'')}>
  {mobileOpen&&<button type="button" className="admin-scrim" aria-label="Fechar menu lateral" onClick={close}/>}
  {showSidebar&&<aside id="admin-navigation" className={'admin-nav'+(mobileOpen?' admin-drawer':'')} ref={sidebar} role={mobileOpen?'dialog':undefined} aria-modal={mobileOpen||undefined} aria-label="Menu administrativo">
   <div className="admin-nav-brand"><img src="/assets/logo-cic-art.jpg" alt="CIC ART"/><div className="admin-nav-wordmark"><strong>CIC ART</strong><small>Comunicação visual</small></div>{mobileOpen&&<button type="button" className="admin-icon-btn" onClick={close} ref={drawerClose} aria-label="Fechar menu"><I.X size={20}/></button>}</div>
   {(wide||mobileOpen)&&<label className="admin-nav-search"><I.Search size={17}/><input type="search" value={search} placeholder="Buscar no menu" aria-label="Buscar no menu" onChange={e=>setSearch(e.target.value)}/></label>}
   <nav aria-label="Navegação administrativa" className="admin-nav-groups">
    {groups.map(group=><section key={group.title} className="admin-nav-group" aria-label={group.title}><h2>{group.title}</h2>{group.pages.map(p=>{
     const Icon=p===''?I.LayoutDashboard:icons.get(p),active=p===page,count=badge(p);
     return <button type="button" className={'admin-nav-link'+(active?' active':'')} key={p||'dashboard'} onClick={()=>go(p)} aria-current={active?'page':undefined} title={adminLabel(p)} aria-label={adminLabel(p)+(count>0?', '+count+' pendências':'')}><Icon size={19} strokeWidth={1.9}/><span className="admin-nav-label">{adminLabel(p)}</span>{count>0&&<span className="admin-nav-badge">{count}</span>}</button>
    })}</section>)}
    {!groups.length&&<p className="admin-nav-empty">Nenhum menu encontrado.</p>}
   </nav>
   <div className="admin-nav-footer"><div className="admin-nav-account"><I.UserRound size={19}/><div><strong>{data.me.name}</strong><small>{roleLabel}</small></div></div><button type="button" className="admin-nav-link" onClick={leave} title="Sair" aria-label="Sair"><I.LogOut size={19}/><span className="admin-nav-label">Sair</span></button><small className="admin-nav-version">Versão 0.8.5</small></div>
  </aside>}
  <div className="admin-content" inert={mobileOpen}>
   <header className="admin-header"><div className="admin-header-left">
    <button type="button" className="admin-menu-toggle" ref={menuButton} onClick={toggle} aria-controls="admin-navigation" aria-expanded={desktop?!collapsed:drawer} aria-label={desktop?(collapsed?'Expandir menu lateral':'Recolher menu lateral'):'Abrir menu lateral'} title={desktop?(collapsed?'Expandir menu lateral':'Recolher menu lateral'):'Abrir menu lateral'}>{desktop?(collapsed?<I.PanelLeftOpen size={21}/>:<I.PanelLeftClose size={21}/>):<I.Menu size={22}/>}<span>Menu</span></button>
    <div className="admin-breadcrumb"><small>{adminGroup(page)}</small><strong>{adminLabel(page)}</strong></div></div>
    <div className="admin-header-right">{unitName&&<span className="admin-unit-pill"><I.Warehouse size={15}/>{unitName}</span>}<button type="button" className="admin-notification" onClick={()=>go('OS pendentes')} aria-label={'Consultar O.S. pendentes: '+data.pending} title="Consultar O.S. pendentes"><I.Bell size={20}/>{data.pending>0&&<b>{data.pending}</b>}</button><div className="admin-header-user"><I.UserRound size={18}/><span>{data.me.name}<small>{roleLabel}</small></span></div></div>
   </header>
   <main className="admin-main">{children}</main>
  </div>
 </div>
}

export function GarageCards({data,onSelect,onOpen,compact=false,showShortages=false}:{data:any;onSelect:(id:string)=>void;onOpen?:(id:string,page:string)=>void;compact?:boolean;showShortages?:boolean}){
 return <div className={'admin-garage-cards'+(compact?' compact':'')}>
 {orderedGarages(data.units).map(u=>{const brand=GARAGE_BRANDING[u.id],count=data.vehicles.filter((v:any)=>v.unit_id===u.id).length,missing=showShortages?data.materials.filter((m:any)=>Number(data.stock.find((s:any)=>s.unit_id===u.id&&s.material_id===m.id)?.qty??0)<=0).length:0;
 return <article className="admin-garage-card" key={u.id}><button type="button" className="garage-card-main" onClick={()=>onSelect(u.id)} aria-label={'Abrir garagem '+(brand?.label||u.name)}>
  <span className="garage-cover">{brand?<img src={GARAGE_LOGOS[brand.logo]} alt={brand.logo==='transwolff'?'Transwolff':brand.label}/>:<I.Warehouse size={46}/>}</span>
  <span className="garage-card-info"><strong>{brand?.label||u.name}</strong>{brand?.operator&&<small>{brand.operator}</small>}<span className="garage-meta">{brand&&<span>Área {brand.area} · {brand.lot}</span>}{brand&&<span>Prefixos {brand.prefix}xxx</span>}</span><span className="garage-card-count"><I.Bus size={16}/><b>{count.toLocaleString('pt-BR')}</b> veículos cadastrados<I.ChevronRight className="garage-arrow" size={17}/></span>{showShortages&&<small>{missing} materiais em falta</small>}</span>
 </button>{onOpen&&<div className="garage-card-actions"><button type="button" onClick={()=>onOpen(u.id,data.me.role==='SUPPLY'?'Consulta de O.S.':'Recibos / O.S.')}><I.ReceiptText size={15}/> O.S.</button><button type="button" onClick={()=>onOpen(u.id,'Estoque por unidade')}><I.Boxes size={15}/> Estoque</button></div>}</article>})}
 {!data.units.length&&<p>Nenhuma garagem cadastrada.</p>}
 </div>
}

export function AdminDashboard({data,navigate,setGarage}:any){
 const metrics=[{name:'Garagens',value:data.units.length,icon:I.Warehouse,page:'Unidades'},{name:'Veículos cadastrados',value:data.vehicles.length,icon:I.Bus,page:'Veículos'},{name:'Materiais do catálogo',value:data.materials.length,icon:I.PaintBucket,page:'Materiais e preços'},{name:'O.S. pendentes',value:data.pending,icon:I.ReceiptText,page:'OS pendentes'},{name:'Pedidos de material',value:data.requests,icon:I.Package, page:'Pedidos de material'}];
 const shortcuts=[{name:'Conferir comprovantes',description:'Consultar O.S. por prefixo',icon:I.ReceiptText,page:'Recibos / O.S.'},{name:'Estoque por garagem',description:'Consultar e lançar materiais',icon:I.Boxes,page:'Estoque por unidade'},{name:'Gerar planilha',description:'Relatórios de serviços',icon:I.FileSpreadsheet,page:'Relatórios'},{name:'Cobranças',description:'Consultar e registrar pagamentos',icon:I.Wallet,page:'Cobrança'}];
 return <div className="admin-dashboard"><div className="admin-welcome"><div><span>GESTÃO EMPRESARIAL</span><h1>Visão geral</h1><p>Olá, {data.me.name}. Acompanhe as operações da CIC ART.</p></div><div className="admin-welcome-icon"><I.LayoutDashboard size={40}/></div></div>
 <section className="admin-garages"><div className="admin-section-heading"><div><h2>Garagens cadastradas</h2><p>Selecione uma garagem para consultar seus prefixos.</p></div><button type="button" onClick={()=>navigate('Unidades')} className="c-pick">Gerenciar garagens</button></div><GarageCards data={data} onSelect={(id)=>setGarage(id,'Veículos')} onOpen={setGarage}/></section>
 <section><h2>Indicadores operacionais</h2><div className="admin-metrics">{metrics.map(({name,value,icon:Icon,page})=><button type="button" key={name} onClick={()=>navigate(page)} className="admin-metric"><span><Icon size={19}/>{name}</span><strong>{Number(value||0).toLocaleString('pt-BR')}</strong><small>Consultar <I.ArrowUpRight size={13}/></small></button>)}</div></section>
 <section><h2>Acesso rápido</h2><div className="admin-shortcuts">{shortcuts.map(({name,description,icon:Icon,page})=><button key={name} type="button" onClick={()=>navigate(page)}><Icon size={23}/><span><strong>{name}</strong><small>{description}</small></span><I.ChevronRight size={17}/></button>)}</div></section>
</div>
}

export function SupplyDashboard({data,navigate,setGarage}:any){
 return <div className="admin-dashboard"><div className="admin-welcome"><div><span>GESTÃO OPERACIONAL</span><h1>Minhas garagens</h1><p>Consulte estoque, faltas e ordens de serviço das unidades sob sua responsabilidade.</p></div><div className="admin-welcome-icon"><I.Warehouse size={40}/></div></div>
 <section className="admin-garages"><div className="admin-section-heading"><div><h2>Garagens autorizadas</h2><p>Toque na garagem para consultar seus adesivos e faltas.</p></div></div><GarageCards data={data} showShortages onSelect={id=>setGarage(id,'Estoque por unidade')} onOpen={setGarage}/></section>
 <section><h2>Acesso rápido</h2><div className="admin-shortcuts">{[['Enviar recibo',I.Camera],['Faltas das unidades',I.AlertTriangle],['Registrar fornecimento',I.Truck],['Pedidos de material',I.Package],['Frota por garagem',I.Bus],['Layouts dos ônibus',I.BookOpen]].map(([name,Icon]:any)=><button key={name} type="button" onClick={()=>navigate(name)}><Icon size={23}/><span><strong>{name}</strong></span><I.ChevronRight size={17}/></button>)}</div></section></div>
}
