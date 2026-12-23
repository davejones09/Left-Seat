/* Left Seat – Airline-Karriere: Firmenflotte, Dienstplan, Tauschbörse, Gehalt (Echtzeit) */
const ARK=[['Kapitän',0,1],['Senior-Kapitän',1500,1.12],['Line Training Captain',4000,1.25],['Flottenchef',8000,1.4],['Chefpilot',14000,1.6]];
const ALH={R:42,N:55,W:72},ALS={R:6200,N:7600,W:9800},TURN={R:30,N:45,W:90},GN={R:'Regional',N:'Kurz- & Mittelstrecke',W:'Langstrecke'};
const KIND={kurz:'Umlauf',nacht:'Nightstop',lang:'Langstrecke',res:'Reserve',frei:'Frei',fracht:'Fracht',ueber:'Überführung'};
const EVS=[['Flugzeug kommt verspätet aus dem Vorumlauf',25],['MEL: APU inoperativ, Bodenstrom (GPU) und Druckluft anfordern',0],['Gewitter am Zielflughafen erwartet, 500 kg Extra-Fuel einplanen',0],
['Volle Kabine: Fußballfans an Bord',0],['Kollege fliegt als Deadhead im Cockpit-Jumpseat mit',0],['Slot-Verzögerung durch ATC',20],['Rollstuhlpassagiere an Bord, Boarding dauert länger',10],['Starker Seitenwind am Ziel angesagt',0]];
function aFresh(){return{pilot:'',air:{n:'',icao:'',cs:''},hub:'EDDF',fleet:[],prefs:{avoidLong:false,short:false,time:'egal'},loc:'EDDF',money:0,rep:60,xp:0,log:[],pr:[],pool:{day:'',list:[]},swaps:{m:'',n:0},active:null,last:null,tab:'roster',seq:1,sal:{m:'',slips:[]},months:{},seed:ri(0,6),sel:null,note:null}}
const deUm=s=>s.replace(/Ä/g,'AE').replace(/Ö/g,'OE').replace(/Ü/g,'UE').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
function rndAirline(){const a=pick(AL_A),b=pick(AL_B),glue=['Flug','Jet','Sky','Wings'].includes(b)&&Math.random()<.5;const n=glue?a+b.toLowerCase():a+' '+b;
 const up=deUm(a).toUpperCase().replace(/[^A-Z]/g,''),cons=up.slice(1).replace(/[AEIOU]/g,'')||up.slice(1);const icao=(up[0]+(cons[0]||'X')+String.fromCharCode(65+ri(0,25))).slice(0,3);
 const cs=Math.random()<.6?up:up+(['LINE','JET','BIRD','STAR'][ri(0,3)]);return{n,icao,cs}}
const aRank=()=>{let r=0;ARK.forEach((k,i)=>{if(AL.xp>=k[1])r=i});return r};
const fleetAc=()=>AL.fleet.map(fe=>{const a=getAc(fe.key);return a?Object.assign(a,{reg:fe.reg,sbid:fe.sbid||''}):null}).filter(Boolean);
const acByKey=k=>fleetAc().find(a=>a.key===k)||getAc(k);
const mainGroup=()=>{const g=fleetAc().map(a=>alGroup(a.cls));return g.includes('W')?'W':g.includes('N')?'N':'R'};
const swapLimit=()=>6+(AL.rep>=70?2:0);
const swapsLeft=()=>{const m=monthKey(now());if(AL.swaps.m!==m)AL.swaps={m,n:0};return swapLimit()-AL.swaps.n};
const covered=k=>AL.pr.find(p=>p.days.includes(k));
const isOffDay=k=>(Math.floor(keyMs(k,12)/DAY)+AL.seed)%7>=5;
const duty=p=>p.kind!=='frei'&&p.kind!=='res';
const prevEnd=(ms,ex)=>AL.pr.filter(p=>duty(p)&&p.rep<ms&&!(ex||[]).includes(p)).reduce((m,p)=>Math.max(m,p.end),0);
const nextRep=(ms,ex)=>AL.pr.filter(p=>duty(p)&&p.rep>ms&&!(ex||[]).includes(p)).reduce((m,p)=>Math.min(m,p.rep),Infinity);
const conflicts=p=>AL.pr.filter(x=>duty(x)&&x.days.some(d=>p.days.includes(d)));
function pickDest(ac,from,minD,maxD,minSz,ex){const c=APL.filter(a=>a.i!==from.i&&!(ex||[]).includes(a.i)&&a.rwy>=ac.rwy&&a.sz>=minSz).map(a=>({a,d:dist(from,a)})).filter(x=>x.d>=minD&&x.d<=Math.min(maxD,ac.range*.9));
 return c.length?wpick(c,x=>x.a.sz**1.6).a:null}
function rndEv(){if(Math.random()>.28)return null;const e=pick(EVS);return{t:e[0],dl:e[1]}}
function mkSec(ac,f,t,dep,fn){const d=Math.round(dist(A[f],A[t])),bm=bmFT(f,t,ac.kt),fr=isFr(ac);return{fn,f,t,d,dep,arr:dep+bm*MIN,bm,ak:ac.key,reg:ac.reg,pax:fr?0:Math.min(ac.pax,Math.round(ac.pax*(.62+Math.random()*.36)*(WDF[lp(dep).wd]||1))),kg:fr?Math.round(plOf(ac)*(.55+Math.random()*.43)/100)*100:0,cg:fr?cgPick():null,st:'plan',ev:rndEv()}}
function pickCDest(ac,from,minD,maxD,minSz,ex){const c=APL.filter(a=>a.i!==from.i&&!(ex||[]).includes(a.i)&&a.rwy>=ac.rwy&&a.sz>=minSz).map(a=>({a,d:dist(from,a)})).filter(x=>x.d>=minD&&x.d<=Math.min(maxD,ac.range*.9));return c.length?wpick(c,x=>x.a.sz*(isCargoHub(x.a)?5:1)).a:null}
function bCargo(k,earliest){const fl=fleetAc().filter(isFr);if(!fl.length)return null;const ac=pick(fl),g=alGroup(ac.cls),hub=A[AL.hub];
 if(g==='W'){const rep=r5(Math.max(keyMs(k,ri(19,22),pick([0,20,40])),earliest));if(dayKey(rep)!==k)return null;const a=pickCDest(ac,hub,1800,9000,2);if(!a)return null;const s1=chain(ac,[hub.i,a.i],rep+75*MIN)[0];if(s1.arr+30*MIN-rep>17*HR)return null;
  const s2=chain(ac,[a.i,hub.i],r5(s1.arr+ri(20,36)*HR))[0];s2.fn=String(+s1.fn+1);const days=[];for(let d=k;d<=dayKey(s2.arr);d=addDays(d,1))days.push(d);return{id:'P'+AL.seq++,kind:'fracht',days,rep,end:s2.arr+30*MIN,secs:[s1,s2],lay:a.i}}
 const rep=r5(Math.max(keyMs(k,ri(21,22),pick([0,15,30,45])),earliest));if(dayKey(rep)!==k)return null;const a1=pickCDest(ac,hub,150,g==='R'?700:1300,1);if(!a1)return null;let route=[hub.i,a1.i,hub.i];
 if(Math.random()<.5){const a2=pickCDest(ac,a1,150,700,1,[hub.i]);if(a2&&dist(a2,hub)<=ac.range*.9)route=[hub.i,a1.i,a2.i,hub.i]}
 for(let t=0;t<2;t++){const secs=chain(ac,route,rep+60*MIN),end=secs[secs.length-1].arr+30*MIN;if(end-rep<=maxFDP(rep,secs.length,cap()))return{id:'P'+AL.seq++,kind:'fracht',days:[...new Set([k,dayKey(end)])],rep,end,secs};route=[hub.i,a1.i,hub.i]}return null}
function bFerry(k,earliest){const fl=fleetAc();if(!fl.length)return null;const ac=pick(fl),hub=A[AL.hub],mro=AL.hub==='EDDH'?'EINN':'EDDH';if(dist(hub,A[mro])>ac.range*.9)return null;const rep=r5(Math.max(keyMs(k,ri(8,13),pick([0,30])),earliest));if(dayKey(rep)!==k)return null;
 const s=chain(ac,[hub.i,mro],rep+60*MIN)[0];s.pax=0;s.kg=0;s.cg=null;s.ev={t:'Überführung zur Wartung nach '+MRO[mro]+', ohne Passagiere. Rückreise als Passagier.',dl:0};return{id:'P'+AL.seq++,kind:'ueber',days:[k],rep,end:s.arr+30*MIN,secs:[s]}}
const fnNo=g=>String(g==='W'?ri(400,899):g==='N'?ri(1000,4999):ri(5000,7999));
function chain(ac,route,dep0){const g=alGroup(ac.cls),base=+fnNo(g);const s=[];let dep=dep0;for(let i=0;i<route.length-1;i++){const x=mkSec(ac,route[i],route[i+1],dep,String(base+i));s.push(x);dep=x.arr+TURN[g]*MIN}return s}
function repTime(k,kind){const t=AL.prefs.time;let h;if(kind==='lang')h=ri(8,12);else if(kind==='nacht')h=ri(13,16);else h=t==='früh'?ri(5,7):t==='spät'?ri(12,15):(Math.random()<.5?ri(5,7):ri(12,15));return keyMs(k,h,pick([0,10,20,30,40,50]))}
const cap=()=>AL.prefs.short?10:null;
function bShort(k,earliest){const fl=fleetAc().filter(a=>!isFr(a));if(!fl.length)return null;const nonW=fl.filter(a=>alGroup(a.cls)!=='W'),ac=pick(nonW.length?nonW:fl),g=alGroup(ac.cls),hub=A[AL.hub];
 let rep=Math.max(repTime(k,'kurz'),earliest);if(dayKey(rep)!==k||lp(rep).h>=17)return null;rep=r5(rep);
 const rng=g==='R'?[120,750]:g==='N'?[250,1500]:[700,2200];const a1=pickDest(ac,hub,rng[0],rng[1],1);if(!a1)return null;
 const four=g!=='W'&&dist(hub,a1)<550&&Math.random()<.55;let route=[hub.i,a1.i,hub.i];
 if(four){const a2=pickDest(ac,hub,rng[0],600,1,[a1.i]);if(a2)route=[hub.i,a1.i,hub.i,a2.i,hub.i]}
 for(let tries=0;tries<2;tries++){const secs=chain(ac,route,rep+60*MIN),end=secs[secs.length-1].arr+30*MIN;
  if(end-rep<=maxFDP(rep,secs.length,cap()))return{id:'P'+AL.seq++,kind:'kurz',days:[k],rep,end,secs};route=[hub.i,a1.i,hub.i]}return null}
function bNight(k,earliest){const fl=fleetAc().filter(a=>alGroup(a.cls)!=='W'&&!isFr(a));if(!fl.length)return null;const ac=pick(fl),hub=A[AL.hub],k2=addDays(k,1);
 let rep=r5(Math.max(repTime(k,'nacht'),earliest));if(dayKey(rep)!==k)return null;const a=pickDest(ac,hub,300,1500,2);if(!a)return null;
 const s1=chain(ac,[hub.i,a.i],rep+60*MIN)[0];const rep2=r5(Math.max(keyMs(k2,ri(6,9),pick([0,15,30,45])),s1.arr+12.5*HR));const s2=chain(ac,[a.i,hub.i],rep2+60*MIN)[0];
 if(s1.arr+30*MIN-rep>maxFDP(rep,1,cap()))return null;const days=[...new Set([k,dayKey(s2.arr)])];return{id:'P'+AL.seq++,kind:'nacht',days,rep,end:s2.arr+30*MIN,secs:[s1,s2],lay:a.i}}
function bLong(k,earliest){if(AL.prefs.avoidLong)return null;const fl=fleetAc().filter(a=>alGroup(a.cls)==='W'&&!isFr(a));if(!fl.length)return null;const ac=pick(fl),hub=A[AL.hub];
 let rep=r5(Math.max(repTime(k,'lang'),earliest));if(dayKey(rep)!==k)return null;const a=pickDest(ac,hub,2500,9000,3);if(!a)return null;
 const s1=chain(ac,[hub.i,a.i],rep+75*MIN)[0];if(s1.arr+30*MIN-rep>17*HR)return null;const s2=chain(ac,[a.i,hub.i],r5(s1.arr+ri(24,44)*HR))[0];s2.fn=String(+s1.fn+1);
 const days=[];for(let d=k;d<=dayKey(s2.arr);d=addDays(d,1))days.push(d);return{id:'P'+AL.seq++,kind:'lang',days,rep,end:s2.arr+30*MIN,secs:[s1,s2],lay:a.i}}
function bRes(k){return{id:'P'+AL.seq++,kind:'res',days:[k],rep:keyMs(k,6),end:keyMs(k,18),secs:[],rolled:false}}
const bFree=k=>({id:'P'+AL.seq++,kind:'frei',days:[k],rep:keyMs(k,0),end:keyMs(k,0),secs:[]});
function genRoster(){const today=dayKey(now());let ch=false;
 for(let i=0;i<8;i++){const k=addDays(today,i);if(covered(k))continue;ch=true;
  if(isOffDay(k)){AL.pr.push(bFree(k));continue}
  const earliest=Math.max(now()+90*MIN,prevEnd(keyMs(k,23,59))+12*HR);const r=Math.random(),k1=addDays(k,1),k2=addDays(k,2);let p=null;
  const fr=fleetAc().some(isFr),ofr=fr&&!fleetAc().some(a=>!isFr(a));
  if(fr&&(ofr||r<.3))p=bCargo(k,earliest);if(!p&&r>.95)p=bFerry(k,earliest);
  if(!p&&!ofr&&r<.2&&!covered(k1)&&!covered(k2))p=bLong(k,earliest);
  if(!p&&!ofr&&r<.5&&!covered(k1)&&!isOffDay(k1))p=bNight(k,earliest);
  if(!p&&r>.9)p=bRes(k);if(!p&&!ofr)p=bShort(k,earliest);if(!p)p=(ofr?bCargo:bShort)(k,earliest);
  if(p&&!cfOk(p)){p=null;for(let t=0;t<5&&!p;t++){const q=(ofr?bCargo:bShort)(k,earliest);if(cfOk(q))p=q}if(!p)p=bRes(k)}
  if(p&&p.days.some(d=>d!==k&&covered(d)))p=null;AL.pr.push(p||bFree(k))}
 const cut=now()-3*DAY;AL.pr=AL.pr.filter(p=>p.end>cut||p.secs.some(s=>s.st==='act'));AL.pr.sort((a,b)=>a.rep-b.rep);return ch}
function genPool(){const today=dayKey(now());if(AL.pool.day===today&&AL.pool.list.length)return;const list=[];
 for(let n=0;n<10&&list.length<4;n++){const k=addDays(today,ri(1,7)),r=Math.random();const fr=fleetAc().some(isFr),ofr=fr&&!fleetAc().some(a=>!isFr(a));let p=(fr&&(ofr||r<.35))?bCargo(k,now()+2*HR):r<.3?bLong(k,now()+2*HR):r<.55?bNight(k,now()+2*HR):bShort(k,now()+2*HR);if(cfOk(p))list.push(p)}AL.pool={day:today,list}}
function takeCheck(p){const cs=conflicts(p);if(cs.some(started))return'Kollidiert mit einem Dienst, der schon läuft.';if(cs.length&&swapsLeft()<=0)return'Diesen Monat sind keine Tausche mehr frei.';
 if(prevEnd(p.rep,cs)+12*HR>p.rep)return'Zu wenig Ruhezeit nach deinem vorherigen Dienst.';if(p.end+12*HR>nextRep(p.end,cs))return'Zu wenig Ruhezeit vor deinem nächsten Dienst.';if(p.rep<now()+HR)return'Dieser Dienst beginnt zu bald.';return null}
function aTake(id){const p=AL.pool.list.find(x=>x.id===id);if(!p)return;const err=takeCheck(p);if(err)return toast(err);const cs=conflicts(p);if(cs.length)AL.swaps.n++;
 const freed=[...new Set(cs.flatMap(x=>x.days))].filter(d=>!p.days.includes(d));
 AL.pr=AL.pr.filter(x=>!cs.includes(x)&&!(!duty(x)&&x.days.some(d=>p.days.includes(d))));freed.forEach(d=>AL.pr.push(bFree(d)));AL.pr.push(p);AL.pr.sort((a,b)=>a.rep-b.rep);
 AL.pool.list=AL.pool.list.filter(x=>x!==p);saveAll();render();toast(cs.length?`Getauscht. Noch ${swapsLeft()} Tausche diesen Monat.`:'Dienst übernommen.')}
const started=p=>p.secs.some(s=>s.st!=='plan')||p.rep<=now();
function aGive(id){const p=AL.pr.find(x=>x.id===id);if(!p||started(p))return;if(swapsLeft()<=0)return toast('Diesen Monat sind keine Tausche mehr frei.');
 AL.swaps.n++;AL.pr=AL.pr.filter(x=>x!==p);p.days.forEach(d=>AL.pr.push(bFree(d)));AL.pr.sort((a,b)=>a.rep-b.rep);saveAll();render();toast(`Dienst abgegeben. Noch ${swapsLeft()} Tausche diesen Monat.`)}
function aReplan(){const t=now()+2*HR;AL.pr=AL.pr.filter(p=>p.kind==='frei'?keyMs(p.days[0],23,59)<now():started(p)||p.rep<t);genRoster();AL.pool={day:'',list:[]};genPool();saveAll();render();toast('Kommende Dienste neu geplant.')}
const edep=s=>s.edep||s.dep;
function startable(p,i){const s=p.secs[i];return s.st==='plan'&&!AL.active&&p.secs.slice(0,i).every(x=>x.st!=='plan'&&x.st!=='act')&&AL.loc===s.f&&now()>=edep(s)-3*HR}
function aTick(){let ch=false;const t=now();const m=monthKey(t);
 if(AL.sal.m!==m){if(AL.sal.m&&AL.months[AL.sal.m]&&AL.months[AL.sal.m].fl>0){const amt=Math.round(ALS[mainGroup()]*ARK[aRank()][2]);AL.money+=amt;AL.sal.slips.unshift({m:AL.sal.m,amt,fl:AL.months[AL.sal.m].fl,bh:AL.months[AL.sal.m].bh});AL.note=`Gehalt für ${fMonth(AL.sal.m)} überwiesen: ${eur(amt)}.`}AL.sal.m=m;ch=true}
 if(!AL.active)for(const p of AL.pr)for(const s of p.secs)if(s.st==='plan'&&t>edep(s)+60*MIN){s.st='miss';AL.loc=p.kind==='ueber'?AL.hub:s.t;ch=true}
 for(const p of AL.pr)if(p.kind==='res'&&!p.rolled&&t>=p.rep&&t<p.end){p.rolled=true;ch=true;if(Math.random()<.5){const q=bShort(p.days[0],r5(t+2*HR));if(q&&takeOk(q,p)){Object.assign(p,q,{id:p.id,kind:'kurz',callout:1});AL.note=`Callout aus der Reserve! Dienstbeginn ${fH(p.rep)}, Flug ${AL.air.icao}${p.secs[0].fn} nach ${A[p.secs[0].t].c}. Annehmen musst du nichts, verfällt sonst einfach.`}}}
 if(genRoster())ch=true;const pd=AL.pool.day;genPool();if(AL.pool.day!==pd)ch=true;return ch}
function takeOk(q){return prevEnd(q.rep)+12*HR<=q.rep&&q.end+12*HR<=nextRep(q.end)}
function curSec(){if(!AL.active)return null;const p=AL.pr.find(x=>x.id===AL.active.pid);return p?{p,s:p.secs[AL.active.i],i:AL.active.i}:null}
function aStart(pid,i){const p=AL.pr.find(x=>x.id===pid);if(!p||!startable(p,+i))return toast('Dieser Flug kann gerade nicht begonnen werden.');const s=p.secs[+i];s.st='act';s.ph='plan';AL.active={pid,i:+i};AL.last=null;AL.tab='flight';saveAll();render();scrollTo(0,0)}
function aAbort(){const c=curSec();if(!c)return;if(c.s.ph==='plan'){c.s.st='plan';delete c.s.ph}else{c.s.st='miss';AL.loc=c.s.t}AL.active=null;saveAll();render()}
function aComplete(inp){const c=curSec();if(!c)return;const {p,s,i}=c,ac=acByKey(s.ak)||fleetAc()[0],g=alGroup(ac.cls),r0=aRank(),items=[];let sc=100;const add=(t,v)=>{items.push([t,v]);sc+=v};
 const cgx=s.cg?CG[s.cg]:null;landItems(inp.fpm,add,cgx&&cgx.land);const shift=edep(s)-s.dep,sArr=s.arr+shift,arrDl=Math.round((s.on-sArr)/MIN);
 if(arrDl<=15)add(`Pünktlich angekommen (${arrDl<=0?'vor Plan':'+'+arrDl+' min'})`,2);else add(`Ankunft +${arrDl} min`,Math.round((arrDl>60?-20:-8)*(cgx?cgx.pun:1)));
 if(inp.fuel>0){const plan=ac.burn*s.bm/60,r=inp.fuel/plan;if(r<.97)add('Sparsamer Kraftstoffverbrauch',3);else if(r>1.1)add('Kraftstoffverbrauch deutlich über Plan',-5)}
 if((inp.block-s.bm)/s.bm>.2)add('Blockzeit deutlich über Planung',-6);extraItems(inp,add,false);sc=clamp(Math.round(sc),0,100);
 const bh=inp.block/60,mult=ARK[aRank()][2],h=lp(s.off||now()).h,night=h>=22||h<6;
 const base=Math.round(ALH[g]*bh*mult),nz=night?Math.round(base*.25):0,perf=Math.round(sc/100*45),nx=p.secs[i+1],lay=nx&&nx.dep-s.on>8*HR&&s.t!==AL.hub,sp=25+(lay?85:0),dg=s.cg==='DG'?60:0,total=base+nz+perf+sp+dg+(p.callout&&i===0?100:0);
 const rep=Math.round((sc-60)/10),xp=Math.round(bh*25+sc*.6);AL.money+=total;AL.rep=clamp(AL.rep+rep,0,100);AL.xp+=xp;
 const mk=monthKey(now());const M=AL.months[mk]||(AL.months[mk]={fl:0,bh:0,otp:0});M.fl++;M.bh+=bh;if(arrDl<=15)M.otp++;
 s.st='done';delete s.ph;s.sc=sc;s.pay=total;s.arrDl=arrDl;AL.loc=p.kind==='ueber'?AL.hub:s.t;if(nx)nx.edep=Math.max(nx.dep,s.on+TURN[g]*MIN+((nx.ev&&nx.ev.dl)||0)*MIN);
 AL.log.unshift({at:s.off||now(),fn:AL.air.icao+s.fn,f:s.f,t:s.t,ac:acName(ac)+' · '+s.reg,c:KIND[p.kind],bm:inp.block,fpm:inp.fpm,sc,pay:total,otp:arrDl<=15});
 const msgs=[];const r1=aRank();if(r1>r0)msgs.push(`Beförderung! Du bist jetzt ${ARK[r1][0]}.`);if(nx)msgs.push(`Nächster Flug: ${AL.air.icao}${nx.fn} nach ${A[nx.t].c}, Abflug ${fH(edep(nx))}.`);if(lay)msgs.push(`Layover in ${A[s.t].c}. Gute Erholung!`);if(p.kind==='ueber')msgs.push(`Flugzeug in ${A[s.t].c} an die Wartung übergeben. Du reist als Passagier zurück nach ${A[AL.hub].c}.`);
 AL.last={s,sc,items,rows:[['Flugstundenzulage',base],...(nz?[['Nachtzuschlag',nz]]:[]),['Leistungsprämie',perf],['Spesen',sp],...(dg?[['Gefahrgutzulage',60]]:[]),...(p.callout&&i===0?[['Callout-Bonus',100]]:[])],total,rep,xp,msgs};
 AL.active=null;saveAll();render();scrollTo(0,0)}

/* ---------- Ansichten ---------- */
function nextDuty(){const t=now();return AL.pr.find(p=>p.kind!=='frei'&&p.kind!=='res'&&p.end>t&&p.secs.some(s=>s.st==='plan'||s.st==='act'))}
function aDutyTxt(){const t=now(),c=curSec();if(c)return c.s.ph==='air'?'Im Flug':'Im Dienst';const n=nextDuty();if(!n)return'Frei';return n.rep<=t?'Im Dienst':'Nächster Dienst '+fT(n.rep)}
function otp(){const l=AL.log.slice(0,30);return l.length?Math.round(l.filter(x=>x.otp).length/l.length*100)+' %':'–'}
function aTop(){const r=aRank(),rk=ARK[r],nx=ARK[r+1],h=A[AL.loc];
 return headHTML({op:`${esc(AL.air.n)} · ${esc(AL.air.icao)} · „${esc(AL.air.cs)}“ · Basis ${AL.hub}`,pilot:AL.pilot,rank:rk[0],pr:nx?(AL.xp-rk[1])/(nx[1]-rk[1])*100:100,xpTxt:nx?`${AL.xp} / ${nx[1]} XP`:`${AL.xp} XP · höchster Rang`,
 stats:[['Konto',eur(AL.money)],['OTP',otp()],['Standort',`${h.i} <small>${esc(h.c)}</small>`],['Zeit',clockHTML(),'clk'],['Dienst',`<small style="font-size:16px;opacity:1">${aDutyTxt()}</small>`,'duty']]})
 +navHTML([['roster','Dienstplan'],['flight',AL.active?'Aktiver Flug ●':'Flug'],['swap','Tauschbörse'],['log','Logbuch'],['career','Karriere'],['company','Firma']],AL.tab,['roster','flight','swap','log'])}
function secRow(p,s,i){const ac=acByKey(s.ak),dl=edep(s)-s.dep;const st={plan:'',act:'<b class="pos">läuft</b>',done:`<b class="pos">✓ ${s.sc}</b>`,miss:'<span class="small">verfallen</span>'}[s.st];
 return `<tr><td><b>${esc(AL.air.icao)}${s.fn}</b></td><td><b>${s.f} → ${s.t}</b><br><span class="small">${esc(A[s.t].c)}</span></td><td class="num">${fH(s.dep)}–${fH(s.arr)}${dl>0?`<br><span class="small neg">neu ${fH(edep(s))}</span>`:''}<br><span class="small">${fZ(s.dep)}</span></td>
 <td>${ac?esc(ac.icao):'?'} · ${esc(s.reg)}<br><span class="small">${s.kg?cgLine(s.kg,s.cg):s.pax+' Pax'} · ${dur(s.bm)}</span></td><td>${st}${startable(p,i)?`<button class="pri" data-a="astart" data-id="${p.id}|${i}">Briefing</button>`:''}</td></tr>${s.ev&&s.st==='plan'?`<tr class="evr"><td colspan="5"><span class="small">Dispatch: ${esc(s.ev.t)}</span></td></tr>`:''}`}
function pairCard(p){const sel=AL.sel===p.id,done=p.secs.length&&p.secs.every(s=>s.st!=='plan'&&s.st!=='act');
 if(p.kind==='frei')return `<div class="pair free"><span class="bd b-ferry">Frei</span></div>`;
 if(p.kind==='res')return `<div class="pair"><span class="bd">Reserve</span> <span class="small">Bereitschaft ${fH(p.rep)}–${fH(p.end)} · ein Callout ist möglich${p.rolled?' · ruhig geblieben':''}</span></div>`;
 return `<article class="pair${sel?' on':''}" data-a="psel" data-id="${p.id}"><div class="oh"><span class="bd ${p.kind==='lang'?'b-tour':p.kind==='fracht'?'b-cargo':p.callout?'b-med':''}">${p.callout?'Callout':KIND[p.kind]}</span>
 <span class="small">Dienstbeginn ${fT(p.rep)} · Ende ${fT(p.end)}${p.lay?` · Layover ${esc(A[p.lay].c)}`:''}</span></div>
 <div class="scroll"><table class="stack sec"><thead><tr><th>Flug</th><th>Strecke</th><th class="num">Zeit</th><th>Flugzeug</th><th>Status</th></tr></thead><tbody>${p.secs.map((s,i)=>secRow(p,s,i)).join('')}</tbody></table></div>
 ${!started(p)&&!done?`<div class="btns" style="margin-top:8px"><button data-a="agive" data-id="${p.id}"${swapsLeft()>0?'':' disabled'}>Dienst abgeben</button></div>`:''}</article>`}
function aRoster(){const today=dayKey(now()),days=[];for(let i=-1;i<8;i++)days.push(addDays(today,i));
 const vis=AL.pr.filter(p=>p.days.some(d=>days.includes(d)));let sp=AL.pr.find(p=>p.id===AL.sel&&p.secs.length);if(!sp){sp=nextDuty();AL.sel=sp?sp.id:null}
 const r=sp?sp.secs.map(s=>({a:A[s.f],b:A[s.t],hi:1})):[],mk=sp?[...new Set(sp.secs.flatMap(s=>[s.f,s.t]))].map(i=>({a:A[i],label:i+' · '+A[i].c,bold:i===AL.loc,cls:i===AL.loc?'here':''})):[{a:A[AL.loc],cls:'here',label:AL.loc,bold:1}];
 mapQueue({key:'air-'+(sp?sp.id:'x'),routes:r,marks:mk});
 const seen=new Set();
 return `${AL.note?`<p class="notice">${esc(AL.note)} <button data-a="anote">OK</button></p>`:''}<div class="boardg"><section class="mapc">${mapHTML(sp?`<div class="sel"><b>${esc(KIND[sp.kind])}</b><span>${sp.secs.map(s=>s.f).concat(sp.secs[sp.secs.length-1].t).join(' → ')}</span><span>${fT(sp.rep)}</span></div>`:'')}
 <p class="small" style="margin-top:12px">Tausche diesen Monat: noch ${swapsLeft()} von ${swapLimit()}. Verpasste Flüge verfallen ohne Folgen, du reist dann als Passagier mit.</p></section>
 <section><h2>Dienstplan</h2>${days.map(d=>{const ps=vis.filter(p=>p.days.includes(d));const items=ps.map(p=>{if(seen.has(p.id)&&p.kind!=='frei')return `<div class="pair free"><span class="small">↳ ${KIND[p.kind]} läuft weiter${p.lay&&d!==p.days[p.days.length-1]?' · Layover '+esc(A[p.lay].c):''}</span></div>`;seen.add(p.id);return pairCard(p)}).join('');
  if(!ps.length&&d<today)return'';return `<div class="day${d===today?' today':''}"><h3>${fDay(d)}${d===today?' · heute':''}</h3>${items||'<div class="pair free"><span class="small">Noch nicht geplant</span></div>'}</div>`}).join('')}</section></div>`}
function aFlight(){const c=curSec();if(!c){const n=nextDuty();return AL.last?aResult():`<p class="empty">Kein aktiver Flug.${n?` Dein nächster Dienst beginnt ${fT(n.rep)}. Das Briefing öffnest du im Dienstplan.`:''}</p>`}
 const {p,s}=c,ac=acByKey(s.ak),f=A[s.f],t=A[s.t],fl=cruiseFL(s.d,ac,s.f,s.t,hsh(String(s.fn)+s.f+s.t+s.dep)),trip=ac.burn*s.bm/60,fuel=Math.round((trip+ac.burn*.75+ac.burn*.25+200)/100)*100+(s.ev&&/Extra-Fuel/.test(s.ev.t)?500:0),alt=altnFor(t,ac.rwy),dp=edep(s);
 const sb=sbLink({airline:AL.air.icao,fltnum:s.fn,type:ac.sbid||ac.sb,orig:s.f,dest:s.t,dep:dp,bm:s.bm,reg:s.reg,pax:s.pax,kg:s.kg,fl,altn:alt?alt.a.i:'',cpt:AL.pilot});
 const plan=`${AL.air.icao}${s.fn} · Rufzeichen ${AL.air.cs} ${s.fn}\n${s.f} → ${s.t} (${f.c} → ${t.c})\n${acName(ac)} · ${s.reg}\nAbflug: ${fT(dp)} (${fZ(dp)}) · Ankunft plan: ${fH(s.arr+(dp-s.dep))}\nDistanz: ${s.d} nm · Block: ${hm(s.bm)} h · ${flTxt(fl)}\nBlock Fuel ca. ${fuel} kg · Trip ca. ${Math.round(trip)} kg\nAusweich: ${alt?alt.a.i:'–'}\n${s.kg?'Fracht: '+cgLine(s.kg,s.cg):'Pax: '+s.pax}${s.ev?'\nDispatch: '+s.ev.t:''}`;
 mapQueue({key:'airfl-'+p.id+s.fn,routes:[{a:f,b:t,hi:1}],marks:[{a:f,cls:'here',label:f.i,bold:1},{a:t,label:t.i+' · '+t.c,bold:1}]});
 return `<div class="fl"><section class="card"><span class="bd">${esc(KIND[p.kind])}</span>
 <div class="big-rt" style="margin:12px 0 4px">${f.i}<span class="ar"></span>${t.i}</div><p class="city" style="margin:0 0 16px">${esc(f.c)} → ${esc(t.c)}</p>
 <dl class="kv"><dt>Flug</dt><dd>${esc(AL.air.icao)}${s.fn} · „${esc(AL.air.cs)} ${s.fn}“</dd><dt>Flugzeug</dt><dd>${esc(acName(ac))} · ${esc(s.reg)}</dd><dt>Abflug</dt><dd>${fT(dp)} · ${fZ(dp)}${dp>s.dep?` <span class="neg">(+${Math.round((dp-s.dep)/MIN)} min)</span>`:''}</dd>
 <dt>Ankunft plan</dt><dd>${fH(s.arr+(dp-s.dep))}</dd><dt>Distanz</dt><dd>${s.d} nm</dd><dt>Blockzeit</dt><dd>${dur(s.bm)}</dd><dt>Reiseflughöhe</dt><dd>FL${fl}</dd>
 <dt>Block Fuel</dt><dd>ca. ${kg(fuel)} <span class="small">(Trip ${kg(trip)})</span></dd><dt>Ausweich</dt><dd>${alt?`${alt.a.i} · ${esc(alt.a.c)}`:'–'}</dd>${s.kg?`<dt>Fracht</dt><dd>${cgLine(s.kg,s.cg)} von ${(plOf(ac)/1000).toFixed(0)} t</dd><dt>Hinweis</dt><dd>${esc(CG[s.cg].note)}</dd>`:`<dt>Passagiere</dt><dd>${s.pax} von ${ac.pax}</dd>`}${s.ev?`<dt>Dispatch</dt><dd>${esc(s.ev.t)}</dd>`:''}</dl>
 <div class="btns"><button data-a="copy" data-id="plan">Flugplan kopieren</button><a class="btnl" href="${esc(sb)}" target="_blank" rel="noopener">Flugplan in SimBrief erstellen</a></div>${sbOptHTML()}<textarea id="plan" hidden readonly>${esc(plan)}</textarea></section>
 <section class="card"><h3>Ablauf</h3>${phaseBox(s,dp)}
 ${s.ph==='deb'?`<h3 style="margin-top:20px">Debriefing</h3>${debForm(Math.round((s.on-s.off)/MIN),0,1)}`:'<p class="small">Off-Block beim Zurückschieben, On-Block an der Parkposition. Pünktlichkeit und Blockzeit ergeben sich daraus.</p>'}
 <div class="btns"><button data-a="aabort">${s.ph==='plan'?'Briefing schließen':'Flug verwerfen'}</button></div><p class="small">Ohne Folgen. Verworfene Flüge zählen als Mitflug im Passagierraum.</p></section></div>${mapHTML()}`}
function aResult(){const L=AL.last;return resultHTML(L,`Gelandet in ${esc(A[L.s.t].c)} · ${AL.air.icao}${L.s.fn} ${L.s.f} → ${L.s.t}`,L.rows)}
function aSwap(){genPool();const left=swapsLeft();
 return `<h2>Tauschbörse</h2><p class="small" style="margin-top:-6px">Gib Dienste ab, die dir zu lang sind, und übernimm offene Dienste von Kollegen. Abgeben oder Tauschen kostet einen Tausch, noch ${left} von ${swapLimit()} diesen Monat. Übernehmen an freien Tagen ist gratis. Ab Ruf 70 gibt's zwei Tausche mehr.</p>
 ${AL.pool.list.length?AL.pool.list.map(p=>{const err=takeCheck(p),tot=p.secs.reduce((a,s)=>a+s.bm,0);return `<article class="pair"><div class="oh"><span class="bd ${p.kind==='lang'?'b-tour':''}">${KIND[p.kind]}</span><span class="small">${fT(p.rep)} bis ${fT(p.end)} · ${p.secs.length} Flüge · ${dur(tot)} Block</span></div>
 <div class="scroll"><table class="stack sec"><thead><tr><th>Flug</th><th>Strecke</th><th class="num">Zeit</th><th>Flugzeug</th><th></th></tr></thead><tbody>${p.secs.map(s=>{const ac=acByKey(s.ak);return `<tr><td>${esc(AL.air.icao)}${s.fn}</td><td><b>${s.f} → ${s.t}</b><br><span class="small">${esc(A[s.t].c)}</span></td><td class="num">${fT(s.dep)}</td><td>${ac?esc(ac.icao):''} · ${esc(s.reg)}${s.kg?'<br><span class="small">'+cgLine(s.kg,s.cg)+'</span>':''}</td><td></td></tr>`}).join('')}</tbody></table></div>
 <div class="of" style="margin-top:8px">${err?`<span class="lock">${esc(err)}</span>`:`<span class="small">${conflicts(p).length?'Ersetzt: '+conflicts(p).map(x=>KIND[x.kind]+' '+fDay(x.days[0])).join(', '):'Passt in freie Tage'}</span>`}<button class="pri" data-a="atake" data-id="${p.id}"${err?' disabled':''}>${conflicts(p).length?'Tauschen (1 Tausch)':'Übernehmen'}</button></div></article>`}).join(''):'<p class="empty">Gerade keine offenen Dienste. Morgen kommen neue rein.</p>'}`}
function aCareer(){const r=aRank(),g=mainGroup(),mk=monthKey(now()),M=AL.months[mk]||{fl:0,bh:0,otp:0};
 return `<div class="tot"><div><b>${eur(ALS[g]*ARK[r][2])}</b><span>Grundgehalt / Monat</span></div><div><b>${eur(ALH[g]*ARK[r][2])}</b><span>Zulage je Blockstunde</span></div><div><b>${M.fl}</b><span>Flüge im ${MON[+mk.slice(5)-1]}</span></div><div><b>${(M.bh||0).toLocaleString('de-DE',{maximumFractionDigits:1})} h</b><span>Blockzeit diesen Monat</span></div></div>
 <p class="small">Das Grundgehalt richtet sich nach dem größten Muster deiner Flotte (${GN[g]}) und kommt am Monatsanfang, wenn du im Vormonat mindestens einen Flug gemacht hast. Nachtflüge zwischen 22 und 6 Uhr bringen 25 % Zuschlag.</p>
 <h2 style="margin-top:28px">Karriereleiter</h2><div class="scroll"><table class="stack"><thead><tr><th>Rang</th><th class="num">Ab XP</th><th class="num">Gehaltsfaktor</th></tr></thead><tbody>
 ${ARK.map((k,i)=>`<tr${i===r?' class="cur"':''}><td><b>${k[0]}</b>${i===r?' · aktuell':''}</td><td class="num">${k[1].toLocaleString('de-DE')}</td><td class="num">× ${k[2].toLocaleString('de-DE')}</td></tr>`).join('')}</tbody></table></div>
 <h2 style="margin-top:28px">Gehaltsabrechnungen</h2>${AL.sal.slips.length?`<table><thead><tr><th>Monat</th><th class="num">Flüge</th><th class="num">Blockzeit</th><th class="num">Grundgehalt</th></tr></thead><tbody>${AL.sal.slips.map(x=>`<tr><td>${fMonth(x.m)}</td><td class="num">${x.fl}</td><td class="num">${(x.bh||0).toFixed(1)} h</td><td class="num">${eur(x.amt)}</td></tr>`).join('')}</tbody></table>`:'<p class="empty">Die erste Abrechnung kommt zum Monatsanfang.</p>'}`}
function airFields(v){return `<div class="g2"><label>Name der Airline<input name="an" id="an" value="${esc(v.n)}" required></label><label>ICAO-Kürzel (3 Buchstaben)<input name="ai" id="ai" maxlength="3" value="${esc(v.icao)}" required></label>
 <label>Rufzeichen<input name="ac2" id="acs" value="${esc(v.cs)}" required></label><div style="align-self:end"><button type="button" data-a="rndair">🎲 Neuer Zufallsname</button></div></div><p class="small">Zufallsnamen sind fiktiv. Ähnlichkeiten mit echten Airlines sind nicht ausgeschlossen, dann einfach neu würfeln.</p>`}
function fleetPick(sel){return `<fieldset><legend>Flugzeugtypen der Firma</legend><div class="g2">${allAc().filter(a=>a.seg!=='jet'||a.cls==='B').map(a=>`<label class="chk"><input type="checkbox" name="fl" value="${a.key}"${sel.includes(a.key)?' checked':''}>${esc(acName(a))} <span class="small">${CL[a.cls].n}</span></label>`).join('')}</div></fieldset>`}
function prefFields(p){return `<div class="g2"><label>Dienstbeginn bevorzugt<select name="pt">${['egal','früh','spät'].map(x=>`<option${p.time===x?' selected':''}>${x}</option>`).join('')}</select></label>
 <label class="chk"><input type="checkbox" name="psh"${p.short?' checked':''}>Lange Dienste vermeiden (max. 10 h)</label><label class="chk"><input type="checkbox" name="pal"${p.avoidLong?' checked':''}>Keine Langstrecke</label></div>`}
function aCompany(){const fl=fleetAc();return `<div class="fl"><section class="card"><h3>Airline</h3><form data-f="aair" style="display:grid;gap:14px">${airFields(AL.air)}
 <p class="small">Basis: <b>${AL.hub} · ${esc(A[AL.hub].c)}</b></p><h3 style="font-size:20px;margin:6px 0 0">Dienstplan-Wünsche</h3>${prefFields(AL.prefs)}<div><button class="pri">Speichern</button></div></form>
 <div class="btns"><button data-a="areplan">Kommende Dienste neu planen</button></div><p class="small">Neu planen ersetzt alle Dienste, die noch nicht begonnen haben. Zählt nicht als Tausch.</p></section>
 <section class="card"><h3>Firmenflotte</h3><form data-f="afleet" style="display:grid;gap:12px">${fl.map(a=>`<div class="g2 fe"><div><b>${esc(acName(a))}</b><br><span class="small">${CL[a.cls].n} · ${a.pax} Sitze · ${a.range} nm</span></div>
 <label>Registrierung<input name="reg_${a.key}" value="${esc(a.reg)}"></label><label>SimBrief-Airframe-ID<input name="sbid_${a.key}" value="${esc(a.sbid||'')}" placeholder="optional"></label><div style="align-self:end"><button type="button" data-a="adel" data-id="${a.key}"${fl.length<2?' disabled':''}>Entfernen</button></div></div>`).join('')}
 <div><button class="pri">Speichern</button></div></form>
 <form data-f="aadd" class="g2" style="margin-top:16px"><label>Typ hinzufügen<select name="k">${allAc().filter(a=>!AL.fleet.some(f=>f.key===a.key)&&(a.seg!=='jet'||a.cls==='B')).map(a=>`<option value="${a.key}">${esc(acName(a))} · ${CL[a.cls].n}</option>`).join('')}</select></label><div style="align-self:end"><button>Hinzufügen</button></div></form>
 <p class="small">Der Dienstplan teilt die Typen passend zur Strecke zu. Neue Typen wirken bei neu geplanten Diensten.</p></section></div>
 <section class="card" style="margin-top:24px"><h3>SimBrief-Daten der Flotte</h3>${fl.map((a,i)=>`<details><summary>${esc(acName(a))} · ${esc(a.reg)}</summary>${afBlock(a,`${AL.air.n} (${AL.air.icao})`,'af'+i)}</details>`).join('')}${SBHOW('dem jeweiligen Basismuster')}</section>
 ${vWorkshop()}${vSave()}`}
function aSetup(){const r=rndAirline();$('#app').innerHTML=`<header class="top hero"><div class="tin"><div class="who"><div class="op">Neue Karriere · Airline</div><h1>Left Seat</h1>
 <p>Du bist Kapitän bei einer fiktiven Airline. Du legst Flotte und Basis fest, der Dienstplan teilt dir in Echtzeit zu, wann und womit du fliegst.</p></div></div></header>
 <main class="band"><div class="wrap fl"><form data-f="astart" class="card" style="display:grid;gap:14px"><h3>Neue Airline-Karriere</h3>
 <label>Dein Name<input name="pilot" required value="${esc(J?J.pilot:'')}" autocomplete="name"></label>${airFields(r)}
 <label>Basis (Hub)<select name="hub">${apOpts('EDDF',a=>a.sz>=2)}</select></label>
 ${fleetPick(['p'+ACS.findIndex(a=>a.n==='E190'),'p'+ACS.findIndex(a=>a.n==='A320neo')])}
 <h3 style="font-size:20px;margin:0">Dienstplan-Wünsche</h3>${prefFields({time:'egal',short:false,avoidLong:false})}
 <div class="btns" style="margin:0"><button class="pri big">Karriere starten</button><button type="button" data-a="mode">Zurück</button></div></form>
 <section class="card"><h3>So läuft's</h3><dl class="kv"><dt>Dienstplan</dt><dd>Für die nächsten 8 Tage: Umläufe, Nightstops, Langstrecken mit Layover, Reserve und freie Tage. Flugzeugtyp und Kennzeichen teilt der Plan zu.</dd>
 <dt>Fracht</dt><dd>Nimmst du Frachter in die Flotte, bekommst du nächtliche Fracht-Umläufe und Langstrecken-Fracht mit Gefahrgut, Tieren, Pharma und mehr.</dd>
 <dt>Echtzeit</dt><dd>Flüge stehen zu echten Uhrzeiten im Plan. Ruhezeiten laufen echt ab. Verpasst du etwas, verfällt es ohne Folgen.</dd>
 <dt>Tauschen</dt><dd>Zu lange Dienste gibst du in der Tauschbörse ab und übernimmst offene Dienste von Kollegen.</dd>
 <dt>Geld</dt><dd>Monatliches Grundgehalt, Flugstundenzulage, Nachtzuschlag, Spesen und Leistungsprämie.</dd>
 <dt>Bewertung</dt><dd>Landung, Pünktlichkeit (OTP) und Kraftstoff. Daraus wachsen Ruf, Erfahrung und Rang.</dd></dl></section></div></main>`}
