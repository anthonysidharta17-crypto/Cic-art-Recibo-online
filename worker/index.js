import vehicleLayouts from '../src/vehicle-layouts.json' with { type: 'json' };
const SCHEMA = [
 'units(id TEXT PRIMARY KEY,name TEXT NOT NULL UNIQUE)',
 'users(id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,pass TEXT,salt TEXT,role TEXT,unit_id TEXT,history INTEGER DEFAULT 0,can_edit INTEGER DEFAULT 0,fails INTEGER DEFAULT 0,locked INTEGER DEFAULT 0)',
 'sessions(hash TEXT PRIMARY KEY,user_id TEXT,expires INTEGER)',
 'vehicles(id TEXT PRIMARY KEY,unit_id TEXT,prefix TEXT NOT NULL,UNIQUE(unit_id,prefix))',
 'materials(id TEXT PRIMARY KEY,name TEXT NOT NULL UNIQUE,measure TEXT NOT NULL,price REAL)',
 'supply_units(user_id TEXT,unit_id TEXT,PRIMARY KEY(user_id,unit_id))',
 'stock(unit_id TEXT,material_id TEXT,qty INTEGER NOT NULL,PRIMARY KEY(unit_id,material_id))',
 'receipt_prices(receipt_id TEXT,material_id TEXT,price REAL,PRIMARY KEY(receipt_id,material_id))',
 'photos(id TEXT PRIMARY KEY,data BLOB)',
 'settings(k TEXT PRIMARY KEY,v TEXT)',
 'push(endpoint TEXT PRIMARY KEY,user_id TEXT,p256dh TEXT,auth TEXT,created INTEGER)',
 'supplies(id TEXT PRIMARY KEY,unit_id TEXT,material_id TEXT,qty INTEGER,author_id TEXT,created INTEGER)',
 'requests(id TEXT PRIMARY KEY,unit_id TEXT,author_id TEXT,material_id TEXT,text TEXT,qty INTEGER,done INTEGER DEFAULT 0,created INTEGER,answered INTEGER)',
 'receipts(id TEXT PRIMARY KEY,author_id TEXT,unit_id TEXT,vehicle_id TEXT,os TEXT,items TEXT,photo TEXT,created INTEGER,paid INTEGER)'];
// Colunas adicionadas em versões posteriores; instalações antigas do D1 não as têm.
const LATE = [['users', 'history', 'INTEGER DEFAULT 0'], ['users', 'can_edit', 'INTEGER DEFAULT 0'], ['materials', 'price', 'REAL'], ['receipts', 'paid', 'INTEGER']];
let ready;
const migrate = db => ready ||= (async () => {
  try {
    await db.batch(SCHEMA.map(t => db.prepare('CREATE TABLE IF NOT EXISTS ' + t)));
    // Guard consumption and adjustments atomically; existing legacy negative balances can still be corrected upwards.
    await db.batch([
      db.prepare("CREATE TRIGGER IF NOT EXISTS stock_no_negative_insert BEFORE INSERT ON stock WHEN NEW.qty < 0 AND NOT EXISTS (SELECT 1 FROM stock WHERE unit_id=NEW.unit_id AND material_id=NEW.material_id) BEGIN SELECT RAISE(ABORT,'ESTOQUE_INSUFICIENTE'); END"),
      db.prepare("CREATE TRIGGER IF NOT EXISTS stock_no_negative_update BEFORE UPDATE OF qty ON stock WHEN NEW.qty < 0 AND NEW.qty < OLD.qty BEGIN SELECT RAISE(ABORT,'ESTOQUE_INSUFICIENTE'); END")
    ]);
    for (const [table, col, type] of LATE) {
      const cols = (await db.prepare(`SELECT name FROM pragma_table_info('${table}')`).all()).results.map(c => c.name);
      if (!cols.includes(col)) await db.prepare(`ALTER TABLE ${table} ADD COLUMN ${col} ${type}`).run();
    }
  } catch (e) { ready = undefined; throw e; }
})();
const json = (d, status = 200) => Response.json(d, { status, headers: { 'cache-control': 'no-store' } });
const fail = (m, status = 400) => { throw Object.assign(new Error(m), { status }); };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const enc = s => new TextEncoder().encode(s);
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc(s)));
const derive = async (p, salt) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc(salt), iterations: 10000 },
  await crypto.subtle.importKey('raw', enc(p), 'PBKDF2', false, ['deriveBits']), 256));
const cleanPrefix = v => {const raw=String(v??'').trim().replace(/\s+/g,' '),compact=raw.replace(/[\s-]+/g,'');return /^\d{5}$/.test(compact)?compact:raw;};
const need = (v, label) => { v = String(v ?? '').trim(); if (!v || v.length > 200) fail('Preencha: ' + label); return v; };

const b64u = {
  enc: b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  dec: s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), c => c.charCodeAt(0)) };
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
async function vapid(db) {
  const get = async () => (await db.prepare("SELECT v FROM settings WHERE k='vapid'").first())?.v;
  let v = await get();
  if (!v) {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    await db.prepare("INSERT OR IGNORE INTO settings VALUES('vapid',?)").bind(JSON.stringify({ pub: b64u.enc(await crypto.subtle.exportKey('raw', kp.publicKey)), jwk: await crypto.subtle.exportKey('jwk', kp.privateKey) })).run();
    v = await get();
  }
  return JSON.parse(v);
}
async function encryptPush(sub, text) {
  const ua = b64u.dec(sub.p256dh), auth = b64u.dec(sub.auth);
  const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const secret = await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256);
  const hk = async (ikm, salt, info, bits) => crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), bits);
  const ikm = await hk(secret, auth, cat(enc('WebPush: info\0'), ua, asPub), 256), salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hk(ikm, salt, enc('Content-Encoding: aes128gcm\0'), 128), nonce = await hk(ikm, salt, enc('Content-Encoding: nonce\0'), 96);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(enc(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), asPub, ct);
}
async function notify(db, origin, userIds, payload) {
  if (!userIds.length) return;
  const subs = (await db.prepare(`SELECT * FROM push WHERE user_id IN (${userIds.map(() => '?').join(',')})`).bind(...userIds).all()).results;
  if (!subs.length) return;
  const v = await vapid(db), key = await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']), body = JSON.stringify(payload);
  await Promise.all(subs.map(async s => {
    try {
      const head = b64u.enc(enc(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))), claim = b64u.enc(enc(JSON.stringify({ aud: new URL(s.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: origin })));
      const sig = b64u.enc(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc(head + '.' + claim)));
      const r = await fetch(s.endpoint, { method: 'POST', body: await encryptPush(s, body),
        headers: { authorization: `vapid t=${head}.${claim}.${sig}, k=${v.pub}`, 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '86400', urgency: 'high' } });
      if (r.status === 404 || r.status === 410) await db.prepare('DELETE FROM push WHERE endpoint=?').bind(s.endpoint).run();
    } catch (e) { console.error('push', e.message); }
  }));
}
const PUSH_HOSTS = /^https:\/\/([a-z0-9-]+\.)*(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)\//;

async function handle(req, env, ctx) {
  const url = new URL(req.url), path = url.pathname.slice(5), db = env.DB;
  const q = (s, ...a) => db.prepare(s).bind(...a);
  const all = async (s, ...a) => (await q(s, ...a).all()).results;
  const isForm = (req.headers.get('content-type') || '').startsWith('multipart/');
  const body = req.method === 'POST' && !isForm ? await req.json().catch(() => ({})) : {};
  const addUser = async (role, unit) => {
    if (String(body.password ?? '').length < 6) fail('A senha precisa de 6 caracteres ou mais.');
    const salt = crypto.randomUUID(), uid = crypto.randomUUID();
    await q('INSERT INTO users(id,name,email,pass,salt,role,unit_id,history) VALUES(?,?,?,?,?,?,?,?)', uid, need(body.name, 'nome'),
      need(body.email, 'e-mail').toLowerCase(), await derive(body.password + env.SETUP_KEY, salt), salt, role, unit, body.history && role === 'EMPLOYEE' ? 1 : 0).run();
    return uid;
  };
  if (path === 'setup' && req.method === 'POST') {
    if (!env.SETUP_KEY || env.SETUP_KEY.length < 16 || body.key !== env.SETUP_KEY) fail('Chave de instalação inválida.', 403);
    await db.batch(SCHEMA.map(t => db.prepare('CREATE TABLE IF NOT EXISTS ' + t)));
    if (await q('SELECT id FROM users LIMIT 1').first()) fail('Administrador já criado.', 409);
    await addUser('ADMIN', null); return json({ ok: true });
  }
  if (path === 'login' && req.method === 'POST') {
    const u = await q('SELECT * FROM users WHERE email=?', String(body.email ?? '').trim().toLowerCase()).first();
    if (u && u.locked > Date.now()) fail('Muitas tentativas. Aguarde 15 minutos.', 429);
    if (!u || await derive(String(body.password ?? '') + env.SETUP_KEY, u.salt) !== u.pass) {
      if (u) await q('UPDATE users SET fails=(fails+1)%5, locked=CASE WHEN fails>=4 THEN ? ELSE 0 END WHERE id=?', Date.now() + 900000, u.id).run();
      fail('E-mail ou senha incorretos.', 401);
    }
    await q('DELETE FROM sessions WHERE expires<?', Date.now()).run();
    const token = crypto.randomUUID() + crypto.randomUUID();
    await q('INSERT INTO sessions VALUES(?,?,?)', await sha(token), u.id, Date.now() + (body.remember ? 30 : 7) * 864e5).run();
    await q('UPDATE users SET fails=0 WHERE id=?', u.id).run(); return json({ token });
  }
  const hash = await sha((req.headers.get('authorization') || '').slice(7));
  const me = await q('SELECT u.id,u.name,u.role,u.unit_id,u.history,u.can_edit FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.hash=? AND s.expires>?', hash, Date.now()).first();
  if (!me) fail('Entre novamente.', 401);
  const admin = me.role === 'ADMIN', onlyAdmin = () => admin || fail('Acesso exclusivo do administrador.', 403);
  if (path === 'logout') { await q('DELETE FROM sessions WHERE hash=?', hash).run(); return json({ ok: true }); }

  // Public SPTrans technical drawings, accessed through the authenticated employee area.
  // The caller supplies only a catalog ID, never a URL; no credentials are forwarded.
  if (path.startsWith('vehicle-layouts/')) {
    if (req.method !== 'GET') fail('Método não permitido.',405);
    if (!['EMPLOYEE','SUPPLY','ADMIN'].includes(me.role)) fail('Sem permissão.',403);
    const reference = vehicleLayouts.find(x => x.id === path.slice('vehicle-layouts/'.length));
    if (!reference) fail('Layout não encontrado.',404);
    const address = new URL(reference.url);
    if (address.protocol !== 'https:' || address.hostname !== 'www.sptrans.com.br' || !address.pathname.startsWith('/media/') || !address.pathname.toLowerCase().endsWith('.pdf')) fail('Referência inválida.',502);
    let upstream;
    try { upstream = await fetch(address.href,{redirect:'error',headers:{accept:'application/pdf'},cf:{cacheTtl:86400,cacheEverything:true}}); }
    catch { fail('Não foi possível consultar o arquivo da SPTrans. Use o link original.',502); }
    if (!upstream.ok || !upstream.body) fail('Arquivo indisponível na SPTrans. Use o link original.',502);
    const limit = 20*1024*1024;
    if (Number(upstream.headers.get('content-length')||0)>limit) fail('Arquivo grande demais para visualização. Abra o original.',413);
    const reader=upstream.body.getReader(),chunks=[];let size=0;
    try {while(true){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>limit){await reader.cancel();fail('Arquivo grande demais para visualização. Abra o original.',413);}chunks.push(part.value);}}
    catch(e){if(e.status)throw e;fail('Interrupção ao ler o PDF. Tente novamente.',502);}
    const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
    if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')fail('O arquivo recebido não é um PDF válido.',502);
    return new Response(bytes,{headers:{'content-type':'application/pdf','cache-control':'private,max-age=86400','x-content-type-options':'nosniff','content-disposition':'inline'}});
  }
  const supply = me.role === 'SUPPLY', mine = 'SELECT unit_id FROM supply_units WHERE user_id=?';
  // avisos (push) em segundo plano: o recibo/pedido não espera o envio
  const bg = p => { const t = Promise.resolve(p).catch(e => console.error(e)); ctx?.waitUntil?.(t); return t; };
  const tell = (unitId, payload) => bg((async () => {
    const ids = new Set([...(await all("SELECT id FROM users WHERE role='ADMIN'")).map(x => x.id), ...(await all('SELECT user_id FROM supply_units WHERE unit_id=?', unitId)).map(x => x.user_id)]);
    ids.delete(me.id); await notify(db, url.origin, [...ids], payload);
  })());
  const linked = supply ? (await all(mine, me.id)).map(x => x.unit_id) : [];
  const price = v => { if (String(v ?? '').trim() === '') return null; const n = Number(v); if (!(n >= 0 && n < 1e9)) fail('Preço inválido.'); return n; };
  // todos os materiais cadastrados aparecem para todos os perfis (o preço é só do administrador)
  const matsFor = () => all(`SELECT ${admin ? '*' : 'id,name,measure'} FROM materials ORDER BY name`);
  if (path === 'push-key') return json({ key: (await vapid(db)).pub });
  if (path === 'push-subscribe' && req.method === 'POST') {
    const e = String(body.endpoint ?? ''), k = body.keys || {};
    if (!PUSH_HOSTS.test(e) || e.length > 700 || !k.p256dh || !k.auth) fail('Inscrição inválida.');
    await q('INSERT INTO push VALUES(?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET user_id=excluded.user_id,p256dh=excluded.p256dh,auth=excluded.auth', e, me.id, String(k.p256dh), String(k.auth), Date.now()).run();
    return json({ ok: true });
  }
  if (path === 'push-off' && req.method === 'POST') { await q('DELETE FROM push WHERE endpoint=? AND user_id=?', String(body.endpoint ?? ''), me.id).run(); return json({ ok: true }); }
  // fornecimento: o responsável pelas garagens (nas suas unidades) ou o administrador lança materiais no estoque; tudo fica no histórico
  if (path === 'supply' && req.method === 'POST') {
    if (!admin && !supply) fail('Sem permissão.', 403);
    const uid = String(body.unit_id ?? ''), n = Number(body.amount), m = await q('SELECT id FROM materials WHERE id=?', body.material_id ?? '').first();
    if (!await q('SELECT id FROM units WHERE id=?', uid).first()) fail('Escolha a unidade.');
    if (!admin && !linked.includes(uid)) fail('Unidade fora da sua responsabilidade.', 403);
    if (!m || !Number.isInteger(n) || !n || Math.abs(n) > 1e6 || (!admin && n < 1)) fail('Confira material e quantidade.');
    await db.batch([q('INSERT INTO stock VALUES(?,?,?) ON CONFLICT(unit_id,material_id) DO UPDATE SET qty=qty+excluded.qty', uid, m.id, n),
      q('INSERT INTO supplies VALUES(?,?,?,?,?,?)', crypto.randomUUID(), uid, m.id, n, me.id, Date.now())]);
    return json({ ok: true });
  }
  if (path === 'supplies') {
    if (!admin && !supply) fail('Sem permissão.', 403);
    const ss = 'SELECT s.*,n.name unit,m.name material,u.name author FROM supplies s JOIN units n ON n.id=s.unit_id JOIN materials m ON m.id=s.material_id JOIN users u ON u.id=s.author_id ';
    return json(admin ? await all(ss + 'ORDER BY s.created DESC LIMIT 300') : await all(ss + `WHERE s.unit_id IN (${mine}) ORDER BY s.created DESC LIMIT 300`, me.id));
  }
  if (path === 'data') return json({ me,
    links: admin ? await all('SELECT * FROM supply_units') : [],
    units: admin ? await all('SELECT * FROM units ORDER BY name') : supply ? await all(`SELECT * FROM units WHERE id IN (${mine})`, me.id) : await all('SELECT * FROM units WHERE id=?', me.unit_id),
    vehicles: admin ? await all('SELECT * FROM vehicles ORDER BY prefix') : supply ? await all(`SELECT * FROM vehicles WHERE unit_id IN (${mine}) ORDER BY prefix`,me.id) : await all('SELECT * FROM vehicles WHERE unit_id=? ORDER BY prefix', me.unit_id),
    materials: await matsFor(),
    stock: admin ? await all('SELECT * FROM stock') : supply ? await all(`SELECT * FROM stock WHERE unit_id IN (${mine})`, me.id) : [],
    users: admin ? await all('SELECT id,name,email,role,unit_id,history,can_edit FROM users ORDER BY name')
      : supply ? await all(`SELECT id,name,email,unit_id FROM users WHERE role='EMPLOYEE' AND unit_id IN (${mine}) ORDER BY name`, me.id) : [],
    // recibos sem número de O.S.: o administrador vê todos; o funcionário, só os seus
    requests: admin ? (await q('SELECT COUNT(*) n FROM requests WHERE done=0').first()).n
      : supply ? (await q(`SELECT COUNT(*) n FROM requests WHERE done=0 AND unit_id IN (${mine})`, me.id).first()).n : 0,
    pending: supply ? (await q(`SELECT COUNT(*) n FROM receipts WHERE os='' AND unit_id IN (${mine})`,me.id).first()).n : (await (admin ? q("SELECT COUNT(*) n FROM receipts WHERE os=''") : q("SELECT COUNT(*) n FROM receipts WHERE os='' AND author_id=?", me.id)).first()).n });
  if (path === 'material' && req.method === 'POST') {
    onlyAdmin();
    if (!await q('SELECT id FROM materials WHERE id=?', body.id ?? '').first()) fail('Material não encontrado.', 404);
    // altera só o nome; preço continua exclusivo do administrador
    await q('UPDATE materials SET name=? WHERE id=?', need(body.name, 'nome'), body.id).run();
    return json({ ok: true });
  }
  if (path === 'move' && req.method === 'POST') {
    // administrador e responsável pelas garagens escolhem em qual garagem o funcionário trabalha
    if (!admin && !supply) fail('Sem permissão.', 403);
    const e = await q("SELECT id,unit_id FROM users WHERE id=? AND role='EMPLOYEE'", body.id ?? '').first();
    const to = await q('SELECT id FROM units WHERE id=?', body.unit_id ?? '').first();
    if (!e || !to) fail('Confira o funcionário e a garagem.');
    if (!admin && !(linked.includes(e.unit_id) && linked.includes(to.id))) fail('Garagem fora das suas responsabilidades.', 403);
    await q('UPDATE users SET unit_id=? WHERE id=?', to.id, e.id).run();
    return json({ ok: true });
  }
  if (path === 'editor' && req.method === 'POST') {
    onlyAdmin(); await q("UPDATE users SET can_edit=? WHERE id=? AND role<>'ADMIN'", body.can_edit ? 1 : 0, body.id ?? '').run();
    return json({ ok: true });
  }
  if (path === 'profile' && req.method === 'POST') {
    // administrador altera nome, e-mail (login) e senha de qualquer usuário, inclusive os próprios dados
    onlyAdmin();
    const t = await q('SELECT * FROM users WHERE id=?', body.id ?? '').first();
    if (!t) fail('Usuário não encontrado.', 404);
    const name = need(body.name, 'nome'), email = need(body.email, 'e-mail').toLowerCase(), pw = String(body.password ?? '');
    if (!/^\S+@\S+\.\S+$/.test(email)) fail('E-mail inválido.');
    if (await q('SELECT id FROM users WHERE email=? AND id<>?', email, t.id).first()) fail('Este e-mail já está em uso.', 409);
    if (pw) {
      if (pw.length < 6) fail('A senha precisa de 6 caracteres ou mais.');
      if (t.id === me.id && await derive(String(body.current ?? '') + env.SETUP_KEY, t.salt) !== t.pass) fail('Senha atual incorreta.', 403);
      const salt = crypto.randomUUID();
      await q('UPDATE users SET pass=?, salt=? WHERE id=?', await derive(pw + env.SETUP_KEY, salt), salt, t.id).run();
      await q('DELETE FROM sessions WHERE user_id=? AND hash<>?', t.id, hash).run(); // derruba outros aparelhos
    }
    await q('UPDATE users SET name=?, email=?, fails=0, locked=0 WHERE id=?', name, email, t.id).run();
    return json({ ok: true });
  }
  if (req.method === 'POST' && ['units', 'vehicles', 'materials', 'users', 'history', 'price', 'stock'].includes(path)) {
    onlyAdmin(); const id = crypto.randomUUID();
    const unit = async () => (await q('SELECT id FROM units WHERE id=?', body.unit_id ?? '').first())?.id || fail('Escolha a unidade.');
    if (path === 'units') await q('INSERT INTO units VALUES(?,?)', id, need(body.name, 'nome')).run();
    if (path === 'vehicles') {const uid=await unit(),prefix=cleanPrefix(need(body.prefix,'prefixo'));if(prefix.length>20)fail('Prefixo muito longo.');if(await q("SELECT id FROM vehicles WHERE unit_id=? AND (prefix=? COLLATE NOCASE OR (length(?)=5 AND ? GLOB '[0-9][0-9][0-9][0-9][0-9]' AND replace(replace(prefix,' ',''),'-','')=?))",uid,prefix,prefix,prefix,prefix).first())fail('Prefixo já cadastrado nesta garagem.',409);await q('INSERT INTO vehicles VALUES(?,?,?)',id,uid,prefix.toUpperCase()).run();}
    if (path === 'materials') await q('INSERT INTO materials VALUES(?,?,?,?)', id, need(body.name, 'nome'), 'un.', price(body.price)).run();
    if (path === 'price') await q('UPDATE materials SET price=? WHERE id=?', price(body.price), body.id ?? '').run();
    if (path === 'users' && body.role !== 'SUPPLY') await addUser('EMPLOYEE', await unit());
    if (path === 'users' && body.role === 'SUPPLY') {
      const chosen = (await all('SELECT id FROM units')).filter(u => body['unit_' + u.id]);
      if (!chosen.length) fail('Escolha ao menos uma unidade.');
      const uid = await addUser('SUPPLY', null);
      await db.batch(chosen.map(u => q('INSERT INTO supply_units VALUES(?,?)', uid, u.id)));
    }
    if (path === 'history') await q("UPDATE users SET history=? WHERE id=? AND role='EMPLOYEE'", body.history ? 1 : 0, body.id ?? '').run();
    if (path === 'stock') {
      const n = Number(body.amount), m = await q('SELECT id FROM materials WHERE id=?', body.material_id ?? '').first();
      if (!m || !Number.isInteger(n) || !n || Math.abs(n) > 1e6) fail('Confira material e quantidade.');
      await q('INSERT INTO stock VALUES(?,?,?) ON CONFLICT(unit_id,material_id) DO UPDATE SET qty=qty+excluded.qty', await unit(), m.id, n).run();
    }
    return json({ ok: true });
  }
  // foto opcional: devolve null se não veio arquivo
  const readPhoto = async f => {
    const photo = f.get('photo'); if (!photo || !photo.size) return null;
    if (photo.size > 900000 || !['image/jpeg', 'image/png', 'image/webp'].includes(photo.type)) fail('Envie uma foto JPG, PNG ou WEBP de até 900 KB.');
    return { type: photo.type, data: new Uint8Array(await photo.arrayBuffer()) };
  };
  const osText = v => { v = String(v ?? '').trim(); if (v.length > 200) fail('Número da O.S. muito longo.'); return v; };
  if (path === 'receipts' && req.method === 'POST') {
    const f = await req.formData(), id = need(f.get('id'), 'identificador');
    const receiptUnit = supply ? String(f.get('unit_id') ?? '') : me.unit_id;
    if (supply && !linked.includes(receiptUnit)) fail('Unidade fora da sua responsabilidade.', 403);
    if (!receiptUnit) fail('Seu usuário não tem garagem.');
    if (!/^[0-9a-f-]{36}$/.test(id)) fail('Identificador inválido.');
    const old = await q('SELECT author_id,unit_id FROM receipts WHERE id=?', id).first();
    if (old) return old.author_id === me.id && old.unit_id === receiptUnit ? json({ ok: true }) : fail('Identificador já usado.', 409);
    // o funcionário digita o prefixo; se for novo na garagem dele, fica salvo para os próximos recibos
    const typed = cleanPrefix(f.get('prefix'));
    if (!typed) fail('Digite o prefixo do veículo.');
    if (typed.length > 20) fail('Prefixo muito longo.');
    const materials = await all('SELECT * FROM materials');
    let list; try { list = JSON.parse(f.get('items')); } catch { fail('Materiais inválidos.'); }
    // quantidade informada pelo funcionário; quantidade 0 é ignorada; repetidos somam
    const qtys = new Map();
    for (const i of Array.isArray(list) ? list : []) {
      const n = Math.floor(Number(i?.quantity));
      if (!(n >= 1)) continue; if (n > 999) fail('Quantidade máxima por material: 999.');
      qtys.set(i.id, Math.min(999, (qtys.get(i.id) || 0) + n));
    }
    if (qtys.size > 30) fail('Muitos materiais no mesmo recibo.');
    const items = [...qtys].map(([x, n]) => { const m = materials.find(m => m.id === x); if (!m) fail('Material inválido.'); return { id: m.id, name: m.name, measure: m.measure, quantity: n }; });
    if (!items.length) fail('Informe a quantidade de ao menos um material.');
    const photo = await readPhoto(f), os = osText(f.get('os'));   // O.S. vazia = recibo pendente
    const find = () => q("SELECT * FROM vehicles WHERE unit_id=? AND (prefix=? COLLATE NOCASE OR (length(?)=5 AND ? GLOB '[0-9][0-9][0-9][0-9][0-9]' AND replace(replace(prefix,' ',''),'-','')=?)) ORDER BY CASE WHEN prefix=? COLLATE NOCASE THEN 0 ELSE 1 END LIMIT 1", receiptUnit, typed,typed,typed,typed,typed).first();
    let v = await find();
    if (!v) { await q('INSERT OR IGNORE INTO vehicles VALUES(?,?,?)', crypto.randomUUID(), receiptUnit, typed.toUpperCase()).run(); v = await find(); }
    if (!v) fail('Prefixo inválido.');
    await db.batch([...(photo ? [q('INSERT INTO photos VALUES(?,?)', id, photo.data)] : []),
      q('INSERT INTO receipts(id,author_id,unit_id,vehicle_id,os,items,photo,created) VALUES(?,?,?,?,?,?,?,?)', id, me.id, v.unit_id, v.id, os, JSON.stringify(items), photo ? photo.type : null, Date.now()),
      ...items.map(i => q('INSERT INTO receipt_prices SELECT ?,id,price FROM materials WHERE id=?', id, i.id)),
      ...items.map(i => q('INSERT INTO stock VALUES(?,?,?) ON CONFLICT(unit_id,material_id) DO UPDATE SET qty=qty+excluded.qty', v.unit_id, i.id, -i.quantity))]);
    tell(v.unit_id, { title: 'Novo recibo', body: `${me.name} · ${typed} · ${os ? 'O.S. ' + os : 'O.S. pendente'}` });
    return json({ ok: true, pending: !os });
  }
  // completar recibo pendente: informar o número da O.S. e/ou enviar a foto (autor ou administrador)
  if (path === 'complete' && req.method === 'POST') {
    const f = await req.formData(), r = await q('SELECT * FROM receipts WHERE id=?', String(f.get('id') ?? '')).first();
    if (!r || !(admin || (r.author_id === me.id && (!supply || linked.includes(r.unit_id))))) fail('Recibo não encontrado.', 404);
    if (r.paid) fail('Este recibo já foi pago.');
    const os = osText(f.get('os')) || r.os;
    if (!os) fail('Informe o número da O.S.');
    const photo = await readPhoto(f);
    await db.batch([q('UPDATE receipts SET os=?, photo=COALESCE(?,photo) WHERE id=?', os, photo ? photo.type : null, r.id),
      ...(photo ? [q('INSERT OR REPLACE INTO photos VALUES(?,?)', r.id, photo.data)] : [])]);
    return json({ ok: true });
  }
  if (path === 'receipt-price') {
    onlyAdmin();
    const id = String(req.method==='POST'?body.id:url.searchParams.get('id')??'');
    const r = await q('SELECT id,items,paid FROM receipts WHERE id=?', id).first();
    if (!r) fail('Comprovante não encontrado.',404);
    const items = JSON.parse(r.items);
    if (req.method==='POST') {
      if (r.paid) fail('Comprovante pago: preço congelado.',409);
      const mid = String(body.material_id??'');
      if(!items.some(i=>i.id===mid)) fail('Material não pertence a este comprovante.');
      const value = price(body.price);
      if(value===null) fail('Informe o valor unitário.');
      const result=await q('INSERT INTO receipt_prices(receipt_id,material_id,price) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM receipts WHERE id=? AND paid IS NULL) ON CONFLICT(receipt_id,material_id) DO UPDATE SET price=excluded.price',id,mid,Math.round(value*100)/100,id).run();
      if(!result.meta.changes) fail('Comprovante pago ou indisponível.',409);
      return json({ok:true});
    }
    const saved = new Map((await all('SELECT material_id,price FROM receipt_prices WHERE receipt_id=?',id)).map(p=>[p.material_id,p.price]));
    const current = new Map((await all('SELECT id,price FROM materials')).map(m=>[m.id,m.price]));
    return json(items.map(i=>({...i,price:saved.get(i.id)??current.get(i.id)??null})));
  }
  if (path === 'pay' && req.method === 'POST') {
    onlyAdmin(); const ids = Array.isArray(body.ids) ? body.ids.map(String) : [];
    if (!ids.length || ids.length > 50) fail('Selecione de 1 a 50 recibos por vez.');
    const marks = ids.map(() => '?').join(',');
    // sem número de O.S. não dá baixa
    if ((await q(`SELECT COUNT(*) n FROM receipts WHERE id IN (${marks}) AND os=''`, ...ids).first()).n) fail('Há recibo sem número de O.S. Complete a O.S. antes de dar baixa.');
    // Preserve the signed document and freeze the price applied when payment is recorded.
    const missing = await q(`SELECT COUNT(*) n FROM receipts r JOIN json_each(r.items) i LEFT JOIN materials m ON m.id=json_extract(i.value,'$.id') LEFT JOIN receipt_prices p ON p.receipt_id=r.id AND p.material_id=m.id WHERE r.id IN (${marks}) AND r.paid IS NULL AND COALESCE(p.price,m.price) IS NULL`, ...ids).first();
    if(missing.n) fail('Há material sem preço. Precifique o comprovante antes de registrar o recebimento.');
    await db.batch([q(`INSERT INTO receipt_prices(receipt_id,material_id,price) SELECT r.id,m.id,m.price FROM receipts r JOIN json_each(r.items) i JOIN materials m ON m.id=json_extract(i.value,'$.id') WHERE r.id IN (${marks}) AND r.paid IS NULL ON CONFLICT(receipt_id,material_id) DO UPDATE SET price=COALESCE(receipt_prices.price,excluded.price)`, ...ids),
      q(`UPDATE receipts SET paid=COALESCE(paid,?) WHERE id IN (${marks})`, Date.now(), ...ids)]);
    return json({ ok: true });
  }
  // administrador: editar ou excluir recibo; o estoque da unidade acompanha a mudança
  if (path === 'receipt-edit' && req.method === 'POST') {
    const r = await q('SELECT * FROM receipts WHERE id=?', String(body.id ?? '')).first();
    if (!r || (!admin && (supply || me.can_edit !== 1 || r.unit_id !== me.unit_id))) fail('Recibo não encontrado.', 404);
    if (r.paid) fail('Recibo já pago não pode ser editado.');
    const materials = await all('SELECT * FROM materials'), qtys = new Map();
    for (const i of Array.isArray(body.items) ? body.items : []) {
      const n = Math.floor(Number(i?.quantity)); if (!(n >= 1)) continue; if (n > 999) fail('Quantidade máxima por material: 999.');
      qtys.set(i.id, Math.min(999, (qtys.get(i.id) || 0) + n));
    }
    if (!qtys.size) fail('Informe a quantidade de ao menos um material.');
    if (qtys.size > 30) fail('Muitos materiais no mesmo recibo.');
    const items = [...qtys].map(([x, n]) => { const m = materials.find(m => m.id === x); if (!m) fail('Material inválido.'); return { id: m.id, name: m.name, measure: m.measure, quantity: n }; });
    const typed = cleanPrefix(body.prefix), os = osText(body.os);
    if (!typed) fail('Digite o prefixo do veículo.'); if (typed.length > 20) fail('Prefixo muito longo.');
    if (r.paid && !os) fail('Recibo já pago precisa de número de O.S.');
    const find = () => q("SELECT * FROM vehicles WHERE unit_id=? AND (prefix=? COLLATE NOCASE OR (length(?)=5 AND ? GLOB '[0-9][0-9][0-9][0-9][0-9]' AND replace(replace(prefix,' ',''),'-','')=?)) ORDER BY CASE WHEN prefix=? COLLATE NOCASE THEN 0 ELSE 1 END LIMIT 1", r.unit_id, typed,typed,typed,typed,typed).first();
    let v = await find();
    if (!v) { await q('INSERT OR IGNORE INTO vehicles VALUES(?,?,?)', crypto.randomUUID(), r.unit_id, typed.toUpperCase()).run(); v = await find(); }
    if (!v) fail('Prefixo inválido.');
    const oldQ = new Map(JSON.parse(r.items).map(i => [i.id, Number(i.quantity) || 0])), ids = new Set([...oldQ.keys(), ...qtys.keys()]);
    await db.batch([q('UPDATE receipts SET os=?, vehicle_id=?, items=? WHERE id=?', os, v.id, JSON.stringify(items), r.id),
      ...[...ids].map(x => q('INSERT INTO stock VALUES(?,?,?) ON CONFLICT(unit_id,material_id) DO UPDATE SET qty=qty+excluded.qty', r.unit_id, x, (oldQ.get(x) || 0) - (qtys.get(x) || 0))),
      ...[...qtys.keys()].filter(x => !oldQ.has(x)).map(x => q('INSERT OR IGNORE INTO receipt_prices SELECT ?,id,price FROM materials WHERE id=?', r.id, x)),
      ...[...oldQ.keys()].filter(x => !qtys.has(x)).map(x => q('DELETE FROM receipt_prices WHERE receipt_id=? AND material_id=?', r.id, x))]);
    return json({ ok: true });
  }
  if (path === 'receipt-delete' && req.method === 'POST') {
    onlyAdmin(); if (body.confirm !== true) fail('Confirme a exclusão.');
    const r = await q('SELECT * FROM receipts WHERE id=?', String(body.id ?? '')).first();
    if (!r) fail('Recibo não encontrado.', 404);
    await db.batch([...JSON.parse(r.items).map(i => q('INSERT INTO stock VALUES(?,?,?) ON CONFLICT(unit_id,material_id) DO UPDATE SET qty=qty+excluded.qty', r.unit_id, i.id, Number(i.quantity) || 0)),
      q('DELETE FROM receipt_prices WHERE receipt_id=?', r.id), q('DELETE FROM photos WHERE id=?', r.id), q('DELETE FROM receipts WHERE id=?', r.id)]);
    return json({ ok: true });
  }
  // pedidos de material: o funcionário pede (escolhendo ou digitando) e o responsável pelas garagens recebe
  if (path === 'request' && req.method === 'POST') {
    if (admin || supply) fail('Somente funcionários fazem pedidos.', 403);
    if (!me.unit_id) fail('Seu usuário não tem garagem.');
    const text = String(body.text ?? '').trim(), mid = String(body.material_id ?? '') || null, n = Math.floor(Number(body.qty) || 1);
    if (text.length > 200) fail('Pedido muito longo (até 200 letras).');
    if (mid && !await q('SELECT id FROM materials WHERE id=?', mid).first()) fail('Material inválido.');
    if (!mid && !text) fail('Escolha um material ou digite o pedido.');
    if (!(n >= 1 && n <= 999)) fail('Quantidade de 1 a 999.');
    if ((await q('SELECT COUNT(*) n FROM requests WHERE author_id=? AND done=0', me.id).first()).n >= 30) fail('Você já tem muitos pedidos abertos.');
    await q('INSERT INTO requests VALUES(?,?,?,?,?,?,?,?,?)', crypto.randomUUID(), me.unit_id, me.id, mid, text, n, 0, Date.now(), null).run();
    const mn = mid ? (await q('SELECT name FROM materials WHERE id=?', mid).first()).name : '';
    tell(me.unit_id, { title: 'Novo pedido de material', body: `${me.name}: ${[mn, text].filter(Boolean).join(' — ')} × ${n}` });
    return json({ ok: true });
  }
  if (path === 'requests') {
    const rs = 'SELECT x.*,n.name unit,u.name author,m.name material FROM requests x JOIN units n ON n.id=x.unit_id JOIN users u ON u.id=x.author_id LEFT JOIN materials m ON m.id=x.material_id ';
    return json(admin ? await all(rs + 'ORDER BY x.done, x.created DESC LIMIT 300')
      : supply ? await all(rs + `WHERE x.unit_id IN (${mine}) ORDER BY x.done, x.created DESC LIMIT 300`, me.id)
      : await all(rs + 'WHERE x.author_id=? ORDER BY x.done, x.created DESC LIMIT 100', me.id));
  }
  if (path === 'request-done' && req.method === 'POST') {
    const x = await q('SELECT * FROM requests WHERE id=?', String(body.id ?? '')).first();
    if (!x || !(admin || (supply && linked.includes(x.unit_id)))) fail('Pedido não encontrado.', 404);
    await q('UPDATE requests SET done=?, answered=? WHERE id=?', body.done ? 1 : 0, body.done ? Date.now() : null, x.id).run();
    if (body.done) bg(notify(db, url.origin, [x.author_id], { title: 'Pedido atendido', body: 'Seu pedido de material foi atendido.' }));
    return json({ ok: true });
  }
  const sel = 'SELECT r.*,v.prefix,u.name author,n.name unit FROM receipts r JOIN vehicles v ON v.id=r.vehicle_id JOIN users u ON u.id=r.author_id JOIN units n ON n.id=r.unit_id ';
  const history = admin || me.history === 1;
  // Browse all authorized receipts through compact prefix summaries, then load only the chosen vehicle.
  if (path === 'receipt-prefixes' || path === 'receipt-details') {
    if (req.method !== 'GET') fail('Método não permitido.',405);
    const scope=url.searchParams.get('scope'), filters=[], args=[];
    if(scope==='all'&&admin)filters.push("r.os<>''");
    else if(scope==='mine'){filters.push('r.author_id=?');args.push(me.id);if(supply){filters.push(`r.unit_id IN (${mine})`);args.push(me.id);}}
    else if(scope==='pending'){filters.push("r.os=''");if(supply){filters.push(`r.unit_id IN (${mine})`);args.push(me.id);}else if(!admin){filters.push('r.author_id=?');args.push(me.id);}}
    else if(scope==='edit'&&!admin&&!supply&&me.can_edit===1){filters.push('r.unit_id=?','r.paid IS NULL');args.push(me.unit_id);}
    else if(scope==='unit'&&(history||supply)){
      filters.push("r.os<>''");
      if(supply){filters.push(`r.unit_id IN (${mine})`);args.push(me.id);}
      else if(!admin){filters.push('r.unit_id=?');args.push(me.unit_id);}
    } else fail('Consulta não autorizada.',403);
    const unit=url.searchParams.get('unit');if(unit){filters.push('r.unit_id=?');args.push(unit);}
    const search=String(url.searchParams.get('search')??'').trim().slice(0,100);
    if(search){
      const compact=search.replace(/[\s-]+/g,'').toUpperCase();
      if(compact){filters.push("(instr(replace(replace(upper(v.prefix),' ',''),'-',''),?)>0 OR instr(lower(r.os),lower(?))>0)");args.push(compact,search);}
      else{filters.push('instr(lower(v.prefix),lower(?))>0');args.push(search);}
    }
    const from=' FROM receipts r JOIN vehicles v ON v.id=r.vehicle_id JOIN users u ON u.id=r.author_id JOIN units n ON n.id=r.unit_id ';
    const where=' WHERE '+filters.join(' AND ');
    const cutoff=Date.now()-41*864e5;
    const selected=url.searchParams.get('category')||'all';
    if(!['all','open','late','paid'].includes(selected))fail('Situação inválida.');
    // Only the administrator's existing billing tabs use these categories.
    if(selected!=='all'&&!(admin&&scope==='all'))fail('Consulta não autorizada.',403);
    const specific=selected==='paid'?' AND r.paid IS NOT NULL':selected==='late'?' AND r.paid IS NULL AND r.created<=?':selected==='open'?' AND r.paid IS NULL AND r.created>?':'';
    const params=[...args,...(['late','open'].includes(selected)?[cutoff]:[])];
    const page=Number(url.searchParams.get('page')||0);
    if(!Number.isSafeInteger(page)||page<0||page>10000)fail('Página inválida.');
    if(path==='receipt-prefixes'){
      const counts=await q("SELECT COUNT(*) total,COALESCE(SUM(CASE WHEN r.paid IS NOT NULL THEN 1 ELSE 0 END),0) paid,COALESCE(SUM(CASE WHEN r.paid IS NULL AND r.created<=? THEN 1 ELSE 0 END),0) late,COALESCE(SUM(CASE WHEN r.paid IS NULL AND r.created>? THEN 1 ELSE 0 END),0) open"+from+where,cutoff,cutoff,...args).first();
      const total=(await q("SELECT COUNT(DISTINCT r.vehicle_id) total"+from+where+specific,...params).first()).total;
      const groups=await all("SELECT r.vehicle_id,v.prefix,r.unit_id,n.name unit,COUNT(*) count,MAX(r.created) last_created"+from+where+specific+" GROUP BY r.vehicle_id,v.prefix,r.unit_id,n.name ORDER BY v.prefix COLLATE NOCASE,n.name COLLATE NOCASE,r.vehicle_id LIMIT 100 OFFSET ?",...params,page*100);
      return json({groups,total,counts});
    }
    const vehicle=url.searchParams.get('vehicle');if(!vehicle)fail('Selecione um prefixo.');
    const detailWhere=where+specific+' AND r.vehicle_id=?';
    const detailArgs=[...params,vehicle];
    const total=(await q("SELECT COUNT(*) total"+from+detailWhere,...detailArgs).first()).total;
    const items=await all('SELECT r.*,v.prefix,u.name author,n.name unit'+from+detailWhere+' ORDER BY r.created DESC,r.id DESC LIMIT 30 OFFSET ?',...detailArgs,page*30);
    return json({items,total});
  }
  if (path === 'receipts') {
    const scope = url.searchParams.get('scope');
    if (scope === 'week') {
      onlyAdmin(); const from = Number(url.searchParams.get('from')), to = Number(url.searchParams.get('to'));
      if (!(from > 0 && to > from && to - from <= 8 * 864e5)) fail('Semana inválida.');
      return json(await all(sel + 'WHERE r.os<>\'\' AND r.paid IS NULL AND r.created>=? AND r.created<? ORDER BY n.name, r.created LIMIT 500', from, to));
    }
    if (scope === 'export') {
      onlyAdmin(); const from = Number(url.searchParams.get('from')) || 0, to = Number(url.searchParams.get('to')) || 9e15;
      const list = await all(sel + 'WHERE r.os<>\'\' AND r.created>=? AND r.created<? ORDER BY n.name, v.prefix, r.created LIMIT 5001', from, to);
      // preço do dia do envio; se não havia, usa o preço atual do material
      const saved = await all('SELECT p.* FROM receipt_prices p JOIN receipts r ON r.id=p.receipt_id WHERE r.os<>\'\' AND r.created>=? AND r.created<?', from, to);
      const at = new Map(saved.map(p => [p.receipt_id + p.material_id, p.price]));
      const now = new Map((await all('SELECT id,price FROM materials')).map(m => [m.id, m.price]));
      return json(list.map(r => ({ ...r, items: JSON.stringify(JSON.parse(r.items).map(i => ({ ...i, price: at.get(r.id + i.id) ?? now.get(i.id) ?? null }))) })));
    }
    // administrador: todas as não pagas (inclusive as antigas, que ficam em "Atrasadas") + as últimas pagas
    if (admin && scope === 'all') return json([...await all(sel + "WHERE r.os<>'' AND r.paid IS NULL ORDER BY r.created DESC LIMIT 1000"),
      ...await all(sel + "WHERE r.os<>'' AND r.paid IS NOT NULL ORDER BY r.paid DESC LIMIT 300")]);
    // pendentes: administrador vê todos; funcionário, só os seus
    if (scope === 'pending') {
      if (supply) return json(await all(sel + `WHERE r.os='' AND r.unit_id IN (${mine}) ORDER BY r.created DESC LIMIT 200`,me.id));
      return json(await all(sel + "WHERE r.os='' " + (admin ? '' : 'AND r.author_id=? ') + 'ORDER BY r.created DESC LIMIT 200', ...(admin ? [] : [me.id])));
    }
    // funcionário liberado para editar O.S.: vê as O.S. da sua garagem que ainda não foram pagas
    if (scope === 'edit') {
      if (admin || supply || me.can_edit !== 1) fail('Consulta inválida.', 403);
      return json(await all(sel + 'WHERE r.unit_id=? AND r.paid IS NULL ORDER BY r.created DESC LIMIT 200', me.unit_id));
    }
    if (scope === 'unit' && !history && !supply) fail('Histórico não liberado.', 403);
    // "Meus recibos" mostra também os pendentes; as demais consultas só mostram recibos que já têm número de O.S.
    const [where, args] = scope === 'mine' ? (supply ? [`WHERE r.author_id=? AND r.unit_id IN (${mine})`,[me.id,me.id]] : ['WHERE r.author_id=?', [me.id]]) : admin ? ["WHERE r.os<>''", []] : scope === 'unit' ? (supply ? [`WHERE r.os<>'' AND r.unit_id IN (${mine})`, [me.id]] : ["WHERE r.os<>'' AND r.unit_id=?", [me.unit_id]]) : fail('Consulta inválida.');
    return json(await all(sel + where + ' ORDER BY r.created DESC LIMIT 100', ...args));
  }
  if (path.startsWith('photos/')) {
    const r = await q('SELECT * FROM receipts WHERE id=?', path.slice(7)).first();
    if (!r || !(admin || (!supply && r.author_id === me.id) || (!supply && history && r.unit_id === me.unit_id) || (me.role==='EMPLOYEE' && me.can_edit===1 && !r.paid && r.unit_id===me.unit_id) || linked.includes(r.unit_id))) fail('Foto não disponível.', 404);
    const o = await q('SELECT data FROM photos WHERE id=?', r.id).first(); if (!o) fail('Foto não encontrada.', 404);
    return new Response(new Uint8Array(o.data), { headers: { 'content-type': r.photo, 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' } });
  }
  fail('Não encontrado.', 404);
}
const inner = { async fetch(req, env, ctx) {
  if (!new URL(req.url).pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
  try { await migrate(env.DB); return await handle(req, env, ctx); } catch (e) {
    if (/ESTOQUE_INSUFICIENTE/.test(e.message)) return json({error:'Estoque insuficiente nesta garagem. Confira as quantidades ou solicite reposição.'},409);
    if (!e.status) console.error(e);
    return json({ error: e.status ? e.message : /UNIQUE/.test(e.message) ? 'Já cadastrado.' : 'Erro no servidor.' }, e.status || 500);
  }
} };

// CORS: libera apenas o app Android (Capacitor). O site web continua no mesmo endereço.
const APP_ORIGINS = ['https://localhost', 'capacitor://localhost'];
export default { async fetch(req, env, ctx) {
  const o = req.headers.get('origin'), ok = APP_ORIGINS.includes(o || '');
  const c = ok ? { 'access-control-allow-origin': o, 'access-control-allow-headers': 'authorization,content-type', 'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS', 'access-control-max-age': '86400', vary: 'origin' } : {};
  if (ok && req.method === 'OPTIONS') return new Response(null, { status: 204, headers: c });
  const r = await inner.fetch(req, env, ctx);
  if (!ok) return r;
  const h = new Headers(r.headers); for (const k in c) h.set(k, c[k]);
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
} };
