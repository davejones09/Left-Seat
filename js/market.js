/* Left Seat – Gebrauchtmarkt mit Suche, Verhandeln (Echtzeit), Inspektion, Verkauf, Leasingverträge.
   O.mk: {list,nego,insp,watch,sell,init} – airline-weit geteilt. */

const MK_SELL={L:{n:'Leasinggesellschaft',mk:1.07,fl:.97,pat:4},I:{n:'Airline in Insolvenz',mk:.93,fl:.8,pat:3},P:{n:'Privatbesitzer',mk:1.12,fl:.86,pat:2},A:{n:'Airline (Flottenerneuerung)',mk:1.03,fl:.92,pat:3}};
const MK_FIRM=['Nordwind Leasing','AeroCap Partners','Bluesky Asset','Orion Aviation Finance','Kestrel Lease'],MK_AIR=['Alpina Air','Coastal Connect','Baltica','Sunway Charter','Iberwing','Polar Express Air','Helvetic Regional','Mistral Air'];
const MK_FEAT=['Triebwerke frisch überholt','Winglets nachgerüstet','neue Kabine (2 Jahre)','ehemalige VIP-Kabine','Glascockpit-Update','ETOPS-zertifiziert','Fahrwerk neu','gerade lackiert'];
const MK_DEF=['Korrosion am Fahrwerk','Risse an einer Triebwerksaufhängung','Wasserschaden in der Kabine','überfällige Lufttüchtigkeitsanweisung','verschlissene Bremsen und Reifen','Avionik-Fehler im Autopiloten'];
const LT={6:1.18,12:1.08,24:1,36:.92},LFEE=.03,LDEP=2.5;
const condN={g:'gut',m:'mittel',a:'abgenutzt'},condF={g:1.06,m:1,a:.86};
const mk=()=>O.mk||(O.mk={list:[],nego:{},insp:{},watch:[],sell:[],init:0});
const rr=(a,b,s)=>a+(b-a)*hsh(s);
function mkGen(t,seed){const pool=ACS.map((a,i)=>({a,k:'p'+i})).filter(x=>x.a.seg==='air'&&ctOk(x.a));if(!pool.length)return null;const x=pool[Math.floor(hsh(seed+'a')*pool.length)],a=x.a,
 nw=hsh(seed+'n')<.12,age=nw?0:Math.round(rr(2,26,seed+'g')),cond=nw?'g':['g','m','m','a'][Math.floor(hsh(seed+'c')*4)],sk=nw?'L':['L','L','I','P','A','A'][Math.floor(hsh(seed+'s')*6)],S=MK_SELL[sk],
 cLeft=nw?C_INT:Math.round(rr(.05,1,seed+'cl')*C_INT),aLeft=Math.round(rr(.1,1,seed+'al')*A_INT),val=Math.round(acVal(a)*(nw?1:ageF(age))*condF[cond]*(.92+.16*cLeft/C_INT)/1e5)*1e5,
 big=APL.filter(p=>p.sz>=3),loc=nw?(a.mfr==='Airbus'?'LFBO':a.mfr==='Boeing'?'KSEA':a.mfr==='Embraer'?'SBSJ':'EDDF'):big[Math.floor(hsh(seed+'l')*big.length)].i,
 feat=MK_FEAT.filter((f,i)=>hsh(seed+'f'+i)<.12).slice(0,2),def=!nw&&hsh(seed+'d')<(cond==='a'?.45:cond==='m'?.25:.1)?{txt:MK_DEF[Math.floor(hsh(seed+'dt')*MK_DEF.length)],cost:Math.round(val*rr(.015,.08,seed+'dc')/1e4)*1e4}:null;
 return{id:'M'+Math.floor(hsh(seed+'id')*1e9).toString(36),key:x.k,age,nw,cond,sk,sname:sk==='L'?MK_FIRM[Math.floor(hsh(seed+'sn')*MK_FIRM.length)]:sk==='P'?'Privat':MK_AIR[Math.floor(hsh(seed+'sn')*MK_AIR.length)],
  val,ask:Math.round(val*S.mk*rr(.97,1.05,seed+'m')/1e5)*1e5,fh:nw?0:Math.round(age*rr(2200,3400,seed+'fh')),cyc:nw?0:Math.round(age*rr(900,1800,seed+'cy')),cLeft,aLeft,
  cab:isFr(a)?1:+rr(.92,1.08,seed+'cab').toFixed(2),loc:A[loc]?loc:'EDDF',feat,def,pat:S.pat,at:t,exp:t+Math.round(rr(3,12,seed+'e'))*DAY}}
function mkTick(){const M=mk(),t=now();let ch=false;
 if(!M.init){M.init=1;for(let i=0;i<60;i++){const o=mkGen(t-Math.round(hsh('i'+i+O.hub)*5)*DAY,'init'+i+O.hub+t);if(o)M.list.push(o)}ch=true}
 const k=dayKey(t);if(M.day!==k){M.day=k;const n=Math.round(rr(8,16,k));const fresh=[];for(let i=0;i<n;i++){const o=mkGen(t,k+'#'+i+O.hub);if(o&&!M.list.some(q=>q.id===o.id)){M.list.push(o);fresh.push(o)}}
  M.list=M.list.filter(o=>o.exp>t||M.nego[o.id]&&M.nego[o.id].st==='won');while(M.list.length>80)M.list.shift();
  for(const w of M.watch){const hit=fresh.filter(o=>mkMatch(o,w));if(hit.length)feedU(`Suchauftrag „${mkWDesc(w)}“: ${hit.length} neue${hit.length>1?'':'s'} Angebot${hit.length>1?'e':''} – ${hit.slice(0,3).map(o=>acName(getAc(o.key))).join(', ')}.`)}ch=true}
 /* Verhandlungen und Inspektionen in Echtzeit */
 for(const id in M.nego){const N=M.nego[id],o=M.list.find(q=>q.id===id);if(!o){delete M.nego[id];continue}if(N.st==='wait'&&N.ask&&N.bid>=N.ask){mkWin(o,N,N.ask);ch=true}else if(N.st==='wait'&&t>=N.due){mkAnswer(o,N);ch=true}if(N.st==='won'&&t>N.until){N.st='lapsed';feedU(`Reservierung für ${acName(getAc(o.key))} abgelaufen.`);ch=true}}
 for(const id in M.insp){const I=M.insp[id];if(I.st==='run'&&t>=I.due){I.st='done';const o=M.list.find(q=>q.id===id);if(o)feedU(`Inspektion ${acName(getAc(o.key))}: ${o.def?`Mangel gefunden – ${o.def.txt} (ca. ${eur(o.def.cost)})`:'keine Mängel gefunden'}.`);ch=true}}
 if(sellTick())ch=true;if(leaseTick())ch=true;if(typeof pmTick==='function'&&pmTick())ch=true;return ch}
const mkFloor=o=>{const S=MK_SELL[o.sk],days=(now()-o.at)/DAY,ins=mk().insp[o.id];return Math.round(o.val*S.fl*(1-Math.min(.1,days*.01))-(ins&&ins.st==='done'&&o.def?o.def.cost*.8:0))};
/* Gegenangebot angenommen bzw. erreicht: sofort 24 h reserviert */
function mkWin(o,N,p){const nm=acName(getAc(o.key));N.st='won';N.price=p;N.until=now()+24*HR;N.log.push({t:now(),w:'s',txt:`Abgemacht: ${eur(p)}. Reserviert für 24 Stunden.`});feedU(`Verhandlung ${nm}: Einigung auf ${eur(p)}. 24 h reserviert.`)}
function mkAccept(id){if(!needP('fleet'))return;const M=mk(),o=M.list.find(q=>q.id===id),N=o&&M.nego[id];if(!N||N.st!=='counter'||!N.ask)return;N.log.push({t:now(),w:'me',txt:`Wir nehmen euer Gegenangebot von ${eur(N.ask)} an.`});mkWin(o,N,N.ask);saveAll();render();toast(`Gegenangebot angenommen – 24 h für ${mio(N.ask)} reserviert.`)}
function mkAnswer(o,N){const fl=mkFloor(o),b=N.bid,nm=acName(getAc(o.key));
 if(b>=fl){N.st='won';N.price=b;N.until=now()+24*HR;N.log.push({t:now(),w:'s',txt:`Einverstanden: ${eur(b)}. Reserviert für 24 Stunden.`});feedU(`Verhandlung ${nm}: Verkäufer nimmt ${eur(b)} an. 24 h reserviert.`);return}
 if(b<fl*.82){o.pat--;if(o.pat<=0){N.st='off';N.log.push({t:now(),w:'s',txt:'Das ist kein ernsthaftes Angebot. Wir verhandeln nicht weiter.'});feedU(`Verhandlung ${nm}: Verkäufer bricht ab.`);return}}
 const ask=N.ask||o.ask,c=Math.max(fl,Math.round(((ask+b)/2)/1e4)*1e4);N.ask=c;N.st='counter';N.log.push({t:now(),w:'s',txt:b<fl*.82?`Viel zu wenig. Wir können auf ${eur(c)} runtergehen, mehr nicht.`:`Gegenangebot: ${eur(c)}.`});feedU(`Verhandlung ${nm}: Gegenangebot ${eur(c)}.`)}
function mkBid(id,v){if(!needP('fleet'))return;const M=mk(),o=M.list.find(q=>q.id===id);if(!o)return;v=Math.round(+v/1e4)*1e4;if(!(v>0))return toast('Bitte einen Betrag eingeben.');if(v<o.ask*.5)return toast('Unter der Hälfte des Preises antwortet niemand.');
 const N=M.nego[id]||(M.nego[id]={log:[],st:'new'});if(N.st==='off')return toast('Der Verkäufer verhandelt nicht mehr mit euch.');if(N.st==='wait')return toast('Ihr wartet noch auf eine Antwort.');
 if(N.st==='counter'&&N.ask&&v>=N.ask){N.bid=N.ask;N.log.push({t:now(),w:'me',txt:`Unser Angebot: ${eur(N.ask)}.`});mkWin(o,N,N.ask);saveAll();render();return}
 N.bid=v;N.st='wait';N.due=now()+Math.round(rr(1,6,id+N.log.length)*HR);N.log.push({t:now(),w:'me',txt:`Unser Angebot: ${eur(v)}.`});feedU(`Angebot für ${acName(getAc(o.key))} abgegeben: ${eur(v)}. Antwort bis ${fH(N.due)}.`);saveAll();render()}
function mkInspect(id){if(!needP('fleet'))return;const M=mk(),o=M.list.find(q=>q.id===id);if(!o||M.insp[id])return;const c=Math.max(15000,Math.round(o.val*.003/1e3)*1e3);O.money-=c;led(monthKey(now())).cost.mx+=c;
 M.insp[id]={st:'run',due:now()+12*HR,cost:c};feedU(`Inspektion für ${acName(getAc(o.key))} beauftragt (${eur(c)}), Ergebnis in 12 Stunden.`);saveAll();render()}
const ferryOf=(o,a)=>{const d=dist(A[o.loc],A[O.hub]);return{d:Math.round(d),h:d>a.range*.9?Math.ceil(d/(a.range*.85))*bmFT(o.loc,O.hub,a.kt)/60+1:bmFT(o.loc,O.hub,a.kt)/60,cost:Math.round(a.burn*bmFT(o.loc,O.hub,a.kt)/60*fuelP(dayKey(now()))+d*2)}};
/* Leasingrahmen: neue Airlines bekommen wenig, Ruf und Kasse machen mehr möglich */
/* Leasingrahmen: Anzeige mit nächster Stufe */
function leaseNext(){const r=O.rep||0,m=Math.max(0,O.money),nr=r<100?Math.min(100,(Math.floor(r/25)+1)*25):null,nm=(Math.floor(m/50e6)+1)*50e6;return{nr,nm,pr:nr?(r%25)/25:1,pm:(m%50e6)/50e6}}
function leaseLine(full){if(!O.fleet)return'';const LC=leaseCap(),N=leaseNext(),free=Math.max(0,LC.cap-LC.n);
 return `<div class="lease${free?'':' full'}"><div><b>Leasing: ${LC.n} von ${LC.cap} genutzt</b>${LC.n?` · ${eur(LC.rate)}/Monat`:''} · ${free?`noch ${free} ${free>1?'Plätze':'Platz'} frei`:'Rahmen voll'}</div>
 <div class="small">Nächster Platz ab ${N.nr?`Ruf ${N.nr} (jetzt ${repF(O.rep)})`:''}${N.nr?' oder ':''}${mio(N.nm)} Kontostand</div>${full?`<div class="lbars"><span class="small">Ruf</span><span class="lb"><i style="width:${Math.round(N.pr*100)}%"></i></span><span class="small">Konto</span><span class="lb"><i style="width:${Math.round(N.pm*100)}%"></i></span></div><p class="small" style="margin:4px 0 0">2 Plätze Grundstock, +1 je 25 Punkte Ruf, +1 je 50 Mio. € auf dem Konto. Bestehende Leasings bleiben, auch wenn der Rahmen schrumpft.</p>`:''}</div>`}
function leaseCap(){const n=O.fleet.filter(f=>f.mode==='lease').length,rate=O.fleet.filter(f=>f.mode==='lease').reduce((s,f)=>s+f.lease,0),cap=2+Math.floor((O.rep||0)/25)+Math.floor(Math.max(0,O.money)/50e6);return{n,cap,rate,ok:n<cap}}
function mkTake(o,mode,term,trade){const a=getAc(o.key);if(!a)return;const M=mk(),N=M.nego[o.id],won=N&&N.st==='won'?N.price:null,price=won||o.ask,fr=ferryOf(o,a),T=+term||24;
 const tr=trade?fItem(trade):null,trv=tr&&tr.mode==='buy'?Math.round((fAc(tr)?acVal(fAc(tr)):tr.val)*ageF(tr.age||0)*.9/1e5)*1e5:0;
 let pay,rate=0,fee=0,dep=0;if(mode==='buy')pay=price-trv+fr.cost;else{const LC=leaseCap();if(!LC.ok)return toast(`Euer Leasingrahmen ist ausgeschöpft (${LC.n} von ${LC.cap}). Mehr Ruf oder mehr Kapital erhöhen ihn.`);rate=Math.round(leaseOf(a,o.age)*LT[T]*condF[o.cond]/1e3)*1e3;fee=Math.round(o.val*LFEE/1e3)*1e3;dep=Math.round(rate*LDEP/1e3)*1e3;pay=fee+dep+fr.cost}
 if(O.money<pay)return toast(`Dafür fehlen ${eur(pay-O.money)}.`);
 if(tr&&O.series.some(S=>S.fid===tr.id&&(!S.to||S.to>=dayKey(now()))))return toast(`${tr.reg} ist noch in Umläufen eingeplant. Erst in der Dispo abziehen.`);
 O.money-=pay;const L=led(monthKey(now()));if(mode==='buy'){L.capex+=price-trv;L.cost.fees+=fr.cost}else{L.cost.lease+=fee;L.cost.fees+=fr.cost}
 const first=O.fleet.filter(f=>f.from<=now()).length<2,f={id:nid('F'),key:o.key,reg:genReg(a.mtow),mode,age:o.age,val:mode==='buy'?price:0,lease:rate,from:first?now():now()+Math.round((6+fr.h)*HR),bh:o.fh,aBh:A_INT-o.aLeft,cBh:C_INT-o.cLeft,cab:o.cab,feat:o.feat,cond:o.cond,
  hist:{seller:o.sname,cyc:o.cyc,bought:now(),price}};
 if(mode==='lease')f.lc={start:now(),end:now()+T*30*DAY,term:T,rate,dep,resid:Math.round(o.val*Math.max(.35,1-T/12*.06)/1e5)*1e5,hpy:3200,bh0:o.fh,dec:null};
 if(o.def&&!(M.insp[o.id]&&M.insp[o.id].st==='done')){O.money-=o.def.cost;L.cost.mx+=o.def.cost;f.from+=Math.round(rr(2,5,o.id)*DAY);feedU(`Böse Überraschung bei ${f.reg}: ${o.def.txt}. Reparatur ${eur(o.def.cost)}, Auslieferung verschiebt sich.`)}
 else if(o.def)f.hist.fixed=o.def.txt;
 O.fleet.push(f);if(tr){O.fleet=O.fleet.filter(x=>x!==tr);feedU(`${tr.reg} in Zahlung gegeben (${eur(trv)}).`)}M.list=M.list.filter(x=>x!==o);delete M.nego[o.id];delete M.insp[o.id];
 feedU(`${acName(a)} ${f.reg} ${mode==='buy'?'gekauft für '+eur(price):`geleast (${T} Monate, ${eur(rate)}/Monat, Bereitstellung ${eur(fee)}, Kaution ${eur(dep)})`}. Überführung aus ${A[o.loc].c}, verfügbar ab ${fT(f.from)}.`);saveAll();render();toast(`${f.reg} kommt am ${fT(f.from)}.`)}
/* ---------- Leasingverträge ---------- */
function lcInit(){let ch=false;for(const f of O.fleet)if(f.mode==='lease'&&!f.lc){const T=[12,24,36][Math.floor(hsh(f.id+'t')*3)];f.lc={start:now(),end:now()+T*30*DAY,term:T,rate:f.lease,dep:0,resid:Math.round((fAc(f)?acVal(fAc(f)):0)*ageF((f.age||0)+T/12)/1e5)*1e5,hpy:3200,bh0:f.bh||0,dec:null};ch=true}return ch}
const lcExcess=f=>{const L=f.lc,yrs=Math.max(.25,(now()-L.start)/(365*DAY)),used=(f.bh||0)-(L.bh0||0),over=Math.max(0,used-L.hpy*yrs),a=fAc(f),g=a?grpOf(a):'N',cc=(C_INT-(f.cBh||0))<C_INT*.25?Math.round(CCHK[g]*.5):0;return{over:Math.round(over),oc:Math.round(over*({R:90,N:150,W:400}[g]||150)),cc}};
function leaseTick(){const t=now();let ch=lcInit();for(const f of O.fleet){const L=f.lc;if(!L)continue;
 if(!L.warn&&L.end-t<30*DAY){L.warn=1;feedU(`Leasing ${f.reg} endet am ${fT(L.end)}. Entscheiden: übernehmen, verlängern oder zurückgeben (Flotte).`);ch=true}
 if(t>=L.end){if(L.dec==='ret'){lcReturn(f,true)}else if(L.dec==='buy'){lcBuy(f,true)}else{L.start=L.end;L.end=L.end+12*30*DAY;L.term=12;L.rate=f.lease=Math.round(f.lease*.93/1e3)*1e3;L.warn=0;L.dec=null;feedU(`Leasing ${f.reg} automatisch um 12 Monate verlängert (${eur(f.lease)}/Monat).`)}ch=true}}return ch}
function lcReturn(f,auto){const L=f.lc,X=lcExcess(f),early=now()<L.end-DAY,pen=early?L.rate*4:0,back=Math.max(0,(L.dep||0)-X.oc-X.cc),extra=Math.max(0,X.oc+X.cc-(L.dep||0))+pen;
 if(!auto&&O.series.some(S=>S.fid===f.id&&(!S.to||S.to>=dayKey(now()))))return toast(`${f.reg} ist noch in Umläufen eingeplant. Erst in der Dispo abziehen.`);
 O.money+=back-extra;led(monthKey(now())).cost.lease+=extra-back;O.fleet=O.fleet.filter(x=>x!==f);for(const S of O.series)if(S.fid===f.id)S.fid=null;
 feedU(`${f.reg} an den Leasinggeber zurückgegeben${early?` (vorzeitig, Ablöse ${eur(pen)})`:''}. Kaution zurück ${eur(back)}${X.oc?`, Mehrstunden ${X.over} h: ${eur(X.oc)}`:''}${X.cc?`, fälliger C-Check: ${eur(X.cc)}`:''}.`);saveAll();render()}
function lcBuy(f,atEnd){const L=f.lc,a=fAc(f),price=atEnd||now()>=L.end-30*DAY?L.resid:Math.round((a?acVal(a):0)*ageF(f.age||0)*.97/1e5)*1e5;if(O.money<price-(L.dep||0)){if(atEnd){L.dec=null;return}return toast(`Für die Übernahme fehlen ${eur(price-(L.dep||0)-O.money)}.`)}
 O.money-=price-(L.dep||0);led(monthKey(now())).capex+=price;f.mode='buy';f.val=price;f.lease=0;delete f.lc;feedU(`${f.reg} aus dem Leasing übernommen für ${eur(price)} (Kaution angerechnet).`);saveAll();render()}
/* ---------- Eigene Flugzeuge verkaufen ---------- */
function sellList(fid,ask){if(!needP('fleet'))return;const f=fItem(fid);if(!f||f.mode!=='buy')return;const S=mk().sell;if(S.some(s=>s.fid===fid))return;S.push({fid,ask:Math.round(+ask/1e5)*1e5,at:now(),next:now()+Math.round(rr(2,8,fid)*HR),bids:[]});feedU(`${f.reg} zum Verkauf inseriert für ${eur(+ask)}.`);saveAll();render()}
const fVal=f=>{const a=fAc(f);return Math.round((a?acVal(a):f.val||0)*ageF(f.age||0)*condF[f.cond||'m']/1e5)*1e5};
function sellTick(){const S=mk().sell,t=now();let ch=false;for(const s of S){const f=fItem(s.fid);if(!f){s.gone=1;continue}if(t<s.next)continue;
 const v=fVal(f),max=v*rr(.98,1.06,s.fid+s.bids.length),bid=Math.round(Math.min(s.ask,max*rr(.85,1,s.fid+'b'+s.bids.length))/1e5)*1e5;s.bids.push({t,by:MK_AIR[Math.floor(hsh(s.fid+s.bids.length)*MK_AIR.length)],v:bid,max:Math.round(max)});s.next=t+Math.round(rr(4,12,s.fid+'n'+s.bids.length)*HR);
 feedU(`Kaufangebot für ${f.reg}: ${eur(bid)} von ${s.bids[s.bids.length-1].by}.`);ch=true}mk().sell=S.filter(s=>!s.gone);return ch}
function sellAccept(fid,i,counter){const S=mk().sell,s=S.find(q=>q.fid===fid),f=fItem(fid);if(!s||!f)return;const b=s.bids[+i];if(!b)return;
 if(O.series.some(Sr=>Sr.fid===fid&&(!Sr.to||Sr.to>=dayKey(now()))))return toast(`${f.reg} ist noch in Umläufen eingeplant. Erst in der Dispo abziehen.`);
 let price=b.v;if(counter){const c=Math.round(+counter/1e5)*1e5;if(c>b.max){b.no=1;feedU(`${b.by} lehnt ${eur(c)} für ${f.reg} ab.`);saveAll();render();return}price=c}
 O.money+=price;led(monthKey(now())).capex-=price;O.fleet=O.fleet.filter(x=>x!==f);mk().sell=S.filter(q=>q!==s);feedU(`${f.reg} verkauft an ${b.by} für ${eur(price)}.`);saveAll();render()}
/* ---------- Suche ---------- */
const MKF={q:'',cat:'',age:'',max:'',sort:'price',seller:'',mfr:'',smin:'',rmin:'',fit:0};
const catOf=a=>isFr(a)?'F':grpOf(a);
function mkMatch(o,w){const a=getAc(o.key);if(!a)return false;if(w.q&&!acName(a).toLowerCase().includes(w.q.toLowerCase()))return false;if(w.cat&&catOf(a)!==w.cat)return false;if(w.age&&o.age>+w.age)return false;if(w.max&&o.ask>+w.max*1e6)return false;if(w.seller&&o.sk!==w.seller)return false;if((w.mfr||w.smin||w.rmin||w.fit)&&typeof acMatch==='function'&&!acMatch(Object.assign({key:o.key},a),{mfr:w.mfr,smin:w.smin,rmin:w.rmin,fit:w.fit},0))return false;return true}
const mkWDesc=w=>[w.q||'alle Muster',w.cat?{R:'Regional',N:'Narrowbody',W:'Widebody',F:'Frachter'}[w.cat]:'',w.age?'max. '+w.age+' J.':'',w.max?'bis '+w.max+' Mio.':''].filter(Boolean).join(', ');
function mkHTML(){const M=mk(),t=now(),L=M.list.filter(o=>mkMatch(o,MKF)),srt={price:(p,q)=>p.ask-q.ask,age:(p,q)=>p.age-q.age,check:(p,q)=>q.cLeft-p.cLeft,dist:(p,q)=>dist(A[p.loc],A[O.hub])-dist(A[q.loc],A[O.hub]),new:(p,q)=>q.at-p.at}[MKF.sort];L.sort(srt);const LC=leaseCap();
 return `<h2 style="margin-top:28px">Gebrauchtmarkt <span class="small">${M.list.length} Angebote</span></h2>
 <p class="small" style="margin-top:-6px">Preise sind verhandelbar – Antworten kommen in Echtzeit. Vor dem Kauf lohnt eine Inspektion. Leasingrahmen: ${LC.n} von ${LC.cap} Flugzeugen.</p>
 <div class="mkf"><input id="mkq" placeholder="Muster suchen, z. B. A320" value="${esc(MKF.q)}"><select id="mkcat"><option value="">alle Kategorien</option>${[['R','Regional'],['N','Narrowbody'],['W','Widebody'],['F','Frachter']].map(([k,n])=>`<option value="${k}"${MKF.cat===k?' selected':''}>${n}</option>`).join('')}</select>
 <select id="mkage"><option value="">jedes Alter</option>${[0,5,10,15,20].map(v=>`<option value="${v}"${MKF.age===String(v)?' selected':''}>${v?'max. '+v+' Jahre':'nur neu'}</option>`).join('')}</select>
 <input id="mkmax" type="number" min="1" placeholder="max. Mio. €" value="${esc(MKF.max)}"><select id="mksell"><option value="">alle Verkäufer</option>${Object.entries(MK_SELL).map(([k,s])=>`<option value="${k}"${MKF.seller===k?' selected':''}>${s.n}</option>`).join('')}</select>
 <select id="mksort">${[['price','Preis'],['age','Alter'],['check','Restzeit C-Check'],['dist','Entfernung'],['new','Neueste']].map(([k,n])=>`<option value="${k}"${MKF.sort===k?' selected':''}>sortiert: ${n}</option>`).join('')}</select><select id="mkmfr"><option value="">alle Hersteller</option>${[...new Set(M.list.map(o=>(getAc(o.key)||{}).mfr).filter(Boolean))].sort().map(m=>`<option${MKF.mfr===m?' selected':''}>${esc(m)}</option>`).join('')}</select><input id="mksmin" type="number" min="0" placeholder="Sitze/t ab" value="${esc(MKF.smin)}" style="width:100px"><input id="mkrmin" type="number" min="0" placeholder="Reichweite ab (nm)" value="${esc(MKF.rmin)}" style="width:150px"><label class="small"><input type="checkbox" id="mkfit"${MKF.fit?' checked':''}> passt zu allen meinen Strecken</label><button data-a="mkwatch">Als Suchauftrag speichern</button></div>
 ${M.watch.length?`<p class="small">Suchaufträge: ${M.watch.map((w,i)=>`<span class="chip">${esc(mkWDesc(w))} <button class="lnk" data-a="mkunwatch" data-id="${i}" aria-label="Suchauftrag löschen">×</button></span>`).join(' ')}</p>`:''}
 <div class="mkl">${L.slice(0,40).map(o=>mkCard(o)).join('')||'<p class="empty">Nichts gefunden. Filter lockern oder Suchauftrag speichern.</p>'}</div>${L.length>40?`<p class="small">${L.length-40} weitere – Filter enger stellen.</p>`:''}`}
function mkCard(o){const a=getAc(o.key);if(!a)return'';const M=mk(),N=M.nego[o.id],I=M.insp[o.id],fr=ferryOf(o,a),d=Math.round(dist(A[o.loc],A[O.hub])),S=MK_SELL[o.sk],price=N&&N.st==='won'?N.price:o.ask,
 rate=Math.round(leaseOf(a,o.age)*condF[o.cond]/1e3)*1e3,own=O.fleet.filter(f=>f.mode==='buy'),seats=isFr(a)?(plOf(a)/1000).toFixed(0)+' t':Math.round(a.pax*M_().seat*o.cab)+' Sitze';
 return `<details class="mkc"${N||I?' open':''}><summary>${acImg(a,'acsm')}<b>${esc(acName(a))}</b> <span class="small">${o.nw?'neu':o.age+' J.'} · ${condN[o.cond]} · ${seats} · ${apFlag(o.loc)} ${o.loc}</span><span class="mkp">${N&&N.st==='won'?'<span class="pos">reserviert </span>':''}${mio(price)}</span></summary>
 <div class="mkb">${acImg(a,'acbig')}<dl class="kv"><dt>Verkäufer</dt><dd>${esc(o.sname)} · ${S.n}</dd><dt>Historie</dt><dd>${o.nw?'neu ab Werk':`${o.fh.toLocaleString('de-DE')} Flugstunden · ${o.cyc.toLocaleString('de-DE')} Zyklen`}</dd>
 <dt>Checks</dt><dd>A-Check in ${o.aLeft} h · C-Check in ${o.cLeft} h${o.cLeft<C_INT*.25?' <span class="warn">bald fällig</span>':''}</dd><dt>Kabine</dt><dd>${isFr(a)?'Frachter':`${seats} (${o.cab>1.03?'dicht bestuhlt':o.cab<.97?'großzügig':'Standard'})`}</dd>
 ${o.feat.length?`<dt>Besonderheiten</dt><dd>${o.feat.map(esc).join(', ')}</dd>`:''}<dt>Standort</dt><dd>${esc(A[o.loc].c)} · ${d.toLocaleString('de-DE')} nm zur Basis · Überführung ca. ${Math.round(fr.h)} h, ${eur(fr.cost)}</dd>
 <dt>Inspektion</dt><dd>${!I?`nicht gemacht <button class="lnk" data-a="mkinsp" data-id="${o.id}">beauftragen (${eur(Math.max(15000,Math.round(o.val*.003/1e3)*1e3))}, 12 h)</button>`:I.st==='run'?`läuft bis ${fH(I.due)}`:o.def?`<span class="neg">${esc(o.def.txt)} – ca. ${eur(o.def.cost)}</span>`:'<span class="pos">keine Mängel</span>'}</dd>
 <dt>Angebotspreis</dt><dd>${mio(o.ask)}${N&&N.ask&&N.st==='counter'?` · Gegenangebot <b>${mio(N.ask)}</b>`:''} · noch bis ${fDay(dayKey(o.exp))}</dd></dl>
 ${N?`<ul class="nego">${N.log.map(l=>`<li class="${l.w}">${fH(l.t)} ${l.w==='me'?'Ihr':'Verkäufer'}: ${esc(l.txt)}</li>`).join('')}${N.st==='wait'?`<li class="small">Antwort kommt bis ${fH(N.due)} …</li>`:''}</ul>`:''}
 <div class="btns">${!N||N.st==='counter'||N.st==='new'?`<input type="number" class="mkbid" id="bid-${o.id}" placeholder="Gebot in Mio. €" step="0.1" min="0.1" value="${(N&&N.st==='counter'&&N.ask&&N.bid?(N.bid+N.ask)/2/1e6:(N&&N.ask||o.ask)*.9/1e6).toFixed(1)}"><button data-a="mkbid" data-id="${o.id}">${N&&N.st==='counter'?'Neues Angebot':'Angebot abgeben'}</button>`:''}
 ${N&&N.st==='counter'&&N.ask?`<button class="pri" data-a="mkacc" data-id="${o.id}">Gegenangebot annehmen (${mio(N.ask)})</button>`:''}
 ${N&&N.st==='off'?'<span class="neg small">Verkäufer verhandelt nicht mehr.</span>':''}
 <button class="${N&&N.st==='counter'?'':'pri'}" data-a="mkbuy" data-id="${o.id}">Kaufen für ${mio(price)}${N&&N.st==='won'?' (verhandelt)':''}</button>
 ${own.length?`<select id="tr-${o.id}" aria-label="Inzahlungnahme"><option value="">ohne Inzahlungnahme</option>${own.map(f=>`<option value="${f.id}">${esc(f.reg)} in Zahlung (${mio(fVal(f)*.9)})</option>`).join('')}</select>`:''}</div>
 <div class="btns"><select id="lt-${o.id}" aria-label="Laufzeit">${Object.keys(LT).map(k=>`<option value="${k}"${k==='24'?' selected':''}>${k} Monate · ${eur(Math.round(rate*LT[k]/1e3)*1e3)}/Monat</option>`).join('')}</select><button data-a="mklease" data-id="${o.id}">Leasen</button>
 <span class="small">Bereitstellung ${eur(Math.round(o.val*LFEE/1e3)*1e3)} + Kaution ${LDEP} Monatsraten</span></div></div></details>`}
/* Leasing-/Verkaufs-Spalte in der Flottentabelle */
function lcCell(f){if(f.mode==='lease'&&f.lc){const L=f.lc,X=lcExcess(f),days=Math.ceil((L.end-now())/DAY);return `Leasing ${eur(f.lease)}/Monat<br><span class="small">bis ${fDay(dayKey(L.end))} (${days} Tage) · Restwert ${mio(L.resid)}${X.over?` · <span class="warn">${X.over} h über Limit</span>`:''}</span>
  <div class="btns" style="margin:4px 0 0">${L.pm?`<span class="small">von ${esc(L.pm.lessor)} (Spielermarkt), Rückgabe am Ende</span>`:`<button class="lnk" data-a="lcbuy" data-id="${f.id}">übernehmen</button><button class="lnk" data-a="lcdec" data-id="${f.id}">${L.dec==='ret'?'Rückgabe vorgemerkt':'bei Ende zurückgeben'}</button>`}<button class="lnk" data-a="lcret" data-id="${f.id}">jetzt zurückgeben</button></div>`}
 const s=mk().sell.find(q=>q.fid===f.id);if(f.mode==='buy'&&s)return `Eigentum · <b>inseriert</b> für ${mio(s.ask)}${s.bids.filter(b=>!b.no).map((b,i)=>`<br><span class="small">${esc(b.by)}: ${mio(b.v)}</span> <button class="lnk" data-a="sellok" data-id="${f.id}|${s.bids.indexOf(b)}">annehmen</button> <input type="number" class="mkbid s" id="co-${f.id}-${s.bids.indexOf(b)}" step="0.1" placeholder="Mio. €" aria-label="Gegenangebot"><button class="lnk" data-a="sellco" data-id="${f.id}|${s.bids.indexOf(b)}">Gegenangebot</button>`).join('')}<br><button class="lnk" data-a="sellx" data-id="${f.id}">Inserat zurückziehen</button>`;
 return f.mode==='buy'?(f.pmOffer?`Eigentum · Wert ca. ${mio(fVal(f))}${pmCell(f)}`:`Eigentum · Wert ca. ${mio(fVal(f))}${typeof pmCell==='function'?pmCell(f):''}<div class="btns" style="margin:4px 0 0"><input type="number" class="mkbid" id="sp-${f.id}" step="0.1" min="0.1" value="${(fVal(f)*1.05/1e6).toFixed(1)}" aria-label="Wunschpreis in Mio. €"><button class="lnk" data-a="sellnew" data-id="${f.id}">an KI-Käufer inserieren</button></div>`):'Leasing '+eur(f.lease)+'/Monat'}
function mkAct(a,id){const M=mk(),o=M.list.find(q=>q.id===id);switch(a){
 case'mkbid':mkBid(id,(+($('#bid-'+id)||{}).value||0)*1e6);return true;
 case'mkinsp':mkInspect(id);return true;
 case'mkacc':mkAccept(id);return true;
 case'mkbuy':if(!needP('fleet')||!o)return true;if(!armB('Wirklich kaufen?'))return true;mkTake(o,'buy',0,($('#tr-'+id)||{}).value);return true;
 case'mklease':if(!needP('fleet')||!o)return true;if(!armB('Wirklich leasen?'))return true;mkTake(o,'lease',($('#lt-'+id)||{}).value);return true;
 case'mkwatch':M.watch.push(Object.assign({},MKF));saveAll();render();toast('Suchauftrag gespeichert. Neue passende Angebote erscheinen im Protokoll.');return true;
 case'mkunwatch':M.watch.splice(+id,1);saveAll();render();return true;
 case'lcbuy':{const f=fItem(id);if(!needP('fleet')||!f||f.lc&&f.lc.pm)return true;if(!armB('Flugzeug übernehmen?'))return true;lcBuy(f,false);return true}
 case'lcdec':{const f=fItem(id);if(!f||!f.lc||f.lc.pm)return true;f.lc.dec=f.lc.dec==='ret'?null:'ret';saveAll();render();return true}
 case'lcret':{const f=fItem(id);if(!needP('fleet')||!f)return true;if(!armB('Jetzt zurückgeben? Vorzeitig kostet 4 Monatsraten Ablöse.'))return true;lcReturn(f,false);return true}
 case'sellnew':{const f=fItem(id);if(!needP('fleet')||!f)return true;const v=+(($('#sp-'+id)||{}).value||0);if(v>0)sellList(id,v*1e6);return true}
 case'sellx':mk().sell=mk().sell.filter(s=>s.fid!==id);saveAll();render();return true;
 case'sellok':{const[fid,i]=id.split('|');if(!needP('fleet'))return true;if(!armB('Verkaufen?'))return true;sellAccept(fid,i);return true}
 case'sellco':{const[fid,i]=id.split('|');const v=+(($('#co-'+fid+'-'+i)||{}).value||0);if(v>0)sellAccept(fid,i,v*1e6);return true}}return false}
document.addEventListener('change',e=>{const id=e.target.id;const m={mkq:'q',mkcat:'cat',mkage:'age',mkmax:'max',mksell:'seller',mksort:'sort',mkmfr:'mfr',mksmin:'smin',mkrmin:'rmin',mkfit:'fit'}[id];if(m){MKF[m]=e.target.type==='checkbox'?(e.target.checked?1:0):e.target.value;render()}});
