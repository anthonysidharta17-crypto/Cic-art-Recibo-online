/// <reference types="vite/client" />
import {useEffect,useRef,useState} from 'react';
import {Bus,ChevronRight,Search,FileText,ArrowLeft,ZoomIn,ZoomOut,RotateCw,ExternalLink,Download,RefreshCw} from 'lucide-react';
import references from './vehicle-layouts.json';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

type Layout = typeof references[number];
const normal=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const match=(v:Layout,q:string)=>normal(q).split(/\s+/).every(t=>normal([v.name,v.manufacturer,v.category,v.year,'ônibus'].join(' ')).includes(t));
const types=Array.from(new Set(references.map(r=>r.category))).sort();
function Drawing({layout,token,back}:{layout:Layout,token:string,back:()=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),[doc,setDoc]=useState<any>(null),[page,setPage]=useState(1),[zoom,setZoom]=useState(1),[rotation,setRotation]=useState(0),[loading,setLoading]=useState(true),[rendering,setRendering]=useState(false),[error,setError]=useState(''),[retry,setRetry]=useState(0);
 useEffect(()=>{let active=true,task:any;const abort=new AbortController();setLoading(true);setDoc(null);setError('');
  (async()=>{try{
    const res=await fetch('/api/vehicle-layouts/'+layout.id,{headers:{authorization:'Bearer '+token},signal:abort.signal});
    if(!res.ok){const err=await res.json().catch(()=>({}));throw Error(err.error||'Não foi possível carregar a prancha.');}
    const bytes=new Uint8Array(await res.arrayBuffer());if(!active)return;
    const pdf=await import('pdfjs-dist');if(!active)return;pdf.GlobalWorkerOptions.workerSrc=workerUrl;
    task=pdf.getDocument({data:bytes,isEvalSupported:false,useWasm:false,disableFontFace:false});
    const d=await task.promise;if(active){setDoc(d);setPage(1);setLoading(false);}
   }catch(e:any){if(active){setLoading(false);setError(e.message||'Não foi possível abrir o desenho.');}}})();
  return()=>{active=false;abort.abort();task?.destroy?.().catch(()=>{});};
 },[layout.id,token,retry]);
 useEffect(()=>{if(!doc)return;let active=true,task:any;setRendering(true);setError('');
  (async()=>{try{
    const p=await doc.getPage(page);if(!active||!canvas.current)return;const c=canvas.current;
    const base=p.getViewport({scale:1,rotation});const width=Math.min(3200,Math.max(1800,window.innerWidth*2)*zoom);
    const scale=Math.min(width/base.width,Math.sqrt(9000000/(base.width*base.height)));const viewport=p.getViewport({scale,rotation});
    c.width=Math.ceil(viewport.width);c.height=Math.ceil(viewport.height);
    task=p.render({canvas:c,canvasContext:c.getContext('2d')!,viewport});await task.promise;
    if(active)setRendering(false);
   }catch(e:any){if(active){setRendering(false);setError('Não foi possível desenhar a página. Abra o PDF original.');}}})();
  return()=>{active=false;task?.cancel?.();};
 },[doc,page,rotation,zoom]);
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==='Escape')back()};window.addEventListener('keydown',close);const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{window.removeEventListener('keydown',close);document.body.style.overflow=previous}},[back]);
 return <div className="layout-view" role="dialog" aria-modal="true" aria-label="Desenho técnico do ônibus"><header className="layout-view-header"><button type="button" onClick={back}><ArrowLeft size={20}/> Voltar</button><div><strong>{layout.name}</strong><small>{layout.manufacturer} · Referência SPTrans {layout.year||'sem data'}</small></div></header>
 <div className="layout-toolbar"><button type="button" disabled={!doc||zoom<=1} onClick={()=>setZoom(x=>Math.max(1,x-.5))} aria-label="Diminuir zoom"><ZoomOut size={20}/></button><span>{Math.round(zoom*100)}%</span><button type="button" disabled={!doc||zoom>=4} onClick={()=>setZoom(x=>Math.min(4,x+.5))} aria-label="Aumentar zoom"><ZoomIn size={20}/></button><button type="button" disabled={!doc} onClick={()=>setRotation(x=>(x+90)%360)} aria-label="Girar desenho"><RotateCw size={20}/></button><a href={layout.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={18}/> PDF original</a></div>
 {doc&&doc.numPages>1&&<div className="layout-pages"><button type="button" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>‹ Página anterior</button><span>{page} / {doc.numPages}</span><button type="button" disabled={page>=doc.numPages} onClick={()=>setPage(p=>p+1)}>Próxima ›</button></div>}
 <div className="layout-viewport" aria-busy={loading||rendering}>{loading&&<p className="layout-status" role="status">Carregando a prancha oficial…</p>}{error&&<div className="layout-status" role="alert"><p>{error}</p><button type="button" onClick={()=>setRetry(n=>n+1)}><RefreshCw size={18}/> Tentar novamente</button><a href={layout.url} target="_blank" rel="noopener noreferrer">Abrir o PDF original na SPTrans</a></div>}{doc&&!error&&<><div className="layout-canvas" style={{width:(zoom*100)+'%'}}><canvas ref={canvas} aria-label={'Desenho técnico: '+layout.name} style={{width:'100%',height:'auto',display:'block'}}/></div>{rendering&&<p className="layout-status" role="status">Preparando a imagem…</p>}</>}</div>
 <footer>Fonte: SPTrans — Manual de Identidade Visual. Confira a carroceria e a revisão antes de aplicar os adesivos; o ano de referência é o ano do arquivo publicado, não necessariamente o ano de fabricação.</footer></div>
}
export default function VehicleLayouts({token}:{token:string}){
 const [search,setSearch]=useState(''),[kind,setKind]=useState(''),[selected,setSelected]=useState<Layout|null>(null);
 const scoped=references.filter(r=>!kind||r.category===kind);
 const exact=scoped.filter(r=>match(r,search));const modelOnly=search.replace(/\b(?:19|20)\d{2}\b/g,'').trim();const fallback=exact.length===0&&modelOnly!==search.trim()&&modelOnly.length>0;const filtered=fallback?scoped.filter(r=>match(r,modelOnly)):exact;
 return <section className="vehicle-layouts"><div className="layout-hero"><div className="layout-icon"><Bus size={30}/></div><div><small>GUIA DE APLICAÇÃO</small><h2>Layouts dos ônibus</h2><p>Encontre a carroceria e abra a prancha para localizar os adesivos, placas e sinalizações.</p></div></div>
 <label className="layout-search"><Search size={20}/><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Ex.: Apache 2026, Millennium, Torino…" aria-label="Pesquisar modelo e ano da referência"/></label>
 <label className="layout-filter">Tipo de ônibus<select value={kind} onChange={e=>setKind(e.target.value)}><option value="">Todos os tipos</option>{types.map(t=><option key={t} value={t}>{t}</option>)}</select></label>
 <div className="layout-summary"><strong>{filtered.length} de {references.length} pranchas</strong><span>Toque para abrir</span></div><p className="layout-note">O ano exibido é o ano do arquivo da SPTrans. Confira se o desenho corresponde ao ônibus antes de instalar o adesivo.</p>
 {fallback&&filtered.length>0&&<p className="layout-note" role="status">Não encontramos uma referência com esse ano. Veja os desenhos disponíveis para esse modelo e confira a carroceria.</p>}<div className="layout-list">{filtered.map(r=><button type="button" className="layout-row" key={r.id} onClick={()=>setSelected(r)}><div className="layout-bus"><Bus size={26}/></div><div className="layout-row-text"><strong>{r.name}</strong><small>{r.manufacturer} · {r.category} · Ref. {r.year||'—'}</small></div><ChevronRight size={20}/></button>)}</div>
 {!filtered.length&&<div className="layout-empty"><Search size={32}/><b>Nenhum modelo encontrado</b><p>Experimente só o nome da carroceria ou um ano diferente.</p><button type="button" onClick={()=>{setSearch('');setKind('')}}>Mostrar todos</button></div>}
 <a className="layout-source" href="https://www.sptrans.com.br/manuais-tecnicos-e-resolucoes/manual-de-identidade-visual-dos-veiculos/" target="_blank" rel="noopener noreferrer"><FileText size={18}/> Consultar manual oficial completo <ExternalLink size={15}/></a>
 {selected&&<Drawing key={selected.id} layout={selected} token={token} back={()=>setSelected(null)}/>}</section>
}
