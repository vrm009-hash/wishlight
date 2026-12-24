const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

export async function onRequest({ request, params }) {
  const origin = new URL(request.url).origin;
  let d = null;
  try {
    const b = String(params.id || '').replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b + '='.repeat((4 - (b.length % 4)) % 4));
    d = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    if (!Array.isArray(d)) d = null;
  } catch { d = null; }
  const th = d ? Math.max(0, Math.min(3, Number(d[0]) || 0)) : 0;
  const msg = d ? String(d[1] || '').slice(0, 140) : '', to = d ? String(d[2] || '').slice(0, 30) : '', from = d ? String(d[3] || '').slice(0, 30) : '';
  const title = d ? (from ? `${from} sent you a Christmas card 🎄` : 'You received a Christmas card 🎄') : 'Wishlight: every gift box holds a real wish';
  const desc = d ? (msg || 'Open your card.') : 'Open a surprise. Make someone’s Christmas.';
  const dest = d ? '/#c/' + encodeURIComponent(JSON.stringify([th, msg, to, from])) : '/';
  const img = `${origin}/og.png`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">
<meta http-equiv="refresh" content="0;url=${esc(dest)}"></head><body><script>location.replace(${JSON.stringify(dest)})</script><a href="${esc(dest)}">Open your card</a></body></html>`;
  return new Response(html, { headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
