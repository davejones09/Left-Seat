/* Left Seat – Multiplayer für die Inhaber-Airline und Cloud-Spielstand.
   Claude-Version: Datenbank von Claude. Web-Version: Supabase mit Konto (sb.js). */
const ROLES={owner:{n:'Inhaber',p:'*'},co:{n:'Mitinhaber',p:['fleet','net','staff','fin','company']},fleet:{n:'Flottenchef',p:['fleet','staff']},net:{n:'Netzplaner',p:['net']},pilot:{n:'Pilot',p:[]}};
const SHARED=['events','deals','comp','extra','ctype','air','hub','diff','model','money','loan','fleet','crews','routes','led','rs','feed','claims','rep','market','lastSim','lastDay','seq','fnc','members','ovr','planRev','rel','relInit','graceUntil','mxp','autoRel','series','serInit','openCut','fnFix','compFix','jsb','logoId','priv','wkF','allyGoal','mk','pmOut','pmDone','crewx','ros','logo','kiAg','bsa','bsaOff','rkFix','hubs','crewsH','mpos','hzK','payCfg','hrs','wal','ccWk','ccFix2','ccGr2','ccFix3','bsaFix1','ordGr1','bkx','rbk','hdeal','hopt','dly','sbspFix','ccFix4','tailCut'];
const MPX={tried:false,db:null,user:null,uid:null,ok:false,aid:null,rev:0,writing:false,dirty:false,last:'',members:{},unsub:[],lock:false,ptr:null,meAt:0,meLast:'',ro:false,loaded:false,web:false};
const nid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const isMP=()=>!!(O&&O.mpAid);
const myRole=()=>isMP()?((O.members||{})[MPX.uid]||{}).role||'pilot':'owner';
function oc(p){const r=ROLES[myRole()]||ROLES.pilot;return r.p==='*'||r.p.includes(p)}
const needP=p=>{if(oc(p))return true;toast(`Dafür fehlt dir die Berechtigung (Rolle: ${ROLES[myRole()].n}).`);return false};
const pickShared=()=>{const s={};SHARED.forEach(k=>s[k]=O[k]);return s};
const online=m=>m&&m.lastSeen&&now()-m.lastSeen<5*MIN;
const mName=uid=>((O.members||{})[uid]||{}).pilot||((MPX.members[uid]||{}).pilot)||'Kollege';
async function mpInit(){try{await mpInit2()}finally{MPX.tried=true;if(!MPX.ok)CS.ready=true;if(!SH.mode||SH.mode==='own')render()}}
async function mpInit2(){try{let c=window.claude;if(!c||!c.use){if(typeof LSB==='undefined')return;MPX.web=true;if(!await sbSession())return;c=LSB}const[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;
 MPX.db=db;MPX.user=user;MPX.uid=await user.id();if(!MPX.uid)return;MPX.ok=true;await csLoad();
 try{const p=await db.doc('data/users/'+MPX.uid+'/profile').get();MPX.ptr=p.exists?(p.data().aid||null):null}catch(e){}
 if(isMP())mpConnect(O.mpAid);else if(O&&MPX.uid&&oToMe([MPX.uid],false))sv(K.own,O)}catch(e){}}
function mpConnect(aid){MPX.unsub.forEach(u=>u());MPX.unsub=[];MPX.aid=aid;MPX.loaded=false;const db=MPX.db;
 const t=setTimeout(()=>{if(!MPX.loaded)toast('Die Online-Airline ist gerade nicht erreichbar. Es wird weiter versucht.')},10000);
 MPX.unsub.push(db.doc('airlines/'+aid).onSnapshot(s=>{if(!s.metadata.fromCache){clearTimeout(t);MPX.loaded=true}if(!s.exists){if(MPX.web&&!s.metadata.fromCache&&O&&O.mpAid===aid&&MPX.rev===0)mpDetach();return}const d=s.data();
  if(d.rev>MPX.rev&&!(s.metadata.hasPendingWrites)){const mine=JSON.stringify(pickShared())!==MPX.last;mpMerge(d);foCheck();sv(K.own,O);if(mine)mpPush();softRender()}},e=>{clearTimeout(t);if(e.code==='revoked')MPX.ok=false}));
 MPX.unsub.push(db.collection('airlines/'+aid+'/members').onSnapshot(q=>{const m={};q.docs.forEach(d=>m[d.id]=d.data());MPX.members=m;const h=$('#crewon');if(h)h.textContent=onlineTxt()},()=>{}))}
function softRender(){if(SH.mode!=='own')return;if(inputBusy()||editing()){clearTimeout(softRender.t);softRender.t=setTimeout(softRender,5000);return}if($('[data-f=deb]'))return;render()}
/* Online-Stand übernehmen, eigene noch nicht gesendete Änderungen behalten.
   Pro Bereich: nur einer hat geändert → dessen Stand; beide → Zahlen addieren die Differenzen, Listen/Objekte je Eintrag, sonst gewinnt der Online-Stand. */
function mpMerge(d){const rem=JSON.parse(JSON.stringify(d.state||{}));let base={};try{base=MPX.last?JSON.parse(MPX.last):{}}catch(e){}const loc=pickShared();const J2=v=>JSON.stringify(v);
 const m1=(b,l,r)=>{if(r===undefined)return l;const sb=J2(b),sl=J2(l),sr=J2(r);if(sl===sb||sl===sr)return r;if(sr===sb)return l;
  if(typeof b==='number'&&typeof l==='number'&&typeof r==='number')return r+(l-b);return r};
 SHARED.forEach(k=>{const b=base[k],l=loc[k],r=rem[k];if(r===undefined)return;
  if(b&&l&&r&&typeof b==='object'&&typeof l==='object'&&typeof r==='object'&&!Array.isArray(b)&&!Array.isArray(l)&&!Array.isArray(r)&&J2(l)!==J2(b)&&J2(r)!==J2(b)){
   const o={};new Set([...Object.keys(l),...Object.keys(r)]).forEach(x=>{const v=(x in r)?m1(b[x],l[x],r[x]):(x in b?undefined:l[x]);if(v!==undefined)o[x]=v});O[k]=o}
  else if(Array.isArray(b)&&Array.isArray(l)&&Array.isArray(r)&&J2(l)!==J2(b)&&J2(r)!==J2(b))O[k]=mergeArr(b,l,r,m1);
  else O[k]=m1(b,l,r)});
 MPX.rev=d.rev;MPX.last=J2(Object.fromEntries(SHARED.map(k=>[k,rem[k]])))}
/* Listen: Einträge mit id einzeln abgleichen (neue von beiden Seiten bleiben), sonst neue eigene Einträge an den Online-Stand anhängen */
function mergeArr(b,l,r,m1){const J2=v=>JSON.stringify(v),hasId=a=>a.every(x=>x&&typeof x==='object'&&x.id!=null);
 if(hasId(b)&&hasId(l)&&hasId(r)){const B=new Map(b.map(x=>[x.id,x])),L=new Map(l.map(x=>[x.id,x])),R=new Map(r.map(x=>[x.id,x])),out=[];
  r.forEach(x=>{if(L.has(x.id))out.push(m1(B.get(x.id),L.get(x.id),x));else if(!B.has(x.id)||J2(B.get(x.id))!==J2(x))out.push(x)});
  l.forEach(x=>{if(!R.has(x.id)&&!B.has(x.id))out.push(x)});return out}
 const seenB=new Set(b.map(J2)),seenR=new Set(r.map(J2)),add=l.filter(x=>!seenB.has(J2(x))&&!seenR.has(J2(x)));return add.length?add.concat(r):r}
async function mpPush(){if(!isMP()||!MPX.ok||MPX.aid!==O.mpAid||!MPX.loaded)return;const cur=JSON.stringify(pickShared());if(cur===MPX.last)return;MPX.dirty=true;if(MPX.writing)return;let tries=0;
 while(MPX.dirty){MPX.dirty=false;MPX.writing=true;const body=JSON.stringify(pickShared());const rev=MPX.rev+1;
  try{await MPX.db.doc('airlines/'+O.mpAid).set({state:JSON.parse(body),rev,by:MPX.uid,at:now()});MPX.rev=rev;MPX.last=body}
  catch(e){MPX.writing=false;if(e&&e.code==='aborted'&&e.remote&&++tries<6){mpMerge(e.remote);foCheck();sv(K.own,O);MPX.dirty=true;continue}if(e&&e.code==='invalid_argument'&&!MPX.ro){MPX.ro=true;toast(MPX.web?'Speichern in der Online-Airline wurde abgelehnt. Bist du noch Mitglied?':'Du hast keine Schreibrechte. Der Inhaber muss dich beim Teilen als Editor einladen.')}else if(e&&e.code==='quota_exceeded')toast('Der Online-Speicher ist voll.');return}
  MPX.writing=false}}
async function mpMe(force){if(!isMP()||!MPX.ok)return;const c=O.active&&O.claims[O.active];const body={pilot:O.pilot,xp:O.xp,loc:O.loc,flying:c&&c.st!=='rel'&&c.st!=='done'?{fn:FNO(c.x),f:c.x.f,t:c.x.t,st:c.st}:null};
 const s=JSON.stringify(body);if(!force&&s===MPX.meLast&&now()-MPX.meAt<2*MIN)return;MPX.meLast=s;MPX.meAt=now();try{await MPX.db.doc(`airlines/${O.mpAid}/members/${MPX.uid}`).set(Object.assign(body,{lastSeen:now()}))}catch(e){}}
async function mpTick(){if(!isMP()||!MPX.ok||!MPX.loaded)return;mpMe();
 try{const r=await MPX.db.doc(`airlines/${O.mpAid}/locks/sim`).acquire({holder:MPX.uid,ttlMs:90000});MPX.lock=!!r.acquired}catch(e){MPX.lock=false}
 if(MPX.lock&&oSim()){saveAll();softRender()}}
const CODEC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const NEEDLOGIN=()=>MPX.web?'Melde dich dafür zuerst an.':'Multiplayer geht nur in der Claude-Version.';
async function mpGoOnline(){if(!MPX.ok)return toast(NEEDLOGIN());if(isMP())return;
 const aid=Array.from({length:6},()=>CODEC[ri(0,CODEC.length-1)]).join('');if(O.crewx&&O.crewx.me){O.crewx[MPX.uid]=O.crewx.me;delete O.crewx.me}if(O.ros)O.ros.duties.forEach(d=>{if(d.uid==='me')d.uid=MPX.uid});O.mpAid=aid;O.members={[MPX.uid]:{role:'owner',pilot:O.pilot,joined:now()}};MPX.rev=0;MPX.last='';
 try{await MPX.db.doc('airlines/'+aid).set({state:pickShared(),rev:1,by:MPX.uid,at:now()});MPX.rev=1;MPX.last=JSON.stringify(pickShared());await MPX.db.doc('data/users/'+MPX.uid+'/profile').set({aid})}
 catch(e){O.mpAid=null;return toast('Online stellen hat nicht geklappt. Versuch es gleich nochmal.')}
 sv(K.own,O);mpConnect(aid);mpMe(1);render();toast(`Deine Airline ist online. Einladungscode: ${aid}`)}
async function mpJoin(code,pilot){if(!MPX.ok)return toast(NEEDLOGIN());code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==6)return toast('Der Code hat 6 Zeichen.');
 let s;try{s=await MPX.db.doc('airlines/'+code).get()}catch(e){return toast('Gerade nicht erreichbar. Versuch es gleich nochmal.')}if(!s.exists)return toast('Keine Airline mit diesem Code gefunden.');
 const d=s.data();O=oFresh();SHARED.forEach(k=>{if(d.state[k]!==undefined)O[k]=JSON.parse(JSON.stringify(d.state[k]))});O.pilot=pilot||'Kollege';O.loc=O.hub;O.mpAid=code;O.tab='dash';MPX.rev=d.rev;MPX.last='';
 O.members=O.members||{};const me=O.members[MPX.uid];if(!me)O.members[MPX.uid]={role:'pilot',pilot:O.pilot,joined:now()};else{me.pilot=O.pilot}
 SH.mode='own';sv(K.own,O);sv(K.sh,SH);try{await MPX.db.doc('data/users/'+MPX.uid+'/profile').set({aid:code})}catch(e){}if(!me)feed(now(),`${O.pilot} ist der Airline beigetreten.`);try{await MPX.db.doc('airlines/'+code).set({state:pickShared(),rev:d.rev+1,by:MPX.uid,at:now()});MPX.rev=d.rev+1;MPX.last=JSON.stringify(pickShared())}catch(e){if(e&&e.code==='invalid_argument')toast(MPX.web?'Beitreten wurde abgelehnt. Versuch es nochmal.':'Du hast keine Schreibrechte. Der Inhaber muss dich beim Teilen als Editor einladen.')}
 sv(K.own,O);mpConnect(code);mpMe(1);render();toast(`Willkommen bei ${O.air.n}!`)}
async function mpLeave(){if(!isMP())return;if(myRole()==='owner')return toast('Als Inhaber kannst du die Airline nicht verlassen.');delete O.members[MPX.uid];feed(now(),`${O.pilot} hat die Airline verlassen.`);await mpPush();
 try{await MPX.db.doc('data/users/'+MPX.uid+'/profile').delete()}catch(e){}MPX.unsub.forEach(u=>u());MPX.unsub=[];MPX.aid=null;O=null;try{localStorage.removeItem(K.own)}catch(e){}SH.mode=null;saveAll();render()}
function mpRole(uid,role){if(myRole()!=='owner')return toast('Nur der Inhaber vergibt Rollen.');if(!O.members[uid]||!ROLES[role]||role==='owner')return;O.members[uid].role=role;saveAll();render()}
/* Mitfliegen als First Officer */
function oJoinFO(id){const c=O.claims[id];if(!c||c.st==='rel'||c.st==='done')return;if(O.active)return toast('Du hast schon einen Flug.');if(O.trip)return toast('Du bist auf Reise.');if(c.x.f!==myLoc())return toast(`Du bist in ${A[myLoc()].c}. Mitfliegen geht nur ab deinem Standort.`);c.crew=c.crew||[];if(!c.crew.some(m=>m.uid===MPX.uid))c.crew.push({uid:MPX.uid,pilot:O.pilot});O.active=id;O.last=null;O.tab='flight';saveAll();render();scrollTo(0,0)}
function foCheck(){if(!O.active)return;const c=O.claims[O.active];if(!c||c.by===MPX.uid)return;const fo=(c.crew||[]).some(m=>m.uid===MPX.uid);if(!fo){O.active=null;return}
 if(c.st==='done'&&c.res){hrsAdd(MPX.uid,monthKey(c.off||now()),(c.res.block||0)/60);O.log.unshift({at:c.off||now(),fn:FNO(c.x)+' (FO)',f:c.x.f,t:c.x.t,ac:c.res.ac,c:'Mit '+mName(c.by),bm:c.res.block,fpm:c.res.fpm,sc:c.res.sc,pay:0});O.xp+=Math.round(c.res.block/60*20);O.loc=c.x.t;O.active=null;O.note=`Flug ${O.air.icao}${c.x.fn} mit ${mName(c.by)} gelandet. Bewertung ${c.res.sc}, steht in deinem Logbuch.`}
 else if(c.st==='rel'){O.active=null;O.note=`${mName(c.by)} hat ${O.air.icao}${c.x.fn} an die Firmen-Crew abgegeben.`}}
function onlineTxt(){if(!isMP())return'';const ids=Object.keys(O.members||{}),on=ids.filter(u=>u===MPX.uid||online(MPX.members[u])).length;return `${on} von ${ids.length} online`}
function vCrewBox(){if(!isMP())return'';const ids=Object.keys(O.members||{});
 return `<h2 style="margin-top:24px">Crew der Airline <small class="small" id="crewon">${onlineTxt()}</small></h2><table><tbody>${ids.map(u=>{const m=O.members[u],p=MPX.members[u]||{},f=p.flying;
 return `<tr><td><b>${esc(m.pilot||'Kollege')}</b>${u===MPX.uid?' <span class="small">(du)</span>':''}<br><span class="small">${ROLES[m.role]?ROLES[m.role].n:'Pilot'}${hubsAll().length>1?' · Heimat '+homeOf(u):''}</span></td><td>${u===MPX.uid||online(p)?'<b class="pos">online</b>':'<span class="small">offline</span>'}</td><td>${f?`<b>${esc(f.fn)}</b> ${esc(f.f)} → ${esc(f.t)}<br><span class="small">${f.st==='air'?'unterwegs':f.st==='deb'?'gelandet':'im Briefing'}</span>`:`<span class="small">${posTxt(u)}</span>`}</td><td>${canBookFor()&&!f?`<button data-a="trvfor" data-id="${esc(u)}">${u===MPX.uid?'Reise planen':'Reise buchen'}</button>`:''}</td></tr>`}).join('')}</tbody></table>`}
function vMP(){if(!MPX.ok)return `<section class="card" style="margin-top:24px"><h3>Multiplayer</h3>${MPX.web?`<p class="small">Für eine gemeinsame Airline brauchst du ein kostenloses Konto. Damit wird auch dein Spielstand online gesichert.</p>${vLogin()}`:'<p class="small">Gemeinsam spielen geht nur in der Claude-Version von Left Seat, weil dort die gemeinsame Datenbank läuft.</p>'}</section>`;
 if(!isMP())return `<section class="card" style="margin-top:24px"><h3>Multiplayer</h3><p>Stell deine Airline online, dann bekommst du einen Einladungscode für deinen Bruder oder Freunde.</p><div class="btns"><button class="pri" data-a="mponline"${myRole()!=='owner'?' disabled':''}>Airline online stellen</button></div></section>`;
 const ids=Object.keys(O.members||{}),own=myRole()==='owner';
 return `<section class="card" style="margin-top:24px"><h3>Multiplayer</h3><p>Einladungscode: <b class="code">${esc(O.mpAid)}</b> <button data-a="mpcopy">Kopieren</button></p>
 <p class="small">${MPX.web?'So kommt jemand dazu: Er öffnet Left Seat, meldet sich mit seinem eigenen Konto an, wählt „Airline · Inhaber“ und tritt mit dem Code bei.':'So kommt jemand dazu: 1. Teile Left Seat auf der App-Seite mit ihm und gib ihm die Stufe <b>Editor</b>, sonst kann er nichts ändern. 2. Er öffnet die App, wählt „Airline · Inhaber“ und tritt mit dem Code bei.'}</p>
 <table><thead><tr><th>Mitglied</th><th>Rolle</th><th></th></tr></thead><tbody>${ids.map(u=>{const m=O.members[u];return `<tr><td><b>${esc(m.pilot||'Kollege')}</b>${u===MPX.uid?' (du)':''}</td><td>${own&&m.role!=='owner'?`<select data-role="${esc(u)}">${Object.keys(ROLES).filter(r=>r!=='owner').map(r=>`<option value="${r}"${m.role===r?' selected':''}>${ROLES[r].n}</option>`).join('')}</select>`:esc(ROLES[m.role]?ROLES[m.role].n:'Pilot')}</td><td class="small">${online(MPX.members[u])||u===MPX.uid?'online':''}</td></tr>`}).join('')}</tbody></table>
 <dl class="kv" style="margin-top:12px">${Object.keys(ROLES).map(r=>`<dt>${ROLES[r].n}</dt><dd class="small" style="font-weight:400">${{owner:'Alles, auch Rollen vergeben',co:'Alles außer Rollen',fleet:'Flotte, Markt, Personal, fliegen',net:'Strecken, Flugplan, Preise, fliegen',pilot:'Flüge übernehmen und mitfliegen, alles ansehen'}[r]}</dd>`).join('')}</dl>
 ${own?'':'<div class="btns"><button data-a="mpleave">Airline verlassen</button></div>'}</section>`}
function vJoin(){if(MPX.web&&MPX.tried&&!MPX.ok)return `<section class="card" style="display:grid;gap:10px"><h3>Einer Airline beitreten</h3><p class="small" style="margin:0">Hat dich jemand eingeladen? Melde dich zuerst mit deinem Konto an, dann kannst du den Code eingeben.</p>${vLogin()}</section>`;return `<form data-f="mpjoin" class="card" style="display:grid;gap:14px"><h3>Einer Airline beitreten</h3>${MPX.ok?`<p class="small" style="margin:0">Hat dich jemand eingeladen? Gib deinen Namen und den 6-stelligen Code ein.</p>
 <div class="g2"><label>Dein Name<input name="pilot" required value="${esc((AL&&AL.pilot)||(J&&J.pilot)||'')}"></label><label>Einladungscode<input name="code" maxlength="6" required placeholder="z. B. K7QF2M" style="text-transform:uppercase"></label></div><div><button class="pri">Beitreten</button></div>
 ${MPX.ptr?`<p class="small" style="margin:0">Du bist schon in der Airline <b>${esc(MPX.ptr)}</b>. <button type="button" data-a="mprejoin">Wieder verbinden</button></p>`:''}`:MPX.web?'<p class="small" style="margin:0">Zum Beitreten melde dich an. Das Formular findest du weiter unten bzw. auf der Startseite.</p>':'<p class="small" style="margin:0">Beitreten geht nur in der Claude-Version von Left Seat.</p>'}</form>`}

/* ---------- Cloud-Spielstand: privater Bereich pro Account (data/users/<uid>/save) ---------- */
const csDoc=()=>MPX.db.doc('data/users/'+MPX.uid+'/save');
const csState=()=>({SH,J,AL,O:O?Object.assign({},O,{feed:(O.feed||[]).slice(0,400)}):null});
async function csLoad(){try{const s=await csDoc().get();const localAt=+(ld('leftseat-at')||0);
  if(s.exists){const d=s.data();if(d&&d.body&&(d.at||0)>localAt+5000){const b=JSON.parse(d.body);if(b&&b.SH){SH=b.SH;SH.my=SH.my||[];J=b.J||null;AL=b.AL||null;O=b.O||null;
   sv(K.sh,SH);if(J)sv(K.jet,J);else localStorage.removeItem(K.jet);if(AL)sv(K.air,AL);else localStorage.removeItem(K.air);if(O)sv(K.own,O);else localStorage.removeItem(K.own);sv('leftseat-at',d.at);
   CS.last=d.body;CS.at=d.at;CS.ready=CS.loaded=true;render();toast('Spielstand aus der Cloud geladen.');return}}}
  CS.ready=CS.loaded=true;csFlush()}catch(e){CS.ready=CS.loaded=true}}
function csQueue(){if(!MPX.ok||!CS.loaded||CS.timer)return;CS.timer=setTimeout(csFlush,10000)}
async function csFlush(){clearTimeout(CS.timer);CS.timer=null;if(!MPX.ok||!CS.loaded)return;const body=JSON.stringify(csState());if(body===CS.last)return;const at=now();
 try{await csDoc().set({at,body});CS.last=body;CS.at=at;CS.err=false;const e=document.getElementById('saved');if(e)e.textContent=savedTxt()}
 catch(e){if(!CS.err){CS.err=true;toast(e&&e.code==='quota_exceeded'?'Der Cloud-Speicher ist voll. Dein Stand liegt weiter im Browser, sichere ihn am besten als Datei.':'Cloud-Speichern hat gerade nicht geklappt. Es wird weiter versucht.')}}}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')csFlush()});addEventListener('pagehide',()=>csFlush());

/* ---------- Konto (nur Web-Version) ---------- */
function vLogin(){return `<form data-f="login" class="login"><div class="g2"><label>E-Mail<input id="lgmail" name="mail" type="email" autocomplete="email" required></label><label>Passwort<input id="lgpw" name="pw" type="password" autocomplete="current-password" minlength="6" required></label></div>
 <div class="btns" style="margin:10px 0 0"><button class="pri">Anmelden</button><button type="button" data-a="lgup">Konto erstellen</button></div><p class="small" id="lgmsg" style="margin:8px 0 0"></p></form>`}
function vAcct(){if(!MPX.web)return'';if(!MPX.tried)return '<p class="small">Verbinde …</p>';
 if(MPX.ok)return `<h3 style="margin-top:20px">Konto</h3><p class="small" style="margin-top:0">Angemeldet als <b>${esc(sbMail())}</b>. Dein Spielstand wird online gesichert und ist auf allen Geräten gleich.</p><div class="btns" style="margin:0"><button data-a="lgout">Abmelden</button></div>`;
 return `<h3 style="margin-top:20px">Konto</h3><p class="small" style="margin-top:0">Mit einem kostenlosen Konto liegt dein Spielstand online und ist auf Handy und PC gleich. Außerdem kannst du mit anderen eine Airline betreiben.</p>${vLogin()}`}
async function mpLogin(kind){const m=$('#lgmail'),p=$('#lgpw'),msg=$('#lgmsg');if(msg)msg.textContent='Einen Moment …';
 const r=await sbAuth(kind,m&&m.value,p&&p.value);if(r.err||r.info){if(msg)msg.textContent=r.err||r.info;else toast(r.err||r.info);return}
 await mpRestart();toast('Angemeldet. Dein Spielstand wird jetzt online gesichert.')}
async function mpRestart(){MPX.unsub.forEach(u=>u());Object.assign(MPX,{tried:false,db:null,user:null,uid:null,ok:false,aid:null,rev:0,unsub:[],lock:false,ptr:null,ro:false,loaded:false,last:'',meLast:''});
 CS.loaded=false;CS.last='';CS.at=0;clearTimeout(CS.timer);CS.timer=null;await mpInit()}
async function mpLogout(){await csFlush();MPX.unsub.forEach(u=>u());MPX.unsub=[];await sbOut();
 Object.assign(MPX,{ok:false,db:null,user:null,uid:null,aid:null,loaded:false,ptr:null});CS.loaded=false;CS.at=0;CS.last='';render();toast('Abgemeldet. Dein Spielstand bleibt in diesem Browser.')}

/* Offline-Airline: die eigenen Einträge laufen immer unter 'me'. ids = eigene frühere Konto-IDs; drop = Einträge anderer Spieler entfernen */
function oToMe(ids,drop){if(!O)return false;const mine=u=>u==='me'||ids.includes(u);let ch=false;
 if(O.crewx){const n={};Object.keys(O.crewx).forEach(k=>{if(mine(k)){if(!n.me||k==='me')n.me=O.crewx[k];if(k!=='me')ch=true}else if(!drop)n[k]=O.crewx[k];else ch=true});O.crewx=n}
 if(O.ros&&O.ros.duties)O.ros.duties.forEach(d=>{if(d.uid&&d.uid!=='me'&&(mine(d.uid)||drop)){d.uid='me';ch=true}});
 if(O.claims)Object.keys(O.claims).forEach(id=>{const c=O.claims[id];if(!c)return;
  if(mine(c.by)){if(c.by!=='me'){c.by='me';ch=true}c.crew=(c.crew||[]).filter(m=>mine(m.uid)).map(m=>Object.assign(m,{uid:'me'}))}
  else if(drop){delete O.claims[id];if(O.active===id)O.active=null;ch=true}});
 return ch}
/* Online-Airline, die es hier nicht gibt (z. B. per Datei aus der Claude-Version): als eigene Offline-Airline übernehmen */
function mpDetach(){const mem=O.members||{};const own=Object.keys(mem).filter(k=>mem[k]&&mem[k].role==='owner');if(MPX.uid)own.push(MPX.uid);
 oToMe(own,true);delete O.members;O.mpAid=null;MPX.unsub.forEach(u=>u());MPX.unsub=[];Object.assign(MPX,{aid:null,loaded:false,rev:0,last:'',lock:false});
 sv(K.own,O);if(MPX.ok&&MPX.db&&MPX.uid)MPX.db.doc('data/users/'+MPX.uid+'/profile').set({aid:null}).catch(()=>{});
 render();toast('Airline übernommen, du bist Inhaber. Unter Firma → Multiplayer stellst du sie online und bekommst einen neuen Einladungscode.')}
