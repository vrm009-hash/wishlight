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
const card=w=>`<a class="card" href="#w/${w.id}">${w.pic?`<img src="/api/wishes/${w.id}/img" loading="lazy" alt="" style="width:100%;height:150px;object-fit:cover;border-radius:14px;margin-bottom:8px">`:''}<b>${esc(w.title)}</b><br><small>${esc(w.name)}</small>${bar(w)}</a>`;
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
  const TABS=['Almost there','Newest','Most blessed','Came true'];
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
    l=[[...l.filter(w=>!done(w))].sort((x,y)=>pct(y)-pct(x)),[...l].sort((x,y)=>y.created-x.created),[...l].sort((x,y)=>y.cheers-x.cheers),l.filter(done)][tab];
    list.innerHTML=l.slice(0,30).map(card).join('')||'<p>Nothing here yet. Be the first to make a wish.</p>';
  };
  q.oninput=show;
  app.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{tab=+b.dataset.t;app.querySelectorAll('.tab').forEach(x=>x.classList.toggle('alt',x!==b));show()});
  show();
  const open=d.wishes.filter(w=>!done(w));
  box.onclick=()=>{party();location.hash=open.length?'w/'+open[Math.random()*open.length|0].id:'new'};
}
