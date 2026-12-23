/* Left Seat – Privatjet-Karriere (Echtzeit) */
const RK=[['Junior-Kapitän',0,1],['Kapitän',500,1.15],['Senior-Kapitän',1600,1.3],['Training Captain',3500,1.45],['Chefpilot',6500,1.6],['Head of Flight Operations',11000,1.8]];
const QL=[{id:'steep',n:'Steilanflug-Zulassung',d:'5,5°-Anflüge für London City und Lugano.',p:3500,r:0},
{id:'crm',n:'Kundenbetreuung & CRM',d:'+25 % Rufgewinn nach guten Flügen.',p:2500,r:0},
{id:'mtn',n:'Gebirgsflugplätze',d:'Einweisung für Samedan, Sion, Innsbruck, Chambéry, Lugano, Aspen, Vail und Queenstown.',p:4500,r:1},
{id:'ocean',n:'Ozean-Verfahren (NAT/PAC)',d:'Oceanic Clearance, HF/CPDLC, ETOPS-Planung: Flüge zwischen Amerika und dem Rest der Welt.',p:6000,r:2},
{id:'vvip',n:'VVIP-Protokoll',d:'Zugang zu Staatsgästen und Königshäusern, +20 % Trinkgeld.',p:9000,r:3}];
const QN={};QL.forEach(q=>QN[q.id]=q.n);
function jFresh(){return{pilot:'',op:'Hanisch Airways',icao:'HAN',ac:null,base:'EDDF',loc:'EDDF',money:0,rep:50,xp:0,quals:[],cl:{},offers:[],active:null,log:[],last:null,seq:1,sel:null,tab:'board',regs:{},dutyStart:null,lastEnd:null,sectors:0,note:null}}
function jMigrateV1(o){const j=Object.assign(jFresh(),{pilot:o.pilot,op:o.op||'Hanisch Airways',icao:o.icao||'HAN',base:o.base,loc:o.loc,money:o.money,rep:o.rep,xp:o.xp,quals:o.quals||[],cl:o.cl||{},regs:o.regs||{},seq:o.seq||1});
 const st=Date.UTC(2026,11,1,5,0);j.log=(o.log||[]).map(x=>Object.assign({},x,{at:st+x.at*MIN}));
 let ac=o.ac;if(ac){if(!ac.key){const i=ACS.findIndex(a=>ac.n.endsWith(a.n));if(i>=0)ac=Object.assign({},ACS[i],{key:'p'+i,reg:ac.reg,sbid:ac.sbid});else{const id=Date.now()%1e6;SH.my.push(Object.assign({},ac,{id,seg:'own'}));ac.key='m'+id}}if(!ac.reg)ac.reg=genReg(ac.mtow||9000)}
 j.ac=ac;return j}
const jRank=()=>{let r=0;RK.forEach((k,i)=>{if(J.xp>=k[1])r=i});return r};
const tierOk=t=>t===1||(t===2&&jRank()>=1)||(t===3&&jRank()>=3&&J.quals.includes('vvip'));
function missing(f,t){const m=new Set([...f.q,...t.q]);if(amer(f)!==amer(t))m.add('ocean');return[...m].filter(q=>!J.quals.includes(q))}
const okDest=(f,a)=>{const d=dist(f,a);return a.i!==f.i&&d>=60&&d<=J.ac.range*.9&&a.rwy>=J.ac.rwy};
const bsize=()=>J.rep<20?3:J.rep<40?4:J.rep>=80?7:6;
const jBm=(d,f,t)=>f&&t?bmFT(f,t,J.ac.kt):blockMin(d,J.ac.kt);
const jCap=()=>plOf(J.ac);
function mkOffer(c,f,t,type,tour,dep){if(c.k==='crg'){const cg=pick(c.cg),kg=Math.round(ri(c.kg[0],Math.min(c.kg[1],jCap()))/10)*10;return{id:J.seq++,fn:String(ri(100,989)),c:c.id,f,t,d:Math.round(dist(A[f],A[t])),pax:0,kg,cg,dep:dep??r5(now()+(c.urgent?ri(9,24):ri(9,132))*5*MIN),type:type==='charter'?'cargo':type,tour,note:CG[cg].note}}
 const pax=ri(c.p[0],Math.min(c.p[1],J.ac.pax));
 return{id:J.seq++,fn:String(ri(100,989)),c:c.id,f,t,d:Math.round(dist(A[f],A[t])),pax,dep:dep??r5(now()+(type==='med'?ri(9,18):ri(9,132))*5*MIN),type,tour,note:pick(N[c.k])}}
function genTour(c){const n=ri(3,5),legs=[J.loc];let cur=A[J.loc];
 for(let k=0;k<n;k++){const cand=APL.filter(a=>!legs.includes(a.i)&&a.sz>=2&&(a.tags.includes('city')||a.tags.includes('hub'))&&okDest(cur,a)&&!missing(cur,a).length).map(a=>({a,d:dist(cur,a)})).filter(x=>x.d>=120&&x.d<=1400);
  if(!cand.length)break;cand.sort((p,q)=>p.d-q.d);const x=pick(cand.slice(0,8));legs.push(x.a.i);cur=x.a}
 if(legs.length<3)return null;return mkOffer(c,legs[0],legs[1],'tour',{legs,i:0,sum:0})}
function genOffer(){const from=A[J.loc];const c=wpick(CU.filter(c=>tierOk(c.t)&&(c.k==='crg'?c.kg[0]<=jCap():c.p[0]<=J.ac.pax&&J.ac.pax>0)),c=>c.k==='med'?.35:c.k==='crg'?.45:1);if(!c)return null;
 if(c.tour&&Math.random()<.4){const o=genTour(c);if(o)return o}
 const cand=APL.filter(a=>okDest(from,a));if(!cand.length)return null;
 const a=wpick(cand,a=>(c.pref.some(t=>a.tags.includes(t))?3:1)*(missing(from,a).length?.3:1)*(c.far?Math.min(3,dist(from,a)/800):1)*(a.sz>=2?1.4:1)*(J.hot&&a.i===J.hot.ap?6:1));
 return mkOffer(c,from.i,a.i,c.k==='med'?'med':'charter',null)}
function jFill(){const t=now(),n0=J.offers.length;J.offers=J.offers.filter(o=>o.f===J.loc&&t<=o.dep+60*MIN);const ch=J.offers.length!==n0;let reg=J.offers.filter(o=>!o.ex).length,n=0,add=0;
 while(reg<bsize()&&n++<40){const o=genOffer();if(o&&o.type!=='med'&&cfSec({f:o.f,t:o.t,dep:o.dep,arr:o.dep+jBm(o.d,o.f,o.t)*MIN}))continue;if(o){J.offers.push(o);reg++;add++}}return ch||add>0}
function econ(o){const bm=jBm(o.d,o.f,o.t),bh=bm/60,cl=CL[J.ac.cls],m=RK[jRank()][2];
 if(o.type==='ferry'||o.type==='empty'){const v=Math.round(cl.rate*bh/10)*10;return{bm,value:v,base:Math.round(cl.h*bh*m*(o.type==='empty'?.75:.6))+(o.home?150:0),bonus:o.pax?Math.round(v*.012):0,tip:0}}
 const hf=J.hot&&o.t===J.hot.ap?1.2:1;
 const c=CX[o.c],value=Math.round(cl.rate*bh/10)*10,tf=[0,1,1.3,1.7][c.t];
 const cgf=o.cg?CG[o.cg].pay*(c.urgent?1.35:1):1;return{bm,value,base:Math.round((cl.h*bh*m+75)*hf),bonus:Math.round(hf*value*.015*tf*cgf*(o.type==='follow'?1.15:1)*(o.type==='med'?1.4:1)),tip:o.cg?0:Math.round([0,0,500,2000][c.t]*(J.quals.includes('vvip')?1.2:1))}}
function lockOf(o){const f=A[o.f],t=A[o.t];return[...missing(f,t).map(q=>QN[q]),...(o.d>J.ac.range*.9?['Reichweite']:[]),...(t.rwy<J.ac.rwy?['Piste zu kurz']:[]),...(o.pax>J.ac.pax?['Zu viele Passagiere']:[]),...(o.kg&&o.kg>jCap()?['Zu schwer für die Zuladung']:[])]}
function landItems(fpm,add0,lm){if(fpm===null||fpm===undefined||fpm==='')return;const add=(t,v)=>add0(t,v<0&&lm?Math.round(v*lm):v);const f=Math.abs(fpm);if(f<=60)add('Butterweiche Landung',3);else if(f<=180)add('Saubere Landung',0);else if(f<=300)add('Landung etwas fest',-6);
 else if(f<=450)add('Harte Landung',-18);else if(f<=600)add('Sehr harte Landung, Inspektion fällig',-35);else add('Grenzlast überschritten',-55)}
function extraItems(inp,add,fam){if(inp.ga)add('Durchgestartet (Sicherheit geht vor)',-3);if(inp.div)add('Ausweichlandung',-30);if(inp.lim)add('Betriebsgrenzen überschritten',-20);
 if(inp.turb)add('Unruhiger Flug, Passagiere gestört',-Math.round(10*(fam?1.3:1)));if(inp.pa)add('Begrüßung und Kabinenansagen',4)}
function grade(o,inp,plan){const c=CX[o.c],st=c?c.s:1,items=[];let s=100;const add=(t,v)=>{items.push([t,v]);s+=v};
 const cg=o.cg?CG[o.cg]:null;landItems(inp.fpm,add,cg&&cg.land);const pm=st*(cg?cg.pun:1);if(inp.punct===1)add('Leichte Verspätung',-Math.round(8*pm));if(inp.punct===2)add('Mehr als 30 Minuten Verspätung',-Math.round(22*pm));
 if((inp.block-plan)/plan>.2)add('Blockzeit deutlich über Planung',-8);extraItems(inp,add,c&&c.k==='fam');return{score:clamp(Math.round(s),0,100),items}}
function dutyCheck(dep,bm){const report=Math.max(now(),dep-45*MIN),end=dep+bm*MIN+30*MIN;let ds=J.dutyStart,sec=J.sectors;
 if(!(ds&&J.lastEnd&&report-J.lastEnd<12*HR)){ds=report;sec=0}
 if(end-ds>maxFDP(ds,sec+1))return{err:`Das überschreitet deine maximale Dienstzeit. Ausgeruht bist du ab ${fT(J.lastEnd+12*HR)}.`};return{ds,sec}}
function jAccept(id){const o=J.offers.find(x=>x.id===id);if(!o||J.active)return;const l=lockOf(o);if(l.length)return toast('Gesperrt: '+l.join(', '));
 const dc=dutyCheck(o.dep,jBm(o.d,o.f,o.t));if(dc.err)return toast(dc.err);J.dutyStart=dc.ds;J.sectors=dc.sec;
 o.st='plan';J.active=o;J.offers=J.offers.filter(x=>x!==o);J.last=null;J.tab='flight';saveAll();render();scrollTo(0,0)}
function jFerry(to){if(J.active)return;const d=Math.round(dist(A[J.loc],A[to])),dep=r5(now()+30*MIN);const dc=dutyCheck(dep,jBm(d,J.loc,to));if(dc.err)return toast(dc.err);
 J.dutyStart=dc.ds;J.sectors=dc.sec;J.active={id:J.seq++,fn:String(ri(990,999)),c:null,f:J.loc,t:to,d,pax:0,dep,type:'ferry',note:'Positionierungsflug ohne Passagiere.',st:'plan'};J.last=null;J.tab='flight';saveAll();render();scrollTo(0,0)}
function jComplete(inp){const o=J.active,e=econ(o),g=grade(o,inp,e.bm),sc=g.score,c=CX[o.c],r0=jRank(),msgs=[];
 let bonus=Math.round(e.bonus*sc/100);if(inp.div)bonus=Math.round(bonus*.5);const tip=sc>=85?Math.round(e.tip*(sc-80)/20):0;
 let rep=(o.type==='ferry'||o.type==='empty')?(sc<40?-3:o.pax&&sc>=75?1:0):Math.round((sc-62)/9);if(rep>0&&J.quals.includes('crm'))rep=Math.round(rep*1.25);
 const xp=Math.round(inp.block/60*25+sc*.6),hb=o.home?250:0,total=e.base+bonus+tip+hb;let tb=0;if(o.home)J.rep=clamp(J.rep+2,0,100);
 J.money+=total;J.rep=clamp(J.rep+rep,0,100);J.xp+=xp;
 if(c){const k=J.cl[c.id]||(J.cl[c.id]={rel:0,fl:0,sum:0});k.fl++;k.sum+=total;if(sc>=75)k.rel=Math.min(5,k.rel+1);else if(sc<50)k.rel=Math.max(0,k.rel-1)}
 J.log.unshift({at:o.off||now(),f:o.f,t:o.t,fn:J.icao+o.fn,ac:acName(J.ac),bm:inp.block,fpm:inp.fpm,sc,pay:total,c:c?c.n:o.type==='empty'?(o.pax?'Empty Leg · '+o.party:'Empty Leg'):'Leerflug'});
 J.lastEnd=(o.on||now())+30*MIN;J.sectors++;J.loc=o.t;J.away=J.loc===J.base?null:(J.away||now());J.offers=J.offers.filter(x=>x.f===J.loc);
 if(o.type==='tour'){const T=o.tour;T.sum+=e.value;
  if(sc<50)msgs.push(`${c.n} hat die restliche Tour storniert.`);
  else if(T.i+2<T.legs.length){const n=mkOffer(c,T.legs[T.i+1],T.legs[T.i+2],'tour',{legs:T.legs,i:T.i+1,sum:T.sum},r5(now()+ri(14,22)*HR));n.ex=1;n.pax=o.pax;J.offers.unshift(n);
   msgs.push(`Die Tour geht weiter: Leg ${T.i+2}/${T.legs.length-1} nach ${A[n.t].c}, Abflug ${fT(n.dep)}. Ist für dich reserviert.`)}
  else{tb=Math.round(T.sum*.04);J.money+=tb;msgs.push(`Tour komplett geflogen. Tourbonus: ${eur(tb)}.`)}}
 else if(c&&c.k!=='med'){const k=J.cl[c.id];if(Math.random()<.25+.08*k.rel+(sc-70)/200){let to=Math.random()<.6?o.f:null;
  if(!to){const cand=APL.filter(a=>okDest(A[J.loc],a)&&!missing(A[J.loc],a).length&&a.i!==o.f);const a=wpick(cand,a=>c.pref.some(t=>a.tags.includes(t))?3:1);to=a?a.i:o.f}
  const n=mkOffer(c,J.loc,to,'follow',null,r5(now()+ri(4,26)*HR));n.ex=1;n.ret=to===o.f;if(n.ret&&!n.kg)n.pax=o.pax;J.offers.unshift(n);
  msgs.push(`${c.n} bucht dich direkt wieder: ${n.ret?'Rückflug':'Weiterflug'} nach ${A[to].c}, Abflug ${fT(n.dep)}.`)}}
 const r1=jRank();if(r1>r0){msgs.push(`Beförderung! Du bist jetzt ${RK[r1][0]}.`);if(r1===1)msgs.push('Neue Kunden: Plattenlabels, Filmstudios, Sportteams und Touren.');if(r1===3)msgs.push('Mit der VVIP-Protokoll-Qualifikation fliegst du jetzt auch Staatsgäste.')}
 if(c&&J.cl[c.id].rel===3&&sc>=75)msgs.push(`${c.n} ist jetzt Stammkunde.`);if(o.home)msgs.push('Jet zurück an der Basis: Rückführungsbonus und +2 Ruf.');if(o.pax&&!c)msgs.push(`Empty Leg mit ${o.party} geflogen: Bonus für die verkauften Plätze.`);
 J.last={o,sc,items:g.items,base:e.base,bonus,tip,tb,hb,rep,xp,msgs};J.active=null;jFill();saveAll();render();scrollTo(0,0)}
function jTick(){let ch=false;const t=now();
 if(J.active&&J.active.st==='plan'&&t>J.active.dep+60*MIN){J.note=`Der Auftrag ${J.active.f} → ${J.active.t} um ${fH(J.active.dep)} ist verfallen. Kein Problem, es gibt neue.`;J.active=null;ch=true}
 if(jFill())ch=true;if(jEmptyFill())ch=true;if(jHot())ch=true;return ch}
function jDutyTxt(){const t=now();if(J.active&&J.active.st!=='plan')return'Im Flug';if(J.dutyStart&&J.lastEnd&&t-J.lastEnd<12*HR){const left=J.dutyStart+maxFDP(J.dutyStart,J.sectors+1)-t;
 return left>0?`Im Dienst · max. bis ${fH(J.dutyStart+maxFDP(J.dutyStart,J.sectors+1))}`:`Ruhe bis ${fH(J.lastEnd+12*HR)}`}return'Ausgeruht'}

/* ---------- Ansichten ---------- */
function jTop(){const r=jRank(),rk=RK[r],nx=RK[r+1],h=A[J.loc];
 return headHTML({op:`${esc(J.op)} · ${esc(acName(J.ac))} · ${esc(J.ac.reg)}`,pilot:J.pilot,rank:rk[0],pr:nx?(J.xp-rk[1])/(nx[1]-rk[1])*100:100,xpTxt:nx?`${J.xp} / ${nx[1]} XP`:`${J.xp} XP · höchster Rang`,
 stats:[['Konto',eur(J.money)],['Ruf',`${J.rep}<small> / 100</small>`],['Standort',`${h.i} <small>${esc(h.c)}</small>`],['Zeit',clockHTML(),'clk'],['Dienst',`<small style="font-size:16px;opacity:1">${jDutyTxt()}</small>`,'duty']]})
 +navHTML([['board','Auftragsbörse'],['flight',J.active?'Aktiver Flug ●':'Flug'],['clients','Kunden'],['log','Logbuch'],['quals','Karriere'],['hangar','Hangar']],J.tab,['board','flight','log','hangar'])}
function badge(o){return o.type==='empty'?(o.pax?'Empty Leg · gebucht':o.home?'Empty Leg · Rückführung':'Empty Leg'):o.type==='ferry'&&o.pax?'Leerflug · gebucht':o.cg?(CX[o.c]&&CX[o.c].urgent?'Fracht · AOG eilig':'Fracht · '+CG[o.cg].n):o.type==='tour'?`Tour · Leg ${o.tour.i+1}/${o.tour.legs.length-1}`:o.type==='follow'?(o.ret?'Folgeauftrag · Rückflug':'Folgeauftrag'):o.type==='med'?'Medevac · eilig':o.type==='ferry'?'Leerflug':'Charter'}
function card(o){const c=CX[o.c],e=econ(o),f=A[o.f],t=A[o.t],l=lockOf(o);
 return `<article class="offer${o.id===J.sel?' on':''}${o.ex?' ex':''}" data-a="sel" data-id="${o.id}">
 <div class="oh"><span class="bd b-${o.type}">${badge(o)}</span><span class="cl">${c?esc(c.n):o.home?'Betreiber · zurück zur Basis':'Betreiber'}</span>${J.hot&&o.t===J.hot.ap&&c?'<span class="bd b-tour">+20 %</span>':''}</div>
 <div class="rt"><b>${f.i}</b><span class="ar"></span><b>${t.i}</b><span class="city">${esc(t.c)}</span></div>
 <div class="meta"><span>Abflug ${fT(o.dep)}</span><span>${o.d} nm</span><span>Block ${dur(e.bm)}</span><span>${o.kg?cgLine(o.kg,o.cg):o.type==='empty'&&!o.pax?'noch keine Buchung':o.pax+' Pax'}</span></div>
 <p class="note">${esc(o.note)}</p>${o.type==='tour'?`<p class="tour">Tourroute: ${o.tour.legs.slice(o.tour.i).join(' → ')}</p>`:''}
 <div class="of"><div class="pay"><b>${eur(e.base)}</b><small> Gage + bis ${eur(e.bonus+e.tip)} Bonus</small></div>
 ${l.length?`<span class="lock">Gesperrt: ${esc(l.join(', '))}</span>`:`<button class="pri" data-a="accept" data-id="${o.id}"${J.active?' disabled':''}>Annehmen</button>`}</div></article>`}
function selInfo(o){return o?`<div class="sel"><b>${o.f} → ${o.t}</b><span>${esc(A[o.t].n)}, ${esc(A[o.t].c)}</span><span>Piste ${A[o.t].rwy} m</span>${o.type!=='ferry'?`<span>Auftragswert ${eur(econ(o).value)}</span>`:''}</div>`:''}
function jBoard(){const os=J.offers.slice().sort((a,b)=>(b.ex||0)-(a.ex||0)||a.dep-b.dep);if(!os.find(o=>o.id===J.sel))J.sel=os[0]?os[0].id:null;
 const so=os.find(o=>o.id===J.sel),here=A[J.loc];
 const fl=APL.filter(a=>okDest(here,a)&&!missing(here,a).length).map(a=>({a,d:Math.round(dist(here,a))})).sort((p,q)=>p.d-q.d);
 mapQueue({key:'jet-'+J.loc,routes:os.map(o=>({a:here,b:A[o.t],hi:o.id===J.sel})),marks:[{a:here,cls:'here',label:here.i+' · '+here.c,bold:1},...[...new Set(os.map(o=>o.t))].map(t=>{const s=so&&so.t===t;return{a:A[t],label:s?t+' · '+A[t].c:t,bold:s}})],dots:APL.map(a=>({a,on:okDest(here,a)&&!missing(here,a).length}))});
 return `${J.note?`<p class="notice">${esc(J.note)} <button data-a="jnote">OK</button></p>`:''}<div class="boardg"><section class="mapc">${mapHTML(`<div id="selinfo">${selInfo(so)}</div>`)}
 <div class="acts">${J.active?'<p class="small">Du hast gerade einen aktiven Flug. Schließ ihn im Tab „Flug“ ab.</p>':''}
 <details><summary>Leerflug zur Positionierung</summary><form data-f="ferry" class="g2"><label>Ziel<select name="to">${fl.map(x=>`<option value="${x.a.i}">${x.a.i} · ${esc(x.a.c)} · ${x.d} nm</option>`).join('')}</select></label>
 <div style="align-self:end"><button class="pri"${J.active||!fl.length?' disabled':''}>Leerflug in 30 min</button></div></form><p class="small">60 % der Gage. Bis zum Abflug können noch Passagiere das Empty Leg buchen, dann gibt's einen Bonus.</p></details></div></section>
 <section>${J.hot?`<p class="notice"><span><b>${esc(J.hot.n)}</b> bis ${fT(J.hot.until)}: Aufträge nach ${esc(A[J.hot.ap].c)} mit 20 % Aufschlag.</span></p>`:''}<h2>Aufträge ab ${here.i}</h2>${os.length?os.map(card).join(''):'<p class="empty">Gerade keine Aufträge. Neue kommen mit der Zeit rein, oder du positionierst dich per Leerflug.</p>'}</section></div>`}
function phaseBox(s,dep){const t=now();
 if(s.st==='plan'||s.ph==='plan')return `<div class="phase"><div><b>Geplanter Abflug ${fH(dep)}</b> <small>(${fZ(dep)})</small><br><span class="small">${t<dep?'noch '+dur((dep-t)/MIN):'seit '+dur((t-dep)/MIN)+' überfällig'}</span></div><button class="pri big" data-a="offblock">Off-Block</button></div>`;
 if(s.st==='air'||s.ph==='air')return `<div class="phase"><div><b>Off-Block ${fH(s.off)}</b><br><span class="small" id="runclk">Unterwegs seit ${dur((t-s.off)/MIN)}</span></div><button class="pri big" data-a="onblock">On-Block</button></div>`;
 return `<div class="phase"><div><b>Off ${fH(s.off)} · On ${fH(s.on)}</b><br><span class="small">Blockzeit ${dur((s.on-s.off)/MIN)}</span></div></div>`}
function debForm(bm,punct,airline){return `<form data-f="deb" style="display:grid;gap:14px"><div class="g2"><label>Blockzeit (h:mm)<input name="block" value="${hm(bm)}" required inputmode="numeric"></label>
 <label>Landerate (fpm, optional)<input name="fpm" type="number" min="0" max="2000" placeholder="leer = nicht bewertet"></label>
 ${airline?'<label>Kraftstoffverbrauch (kg, optional)<input name="fuel" type="number" min="0" placeholder="Trip Fuel laut Sim"></label>':''}</div>
 ${airline?'':`<label>Pünktlichkeit (aus Off-Block ermittelt)<select name="punct">${['Pünktlich','Bis 30 min verspätet','Mehr als 30 min verspätet'].map((x,i)=>`<option value="${i}"${i===punct?' selected':''}>${x}</option>`).join('')}</select></label>`}
 <fieldset><legend>Besonderheiten</legend>${[['pa','Begrüßung und Kabinenansagen gemacht'],['ga','Durchgestartet'],['turb','Unruhiger Flug / Turbulenzen'],['lim','Limits überschritten (Overspeed, Stall-Warnung, Querlage)'],['div','Ausweichflughafen angeflogen']].map(x=>`<label class="chk"><input type="checkbox" name="${x[0]}">${x[1]}</label>`).join('')}</fieldset>
 <div class="btns" style="margin:0"><button class="pri big">Flug abschließen</button></div></form>`}
function jFlight(){if(!J.active)return J.last?jResult():`${J.note?`<p class="notice">${esc(J.note)} <button data-a="jnote">OK</button></p>`:''}<p class="empty">Kein aktiver Flug. Nimm in der Auftragsbörse einen Auftrag an.</p>`;
 const o=J.active,f=A[o.f],t=A[o.t],e=econ(o),c=CX[o.c],ac=J.ac,fl=cruiseFL(o.d,ac,o.f,o.t,hsh(String(o.id)+'fl'));
 const fuel=Math.round((ac.burn*e.bm/60+ac.burn*.75+100)/50)*50,alt=altnFor(t,ac.rwy);
 const plan=`Flug ${J.icao}${o.fn} · ${ac.reg} (${ac.icao})\n${f.i} → ${t.i}  (${f.c} → ${t.c})\nAbflug: ${fT(o.dep)} (${fZ(o.dep)})\nKunde: ${c?c.n:'Leerflug'}\nDistanz: ${o.d} nm · Blockzeit geplant: ${hm(e.bm)} h\nReiseflughöhe: ${flTxt(fl)}\nKraftstoff: ca. ${fuel} kg inkl. 45 min Reserve\nAusweichflughafen: ${alt?alt.a.i+' ('+alt.a.c+')':'–'}\n${o.kg?'Fracht: '+cgLine(o.kg,o.cg):'Pax: '+o.pax+' · Zuladung ca. '+o.pax*95+' kg'}\nHinweis: ${o.note}`;
 const sb=sbLink({airline:J.icao,fltnum:o.fn,type:ac.sbid||ac.sb,orig:o.f,dest:o.t,dep:o.dep,bm:e.bm,reg:ac.reg,pax:o.pax,kg:o.kg,fl,altn:alt?alt.a.i:'',cpt:J.pilot});
 let pun=0;if(o.off){const dl=(o.off-o.dep)/MIN;pun=dl<=5?0:dl<=30?1:2}
 mapQueue({key:'jetfl-'+o.id,routes:[{a:f,b:t,hi:1}],marks:[{a:f,cls:'here',label:f.i,bold:1},{a:t,label:t.i+' · '+t.c,bold:1}]});
 return `<div class="fl"><section class="card"><span class="bd b-${o.type}">${badge(o)}</span>
 <div class="big-rt" style="margin:12px 0 4px">${f.i}<span class="ar"></span>${t.i}</div><p class="city" style="margin:0 0 16px">${esc(f.c)} → ${esc(t.c)}</p>
 <dl class="kv"><dt>Flug</dt><dd>${esc(J.icao)}${esc(o.fn)} · ${esc(ac.reg)} · ${esc(ac.icao)}</dd><dt>Kunde</dt><dd>${c?esc(c.n):o.pax?'Empty Leg · '+esc(o.party):o.type==='empty'?'Empty Leg, noch keine Buchung':'Keiner (Positionierung)'}</dd><dt>Abflug</dt><dd>${fT(o.dep)} · ${fZ(o.dep)}</dd>
 <dt>Distanz</dt><dd>${o.d} nm</dd><dt>Blockzeit</dt><dd>${dur(e.bm)}</dd><dt>Reiseflughöhe</dt><dd>${flTxt(fl)}</dd><dt>Kraftstoff</dt><dd>ca. ${kg(fuel)}</dd>
 <dt>Ausweich</dt><dd>${alt?`${alt.a.i} · ${esc(alt.a.c)} (${Math.round(alt.d)} nm)`:'–'}</dd>${o.kg?`<dt>Fracht</dt><dd>${cgLine(o.kg,o.cg)}</dd>`:`<dt>Passagiere</dt><dd>${o.pax}${o.pax?` · ca. ${o.pax*95} kg`:''}</dd>`}<dt>Piste Ziel</dt><dd>${t.rwy} m</dd><dt>Hinweis</dt><dd>${esc(o.note)}</dd></dl>
 <div class="btns"><button data-a="copy" data-id="plan">Flugplan kopieren</button><a class="btnl" href="${esc(sb)}" target="_blank" rel="noopener">Flugplan in SimBrief erstellen</a></div>${sbOptHTML()}
 <textarea id="plan" hidden readonly>${esc(plan)}</textarea></section>
 <section class="card"><h3>Ablauf</h3>${phaseBox(o,o.dep)}
 ${o.st==='deb'?`<h3 style="margin-top:20px">Debriefing</h3>${debForm(Math.round((o.on-o.off)/MIN),pun,0)}`:`<p class="small">Drück Off-Block, wenn du im Sim vom Gate rollst, und On-Block an der Parkposition. Daraus ergeben sich Blockzeit und Pünktlichkeit.</p>`}
 <div class="btns"><button data-a="jabort">${o.st==='plan'?'Auftrag zurückgeben':'Flug verwerfen'}</button></div><p class="small">Ohne Folgen, niemand wird gezwungen.</p></section></div>${mapHTML()}`}
function resultHTML(L,title,extraRows){const tot=L.total;
 return `<div class="fl"><section class="card"><p class="small" style="margin:0">${title}</p>
 <div class="score ${L.sc>=75?'pos':L.sc<50?'neg':''}">${L.sc}<small style="font-size:28px"> / 100</small></div>
 <table><tbody>${L.items.map(i=>`<tr><td>${esc(i[0])}</td><td class="num ${i[1]>0?'pos':i[1]<0?'neg':''}">${i[1]>0?'+':''}${i[1]}</td></tr>`).join('')}</tbody></table>
 ${L.msgs&&L.msgs.length?`<ul class="msgs">${L.msgs.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}</section>
 <section class="card"><h3>Abrechnung</h3><table><tbody>${extraRows.map(r=>`<tr><td>${r[0]}</td><td class="num">${eur(r[1])}</td></tr>`).join('')}<tr><th>Gesamt</th><th class="num">${eur(tot)}</th></tr>
 <tr><td>Ruf</td><td class="num ${L.rep>0?'pos':L.rep<0?'neg':''}">${L.rep>0?'+':''}${L.rep}</td></tr><tr><td>Erfahrung</td><td class="num">+${L.xp} XP</td></tr></tbody></table>
 <div class="btns"><button class="pri" data-a="tab" data-id="${SH.mode==='jet'?'board':'roster'}">${SH.mode==='jet'?'Zur Auftragsbörse':'Zum Dienstplan'}</button></div></section></div>`}
function jResult(){const L=J.last;L.total=L.base+L.bonus+L.tip+L.tb+(L.hb||0);return resultHTML(L,`Gelandet in ${esc(A[L.o.t].c)} · ${L.o.f} → ${L.o.t}`,[['Gage',L.base],[L.o.c?'Kundenbonus':'Empty-Leg-Bonus',L.bonus],['Trinkgeld',L.tip],...(L.tb?[['Tourbonus',L.tb]]:[]),...(L.hb?[['Rückführungsbonus',L.hb]]:[])])}
function jClients(){return `<h2>Kunden</h2><p class="small" style="margin-top:-6px">Ab drei Sternen ist ein Kunde Stammkunde und bucht dich deutlich öfter direkt wieder.</p>
 <table class="stack"><thead><tr><th>Kunde</th><th>Segment</th><th>Beziehung</th><th class="num">Flüge</th><th class="num">Verdient</th><th>Status</th></tr></thead><tbody>
 ${CU.map(c=>{const k=J.cl[c.id]||{rel:0,fl:0,sum:0},ok=tierOk(c.t);return `<tr><td><b>${esc(c.n)}</b></td><td>${{biz:'Geschäftskunde',fam:'Privat',art:'Kultur & Medien',med:'Medizin',vip:'VVIP',spt:'Sport',crg:'Fracht'}[c.k]}${c.tour?' · Touren':''}</td>
 <td><span class="stars" aria-label="${k.rel} von 5">${'★'.repeat(k.rel)}${'☆'.repeat(5-k.rel)}</span></td><td class="num">${k.fl}</td><td class="num">${eur(k.sum)}</td>
 <td>${c.k==='crg'&&J.ac.pax&&plOf(J.ac)<c.kg[0]?'Zuladung zu klein':ok?(k.rel>=3?'<b class="own">Stammkunde</b>':'Verfügbar'):c.t===2?'Ab Rang Kapitän':'Ab Training Captain + VVIP-Protokoll'}</td></tr>`}).join('')}</tbody></table>`}
function logHTML(L){const n=L.length,bh=L.reduce((a,x)=>a+x.bm,0)/60,pay=L.reduce((a,x)=>a+x.pay,0),sc=n?L.reduce((a,x)=>a+x.sc,0)/n:0,LF=L.filter(x=>x.fpm!==null&&x.fpm!==undefined),fp=LF.length?LF.reduce((a,x)=>a+Math.abs(x.fpm),0)/LF.length:0;
 return `<h2>Logbuch</h2><div class="tot"><div><b>${n}</b><span>Flüge</span></div><div><b>${bh.toLocaleString('de-DE',{maximumFractionDigits:1})} h</b><span>Blockzeit</span></div>
 <div><b>${eur(pay)}</b><span>Verdienst</span></div><div><b>${n?Math.round(sc):'–'}</b><span>Ø Bewertung</span></div><div><b>${LF.length?Math.round(fp)+' fpm':'–'}</b><span>Ø Landerate</span></div></div>
 ${n?`<div class="scroll"><table class="stack"><thead><tr><th>Datum</th><th>Flug</th><th>Strecke</th><th>Kunde / Typ</th><th>Flugzeug</th><th class="num">Block</th><th class="num">Landung</th><th class="num">Score</th><th class="num">Verdienst</th></tr></thead><tbody>
 ${L.slice(0,300).map(x=>`<tr><td>${fT(x.at)}</td><td>${esc(x.fn||'')}</td><td><b>${x.f} → ${x.t}</b></td><td>${esc(x.c||'')}</td><td>${esc(x.ac)}</td><td class="num">${hm(x.bm)}</td><td class="num">${x.fpm===null||x.fpm===undefined?'–':Math.abs(x.fpm)+' fpm'}</td><td class="num">${x.sc}</td><td class="num">${eur(x.pay)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="empty">Noch keine Flüge im Logbuch.</p>'}`}
function jQuals(){const r=jRank();return `<h2>Karriereleiter</h2><div class="scroll"><table class="stack"><thead><tr><th>Rang</th><th class="num">Ab XP</th><th class="num">Gage-Faktor</th><th>Freischaltung</th></tr></thead><tbody>
 ${RK.map((k,i)=>`<tr${i===r?' class="cur"':''}><td><b>${k[0]}</b>${i===r?' · aktuell':''}</td><td class="num">${k[1].toLocaleString('de-DE')}</td><td class="num">× ${k[2].toLocaleString('de-DE')}</td>
 <td>${['Geschäftskunden, Familien, Medevac','Kultur, Sport, Touren · Gebirgsflugplätze buchbar','Ozean-Schulung buchbar','VVIP-Protokoll buchbar','Höhere Gage','Höchste Gage'][i]}</td></tr>`).join('')}</tbody></table></div>
 <h2 style="margin-top:32px">Qualifikationen</h2><div class="g2">${QL.map(q=>{const own=J.quals.includes(q.id),can=!own&&J.money>=q.p&&r>=q.r;
 return `<div class="card qual"><h3>${q.n}</h3><p>${q.d}</p><div class="of"><span class="pay"><b>${eur(q.p)}</b></span>${own?'<span class="own">Erworben</span>':`<button class="pri" data-a="buy" data-id="${q.id}"${can?'':' disabled'}>${r<q.r?'Ab '+RK[q.r][0]:'Schulung buchen'}</button>`}</div></div>`}).join('')}</div>`}
function acSelect(cur,seg,withNew){const own=SH.my.map(a=>`<option value="m${a.id}"${cur==='m'+a.id?' selected':''}>${esc(acName(a))} · eigenes Muster</option>`).join('');
 return `<label>Flugzeug<select name="ac" id="acsel">${ACS.map((a,i)=>a.seg===seg?`<option value="p${i}"${cur==='p'+i?' selected':''}>${esc(acName(a))} · ${CL[a.cls].n}</option>`:'').join('')}${own?`<optgroup label="Eigene Flugzeuge">${own}</optgroup>`:''}${withNew?'<option value="new">Neues Flugzeug anlegen …</option>':''}</select></label><p class="spec" id="spec"></p>`}
function updSpec(){const s=$('#acsel');if(!s)return;const ws=$('#wsnew');if(ws)ws.hidden=s.value!=='new';
 if(s.value==='new'){$('#spec').textContent='Leg unten dein eigenes Muster an, auch eins, das es noch gar nicht gibt.';return}
 const a=getAc(s.value);if(!a)return;$('#spec').textContent=`${CL[a.cls].n} · ${a.range.toLocaleString('de-DE')} nm · ${a.kt} kt · bis ${a.pax} Pax · ab ${a.rwy} m Piste · MTOW ${kg(a.mtow)} · ${a.icao}${a.note?' · '+a.note:''}`;
 const r=$('#reg');if(r&&J&&SH.mode==='jet'){const cur=J.ac&&s.value===J.ac.key,st=J.regs[s.value];r.value=cur?J.ac.reg:(st?st.reg:genReg(a.mtow));$('#sbid').value=cur?(J.ac.sbid||''):(st&&st.sbid||'')}}
function jHangar(){return `<div class="fl"><section class="card"><h3>Aktives Flugzeug &amp; Betreiber</h3><form data-f="jac" style="display:grid;gap:14px">
 <div class="g2"><label>Betreiber<input name="op" value="${esc(J.op)}"></label><label>Betreiber-ICAO (3 Buchstaben)<input name="icao" maxlength="3" value="${esc(J.icao)}"></label></div>
 ${acSelect(J.ac.key,'jet',0)}<div class="g2"><label>Registrierung<input name="reg" id="reg" value="${esc(J.ac.reg)}"></label><label>SimBrief-Airframe-ID (optional)<input name="sbid" id="sbid" value="${esc(J.ac.sbid||'')}" placeholder="ID deines Airframes"></label></div>
 <div><button class="pri"${J.active?' disabled':''}>Übernehmen</button></div>${J.active?'<p class="small">Während eines aktiven Flugs kannst du das Flugzeug nicht wechseln.</p>':''}</form></section>
 <section class="card"><h3>SimBrief-Daten: ${esc(acName(J.ac))}</h3>${afBlock(J.ac,`${J.op} (${J.icao})`,'af')}${SBHOW(J.ac.sb)}</section></div>${vWorkshop()}${vSave()}`}
const apOpts=(sel,filter)=>APL.filter(filter||(()=>true)).slice().sort((a,b)=>a.c.localeCompare(b.c,'de')).map(a=>`<option value="${a.i}"${a.i===sel?' selected':''}>${esc(a.c)} · ${a.i} (${a.rwy} m)</option>`).join('');
function jSetup(){$('#app').innerHTML=`<header class="top hero"><div class="tin"><div class="who"><div class="op">Neue Karriere · Privatjet-Charter</div><h1>Left Seat</h1>
 <p>Du bist Kapitän bei einem Privatjet-Betreiber. Du wählst dein Flugzeug, die Aufträge kommen in Echtzeit zu dir.</p></div></div></header>
 <main class="band"><div class="wrap fl"><form data-f="jstart" class="card" style="display:grid;gap:14px"><h3>Neue Privatjet-Karriere</h3>
 <label>Dein Name<input name="pilot" required value="${esc(AL?AL.pilot:'')}" autocomplete="name"></label><div class="g2"><label>Betreiber<input name="op" value="Hanisch Airways"></label><label>Betreiber-ICAO (für SimBrief)<input name="icao" maxlength="3" value="HAN"></label></div>
 ${acSelect('p2','jet',1)}<div id="wsnew" hidden>${wsFields({n:'',mfr:'',cls:'M',icao:'',sb:'',range:3000,kt:460,mach:.8,pax:9,rwy:1400,burn:900,oew:10000,mzfw:12000,mtow:17000,mlw:15000,fuel:6000,ceil:450})}</div>
 <label>Heimatbasis<select name="base">${apOpts('EDDF')}</select></label><div class="btns" style="margin:0"><button class="pri big">Karriere starten</button><button type="button" data-a="mode">Zurück</button></div></form>
 <section class="card"><h3>So läuft's</h3><dl class="kv"><dt>Echtzeit</dt><dd>Aufträge haben echte Abflugzeiten. Off-Block und On-Block drückst du live, daraus ergeben sich Blockzeit und Pünktlichkeit.</dd>
 <dt>Börse</dt><dd>An deinem Standort warten Charteraufträge, passend zu Reichweite, Piste und Passagieren deines Jets. Verpasst du einen, verfällt er einfach.</dd>
 <dt>Geld</dt><dd>Gage nach Blockzeit und Rang, dazu Kundenbonus und Trinkgeld je nach Bewertung.</dd>
 <dt>Folgeaufträge</dt><dd>Zufriedene Kunden buchen dich direkt wieder, Touren laufen über mehrere Legs.</dd>
 <dt>Dienstzeit</dt><dd>Vereinfachte EASA-Grenzen, danach 12 h echte Ruhezeit.</dd></dl></section></div></main>`;updSpec()}
