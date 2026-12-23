const json = (d, status = 200) => Response.json(d, { status, headers: { 'cache-control': 'no-store' } });
const fail = (error, status = 400) => json({ error }, status);
const clean = (v, n) => String(v ?? '').trim().slice(0, n);
const BAD = /\b(fuck\w*|shit|sex\w*|porn\w*|nudes?|bitch\w*|n[i1]gg\w*|casino|betting|otp)\b/i;
const FAKE = /mr\.?[ _]?beast|elon ?musk|ambani|modi/i;
const HARM = /suicid|kill myself|end my life/i;
const PAY = /\b(cash ?app|venmo|paypal|zelle|whats ?app|telegram|instagram|snapchat|dm me|inbox me|send money|wallet|bitcoin|btc|usdt|upi|account number)\b/i;
const LINKS = /https?:|www\.|[\w.+-]+@[\w-]+\.[a-z]{2,}|\b\d[\d\s-]{7,}\d\b|\bt\.me\b|\bwa\.me\b|\.(com|net|org|io|win|xyz|me|app|ng)\b/i;
const SETUP = [
  'CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT, parent INTEGER, name TEXT, msg TEXT, hearts INTEGER DEFAULT 0, ip TEXT, created INTEGER)',
  'CREATE TABLE IF NOT EXISTS pmarks(post INTEGER, ip TEXT, type TEXT, PRIMARY KEY(post, ip, type))'];
let ready = false;

export async function onRequest({ request, env }) {
  if (!env.DB) return fail('Setup incomplete: add the D1 binding named DB.', 500);
  if (!ready) { for (const s of SETUP) await env.DB.prepare(s).bind().run(); ready = true; }
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  const url = new URL(request.url);

  if (request.method === 'GET') {
    const kind = clean(url.searchParams.get('kind'), 8);
    if (!['chat', 'kind'].includes(kind)) return fail('Unknown board.');
    const after = Number(url.searchParams.get('after')) || 0;
    const r = await q("SELECT id,parent,name,msg,hearts,created FROM posts WHERE kind=? AND id>? AND (SELECT COUNT(*) FROM pmarks WHERE post=posts.id AND type='report')<? ORDER BY id DESC LIMIT ?",
      kind, after, kind === 'chat' ? 2 : 3, kind === 'chat' ? 60 : 120).all();
    return json({ posts: kind === 'chat' ? r.results.reverse() : r.results });
  }
  if (request.method !== 'POST') return fail('Not found.', 404);

  let body = {};
  try { body = (await request.json()) || {}; } catch { return fail('Invalid request.'); }
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('wl' + (env.SALT || '') + request.headers.get('cf-connecting-ip')));
  const ip = btoa(String.fromCharCode(...new Uint8Array(hash)));
  const act = clean(body.act, 10);

  if (act === 'heart' || act === 'report') {
    const pid = Number(body.id);
    if (!Number.isInteger(pid)) return fail('Not found.', 404);
    await q('INSERT OR IGNORE INTO pmarks(post,ip,type) VALUES(?,?,?)', pid, ip, act).run();
    if (act === 'heart') await q("UPDATE posts SET hearts=(SELECT COUNT(*) FROM pmarks WHERE post=? AND type='heart') WHERE id=?", pid, pid).run();
    const h = await q('SELECT hearts FROM posts WHERE id=?', pid).first();
    return json({ ok: true, hearts: h ? h.hearts : 0 });
  }

  const kind = clean(body.kind, 8);
  if (!['chat', 'kind'].includes(kind)) return fail('Unknown board.');
  const msg = clean(body.msg, kind === 'chat' ? 200 : 400), name = clean(body.name, 24);
  const parent = kind === 'kind' ? Number(body.parent) || 0 : 0;
  if (!msg) return fail('Write a message first.');
  if (HARM.test(msg)) return fail('You matter. Please reach out to a local helpline (findahelpline.com) or someone you trust right now.');
  if (BAD.test(`${msg} ${name}`) || PAY.test(msg) || LINKS.test(`${msg} ${name}`)) return fail('Please remove links, contact details, payment talk or rude words.');
  if (FAKE.test(name)) return fail('Please choose a different name.');
  const now = Date.now();
  const mine = await q('SELECT COUNT(*) n, COALESCE(MAX(created),0) last FROM posts WHERE ip=? AND kind=? AND created>?', ip, kind, now - 36e5).first();
  if (mine.n >= (kind === 'chat' ? 20 : 8) || now - mine.last < (kind === 'chat' ? 4000 : 10000)) return fail('Slow down a little and try again.', 429);
  if (await q('SELECT 1 x FROM posts WHERE ip=? AND msg=? AND created>?', ip, msg, now - 6e5).first()) return fail('You already posted that.', 429);
  if (parent && !(await q("SELECT id FROM posts WHERE id=? AND kind='kind' AND (parent IS NULL OR parent=0)", parent).first())) return fail('That message is not available.');
  await q('INSERT INTO posts(kind,parent,name,msg,ip,created) VALUES(?,?,?,?,?,?)', kind, parent || null, name, msg, ip, now).run();
  return json({ ok: true });
}
