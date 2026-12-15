/* Left Seat – Kabinen-Konfigurator, Flottenstandard, Umbauten (Kabine, Fracht ⇄ Passagier, Quick-Change, Kombi)
   f.cfg = {cls:[{n,t,q,s,p,d,ife,wifi,pow,meal}], ext:{bar,shw,chf,chp}, qc, combi}  (Passagierflieger)
   f.cfg = {fr:{deck,cool,dg,avi,exp}}                                                 (Frachter)
   Ohne f.cfg gilt das alte Verhalten (eine Klasse, Sitze nach Geschäftsmodell). */

const ST={E:{n:'Sitz',c:'Y',u:1,fare:1,cmf:30,cost:[3e3,6e3,12e3],ife:3e3,mealF:1},R:{n:'Recliner',c:'W',u:1.6,fare:1.7,cmf:55,cost:[15e3,3e4,55e3],ife:5e3,mealF:2},
 L:{n:'Liegesitz',c:'J',u:3.6,fare:3.8,cmf:75,cost:[8e4,15e4,25e4],ife:8e3,mealF:4},S:{n:'Suite',c:'F',u:6.5,fare:7,cmf:90,cost:[25e4,45e4,8e5],ife:8e3,mealF:7}};
const STK=['E','R','L','S'],CQN=['Standard','Komfort','Premium'],MEAL=['Snack','Menü','Gourmet'],MEALC=[3,9,18];
const DEN={e:{n:'eng',u:.95,c:-8},n:{n:'normal',u:1,c:0},g:{n:'großzügig',u:1.12,c:6}};
const LAYS={R:{e:'2-3',n:'2-2',g:'1-2'},N:{e:'3-3',n:'3-3',g:'2-2'},W:{e:'3-4-3',n:'3-3-3',g:'2-4-2'}};
const LAYP={L:{R:'1-1',N:'1-1',W:'1-2-1'},S:{R:'1-1',N:'1-1',W:'1-1-1'},R:{R:'1-2',N:'2-2',W:'2-3-2'}};
const EXT={bar:{n:'Bar und Lounge',u:8,cost:4e5,img:'S13',cmf:4},shw:{n:'Dusche',u:10,cost:8e5,img:'S14',cmf:5},chf:{n:'Chauffeur-Service',u:0,cost:0,op:60,cmf:3},chp:{n:'Champagner gratis',u:0,cost:0,op:15,cmf:2}};
const FRX={cool:{n:'Kühlzone',cost:6e5,img:'S16',why:'Pharma und Frischware'},dg:{n:'Gefahrgut-Zulassung',cost:1.5e5,op:150,why:'Gefahrgut'},avi:{n:'Tierstation',cost:2.5e5,op:100,why:'Tiere'},exp:{n:'Express-Abfertigung',cost:1e5,why:'+8 % auf Express und Post'}};
const seatImg=(t,q)=>`icons/seats/S${pad(STK.indexOf(t)*3+q+1)}.jpg`;
const baseAc=f=>getAc(f.key);
const isCab=c=>!!(c&&c.cls);
const QCC={R:6e5,N:1.2e6,W:2.4e6},COMBIC=6e5;

/* ---------- Kabine berechnen ---------- */
const cfgDef=a=>({cls:[{n:'Economy',t:'E',q:0,s:a.pax,p:30,d:'n',ife:0,wifi:0,pow:0,meal:0}],ext:{},qc:0,combi:0});
const frDef=()=>({fr:{deck:'pal',cool:0,dg:0,avi:0,exp:0}});
const clsU=c=>ST[c.t].u*(c.t==='E'?(c.p||30)/30:1)*DEN[c.d||'n'].u;
const cabU=(a,c)=>a.pax*(1-(c.combi||0))*(c.qc?.94:1)-Object.keys(c.ext||{}).filter(k=>c.ext[k]).reduce((s,k)=>s+EXT[k].u,0);
const cabUsed=c=>c.cls.reduce((s,x)=>s+x.s*clsU(x),0);
const cabSeats=c=>c.cls.reduce((s,x)=>s+(+x.s||0),0);
const clsMax=(a,c,i)=>{const x=c.cls[i],free=cabU(a,c)-cabUsed(c)+x.s*clsU(x);return Math.max(0,Math.floor(free/clsU(x)+1e-6))};
function clsCmf(c,cfg){const T=ST[c.t];let v=T.cmf+c.q*8+(c.t==='E'?((c.p||30)-30)*5:0)+DEN[c.d||'n'].c+(c.ife?4:0)+(c.wifi?3:0)+(c.pow?2:0)+(c.meal||0)*3;
 if(c.t!=='E')for(const k in cfg.ext||{})if(cfg.ext[k])v+=EXT[k].cmf;return clamp(Math.round(v),0,100)}
function cabCmf(c){const n=cabSeats(c);return n?Math.round(c.cls.reduce((s,x)=>s+clsCmf(x,c)*x.s,0)/n):0}
function cfgCost(c,a){if(!c)return 0;if(c.fr)return Object.keys(FRX).reduce((s,k)=>s+(c.fr[k]?FRX[k].cost:0),0);
 let v=c.cls.reduce((s,x)=>{const T=ST[x.t];return s+x.s*(T.cost[x.q]+(x.ife?T.ife:0)+(x.pow?400:0))+(x.wifi?15e4:0)},0);
 for(const k in c.ext||{})if(c.ext[k])v+=EXT[k].cost;if(c.qc)v+=QCC[grpOf(a)]||QCC.N;if(c.combi)v+=COMBIC;return Math.round(v/1e3)*1e3}
const cabLetter=t=>ST[t].c;
function cfgLabel(c,a){if(!c)return'';if(c.fr){const L=Object.keys(FRX).filter(k=>c.fr[k]).map(k=>FRX[k].n);return (c.fr.deck==='ctr'?'Container':'Paletten')+(L.length?' · '+L.join(', '):'')}
 const by={};for(const x of c.cls)by[x.t]=(by[x.t]||0)+(+x.s||0);return ['S','L','R','E'].filter(t=>by[t]).map(t=>by[t]+cabLetter(t)).join(' ')+(c.qc?' · QC':'')+(c.combi?` · Kombi ${Math.round(c.combi*100)} %`:'')}
const cfgSame=(p,q)=>JSON.stringify(p||null)===JSON.stringify(q||null);
/* Frachter-Ausstattung: alte Frachter (ohne Konfiguration) gelten als voll ausgestattet */
const frCfg=f=>f&&f.cfg&&f.cfg.fr?f.cfg.fr:{deck:'pal',cool:1,dg:1,avi:0,exp:0};
function frGood(f,cg){const F=frCfg(f);if((cg==='PER'||cg==='PIL')&&!F.cool)return'GEN';if(cg==='DG'&&!F.dg)return'GEN';if(cg==='AVI'&&!F.avi)return'GEN';return cg}
const frPayF=(f,cg)=>cg==='MAL'&&frCfg(f).exp?1.08:1;
const frOps=f=>{const F=frCfg(f);return(F.dg?FRX.dg.op:0)+(F.avi?FRX.avi.op:0)};
const frHasAny=k=>O.fleet.some(f=>{const a=fAc(f);return a&&isFr(a)&&frCfg(f)[k]});

/* Flugzeugdaten mit Kabine (fAc nutzt das) */
function cabAc(f,a){if(f.frx)return Object.assign({},a,{reg:f.reg,pax:0,cargo:true,pl:Math.round(plOf(a)*.9),n:a.n+' (Frachter)',frx:1});
 if(isCab(f.cfg)&&!isFr(a))return Object.assign({},a,{reg:f.reg,pax:cabSeats(f.cfg),cfgd:1,qc:f.cfg.qc?1:0});return null}
/* Quick-Change: auf Frachtstrecken fliegt der Flieger als Frachter */
const qcAs=(f,a,r)=>a&&a.qc&&r&&rk(r)==='cargo'?Object.assign({},a,{pax:0,cargo:true,pl:Math.round(plOf(baseAc(f))*.8)}):a;

/* ---------- Wirtschaft je Klasse ---------- */
function premShare(t,d){const tg=(A[t]&&A[t].tags)||[];return clamp(.08+(tg.includes('hub')?.05:0)+(tg.includes('city')?.05:0)+(d>2500?.06:d>1200?.03:0)-(tg.includes('resort')||tg.includes('island')?.04:0),.03,.35)}
const SEGW={E:p=>1-p,R:p=>p*.45,L:p=>p*.4,S:p=>p*.15};
function cabEcon(x,f,a,r,cfg,D,wl,price){const p=premShare(x.t===rH(r)?x.f:x.t,x.d),cnt={};cfg.cls.forEach(c=>cnt[c.t]=(cnt[c.t]||0)+1);
 const v=paxVar(x)*relF(x),fq=Math.max(1,rFreq(r.id)),af=typeof allyF==='function'?allyF(x.t):1;let cls=cfg.cls.map(c=>{const cm=clsCmf(c,cfg),Dc=D*SEGW[c.t](p)/cnt[c.t],
  lf=clamp(Dc/(fq*Math.max(1,c.s))*v*(.9+cm/500)*af,.1,.97),pax=Math.round(c.s*lf),fare=price*ST[c.t].fare*(1+c.q*.08)*(1+(cm-50)/400);return{k:ST[c.t].c,n:c.n,t:c.t,seats:+c.s,pax,cm,tix:Math.round(pax*fare),meal:pax*MEALC[c.meal||0]*ST[c.t].mealF}});
 const cap=wl?wl.maxPax:1e9,tot=cls.reduce((s,c)=>s+c.pax,0);if(tot>cap){const k=cap/tot;cls.forEach(c=>{c.pax=Math.floor(c.pax*k);c.tix=Math.round(c.tix*k)})}
 const seats=cls.reduce((s,c)=>s+c.seats,0),pax=cls.reduce((s,c)=>s+c.pax,0),prem=cls.filter(c=>c.t!=='E').reduce((s,c)=>s+c.pax,0),tix=cls.reduce((s,c)=>s+c.tix,0),
  anc=Math.round(cls.filter(c=>c.t==='E').reduce((s,c)=>s+c.pax,0)*M_().anc),cat=Math.round(cls.reduce((s,c)=>s+c.meal,0)+prem*((cfg.ext.chf?EXT.chf.op:0)+(cfg.ext.chp?EXT.chp.op:0))+(cfg.ext.bar?300:0)+(cfg.ext.shw?200:0)),
  fuel=Math.round(a.burn*x.bm/60*fuelP(dayKey(x.dep))*(1+(cfg.ext.shw?.01:0)+(cfg.ext.bar?.005:0)+(cfg.qc?.01:0))),fees=Math.round(a.mtow/1000*2.5+x.d*1.1+pax*6)+cat,mx=Math.round(MXH[grpOf(a)]*x.bm/60*(1+(f.age||0)*.02));
 let crg=0,kg=0;if(cfg.combi){const capC=Math.round(plOf(baseAc(f))*cfg.combi*.7),Dt=cgDemW(x.t===rH(r)?x.f:x.t,r.tier,cgDistF(x.d),.8+(O.rep||0)/250,rH(r))*cgDirF(x.f,x.t);
  kg=Math.round(capC*clamp(Dt/(fq*Math.max(1,capC))*.6*cgVar(x),.15,.9)/100)*100;crg=Math.round(kg*cgRate(x.d)*TIER[r.tier].p)}
 const cm=Math.round(cls.reduce((s,c)=>s+c.cm*c.seats,0)/Math.max(1,seats));
 return{a,wl,seats,pax,lf:seats?pax/seats:0,price,tix,anc,fuel,fees,mx,cls,cmf:cm,combiKg:kg,combiCrg:crg,profit:tix+anc+crg-fuel-fees-mx}}
function clsBook(L,e){if(!e.cls)return;L.cls=L.cls||{};for(const c of e.cls){const q=L.cls[c.k]||(L.cls[c.k]={pax:0,seats:0,rev:0});q.pax+=c.pax;q.seats+=c.seats;q.rev+=c.tix}
 if(e.combiCrg){L.rev.cargo=(L.rev.cargo||0)+e.combiCrg;L.kg=(L.kg||0)+e.combiKg}O.rep=clamp((O.rep||0)+(e.cmf-30)*.0002,0,100)}
function clsFin(L){const C=L&&L.cls;if(!C||!Object.keys(C).length)return'';const N={F:'First / Suite',J:'Business / Liegesitz',W:'Premium / Recliner',Y:'Economy'};
 return `<section class="card" style="margin-top:16px"><h3>Nach Klasse (Monat)</h3><div class="scroll"><table class="stack"><thead><tr><th>Klasse</th><th class="num">Passagiere</th><th class="num">Auslastung</th><th class="num">Ticketerlös</th><th class="num">Ø Ticket</th></tr></thead><tbody>
 ${['F','J','W','Y'].filter(k=>C[k]).map(k=>{const c=C[k];return `<tr><td><b>${k}</b> ${N[k]}</td><td class="num">${c.pax.toLocaleString('de-DE')}</td><td class="num">${c.seats?Math.round(c.pax/c.seats*100)+' %':'–'}</td><td class="num">${eur(c.rev)}</td><td class="num">${c.pax?eur(c.rev/c.pax):'–'}</td></tr>`}).join('')}</tbody></table></div></section>`}

/* ---------- Flottenstandard ---------- */
const cstd=()=>O.cstd||(O.cstd=[]);
const stdOf=key=>cstd().find(s=>s.key===key&&s.std);
function stdSave(key,name,cfg,mk){if(!needP('fleet'))return;const L=cstd();if(mk)L.forEach(s=>{if(s.key===key)s.std=0});const s={id:nid('K'),key,name:name||cfgLabel(cfg,getAc(key)),cfg:JSON.parse(JSON.stringify(cfg)),std:mk?1:0};L.push(s);return s}

/* ---------- Umbauten ---------- */
const CABDAYS=(a,c)=>{const W=grpOf(a)==='W';let d=W?7:3;if(c&&c.cls&&c.cls.some(x=>x.t==='S'||x.t==='L'))d+=W?2:1;if(c&&c.ext&&(c.ext.shw||c.ext.bar))d+=1;if(c&&(c.qc||c.combi))d+=1;return Math.min(W?10:5,d)};
/* Umbau planen: Kosten und Tage, wahlweise mit A- oder C-Check im selben Werftaufenthalt */
function cabPlan(f,cfg,kind,chk){const a=baseAc(f),cur=f.cfg;let cost,days,k='CAB';if(kind==='P2F'){cost=P2FC[grpOf(a)]||P2FC.N;days=grpOf(a)==='W'?10:5;k='P2F'}else if(kind==='F2P'){cost=Math.round((P2FC[grpOf(a)]||P2FC.N)*1.3);days=grpOf(a)==='W'?10:6;k='F2P'}
 else{cost=Math.max(0,cfgCost(cfg,a)-(cfgCost(cur,a)*.25))+(grpOf(a)==='W'?8e4:3e4);days=CABDAYS(a,cfg)}
 const g=grpOf(fAc(f)||a),cc=chk==='C'?CCHK[g]:chk==='A'?ACHK[g]:0,d0=days;if(chk==='A')days=Math.max(days,1);if(chk==='C')days=Math.max(days,3)+1;
 return{k,cost:Math.round(cost/1e3)*1e3,cc,days,d0,sep:d0+(chk==='C'?3:chk==='A'?1:0)}}
/* Check-Stand für die Auswahl */
function chkInfo(f){const a=A_INT-(f.aBh||0),c=C_INT-(f.cBh||0),t=(x,I)=>x<=0?'<span class="neg">überfällig</span>':x<I*.15?`<span class="warn">fällig in ${Math.round(x)} h</span>`:`fällig in ${Math.round(x).toLocaleString('de-DE')} h`;
 return{A:{txt:t(a,A_INT),fresh:(f.aBh||0)<A_INT*.1},C:{txt:t(c,C_INT),fresh:(f.cBh||0)<C_INT*.1}}}
function chkHTML(f){if(!f)return'';const I=chkInfo(f),g=grpOf(fAc(f)||baseAc(f)),ch=CFS.chk||'';
 return `<div class="dsph" style="gap:14px;flex-wrap:wrap;margin:6px 0"><span class="small"><b>Wartung gleich mitmachen:</b></span>
 <label class="small"><input type="checkbox" data-cchk="A"${ch?' checked':''}${ch==='C'||I.A.fresh&&!ch?' disabled':''}> A-Check · ${ch==='C'?'im C-Check enthalten':I.A.fresh?'gerade erledigt':I.A.txt+' · '+eur(ACHK[g])}</label>
 <label class="small"><input type="checkbox" data-cchk="C"${ch==='C'?' checked':''}${I.C.fresh&&ch!=='C'?' disabled':''}> C-Check · ${I.C.fresh?'gerade erledigt':I.C.txt+' · '+eur(CCHK[g])}</label></div>`}
/* Umbau vormerken (bis 3 Monate im Voraus); bezahlt und begonnen wird am Starttag */
function cabStart(f,cfg,t0,kind,chk,quiet){chk=chk||'';const P=cabPlan(f,cfg,kind,chk),k=P.k,s=Math.max(now()+HR,t0||now()+HR),dur=P.days*DAY;
 if(s>now()+91*DAY)return toast('Umbauten lassen sich höchstens 3 Monate im Voraus planen.'),false;
 if(s<now()+2*HR&&O.money<P.cost+P.cc&&O.diff!=='easy')return toast(`Der Umbau kostet ${eur(P.cost+P.cc)}.`),false;
 const ov=cabpOverlap(f.id,s,s+dur);if(ov)return toast(ov),false;const a=baseAc(f);
 const p={id:nid('MX'),fid:f.id,k,start:s,dur,cab:{cfg:cfg?JSON.parse(JSON.stringify(cfg)):null,chk,cost:P.cost,cc:P.cc,to:kind==='P2F'?(convKey(a)||null):null}};O.mxp=O.mxp||[];O.mxp.push(p);
 if(!quiet)feedU(`${f.reg}: ${MXD[k]}${chk?' + '+chk+'-Check':''} vorgemerkt ab ${fT(s)} (${P.days} Tage, ${eur(P.cost+P.cc)} – bezahlt wird am Starttag).`);if(s<now()+2*HR)cabpGo(p,now());return p}
/* Abschluss (aus der Wartungsrunde) */
function cabDone(f,m,t){const a0=baseAc(f);if(m.k==='CAB'){f.cfg=m.cfg;delete f.cab;feed(t,`${f.reg}: Kabinenumbau fertig – ${cfgLabel(f.cfg,a0)}.`)}
 else if(m.k==='P2F'){if(m.to){f.key0=f.key;f.key=m.to}else f.frx=1;f.cfg=frDef();feed(t,`${f.reg} ist umgebaut und fliegt jetzt als Frachter.`)}
 else if(m.k==='F2P'){if(f.frx)delete f.frx;else{const back=f.key0||Object.keys(CONV).map(k=>CONV[k]===a0.n?'p'+ACS.findIndex(x=>x.n===k):null).find(Boolean);if(back)f.key=back}delete f.key0;f.cfg=m.cfg||cfgDef(baseAc(f));feed(t,`${f.reg} ist wieder ein Passagierflugzeug (${cfgLabel(f.cfg,baseAc(f))}).`)}}
const canF2P=f=>{const a=baseAc(f);return!!(f.frx||f.key0||Object.keys(CONV).some(k=>CONV[k]===a.n))};

/* ---------- Konfigurator ---------- */
const CFS={open:false};
function cfgOpen(o){const a=getAc(o.key);if(!a)return;const f=o.fid?fItem(o.fid):null,fr=isFr(f?fAc(f):a);let c=o.cfg||(f&&f.cfg)||(stdOf(o.key)||{}).cfg||(fr?frDef():cfgDef(a));
 if(fr&&!c.fr)c=frDef();if(!fr&&!c.cls)c=cfgDef(a);Object.assign(CFS,{open:true,chk:'',free:null,key:o.key,fid:o.fid||null,mode:o.mode||'new',m:o.m||'buy',lt:o.lt||'36',cfg:JSON.parse(JSON.stringify(c)),start:dayKey(now()),name:'',fr});render();scrollTo(0,0)}
function cfgClose(){CFS.open=false;render()}
/* passt die Sitzzahlen an die Fläche an; reicht der Platz nicht, gibt zuerst die größte Economy-Klasse Sitze ab (nicht die gerade bearbeitete) */
function cfgFix(keep){const a=getAc(CFS.key),c=CFS.cfg;if(!c.cls)return;c.cls.forEach(x=>x.s=Math.max(0,Math.round(+x.s||0)));
 let over=cabUsed(c)-cabU(a,c),guard=0;while(over>1e-6&&guard++<20){const don=c.cls.map((x,i)=>({x,i})).filter(o=>o.i!==keep&&o.x.s>0).sort((p,q)=>(q.x.t==='E')-(p.x.t==='E')||q.x.s-p.x.s)[0];
  if(!don){const x=c.cls[keep];if(x)x.s=Math.max(0,Math.floor((x.s*clsU(x)-over)/clsU(x)));break}const u=clsU(don.x),n=Math.min(don.x.s,Math.ceil(over/u-1e-9));don.x.s-=n;over-=n*u}}
function seatCard(c,i,a,cfg){const T=ST[c.t],cm=clsCmf(c,cfg),G=grpOf(a),lay=c.t==='E'?LAYS[G][c.d||'n']:LAYP[c.t][G];
 return `<div class="cfgc"><img class="cfgimg" src="${seatImg(c.t,c.q)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><div class="cfgb">
 <div class="sugh"><input class="cfgn" data-cf="n" data-i="${i}" value="${esc(c.n)}" maxlength="24" aria-label="Name der Klasse"><span class="small">${T.c} · Komfort ${cm}</span>${cfg.cls.length>1?`<button class="lnk" data-a="cfgdel" data-id="${i}" style="margin-left:auto">Entfernen</button>`:''}</div>
 <div class="seg cfgs">${STK.map(t=>`<button type="button" data-a="cfgt" data-id="${i}|${t}"${c.t===t?' class="on"':''}>${ST[t].n}</button>`).join('')}</div>
 <div class="seg cfgs">${CQN.map((q,j)=>`<button type="button" data-a="cfgq" data-id="${i}|${j}"${c.q===j?' class="on"':''}>${q}</button>`).join('')}</div>
 <div class="cfgr"><label class="small">Sitze<span class="cfgnum"><button type="button" data-a="cfgs" data-id="${i}|-10">−10</button><button type="button" data-a="cfgs" data-id="${i}|-1">−</button><input type="number" min="0" data-cf="s" data-i="${i}" value="${c.s}"><button type="button" data-a="cfgs" data-id="${i}|1">+</button><button type="button" data-a="cfgs" data-id="${i}|10">+10</button><button type="button" data-a="cfgs" data-id="${i}|max">max</button></span></label>
 ${c.t==='E'?`<label class="small">Sitzabstand ${c.p||30}″<input type="range" min="28" max="34" step="1" data-cf="p" data-i="${i}" value="${c.p||30}"></label>`:''}
 <label class="small">Bestuhlung<select data-cf="d" data-i="${i}">${Object.keys(DEN).map(k=>`<option value="${k}"${(c.d||'n')===k?' selected':''}>${DEN[k].n}</option>`).join('')}</select></label>
 <label class="small">Verpflegung<select data-cf="meal" data-i="${i}">${MEAL.map((m,j)=>`<option value="${j}"${(c.meal||0)===j?' selected':''}>${m}</option>`).join('')}</select></label></div>
 <div class="cfgx">${[['ife','Bildschirm'],['wifi','WLAN'],['pow','Steckdosen']].map(([k,n])=>`<label class="small"><input type="checkbox" data-cf="${k}" data-i="${i}"${c[k]?' checked':''}> ${n}</label>`).join('')}<span class="small">Reihe ${lay} · ${eur(T.cost[c.q])}/Sitz</span></div></div></div>`}
function cabMap(a,c){const tot=cabU(a,c)+Object.keys(c.ext||{}).filter(k=>c.ext[k]).reduce((s,k)=>s+EXT[k].u,0),W=640,H=74,x0=40,x1=W-26,L=x1-x0;let x=x0,parts='';const col={S:'#b48a3c',L:'#1e5b63',R:'#4f8f92',E:'#9fb7bb'};
 for(const k of['bar','shw'])if(c.ext&&c.ext[k]){const w=L*EXT[k].u/tot;parts+=`<rect x="${x}" y="18" width="${w}" height="38" rx="4" fill="#d9c7a3"/><text x="${x+w/2}" y="41" font-size="10" text-anchor="middle" fill="#3b3326">${k==='bar'?'Bar':'Dusche'}</text>`;x+=w}
 const ord=c.cls.map((y,i)=>({y,i})).sort((p,q)=>STK.indexOf(q.y.t)-STK.indexOf(p.y.t));
 for(const {y}of ord){const w=L*y.s*clsU(y)/tot;if(w<1)continue;parts+=`<rect x="${x}" y="18" width="${w}" height="38" rx="4" fill="${col[y.t]}"/>${w>34?`<text x="${x+w/2}" y="41" font-size="11" text-anchor="middle" fill="#fff">${y.s}${ST[y.t].c}</text>`:''}`;x+=w}
 const free=x1-(c.combi?L*c.combi:0)-x;if(free>2)parts+=`<rect x="${x}" y="18" width="${free}" height="38" rx="4" fill="none" stroke="#9aa" stroke-dasharray="4 3"/>`;
 if(c.combi){const w=L*c.combi;parts+=`<rect x="${x1-w}" y="18" width="${w}" height="38" rx="4" fill="#7c8a99"/><text x="${x1-w/2}" y="41" font-size="10" text-anchor="middle" fill="#fff">Fracht</text>`}
 return `<svg viewBox="0 0 ${W} ${H}" class="cabmap" role="img" aria-label="Kabinenplan"><path d="M${x0-4} 12 H${x1} Q${W-4} 37 ${x1} 62 H${x0-4} Q6 62 6 37 Q6 12 ${x0-4} 12Z" fill="var(--card2,#f3f1ec)" stroke="#8a9a9c"/>${parts}</svg>`}
function cfgHTML(){if(!CFS.open)return'';const a=getAc(CFS.key);if(!a){CFS.open=false;return''}const c=CFS.cfg,f=CFS.fid?fItem(CFS.fid):null,nw=CFS.mode==='new';
 const title=`${nw?'Neu bestellen':'Umbau'} · ${esc(acName(a))}${f?' · '+esc(f.reg):''}`,std=stdOf(CFS.key),stdN=cstd().filter(s=>s.key===CFS.key);
 const head=`<div class="sh"><h3>${title}</h3><button data-a="cfgx" aria-label="Schließen">×</button></div>`;
 const stdBar=`<div class="dsph" style="gap:8px;flex-wrap:wrap;margin:6px 0 12px">${stdN.length?`<select id="cfgload" aria-label="Gespeicherte Kabine laden"><option value="">Gespeicherte Kabine laden …</option>${stdN.map(s=>`<option value="${s.id}">${s.std?'★ ':''}${esc(s.name)}</option>`).join('')}</select>`:''}<input id="cfgname" placeholder="Name, z. B. Europa 12J/150Y" value="${esc(CFS.name||'')}" style="flex:1;min-width:160px"><button data-a="cfgsave" data-id="0">Speichern</button><button data-a="cfgsave" data-id="1">Als Flottenstandard</button></div>
  ${std?`<p class="small" style="margin:-6px 0 10px">Flottenstandard für ${esc(acName(a))}: <b>${esc(std.name)}</b> (${esc(cfgLabel(std.cfg,a))})</p>`:''}`;
 if(CFS.fr){const F=c.fr;return `<div class="sheet" id="cfgsheet"><div class="sin wide">${head}${stdBar}
  <div class="cfgc"><img class="cfgimg" src="icons/seats/S15.jpg" alt="" onerror="this.style.visibility='hidden'"><div class="cfgb"><b>Hauptdeck</b><div class="seg cfgs">${[['pal','Paletten'],['ctr','Container']].map(([k,n])=>`<button type="button" data-a="cfgfd" data-id="${k}"${F.deck===k?' class="on"':''}>${n}</button>`).join('')}</div><p class="small">Paletten: flexibel für sperrige Ware. Container: schneller umgeschlagen, ideal für Express.</p></div></div>
  ${Object.keys(FRX).map(k=>`<div class="cfgc">${FRX[k].img?`<img class="cfgimg" src="icons/seats/${FRX[k].img}.jpg" alt="" onerror="this.style.visibility='hidden'">`:'<div class="cfgimg ph">'+(k==='dg'?'⚠':k==='avi'?'🐾':'⚡')+'</div>'}<div class="cfgb"><label><input type="checkbox" data-cf="fr" data-i="${k}"${F[k]?' checked':''}> <b>${FRX[k].n}</b></label><p class="small">${FRX[k].why} · ${eur(FRX[k].cost)}${FRX[k].op?` · ${eur(FRX[k].op)} pro Flug`:''}</p></div></div>`).join('')}
  ${cfgFoot(a,f)}</div></div>`}
 const used=cabUsed(c),tot=cabU(a,c),pct=Math.round(used/tot*100);
 return `<div class="sheet" id="cfgsheet"><div class="sin wide">${head}${stdBar}${cabMap(a,c)}
 <p class="small" style="margin:6px 0 12px"><b>${cabSeats(c)} Sitze</b> · ${esc(cfgLabel(c,a))} · Fläche ${pct} % belegt · Ø Komfort ${cabCmf(c)} · Werksbestuhlung ${a.pax} Economy</p>
 ${c.cls.map((x,i)=>seatCard(x,i,a,c)).join('')}${c.cls.length<4?`<button data-a="cfgadd">+ Klasse hinzufügen</button>`:''}
 <h4 style="margin:16px 0 6px">Extras</h4><div class="cfgext">${Object.keys(EXT).map(k=>`<label class="cfge">${EXT[k].img?`<img src="icons/seats/${EXT[k].img}.jpg" alt="" onerror="this.style.display='none'">`:''}<span><span class="cfgeh"><input type="checkbox" data-cf="ext" data-i="${k}"${c.ext&&c.ext[k]?' checked':''}><b>${EXT[k].n}</b></span><span class="small">${EXT[k].u?EXT[k].u+' Sitzplätze Fläche · ':''}${EXT[k].cost?eur(EXT[k].cost):eur(EXT[k].op)+' pro Premium-Gast'}</span></span></label>`).join('')}</div>
 <h4 style="margin:16px 0 6px">Fracht im Passagierflieger</h4><div class="cfgx"><label class="small cfgl"><input type="checkbox" data-cf="qc"${c.qc?' checked':''}><span><b>Quick-Change</b> – Sitze auf Paletten, fliegt auch Frachtstrecken (3 h Umbau am Boden, ${eur(QCC[grpOf(a)]||QCC.N)}, 6 % weniger Fläche)</span></label>
 <label class="small">Kombi (Fracht vorne auf dem Hauptdeck)<select data-cf="combi">${[0,.2,.33,.5].map(v=>`<option value="${v}"${(c.combi||0)===v?' selected':''}>${v?Math.round(v*100)+' % der Kabine':'aus'}</option>`).join('')}</select></label></div>
 ${cfgFoot(a,f)}</div></div>`}
function cfgFoot(a,f){const c=CFS.cfg,nw=CFS.mode==='new',days=CABDAYS(a,c),over=c.cls&&cabUsed(c)>cabU(a,c)+.01,emp=c.cls&&!cabSeats(c);
 const extra=Math.max(0,cfgCost(c,a)-cfgCost(isFr(a)?frDef():cfgDef(a),a)),uc=f?Math.max(0,cfgCost(c,a)-cfgCost(f.cfg,a)*.25)+(grpOf(a)==='W'?8e4:3e4):0;
 return `<div class="cfgfoot">${nw?`<p>Aufpreis Kabine <b>${eur(extra)}</b> · Auslieferung ${extra?'+1 Tag':'wie üblich'}</p><div class="btns" style="margin:0"><button class="pri" data-a="cfgbuy"${over||emp?' disabled':''}>${CFS.m==='lease'?'Leasen':'Kaufen'} mit dieser Kabine</button></div>`
 :`${(()=>{const P=cabPlan(f,c,null,CFS.chk);return `<p>Umbau ca. <b>${eur(P.cost)}</b>${P.cc?` + ${CFS.chk}-Check <b>${eur(P.cc)}</b>`:''} · ${P.days} Tage in der Werft am Heimat-Hub${P.cc?` <span class="small">(einzeln ${P.d0} + ${CFS.chk==='C'?3:1} Tage)</span>`:''}</p>`})()}${chkHTML(f)}${(()=>{const fa=fAc(f);return fa&&!isFr(fa)&&(O.ctype||'pax')!=='pax'?`<p class="small" style="margin:4px 0">Oder komplett umbauen: <button class="lnk" data-a="cfgp2f" data-id="${f.id}">Zum Frachter (${mio(cabPlan(f,null,'P2F',CFS.chk).cost+cabPlan(f,null,'P2F',CFS.chk).cc)}, ${cabPlan(f,null,'P2F',CFS.chk).days} Tage)</button></p>`:fa&&isFr(fa)&&canF2P(f)&&O.ctype!=='cargo'?`<p class="small" style="margin:4px 0">Oder komplett umbauen: <button class="lnk" data-a="cfgf2p" data-id="${f.id}">Zum Passagierflieger (${cabPlan(f,null,'F2P',CFS.chk).days} Tage)</button></p>`:''})()}<div class="dsph" style="gap:8px;flex-wrap:wrap"><label class="small">Beginn <input type="date" id="cfgstart" value="${CFS.start||dayKey(now())}" min="${dayKey(now())}" max="${addDays(dayKey(now()),90)}"></label><button type="button" data-a="cfgfree">Nächster freier Zeitraum</button><span class="small">bis 3 Monate im Voraus · bezahlt wird am Starttag</span><button class="pri" data-a="cfggo"${over||emp||cfgSame(c,f&&f.cfg)?' disabled':''}>Umbau beauftragen</button></div>${CFS.free&&CFS.free.fid===f.id?cfgFreeTxt():''}`}
 ${over?'<p class="neg small">Zu viele Sitze für die Kabinenfläche.</p>':''}</div>`}
/* nächster Zeitraum, in dem der Flieger für die ganze Umbauzeit frei ist */
function cabFree(f,days){const t0=keyMs(addDays(dayKey(now()),1),0),t1=t0+91*DAY,dur=days*DAY,L=withDraft(()=>dspLegs(t0-DAY,t1).legs).filter(x=>x.fid===f.id&&!x.un),W=movBusy(f.id),hz=keyMs(hzEndK(),0);
 let free=null,few=null;for(let i=0;i<90;i++){const k=addDays(dayKey(now()),1+i),s=keyMs(k,22),e=s+dur;if(W.some(w=>s<w[1]&&e>w[0]))continue;const n=L.filter(x=>x.dep<e&&x.arr>s).length;
  if(!n){free={k,after:e>hz};break}if(!few)few={k,n}}
 return{fid:f.id,days,free,few:few&&(!free||few.k<=addDays(free.k,-7))?few:null}}
function cfgFreeTxt(){const F=CFS.free;if(!F)return'';return `<p class="small" style="margin:6px 0 0">${F.free?`Frei ab <b>${fDay(F.free.k)}</b> für ${F.days} Tage${F.free.after?' – erste Lücke, nach der aktuellen Dispo-Grenze':''}.`:'In den nächsten 3 Monaten gibt es keine freie Lücke.'}${F.few?` Frühestens: ab ${fDay(F.few.k)}, dann ${F.few.n} Flüg${F.few.n===1?'':'e'} betroffen <button type="button" class="lnk" data-a="cfgfew">diesen nehmen</button> (danach kannst du sie verlegen).`:''}</p>`}
/* nur den Konfigurator neu aufbauen (Scrollposition und Fokus bleiben) */
function cfgRender(){const el=document.getElementById('cfgsheet');if(!CFS.open||!el)return render();const sin=el.querySelector('.sin'),st=sin?sin.scrollTop:0,ae=document.activeElement,fk=ae&&el.contains(ae)?(ae.id?'#'+ae.id:ae.dataset&&ae.dataset.cf?`[data-cf="${ae.dataset.cf}"][data-i="${ae.dataset.i}"]`:null):null;
 const tmp=document.createElement('div');tmp.innerHTML=cfgHTML();const nw=tmp.firstElementChild;if(!nw)return render();el.replaceWith(nw);const s2=nw.querySelector('.sin');if(s2)s2.scrollTop=st;if(fk){try{const q=nw.querySelector(fk);if(q&&q.focus)q.focus({preventScroll:true})}catch(e){}}}
function cfgSet(i,k,v){const c=CFS.cfg;if(k==='fr'){c.fr[i]=v?1:0;return}if(k==='ext'){c.ext=c.ext||{};c.ext[i]=v?1:0;cfgFix();return}if(k==='qc'){c.qc=v?1:0;cfgFix();return}if(k==='combi'){c.combi=+v;cfgFix();return}
 const x=c.cls[+i];if(!x)return;if(k==='n')x.n=String(v).slice(0,24);else if(k==='s')x.s=Math.max(0,Math.round(+v||0));else if(k==='p')x.p=clamp(+v,28,34);else if(k==='d')x.d=v;else if(k==='meal')x.meal=+v;else x[k]=v?1:0;cfgFix(+i)}
const CLSN={E:'Economy',R:'Premium Economy',L:'Business',S:'First'};
function cfgAct(a,id){const c=CFS.cfg,A0=getAc(CFS.key);switch(a){
 case'cfgx':cfgClose();return true;
 case'cfgt':{const[i,t]=id.split('|'),x=c.cls[+i];const old=CLSN[x.t];x.t=t;if(x.n===old)x.n=CLSN[t];cfgFix(+i);break}
 case'cfgq':{const[i,q]=id.split('|');c.cls[+i].q=+q;break}
 case'cfgs':{const[i,v]=id.split('|'),x=c.cls[+i];x.s=v==='max'?clsMax(A0,c,+i):Math.max(0,x.s+ +v);cfgFix(+i);break}
 case'cfgadd':{if(c.cls.length>=4)break;const used=new Set(c.cls.map(x=>x.t)),t=['L','R','S','E'].find(k=>!used.has(k))||'E';c.cls.unshift({n:CLSN[t],t,q:1,s:0,p:30,d:'n',ife:t!=='E'?1:0,wifi:0,pow:t!=='E'?1:0,meal:t==='E'?0:1});c.cls[0].s=t==='E'?20:t==='S'?4:8;cfgFix(0);break}
 case'cfgdel':c.cls.splice(+id,1);break;
 case'cfgfd':c.fr.deck=id;break;
 case'cfgfree':{const f=fItem(CFS.fid);if(!f)break;CFS.free=cabFree(f,cabPlan(f,c,null,CFS.chk).days);if(CFS.free.free)CFS.start=CFS.free.free.k;break}
 case'cfgfew':{if(CFS.free&&CFS.free.few)CFS.start=CFS.free.few.k;break}
 case'cfgsave':{const n=($('#cfgname')||{}).value||'';const s=stdSave(CFS.key,n.trim(),c,id==='1');if(s){toast(id==='1'?`„${s.name}“ ist jetzt Flottenstandard für ${acName(A0)}.`:'Kabine gespeichert.');saveAll()}break}
 case'cfgbuy':{if(!needP('fleet'))return true;const k=CFS.key,m=CFS.m,lt=CFS.lt,cfg=JSON.parse(JSON.stringify(c));CFS.open=false;oOrderNew(k,m,lt,cfg);return true}
 case'cfggo':{if(!needP('fleet'))return true;const f=fItem(CFS.fid);if(!f)break;const p=cabStart(f,JSON.parse(JSON.stringify(c)),keyMs(CFS.start,22)>now()?keyMs(CFS.start,22):now()+HR,null,CFS.chk);if(p){CFS.open=false;saveAll();if(typeof movHint==='function')movHint(f,p.start,p.start+p.dur)}break}
 case'cfgopen':{const f=fItem(id);if(f)cfgOpen({key:f.key,fid:f.id,mode:'mod'});return true}
 case'cfgstd':{if(!needP('fleet'))return true;const f=fItem(id),s=f&&stdOf(f.key);if(!s)break;const p=cabStart(f,s.cfg,f.mx?mxEnd(f.mx)+2*HR:null);if(p){saveAll();if(typeof movHint==='function')movHint(f,p.start,p.start+p.dur)}break}
 case'cfgstdall':{if(!needP('fleet'))return true;const s=stdOf(id);if(!s)break;let t=now()+HR,n=0,last=0;for(const f of O.fleet.filter(q=>q.key===id&&!cfgSame(q.cfg,s.cfg)&&!(O.mxp||[]).some(p=>p.fid===q.id&&p.cab))){if(f.mx)t=Math.max(t,mxEnd(f.mx)+2*HR);const p=cabStart(f,s.cfg,t,null,'',true);if(!p)break;t=p.start+p.dur+2*HR;last=p.start;n++}if(n){saveAll();feedU(`${n} Umbau${n>1?'ten':''} auf Flottenstandard vorgemerkt, nacheinander bis ${fDay(dayKey(last))}.`);toast(`${n} Umbau${n>1?'ten':''} nacheinander vorgemerkt (bis ${fDay(dayKey(last))}).`)}break}
 case'cfgp2f':{if(!needP('fleet'))return true;const f=fItem(id);if(!f||!armB('Wirklich zum Frachter umbauen?'))return true;if((O.ctype||'pax')==='pax')return toast('Stell die Firma unter „Firma“ erst auf Fracht oder Mischbetrieb.'),true;const p=cabStart(f,null,CFS.open&&CFS.fid===f.id&&keyMs(CFS.start,22)>now()?keyMs(CFS.start,22):null,'P2F',CFS.open&&CFS.fid===f.id?CFS.chk:'');if(p){CFS.open=false;saveAll();if(typeof movHint==='function')movHint(f,p.start,p.start+p.dur)}break}
 case'cfgf2p':{if(!needP('fleet'))return true;const f=fItem(id);if(!f||!armB('Wirklich zurück zum Passagierflieger umbauen?'))return true;if(O.ctype==='cargo')return toast('Stell die Firma unter „Firma“ erst auf Passagiere oder Mischbetrieb.'),true;const p=cabStart(f,(stdOf(f.frx?f.key:(f.key0||f.key))||{}).cfg||null,CFS.open&&CFS.fid===f.id&&keyMs(CFS.start,22)>now()?keyMs(CFS.start,22):null,'F2P',CFS.open&&CFS.fid===f.id?CFS.chk:'');if(p){CFS.open=false;saveAll();if(typeof movHint==='function')movHint(f,p.start,p.start+p.dur)}break}
 default:return false}
 CFS.open?cfgRender():render();return true}
document.addEventListener('change',e=>{const t=e.target;if(!CFS.open)return;if(t.id==='cfgload'){const s=cstd().find(q=>q.id===t.value);if(s){CFS.cfg=JSON.parse(JSON.stringify(s.cfg));CFS.name=s.name;cfgRender()}return}
 if(t.dataset&&t.dataset.cchk){const k=t.dataset.cchk;CFS.chk=t.checked?k:'';if(CFS.free)CFS.free=null;cfgRender();return}
 if(t.id==='cfgstart'){CFS.start=t.value;cfgRender();return}if(t.id==='cfgname'){CFS.name=t.value;return}
 const k=t.dataset&&t.dataset.cf;if(!k)return;cfgSet(t.dataset.i,k,t.type==='checkbox'?t.checked:t.value);cfgRender()});
document.addEventListener('input',e=>{const t=e.target;if(!CFS.open||!t.dataset||t.dataset.cf!=='p')return;const x=CFS.cfg.cls[+t.dataset.i];if(x){x.p=+t.value;const l=t.closest('label');if(l&&l.firstChild)l.firstChild.textContent=`Sitzabstand ${x.p}″`}});
