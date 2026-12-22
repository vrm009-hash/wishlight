function create(){
  app.innerHTML=`<h2>Make your wish</h2><p>Small wishes come true more easily.</p><form id="f">
  <input name="name" placeholder="Your first name" maxlength="30" required>
  <input name="title" placeholder="I wish for… (school bag, cake, books)" maxlength="80" required>
  <textarea name="story" placeholder="Why would it make you happy?" maxlength="400" rows="3"></textarea>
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
  c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='my-wish.png';a.click()});
}
async function wish(id,key){
  if(key)keys.set(id,key);key=key||keys.get(id);
  const {wish:w}=await api('wishes/'+id);
  const url=location.origin+'/#w/'+id,text=`Open my Christmas wish 🎁 ${w.title}`;
  const [net,addr]=w.upi.split('|');
  const coin=!!addr;
  const upi=w.upi.includes('@')&&`upi://pay?pa=${encodeURIComponent(w.upi)}&pn=${encodeURIComponent(w.name)}&cu=INR`;
  app.innerHTML=`<div class="card">${w.pic?`<img src="/api/wishes/${w.id}/img" alt="Photo for this wish" style="width:100%;border-radius:16px;margin-bottom:12px">`:''}${w.video?`<iframe src="https://www.youtube-nocookie.com/embed/${esc(w.video)}" title="Video for this wish" loading="lazy" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;border-radius:16px;margin-bottom:12px"></iframe>`:''}<h2>${esc(w.title)}</h2><p>${esc(w.name)}</p><p>${esc(w.story)}</p>${bar(w)}
  ${upi?`<p><a class="btn" href="${esc(upi)}">Send a gift by UPI</a><br><small>UPI ID: ${esc(w.upi)}</small></p>`:''}
  ${coin?`<p><b>Send crypto: ${net}</b><br><small>${esc(addr)}</small><br><button id="pay">Copy wallet address</button><br><small>Crypto payments cannot be reversed. Check the coin, network and address.</small></p>`:''}
  ${w.link?`<p><a class="btn" href="${esc(w.link)}" target="_blank" rel="noopener nofollow">Help through their link</a></p>`:''}
  <button class="alt" id="cheer">❤️ Send a blessing (${w.cheers})</button>
  <p><small>Wishes are not verified. We never touch money. Give only what you can afford to lose.</small></p></div>
  <a class="btn" href="https://wa.me/?text=${encodeURIComponent(text+' '+url)}">Share on WhatsApp</a><a class="btn alt" href="#cards/${encodeURIComponent(w.name)}">💌 Send them a card</a><button class="alt" id="story">Save story image</button>
  ${key?`<div class="card"><b>Your wish is live</b><p><small>Save your private link to update it from any phone.</small></p><button class="alt" id="copy">Copy private link</button><input id="got" type="number" min="0" placeholder="Total received so far, in US dollars"><button id="save">Update progress</button><button class="alt" id="del">Remove my wish</button></div>`:''}
  <p id="m" role="status"></p><button class="alt" id="rep">Report</button><p><a href="#">See all wishes</a></p>`;
  const $=s=>app.querySelector('#'+s);
  const act=async(a,b,ok)=>{try{await api(`wishes/${id}/${a}`,b);if(a==='remove')location.hash='';else if(a==='report')$('m').textContent=ok;else{await wish(id);app.querySelector('#m').textContent=ok}}catch(e){$('m').textContent=e.message}};
  $('cheer').onclick=()=>(party(),act('cheer',{},'Blessing sent'));
  $('rep').onclick=()=>act('report',{},'Reported. Thank you.');
  if(coin)$('pay').onclick=()=>navigator.clipboard.writeText(addr).then(()=>$('m').textContent='Address copied');
  $('story').onclick=()=>poster(w,url);
  if(key){
    $('copy').onclick=()=>navigator.clipboard.writeText(url+'/'+key).then(()=>$('m').textContent='Private link copied. Do not share it.');
    $('save').onclick=()=>$('got').value!==''&&act('received',{key,got:$('got').value},'Progress updated');
    $('del').onclick=()=>confirm('Remove this wish?')&&act('remove',{key});
  }
}
function route(){
  const [p,id,key]=location.hash.slice(1).split('/');scrollTo(0,0);
  Promise.resolve(p==='new'?create():p==='cards'?cards(id):p==='c'?viewCard(id):p==='info'?info():p==='w'?wish(id,key):home()).catch(e=>app.innerHTML=`<p>${esc(e.message||'Could not load. Refresh the page.')}</p><a href="#">Back</a>`);
}
onhashchange=route;route();ping();
