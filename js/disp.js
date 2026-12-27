/* Left Seat – Disposition (Gantt im IVU-Stil), Monatsansicht, Live-Flüge, Typenkatalog (Inhaber-Modus) */

/* ---------- Live-Flüge ---------- */
function gcAt(a,b,f){const r=Math.PI/180,p1=a.lat*r,l1=a.lon*r,p2=b.lat*r,l2=b.lon*r,d=2*Math.asin(Math.sqrt(Math.sin((p2-p1)/2)**2+Math.cos(p1)*Math.cos(p2)*Math.sin((l2-l1)/2)**2));if(!d)return{lat:a.lat,lon:a.lon};
 const x1=Math.sin((1-f)*d)/Math.sin(d),x2=Math.sin(f*d)/Math.sin(d),x=x1*Math.cos(p1)*Math.cos(l1)+x2*Math.cos(p2)*Math.cos(l2),y=x1*Math.cos(p1)*Math.sin(l1)+x2*Math.cos(p2)*Math.sin(l2),z=x1*Math.sin(p1)+x2*Math.sin(p2);
 return{lat:Math.atan2(z,Math.hypot(x,y))/r,lon:Math.atan2(y,x)/r}}
const liveFrac=x=>clamp((now()-x.dep)/(x.arr-x.dep),0,1);
function liveTag(x){const p=Math.round(liveFrac(x)*100);return `<b class="live">● Live</b> <span class="small">${p} % · an ${fH(x.arr)}</span><div class="lbar"><i style="width:${p}%"></i></div>`}
let _lp={t:0,v:[]};
function livePlanes(){const t=now();if(t-_lp.t<10000)return _lp.v;const v=[];
 try{for(const x of insts(t-20*HR,t,'dep')){if(x.arr<=t||cxReason(x)||!isRel(x))continue;const F=A[x.f],T=A[x.t];if(!F||!T)continue;const fi=fItem(x.fid),ac=fAc(fi);if(MAPK!=='all'&&ac&&!mapKOk(isFr(ac)))continue;if(typeof mapFOk==='function'&&!mapFOk(fi))continue;const f=liveFrac(x),p=gcAt(F,T,f),q=gcAt(F,T,Math.min(1,f+.01)),c=O.claims[x.id];
  v.push({id:x.id,fid:x.fid,lat:p.lat,lon:p.lon,hd:brg(p,q),label:FNO(x),me:!!(c&&c.st!=='rel'),sil:typeof silOf==='function'?silOf(ac):null,sc:typeof silScale==='function'?silScale(ac):1,fr:!!(ac&&isFr(ac))})}
  if(typeof ferryPlanes==='function')v.push(...ferryPlanes())}catch(e){}
 _lp={t,v};return v}

/* ---------- Datenblatt und Typenkatalog ---------- */
const GRPN={R:'Regional',N:'Kurz-/Mittelstrecke',W:'Langstrecke'};
function dsheet(a,f){const g=grpOf(a),t=n=>(n/1000).toLocaleString('de-DE',{maximumFractionDigits:1})+' t';
 return `<dl class="kv dsk"><dt>Hersteller</dt><dd>${esc(a.mfr)}</dd><dt>ICAO / SimBrief</dt><dd>${esc(a.icao)} / ${esc(a.sb||a.icao)}</dd><dt>Klasse</dt><dd>${GRPN[g]||g}${isFr(a)?' · Frachter':''}</dd>
 <dt>${isFr(a)?'Nutzlast':'Sitze'}</dt><dd>${isFr(a)?t(plOf(a)):seatsOf(a)+' ('+M_().n+')'}</dd><dt>Reichweite</dt><dd>${a.range.toLocaleString('de-DE')} nm</dd><dt>Reisegeschwindigkeit</dt><dd>${a.kt} kt</dd><dt>Gipfelhöhe</dt><dd>FL${a.ceil||410}</dd>
 <dt>Pistenlänge</dt><dd>${a.rwy.toLocaleString('de-DE')} m</dd><dt>Verbrauch</dt><dd>${a.burn.toLocaleString('de-DE')} kg/h</dd><dt>Tank</dt><dd>${t(a.fuel)}</dd>
 <dt>MTOW / MLW</dt><dd>${t(a.mtow)} / ${t(a.mlw)}</dd><dt>MZFW / OEW</dt><dd>${t(a.mzfw)} / ${t(a.oew)}</dd><dt>Crews nötig</dt><dd>${CREWN[g]} ${g}-Crews</dd>
 <dt>Neupreis</dt><dd>${mio(acVal(a))}</dd><dt>Leasing neu</dt><dd>${eur(leaseOf(a,0))} / Monat</dd>
 ${f?`<dt>Alter</dt><dd>${(f.age||0).toFixed(1)} Jahre</dd><dt>Blockstunden</dt><dd>${Math.round(f.bh||0)} h</dd><dt>Einsatz</dt><dd>${Math.round(util(f.id))} / 140 h pro Woche</dd>`:''}</dl>`}
const CAT={mfr:'',cls:''};
function catHTML(){const pool=ACS.map((a,i)=>({a,k:'p'+i})).filter(x=>x.a.seg==='air'&&ctOk(x.a)),mfrs=[...new Set(pool.map(x=>x.a.mfr))].sort();
 const L=pool.filter(x=>(!CAT.mfr||x.a.mfr===CAT.mfr)&&(!CAT.cls||(CAT.cls==='F'?isFr(x.a):grpOf(x.a)===CAT.cls&&!isFr(x.a))));
 return `<h2 style="margin-top:28px">Typenkatalog</h2><p class="small" style="margin-top:-6px">Alle Muster mit Datenblatt. Neu bestellt in 2 Tagen da, die ersten beiden Flugzeuge sofort.</p>
 <div class="catf"><label>Hersteller<select id="catmfr"><option value="">Alle</option>${mfrs.map(m=>`<option${CAT.mfr===m?' selected':''}>${esc(m)}</option>`).join('')}</select></label>
 <label>Klasse<select id="catcls"><option value="">Alle</option>${[['R','Regional'],['N','Kurz-/Mittelstrecke'],['W','Langstrecke'],['F','Frachter']].map(([v,n])=>`<option value="${v}"${CAT.cls===v?' selected':''}>${n}</option>`).join('')}</select></label></div>
 <div class="cat">${L.map(({a,k})=>`<details class="card catc"><summary><b>${esc(acName(a))}</b><span class="small">${isFr(a)?(plOf(a)/1000).toFixed(0)+' t':seatsOf(a)+' Sitze'} · ${a.range.toLocaleString('de-DE')} nm · ${mio(acVal(a))}</span></summary>
 ${dsheet(a)}<div class="btns" style="margin:10px 0 0"><button class="pri" data-a="onew" data-id="${k}"${O.money<acVal(a)?' disabled':''}>Neu kaufen</button><button data-a="onewl" data-id="${k}">Neu leasen</button></div></details>`).join('')||'<p class="empty">Keine Muster für diese Auswahl.</p>'}</div>`}

/* ---------- Monatsansicht ---------- */
let PLV='48h',PLM=0;
const plvBar=()=>`<div class="seg" style="margin-bottom:16px"><button data-a="plv" data-id="48h"${PLV==='48h'?' class="on"':''}>48 Stunden</button><button data-a="plv" data-id="month"${PLV==='month'?' class="on"':''}>Monat</button></div>`;
function oMonth(){const t=now(),p=lp(t);let y=p.y,m=p.m+PLM;while(m>12){m-=12;y++}const first=`${y}-${pad(m)}-01`,days=new Date(Date.UTC(y,m,0)).getUTCDate(),wd0=['Mo','Di','Mi','Do','Fr','Sa','So'].indexOf(lp(keyMs(first,12)).wd);
 const MN=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],today=dayKey(t);let cells='';for(let i=0;i<wd0;i++)cells+='<div class="mday off"></div>';
 for(let d=1;d<=days;d++){const k=`${y}-${pad(m)}-${pad(d)}`,xs=insts(keyMs(k,0),keyMs(addDays(k,1),0),'dep'),fl=xs.filter(x=>!x.ferry),ac=new Set(fl.map(x=>x.fid)).size,mx=O.fleet.filter(f=>f.mx&&f.mx.from<keyMs(addDays(k,1),0)&&mxEnd(f.mx)>keyMs(k,0)).length;
  let rev=0,op=0;for(const x of fl){if(!isRel(x)){if(x.arr>t)op++;continue}if(cxReason(x))continue;const e=econX(x);rev+=e.tix+e.anc+(e.crg||0)}const cf=k>=today?dspConf(keyMs(k,0),keyMs(addDays(k,1),0)).hard.length:0;
  cells+=`<button class="mday${k===today?' today':''}${cf?' bad':''}${k<today?' past':''}" data-a="mgo" data-id="${k}"><b>${d}</b><span>${fl.length} Flüge</span><span>${ac} Flieger${mx?' · '+mx+' Wartung':''}</span><span>${rev?Math.round(rev/1000).toLocaleString('de-DE')+' T€':'–'}</span>${op?`<span class="warn">${op} nicht freigegeben</span>`:''}${cf?`<span class="neg">${cf} Konflikt${cf>1?'e':''}</span>`:''}</button>`}
 return `${plvBar()}<div class="mhead"><button data-a="mnav" data-id="-1"${PLM<=0?' disabled':''}>‹</button><h2 style="margin:0">${MN[m-1]} ${y}</h2><button data-a="mnav" data-id="1"${PLM>=1?' disabled':''}>›</button></div>
 <p class="small">Pro Tag: Flüge, eingesetzte Flugzeuge, Wartungen, erwartete Einnahmen (nur freigegebene Flüge) und noch offene Freigaben. Antippen öffnet den Tag in der Disposition.</p>
 <div class="mgrid">${['Mo','Di','Mi','Do','Fr','Sa','So'].map(d=>`<div class="mwd">${d}</div>`).join('')}${cells}</div>`}

/* ---------- Freigabe für den Verkauf ---------- */
const isRel=x=>!!(x.ferry||!x.rid||x.deal||(O.rel&&O.rel[x.id]));
/* Buchungskurve: je früher freigegeben, desto voller. Schonfrist nach Gründung/Update */
function relF(x){const r=O.rel&&O.rel[x.id];if(!r||r<=(O.graceUntil||0))return 1;const L=(x.dep-r)/DAY;return L>=14?1:L>=7?.9+(L-7)/70:L>=3?.75+(L-3)*.0375:L>=1?.5+(L-1)*.125:.5}
function relInit(){O.rel=O.rel||{};O.graceUntil=now()+14*DAY;const k=dayKey(now());for(const x of insts(keyMs(k,0)-MIN,keyMs(addDays(k,2),0),'dep'))if(x.rid)O.rel[x.id]=now()-14*DAY;O.relInit=1;if(O.fnFix)fnRel()}
function relPrune(){const lim=addDays(dayKey(now()),-3);for(const id in O.rel||{})if(id.split('|')[1]<lim)delete O.rel[id]}
const dChanged=x=>{const d=O.draft;return!!(d&&x.sid&&(rkOf(x.id) in d.ovr||x.sid in d.rt||(d.sadd||[]).some(S=>S.id===x.sid)))};
function relLegs(t0,t1){const t=now(),bad=dspConf(t0,t1).bad;return insts(t0,t1,'dep').filter(x=>x.rid&&x.dep>t&&!(O.rel||{})[x.id]&&!bad.has(x.id)&&!dChanged(x))}
function relRange(t0,t1,auto){if(!auto&&!needP('net'))return 0;O.rel=O.rel||{};const L=relLegs(t0,t1),t=now();L.forEach(x=>O.rel[x.id]=t);fnRel();if(L.length)feed(t,`${L.length} ${L.length>1?'Flüge':'Flug'} zum Verkauf freigegeben${auto?' (automatisch)':''}.`);return L.length}
function autoRelTick(t){if(!O.autoRel||t-(O.autoRelT||0)<HR)return false;O.autoRelT=t;return relRange(t,t+O.autoRel*DAY,true)>0}
/* Entschädigung nur für echt freigegebene Flüge (nicht die Freigaben aus der Umstellung) und nur für bis jetzt gebuchte Passagiere */
/* ---------- Gebuchte Gäste: Streichen, Verschieben, Flugzeugtausch ---------- */
/* gebuchter Anteil eines freigegebenen Flugs */
function bkN(x,t){const r=(O.rel||{})[x.id];if(!r||r<(O.graceUntil||0)-20*DAY||x.dep<=t)return{bf:0,n:0,e:null};const bf=clamp((t-r)/Math.max(HR,x.dep-r),0,1),e=econX(x);return{bf,e,n:Math.round((e.cargo?(e.kg||0)/100:e.pax||0)*bf)}}
/* Staffel nach Vorlaufzeit */
function cxTier(x,t){const L=(x.dep-t)/DAY;return L>14?{f:0,rep:0,lab:'mehr als 14 Tage vorher, kostenlos'}:L>=7?{f:.25,rep:.1,lab:'7–14 Tage vorher'}:{f:.5,rep:.4,lab:'weniger als 7 Tage vorher'}}
const cxFree=x=>fDay(dayKey(x.dep-14*DAY-HR));
const cxTill=(x,t,pre)=>x.dep-14*DAY>(t||now())?` (${pre||'kostenlos'} bis ${cxFree(x)})`:'';
/* Preis je Gast (bzw. je Sendung à 100 kg) */
const unitFare=e=>!e?0:e.cargo?(e.kg?e.crg/e.kg*100:0):(e.pax?(e.tix+e.anc)/e.pax:0);
function cxCost(x,n,t,e,bf){const T=cxTier(x,t);if(!n||!T.f)return{cost:0,rep:0,T};const u=unitFare(e);return{cost:Math.round(n*(T.f>=.5?Math.max(60,u*T.f):u*T.f)),rep:T.rep*Math.max(bf||0,.25),T}}
const unitW=e=>e&&e.cargo?'Sendungen':'Gäste';
/* auf eigene Flüge derselben Strecke am selben oder nächsten Tag umbuchen */
function rebook(x,n,after,used,t){const out={n:0,to:[]};if(!n||!after)return out;const d0=dayKey(x.dep),d1=addDays(d0,1);let left=n;
 const C=after.filter(z=>z.id!==x.id&&z.fid&&z.rid===x.rid&&z.f===x.f&&z.t===x.t&&z.dep>t&&(dayKey(z.dep)===d0||dayKey(z.dep)===d1)).sort((p,q)=>Math.abs(p.dep-x.dep)-Math.abs(q.dep-x.dep));
 for(const z of C){if(left<=0)break;const e=econX(z),cap=e.cargo?Math.floor(e.cap/100)-Math.round(e.kg/100):e.seats-e.pax,free=cap-(used[z.id]||0);if(free<=0)continue;const k=Math.min(free,left);used[z.id]=(used[z.id]||0)+k;left-=k;out.to.push({z,k})}
 out.n=n-left;return out}
const rbTxt=(rb,x)=>rb.n?`${rb.n} umgebucht auf ${rb.to.map(q=>FNO(q.z)+(dayKey(q.z.dep)===dayKey(x.dep)?' ':' '+fDay(dayKey(q.z.dep)).slice(0,2)+' ')+fH(q.z.dep)).join(', ')}`:'';
/* alle Folgen eines Entwurfs für freigegebene Flüge */
function chgEval(before,A2,after,t){const out=[],used={};
 for(const x of before){if(!(O.rel||{})[x.id]||x.dep<=t)continue;const y=A2.get(x.id);if(y&&y.fid&&y.fid===x.fid&&Math.abs(y.dep-x.dep)<60*MIN)continue;const B=bkN(x,t);if(!B.n)continue;const hd=`${FNO(x)} ${x.f}–${x.t} ${fDay(dayKey(x.dep))}`,U=unitW(B.e);
  if(!y||!y.fid){const rb=rebook(x,B.n,after,used,t),left=B.n-rb.n,c=cxCost(x,left,t,B.e,B.bf);
   out.push({x,kind:'cx',n:B.n,rb,left,e:B.e,cost:c.cost,rep:c.rep,txt:`${hd} gestrichen: ${B.n} ${U} gebucht${rb.n?', '+rbTxt(rb,x):''}${left?`, ${left} entschädigt: ${c.cost?'ca. '+eur(c.cost)+cxTill(x,t):'kostenlos (mehr als 14 Tage vorher)'}`:''}`});continue}
  if(Math.abs(y.dep-x.dep)>=60*MIN){const T=cxTier(x,t),cost=T.f?Math.round(B.n*40):0;out.push({x,kind:'sh',n:B.n,e:B.e,cost,rep:T.f?.1*B.bf:0,txt:`${hd} um ${Math.round((y.dep-x.dep)/MIN)} min verschoben: ${B.n} ${U} gebucht, ${cost?'Entschädigung ca. '+eur(cost)+cxTill(x,t):'kostenlos (mehr als 14 Tage vorher)'}`})}
  if(y.fid!==x.fid){const e1=econX(y),cap1=e1.cargo?Math.floor(e1.cap/100):e1.seats,keep=Math.min(B.n,cap1),over=B.n-keep,f1=fItem(y.fid);
   if(over>0){const rb=rebook(x,over,after,used,t),left=over-rb.n,c=cxCost(x,left,t,B.e,B.bf);
    out.push({x,kind:'cap',n:over,rb,left,e:B.e,cost:c.cost,rep:c.rep,txt:`${hd} auf ${f1?f1.reg:'anderes Flugzeug'}: ${over} von ${B.n} gebuchten ${U==='Gäste'?'Gästen':U} passen nicht mehr rein${rb.n?', '+rbTxt(rb,x):''}${left?`, ${left} entschädigt: ${c.cost?'ca. '+eur(c.cost)+cxTill(x,t):'kostenlos (mehr als 14 Tage vorher)'}`:''}`})}
   if(!e1.cargo&&!B.e.cargo&&keep){const a=unitFare(B.e),b=unitFare(e1);
    if(b>a*1.03)out.push({x,kind:'up',n:keep,cost:0,rep:-Math.min(.3,.004*keep),bk:{bf:B.bf,fare:(O.bkx&&O.bkx[x.id]&&O.bkx[x.id].fare)||a},txt:`${hd} auf ${f1?f1.reg:'anderes Flugzeug'} mit besserer Kabine: ${keep} Gäste hochgestuft, Ruf +`});
    else if(b<a*.97){const T=cxTier(x,t),cost=Math.round((a-b)*keep*T.f);out.push({x,kind:'down',n:keep,cost,rep:T.rep*.5*B.bf,txt:`${hd} auf ${f1?f1.reg:'anderes Flugzeug'} mit einfacherer Kabine: ${keep} Gäste heruntergestuft, Differenz wird erstattet${cost?`, dazu Entschädigung ca. ${eur(cost)} ${cxTill(x,t,'nur Erstattung')}`:' (mehr als 14 Tage vorher, keine Entschädigung)'}`})}}}}
 return out}
/* Folgen umsetzen */
function chgApply(L,t){let sum=0;for(const c of L){const fare=unitFare(c.e);
  if(c.rb&&c.rb.n)for(const q of c.rb.to){const R=O.rbk||(O.rbk={}),o=R[q.z.id]||(R[q.z.id]={n:0,fare:0});o.fare=(o.fare*o.n+fare*q.k)/(o.n+q.k);o.n+=q.k}
  if(c.bk){const B=O.bkx||(O.bkx={});B[c.x.id]={bf:Math.max(c.bk.bf,(B[c.x.id]||{}).bf||0),fare:c.bk.fare}}
  if(c.cost){const Lg=led(monthKey(t));Lg.cost.comp=(Lg.cost.comp||0)+c.cost;O.money-=c.cost;sum+=c.cost}
  if(c.rep)O.rep=clamp(O.rep-c.rep,0,100);
  feed(t,c.txt.replace(/ \(kostenlos bis [^)]*\)| \(nur Erstattung bis [^)]*\)/,'')+'.')}
 return sum}
/* Einnahmen anpassen: schon gebuchte Gäste zahlen den alten Preis, umgebuchte Gäste kommen dazu */
function bkAdj(x,e){if(!e||e.ferry||x.deal)return e;const B=O.bkx&&O.bkx[x.id],R=O.rbk&&O.rbk[x.id];if(!B&&!R)return e;e=Object.assign({},e);
 if(B&&!e.cargo&&e.pax){const lim=Math.round(e.pax*B.bf*B.fare+(e.tix+e.anc)*(1-B.bf)),cur=e.tix+e.anc;if(lim<cur){const d=cur-lim;e.tix-=d;e.profit-=d}}
 if(R&&R.n){if(e.cargo){const k=Math.min(R.n*100,Math.max(0,e.cap-e.kg)),v=Math.round(k/100*R.fare);e.kg+=k;e.crg+=v;e.profit+=v;e.lf=e.kg/e.cap}else{const k=Math.min(R.n,Math.max(0,e.seats-e.pax)),v=Math.round(k*R.fare);e.pax+=k;e.tix+=v;e.profit+=v;e.lf=e.seats?e.pax/e.seats:e.lf}}
 return e}
/* einzelner Flug fällt weg (Freigabe zurückgezogen, Strecke eingestellt) */
function cxOne(x,why,t){t=t||now();const B=bkN(x,t);if(!B.n)return{n:0,cost:0,rep:0};const c=cxCost(x,B.n,t,B.e,B.bf);return{n:B.n,cost:c.cost,rep:c.rep,e:B.e,txt:`${FNO(x)} ${x.f}–${x.t} ${fDay(dayKey(x.dep))}: ${why}, ${B.n} ${unitW(B.e)} gebucht, ${c.cost?'Entschädigung '+eur(c.cost):'kostenlos (mehr als 14 Tage vorher)'}`}}
function compPay(x,why){const t=now(),c=cxOne(x,why,t);if(!c.n)return 0;if(c.cost){const L=led(monthKey(t));L.cost.comp=(L.cost.comp||0)+c.cost;O.money-=c.cost}if(c.rep)O.rep=clamp(O.rep-c.rep,0,100);feed(t,c.txt+'.');return c.cost}
/* Einmalig: alle bisherigen Entschädigungen erstatten */
function compFix(){if(O.compFix)return;let sum=0,rep=0;for(const k in O.led||{}){const c=O.led[k].cost;if(c&&c.comp){sum+=c.comp;c.comp=0}}
 for(const f of O.feed||[])if(/Entschädigung/.test(f.txt||'')&&!/erstattet/.test(f.txt))rep+=/gestrichen|zurückgezogen|eingestellt/.test(f.txt)?.4:.1;
 if(sum){O.money+=sum;O.rep=clamp((O.rep||0)+rep,0,100);feed(now(),`Entschädigungen erstattet: ${eur(sum)} (Umstellung Dispo).`)}O.compFix=1}
/* Nightstops: Hotel und Spesen der Crew, wenn der Rückflug nach Mitternacht oder mehr als 6 h später geht */
const NSC={R:1200,N:1800,W:3500};
function nightstops(k){const L=led(k.slice(0,7));let c=0;for(const r of serAll()){const xs=dayInsts(r,k);for(let i=0;i<xs.length;i+=2){const o=xs[i],b=xs[i+1];if(!b||!isRel(o)||cxReason(o))continue;if(b.dep-o.arr>=6*HR||dayKey(b.dep)!==dayKey(o.arr)){const a=fAc(fItem(o.fid));if(a)c+=NSC[grpOf(a)]}}}if(c){L.cost.hotel=(L.cost.hotel||0)+c;O.money-=c}}

/* ---------- Wartung planen ---------- */
const MXD={A:'A-Check',C:'C-Check',P2F:'Frachterumbau',F2P:'Rückbau zum Passagierflieger',CAB:'Kabinenumbau'};
const mxCost=(a,k)=>k==='A'?ACHK[grpOf(a)]:k==='C'?CCHK[grpOf(a)]:(P2FC[grpOf(a)]||P2FC.N);
function mxGeom(p){const f=fItem(p.fid),a=fAc(f);if(!a)return null;if(p.cab){const e=p.start+p.dur;return{from:p.start,end:e,blk:[p.start,e],loc:fHub(f),legs:[],I:{name:'Werft '+fHub(f),cost:p.cab.cost+p.cab.cc,dur:p.dur}}}const H=fHub(f),mro=p.mro||mroDef(p.k,H),I=mroInfo(a,p.k,mro,H);if(mro===H)return{from:p.start,end:p.start+I.dur,blk:[p.start,p.start+I.dur],loc:H,legs:[],I};
 const d=I.d,bm=I.bm,od=p.start,oa=od+bm*MIN,rd=oa+I.dur,ra=rd+bm*MIN;
 const L=d?[{id:`MXP|${p.id}|o`,f:H,t:mro,dep:od,arr:oa,bm,d,fid:p.fid,ferry:1,mxp:1,fn:'9MX'},{id:`MXP|${p.id}|r`,f:mro,t:H,dep:rd,arr:ra,bm,d,fid:p.fid,ferry:1,mxp:1,fn:'9MX'}]:[];
 return{from:od,end:ra,blk:[oa,rd],loc:mro,legs:L,I}}
const mxpAll=()=>{if(!DCTX)return O.mxp||[];const d=O.draft||{};return(O.mxp||[]).filter(p=>!(d.mxdel||[]).includes(p.id)).concat(d.mxp||[])};
/* vorgemerkten Umbau beginnen: bezahlen und in die Werft (sonst einen Tag verschieben) */
function cabpGo(p,t){const f=fItem(p.fid);if(!f){O.mxp=O.mxp.filter(q=>q!==p);return}const c=p.cab,need=c.cost+c.cc;
 if(f.mx||O.money<need&&O.diff!=='easy'){p.start+=DAY;feed(t,`${f.reg}: ${MXD[p.k]} um einen Tag verschoben – ${f.mx?'Flieger ist noch in der Werft':'es fehlen '+eur(need-O.money)}.`);return}
 O.money-=need;const L=led(monthKey(t));L.capex=(L.capex||0)+c.cost;if(c.cc)L.cost.mx+=c.cc;f.mxn=(f.mxn||0)+1;f.mx={k:p.k,n:f.mxn,from:p.start,until:p.start+p.dur,chk:c.chk||'',cfg:c.cfg||null,to:c.to||null};
 feed(t,`${f.reg}: ${MXD[p.k]}${c.chk?' + '+c.chk+'-Check':''} beginnt (${Math.round(p.dur/DAY)} Tage, ${eur(need)}).`);O.mxp=O.mxp.filter(q=>q!==p)}
function mxpTick(t){if(!O.mxp||!O.mxp.length)return false;let ch=false;for(const p of O.mxp.slice()){if(t<p.start)continue;const f=fItem(p.fid);
  if(p.cab){cabpGo(p,t);ch=true;continue}
  if(f&&!f.mx){startMx(f,p.k,p.to,p.start,p.mro);ch=true}O.mxp=O.mxp.filter(q=>q!==p)}return ch}
/* Nächste passende Zeit: Flugzeug an der Basis, keine Flüge im Weg, Überführung nicht in Sperrzeiten */
function mxSlot(fid,k,from,mro){const f=fItem(fid),a=fAc(f);if(!a)return from;const tu=TURNO[grpOf(a)]*MIN;let s=Math.ceil(Math.max(from,f.from)/(30*MIN))*30*MIN;
 const legs=dspLegs(s-2*DAY,s+10*DAY).legs.filter(x=>x.fid===fid&&!x.un).sort((p,q)=>p.dep-q.dep);
 for(let i=0;i<14*48;i++,s+=30*MIN){const g=mxGeom({fid,k,start:s,mro});if(!g)return s;if(legs.some(x=>x.dep<g.end+tu&&x.arr>g.from-tu))continue;const prev=legs.filter(x=>x.arr<=g.from).pop();if(prev&&prev.t!==fHub(f))continue;
  if(g.legs.some(x=>cfSec(x)))continue;return s}return s}
function mxAuto(f,k){const p={id:nid('MX'),fid:f.id,k,start:mxSlot(f.id,k,now()+30*MIN),auto:1},a=fAc(f),sur=Math.round(mxCost(a,k)*.2);O.mxp=O.mxp||[];O.mxp.push(p);O.money-=sur;led(monthKey(now())).cost.mx+=sur;
 feedU(`${f.reg}: ${MXD[k]} überfällig, automatisch eingeplant ab ${fT(p.start)} (Kurzfristzuschlag ${eur(sur)}).`)}

/* ---------- Disposition (Einzelflüge) ---------- */
const DSP={view:'day',day:null,sel:null,pend:null,z:null,sheet:null,whole:false,scope:'day'};let DRAG=null;
const ZL=[.12,.18,.25,.35,.5,.7,1,1.4,2,2.8];
const dspDays=()=>DSP.view==='day'?1:DSP.view==='3d'?3:7;
const dspPx=()=>ZL[DSP.z!=null?DSP.z:(DSP.view==='day'?6:DSP.view==='3d'?3:1)];
function draft(){if(!O.draft)O.draft={ovr:{},rt:{},mxp:[],mxdel:[],sadd:[],sdel:[],base:O.planRev||0};const d=O.draft;['mxp','mxdel','sadd','sdel'].forEach(q=>d[q]=d[q]||[]);return d}
const draftN=()=>{const d=O.draft;return d?Object.keys(d.ovr).length+Object.keys(d.rt).length+(d.mxp||[]).length+(d.mxdel||[]).length+(d.sadd||[]).length+(d.sdel||[]).length:0};
function draftCtx(){const d=O.draft||{ovr:{},rt:{}},ovr=Object.assign({},O.ovr||{});for(const k in d.ovr){if(d.ovr[k]===null)delete ovr[k];else ovr[k]=d.ovr[k]}return{ovr,rt:d.rt||{}}}
function withDraft(fn){const p=DCTX;DCTX=draftCtx();try{return fn()}finally{DCTX=p}}
const rkOf=id=>id.split('|').slice(0,3).join('|');
const legLocked=x=>x.dep<=now()||!!(O.claims[x.id]&&O.claims[x.id].st!=='rel');
/* Einzelflüge, Wartungsblöcke im Zeitfenster (aktueller Kontext) */
/* Planungshorizont: freigegeben bis Sonntag der 8. Woche nach der aktuellen, jeden Montag kommt eine Woche dazu */
let HZC={at:0,k:''};
const hzEndK=()=>{const t=now();if(t-HZC.at<MIN&&HZC.k)return HZC.k;const k=dayKey(t);HZC={at:t,k:addDays(k,63-WDI(k))};return HZC.k};
const hzEnd=()=>keyMs(hzEndK(),0);
const hzNext=()=>addDays(dayKey(now()),7-WDI(dayKey(now())));
const hzOk=k=>k<hzEndK();
/* Montags-Freigabe: neue Woche prüfen und melden */
function hzTick(){const k=hzEndK();if(O.hzK===k)return false;const old=O.hzK;O.hzK=k;if(!old||old>=k||!O.routes.length)return true;
 const t0=keyMs(old,0),t1=keyMs(k,0),n=insts(t0,t1,'dep').filter(x=>x.rid).length,C=dspConf(t0,t1),kw=isoWk(old);
 feed(now(),`Disposition: KW ${kw} ist freigegeben (${fDay(old)}–${fDay(addDays(k,-1))}) – ${n} Flüge${C.hard.length?`, ${C.hard.length} Konflikt${C.hard.length>1?'e':''} – bitte in der Disposition prüfen`:', keine Konflikte'}.`);
 for(const p of O.mxp||[]){const g=mxGeom(p),f=fItem(p.fid);if(!g||!f||g.end<=t0||g.from>=t1)continue;const m=movCount(f.id,g.from,g.end);if(m)feed(now(),`${f.reg}: ${MXD[p.k]} ab ${fT(g.from)} vorgemerkt – ${m} Flüg${m===1?'':'e'} liegen in der Werftzeit. In der Disposition über „Umläufe verlegen“ umplanen.`)}return true}
const isoWk=k=>{const d=new Date(keyMs(k,12)),t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y0)/864e5+1)/7)};
function dspLegs(t0,t1){const legs=[],blks=[];let k=addDays(dayKey(t0),-2);const end=dayKey(t1);
 for(let i=0;i<75&&k<=end;i++,k=addDays(k,1))for(const r of serAll())for(const x of dayInsts(r,k,true))if(x.arr>t0-DAY&&x.dep<t1+DAY)legs.push(Object.assign({},x,{fid:x.un?null:x.fid}));
 for(const x of mxInsts().concat(O.extra||[]))if(x.arr>t0-DAY&&x.dep<t1+DAY)legs.push(x);
 for(const f of O.fleet)if(f.mx){const m=f.mx,b=m.ra?[m.oa,m.rd]:[m.from,m.until];blks.push({fid:f.id,k:m.k,from:b[0],end:b[1],loc:m.mro||fHub(f),act:1,txt:mxName(m)})}
 for(const p of mxpAll()){const g=mxGeom(p);if(!g)continue;blks.push({fid:p.fid,k:p.k,from:g.blk[0],end:g.blk[1],loc:g.loc,p,txt:MXD[p.k]+(p.cab&&p.cab.chk?' + '+p.cab.chk+'-Check':'')+(p.cab?' (vorgemerkt)':'')+(!isHub(g.loc)?' · '+(MRO[g.loc]||g.loc):'')});g.legs.forEach(x=>legs.push(x))}
 return{legs,blks}}
/* Plausibilisierung pro Einzelflug */
function dspConf(t0,t1){const {legs,blks}=dspLegs(t0,t1),hard=[],soft=[],bad=new Set(),t=now(),WT={};
 const lab=x=>`${fT(x.dep)} ${x.ferry?'Überführung':FNO(x)} ${x.f}→${x.t}`;const add=(x,txt,h)=>{if(x.arr<=t||x.arr<=t0||x.dep>=t1)return;(h?hard:soft).push({key:x.id,txt:`${lab(x)}: ${txt}`});if(h)bad.add(x.id)};
 for(const x of legs){if(!x.fid)continue;const f=fItem(x.fid),a=fAc(f);if(!a){add(x,'Flugzeug fehlt',1);continue}
  if(f.from>x.dep)add(x,`${f.reg} ist erst ab ${fT(f.from)} da`,1);if(x.rid&&!x.ferry){const r=O.routes.find(q=>q.id===x.rid);if(r&&!rkOk(r,a))add(x,rk(r)==='cargo'?`Frachtstrecke – ${a.icao} ist kein Frachter`:`Passagierstrecke – ${a.icao} ist ein Frachter (dafür eine Frachtstrecke eröffnen)`,1)}if(x.d>a.range*.9)add(x,`Reichweite von ${a.icao} reicht nicht`,1);{const w=wtLim(a,x.f,x.t,x.bm,x.ferry);if(w){if(w.lvl===2)add(x,w.txt||`Piste zu kurz für ${a.icao}`,1);}}
  const c=cfSec(x);if(c)add(x,`${c.what} ${fH(c.at)} in ${c.ap} während der Sperrzeit`,1);else{const s=cfSoft(x);if(s)add(x,`${s.what} in ${s.ap} in der Nachtbeschränkung`,0)}}
 const by={};for(const x of legs)if(x.fid)(by[x.fid]=by[x.fid]||[]).push({s:x.dep,e:x.arr,f:x.f,t:x.t,x});for(const b of blks)(by[b.fid]=by[b.fid]||[]).push({s:b.from,e:b.end,f:b.loc,t:b.loc,b});
 for(const fid in by){const f=fItem(fid),a=fAc(f),tu=a?TURNO[grpOf(a)]*MIN:0,L=by[fid].sort((p,q)=>p.s-q.s);if(f&&L[0]&&L[0].x&&!L[0].x.mxp&&L[0].f!==fHub(f)&&L[0].x.dep>t0-DAY)add(L[0].x,`${f.reg} ist in ${fHub(f)} stationiert – erst über eine Hub-Strecke oder Überführung nach ${L[0].f} bringen`,0);for(let i=1;i<L.length;i++){const p=L[i-1],q=L[i],x=q.x||p.x;if(!x)continue;if(a&&a.qc&&p.x&&q.x&&p.x.rid&&q.x.rid){const rp=O.routes.find(r=>r.id===p.x.rid),rq=O.routes.find(r=>r.id===q.x.rid);if(rp&&rq&&rk(rp)!==rk(rq)&&q.s-p.e<3*HR)add(q.x,`${f.reg}: Quick-Change braucht 3 h am Boden zwischen Passagier- und Frachtflug`,1)}
  if(q.s<p.e+(p.x&&q.x?tu:0)){if(q.b||p.b){add(x,`${f.reg} ist zu der Zeit in der Wartung`,1);continue}const gap=Math.round((q.s-p.e)/MIN),nm=y=>y.ferry?'Überführung':FNO(y);
   if(gap<0){add(q.x,`überschneidet sich auf ${f.reg} mit ${nm(p.x)}`,1);add(p.x,`überschneidet sich auf ${f.reg} mit ${nm(q.x)}`,1)}else{const tx=`nur ${gap} min Bodenzeit in ${q.f} – ${a.icao} braucht ${Math.round(tu/MIN)} min`;add(q.x,`${tx} (nach ${nm(p.x)})`,1);add(p.x,`${tx} (vor ${nm(q.x)})`,1)}continue}
  if(q.x&&p.t!==q.f)add(q.x,`${f.reg} steht in ${p.t}, nicht in ${q.f} (kein Anschluss)`,1);else if(q.b&&p.x&&p.t!==q.f)add(p.x,`${f.reg} ist zur Wartung nicht in ${q.f}`,1)}}
 {const seen={};for(const x of legs){if(!x.fn||!x.sid)continue;const q=dayKey(x.dep)+'|'+x.fn;if(seen[q]&&seen[q]!==x.sid)add(x,`Flugnummer ${FNO(x)} am selben Tag doppelt`,1);else seen[q]=x.sid}}
 return{hard,soft,bad,wt:WT}}
function locAt(fid,t,legs){const L=legs.filter(x=>x.fid===fid&&x.arr<=t).sort((p,q)=>p.arr-q.arr);return L.length?L[L.length-1].t:fHub(fItem(fid))}
/* Restzeit bis zum Check am Ende des Zeitraums */
function remTxt(f,legs,blks,t1){const t=now(),pl=blks.filter(b=>b.fid===f.id&&b.from>t&&b.from<t1).sort((p,q)=>p.from-q.from)[0];if(pl)return `<b class="mxy">${pl.k==='A'?'A-Check':pl.k==='C'?'C-Check':'Umbau'} ${fT(pl.from)}</b>`;
 const L=legs.filter(x=>x.fid===f.id&&x.dep>t&&x.dep<t1).sort((p,q)=>p.dep-q.dep);let a=A_INT-(f.aBh||0),c=C_INT-(f.cBh||0),due=null;for(const x of L){a-=x.bm/60;c-=x.bm/60;if(!due&&(a<0||c<0))due=x.dep}
 const cl=(v,I)=>v<0?'neg':v<I*.2?'warn':'pos';return due?`<b class="neg">${a<0?'A':'C'}-Check überfällig ab ${fT(due)}</b>`:`<span class="${cl(a,A_INT)}">A ${Math.round(a)} h</span> · <span class="${cl(c,C_INT)}">C ${Math.round(c).toLocaleString('de-DE')} h</span>`}
function oDisp(){if(!DSP.day)DSP.day=dayKey(now());const t=now(),t0=keyMs(DSP.day,0),t1=keyMs(addDays(DSP.day,dspDays()),0),px=dspPx(),W=Math.round((t1-t0)/MIN*px),X=ms=>Math.round((clamp(ms,t0-DAY,t1+DAY)-t0)/MIN*px);
 const {legs,blks}=withDraft(()=>dspLegs(t0,t1)),C=(()=>{const c=withDraft(()=>dspConf(Math.max(Math.min(t0,t),t0-21*DAY),Math.max(Math.min(t1,hzEnd()),t+14*DAY)));c.soft=c.soft.concat(ordSoft(),draftN()?chgSoft(t):[]);return c})(),d=O.draft||{ovr:{},rt:{},mxp:[]},n=draftN(),can=oc('net'),vis=x=>x.arr>t0&&x.dep<t1;
 const legBar=(x,lane)=>{const L=X(x.dep),w=Math.max(8,X(x.arr)-L),lv=x.dep<=t&&x.arr>t,rel=isRel(x),cls=['gbar',x.ferry?'fer':rel?'rel':'pln',x.arr<=t?'done':'',lv?'livebar':'',dChanged(x)?'chg':'',C.bad.has(x.id)?'bad':'',legLocked(x)||!can||x.ferry?'lock':'',DSP.sel===x.id?'sel':''].join(' ');
  const pr=lv?Math.round((t-x.dep)/(x.arr-x.dep)*100):0,lab=x.ferry?(w<60?'Ü':`Überf. ${x.t}`):!x.fn?x.t:(w<62?x.fn:`${x.fn} ${x.t}`);
  return `<div class="${cls}" data-leg="${esc(x.id)}" style="left:${L}px;width:${w}px${lane?`;top:${11+lane*38}px`:''}" title="${esc((x.ferry?'Überführung':FNO(x))+' · '+apFull(x.f)+' → '+apFull(x.t)+' · '+fH(x.dep)+'–'+fH(x.arr))}">${lv?`<i class="gprog" style="width:${pr}%"></i>`:''}${C.bad.has(x.id)?'<b class="gwarn">⚠</b>':''}${(()=>{const r=typeof rosLeg==='function'&&rosLeg(x.id);if(!r)return'';const c=crewList().find(q=>q.uid===r.uid);return c?`<em class="gini">${initials(c.name)}</em>`:''})()}<span>${esc(lab)}${w>92?` <small>${fH(x.dep)}–${fH(x.arr)}</small>`:''}</span></div>`};
 const ground=(fid)=>{const L=legs.filter(x=>x.fid===fid&&!x.un).sort((p,q)=>p.dep-q.dep);let s='';for(let i=1;i<L.length;i++){const p=L[i-1],q=L[i];if(p.t!==q.f||q.dep<=p.arr||isHub(p.t))continue;const a=p.arr,b=q.dep;if(b<=t0||a>=t1)continue;
  const ns=b-a>=6*HR||dayKey(a)!==dayKey(b),w=X(b)-X(a);s+=`<div class="ggr${ns?' ns':''}" style="left:${X(a)}px;width:${w}px">${w>70?`<span>${p.t} ${ns?'Nightstop ':''}${hm((b-a)/MIN)}</span>`:''}</div>`}return s};
 const blkBar=b=>{const L=X(b.from),w=Math.max(8,X(b.end)-L),dr=b.p&&((d.mxp||[]).includes(b.p));return `<div class="gmx${dr?' chg':''}${b.p?' pl':''}" ${b.p?`data-mxp="${esc(b.p.id)}"`:''} style="left:${L}px;width:${w}px" title="${esc(b.txt+' '+fT(b.from)+'–'+fT(b.end))}"><span>🔧 ${esc(b.txt)}${w>120?` <small>${fH(b.from)}–${fH(b.end)}</small>`:''}</span></div>`};
 let bands='';{let st=t0,sk=null;for(let q=t0;q<=t1;q+=10*MIN){const w=q<t1?cfHit(O.hub,q):null,kk=w?w.k:null;if(kk!==sk){if(sk)bands+=`<i class="gcf ${sk}" style="left:${X(st)}px;width:${X(q)-X(st)}px"></i>`;st=q;sk=kk}}}
 const nowL=t>t0&&t<t1?`<i class="gnow" style="left:${X(t)}px"></i>`:'';
 const stp=[15,30,60,120,180,360,720].find(s=>s*px>=56)||1440;let ticks='',grid='';for(let q=t0;q<t1;q+=stp*MIN){const p=lp(q),x=X(q);ticks+=`<em style="left:${x}px">${p.h===0&&p.mi===0?`<b>${p.wd} ${p.d}.${p.m}.${WDI(dayKey(q))===0?` · KW ${isoWk(dayKey(q))}`:''}</b>`:pad(p.h)+':'+pad(p.mi)}</em>`;grid+=`<i class="gl${p.h===0&&p.mi===0?' day':''}" style="left:${x}px"></i>`}
 {let di=0;for(let q=t0;q<t1;q+=DAY,di++)if(di%2)grid+=`<i class="gdsh" style="left:${X(q)}px;width:${Math.min(W,X(q+DAY))-X(q)}px"></i>`}
 const hz=hzEnd(),hzB=t1>hz?`<div class="ghz" style="left:${X(Math.max(hz,t0))}px;width:${W-X(Math.max(hz,t0))}px"><span>Noch nicht disponierbar · Freigabe am ${(()=>{const k=dayKey(Math.max(hz,t0));return fDay(addDays(k,-WDI(k)-56))})()}</span></div>`:'';
 const row=(fid,lab,sub,inner,end)=>`<div class="grow" data-fid="${fid}"><div class="glab"><b>${lab}</b><span class="small">${sub}</span>${end?`<span class="gremm">${end}</span>`:''}</div><div class="gtrk" style="width:${W}px">${grid}${bands}${nowL}${inner}${hzB}</div><div class="gend">${end}</div></div>`;
 const un=legs.filter(x=>!x.fid&&vis(x)).sort((p,q)=>p.dep-q.dep),ends=[],unL=un.map(x=>{let l=ends.findIndex(e=>e<=x.dep);if(l<0){l=ends.length;ends.push(0)}ends[l]=x.arr+5*MIN;return[x,l]}),lanes=Math.max(1,ends.length);
 const rows=O.fleet.map(f=>{const a=fAc(f),na=f.from>t0?`<div class="gna" style="left:0;width:${Math.min(W,X(f.from))}px"><span>Auslieferung ${fT(f.from)}</span></div>`:'';
  return row(f.id,esc(f.reg)+(()=>{const bm=legs.filter(x=>x.fid===f.id&&vis(x)).reduce((q,x)=>q+(Math.min(x.arr,t1)-Math.max(x.dep,t0)),0),u=Math.min(100,Math.round(bm/((t1-t0)*16/24)*100));return `<span class="gu" title="Auslastung ${u} % (Basis 16 h/Tag)"><i style="width:${u}%"></i></span>`})(),`${f.name?'„'+esc(f.name)+'“ · ':''}${a?esc(a.icao)+' · '+(isFr(a)?Math.round(plOf(a)/1000)+' t':seatsOf(a)+' Sitze'+(f.cfg&&f.cfg.cls&&f.cfg.cls.length>1?' ('+esc(cfgLabel(f.cfg,a).split(' · ')[0])+')':'')+(a.qc?' / '+Math.round(plOf(baseAc(f))*.8/1000)+' t QC':'')):''} · steht ${locAt(f.id,t1,legs)}`,na+ground(f.id)+blks.filter(b=>b.fid===f.id&&b.end>t0&&b.from<t1).map(blkBar).join('')+legs.filter(x=>x.fid===f.id&&vis(x)).map(x=>legBar(x)).join(''),remTxt(f,legs,blks,t1))}).join('')+row('','Offene Flüge',un.length?un.length+' ohne Flugzeug':'—',unL.map(([x,l])=>legBar(x,l)).join(''),'').replace('class="grow"',`class="grow gopen" style="min-height:${54+(lanes-1)*38}px"`);
 DSPV={t0,t1,legs:legs.filter(x=>x.dep>=t0&&x.dep<t1)};const openN=insts(t,t+3*DAY,'dep').filter(x=>x.rid&&!isRel(x)).length;
 return `<div class="dtool"><div class="dtr"><div class="seg"><button data-a="dspv" data-id="day"${DSP.view==='day'?' class="on"':''}>Tag</button><button data-a="dspv" data-id="3d"${DSP.view==='3d'?' class="on"':''}>3 Tage</button><button data-a="dspv" data-id="wk"${DSP.view==='wk'?' class="on"':''}>Woche</button></div>
 <div class="seg"><button data-a="dspn" data-id="-1" aria-label="Zurück">‹</button><button data-a="dspn" data-id="0">Heute</button><button data-a="dspn" data-id="1" aria-label="Vor">›</button></div>
 <div class="seg"><button data-a="dspz" data-id="-1" aria-label="Herauszoomen">−</button><button data-a="dspz" data-id="1" aria-label="Hineinzoomen">+</button></div><b class="dday mono">${(()=>{const a=isoWk(DSP.day),b=isoWk(addDays(DSP.day,dspDays()-1));return `KW ${a}${b!==a?'/'+b:''}`})()} · ${fDay(DSP.day)}${dspDays()>1?' – '+fDay(addDays(DSP.day,dspDays()-1)):''}</b></div>
 <div class="dtr">${can?`<details class="dmore"><summary>Werkzeuge</summary><div class="dmenu"><button data-a="dspgap">Lücken füllen</button><button data-a="dmxnew">🔧 Wartung anlegen</button><button data-a="dmov">⇄ Umläufe verlegen</button><button data-a="drelsh">Freigeben …</button></div></details>`:''}
 ${C.hard.length||C.soft.length?`<button class="dchk${C.hard.length?' bad':''}" data-a="dspchk">Prüfen${C.hard.length?` · ${C.hard.length} ⚠`:''}${C.soft.length?` · ${C.soft.length} Hinw.`:''}</button>`:`<span class="small dok">✓ keine Konflikte</span>`}
 ${n?`<span class="dpub">${DEL.undo?'<button data-a="dserdun">↶</button>':''}<button data-a="dspdisc">Verwerfen</button><button class="pri" data-a="dsppub">Veröffentlichen (${n})</button></span>`:''}</div></div>
 ${openN?`<p class="dhint">${openN} ${openN>1?'Flüge':'Flug'} in den nächsten 3 Tagen noch nicht freigegeben.</p>`:''}
 <details class="glegd"><summary class="small">Legende</summary><div class="wleg glegend"><span><i class="sw pln"></i>geplant</span><span><i class="sw rel"></i>freigegeben</span><span><i class="sw fer"></i>Überführung</span><span><i class="sw mxy"></i>Wartung</span><span><i class="sw chg"></i>geändert</span><span><i class="sw bad"></i>Konflikt</span><span><i class="sw cf"></i>Sperrzeit ${esc(O.hub)}</span></div></details>
 <div class="gantt"><div class="gin"><div class="grow ghead"><div class="glab"><span class="small">Flugzeugumlauf</span></div><div class="gtrk" style="width:${W}px">${ticks}${nowL}</div><div class="gend"><span class="small">bis Check</span></div></div>${rows}</div></div>
 ${tplHTML()}<p class="small">${can?'Vorlage auf ein Flugzeug ziehen = neuer Umlauf. Balken ziehen: auf ein anderes Flugzeug = Tausch, waagerecht = Zeit (5-Minuten-Raster). Antippen öffnet Details und Freigabe.':'Nur ansehen: Planen dürfen Inhaber, Mitinhaber und Netzplaner.'}</p>
 ${C.hard.length||C.soft.length?`<details class="dcf" id="dcf"${C.hard.length||DSP.chk?' open':''}><summary><b>Prüfung</b> · ${C.hard.length} Konflikt${C.hard.length===1?'':'e'}, ${C.soft.length} Hinweis${C.soft.length===1?'':'e'}</summary>${(()=>{const G=[['Konflikte','neg',C.hard],['Aufträge & Kosten','',C.soft.filter(c=>!c.info&&c.pen)],['Hinweise','',C.soft.filter(c=>!c.info&&!c.pen)],['Info','pos',C.soft.filter(c=>c.info)]];return G.filter(g=>g[2].length).map(([h,cl,L])=>`<h4 class="dcg">${h} <span class="small">${L.length}</span></h4><ul class="dconf">${L.map(c=>`<li><button class="lnk ${cl}" data-a="dspgo" data-id="${esc(c.key)}">${cl==='neg'?'⚠ ':''}${esc(apTxt(c.txt))}${c.pen?` <span class="small">(${eur(c.pen)})</span>`:''}</button></li>`).join('')}</ul>`).join('')})()}</details>`:''}
 ${DSP.pend?dspPendSheet():DSP.sheet==='ser'?serSheet():DSP.sheet==='rel'?relSheet():DSP.sheet==='mxnew'?mxSheet():DSP.sheet==='gap'?gapSheet():DSP.sheet==='del'?delSheet():DSP.sheet==='mov'?movSheet():DSP.sheet&&DSP.sheet.startsWith('mxp:')?mxpSheet(DSP.sheet.slice(4)):DSP.sel?legSheet():''}`}
const selLeg=()=>{if(!DSP.sel)return null;const k=DSP.sel.split('|')[1];return withDraft(()=>dspLegs(keyMs(k,0),keyMs(addDays(k,1),0)).legs.find(x=>x.id===DSP.sel))};
function legSheet(){const x=selLeg();if(!x)return'';const lock=legLocked(x)||!oc('net')||x.ferry,f=x.fid&&fItem(x.fid),rel=isRel(x),out=x.id.endsWith('|o');
 return `<div class="sheet"><div class="sin"><div class="sh"><h3>${x.ferry?'Überführung':esc(FNO(x))} · ${x.f} → ${x.t} ${x.d?rcatB(x.d):''}</h3><button data-a="dspx" aria-label="Schließen">×</button></div><p class="small" style="margin:2px 0 8px">${apFlag(x.f)} ${esc(A[x.f]?A[x.f].c:x.f)} → ${apFlag(x.t)} ${esc(A[x.t]?A[x.t].c:x.t)}${apCC(x.t)&&apCC(x.t)!=='DE'?' ('+esc(apLand(x.t))+')':''}</p>
 <p class="small" style="margin:4px 0 10px">${fT(x.dep)}–${fH(x.arr)} · ${f?esc(f.reg):'nicht zugeteilt'} · ${x.ferry?'Überführung':rel?'<b class="pos">freigegeben</b>':'geplant, nicht freigegeben'}${x.dep>now()&&x.rid&&!rel&&O.rel&&!dChanged(x)?'':''}</p>
 ${x.rid&&x.dep>now()&&oc('net')?`<div class="btns" style="margin:0 0 10px">${rel?`<button data-a="drelno">Freigabe zurückziehen</button>`:`<button class="pri" data-a="drel1">Freigeben</button>`}</div>`:''}
 ${lock?`<p class="small">${x.ferry?'Überführungen hängen an der Wartung.':x.dep<=now()?'Bereits gestartet, nicht mehr änderbar.':!oc('net')?'Planen dürfen Inhaber, Mitinhaber und Netzplaner.':'Von einem Piloten übernommen, nicht mehr änderbar.'}</p>`:`
 <div class="sgrid"><span class="small">Gültig</span><div class="seg"><button data-a="dscope" data-id="day"${DSP.scope!=='always'?' class="on"':''}>Nur an diesem Tag</button><button data-a="dscope" data-id="always"${DSP.scope==='always'?' class="on"':''}>Ab hier alle Tage</button></div>
 <span class="small">Umfang</span><div class="seg"><button data-a="dwhole" data-id="0"${!DSP.whole?' class="on"':''}>Nur dieser Flug</button><button data-a="dwhole" data-id="1"${DSP.whole?' class="on"':''}>Ganzer Umlauf</button></div></div>
 <div class="btns" style="margin:10px 0">${[-15,-5,5,15].map(v=>`<button data-a="dspsh" data-id="${v}">${v>0?'+':''}${v} min</button>`).join('')}${!out?`<button data-a="dnight">Auf nächsten Morgen</button>`:''}</div>
 <div class="btns" style="margin:0 0 10px"><select id="dspfid">${O.fleet.map(q=>`<option value="${q.id}"${q.id===x.fid?' selected':''}>${esc(q.reg)} · ${esc((fAc(q)||{}).icao||'')}</option>`).join('')}</select><button data-a="dspfid">Flugzeug zuweisen</button></div><div id="dsprw"></div>
 <div class="btns" style="margin:0"><button data-a="dspoff">${x.fid?'Umlauf abziehen':'Umlauf wieder zuteilen'}</button><button data-a="dsprst">Tag zurücksetzen</button><button data-a="dseredit">Umlauf bearbeiten …</button><button data-a="dserdx">Löschen …</button></div>`}</div></div>`}
function dspPendSheet(){const p=DSP.pend,f=p.fid&&fItem(p.fid);return `<div class="sheet"><div class="sin"><div class="sh"><h3>Änderung übernehmen</h3><button data-a="dspcan" aria-label="Abbrechen">×</button></div>
 <p>${esc(p.lab)}: ${p.fid===undefined?'':p.fid?'auf '+esc(f.reg)+' ':'abziehen '}${p.sh?(p.sh>0?'+':'')+p.sh+' min':''}</p>${p.fid?(()=>{const x=(()=>{const k=String(p.key).split('|')[1];if(!/^\d{4}-/.test(k||''))return null;return withDraft(()=>dspLegs(keyMs(k,0)-DAY,keyMs(k,0)+2*DAY).legs).find(q=>q.id===p.key)})();return x&&x.rid?rwHint(p.fid,x.rid):''})():''}
 <div class="sgrid"><span class="small">Umfang</span><div class="seg"><button data-a="dwhole" data-id="0"${!DSP.whole?' class="on"':''}>Nur dieser Flug</button><button data-a="dwhole" data-id="1"${DSP.whole?' class="on"':''}>Ganzer Umlauf</button></div></div>
 <div class="btns" style="margin:12px 0 0"><button class="pri" data-a="dspap" data-id="day">Nur an diesem Tag</button>${p.fid!==''?'<button data-a="dspap" data-id="always">Ab hier alle Tage</button>':''}<button data-a="dspcan">Abbrechen</button></div></div></div>`}
const dtl=ms=>{const p=lp(ms);return `${p.y}-${pad(p.m)}-${pad(p.d)}T${pad(p.h)}:${pad(p.mi)}`};
const fromDtl=v=>{if(!v)return now();const[dd,tt]=v.split('T'),[h,m]=(tt||'00:00').split(':').map(Number);return keyMs(dd,h,m)};
const REL={from:null,to:null},MXN={fid:null,k:'A',start:null};
function relSheet(){if(REL.from==null){REL.from=now();REL.to=keyMs(addDays(dayKey(now()),7),0)}const n=relLegs(REL.from,REL.to).length;
 return `<div class="sheet"><div class="sin"><div class="sh"><h3>Flüge freigeben</h3><button data-a="dsheetx" aria-label="Schließen">×</button></div>
 <p class="small" style="margin:4px 0 10px">Freigegebene Flüge gehen in den Verkauf. Je früher, desto voller: ab 14 Tagen volle Nachfrage, unter 24 h etwa die Hälfte.${(O.graceUntil||0)>now()?` Bis ${fT(O.graceUntil)} gilt die Schonfrist, da gibt es keine Einbuße.`:''} Flüge mit Konflikt oder ungespeicherter Änderung bleiben gesperrt.</p>
 <div class="sgrid"><label class="small" for="relfrom">Von</label><input type="datetime-local" id="relfrom" value="${dtl(REL.from)}"><label class="small" for="relto">Bis</label><input type="datetime-local" id="relto" value="${dtl(REL.to)}"></div>
 <div class="btns" style="margin:12px 0"><button class="pri" data-a="drelgo"${n?'':' disabled'}>Alle Flüge im Zeitraum freigeben (${n})</button></div>
 <label class="small">Automatisch freigeben <select id="autorel">${[[0,'aus'],[3,'3 Tage im Voraus'],[7,'7 Tage im Voraus'],[14,'14 Tage im Voraus'],[30,'30 Tage im Voraus']].map(([v,l])=>`<option value="${v}"${(O.autoRel||0)===v?' selected':''}>${l}</option>`).join('')}</select></label></div></div>`}
function mxSheet(){const f0=fItem(MXN.fid)||O.fleet[0];if(!f0)return'';MXN.fid=f0.id;const H=fHub(f0),a=fAc(f0),ks=['A','C'].concat(convKey(a)&&(O.ctype||'pax')!=='pax'?['P2F']:[]);if(!ks.includes(MXN.k))MXN.k='A';if(!MXN.mro||!mroInfo(a,MXN.k,MXN.mro,H).ok)MXN.mro=mroDef(MXN.k,H);if(!mroInfo(a,MXN.k,MXN.mro,H).ok){const ok=[H,...MROS.map(m=>m.i)].find(i=>mroInfo(a,MXN.k,i,H).ok);if(ok)MXN.mro=ok}if(MXN.start==null)MXN.start=withDraft(()=>mxSlot(f0.id,MXN.k,now()+HR,MXN.mro));
 const g=mxGeom({fid:f0.id,k:MXN.k,start:MXN.start,mro:MXN.mro}),I=mroInfo(a,MXN.k,MXN.mro,H);
 return `<div class="sheet"><div class="sin"><div class="sh"><h3>🔧 Wartung anlegen</h3><button data-a="dsheetx" aria-label="Schließen">×</button></div>
 <div class="sgrid" style="margin-top:8px"><label class="small" for="mxfid">Flugzeug</label><select id="mxfid">${O.fleet.map(q=>`<option value="${q.id}"${q.id===f0.id?' selected':''}>${esc(q.reg)} · ${esc((fAc(q)||{}).icao||'')} · A ${Math.round(A_INT-(q.aBh||0))} h · C ${Math.round(C_INT-(q.cBh||0))} h</option>`).join('')}</select>
 <label class="small" for="mxk">Art</label><select id="mxk">${ks.map(k=>`<option value="${k}"${MXN.k===k?' selected':''}>${k==='A'?'A-Check':k==='C'?'C-Check':'Frachterumbau'}</option>`).join('')}</select>
 <label class="small" for="mxmro">Werft</label><select id="mxmro">${mroOpts(a,MXN.k,MXN.mro,H)}</select>
 <label class="small" for="mxst">Beginn</label><input type="datetime-local" id="mxst" value="${dtl(MXN.start)}" min="${dtl(now())}" max="${dtl(now()+90*DAY)}"></div>
 <p class="small" style="margin:10px 0">${g?`Ende ${fT(g.end)} · Kosten ${eur(I.cost)} · Dauer ${durTxt(I.dur)}${g.legs.length?` · Überführung nach ${esc(MRO[g.loc]||g.loc)} (${I.d} nm, ${dur(I.bm)} je Richtung)`:' · an der Basis'}`:''}</p>
 <div class="btns" style="margin:0"><button data-a="dmxslot">Nächste freie Zeit</button><button class="pri" data-a="dmxadd">In den Entwurf</button></div></div></div>`}
function mxpSheet(id){const p=withDraft(()=>mxpAll()).find(q=>q.id===id);if(!p)return'';if(p.cab)return cabpSheet(p);const f=fItem(p.fid),g=mxGeom(p);return `<div class="sheet"><div class="sin"><div class="sh"><h3>🔧 ${MXD[p.k]} · ${esc(f?f.reg:'')}</h3><button data-a="dsheetx" aria-label="Schließen">×</button></div>
 <p class="small" style="margin:4px 0 10px">${fT(g.from)} – ${fT(g.end)} · ${esc(g.I?g.I.name:'')}${g.I?' · '+eur(g.I.cost):''}${p.auto?' · automatisch eingeplant':''}</p>${oc('net')?`<div class="btns" style="margin:0"><button data-a="dmxsh" data-id="-60">−1 h</button><button data-a="dmxsh" data-id="60">+1 h</button><button data-a="dmxdel">Wartung entfernen</button></div>`:''}</div></div>`}
/* vorgemerkter Umbau: verschieben oder stornieren */
function cabpFee(p){return p.start-now()>14*DAY?0:Math.round((p.cab.cost)*.1/1e3)*1e3}
function cabpSheet(p){const f=fItem(p.fid),fee=cabpFee(p),k=dayKey(p.start);return `<div class="sheet"><div class="sin"><div class="sh"><h3>🔧 ${MXD[p.k]}${p.cab.chk?' + '+p.cab.chk+'-Check':''} · ${esc(f?f.reg:'')}</h3><button data-a="dsheetx" aria-label="Schließen">×</button></div>
 <p class="small" style="margin:4px 0 10px">Vorgemerkt: ${fT(p.start)} – ${fT(p.start+p.dur)} · Werft ${esc(f?fHub(f):'')} · ${eur(p.cab.cost+p.cab.cc)}, bezahlt wird am Starttag</p>
 ${oc('fleet')?`<div class="dsph" style="gap:8px;flex-wrap:wrap"><label class="small">Neuer Beginn <input type="date" id="cabpd" value="${k}" min="${dayKey(now())}" max="${addDays(dayKey(now()),90)}"></label><button data-a="dcabmv" data-id="${p.id}">Verschieben</button><button data-a="dcabx" data-id="${p.id}">Stornieren${fee?' ('+eur(fee)+')':' (kostenlos)'}</button></div><p class="small">Stornieren ist bis 14 Tage vor Beginn kostenlos, danach 10 % vom Umbaupreis.</p>`:''}</div></div>`}
function cabpOverlap(fid,s,e,ex){const f=fItem(fid);if(f&&f.mx&&s<mxEnd(f.mx)&&e>f.mx.from)return 'Der Flieger ist da noch in der Werft.';for(const q of O.mxp||[]){if(q.fid!==fid||q.id===ex)continue;const g=mxGeom(q);if(g&&s<g.end&&e>g.from)return `Überschneidet sich mit ${MXD[q.k]} ab ${fT(g.from)}.`}return ''}
/* Änderung in den Entwurf. ch: {fid?, sh?, on?, reset?}; whole: ganzer Umlauf */
function dspChange(legId,ch,scope,whole){if(!needP('net'))return;const p=legId.split('|'),sid=p[0],k=p[1],out=p[3]==='o',rk=p.slice(0,3).join('|'),d=draft(),S=withDraft(()=>serAll()).find(q=>q.id===sid);if(!S)return;const R=withDraft(()=>serEff(S,k));
 if(scope==='always'){if(ch.fid==='')return toast('Für alle Tage abziehen: „Löschen …“ oder das Flugzeug wechseln.');const xs=withDraft(()=>dayInsts(S,k,true)),at=xs.some(legLocked)?addDays(k,1):k;
  const inAdd=d.sadd.find(q=>q.id===sid);if(inAdd){if(ch.fid)inAdd.fid=ch.fid;if(ch.sh)shiftSer(inAdd,inAdd,ch.sh,out,whole);return}
  const P=Object.assign({},d.rt[sid]||{}),c=Object.assign({at},P.chg&&P.chg.at===at?P.chg:{});if(ch.fid)c.fid=ch.fid;if(ch.sh)shiftSer(c,R,ch.sh,out,whole);
  for(const q of['fid','dep','lay'])if(q in c&&c[q]===R[q]&&!(P.chg&&q in P.chg))delete c[q];if(Object.keys(c).length>1)P.chg=c;else delete P.chg;if(Object.keys(P).length)d.rt[sid]=P;else delete d.rt[sid];return}
 const live=(O.ovr||{})[rk],nv=ch.reset?{}:Object.assign({},draftCtx().ovr[rk]||{});
 if(!ch.reset){if(ch.fid!==undefined){if(ch.fid===''){nv.off=1}else if(whole){nv.fid=ch.fid;delete nv.fidR;delete nv.off}else if(out){const cur=withDraft(()=>dayInsts(S,k,true)).find(x=>x.id===rk+'|r');if(nv.fidR===undefined&&cur&&cur.fid)nv.fidR=cur.fid;nv.fid=ch.fid;delete nv.off}else{nv.fidR=ch.fid;delete nv.off}}
  if(ch.on)delete nv.off;if(ch.sh){if(whole){nv.sh=(nv.sh||0)+ch.sh;nv.rsh=(nv.rsh||0)+ch.sh}else if(out)nv.sh=(nv.sh||0)+ch.sh;else nv.rsh=(nv.rsh||0)+ch.sh}}
 const bf=nv.fid||R.fid;if(nv.fid===R.fid)delete nv.fid;if(nv.fidR===bf)delete nv.fidR;['sh','rsh','off','del'].forEach(q=>{if(!nv[q])delete nv[q]});const empty=!Object.keys(nv).length;
 if(empty){if(live)d.ovr[rk]=null;else delete d.ovr[rk]}else{if(live&&JSON.stringify(live)===JSON.stringify(nv))delete d.ovr[rk];else d.ovr[rk]=nv}}
/* Serien-Zeiten verschieben: Hinflug (Abflug früher/später, Bodenzeit gleicht aus), Rückflug (Bodenzeit), ganzer Umlauf (Abflug) */
function shiftSer(c,R,sh,out,whole){const[h,m]=R.dep.split(':').map(Number),mv=v=>{v=((v%1440)+1440)%1440;return pad(Math.floor(v/60))+':'+pad(v%60)},lay=R.lay||0;
 if(whole)c.dep=mv(h*60+m+sh);else if(out){c.dep=mv(h*60+m+sh);c.lay=Math.max(0,lay-sh)}else c.lay=Math.max(0,lay+sh)}
/* Rückflug auf den nächsten Morgen: erste Zeit ab 05:00, die an beiden Enden außerhalb der Sperrzeiten liegt */
function nightShift(x){let s=keyMs(addDays(dayKey(x.dep),1),5,0);for(let i=0;i<200;i++,s+=5*MIN){const y=Object.assign({},x,{dep:s,arr:s+(x.arr-x.dep)});if(!cfSec(y))return Math.round((s-x.dep)/MIN)}return Math.round((keyMs(addDays(dayKey(x.dep),1),7,0)-x.dep)/MIN)}
/* Vorher-Nachher für die nächsten 30 Tage */
function chgLegs(t){const before=dspLegs(t-DAY,t+30*DAY).legs.filter(x=>x.sid),after=withDraft(()=>dspLegs(t-DAY,t+30*DAY).legs.filter(x=>x.sid));return{before,after,A2:new Map(after.map(x=>[x.id,x]))}}
let CHGC=null;
function chgSoft(t){const d=O.draft;if(!d)return[];const sig=JSON.stringify([d,Math.floor(t/MIN)]);if(CHGC&&CHGC.sig===sig)return CHGC.out;const{before,after,A2}=chgLegs(t);
 const out=chgEval(before,A2,after,t).map(c=>({key:c.x.id,pen:c.cost||0,info:!c.cost&&!(c.rep>0),txt:c.txt}));CHGC={sig,out};return out}
function dspPublish(){if(!needP('net'))return;const d=O.draft;if(!d||!draftN())return;const t=now(),C=withDraft(()=>dspConf(t,Math.max(hzEnd(),t+14*DAY)));C.soft=C.soft.concat(ordSoft(),chgSoft(t));
 if(C.hard.length)return toast(`Erst die Konflikte lösen: ${C.hard[0].txt}`);const SW=C.soft.filter(c=>!c.info);if(SW.length&&!armB(`${SW.length} Hinweis${SW.length>1?'e':''}${(()=>{const p=SW.reduce((s,c)=>s+(c.pen||0),0);return p?` (drohende Strafen und Entschädigungen ca. ${eur(p)})`:''})()}, trotzdem veröffentlichen?`))return;
 const{before,after,A2}=chgLegs(t),CH=chgEval(before,A2,after,t);
 O.ovr=O.ovr||{};let n=0;for(const k in d.ovr){if(before.some(x=>rkOf(x.id)===k&&legLocked(x)&&x.id.endsWith('|o'))&&before.some(x=>rkOf(x.id)===k&&legLocked(x)&&x.id.endsWith('|r')))continue;if(d.ovr[k]===null)delete O.ovr[k];else O.ovr[k]=d.ovr[k];n++}
 O.series=(O.series||[]).filter(S=>!d.sdel.includes(S.id));n+=d.sdel.length;
 for(const sid in d.rt){const S=O.series.find(q=>q.id===sid),P=d.rt[sid];if(!S)continue;['wd','dates','from','to'].forEach(q=>{if(q in P)S[q]=P[q]});if(P.chg){S.chg=(S.chg||[]).filter(c=>c.at<P.chg.at).concat([P.chg])}n++}
 O.series=O.series.concat(d.sadd);n+=d.sadd.length;
 O.mxp=(O.mxp||[]).filter(p=>!d.mxdel.includes(p.id)).concat(d.mxp);n+=d.mxp.length+d.mxdel.length;
 /* Entschädigung für freigegebene Flüge: verschoben ab 60 min oder gestrichen */
 chgApply(CH,t);for(const x of before){if(!(O.rel||{})[x.id]||x.dep<=t)continue;const y=A2.get(x.id);if(!y||!y.fid)delete O.rel[x.id]}
 const other=(O.planRev||0)>(d.base||0);O.planRev=(O.planRev||0)+1;O.draft=null;DEL.undo=null;feed(now(),`Flugplan veröffentlicht (${n} Änderung${n===1?'':'en'})${isMP()?' von '+O.pilot:''}.`);saveAll();render();
 toast(other?'Veröffentlicht. Hinweis: Jemand anderes hatte zwischendurch auch veröffentlicht, dein Entwurf liegt jetzt darüber.':'Flugplan veröffentlicht.')}
function dspPrune(){const lim=addDays(dayKey(now()),-3);for(const k in O.ovr||{})if(k.split('|')[1]<lim)delete O.ovr[k];for(const M of [O.bkx,O.rbk])if(M)for(const k in M)if((k.split('|')[1]||'')<lim)delete M[k]}
function relHint(){const n=insts(now(),now()+3*DAY,'dep').filter(x=>x.rid&&!isRel(x)).length;return n?`<p class="dhint">${n} ${n>1?'Flüge':'Flug'} in den nächsten 3 Tagen noch nicht freigegeben. <button class="lnk" data-a="tab" data-id="disp">Zur Disposition</button></p>`:''}

/* Ziehen (Pointer Events) */
document.addEventListener('pointerdown',e=>{if(SH.mode!=='own'||!e.target.closest)return;const m=e.target.closest('.gmx.pl');if(m){DSP.sheet='mxp:'+m.dataset.mxp;DSP.sel=null;render();return}const b=e.target.closest('.gbar');if(!b)return;DRAG={el:b,key:b.dataset.leg,x0:e.clientX,y0:e.clientY,on:false,lock:b.classList.contains('lock'),id:e.pointerId}});
document.addEventListener('pointermove',e=>{if(!DRAG||DRAG.lock)return;const dx=e.clientX-DRAG.x0,dy=e.clientY-DRAG.y0;if(!DRAG.on&&Math.hypot(dx,dy)<7)return;if(!DRAG.on){DRAG.on=true;DRAG.el.classList.add('drag');try{DRAG.el.setPointerCapture(DRAG.id)}catch(_){}}
 e.preventDefault();const st=Math.round(dx/dspPx()/5)*5;DRAG.el.style.transform=`translate(${st*dspPx()}px,${dy}px)`;DRAG.el.dataset.sh=st;const lb=DRAG.el.querySelector('span');if(lb&&!DRAG.lb)DRAG.lb=lb.textContent;if(lb)lb.textContent=(st?(st>0?'+':'')+st+' min · ':'')+DRAG.lb},{passive:false});
document.addEventListener('pointerup',e=>{if(!DRAG)return;const D=DRAG;DRAG=null;if(!D.on){DSP.sel=D.key;DSP.sheet=null;DSP.scope='day';DSP.whole=false;render();return}
 D.el.style.visibility='hidden';const tgt=document.elementFromPoint(e.clientX,e.clientY);D.el.style.visibility='';const row=tgt&&tgt.closest('.grow:not(.ghead)'),sh=+(D.el.dataset.sh||0);
 const k=D.key.split('|')[1],x=withDraft(()=>dspLegs(keyMs(k,0),keyMs(addDays(k,1),0)).legs.find(q=>q.id===D.key));
 if(!x){render();return}const fid=row?row.dataset.fid:(x.fid||'');const nf=fid===(x.fid||'')?undefined:fid;if(nf===undefined&&!sh){render();return}
 DSP.pend={key:D.key,lab:FNO(x)+' '+x.f+'→'+x.t,fid:nf,sh};DSP.whole=nf==='';render()});
document.addEventListener('pointercancel',()=>{if(DRAG){DRAG=null;render()}});
document.addEventListener('change',e=>{const id=e.target.id;if(SH.mode!=='own')return;
 if(id==='relfrom'||id==='relto'){REL[id==='relfrom'?'from':'to']=fromDtl(e.target.value);render()}
 else if(id==='autorel'){if(!needP('net'))return;O.autoRel=+e.target.value;O.autoRelT=0;oSim();saveAll();render()}
 else if(id==='mxfid'||id==='mxk'){MXN[id==='mxfid'?'fid':'k']=e.target.value;MXN.start=null;MXN.mro=null;render()}
 else if(id==='mxmro'){MXN.mro=e.target.value;MXN.start=null;render()}
 else if(id==='mxst'){MXN.start=clamp(fromDtl(e.target.value)||now(),now(),now()+90*DAY);render()}});

/* Aktionen aus main.js */
function dspAct(a,id){if(/^dser/.test(a))return serAct(a,id);switch(a){
 case'dspv':DSP.view=id;DSP.z=null;DSP.sx=null;break;case'dspn':DSP.day=+id===0?dayKey(now()):addDays(DSP.day,+id*dspDays());DSP.sx=null;break;
 case'dspz':{const c=DSP.z!=null?DSP.z:ZL.indexOf(dspPx());DSP.z=clamp(c+ +id,0,ZL.length-1);DSP.sx=null;break}
 case'dspx':DSP.sel=null;break;case'dsheetx':DSP.sheet=null;break;case'dscope':DSP.scope=id;break;case'dwhole':DSP.whole=id==='1';break;case'dspcan':DSP.pend=null;break;
 case'dspap':{const p=DSP.pend;DSP.pend=null;if(p)dspChange(p.key,{fid:p.fid,sh:p.sh},id,DSP.whole||p.fid==='');saveAll();break}
 case'dspsh':dspChange(DSP.sel,{sh:+id},DSP.scope,DSP.whole);saveAll();break;
 case'dnight':{const x=selLeg();if(x)dspChange(DSP.sel,{sh:nightShift(x)},DSP.scope,false);saveAll();break}
 case'dspfid':{const v=$('#dspfid');if(v)dspChange(DSP.sel,{fid:v.value},DSP.scope,DSP.whole);saveAll();break}
 case'dspoff':{const x=selLeg();if(x)dspChange(DSP.sel,x.fid?{fid:''}:{on:1},'day',true);saveAll();break}
 case'dsprst':dspChange(DSP.sel,{reset:1},'day');saveAll();break;
 case'drel1':{if(!needP('net'))return true;const x=selLeg();if(!x)break;if(dChanged(x))return toast('Erst den Entwurf veröffentlichen.'),true;if(withDraft(()=>dspConf(x.dep-DAY,x.arr+DAY)).bad.has(x.id))return toast('Erst den Konflikt lösen.'),true;O.rel=O.rel||{};O.rel[x.id]=now();fnRel();feed(now(),`${FNO(selLeg()||x)} ${x.f}→${x.t} freigegeben.`);saveAll();break}
 case'drelno':{if(!needP('net'))return true;const x=selLeg();if(!x)break;{const c=cxOne(x,'Freigabe zurückgezogen');if(!armB(c.n?`${c.n} ${unitW(c.e)} sind gebucht – ${c.cost?'Entschädigung ca. '+eur(c.cost)+cxTill(x,t):'kostenlos, mehr als 14 Tage vorher'}. Wirklich zurückziehen?`:'Freigabe wirklich zurückziehen?'))return true}compPay(x,'Freigabe zurückgezogen');delete O.rel[x.id];saveAll();break}
 case'drelsh':DSP.sheet='rel';DSP.sel=null;REL.from=null;break;
 case'drelgo':{const n=relRange(REL.from,REL.to);saveAll();toast(n?`${n} ${n>1?'Flüge':'Flug'} freigegeben.`:'Keine Flüge zum Freigeben.');DSP.sheet=null;break}
 case'dcabsh':{O.tab='disp';const p=(O.mxp||[]).find(q=>q.id===id);if(p){DSP.day=dayKey(p.start);DSP.sheet='mxp:'+id;DSP.sel=null}break}
 case'dcabx':{if(!needP('fleet'))return true;const p=(O.mxp||[]).find(q=>q.id===id);if(!p||!p.cab)break;const fee=cabpFee(p);if(!armB(fee?`Stornieren kostet ${eur(fee)}. Wirklich?`:'Umbau wirklich stornieren?'))return true;if(fee){O.money-=fee;const L=led(monthKey(now()));L.cost.mx+=fee}O.mxp=O.mxp.filter(q=>q!==p);const f=fItem(p.fid);feedU(`${f?f.reg:''}: ${MXD[p.k]} ab ${fT(p.start)} storniert${fee?', Gebühr '+eur(fee):''}.`);DSP.sheet=null;saveAll();break}
 case'dcabmv':{if(!needP('fleet'))return true;const p=(O.mxp||[]).find(q=>q.id===id),v=($('#cabpd')||{}).value;if(!p||!p.cab||!v)break;const s0=Math.max(now()+HR,keyMs(v,22));if(s0>now()+91*DAY)return toast('Höchstens 3 Monate im Voraus.'),true;const ov=cabpOverlap(p.fid,s0,s0+p.dur,p.id);if(ov)return toast(ov),true;p.start=s0;const f=fItem(p.fid);feedU(`${f?f.reg:''}: ${MXD[p.k]} verschoben auf ${fT(s0)}.`);saveAll();if(f)movHint(f,s0,s0+p.dur);break}
 case'dspchk':DSP.chk=1;setTimeout(()=>{const e=document.getElementById('dcf');if(e){e.open=true;e.scrollIntoView({behavior:'smooth',block:'start'})}},30);break;
 case'dmov':movOpen({});break;
 case'dmovonly':MOV.only=!MOV.only;break;
 case'dmovgo':{if(!needP('net'))return true;const n=movApply();if(n){DSP.sheet=null;toast(`${n} Umläuf${n===1?'':'e'} im Entwurf verlegt. Prüfen und dann „Flugplan veröffentlichen“.`)}break}
 case'dmxnew':DSP.sheet='mxnew';DSP.sel=null;MXN.start=null;MXN.mro=null;break;
 case'dspgap':DSP.sheet='gap';DSP.sel=null;DSP.pend=null;GAPS=null;break;
 case'dspgapgo':gapTake(id);break;
 case'dmxslot':MXN.start=withDraft(()=>mxSlot(MXN.fid,MXN.k,now()+HR,MXN.mro));break;
 case'dmxadd':{if(!needP('net'))return true;const d=draft();d.mxp.push({id:nid('MX'),fid:MXN.fid,k:MXN.k,mro:MXN.mro,start:MXN.start,to:MXN.k==='P2F'?convKey(fAc(fItem(MXN.fid))):undefined});DSP.sheet=null;saveAll();toast('Wartung im Entwurf. Mit „Flugplan veröffentlichen“ wird sie wirksam.');;{const f=fItem(MXN.fid),g=f&&mxGeom(draft().mxp[draft().mxp.length-1]);if(f&&g)movHint(f,g.from,g.end)}break}
 case'dmxdel':case'dmxsh':{if(!needP('net'))return true;const pid=DSP.sheet.slice(4),d=draft(),inD=d.mxp.find(p=>p.id===pid),p=inD||(O.mxp||[]).find(q=>q.id===pid);if(!p)break;
  if(inD)d.mxp=d.mxp.filter(q=>q!==inD);else d.mxdel.push(pid);if(a==='dmxsh'){const np=Object.assign({},p,{id:nid('MX'),start:p.start+(+id)*MIN,auto:0});d.mxp.push(np);DSP.sheet='mxp:'+np.id}else DSP.sheet=null;saveAll();break}
 case'dspdisc':if(!armB('Entwurf wirklich verwerfen?'))return true;O.draft=null;DEL.undo=null;saveAll();toast('Entwurf verworfen.');break;
 case'dsppub':dspPublish();return true;
 case'dspgo':{DSP.sel=id;DSP.sheet=null;const k=id.split('|')[1];if(k&&/^\d{4}-/.test(k))DSP.day=k;DSP.view='day';DSP.z=null;break}
 case'plv':PLV=id;break;case'mapk':MAPK=id;_lp.t=0;break;case'mnav':PLM=clamp(PLM+ +id,0,1);break;
 case'mgo':DSP.sx=null;DSP.day=id;DSP.view='day';DSP.sel=null;O.tab='disp';break;
 case'onew':case'onewl':if(!needP('fleet'))return true;oOrderNew(id,a==='onew'?'buy':'lease');return true;
 default:return false}
 render();return true}

/* Scrollposition halten, beim ersten Öffnen zur aktuellen Uhrzeit springen */
document.addEventListener('scroll',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('gantt'))DSP.sx=e.target.scrollLeft},true);
function dspScroll(){const g=document.querySelector('.gantt');if(!g)return;if(DSP.sx!=null){g.scrollLeft=DSP.sx;return}const t=now(),t0=keyMs(DSP.day,0),t1=keyMs(addDays(DSP.day,dspDays()),0);if(t>t0&&t<t1)g.scrollLeft=Math.max(0,(t-t0)/MIN*dspPx()-160);DSP.sx=g.scrollLeft}

/* ---------- Flugserien: Vorlagen, Anlegen, Wiederholung ---------- */
const WDN2=['Mo','Di','Mi','Do','Fr','Sa','So'];
/* ---------- Aufträge in der Disposition: Förderungen (Flüge/Woche) und Spediteur-Verträge (Tonnen/Woche) ---------- */
let ORDC=null;
function ordLegs(){const t=now(),k=dayKey(t),m0=keyMs(addDays(k,-WDI(k)),0),h=hzEnd(),sig=JSON.stringify([O.draft||null,(O.series||[]).length,O.routes.length,Math.floor(t/MIN)]);
 if(ORDC&&ORDC.sig===sig)return ORDC.legs;const legs=withDraft(()=>dspLegs(m0,h).legs).filter(x=>x.fid&&!x.un&&x.rid);ORDC={sig,legs};return legs}
function ordWeeks(s0,e0,cb){const t=now(),k=dayKey(t),h=hzEnd(),out=[];let m=addDays(k,-WDI(k));if(keyMs(m,0)+7*DAY<=s0)m=addDays(dayKey(s0),-WDI(dayKey(s0)));
 for(let i=0;i<60;i++,m=addDays(m,7)){const ms=keyMs(m,0),me=keyMs(addDays(m,7),0);if(me<=s0)continue;if(ms>=e0)break;if(ms>=h){out.push({kw:isoWk(m),hz:1});break}
  const ws=Math.max(ms,s0),we=Math.min(me,e0,h),fr=(we-ws)/(7*DAY);if(fr<1/7)continue;out.push(Object.assign({kw:isoWk(m),ws,we,fr,part:we<me||ws>ms},cb(ws,we,fr)))}return out}
/* Förderung: ab der Woche nach der Annahme mindestens minF Hinflüge pro Woche */
function ordInc(r){const i=r.inc;if(!i||!i.minF||i.until<=now())return null;const k=dayKey(i.from),s0=i.st?i.from:keyMs(addDays(k,7-WDI(k)),0),H=rH(r),L=ordLegs();
 const W=ordWeeks(s0,i.until,(ws,we,fr)=>{const need=Math.ceil(i.minF*fr-1e-9),have=L.filter(x=>x.rid===r.id&&x.f===H&&x.dep>=ws&&x.dep<we).length,gr=!!(i.grace&&i.grace>ws);return{need,have,ok:gr||have>=need,gr}});
 const cons=i.cash&&i.paid===0?'Förderung endet, Startbonus entfällt':i.cash?`Förderung endet, Rückzahlung ca. ${eur(Math.round(i.cash*Math.max(0,i.until-now())/Math.max(1,i.until-i.from)))} Startbonus`:i.kind==='fee'?`Förderung endet, ${i.pct} % Gebührenrabatt entfällt`:i.kind==='guar'?`Förderung endet, Auslastungsgarantie ${i.lf} % entfällt`:'Förderung endet';
 return{kind:'inc',lab:'Auftrag',name:`Förderung ${apNm(r.t)}${i.from>now()?` (Beginn ${fDay(dayKey(i.from))}, KW ${isoWk(dayKey(i.from))})`:''}`,W,cons,num:n=>String(n),unit:n=>`${n} Flüge${n===1?'':'n'}`.replace('Flügen','Flügen').replace(/^1 Flüge$/,'1 Flug')}}
/* Spediteur-Vertrag: geplante Frachtkapazität in Vertragsrichtung */
function ordBsa(r){if(rk(r)!=='cargo')return[];const H=rH(r),L=ordLegs();return(O.bsa||[]).filter(c=>c.t===r.t&&(c.h||O.hub)===H&&c.end>now()).map(c=>{const kS=dayKey(c.start),s0=c.st?c.start:keyMs(addDays(kS,7-WDI(kS)),0);
 const W=ordWeeks(s0,c.end,(ws,we,fr)=>{const need=Math.round(c.kgW*fr),have=L.filter(x=>x.rid===r.id&&(c.dir==='out'?x.f===H:x.t===H)&&x.dep>=ws&&x.dep<we).reduce((s,x)=>{const a=fAc(fItem(x.fid));return s+(a?(isFr(a)?plOf(a):a.qc?Math.round(plOf(baseAc(fItem(x.fid)))*.8):0):0)},0),tol=have>=need*.9,gr=!!(c.grace&&c.grace>ws);return{need,have,ok:gr||have>=need,gr,tol,pen:gr||tol?0:Math.round((need-have)*c.rate*.5)}});
 return{kind:'bsa',lab:'Vertrag',name:`${c.fw} (${c.dir==='out'?H+' → '+c.t:c.t+' → '+H})${c.start>now()?` (Beginn ${fDay(dayKey(c.start))}, KW ${isoWk(dayKey(c.start))})`:''}`,W,num:n=>(n/1000).toFixed(1).replace('.',','),unit:n=>`${(n/1000).toFixed(1).replace('.',',')} t`,pen:w=>w.pen||0,tolTxt:'knapp, keine Strafe'}})}
function ordOf(r){const L=[];const c=ordCap(r);if(c)L.push(c);const a=ordInc(r);if(a)L.push(a);return L.concat(ordBsa(r))}
const ordWkTxt=(o,w)=>w.hz?`ab KW ${w.kw} noch nicht disponierbar`:`KW ${w.kw}: ${o.num(w.have)} von ${o.unit(w.need)}${o.kind==='bsa'?' Kapazität':''} geplant${w.part?' (anteilig)':''}${w.gr?' (Schonfrist)':''}${o.kind==='cap'&&w.fl>=2?` · Ø ${w.fl.toFixed(1).replace('.',',')} Verbindungen/Tag`:''} ${w.ok?'✓':'✗'}${w.ok||w.hz?'':o.pen&&o.pen(w)?` · Strafe, wenn es so bleibt: ca. ${eur(o.pen(w))}${w.tol?' (knapp, kein Rufabzug)':''}`:o.cons?` · Folge: ${o.cons}`:w.tol&&o.tolTxt?` (${o.tolTxt})`:''}`;
function ordTip(os){return os.map(o=>`${o.name}\n${o.W.map(w=>ordWkTxt(o,w)).join('\n')||'keine Woche im Planungszeitraum'}`).join('\n\n')}
/* Hinweise für die Prüfung */
function ordSoft(){const out=[];for(const r of O.routes)for(const o of ordOf(r))for(const w of o.W)if(!w.hz&&!w.ok&&!w.gr)out.push({key:'ORD|'+r.id+'|'+w.kw,pen:o.pen?o.pen(w):0,txt:`${o.name}: KW ${w.kw} nur ${o.num(w.have)} von ${o.unit(w.need)} geplant${o.pen&&o.pen(w)?` – Strafe ca. ${eur(o.pen(w))}`:o.cons?` – Folge: ${o.cons}`:w.tol&&o.tolTxt?` (${o.tolTxt})`:''}`});return out}
function ordHTML(r){const os=ordOf(r);if(!os.length)return'';return `<div class="ordbox">${os.map(o=>`<p class="small" style="margin:0 0 4px"><b>${esc(o.name)}</b></p><ul class="dconf" style="margin:0 0 8px">${o.W.map(w=>`<li class="small ${w.hz?'':w.ok?'pos':'neg'}">${esc(ordWkTxt(o,w))}</li>`).join('')}</ul>`).join('')}</div>`}
let DSPV=null;
function tplHTML(){if(!O.routes.length)return'';return `<div class="tpls"><b class="small">Vorlagen</b>${O.routes.map(r=>{const H=rH(r),a=templAc(r.t,rk(r),H),bm=a?bmFT(H,r.t,a.kt):0,bm2=a?bmFT(r.t,H,a.kt):0,ns=serAll().filter(S=>S.rid===r.id).length,V=DSPV||{legs:[]},dirOf=x=>(serAll().find(S=>S.id===x.sid)||{}).dir,VL=V.legs.filter(x=>x.rid===r.id&&(x.f===H||dirOf(x))),nv=VL.reduce((s,x)=>s+(dirOf(x)?.5:1),0),nu=VL.filter(x=>!x.fid).length,fmtN=n=>String(n).replace('.',','),WK=(()=>{const c={};for(const x of ordLegs())if(x.rid===r.id&&x.f===H){const k=isoWk(dayKey(x.dep));c[k]=(c[k]||0)+1}return Object.keys(c).slice(0,8).map(k=>`KW ${k}: ${c[k]}`).join(' · ')})();
 const os=ordOf(r),bad=os.some(o=>o.W.some(w=>!w.hz&&!w.ok)),oc2=os.length?(bad?' ordbad':' ordok'):'',labs=os.map(o=>o.lab).filter((v,i,A)=>v&&A.indexOf(v)===i);
 return `<button class="gtpl${oc2}" data-tpl="${r.id}" title="${esc((os.length?ordTip(os)+'\n\n':'')+(WK?'Hinflüge je Woche: '+WK+'\n\n':'')+A[H].c+' ⇄ '+apNm(r.t)+(apCC(r.t)!=='DE'?' ('+apLand(r.t)+')':''))} · auf ein Flugzeug ziehen oder antippen">${labs.length?`<span class="ordb${bad?' bad':''}">${labs.join(' · ')}</span>`:''}${H} ⇄ ${r.t}${rk(r)==='cargo'?' 📦':''}${r.end?` <span class="small warn">gekündigt zum ${fDay(r.end)}</span>`:''}${hubLink(r)?' 🏠':''} ${rcatB(dist(A[H],A[r.t]))}<small>${dur(bm)} / ${dur(bm2)}${!ns?' · neu':nv?` · ${fmtN(nv)} Uml${nv===1?'auf':'äufe'}${nu?` (${nu} ohne Flugzeug)`:''}`:' · keine'}</small></button>`}).join('')}</div>`}
const SER={};
function serOpen(o){if(o&&o.rid&&!o.fid){const r=O.routes.find(q=>q.id===o.rid),f=r&&O.fleet.find(q=>{const b=fAc(q);return b&&rkOk(r,b)});if(f)o.fid=f.id}Object.assign(SER,{mode:'new',sid:null,rid:null,fn:null,lay:0,chg:null,fid:O.fleet[0]?O.fleet[0].id:'',k:DSP.day||dayKey(now()),dep:'07:00',dir:'',rep:'wd',wd:null,from:null,to:'',dates:[],cm:0},o);if(!SER.wd)SER.wd=[WDI(SER.k)];if(!SER.from)SER.from=SER.k;if(SER.rep==='dates'&&!SER.dates.length)SER.dates=[SER.k];DSP.sheet='ser';DSP.sel=null;DSP.pend=null}
function serTmp(){const r=O.routes.find(q=>q.id===SER.rid);if(!r)return null;return{id:SER.sid||'TMP',rid:r.id,t:r.t,dir:hubLink(r)&&SER.dir?SER.dir:undefined,fn:SER.fn||null,fid:SER.fid||null,dep:SER.dep,lay:SER.lay||0,wd:SER.rep==='wd'?SER.wd.slice().sort():null,dates:SER.rep==='dates'?SER.dates.slice().sort():null,from:SER.rep==='wd'?SER.from:(SER.dates.slice().sort()[0]||SER.k),to:SER.rep==='wd'?(SER.to||null):(SER.dates.slice().sort().pop()||SER.k),chg:SER.chg||[]}}
function nextFn(rid){const r=O.routes.find(q=>q.id===rid),used=new Set((O.series||[]).concat((O.draft||{}).sadd||[]).filter(S=>S.fn).map(S=>+S.fn));let f=r.fn;while(used.has(f)||used.has(f+1)||used.has(f-1))f+=2;return f}
function serPreview(){const S=serTmp();if(!S)return{n:0,hard:0};const d=draft(),bak=d.sadd.slice(),bakRt=d.rt[S.id];const t=now(),k0=S.from>dayKey(t)?S.from:dayKey(t),t0=keyMs(k0,0),t1=Math.max(t0+DAY,hzEnd()),base=withDraft(()=>dspConf(t0,t1)).hard,bk=new Set(base.map(c=>c.txt));if(SER.mode==='edit'){d.rt[S.id]=Object.assign({},d.rt[S.id]||{},{wd:S.wd,dates:S.dates,from:S.from,to:S.to})}else d.sadd.push(S);
 try{const L=withDraft(()=>dspLegs(t0,t1).legs.filter(x=>x.sid===S.id&&(x.f===rHid(S.rid)||S.dir==='r')&&x.dep>=t0&&x.dep<t1)),C=withDraft(()=>dspConf(t0,t1)),nw=C.hard.filter(c=>!bk.has(c.txt));return{n:L.length,hard:nw.length,txt:nw.slice(0,3).map(c=>c.txt)}}
 finally{d.sadd=bak;if(SER.mode==='edit'){if(bakRt===undefined)delete d.rt[S.id];else d.rt[S.id]=bakRt}if(!draftN())O.draft=null}}
function serCal(){const p=lp(now());let y=p.y,m=p.m+SER.cm;while(m>12){m-=12;y++}const first=`${y}-${pad(m)}-01`,days=new Date(Date.UTC(y,m,0)).getUTCDate(),w0=WDI(first),MN=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];let c='';for(let i=0;i<w0;i++)c+='<i></i>';
 for(let d=1;d<=days;d++){const k=`${y}-${pad(m)}-${pad(d)}`;c+=`<button type="button" data-a="dserday" data-id="${k}" class="${SER.dates.includes(k)?'on':''}${k<dayKey(now())||!hzOk(k)?' past':''}"${k<dayKey(now())||!hzOk(k)?' disabled':''}>${d}</button>`}
 return `<div class="scal"><div class="mhead"><button type="button" data-a="dsercm" data-id="-1"${SER.cm<=0?' disabled':''}>‹</button><b>${MN[m-1]} ${y}</b><button type="button" data-a="dsercm" data-id="1"${SER.cm>=5?' disabled':''}>›</button></div><div class="scg">${WDN2.map(w=>`<em>${w}</em>`).join('')}${c}</div></div>`}
function serSheet(){const r=O.routes.find(q=>q.id===SER.rid);if(!r)return'';const pv=serPreview(),ed=SER.mode==='edit';
 return `<div class="sheet"><div class="sin"><div class="sh"><h3>${ed?'Umlauf bearbeiten':'Neuer Umlauf'} · ${rH(r)} ⇄ ${r.t} ${rcatB(dist(A[rH(r)],A[r.t]))}</h3><button data-a="dsheetx" aria-label="Schließen">×</button></div>
 ${ed?'':`<div class="sgrid" style="margin-top:8px"><label class="small" for="serfid">Flugzeug</label><select id="serfid"><option value="">ohne (offene Flüge)</option>${O.fleet.map(q=>`<option value="${q.id}"${q.id===SER.fid?' selected':''}>${esc(q.reg)} · ${esc((fAc(q)||{}).icao||'')}</option>`).join('')}</select>
 <label class="small" for="serdep">Abflug ${SER.dir==='r'?r.t:rH(r)}</label><input type="time" id="serdep" value="${SER.dep}"></div>${hubLink(r)?`<div class="seg" style="margin:10px 0 0">${[['','Hin und zurück'],['o',`nur ${rH(r)} → ${r.t}`],['r',`nur ${r.t} → ${rH(r)}`]].map(([v,n])=>`<button type="button" data-a="dserdir" data-id="${v}"${(SER.dir||'')===v?' class="on"':''}>${n}</button>`).join('')}</div><p class="small" style="margin:4px 0 0">Hub-Strecke: Mit „nur hin“ bleibt das Flugzeug am anderen Hub und kann dort Umläufe fliegen.</p>`:''}`}
 <div class="seg" style="margin:12px 0 8px"><button data-a="dserrep" data-id="wd"${SER.rep==='wd'?' class="on"':''}>Wochentage</button><button data-a="dserrep" data-id="dates"${SER.rep==='dates'?' class="on"':''}>Einzelne Daten</button></div>
 ${SER.rep==='wd'?`<div class="wdsel">${WDN2.map((w,i)=>`<button type="button" data-a="dserwd" data-id="${i}"${SER.wd.includes(i)?' class="on"':''}>${w}</button>`).join('')}</div>
 <div class="sgrid" style="margin-top:8px"><label class="small" for="serfrom">Ab</label><input type="date" id="serfrom" value="${SER.from}" max="${addDays(hzEndK(),-1)}"><label class="small" for="serto">Bis</label><input type="date" id="serto" value="${SER.to||''}" max="${addDays(hzEndK(),-1)}" placeholder="offen"></div><p class="small" style="margin:4px 0 0">„Bis“ leer lassen = ohne Ende. Disponierbar ist bis ${fDay(addDays(hzEndK(),-1))}, jeden Montag kommt eine Woche dazu – offene Umläufe laufen dann automatisch weiter.</p>`:serCal()}
 ${ordHTML(r)}${SER.fid?rwHint(SER.fid,SER.rid):''}<p class="small" style="margin:10px 0">${pv.n} Umläufe bis ${fDay(addDays(hzEndK(),-1))}${pv.hard?` · <b class="neg">${pv.hard} Konflikt${pv.hard>1?'e':''}</b>`:''}</p>${pv.txt&&pv.txt.length?`<ul class="dconf" style="margin:-4px 0 10px">${pv.txt.map(t=>`<li class="neg small">${esc(t)}</li>`).join('')}${pv.hard>3?`<li class="small">… und ${pv.hard-3} weitere in der Prüfung</li>`:''}</ul>`:''}
 <div class="btns" style="margin:0"><button class="pri" data-a="dsersave"${(SER.rep==='wd'?SER.wd.length:SER.dates.length)?'':' disabled'}>In den Entwurf</button></div></div></div>`}
function serSave(){if(!needP('net'))return;const S=serTmp();if(!S)return;if(!hzOk(S.from))return toast(`Noch nicht disponierbar – geplant werden kann bis ${fDay(addDays(hzEndK(),-1))}.`);const d=draft();
 if(SER.mode==='edit'){const inAdd=d.sadd.find(q=>q.id===S.id);if(inAdd)Object.assign(inAdd,{wd:S.wd,dates:S.dates,from:S.from,to:S.to});else d.rt[S.id]=Object.assign({},d.rt[S.id]||{},{wd:S.wd,dates:S.dates,from:S.from,to:S.to})}
 else{S.id=nid('S');d.sadd.push(S)}DSP.sheet=null;saveAll();toast('Umlauf im Entwurf. Mit „Flugplan veröffentlichen“ wird sie wirksam, danach freigeben.')}
/* Strecke einstellen: Serien sofort entfernen, freigegebene Flüge entschädigen */
/* geschätzte Entschädigung beim Einstellen einer Strecke */
function routeDropCost(rid){const t=now();let n=0,c=0;for(const x of insts(t,t+60*DAY,'dep'))if(x.rid===rid&&(O.rel||{})[x.id]){const q=cxOne(x,'',t);n+=q.n;c+=q.cost}return{n,c}}
function routeDrop(rid){const t=now();for(const x of insts(t,t+60*DAY,'dep'))if(x.rid===rid&&(O.rel||{})[x.id]){compPay(x,'Strecke eingestellt');delete O.rel[x.id]}O.series=(O.series||[]).filter(S=>S.rid!==rid);if(O.draft){O.draft.sadd=(O.draft.sadd||[]).filter(S=>S.rid!==rid)}}
function serAct(a,id){switch(a){
 case'dserrep':SER.rep=id;if(id==='dates'&&!SER.dates.length)SER.dates=[SER.k];break;
 case'dserwd':{const i=+id;SER.wd=SER.wd.includes(i)?SER.wd.filter(q=>q!==i):SER.wd.concat(i);break}
 case'dserday':SER.dates=SER.dates.includes(id)?SER.dates.filter(q=>q!==id):SER.dates.concat(id);break;
 case'dsercm':SER.cm=clamp(SER.cm+ +id,0,5);break;
 case'dsersave':serSave();break;
 case'dserdir':SER.dir=id;break;
 case'dseredit':{const x=selLeg();if(!x)break;const S=withDraft(()=>serAll()).find(q=>q.id===x.sid);if(!S)break;const R=withDraft(()=>serEff(S,dayKey(x.dep)));serOpen({mode:'edit',sid:S.id,rid:S.rid,dir:S.dir||'',fn:S.fn,fid:R.fid,dep:R.dep,lay:R.lay,chg:S.chg,rep:R.dates?'dates':'wd',wd:R.wd?R.wd.slice():[],dates:R.dates?R.dates.slice():[],from:R.from,to:R.to||'',k:dayKey(x.dep)});break}
 case'dserdx':{const x=selLeg();if(!x||!x.sid)break;const k=dayKey(x.dep);Object.assign(DEL,{key:x.id,m:'day',from:k,to:''});DSP.sheet='del';DSP.sel=null;break}
 case'dserdm':DEL.m=id;break;
 case'dserdun':if(DEL.undo){O.draft=JSON.parse(DEL.undo);DEL.undo=null;saveAll();toast('Löschen rückgängig gemacht.')}break;
 case'dserdgo':if(delGo())return true;break;
 case'dserdel':{if(!needP('net'))return true;const x=selLeg();if(!x)break;if(!armB('Wirklich den kompletten Umlauf an allen Tagen löschen?'))return true;const d=draft();if(d.sadd.some(q=>q.id===x.sid))d.sadd=d.sadd.filter(q=>q.id!==x.sid);else if(!d.sdel.includes(x.sid))d.sdel.push(x.sid);DSP.sel=null;saveAll();break}
 default:return false}render();return true}
/* Vorlagen ziehen */
let TDRAG=null;
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.gtpl');if(!b||SH.mode!=='own')return;TDRAG={rid:b.dataset.tpl,x0:e.clientX,y0:e.clientY,on:false,el:b}});
document.addEventListener('pointermove',e=>{if(!TDRAG)return;if(!TDRAG.on&&Math.hypot(e.clientX-TDRAG.x0,e.clientY-TDRAG.y0)<7)return;if(!TDRAG.on){TDRAG.on=true;const g=document.createElement('div');g.className='gtpl ghost';g.textContent=TDRAG.el.firstChild.textContent;document.body.appendChild(g);TDRAG.g=g}
 e.preventDefault();TDRAG.g.style.left=e.clientX+8+'px';TDRAG.g.style.top=e.clientY+8+'px';const tr=document.elementFromPoint(e.clientX,e.clientY),trk=tr&&tr.closest('.grow:not(.ghead)');if(trk){const tk=trk.querySelector('.gtrk').getBoundingClientRect(),t0=keyMs(DSP.day,0),m=Math.round((e.clientX-tk.left)/dspPx()/5)*5,q=lp(t0+m*MIN);TDRAG.g.dataset.t=`${pad(q.h)}:${pad(q.mi)}`;TDRAG.g.textContent=TDRAG.el.firstChild.textContent+' · '+q.wd+' '+pad(q.h)+':'+pad(q.mi)}},{passive:false});
document.addEventListener('pointerup',e=>{if(!TDRAG)return;const T=TDRAG;TDRAG=null;if(T.g)T.g.remove();if(!oc('net'))return toast('Planen dürfen Inhaber, Mitinhaber und Netzplaner.');
 if(!T.on){serOpen({rid:T.rid});render();return}const tr=document.elementFromPoint(e.clientX,e.clientY),row=tr&&tr.closest('.grow:not(.ghead)');if(!row){render();return}
 const tk=row.querySelector('.gtrk').getBoundingClientRect(),t0=keyMs(DSP.day,0),m=Math.round((e.clientX-tk.left)/dspPx()/5)*5,at=t0+m*MIN,q=lp(at);if(!hzOk(dayKey(at))){toast(`Noch nicht disponierbar – geplant werden kann bis ${fDay(addDays(hzEndK(),-1))}.`);render();return}serOpen({rid:T.rid,fid:row.dataset.fid||'',k:dayKey(at),dep:`${pad(q.h)}:${pad(q.mi)}`});render()});
document.addEventListener('change',e=>{if(SH.mode!=='own'||DSP.sheet!=='ser')return;const id=e.target.id;if(id==='serfid')SER.fid=e.target.value;else if(id==='serdep')SER.dep=e.target.value||'07:00';else if(id==='serfrom')SER.from=e.target.value||SER.k;else if(id==='serto')SER.to=e.target.value||'';else return;render()});

/* ---------- Löschen: Flug, Umlauf am Tag, im Zeitraum, komplett ---------- */
const DEL={key:null,m:'day',from:null,to:''};
/* ---------- Umläufe zwischen zwei Daten auf ein anderes Flugzeug verlegen ---------- */
const MOV={from:null,to:null,a:null,b:null,only:false};
function movOpen(o){const t=dayKey(now());Object.assign(MOV,{from:o.from||MOV.from||(O.fleet[0]||{}).id,to:o.to||null,a:o.a||t,b:o.b||addDays(t,7),only:!!o.only});if(MOV.to===MOV.from)MOV.to=null;O.tab='disp';DSP.sheet='mov';DSP.sel=null}
/* Werftzeiten eines Flugzeugs (laufend, beauftragt oder im Entwurf) */
/* Flüge eines Flugzeugs in einem Zeitfenster (für den Hinweis nach Werftaufträgen) */
function movCount(fid,t0,t1){return withDraft(()=>dspLegs(t0-DAY,t1+DAY).legs).filter(x=>x.fid===fid&&x.sid&&!x.mxp&&x.dep<t1&&x.arr>t0&&!legLocked(x)).length}
function movHint(f,t0,t1){const n=movCount(f.id,t0,t1);if(!n)return false;movOpen({from:f.id,a:dayKey(t0),b:dayKey(t1),only:true});toast(`In der Werftzeit von ${f.reg} sind ${n} Flüg${n===1?'':'e'} geplant – hier kannst du sie auf einen anderen Flieger verlegen.`);return true}
function movBusy(fid){const f=fItem(fid),W=[];if(f&&f.mx)W.push([f.mx.from,mxEnd(f.mx)]);for(const p of withDraft(()=>mxpAll()))if(p.fid===fid){const g=mxGeom(p);if(g)W.push([g.from,g.end])}return W}
function movPlan(){const f=fItem(MOV.from),g=fItem(MOV.to);if(!f)return{err:'Bitte ein Flugzeug wählen.',R:[]};const t0=Math.max(now(),keyMs(MOV.a,0)),t1=keyMs(addDays(MOV.b||MOV.a,1),0);if(t1<=t0)return{err:'Der Zeitraum liegt in der Vergangenheit.',R:[]};
 const all=withDraft(()=>dspLegs(t0-DAY,t1+DAY).legs),W=MOV.only?movBusy(f.id):null;
 let L=all.filter(x=>x.fid===f.id&&x.sid&&!x.mxp&&x.dep>=t0&&x.dep<t1&&!legLocked(x));if(W)L=L.filter(x=>W.some(w=>x.dep<w[1]&&x.arr>w[0]));
 const R={};for(const x of L){const rk=x.id.split('|').slice(0,3).join('|');(R[rk]=R[rk]||{rk,legs:[]}).legs.push(x)}const Rs=Object.values(R).sort((p,q)=>p.legs[0].dep-q.legs[0].dep);
 const out={R:Rs,n:L.length,prob:[],ov:0};if(!g)return out;const a=fAc(g),turn=TURNO[grpOf(a)]*MIN;
 for(const x of L){const r=O.routes.find(q=>q.id===x.rid),cg=r&&rk(r)==='cargo';if(cg&&!(isFr(a)||a.qc))out.prob.push(`${FNO(x)} ${x.f}–${x.t}: ${g.reg} ist kein Frachter`);else if(!cg&&isFr(a))out.prob.push(`${FNO(x)} ${x.f}–${x.t}: ${g.reg} ist ein Frachter`);else if(r&&!rtOk(a,r.t,rH(r)))out.prob.push(`${FNO(x)} ${x.f}–${x.t}: für ${a.icao} zu weit oder Piste zu kurz`)}
 const mine=all.filter(x=>x.fid===g.id&&!x.un);for(const x of L)if(mine.some(y=>y.dep<x.arr+turn&&y.arr>x.dep-turn))out.ov++;
 if(g.mx||movBusy(g.id).length)for(const x of L)if(movBusy(g.id).some(w=>x.dep<w[1]&&x.arr>w[0])){out.prob.push(`${FNO(x)} ${fDay(dayKey(x.dep))}: ${g.reg} ist da in der Werft`);break}
 return out}
function movSheet(){const P=movPlan(),f=fItem(MOV.from),g=fItem(MOV.to),opt=(sel,ex)=>O.fleet.filter(q=>q.id!==ex).map(q=>`<option value="${q.id}"${q.id===sel?' selected':''}>${esc(q.reg)} · ${esc((fAc(q)||{}).icao||'')} · ${(()=>{const a=fAc(q);return a?(isFr(a)?(plOf(a)/1000).toFixed(0)+' t':seatsOf(a)+' Sitze'):''})()}</option>`).join('');
 let cost='';if(g&&P.R.length){const keep=O.draft?JSON.stringify(O.draft):null;try{movApply(true);CHGC=null;const L=chgSoft(now()).filter(c=>P.R.some(R=>R.legs.some(x=>x.id===c.key)));const sum=L.reduce((s,c)=>s+(c.pen||0),0);cost=L.length?`<p class="small">${sum?`Entschädigung ca. <b>${eur(sum)}</b> (kleinerer Flieger oder einfachere Kabine)`:'Gebuchte Gäste: keine Kosten'}${L.some(c=>c.info)?' · Details nach dem Übernehmen in der Prüfung':''}</p>`:''}finally{O.draft=keep?JSON.parse(keep):null;CHGC=null}}
 return `<div class="sheet"><div class="sin"><div class="sh"><h3>⇄ Umläufe verlegen</h3><button data-a="dsheetx" aria-label="Schließen">×</button></div>
 <div class="sgrid" style="margin-top:8px"><label class="small" for="movfrom">Von Flugzeug</label><select id="movfrom">${opt(MOV.from)}</select>
 <label class="small" for="movto">Auf Flugzeug</label><select id="movto"><option value="">– wählen –</option>${opt(MOV.to,MOV.from)}</select>
 <label class="small" for="mova">Von</label><input type="date" id="mova" value="${MOV.a||''}"><label class="small" for="movb">Bis</label><input type="date" id="movb" value="${MOV.b||''}"></div>
 <label class="small" style="display:flex;gap:6px;align-items:center;margin:8px 0"><input type="checkbox" data-a="dmovonly"${MOV.only?' checked':''}> nur Flüge, die mit der Werftzeit von ${f?esc(f.reg):'…'} kollidieren</label>
 ${P.err?`<p class="neg small">${P.err}</p>`:`<p class="small"><b>${P.R.length} Umläuf${P.R.length===1?'':'e'}</b> (${P.n} Flüg${P.n===1?'':'e'}) ${f?'von '+esc(f.reg):''}${g?' auf '+esc(g.reg):''} · Flüge behalten Nummern, Zeiten und Freigaben.</p>
 ${g&&P.ov?`<p class="warn small">${P.ov} Flüg${P.ov===1?'':'e'} überschneiden sich mit Flügen von ${esc(g.reg)} – die Prüfung zeigt das danach rot.</p>`:''}
 ${P.prob.length?`<ul class="dconf">${P.prob.slice(0,5).map(t=>`<li class="small neg">${esc(t)}</li>`).join('')}${P.prob.length>5?`<li class="small">… und ${P.prob.length-5} weitere</li>`:''}</ul>`:''}${cost}
 <div class="btns" style="margin:10px 0 0"><button class="pri" data-a="dmovgo"${g&&P.R.length?'':' disabled'}>In den Entwurf</button></div>`}</div></div>`}
function movApply(dry){const P=movPlan(),g=fItem(MOV.to);if(!g||!P.R.length)return 0;const d=draft();
 for(const R of P.R){const rk=R.rk,o=R.legs.some(x=>x.id.endsWith('|o')),r=R.legs.some(x=>x.id.endsWith('|r')),live=(O.ovr||{})[rk],nv=Object.assign({},draftCtx().ovr[rk]||{});
  if(o&&r){nv.fid=g.id;delete nv.fidR}else if(o){const cur=withDraft(()=>dspLegs(R.legs[0].dep-DAY,R.legs[0].dep+3*DAY).legs).find(x=>x.id===rk+'|r');if(nv.fidR===undefined&&cur&&cur.fid)nv.fidR=cur.fid;nv.fid=g.id}else{nv.fidR=g.id}delete nv.off;
  if(live&&JSON.stringify(live)===JSON.stringify(nv))delete d.ovr[rk];else d.ovr[rk]=nv}
 if(!dry)saveAll();return P.R.length}
document.addEventListener('change',e=>{const id=e.target.id;if(!/^mov(from|to|a|b)$/.test(id))return;const v=e.target.value;if(id==='movfrom'){MOV.from=v;if(MOV.to===v)MOV.to=null}else if(id==='movto')MOV.to=v||null;else MOV[id.slice(3)]=v;if(MOV.b&&MOV.a&&MOV.b<MOV.a)MOV.b=MOV.a;render()});
function delPlan(){const p=String(DEL.key||'').split('|'),sid=p[0],k=p[1],out=p[3]==='o',S=withDraft(()=>serAll()).find(q=>q.id===sid);if(!S)return null;
 const R=withDraft(()=>serEff(S,k)),days=[],legs=[];let ends=null,dates=null,whole=false;const dayL=q=>withDraft(()=>dayInsts(S,q,true));
 if(DEL.m==='flight'){days.push(k);legs.push(...dayL(k).filter(x=>x.id.endsWith(out?'|o':'|r')))}
 else if(DEL.m==='day'){days.push(k);legs.push(...dayL(k))}
 else if(DEL.m==='all'){whole=true;const t0=dayKey(now());for(let q=t0,i=0;i<120;i++,q=addDays(q,1))legs.push(...dayL(q))}
 else{const f=DEL.from||k,to=DEL.to||null;if(!to){if(R.dates){dates=R.dates.filter(q=>q<f);if(!dates.length)whole=true}else if(f<=R.from)whole=true;else ends=addDays(f,-1);for(let q=f,i=0;i<120;i++,q=addDays(q,1))legs.push(...dayL(q))}
  else{if(to<f)return{S,sid,k,out,days,L:[],lock:[],rel:[],comp:0,err:'„Bis“ liegt vor „Von“.'};for(let q=f,i=0;q<=to&&i<400;i++,q=addDays(q,1)){const L=dayL(q);if(L.length){days.push(q);legs.push(...L)}}}}
 const lock=legs.filter(legLocked),L=legs.filter(x=>!legLocked(x)),rel=L.filter(x=>(O.rel||{})[x.id]&&x.dep>now()),comp=rel.reduce((a,x)=>{const e=econX(x);return a+(e.pax||Math.round((e.kg||0)/1000))*120},0);
 return{S,sid,k,out,days,L,lock,rel,comp,ends,dates,whole}}
function delSheet(){const P=delPlan();if(!P)return'';const S=P.S,M=[['flight','Nur dieser Flug'],['day','Umlauf an diesem Tag'],['range','Umlauf im Zeitraum'],['all','Umlauf komplett']];
 return `<div class="sheet"><div class="sin"><div class="sh"><h3>Löschen · ${rHid(S.rid)} ⇄ ${S.t}</h3><button data-a="dsheetx" aria-label="Schließen">×</button></div>
 <p class="small" style="margin:4px 0 10px">${fDay(P.k)} · ${S.fn?O.air.icao+S.fn+'/'+(+S.fn+1):'noch ohne Flugnummer'}</p>
 <div class="seg" style="flex-wrap:wrap;margin:0 0 10px">${M.map(([m,n])=>`<button data-a="dserdm" data-id="${m}"${DEL.m===m?' class="on"':''}>${n}</button>`).join('')}</div>
 ${DEL.m==='range'?`<div class="sgrid"><label class="small" for="delfrom">Von</label><input type="date" id="delfrom" value="${DEL.from||P.k}"><label class="small" for="delto">Bis</label><input type="date" id="delto" value="${DEL.to||''}"></div><p class="small">„Bis“ leer lassen = der Umlauf endet vor „Von“.</p>`:''}
 ${P.err?`<p class="neg small">${P.err}</p>`:`<p class="small">${DEL.m==='flight'?(P.out?'Hinflug':'Rückflug')+' fällt weg, der andere Flug bleibt. Die Prüfung meldet dann den Standort.':DEL.m==='all'?'<b class="neg">Der Umlauf wird an allen Tagen gelöscht.</b>':''}
 ${P.L.length} ${P.L.length===1?'Flug':'Flüge'} ${DEL.m==='all'||(DEL.m==='range'&&!DEL.to)?'in den nächsten 120 Tagen ':''}${P.L.length===1?'fällt':'fallen'} weg${P.rel.length?` · davon <b>${P.rel.length} freigegeben</b>, Entschädigung ca. <b class="neg">${eur(P.comp)}</b>`:''}${P.lock.length?` · ${P.lock.length} bereits gestartet/übernommen, bleiben`:''}.</p>
 <div class="btns" style="margin:10px 0 0"><button class="pri" data-a="dserdgo"${P.L.length||P.whole||P.ends?'':' disabled'}>${DEL.m==='all'?'Komplett löschen':'In den Entwurf'}</button></div>`}
 <p class="small">Alles landet erst im Entwurf. Rückgängig über „↶ Löschen rückgängig“ oben im Entwurf.</p></div></div>`}
function delOv(rk,v){const d=draft(),live=(O.ovr||{})[rk],nv=Object.assign({},draftCtx().ovr[rk]||{});if(v!==1&&nv.del&&nv.del!==v)v=1;nv.del=v;if(live&&JSON.stringify(live)===JSON.stringify(nv))delete d.ovr[rk];else d.ovr[rk]=nv}
function delGo(){if(!needP('net'))return true;const P=delPlan();if(!P||P.err)return false;const snap=JSON.stringify(O.draft||null);const d=draft(),sid=P.sid,inAdd=d.sadd.find(q=>q.id===sid);
 if(P.whole){if(DEL.m==='all'&&!armB('Wirklich den kompletten Umlauf an allen Tagen löschen?'))return true;if(inAdd)d.sadd=d.sadd.filter(q=>q.id!==sid);else if(!d.sdel.includes(sid))d.sdel.push(sid)}
 else if(P.ends||P.dates){if(inAdd){if(P.dates){inAdd.dates=P.dates;inAdd.to=P.dates[P.dates.length-1]}else inAdd.to=P.ends}else{const Q=Object.assign({},d.rt[sid]||{});if(P.dates){Q.dates=P.dates;Q.to=P.dates[P.dates.length-1]}else Q.to=P.ends;d.rt[sid]=Q}}
 else{const lk=new Set(P.lock.map(x=>x.id));for(const q of P.days){const rk=`${sid}|${q}|0`;if(DEL.m==='flight'){if(!lk.has(rk+(P.out?'|o':'|r')))delOv(rk,P.out?'o':'r')}else if(!lk.has(rk+'|o')&&!lk.has(rk+'|r'))delOv(rk,1)}}
 DEL.undo=snap;DSP.sheet=null;saveAll();toast(`${P.L.length} ${P.L.length===1?'Flug':'Flüge'} im Entwurf gelöscht. Mit „Flugplan veröffentlichen“ wird's wirksam.`);return false}
document.addEventListener('change',e=>{const id=e.target.id;if(id==='delfrom'||id==='delto'){DEL[id==='delfrom'?'from':'to']=e.target.value;render()}});

/* Zwei-Finger-Zoom auf der Zeitleiste */
(()=>{let d0=0;const D=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 document.addEventListener('touchstart',e=>{if(e.touches.length===2&&e.target.closest&&e.target.closest('.gantt'))d0=D(e.touches)},{passive:true});
 document.addEventListener('touchmove',e=>{if(!d0||e.touches.length!==2)return;const r=D(e.touches)/d0;if(r>1.3||r<.77){const b=document.querySelector(`[data-a="dspz"][data-id="${r>1?1:-1}"]`);d0=D(e.touches);if(b)b.click()}},{passive:true});
 document.addEventListener('touchend',()=>{d0=0},{passive:true})})();
