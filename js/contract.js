/* Left Seat – Streckenverträge (Kapazitätsziel pro Woche), Frequenz-Nachfrage, Spielergehalt, Rendite und Flugbilanz */

/* ---------- Frequenz: mehr Verbindungen am Tag ziehen echte Mehrnachfrage an ---------- */
function rDayN(rid,k){let n=0;for(const S of serAll())if(S.rid===rid&&S.dir!=='r'){const R=serEff(S,k);if(serOn(R,k)&&R.fid)n++}return n}
function freqF(r,x,cargo){if(!r||!r.id||!x||!x.dep)return 1;const n=rDayN(r.id,dayKey(x.dep)),f=n>=4?.3:n===3?.25:n===2?.15:0;if(!f)return 1;
 if(cargo)return 1+f*.4;const tg=(A[r.t]&&A[r.t].tags)||[],fun=(tg.includes('resort')||tg.includes('island'))&&!tg.includes('hub')&&!tg.includes('city');return 1+(fun?f/2:f)}
const freqTxt=n=>n>=4?'+30 %':n===3?'+25 %':n===2?'+15 %':'–';

/* ---------- Streckenvertrag: angebotene Kapazität pro Woche (Hinflüge) ---------- */
const CC_DUR=182*DAY,CC_GRACE=28*DAY;
/* Strafe je fehlendem Sitz bzw. kg: halber Ticketpreis bzw. halbe Frachtrate dieser Strecke */
function ccRate(r){const d=dist(A[rH(r)],A[r.t]),t=TIER[r.tier||'mid'].p;return ccCargo(r)?cgRate(d)*t*.5:(45+d*.14)*M_().price*t*.5}
const ccPen=(r,miss)=>Math.round(Math.max(0,miss)*ccRate(r));
const wkMon=t=>{const k=dayKey(t);return addDays(k,-WDI(k))};
const ccCargo=r=>rk(r)==='cargo';
const ccUnit=(r,v,dat)=>ccCargo(r)?`${Math.round(v/1000).toLocaleString('de-DE')} t`:`${Math.round(v).toLocaleString('de-DE')} ${dat?'Sitzen':'Sitze'}`;
/* Ziel = das kleinere aus Nachfrage-Ziel (ein Drittel der Wochennachfrage) und Netz-Anteil (60 % der Flottenkapazität, verteilt auf alle Strecken) */
const FPW={R:28,N:18,W:7};
/* Ziel in ganzen Ladungen: rund zwei Drittel der Flottenzeit (16 h/Tag je Flieger) werden auf alle Strecken der Art verteilt,
   jede Strecke bekommt mindestens 1 Ladung, der Rest nach Nachfrage – nie mehr als die halbe Wochennachfrage */
function ccDem(r){const H=rH(r),A1=A[H],A2=A[r.t];if(!A1||!A2)return 0;const cg=ccCargo(r),d=dist(A1,A2),distF=d<300?.8:d<1500?1:d<4000?.9:.8,repF=.8+(O.rep||0)/250;
 return cg?cgDemW(r.t,r.tier,cgDistF(d),repF,H)*.5:140*A1.sz*A2.sz*distF*M_().dem*TIER[r.tier||'mid'].d*D_().dem*repF*.5}
function ccFleet(cg){return O.fleet.map(f=>({f,a:fAc(f)})).filter(o=>o.a&&(cg?(isFr(o.a)||o.a.qc):!isFr(o.a)))}
const ccCapOf=(o,r,cg)=>cg?plOf(isFr(o.a)?o.a:qcAs(o.f,o.a,r)):seatsOf(o.a);
function ccUnitAc(r,fl){const cg=ccCargo(r),H=rH(r);let best=null;if(!A[H]||!A[r.t])return null;const E=[];for(const o of fl){if(!rtOk(o.a,r.t,H))continue;E.push(o);const c=ccCapOf(o,r,cg);if(!best||c>best.cap)best={a:o.a,cap:c,rot:bmFT(H,r.t,o.a.kt)+bmFT(r.t,H,o.a.kt)+2*TURNO[grpOf(o.a)]}}if(best)best.E=E;return best}
/* nutzbare Minuten je Flieger und Woche: Kurzstrecke 16 h/Tag × 2/3, Langstrecke (Umlauf ab 20 h) bis 20 h/Tag × 80 % */
const ccWkMin=rot=>{const f=Math.min(1,Math.max(0,(rot-600)/600));return 7*60*(16+4*f)*(2/3+(.8-2/3)*f)};
/* fresh = alle Strecken neu verteilen; sonst sind bestehende Verträge fest und nur die neue Strecke bekommt, was übrig ist.
   Verteilt ganze Umläufe auf die Flieger, die die Strecke wirklich fliegen können. */
function ccParts(r,fresh){const cg=ccCargo(r),fl=ccFleet(cg),dem=ccDem(r),st=cg?1000:10,mn=cg?5000:50;
 const R=O.routes.filter(q=>rk(q)===rk(r)&&q!==r).concat([r]).map(q=>{const u=ccUnitAc(q,fl);if(!u||!u.E.length)return null;const dm=q===r?dem:ccDem(q),fix=!fresh&&q!==r&&q.cc;
  const want=fix?Math.max(1,Math.round(q.cc.tg/u.cap)):Math.max(1,Math.floor(dm/u.cap));return{q,u,fix,want,n:0,cs:0,use:u.rot/ccWkMin(u.rot),on:new Set()}}).filter(Boolean);
 const me=R.find(x=>x.q===r);if(!me)return{dem:Math.round(dem/st)*st,tg:Math.max(mn,Math.round(dem/st)*st),loads:0,cap:0,ac:null,planes:0,hrs:0};
 const free=new Map(fl.map(o=>[o.f.id,1]));
 const put=x=>{let bf=null;for(const o of x.u.E){const v=free.get(o.f.id);if(v>=x.use-1e-9&&(!bf||v>free.get(bf.f.id)))bf=o}if(!bf)return false;free.set(bf.f.id,free.get(bf.f.id)-x.use);x.n++;x.cs+=ccCapOf(bf,x.q,cg);x.on.add(bf.f.id);return true};
 /* feste Verträge zuerst, Strecken mit wenigen passenden Fliegern vorneweg */
 for(const x of R.filter(x=>x.fix).sort((p,q)=>p.u.E.length-q.u.E.length))for(let i=0;i<x.want;i++)if(!put(x))break;
 const open=R.filter(x=>!x.fix).sort((p,q)=>p.u.E.length-q.u.E.length);for(const x of open)put(x);
 for(let g=0;g<500;g++){let pick=null;for(const x of open)if(x.n<x.want&&x.u.E.some(o=>free.get(o.f.id)>=x.use-1e-9)&&(!pick||(x.want-x.n)/x.want>(pick.want-pick.n)/pick.want))pick=x;if(!pick||!put(pick))break}
 const n=Math.max(me.n,me.fix?me.n:1);
 return{dem:Math.round(dem/st)*st,tg:me.n?Math.round(me.cs/st)*st||me.cs:me.u.cap,loads:n,cap:me.u.cap,ac:me.u.a,rot:me.u.rot,planes:me.on.size,hrs:Math.round(n*me.u.rot/60),maxPl:me.u.E.length}}
const ccTarget=r=>ccParts(r).tg;
/* Vertragsbeginn: wählbare Montage von nächster Woche bis zum Horizont; Vorschlag = erste Woche, in der die passende Flotte genug freie Zeit hat */
function ccStarts(){const k=dayKey(now()),m0=addDays(k,7-WDI(k)),L=[];for(let m=m0;m<hzEndK();m=addDays(m,7))L.push(m);return L.length?L:[m0]}
/* erste Woche, in der die Flotte fl noch need Minuten frei hat */
function stAuto(fl,need){const S=ccStarts();if(!fl.length)return S[0];const legs=withDraft(()=>dspLegs(keyMs(S[0],0),hzEnd()).legs);
 for(const m of S){const t0=keyMs(m,0),t1=t0+7*DAY,used=legs.filter(x=>x.fid&&x.dep>=t0&&x.dep<t1&&fl.some(f=>f.id===x.fid)).reduce((s,x)=>s+x.bm+TURNO[grpOf(fAc(fItem(x.fid))||fAc(fl[0]))],0);
  if(fl.length*7*16*60-used>=need)return m}return S[S.length-1]}
function ccAuto(r){const S=ccStarts(),tg=ccTarget(r),cg=ccCargo(r),H=rH(r),fl=O.fleet.filter(f=>{const a=fAc(f);return a&&(cg?(isFr(a)||a.qc):!isFr(a))});if(!fl.length)return S[0];
 const a0=fAc(fl[0]),per=Math.max(1,cg?plOf(a0):seatsOf(a0)),rot=Math.max(60,bmFT(H,r.t,a0.kt)*2+2*TURNO[grpOf(a0)]),need=Math.ceil(tg/per)*rot,legs=withDraft(()=>dspLegs(keyMs(S[0],0),hzEnd()).legs);
 for(const m of S){const t0=keyMs(m,0),t1=t0+7*DAY,used=legs.filter(x=>x.fid&&x.dep>=t0&&x.dep<t1&&fl.some(f=>f.id===x.fid)).reduce((s,x)=>s+x.bm+TURNO[grpOf(fAc(fItem(x.fid))||a0)],0);
  if(fl.length*7*16*60-used>=need)return m}return S[S.length-1]}
function ccNew(r,grace,startK){const k=dayKey(now());r.cc={tg:ccTarget(r),from:grace?now():keyMs(startK&&startK>=ccStarts()[0]?startK:addDays(k,7-WDI(k)),0),until:now()+CC_DUR,grace:grace?now()+CC_GRACE:0,w:{}};return r.cc}
/* bestehende Strecken: Ziel knapp unter der jetzigen Planung, 4 Wochen Schonfrist */
/* einmalig: Ziele nach der neuen Formel senken (nie erhöhen) */
function ccFix2(){if(O.ccFix2)return false;for(const r of O.routes)if(r.cc){const nt=ccTarget(r);if(nt<r.cc.tg)r.cc.tg=nt}O.ccFix2=1;return true}
function ccFix3(){if(O.ccFix3)return false;for(const r of O.routes)if(r.cc){const nt=ccParts(r,true).tg;if(nt>0&&nt<r.cc.tg)r.cc.tg=nt}O.ccFix3=1;return true}
function ccGr2(){if(O.ccGr2)return false;for(const r of O.routes)if(r.cc)r.cc.grace=Math.max(r.cc.grace||0,now()+CC_GRACE);O.ccGr2=1;return true}
function bsaFix1(){if(O.bsaFix1)return false;for(const c of O.bsa||[]){const H=c.h||O.hub,caps=O.fleet.map(f=>({f,a:fAc(f)})).filter(o=>o.a&&(isFr(o.a)||o.a.qc)&&A[c.t]&&rtOk(o.a,c.t,H)).map(o=>isFr(o.a)?plOf(o.a):Math.round(plOf(baseAc(o.f))*.8));if(!caps.length)continue;const cap=Math.floor(Math.max(...caps)/1000)*1000;if(cap>0){const n=Math.max(1,Math.floor(c.kgW/cap));if(n*cap<c.kgW)c.kgW=n*cap}}O.bsaFix1=1;return true}
function ccFix4(){if(O.ccFix4)return false;O.ccFix4=1;let sum=0,rep=0;const msg=[];
 for(const r of O.routes)if(r.cc){const q=ccParts(r,true),nt=q.tg;if(!(nt>0&&nt<r.cc.tg))continue;const old=r.cc.tg;r.cc.tg=nt;
  const key=`${rH(r)}–${r.t}: `;for(const f of O.feed||[]){const t=f.txt||'';if(!/^Streckenverträge KW/.test(t))continue;for(const part of t.split(' · ')){const i=part.indexOf(key);if(i<0)continue;const m=part.slice(i).match(/Vertragsstrafe ([\d.]+) €( und Rufabzug)?/);if(!m)continue;const v=+m[1].replace(/\./g,'');sum+=v;if(m[2])rep+=.3;const L=O.led&&O.led[monthKey(f.t)];if(L&&L.cost)L.cost.comp=Math.max(0,(L.cost.comp||0)-v)}}
  msg.push(`${rH(r)}–${r.t} ${ccUnit(r,old)} → ${ccUnit(r,nt)}`)}
 if(msg.length){O.money+=sum;O.rep=clamp((O.rep||0)+rep,0,100);feed(now(),`Streckenverträge an eure Flotte angepasst (ohne Strafe): ${msg.join(' · ')}.${sum?` Bisherige Strafen dafür erstattet: ${eur(sum)}.`:''}`)}return true}
function ccFix(){let ch=ccFix2();if(ccFix4())ch=true;if(bsaFix1())ch=true;if(ccGr2())ch=true;if(ccFix3())ch=true;for(const r of O.routes){if(r.cc)continue;const H=rH(r),t=now(),L=insts(t,t+7*DAY,'dep').filter(x=>x.rid===r.id&&x.f===H&&x.fid);
 const cap=L.reduce((s,x)=>{const a=fAc(fItem(x.fid));return s+(a?(ccCargo(r)?plOf(qcAs(fItem(x.fid),a,r)):seatsOf(a)):0)},0);ccNew(r,true);
 if(cap>0)r.cc.tg=Math.max(ccCargo(r)?1000:10,Math.min(r.cc.tg,Math.floor(cap*.9/(ccCargo(r)?1000:10))*(ccCargo(r)?1000:10)));ch=true}return ch}
/* geflogene Kapazität mitschreiben (aus settle) */
function ccBook(x,e){const r=O.routes.find(q=>q.id===x.rid);if(!r||!r.cc||x.f!==rH(r)||e.ferry)return;const k=wkMon(x.dep),w=r.cc.w[k]||(r.cc.w[k]={c:0,n:0,d:0});
 w.c+=e.cargo?(e.cap||0):(e.seats||0);w.n++;w.d|=1<<WDI(dayKey(x.dep))}
const bits=n=>{let c=0;while(n){c+=n&1;n>>=1}return c};
/* Montags: Wochenbilanz je Strecke */
function ccTick(){const k=wkMon(now());if(O.ccWk===k)return false;const prev=O.ccWk;O.ccWk=k;if(!prev)return true;let pen=0,ok=0,bad=0;const lines=[];
 for(const r of O.routes){const c=r.cc;if(!c)continue;if(now()>c.until){c.until+=CC_DUR;const nt=ccTarget(r);if(nt!==c.tg){lines.push(`${rH(r)}–${r.t} verlängert, neues Ziel ${ccUnit(r,nt)}`);c.tg=nt}}const w=c.w[prev]||{c:0,n:0,d:0},ms=keyMs(prev,0);if(c.from>ms+7*DAY)continue;
  const tgt=c.from>ms?Math.round(c.tg*(ms+7*DAY-c.from)/(7*DAY)):c.tg;if(c.grace&&c.grace>ms){continue}
  const tol=w.c>=tgt*.9,streak=c.miss===addDays(prev,-7);
  if(w.c>=tgt){ok++;c.miss=null;const flex=w.d&&w.n/bits(w.d)>=2;O.rep=clamp((O.rep||0)+(flex?.4:.2),0,100);if(flex)lines.push(`${rH(r)}–${r.t} mit ${(w.n/bits(w.d)).toFixed(1).replace('.',',')} Verbindungen pro Tag (Flexibilitätsbonus)`)}
  else{bad++;const miss=tgt-w.c,p=ccPen(r,miss),rp=!tol||streak;pen+=p;if(rp)O.rep=clamp((O.rep||0)-.3,0,100);c.miss=prev;lines.push(`${rH(r)}–${r.t}: ${ccCargo(r)?Math.round(w.c/1000):w.c} von ${ccUnit(r,tgt,1)} → Vertragsstrafe ${eur(p)}${rp?' und Rufabzug':' (knapp, kein Rufabzug)'}`)}
  for(const q in c.w)if(q<addDays(prev,-28))delete c.w[q]}
 if(pen){O.money-=pen;const L=led(monthKey(now()));L.cost.comp=(L.cost.comp||0)+pen}
 if(ok+bad)feed(now(),`Streckenverträge KW ${isoWk(prev)}: ${ok} erfüllt${bad?`, ${bad} verfehlt (Strafe ${eur(pen)})`:''}.${lines.length?' '+lines.slice(0,6).join(' · '):''}`);return true}
/* vorzeitige Kündigung beim Einstellen der Strecke */
function ccCancel(r){const c=r&&r.cc;if(!c||now()>=c.until)return 0;const p=ccPen(r,c.tg*2);O.money-=p;const L=led(monthKey(now()));L.cost.comp=(L.cost.comp||0)+p;return p}
const ccEx=r=>{const q=ccParts(r),c=r.cc,tg=c?c.tg:q.tg,cap=q.cap||tg,ac=q.ac;return{one:ccPen(r,cap),week:ccPen(r,tg),stop:ccPen(r,tg*2),ac,cap,loads:cap?Math.round(tg/cap):0}};
const ccTxt=r=>{const c=r.cc;return c?`Streckenvertrag ${A[r.t]?apNm(r.t):r.t}: mind. ${ccUnit(r,c.tg)} pro Woche (Hinflüge) ab ${fDay(dayKey(c.from))}, bis ${fDay(dayKey(c.until))}, verlängert sich automatisch`:''};
/* Disposition: geplante Kapazität je Woche im Horizont */
function ordCap(r){const c=r.cc;if(!c)return null;const H=rH(r),L=ordLegs();
 const W=ordWeeks(Math.max(c.from,keyMs(wkMon(now()),0)),Math.min(c.until+CC_DUR,hzEnd()+7*DAY),(ws,we,fr)=>{const need=Math.round(c.tg*fr),G=L.filter(x=>x.rid===r.id&&x.f===H&&x.dep>=ws&&x.dep<we);
  const have=G.reduce((s,x)=>{const f=fItem(x.fid),a=f&&fAc(f);return s+(a?(ccCargo(r)?plOf(qcAs(f,a,r)):seatsOf(a)):0)},0),days=new Set(G.map(x=>dayKey(x.dep))).size,gr=c.grace&&c.grace>ws;
  return{need,have,ok:gr||have>=need,gr,fl:days?G.length/days:0,pen:gr||have>=need?0:ccPen(r,need-have),tol:have>=need*.9}});
 return{kind:'cap',lab:'',name:`Streckenvertrag ${apNm(r.t)}${c.from>now()?` (Beginn ${fDay(dayKey(c.from))}, KW ${isoWk(dayKey(c.from))})`:''}`,W,num:n=>ccCargo(r)?String(Math.round(n/1000)):Math.round(n).toLocaleString('de-DE'),unit:n=>ccUnit(r,n,1),pen:w=>w.pen||0}}

/* ---------- Gehalt der Spieler ---------- */
const payRate=()=>(O.payCfg&&O.payCfg.rate)||120;
const hrsOf=(uid,m)=>((O.hrs||{})[uid]||{})[m]||0;
function hrsAdd(uid,m,h){O.hrs=O.hrs||{};const u=O.hrs[uid]=Object.assign({},O.hrs[uid]||{});u[m]=Math.round(((u[m]||0)+h)*100)/100}
const walOf=uid=>((O.wal||{})[uid])||0;
/* Abrechnung: jeder zahlt sein eigenes Gehalt aus, sobald ein Monat vorbei ist */
function payTick(){const me=myId(),cur=monthKey(now()),H=(O.hrs||{})[me];if(!H)return false;let ch=false;
 for(const m of Object.keys(H).filter(m=>/^\d{4}-\d{2}$/.test(m)&&m<cur).sort()){const pd=(H.paid||{})[m];if(pd!==undefined)continue;const h=H[m]||0,amt=Math.round(h*payRate());
  O.money-=amt;const L=led(cur);L.cost.sal=(L.cost.sal||0)+amt;O.wal=Object.assign({},O.wal||{});O.wal[me]=walOf(me)+amt;O.hrs[me]=Object.assign({},H,{paid:Object.assign({},H.paid||{},{[m]:amt})});
  feedU(`Gehaltsabrechnung ${MON[+m.slice(5)-1]} ${m.slice(0,4)}: ${h.toLocaleString('de-DE',{maximumFractionDigits:1})} Blockstunden × ${eur(payRate())} = ${eur(amt)} aufs Privatkonto.`);ch=true}return ch}
function payHTML(){const ids=isMP()?Object.keys(O.members||{}):[myId()],cur=monthKey(now()),can=!isMP()||myRole()==='owner'||myRole()==='co';
 return `<section class="card" style="margin-top:16px"><div class="sugh"><h3 style="margin:0">Gehalt</h3><span class="small">pro geflogener Blockstunde, für alle gleich</span></div>
 <div class="dsph" style="gap:10px;margin:10px 0"><label class="small">Stundensatz <input id="payrate" type="number" min="20" max="1000" step="5" value="${payRate()}" style="width:110px"${can?'':' disabled'}> €</label>${can?'':'<span class="small">Den Satz legen Inhaber und Mitinhaber fest.</span>'}</div>
 <div class="scroll"><table class="stack"><thead><tr><th>Pilot</th><th class="num">Blockstunden ${MON[+cur.slice(5)-1]}</th><th class="num">Voraussichtlich</th><th class="num">Privatkonto</th></tr></thead><tbody>
 ${ids.map(u=>{const h=hrsOf(u,cur);return `<tr><td><b>${esc(u===myId()?O.pilot:mName(u))}</b>${u===myId()&&isMP()?' <span class="small">(du)</span>':''}</td><td class="num">${h.toLocaleString('de-DE',{maximumFractionDigits:1})} h</td><td class="num">${eur(h*payRate())}</td><td class="num">${eur(walOf(u))}</td></tr>`}).join('')}</tbody></table></div>
 <p class="small">Abgerechnet wird am Monatsersten aus der Blockzeit im Logbuch (nur selbst geflogene Flüge, auch als Co-Pilot). Die Airline zahlt es als Personalkosten.</p></section>`}
document.addEventListener('change',e=>{if(e.target.id!=='payrate')return;if(isMP()&&!(myRole()==='owner'||myRole()==='co'))return;const v=clamp(Math.round(+e.target.value||120),20,1000);O.payCfg={rate:v};feedU(`Stundensatz für Piloten auf ${eur(v)} pro Blockstunde gesetzt.`);saveAll();render()});

/* ---------- Rendite je Flugzeug ---------- */
const acMonCost=f=>{const a=getAc(f.key);return f.mode==='lease'&&f.lease?f.lease:Math.round(acVal(a)*.0075)};
function resBook(x,e){const f=fItem(x.fid);if(!f||e.ferry)return;const m=monthKey(x.dep);f.mres=f.mres||{};f.mres[m]=(f.mres[m]||0)+(e.profit||0);for(const k in f.mres)if(k<monthKey(now()-120*DAY))delete f.mres[k]}
/* Rendite = Flugergebnis im Verhältnis zu den (anteiligen) Monatskosten des Flugzeugs */
function rendite(f,m){m=m||monthKey(now());const res=(f.mres||{})[m]||0,cost=acMonCost(f),cur=m===monthKey(now()),fr=cur?Math.max(.1,lp(now()).d/30):1;return{res,cost,r:res/(cost*fr)}}
const rendTxt=v=>(v.r>=0?'':'−')+Math.abs(v.r).toFixed(1).replace('.',',')+'×';
function rendFin(){if(!O.fleet.length)return'';const m=monthKey(now()),L=O.fleet.map(f=>({f,a:fAc(f),v:rendite(f,m)})).filter(o=>o.a).sort((p,q)=>q.v.r-p.v.r);
 return `<section class="card" style="margin-top:16px"><h3>Rendite je Flugzeug (Monat)</h3><div class="scroll"><table class="stack"><thead><tr><th>Flugzeug</th><th class="num">Flugergebnis</th><th class="num">Monatskosten</th><th class="num">Rendite</th></tr></thead><tbody>
 ${L.map(o=>`<tr><td><b>${esc(o.f.reg)}</b> <span class="small">${esc(acName(o.a))}</span></td><td class="num ${o.v.res<0?'neg':''}">${eur(o.v.res)}</td><td class="num">${eur(o.v.cost)}</td><td class="num"><b class="${o.v.r>=1?'pos':o.v.r<0?'neg':''}">${rendTxt(o.v)}</b></td></tr>`).join('')}</tbody></table></div>
 <p class="small">Rendite = Flugergebnis geteilt durch die bisher angefallenen Monatskosten (Leasingrate bzw. Kapitalkosten beim Kauf). Ab 1× trägt sich das Flugzeug selbst – unabhängig von seiner Größe.</p></section>`}

/* ---------- Flugbilanz: Einordnung statt nur Euro ---------- */
function flightGrade(x,e){const f=fItem(x.fid);if(!f||!e||e.ferry)return null;const cost=acMonCost(f),exp=cost/300*(x.bm/60),v=exp?e.profit/exp:0,st=v>=3?3:v>=1.5?2:v>=.5?1:0,n=e.cargo?(e.cap||1)/1000:(e.seats||1);
 return{st,per:e.profit/n,unit:e.cargo?'pro Tonne Kapazität':'pro Sitz',mg:(e.tix+(e.anc||0)+(e.crg||0))?e.profit/(e.tix+(e.anc||0)+(e.crg||0)):0,cov:cost?e.profit/cost:0,reg:f.reg}}
function gradeHTML(g){if(!g)return'';return `<p class="small" style="margin:6px 0 0"><span class="stars" title="Bewertung für diesen Flugzeugtyp: Ergebnis im Verhältnis zu seinen Kosten pro Flugstunde">${'★'.repeat(g.st)}${'☆'.repeat(3-g.st)}</span> · ${eur(g.per)} ${g.unit} · Marge ${Math.round(g.mg*100)} % · deckt ${(g.cov*100).toFixed(1).replace('.',',')} % der Monatskosten von ${esc(g.reg)}</p>`}

/* Infoseite im Strecken-Tab */
function ccInfoHTML(){return `<details class="card ccinfo" style="margin:0 0 16px"><summary><b>Verträge und Strafen</b> <span class="small">– was kostet was?</span></summary>
 <h4>Streckenvertrag (jede Strecke)</h4><ul class="small">
 <li>Ziel: angebotene Kapazität pro Woche in Hinflügen – Sitze bzw. Tonnen. Es richtet sich nach eurer Flotte (rund zwei Drittel der Flugzeit, verteilt auf alle Strecken, in ganzen Ladungen) und nie nach mehr als der halben Nachfrage.</li>
 <li>Fehlt Kapazität: <b>halber Ticketpreis pro fehlendem Sitz</b> bzw. <b>halbe Frachtrate pro fehlendem kg</b> dieser Strecke – ein fehlender Flug kostet also ungefähr, was er eingebracht hätte.</li>
 <li>Ruf: bis 10 % unter dem Ziel einmalig ohne Rufabzug. Mehr als 10 % darunter oder zwei Wochen in Folge verfehlt: −0,3 Ruf.</li>
 <li>Ziel erfüllt: +0,2 Ruf, mit mindestens 2 Verbindungen pro Flugtag +0,4.</li>
 <li>Strecke vor Vertragsende einstellen: 2 Wochen Strafe auf das volle Ziel. Laufzeit 6 Monate, verlängert sich automatisch, das Ziel wird dann neu berechnet.</li>
 <li>Gezählt wird, was geflogen ist – ausgefallene Flüge fehlen. Vor Vertragsbeginn und in der Schonfrist zählt nichts.</li></ul>
 <h4>Spediteur-Vertrag</h4><ul class="small"><li>Feste Tonnen pro Woche in ganzen Ladungen eurer Frachter. Mehr als 10 % zu wenig: halber Vertragspreis pro fehlendem kg.</li><li>Vorzeitig beenden: ein voller Wochenumsatz des Vertrags.</li></ul>
 <h4>Förderung vom Flughafen</h4><ul class="small"><li>Mindestens X Flüge pro Woche. Wird das nicht eingehalten, endet die Förderung und ein Startbonus wird anteilig zurückgezahlt.</li></ul>
 <h4>Sonstiges</h4><ul class="small"><li>Freigegebene Flüge streichen: Entschädigung der gebuchten Passagiere.</li><li>Leasing vorzeitig zurückgeben: 4 Monatsraten.</li></ul></details>`}
