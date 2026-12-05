const OWNER_EMAIL='hightidebeautystudio@gmail.com';
const TZ='Africa/Johannesburg', SHEET='Bookings', STEP=30, MAX_DAYS=60, LEAD_MIN=60;
const CAP={nails:1,massage:2};               // how many clients each area can serve at once
const HOURS={0:[480,1200],1:[480,1200],2:[480,1200],3:[480,1260],4:[480,1260],5:[480,1380],6:[480,1380]}; // minutes from midnight, Sun=0
// n=name d=duration(min) r=area u=units used w=start window f=fixed starts
const SERVICES=[
 {
  "n": "Soak Off",
  "d": 30,
  "r": "nails",
  "u": 1
 },
 {
  "n": "Gel Overlays + Soak Off",
  "d": 105,
  "r": "nails",
  "u": 1
 },
 {
  "n": "Gel Overlays",
  "d": 75,
  "r": "nails",
  "u": 1
 },
 {
  "n": "Hands & Toes Gel Overlays",
  "d": 120,
  "r": "nails",
  "u": 1
 },
 {
  "n": "Toes Overlays",
  "d": 45,
  "r": "nails",
  "u": 1
 },
 {
  "n": "Nail Fix (per nail)",
  "d": 30,
  "r": "nails",
  "u": 1
 },
 {
  "n": "Nail Art Basic (per nail)",
  "d": 30,
  "r": "nails",
  "u": 1
 },
 {
  "n": "Nail Art Deluxe",
  "d": 60,
  "r": "nails",
  "u": 1
 },
 {
  "n": "Tips (per nail)",
  "d": 45,
  "r": "nails",
  "u": 1
 },
 {
  "n": "Gents Pedicure",
  "d": 60,
  "r": "nails",
  "u": 1
 },
 {
  "n": "Gents Manicure",
  "d": 45,
  "r": "nails",
  "u": 1
 },
 {
  "n": "Gents Manicure + Pedicure",
  "d": 105,
  "r": "nails",
  "u": 1
 },
 {
  "n": "Ladies Foot Spa (Scrub & Buff)",
  "d": 60,
  "r": "nails",
  "u": 1
 },
 {
  "n": "Full Body",
  "d": 60,
  "r": "massage",
  "u": 1
 },
 {
  "n": "Full Body + Hot Stone",
  "d": 60,
  "r": "massage",
  "u": 1
 },
 {
  "n": "Foot Massage",
  "d": 30,
  "r": "massage",
  "u": 1
 },
 {
  "n": "Neck & Shoulder",
  "d": 30,
  "r": "massage",
  "u": 1
 },
 {
  "n": "Indian Head Massage",
  "d": 30,
  "r": "massage",
  "u": 1
 },
 {
  "n": "Full Body (Couple)",
  "d": 60,
  "r": "massage",
  "u": 2
 },
 {
  "n": "Full Body (Couple) + Hot Stone",
  "d": 60,
  "r": "massage",
  "u": 2
 },
 {
  "n": "Twilight Spa (Couple) · 6PM-11PM",
  "d": 120,
  "r": "massage",
  "u": 2,
  "w": [
   1080,
   1380
  ]
 },
 {
  "n": "Twilight Spa (Couple) + Hot Stone · 6PM-11PM",
  "d": 120,
  "r": "massage",
  "u": 2,
  "w": [
   1080,
   1380
  ]
 },
 {
  "n": "Breaking Dawn Spa (Couple) · 6AM-8AM | 8AM-10AM",
  "d": 120,
  "r": "massage",
  "u": 2,
  "f": [
   360,
   480
  ]
 },
 {
  "n": "Breaking Dawn Spa (Couple) + Hot Stone · 6AM-8AM | 8AM-10AM",
  "d": 120,
  "r": "massage",
  "u": 2,
  "f": [
   360,
   480
  ]
 },
 {
  "n": "Radiance Spa-rty – Variety (10 – 17 yrs)",
  "d": 75,
  "r": "massage",
  "u": 1
 },
 {
  "n": "Mummy & Me – Variety",
  "d": 90,
  "r": "massage",
  "u": 2
 }
];
const HEAD=['ID','Created','Name','Phone','Email','Service','Date','Start','End','Area','Units','Status','Notes'];
const ACTIVE=['pending','approved','blocked'];

function sheet_(){const ss=SpreadsheetApp.getActive();let s=ss.getSheetByName(SHEET);if(!s){s=ss.insertSheet(SHEET);s.appendRow(HEAD);s.setFrozenRows(1);s.getRange('A:M').setNumberFormat('@');}return s}
function setup(){sheet_()}
function rows_(){const v=sheet_().getDataRange().getDisplayValues();v.shift();return v.map((r,i)=>({row:i+2,id:r[0],created:r[1],name:r[2],phone:r[3],email:r[4],service:r[5],date:r[6],start:r[7],end:r[8],res:r[9],units:+r[10],status:r[11],notes:r[12]}))}
const toMin=t=>{const p=t.split(':');return +p[0]*60+ +p[1]};
const toHM=m=>('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);
const json_=o=>ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function fits_(all,date,sv,s){const act=all.filter(r=>r.date===date&&ACTIVE.includes(r.status)&&r.res===sv.r);
 for(let p=s;p<s+sv.d;p+=15){let u=sv.u;act.forEach(r=>{if(toMin(r.start)<=p&&p<toMin(r.end))u+=r.units});if(u>CAP[sv.r])return false}return true}
function slots_(date,name){const sv=SERVICES.find(x=>x.n===name);if(!sv||!/^\d{4}-\d\d-\d\d$/.test(date||''))return[];
 const now=Utilities.formatDate(new Date(),TZ,'yyyy-MM-dd HH:mm'),today=now.slice(0,10),nowMin=toMin(now.slice(11));
 const dd=Math.round((Date.parse(date)-Date.parse(today))/864e5);if(dd<0||dd>MAX_DAYS)return[];
 const o_c=sv.w||HOURS[new Date(date+'T00:00:00Z').getUTCDay()];let st=[];
 if(sv.f)st=sv.f;else for(let s=o_c[0];s+sv.d<=o_c[1];s+=STEP)st.push(s);
 const all=rows_();return st.filter(s=>!(date===today&&s<nowMin+LEAD_MIN)&&fits_(all,date,sv,s)).map(toHM)}

function doGet(e){const p=e.parameter;return json_(p.action==='slots'?{ok:true,slots:slots_(p.date,p.service)}:{ok:true,status:'High Tide booking API'})}
function doPost(e){let b;try{b=JSON.parse(e.postData.contents)}catch(x){return json_({ok:false,error:'bad_request'})}
 const lock=LockService.getScriptLock();lock.waitLock(20000);
 try{return json_(b.action==='book'?book_(b):admin_(b))}catch(x){return json_({ok:false,error:'server'})}finally{lock.releaseLock()}}

function book_(b){const sv=SERVICES.find(x=>x.n===b.service),name=String(b.name||'').trim().slice(0,80),phone=String(b.phone||'').trim().slice(0,30);
 let email=String(b.email||'').trim().slice(0,100);if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))email='';
 if(!sv||!name||!/^[0-9+() \-]{7,}$/.test(phone))return{ok:false,error:'invalid'};
 const t=String(b.time||'');if(slots_(b.date,sv.n).indexOf(t)<0)return{ok:false,error:'slot_taken'};
 const id='HT'+Utilities.getUuid().slice(0,6).toUpperCase(),end=toHM(toMin(t)+sv.d);
 sheet_().appendRow([id,Utilities.formatDate(new Date(),TZ,'yyyy-MM-dd HH:mm'),name,phone,email,sv.n,b.date,t,end,sv.r,sv.u,'pending',String(b.notes||'').slice(0,500)]);
 MailApp.sendEmail(OWNER_EMAIL,'New booking request '+id,name+' ('+phone+')\n'+sv.n+'\n'+b.date+' '+t+'-'+end+'\nNotes: '+(b.notes||'-')+'\n\nApprove or decline in your admin page.');
 if(email)MailApp.sendEmail(email,'We received your High Tide request ('+id+')','Hi '+name+',\n\nWe’ve received your request for '+sv.n+' on '+b.date+' at '+t+'. We’ll confirm it shortly.\n\nHigh Tide Beauty Studio');
 return{ok:true,id:id}}

function admin_(b){if(!b.pin||b.pin!==PropertiesService.getScriptProperties().getProperty('ADMIN_PIN'))return{ok:false,error:'auth'};
 if(b.action==='list'){const t=Utilities.formatDate(new Date(),TZ,'yyyy-MM-dd');
  return{ok:true,rows:rows_().filter(r=>r.date>=t).sort((x,y)=>(x.date+x.start).localeCompare(y.date+y.start))}}
 if(b.action==='status'&&['approved','declined','cancelled'].includes(b.status)){const r=rows_().find(x=>x.id===b.id);if(!r)return{ok:false,error:'not_found'};
  sheet_().getRange(r.row,12).setValue(b.status);
  if(r.email&&r.status!=='blocked')MailApp.sendEmail(r.email,'Your High Tide booking '+r.id+' is '+b.status,'Hi '+r.name+',\n\nYour booking for '+r.service+' on '+r.date+' at '+r.start+' is '+b.status+'.\n\nHigh Tide Beauty Studio · 060 542 1408');
  return{ok:true}}
 if(b.action==='block'&&/^\d{4}-\d\d-\d\d$/.test(b.date)&&/^\d\d:\d\d$/.test(b.start)&&/^\d\d:\d\d$/.test(b.end)){
  (b.res==='all'?['nails','massage']:[b.res]).filter(r=>CAP[r]).forEach(r=>sheet_().appendRow(['BLK'+Utilities.getUuid().slice(0,5).toUpperCase(),Utilities.formatDate(new Date(),TZ,'yyyy-MM-dd HH:mm'),'Blocked','','','BLOCKED ('+r+')',b.date,b.start,b.end,r,CAP[r],'blocked','']));
  return{ok:true}}
 return{ok:false,error:'bad_request'}}
