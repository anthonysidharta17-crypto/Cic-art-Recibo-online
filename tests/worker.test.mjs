import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import worker from '../worker/index.js';
const raw=new DatabaseSync(':memory:');
const prepare=(sql,args=[])=>({bind:(...a)=>prepare(sql,a),all:async()=>({results:raw.prepare(sql).all(...args)}),first:async()=>raw.prepare(sql).get(...args)||null,run:async()=>({meta:{changes:Number(raw.prepare(sql).run(...args).changes)}})});
const env={SETUP_KEY:'test-only-setup-key-1234', DB:{prepare,batch:async(stmts)=>{raw.exec('BEGIN');try{const r=[];for(const s of stmts)r.push(await s.run());raw.exec('COMMIT');return r}catch(e){raw.exec('ROLLBACK');throw e}}}};
let n=0;
async function req(path,body,token,expect=200){
const form=body instanceof FormData,b=body===undefined?undefined:form?body:JSON.stringify(body);
const res=await worker.fetch(new Request('https://example.test/api/'+path,{method:body===undefined?'GET':'POST',body:b,headers:{...(token?{authorization:'Bearer '+token}:{}),...(b&&!form?{'content-type':'application/json'}:{})}}),env,{waitUntil:p=>p.catch(()=>{})});
const type=res.headers.get('content-type')||'';const data=type.includes('json')?await res.json():new Uint8Array(await res.arrayBuffer());assert.equal(res.status,expect,path+' '+JSON.stringify(data));n++;console.log('PASS',path,res.status);return data}
await req('setup',{key:env.SETUP_KEY,name:'Test Admin',email:'admin@example.test',password:'test1234'});
const admin=(await req('login',{email:'admin@example.test',password:'test1234'})).token;
await req('units',{name:'Garagem teste'},admin);const unit=raw.prepare('SELECT id FROM units').get().id;
await req('materials',{name:'Cavalete frontal',price:''},admin);const m=raw.prepare('SELECT id FROM materials').get().id;
await req('users',{name:'Test employee',email:'worker@example.test',password:'test1234',unit_id:unit},admin);
await req('users',{name:'Test supplier',email:'supply@example.test',password:'test1234',role:'SUPPLY',['unit_'+unit]:true},admin);
const employee=(await req('login',{email:'worker@example.test',password:'test1234'})).token;const supply=(await req('login',{email:'supply@example.test',password:'test1234'})).token;
assert.equal((await req('data',undefined,employee)).materials[0].price,undefined);
assert.equal((await req('data',undefined,supply)).materials[0].price,undefined);
await req('price',{id:m,price:'12'},employee,403);
await req('receipt-price?id=missing',undefined,supply,403);
await req('supply',{unit_id:unit,material_id:m,amount:4},supply);
const form=(id,quantity)=>{const f=new FormData();f.set('id',id);f.set('prefix','12345');f.set('os','000001');f.set('items',JSON.stringify([{id:m,quantity}]));f.set('photo',new Blob([Uint8Array.from([255,216,255,217])],{type:'image/jpeg'}),'proof.jpg');return f};
await req('receipts',form(crypto.randomUUID(),5),employee,409);assert.equal(raw.prepare('SELECT COUNT(*) n FROM receipts').get().n,0);
const receipt=crypto.randomUUID();await req('receipts',form(receipt,2),employee);await req('receipts',form(receipt,2),employee);assert.equal(raw.prepare('SELECT qty FROM stock').get().qty,2);
await req('pay',{ids:[receipt]},admin,400);
await req('receipt-price',{id:receipt,material_id:m,price:18.75},admin);
assert.equal((await req('receipt-price?id='+receipt,undefined,admin))[0].price,18.75);
await req('receipt-price',{id:receipt,material_id:m,price:1},employee,403);
await req('pay',{ids:[receipt]},admin);
assert.equal(raw.prepare('SELECT COUNT(*) n FROM photos').get().n,1);
assert.equal((await req('photos/'+receipt,undefined,admin)).length,4);
await req('price',{id:m,price:35},admin);
const report=await req('receipts?scope=export',undefined,admin);assert.equal(JSON.parse(report[0].items)[0].price,18.75);
await req('receipt-price',{id:receipt,material_id:m,price:1},admin,409);

// Technical reference viewer: isolate the upstream, validate the exact allowlist and roles.
const references=(await import('../src/vehicle-layouts.json',{with:{type:'json'}})).default;
assert.equal(references.length,88);
assert.equal(new Set(references.map(r=>r.id)).size,88);
for(const r of references){const u=new URL(r.url);assert.equal(u.hostname,'www.sptrans.com.br');assert.match(u.pathname,/^\/media\/.*\.pdf$/i);assert.ok(r.name&&r.year);}
const originalFetch=globalThis.fetch;let fetched=0;
globalThis.fetch=async(url,options)=>{
  fetched++;assert.equal(url,references[0].url);assert.equal(options.redirect,'error');assert.equal(options.headers.authorization,undefined);
  return new Response('%PDF-1.7\nMock reference file',{headers:{'content-type':'application/pdf'}});
};
try{
  await req('vehicle-layouts/'+references[0].id,undefined,undefined,401);
  await req('vehicle-layouts/https%3A%2F%2Fexample.test',undefined,employee,404);
  assert.equal(fetched,0);
  const pdf=await req('vehicle-layouts/'+references[0].id,undefined,employee);
  assert.equal(new TextDecoder().decode(pdf.slice(0,5)),'%PDF-');
  const supplyPdf=await req('vehicle-layouts/'+references[0].id,undefined,supply);
  assert.equal(new TextDecoder().decode(supplyPdf.slice(0,5)),'%PDF-');
  assert.equal(fetched,2);
  globalThis.fetch=async()=>new Response('<html>Not a PDF</html>');
  await req('vehicle-layouts/'+references[0].id,undefined,employee,502);
}finally{globalThis.fetch=originalFetch;}

// Compact O.S. lists and fleet scoping: use isolated fixtures, not production.
const receipt2=crypto.randomUUID(),f2=form(receipt2,1);
f2.set('prefix','12 345');f2.set('os','000002');
await req('receipts',f2,employee);
assert.equal(raw.prepare('SELECT COUNT(*) n FROM vehicles').get().n,1);
const vehicle=raw.prepare('SELECT id FROM vehicles').get().id;
assert.equal((await req('data',undefined,supply)).vehicles.length,1);
assert.equal((await req('data',undefined,employee)).vehicles.length,1);
const groups=await req('receipt-prefixes?scope=unit',undefined,supply);
assert.equal(groups.total,1);assert.equal(groups.groups[0].count,2);assert.equal(groups.groups[0].prefix,'12345');
assert.equal((await req('receipt-details?scope=unit&vehicle='+vehicle,undefined,supply)).items.length,2);
assert.equal((await req('receipt-prefixes?scope=unit&search=12%20345',undefined,supply)).total,1);
assert.equal((await req('receipt-prefixes?scope=unit&search=000002',undefined,supply)).groups[0].count,1);
assert.equal((await req('receipt-prefixes?scope=unit&search=99999',undefined,supply)).total,0);
assert.equal((await req('photos/'+receipt2,undefined,supply)).length,4);
await req('receipt-prefixes?scope=all',undefined,supply,403);
await req('receipt-prefixes?scope=unit',undefined,employee,403);
assert.equal((await req('receipt-prefixes?scope=mine',undefined,employee)).groups[0].count,2);
assert.equal((await req('receipt-prefixes?scope=all&category=paid',undefined,admin)).groups[0].count,1);
assert.equal((await req('receipt-prefixes?scope=all&category=open',undefined,admin)).groups[0].count,1);
await req('receipt-prefixes?scope=all&page=-1',undefined,admin,400);
await req('vehicles',{unit_id:unit,prefix:'12-345'},admin,409);
await req('units',{name:'Garagem B'},admin);
const unitB=raw.prepare("SELECT id FROM units WHERE name='Garagem B'").get().id;
await req('users',{name:'Other employee',email:'other@example.test',password:'test1234',unit_id:unitB},admin);
const other=(await req('login',{email:'other@example.test',password:'test1234'})).token;
await req('supply',{unit_id:unitB,material_id:m,amount:4},admin);
const receiptB=crypto.randomUUID(),fB=form(receiptB,1);fB.set('prefix','67890');await req('receipts',fB,other);
const vehicleB=raw.prepare("SELECT id FROM vehicles WHERE unit_id=?").get(unitB).id;
assert.equal((await req('data',undefined,supply)).vehicles.length,1);
assert.equal((await req('receipt-prefixes?scope=unit&unit='+unitB,undefined,supply)).total,0);
assert.equal((await req('receipt-details?scope=unit&vehicle='+vehicleB,undefined,supply)).total,0);
await req('photos/'+receiptB,undefined,supply,404);
assert.equal((await req('receipt-prefixes?scope=all',undefined,admin)).total,2);
const author=raw.prepare("SELECT id FROM users WHERE email='worker@example.test'").get().id;
for(let i=0;i<105;i++){const id='fixture-'+i;raw.prepare('INSERT INTO vehicles VALUES(?,?,?)').run(id,unit,String(20000+i));
raw.prepare('INSERT INTO receipts VALUES(?,?,?,?,?,?,?,?,?)').run(id,author,unit,id,String(20000+i),'[]','',Date.now(),null);}
const firstPage=await req('receipt-prefixes?scope=unit',undefined,supply);assert.equal(firstPage.total,106);assert.equal(firstPage.groups.length,100);
assert.equal((await req('receipt-prefixes?scope=unit&page=1',undefined,supply)).groups.length,6);
assert.equal((await req('receipt-prefixes?scope=unit&search=20104',undefined,supply)).groups[0].prefix,'20104');

// Supplier receipt creation: unit authorization, no duplicate consumption, financial separation.
const supplierId=crypto.randomUUID(),sf=form(supplierId,1);sf.set('unit_id',unit);sf.set('os','');
await req('receipts',sf,supply);await req('receipts',sf,supply);
assert.equal(raw.prepare('SELECT qty FROM stock WHERE unit_id=? AND material_id=?').get(unit,m).qty,0);
assert.equal(raw.prepare('SELECT unit_id FROM receipts WHERE id=?').get(supplierId).unit_id,unit);
assert.equal((await req('receipt-prefixes?scope=mine',undefined,supply)).total,1);
assert.equal((await req('receipt-prefixes?scope=pending',undefined,supply)).total,1);
const denied=form(crypto.randomUUID(),1);denied.set('unit_id',unitB);await req('receipts',denied,supply,403);
await req('receipts',form(crypto.randomUUID(),1),supply,403);
await req('pay',{ids:[supplierId]},supply,403);
const finish=new FormData();finish.set('id',supplierId);finish.set('os','SUP-001');await req('complete',finish,supply);
assert.equal((await req('receipt-prefixes?scope=pending',undefined,supply)).total,0);
await req('logout',{},employee);await req('data',undefined,employee,401);
console.log('TOTAL',n,'API checks + database assertions');
