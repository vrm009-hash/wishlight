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
const VISIBLE = "(SELECT COUNT(*) FROM marks WHERE wish=gifts.id AND type='report')<3";

export async function onRequest({ request, env, params }) {
  if (!env.DB) return fail('Setup incomplete: add the D1 binding named DB.', 500);
  const [root, id, action] = params.path || [];
  if (root !== 'wishes') return fail('Not found.', 404);
  const post = request.method === 'POST';
  let body = {};
  if (post) try { body = (await request.json()) || {}; } catch { return fail('Invalid request.'); }
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('wl' + (env.SALT || '') + request.headers.get('cf-connecting-ip')));
  const ip = btoa(String.fromCharCode(...new Uint8Array(hash)));

  if (!id && !post) {
    const list = await q(`SELECT id,name,title,amount,got,created,(SELECT COUNT(*) FROM marks WHERE wish=gifts.id AND type='cheer') cheers FROM gifts WHERE ${VISIBLE} ORDER BY created DESC LIMIT 200`).all();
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
    const { n } = await q('SELECT COUNT(*) n FROM gifts WHERE ip=? AND created>?', ip, Date.now() - 864e5).first();
    if (n >= 3) return fail('Daily limit reached. Try again tomorrow.', 429);
    const newId = crypto.randomUUID(), secret = crypto.randomUUID();
    await q('INSERT INTO gifts(id,secret,name,title,story,amount,upi,link,ip,created) VALUES(?,?,?,?,?,?,?,?,?,?)',
      newId, secret, name, title, story, amount, upi, link, ip, Date.now()).run();
    return json({ id: newId, key: secret });
  }

  const w = await q(`SELECT * FROM gifts WHERE id=? AND ${VISIBLE}`, id).first();
  if (!w) return fail('This wish is not available.', 404);

  if (!post) {
    const { n } = await q("SELECT COUNT(*) n FROM marks WHERE wish=? AND type='cheer'", id).first();
    const { secret, ip: _, ...safe } = w;
    return json({ wish: { ...safe, cheers: n } });
  }

  if (action === 'cheer' || action === 'report') {
    await q('INSERT OR IGNORE INTO marks(wish,ip,type) VALUES(?,?,?)', id, ip, action).run();
  } else if (action === 'received' || action === 'remove') {
    if (body.key !== w.secret) return fail('Only the owner can do this.', 403);
    if (action === 'remove') await q('DELETE FROM gifts WHERE id=?', id).run();
    else {
      const got = Math.round(Number(body.got));
      if (!(Number.isSafeInteger(got) && got >= 0)) return fail('Enter the total amount received.');
      await q('UPDATE gifts SET got=? WHERE id=?', got, id).run();
    }
  } else return fail('Not found.', 404);
  return json({ ok: true });
}
