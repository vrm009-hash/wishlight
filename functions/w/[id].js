const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

export async function onRequest({ request, env, params }) {
  const origin = new URL(request.url).origin;
  const id = /^[0-9a-f-]{36}$/.test(String(params.id || '')) ? String(params.id) : '';
  let w = null;
  if (id && env.DB) {
    try {
      w = await env.DB.prepare("SELECT title,name,amount,got,(SELECT 1 FROM media WHERE wish=gifts.id AND img IS NOT NULL) pic FROM gifts WHERE id=? AND (SELECT COUNT(*) FROM marks WHERE wish=gifts.id AND type='report')<3").bind(id).first();
    } catch {}
  }
  const title = w ? `${w.name}’s Christmas wish: ${w.title}` : 'Wishlight: every gift box holds a real wish';
  const desc = w ? `Wishing for $${w.amount}. $${w.got} received so far. Help make it come true.` : 'Open a surprise. Make someone’s Christmas.';
  const img = w && w.pic ? `${origin}/api/wishes/${id}/img` : `${origin}/og.png`;
  const dest = id ? `/#w/${id}` : '/';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${img}"><meta property="og:url" content="${origin}/w/${id}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">
<meta http-equiv="refresh" content="0;url=${dest}"></head><body><script>location.replace(${JSON.stringify(dest)})</script><a href="${dest}">Open this wish</a></body></html>`;
  return new Response(html, { headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
