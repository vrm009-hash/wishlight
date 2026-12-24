const THEMES=[['#c8173f','#5c0b2a','#ffd27a'],['#0f5a45','#08261e','#ffe7ae'],['#1b3a8a','#0b1840','#ffd27a'],['#f6e3d3','#e8b7a0','#7a1230']];
const QUOTES=['Wishing you a Christmas full of warmth and wonder.','May your days be merry and your heart be light.','You are someone’s reason to smile this Christmas.','Small kindnesses make the biggest miracles.','Sending you hope, love and a little sparkle.','May this season bring you everything you have been wishing for.','Peace begins with kindness, like yours.','Merry Christmas, from my heart to yours.'];
function drawCard(c,t,msg,to,from){
  const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,1080);g.addColorStop(0,t[0]);g.addColorStop(1,t[1]);x.fillStyle=g;x.fillRect(0,0,1080,1080);
  x.fillStyle=t[2]+'55';for(let i=0;i<60;i++){x.beginPath();x.arc((i*397)%1080,(i*251)%1080,3+(i%4)*2,0,7);x.fill()}
  x.textAlign='center';x.fillStyle=t[2];x.font='150px serif';x.fillText('🎄',540,230);
  x.font='600 96px Georgia,serif';x.fillText('Merry Christmas',540,380);
  x.fillStyle=t===THEMES[3]?'#3a1020':'#fff';x.font='italic 50px Georgia,serif';
  let line='',y=520;for(const w of (msg||' ').split(' ')){const n=line?line+' '+w:w;if(x.measureText(n).width>800){x.fillText(line,540,y);line=w;y+=70}else line=n}
  x.fillText(line,540,y);x.font='700 44px sans-serif';x.fillStyle=t[2];
  if(to)x.fillText('To '+to,540,820);if(from)x.fillText('With love, '+from,540,890);
  x.font='30px sans-serif';x.globalAlpha=.8;x.fillText(location.host,540,1020);
}
function cards(name){
  let th=0;name=name?decodeURIComponent(name):'';
  app.innerHTML=`<h2>Make a Christmas card</h2><p>Create a card in seconds, then send it to anyone.</p><canvas id="cv" width="1080" height="1080" style="width:100%;border-radius:22px"></canvas>
  <div id="ths">${THEMES.map((t,i)=>`<button data-i="${i}" class="alt" style="background:linear-gradient(${t[0]},${t[1]});color:${t[2]}">Style ${i+1}</button>`).join('')}</div>
  <form id="cf"><select id="qs" style="width:100%;padding:12px;border-radius:12px;background:#14303a;color:#fff">${QUOTES.map(q=>`<option>${q}</option>`).join('')}<option value="">Write my own message</option></select>
  <textarea id="own" maxlength="140" rows="2" placeholder="Your own message (optional)"></textarea>
  <input id="to" placeholder="To (name)" maxlength="30" value="${esc(name)}"><input id="fr" placeholder="From (your name)" maxlength="30"></form>
  <h2>Send it now</h2><button id="wa">Send on WhatsApp</button><button class="alt" id="tg">Telegram</button><button class="alt" id="tx">X</button><button class="alt" id="em">Email</button><button class="alt" id="cp">Copy link</button><button class="alt" id="dl">Save image</button><p id="cm" role="status"></p><p><small>Your friend opens a link and sees your card. Nothing is stored on our servers.</small></p><p><a href="#">Back home</a></p>`;
  const draw=()=>drawCard(cv,THEMES[th],own.value.trim()||qs.value,to.value.trim(),fr.value.trim());
  cf.oninput=draw;draw();
  app.querySelectorAll('#ths button').forEach(b=>b.onclick=()=>{th=+b.dataset.i;draw()});
  const blob=()=>new Promise(r=>cv.toBlob(r,'image/png'));
  dl.onclick=()=>saveImg(cv,'christmas-card.png');
  const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const link=()=>location.origin+'/c/'+b64(JSON.stringify([th,own.value.trim()||qs.value,to.value.trim(),fr.value.trim()]));
  const msg=()=>`${to.value.trim()?to.value.trim()+', y':'Y'}ou have a Christmas card 🎄 ${link()}`;
  wa.onclick=()=>window.open('https://wa.me/?text='+encodeURIComponent(msg()),'_blank','noopener');
  tg.onclick=()=>window.open('https://t.me/share/url?url='+encodeURIComponent(link())+'&text='+encodeURIComponent('You have a Christmas card 🎄'),'_blank','noopener');
  tx.onclick=()=>window.open('https://x.com/intent/post?text='+encodeURIComponent('You have a Christmas card 🎄')+'&url='+encodeURIComponent(link()),'_blank','noopener');
  em.onclick=()=>{location.href='mailto:?subject='+encodeURIComponent('A Christmas card for you 🎄')+'&body='+encodeURIComponent(msg())};
  cp.onclick=()=>navigator.clipboard.writeText(link()).then(()=>cm.textContent='Link copied. Paste it in any chat.');
}
function viewCard(id){
  let d;try{d=JSON.parse(decodeURIComponent(id));if(!Array.isArray(d))throw 0}catch{return home()}
  const t=THEMES[+d[0]]||THEMES[0],m=String(d[1]).slice(0,140),to=String(d[2]).slice(0,30),fr=String(d[3]).slice(0,30);
  app.innerHTML=`<h2>${fr?esc(fr)+' sent you a card 🎄':'You received a Christmas card 🎄'}</h2><canvas id="cv" width="1080" height="1080" style="width:100%;border-radius:22px"></canvas>
  <p><a class="btn" href="#cards/${encodeURIComponent(fr)}">💌 Send one back</a><a class="btn alt" href="#new">Make a wish</a><a class="btn alt" href="#">See the wish tree</a></p>`;
  drawCard(cv,t,m,to,fr);party();
}
function info(){
  app.innerHTML=`<h2>About Wishlight</h2><p>Wishlight is a free place to share a Christmas wish and let kind people help directly. We never touch the money.</p>
  <div class="card"><b>Is it safe?</b><br>Wishes are not verified. Only send what you are happy to give, to people you trust. Crypto payments cannot be reversed.</div>
  <div class="card"><b>How do I get help?</b><br>Make a wish, share your link, and update your progress when gifts arrive.</div>
  <div class="card"><b>How do I remove or fix a wish?</b><br>Open your private link and tap Remove my wish.</div>
  <div class="card"><b>How do I report something?</b><br>Open the wish and tap Report. Wishes reported by three people are hidden automatically.</div>
  <div class="card"><b>Privacy</b><br>No accounts or ads. We store your wish and a scrambled form of your connection address to stop spam. We don’t sell data.</div>
  <div class="card"><b>Rules</b><br>You must be 18 or older and your wish must be true. No links, phone numbers, impersonation or rude words.</div><a href="#">Back home</a>`;
}
