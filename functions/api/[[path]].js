const json = (d, status = 200) => Response.json(d, { status, headers: { 'cache-control': 'no-store' } });
const fail = (error, status = 400) => json({ error }, status);
const clean = (v, n) => String(v ?? '').trim().slice(0, n);
const BAD = /\b(fuck\w*|shit|sex\w*|porn\w*|nudes?|bitch\w*|n[i1]gg\w*|casino|betting|crypto|otp)\b/i;
const FAKE = /mr\.?[ _]?beast|elon ?musk|ambani|modi/i;
const HARM = /suicid|kill myself|end my life/i;
const LINK = /^https:\/\/(www\.)?(paypal\.me|ko-fi\.com|buymeacoffee\.com|razorpay\.me|amazon\.(com|in|co\.uk|ca|de|fr|com\.au)\/(hz\/wishlist|registries))\/\S+$/i;
const EVM = /^0x[a-fA-F0-9]{40}$/;
const COINS = { BTC: /^(bc1[a-z0-9]{25,62}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/, ETH: EVM, 'USDT (TRC-20)': /^T[a-km-zA-HJ-NP-Z1-9]{33}$/,
  'USDC (ERC-20)': EVM, 'BNB (BEP-20)': EVM, XRP: /^r[a-km-zA-HJ-NP-Z1-9]{24,34}$/, SOL: /^[a-km-zA-HJ-NP-Z1-9]{32,44}$/ };
const SETUP = [
  'CREATE TABLE IF NOT EXISTS gifts(id TEXT PRIMARY KEY, secret TEXT, name TEXT, title TEXT, story TEXT, amount INTEGER, got INTEGER DEFAULT 0, upi TEXT, link TEXT, ip TEXT, created INTEGER)',
  'CREATE TABLE IF NOT EXISTS marks(wish TEXT, ip TEXT, type TEXT, PRIMARY KEY(wish, ip, type))',
  'CREATE TABLE IF NOT EXISTS media(wish TEXT PRIMARY KEY, img TEXT, video TEXT)',
  'CREATE TABLE IF NOT EXISTS online(id TEXT PRIMARY KEY, seen INTEGER)',
  'CREATE TABLE IF NOT EXISTS thanks(wish TEXT PRIMARY KEY, note TEXT, created INTEGER)',
  'CREATE TABLE IF NOT EXISTS helps(id INTEGER PRIMARY KEY AUTOINCREMENT, wish TEXT, name TEXT, amount INTEGER, ip TEXT, created INTEGER)'];
let ready = false;
const init = async db => { if (ready) return; for (const sql of SETUP) await db.prepare(sql).bind().run(); ready = true; };
const VISIBLE = "(SELECT COUNT(*) FROM marks WHERE wish=gifts.id AND type='report')<3";

export async function onRequest({ request, env, params }) {
  if (!env.DB) return fail('Setup incomplete: add the D1 binding named DB.', 500);
  await init(env.DB);
  const [root, id, action] = params.path || [];
  if (root !== 'wishes' && root !== 'ping') return fail('Not found.', 404);
  const post = request.method === 'POST';
  let body = {};
  if (post) try { body = (await request.json()) || {}; } catch { return fail('Invalid request.'); }
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('wl' + (env.SALT || '') + request.headers.get('cf-connecting-ip')));
  const ip = btoa(String.fromCharCode(...new Uint8Array(hash)));

  if (root === 'ping') {
    const vid = clean(body.id, 32);
    if (!/^[a-z0-9]{8,32}$/.test(vid)) return fail('Bad id.');
    const now = Date.now();
    await q('INSERT INTO online(id,seen) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET seen=excluded.seen', vid, now).run();
    if (Math.random() < 0.01) await q('DELETE FROM online WHERE seen<?', now - 2 * 864e5).run();
    const day = new Date(now).setUTCHours(0, 0, 0, 0);
    return json(await q('SELECT COALESCE(SUM(seen>?),0) now, COUNT(*) today FROM online WHERE seen>=?', now - 150000, day).first());
  }

  if (!id && !post) {
    const list = await q(`SELECT id,name,title,amount,got,created,(SELECT COUNT(*) FROM marks WHERE wish=gifts.id AND type='cheer') cheers, EXISTS(SELECT 1 FROM media WHERE wish=gifts.id AND img IS NOT NULL) pic, COALESCE((SELECT video FROM media WHERE wish=gifts.id),'') video, COALESCE((SELECT note FROM thanks WHERE wish=gifts.id),'') thanks FROM gifts WHERE ${VISIBLE} ORDER BY created DESC LIMIT 200`).all();
    const stats = await q(`SELECT COUNT(*) total, COALESCE(SUM(got>=amount),0) granted FROM gifts WHERE ${VISIBLE}`).first();
    const b = await q("SELECT COUNT(*) n FROM marks WHERE type='cheer'").first();
    return json({ wishes: list.results, ...stats, blessings: b.n });
  }

  if (!id) {
    const name = clean(body.name, 30), title = clean(body.title, 80), story = clean(body.story, 400);
    const coin = clean(body.coin, 20); let upi = clean(body.upi, 90); const link = clean(body.link, 200), amount = Math.round(Number(body.amount));
    const text = `${name} ${title} ${story}`;
    if (HARM.test(text)) return fail('You matter. Please call Tele-MANAS on 14416 (India, free) and talk to someone now.');
    if (!name || !title) return fail('Add your name and your wish.');
    if (!(Number.isSafeInteger(amount) && amount >= 1)) return fail('Enter an amount of at least $1.');
    if (BAD.test(text) || FAKE.test(name) || /https?:|www\.|\d{8,}/i.test(text)) return fail('Please remove links, phone numbers, famous names or rude words.');
    if (!upi && !link) return fail('Add a help link, wallet or UPI ID so people can help you.');
    if (coin) {
      if (!Object.hasOwn(COINS, coin) || !COINS[coin].test(upi)) return fail('That wallet address does not match the coin you chose.');
      upi = coin + '|' + upi;
    } else if (upi && !/^[\w.-]+@[a-z]+$/i.test(upi)) return fail('Check your UPI ID, or choose a coin for a wallet address.');
    if (link && !LINK.test(link)) return fail('Use a PayPal.me, Ko-fi, Buy Me a Coffee, Razorpay.me or Amazon wishlist link.');
    const img = String(body.img || ''), vraw = clean(body.video, 200);
    let video = '';
    if (vraw) {
      const m = vraw.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:\S*&)?v=|shorts\/)|youtu\.be\/)([\w-]{11})(?:[&?\/]\S*)?$/);
      if (!m) return fail('Please use a YouTube link for the video.');
      video = m[1];
    }
    if (img && (img.length > 250000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(img))) return fail('That photo could not be used. Try another one.');
    const { n } = await q('SELECT COUNT(*) n FROM gifts WHERE ip=? AND created>?', ip, Date.now() - 864e5).first();
    if (n >= 3) return fail('Daily limit reached. Try again tomorrow.', 429);
    const newId = crypto.randomUUID(), secret = crypto.randomUUID();
    await q('INSERT INTO gifts(id,secret,name,title,story,amount,upi,link,ip,created) VALUES(?,?,?,?,?,?,?,?,?,?)',
      newId, secret, name, title, story, amount, upi, link, ip, Date.now()).run();
    if (img || video) await q('INSERT INTO media(wish,img,video) VALUES(?,?,?)', newId, img || null, video || null).run();
    return json({ id: newId, key: secret });
  }

  const w = await q(`SELECT * FROM gifts WHERE id=? AND ${VISIBLE}`, id).first();
  if (!w) return fail('This wish is not available.', 404);

  if (!post && action === 'img') {
    const m = await q('SELECT img FROM media WHERE wish=?', id).first();
    if (!m || !m.img) return fail('No photo.', 404);
    const bin = Uint8Array.from(atob(m.img.split(',')[1]), c => c.charCodeAt(0));
    return new Response(bin, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=600', 'x-content-type-options': 'nosniff' } });
  }

  if (!post) {
    const { n } = await q("SELECT COUNT(*) n FROM marks WHERE wish=? AND type='cheer'", id).first();
    const { secret, ip: _, ...safe } = w;
    const m = await q('SELECT video, img IS NOT NULL pic FROM media WHERE wish=?', id).first();
    const hs = await q('SELECT name,amount FROM helps WHERE wish=? ORDER BY id DESC LIMIT 10', id).all();
    const pl = await q('SELECT COUNT(*) c, COALESCE(SUM(amount),0) s FROM helps WHERE wish=?', id).first();
    const th = await q('SELECT note FROM thanks WHERE wish=?', id).first();
    return json({ wish: { ...safe, thanks: th ? th.note : '', cheers: n, video: m ? m.video || '' : '', pic: !!(m && m.pic), helpers: hs.results, hcount: pl.c, pledged: pl.s } });
  }

  if (action === 'helped') {
    const name = clean(body.name, 30), amount = Math.round(Number(body.amount));
    if (!(Number.isSafeInteger(amount) && amount >= 1)) return fail('Enter the amount you sent, in US dollars.');
    if (name && (BAD.test(name) || FAKE.test(name) || /https?:|www\.|\d{5,}/i.test(name))) return fail('Please use just your first name.');
    const day = await q('SELECT COUNT(*) n FROM helps WHERE ip=? AND created>?', ip, Date.now() - 864e5).first();
    const here = await q('SELECT COUNT(*) n FROM helps WHERE ip=? AND wish=?', ip, id).first();
    if (day.n >= 5 || here.n >= 2) return fail('You have already reported gifts here. Thank you!', 429);
    await q('INSERT INTO helps(wish,name,amount,ip,created) VALUES(?,?,?,?,?)', id, name, amount, ip, Date.now()).run();
  } else if (action === 'cheer' || action === 'report') {
    await q('INSERT OR IGNORE INTO marks(wish,ip,type) VALUES(?,?,?)', id, ip, action).run();
  } else if (action === 'received' || action === 'remove' || action === 'thanks') {
    if (body.key !== w.secret) return fail('Only the owner can do this.', 403);
    if (action === 'remove') { await q('DELETE FROM gifts WHERE id=?', id).run(); await q('DELETE FROM media WHERE wish=?', id).run(); await q('DELETE FROM helps WHERE wish=?', id).run(); await q('DELETE FROM thanks WHERE wish=?', id).run(); }
    else if (action === 'thanks') {
      if (w.got < w.amount) return fail('You can post a thank-you once your wish is fully received.');
      const note = clean(body.note, 300);
      if (!note) return fail('Write a short thank-you first.');
      if (BAD.test(note) || /https?:|www\.|\d{8,}/i.test(note)) return fail('Please remove links, phone numbers or rude words.');
      await q('INSERT OR REPLACE INTO thanks(wish,note,created) VALUES(?,?,?)', id, note, Date.now()).run();
    }
    else {
      const got = Math.round(Number(body.got));
      if (!(Number.isSafeInteger(got) && got >= 0)) return fail('Enter the total amount received.');
      await q('UPDATE gifts SET got=? WHERE id=?', got, id).run();
    }
  } else return fail('Not found.', 404);
  return json({ ok: true });
}
