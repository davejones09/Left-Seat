/* Left Seat – Echtspieler: Typenberechtigungen, Verfügbarkeit, Schichtpläne und PDF-Dienstpläne (Inhaber-Modus) */

/* ---------- Spieler ---------- */
const myUid=()=>isMP()?(MPX.uid||'me'):'me';
function crewList(){const X=O.crewx||{};if(isMP())return Object.keys(O.members||{}).map(u=>({uid:u,name:(O.members[u]||{}).pilot||'Kollege',rt:(X[u]||{}).rt||[],av:(X[u]||{}).av||null,ws:(X[u]||{}).ws||''}));return[{uid:'me',name:O.pilot,rt:(X.me||{}).rt||[],av:(X.me||{}).av||null,ws:(X.me||{}).ws||''}]}
const canEditCrew=u=>u===myUid()||myRole()==='owner';
const AVDEF=()=>[0,1,2,3,4,5,6].map(()=>[0,1440]);
const avOf=c=>c.av||AVDEF();
const mm=v=>{const[h,m]=String(v||'0:0').split(':').map(Number);return h*60+(m||0)};
const hhmm=v=>pad(Math.floor(v/60)%24)+':'+pad(v%60);
const initials=n=>String(n||'?').split(/\s+/).filter(Boolean).map(w=>w[0]).join('').slice(0,2).toUpperCase();
/* Berechtigung eindeutig anzeigen: Frachter mit F, sonst doppelte Codes mit Kurzname */
function rtLab(k){const a=getAc(k);if(!a)return k;const b=a.icao+(isFr(a)?'F':''),dup=ACS.some(q=>q.n!==a.n&&q.seg===a.seg&&q.icao+(isFr(q)?'F':'')===b);return dup?`${b} (${a.n})`:b}
function crewx(u){O.crewx=O.crewx||{};return O.crewx[u]=O.crewx[u]||{rt:[],av:null}}
/* Muster für Berechtigungen: alle Airliner, Flottenmuster zuerst */
function rtTypes(){const fk=new Set(O.fleet.map(f=>f.key));return ACS.map((a,i)=>({k:'p'+i,a})).filter(x=>x.a.seg==='air').sort((p,q)=>(fk.has(q.k)-fk.has(p.k))||acName(p.a).localeCompare(acName(q.a),'de'))}

/* ---------- Schichtplan erstellen ---------- */
/* Umläufe (Pairings) aus disponierten Flügen: Dienste je Flugzeug, Ende an der Basis */
function buildPairings(t0,t1){const legs=insts(t0-DAY,t1+2*DAY,'dep').filter(x=>x.fid&&!x.ferry&&x.dep>=t0&&x.dep<t1+DAY&&!cxReason(x)).sort((p,q)=>p.dep-q.dep),by={};for(const x of legs)(by[x.fid]=by[x.fid]||[]).push(x);
 const P=[];for(const fid in by){const L=by[fid];let duty=null,pair=null;
  const close=()=>{if(duty){pair.duties.push(duty);duty=null}};
  for(const x of L){const rep=x.dep-60*MIN;
   if(duty){const last=duty.legs[duty.legs.length-1],gap=x.dep-last.arr,fdp=x.arr+30*MIN-duty.start;if(x.f===last.t&&gap<=3*HR&&fdp<=maxFDP(duty.start,duty.legs.length+1))duty.legs.push(x);else{close();if(isHub(last.t)){P.push(pair);pair=null}}}
   if(!duty){if(!pair){if(!isHub(x.f))continue;pair={fid,duties:[]}}duty={start:rep,legs:[x]}}}
  close();if(pair&&pair.duties.length)P.push(pair)}
 /* Umläufe an der Basis zu längeren Diensten zusammenlegen: Ziel 4 Flüge, höchstens 6; Flugzeugwechsel an der Basis ab 45 min */
 const one=P.filter(p=>p.duties.length===1&&p.duties[0].legs[p.duties[0].legs.length-1].t===p.duties[0].legs[0].f).sort((p,q)=>p.duties[0].legs[0].dep-q.duties[0].legs[0].dep),used=new Set(),M=[];
 const tyOf=L=>new Set(L.map(x=>fItem(x.fid).key));
 for(const a of one){if(used.has(a))continue;used.add(a);const d={start:a.duties[0].start,legs:a.duties[0].legs.slice()};
  for(;;){const last=d.legs[d.legs.length-1],n=d.legs.length,bm=d.legs.reduce((s,x)=>s+x.bm,0),ty=tyOf(d.legs);if(n>=6)break;
   const C=one.filter(b=>{if(used.has(b))return false;const L=b.duties[0].legs,f=L[0];if(f.f!==last.t)return false;const gap=f.dep-last.arr,mc=(f.fid===last.fid?30:45)*MIN;if(gap<mc||gap>4*HR)return false;if(n>=4&&(gap>90*MIN||bm+L.reduce((s,x)=>s+x.bm,0)>6*60))return false;
    return L[L.length-1].arr+30*MIN-d.start<=maxFDP(d.start,n+L.length)&&n+L.length<=6}).sort((p,q)=>{const sp=[...tyOf(p.duties[0].legs)].every(k=>ty.has(k))?0:1,sq=[...tyOf(q.duties[0].legs)].every(k=>ty.has(k))?0:1;return sp-sq||p.duties[0].legs[0].dep-q.duties[0].legs[0].dep});
   if(!C.length||n>=4&&!C.length)break;const b=C[0];used.add(b);d.legs.push(...b.duties[0].legs);if(d.legs.length>=4&&!(d.legs.length<6))break}
  M.push({fid:d.legs[0].fid,duties:[d]})}
 P.splice(0,P.length,...P.filter(p=>!one.includes(p)),...M);
 for(const p of P){p.duties.forEach(d=>{d.end=d.legs[d.legs.length-1].arr+30*MIN;d.bm=d.legs.reduce((s,x)=>s+x.bm,0);d.at=d.legs[d.legs.length-1].t});p.hub=p.duties[0].legs[0].f;p.endAt=p.duties[p.duties.length-1].at;p.start=p.duties[0].start;p.end=p.duties[p.duties.length-1].end;p.bm=p.duties.reduce((s,d)=>s+d.bm,0);p.types=[...new Set(p.duties.flatMap(d=>d.legs.map(x=>fItem(x.fid).key)))]}
 return P.filter(p=>p.start>=t0-HR&&p.start<t1).sort((p,q)=>p.start-q.start)}
/* Passt ein Dienst in die Verfügbarkeit? (deutsche Zeit, Tagesfenster des Starttags) */
function avOk(c,d){const av=avOf(c),a=lp(d.start),w=WDI(dayKey(d.start)),win=av[w];if(!win)return false;const s=a.h*60+a.mi,len=Math.round((d.end-d.start)/MIN);return s>=win[0]&&s+len<=Math.max(win[1],win[0])+(win[1]>=1440?720:0)}
/* Schichtarten nach Check-in (deutsche Zeit): Früh bis 8 Uhr, Tag bis 14 Uhr, Spät bis 20 Uhr, Nacht danach oder mit Nightstop */
/* „aus Nacht“: Dienst vom Vortag endet nach Mitternacht */
const aNof=(L,k)=>L.find(d=>d.k<k&&d.end>keyMs(k,0)&&!d.ns);
const SHN={F:'Früh',T:'Tag',S:'Spät',N:'Nacht'};
const shiftOf=p=>{if(p.duties.length>1||p.duties.some(d=>!isHub(d.at)))return'N';const a=lp(p.start),m=a.h*60+a.mi;return m<=480?'F':m<=840?'T':m<=1200?'S':'N'};
const wkIdx=k=>Math.floor((Math.floor(keyMs(k,12)/DAY)+3)/7);
const shB=s=>s?`<span class="shb sh${s}" title="${SHN[s]}dienst">${s}</span>`:'';
function genRoster(fromK,days){const t0=keyMs(fromK,0),t1=keyMs(addDays(fromK,days),0),P=buildPairings(t0,t1),C=crewList().filter(c=>c.rt.length),st={};
 for(const c of C)st[c.uid]={bm:0,iv:[],days:new Set(),cnt:{F:0,T:0,S:0,N:0}};
 P.forEach(p=>{p.sh=shiftOf(p);p.k=dayKey(p.start)});
 const kinds=['F','T','S','N'].filter(q=>P.some(p=>p.sh===q)),free=C.filter(c=>!c.ws).map(c=>c.uid).sort();
 const target=(c,k)=>c.ws||(kinds.length?kinds[(free.indexOf(c.uid)+wkIdx(k))%kinds.length]:null);
 const fits=(c,p)=>{if(homeOf(c.uid)!==(p.hub||O.hub))return false;if(!p.duties.every((d,i)=>!i||d.start-p.duties[i-1].end>=10*HR))return false;if(!p.types.every(k=>c.rt.includes(k)))return false;const s=st[c.uid];
  if(s.iv.some(([a,b])=>p.start<b+12*HR&&p.end+12*HR>a))return false;if(!p.duties.every(d=>avOk(c,d)))return false;
  const ds=new Set(s.days);p.duties.forEach(d=>{ds.add(dayKey(d.start));ds.add(dayKey(d.end-MIN))});if(ds.size>days*5/7+.01)return false;
  const sorted=[...ds].sort();let run=1;for(let i=1;i<sorted.length;i++){run=sorted[i]===addDays(sorted[i-1],1)?run+1:1;if(run>6)return false}return true};
 const take=(c,p)=>{const s=st[c.uid];s.bm+=p.bm;s.iv.push([p.start,p.end]);s.cnt[p.sh]++;p.duties.forEach(d=>{s.days.add(dayKey(d.start));s.days.add(dayKey(d.end-MIN))});assigned.push({uid:c.uid,p});p.done=1};
 const assigned=[];
 for(let n=0;n<days;n++){const k=addDays(fromK,n),L=P.filter(p=>p.k===k);
  /* 1. Durchgang: jede Schicht an jemanden, dessen Wunsch/Wechsel passt */
  for(const p of L){const ok=C.filter(c=>target(c,k)===p.sh&&fits(c,p)).sort((a,b)=>st[a.uid].bm-st[b.uid].bm);if(ok.length)take(ok[0],p)}
  /* 2. Durchgang: Rest an alle, die können – wer die Schichtart bisher am seltensten hatte, zuerst */
  for(const p of L){if(p.done)continue;const ok=C.filter(c=>fits(c,p)).sort((a,b)=>(st[a.uid].cnt[p.sh]-st[b.uid].cnt[p.sh])*600+(st[a.uid].bm-st[b.uid].bm)/60);if(ok.length)take(ok[0],p)}}
 const open=P.filter(p=>!p.done);
 const duties=[];for(const {uid,p} of assigned)p.duties.forEach((d,i)=>duties.push({uid,k:dayKey(d.start),sh:p.sh,start:d.start,end:d.end,bm:d.bm,at:d.at,ns:!isHub(d.at),back:i===p.duties.length-1&&d.at!==p.hub&&isHub(d.at)?p.hub:null,legs:d.legs.map(x=>({id:x.id,fn:x.fn,f:x.f,t:x.t,dep:x.dep,arr:x.arr,bm:x.bm,d:x.d,fid:x.fid}))}));
 O.ros={from:fromK,days,gen:now(),by:O.pilot,duties:duties.sort((a,b)=>a.start-b.start),open:open.length};feed(now(),`Schichtplan ${fDay(fromK)}–${fDay(addDays(fromK,days-1))} erstellt: ${duties.length} Dienste${open.length?`, ${open.length} Umläufe bleiben bei Firmen-Crews`:''}.`);return O.ros}
const shCnt=(R,uid)=>{const c={F:0,T:0,S:0,N:0,aN:0};let prev=null;const L=R.duties.filter(d=>d.uid===uid);for(const d of L){if(d.sh&&!(prev&&prev.ns))c[d.sh]++;prev=d}for(let n=0;n<R.days;n++){const k=addDays(R.from,n);if(!L.some(d=>d.k===k)&&aNof(L,k))c.aN++}return c};
const rosLeg=id=>{const R=O.ros;if(!R)return null;for(const d of R.duties)for(const x of d.legs)if(x.id===id)return d;return null};
function rosStale(){const R=O.ros;if(!R)return false;const t0=keyMs(R.from,0),cur=new Map(insts(t0-DAY,t0+(R.days+2)*DAY,'dep').map(x=>[x.id,x]));return R.duties.some(d=>d.end>now()&&d.legs.some(x=>{const y=cur.get(x.id);return!y||y.dep!==x.dep||y.fid!==x.fid}))}
/* Dienst abgeben */
function rosGive(i,u){const R=O.ros,d=R&&R.duties[i];if(!d)return;const c=crewList().find(q=>q.uid===u);if(!c)return;const types=[...new Set(d.legs.map(x=>(fItem(x.fid)||{}).key))];if(!types.every(k=>c.rt.includes(k)))return toast(`${c.name} hat keine Berechtigung für dieses Muster.`);
 if(R.duties.some(o=>o!==d&&o.uid===u&&o.start<d.end+10*HR&&o.end+10*HR>d.start))return toast(`${c.name} hätte dann zu wenig Ruhezeit.`);if(!avOk(c,d))toast(`Achtung: liegt außerhalb der Verfügbarkeit von ${c.name}.`);
 const from=(crewList().find(q=>q.uid===d.uid)||{}).name;d.uid=u;feed(now(),`Dienst am ${fDay(d.k)} von ${from} an ${c.name} abgegeben.`)}

/* ---------- Ansicht im Reiter Personal ---------- */
const ROS={k:null,days:7,view:null};
const legAc=x=>{const f=fItem(x.fid),a=fAc(f);return a?`${acName(a)} · ${f.reg}`:'Typ offen'};
function rosHTML(){const C=crewList(),R=O.ros,me=myUid();if(!ROS.view)ROS.view=me;if(!ROS.k){const t=now();ROS.k=addDays(dayKey(t),(7-WDI(dayKey(t)))%7||7)}
 const crewCards=C.map(c=>{const ed=canEditCrew(c.uid),av=avOf(c);return `<section class="card"><h3>${esc(c.name)}${c.uid===me?' <span class="small">(du)</span>':''}</h3>
  <p class="small" id="rtx-${esc(c.uid)}" style="margin:4px 0 8px">Typenberechtigungen: ${c.rt.length?c.rt.map(k=>esc(rtLab(k))).join(', '):'<span class="warn">noch keine</span>'}</p>
  ${ed?`<details><summary class="small">Berechtigungen bearbeiten</summary><div class="rtl">${rtTypes().map(({k,a})=>`<label class="chk small"><input type="checkbox" data-rt="${c.uid}" value="${k}"${c.rt.includes(k)?' checked':''}> ${esc(acName(a))}</label>`).join('')}</div></details>
  <details><summary class="small">Verfügbarkeit</summary><div class="avl">${WDN2.map((w,i)=>`<div class="avr"><b>${w}</b><label class="chk small"><input type="checkbox" data-avon="${c.uid}|${i}"${av[i]?' checked':''}> verfügbar</label>${av[i]?`<input type="time" data-avf="${c.uid}|${i}" value="${hhmm(av[i][0])}"><span>–</span><input type="time" data-avt="${c.uid}|${i}" value="${av[i][1]>=1440?'23:59':hhmm(av[i][1])}">`:''}</div>`).join('')}</div><p class="small">Ein Dienst muss im Fenster seines Starttags beginnen und enden.</p></details>
  ${hubsAll().length>1?`<label class="small" style="display:flex;gap:8px;align-items:center;margin-top:8px">Stationiert in <select data-chub="${c.uid}"${myRole()==='owner'||myRole()==='co'?'':' disabled'}>${hubsAll().map(h=>`<option value="${h}"${homeOf(c.uid)===h?' selected':''}>${h} · ${esc(A[h].c)}</option>`).join('')}</select></label>`:''}
  <label class="small" style="display:flex;gap:8px;align-items:center;margin-top:8px">Wunschschicht <select data-ws="${c.uid}">${[['','egal (Wechsel)'],['F','lieber Früh'],['T','lieber Tag'],['S','lieber Spät'],['N','lieber Nacht']].map(([v,n])=>`<option value="${v}"${c.ws===v?' selected':''}>${n}</option>`).join('')}</select></label>`:`<p class="small">Wunschschicht: ${c.ws?SHN[c.ws]:'egal'}</p>`}</section>`}).join('');
 let plan='';if(R){const mine=R.duties.map((d,i)=>Object.assign({i},d)).filter(d=>ROS.view==='*'||d.uid===ROS.view),bm=mine.reduce((s,d)=>s+d.bm,0),dh=mine.reduce((s,d)=>s+(d.end-d.start)/MIN,0);
  const rows=[];for(let n=0;n<R.days;n++){const k=addDays(R.from,n),ds=mine.filter(d=>d.k===k);rows.push(ds.length?ds.map(d=>`<tr><td><b>${fDay(k)}</b> ${shB(d.sh)}</td><td>${fH(d.start)}</td><td>${d.legs.map((x,i,a)=>`${i&&a[i-1].fid!==x.fid?`<span class="small warn">↪ Wechsel auf ${esc((fItem(x.fid)||{}).reg||'')}</span><br>`:''}<b>${esc(FNO(x))}</b> ${x.f}→${x.t} ${fH(x.dep)}–${fH(x.arr)}<br><span class="small">${esc(legAc(x))}</span>`).join('<br>')}${d.ns?`<br><span class="small warn">Nightstop ${d.at}</span>`:''}${d.back?`<br><span class="small">↩ Rückreise ${d.at} → ${d.back} als Gastflug (wird automatisch gebucht)</span>`:''}</td><td>${fH(d.end)}</td><td class="num">${hm((d.end-d.start)/MIN)}</td><td class="num">${hm(d.bm)}</td>
   <td>${(oc('staff')||d.uid===me)&&crewList().length>1?`<select data-give="${d.i}"><option value="">abgeben an …</option>${crewList().filter(c=>c.uid!==d.uid).map(c=>`<option value="${c.uid}">${esc(c.name)}</option>`).join('')}</select>`:''}</td></tr>`).join(''):(()=>{const an=ROS.view!=='*'&&aNof(mine,k);return an?`<tr class="free"><td><b>${fDay(k)}</b></td><td colspan="6"><b class="shN-t">a.N.</b> <span class="small">aus Nacht, Check-out ${fH(an.end)}</span></td></tr>`:`<tr class="free"><td><b>${fDay(k)}</b></td><td colspan="6"><b>FREI</b></td></tr>`})())}
  plan=`<div class="dsph" style="margin-top:18px"><div class="seg">${crewList().map(c=>`<button data-a="rosv" data-id="${c.uid}"${ROS.view===c.uid?' class="on"':''}>${esc(c.name)}</button>`).join('')}${crewList().length>1?`<button data-a="rosv" data-id="*"${ROS.view==='*'?' class="on"':''}>Alle</button>`:''}</div><span class="dspc"><button class="pri" data-a="rospdf"${ROS.view==='*'?' disabled':''}>Als PDF herunterladen</button><button data-a="rosprint">Druckansicht</button></span></div>
  <p class="small">Zeitraum ${fDay(R.from)}–${fDay(addDays(R.from,R.days-1))} · erstellt ${fT(R.gen)}${R.by?' von '+esc(R.by):''} · ${hm(bm)} Block, ${hm(dh)} Dienst${R.open?` · ${R.open} Umläufe ohne Echtspieler (Firmen-Crews)`:''}</p>
  ${(()=>{const nd=(R.duties||[]).find(d=>d.uid===myUid()&&d.start>now());return nd&&typeof myLoc==='function'&&nd.legs[0]&&nd.legs[0].f!==myLoc()&&!(O.trip&&O.trip.legs[O.trip.legs.length-1].t===nd.legs[0].f)?`<p class="warn small">Anreise nötig: du bist in ${esc(A[myLoc()].c)}, dein nächster Dienst beginnt ${fT(nd.start)} in ${esc(A[nd.legs[0].f].c)}. Im Flug-Tab unter „Reise planen“ buchen.</p>`:''})()}<p class="small">${(ROS.view==='*'?crewList():crewList().filter(c=>c.uid===ROS.view)).map(c=>{const q=shCnt(R,c.uid);return `${esc(c.name)}: ${q.F}× Früh · ${q.T}× Tag · ${q.S}× Spät · ${q.N}× Nacht${q.aN?` · ${q.aN}× a.N.`:''}`}).join(' &nbsp;|&nbsp; ')}</p>
  ${rosStale()?'<p class="dhint">Die Disposition hat sich geändert. Erstelle den Schichtplan neu, damit er wieder stimmt.</p>':''}
  ${rosBars(R,ROS.view)}<details class="rtab"><summary class="small">Als Tabelle mit allen Zeiten</summary><div class="scroll"><table class="stack ros"><thead><tr><th>Tag</th><th>Check-in</th><th>Flüge</th><th>Check-out</th><th class="num">Dienst</th><th class="num">Block</th><th></th></tr></thead><tbody>${rows.join('')}</tbody></table></div></details>`}
 return `<h2 style="margin-top:28px">Echtspieler &amp; Schichtpläne</h2><p class="small" style="margin-top:-6px">Trag deine Add-ons als Typenberechtigungen ein. Der Schichtplan verteilt disponierte Flüge fair auf euch, mit Ruhezeiten (12 h, im Hotel 10 h), höchstens 6 Diensttagen am Stück und mindestens 2 freien Tagen pro Woche. Was ihr davon fliegt, entscheidet ihr selbst, den Rest übernehmen Firmen-Crews.</p>
 <div class="g2">${crewCards}</div>
 <div class="card" style="margin-top:16px"><h3>Schichtplan erstellen</h3><div class="sgrid" style="margin-top:8px"><label class="small" for="rosk">Ab</label><input type="date" id="rosk" value="${ROS.k}"><label class="small" for="rosd">Dauer</label><select id="rosd">${[7,14].map(n=>`<option value="${n}"${ROS.days===n?' selected':''}>${n} Tage</option>`).join('')}</select></div>
 <div class="btns" style="margin:12px 0 0"><button class="pri" data-a="rosgen"${oc('staff')?'':' disabled'}>Schichtplan erstellen</button></div>${oc('staff')?'':'<p class="small">Erstellen dürfen Inhaber, Mitinhaber und Flottenchef.</p>'}</div>${plan}`}

/* ---------- PDF (eigener, kleiner Generator: A4, Helvetica, JPEG-Logo) ---------- */
function pdfMake(){const W=595.28,H=841.89,pages=[];let cur=null;const enc=s=>{const o=[];for(const ch of String(s)){const c=ch.charCodeAt(0);const map={'€':128,'–':150,'—':151,'„':132,'“':147,'”':148,'‚':130,'‘':145,'’':146,'…':133,'→':62,'⇄':62,'·':183};o.push(map[ch]!==undefined?map[ch]:c<256?c:63)}return o};
 const esc2=bytes=>bytes.map(b=>b===40||b===41||b===92?'\\'+String.fromCharCode(b):b<32||b>126?'\\'+b.toString(8).padStart(3,'0'):String.fromCharCode(b)).join('');
 const col=c=>{const h=c.replace('#','');return[0,2,4].map(i=>(parseInt(h.substr(i,2),16)/255).toFixed(3)).join(' ')};
 const api={W,H,page(){cur=[];pages.push(cur);return api},text(x,y,s,o={}){cur.push(`BT /${o.b?'F2':'F1'} ${o.s||10} Tf ${col(o.c||'#13252a')} rg ${x.toFixed(2)} ${(H-y).toFixed(2)} Td (${esc2(enc(s))}) Tj ET`);return api},
  rect(x,y,w,h,c){cur.push(`${col(c)} rg ${x.toFixed(2)} ${(H-y-h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);return api},box(x,y,w,h,f,s){cur.push(`${col(f)} rg ${col(s)} RG .6 w ${x.toFixed(2)} ${(H-y-h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re B`);return api},line(x1,y1,x2,y2,c,w=.5){cur.push(`${col(c)} RG ${w} w ${x1} ${H-y1} m ${x2} ${H-y2} l S`);return api},
  img:null,image(x,y,w,h){if(api.img)cur.push(`q ${w} 0 0 ${h} ${x} ${H-y-h} cm /Im1 Do Q`);return api},
  width(s,size,b){let n=0;for(const ch of String(s))n+=(/[iIl.,:;|!'’]/.test(ch)?.28:/[mwMW]/.test(ch)?.85:/[A-ZÄÖÜ]/.test(ch)?.68:.55)*(b?1.05:1);return n*size},
  blob(){const objs=[],add=s=>{objs.push(s);return objs.length};const te=new TextEncoder();
   const F1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'),F2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
   let IM=0;if(api.img)IM=add({img:api.img});const kids=[],pagesId=objs.length+1+pages.length*2;
   for(const p of pages){const st=p.join('\n'),cs=add(`<< /Length ${te.encode(st).length} >>\nstream\n${st}\nendstream`);kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Contents ${cs} 0 R /Resources << /Font << /F1 ${F1} 0 R /F2 ${F2} 0 R >>${IM?` /XObject << /Im1 ${IM} 0 R >>`:''} >> >>`))}
   add(`<< /Type /Pages /Kids [${kids.map(k=>k+' 0 R').join(' ')}] /Count ${kids.length} >>`);const cat=add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
   const parts=[],off=[];let len=0;const push=b=>{parts.push(b);len+=b.length};push(te.encode('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'));
   objs.forEach((o,i)=>{off.push(len);if(o&&o.img){const im=o.img;push(te.encode(`${i+1} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>\nstream\n`));push(im.bytes);push(te.encode('\nendstream\nendobj\n'))}else push(te.encode(`${i+1} 0 obj\n${o}\nendobj\n`))});
   const xr=len;push(te.encode(`xref\n0 ${objs.length+1}\n0000000000 65535 f \n${off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size ${objs.length+1} /Root ${cat} 0 R >>\nstartxref\n${xr}\n%%EOF`));return new Blob(parts,{type:'application/pdf'})}};return api}
function jpegInfo(dataUrl){if(!dataUrl||!/^data:image\/jpe?g;base64,/.test(dataUrl))return null;const bin=atob(dataUrl.split(',')[1]),b=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);
 let i=2;while(i<b.length){if(b[i]!==0xFF){i++;continue}const m=b[i+1];if(m>=0xC0&&m<=0xC3)return{bytes:b,h:(b[i+5]<<8)|b[i+6],w:(b[i+7]<<8)|b[i+8]};i+=2+((b[i+2]<<8)|b[i+3])}return null}
const airLogo=()=>O.logo||null;
function rosPdf(uid){const R=O.ros;if(!R)return;const c=crewList().find(q=>q.uid===uid)||{name:O.pilot,rt:[]},mine=R.duties.filter(d=>d.uid===uid),P=pdfMake(),red='#c8302b',ink='#13252a',mute='#5a6a6f',lg=jpegInfo(airLogo());if(lg)P.img=lg;
 const kw=(()=>{const d=new Date(keyMs(R.from,12)),t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y0)/864e5+1)/7)})();
 let y=0;const head=()=>{P.page();P.rect(0,0,P.W,6,red);if(lg){const h=62,w=h*lg.w/lg.h;P.image(40,22,w,h)}P.text(lg?150:40,44,O.air.n,{s:18,b:1});P.text(lg?150:40,62,`Dienstplan KW ${kw} · ${fDay(R.from)}–${fDay(addDays(R.from,R.days-1))}`,{s:11,c:mute});
  const x0=lg?150:40,mx=Math.floor((P.W-40-x0)/(9.5*.5)),parts=[`${c.name} · Typenberechtigungen:`,...(c.rt.length?c.rt.map((k,i,L)=>rtLab(k)+(i<L.length-1?',':'')):['–'])],lines=[];let ln='';
  for(const w of parts){if(ln&&(ln+' '+w).length>mx){lines.push(ln);ln=w}else ln=ln?ln+' '+w:w}if(ln)lines.push(ln);
  lines.forEach((t,i)=>P.text(x0,80+i*12,t,{s:9.5,c:mute}));const ex=Math.max(0,lines.length-1)*12;P.line(40,98+ex,P.W-40,98+ex,'#dde2df',1);y=118+ex};const thead=()=>{
  const hd=[['Tag',40],['Check-in',108],['Flüge',158],['UTC',318],['Flugzeug',384],['Check-out',434],['Dienst',484],['Block',526]];P.rect(40,y-12,P.W-80,18,'#f4f2ed');hd.forEach(([t,x])=>P.text(x+3,y,t,{s:8.5,b:1,c:mute}));y+=16};
 head();y=pdfWeek(P,R,mine,y);if(y>640){P.page();y=50}thead();let bm=0,dh=0;
 for(let n=0;n<R.days;n++){const k=addDays(R.from,n),ds=mine.filter(d=>d.k===k);if(!ds.length){if(y>780){head();thead()}P.text(43,y+4,fDay(k),{s:9.5,b:1});{const an=aNof(mine,k);if(an)P.text(161,y+4,`a.N.  (aus Nacht, Check-out ${fH(an.end)})`,{s:9.5,b:1,c:'#7a4bb0'});else P.text(161,y+4,'FREI',{s:9.5,b:1,c:'#1b7a4d'})}P.line(40,y+12,P.W-40,y+12,'#eeeeea');y+=22;continue}
  for(const d of ds){const hgt=Math.max(22,d.legs.length*23+(d.ns?13:0)+9);if(y+hgt>800){head();thead()}P.rect(40,y-6,3,hgt-4,red);P.text(47,y+4,fDay(k),{s:9.5,b:1});if(d.sh)P.text(47,y+15,SHN[d.sh],{s:7.5,b:1,c:d.sh==='F'?'#1b7a4d':d.sh==='T'?'#b07d00':d.sh==='S'?'#2b6ea8':'#7a4bb0'});P.text(111,y+4,fH(d.start),{s:9.5});
   d.legs.forEach((x,i)=>{const ly=y+4+i*23;P.text(206,ly+10,legAc(x),{s:7.5,c:mute});P.text(161,ly,x.fn?FNO(x):'-',{s:9.5,b:1});P.text(206,ly,`${x.f}-${x.t}  ${fH(x.dep)}-${fH(x.arr)}`,{s:9});P.text(321,ly,`${fZ(x.dep).replace(/Z$/,'')}-${fZ(x.arr)}`,{s:8,c:mute});P.text(387,ly,(fItem(x.fid)||{}).reg||'',{s:8.5,c:mute})});
   if(d.ns)P.text(161,y+4+d.legs.length*23,`Nightstop ${d.at} · ${(A[d.at]||{}).c||''}`,{s:8.5,c:'#a67c00'});P.text(437,y+4,fH(d.end),{s:9.5});P.text(487,y+4,hm((d.end-d.start)/MIN),{s:9.5});P.text(529,y+4,hm(d.bm),{s:9.5});
   P.line(40,y+hgt-8,P.W-40,y+hgt-8,'#eeeeea');y+=hgt;bm+=d.bm;dh+=(d.end-d.start)/MIN}}
 if(y>760){head();thead()}y+=10;P.rect(40,y-12,P.W-80,26,'#f4f2ed');P.text(48,y+4,`Summe: ${mine.length} Dienste · ${hm(bm)} h Block · ${hm(dh)} h Dienst`,{s:10,b:1});
 P.text(40,826,`Erstellt ${fT(now())} mit Left Seat · Zeiten in deutscher Ortszeit, Spalte UTC in Weltzeit · Dienstbeginn 60 min vor Abflug, Dienstende 30 min nach Landung`,{s:7.5,c:mute});
 const blob=P.blob(),name=`Dienstplan-${O.air.icao}-${c.name.replace(/\s+/g,'_')}-KW${kw}.pdf`;dlSave(name,blob,'PDF gespeichert.','PDF konnte nicht gespeichert werden, nimm die Druckansicht.');return blob}
function rosPrint(uid){const R=O.ros;if(!R)return;const c=crewList().find(q=>q.uid===uid)||{name:O.pilot,rt:[]},mine=R.duties.filter(d=>d.uid===uid);let rows='';
 for(let n=0;n<R.days;n++){const k=addDays(R.from,n),ds=mine.filter(d=>d.k===k);rows+=ds.length?ds.map(d=>`<tr><td><b>${fDay(k)}</b>${d.sh?'<br><small>'+SHN[d.sh]+'</small>':''}</td><td>${fH(d.start)}</td><td>${d.legs.map(x=>`<b>${esc(FNO(x))}</b> ${x.f}→${x.t} ${fH(x.dep)}–${fH(x.arr)} (${fZ(x.dep)})<br><small>${esc(legAc(x))}</small>`).join('<br>')}${d.ns?`<br><i>Nightstop ${d.at}</i>`:''}</td><td>${fH(d.end)}</td><td>${hm((d.end-d.start)/MIN)}</td><td>${hm(d.bm)}</td></tr>`).join(''):(()=>{const an=aNof(mine,k);return `<tr><td><b>${fDay(k)}</b></td><td colspan="5"><b>${an?'a.N.</b> aus Nacht, Check-out '+fH(an.end):'FREI</b>'}</td></tr>`})()}
 const box=document.createElement('div');box.className='printbox';box.innerHTML=`<div class="pbar"><button data-a="rosprintx">Schließen</button><button class="pri" onclick="window.print()">Drucken / Als PDF sichern</button></div><div class="psheet">${airLogo()?`<img src="${airLogo()}" alt="">`:''}<h1>${esc(O.air.n)}</h1><p>Dienstplan ${fDay(R.from)}–${fDay(addDays(R.from,R.days-1))} · ${esc(c.name)} · ${c.rt.map(k=>esc(rtLab(k))).join(', ')}</p><table><thead><tr><th>Tag</th><th>Check-in</th><th>Flüge</th><th>Check-out</th><th>Dienst</th><th>Block</th></tr></thead><tbody>${rows}</tbody></table></div>`;document.body.appendChild(box);document.body.classList.add('printing')}

/* ---------- Logo ---------- */
function logoBox(){const L=airLogo();return `<section class="card" style="margin-top:24px"><h3>Logo</h3><p class="small">Erscheint auf den Dienstplänen.${isMP()?' Gilt für die ganze Airline.':''}</p>${L?`<img class="logop" src="${L}" alt="Logo">`:''}
 <div class="btns"><button data-a="logoup"${oc('company')?'':' disabled'}>Logo hochladen</button><input type="file" id="logofile" accept="image/*" hidden><button data-a="logodaju"${oc('company')?'':' disabled'}>DaJu-Logo verwenden</button>${L?`<button data-a="logodel"${oc('company')?'':' disabled'}>Entfernen</button>`:''}</div>${typeof logoGallery==='function'?logoGallery():''}${typeof tailBox==='function'?tailBox():''}</section>`}
function logoRead(file){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,420/im.width,300/im.height),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(im,0,0,cv.width,cv.height);O.logo=cv.toDataURL('image/jpeg',.88);saveAll();render();toast('Logo gespeichert.')};im.src=r.result};r.readAsDataURL(file)}

/* ---------- Ereignisse ---------- */
document.addEventListener('change',e=>{if(SH.mode!=='own'||!O)return;const t=e.target,ds=t.dataset;
 if(ds.rt){if(!canEditCrew(ds.rt))return;LASTEDIT=Date.now();const x=crewx(ds.rt);x.rt=t.checked?[...new Set(x.rt.concat(t.value))]:x.rt.filter(k=>k!==t.value);saveAll();const p=document.getElementById('rtx-'+ds.rt);if(p)p.innerHTML='Typenberechtigungen: '+(x.rt.length?x.rt.map(k=>esc(rtLab(k))).join(', '):'<span class="warn">noch keine</span>')}
 else if(ds.avon||ds.avf||ds.avt){const[u,i]=(ds.avon||ds.avf||ds.avt).split('|');if(!canEditCrew(u))return;const x=crewx(u);x.av=x.av||AVDEF();const w=+i;
  LASTEDIT=Date.now();if(ds.avon)x.av[w]=t.checked?[0,1440]:null;else if(x.av[w]){if(ds.avf)x.av[w][0]=mm(t.value);else x.av[w][1]=t.value==='23:59'?1440:mm(t.value)}saveAll();if(ds.avon)render()}
 else if(ds.chub!==undefined&&t.tagName==='SELECT'){if(!(myRole()==='owner'||myRole()==='co'))return;crewx(ds.chub).hub=t.value;saveAll();render()}
 else if(ds.ws!==undefined&&t.tagName==='SELECT'){if(!canEditCrew(ds.ws))return;LASTEDIT=Date.now();crewx(ds.ws).ws=t.value;saveAll()}
 else if(t.id==='rosk'){ROS.k=t.value||ROS.k}else if(t.id==='rosd'){ROS.days=+t.value}
 else if(ds.give){if(t.value){rosGive(+ds.give,t.value);saveAll();render()}}
 else if(t.id==='logofile'&&t.files&&t.files[0]){if(!oc('company'))return;logoRead(t.files[0]);t.value=''}});
function rosAct(a,id){switch(a){
 case'rosgen':{if(!needP('staff'))return true;if(!crewList().some(c=>c.rt.length))return toast('Trag zuerst Typenberechtigungen ein.'),true;const R=genRoster(ROS.k,ROS.days);saveAll();toast(`${R.duties.length} Dienste verteilt.`);break}
 case'rosv':ROS.view=id;break;case'rospdf':rosPdf(ROS.view);return true;case'rosprint':rosPrint(ROS.view);return true;
 case'rosprintx':{const b=document.querySelector('.printbox');if(b)b.remove();document.body.classList.remove('printing');return true}
 case'logoup':{const i=$('#logofile');if(i)i.click();return true}case'logodaju':if(!needP('company'))return true;O.logo=LOGO_DAJU;O.logoId=null;saveAll();break;case'logodel':if(!needP('company'))return true;O.logo=null;O.logoId=null;saveAll();break;
 default:return false}render();return true}

/* Balkenansicht: Zeile pro Tag (bei „Alle“ pro Tag und Spieler), Dienst-Rahmen mit Flugbalken, Start oben, Ziel unten */
function rosBars(R,view){const C=crewList(),pct=(ms,k)=>clamp((ms-keyMs(k,0))/DAY*100,0,100),rows=[];
 const who=view==='*'?C:C.filter(c=>c.uid===view);
 for(let n=0;n<R.days;n++){const k=addDays(R.from,n);for(const c of who){const all=R.duties.filter(d=>d.uid===c.uid),ds=R.duties.map((d,i)=>Object.assign({i},d)).filter(d=>d.uid===c.uid&&d.k===k),an=aNof(all,k),t0k=keyMs(k,0);
  const carry=an?`<div class="rduty" style="left:0;width:${Math.max(.8,pct(an.end,k))}%"></div>${an.legs.filter(x=>x.arr>t0k).map(x=>{const w=Math.max(.6,pct(x.arr,k));return `<div class="rleg" style="left:0;width:${w}%" title="${esc(FNO(x)+' · '+apFull(x.f)+' → '+apFull(x.t))} bis ${fH(x.arr)}"><span>${esc(x.fn||'—')}</span><b class="rd">${x.t}</b></div>`}).join('')}`:'';
  const inner=carry+ds.map(d=>{const L=pct(d.start,k),W=Math.max(.8,pct(d.end,k)-L);return `<div class="rduty" style="left:${L}%;width:${W}%"></div>${d.legs.map(x=>{const l=pct(x.dep,k),w=Math.max(.6,pct(x.arr,k)-l);
   return `<div class="rleg" style="left:${l}%;width:${w}%" title="${esc(FNO(x)+' · '+apFull(x.f)+' → '+apFull(x.t))} · ${fH(x.dep)}–${fH(x.arr)} · ${esc(legAc(x))}"><b class="ro">${x.f}</b><span>${esc(x.fn||'—')}</span><b class="rd">${x.t}</b></div>`}).join('')}${d.ns?`<span class="rns" style="left:${Math.min(92,L+W+.6)}%">🏨 ${d.at}</span>`:''}`}).join('');
  rows.push(`<div class="rrow${ds.length||an?'':' rfree'}"><div class="rlab"><b>${fDay(k)}</b>${ds.length?' '+shB(ds[0].sh):an?' <span class="shb shN">a.N.</span>':''}${view==='*'?`<span class="small">${esc(c.name)}</span>`:''}</div><div class="rtrk">${[6,12,18].map(h=>`<i class="rgl" style="left:${h/24*100}%"></i>`).join('')}${ds.length||an?inner:'<span class="rfr">FREI</span>'}</div></div>`)}}
 return `<div class="rbars"><div class="rrow rhead"><div class="rlab"></div><div class="rtrk">${[0,6,12,18,24].map(h=>`<em style="left:${h/24*100}%">${pad(h)}</em>`).join('')}</div></div>${rows.join('')}</div>
 <p class="small wleg"><span><i class="sw pln"></i>Flug (Start oben, Ziel unten)</span><span><i class="sw rdw"></i>Dienst (Check-in bis Check-out)</span><span>🏨 Nightstop</span></p>`}
/* Wochengrafik für das PDF; gibt die neue y-Position zurück */
function pdfWeek(P,R,mine,y){const red='#c8302b',ink='#13252a',mute='#5a6a6f',x0=110,x1=P.W-40,sc=(x1-x0)/1440,RH=40;P.text(40,y,'Wochenübersicht',{s:11,b:1});y+=14;
 for(let h=0;h<=24;h+=3)P.text(x0+h*60*sc-(h?4:0),y,pad(h),{s:7.5,c:mute});y+=6;
 for(let n=0;n<R.days;n++){const k=addDays(R.from,n),ds=mine.filter(d=>d.k===k),t0=keyMs(k,0),X=ms=>x0+clamp((ms-t0)/MIN,0,1440)*sc;if(y+RH>790){P.page();y=50}
  P.rect(x0,y,x1-x0,RH,'#f4f2ed');for(let h=3;h<24;h+=3)P.line(x0+h*60*sc,y,x0+h*60*sc,y+RH,'#dde2df',.4);P.text(40,y+23,fDay(k),{s:9,b:1});
  const an=aNof(mine,k);if(!ds.length&&!an)P.text(x0+6,y+23,'FREI',{s:9,b:1,c:'#1b7a4d'});
  if(an){P.box(X(t0),y+3,Math.max(2,X(an.end)-X(t0)),RH-6,'#ffffff','#b4b2a9');for(const x of an.legs.filter(q=>q.arr>t0)){const a=X(x.dep),w=Math.max(2,X(x.arr)-a);P.rect(a,y+15,w,10,red);if(w>22)P.text(a+w-P.width(x.t,6),y+12,x.t,{s:6,b:1,c:ink})}if(!ds.length)P.text(X(an.end)+6,y+23,'a.N.',{s:9,b:1,c:'#7a4bb0'})}
  for(const d of ds){P.box(X(d.start),y+3,Math.max(2,X(d.end)-X(d.start)),RH-6,'#ffffff','#b4b2a9');
   for(const x of d.legs){const a=X(x.dep),w=Math.max(2,X(x.arr)-a);P.rect(a,y+15,w,10,red);P.text(a+1.5,y+22.5,x.fn||'-',{s:6,b:1,c:'#ffffff'});P.text(a,y+12,x.f,{s:6,b:1,c:ink});P.text(a+w-P.width(x.t,6),y+33,x.t,{s:6,c:mute})}
   if(d.ns)P.text(Math.min(x1-30,X(d.end)+3),y+23,'Hotel',{s:7.5,c:'#a67c00'})}
  y+=RH+4}
 y+=10;P.rect(40,y-7,10,8,red);P.text(54,y,'Flug',{s:8,c:mute});P.box(90,y-7,10,8,'#ffffff','#b4b2a9');P.text(104,y,'Dienst (Check-in bis Check-out)',{s:8,c:mute});P.text(250,y,'Hotel = Nightstop',{s:8,c:'#a67c00'});return y+22}
