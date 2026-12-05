(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const h=$('.hdr'),bar=$('.progress span');
const sc=()=>{const y=scrollY;h.classList.toggle('scrolled',y>40);bar.style.width=(y/(document.documentElement.scrollHeight-innerHeight||1)*100)+'%'};addEventListener('scroll',sc,{passive:true});sc();
const nav=$('.nav'),bg=$('.burger');const tg=o=>{nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''};
bg.onclick=()=>tg(!nav.classList.contains('open'));$('.x').onclick=()=>tg(false);$$('.nav a').forEach(a=>a.onclick=()=>tg(false));addEventListener('keydown',e=>e.key==='Escape'&&tg(false));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -50px'});
$$('.rv').forEach(e=>io.observe(e));$$('.it').forEach((e,i)=>{e.style.transitionDelay=(i%2)*90+'ms';io.observe(e)});
/* open now + today */
const H={0:[8,20],1:[8,20],2:[8,20],3:[8,21],4:[8,21],5:[8,23],6:[8,23]};
const p=new Intl.DateTimeFormat('en-US',{timeZone:'Africa/Johannesburg',weekday:'short',hour:'numeric',hour12:false}).formatToParts(new Date());
const wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.find(x=>x.type==='weekday').value),hr=+p.find(x=>x.type==='hour').value%24;
const o=$('.open');if(o){const [a,b]=H[wd],y=hr>=a&&hr<b;o.classList.toggle('yes',y);o.lastChild.textContent=y?'Open now · until '+(b>12?b-12:b)+'pm':'Closed · opens 8am'}
$$('.hrs li').forEach(li=>{if(li.dataset.d.split(',').includes(String(wd)))li.classList.add('today')});
/* bubbles */
const hb=$('.hero');if(hb)for(let i=0;i<14;i++){const b=document.createElement('i');b.className='bubble';const s=8+Math.random()*34;b.style.cssText=`width:${s}px;height:${s}px;left:${Math.random()*100}%;animation-duration:${9+Math.random()*12}s;animation-delay:${-Math.random()*14}s`;hb.prepend(b)}
/* carousel */
const c=$('.car');if(c){const t=$('.trk',c),s=[...t.children],d=$('.dots',c);const ix=()=>Math.round(t.scrollLeft/t.clientWidth),go=i=>t.scrollTo({left:i*t.clientWidth});
const ds=s.map((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Slide '+(i+1));b.onclick=()=>go(i);d.append(b);return b});
const up=()=>ds.forEach((b,i)=>b.classList.toggle('on',i===ix()));let k;t.addEventListener('scroll',()=>{clearTimeout(k);k=setTimeout(up,70)},{passive:true});up();
$('.p',c).onclick=()=>go(Math.max(0,ix()-1));$('.n',c).onclick=()=>go(Math.min(s.length-1,ix()+1));
let a=setInterval(()=>go((ix()+1)%s.length),5200);c.onmouseenter=()=>clearInterval(a);c.onmouseleave=()=>a=setInterval(()=>go((ix()+1)%s.length),5200);c.ontouchstart=()=>clearInterval(a)}
/* menu filter */
$$('.chip').forEach(ch=>ch.onclick=()=>{$$('.chip').forEach(x=>x.classList.toggle('on',x===ch));const f=ch.dataset.f;$$('.it').forEach(i=>i.classList.toggle('hide',f!=='all'&&i.dataset.c!==f))});
/* booking */
const f=$('#bk');if(f){const API=window.HT_API,dt=$('#date'),sv=$('#service'),box=$('#slots'),tm=$('#time'),go=$('#go'),er=$('#err');
const ymd=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Johannesburg'}).format(d);dt.min=ymd(new Date());dt.max=ymd(new Date(Date.now()+60*864e5));
const q=new URLSearchParams(location.search).get('service');if(q)sv.value=q;
const msg=t=>box.innerHTML=`<p class="lead">${t}</p>`;
const load=async()=>{tm.value='';go.disabled=true;er.hidden=true;if(!API){msg('Pick a date and we’ll send your request on WhatsApp.');go.disabled=false;return}
if(!sv.value||!dt.value)return msg('Choose a treatment and date to see available times.');msg('Checking availability…');
try{const r=await(await fetch(`${API}?action=slots&service=${encodeURIComponent(sv.value)}&date=${dt.value}`)).json();
box.innerHTML=r.slots&&r.slots.length?r.slots.map(s=>`<button type="button" class="chip">${s}</button>`).join(''):'<p class="lead">No times left on this day. Please try another date.</p>'}catch(e){msg('Couldn’t load times. Please try again.')}};
box.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;[...box.children].forEach(x=>x.classList.toggle('on',x===b));tm.value=b.textContent;go.disabled=false};
sv.onchange=dt.onchange=load;load();
f.onsubmit=async e=>{e.preventDefault();const v=id=>$('#'+id).value.trim();
if(!API){open('https://wa.me/27605421408?text='+encodeURIComponent(`Hi High Tide! Booking request:\nName: ${v('name')}\nService: ${v('service')}\nDate: ${v('date')}\nPhone: ${v('phone')}\nNotes: ${v('notes')||'-'}`),'_blank');return}
if(!tm.value)return;go.disabled=true;go.textContent='Sending…';er.hidden=true;
try{const r=await(await fetch(API,{method:'POST',body:JSON.stringify({action:'book',name:v('name'),phone:v('phone'),email:v('email'),service:v('service'),date:v('date'),time:tm.value,notes:v('notes')})})).json();
if(r.ok){f.style.display='none';const d=$('#done');d.hidden=false;d.style.display='grid';$('#ref').textContent=r.id;$('#wa').href='https://wa.me/27605421408?text='+encodeURIComponent(`Hi High Tide! I just requested booking ${r.id} for ${v('service')} on ${v('date')} at ${tm.value}.`)}
else{er.textContent=r.error==='slot_taken'?'Sorry, that time was just taken. Please choose another.':'Something went wrong. Please check your details and try again.';er.hidden=false;go.textContent='Request this time';load()}}
catch(x){er.textContent='Connection problem. Please try again.';er.hidden=false;go.disabled=false;go.textContent='Request this time'}}}})();
