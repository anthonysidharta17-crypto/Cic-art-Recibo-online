import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import jpeg from 'jpeg-js';
import {PNG} from 'pngjs';
const source=jpeg.decode(readFileSync('public/assets/logo-cic-art.jpg'),{useTArray:true});
if(!source.width||!source.height)throw Error('Logo inválido');
mkdirSync('public/icons',{recursive:true});
for(const [size,mask,name] of [[180,false,'180'],[192,false,'192'],[512,false,'512'],[512,true,'maskable-512']]){
 const out=new PNG({width:size,height:size});out.data.fill(255);
 const max=size*(mask?0.55:0.94),scale=Math.min(max/source.width,max/source.height),w=Math.max(1,Math.floor(source.width*scale)),h=Math.max(1,Math.floor(source.height*scale)),left=Math.floor((size-w)/2),top=Math.floor((size-h)/2);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const sx=Math.min(source.width-1,Math.floor((x+.5)*source.width/w)),sy=Math.min(source.height-1,Math.floor((y+.5)*source.height/h)),i=(sy*source.width+sx)*4,j=((top+y)*size+left+x)*4;out.data[j]=source.data[i];out.data[j+1]=source.data[i+1];out.data[j+2]=source.data[i+2];out.data[j+3]=255;}
 writeFileSync('public/icons/cic-art-'+name+'.png',PNG.sync.write(out));
}
console.log('PWA: ícones reais gerados a partir do logo CIC ART');
