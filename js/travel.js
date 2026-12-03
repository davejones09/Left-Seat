/* Left Seat – Standort und Reisen (Mitarbeiterflug/Jumpseat, fremde Airlines, Bahn), alles in Echtzeit.
   O.loc und O.trip sind pro Spieler (nicht geteilt); O.jsb (Mitflug-Buchungen auf eigenen Flügen) ist geteilt. */

const myLoc=()=>{if(!O.loc||!A[O.loc])O.loc=O.hub;return O.loc};
const locName=i=>A[i]?`${A[i].c} (${i})`:i;

/* ---------- Reisestatus ---------- */
function tripState(T){T=T||O.trip;if(!T)return null;const t=now(),L=T.legs;if(t<L[0].dep)return{st:'booked'};
 for(let i=0;i<L.length;i++){const x=L[i];if(t<x.dep)return{st:'wait',i,at:x.f};if(t<x.arr)return{st:'air',i,leg:x}}return{st:'done'}}
const travelling=()=>{const s=tripState();return!!s&&s.st!=='booked'};
/* Läuft bei jeder Simulation: Mitflug auflösen, Ankunft setzen */
function tripTick(){const T=O.trip;if(!T)return false;const t=now();let ch=false;
 for(const x of T.legs){if(x.kind!=='own'||x.res||t<x.dep)continue;
  const y=insts(x.dep-HR,x.dep+HR,'dep').find(q=>q.id===x.id);let res=null;
  if(!y||cxReason(y)||!isRel(y))res='x';else{const e=econX(y),fr=e.cargo,free=fr?0:e.seats-e.pax,J=O.jsb||{},oth=Object.entries(J).filter(([k,v])=>k.startsWith(x.id+'#')&&v.uid!==myId()),cab=oth.filter(([,v])=>v.res==='S').length,jtaken=oth.some(([,v])=>v.res==='J');
   res=!fr&&free-cab>0?'S':!jtaken?'J':'x'}
  x.res=res;const k=x.id+'#'+myId();O.jsb=O.jsb||{};if(res==='x')delete O.jsb[k];else O.jsb[k]={uid:myId(),pilot:O.pilot,res,dep:x.dep};
  if(res==='x'){const i=T.legs.indexOf(x);O.loc=x.f;O.trip=null;feedU(`Reise: ${FNO(x)} ${x.f}→${x.t} ${y&&cxReason(y)?'fällt aus':'ist ausgebucht'} – du bleibst in ${locName(x.f)}. Neue Reise planen.`);O.note=`Mitflug ${x.f}→${x.t} hat nicht geklappt (${y&&cxReason(y)?'Flug fällt aus':'kein Platz mehr'}). Du bist in ${A[x.f].c}.`;return true}
  ch=true}
 if(O.trip&&t>=T.legs[T.legs.length-1].arr){O.loc=T.legs[T.legs.length-1].t;O.trip=null;feedU(`Reise beendet: du bist jetzt in ${locName(O.loc)}.`);ch=true}
 return ch}
/* Hotel, solange man auswärts ist (einmal pro Tag, nur Spieler mit Standort ≠ Basis) */
function hotelTick(){const k=dayKey(now());if(O.hotelDay===k)return false;const away=myLoc()!==homeOf(myUid())&&!O.trip&&!O.active;O.hotelDay=k;if(!away)return false;
 const c=Math.round(110+(A[O.loc].sz||1)*25);const L=led(monthKey(now()));L.cost.travel=(L.cost.travel||0)+c;O.money-=c;feedU(`Hotel in ${A[O.loc].c}: ${eur(c)}.`);return true}

/* ---------- Verbindungen ---------- */
const RAILC=new Set(['DE','AT','CH','FR','IT','ES','PT','GB','NL','BE','LU','DK','NO','SE','FI','PL','CZ','SK','HU','SI','HR','BA','RS','ME','MK','AL','GR','BG','RO','EE','LV','LT']);
function railOk(f,t){const a=A[f],b=A[t];if(!a||!b)return false;const tg=x=>(x.tags||[]).includes('island');if(tg(a)||tg(b))return false;
 const c1=apCC(f),c2=apCC(t),eu=RAILC.has(c1)&&RAILC.has(c2),na=['US','CA'].includes(c1)&&['US','CA'].includes(c2);if(!eu&&!na)return false;
 if(['GB'].includes(c1)!==['GB'].includes(c2)&&!['FR','BE','NL','DE'].includes(c1==='GB'?c2:c1))return false;return dist(a,b)*NM_KM<=1200}
function priceF(dep){const h=(dep-now())/HR;return h<24?1.6:h<72?1.25:1}
function tripOptions(to,k,from,uid){const f=from||myLoc(),me=uid||myId(),t0=Math.max(now()+30*MIN,keyMs(k,0)),t1=keyMs(addDays(k,1),3),R=[];if(!A[to]||to===f)return R;
 /* eigene Airline: direkt oder über die Basis */
 const L=insts(t0,t1+DAY,'dep').filter(x=>x.rid&&!cxReason(x)&&isRel(x)&&x.dep>=t0&&x.dep<t1);
 const ownLeg=x=>{const e=econX(x),fr=!!e.cargo,free=fr?0:e.seats-e.pax,J=O.jsb||{},oth=Object.keys(J).filter(q=>q.startsWith(x.id+'#')&&J[q].uid!==me).length;return{kind:'own',id:x.id,fn:x.fn,f:x.f,t:x.t,dep:x.dep,arr:x.arr,ch:fr?(oth?'x':'J'):free-oth>8?'S':free-oth>0?'K':oth?'x':'J'}};
 for(const x of L){if(x.f!==f)continue;if(x.t===to)R.push({legs:[ownLeg(x)],price:0});
  else if(isHub(x.t)&&to!==x.t){const y=L.find(q=>q.f===x.t&&q.t===to&&q.dep>=x.arr+45*MIN);if(y)R.push({legs:[ownLeg(x),ownLeg(y)],price:0})}}
 /* Allianz-Partner und Mitflug-Abkommen: kostenlos */
 if(typeof allyLegs==='function')for(const x of allyLegs(f,to,t0,t1))R.push({legs:[x],price:0});
 /* KI-Airlines: direkt oder mit Umstieg an ihren Basen */
 for(const r of kiTrips(f,to,k,t0,t1))R.push(r);
 /* Bahn */
 if(railOk(f,to)){const km=dist(A[f],A[to])*NM_KM*1.25,h=km/(km<350?95:125)+.75+(km>500?.5:0);for(let hr=6;hr<=21;hr+=km>600?3:2){const dep=keyMs(k,hr,Math.round(hsh(f+to+hr)*5)*10);if(dep<t0)continue;R.push({legs:[{kind:'rail',car:'Bahn',f,t:to,dep,arr:dep+Math.round(h*60)*MIN,km}],price:Math.round((19+km*.13)*(priceF(dep)>1?1.3:1))})}}
 return R.map(r=>Object.assign(r,{dep:r.legs[0].dep,arr:r.legs[r.legs.length-1].arr})).sort((p,q)=>p.arr-q.arr||p.price-q.price).slice(0,14)}

/* ---------- Oberfläche ---------- */
const TRV={to:null,k:null,opts:null,who:null};
const trvWho=()=>isMP()&&canBookFor()&&TRV.who&&(O.members||{})[TRV.who]&&TRV.who!==myId()?TRV.who:null;
const chTxt={S:'<span class="pos">gute Chance</span>',K:'<span class="warn">knapp</span>',J:'<span class="warn">nur Jumpseat</span>',x:'<span class="neg">ausgebucht</span>'};
function legTxt(x){return x.kind==='own'?`${esc(FNO(x))} · eigene Airline · ${chTxt[x.ch]||''}`:x.kind==='ally'?`${esc(x.fn)} · ${esc(x.car)} (Partner) · ${chTxt[x.ch]||''}`:x.kind==='rail'?'🚆 Bahn':`✈ ${esc(x.fn?x.fn+' · ':'')}${esc(x.car)}${x.cg?' · <span class="warn">Jumpseat (Kooperation)</span>':kiAgOn(x.al)?' · <span class="pos">Mitarbeitertarif</span>':''}`}
function tripCard(){const T=O.trip,s=tripState();if(!T)return'';const L=T.legs,last=L[L.length-1];
 return `<section class="card trip"><h3>${s.st==='booked'?'Gebuchte Reise':'Unterwegs'} · ${locName(L[0].f)} → ${locName(last.t)}</h3>
 <ul class="tripl">${L.map((x,i)=>`<li class="${s.i===i&&s.st==='air'?'on':''}">${x.kind==='rail'?'🚆':'✈'} <b>${x.f} → ${x.t}</b> ${fT(x.dep)}–${fH(x.arr)} · ${legTxt(x)}${x.res?` · ${x.res==='S'?'Kabinenplatz':'Jumpseat'}`:''}</li>`).join('')}</ul>
 <p class="small">${s.st==='booked'?`Abreise ${fT(T.legs[0].dep)}`:s.st==='air'?`Ankunft in ${A[s.leg.t].c} um ${fH(s.leg.arr)}`:`Umstieg in ${A[s.at].c}`} · Ankunft am Ziel ${fT(last.arr)}${T.price?` · bezahlt ${eur(T.price)}`:' · kostenlos'}</p>
 ${s.st==='booked'?`<button data-a="trvcx">Reise stornieren${T.price?` (Gebühr ${eur(Math.round(T.price*.3))})`:''}</button>`:''}</section>`}
function travelHTML(){const here=myLoc(),s=tripState(),t=now();
 const deps=insts(t-10*MIN,t+24*HR,'dep').filter(x=>x.f===here&&x.rid&&!cxReason(x)).slice(0,8);
 return `<section class="card"><h3>📍 Du bist in ${esc(A[here].c)} <span class="small">${here}${apLand(here)?' · '+apFlag(here)+' '+esc(apLand(here)):''}</span></h3>
 ${s&&s.st!=='booked'?'<p class="small">Du bist unterwegs. Selbst fliegen geht wieder, sobald du angekommen bist.</p>':`<p class="small">Selbst fliegen kannst du nur Flüge, die hier starten.${here!==homeOf(myUid())?' Auswärts zahlt die Firma pro Nacht ein Hotel.':''}</p>
 ${deps.length?`<div class="scroll"><table class="stack"><thead><tr><th>Flug</th><th>Nach</th><th class="num">Abflug</th><th></th></tr></thead><tbody>${deps.map(x=>{const c=O.claims[x.id];return `<tr><td><b>${esc(FNO(x))}</b></td><td>${x.t} · ${esc(A[x.t].c)}</td><td class="num">${fT(x.dep)}</td><td>${!isRel(x)?'<span class="small">nicht freigegeben</span>':c&&c.st!=='rel'?'<span class="small">übernommen</span>':x.dep<t+6*HR&&x.dep>t-30*MIN&&!O.active&&!O.trip?`<button class="pri" data-a="oclaim" data-id="${esc(x.id)}">Selbst fliegen</button>`:'<span class="small">später</span>'}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="small">In den nächsten 24 Stunden startet hier kein eigener Flug.</p>'}`}</section>
 ${tripCard()}${O.trip&&!trvWho()?(isMP()&&canBookFor()?'<p class="small">Reisen für andere buchst du, sobald deine eigene Reise läuft, über Personal → Crew der Airline.</p>':''):tripPlanner()}`}
function tripPlanner(){const who=trvWho(),P=who?posOf(who):null,here=who?P.loc:myLoc(),hm0=homeOf(who||myUid());if(!TRV.to)TRV.to=here===hm0?'':hm0;if(!TRV.k)TRV.k=dayKey(now());
 const days=[0,1,2,3].map(i=>addDays(dayKey(now()),i));if(TRV.to&&A[TRV.to]&&!TRV.opts)TRV.opts=tripOptions(TRV.to,TRV.k,here,who||myId());
 const O2=TRV.opts||[],ids=isMP()&&canBookFor()?Object.keys(O.members||{}):[],wt=who&&P.trip&&tripState(P.trip)&&tripState(P.trip).st!=='done';
 return `<section class="card"><h3>Reise planen${who?' für '+esc(mName(who)):''}</h3>${ids.length>1?`<div class="sgrid" style="margin-bottom:8px"><label class="small" for="trvwho">Reise für</label><select id="trvwho">${ids.map(u=>`<option value="${esc(u)}"${(who||myId())===u?' selected':''}>${u===myId()?'Ich':esc(mName(u))}</option>`).join('')}</select></div>`:''}
 ${who?`<p class="small" style="margin:0 0 8px">${posTxt(who)}${wt&&tripState(P.trip).st==='booked'?` <button class="lnk" data-a="trvcxo" data-id="${esc(who)}">Reise stornieren</button>`:''}</p>`:''}${wt?'<p class="small">Diese Person ist schon unterwegs oder hat eine Reise. Erst stornieren, dann neu buchen.</p>':`<div class="sgrid"><label class="small" for="trvto">Ziel</label><input id="trvto" list="trvlist" placeholder="ICAO oder Stadt" value="${TRV.to?esc(TRV.to+' · '+A[TRV.to].c):''}"><datalist id="trvlist">${APL.map(a=>`<option value="${a.i} · ${esc(a.c)}">`).join('')}</datalist>
 <label class="small" for="trvk">Tag</label><select id="trvk">${days.map(k=>`<option value="${k}"${TRV.k===k?' selected':''}>${fDay(k)}</option>`).join('')}</select></div>
 ${TRV.to&&A[TRV.to]?(O2.length?`<div class="tripo">${O2.map((r,i)=>`<div class="sugc"><div class="sugh"><b>${fH(r.dep)} → ${fH(r.arr)}${(()=>{const n=Math.round((keyMs(dayKey(r.arr),12)-keyMs(dayKey(r.dep),12))/DAY);return n?` <span class="small">+${n}</span>`:''})()}</b><span class="small">${dur(Math.round((r.arr-r.dep)/MIN))} · ${r.legs.length>2?(r.legs.length-1)+' Umstiege':r.legs.length>1?'1 Umstieg':'direkt'}</span><b class="${r.price?'':'pos'}" style="margin-left:auto">${r.price?eur(r.price):'kostenlos'}</b></div>
  <p class="small" style="margin:4px 0">${r.legs.map(x=>`${x.f}→${x.t} ${fH(x.dep)} ${legTxt(x)}`).join(' · ')}</p><div class="btns" style="margin:6px 0 0"><button class="pri" data-a="trvbook" data-id="${i}"${r.legs.some(x=>x.ch==='x')?' disabled':''}>Buchen</button></div></div>`).join('')}</div>`:'<p class="small">An diesem Tag gibt es keine passende Verbindung. Anderen Tag oder anderes Ziel probieren.</p>'):'<p class="small">Ziel eingeben, z. B. die Basis oder den Abflugort deines nächsten Dienstes.</p>'}
 <p class="small">Eigene Flüge: kostenlos auf einem freien Platz, sonst auf dem Jumpseat – entschieden wird beim Abflug. Fremde Tickets und Bahn zahlt die Firma (Reisekosten).</p>`}</section>`}
function tripBook(i){const r=(TRV.opts||[])[+i];if(!r)return;const who=trvWho();
 if(who){const P=posOf(who);if(P.trip&&tripState(P.trip).st!=='done')return toast(`${mName(who)} hat schon eine Reise.`);if(r.legs[0].f!==P.loc)return toast('Die Reise startet nicht am Standort dieser Person.');
  const T={legs:r.legs.map(x=>Object.assign({},x)),price:r.price,at:now(),by:O.pilot};if(r.price){const L=led(monthKey(now()));L.cost.travel=(L.cost.travel||0)+r.price;O.money-=r.price}
  O.jsb=O.jsb||{};for(const x of r.legs)if(x.kind==='own')O.jsb[x.id+'#'+who]={uid:who,pilot:mName(who),res:null,dep:x.dep};bookFor(who,T);
  feedU(`Reise für ${mName(who)} gebucht: ${r.legs[0].f} → ${r.legs[r.legs.length-1].t}, ab ${fT(r.dep)}${r.price?' für '+eur(r.price):''}.`);TRV.opts=null;saveAll();render();toast(`Reise für ${mName(who)} gebucht.`);return}
 if(O.active)return toast('Du hast gerade einen Flug übernommen.');if(O.trip)return toast('Du hast schon eine Reise gebucht.');
 if(r.legs[0].f!==myLoc())return toast('Die Reise startet nicht an deinem Standort.');
 O.trip={legs:r.legs.map(x=>Object.assign({},x)),price:r.price,at:now()};if(r.price){const L=led(monthKey(now()));L.cost.travel=(L.cost.travel||0)+r.price;O.money-=r.price}
 O.jsb=O.jsb||{};for(const x of r.legs)if(x.kind==='own')O.jsb[x.id+'#'+myId()]={uid:myId(),pilot:O.pilot,res:null,dep:x.dep};
 feedU(`Reise gebucht: ${r.legs[0].f} → ${r.legs[r.legs.length-1].t}, ab ${fT(r.dep)}${r.price?' für '+eur(r.price):''}.`);TRV.opts=null;saveAll();render();toast('Reise gebucht.')}
function tripCancel(){const T=O.trip;if(!T||tripState().st!=='booked')return;const fee=Math.round(T.price*.3),back=T.price-fee;if(back){const L=led(monthKey(now()));L.cost.travel=(L.cost.travel||0)-back;O.money+=back}
 for(const x of T.legs)if(x.kind==='own'&&O.jsb)delete O.jsb[x.id+'#'+myId()];O.trip=null;feedU(`Reise storniert${fee?`, Gebühr ${eur(fee)}`:''}.`);saveAll();render()}
function tripCancelFor(uid){if(!canBookFor())return;const P=posOf(uid),T=P.trip;if(!T||tripState(T).st!=='booked')return;const fee=Math.round((T.price||0)*.3),back=(T.price||0)-fee;if(back){const L=led(monthKey(now()));L.cost.travel=(L.cost.travel||0)-back;O.money+=back}
 for(const x of T.legs)if(x.kind==='own'&&O.jsb)delete O.jsb[x.id+'#'+uid];bookFor(uid,null);feedU(`Reise von ${mName(uid)} storniert${fee?`, Gebühr ${eur(fee)}`:''}.`);saveAll();render()}
function trvAct(a,id){switch(a){case'trvcxo':if(!armB('Reise wirklich stornieren?'))return true;tripCancelFor(id);return true;case'trvfor':TRV.who=id;TRV.to=null;TRV.opts=null;O.tab='flight';saveAll();render();scrollTo(0,0);return true;case'trvbook':tripBook(id);return true;case'trvcx':if(!armB('Reise wirklich stornieren?'))return true;tripCancel();return true}return false}
document.addEventListener('change',e=>{const id=e.target.id;if(id==='trvk'){TRV.k=e.target.value;TRV.opts=null;render()}
 else if(id==='trvwho'){TRV.who=e.target.value===myId()?null:e.target.value;TRV.to=null;TRV.opts=null;render()}
 else if(id==='trvto'){const v=e.target.value.trim().toUpperCase().slice(0,4);const hit=A[v]?v:(APL.find(a=>a.c.toUpperCase()===e.target.value.trim().toUpperCase())||{}).i;if(hit){TRV.to=hit;TRV.opts=null;render()}else toast('Flughafen nicht gefunden.')}});
/* geteilte Mitflug-Buchungen aufräumen */
function jsbPrune(){const J=O.jsb||{},t=now();let ch=false;for(const k in J)if(J[k].dep<t-2*DAY){delete J[k];ch=true}return ch}
