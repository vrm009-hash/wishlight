const app=document.getElementById('app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const keys={get(id){try{return localStorage.getItem('k'+id)}catch{return null}},set(id,k){try{localStorage.setItem('k'+id,k)}catch{}}};
for(let i=0;i<25;i++){const s=document.createElement('span');s.className='snow';s.textContent='❄';s.style.cssText=`left:${Math.random()*100}%;font-size:${8+Math.random()*12}px;animation-duration:${8+Math.random()*10}s;animation-delay:-${Math.random()*18}s`;document.body.append(s)}
let live={now:0,today:0};
const renderLive=()=>{const e=document.getElementById('live');if(e&&live.now)e.innerHTML=`<span class="dot"></span>${live.now} ${live.now==1?'person is':'people are'} here now · ${live.today} visitor${live.today==1?'':'s'} today`};
let vid;try{vid=sessionStorage.vid||(sessionStorage.vid=Math.random().toString(36).slice(2,12)+Date.now().toString(36))}catch{vid=Math.random().toString(36).slice(2,14)}
async function ping(){try{live=await api('ping',{id:vid});renderLive()}catch{}}
setInterval(()=>document.visibilityState==='visible'&&ping(),90000);
async function shrink(file){
  const bm=await createImageBitmap(file);let max=800,qy=.72;
  for(let i=0;i<5;i++){
    const r=Math.min(1,max/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*r);c.height=Math.round(bm.height*r);
    c.getContext('2d').drawImage(bm,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',qy);
    if(u.length<200000)return u;max*=.8;qy-=.08;
  }
  throw Error('That photo is too large. Try another one.');
}
async function api(path,body){
  const r=await fetch('/api/'+path,body&&{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  const d=await r.json();if(!r.ok)throw Error(d.error);return d;
}
const pct=w=>Math.min(100,Math.round(w.got/w.amount*100));
const bar=w=>`<div class="bar"><i style="width:${pct(w)}%"></i></div><small>$${w.got} of $${w.amount}${pct(w)>=100?' · Wish granted 🎉':''}</small>`;
document.head.append(Object.assign(document.createElement('style'),{textContent:`.wc{padding:0;overflow:hidden;text-decoration:none;color:inherit}.wc>*:not(.cv){margin-left:18px;margin-right:18px}.cv{height:210px;background:linear-gradient(135deg,#e0314f,#ffb84d,#2fae7a) center/cover;position:relative;display:flex;align-items:center;justify-content:center;font-size:76px;margin-bottom:12px}.fb{position:absolute;top:12px;right:12px;background:#f2b541;color:#2a1a00;border-radius:99px;padding:5px 12px;font-size:12px}.pl{position:absolute;bottom:12px;left:12px;background:#000a;color:#fff;border-radius:99px;padding:4px 12px;font-style:normal;font-size:14px}.who{display:flex;align-items:center;gap:10px}.av{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#ff6b81,#ffd27a);color:#2a1a00;display:flex;align-items:center;justify-content:center;font-weight:700}.wc h3{font-family:Fraunces,Georgia,serif;margin:8px 18px 4px}.wc p{margin:2px 18px}.go{display:block;text-align:center;margin:12px 18px 18px}`}));
document.addEventListener('change',e=>{if(e.target.id!=='photo')return;let p=document.getElementById('pv');if(!p){p=document.createElement('img');p.id='pv';p.alt='Photo preview';p.style.cssText='width:100%;max-height:220px;object-fit:cover;border-radius:16px;margin:8px 0';e.target.parentElement.append(p)}const f=e.target.files[0];p.src=f?URL.createObjectURL(f):''});
const card=w=>{const dn=w.got>=w.amount,cov=w.pic?`/api/wishes/${w.id}/img`:w.video?`https://img.youtube.com/vi/${esc(w.video)}/hqdefault.jpg`:'';
  return `<a class="card wc" href="#w/${w.id}"><div class="cv" style="${cov?`background-image:url('${cov}')`:''}">${cov?'':'🎁'}${w.video?'<i class="pl">▶ Video</i>':''}${dn?'<b class="fb">FULFILLED 🎉</b>':''}</div><div class="who"><span class="av">${esc((w.name||'?')[0].toUpperCase())}</span><b>${esc(w.name)}</b></div><h3>${esc(w.title)}</h3><p>Wishing for <b>$${w.amount}</b></p>${bar(w)}<span class="btn go">View wish →</span></a>`};
function party(){for(let i=0;i<60;i++){const s=document.createElement('i');s.className='pop';s.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360} 90% 65%);animation-delay:${Math.random()*.6}s`;document.body.append(s);setTimeout(()=>s.remove(),3500)}}
function tree(list){
  let n=0,h='<div class="star">★</div>';
  [3,5,7,9,11,13].forEach((count,row)=>{for(let k=0;k<count;k++,n++){
    const w=list[n],a=k*360/count+row*23,c=['#e0314f','#f2b541','#2fae7a','#4d8dff'][n%4];
    h+=`<span style="top:${60+row*56}px;transform:rotateY(${a}deg) translateZ(${28+row*20}px) rotateY(${-a}deg)"><button class="orb" style="--c:${w?c:'#56708f'}" aria-label="${w?esc(w.title):'Add your wish'}" title="${w?esc(w.title):'Add your wish'}" onclick="location.hash='${w?'w/'+w.id:'new'}'"></button></span>`;
  }});
  return `<div class="scene"><div class="tree">${h}</div></div><p><small>Bright ornaments are real wishes. Tap one to open it.</small></p>`;
}
async function home(){
  const d=await api('wishes');
  const days=Math.ceil((new Date(2026,11,25)-new Date())/864e5);
  const TABS=['Easy to grant','Under $25','Newest','Most blessed','Came true'];
  const done=w=>w.got>=w.amount;
  app.innerHTML=`<p>${days>0?days+(days>1?' days':' day')+' until Christmas':'The season of wishes is open'}</p><p id="live"></p>
  <h1>Every gift box holds a real wish</h1><p>Open one. You might be the person who makes it happen.</p>
  ${tree(d.wishes)}<button id="box">🎁 Surprise me</button><a class="btn" href="#new">Make my wish</a><a class="btn alt" href="#cards">💌 Send a card</a>
  <input id="q" type="search" placeholder="Search wishes or names" aria-label="Search wishes" style="margin-top:20px">
  <div>${TABS.map((t,i)=>`<button class="tab ${i?'alt':''}" data-t="${i}">${t}</button>`).join('')}</div><div id="list"></div>
  <h2>The Wishlight community</h2>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${[[d.total,'wishes','#ff6b81'],[d.granted,'came true','#4fd1a1'],[d.blessings,'blessings','#ffd27a']].map(([n,l,c])=>`<div class="card" style="text-align:center;margin:0;border-top:5px solid ${c}"><h2 style="margin:0">${n}</h2><small>${l}</small></div>`).join('')}</div>
  <h2>How it works</h2>
  ${[['1','Make your wish','Add what you wish for and how people can help. No account needed.'],['2','Share it','Send your link on WhatsApp, X, Telegram or save the story image.'],['3','Receive help','Gifts go straight to you. Update your progress and watch the bar fill.']].map(([n,t,x],i)=>`<div class="card" style="border-left:6px solid ${['#ff6b81','#ffd27a','#4fd1a1'][i]}"><b>${n}. ${t}</b><br>${x}</div>`).join('')}
  <h2>Ways to help</h2><p>Bitcoin, Ethereum, USDT, USDC, BNB, XRP, Solana, UPI, PayPal and more. Every wish shows how its owner prefers to be helped.</p>`;
  renderLive();
  let tab=0;
  const show=()=>{
    const t=q.value.trim().toLowerCase();
    let l=d.wishes.filter(w=>!t||(w.title+' '+w.name).toLowerCase().includes(t));
    const rem=w=>w.amount-w.got-(w.pic?10:0);l=[[...l.filter(w=>!done(w))].sort((x,y)=>rem(x)-rem(y)),l.filter(w=>!done(w)&&w.amount-w.got<=25).sort((x,y)=>y.created-x.created),[...l].sort((x,y)=>y.created-x.created),[...l].sort((x,y)=>y.cheers-x.cheers),l.filter(done)][tab];
    list.innerHTML=l.slice(0,30).map(card).join('')||'<p>Nothing here yet. Be the first to make a wish.</p>';
  };
  q.oninput=show;
  app.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{tab=+b.dataset.t;app.querySelectorAll('.tab').forEach(x=>x.classList.toggle('alt',x!==b));show()});
  show();
  const open=d.wishes.filter(w=>!done(w));
  box.onclick=()=>{party();location.hash=open.length?'w/'+open[Math.random()*open.length|0].id:'new'};
}
