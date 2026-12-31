/* Left Seat – Neu ab Werk: Katalog mit Filter, Datenblatt, Vergleich, Merkliste,
   Herstellerverhandlung mit Stückzahl, Lieferslots, Kaufoptionen und Inzahlungnahme. */
const NWOF0={q:'',mfr:'',cat:'',smin:'',smax:'',rmin:'',rwy:'',pmax:'',own:0,fit:0,star:0,sort:'name'};
const NWOF=(()=>{try{return Object.assign({},NWOF0,JSON.parse(localStorage.getItem('ls-ordf')||'{}'))}catch(e){return Object.assign({},NWOF0)}})();
const nwoSaveF=()=>{try{localStorage.setItem('ls-ordf',JSON.stringify(NWOF))}catch(e){}};
const NWOST=(()=>{try{return new Set(JSON.parse(localStorage.getItem('ls-ostar')||'[]'))}catch(e){return new Set()}})();
const nwoSaveSt=()=>{try{localStorage.setItem('ls-ostar',JSON.stringify([...NWOST]))}catch(e){}};
const NWOC=new Set();let NWOX=null;
const OCAT={TP:'Turboprop',R:'Regionaljet',N:'Kurz-/Mittelstrecke',W:'Langstrecke',F:'Frachter',V:'VIP-Jet'};
const ocat=a=>isFr(a)?'F':a.seg==='jet'?'V':a.kt<380?'TP':grpOf(a);
const acCapTxt=a=>isFr(a)?(plOf(a)/1000).toFixed(0)+' t':seatsOf(a)+' Sitze';
const burnPer=a=>isFr(a)?a.burn/Math.max(1,plOf(a)/1000):a.burn/Math.max(1,seatsOf(a));
/* wie viele eigene Strecken kann der Typ fliegen (Reichweite, Piste, Fracht/Passagiere) */
function fitOf(a){const R=O.routes||[];let n=0;for(const r of R){const cg=typeof rk==='function'&&rk(r)==='cargo';if(cg&&!(isFr(a)||a.qc))continue;if(!cg&&isFr(a))continue;if(rtOk(a,r.t,typeof rH==='function'?rH(r):O.hub))n++}return{n,of:R.length}}
/* gemeinsamer Filter für Katalog und Gebrauchtmarkt */
function acMatch(a,F,price){if(F.q&&!acName(a).toLowerCase().includes(String(F.q).toLowerCase()))return false;if(F.mfr&&a.mfr!==F.mfr)return false;if(F.cat&&ocat(a)!==F.cat&&!(F.cat==='R'&&ocat(a)==='TP'&&false))return false;
 const cap=isFr(a)?plOf(a)/1000:seatsOf(a);if(F.smin&&cap<+F.smin)return false;if(F.smax&&cap>+F.smax)return false;if(F.rmin&&a.range<+F.rmin)return false;if(F.rwy&&a.rwy>+F.rwy)return false;
 if(F.pmax&&price>+F.pmax*1e6)return false;if(F.own&&!O.fleet.some(f=>f.key===a.key||(fAc(f)||{}).n===a.n))return false;if(F.fit){const q=fitOf(a);if(!q.n||q.n<q.of)return false}return true}
function nwoPool(){return allAc().filter(a=>(a.seg!=='jet'||a.cls==='B')&&ctOk(a))}
/* ---------- Verhandlung ---------- */
const hdeals=()=>O.hdeal||(O.hdeal={});
function maxDisc(key,qty,mode){const a=getAc(key);let d=.08+Math.min(.07,(Math.max(1,qty)-1)*.0175);if(a&&O.fleet.some(f=>(fAc(f)||{}).mfr===a.mfr))d+=.02;if(O.fleet.some(f=>f.key===key))d+=.03;d=Math.min(.2,d);return mode==='lease'?d*.5:d}
function listOf(key,mode){const a=getAc(key);if(!a)return 0;return mode==='lease'?leaseOf(a,0):acVal(a)}
function dealFor(key,mode,qty){const D=hdeals()[key];if(!D||D.mode!==mode||D.qty!==qty)return null;return D}
function dealPrice(key,mode,qty){const D=dealFor(key,mode,qty);return D&&D.st==='won'&&D.until>now()?D.price:null}
function nwoBid(key,mode,qty,v){const a=getAc(key);if(!a)return;const t=now(),Dall=hdeals();let D=Dall[key];
 if(D&&D.cool>t)return toast(`${a.mfr} will gerade nicht verhandeln – wieder ab ${fT(D.cool)}.`);
 if(!D||D.mode!==mode||D.qty!==qty||D.st==='won'||D.st==='no'){const list=listOf(key,mode),md=maxDisc(key,qty,mode),fl=list*(1-md*rr(.75,1,key+t));D=Dall[key]={mode,qty,list,floor:Math.round(fl/(mode==='lease'?1e3:1e5))*(mode==='lease'?1e3:1e5),md,log:[],st:'new'}}
 const unit=mode==='lease'?1e3:1e5;v=Math.round(v/unit)*unit;if(!(v>0))return;
 D.log.push({t,w:'me',txt:`Unser Angebot: ${mode==='lease'?eur(v)+'/Monat':eur(v)} je Flugzeug${qty>1?` bei ${qty} Stück`:''}.`});
 if(D.st==='counter'&&D.ask&&v>=D.ask){D.st='won';D.price=D.ask;D.until=t+48*HR;D.log.push({t,w:'s',txt:`Abgemacht: ${mode==='lease'?eur(D.price)+'/Monat':eur(D.price)} je Flugzeug. Gilt 48 Stunden.`});feedU(`${a.mfr}: Einigung für ${qty}× ${acName(a)}.`);saveAll();return}
 D.bid=v;D.st='wait';D.due=t+Math.round(rr(1,6,key+v)*HR);saveAll();toast(`Angebot an ${a.mfr} geschickt – Antwort bis spätestens ${fT(D.due)}.`)}
function nwoAnswer(key,D){const a=getAc(key),t=now(),lab=v=>D.mode==='lease'?eur(v)+'/Monat':eur(v),unit=D.mode==='lease'?1e3:1e5;
 if(D.bid>=D.floor){D.st='won';D.price=D.bid;D.until=t+48*HR;D.log.push({t,w:'s',txt:`Einverstanden: ${lab(D.price)} je Flugzeug. Gilt 48 Stunden.`});feedU(`${a?a.mfr:'Hersteller'} nimmt euer Angebot für ${acName(a||{n:''})} an.`)}
 else if(D.bid>=D.list*(1-D.md*1.8)){D.st='counter';D.ask=Math.round(Math.max(D.floor*1.01,D.bid+(D.list-D.bid)*.45)/unit)*unit;D.log.push({t,w:'s',txt:`Gegenangebot: ${lab(D.ask)} je Flugzeug.`});feedU(`${a?a.mfr:'Hersteller'} macht ein Gegenangebot für ${acName(a||{n:''})}.`)}
 else{D.st='no';D.cool=t+24*HR;D.log.push({t,w:'s',txt:'Das ist weit weg von jedem realistischen Preis. Wir melden uns morgen wieder.'});feedU(`${a?a.mfr:'Hersteller'} ist verstimmt und verhandelt 24 Stunden nicht.`)}}
function nwoAccept(key){const D=hdeals()[key];if(!D||D.st!=='counter')return;D.st='won';D.price=D.ask;D.until=now()+48*HR;D.log.push({t:now(),w:'me',txt:'Wir nehmen euer Gegenangebot an.'});saveAll();toast('Gegenangebot angenommen – Preis gilt 48 Stunden.')}
/* ---------- Bestellen ---------- */
const SLOTS={all:'alle zusammen',7:'einer alle 7 Tage',14:'einer alle 14 Tage',half:'Hälfte jetzt, Rest in 4 Wochen'};
function tradeOk(f){if(f.mode!=='buy')return'nur gekaufte Flugzeuge';if(f.mx)return'gerade in der Werft';if(f.from>now())return'noch nicht ausgeliefert';if((O.series||[]).some(S=>S.fid===f.id&&(!S.to||S.to>=dayKey(now()))))return'noch in Umläufen eingeplant';if((mk().sell||[]).some(s=>s.fid===f.id))return'steht zum Verkauf';return''}
const tradeVal=f=>Math.round(fVal(f)*.95/1e5)*1e5;
function nwoCalc(){const a=getAc(CFS.key);if(!a)return null;const c=CFS.cfg,m=CFS.m||'buy',n=Math.max(1,Math.min(10,+CFS.qty||1)),ex=Math.max(0,cfgCost(c,a)-cfgCost(isFr(a)?frDef():cfgDef(a),a));
 const dp=dealPrice(CFS.key,m,n),base=dp!=null?dp:listOf(CFS.key,m),unit=m==='lease'?base+Math.round(ex*.0075/1e3)*1e3:base+ex,T=+(CFS.lt||36);
 const rate=m==='lease'?Math.round(unit*(LT[T]||1)/1e3)*1e3:0,price=m==='buy'?unit:acVal(a)+ex,fee=m==='lease'?Math.round(price*LFEE/1e3)*1e3:0,dep=m==='lease'?Math.round(rate*LDEP/1e3)*1e3:0;
 const ti=m==='buy'&&CFS.ti?fItem(CFS.ti):null,tiv=ti&&!tradeOk(ti)?tradeVal(ti):0,on=m==='buy'&&CFS.opt?Math.max(1,Math.min(5,+CFS.optn||1)):0,ofee=Math.round(unit*.01/1e3)*1e3*on;
 const total=m==='buy'?unit*n-tiv+ofee:(fee+dep)*n;return{a,m,n,ex,dp,unit,rate,fee,dep,price,ti,tiv,on,ofee,total,list:listOf(CFS.key,m)}}
function nwoFoot(a,c){const P=nwoCalc(),m=P.m,D=dealFor(CFS.key,m,P.n),over=c.cls&&cabUsed(c)>cabU(a,c)+.01,emp=c.cls&&!cabSeats(c),lab=v=>m==='lease'?eur(v)+'/Monat':mio(v),T=+(CFS.lt||36),t=now();
 const tis=O.fleet.filter(f=>f.mode==='buy');
 const neg=D&&D.st==='wait'?`<p class="small">⏳ Angebot über ${lab(D.bid)} liegt bei ${esc(a.mfr)} – Antwort bis ${fT(D.due)}.</p>`
  :D&&D.st==='counter'?`<p class="small">Gegenangebot von ${esc(a.mfr)}: <b>${lab(D.ask)}</b> je Flugzeug <button class="pri" data-a="nwoacc" data-id="${CFS.key}">Gegenangebot annehmen</button></p>`
  :D&&D.st==='won'&&D.until>t?`<p class="small pos">Verhandelt: ${lab(D.price)} je Flugzeug (Liste ${lab(D.list)}) – gilt bis ${fT(D.until)}.</p>`
  :D&&D.cool>t?`<p class="small warn">${esc(a.mfr)} verhandelt erst wieder ab ${fT(D.cool)}.</p>`:'';
 const canBid=!(D&&(D.st==='wait'||D.cool>t)),sug=D&&D.st==='counter'&&D.bid?(D.bid+D.ask)/2:P.list*(1-maxDisc(CFS.key,P.n,m)*.7);
 return `<div class="cfgfoot">
 <div class="dsph" style="gap:8px;flex-wrap:wrap;align-items:center"><div class="seg">${[['buy','Kaufen'],['lease','Leasen']].map(([k,n])=>`<button type="button" data-a="nwom" data-id="${k}"${m===k?' class="on"':''}>${n}</button>`).join('')}</div>
 <label class="small">Stückzahl <input type="number" id="ordqty" min="1" max="10" value="${P.n}" style="width:60px"></label>
 ${m==='lease'?(()=>{const LC=leaseCap(),fr=Math.max(0,LC.cap-LC.n);return `<span class="small ${fr>=P.n?'pos':'neg'}">${fr?`noch ${fr} Leasing-${fr>1?'Plätze':'Platz'} frei`:'Leasingrahmen voll'}</span>`})():''}
 ${m==='lease'?`<label class="small">Laufzeit <select id="ordlt">${Object.keys(LT).map(k=>`<option value="${k}"${+k===T?' selected':''}>${k} Monate</option>`).join('')}</select></label>`:''}
 ${P.n>1?`<label class="small">Lieferung <select id="ordsl">${Object.entries(SLOTS).map(([k,v])=>`<option value="${k}"${(CFS.sl||'all')===k?' selected':''}>${v}</option>`).join('')}</select></label>`:''}</div>
 <h4 style="margin:10px 0 4px">Mit ${esc(a.mfr)} verhandeln</h4>${neg}
 ${canBid?`<div class="dsph" style="gap:6px;flex-wrap:wrap"><input type="number" id="ordbid" step="${m==='lease'?1000:0.1}" value="${m==='lease'?Math.round(sug/1e3)*1e3:(sug/1e6).toFixed(1)}" style="width:110px" aria-label="Angebot je Flugzeug"><span class="small">${m==='lease'?'€/Monat':'Mio €'} je Flugzeug</span><button data-a="nwobid" data-id="${CFS.key}">${D&&D.st==='counter'?'Neues Angebot':'Angebot abgeben'}</button></div><p class="small" style="margin:2px 0 0">Mehr Stückzahl und Flieger desselben Herstellers in der Flotte geben mehr Spielraum. Zu dreist verärgert den Hersteller für einen Tag.</p>`:''}
 ${m==='buy'?`<h4 style="margin:10px 0 4px">Inzahlungnahme</h4><select id="ordti"><option value="">keinen Flieger in Zahlung geben</option>${tis.map(f=>{const why=tradeOk(f);return `<option value="${f.id}"${CFS.ti===f.id?' selected':''}${why?' disabled':''}>${esc(f.reg)} · ${esc(acName(fAc(f)||{n:''}))} · ${why?why:'Anrechnung '+mio(tradeVal(f))}</option>`}).join('')}</select>
 ${P.n>=2?`<label class="small" style="display:flex;gap:6px;align-items:center;margin-top:8px"><input type="checkbox" id="ordopt"${CFS.opt?' checked':''}> Kaufoptionen auf <input type="number" id="ordoptn" min="1" max="5" value="${Math.max(1,Math.min(5,+CFS.optn||1))}" style="width:50px"> weitere zum gleichen Preis (3 Monate abrufbar, Gebühr 1 % je Option)</label>`:''}`:''}
 <p style="margin-top:10px">${P.n}× ${lab(m==='lease'?P.rate:P.unit)}${P.ex&&m==='buy'?` <span class="small">(inkl. Kabine ${eur(P.ex)})</span>`:''}${P.dp!=null?' <span class="small pos">verhandelt</span>':''}${P.tiv?` − Inzahlungnahme ${mio(P.tiv)}`:''}${P.ofee?` + Optionsgebühr ${eur(P.ofee)}`:''} · <b>jetzt fällig: ${eur(P.total)}</b>${m==='lease'?` <span class="small">(Bereitstellung + Kaution je Flugzeug)</span>`:''}</p>
 <div class="btns" style="margin:0"><button class="pri" data-a="cfgbuy"${over||emp?' disabled':''}>${P.n>1?P.n+' Flugzeuge ':''}${m==='lease'?'leasen':'kaufen'}</button></div></div>`}
function nwoBuy(){const P=nwoCalc();if(!P)return;const{a,m,n}=P;if(m==='lease'&&O.fleet.length&&leaseCap().n+n>leaseCap().cap)return toast(`Euer Leasingrahmen reicht nicht (${leaseCap().n} von ${leaseCap().cap}).`);
 if(O.money<P.total&&O.diff!=='easy')return toast(`Dafür fehlen ${eur(P.total-O.money)}.`);const cfg=JSON.parse(JSON.stringify(CFS.cfg)),base=(P.ex?3:2)*DAY,sl=CFS.sl||'all';
 if(P.ti&&P.tiv){O.money+=P.tiv;const L=led(monthKey(now()));L.capex=(L.capex||0)-P.tiv;O.fleet=O.fleet.filter(f=>f!==P.ti);feedU(`${P.ti.reg} bei ${a.mfr} in Zahlung gegeben (${eur(P.tiv)}).`)}
 if(P.ofee){O.money-=P.ofee;const L=led(monthKey(now()));L.cost.fees+=P.ofee;(O.hopt||(O.hopt=[])).push({id:nid('OP'),key:CFS.key,price:P.unit,cfg,n:P.on,fee:Math.round(P.ofee/P.on),until:now()+90*DAY});feedU(`${P.on} Kaufoption${P.on>1?'en':''} für ${acName(a)} zu ${mio(P.unit)} bis ${fDay(dayKey(now()+90*DAY))}.`)}
 const before=O.fleet.length,_t=window.toast;window.toast=()=>{};let ok=0;
 try{for(let i=0;i<n;i++){const dl=base+(sl==='7'?i*7*DAY:sl==='14'?i*14*DAY:sl==='half'&&i>=Math.ceil(n/2)?28*DAY:0);const len=O.fleet.length;
  oAcquire({key:CFS.key,age:0,price:P.price,lease:m==='lease'?Math.round(P.rate/(LT[+(CFS.lt||36)]||1)/1e3)*1e3:0,dl,term:CFS.lt,cfg},m);if(O.fleet.length===len)break;ok++;const f=O.fleet[O.fleet.length-1];if(dl>base&&f.from<now()+dl)f.from=now()+dl;if(typeof delivFeed==='function')delivFeed(f,a)}}finally{window.toast=_t}
 if(dealFor(CFS.key,m,n)&&ok)delete hdeals()[CFS.key];CFS.open=false;saveAll();render();
 toast(ok?`${ok}× ${acName(a)} bestellt${n>1&&sl!=='all'?' – Lieferung '+SLOTS[sl]:''}. Denk an Crews und Strecken.`:'Bestellung nicht möglich.')}
function nwoOptCall(id){const o=(O.hopt||[]).find(q=>q.id===id);if(!o)return;const a=getAc(o.key);if(!a)return;const pay=o.price-o.fee;if(O.money<pay&&O.diff!=='easy')return toast(`Dafür fehlen ${eur(pay-O.money)}.`);
 const len=O.fleet.length;O.money+=o.fee;oAcquire({key:o.key,age:0,price:o.price,lease:0,dl:2*DAY,cfg:o.cfg},'buy');if(O.fleet.length===len){O.money-=o.fee;return}o.n--;if(o.n<=0)O.hopt=O.hopt.filter(q=>q!==o);saveAll();render()}
function nwoTick(){const t=now();let ch=false;for(const[k,D]of Object.entries(O.hdeal||{})){if(D.st==='wait'&&t>=D.due){nwoAnswer(k,D);ch=true}else if(D.st==='won'&&D.until<t){delete O.hdeal[k];ch=true}else if(D.st==='no'&&D.cool<t){delete O.hdeal[k];ch=true}}
 if(O.hopt&&O.hopt.length){const n0=O.hopt.length;O.hopt=O.hopt.filter(o=>{if(o.until>t)return true;feedU(`Kaufoption für ${acName(getAc(o.key)||{n:''})} verfallen.`);return false});if(O.hopt.length!==n0)ch=true}return ch}
/* ---------- Katalog ---------- */
function nwoRow(a){const k=a.key,st=NWOST.has(k),q=fitOf(a),D=(O.hdeal||{})[k],ops=(O.hopt||[]).filter(o=>o.key===k);
 return `<div class="card ordr"><div class="ordh"><button class="lnk ordst" data-a="nwostar" data-id="${k}" aria-label="Merken">${st?'★':'☆'}</button><input type="checkbox" data-nwocmp="${k}"${NWOC.has(k)?' checked':''} aria-label="Vergleichen">
 <button class="lnk ordn" data-a="nwoopen" data-id="${k}">${acImg(a,'acsm')}<b>${esc(acName(a))}</b></button><span class="small">${OCAT[ocat(a)]} · ${acCapTxt(a)} · ${a.range.toLocaleString('de-DE')} nm · ${mio(acVal(a))} · ${eur(leaseOf(a,0))}/Monat${q.of?` · Strecken ${q.n}/${q.of}`:''}${D&&D.st==='won'&&D.until>now()?' · <span class="pos">verhandelt</span>':D&&D.st==='counter'?' · <span class="warn">Gegenangebot</span>':D&&D.st==='wait'?' · ⏳':''}</span></div>
 ${NWOX===k?`${acImg(a,'acbig')}<table class="tbl small ordds">${[['Kategorie',OCAT[ocat(a)]],[isFr(a)?'Nutzlast':'Sitze (Werk)',isFr(a)?(plOf(a)/1000).toFixed(1)+' t':a.pax],['Reichweite',a.range.toLocaleString('de-DE')+' nm'],['Reisegeschwindigkeit',a.kt+' kt (M'+a.mach+')'],['Pistenbedarf',a.rwy.toLocaleString('de-DE')+' m'],['Verbrauch',a.burn.toLocaleString('de-DE')+' kg/h · '+burnPer(a).toFixed(1)+(isFr(a)?' kg/t':' kg/Sitz')],['MTOW',(a.mtow/1000).toFixed(1)+' t'],['Listenpreis',mio(acVal(a))],['Leasing (36 Monate)',eur(Math.round(leaseOf(a,0)*LT[36]/1e3)*1e3)+'/Monat'],['Lieferung','2 Tage, mit eigener Kabine 3 Tage'],['Flottenstandard',stdOf(k)?esc(stdOf(k).name):'–'],['Eure Strecken',q.of?`schafft ${q.n} von ${q.of}`:'noch keine Strecken']].map(([l,v])=>`<tr><td>${l}</td><td>${v}</td></tr>`).join('')}</table>
 ${ops.map(o=>`<p class="small">Kaufoption: ${o.n}× zu ${mio(o.price)} bis ${fDay(dayKey(o.until))} <button data-a="nwoopt" data-id="${o.id}">Eine abrufen</button></p>`).join('')}
 <div class="btns" style="margin:6px 0 0"><button class="pri" data-a="nwocfg" data-id="${k}|buy">Konfigurieren &amp; kaufen</button><button data-a="nwocfg" data-id="${k}|lease">Konfigurieren &amp; leasen</button></div>`:''}</div>`}
function nwoCmp(){const L=[...NWOC].map(k=>getAc(k)).filter(Boolean);if(L.length<2)return L.length?'<p class="small">Noch einen Typ ankreuzen, um zu vergleichen.</p>':'';
 const rows=[['Kategorie',a=>OCAT[ocat(a)]],['Sitze / Nutzlast',acCapTxt],['Reichweite',a=>a.range.toLocaleString('de-DE')+' nm'],['Geschwindigkeit',a=>a.kt+' kt'],['Piste',a=>a.rwy.toLocaleString('de-DE')+' m'],['Verbrauch je Sitz/t',a=>burnPer(a).toFixed(1)+' kg/h'],['Preis',a=>mio(acVal(a))],['Leasing',a=>eur(leaseOf(a,0))+'/Monat'],['Eure Strecken',a=>{const q=fitOf(a);return q.of?q.n+'/'+q.of:'–'}]];
 return `<div class="card" style="overflow-x:auto"><div class="dsph" style="justify-content:space-between"><b>Vergleich</b><button class="lnk" data-a="nwocmpx">leeren</button></div><table class="tbl small"><tr><th></th>${L.map(a=>`<th>${esc(acName(a))}</th>`).join('')}</tr>${rows.map(([l,f])=>`<tr><td>${l}</td>${L.map(a=>`<td>${f(a)}</td>`).join('')}</tr>`).join('')}</table></div>`}
function nwoHTML(){const pool=nwoPool(),mfrs=[...new Set(pool.map(a=>a.mfr))].sort((p,q)=>p.localeCompare(q,'de'));
 const S={name:(p,q)=>acName(p).localeCompare(acName(q),'de',{numeric:true}),price:(p,q)=>acVal(p)-acVal(q),range:(p,q)=>q.range-p.range,seats:(p,q)=>(isFr(q)?plOf(q)/1000:seatsOf(q))-(isFr(p)?plOf(p)/1000:seatsOf(p)),burn:(p,q)=>burnPer(p)-burnPer(q)}[NWOF.sort]||((p,q)=>0);
 let L=pool.filter(a=>acMatch(a,NWOF,acVal(a)));if(NWOF.star)L=L.filter(a=>NWOST.has(a.key));L.sort((p,q)=>(NWOST.has(q.key)-NWOST.has(p.key))||S(p,q));const LC=leaseCap();
 return `<h2 style="margin-top:28px">Neu ab Werk <span class="small">${L.length} von ${pool.length} Typen</span></h2>
 <p class="small" style="margin-top:-6px">Typ antippen für das Datenblatt, ankreuzen zum Vergleichen, ☆ zum Merken. Preise sind beim Hersteller verhandelbar. Leasingrahmen ${LC.n} von ${LC.cap}.</p>
 ${(O.hopt||[]).length?`<p class="small">Offene Kaufoptionen: ${O.hopt.map(o=>`${o.n}× ${esc(acName(getAc(o.key)||{n:''}))} bis ${fDay(dayKey(o.until))} <button class="lnk" data-a="nwoopt" data-id="${o.id}">abrufen</button>`).join(' · ')}</p>`:''}
 <div class="mkf ordf"><input id="of-q" placeholder="Suchen, z. B. A350" value="${esc(NWOF.q)}">
 <select id="of-mfr"><option value="">alle Hersteller</option>${mfrs.map(m=>`<option${NWOF.mfr===m?' selected':''}>${esc(m)}</option>`).join('')}</select>
 <select id="of-cat"><option value="">alle Klassen</option>${Object.entries(OCAT).filter(([k])=>pool.some(a=>ocat(a)===k)).map(([k,n])=>`<option value="${k}"${NWOF.cat===k?' selected':''}>${n}</option>`).join('')}</select>
 <input id="of-smin" type="number" min="0" placeholder="Sitze/t ab" value="${esc(NWOF.smin)}" style="width:100px"><input id="of-smax" type="number" min="0" placeholder="bis" value="${esc(NWOF.smax)}" style="width:70px">
 <input id="of-rmin" type="number" min="0" placeholder="Reichweite ab (nm)" value="${esc(NWOF.rmin)}" style="width:150px"><input id="of-rwy" type="number" min="0" placeholder="Piste max. (m)" value="${esc(NWOF.rwy)}" style="width:120px">
 <input id="of-pmax" type="number" min="0" placeholder="max. Mio €" value="${esc(NWOF.pmax)}" style="width:100px">
 <select id="of-sort">${[['name','Name'],['price','Preis'],['range','Reichweite'],['seats','Sitze/Nutzlast'],['burn','Verbrauch je Sitz']].map(([k,n])=>`<option value="${k}"${NWOF.sort===k?' selected':''}>sortiert: ${n}</option>`).join('')}</select>
 <label class="small"><input type="checkbox" id="of-own"${NWOF.own?' checked':''}> nur Typen aus der Flotte</label><label class="small"><input type="checkbox" id="of-fit"${NWOF.fit?' checked':''}> passt zu allen meinen Strecken</label><label class="small"><input type="checkbox" id="of-star"${NWOF.star?' checked':''}> nur gemerkte</label>
 <button class="lnk" data-a="nwofx">Filter zurücksetzen</button></div>
 ${nwoCmp()}<div class="ordl">${L.map(nwoRow).join('')||'<p class="empty">Nichts gefunden – Filter lockern.</p>'}</div>`}
function nwoAct(a,id){switch(a){
 case'nwostar':NWOST.has(id)?NWOST.delete(id):NWOST.add(id);nwoSaveSt();break;
 case'nwoopen':NWOX=NWOX===id?null:id;break;
 case'nwocmpx':NWOC.clear();break;
 case'nwofx':Object.assign(NWOF,NWOF0);nwoSaveF();break;
 case'nwocfg':{if(!needP('fleet'))return true;const[k,m]=id.split('|');cfgOpen({key:k,mode:'new',m,lt:'36'});CFS.qty=1;CFS.sl='all';CFS.ti='';CFS.opt=false;CFS.optn=1;return true}
 case'nwom':CFS.m=id;CFS.ti='';CFS.opt=false;break;
 case'nwobid':{if(!needP('fleet'))return true;const v=+(($('#ordbid')||{}).value||0);if(v>0)nwoBid(id,CFS.m||'buy',Math.max(1,Math.min(10,+CFS.qty||1)),(CFS.m==='lease'?v:v*1e6));break}
 case'nwoacc':if(!needP('fleet'))return true;nwoAccept(id);break;
 case'nwoopt':if(!needP('fleet'))return true;nwoOptCall(id);return true;
 default:return false}
 if(CFS.open&&typeof cfgRender==='function')cfgRender();else render();return true}
document.addEventListener('change',e=>{const t=e.target,id=t.id;
 if(t.dataset&&t.dataset.nwocmp){const k=t.dataset.nwocmp;t.checked?NWOC.add(k):NWOC.delete(k);if(NWOC.size>4)NWOC.delete([...NWOC][0]);render();return}
 const m={'of-q':'q','of-mfr':'mfr','of-cat':'cat','of-smin':'smin','of-smax':'smax','of-rmin':'rmin','of-rwy':'rwy','of-pmax':'pmax','of-sort':'sort','of-own':'own','of-fit':'fit','of-star':'star'}[id];
 if(m){NWOF[m]=t.type==='checkbox'?(t.checked?1:0):t.value;nwoSaveF();render();return}
 if(!CFS.open)return;
 if(id==='ordqty'){CFS.qty=Math.max(1,Math.min(10,+t.value||1));if(CFS.qty<2)CFS.opt=false;cfgRender();return}
 if(id==='ordlt'){CFS.lt=t.value;cfgRender();return}if(id==='ordsl'){CFS.sl=t.value;cfgRender();return}
 if(id==='ordti'){CFS.ti=t.value;cfgRender();return}if(id==='ordopt'){CFS.opt=t.checked;cfgRender();return}if(id==='ordoptn'){CFS.optn=Math.max(1,Math.min(5,+t.value||1));cfgRender();return}});
