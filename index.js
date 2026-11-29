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
 'receipts(id TEXT PRIMARY KEY,author_id TEXT,unit_id TEXT,vehicle_id TEXT,os TEXT,items TEXT,photo TEXT,created INTEGER,paid INTEGER)'];
// Colunas adicionadas em versões posteriores; instalações antigas do D1 não as têm.
const LATE = [['users', 'history', 'INTEGER DEFAULT 0'], ['users', 'can_edit', 'INTEGER DEFAULT 0'], ['materials', 'price', 'REAL'], ['receipts', 'paid', 'INTEGER']];
let ready;
const migrate = db => ready ||= (async () => {
  try {
    await db.batch(SCHEMA.map(t => db.prepare('CREATE TABLE IF NOT EXISTS ' + t)));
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
const need = (v, label) => { v = String(v ?? '').trim(); if (!v || v.length > 200) fail('Preencha: ' + label); return v; };

async function handle(req, env) {
  const url = new URL(req.url), path = url.pathname.slice(5), db = env.DB;
  const q = (s, ...a) => db.prepare(s).bind(...a);
  const all = async (s, ...a) => (await q(s, ...a).all()).results;
  const isForm = (req.headers.get('content-type') || '').startsWith('multipart/');
  const body = req.method === 'POST' && !isForm ? await req.json().catch(() => ({})) : {};
  const addUser = async (role, unit) => {
    if (String(body.password ?? '').length < 12) fail('A senha precisa de 12 caracteres ou mais.');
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
    await q('INSERT INTO sessions VALUES(?,?,?)', await sha(token), u.id, Date.now() + 7 * 864e5).run();
    await q('UPDATE users SET fails=0 WHERE id=?', u.id).run(); return json({ token });
  }
  const hash = await sha((req.headers.get('authorization') || '').slice(7));
  const me = await q('SELECT u.id,u.name,u.role,u.unit_id,u.history,u.can_edit FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.hash=? AND s.expires>?', hash, Date.now()).first();
  if (!me) fail('Entre novamente.', 401);
  const admin = me.role === 'ADMIN', onlyAdmin = () => admin || fail('Acesso exclusivo do administrador.', 403);
  if (path === 'logout') { await q('DELETE FROM sessions WHERE hash=?', hash).run(); return json({ ok: true }); }
  const supply = me.role === 'SUPPLY', mine = 'SELECT unit_id FROM supply_units WHERE user_id=?';
  const linked = supply ? (await all(mine, me.id)).map(x => x.unit_id) : [];
  const price = v => { if (String(v ?? '').trim() === '') return null; const n = Number(v); if (!(n >= 0 && n < 1e9)) fail('Preço inválido.'); return n; };
  // material por unidade (garagem): vale na unidade que tem linha de estoque dele; material sem nenhuma linha de estoque (cadastro antigo) vale para todas
  const AVAIL = 'SELECT u.id unit_id, m.id material_id FROM units u CROSS JOIN materials m WHERE EXISTS(SELECT 1 FROM stock s WHERE s.unit_id=u.id AND s.material_id=m.id) OR NOT EXISTS(SELECT 1 FROM stock s WHERE s.material_id=m.id)';
  const availFor = async () => { const rows = await all(AVAIL); return admin ? rows : supply ? rows.filter(r => linked.includes(r.unit_id)) : rows.filter(r => r.unit_id === me.unit_id); };
  const matsFor = async () => { const ids = new Set((await availFor()).map(r => r.material_id)); return (await all(`SELECT ${admin ? '*' : 'id,name,measure'} FROM materials ORDER BY name`)).filter(m => admin || ids.has(m.id)); };
  if (path === 'data') return json({ me, avail: await availFor(),
    links: admin ? await all('SELECT * FROM supply_units') : [],
    units: admin ? await all('SELECT * FROM units ORDER BY name') : supply ? await all(`SELECT * FROM units WHERE id IN (${mine})`, me.id) : await all('SELECT * FROM units WHERE id=?', me.unit_id),
    vehicles: admin ? await all('SELECT * FROM vehicles ORDER BY prefix') : await all('SELECT * FROM vehicles WHERE unit_id=? ORDER BY prefix', me.unit_id),
    materials: await matsFor(),
    stock: admin ? await all('SELECT * FROM stock') : supply ? await all(`SELECT * FROM stock WHERE unit_id IN (${mine})`, me.id) : [],
    users: admin ? await all('SELECT id,name,email,role,unit_id,history,can_edit FROM users ORDER BY name')
      : supply ? await all(`SELECT id,name,email,unit_id FROM users WHERE role='EMPLOYEE' AND unit_id IN (${mine}) ORDER BY name`, me.id) : [],
    // recibos sem número de O.S.: o administrador vê todos; o funcionário, só os seus
    pending: supply ? 0 : (await (admin ? q("SELECT COUNT(*) n FROM receipts WHERE os=''") : q("SELECT COUNT(*) n FROM receipts WHERE os='' AND author_id=?", me.id)).first()).n });
  if (path === 'material' && req.method === 'POST') {
    if (!admin && me.can_edit !== 1) fail('Sem permissão para editar adesivos.', 403);
    if (!await q('SELECT id FROM materials WHERE id=?', body.id ?? '').first()) fail('Material não encontrado.', 404);
    // altera só nome e medida; preço continua exclusivo do administrador
    await q('UPDATE materials SET name=?, measure=? WHERE id=?', need(body.name, 'nome'), need(body.measure, 'unidade de medida'), body.id).run();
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
  if (req.method === 'POST' && ['units', 'vehicles', 'materials', 'users', 'history', 'price', 'stock'].includes(path)) {
    onlyAdmin(); const id = crypto.randomUUID();
    const unit = async () => (await q('SELECT id FROM units WHERE id=?', body.unit_id ?? '').first())?.id || fail('Escolha a unidade.');
    if (path === 'units') await q('INSERT INTO units VALUES(?,?)', id, need(body.name, 'nome')).run();
    if (path === 'vehicles') await q('INSERT INTO vehicles VALUES(?,?,?)', id, await unit(), need(body.prefix, 'prefixo')).run();
    if (path === 'materials') {
      // um campo de quantidade por unidade (garagem): preenchido = o material existe naquela unidade (0 = sem estoque ainda); em branco = não existe
      const chosen = (await all('SELECT id FROM units')).filter(u => String(body['qty_' + u.id] ?? '').trim() !== '').map(u => ({ u: u.id, n: Number(body['qty_' + u.id]) }));
      if (chosen.some(c => !Number.isInteger(c.n) || c.n < 0 || c.n > 1e6)) fail('Confira as quantidades por unidade.');
      await q('INSERT INTO materials VALUES(?,?,?,?)', id, need(body.name, 'nome'), need(body.measure, 'unidade de medida'), price(body.price)).run();
      if (chosen.length) await db.batch(chosen.map(c => q('INSERT INTO stock VALUES(?,?,?) ON CONFLICT(unit_id,material_id) DO UPDATE SET qty=qty+excluded.qty', c.u, id, c.n)));
    }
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
    if (supply) fail('Este perfil apenas consulta recibos.', 403);
    const f = await req.formData(), id = need(f.get('id'), 'identificador');
    if (!/^[0-9a-f-]{36}$/.test(id)) fail('Identificador inválido.');
    const old = await q('SELECT author_id FROM receipts WHERE id=?', id).first();
    if (old) return old.author_id === me.id ? json({ ok: true }) : fail('Identificador já usado.', 409);
    // o funcionário digita o prefixo; se for novo na garagem dele, fica salvo para os próximos recibos
    const typed = String(f.get('prefix') ?? '').trim().replace(/\s+/g, ' ');
    if (!typed) fail('Digite o prefixo do veículo.');
    if (typed.length > 20) fail('Prefixo muito longo.');
    if (!me.unit_id) fail('Seu usuário não tem garagem.');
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
    const okIds = new Set((await availFor()).map(r => r.material_id));
    if (items.some(i => !okIds.has(i.id))) fail('Material não disponível na sua unidade.');
    const photo = await readPhoto(f), os = osText(f.get('os'));   // O.S. vazia = recibo pendente
    const find = () => q('SELECT * FROM vehicles WHERE unit_id=? AND prefix=? COLLATE NOCASE', me.unit_id, typed).first();
    let v = await find();
    if (!v) { await q('INSERT OR IGNORE INTO vehicles VALUES(?,?,?)', crypto.randomUUID(), me.unit_id, typed.toUpperCase()).run(); v = await find(); }
    if (!v) fail('Prefixo inválido.');
    await db.batch([...(photo ? [q('INSERT INTO photos VALUES(?,?)', id, photo.data)] : []),
      q('INSERT INTO receipts(id,author_id,unit_id,vehicle_id,os,items,photo,created) VALUES(?,?,?,?,?,?,?,?)', id, me.id, v.unit_id, v.id, os, JSON.stringify(items), photo ? photo.type : null, Date.now()),
      ...items.map(i => q('INSERT INTO receipt_prices SELECT ?,id,price FROM materials WHERE id=?', id, i.id)),
      ...items.map(i => q('INSERT INTO stock VALUES(?,?,?) ON CONFLICT(unit_id,material_id) DO UPDATE SET qty=qty+excluded.qty', v.unit_id, i.id, -i.quantity))]);
    return json({ ok: true, pending: !os });
  }
  // completar recibo pendente: informar o número da O.S. e/ou enviar a foto (autor ou administrador)
  if (path === 'complete' && req.method === 'POST') {
    const f = await req.formData(), r = await q('SELECT * FROM receipts WHERE id=?', String(f.get('id') ?? '')).first();
    if (!r || !(admin || r.author_id === me.id)) fail('Recibo não encontrado.', 404);
    if (r.paid) fail('Este recibo já foi pago.');
    const os = osText(f.get('os')) || r.os;
    if (!os) fail('Informe o número da O.S.');
    const photo = await readPhoto(f);
    await db.batch([q('UPDATE receipts SET os=?, photo=COALESCE(?,photo) WHERE id=?', os, photo ? photo.type : null, r.id),
      ...(photo ? [q('INSERT OR REPLACE INTO photos VALUES(?,?)', r.id, photo.data)] : [])]);
    return json({ ok: true });
  }
  if (path === 'pay' && req.method === 'POST') {
    onlyAdmin(); const ids = Array.isArray(body.ids) ? body.ids.map(String) : [];
    if (!ids.length || ids.length > 50) fail('Selecione de 1 a 50 recibos por vez.');
    const marks = ids.map(() => '?').join(',');
    // sem número de O.S. não dá baixa
    if ((await q(`SELECT COUNT(*) n FROM receipts WHERE id IN (${marks}) AND os=''`, ...ids).first()).n) fail('Há recibo sem número de O.S. Complete a O.S. antes de dar baixa.');
    await db.batch([q(`UPDATE receipts SET paid=COALESCE(paid,?), photo=NULL WHERE id IN (${marks})`, Date.now(), ...ids), q(`DELETE FROM photos WHERE id IN (${marks})`, ...ids)]);
    return json({ ok: true });
  }
  const sel = 'SELECT r.*,v.prefix,u.name author,n.name unit FROM receipts r JOIN vehicles v ON v.id=r.vehicle_id JOIN users u ON u.id=r.author_id JOIN units n ON n.id=r.unit_id ';
  const history = admin || me.history === 1;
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
      if (supply) fail('Consulta inválida.');
      return json(await all(sel + "WHERE r.os='' " + (admin ? '' : 'AND r.author_id=? ') + 'ORDER BY r.created DESC LIMIT 200', ...(admin ? [] : [me.id])));
    }
    if (scope === 'unit' && !history && !supply) fail('Histórico não liberado.', 403);
    // "Meus recibos" mostra também os pendentes; as demais consultas só mostram recibos que já têm número de O.S.
    const [where, args] = scope === 'mine' ? ['WHERE r.author_id=?', [me.id]] : admin ? ["WHERE r.os<>''", []] : scope === 'unit' ? (supply ? [`WHERE r.os<>'' AND r.unit_id IN (${mine})`, [me.id]] : ["WHERE r.os<>'' AND r.unit_id=?", [me.unit_id]]) : fail('Consulta inválida.');
    return json(await all(sel + where + ' ORDER BY r.created DESC LIMIT 100', ...args));
  }
  if (path.startsWith('photos/')) {
    const r = await q('SELECT * FROM receipts WHERE id=?', path.slice(7)).first();
    if (!r || !(admin || r.author_id === me.id || (history && r.unit_id === me.unit_id) || linked.includes(r.unit_id))) fail('Foto não disponível.', 404);
    const o = await q('SELECT data FROM photos WHERE id=?', r.id).first(); if (!o) fail('Foto não encontrada.', 404);
    return new Response(new Uint8Array(o.data), { headers: { 'content-type': r.photo, 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' } });
  }
  fail('Não encontrado.', 404);
}
export default { async fetch(req, env) {
  if (!new URL(req.url).pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
  try { await migrate(env.DB); return await handle(req, env); } catch (e) {
    if (!e.status) console.error(e);
    return json({ error: e.status ? e.message : /UNIQUE/.test(e.message) ? 'Já cadastrado.' : 'Erro no servidor.' }, e.status || 500);
  }
} };
