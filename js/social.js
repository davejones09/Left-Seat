/* Left Seat – Airlines-Verzeichnis, Allianzen (max. 6), Mitflug-Abkommen, Pinnwand, Logo-Galerie.
   Nur in der Web-Version (Supabase). Miteinander statt Konkurrenz: keine Ranglisten. */

const LOGO_L=Array.from({length:24},(_,i)=>'L'+String(i+1).padStart(2,'0')),LOGO_A=Array.from({length:6},(_,i)=>'A'+String(i+1).padStart(2,'0'));
const logoSrc=c=>c&&/^[LA]\d{2}$/.test(c)?`icons/logos/${c}.png`:c||'';
const socOn=()=>!!(typeof MPX!=='undefined'&&MPX.web&&MPX.ok&&typeof SBX!=='undefined'&&SBX.c&&O&&O.air&&O.air.n);
const dirId=()=>isMP()?O.mpAid:'u:'+MPX.uid;
const wkKey=t=>String(Math.floor(((t||now())/DAY+3)/7));
const SOC={det:{},fail:false,dirs:null,all:null,mem:null,agr:null,posts:null,at:0,busy:false,view:null,err:null,flt:{land:'',free:false},pubAt:0,pubSig:'',pub:null};
const priv=()=>O.priv||(O.priv={vis:'public',anon:false,live:true});
const socIni=n=>String(n||'').split(/\s+/).filter(Boolean).map(w=>w[0].toUpperCase()+'.').join(' ')||'Pilot';

/* ---------- Logo-Galerie ---------- */
function logoPick(code){if(!needP('company'))return;const taken=socTaken();if(taken.has(code))return toast('Dieses Logo hat schon eine andere Airline.');
 const im=new Image();im.onload=()=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,256);g.drawImage(im,0,0,256,256);
  O.logo=cv.toDataURL('image/jpeg',.9);O.logoId=code;saveAll();render();toast('Logo übernommen.');socPublish(true)};im.onerror=()=>{O.logoId=code;saveAll();render()};im.src=logoSrc(code)}
function socTaken(){const s=new Set();for(const d of SOC.dirs||[])if(d.id!==dirId()&&/^L\d{2}$/.test(d.logo||''))s.add(d.logo);return s}
/* Galerie-Logos gehören jetzt den KI-Airlines; für Spieler kommen später eigene. Wer schon eins hat, behält es. */
function logoGallery(){return /^L\d{2}$/.test(O.logoId||'')?`<p class="small">Euer Logo stammt aus der Galerie (${O.logoId}) und bleibt eures.</p>`:''}

/* ---------- eigenen Verzeichnis-Eintrag veröffentlichen ---------- */
function socRow(){const P=priv(),t=now(),M=O.members||{},names=isMP()?Object.values(M).map(m=>m.pilot||'').filter(Boolean):[O.pilot];
 const sched=insts(t,t+72*HR,'dep').filter(x=>x.rid&&isRel(x)&&!cxReason(x)).slice(0,150).map(x=>{const e=econX(x);return{id:x.id,fn:FNO(x),f:x.f,t:x.t,dep:x.dep,arr:x.arr,free:e.cargo?0:Math.max(0,e.seats-e.pax),cargo:!!e.cargo}});
 const live=P.live?insts(t-20*HR,t,'dep').filter(x=>x.arr>t&&isRel(x)&&!cxReason(x)).slice(0,60).map(x=>({f:x.f,t:x.t,dep:x.dep,arr:x.arr,fn:FNO(x)})):[];
 const logo=O.logoId||(O.logo?'C':null),logo_img=O.logoId?null:(O.logo&&O.logo.length<88000?O.logo:null);
 return{id:dirId(),name:O.air.n,icao:O.air.icao||'',hub:O.hub,logo,logo_img,vis:P.vis,anon:!!P.anon,show_live:!!P.live,
  info:{fleet:O.fleet.length,routes:O.routes.length,rep:Math.floor((O.rep||0)*10)/10,pilots:P.anon?names.map(socIni):names,air:live.length,wk:O.wkF&&O.wkF.k===wkKey()?O.wkF.n:0,wkk:wkKey(),cs:O.air.cs||''},
  net:O.routes.map(r=>r.t),sched,live}}
async function socPublish(force){if(!socOn())return;const t=now();if(!force&&t-SOC.pubAt<5*MIN)return;SOC.pubAt=t;const row=socRow(),sig=JSON.stringify([row.name,row.icao,row.hub,row.logo,row.vis,row.anon,row.show_live,row.info,row.net,row.sched.length,row.live.length,Math.floor(t/(15*MIN))]);if(!force&&sig===SOC.pubSig)return;SOC.pubSig=sig;
 try{let r=await withTO(SBX.c.from('directory').upsert(row),8000);if(r.error&&/directory_logo_once|duplicate/i.test(r.error.message||'')){row.logo=O.logo?'C':null;r=await withTO(SBX.c.from('directory').upsert(row),8000)}
  if(r.error)throw r.error;SOC.pub={ok:true,at:now()}}catch(e){SOC.pub={ok:false,at:now(),err:String(e&&e.message||e)};SOC.pubSig=''}}
const withTO=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('Zeitüberschreitung – keine Antwort vom Server')),ms))]);
const LISTCOL='id,name,icao,hub,logo,vis,anon,show_live,info,updated_at';
async function socLoad(force){if(!socOn()||SOC.busy)return;if(!force&&now()-SOC.at<60*1000&&SOC.dirs)return;SOC.busy=true;SOC.fail=false;const c=SBX.c;
 if(!SOC.dirs){try{const k=localStorage.getItem('leftseat-dircache');if(k)SOC.dirs=JSON.parse(k)}catch(e){}}
 try{await socPublish(!SOC.at||!(SOC.pub&&SOC.pub.ok))}catch(e){}
 try{const[d,a,m,g]=await withTO(Promise.all([c.from('directory').select(LISTCOL),c.from('alliances').select('*'),c.from('alliance_members').select('*'),c.from('agreements').select('*')]),8000);
  for(const r of[d,a,m,g])if(r.error)throw r.error;SOC.dirs=d.data;SOC.all=a.data;SOC.mem=m.data;SOC.agr=g.data;SOC.at=now();SOC.err=null;
  try{localStorage.setItem('leftseat-dircache',JSON.stringify(SOC.dirs.map(x=>Object.assign({},x,{logo:/^[LA]\d{2}$/.test(x.logo||'')?x.logo:null}))))}catch(e){}
  const my=myAlly(),P=partners();const[p,det]=await withTO(Promise.all([my?c.from('alliance_posts').select('*').eq('alliance',my.id).order('created_at',{ascending:false}).limit(40):Promise.resolve({data:[]}),P.length?c.from('directory').select('id,net,sched').in('id',P):Promise.resolve({data:[]})]),8000);
  SOC.posts=p.error?[]:p.data;for(const x of det.data||[])SOC.det[x.id]=Object.assign(SOC.det[x.id]||{},x);socGoal()}
 catch(e){SOC.err=(e&&e.message)||'Verbindung fehlgeschlagen';SOC.fail=true}
 SOC.busy=false;if(O.tab==='social'||O.tab==='company'||O.tab==='flight')render()}
async function socDetail(id){if(SOC.det[id]&&SOC.det[id].full&&now()-SOC.det[id].at<2*MIN)return;try{const r=await withTO(SBX.c.from('directory').select('id,net,sched,live,logo_img').eq('id',id).maybeSingle(),8000);if(r.error)throw r.error;if(r.data)SOC.det[id]=Object.assign(r.data,{full:1,at:now()})}catch(e){SOC.det[id]={full:1,at:now(),err:e.message,net:[],live:[],sched:[]}}if(SOC.view===id)render()}
setInterval(()=>{if(socOn()){socPublish();if(O.tab==='social')socLoad()}},60*1000);

/* ---------- Allianz-Helfer ---------- */
const dirOf=id=>(SOC.dirs||[]).find(d=>d.id===id);
const allyMembers=aid=>(SOC.mem||[]).filter(m=>m.alliance===aid&&m.status==='member');
function myAlly(){const me=dirId(),m=(SOC.mem||[]).find(q=>q.member===me&&q.status==='member');return m?(SOC.all||[]).find(a=>a.id===m.alliance):null}
const amChief=()=>{const a=myAlly();return!!a&&a.chief===dirId()};
/* Partner = Allianz-Mitglieder + aktive Abkommen */
function partners(){const me=dirId(),S=new Set(),a=myAlly();if(a)allyMembers(a.id).forEach(m=>{if(m.member!==me)S.add(m.member)});
 for(const g of SOC.agr||[])if(g.status==='active'&&g.until>now()&&(g.a===me||g.b===me))S.add(g.a===me?g.b:g.a);return[...S]}
/* Codeshare-Zubringer: Ziele im Netz der Partner bringen etwas mehr Nachfrage */
function allyF(t){if(!SOC.dirs)return 1;for(const p of partners()){const d=dirOf(p),x=SOC.det[p]||{};if(d&&(d.hub===t||(x.net||[]).includes(t)))return 1.05}return 1}
/* Mitflug bei Partnern für den Reiseplaner */
function allyLegs(f,to,t0,t1){const out=[];for(const p of partners()){const d=dirOf(p);if(!d)continue;for(const x of (SOC.det[p]||{}).sched||[]){if(x.f!==f||x.t!==to||x.dep<t0||x.dep>=t1)continue;
 out.push({kind:'ally',id:x.id,fn:x.fn,car:d.name,f:x.f,t:x.t,dep:x.dep,arr:x.arr,ch:x.cargo?'J':x.free>8?'S':x.free>0?'K':'J'})}}return out}
/* gemeinsames Wochenziel: zusammen 5 selbst geflogene Flüge pro Airline */
function socGoal(){const a=myAlly();if(!a)return;const wk=wkKey(),M=allyMembers(a.id),sum=M.reduce((s,m)=>{const d=dirOf(m.member);return s+(d&&d.info&&d.info.wkk===wk?d.info.wk||0:0)},0),need=5*M.length;
 SOC.goal={sum,need,wk};if(sum>=need&&O.allyGoal!==wk&&M.length>1){O.allyGoal=wk;O.rep=clamp((O.rep||0)+2,0,100);feedU(`Allianz-Ziel der Woche geschafft (${sum}/${need} Flüge): +2 Ruf für alle.`);saveAll()}}

/* ---------- Oberfläche: Tab „Airlines“ ---------- */
const dLogo=(d,cls)=>d&&d.logo&&(d.logo!=='C'||(SOC.det[d.id]||{}).logo_img)?`<img class="${cls||'dlogo'}" src="${esc(d.logo==='C'?SOC.det[d.id].logo_img:logoSrc(d.logo))}" alt="">`:`<span class="${cls||'dlogo'} dlogo0">${esc((d&&d.icao)||'?')}</span>`;
function ownCard(){const P=priv(),row=socRow(),pb=SOC.pub,vt={public:'öffentlich – alle sehen euch',alliance:'nur Allianz-Partner sehen euch',private:'privat – niemand sieht euch'}[P.vis];
 return `<section class="card own"><div class="sugh">${O.logo?`<img class="dlogo" src="${esc(O.logo)}" alt="">`:dLogo(row)}<div><b>${esc(row.name)}</b> <span class="small">${esc(row.icao)} · deine Airline – so sehen euch andere</span><br>
 <span class="small">${A[row.hub]?apFlag(row.hub)+' '+esc(A[row.hub].c):esc(row.hub)} · ${row.info.fleet} Flugzeuge · ${row.info.routes} Strecken · ${vt}${P.anon?' · Namen unkenntlich':''}</span></div></div>
 <p class="small" style="margin:8px 0 0">${!pb?'Eintrag wird veröffentlicht …':pb.ok?`<span class="pos">✓ im Verzeichnis</span> · zuletzt ${fH(pb.at)}`:`<span class="neg">Veröffentlichen hat nicht geklappt:</span> ${esc(pb.err)} <button class="lnk" data-a="socpub">Nochmal</button>`} · Sichtbarkeit änderst du im Tab Firma.</p></section>`}
function oSocial(){if(SOC.view&&/^ki:/.test(SOC.view))return kiProfile(SOC.view.slice(3));
 const kiF=`<div class="dsph" style="gap:10px;flex-wrap:wrap;margin:0 0 12px"><select id="socland" aria-label="Land der Basis">${landOpts([...(SOC.dirs||[]).filter(d=>d.id!==(socOn()?dirId():'')&&A[d.hub]).map(d=>d.hub),...kiList().flatMap(al=>al.b)],SOC.flt.land,'alle Basen')}</select>${MPX.web&&socOn()?`<label class="small"><input type="checkbox" id="socfree"${SOC.flt.free?' checked':''}> nur ohne Allianz</label><button data-a="socref">Aktualisieren</button>`:''}</div>`;
 if(!MPX.web)return `${kiF}<p class="small">Mitspieler-Airlines und Allianzen gibt es in der Web-Version von Left Seat.</p>${kiSection(SOC.flt)}`;
 if(!socOn())return `<p class="empty">Melde dich an, um die Airlines deiner Mitspieler zu sehen.</p>${kiF}${kiSection(SOC.flt)}`;
 if(!SOC.dirs){if(SOC.fail)return `<section class="card"><h3>Airlines konnten nicht geladen werden</h3><p class="small">${esc(SOC.err||'')}</p><button class="pri" data-a="socref">Nochmal versuchen</button></section>${kiF}${kiSection(SOC.flt)}`;if(!SOC.busy)socLoad(true);return'<p class="empty">Lade Airlines …</p>'}if(SOC.view)return socProfile(SOC.view);
 const me=dirId(),a=myAlly(),F=SOC.flt,L=SOC.dirs.filter(d=>d.id!==me&&(!F.land||apCC(d.hub)===F.land)&&(!F.free||!(SOC.mem||[]).some(m=>m.member===d.id&&m.status==='member')));
 return `${SOC.err?`<p class="warn small">Aktualisieren hat nicht geklappt: ${esc(SOC.err)} <button class="lnk" data-a="socref">Nochmal</button></p>`:SOC.busy?'<p class="small">Aktualisiere …</p>':''}${ownCard()}${allyCard(a)}
 <h2 style="margin-top:28px">Airlines deiner Mitspieler</h2>${kiF}
 ${L.length?`<div class="dgrid">${L.map(d=>{const al=allyOfDir(d.id);return `<button class="dcard" data-a="socview" data-id="${esc(d.id)}">${dLogo(d)}<span><b>${esc(d.name)}</b> <span class="small">${esc(d.icao)}</span><br><span class="small">${A[d.hub]?apFlag(d.hub)+' '+esc(A[d.hub].c):esc(d.hub)} · ${d.info.fleet||0} Flugzeuge · ${d.info.routes||0} Strecken${(d.info.air||0)?` · <span class="pos">${d.info.air} in der Luft</span>`:''}${al?` · ${esc(al.code)}`:''}</span></span></button>`}).join('')}</div>`:'<p class="empty">Noch keine anderen Spieler-Airlines sichtbar.</p>'}
 ${kiSection(F)}
 <p class="small">Jede Airline hat ihre eigene Nachfrage – niemand nimmt dem anderen Passagiere weg.</p>`}
function allyOfDir(id){const m=(SOC.mem||[]).find(q=>q.member===id&&q.status==='member');return m?(SOC.all||[]).find(a=>a.id===m.alliance):null}
function allyCard(a){const me=dirId(),inv=(SOC.mem||[]).filter(m=>m.member===me&&m.status==='invited'),req=(SOC.mem||[]).filter(m=>m.member===me&&m.status==='requested');
 if(!a){const usedA=new Set((SOC.all||[]).map(x=>x.logo).filter(Boolean));
  return `<section class="card"><h3>Allianz</h3>${inv.map(m=>{const x=(SOC.all||[]).find(q=>q.id===m.alliance);return x?`<p>Einladung von <b>${esc(x.name)}</b> <button class="pri" data-a="socacc" data-id="${x.id}"${oc('company')?'':' disabled'}>Annehmen</button> <button data-a="socdecl" data-id="${x.id}">Ablehnen</button></p>`:''}).join('')}
  ${req.length?`<p class="small">Anfrage gesendet an ${req.map(m=>esc(((SOC.all||[]).find(q=>q.id===m.alliance)||{}).name||'')).join(', ')} – wartet auf Bestätigung.</p>`:''}
  <p class="small">Ihr seid in keiner Allianz. Gründet eine (max. 6 Airlines) oder fragt bei einer bestehenden an.</p>
  ${(SOC.all||[]).length?`<div class="scroll"><table class="stack"><thead><tr><th>Allianz</th><th class="num">Mitglieder</th><th></th></tr></thead><tbody>${SOC.all.map(x=>{const n=allyMembers(x.id).length;return `<tr><td>${x.logo?`<img class="dlogo s" src="${logoSrc(x.logo)}" alt="">`:''} <b>${esc(x.name)}</b> <span class="small">${esc(x.code)}</span></td><td class="num">${n} / 6</td><td>${n<6&&!req.some(m=>m.alliance===x.id)?`<button data-a="socreq" data-id="${x.id}"${oc('company')?'':' disabled'}>Beitritt anfragen</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`:''}
  <details style="margin-top:10px"><summary><b>Neue Allianz gründen</b></summary><form data-f="socnew" class="sgrid" style="margin-top:10px"><label class="small" for="sanm">Name</label><input id="sanm" name="n" maxlength="40" required placeholder="z. B. Polaris Alliance">
  <label class="small" for="saco">Kürzel</label><input id="saco" name="c" maxlength="4" required pattern="[A-Za-z0-9]{2,4}" placeholder="POL">
  <label class="small" for="sacol">Farbe</label><input id="sacol" name="col" type="color" value="#2f7d5b">
  <span class="small">Logo</span><div class="lgrid s">${LOGO_A.map((c,i)=>`<label class="lgi${usedA.has(c)?' off':''}"><input type="radio" name="logo" value="${c}"${usedA.has(c)?' disabled':''}${i===0&&!usedA.has(c)?' checked':''}><img src="${logoSrc(c)}" alt="Allianz-Logo ${c}"></label>`).join('')}</div>
  <span></span><button class="pri"${oc('company')?'':' disabled'}>Allianz gründen</button></form></details></section>`}
 const M=allyMembers(a.id),chief=a.chief===me,reqs=(SOC.mem||[]).filter(m=>m.alliance===a.id&&m.status==='requested'),invs=(SOC.mem||[]).filter(m=>m.alliance===a.id&&m.status==='invited'),G=SOC.goal;
 const cand=(SOC.dirs||[]).filter(d=>d.id!==me&&!allyOfDir(d.id)&&!invs.some(m=>m.member===d.id));
 return `<section class="card ally" style="border-left:5px solid ${esc(a.color)}"><div class="sugh">${a.logo?`<img class="dlogo" src="${logoSrc(a.logo)}" alt="">`:''}<div><h3 style="margin:0">${esc(a.name)} <span class="small">${esc(a.code)}</span></h3><span class="small">${M.length} von 6 Airlines${chief?' · ihr seid Allianz-Chef':''}</span></div></div>
 <div class="dgrid" style="margin-top:10px">${M.map(m=>{const d=dirOf(m.member);return d?`<button class="dcard" data-a="socview" data-id="${esc(d.id)}">${dLogo(d)}<span><b>${esc(d.name)}</b>${d.id===a.chief?' <span class="small">Chef</span>':''}<br><span class="small">${esc(d.hub)} · ${d.info.fleet||0} Flugzeuge · diese Woche ${d.info.wkk===wkKey()?d.info.wk||0:0} Flüge</span></span></button>`:''}).join('')}</div>
 ${G?`<p style="margin:12px 0 4px"><b>Wochenziel:</b> zusammen ${G.need} selbst geflogene Flüge</p><div class="meter"><i style="width:${Math.min(100,Math.round(G.sum/G.need*100))}%;background:${esc(a.color)}"></i></div><p class="small">${G.sum} / ${G.need}${G.sum>=G.need?' – geschafft, +2 Ruf für alle':''}. Vorteile: kostenloser Mitflug bei allen Partnern, +5 % Nachfrage auf Zielen im Partnernetz.</p>`:''}
 ${chief&&reqs.length?`<p><b>Anfragen:</b> ${reqs.map(m=>{const d=dirOf(m.member);return `${esc(d?d.name:m.member)} <button class="pri" data-a="socok" data-id="${esc(m.member)}">Aufnehmen</button> <button data-a="sockick" data-id="${esc(m.member)}">Ablehnen</button>`}).join(' · ')}</p>`:''}
 ${chief&&M.length<6?`<div class="dsph" style="gap:8px;flex-wrap:wrap;margin-top:8px"><select id="socinv" aria-label="Airline einladen"><option value="">Airline einladen …</option>${cand.map(d=>`<option value="${esc(d.id)}">${esc(d.name)} (${esc(d.hub)})</option>`).join('')}</select><button data-a="socinvgo">Einladen</button>${invs.length?`<span class="small">eingeladen: ${invs.map(m=>esc((dirOf(m.member)||{}).name||'?')).join(', ')}</span>`:''}</div>`:''}
 <h4 style="margin-top:16px">Pinnwand</h4><form data-f="socpost" class="dsph" style="gap:8px"><input name="b" maxlength="280" placeholder="z. B. Suche FO heute Abend für EDDC → LOWW" style="flex:1" required><button class="pri">Posten</button></form>
 <ul class="posts">${(SOC.posts||[]).map(p=>`<li><b>${esc(p.name||'?')}</b> <span class="small">${esc((dirOf(p.author)||{}).name||'')} · ${fT(Date.parse(p.created_at))}</span><br>${esc(p.body)}${p.author===me?` <button class="lnk" data-a="socdelp" data-id="${p.id}">löschen</button>`:''}</li>`).join('')||'<li class="small">Noch keine Beiträge.</li>'}</ul>
 <div class="btns" style="margin-top:10px">${chief?`<button data-a="socdissolve"${oc('company')?'':' disabled'}>Allianz auflösen</button>`:`<button data-a="socleave"${oc('company')?'':' disabled'}>Allianz verlassen</button>`}</div></section>`}
function socProfile(id){const d0=dirOf(id);if(!d0){SOC.view=null;return oSocial()}const X=SOC.det[id];if(!X||!X.full){socDetail(id);}const d=Object.assign({},d0,X||{net:[],live:[],sched:[]});const me=dirId(),al=allyOfDir(id),t=now(),ag=(SOC.agr||[]).find(g=>(g.a===me&&g.b===id||g.b===me&&g.a===id)&&g.status!=='ended'),pn=partners().includes(id);
 const H=A[d.hub];if(H){mapQueue({key:'soc-'+id+'-'+Math.floor(t/60000),planesFn:()=>(d.live||[]).filter(x=>x.arr>now()&&A[x.f]&&A[x.t]).map(x=>{const fr=clamp((now()-x.dep)/(x.arr-x.dep),0,1),F=A[x.f],T=A[x.t],p=gcAt(F,T,fr),q=gcAt(F,T,Math.min(1,fr+.01));return{lat:p.lat,lon:p.lon,hd:brg(p,q),label:x.fn}}),
  routes:(d.net||[]).filter(x=>A[x]).map(x=>({a:H,b:A[x]})),marks:[{a:H,cls:'here',label:d.hub+' · '+H.c,bold:1},...(d.net||[]).filter(x=>A[x]).map(x=>({a:A[x],label:x}))]})}
 return `<p><button data-a="socback">← Alle Airlines</button></p><section class="card"><div class="sugh">${dLogo(d,'dlogo l')}<div><h2 style="margin:0">${esc(d.name)} <span class="small">${esc(d.icao)}${d.info.cs?' · „'+esc(d.info.cs)+'“':''}</span></h2>
 <span class="small">${H?apFlag(d.hub)+' Basis '+esc(H.c)+' ('+d.hub+')':esc(d.hub)}${al?` · Allianz ${esc(al.name)}`:''}</span></div></div>
 <dl class="kv" style="margin-top:12px"><dt>Flotte</dt><dd>${d.info.fleet||0} Flugzeuge</dd><dt>Strecken</dt><dd>${d.info.routes||0}</dd><dt>Ruf</dt><dd>${repF(d.info.rep)} / 100</dd><dt>Piloten</dt><dd>${(d.info.pilots||[]).map(esc).join(', ')||'–'}</dd>
 <dt>Jetzt in der Luft</dt><dd>${!X||!X.full?'…':d.show_live?(d.live||[]).filter(x=>x.arr>t).length:'nicht freigegeben'}</dd><dt>Diese Woche</dt><dd>${d.info.wkk===wkKey()?d.info.wk||0:0} selbst geflogene Flüge</dd></dl>
 <div class="btns" style="margin-top:10px">${pn?'<span class="pos">✓ Partner – kostenloser Mitflug</span>':ag&&ag.status==='proposed'?(ag.b===me?`<button class="pri" data-a="socagok" data-id="${ag.id}">Mitflug-Abkommen annehmen</button>`:'<span class="small">Mitflug-Abkommen vorgeschlagen – wartet auf Antwort</span>'):`<button data-a="socagnew" data-id="${esc(id)}"${oc('company')?'':' disabled'}>Mitflug-Abkommen vorschlagen (6 Monate)</button>`}
 ${ag&&ag.status==='active'?`<button data-a="socagend" data-id="${ag.id}">Abkommen beenden</button>`:''}</div></section>${H?mapHTML():''}`}

/* ---------- Einstellungen (Firma) ---------- */
function socSettings(){if(!MPX.web)return'';const P=priv();return `<section class="card" style="margin-top:24px"><h3>Sichtbarkeit &amp; Datenschutz</h3>
 <div class="sgrid"><label class="small" for="socvis">Airline im Verzeichnis</label><select id="socvis"${oc('company')?'':' disabled'}><option value="public"${P.vis==='public'?' selected':''}>öffentlich – alle sehen euch</option><option value="alliance"${P.vis==='alliance'?' selected':''}>nur Allianz-Partner</option><option value="private"${P.vis==='private'?' selected':''}>privat – unsichtbar</option></select>
 <span class="small">Namen</span><label class="small"><input type="checkbox" id="socanon"${P.anon?' checked':''}> für Fremde unkenntlich (nur Initialen, z. B. „${esc(socIni(O.pilot))}“)</label>
 <span class="small">Live-Flüge</span><label class="small"><input type="checkbox" id="soclive"${P.live?' checked':''}> andere dürfen eure Flieger in der Luft sehen</label></div>
 <p class="small">Einladungen per Code funktionieren immer, auch wenn die Airline privat ist.</p></section>`}

/* ---------- Aktionen ---------- */
async function socDo(p,ok){try{const r=await p;if(r&&r.error)throw r.error;if(ok)toast(ok);await socLoad(true)}catch(e){toast(/voll|max\. 6/i.test(e.message||'')?'Die Allianz ist voll (max. 6 Airlines).':/alliances_logo_once|duplicate|unique/i.test(e.message||'')?'Name, Kürzel oder Logo ist schon vergeben.':'Das hat nicht geklappt: '+(e.message||e))}}
function socAct(a,id){const c=SBX.c,me=dirId();switch(a){
 case'soclogo':logoPick(id);return true;
 case'socref':socLoad(true);return true;
 case'socpub':socPublish(true).then(render);return true;
 case'socview':SOC.view=id;render();scrollTo(0,0);return true;
 case'socback':SOC.view=null;render();return true;
 case'socreq':if(!needP('company'))return true;socDo(c.from('alliance_members').insert({alliance:id,member:me,status:'requested'}),'Anfrage gesendet.');return true;
 case'socacc':if(!needP('company'))return true;socDo(c.from('alliance_members').update({status:'member'}).eq('alliance',id).eq('member',me),'Willkommen in der Allianz!');return true;
 case'socdecl':socDo(c.from('alliance_members').delete().eq('alliance',id).eq('member',me));return true;
 case'socok':socDo(c.from('alliance_members').update({status:'member'}).eq('alliance',myAlly().id).eq('member',id),'Aufgenommen.');return true;
 case'sockick':socDo(c.from('alliance_members').delete().eq('alliance',myAlly().id).eq('member',id));return true;
 case'socinvgo':{const v=($('#socinv')||{}).value;if(!v)return true;socDo(c.from('alliance_members').insert({alliance:myAlly().id,member:v,status:'invited'}),'Einladung verschickt.');return true}
 case'socleave':if(!armB('Allianz wirklich verlassen?'))return true;socDo(c.from('alliance_members').delete().eq('alliance',myAlly().id).eq('member',me),'Ihr habt die Allianz verlassen.');return true;
 case'socdissolve':if(!armB('Allianz für alle auflösen?'))return true;socDo(c.from('alliances').delete().eq('id',myAlly().id),'Allianz aufgelöst.');return true;
 case'socdelp':socDo(c.from('alliance_posts').delete().eq('id',+id));return true;
 case'socagnew':if(!needP('company'))return true;socDo(c.from('agreements').insert({a:me,b:id,until:now()+182*DAY}),'Abkommen vorgeschlagen.');return true;
 case'socagok':socDo(c.from('agreements').update({status:'active'}).eq('id',id),'Mitflug-Abkommen aktiv.');return true;
 case'socagend':if(!armB('Abkommen beenden?'))return true;socDo(c.from('agreements').update({status:'ended'}).eq('id',id),'Abkommen beendet.');return true}
 return false}
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('form[data-f]');if(!f)return;const k=f.dataset.f;if(k!=='socnew'&&k!=='socpost')return;e.preventDefault();e.stopImmediatePropagation();const fd=new FormData(f),c=SBX.c;
 if(k==='socnew'){if(!needP('company'))return;socPublish(true).then(()=>socDo(c.from('alliances').insert({name:String(fd.get('n')).trim(),code:String(fd.get('c')).trim().toUpperCase(),color:fd.get('col'),logo:fd.get('logo')||null,chief:dirId()}),'Allianz gegründet.'))}
 else{const a=myAlly();if(!a)return;socDo(c.from('alliance_posts').insert({alliance:a.id,author:dirId(),name:priv().anon?socIni(O.pilot):O.pilot,body:String(fd.get('b')).trim().slice(0,280)}))}},true);
document.addEventListener('change',e=>{const id=e.target.id;if(!/^soc/.test(id))return;const P=priv();
 if(id==='socland'){SOC.flt.land=e.target.value;render()}else if(id==='socfree'){SOC.flt.free=e.target.checked;render()}
 else if(id==='socvis'){P.vis=e.target.value;saveAll();socPublish(true)}else if(id==='socanon'){P.anon=e.target.checked;saveAll();socPublish(true)}else if(id==='soclive'){P.live=e.target.checked;saveAll();socPublish(true)}});
