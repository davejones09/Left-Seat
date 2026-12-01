/* Left Seat – Inhaber-Modus: eigene Airline gründen, Flotte, Personal, Strecken, Hintergrundbetrieb, Finanzen */
const DIFF={easy:{n:'Entspannt',cap:50e6,lease:.8,dem:1.12,fuel:0,od:0,d:'50 Mio € Startkapital, günstiges Leasing, stabiler Kraftstoffpreis, keine Pleite möglich.'},
norm:{n:'Normal',cap:25e6,lease:1,dem:1,fuel:1,od:.01,d:'25 Mio € Startkapital, schwankender Kraftstoffpreis, Dispo-Zinsen im Minus.'},
pro:{n:'Profi',cap:10e6,lease:1.1,dem:.86,fuel:1.4,od:.015,d:'10 Mio € Startkapital, teureres Leasing, weniger Nachfrage. Ohne Kredit wird es eng.'}};
const MODEL={lc:{n:'Low-Cost',price:.82,dem:1.15,anc:9,seat:1.1},fs:{n:'Full-Service',price:1.12,dem:.95,anc:0,seat:.88}};
const TIER={lo:{n:'günstig',p:.8,d:1.25},mid:{n:'normal',p:1,d:1},hi:{n:'premium',p:1.3,d:.78}};
const CREWC={R:24000,N:32000,W:46000},CREWN={R:5,N:5,W:7},MXH={R:260,N:420,W:950},TURNO={R:30,N:45,W:90},HIRE=8000;
/* Nachfrage je Flug: Wochentag, Uhrzeit, ±15 % Zufall */
const WDF={Mo:1.05,Di:.88,Mi:.9,Do:1,Fr:1.12,Sa:.95,So:1.1},HRF=h=>h<7?.85:h<9?1.05:h<16?.95:h<21?1.05:.85;
function paxVar(x){const p=lp(x.dep);return(WDF[p.wd]||1)*HRF(p.h)*(.85+.3*hsh(x.id))}
const hsh=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967296};
const mio=n=>(n/1e6).toLocaleString('de-DE',{maximumFractionDigits:1})+' Mio €';
const CTYPE={pax:'Passage',cargo:'Fracht',mix:'Mischbetrieb'};
const ctOk=a=>{const c=O.ctype||'pax';return c==='mix'||(c==='cargo')===isFr(a)};
function oFresh(){return{events:[],deals:[],comp:{},extra:[],ctype:'pax',pilot:'',air:{n:'',icao:'',cs:''},hub:'EDDF',diff:'norm',model:'lc',money:0,loan:{rem:0,pay:0},fleet:[],crews:{R:0,N:0,W:0},routes:[],led:{},rs:{},feed:[],claims:{},active:null,last:null,log:[],rep:50,xp:0,loc:'EDDF',market:{day:'',list:[]},lastSim:0,lastDay:'',tab:'dash',seq:1,fnc:100,note:null}}
const D_=()=>DIFF[O.diff],M_=()=>MODEL[O.model];
const fItem=id=>O.fleet.find(f=>f.id===id);
const fAc=f=>{if(!f)return null;const a=getAc(f.key);return a?Object.assign(a,{reg:f.reg}):null};
const acVal=a=>Math.round(a.mtow/1000*650000/1e5)*1e5;
const ageF=a=>Math.max(.3,1-a*.045);
const leaseOf=(a,age)=>Math.round(acVal(a)*.0075*D_().lease*Math.max(.45,1-age*.03)/1000)*1000;
const seatsOf=a=>isFr(a)?0:Math.round(a.pax*M_().seat);
const grpOf=a=>alGroup(a.cls);
function led(k){return O.led[k]||(O.led[k]={kg:0,kgc:0,rev:{tix:0,anc:0,cargo:0,oth:0},cost:{fuel:0,fees:0,mx:0,staff:0,lease:0,loan:0,ins:0,od:0},capex:0,fl:0,cx:0,pax:0,seats:0,otp:0})}
function feedU(txt){feed(now(),(isMP()?O.pilot+': ':'')+txt)}
function feed(t,txt,c){O.feed.unshift({t,txt,c:c||fcat(txt)});if(O.feed.length>600)O.feed.length=600}
function fuelP(k){const ev=typeof evFuel==='function'?evFuel(keyMs(k,12)):1;return +(fuelB(k)*ev).toFixed(3)}
function fuelB(k){if(!D_().fuel)return .8;const v=(hsh('f'+k)+hsh('f'+addDays(k,-1))+hsh('f'+addDays(k,-2)))/3;return +(.8*(1+(v-.5)*.5*D_().fuel)).toFixed(3)}
const rotMin=(r,a)=>{const g=grpOf(a);return bmFT(O.hub,r.t,a.kt)+bmFT(r.t,O.hub,a.kt)+2*TURNO[g]};
function util(fid,skip){const f=fItem(fid),a=fAc(f);if(!a)return 0;return serAll().filter(r=>r.fid===fid&&r!==skip).reduce((s,r)=>s+(r.dates?Math.min(7,r.dates.filter(k=>k>=dayKey(now())&&k<addDays(dayKey(now()),7)).length):(r.wd||[]).length)*rotMin(r,a)/60,0)}
const need=()=>{const n={R:0,N:0,W:0};O.fleet.forEach(f=>{const a=fAc(f);if(a)n[grpOf(a)]+=CREWN[grpOf(a)]});return n};
/* Disposition: DCTX = Entwurfs-Kontext (null = veröffentlichter Plan). Overrides je Umlauf: {fid, sh (Minuten), off (abgezogen)} */
let DCTX=null;
/* Flugserien: {id,rid,t,fn,fid|null,dep,lay,wd:[0..6 Mo–So]|null,dates:[Tage]|null,from,to|null,chg:[{at,fid?,dep?,lay?}]} */
const WDI=k=>((Math.floor(keyMs(k,12)/DAY)+3)%7+7)%7;
const serOn=(S,k)=>!(k<S.from||(S.to&&k>S.to))&&(S.dates?S.dates.includes(k):(S.wd||[]).includes(WDI(k)));
function serAll(){const L=O.series||[];if(!DCTX)return L;const d=O.draft||{};return L.filter(s=>!(d.sdel||[]).includes(s.id)).concat(d.sadd||[])}
function serEff(S,k){const R=Object.assign({},S),P=DCTX&&DCTX.rt[S.id];if(P)['wd','dates','from','to'].forEach(q=>{if(q in P)R[q]=P[q]});
 const ch=(S.chg||[]).filter(c=>c.at<=k&&!(P&&P.chg&&c.at>=P.chg.at)).sort((p,q)=>p.at<q.at?-1:1);if(P&&P.chg&&P.chg.at<=k)ch.push(P.chg);for(const c of ch)for(const q of['fid','dep','lay'])if(q in c)R[q]=c[q];return R}
function templAc(t){const d=dist(A[O.hub],A[t]);const L=O.fleet.map(fAc).filter(a=>a&&a.range*.9>=d);return L[0]||O.fleet.map(fAc).filter(Boolean)[0]||ACS.find(a=>a.seg==='air'&&a.n==='A320')}
function dayInsts(S,k,wu){const R=serEff(S,k);if(!serOn(R,k))return[];const OV=DCTX?DCTX.ovr:(O.ovr||{}),a0=fAc(fItem(R.fid))||templAc(S.t);if(!a0)return[];
 const[h,m]=R.dep.split(':').map(Number),d=Math.round(dist(A[O.hub],A[S.t])),lay=(R.lay||0)*MIN,t=keyMs(k,h,m),out=[];
 {const ov=OV[`${S.id}|${k}|0`]||{},base=R.fid&&fItem(R.fid)?R.fid:null,fid=ov.fid&&fItem(ov.fid)?ov.fid:base,fidR=ov.fidR&&fItem(ov.fidR)?ov.fidR:fid,a=fAc(fItem(fid))||a0,aR=fAc(fItem(fidR))||a,bm=bmFT(O.hub,S.t,a.kt),bm2=bmFT(S.t,O.hub,aR.kt),tu=TURNO[grpOf(a)]*MIN,s=t+(ov.sh||0)*MIN,un=ov.off||!fid?1:0;
  const rd=Math.max(t+bm*MIN+tu+lay+(ov.rsh||0)*MIN,s+bm*MIN+tu),fn=+S.fn;
  out.push({id:`${S.id}|${k}|0|o`,rid:S.rid,sid:S.id,f:O.hub,t:S.t,dep:s,arr:s+bm*MIN,bm,d,fid:un&&!fid?null:fid,fn:String(fn),un},{id:`${S.id}|${k}|0|r`,rid:S.rid,sid:S.id,f:S.t,t:O.hub,dep:rd,arr:rd+bm2*MIN,bm:bm2,d,fid:un&&!fidR?null:fidR,fn:String(fn+1),un})}
 return out.filter(x=>wu||!x.un)}
/* Einmalig: offene Serien aus der Umstellung enden am 06.12.; nur per Tag zugeteilte Tage ab 07.12. bleiben */
function openCut(){const cut='2026-12-07',last='2026-12-06',ov=O.ovr||{};O.series=(O.series||[]).filter(S=>{if(S.fid||(S.chg||[]).some(c=>c.fid)||S.from!=='2026-12-04'||S.dates)return true;
 const kept=Object.keys(ov).filter(k=>k.startsWith(S.id+'|')&&k.split('|')[1]>=cut&&ov[k].fid).map(k=>k.split('|')[1]);
 if(S.from>=cut){if(!kept.length)return false;S.dates=kept.sort();S.wd=null;S.from=S.dates[0];S.to=S.dates[S.dates.length-1];return true}
 if(kept.length){const days=[];for(let k=S.from;k<=last;k=addDays(k,1))if(serOn(S,k))days.push(k);S.dates=days.concat(kept).sort();S.wd=null;S.to=S.dates[S.dates.length-1]}else if(!S.to||S.to>last)S.to=last;return true});
 if(O.draft&&O.draft.rt){const ids=new Set(O.series.map(S=>S.id));for(const k in O.draft.rt)if(!ids.has(k))delete O.draft.rt[k]}O.openCut=1}
/* Flüge pro Woche einer Strecke (für die Nachfrage) */
function rFreq(rid){let n=0;const k0=dayKey(now());for(const S of serAll())if(S.rid===rid)for(let i=0;i<7;i++){const k=addDays(k0,i),R=serEff(S,k);if(serOn(R,k)&&R.fid)n++}return Math.max(1,n)}
/* Einmalige Umstellung alter Strecken (freq/dep/fid) auf Serien; ab Stichtag ohne Flugzeug („Offene Flüge“) */
function serInit(){O.series=O.series||[];const today=dayKey(now()),cut=['2026-12-04',addDays(today,1)].sort()[1],remap={};
 const oldN=(r,k)=>{const di=((Math.floor(keyMs(k,12)/DAY))%7+7)%7;return Math.floor((di+1)*r.freq/7)-Math.floor(di*r.freq/7)};
 for(const r of O.routes){if(!r.freq||!r.dep){continue}const a=fAc(fItem(r.fid))||templAc(r.t),per={};for(let i=0;i<7;i++){const k=addDays(today,i);per[WDI(k)]=oldN(r,k)}const maxN=Math.max(0,...Object.values(per));
  const rot=a?bmFT(O.hub,r.t,a.kt)+bmFT(r.t,O.hub,a.kt)+2*TURNO[grpOf(a)]+(r.lay||0):120,[h,m]=r.dep.split(':').map(Number);
  for(let j=0;j<maxN;j++){const dj=h*60+m+j*rot,off=Math.floor(dj/1440),v=dj%1440,wd=[0,1,2,3,4,5,6].filter(w=>per[w]>j).map(w=>(w+off)%7),dep=pad(Math.floor(v/60))+':'+pad(v%60);
   const base={rid:r.id,t:r.t,fn:r.fn+j*2,dep,lay:r.lay||0,wd,dates:null,chg:[]},A1=Object.assign({id:nid('S'),fid:r.fid,from:addDays(today,-3),to:addDays(cut,-1)},base),B=Object.assign({},base,{id:nid('S'),fid:null,from:cut,to:null});
   O.series.push(A1,B);remap[r.id+'|'+j]=A1.id}
  delete r.freq;delete r.dep;delete r.fid;delete r.lay}
 const rk=id=>{const p=id.split('|');if(p.length<3||p[1]>=cut)return null;const sid=remap[p[0]+'|'+p[2]];return sid?[sid,p[1],'0'].concat(p.slice(3)).join('|'):null};
 const ov={};for(const k in O.ovr||{}){const n=rk(k);if(n)ov[n]=O.ovr[k]}O.ovr=ov;const rl={};for(const k in O.rel||{}){const n=rk(k);if(n)rl[n]=O.rel[k]}O.rel=rl;
 for(const id in O.claims){const n=rk(id);if(n&&n!==id){const c=O.claims[id];c.x.id=n;c.x.sid=n.split('|')[0];O.claims[n]=c;delete O.claims[id];if(O.active===id)O.active=n}}
 O.draft=null;O.serInit=1}
function mxInsts(){const out=[];for(const f of O.fleet){const m=f.mx;if(!m||m.k==='A'||!m.d)continue;const b={rid:null,fid:f.id,bm:m.bm,d:m.d,ferry:1};out.push(Object.assign({id:`MX|${f.id}|${m.n}|o`,f:O.hub,t:m.mro,dep:m.od,arr:m.oa,fn:'9'+pad(m.n%100)+'1'},b),Object.assign({id:`MX|${f.id}|${m.n}|r`,f:m.mro,t:O.hub,dep:m.rd,arr:m.ra,fn:'9'+pad(m.n%100)+'2'},b))}return out}
const mxEnd=m=>m.k==='A'?m.until:m.ra;
const mxName=m=>m.k==='A'?'A-Check':m.k==='C'?'C-Check in '+MRO[m.mro]:'Frachterumbau in Dresden';
function insts(t0,t1,by){const res=mxInsts().concat(O.extra||[]).filter(x=>x[by]>t0&&x[by]<=t1);let k=addDays(dayKey(t0),-2);const end=dayKey(t1);for(let i=0;i<75&&k<=end;i++,k=addDays(k,1))for(const r of serAll())for(const x of dayInsts(r,k))if(x[by]>t0&&x[by]<=t1)res.push(x);return res.sort((a,b)=>a[by]-b[by])}
function cxReason(x){const f=fItem(x.fid);if(!f||!fAc(f))return'Flugzeug nicht mehr in der Flotte';if(x.ferry)return null;if(f.from>x.dep)return'Flugzeug noch nicht verfügbar';if(f.mx&&x.dep<mxEnd(f.mx)&&x.arr>f.mx.from)return'In der Wartung ('+mxName(f.mx)+')';const evr=evCx(x);if(evr)return evr;
 const a=fAc(f),g=grpOf(a),nd=need()[g],fr=nd?Math.min(1,O.crews[g]/nd):1;if(hsh(x.id+'c')>fr)return'Keine Crew verfügbar';return null}
function econX(x){const f=fItem(x.fid),a=fAc(f),r=O.routes.find(q=>q.id===x.rid)||{tier:'mid'},seats=seatsOf(a),A1=A[O.hub],A2=A[r.t||x.t];
 const distF=x.d<300?.8:x.d<1500?1:x.d<4000?.9:.8,repF=.8+O.rep/250,fuelC=Math.round(a.burn*x.bm/60*fuelP(dayKey(x.dep))),mxC=Math.round(MXH[grpOf(a)]*x.bm/60*(1+(f.age||0)*.02));
 if(x.ferry){const fees=Math.round(a.mtow/1000*2.5+x.d*1.1);return{a,ferry:1,seats:0,pax:0,lf:0,tix:0,anc:0,fuel:fuelC,fees,mx:0,profit:-(fuelC+fees)}}
 if(x.deal){const fr=isFr(a),fees=Math.round(a.mtow/1000*2.5+x.d*1.1),rv=Math.round(x.deal.rev);return fr?{a,cargo:1,seats:0,pax:0,kg:Math.round(plOf(a)*.9),cap:plOf(a),cg:'GEN',lf:.9,tix:0,anc:0,crg:rv,fuel:fuelC,fees,mx:mxC,profit:rv-fuelC-fees-mxC}:{a,seats,pax:Math.round(seats*.95),lf:.95,price:0,tix:rv,anc:0,fuel:fuelC,fees,mx:mxC,profit:rv-fuelC-fees-mxC}}
 const evD=evDemand(r.t||x.t,x.dep);
 if(isFr(a)){const cap=plOf(a),Dt=evD*55000*A1.sz*A2.sz*(isCargoHub(A1)?1.7:1)*(isCargoHub(A2)?1.7:1)*distF*D_().dem*repF*TIER[r.tier].d,lf=clamp(Dt/(rFreq(r.id)*cap)*paxVar(x)*relF(x),.2,.85+.14*hsh(x.id+'c')),kg=Math.round(cap*lf/100)*100,cg=cgPick(hsh(x.id+'g')),crg=Math.round(kg*(.4+x.d*.00045)*TIER[r.tier].p*CG[cg].pay),fees=Math.round(a.mtow/1000*2.5+x.d*1.1+kg*.08);
  return{a,cargo:1,seats:0,pax:0,kg,cap,cg,lf,tix:0,anc:0,crg,fuel:fuelC,fees,mx:mxC,profit:crg-fuelC-fees-mxC}}
 const D=evD*140*A1.sz*A2.sz*distF*M_().dem*TIER[r.tier].d*D_().dem*repF;
 const lf=clamp(D/(rFreq(r.id)*seats)*paxVar(x)*relF(x),.22,.88+.12*hsh(x.id+'c')),pax=Math.round(seats*lf),price=(45+x.d*.14)*M_().price*TIER[r.tier].p;
 const tix=Math.round(pax*price),anc=Math.round(pax*M_().anc),fuel=Math.round(a.burn*x.bm/60*fuelP(dayKey(x.dep))),fees=Math.round(a.mtow/1000*2.5+x.d*1.1+pax*6),mx=Math.round(MXH[grpOf(a)]*x.bm/60*(1+(f.age||0)*.02));
 return{a,seats,pax,lf,price,tix,anc,fuel,fees,mx,profit:tix+anc-fuel-fees-mx}}
function settle(x,self){const L=led(monthKey(x.dep)),why=cxReason(x);if(why&&!self){L.cx++;O.rep=clamp(O.rep-.3,0,100);feed(x.dep,`${O.air.icao}${x.fn} ${x.f}–${x.t} fällt aus: ${why}.`);return null}
 const e=econX(x),late=self?self.late:hsh(x.id+'d')<.12+(O.rep<40?.08:0)+evLate(x);L.cost.fuel+=e.fuel;L.cost.fees+=e.fees;L.cost.mx+=e.mx;const f0=fItem(x.fid);
 if(e.ferry){O.money+=e.profit+(self&&self.save||0);if(self&&self.save)L.rev.oth+=self.save;feed(x.arr,`Überführung ${O.air.icao}${x.fn} ${x.f}–${x.t}${self?' (geflogen von '+O.pilot+')':''}: ${eur(e.profit)}.`);return e}
 if(f0){f0.aBh=(f0.aBh||0)+x.bm/60;f0.cBh=(f0.cBh||0)+x.bm/60}
 if(e.cargo){L.rev.cargo=(L.rev.cargo||0)+e.crg;L.kg=(L.kg||0)+e.kg;L.kgc=(L.kgc||0)+e.cap}else{L.rev.tix+=e.tix;L.rev.anc+=e.anc;L.pax+=e.pax;L.seats+=e.seats}L.fl++;if(!late)L.otp++;
 if(self&&self.save){L.rev.oth+=self.save}const rs=x.rid?(O.rs[x.rid]||(O.rs[x.rid]={fl:0,pax:0,seats:0,profit:0})):{fl:0,pax:0,seats:0,profit:0};rs.fl++;rs.pax+=e.cargo?e.kg:e.pax;rs.seats+=e.cargo?e.cap:e.seats;rs.profit+=e.profit;
 const inc=aoBonus(x,e);if(inc){L.rev.inc=(L.rev.inc||0)+inc;rs.profit+=inc;O.money+=inc}O.money+=e.profit+(self&&self.save||0);const f=fItem(x.fid);if(f)f.bh=(f.bh||0)+x.bm/60;O.rep=clamp(O.rep+(late?-.15:.06),0,100);
 feed(x.arr,`${O.air.icao}${x.fn} ${x.f}–${x.t}${self?' (geflogen von '+O.pilot+')':''}: ${e.cargo?(e.kg/1000).toFixed(1)+'/'+(e.cap/1000).toFixed(0)+' t '+CG[e.cg].n:e.pax+'/'+e.seats+' Pax'}, ${e.profit>=0?'+':''}${eur(e.profit)}${late?', verspätet':''}.`);return e}
function chargeDay(k){const L=led(k.slice(0,7)),staff=Object.keys(O.crews).reduce((s,g)=>s+O.crews[g]*CREWC[g],0)/30,lease=O.fleet.filter(f=>f.mode==='lease').reduce((s,f)=>s+f.lease,0)/30,
 ins=O.fleet.reduce((s,f)=>{const a=fAc(f);return s+(a?acVal(a)*.0006:0)},0)/30;let loan=0;if(O.loan.rem>0){loan=Math.min(O.loan.pay/30,O.loan.rem*(1+.06/365));O.loan.rem=Math.max(0,O.loan.rem*(1+.06/365)-loan)}
 const od=O.money<0?-O.money*D_().od/30:0;L.cost.staff+=staff;L.cost.lease+=lease;L.cost.ins+=ins;L.cost.loan+=loan;L.cost.od+=od;O.money-=staff+lease+ins+loan+od;
 O.fleet.forEach(f=>{if(f.mode==='buy')f.age=(f.age||0)+1/365});rollEvents(k);aoRoll(k);dspPrune();nightstops(k);relPrune();for(const r of O.routes)if(r.inc&&r.inc.check&&now()>r.inc.check&&now()<r.inc.until&&rFreq(r.id)<r.inc.minF*2&&insts(now(),now()+7*DAY,'dep').filter(x=>x.rid===r.id&&x.f===O.hub).length<r.inc.minF)aoBreak(r,'Zu wenige Flüge');O.extra=(O.extra||[]).filter(x=>x.arr>now()-3*DAY)}
function oSim(){const t=now();let ch=false;if(!O.serInit){serInit();ch=true}if(O.serInit&&!O.openCut){openCut();ch=true}if(!O.relInit){relInit();ch=true}if(mxpTick(t))ch=true;if(autoRelTick(t))ch=true;while(O.fleet.filter(f=>f.from<=t).length<2&&O.fleet.some(f=>f.from>t)){const f=O.fleet.filter(f=>f.from>t).reduce((x,y)=>y.from<x.from?y:x);f.from=t;ch=true;feedU(`${f.reg} wurde vorzeitig ausgeliefert. Die ersten beiden Flugzeuge sind sofort einsatzbereit.`)}const today=dayKey(t);if(!O.lastDay)O.lastDay=today;
 let guard=0;while(O.lastDay<today&&guard++<70){O.lastDay=addDays(O.lastDay,1);chargeDay(O.lastDay);ch=true}
 const from=Math.max(O.lastSim||t,t-60*DAY);if(t-from>=MIN){for(const x of insts(from,t,'arr')){const c=O.claims[x.id];if(c&&c.st!=='rel')continue;if(!isRel(x))continue;settle(x);ch=true}O.lastSim=t}
 for(const id in O.claims){const c=O.claims[id];if(c.st==='plan'&&t>c.x.dep+60*MIN){c.st='rel';if(O.active===id)O.active=null;if(c.x.arr<=t)settle(c.x);O.note=`${O.air.icao}${c.x.fn} hat eine Crew der Firma übernommen.`;ch=true}
  if((c.st==='done'||c.st==='rel')&&t-c.x.arr>3*DAY)delete O.claims[id]}
 for(const f of O.fleet){const a=fAc(f);if(!a)continue;if(f.mx&&t>=mxEnd(f.mx)){const m=f.mx;if(m.k==='P2F'&&m.to){f.key=m.to;feed(t,`${f.reg} ist umgebaut und fliegt jetzt als ${acName(getAc(m.to))}.`)}else feed(t,`${f.reg}: ${mxName(m)} abgeschlossen, wieder im Dienst.`);f.aBh=0;if(m.k!=='A')f.cBh=0;f.mx=null;ch=true}
  if(!f.mx&&f.from<=t&&!(O.mxp||[]).some(p=>p.fid===f.id)){if((f.cBh||0)>=C_INT){mxAuto(f,'C');ch=true}else if((f.aBh||0)>=A_INT){mxAuto(f,'A');ch=true}}}
 if(O.market.day!==today){genMarket();ch=true}return ch}
function startMx(f,k,to,t0){const a=fAc(f),g=grpOf(a),t=t0||now(),n=f.mxn=(f.mxn||0)+1;let cost;
 if(k==='A'){f.mx={k,n,from:t,until:t+10*HR};cost=ACHK[g]}
 else{const mro=k==='P2F'?'EDDC':(O.hub==='EDDH'?'EINN':'EDDH'),d=O.hub===mro?0:Math.round(dist(A[O.hub],A[mro])),bm=d?bmFT(O.hub,mro,a.kt):0,od=t0?t0:r5(t+4*HR),oa=od+bm*MIN,rd=oa+(k==='P2F'?7:3)*DAY;f.mx={k,n,mro,from:od,d,bm,od,oa,rd,ra:rd+bm*MIN,to:to||null};cost=k==='P2F'?P2FC[g]||P2FC.N:CCHK[g]}
 O.money-=cost;led(monthKey(t)).cost.mx+=cost;feedU(`${f.reg}: ${mxName(f.mx)} geplant (${eur(cost)}). ${k==='A'?'10 Stunden am Boden.':'Überführung am '+fT(f.mx.od)+', zurück ab '+fT(f.mx.ra)+'.'}`)}
function oConvert(id){const f=fItem(id),a=fAc(f),tk=a&&convKey(a);if(!tk)return;if((O.ctype||'pax')==='pax')return toast('Stell die Firma unter „Firma“ erst auf Fracht oder Mischbetrieb.');if(f.mx)return toast('Das Flugzeug ist gerade in der Wartung.');
 const c=P2FC[grpOf(a)]||P2FC.N;if(O.money<c&&O.diff!=='easy')return toast(`Der Umbau kostet ${mio(c)}.`);startMx(f,'P2F',tk);saveAll();render();toast('Umbau beauftragt. Die Überführung nach Dresden steht im Flugplan.')}
function genMarket(){const pool=ACS.filter(a=>a.seg==='air'&&ctOk(a)),list=[];for(let i=0;i<8;i++){const a=pick(pool),k='p'+ACS.indexOf(a),nw=Math.random()<.3,age=nw?0:ri(3,22);
 list.push({id:nid('M'),key:k,age,price:Math.round(acVal(a)*(nw?1:ageF(age))/1e5)*1e5,lease:leaseOf(a,age),dl:nw?2*DAY:6*HR})}O.market={day:dayKey(now()),list}}
function oAcquire(m,mode){const a=getAc(m.key);if(!a)return;const cost=mode==='buy'?m.price:m.lease*2;if(O.money<cost&&!(O.diff==='easy'&&mode==='lease'))return toast(`Dafür fehlen ${eur(cost-O.money)}. Nimm einen Kredit auf oder least stattdessen.`);
 const first=O.fleet.filter(f=>f.from<=now()).length<2;O.money-=cost;const L=led(monthKey(now()));if(mode==='buy')L.capex+=cost;else L.cost.lease+=cost;
 const f={id:nid('F'),key:m.key,reg:genReg(a.mtow),mode,age:m.age,val:mode==='buy'?m.price:0,lease:mode==='buy'?0:m.lease,from:first?now():now()+m.dl,bh:0};O.fleet.push(f);
 O.market.list=O.market.list.filter(x=>x!==m);feedU(`${acName(a)} ${f.reg} ${mode==='buy'?'gekauft':'geleast'}, verfügbar ab ${fT(f.from)}.`);saveAll();render();toast(first?`${acName(a)} ${f.reg} ist sofort einsatzbereit. Denk an Crews und eine Strecke.`:`${acName(a)} ${f.reg} kommt am ${fT(f.from)}. Denk an Crews und eine Strecke.`)}
function oOrderNew(key,mode){const a=getAc(key);if(!a)return;oAcquire({key,age:0,price:acVal(a),lease:leaseOf(a,0),dl:2*DAY},mode)}
function oDispose(id){const f=fItem(id);if(!f)return;if(O.routes.some(r=>r.fid===id))return toast('Das Flugzeug fliegt noch Strecken. Entferne oder verlege sie zuerst.');
 const a=fAc(f),L=led(monthKey(now()));if(f.mode==='buy'){const v=Math.round((a?acVal(a):f.val)*ageF(f.age||0)*.92/1e5)*1e5;O.money+=v;L.capex-=v;feedU(`${f.reg} verkauft für ${eur(v)}.`)}
 else{O.money-=f.lease;L.cost.lease+=f.lease;feedU(`${f.reg} an den Leasinggeber zurückgegeben (Gebühr ${eur(f.lease)}).`)}O.fleet=O.fleet.filter(x=>x!==f);saveAll();render()}
function oCrew(g,n){const d=n-O.crews[g];if(d>0){const c=d*HIRE;O.money-=c;led(monthKey(now())).cost.staff+=c}O.crews[g]=Math.max(0,n);saveAll();render()}
function oLoan(amt){if(amt>0){if(O.loan.rem+amt>D_().cap*2)return toast('Mehr Kredit gibt die Bank gerade nicht.');O.money+=amt;O.loan.rem+=amt}else{const p=Math.min(O.money,O.loan.rem);if(p<=0)return;O.money-=p;O.loan.rem-=p}
 const i=.06/12;O.loan.pay=O.loan.rem>0?Math.round(O.loan.rem*i/(1-Math.pow(1+i,-120))):0;saveAll();render()}
function oClaim(id){if(O.active)return toast('Du hast schon einen Flug übernommen.');const x=insts(now()-HR,now()+6*HR,'dep').find(q=>q.id===id);if(!x)return;if(cxReason(x))return toast('Dieser Flug fällt aus.');if(!isRel(x))return toast('Dieser Flug ist noch nicht freigegeben.');
 const ex=O.claims[id];if(ex&&ex.st!=='rel')return toast('Den Flug hat schon jemand übernommen.');O.claims[id]={x,st:'plan',by:MPX.uid||'me',pilot:O.pilot,crew:[]};O.active=id;O.last=null;if(O.loc!==x.f){O.note=`Du fliegst als Passagier mit nach ${A[x.f].c}.`;O.loc=x.f}O.tab='flight';saveAll();render();scrollTo(0,0)}
function oAbort(){const c=O.claims[O.active];if(!c)return;if(isMP()&&c.by!==MPX.uid){c.crew=(c.crew||[]).filter(m=>m.uid!==MPX.uid);O.active=null;saveAll();render();return}c.st='rel';if(c.x.arr<=now())settle(c.x);O.active=null;saveAll();render();toast('Eine Crew der Firma übernimmt. Ohne Folgen.')}
function oComplete(inp){const c=O.claims[O.active];if(!c)return;const x=c.x,items=[];let sc=100;const add=(t,v)=>{items.push([t,v]);sc+=v};const ex=econX(x),cgx=ex.cg?CG[ex.cg]:null;landItems(inp.fpm,add,cgx&&cgx.land);
 const arrDl=Math.round((c.on-x.arr)/MIN);if(arrDl<=15)add(`Pünktlich (${arrDl<=0?'vor Plan':'+'+arrDl+' min'})`,2);else add(`Ankunft +${arrDl} min`,arrDl>60?-20:-8);
 if(inp.fuel>0){const a=fAc(fItem(x.fid)),r=inp.fuel/(a.burn*x.bm/60);if(r<.97)add('Sparsamer Kraftstoffverbrauch',3);else if(r>1.1)add('Kraftstoff deutlich über Plan',-5)}extraItems(inp,add,false);sc=clamp(Math.round(sc),0,100);
 const save=Math.round(CREWC[grpOf(fAc(fItem(x.fid)))]/60);const e=settle(x,{late:arrDl>15,save});O.rep=clamp(O.rep+(sc-60)/12,0,100);const xp=Math.round(inp.block/60*25+sc*.6);O.xp+=xp;c.st='done';c.res={sc,fpm:inp.fpm,block:inp.block,ac:e?acName(e.a)+' · '+e.a.reg:''};O.active=null;O.loc=x.t;
 O.log.unshift({at:c.off||now(),fn:O.air.icao+x.fn,f:x.f,t:x.t,ac:e?acName(e.a)+' · '+e.a.reg:'',c:(c.crew&&c.crew.length?'Mit '+c.crew.map(m=>m.pilot).join(', '):'Eigene Airline'),bm:inp.block,fpm:inp.fpm,sc,pay:e?e.profit:0});
 O.last={x,sc,items,e,save,xp,rep:Math.round((sc-60)/12),total:(e?e.profit:0)+save};saveAll();render();scrollTo(0,0)}

/* ---------- Ansichten ---------- */
function oTop(){const L=led(monthKey(now())),pr=pnl(L).res;
 return headHTML({op:`${isMP()?ROLES[myRole()].n+' · Online '+esc(O.mpAid)+' · '+onlineTxt():'Inhaber'} · ${esc(O.air.n)} · ${esc(O.air.icao)} · „${esc(O.air.cs)}“ · ${M_().n} · ${D_().n}`,pilot:O.pilot,rank:isMP()?ROLES[myRole()].n:'Inhaber',pr:Math.min(100,O.rep),xpTxt:`Ruf ${Math.round(O.rep)} / 100`,
 stats:[['Konto',`<span class="${O.money<0?'warn':''}">${mio(O.money)}</span>`],['Ergebnis Monat',`${pr>=0?'+':''}${mio(pr)}`],['Flotte',`${O.fleet.length} <small>· ${O.routes.length} Strecken</small>`],['Zeit',clockHTML(),'clk'],['Kraftstoff',`${fuelP(dayKey(now())).toLocaleString('de-DE')} <small>€/kg</small>`]]})
 +tabsHTML([['dash','Übersicht'],['plan','Flugplan'],['disp','Disposition'],['flight',O.active?'Aktiver Flug ●':'Flug'],['fleet','Flotte & Markt'],['routes','Strecken'],['staff','Personal'],['fin','Finanzen'],['log','Logbuch'],['prot','Protokoll'],['company','Firma']],O.tab)}
function netMap(key,hi){const hub=A[O.hub];if(typeof _lp!=='undefined')_lp.t=0;mapQueue({key,planesFn:livePlanes,routes:O.routes.map(r=>({a:hub,b:A[r.t],hi:r.id===hi})),marks:[{a:hub,cls:'here',label:hub.i+' · '+hub.c,bold:1},...O.routes.map(r=>({a:A[r.t],label:r.t,bold:r.id===hi}))]})}
function pnl(L){const rev=L.rev.tix+L.rev.anc+(L.rev.cargo||0)+L.rev.oth+(L.rev.inc||0),cost=Object.values(L.cost).reduce((a,b)=>a+b,0);return{rev,cost,res:rev-cost}}
function oDash(){const L=led(monthKey(now())),P=pnl(L),up=insts(now(),now()+12*HR,'dep').slice(0,6);netMap('own-net');if(MQ){const live=Object.values(O.claims).filter(c=>c.st==='air'||c.st==='plan');live.forEach(c=>{MQ.routes.push({a:A[c.x.f],b:A[c.x.t],hi:1});MQ.marks.push({a:A[c.x.t],label:`${O.air.icao}${c.x.fn} · ${c.pilot||''}`,bold:1})})}
 const hint=!O.fleet.length?'Starte im Tab „Flotte & Markt“: Kauf oder least dein erstes Flugzeug.':!O.routes.length?'Leg im Tab „Strecken“ deine erste Strecke an.':Object.keys(need()).some(g=>O.crews[g]<need()[g])?'Dir fehlen Crews. Im Tab „Personal“ stellst du sie mit einem Klick ein.':null;
 return `${O.note?`<p class="notice">${esc(O.note)} <button data-a="onote">OK</button></p>`:''}${hint?`<p class="notice"><span><b>Nächster Schritt:</b> ${hint}</span></p>`:''}
 <div class="tot"><div><b>${mio(O.money)}</b><span>Kontostand</span></div><div><b class="${P.res<0?'neg':'pos'}">${P.res>=0?'+':''}${mio(P.res)}</b><span>Ergebnis ${MON[+monthKey(now()).slice(5)-1]}</span></div>
 <div><b>${L.seats?Math.round(L.pax/L.seats*100)+' %':'–'}</b><span>Sitzauslastung</span></div>${L.kgc?`<div><b>${Math.round(L.kg/L.kgc*100)} %</b><span>Frachtauslastung</span></div>`:''}<div><b>${L.fl?Math.round(L.otp/L.fl*100)+' %':'–'}</b><span>Pünktlichkeit</span></div><div><b>${L.fl}</b><span>Flüge diesen Monat</span></div>${O.loan.rem>0?`<div><b>${mio(O.loan.rem)}</b><span>Kredit offen</span></div>`:''}</div>
 ${relHint()}<div class="boardg"><section class="mapc">${mapHTML(`<div class="sel"><b>Streckennetz ab ${O.hub}</b><span>${O.routes.length} Strecken · ${O.fleet.length} Flugzeuge</span></div>`)}</section>
 <section><h2>Nächste Abflüge</h2>${up.length?`<table><tbody>${up.map(x=>`<tr><td><b>${esc(O.air.icao)}${x.fn}</b></td><td>${x.f} → ${x.t}</td><td class="num">${fH(x.dep)}</td><td>${cxReason(x)?'<span class="neg small">fällt aus</span>':''}</td></tr>`).join('')}</tbody></table>`:'<p class="empty">Keine Abflüge in den nächsten 12 Stunden.</p>'}
 ${vEvents()}${vCrewBox()}<h2 style="margin-top:24px">Betriebsprotokoll</h2>${O.feed.length?`${protList(O.feed.slice().sort((a,b)=>b.t-a.t).slice(0,8),true)}<p><button class="lnk" data-a="tab" data-id="prot">Ganzes Protokoll mit Filtern</button></p>`:'<p class="empty">Noch ruhig hier.</p>'}</section></div>`}
function oPlan(){if(PLV==='month')return oMonth();const t=now(),xs=insts(t-2*HR,t+48*HR,'dep');netMap('own-plan');
 return `${plvBar()}<h2>Flugplan · nächste 48 Stunden</h2><p class="small" style="margin-top:-6px">Jeden Flug kannst du selbst übernehmen. Dann fliegst du ihn im Sim, sparst die Crewkosten und deine Leistung zählt für den Ruf. Fliegst du nicht, macht es eine Crew der Firma.</p>
 ${xs.length?`<div class="scroll"><table class="stack"><thead><tr><th>Flug</th><th>Strecke</th><th class="num">Abflug</th><th class="num">Ankunft</th><th>Flugzeug</th><th>Status</th></tr></thead><tbody>${xs.map(x=>{const f=fItem(x.fid),a=fAc(f),cx=cxReason(x),c=O.claims[x.id];
 const st=cx?`<span class="neg small">fällt aus: ${esc(cx)}</span>`:c&&c.st!=='rel'?(c.st==='done'?`<b class="pos">geflogen von ${esc(c.pilot||'dir')}</b>`:(c.by===(MPX.uid||'me')?'<b class="pos">von dir übernommen</b>':`<b>${esc(c.pilot)}</b> fliegt${(c.crew||[]).length?' mit '+esc(c.crew.map(m=>m.pilot).join(', ')):''}${!O.active&&isMP()&&!(c.crew||[]).some(m=>m.uid===MPX.uid)?` <button data-a="ofo" data-id="${esc(x.id)}">Als First Officer mitfliegen</button>`:''}`)):x.arr<=t?'gelandet':x.dep<=t?liveTag(x):!isRel(x)?'<span class="small">geplant · nicht freigegeben</span>':(()=>{const d=rosLeg(x.id);return d&&d.uid===myUid()&&x.dep>t?'<b class="pos">Dein Dienst</b> ':''})()+(!O.active&&x.dep<t+6*HR&&x.dep>t-30*MIN?`<button class="pri" data-a="oclaim" data-id="${esc(x.id)}">Selbst fliegen</button>`:'geplant');
 return `<tr><td><b>${esc(O.air.icao)}${x.fn}</b></td><td><b>${x.f} → ${x.t}</b><br><span class="small">${esc(A[x.t].c)}${x.ferry?' · Überführung':x.deal?' · '+esc(x.deal.title):a&&isFr(a)?' · Fracht':''}</span></td><td class="num">${fT(x.dep)}</td><td class="num">${fH(x.arr)}</td><td>${a?esc(a.icao)+' · '+esc(f.reg):'–'}</td><td>${st}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="empty">Noch keine Flüge geplant. Leg zuerst eine Strecke an.</p>'}${mapHTML()}`}
function oFlight(){const c=O.claims[O.active];if(c&&isMP()&&c.by!==MPX.uid)return oFlightFO(c);if(!c)return O.last?oResult():'<p class="empty">Kein aktiver Flug. Im Flugplan kannst du jeden Flug selbst übernehmen.</p>';
 const x=c.x,f=fItem(x.fid),a=fAc(f),F=A[x.f],T=A[x.t],trip=a.burn*x.bm/60,fuel=Math.round((trip+a.burn+200)/100)*100,alt=altnFor(T,a.rwy),e=econX(x),fl=cruiseFL(x.d,a,x.f,x.t,hsh(x.id+'fl'),e.lf||0);
 const sb=sbLink({airline:O.air.icao,fltnum:x.fn,type:a.sbid||a.sb,orig:x.f,dest:x.t,dep:x.dep,bm:x.bm,reg:f.reg,pax:e.pax,kg:e.kg,fl,altn:alt?alt.a.i:'',cpt:O.pilot});
 mapQueue({key:'ownfl-'+x.id,routes:[{a:F,b:T,hi:1}],marks:[{a:F,cls:'here',label:F.i,bold:1},{a:T,label:T.i+' · '+T.c,bold:1}]});
 const plan=`${O.air.icao}${x.fn} · „${O.air.cs} ${x.fn}“\n${x.f} → ${x.t}\n${acName(a)} · ${f.reg}\nAbflug ${fT(x.dep)} (${fZ(x.dep)})\nBlock ${hm(x.bm)} h · ${flTxt(fl)} · Block Fuel ca. ${fuel} kg\n${e.ferry?'Überführung ohne Zuladung':e.cargo?'Fracht '+cgLine(e.kg,e.cg):'Pax '+e.pax+'/'+e.seats}\nAusweich ${alt?alt.a.i:'–'}`;
 return `<div class="fl"><section class="card"><span class="bd${e.cargo?' b-cargo':''}">${e.ferry?'Überführung':e.cargo?'Fracht':'Eigene Airline'}</span><div class="big-rt" style="margin:12px 0 4px">${F.i}<span class="ar"></span>${T.i}</div><p class="city" style="margin:0 0 16px">${esc(F.c)} → ${esc(T.c)}</p>
 <dl class="kv"><dt>Flug</dt><dd>${esc(O.air.icao)}${x.fn} · „${esc(O.air.cs)} ${x.fn}“</dd><dt>Flugzeug</dt><dd>${esc(acName(a))} · ${esc(f.reg)}</dd><dt>Abflug</dt><dd>${fT(x.dep)} · ${fZ(x.dep)}</dd><dt>Ankunft plan</dt><dd>${fH(x.arr)}</dd>
 <dt>Distanz</dt><dd>${x.d} nm</dd><dt>Blockzeit</dt><dd>${dur(x.bm)}</dd><dt>Reiseflughöhe</dt><dd>${flTxt(fl)}</dd><dt>Block Fuel</dt><dd>ca. ${kg(fuel)}</dd><dt>Ausweich</dt><dd>${alt?`${alt.a.i} · ${esc(alt.a.c)}`:'–'}</dd>${e.ferry?'<dt>Art</dt><dd>Überführung zur Wartung, ohne Zuladung</dd>':e.cargo?`<dt>Fracht</dt><dd>${cgLine(e.kg,e.cg)} von ${(e.cap/1000).toFixed(0)} t</dd><dt>Hinweis</dt><dd>${esc(CG[e.cg].note)}</dd>`:`<dt>Passagiere</dt><dd>${e.pax} von ${e.seats}</dd>`}</dl>
 <div class="btns"><button data-a="copy" data-id="plan">Flugplan kopieren</button><a class="btnl" href="${esc(sb)}" target="_blank" rel="noopener">Flugplan in SimBrief erstellen</a></div>${sbOptHTML()}<textarea id="plan" hidden readonly>${esc(plan)}</textarea></section>
 <section class="card"><h3>Ablauf</h3>${phaseBox(c,x.dep)}${c.st==='deb'?`<h3 style="margin-top:20px">Debriefing</h3>${debForm(Math.round((c.on-c.off)/MIN),0,1)}`:'<p class="small">Off-Block beim Zurückschieben, On-Block an der Parkposition.</p>'}
 <div class="btns"><button data-a="oabort">${c.st==='plan'?'Doch nicht selbst fliegen':'Flug an die Crew abgeben'}</button></div><p class="small">Ohne Folgen. Dann fliegt eine Crew der Firma.</p></section></div>${mapHTML()}`}
function oResult(){const L=O.last;return resultHTML(Object.assign({msgs:[L.e&&L.e.ferry?'Überführung abgeschlossen.':L.e&&L.e.cargo?`${cgLine(L.e.kg,L.e.cg)} an Bord, Auslastung ${Math.round(L.e.lf*100)} %.`:`${L.e?L.e.pax:0} Passagiere an Bord, Auslastung ${L.e?Math.round(L.e.lf*100):0} %.`]},L),`Gelandet in ${esc(A[L.x.t].c)} · ${O.air.icao}${L.x.fn}`,[['Flugergebnis für die Firma',L.e?L.e.profit:0],['Gesparte Crewkosten',L.save]]).replace('data-id="roster"','data-id="plan"').replace('Zum Dienstplan','Zum Flugplan')}
function oFleet(){const nd=need();netMap('own-fleet');
 return `<h2>Flotte</h2><p class="small" style="margin-top:-6px">A-Check alle ${A_INT} Blockstunden (10 h am Boden), C-Check alle ${C_INT} Blockstunden mit Überführung nach Hamburg (3 Tage). Überführungen stehen im Flugplan und lassen sich selbst fliegen.</p>${O.fleet.length?`<div class="scroll"><table class="stack"><thead><tr><th>Kennzeichen</th><th>Typ</th><th>Besitz</th><th class="num">Alter</th><th class="num">Blockstunden</th><th class="num">Einsatz</th><th>Status</th><th></th></tr></thead><tbody>
 ${O.fleet.map(f=>{const a=fAc(f),u=util(f.id);return `<tr><td><b>${esc(f.reg)}</b></td><td>${a?esc(acName(a)):'?'}<br><span class="small">${a?(isFr(a)?(plOf(a)/1000).toFixed(0)+' t Fracht':seatsOf(a)+' Sitze'):''}</span>${a?`<details class="ds"><summary class="small">Datenblatt</summary>${dsheet(a,f)}</details>`:''}</td><td>${f.mode==='buy'?'Eigentum':'Leasing '+eur(f.lease)+'/Monat'}</td><td class="num">${(f.age||0).toFixed(1)} J.</td><td class="num">${Math.round(f.bh||0)} h</td><td class="num">${Math.round(u)} / 140 h pro Woche</td>
 <td>${f.mx?`<b>${mxName(f.mx)}</b><br><span class="small">bis ${fT(mxEnd(f.mx))}</span>`:f.from>now()?'Auslieferung '+fT(f.from):'<b class="pos">einsatzbereit</b>'}<br><span class="small">A-Check in ${Math.max(0,Math.round(A_INT-(f.aBh||0)))} h · C-Check in ${Math.max(0,Math.round(C_INT-(f.cBh||0)))} h</span></td><td><button data-a="odisp" data-id="${f.id}">${f.mode==='buy'?'Verkaufen':'Zurückgeben'}</button>${a&&convKey(a)&&(O.ctype||'pax')!=='pax'&&!f.mx?` <button data-a="oconv" data-id="${f.id}">Zum Frachter umbauen (${mio(P2FC[grpOf(a)]||P2FC.N)})</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="empty">Noch keine Flugzeuge. Schau unten in den Markt.</p>'}
 <h2 style="margin-top:28px">Markt</h2><p class="small" style="margin-top:-6px">Neue Angebote jeden Tag. Gebrauchte sind in 6 Stunden da, Neubestellungen in 2 Tagen. Leasing kostet zwei Monatsraten als Anzahlung.</p>
 <div class="g2">${O.market.list.map(m=>{const a=getAc(m.key);return `<div class="card qual"><h3>${esc(acName(a))}</h3><p>${m.age?m.age+' Jahre alt, gebraucht':'Neu ab Werk'} · ${isFr(a)?(plOf(a)/1000).toFixed(0)+' t Nutzlast':seatsOf(a)+' Sitze ('+M_().n+')'} · ${a.range.toLocaleString('de-DE')} nm</p>
 <dl class="kv"><dt>Kaufpreis</dt><dd>${mio(m.price)}</dd><dt>Leasing</dt><dd>${eur(m.lease)} / Monat</dd></dl><div class="btns" style="margin:0"><button class="pri" data-a="obuy" data-id="${m.id}"${O.money<m.price?' disabled':''}>Kaufen</button><button data-a="olease" data-id="${m.id}">Leasen</button></div></div>`}).join('')}</div>${catHTML()}
 <form data-f="oorder" class="card" style="margin-top:16px;display:grid;gap:12px"><h3>Neu beim Hersteller bestellen</h3><div class="g2"><label>Typ<select name="k">${allAc().filter(a=>(a.seg!=='jet'||a.cls==='B')&&ctOk(a)).map(a=>`<option value="${a.key}">${esc(acName(a))} · ${mio(acVal(a))} · ${eur(leaseOf(a,0))}/Monat</option>`).join('')}</select></label>
 <label>Art<select name="m"><option value="lease">Leasen</option><option value="buy">Kaufen</option></select></label></div><div><button class="pri">Bestellen</button></div><p class="small">Hier stehen auch deine eigenen Muster aus der Werkstatt.</p></form>${mapHTML()}`}
function routeForm(){const fl=O.fleet.filter(f=>fAc(f));if(!fl.length)return'<p class="empty">Du brauchst zuerst ein Flugzeug.</p>';
 return `<form data-f="oroute" class="card" style="display:grid;gap:12px"><h3>Neue Strecke ab ${O.hub}</h3><div class="g2">
 <label>Ziel<select name="t" id="rt">${destOpts()}</select></label><label>Preisstufe<select name="tier">${Object.keys(TIER).map(k=>`<option value="${k}"${k==='mid'?' selected':''}>${TIER[k].n}</option>`).join('')}</select></label></div>
 <p class="small" id="rprev"></p><p class="small" style="margin:0">Wann und mit welchem Flugzeug geflogen wird, planst du danach in der Disposition.</p><div><button class="pri">Strecke eröffnen</button></div></form>`}
function bestAc(t){const d=dist(A[O.hub],A[t]);return O.fleet.map(fAc).filter(a=>a&&a.range*.9>=d&&A[t].rwy>=a.rwy).sort((p,q)=>seatsOf(q)-seatsOf(p))[0]||null}
function destOpts(){const hub=A[O.hub],L0=O.fleet.map(fAc).filter(Boolean);if(!L0.length)return'';const R=Math.max(...L0.map(a=>a.range*.9)),W=Math.min(...L0.map(a=>a.rwy));
 const L=APL.filter(x=>x.i!==hub.i&&x.rwy>=W&&dist(hub,x)<=R&&dist(hub,x)>=80).map(x=>({x,d:Math.round(dist(hub,x))}));const best=L.filter(o=>!O.routes.some(r=>r.t===o.x.i)).sort((p,q)=>(q.x.sz-p.x.sz)||(p.d-q.d))[0];
 return L.sort((p,q)=>p.x.c.localeCompare(q.x.c,'de')).map(o=>`<option value="${o.x.i}"${best&&o===best?' selected':''}${O.routes.some(r=>r.t===o.x.i)?' disabled':''}>${esc(o.x.c)} · ${o.x.i} · ${o.d} nm${CURF[o.x.i]&&CURF[o.x.i].w.some(w=>w[2]==='h')?' · Sperrzeit':''}</option>`).join('')}
function routePreview(){const p=$('#rprev');if(!p)return;const t=$('#rt')&&$('#rt').value,tier=$('[name=tier]').value;if(!t)return;const a=bestAc(t);if(!a){p.innerHTML='Keins deiner Flugzeuge schafft dieses Ziel.';return}
 const f=O.fleet.find(q=>{const b=fAc(q);return b&&b.n===a.n&&b.mfr===a.mfr})||O.fleet[0],r={id:'tmp',t,tier,fn:0,created:0},x={id:'tmp|x',rid:'tmp',d:Math.round(dist(A[O.hub],A[t])),bm:bmFT(O.hub,t,a.kt),dep:now(),fid:f.id,t};
 O.routes.push(r);const e=econX(x);O.routes.pop();
 p.innerHTML=`Schätzung mit ${esc(acName(a))}: Blockzeit ${dur(x.bm)} je Richtung · ca. <b>${Math.round(e.lf*100)} %</b> Auslastung · <b class="${e.profit<0?'neg':'pos'}">${e.profit>=0?'+':''}${eur(e.profit)}</b> pro Flug (ohne Fixkosten, bei täglichem Flug).${cfText(O.hub)?`<br>${O.hub}: ${cfText(O.hub)}`:''}${cfText(t)?`<br>${t}: ${cfText(t)}`:''}`}
/* Zusammenfassung je Strecke aus der Disposition (nächste 7 Tage) */
function routeSum(r){const t=now(),xs=insts(t,t+7*DAY,'dep').filter(x=>x.rid===r.id),days=new Set(),regs=new Set(),deps=new Set();let pr=0,rel=0;
 for(const x of xs){if(x.f===O.hub){days.add(WDI(dayKey(x.dep)));deps.add(fH(x.dep))}const f=fItem(x.fid);if(f)regs.add(f.reg);if(isRel(x))rel++;if(!cxReason(x))pr+=econX(x).profit}
 return{n:xs.filter(x=>x.f===O.hub).length,days:[0,1,2,3,4,5,6].filter(w=>days.has(w)).map(w=>['Mo','Di','Mi','Do','Fr','Sa','So'][w]),regs:[...regs],deps:[...deps].sort(),pr,rel,all:xs.length,open:serAll().some(S=>S.rid===r.id&&!S.fid)}}
/* ---------- Wochenplan im Flugplan-Editor ---------- */
function cfGrp(list){const m=new Map();for(const x of list){const g=x.match(/^(\S+) \S+ (\d\d:\d\d): (.*)$/);if(!g){m.set(x,[]);continue}const k=g[2]+': '+g[3];if(!m.has(k))m.set(k,[]);m.get(k).push(g[1])}return[...m].map(([k,d])=>d.length?d.join(', ')+' '+k:k)}
const W7=()=>{const k0=dayKey(now());return Array.from({length:7},(_,i)=>addDays(k0,i))};
function acInsts(fid,days){const out=[],ks=[addDays(days[0],-1),...days];for(const r of O.routes)if(r.fid===fid)for(const k of ks)out.push(...dayInsts(r,k));for(const x of mxInsts().concat(O.extra||[]))if(x.fid===fid)out.push(x);return out}
function routeCheck(fid,t,freq,dep){const f=fItem(fid),a=fAc(f),days=W7();if(!a||!t)return{days,tmp:[],old:[],hard:[],soft:[]};const r={id:'tmp',t,fid,freq,dep,tier:'mid',fn:0,created:0},tu=TURNO[grpOf(a)]*MIN;
 const tmp=[];for(const k of [addDays(days[0],-1),...days])tmp.push(...dayInsts(r,k));const old=acInsts(fid,days),t0=keyMs(days[0],0),t1=keyMs(addDays(days[6],1),0),hard=[],soft=[];
 for(const x of tmp){if(!(x.arr>t0&&x.dep<t1))continue;const c=cfSec(x);if(c){x.bad=1;hard.push(`${fT(c.at)}: ${c.what} in ${c.ap} während der Sperrzeit (${c.w.txt})`);continue}
  const o=old.find(y=>x.dep<y.arr+tu&&y.dep<x.arr+tu);if(o){x.bad=1;hard.push(`${fT(x.dep)}: überschneidet sich mit ${o.f}–${o.t} (${fH(o.dep)}–${fH(o.arr)})`);continue}
  const s=cfSoft(x);if(s){x.warn=1;soft.push(`${fT(s.at)}: ${s.what} in ${s.ap} fällt in die Nachtbeschränkung (${s.w.txt})`)}}
 return{days,tmp,old,hard,soft}}
function weekHTML(c){const hub=O.hub;const row=k=>{const d0=keyMs(k,0),d1=keyMs(addDays(k,1),0),L=d1-d0,pos=(a,b)=>`left:${((Math.max(a,d0)-d0)/L*100).toFixed(2)}%;width:${((Math.min(b,d1)-Math.max(a,d0))/L*100).toFixed(2)}%`;
  let bands='',st=d0,sk=null;for(let t=d0;t<=d1;t+=10*MIN){const w=t<d1?cfHit(hub,t):null,kk=w?w.k:null;if(kk!==sk){if(sk)bands+=`<i class="cfb ${sk}" style="${pos(st,t)}"></i>`;st=t;sk=kk}}
  const bar=(x,cls)=>x.arr>d0&&x.dep<d1?`<b class="wb ${cls}" style="${pos(x.dep,x.arr)}" title="${x.f}–${x.t} · ${fH(x.dep)}–${fH(x.arr)}"><span>${x.f}–${x.t}</span></b>`:'';
  return `<div class="wr"><span class="wd">${fDay(k)}</span><div class="wt">${bands}${c.old.map(x=>bar(x,x.ferry?'mx':'old')).join('')}${c.tmp.map(x=>bar(x,x.bad?'bad':x.warn?'warn':'new')).join('')}</div></div>`};
 return `<div class="week"><div class="wr wh"><span class="wd"></span><div class="wt">${[0,6,12,18].map(h=>`<em style="left:${h/24*100}%">${pad(h)}:00</em>`).join('')}</div></div>${c.days.map(row).join('')}</div>
 <p class="small wleg"><i class="sw old"></i>bestehende Flüge <i class="sw mx"></i>Wartung/Überführung <i class="sw new"></i>neue Strecke <i class="sw bad"></i>Konflikt <i class="sw cf"></i>Sperrzeit ${esc(hub)}</p>`}
function rFree(){const fid=$('#rfid').value,t=$('#rt').value,freq=+($('[name=freq]').value)||1,inp=$('[name=dep]'),s=_cm(inp.value||'07:00');
 for(const strict of[1,0])for(let i=0;i<288;i++){const m=(s+i*5)%1440,v=pad(Math.floor(m/60))+':'+pad(m%60),c=routeCheck(fid,t,freq,v);if(!c.hard.length&&!(strict&&c.soft.length)){inp.value=v;routePreview();return toast(i?`Abflug auf ${v} Uhr gesetzt.`:'Die Abflugzeit passt schon.')}}
 toast('Diese Woche gibt es keine passende Lücke. Weniger Flüge pro Woche oder ein anderes Flugzeug.')}
function oRoutes(){netMap('own-routes');return `${aoHTML()}<div class="fl"><section>${routeForm()}</section><section>${mapHTML()}</section></div>
 <h2 style="margin-top:28px">Strecken</h2>${O.routes.length?`<div class="scroll"><table class="stack"><thead><tr><th>Strecke</th><th>Flugtage</th><th>Flugzeuge · Abflug</th><th>Preis</th><th class="num">Gewinn / Woche (Schätzung)</th><th class="num">Auslastung</th><th class="num">Ergebnis bisher</th><th>Konkurrenz</th><th></th></tr></thead><tbody>
 ${O.routes.map(r=>{const s=O.rs[r.id],m=routeSum(r);return `<tr><td><b>${O.hub} ⇄ ${r.t}</b><br><span class="small">${esc(A[r.t].c)}</span>${r.inc&&now()<r.inc.until?`<br><span class="small pos">${AOK[r.inc.kind]}${r.inc.kind!=='bonus'?'':' gebunden'} bis ${fDay(dayKey(r.inc.until))} · mind. ${r.inc.minF}×/Woche</span>`:''}</td>
 <td>${m.n?`<b>${m.days.join(' ')}</b><br><span class="small">${m.n} Umläufe/Woche · ${m.rel} von ${m.all} Flügen freigegeben</span>`:`<span class="warn small">noch nicht disponiert</span>`}${m.open?'<br><span class="small warn">offene Flüge in der Dispo</span>':''}</td>
 <td>${m.regs.length?esc(m.regs.join(', ')):'–'}<br><span class="small">${m.deps.slice(0,4).join(' · ')}${m.deps.length>4?' …':''}</span></td><td>${TIER[r.tier].n}</td>
 <td class="num ${m.pr<0?'neg':''}">${m.n?(m.pr>=0?'+':'')+eur(m.pr):'–'}</td><td class="num">${s&&s.seats?Math.round(s.pax/s.seats*100)+' %':'–'}</td><td class="num ${s&&s.profit<0?'neg':''}">${s?eur(s.profit):'–'}</td><td>${(O.comp||{})[r.t]?`<span class="neg small">${esc(O.comp[r.t].n)} (−${Math.round(O.comp[r.t].s*100)} %)</span>`:'<span class="small">keine</span>'}</td>
 <td><div class="btns" style="margin:0"><button data-a="rdisp" data-id="${r.id}">Disponieren</button><button data-a="odelr" data-id="${r.id}">Einstellen</button></div></td></tr>`}).join('')}</tbody></table></div>`:'<p class="empty">Noch keine Strecken.</p>'}`}
function oStaff(){const nd=need();return `<h2>Personal</h2><p class="small" style="margin-top:-6px">Pro Flugzeug brauchst du etwa ${CREWN.R} Crews (Langstrecke ${CREWN.W}). Eine Crew umfasst Cockpit und Kabine. Einstellen kostet einmalig ${eur(HIRE)} Schulung. Fehlen Crews, fallen Flüge aus.</p>
 <div class="g2">${['R','N','W'].map(g=>`<div class="card qual"><h3>${GN[g]}</h3><p>Benötigt: <b>${nd[g]}</b> · Angestellt: <b class="${O.crews[g]<nd[g]?'neg':'pos'}">${O.crews[g]}</b><br>${eur(CREWC[g])} pro Crew und Monat</p>
 <div class="btns" style="margin:0"><button data-a="ocrew" data-id="${g}|-1">−1</button><button data-a="ocrew" data-id="${g}|1">+1</button><button class="pri" data-a="ocrew" data-id="${g}|=">Auf Bedarf setzen</button></div></div>`).join('')}</div>
 <p class="small">Personalkosten aktuell: ${eur(Object.keys(O.crews).reduce((s,g)=>s+O.crews[g]*CREWC[g],0))} pro Monat.</p>${rosHTML()}`}
const CN={hotel:'Nightstops (Hotel/Spesen)',comp:'Entschädigungen',fuel:'Kraftstoff',fees:'Gebühren & Handling',mx:'Wartung',staff:'Personal',lease:'Leasing',loan:'Kredit',ins:'Versicherung',od:'Dispozinsen'};
function oFin(){const ks=Object.keys(O.led).sort().reverse(),cur=monthKey(now()),L=led(cur),P=pnl(L),hist=ks.slice(0,6).reverse(),mx=Math.max(1,...hist.map(k=>Math.abs(pnl(O.led[k]).res)));
 return `<div class="fl"><section class="card"><h3>${fMonth(cur)} (laufend)</h3><table><tbody><tr><td>Ticketumsatz</td><td class="num">${eur(L.rev.tix)}</td></tr><tr><td>Zusatzerlöse</td><td class="num">${eur(L.rev.anc)}</td></tr>${L.rev.cargo?`<tr><td>Frachterlöse</td><td class="num">${eur(L.rev.cargo)}</td></tr>`:''}${L.rev.oth?`<tr><td>Gesparte Crewkosten</td><td class="num">${eur(L.rev.oth)}</td></tr>`:''}${L.rev.inc?`<tr><td>Flughafen-Förderung</td><td class="num">${eur(L.rev.inc)}</td></tr>`:''}
 ${Object.keys(CN).filter(k=>L.cost[k]).map(k=>`<tr><td>${CN[k]}</td><td class="num neg">−${eur(L.cost[k])}</td></tr>`).join('')}<tr><th>Ergebnis</th><th class="num ${P.res<0?'neg':'pos'}">${eur(P.res)}</th></tr>
 ${L.capex?`<tr><td class="small">Flugzeugkäufe (nicht im Ergebnis)</td><td class="num small">${eur(L.capex)}</td></tr>`:''}</tbody></table>
 <p class="small">${L.fl} Flüge · ${L.cx} ausgefallen · Sitzauslastung ${L.seats?Math.round(L.pax/L.seats*100):0} %${L.kgc?' · Frachtauslastung '+Math.round(L.kg/L.kgc*100)+' %':''} · Pünktlichkeit ${L.fl?Math.round(L.otp/L.fl*100):0} %</p></section>
 <section class="card"><h3>Kredit</h3><p>Offen: <b>${mio(O.loan.rem)}</b>${O.loan.pay?` · Rate ${eur(O.loan.pay)} pro Monat (6 % Zinsen, 10 Jahre)`:''}</p>
 <div class="btns">${[1e6,5e6,10e6].map(v=>`<button data-a="oloan" data-id="${v}">+${mio(v)}</button>`).join('')}<button data-a="oloan" data-id="0"${O.loan.rem>0&&O.money>0?'':' disabled'}>Tilgen</button></div>
 <p class="small">${O.diff==='easy'?'Im entspannten Modus kann die Firma nicht pleitegehen.':O.money<0?'Du bist im Minus und zahlst Dispozinsen. Verkauf Flugzeuge, stell schwache Strecken ein oder nimm einen Kredit.':'Im Minus fallen Dispozinsen an, aber es gibt kein Game Over.'}</p></section></div>
 <h2 style="margin-top:28px">Monate</h2>${hist.length?`<div class="bars">${hist.map(k=>{const r=pnl(O.led[k]).res;return `<div class="brow"><span>${MON[+k.slice(5)-1].slice(0,3)} ${k.slice(2,4)}</span><div class="btrack"><i class="${r<0?'bneg':''}" style="width:${Math.abs(r)/mx*100}%"></i></div><b class="num ${r<0?'neg':''}">${mio(r)}</b></div>`}).join('')}</div>`:''}
 <div class="scroll" style="margin-top:16px"><table class="stack"><thead><tr><th>Monat</th><th class="num">Umsatz</th><th class="num">Kosten</th><th class="num">Ergebnis</th><th class="num">Flüge</th><th class="num">Auslastung</th><th class="num">OTP</th></tr></thead><tbody>
 ${ks.map(k=>{const M=O.led[k],p=pnl(M);return `<tr><td>${fMonth(k)}</td><td class="num">${eur(p.rev)}</td><td class="num">${eur(p.cost)}</td><td class="num ${p.res<0?'neg':'pos'}">${eur(p.res)}</td><td class="num">${M.fl}</td><td class="num">${M.seats?Math.round(M.pax/M.seats*100)+' %':'–'}</td><td class="num">${M.fl?Math.round(M.otp/M.fl*100)+' %':'–'}</td></tr>`}).join('')}</tbody></table></div>`}
function oCompany(){return `<div class="fl"><section class="card"><h3>Airline</h3><form data-f="oair" style="display:grid;gap:14px">${airFields(O.air)}<label>Firmenart<select name="ctype">${Object.keys(CTYPE).map(k=>`<option value="${k}"${(O.ctype||'pax')===k?' selected':''}>${CTYPE[k]}</option>`).join('')}</select></label><p class="small">Basis <b>${O.hub} · ${esc(A[O.hub].c)}</b> · ${M_().n} · Schwierigkeit ${D_().n}</p><div><button class="pri">Speichern</button></div></form></section>
 ${logoBox()}<section class="card"><h3>SimBrief-Daten der Flotte</h3>${O.fleet.map((f,i)=>{const a=fAc(f);return a?`<details><summary>${esc(acName(a))} · ${esc(f.reg)}</summary>${afBlock(a,`${O.air.n} (${O.air.icao})`,'oaf'+i)}</details>`:''}).join('')||'<p class="small">Noch keine Flotte.</p>'}${SBHOW('dem jeweiligen Basismuster')}</section></div>${vMP()}${vWorkshop()}${vSave()}`}
function oSetup(){const r=rndAirline();$('#app').innerHTML=`<header class="top hero"><div class="tin"><div class="who"><div class="op">Neue Karriere · Airline-Inhaber</div><h1>Left Seat</h1>
 <p>Gründe deine eigene Airline. Kauf oder least Flugzeuge, stell Crews ein, eröffne Strecken und flieg jeden Flug selbst, wenn du Lust hast. Die Firma läuft in Echtzeit weiter.</p></div></div></header>
 <main class="band"><div class="wrap fl"><form data-f="ostart" class="card" style="display:grid;gap:14px"><h3>Airline gründen</h3><label>Dein Name<input name="pilot" required value="${esc((AL&&AL.pilot)||(J&&J.pilot)||'')}"></label>${airFields(r)}
 <label>Basis (Hub)<select name="hub">${apOpts('EDDF',a=>a.sz>=2)}</select></label>
 <fieldset><legend>Firmenart</legend>${Object.keys(CTYPE).map(k=>`<label class="chk"><input type="radio" name="ctype" value="${k}"${k==='pax'?' checked':''}>${CTYPE[k]} <span class="small">${{pax:'Passagierflugzeuge',cargo:'nur Frachter, Nachtbetrieb und Fracht-Drehkreuze',mix:'Passagiere und Fracht'}[k]}</span></label>`).join('')}</fieldset>
 <fieldset><legend>Geschäftsmodell (Passage)</legend>${Object.keys(MODEL).map(k=>`<label class="chk"><input type="radio" name="model" value="${k}"${k==='lc'?' checked':''}>${MODEL[k].n} <span class="small">${k==='lc'?'mehr Sitze, günstige Tickets, Zusatzerlöse':'weniger Sitze, höhere Preise'}</span></label>`).join('')}</fieldset>
 <fieldset><legend>Schwierigkeit</legend>${Object.keys(DIFF).map(k=>`<label class="chk"><input type="radio" name="diff" value="${k}"${k==='easy'?' checked':''}><span><b>${DIFF[k].n}</b> <span class="small">${DIFF[k].d}</span></span></label>`).join('')}</fieldset>
 <div class="btns" style="margin:0"><button class="pri big">Airline gründen</button><button type="button" data-a="mode">Zurück</button></div></form>
 <section style="display:grid;gap:16px;align-content:start">${vJoin()}<div class="card"><h3>So läuft's</h3><dl class="kv"><dt>Flotte</dt><dd>Täglich neue Angebote auf dem Markt, gebraucht oder neu, kaufen oder leasen.</dd><dt>Personal</dt><dd>Crews pro Flugzeugklasse, mit einem Klick auf Bedarf setzen.</dd>
 <dt>Strecken</dt><dd>Ziel, Flugzeug, Flüge pro Woche, Abflugzeit und Preisstufe. Die App zeigt dir vorher die erwartete Auslastung.</dd><dt>Betrieb</dt><dd>Läuft in Echtzeit weiter, auch wenn die App zu ist. Beim nächsten Öffnen wird nachgerechnet.</dd>
 <dt>Selbst fliegen</dt><dd>Jeden Flug kannst du übernehmen und im Sim fliegen, mit SimBrief und Off-/On-Block.</dd><dt>Finanzen</dt><dd>Monatsabschluss mit Umsatz, Kosten, Auslastung und Pünktlichkeit. Mit anderen zusammen über Einladungscode.</dd></dl></div></section></div></main>`}
function oFlightFO(c){const x=c.x,f=fItem(x.fid),a=fAc(f),F=A[x.f],T=A[x.t];mapQueue({key:'ownfo-'+x.id,routes:[{a:F,b:T,hi:1}],marks:[{a:F,cls:'here',label:F.i,bold:1},{a:T,label:T.i+' · '+T.c,bold:1}]});
 return `<div class="fl"><section class="card"><span class="bd">First Officer</span><div class="big-rt" style="margin:12px 0 4px">${F.i}<span class="ar"></span>${T.i}</div><p class="city" style="margin:0 0 16px">${esc(F.c)} → ${esc(T.c)}</p>
 <dl class="kv"><dt>Flug</dt><dd>${esc(O.air.icao)}${x.fn}</dd><dt>Kapitän</dt><dd>${esc(c.pilot)}</dd><dt>Flugzeug</dt><dd>${a?esc(acName(a)):''} · ${f?esc(f.reg):''}</dd><dt>Abflug</dt><dd>${fT(x.dep)} · ${fZ(x.dep)}</dd><dt>Blockzeit</dt><dd>${dur(x.bm)}</dd></dl>
 <p class="small">Du fliegst rechts. Der Kapitän drückt Off-/On-Block und macht das Debriefing. Danach landet der Flug automatisch in deinem Logbuch.</p></section>
 <section class="card"><h3>Status</h3><div class="phase"><div><b>${c.st==='plan'?'Im Briefing':c.st==='air'?'Unterwegs seit '+fH(c.off):'Gelandet, Debriefing läuft'}</b></div></div>
 <div class="btns"><button data-a="oabort">Nicht mehr mitfliegen</button></div></section></div>${mapHTML()}`}

/* ---------- Flughäfen werben um neue Strecken ---------- */
const AOK={fee:'Gebührenrabatt',bonus:'Startbonus',guar:'Auslastungsgarantie'};
function aoTxt(o){return o.kind==='fee'?`${o.pct} % Rabatt auf die Flughafengebühren für ${o.mo} Monate`:o.kind==='bonus'?`einen Startbonus von ${eur(o.cash)} (Strecke ${o.mo} Monate halten)`:`eine Auslastungsgarantie von ${o.lf} % für ${o.mo} Monate`}
function aoRoll(k){O.aoff=(O.aoff||[]).filter(o=>o.exp>now());const fl=O.fleet.map(fAc).filter(Boolean);if(!fl.length||O.aoff.length>=3||Math.random()>.35)return;
 const maxR=Math.max(...fl.map(a=>a.range))*.9,minRwy=Math.min(...fl.map(a=>a.rwy)),hub=A[O.hub],served=new Set([O.hub,...O.routes.map(r=>r.t),...O.aoff.map(o=>o.ap)]);
 const c=APL.filter(a=>!served.has(a.i)&&a.rwy>=minRwy).map(a=>({a,d:dist(hub,a)})).filter(x=>x.d>=120&&x.d<=maxR);if(!c.length)return;
 const ap=wpick(c,x=>x.a.sz<=1?5:x.a.sz===2?3:x.a.sz===3?1:.25).a,at=keyMs(k,ri(8,18),pick([0,15,30,45])),kind=pick(['fee','fee','bonus','guar']);
 const o={id:nid('AO'),ap:ap.i,kind,mo:pick([6,9,12]),minF:ap.sz<=1?pick([3,4,5,7]):pick([5,7,10,14]),at,exp:at+3*DAY};
 if(kind==='fee')o.pct=pick([30,40,50,60,70]);if(kind==='bonus')o.cash=ri(5,25)*10000;if(kind==='guar')o.lf=65;
 O.aoff.push(o);feed(at,`${ap.c} (${ap.i}) bietet dir ${aoTxt(o)} an, wenn du mindestens ${o.minF}× pro Woche hinfliegst.`)}
function aoBonus(x,e){const r=x.rid&&O.routes.find(q=>q.id===x.rid);if(!r||!r.inc||x.dep>r.inc.until||e.ferry)return 0;const i=r.inc;
 if(i.kind==='fee')return Math.round(e.fees*i.pct/100);
 if(i.kind==='guar'){const g=i.lf/100;if(e.cargo)return e.kg>0&&e.lf<g?Math.round((g*e.cap-e.kg)*e.crg/e.kg):0;return e.pax>0&&e.lf<g?Math.round((g*e.seats-e.pax)*(e.tix+e.anc)/e.pax):0}return 0}
function aoApply(r){const ao=(O.aoff||[]).find(o=>o.ap===r.t&&o.exp>now());if(!ao)return'';
 r.inc={kind:ao.kind,pct:ao.pct,lf:ao.lf,cash:ao.cash,minF:ao.minF,from:now(),until:now()+ao.mo*30*DAY,check:now()+7*DAY};if(ao.cash){O.money+=ao.cash;const L=led(monthKey(now()));L.rev.inc=(L.rev.inc||0)+ao.cash}
 O.aoff=O.aoff.filter(o=>o!==ao);feed(now(),`Förderung von ${A[r.t].c} angenommen: ${aoTxt(ao)}.`);return ` Förderung aktiv: ${AOK[ao.kind]}. Plane ab nächster Woche mindestens ${ao.minF} Flüge pro Woche ein.`}
function aoBreak(r,why){if(!r||!r.inc||now()>=r.inc.until){if(r)delete r.inc;return}const i=r.inc;let t=`${why}: Die Förderung von ${A[r.t].c} endet.`;
 if(i.cash){const back=Math.round(i.cash*(i.until-now())/(i.until-i.from));O.money-=back;const L=led(monthKey(now()));L.rev.inc=(L.rev.inc||0)-back;t+=` Du zahlst ${eur(back)} vom Startbonus zurück.`}delete r.inc;feed(now(),t);toast(t)}
function aoTake(id){const o=(O.aoff||[]).find(x=>x.id===id);if(!o)return;if(!bestAc(o.ap))return toast('Keins deiner Flugzeuge kann diesen Flughafen anfliegen.');O.tab='routes';render();const s=$('#rt');if(!s)return;s.value=o.ap;routePreview();
 $('[data-f=oroute]').scrollIntoView({behavior:'smooth',block:'start'});toast('Strecke vorbereitet. Eröffne sie und plane sie dann in der Disposition ein.')}
function aoHTML(){const L=(O.aoff||[]).filter(o=>o.exp>now());if(!L.length)return'';return `<h2 style="margin-bottom:12px">Angebote von Flughäfen</h2><div class="g3" style="margin-bottom:28px">${L.map(o=>{const ap=A[o.ap];return `<section class="card"><h3>${esc(ap.c)} <span class="small">${o.ap}</span></h3>
 <p style="margin:6px 0"><b>${AOK[o.kind]}:</b> ${aoTxt(o)}.</p><p class="small" style="margin:0">Bedingung: mindestens ${o.minF} Flüge pro Woche · ${Math.round(dist(A[O.hub],ap))} nm ab ${O.hub}${cfText(o.ap)?' · '+cfText(o.ap):''}<br>Gilt bis ${fT(o.exp)}</p>
 <div class="btns" style="margin:10px 0 0"><button class="pri" data-a="aotake" data-id="${o.id}">Annehmen</button><button data-a="aodel" data-id="${o.id}">Ablehnen</button></div></section>`}).join('')}</div>`}
/* ---------- Bilanz nach Offline-Zeit ---------- */
const SEEN='leftseat-seen';let OFFB=null;
function ownTot(){let fl=0,cx=0,pax=0,kg=0,rev=0,cost=0;for(const k in O.led){const L=O.led[k],p=pnl(L);fl+=L.fl;cx+=L.cx;pax+=L.pax;kg+=L.kg||0;rev+=p.rev;cost+=p.cost}return{fl,cx,pax,kg,rev,cost,money:O.money}}
function offCheck(){if(SH.mode!=='own'||!O||!O.air||!O.air.n||(isMP()&&!MPX.ok))return false;const id=O.mpAid||'local',all=ld(SEEN)||{},s=all[id],t=now(),c=ownTot();let ch=false;
 if(s&&t-s.t>30*MIN&&!s.fly&&!O.active){OFFB={from:s.t,to:t,fl:c.fl-s.fl,cx:c.cx-s.cx,pax:c.pax-s.pax,kg:c.kg-s.kg,rev:c.rev-s.rev,cost:c.cost-s.cost,m0:s.money,m1:c.money,
  ev:O.feed.filter(f=>f.t>s.t&&f.t<=t&&!/ Pax|\d t |fällt aus/.test(f.txt)).slice(0,6).map(f=>f.txt)};ch=true}
 all[id]=Object.assign({t,fly:!!O.active},c);sv(SEEN,all);return ch}
const gapTxt=ms=>{const m=Math.round(ms/MIN),d=Math.floor(m/1440),h=Math.floor(m%1440/60),mi=m%60;return d?`${d} ${d>1?'Tage':'Tag'} ${h} h`:h?`${h} h ${mi} min`:`${mi} min`};
function offCard(){const b=OFFB;if(!b)return'';const res=b.rev-b.cost;return `<section class="card offb" style="margin-bottom:24px"><h3>Während du weg warst (${gapTxt(b.to-b.from)})</h3>
 <dl class="offg"><div><dt>Flüge</dt><dd>${b.fl}${b.cx?` <span class="small neg">(${b.cx} ausgefallen)</span>`:''}</dd></div><div><dt>Passagiere</dt><dd>${b.pax.toLocaleString('de-DE')}</dd></div>${b.kg?`<div><dt>Fracht</dt><dd>${(b.kg/1000).toLocaleString('de-DE',{maximumFractionDigits:1})} t</dd></div>`:''}
 <div><dt>Einnahmen</dt><dd>${eur(b.rev)}</dd></div><div><dt>Kosten</dt><dd>−${eur(b.cost)}</dd></div><div><dt>Ergebnis</dt><dd class="${res<0?'neg':'pos'}">${res>=0?'+':''}${eur(res)}</dd></div><div><dt>Kontostand</dt><dd>${eur(b.m0)} → <b>${eur(b.m1)}</b></dd></div></dl>
 ${b.ev.length?`<p class="small" style="margin:10px 0 0"><b>Außerdem:</b><br>${b.ev.map(esc).join('<br>')}</p>`:''}<div class="btns" style="margin:12px 0 0"><button data-a="offok">Alles klar</button></div></section>`}
