import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import * as I from 'lucide-react';
// Compile actual UI into a disposable directory; no production sessions, DB or network.
const tmp=mkdtempSync(join(process.cwd(),'tests','.admin-ui-'));
try{
 for(const [source,target] of [['AdminWorkspace.tsx','AdminWorkspace.mjs'],['admin-navigation.ts','admin-navigation.mjs'],['garage-branding.ts','garage-branding.mjs'],['garage-brand-assets.ts','garage-brand-assets.mjs']]){
  const content=readFileSync(join(process.cwd(),'src',source),'utf8').replace(/from '\.\/(admin-navigation|garage-branding|garage-brand-assets)'/g,"from './$1.mjs'");
  const output=ts.transpileModule(content,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
  writeFileSync(join(tmp,target),output);
 }
 const {default:Workspace,AdminDashboard,GarageCards,SupplyDashboard,SupplyGarage}=await import(pathToFileURL(join(tmp,'AdminWorkspace.mjs')).href);
 const {GARAGE_BRANDING}=await import(pathToFileURL(join(tmp,'garage-branding.mjs')).href);
 const {ADMIN_GROUPS,SUPPLY_GROUPS,adminLabel}=await import(pathToFileURL(join(tmp,'admin-navigation.mjs')).href);
 const units=Object.entries(GARAGE_BRANDING).map(([id,b])=>({id,name:b.label}));
 const data={me:{id:'fixture-admin',name:'Administrador de teste'},units,vehicles:units.map(u=>({unit_id:u.id,prefix:'12345'})),materials:[{}],pending:2,requests:1};
 const items=ADMIN_GROUPS.flatMap(g=>g.pages).filter(Boolean).map(p=>[p,I.Bus,1]);
 let desktop=true,collapsed=false;
 Object.defineProperty(globalThis,'window',{value:{matchMedia:()=>({matches:desktop})},configurable:true});
 Object.defineProperty(globalThis,'localStorage',{value:{getItem:()=>collapsed?'1':'0'},configurable:true});
 const noop=()=>{}; const dashboard=React.createElement(AdminDashboard,{data,navigate:noop,setGarage:noop});
 const render=(page='')=>renderToStaticMarkup(React.createElement(Workspace,{data,page,items,navigate:noop,leave:noop},dashboard));
 let html=render();assert.match(html,/class="admin-nav"/);assert.match(html,/Recolher menu lateral/);assert.match(html,/Navegação administrativa/);
 for(const g of ADMIN_GROUPS){assert.ok(html.includes(g.title));for(const p of g.pages)assert.ok(html.includes(adminLabel(p)))}
 for(const b of Object.values(GARAGE_BRANDING)){assert.ok(html.includes('Área '+b.area+' · '+b.lot));assert.ok(html.includes('Prefixos '+b.prefix+'xxx'))}
 assert.equal((html.match(/<img[^>]*src="data:image\/webp;base64,/g)||[]).length,4);
 assert.equal((html.match(/veículos cadastrados/g)||[]).length,4);
 assert.match(html,/aria-current="page"/);assert.match(render('Cobrança'),/Cobranças/);
 collapsed=true; html=render();assert.match(html,/admin-collapsed/);assert.match(html,/Expandir menu lateral/);assert.ok(!html.includes('Buscar no menu'));
 desktop=false;html=render();assert.match(html,/Abrir menu lateral/);assert.ok(!html.includes('class="admin-nav"'));assert.match(html,/Garagens cadastradas/);
 desktop=true;collapsed=false;
 const sd={...data,me:{id:'supply',name:'Responsável teste',role:'SUPPLY'},units:[units[0]],materials:[{id:'m',name:'Adesivo'}],stock:[]};
 const si=SUPPLY_GROUPS.flatMap(g=>g.pages).filter(Boolean).map(p=>[p,I.Bus]);
 const sh=renderToStaticMarkup(React.createElement(Workspace,{data:sd,page:'',items:si,navigate:noop,leave:noop},React.createElement(SupplyDashboard,{data:sd,navigate:noop,setGarage:noop})));
 assert.match(sh,/Responsável pelas garagens/);assert.match(sh,/Minhas garagens/);assert.ok(!sh.includes('Enviar recibo'));assert.match(sh,/1 materiais em falta/);assert.ok(!sh.includes('Cobranças'));assert.ok(!sh.includes('Materiais e preços'));assert.ok(!sh.includes('Auto Bless'));
 const selected=renderToStaticMarkup(React.createElement(Workspace,{data:sd,page:'Garagem',unitId:units[0].id,unitName:units[0].name,items:si,navigate:noop,openGarage:noop,leave:noop},React.createElement(SupplyGarage,{data:sd,unit:units[0].id,items:si,navigate:noop,back:noop})));
 assert.match(selected,/Opções da garagem/);assert.match(selected,/aria-expanded="true"/);assert.match(selected,/Enviar recibo/);assert.match(selected,/Faltas de adesivos/);assert.ok(!selected.includes('Auto Bless'));assert.ok(!selected.includes('Cobranças'));
 desktop=false;const mobile=renderToStaticMarkup(React.createElement(Workspace,{data:sd,page:'Garagem',unitId:units[0].id,items:si,navigate:noop,leave:noop},React.createElement(SupplyGarage,{data:sd,unit:units[0].id,items:si,navigate:noop,back:noop})));assert.match(mobile,/Abrir menu lateral/);assert.match(mobile,/Enviar recibo/);assert.match(mobile,/Voltar às garagens/);
 const empty=renderToStaticMarkup(React.createElement(GarageCards,{data:{...data,units:[]},onSelect:noop}));assert.match(empty,/Nenhuma garagem cadastrada/);
 console.log('PASS administrative UI render: desktop expanded, collapsed, mobile closed, dynamic garage cards, brand assets, empty state');
}finally{rmSync(tmp,{recursive:true,force:true})}
