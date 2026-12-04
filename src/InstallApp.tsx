import {useEffect,useState} from 'react';
import {Download,Share2} from 'lucide-react';
type InstallEvent=Event & {prompt:()=>Promise<void>;userChoice:Promise<{outcome:'accepted'|'dismissed'}>};
let pending:InstallEvent|null=null;
const listeners=new Set<()=>void>();
const notify=()=>listeners.forEach(fn=>fn());
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e as InstallEvent;notify()});
window.addEventListener('appinstalled',()=>{pending=null;notify()});
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||(navigator as Navigator & {standalone?:boolean}).standalone===true;
const publicUrl='https://cic-art-recibo-online.anthonysidharta17.workers.dev/';
const shareText='App da CIC ART\nRecibos digitais e gestão de garagens.\n'+publicUrl;
export default function InstallApp(){
 const [,refresh]=useState(0),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{const listener=()=>refresh(v=>v+1);listeners.add(listener);listener();const mq=window.matchMedia('(display-mode: standalone)');mq.addEventListener('change',listener);return()=>{listeners.delete(listener);mq.removeEventListener('change',listener)}},[]);
 const installed=standalone();
 const install=async()=>{const event=pending;if(!event||busy)return;setBusy(true);pending=null;notify();try{await event.prompt();const choice=await event.userChoice;setMessage(choice.outcome==='accepted'?'Instalação solicitada ao navegador.':'Instalação cancelada. Você também pode usar o menu do navegador.')}catch{setMessage('Use a opção Instalar aplicativo no menu do navegador.')}finally{setBusy(false)}};
 const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 return <section className="cic-app-install" aria-label="Instalação e compartilhamento do aplicativo">
 {!installed&&pending&&<button type="button" className="c-pick" onClick={install} disabled={busy}><Download size={18}/> Instalar App da CIC ART</button>}
 {!installed&&!pending&&!busy&&<p>{apple?'No Safari, toque em Compartilhar e em Adicionar à Tela de Início.':'Para instalar, abra no Chrome ou Samsung Internet e use Instalar aplicativo no menu do navegador, quando disponível.'}</p>}
 <a className="cic-share-app" href={'https://wa.me/?text='+encodeURIComponent(shareText)} target="_blank" rel="noopener noreferrer"><Share2 size={17}/> Compartilhar App da CIC ART pelo WhatsApp</a>
 {message&&<p role="status">{message}</p>}</section>;
}
