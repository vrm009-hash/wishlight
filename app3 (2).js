document.head.append(Object.assign(document.createElement('style'),{textContent:`.nv{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 14px;margin:12px 0 0}.nv a{text-decoration:none;color:#fff;font-weight:700;font-size:14px}.nv .dash{border:1px solid #ffffff66;border-radius:99px;padding:6px 14px}.nv .go2{padding:7px 16px;color:#2a1a00}`}));
(()=>{const h=document.querySelector('header');if(!h)return;
  h.insertAdjacentHTML('beforeend','<div class="nv"><a class="dash" href="#me">My dashboard</a><a class="btn go2" href="#new">Create wish</a></div>');
  const P=[['','Home'],['explore','Explore'],['timeline','Timeline'],['kind','Kind words'],['chat','World chat'],['santa','🎅 Be Santa'],['cards','Cards'],['info','FAQ']];
  h.insertAdjacentHTML('afterend','<nav class="pills" id="pills">'+P.map(([p,t])=>`<a data-p="${p}" href="#${p}">${t}</a>`).join('')+'</nav>')})();
(()=>{
  const m=document.cookie.match(/googtrans=\/en\/([\w-]+)/),cur=m?m[1]:'';
  const L=[['','English'],['hi','हिन्दी'],['es','Español'],['fr','Français'],['pt','Português'],['ar','العربية'],['sw','Kiswahili'],['yo','Yorùbá'],['ha','Hausa'],['tl','Filipino'],['id','Bahasa Indonesia']];
  const nv=document.querySelector('.nv');
  if(nv)nv.insertAdjacentHTML('beforeend',`<select id="lang" aria-label="Language" style="width:auto;padding:6px 10px;margin:0;border-radius:99px;background:#14303a;color:#fff;font-size:14px">${L.map(([c,n])=>`<option value="${c}" ${c===cur?'selected':''}>🌐 ${n}</option>`).join('')}</select>`);
  document.body.insertAdjacentHTML('beforeend','<div id="gt" style="display:none"></div>');
  document.head.append(Object.assign(document.createElement('style'),{textContent:'body{top:0!important}.skiptranslate>iframe,.goog-te-banner-frame{display:none!important}#goog-gt-tt,.goog-te-balloon-frame{display:none!important}.goog-text-highlight{background:none!important;box-shadow:none!important}'}));
  window.gtInit=()=>new google.translate.TranslateElement({pageLanguage:'en',autoDisplay:false},'gt');
  if(cur)document.head.append(Object.assign(document.createElement('script'),{src:'https://translate.google.com/translate_a/element.js?cb=gtInit'}));
  const sel=document.getElementById('lang');
  if(sel)sel.onchange=()=>{const v=sel.value;document.cookie='googtrans='+(v?'/en/'+v:'')+';path=/'+(v?'':';max-age=0');if(!v)document.cookie='googtrans=;path=/;domain='+location.hostname+';max-age=0';location.reload()};
})();
async function saveImg(c,name){
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));
  const file=new File([blob],name,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],text:'🎄 '+location.host});return}catch(e){if(e.name==='AbortError')return}}
  const o=document.createElement('div');
  o.style.cssText='position:fixed;inset:0;z-index:99;background:#000e;overflow:auto;padding:16px;text-align:center';
  o.innerHTML='<p style="color:#fff"><b>Press and hold the image, then choose “Save image”.</b></p><img alt="Your image" style="max-width:100%;border-radius:14px"><p><button id="sx">Close</button> <a class="btn alt" id="sd" download="'+name+'">Try download</a></p>';
  o.querySelector('img').src=c.toDataURL('image/png');o.querySelector('#sd').href=URL.createObjectURL(blob);
  o.querySelector('#sx').onclick=()=>o.remove();document.body.append(o);
}
async function santa(){
  const d=await api('wishes'),left=w=>w.amount-w.got;
  let c=d.wishes.filter(w=>left(w)>0&&left(w)<=25);
  if(!c.length)c=d.wishes.filter(w=>left(w)>0).sort((a,b)=>left(a)-left(b)).slice(0,5);
  if(!c.length){location.hash='new';return}
  party();location.hash='w/'+c[Math.random()*c.length|0].id;
}
function badge(w,amount,name,surl){
  const who=(name||'').trim().slice(0,30),t='I just helped make a Christmas wish come true 🎁';
  app.innerHTML=`<h2>Thank you! 🎁</h2><p>Your gift now shows on the wish. Share your good deed so others join in.</p><canvas id="cv" width="1080" height="1080" style="width:100%;border-radius:22px"></canvas><p><a class="btn" id="bx" target="_blank" rel="noopener">Share on X</a><a class="btn alt" id="bw" target="_blank" rel="noopener">WhatsApp</a><button class="alt" id="bs">Save image</button></p><p><a href="#w/${w.id}">Back to the wish</a></p>`;
  drawCard(cv,THEMES[1],`I just helped make ${w.name}’s Christmas wish come true: ${w.title}. Join me!`,'',who);party();
  bx.href='https://x.com/intent/post?text='+encodeURIComponent(t)+'&url='+encodeURIComponent(surl);
  bw.href='https://wa.me/?text='+encodeURIComponent(t+' '+surl);
  bs.onclick=()=>saveImg(cv,'i-helped.png');
}
const _home=home;
home=async function(){
  await _home();
  try{
    const d=await api('wishes'),box=document.getElementById('q');if(!box)return;window.__wishes=d.wishes;document.querySelectorAll('.orb').forEach(o=>{const m=(o.getAttribute('onclick')||'').match(/w\/([0-9a-f-]{36})/),w=m&&d.wishes.find(x=>x.id===m[1]);if(w&&w.cheers>0)o.classList.add('hot')});
    box.insertAdjacentHTML('beforebegin','<div class="card" style="text-align:center;border-top:5px solid #ff6b81"><h2 style="margin:0">🎅 Be someone’s Santa</h2><p>Grant a small wish ($1 to $25) and become part of someone’s Christmas.</p><button id="santaBtn">Pick a wish for me</button></div>');
    document.getElementById('santaBtn').onclick=santa;const L=document.getElementById('list');if(L)L.insertAdjacentHTML('afterend','<p><a class="btn alt" href="#explore">Explore all wishes →</a></p>');
    const st=d.wishes.filter(w=>w.thanks).slice(0,5),h=[...app.querySelectorAll('h2')].find(x=>x.textContent.includes('community'));
    if(st.length&&h)h.insertAdjacentHTML('beforebegin','<h2>💌 Thank-you stories</h2>'+st.map(w=>`<a class="card" href="#w/${w.id}" style="display:block;text-decoration:none;color:inherit"><b>${esc(w.name)}</b> · ${esc(w.title)}<p>“${esc(w.thanks)}”</p></a>`).join(''));
  }catch{}
};
document.head.append(Object.assign(document.createElement('style'),{textContent:`html{scroll-behavior:smooth}main.wide{max-width:980px}
.pills{position:sticky;top:0;z-index:30;display:flex;gap:6px;overflow-x:auto;padding:8px 12px;scrollbar-width:none;background:#0d1b2ad9;backdrop-filter:blur(14px);justify-content:safe center}.pills::-webkit-scrollbar{display:none}
.pills a{white-space:nowrap;text-decoration:none;color:#fff;font-weight:700;font-size:14px;padding:7px 14px;border-radius:99px;background:#ffffff14}.pills a.on{background:linear-gradient(135deg,#ffe08a,#ff9f5a);color:#2a1a00}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}.grid .card{margin:0}.grid .cv{height:130px;font-size:48px}.grid .wc h3{font-size:1rem}.grid .go{padding:10px;font-size:14px}.grid .wc p{font-size:14px}
@media(min-width:760px){.grid{grid-template-columns:repeat(3,1fr)}}
.eyebrow{letter-spacing:.2em;font-size:12px;color:#ffd27a;font-weight:700;margin:18px 0 0}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.chips button{padding:7px 14px;font-size:13px;margin:0;background:#ffffff1f;color:#fff;box-shadow:none}.chips button.on{background:linear-gradient(135deg,#ffe08a,#ff9f5a);color:#2a1a00}
.kw .acts{display:flex;gap:8px;align-items:center;margin-top:10px}.kw .acts button{padding:6px 14px;margin:0;font-size:13px}
.rep{margin:12px 0 0 10px;padding-left:12px;border-left:3px solid #ffd27a88}.rp{color:#ffd27a;cursor:pointer;font-size:12px;text-decoration:underline}
.bub{background:#ffffff14;border-radius:14px;padding:8px 12px;margin:6px 0}.bub .bh{display:flex;justify-content:space-between;font-size:12px;opacity:.85}
.warn{border-left:6px solid #ffd27a}.row{display:flex;gap:8px}.row input{margin:0}
.sk{height:150px;border-radius:22px;margin:14px 0;background:linear-gradient(90deg,#ffffff10,#ffffff28,#ffffff10) 0 0/200% 100%;animation:sh 1.2s infinite}@keyframes sh{to{background-position:-200% 0}}
.fade{animation:fin .4s ease}@keyframes fin{from{opacity:0;transform:translateY(8px)}}
.card,button,.btn{transition:transform .15s,box-shadow .15s}a.card:hover{transform:translateY(-3px)}button:active,.btn:active{transform:scale(.97)}`}));
document.head.append(Object.assign(document.createElement('style'),{textContent:`.sheet{position:fixed;left:50%;bottom:16px;translate:-50% 0;width:min(92vw,420px);z-index:60;background:#1b2f3f;border:1px solid #ffffff33;border-radius:22px;padding:16px 18px;box-shadow:0 12px 40px #000a;animation:fin .25s ease}.orb.hot{animation:spin 24s linear infinite reverse,glow 1.8s ease-in-out infinite}@keyframes glow{50%{box-shadow:0 0 26px 6px var(--c)}}`}));
document.addEventListener('click',e=>{
  const o=e.target.closest('.orb');if(!o)return;
  const m=(o.getAttribute('onclick')||'').match(/w\/([0-9a-f-]{36})/);if(!m)return;
  const w=(window.__wishes||[]).find(x=>x.id===m[1]);if(!w)return;
  e.preventDefault();e.stopPropagation();
  document.querySelectorAll('.sheet').forEach(x=>x.remove());
  const s=document.createElement('div');s.className='sheet';
  s.innerHTML=`<b>${esc(w.title)}</b><p style="margin:4px 0 10px"><small>${esc(w.name)} · $${w.got} of $${w.amount}</small></p><a class="btn" href="#w/${w.id}">Open gift 🎁</a><button class="alt" id="sheetx">Close</button>`;
  document.body.append(s);s.querySelector('#sheetx').onclick=()=>s.remove();s.querySelector('a').onclick=()=>s.remove();
},true);
const skel=n=>'<div class="sk"></div>'.repeat(n);
const ago=t=>{const s=Math.max(1,(Date.now()-t)/1e3|0);return s<60?'just now':s<3600?(s/60|0)+'m ago':s<86400?(s/3600|0)+'h ago':(s/86400|0)+'d ago'};
const myName=()=>{try{return localStorage.cname||''}catch{return ''}};
const saveName=n=>{try{localStorage.cname=n}catch{}};
function toast(m){const d=document.createElement('div');d.textContent=m;d.style.cssText='position:fixed;left:50%;bottom:24px;translate:-50% 0;background:#fff;color:#2a1a00;padding:10px 18px;border-radius:99px;z-index:99;font-weight:700;max-width:90%;text-align:center';document.body.append(d);setTimeout(()=>d.remove(),3000)}
function routeFx(p){
  document.querySelectorAll('.sheet').forEach(x=>x.remove());
  if(window.__poll){clearInterval(window.__poll);window.__poll=0}
  app.classList.toggle('wide',p==='explore'||p==='timeline');
  document.querySelectorAll('#pills a').forEach(a=>a.classList.toggle('on',a.dataset.p===p));
  app.classList.remove('fade');void app.offsetWidth;app.classList.add('fade');
  app.innerHTML=skel(p==='chat'||p==='kind'?2:3);
}
const chips=(k,arr,on)=>`<div class="chips" data-k="${k}">${arr.map((t,i)=>`<button data-i="${i}" class="${i===on?'on':''}">${t}</button>`).join('')}</div>`;
async function explore(){
  const d=await api('wishes'),S={sort:0,stat:0,amt:0},R=[[0,1e12],[0,24],[25,100],[101,1000],[1001,1e12]],pc=w=>Math.min(100,Math.round(w.got/w.amount*100));
  app.innerHTML=`<p class="eyebrow">DISCOVER</p><h1 style="font-size:2rem">Explore wishes from around the world</h1>
  <div class="card" style="margin-bottom:14px"><input id="xs" type="search" placeholder="Search by name or wish…" style="margin:0 0 6px">
  <small>Sort</small>${chips('sort',['Newest','Most supported','Closest to fulfilment'],0)}
  <small>Status</small>${chips('stat',['Open wishes','Fulfilled 🎉','All'],0)}
  <small>Amount</small>${chips('amt',['Any amount','Under $25','$25–$100','$101–$1,000','Over $1,000'],0)}
  <button class="alt" id="xr">🎲 Random wish</button></div><p id="xc"></p><div class="grid" id="xg"></div>`;
  let cur=[];
  const show=()=>{
    const t=xs.value.trim().toLowerCase(),r=R[S.amt];
    cur=d.wishes.filter(w=>(!t||(w.title+' '+w.name).toLowerCase().includes(t))&&(S.stat===2||(S.stat===0?w.got<w.amount:w.got>=w.amount))&&w.amount>=r[0]&&w.amount<=r[1]);
    cur.sort(S.sort===0?(a,b)=>b.created-a.created:S.sort===1?(a,b)=>b.cheers-a.cheers:(a,b)=>pc(b)-pc(a));
    xc.textContent=cur.length+' wish'+(cur.length==1?'':'es');
    xg.innerHTML=cur.slice(0,60).map(card).join('')||'<p>No wishes match. Try changing a filter.</p>';
  };
  xs.oninput=show;
  app.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{S[b.parentElement.dataset.k]=+b.dataset.i;b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));show()});
  xr.onclick=()=>{if(cur.length){party();location.hash='w/'+cur[Math.random()*cur.length|0].id}};
  show();
}
async function timeline(){
  const fill=async()=>{const d=await api('wishes');return [...d.wishes].sort((a,b)=>b.created-a.created).slice(0,60).map(card).join('')||'<p>No wishes yet. Be the first!</p>'};
  app.innerHTML=`<p class="eyebrow">LIVE TIMELINE</p><h1 style="font-size:2rem">Wishes, newly posted and granted</h1><p>Every wish people post lands here, including the ones that have come true. Gifts go straight to them, never through us.</p><div class="grid" id="tg">${await fill()}</div>`;
  const g=tg;window.__poll=setInterval(async()=>{if(document.visibilityState==='visible')try{g.innerHTML=await fill()}catch{}},30000);
}
function msgCard(p,reps){
  return `<div class="card kw"><p style="margin:0 0 6px">${esc(p.msg)}</p><small>— ${esc(p.name||'Anonymous')} · ${ago(p.created)}</small>
  <div class="acts"><button class="alt" data-heart="${p.id}">♡ ${p.hearts}</button><button class="alt" data-reply="${p.id}">↩ Reply</button><a class="rp" data-rep="${p.id}">Report</a></div>
  ${reps.map(r=>`<div class="rep"><p style="margin:0 0 4px">${esc(r.msg)}</p><small>— ${esc(r.name||'Anonymous')} · ${ago(r.created)} · <a class="rp" data-rep="${r.id}">Report</a></small></div>`).join('')}</div>`;
}
let kindReload=null;
async function kindWords(){
  app.innerHTML=`<p class="eyebrow">KIND WORDS</p><h1 style="font-size:2rem">A little light for a hard year</h1><p>Leave an anonymous Christmas message for someone who needs it. No account, no links, no contact details. Just kindness.</p>
  <div class="card"><textarea id="km" maxlength="400" rows="3" placeholder="You matter. Merry Christmas. Better days are coming."></textarea><input id="kn" placeholder="Sign as (optional)" maxlength="24" value="${esc(myName())}"><button id="kb">Post kindly</button><p id="ke" role="alert"></p></div><div id="kl"></div>`;
  const load=async()=>{const {posts}=await api('posts?kind=kind'),reps={};
    posts.filter(p=>p.parent).forEach(p=>(reps[p.parent]=reps[p.parent]||[]).unshift(p));
    kl.innerHTML=posts.filter(p=>!p.parent).map(p=>msgCard(p,reps[p.id]||[])).join('')||'<p>Be the first to leave a kind word.</p>'};
  kindReload=load;
  kb.onclick=async()=>{try{await api('posts',{kind:'kind',msg:km.value,name:kn.value});saveName(kn.value);km.value='';ke.textContent='';toast('Posted. Thank you for the kindness 💛');await load()}catch(e){ke.textContent=e.message}};
  await load();
}
async function worldChat(){
  app.innerHTML=`<p class="eyebrow">WORLD CHAT</p><h1 style="font-size:2rem">Say hi to the world</h1><p>An open Christmas chat for everyone. No signup, just type a message.</p>
  <div class="card warn"><b>⚠ Stay safe</b><br><small>Never share passwords, recovery phrases or bank details here, and never send money to someone who messages you. Links, emails, phone numbers and payment talk are blocked.</small></div>
  <div class="card" id="cb" style="height:380px;overflow:auto;padding:10px"></div>
  <input id="cn" placeholder="Your name (optional)" maxlength="24" value="${esc(myName())}"><div class="row"><input id="cm2" placeholder="Write a message…" maxlength="200"><button id="cs">Send</button></div><p id="ce" role="alert"></p>`;
  let last=0;
  const load=async()=>{const {posts}=await api('posts?kind=chat&after='+last);if(!posts.length)return;
    const near=cb.scrollHeight-cb.scrollTop-cb.clientHeight<80||!last;
    cb.insertAdjacentHTML('beforeend',posts.map(p=>`<div class="bub"><div class="bh"><b>${esc(p.name||'Guest')}</b><span>${ago(p.created)} · <a class="rp" data-rep="${p.id}">Report</a></span></div>${esc(p.msg)}</div>`).join(''));
    last=posts[posts.length-1].id;if(near)cb.scrollTop=cb.scrollHeight};
  const send=async()=>{try{await api('posts',{kind:'chat',msg:cm2.value,name:cn.value});saveName(cn.value);cm2.value='';ce.textContent='';await load()}catch(e){ce.textContent=e.message}};
  cs.onclick=send;cm2.onkeydown=e=>{if(e.key==='Enter')send()};
  await load();window.__poll=setInterval(()=>{if(document.visibilityState==='visible')load().catch(()=>{})},6000);
}
document.addEventListener('click',async e=>{
  const t=e.target.closest('[data-heart],[data-rep],[data-reply],[data-rsend]');if(!t)return;
  try{
    if(t.dataset.heart){const r=await api('posts',{act:'heart',id:+t.dataset.heart});t.textContent='♥ '+r.hearts}
    else if(t.dataset.rep){await api('posts',{act:'report',id:+t.dataset.rep});const c=t.closest('.bub,.rep,.kw');if(c)c.innerHTML='<small>Reported. Thank you.</small>'}
    else if(t.dataset.reply){const c=t.closest('.kw');if(!c.querySelector('.rf'))c.querySelector('.acts').insertAdjacentHTML('afterend',`<div class="row rf" style="margin-top:8px"><input maxlength="400" placeholder="Write a kind reply"><button data-rsend="${t.dataset.reply}">Send</button></div>`)}
    else if(t.dataset.rsend){await api('posts',{kind:'kind',msg:t.previousElementSibling.value,parent:+t.dataset.rsend,name:myName()});toast('Reply posted 💛');if(kindReload)await kindReload()}
  }catch(err){toast(err.message)}
});
async function dash(){
  const ids=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/^k[0-9a-f-]{36}$/.test(k))ids.push(k.slice(1))}}catch{}
  app.innerHTML='<h2>My dashboard</h2><p>Loading…</p>';
  const mine=(await Promise.all(ids.map(id=>api('wishes/'+id).then(r=>r.wish).catch(()=>null)))).filter(Boolean);
  const stats=[[mine.length,'my wishes','#ff6b81'],['$'+mine.reduce((s,w)=>s+w.got,0),'received','#4fd1a1'],[mine.reduce((s,w)=>s+w.hcount,0),'helpers reported','#ffd27a']];
  app.innerHTML=`<h2>My dashboard</h2><p>Your wishes on this phone or computer. Open one to update progress.</p>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${stats.map(([n,l,c])=>`<div class="card" style="text-align:center;margin:0;border-top:5px solid ${c}"><h2 style="margin:0">${n}</h2><small>${l}</small></div>`).join('')}</div>
  ${mine.length?mine.map(w=>card(w)+`<p><a class="btn alt" target="_blank" rel="noopener" href="https://x.com/intent/post?text=${encodeURIComponent('Help make this Christmas wish come true 🎁 '+w.title)}&url=${encodeURIComponent(location.origin+'/w/'+w.id)}">Share on X</a><a class="btn alt" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Help make my Christmas wish come true 🎁 '+location.origin+'/w/'+w.id)}">WhatsApp</a></p>`).join(''):'<p>No wishes on this device yet.</p>'}<a class="btn" href="#new">Make a new wish</a>
  <h2>Open a wish from another device</h2><p><small>Paste your private link here.</small></p><input id="rl" placeholder="https://…/#w/…"><button id="rb">Open</button><p id="rm" role="alert"></p>`;
  rb.onclick=()=>{const m=rl.value.match(/#(w\/[\w-]+\/[\w-]+)/);if(m)location.hash=m[1];else rm.textContent='That link looks incomplete. Paste the whole private link.'};
}
function create(){
  app.innerHTML=`<h2>Make your wish</h2><p>Small wishes come true more easily.</p><form id="f">
  <input name="name" placeholder="Your first name" maxlength="30" required>
  <input name="title" placeholder="I wish for… (school bag, cake, books)" maxlength="80" minlength="8" required>
  <textarea name="story" placeholder="Tell your story in a few sentences (at least 25 characters)" maxlength="400" minlength="25" rows="3" required></textarea>
  <input name="amount" type="number" min="1" placeholder="Amount needed in US dollars" required>
  <select name="coin" style="width:100%;padding:12px;border-radius:12px;background:#14303a;color:#fff"><option value="">No crypto (or UPI ID)</option>${['BTC','ETH','USDT (TRC-20)','USDC (ERC-20)','BNB (BEP-20)','XRP','SOL'].map(c=>`<option>${c}</option>`).join('')}</select>
  <input name="upi" placeholder="Wallet address for that coin, or UPI ID" maxlength="90">
  <input name="link" type="url" placeholder="PayPal.me, Ko-fi or Amazon wishlist link" maxlength="200">
  <label><small>Add a photo (optional)</small><input id="photo" type="file" accept="image/*"></label>
  <input name="video" placeholder="YouTube video link (optional)" maxlength="200">
  <p><small>Your wish and payment details are public. A UPI ID can reveal your name or phone number. A wallet address shows its history.</small></p>
  <label><input type="checkbox" required style="width:auto"> I am 18+ and this is true</label><br><button>Wrap my wish 🎁</button></form><p id="m" role="alert"></p><a href="#">Back</a>`;
  f.onsubmit=async e=>{e.preventDefault();try{m.textContent='Wrapping your wish…';const o=Object.fromEntries(new FormData(f));const pf=photo.files[0];if(pf)o.img=await shrink(pf);const d=await api('wishes',o);keys.set(d.id,d.key);location.hash=`w/${d.id}/${d.key}`}catch(err){m.textContent=err.message}};
}
function poster(w,url){
  const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');
  x.fillStyle='#0d1b2a';x.fillRect(0,0,1080,1920);x.textAlign='center';x.font='260px serif';x.fillText('🎁',540,520);
  x.fillStyle='#ffd27a';x.font='600 76px Georgia';x.fillText('My Christmas wish',540,760);
  x.fillStyle='#fff';x.font='56px sans-serif';let line='',y=920;
  for(const ch of w.title){line+=ch;if(x.measureText(line).width>880){x.fillText(line,540,y);line='';y+=76}}
  x.fillText(line,540,y);x.font='34px sans-serif';x.fillText(url.replace('https://',''),540,1650);
  saveImg(c,'my-wish.png');
}
async function wish(id,key){
  if(key)keys.set(id,key);key=key||keys.get(id);
  const {wish:w}=await api('wishes/'+id);
  const url=location.origin+'/#w/'+id,text=`Open my Christmas wish 🎁 ${w.title}`;
  const surl=location.origin+'/w/'+id,tw=encodeURIComponent('Help make this Christmas wish come true 🎁 '+w.title),eu=encodeURIComponent(surl);
  const [net,addr]=w.upi.split('|');
  const coin=!!addr;
  const upi=w.upi.includes('@')&&`upi://pay?pa=${encodeURIComponent(w.upi)}&pn=${encodeURIComponent(w.name)}&cu=INR`;
  app.innerHTML=`<div class="card">${w.pic?`<img src="/api/wishes/${w.id}/img" alt="Photo for this wish" style="width:100%;border-radius:16px;margin-bottom:12px">`:''}${w.video?`<iframe src="https://www.youtube-nocookie.com/embed/${esc(w.video)}" title="Video for this wish" loading="lazy" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;border-radius:16px;margin-bottom:12px"></iframe>`:''}<h2>${esc(w.title)}</h2><p>${esc(w.name)}</p><p>${esc(w.story)}</p>${bar(w)}
  ${upi?`<p><a class="btn" href="${esc(upi)}">Send a gift by UPI</a><br><small>UPI ID: ${esc(w.upi)}</small></p>`:''}
  ${coin?`<p><b>Send crypto: ${net}</b><br><small>${esc(addr)}</small><br><button id="pay">Copy wallet address</button><br><small>Crypto payments cannot be reversed. Check the coin, network and address.</small></p>`:''}
  ${w.link?`<p><a class="btn" href="${esc(w.link)}" target="_blank" rel="noopener nofollow">Help through their link</a></p>`:''}
  <button class="alt" id="cheer">❤️ Send a blessing (${w.cheers})</button><button id="helped">I sent a gift 🎁</button>
  <div id="hf" hidden><input id="hn" placeholder="Your first name (optional)" maxlength="30"><input id="ha" type="number" min="1" placeholder="Amount you sent, in US dollars"><button id="hs">Tell ${esc(w.name)} I helped</button><p><small>Only tap this after you really sent a gift.</small></p></div>
  ${w.hcount?`<p><small>${w.hcount} helper${w.hcount>1?'s':''} reported gifts ($${w.pledged}). Waiting for the owner to confirm.</small></p><p>${w.helpers.map(h=>`<span class="alt" style="display:inline-block;border-radius:99px;padding:4px 12px;margin:3px">${esc(h.name||'A kind helper')} · $${h.amount}</span>`).join('')}</p>`:''}
  ${w.thanks?`<div class="card" style="border-left:6px solid #4fd1a1;margin:12px 0"><b>💌 Thank-you from ${esc(w.name)}</b><p>${esc(w.thanks)}</p></div>`:''}
  <p><small>Wishes are not verified. We never touch money. Give only what you can afford to lose.</small></p></div>
  <a class="btn" href="https://wa.me/?text=${encodeURIComponent(text+' '+surl)}">Share on WhatsApp</a><a class="btn alt" target="_blank" rel="noopener" href="https://x.com/intent/post?text=${tw}&url=${eu}">Share on X</a><a class="btn alt" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${eu}">Facebook</a><a class="btn alt" target="_blank" rel="noopener" href="https://t.me/share/url?url=${eu}&text=${tw}">Telegram</a><button class="alt" id="cl">Copy link</button><a class="btn alt" href="#cards/${encodeURIComponent(w.name)}">💌 Send them a card</a><button class="alt" id="story">Save story image</button>
  ${key?`<div class="card"><b>Your wish is live</b><p><small>Save your private link to update it from any phone. When helpers report gifts, check your wallet or bank, then enter the total you really received.</small></p><button class="alt" id="copy">Copy private link</button><input id="got" type="number" min="0" placeholder="Total received so far, in US dollars"><button id="save">Update progress</button><button class="alt" id="del">Remove my wish</button>${w.got>=w.amount&&!w.thanks?`<textarea id="tn" maxlength="300" rows="3" placeholder="Your wish came true! Write a thank-you to your helpers"></textarea><button id="tb">Post thank-you 💌</button>`:''}</div>`:''}
  <p id="m" role="status"></p><button class="alt" id="rep">Report</button><p><a href="#">See all wishes</a></p>`;
  const $=s=>app.querySelector('#'+s);
  const act=async(a,b,ok)=>{try{await api(`wishes/${id}/${a}`,b);if(a==='remove')location.hash='';else if(a==='report')$('m').textContent=ok;else{await wish(id);app.querySelector('#m').textContent=ok}}catch(e){$('m').textContent=e.message}};
  $('cheer').onclick=()=>(party(),act('cheer',{},'Blessing sent'));
  $('rep').onclick=()=>act('report',{},'Reported. Thank you.');
  $('helped').onclick=()=>{$('hf').hidden=!$('hf').hidden};
  $('hs').onclick=async()=>{try{await api('wishes/'+id+'/helped',{name:$('hn').value,amount:$('ha').value});badge(w,$('ha').value,$('hn').value,surl)}catch(e){$('m').textContent=e.message}};
  if(coin)$('pay').onclick=()=>navigator.clipboard.writeText(addr).then(()=>$('m').textContent='Address copied');
  $('story').onclick=()=>poster(w,surl);
  $('cl').onclick=()=>navigator.clipboard.writeText(surl).then(()=>$('m').textContent='Link copied. Paste it anywhere.');
  if(key){
    $('copy').onclick=()=>navigator.clipboard.writeText(url+'/'+key).then(()=>$('m').textContent='Private link copied. Do not share it.');
    $('save').onclick=()=>$('got').value!==''&&act('received',{key,got:$('got').value},'Progress updated');
    $('del').onclick=()=>confirm('Remove this wish?')&&act('remove',{key});
    if($('tb'))$('tb').onclick=()=>act('thanks',{key,note:$('tn').value},'Thank-you posted 💌');
  }
}
function route(){
  const [p,id,key]=location.hash.slice(1).split('/');scrollTo(0,0);routeFx(p);
  Promise.resolve(p==='explore'?explore():p==='timeline'?timeline():p==='kind'?kindWords():p==='chat'?worldChat():p==='santa'?santa():p==='me'?dash():p==='new'?create():p==='cards'?cards(id):p==='c'?viewCard(id):p==='info'?info():p==='w'?wish(id,key):home()).catch(e=>app.innerHTML=`<p>${esc(e.message||'Could not load. Refresh the page.')}</p><a href="#">Back</a>`);
}
onhashchange=route;route();ping();
