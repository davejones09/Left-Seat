/* Left Seat – Inhaber-Modus: eigene Airline gründen, Flotte, Personal, Strecken, Hintergrundbetrieb, Finanzen */
const DIFF={easy:{n:'Entspannt',cap:50e6,lease:.8,dem:1.12,fuel:0,od:0,d:'50 Mio € Startkapital, günstiges Leasing, stabiler Kraftstoffpreis, keine Pleite möglich.'},
norm:{n:'Normal',cap:25e6,lease:1,dem:1,fuel:1,od:.01,d:'25 Mio € Startkapital, schwankender Kraftstoffpreis, Dispo-Zinsen im Minus.'},
pro:{n:'Profi',cap:10e6,lease:1.1,dem:.86,fuel:1.4,od:.015,d:'10 Mio € Startkapital, teureres Leasing, weniger Nachfrage. Ohne Kredit wird es eng.'}};
const MODEL={lc:{n:'Low-Cost',price:.82,dem:1.15,anc:9,seat:1.1},fs:{n:'Full-Service',price:1.12,dem:.95,anc:0,seat:.88}};
const TIER={lo:{n:'günstig',p:.8,d:1.25},mid:{n:'normal',p:1,d:1},hi:{n:'premium',p:1.3,d:.78}};
const CREWC={R:24000,N:32000,W:46000},CREWN={R:5,N:5,W:7},MXH={R:260,N:420,W:950},TURNO={R:30,N:45,W:90},HIRE=8000;
const hsh=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)/4294967296};
const mio=n=>(n/1e6).toLocaleString('de-DE',{maximumFractionDigits:1})+' Mio €';
function oFresh(){return{pilot:'',air:{n:'',icao:'',cs:''},hub:'EDDF',diff:'norm',model:'lc',money:0,loan:{rem:0,pay:0},fleet:[],crews:{R:0,N:0,W:0},routes:[],led:{},rs:{},feed:[],claims:{},active:null,last:null,log:[],rep:50,xp:0,loc:'EDDF',market:{day:'',list:[]},lastSim:0,lastDay:'',tab:'dash',seq:1,fnc:100,note:null}}
const D_=()=>DIFF[O.diff],M_=()=>MODEL[O.model];
const fItem=id=>O.fleet.find(f=>f.id===id);
const fAc=f=>{if(!f)return null;const a=getAc(f.key);return a?Object.assign(a,{reg:f.reg}):null};
const acVal=a=>Math.round(a.mtow/1000*650000/1e5)*1e5;
const ageF=a=>Math.max(.3,1-a*.045);
const leaseOf=(a,age)=>Math.round(acVal(a)*.0075*D_().lease*Math.max(.45,1-age*.03)/1000)*1000;
const seatsOf=a=>Math.round(a.pax*M_().seat);
const grpOf=a=>alGroup(a.cls);
function led(k){return O.led[k]||(O.led[k]={rev:{tix:0,anc:0,oth:0},cost:{fuel:0,fees:0,mx:0,staff:0,lease:0,loan:0,ins:0,od:0},capex:0,fl:0,cx:0,pax:0,seats:0,otp:0})}
function feed(t,txt){O.feed.unshift({t,txt});if(O.feed.length>60)O.feed.length=60}
function fuelP(k){if(!D_().fuel)return .8;const v=(hsh('f'+k)+hsh('f'+addDays(k,-1))+hsh('f'+addDays(k,-2)))/3;return +(.8*(1+(v-.5)*.5*D_().fuel)).toFixed(3)}
const rotMin=(r,a)=>{const d=dist(A[O.hub],A[r.t]),bm=blockMin(d,a.kt),g=grpOf(a);return 2*bm+2*TURNO[g]};
function util(fid,skip){const f=fItem(fid),a=fAc(f);if(!a)return 0;return O.routes.filter(r=>r.fid===fid&&r!==skip).reduce((s,r)=>s+r.freq*rotMin(r,a)/60,0)}
const need=()=>{const n={R:0,N:0,W:0};O.fleet.forEach(f=>{const a=fAc(f);if(a)n[grpOf(a)]+=CREWN[grpOf(a)]});return n};
function dayInsts(r,k){const f=fItem(r.fid),a=fAc(f);if(!a)return[];const di=((Math.floor(keyMs(k,12)/DAY))%7+7)%7,n=Math.floor((di+1)*r.freq/7)-Math.floor(di*r.freq/7);if(!n)return[];
 const[h,m]=r.dep.split(':').map(Number),d=Math.round(dist(A[O.hub],A[r.t])),bm=blockMin(d,a.kt),tu=TURNO[grpOf(a)]*MIN;let t=keyMs(k,h,m);const out=[];
 for(let j=0;j<n;j++){const o={id:`${r.id}|${k}|${j}|o`,rid:r.id,f:O.hub,t:r.t,dep:t,arr:t+bm*MIN,bm,d,fid:r.fid,fn:String(r.fn+j*2)};const b={id:`${r.id}|${k}|${j}|r`,rid:r.id,f:r.t,t:O.hub,dep:o.arr+tu,arr:o.arr+tu+bm*MIN,bm,d,fid:r.fid,fn:String(r.fn+j*2+1)};out.push(o,b);t=b.arr+tu}
 return out.filter(x=>x.dep>=r.created)}
function insts(t0,t1,by){const res=[];let k=addDays(dayKey(t0),-2);const end=dayKey(t1);for(let i=0;i<75&&k<=end;i++,k=addDays(k,1))for(const r of O.routes)for(const x of dayInsts(r,k))if(x[by]>t0&&x[by]<=t1)res.push(x);return res.sort((a,b)=>a[by]-b[by])}
function cxReason(x){const f=fItem(x.fid);if(!f||!fAc(f))return'Flugzeug nicht mehr in der Flotte';if(f.from>x.dep)return'Flugzeug noch nicht verfügbar';
 const a=fAc(f),g=grpOf(a),nd=need()[g],fr=nd?Math.min(1,O.crews[g]/nd):1;if(hsh(x.id+'c')>fr)return'Keine Crew verfügbar';return null}
function econX(x){const f=fItem(x.fid),a=fAc(f),r=O.routes.find(q=>q.id===x.rid)||{freq:7,tier:'mid'},seats=seatsOf(a),A1=A[O.hub],A2=A[r.t||x.t];
 const distF=x.d<300?.8:x.d<1500?1:x.d<4000?.9:.8,repF=.8+O.rep/250,D=140*A1.sz*A2.sz*distF*M_().dem*TIER[r.tier].d*D_().dem*repF;
 const lf=clamp(D/(r.freq*seats)*(.9+.2*hsh(x.id)),.22,.97),pax=Math.round(seats*lf),price=(45+x.d*.14)*M_().price*TIER[r.tier].p;
 const tix=Math.round(pax*price),anc=Math.round(pax*M_().anc),fuel=Math.round(a.burn*x.bm/60*fuelP(dayKey(x.dep))),fees=Math.round(a.mtow/1000*2.5+x.d*1.1+pax*6),mx=Math.round(MXH[grpOf(a)]*x.bm/60*(1+(f.age||0)*.02));
 return{a,seats,pax,lf,price,tix,anc,fuel,fees,mx,profit:tix+anc-fuel-fees-mx}}
function settle(x,self){const L=led(monthKey(x.dep)),why=cxReason(x);if(why&&!self){L.cx++;O.rep=clamp(O.rep-.3,0,100);feed(x.dep,`${O.air.icao}${x.fn} ${x.f}–${x.t} fällt aus: ${why}.`);return null}
 const e=econX(x),late=self?self.late:hsh(x.id+'d')<.12+(O.rep<40?.08:0);L.rev.tix+=e.tix;L.rev.anc+=e.anc;L.cost.fuel+=e.fuel;L.cost.fees+=e.fees;L.cost.mx+=e.mx;L.fl++;L.pax+=e.pax;L.seats+=e.seats;if(!late)L.otp++;
 if(self&&self.save){L.rev.oth+=self.save}const rs=O.rs[x.rid]||(O.rs[x.rid]={fl:0,pax:0,seats:0,profit:0});rs.fl++;rs.pax+=e.pax;rs.seats+=e.seats;rs.profit+=e.profit;
 O.money+=e.profit+(self&&self.save||0);const f=fItem(x.fid);if(f)f.bh=(f.bh||0)+x.bm/60;O.rep=clamp(O.rep+(late?-.15:.06),0,100);
 feed(x.arr,`${O.air.icao}${x.fn} ${x.f}–${x.t}${self?' (von dir geflogen)':''}: ${e.pax}/${e.seats} Pax, ${e.profit>=0?'+':''}${eur(e.profit)}${late?', verspätet':''}.`);return e}
function chargeDay(k){const L=led(k.slice(0,7)),staff=Object.keys(O.crews).reduce((s,g)=>s+O.crews[g]*CREWC[g],0)/30,lease=O.fleet.filter(f=>f.mode==='lease').reduce((s,f)=>s+f.lease,0)/30,
 ins=O.fleet.reduce((s,f)=>{const a=fAc(f);return s+(a?acVal(a)*.0006:0)},0)/30;let loan=0;if(O.loan.rem>0){loan=Math.min(O.loan.pay/30,O.loan.rem*(1+.06/365));O.loan.rem=Math.max(0,O.loan.rem*(1+.06/365)-loan)}
 const od=O.money<0?-O.money*D_().od/30:0;L.cost.staff+=staff;L.cost.lease+=lease;L.cost.ins+=ins;L.cost.loan+=loan;L.cost.od+=od;O.money-=staff+lease+ins+loan+od;
 O.fleet.forEach(f=>{if(f.mode==='buy')f.age=(f.age||0)+1/365})}
function oSim(){const t=now();let ch=false;const today=dayKey(t);if(!O.lastDay)O.lastDay=today;
 let guard=0;while(O.lastDay<today&&guard++<70){O.lastDay=addDays(O.lastDay,1);chargeDay(O.lastDay);ch=true}
 const from=Math.max(O.lastSim||t,t-60*DAY);if(t-from>=MIN){for(const x of insts(from,t,'arr')){const c=O.claims[x.id];if(c&&c.st!=='rel')continue;settle(x);ch=true}O.lastSim=t}
 for(const id in O.claims){const c=O.claims[id];if(c.st==='plan'&&t>c.x.dep+60*MIN){c.st='rel';if(O.active===id)O.active=null;if(c.x.arr<=t)settle(c.x);O.note=`${O.air.icao}${c.x.fn} hat eine Crew der Firma übernommen.`;ch=true}
  if((c.st==='done'||c.st==='rel')&&t-c.x.arr>3*DAY)delete O.claims[id]}
 if(O.market.day!==today){genMarket();ch=true}return ch}
function genMarket(){const pool=ACS.filter(a=>a.seg==='air'),list=[];for(let i=0;i<8;i++){const a=pick(pool),k='p'+ACS.indexOf(a),nw=Math.random()<.3,age=nw?0:ri(3,22);
 list.push({id:'M'+O.seq++,key:k,age,price:Math.round(acVal(a)*(nw?1:ageF(age))/1e5)*1e5,lease:leaseOf(a,age),dl:nw?2*DAY:6*HR})}O.market={day:dayKey(now()),list}}
function oAcquire(m,mode){const a=getAc(m.key);if(!a)return;const cost=mode==='buy'?m.price:m.lease*2;if(O.money<cost&&!(O.diff==='easy'&&mode==='lease'))return toast(`Dafür fehlen ${eur(cost-O.money)}. Nimm einen Kredit auf oder least stattdessen.`);
 O.money-=cost;const L=led(monthKey(now()));if(mode==='buy')L.capex+=cost;else L.cost.lease+=cost;
 const f={id:'F'+O.seq++,key:m.key,reg:genReg(a.mtow),mode,age:m.age,val:mode==='buy'?m.price:0,lease:mode==='buy'?0:m.lease,from:now()+m.dl,bh:0};O.fleet.push(f);
 O.market.list=O.market.list.filter(x=>x!==m);feed(now(),`${acName(a)} ${f.reg} ${mode==='buy'?'gekauft':'geleast'}, verfügbar ab ${fT(f.from)}.`);saveAll();render();toast(`${acName(a)} ${f.reg} kommt am ${fT(f.from)}. Denk an Crews und eine Strecke.`)}
function oOrderNew(key,mode){const a=getAc(key);if(!a)return;oAcquire({key,age:0,price:acVal(a),lease:leaseOf(a,0),dl:2*DAY},mode)}
function oDispose(id){const f=fItem(id);if(!f)return;if(O.routes.some(r=>r.fid===id))return toast('Das Flugzeug fliegt noch Strecken. Entferne oder verlege sie zuerst.');
 const a=fAc(f),L=led(monthKey(now()));if(f.mode==='buy'){const v=Math.round((a?acVal(a):f.val)*ageF(f.age||0)*.92/1e5)*1e5;O.money+=v;L.capex-=v;feed(now(),`${f.reg} verkauft für ${eur(v)}.`)}
 else{O.money-=f.lease;L.cost.lease+=f.lease;feed(now(),`${f.reg} an den Leasinggeber zurückgegeben (Gebühr ${eur(f.lease)}).`)}O.fleet=O.fleet.filter(x=>x!==f);saveAll();render()}
function oCrew(g,n){const d=n-O.crews[g];if(d>0){const c=d*HIRE;O.money-=c;led(monthKey(now())).cost.staff+=c}O.crews[g]=Math.max(0,n);saveAll();render()}
function oLoan(amt){if(amt>0){if(O.loan.rem+amt>D_().cap*2)return toast('Mehr Kredit gibt die Bank gerade nicht.');O.money+=amt;O.loan.rem+=amt}else{const p=Math.min(O.money,O.loan.rem);if(p<=0)return;O.money-=p;O.loan.rem-=p}
 const i=.06/12;O.loan.pay=O.loan.rem>0?Math.round(O.loan.rem*i/(1-Math.pow(1+i,-120))):0;saveAll();render()}
function oClaim(id){if(O.active)return toast('Du hast schon einen Flug übernommen.');const x=insts(now()-HR,now()+6*HR,'dep').find(q=>q.id===id);if(!x)return;if(cxReason(x))return toast('Dieser Flug fällt aus.');
 O.claims[id]={x,st:'plan'};O.active=id;O.last=null;if(O.loc!==x.f){O.note=`Du fliegst als Passagier mit nach ${A[x.f].c}.`;O.loc=x.f}O.tab='flight';saveAll();render();scrollTo(0,0)}
function oAbort(){const c=O.claims[O.active];if(!c)return;c.st='rel';if(c.x.arr<=now())settle(c.x);O.active=null;saveAll();render();toast('Eine Crew der Firma übernimmt. Ohne Folgen.')}
function oComplete(inp){const c=O.claims[O.active];if(!c)return;const x=c.x,items=[];let sc=100;const add=(t,v)=>{items.push([t,v]);sc+=v};landItems(inp.fpm,add);
 const arrDl=Math.round((c.on-x.arr)/MIN);if(arrDl<=15)add(`Pünktlich (${arrDl<=0?'vor Plan':'+'+arrDl+' min'})`,2);else add(`Ankunft +${arrDl} min`,arrDl>60?-20:-8);
 if(inp.fuel>0){const a=fAc(fItem(x.fid)),r=inp.fuel/(a.burn*x.bm/60);if(r<.97)add('Sparsamer Kraftstoffverbrauch',3);else if(r>1.1)add('Kraftstoff deutlich über Plan',-5)}extraItems(inp,add,false);sc=clamp(Math.round(sc),0,100);
 const save=Math.round(CREWC[grpOf(fAc(fItem(x.fid)))]/60);const e=settle(x,{late:arrDl>15,save});O.rep=clamp(O.rep+(sc-60)/12,0,100);const xp=Math.round(inp.block/60*25+sc*.6);O.xp+=xp;c.st='done';O.active=null;O.loc=x.t;
 O.log.unshift({at:c.off||now(),fn:O.air.icao+x.fn,f:x.f,t:x.t,ac:e?acName(e.a)+' · '+e.a.reg:'',c:'Eigene Airline',bm:inp.block,fpm:inp.fpm,sc,pay:e?e.profit:0});
 O.last={x,sc,items,e,save,xp,rep:Math.round((sc-60)/12),total:(e?e.profit:0)+save};saveAll();render();scrollTo(0,0)}

/* ---------- Ansichten ---------- */
function oTop(){const L=led(monthKey(now())),pr=L.rev.tix+L.rev.anc+L.rev.oth-Object.values(L.cost).reduce((a,b)=>a+b,0);
 return headHTML({op:`Inhaber · ${esc(O.air.n)} · ${esc(O.air.icao)} · „${esc(O.air.cs)}“ · ${M_().n} · ${D_().n}`,pilot:O.pilot,rank:'Inhaber',pr:Math.min(100,O.rep),xpTxt:`Ruf ${Math.round(O.rep)} / 100`,
 stats:[['Konto',`<span class="${O.money<0?'warn':''}">${mio(O.money)}</span>`],['Ergebnis Monat',`${pr>=0?'+':''}${mio(pr)}`],['Flotte',`${O.fleet.length} <small>· ${O.routes.length} Strecken</small>`],['Zeit',clockHTML(),'clk'],['Kraftstoff',`${fuelP(dayKey(now())).toLocaleString('de-DE')} <small>€/kg</small>`]]})
 +tabsHTML([['dash','Übersicht'],['plan','Flugplan'],['flight',O.active?'Aktiver Flug ●':'Flug'],['fleet','Flotte & Markt'],['routes','Strecken'],['staff','Personal'],['fin','Finanzen'],['log','Logbuch'],['company','Firma']],O.tab)}
function netMap(key,hi){const hub=A[O.hub];mapQueue({key,routes:O.routes.map(r=>({a:hub,b:A[r.t],hi:r.id===hi})),marks:[{a:hub,cls:'here',label:hub.i+' · '+hub.c,bold:1},...O.routes.map(r=>({a:A[r.t],label:r.t,bold:r.id===hi}))]})}
function pnl(L){const rev=L.rev.tix+L.rev.anc+L.rev.oth,cost=Object.values(L.cost).reduce((a,b)=>a+b,0);return{rev,cost,res:rev-cost}}
function oDash(){const L=led(monthKey(now())),P=pnl(L),up=insts(now(),now()+12*HR,'dep').slice(0,6);netMap('own-net');
 const hint=!O.fleet.length?'Starte im Tab „Flotte & Markt“: Kauf oder least dein erstes Flugzeug.':!O.routes.length?'Leg im Tab „Strecken“ deine erste Strecke an.':Object.keys(need()).some(g=>O.crews[g]<need()[g])?'Dir fehlen Crews. Im Tab „Personal“ stellst du sie mit einem Klick ein.':null;
 return `${O.note?`<p class="notice">${esc(O.note)} <button data-a="onote">OK</button></p>`:''}${hint?`<p class="notice"><span><b>Nächster Schritt:</b> ${hint}</span></p>`:''}
 <div class="tot"><div><b>${mio(O.money)}</b><span>Kontostand</span></div><div><b class="${P.res<0?'neg':'pos'}">${P.res>=0?'+':''}${mio(P.res)}</b><span>Ergebnis ${MON[+monthKey(now()).slice(5)-1]}</span></div>
 <div><b>${L.seats?Math.round(L.pax/L.seats*100)+' %':'–'}</b><span>Auslastung</span></div><div><b>${L.fl?Math.round(L.otp/L.fl*100)+' %':'–'}</b><span>Pünktlichkeit</span></div><div><b>${L.fl}</b><span>Flüge diesen Monat</span></div>${O.loan.rem>0?`<div><b>${mio(O.loan.rem)}</b><span>Kredit offen</span></div>`:''}</div>
 <div class="boardg"><section class="mapc">${mapHTML(`<div class="sel"><b>Streckennetz ab ${O.hub}</b><span>${O.routes.length} Strecken · ${O.fleet.length} Flugzeuge</span></div>`)}</section>
 <section><h2>Nächste Abflüge</h2>${up.length?`<table><tbody>${up.map(x=>`<tr><td><b>${esc(O.air.icao)}${x.fn}</b></td><td>${x.f} → ${x.t}</td><td class="num">${fH(x.dep)}</td><td>${cxReason(x)?'<span class="neg small">fällt aus</span>':''}</td></tr>`).join('')}</tbody></table>`:'<p class="empty">Keine Abflüge in den nächsten 12 Stunden.</p>'}
 <h2 style="margin-top:24px">Betriebsprotokoll</h2>${O.feed.length?`<ul class="feed">${O.feed.slice(0,14).map(f=>`<li><span class="small">${fT(f.t)}</span> ${esc(f.txt)}</li>`).join('')}</ul>`:'<p class="empty">Noch ruhig hier.</p>'}</section></div>`}
function oPlan(){const t=now(),xs=insts(t-2*HR,t+48*HR,'dep');netMap('own-plan');
 return `<h2>Flugplan · nächste 48 Stunden</h2><p class="small" style="margin-top:-6px">Jeden Flug kannst du selbst übernehmen. Dann fliegst du ihn im Sim, sparst die Crewkosten und deine Leistung zählt für den Ruf. Fliegst du nicht, macht es eine Crew der Firma.</p>
 ${xs.length?`<div class="scroll"><table class="stack"><thead><tr><th>Flug</th><th>Strecke</th><th class="num">Abflug</th><th class="num">Ankunft</th><th>Flugzeug</th><th>Status</th></tr></thead><tbody>${xs.map(x=>{const f=fItem(x.fid),a=fAc(f),cx=cxReason(x),c=O.claims[x.id];
 const st=cx?`<span class="neg small">fällt aus: ${esc(cx)}</span>`:c&&c.st!=='rel'?(c.st==='done'?'<b class="pos">von dir geflogen</b>':'<b class="pos">von dir übernommen</b>'):x.arr<=t?'gelandet':x.dep<=t?'unterwegs':(!O.active&&x.dep<t+6*HR&&x.dep>t-30*MIN?`<button class="pri" data-a="oclaim" data-id="${esc(x.id)}">Selbst fliegen</button>`:'geplant');
 return `<tr><td><b>${esc(O.air.icao)}${x.fn}</b></td><td><b>${x.f} → ${x.t}</b><br><span class="small">${esc(A[x.t].c)}</span></td><td class="num">${fT(x.dep)}</td><td class="num">${fH(x.arr)}</td><td>${a?esc(a.icao)+' · '+esc(f.reg):'–'}</td><td>${st}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="empty">Noch keine Flüge geplant. Leg zuerst eine Strecke an.</p>'}${mapHTML()}`}
function oFlight(){const c=O.claims[O.active];if(!c)return O.last?oResult():'<p class="empty">Kein aktiver Flug. Im Flugplan kannst du jeden Flug selbst übernehmen.</p>';
 const x=c.x,f=fItem(x.fid),a=fAc(f),F=A[x.f],T=A[x.t],fl=cruiseFL(x.d,a),trip=a.burn*x.bm/60,fuel=Math.round((trip+a.burn+200)/100)*100,alt=altnFor(T,a.rwy),e=econX(x);
 const sb=sbLink({airline:O.air.icao,fltnum:x.fn,type:a.sbid||a.sb,orig:x.f,dest:x.t,dep:x.dep,bm:x.bm,reg:f.reg,pax:e.pax,fl,altn:alt?alt.a.i:'',cpt:O.pilot});
 mapQueue({key:'ownfl-'+x.id,routes:[{a:F,b:T,hi:1}],marks:[{a:F,cls:'here',label:F.i,bold:1},{a:T,label:T.i+' · '+T.c,bold:1}]});
 const plan=`${O.air.icao}${x.fn} · „${O.air.cs} ${x.fn}“\n${x.f} → ${x.t}\n${acName(a)} · ${f.reg}\nAbflug ${fT(x.dep)} (${fZ(x.dep)})\nBlock ${hm(x.bm)} h · FL${fl} · Block Fuel ca. ${fuel} kg\nPax ${e.pax}/${e.seats}\nAusweich ${alt?alt.a.i:'–'}`;
 return `<div class="fl"><section class="card"><span class="bd">Eigene Airline</span><div class="big-rt" style="margin:12px 0 4px">${F.i}<span class="ar"></span>${T.i}</div><p class="city" style="margin:0 0 16px">${esc(F.c)} → ${esc(T.c)}</p>
 <dl class="kv"><dt>Flug</dt><dd>${esc(O.air.icao)}${x.fn} · „${esc(O.air.cs)} ${x.fn}“</dd><dt>Flugzeug</dt><dd>${esc(acName(a))} · ${esc(f.reg)}</dd><dt>Abflug</dt><dd>${fT(x.dep)} · ${fZ(x.dep)}</dd><dt>Ankunft plan</dt><dd>${fH(x.arr)}</dd>
 <dt>Distanz</dt><dd>${x.d} nm</dd><dt>Blockzeit</dt><dd>${dur(x.bm)}</dd><dt>Reiseflughöhe</dt><dd>FL${fl}</dd><dt>Block Fuel</dt><dd>ca. ${kg(fuel)}</dd><dt>Ausweich</dt><dd>${alt?`${alt.a.i} · ${esc(alt.a.c)}`:'–'}</dd><dt>Passagiere</dt><dd>${e.pax} von ${e.seats}</dd></dl>
 <div class="btns"><button data-a="copy" data-id="plan">Flugplan kopieren</button><a class="btnl" href="${esc(sb)}" target="_blank" rel="noopener">Flugplan in SimBrief erstellen</a></div><textarea id="plan" hidden readonly>${esc(plan)}</textarea></section>
 <section class="card"><h3>Ablauf</h3>${phaseBox(c,x.dep)}${c.st==='deb'?`<h3 style="margin-top:20px">Debriefing</h3>${debForm(Math.round((c.on-c.off)/MIN),0,1)}`:'<p class="small">Off-Block beim Zurückschieben, On-Block an der Parkposition.</p>'}
 <div class="btns"><button data-a="oabort">${c.st==='plan'?'Doch nicht selbst fliegen':'Flug an die Crew abgeben'}</button></div><p class="small">Ohne Folgen. Dann fliegt eine Crew der Firma.</p></section></div>${mapHTML()}`}
function oResult(){const L=O.last;return resultHTML(Object.assign({msgs:[`${L.e?L.e.pax:0} Passagiere an Bord, Auslastung ${L.e?Math.round(L.e.lf*100):0} %.`]},L),`Gelandet in ${esc(A[L.x.t].c)} · ${O.air.icao}${L.x.fn}`,[['Flugergebnis für die Firma',L.e?L.e.profit:0],['Gesparte Crewkosten',L.save]]).replace('data-id="roster"','data-id="plan"').replace('Zum Dienstplan','Zum Flugplan')}
function oFleet(){const nd=need();netMap('own-fleet');
 return `<h2>Flotte</h2>${O.fleet.length?`<div class="scroll"><table class="stack"><thead><tr><th>Kennzeichen</th><th>Typ</th><th>Besitz</th><th class="num">Alter</th><th class="num">Blockstunden</th><th class="num">Einsatz</th><th>Status</th><th></th></tr></thead><tbody>
 ${O.fleet.map(f=>{const a=fAc(f),u=util(f.id);return `<tr><td><b>${esc(f.reg)}</b></td><td>${a?esc(acName(a)):'?'}<br><span class="small">${a?seatsOf(a)+' Sitze':''}</span></td><td>${f.mode==='buy'?'Eigentum':'Leasing '+eur(f.lease)+'/Monat'}</td><td class="num">${(f.age||0).toFixed(1)} J.</td><td class="num">${Math.round(f.bh||0)} h</td><td class="num">${Math.round(u)} / 140 h pro Woche</td>
 <td>${f.from>now()?'Auslieferung '+fT(f.from):'<b class="pos">einsatzbereit</b>'}</td><td><button data-a="odisp" data-id="${f.id}">${f.mode==='buy'?'Verkaufen':'Zurückgeben'}</button></td></tr>`}).join('')}</tbody></table></div>`:'<p class="empty">Noch keine Flugzeuge. Schau unten in den Markt.</p>'}
 <h2 style="margin-top:28px">Markt</h2><p class="small" style="margin-top:-6px">Neue Angebote jeden Tag. Gebrauchte sind in 6 Stunden da, Neubestellungen in 2 Tagen. Leasing kostet zwei Monatsraten als Anzahlung.</p>
 <div class="g2">${O.market.list.map(m=>{const a=getAc(m.key);return `<div class="card qual"><h3>${esc(acName(a))}</h3><p>${m.age?m.age+' Jahre alt, gebraucht':'Neu ab Werk'} · ${seatsOf(a)} Sitze (${M_().n}) · ${a.range.toLocaleString('de-DE')} nm</p>
 <dl class="kv"><dt>Kaufpreis</dt><dd>${mio(m.price)}</dd><dt>Leasing</dt><dd>${eur(m.lease)} / Monat</dd></dl><div class="btns" style="margin:0"><button class="pri" data-a="obuy" data-id="${m.id}"${O.money<m.price?' disabled':''}>Kaufen</button><button data-a="olease" data-id="${m.id}">Leasen</button></div></div>`}).join('')}</div>
 <form data-f="oorder" class="card" style="margin-top:16px;display:grid;gap:12px"><h3>Neu beim Hersteller bestellen</h3><div class="g2"><label>Typ<select name="k">${allAc().filter(a=>a.seg!=='jet'||a.cls==='B').map(a=>`<option value="${a.key}">${esc(acName(a))} · ${mio(acVal(a))} · ${eur(leaseOf(a,0))}/Monat</option>`).join('')}</select></label>
 <label>Art<select name="m"><option value="lease">Leasen</option><option value="buy">Kaufen</option></select></label></div><div><button class="pri">Bestellen</button></div><p class="small">Hier stehen auch deine eigenen Muster aus der Werkstatt.</p></form>${mapHTML()}`}
function routeForm(){const fl=O.fleet.filter(f=>fAc(f));if(!fl.length)return'<p class="empty">Du brauchst zuerst ein Flugzeug.</p>';const hub=A[O.hub];
 return `<form data-f="oroute" class="card" style="display:grid;gap:12px"><h3>Neue Strecke ab ${O.hub}</h3><div class="g2">
 <label>Flugzeug<select name="fid" id="rfid">${fl.map(f=>{const a=fAc(f);return `<option value="${f.id}">${esc(f.reg)} · ${esc(acName(a))} · frei ${Math.round(140-util(f.id))} h/Woche</option>`}).join('')}</select></label>
 <label>Ziel<select name="t" id="rt">${destOpts(fl[0].id)}</select></label><label>Flüge pro Woche (je Richtung)<input name="freq" type="number" min="1" max="28" value="7"></label>
 <label>Erster Abflug (deutsche Zeit)<input name="dep" type="time" value="07:00"></label><label>Preisstufe<select name="tier">${Object.keys(TIER).map(k=>`<option value="${k}"${k==='mid'?' selected':''}>${TIER[k].n}</option>`).join('')}</select></label></div>
 <p class="small" id="rprev"></p><div><button class="pri">Strecke eröffnen</button></div></form>`}
function destOpts(fid){const a=fAc(fItem(fid)),hub=A[O.hub];if(!a)return'';const L=APL.filter(x=>x.i!==hub.i&&x.rwy>=a.rwy&&dist(hub,x)<=a.range*.9&&dist(hub,x)>=80).map(x=>({x,d:Math.round(dist(hub,x))}));const best=L.filter(o=>!O.routes.some(r=>r.t===o.x.i)).sort((p,q)=>(q.x.sz-p.x.sz)||(Math.abs(p.d-Math.min(900,a.range*.4))-Math.abs(q.d-Math.min(900,a.range*.4))))[0];return L.sort((p,q)=>p.x.c.localeCompare(q.x.c,'de')).map(o=>`<option value="${o.x.i}"${best&&o===best?' selected':''}>${esc(o.x.c)} · ${o.x.i} · ${o.d} nm</option>`).join('')}
function routePreview(){const p=$('#rprev');if(!p)return;const fid=$('#rfid').value,t=$('#rt').value,freq=+($('[name=freq]').value)||1,tier=$('[name=tier]').value,f=fItem(fid),a=fAc(f);if(!a||!t)return;
 const r={id:'tmp',t,fid,freq,tier,dep:'07:00',fn:0,created:0},rot=rotMin(r,a),u=util(fid)+freq*rot/60,x={id:'tmp|x',rid:'tmp',d:Math.round(dist(A[O.hub],A[t])),bm:blockMin(dist(A[O.hub],A[t]),a.kt),dep:now(),fid,t};
 O.routes.push(r);const e=econX(x);O.routes.pop();
 p.innerHTML=`Blockzeit ${dur(x.bm)} je Richtung · Umlauf ${dur(rot)} · Flugzeug danach <b class="${u>140?'neg':''}">${Math.round(u)} / 140 h pro Woche</b> · erwartet ca. <b>${Math.round(e.lf*100)} %</b> Auslastung, <b class="${e.profit<0?'neg':'pos'}">${e.profit>=0?'+':''}${eur(e.profit)}</b> pro Flug (ohne Fixkosten).`}
function oRoutes(){netMap('own-routes');return `<div class="fl"><section>${routeForm()}</section><section>${mapHTML()}</section></div>
 <h2 style="margin-top:28px">Strecken</h2>${O.routes.length?`<div class="scroll"><table class="stack"><thead><tr><th>Strecke</th><th>Flugzeug</th><th class="num">Pro Woche</th><th class="num">Abflug</th><th>Preis</th><th class="num">Auslastung</th><th class="num">Ergebnis bisher</th><th></th></tr></thead><tbody>
 ${O.routes.map(r=>{const f=fItem(r.fid),s=O.rs[r.id];return `<tr><td><b>${O.hub} ⇄ ${r.t}</b><br><span class="small">${esc(A[r.t].c)} · ${esc(O.air.icao)}${r.fn}/${r.fn+1}</span></td><td>${f?esc(f.reg):'–'}</td>
 <td class="num"><button data-a="ofreq" data-id="${r.id}|-1" aria-label="Weniger">−</button> ${r.freq} <button data-a="ofreq" data-id="${r.id}|1" aria-label="Mehr">+</button></td><td class="num">${r.dep}</td><td>${TIER[r.tier].n}</td>
 <td class="num">${s&&s.seats?Math.round(s.pax/s.seats*100)+' %':'–'}</td><td class="num ${s&&s.profit<0?'neg':''}">${s?eur(s.profit):'–'}</td><td><button data-a="odelr" data-id="${r.id}">Einstellen</button></td></tr>`}).join('')}</tbody></table></div>`:'<p class="empty">Noch keine Strecken.</p>'}`}
function oStaff(){const nd=need();return `<h2>Personal</h2><p class="small" style="margin-top:-6px">Pro Flugzeug brauchst du etwa ${CREWN.R} Crews (Langstrecke ${CREWN.W}). Eine Crew umfasst Cockpit und Kabine. Einstellen kostet einmalig ${eur(HIRE)} Schulung. Fehlen Crews, fallen Flüge aus.</p>
 <div class="g2">${['R','N','W'].map(g=>`<div class="card qual"><h3>${GN[g]}</h3><p>Benötigt: <b>${nd[g]}</b> · Angestellt: <b class="${O.crews[g]<nd[g]?'neg':'pos'}">${O.crews[g]}</b><br>${eur(CREWC[g])} pro Crew und Monat</p>
 <div class="btns" style="margin:0"><button data-a="ocrew" data-id="${g}|-1">−1</button><button data-a="ocrew" data-id="${g}|1">+1</button><button class="pri" data-a="ocrew" data-id="${g}|=">Auf Bedarf setzen</button></div></div>`).join('')}</div>
 <p class="small">Personalkosten aktuell: ${eur(Object.keys(O.crews).reduce((s,g)=>s+O.crews[g]*CREWC[g],0))} pro Monat.</p>`}
const CN={fuel:'Kraftstoff',fees:'Gebühren & Handling',mx:'Wartung',staff:'Personal',lease:'Leasing',loan:'Kredit',ins:'Versicherung',od:'Dispozinsen'};
function oFin(){const ks=Object.keys(O.led).sort().reverse(),cur=monthKey(now()),L=led(cur),P=pnl(L),hist=ks.slice(0,6).reverse(),mx=Math.max(1,...hist.map(k=>Math.abs(pnl(O.led[k]).res)));
 return `<div class="fl"><section class="card"><h3>${fMonth(cur)} (laufend)</h3><table><tbody><tr><td>Ticketumsatz</td><td class="num">${eur(L.rev.tix)}</td></tr><tr><td>Zusatzerlöse</td><td class="num">${eur(L.rev.anc)}</td></tr>${L.rev.oth?`<tr><td>Gesparte Crewkosten</td><td class="num">${eur(L.rev.oth)}</td></tr>`:''}
 ${Object.keys(CN).filter(k=>L.cost[k]).map(k=>`<tr><td>${CN[k]}</td><td class="num neg">−${eur(L.cost[k])}</td></tr>`).join('')}<tr><th>Ergebnis</th><th class="num ${P.res<0?'neg':'pos'}">${eur(P.res)}</th></tr>
 ${L.capex?`<tr><td class="small">Flugzeugkäufe (nicht im Ergebnis)</td><td class="num small">${eur(L.capex)}</td></tr>`:''}</tbody></table>
 <p class="small">${L.fl} Flüge · ${L.cx} ausgefallen · Auslastung ${L.seats?Math.round(L.pax/L.seats*100):0} % · Pünktlichkeit ${L.fl?Math.round(L.otp/L.fl*100):0} %</p></section>
 <section class="card"><h3>Kredit</h3><p>Offen: <b>${mio(O.loan.rem)}</b>${O.loan.pay?` · Rate ${eur(O.loan.pay)} pro Monat (6 % Zinsen, 10 Jahre)`:''}</p>
 <div class="btns">${[1e6,5e6,10e6].map(v=>`<button data-a="oloan" data-id="${v}">+${mio(v)}</button>`).join('')}<button data-a="oloan" data-id="0"${O.loan.rem>0&&O.money>0?'':' disabled'}>Tilgen</button></div>
 <p class="small">${O.diff==='easy'?'Im entspannten Modus kann die Firma nicht pleitegehen.':O.money<0?'Du bist im Minus und zahlst Dispozinsen. Verkauf Flugzeuge, stell schwache Strecken ein oder nimm einen Kredit.':'Im Minus fallen Dispozinsen an, aber es gibt kein Game Over.'}</p></section></div>
 <h2 style="margin-top:28px">Monate</h2>${hist.length?`<div class="bars">${hist.map(k=>{const r=pnl(O.led[k]).res;return `<div class="brow"><span>${MON[+k.slice(5)-1].slice(0,3)} ${k.slice(2,4)}</span><div class="btrack"><i class="${r<0?'bneg':''}" style="width:${Math.abs(r)/mx*100}%"></i></div><b class="num ${r<0?'neg':''}">${mio(r)}</b></div>`}).join('')}</div>`:''}
 <div class="scroll" style="margin-top:16px"><table class="stack"><thead><tr><th>Monat</th><th class="num">Umsatz</th><th class="num">Kosten</th><th class="num">Ergebnis</th><th class="num">Flüge</th><th class="num">Auslastung</th><th class="num">OTP</th></tr></thead><tbody>
 ${ks.map(k=>{const M=O.led[k],p=pnl(M);return `<tr><td>${fMonth(k)}</td><td class="num">${eur(p.rev)}</td><td class="num">${eur(p.cost)}</td><td class="num ${p.res<0?'neg':'pos'}">${eur(p.res)}</td><td class="num">${M.fl}</td><td class="num">${M.seats?Math.round(M.pax/M.seats*100)+' %':'–'}</td><td class="num">${M.fl?Math.round(M.otp/M.fl*100)+' %':'–'}</td></tr>`}).join('')}</tbody></table></div>`}
function oCompany(){return `<div class="fl"><section class="card"><h3>Airline</h3><form data-f="oair" style="display:grid;gap:14px">${airFields(O.air)}<p class="small">Basis <b>${O.hub} · ${esc(A[O.hub].c)}</b> · ${M_().n} · Schwierigkeit ${D_().n}</p><div><button class="pri">Speichern</button></div></form></section>
 <section class="card"><h3>SimBrief-Daten der Flotte</h3>${O.fleet.map((f,i)=>{const a=fAc(f);return a?`<details><summary>${esc(acName(a))} · ${esc(f.reg)}</summary>${afBlock(a,`${O.air.n} (${O.air.icao})`,'oaf'+i)}</details>`:''}).join('')||'<p class="small">Noch keine Flotte.</p>'}${SBHOW('dem jeweiligen Basismuster')}</section></div>${vWorkshop()}${vSave()}`}
function oSetup(){const r=rndAirline();$('#app').innerHTML=`<header class="top hero"><div class="tin"><div class="who"><div class="op">Neue Karriere · Airline-Inhaber</div><h1>Left Seat</h1>
 <p>Gründe deine eigene Airline. Kauf oder least Flugzeuge, stell Crews ein, eröffne Strecken und flieg jeden Flug selbst, wenn du Lust hast. Die Firma läuft in Echtzeit weiter.</p></div></div></header>
 <main class="band"><div class="wrap fl"><form data-f="ostart" class="card" style="display:grid;gap:14px"><h3>Airline gründen</h3><label>Dein Name<input name="pilot" required value="${esc((AL&&AL.pilot)||(J&&J.pilot)||'')}"></label>${airFields(r)}
 <label>Basis (Hub)<select name="hub">${apOpts('EDDF',a=>a.sz>=2)}</select></label>
 <fieldset><legend>Geschäftsmodell</legend>${Object.keys(MODEL).map(k=>`<label class="chk"><input type="radio" name="model" value="${k}"${k==='lc'?' checked':''}>${MODEL[k].n} <span class="small">${k==='lc'?'mehr Sitze, günstige Tickets, Zusatzerlöse':'weniger Sitze, höhere Preise'}</span></label>`).join('')}</fieldset>
 <fieldset><legend>Schwierigkeit</legend>${Object.keys(DIFF).map(k=>`<label class="chk"><input type="radio" name="diff" value="${k}"${k==='easy'?' checked':''}><span><b>${DIFF[k].n}</b> <span class="small">${DIFF[k].d}</span></span></label>`).join('')}</fieldset>
 <div class="btns" style="margin:0"><button class="pri big">Airline gründen</button><button type="button" data-a="mode">Zurück</button></div></form>
 <section class="card"><h3>So läuft's</h3><dl class="kv"><dt>Flotte</dt><dd>Täglich neue Angebote auf dem Markt, gebraucht oder neu, kaufen oder leasen.</dd><dt>Personal</dt><dd>Crews pro Flugzeugklasse, mit einem Klick auf Bedarf setzen.</dd>
 <dt>Strecken</dt><dd>Ziel, Flugzeug, Flüge pro Woche, Abflugzeit und Preisstufe. Die App zeigt dir vorher die erwartete Auslastung.</dd><dt>Betrieb</dt><dd>Läuft in Echtzeit weiter, auch wenn die App zu ist. Beim nächsten Öffnen wird nachgerechnet.</dd>
 <dt>Selbst fliegen</dt><dd>Jeden Flug kannst du übernehmen und im Sim fliegen, mit SimBrief und Off-/On-Block.</dd><dt>Finanzen</dt><dd>Monatsabschluss mit Umsatz, Kosten, Auslastung und Pünktlichkeit. Bald auch mit deinem Bruder im Multiplayer.</dd></dl></section></div></main>`}
