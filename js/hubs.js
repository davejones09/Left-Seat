/* Left Seat – mehrere Hubs: Strecken mit Start-Hub, Flugzeuge mit Heimat-Hub, Crews pro Hub.
   Dazu Standort und Reisen aller Mitglieder (O.mpos, airline-weit) und Reisen für andere buchen. */

/* ---------- Hubs ---------- */
const hubsAll=()=>[O.hub,...(O.hubs||[]).filter(h=>h!==O.hub&&A[h])];
const isHub=i=>!!i&&(i===O.hub||(O.hubs||[]).includes(i));
const rH=r=>r&&r.h&&isHub(r.h)?r.h:O.hub;
const rHid=rid=>rH(O.routes.find(q=>q.id===rid));
const fHub=f=>f&&f.hub&&isHub(f.hub)?f.hub:O.hub;
const curH=()=>isHub(RFL.h)?RFL.h:O.hub;
const hubCost=i=>{const s=Math.min(4,Math.max(1,A[i].sz||1));return{open:[0,8e5,1.5e6,4e6,8e6][s],mon:[0,25e3,40e3,90e3,160e3][s]}};
const hubRep=()=>40+15*(hubsAll().length-1);
const hubOk=x=>x&&(x.sz||1)>=2&&!isHub(x.i);
/* Strecke zwischen zwei eigenen Hubs (Touren zum anderen Hub) */
const hubLink=r=>!!r&&isHub(r.t)&&r.t!==rH(r);
/* gibt es diese Verbindung schon (egal von welchem Hub aus)? */
const rtExists=(h,t,kind)=>O.routes.some(r=>rk(r)===kind&&((rH(r)===h&&r.t===t)||(rH(r)===t&&r.t===h)));

function hubOpen(i){if(!needP('net'))return;const x=A[i];if(!hubOk(x))return toast('Hier geht kein Hub (mindestens regionaler Flughafen).');
 if((O.rep||0)<hubRep())return toast(`Für den nächsten Hub braucht ihr Ruf ${hubRep()}.`);const c=hubCost(i);if(O.money<c.open)return toast('Dafür reicht das Geld nicht.');
 O.hubs=(O.hubs||[]).concat(i);O.money-=c.open;const L=led(monthKey(now()));L.cost.hub=(L.cost.hub||0)+c.open;crewsH(i);RFL.h=i;
 feed(now(),`Neuer Hub ${locName(i)} eröffnet (${eur(c.open)}, laufend ${eur(c.mon)} pro Monat).`);saveAll();render();toast(`Hub ${i} eröffnet.`)}
function hubCloseWhy(i){if(i===O.hub)return'Firmensitz';if(O.routes.some(r=>rH(r)===i||r.t===i&&hubLink(r)))return'noch Strecken';if(O.fleet.some(f=>fHub(f)===i))return'noch Flugzeuge stationiert';const C=crewsH(i);if(C.R+C.N+C.W)return'noch Crews';
 if(Object.values(O.crewx||{}).some(x=>x.hub===i))return'noch Mitglieder stationiert';return null}
function hubClose(i){if(!needP('net'))return;const w=hubCloseWhy(i);if(w)return toast(`Hub ${i} lässt sich nicht schließen: ${w}.`);O.hubs=(O.hubs||[]).filter(h=>h!==i);if(O.crewsH)delete O.crewsH[i];if(RFL.h===i)RFL.h=O.hub;
 feed(now(),`Hub ${locName(i)} geschlossen.`);saveAll();render()}
/* tägliche Basiskosten der Zusatz-Hubs */
const hubDay=()=>hubsAll().slice(1).reduce((s,h)=>s+hubCost(h).mon,0)/30;

/* ---------- Crews pro Hub ---------- */
function crewsH(h){O.crewsH=O.crewsH||{};if(!O.crewsH[O.hub])O.crewsH[O.hub]=Object.assign({R:0,N:0,W:0},O.crews||{});return O.crewsH[h]||(O.crewsH[h]={R:0,N:0,W:0})}
function crewSync(){const t={R:0,N:0,W:0};for(const h of hubsAll()){const c=crewsH(h);for(const g in t)t[g]+=c[g]||0}O.crews=t}
const needH=h=>{const n={R:0,N:0,W:0};O.fleet.forEach(f=>{const a=fAc(f);if(a&&fHub(f)===h)n[grpOf(a)]+=CREWN[grpOf(a)]});return n};
function crewSet(h,g,n){const C=crewsH(h),d=n-(C[g]||0);if(d>0){const c=d*HIRE;O.money-=c;led(monthKey(now())).cost.staff+=c}C[g]=Math.max(0,n);crewSync();saveAll();render()}
/* Crew-Rückreise nach einer Tour zum anderen Hub: Firmen-Crews fliegen als Gastflug zurück */
const CREWP={R:3,N:6,W:12};
function crewBack(x,a){if(!x.rid||x.ferry)return 0;const r=O.routes.find(q=>q.id===x.rid);if(!hubLink(r))return 0;const S=(O.series||[]).find(q=>q.id===x.sid);if(!S||!S.dir)return 0;
 const km=x.d*NM_KM,c=Math.round((40+km*.08)*CREWP[grpOf(a)]);const L=led(monthKey(x.arr));L.cost.travel=(L.cost.travel||0)+c;O.money-=c;return c}

/* ---------- Heimat-Hub der Flugzeuge ---------- */
const HHS={fid:null};
function hhSheet(){const f=fItem(HHS.fid);if(!f)return'';const a=fAc(f),cur=fHub(f),H=hubsAll().filter(h=>h!==cur);
 return `<div class="sheet"><div class="sin"><div class="sh"><h3>Heimat-Hub · ${esc(f.reg)}</h3><button data-a="hhx" aria-label="Schließen">×</button></div>
 <p>${esc(acName(a))} ist in <b>${esc(locName(cur))}</b> stationiert.</p>${H.length?H.map(h=>{const d=Math.round(dist(A[cur],A[h])),bm=bmFT(cur,h,a.kt),ok=d<=a.range*.9,c=Math.round(a.burn*bm/60*fuelP(dayKey(now()))+d*1.1);
  return `<div class="sugc"><div class="sugh"><b>${apFlag(h)} ${esc(locName(h))}</b><span class="small">${d} nm · ${dur(bm)}</span></div>
  <div class="btns" style="margin:6px 0 0"><button class="pri" data-a="hhgo" data-id="${f.id}|${h}|f"${ok?'':' disabled'}>Mit Überführung (${eur(c)}, in 2 h)</button><button data-a="hhgo" data-id="${f.id}|${h}|t">Ohne Überführung</button></div>
  <p class="small" style="margin:6px 0 0">Ohne Überführung: Du bringst den Flieger selbst über eine Hub-Strecke hin. Bis dahin meldet die Disposition, wo er steht.</p></div>`}).join(''):'<p class="small">Ihr habt nur einen Hub. Neue Hubs eröffnest du im Tab Strecken.</p>'}</div></div>`}
function hhGo(id){if(!needP('fleet'))return;const[fid,h,m]=id.split('|'),f=fItem(fid),a=fAc(f);if(!f||!a||!isHub(h))return;const from=fHub(f);
 if(m==='f'){const d=Math.round(dist(A[from],A[h])),bm=bmFT(from,h,a.kt),dep=Math.ceil((now()+2*HR)/(5*MIN))*5*MIN,c=Math.round(a.burn*bm/60*fuelP(dayKey(now()))+d*1.1);
  O.extra=(O.extra||[]).concat([{id:`HH|${fid}|${dep}`,rid:null,f:from,t:h,dep,arr:dep+bm*MIN,bm,d,fid,ferry:1,fn:'9HH'}]);O.money-=c;const L=led(monthKey(now()));L.cost.fuel=(L.cost.fuel||0)+c}
 f.hub=h;HHS.fid=null;feed(now(),`${f.reg} ist jetzt in ${locName(h)} stationiert${m==='f'?' (Überführung geplant)':''}.`);saveAll();render()}

/* ---------- Standorte und Reisen der Mitglieder ---------- */
/* O.mpos[uid] = {loc, trip, at, bk:{id,trip,by,at}} – bk = von jemand anderem gebucht */
const mpos=()=>O.mpos||(O.mpos={});
const homeOf=uid=>{const x=(O.crewx||{})[uid];return x&&isHub(x.hub)?x.hub:O.hub};
function posSync(){const me=myId(),P=mpos(),p=P[me]||{};let ch=false;
 if(p.bk&&p.bk.id!==O.tripBk){O.tripBk=p.bk.id;if(p.bk.trip){O.trip=p.bk.trip;const L=O.trip.legs,f=L[0],l=L[L.length-1];feedU(`${p.bk.by} hat dir eine Reise gebucht: ${f.f} → ${l.t}, Abflug ${fT(f.dep)}.`);O.note=`${p.bk.by} hat dir eine Reise nach ${A[l.t].c} gebucht (Abflug ${fT(f.dep)}).`}
  else if(O.trip){O.trip=null;feedU(`${p.bk.by} hat deine Reise storniert.`)}ch=true}
 const cur={loc:myLoc(),trip:O.trip||null},J=v=>JSON.stringify(v);if(J({loc:p.loc,trip:p.trip||null})!==J(cur)){P[me]=Object.assign({},p,cur,{at:now()});ch=true}return ch}
function posOf(uid){if(uid===myId())return{loc:myLoc(),trip:O.trip};const p=mpos()[uid]||{},T=p.trip||null,s=T?tripState(T):null;if(s&&s.st==='done')return{loc:T.legs[T.legs.length-1].t,trip:null};return{loc:A[p.loc]?p.loc:homeOf(uid),trip:T}}
function posTxt(uid){const p=posOf(uid),s=p.trip?tripState(p.trip):null,L=p.trip?p.trip.legs:null;
 if(s&&s.st!=='done'){const l=L[L.length-1];if(s.st==='air')return `✈ <b>unterwegs</b> · ${esc(s.leg.f)}→${esc(s.leg.t)}, landet ${fH(s.leg.arr)}${s.leg.t!==l.t?` · Ziel ${esc(l.t)}`:''}`;
  const n=s.st==='wait'?L[s.i]:L[0];return `📍 ${esc(p.loc)} · Gastflug <b>${esc(legName(n))}</b> ${esc(n.f)} → ${esc(l.t)}, ${fT(n.dep)}`}
 return `📍 ${esc(p.loc)}${A[p.loc]?' · '+esc(A[p.loc].c):''}${p.loc!==homeOf(uid)?` <span class="small">(Heimat ${esc(homeOf(uid))})</span>`:''}`}
const legName=x=>x.kind==='own'?FNO(x):x.kind==='rail'?'Bahn':(x.fn||x.car||'');
/* Reise für ein anderes Mitglied buchen oder stornieren (nur Inhaber/Mitinhaber) */
const canBookFor=()=>myRole()==='owner'||myRole()==='co';
function bookFor(uid,trip){const P=mpos(),p=P[uid]||{};P[uid]=Object.assign({},p,{trip,at:now(),bk:{id:nid('BK'),trip,by:O.pilot,at:now()}})}
/* automatische Rückreise nach einer Tour zum anderen Hub (eigener Spieler) */
function backTick(){if(O.trip||O.active||!isMP()&&!O.ros)return false;const me=myUid(),home=homeOf(me),here=myLoc(),t=now();if(here===home||!isHub(here))return false;
 const R=O.ros;if(!R)return false;const last=R.duties.filter(d=>d.uid===me&&d.end<=t&&d.at===here).pop(),next=R.duties.find(d=>d.uid===me&&d.start>t);if(!last||t-last.end>12*HR||O.backDone===last.start)return false;
 if(next&&next.legs[0]&&next.legs[0].f===here&&next.start-t<20*HR)return false;O.backDone=last.start;
 const opts=[dayKey(t),addDays(dayKey(t),1)].flatMap(k=>tripOptions(home,k)).filter(o=>o.legs.every(x=>x.kind!=='own'||x.ch!=='x')).sort((p,q)=>p.legs[p.legs.length-1].arr-q.legs[q.legs.length-1].arr);
 if(!opts.length){feedU(`Keine Rückreise von ${here} nach ${home} gefunden – bitte selbst buchen.`);return true}
 const o=opts[0];if(o.price){O.money-=o.price;const L=led(monthKey(t));L.cost.travel=(L.cost.travel||0)+o.price}O.trip={legs:o.legs.map(x=>Object.assign({},x)),price:o.price,at:t};
 feedU(`Rückreise nach der Tour gebucht: ${o.legs.map(x=>legName(x)+' '+x.f+'→'+x.t).join(', ')}, Abflug ${fT(o.legs[0].dep)}.`);return true}

/* ---------- Oberfläche: Hubs im Streckentab ---------- */
const HUBF={open:false,i:''};
function hubsHTML(){const H=hubsAll(),need=hubRep(),rep=O.rep||0;
 const rows=H.map((h,j)=>{const nr=O.routes.filter(r=>rH(r)===h).length,nf=O.fleet.filter(f=>fHub(f)===h).length,C=crewsH(h),why=hubCloseWhy(h);
  return `<tr><td><b>${apFlag(h)} ${h}</b> · ${esc(A[h].c)}${j?'':' <span class="small">Firmensitz</span>'}</td><td class="num">${nr}</td><td class="num">${nf}</td><td class="num">${C.R+C.N+C.W}</td><td class="num">${j?eur(hubCost(h).mon):'–'}</td><td>${j&&oc('net')?`<button data-a="hubclose" data-id="${h}"${why?` disabled title="${esc(why)}"`:''}>Schließen</button>`:''}</td></tr>`}).join('');
 const C=HUBF.open?APL.filter(x=>hubOk(x)).sort((p,q)=>p.c.localeCompare(q.c,'de')):[],sel=A[HUBF.i]&&hubOk(A[HUBF.i])?HUBF.i:'',c=sel?hubCost(sel):null;
 return `<section class="card" style="margin-bottom:16px"><div class="sugh"><h3 style="margin:0">Hubs</h3><span class="small">${H.length} ${H.length>1?'Hubs':'Hub'}</span>${oc('net')?`<button style="margin-left:auto" data-a="hubform"${HUBF.open?' class="on"':''}>+ Hub eröffnen</button>`:''}</div>
 <div class="scroll"><table class="stack"><thead><tr><th>Hub</th><th class="num">Strecken</th><th class="num">Flugzeuge</th><th class="num">Crews</th><th class="num">Basiskosten/Monat</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
 ${HUBF.open?`<div class="g2" style="margin-top:10px"><label>Neuer Hub<select id="hubnew"><option value="">Flughafen wählen …</option>${C.map(x=>`<option value="${x.i}"${x.i===sel?' selected':''}>${apFlag(x.i)} ${esc(x.c)} · ${x.i} · ${apSz(x)}</option>`).join('')}</select></label>
  <div>${c?`<p class="small" style="margin:22px 0 0">Eröffnung <b>${eur(c.open)}</b> · laufend <b>${eur(c.mon)}</b> pro Monat · ${Math.round(dist(A[O.hub],A[sel]))} nm vom Firmensitz</p>`:''}</div></div>
  <p class="small">${rep<need?`<span class="warn">Für den nächsten Hub braucht ihr Ruf ${need} (aktuell ${Math.round(rep)}).</span>`:`Ruf ${need} erreicht.`} Ab einem neuen Hub eröffnest du Strecken, stationierst Flugzeuge (Flotte → Heimat-Hub) und stellst dort Crews ein (Personal). Strecken zwischen zwei eigenen Hubs gehen auch – darüber kommen Flugzeuge mit Passagieren zum anderen Hub.</p>
  <div class="btns" style="margin:0"><button class="pri" data-a="hubopen" data-id="${sel}"${sel&&rep>=need&&O.money>=c.open?'':' disabled'}>Hub eröffnen</button></div>`:''}</section>`}
function hubAct(a,id){switch(a){
 case'hubform':HUBF.open=!HUBF.open;render();return true;
 case'hubopen':hubOpen(id);HUBF.open=false;HUBF.i='';return true;
 case'hubclose':if(!armB(`Hub ${id} wirklich schließen?`))return true;hubClose(id);return true;
 case'hhset':HHS.fid=id;render();return true;
 case'hhx':HHS.fid=null;render();return true;
 case'hhgo':hhGo(id);return true;
 case'crewh':{if(!needP('staff'))return true;const[h,g,v]=id.split('|');const C=crewsH(h);crewSet(h,g,v==='='?needH(h)[g]:(C[g]||0)+(+v));return true}}
 return false}
