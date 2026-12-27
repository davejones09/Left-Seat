/* Left Seat – Streckenkategorien, Flughafengrößen, Pisten-/Gewichtslimits, Werften, Vorschläge */

/* ---------- Kategorien ---------- */
const NM_KM=1.852;
const RCAT={K:{n:'Kurzstrecke',s:'Kurz'},M:{n:'Mittelstrecke',s:'Mittel'},L:{n:'Langstrecke',s:'Lang'}};
const rcat=nm=>{const km=nm*NM_KM;return km<=1500?'K':km<=4000?'M':'L'};
const rcatB=nm=>{const k=rcat(nm);return `<span class="rcb rc${k}" title="${RCAT[k].n} · ${Math.round(nm*NM_KM).toLocaleString('de-DE')} km">${RCAT[k].s}</span>`};
const rcatOfR=r=>rcat(dist(A[rH(r)],A[r.t]));
const APSZ={1:'Regional',2:'National',3:'International',4:'Drehkreuz'};
const apSz=ap=>APSZ[clamp(ap.sz||1,1,4)];

/* ---------- Piste und Gewicht ----------
   Startstrecke ∝ Gewicht², Landestrecke ∝ Gewicht. a.rwy = Startstrecke bei MTOW, Landestrecke bei MLW ≈ 80 % davon.
   Ergebnis: max. Abfluggewicht (Piste Start), max. Landegewicht (Piste Ziel), daraus max. Zuladung. */
const PAXKG=100,LDF=.8;
const tonnes=v=>(v/1000).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1});
function wtLim(a,f,t,bm,ferry){if(!a||!A[f]||!A[t]||!a.mtow||!a.oew)return null;
 const R1=A[f].rwy,R2=A[t].rwy,trip=a.burn*bm/60,res=a.burn*.75+200,ldr=a.rwy*LDF,
  towR=a.mtow*Math.sqrt(R1/a.rwy),lwR=a.mlw*R2/ldr,tow=Math.min(a.mtow,towR),lw=Math.min(a.mlw,lwR),
  fr=isFr(a),seats=fr?0:seatsOf(a),full=fr?plOf(a):seats*PAXKG,
  lims=[{k:'mzfw',z:a.mzfw},{k:'tow',z:tow-trip-res,ap:f,w:tow,rw:towR<a.mtow},{k:'lw',z:lw-res,ap:t,w:lw,rw:lwR<a.mlw}],
  b=lims.slice().sort((p,q)=>p.z-q.z)[0],zfw=b.z,pay=Math.max(0,Math.floor((zfw-a.oew)/PAXKG)*PAXKG),frac=full?Math.min(1,pay/full):1,
  maxPax=fr?0:Math.min(seats,Math.floor(pay/PAXKG)),maxKg=fr?Math.min(plOf(a),pay):0,
  tight=R1<a.rwy*1.1||R2<ldr*1.1,empty=zfw<a.oew,lvl=empty||(!ferry&&frac<.3)?2:(!ferry&&frac<1)?1:0;
 let txt='';if(!ferry&&frac<1){const why=b.k==='tow'?(b.rw?`Gewichtsbeschränkung ${f}: max. TOW ${tonnes(b.w)} t`:`Reichweite: MTOW ${tonnes(a.mtow)} t`):b.k==='lw'?`Gewichtsbeschränkung ${t}: max. LW ${tonnes(b.w)} t`:`MZFW ${tonnes(a.mzfw)} t`;
  txt=`${why} → max. ${fr?(maxKg/1000).toFixed(1).replace('.',',')+' t von '+(full/1000).toFixed(1).replace('.',',')+' t Fracht':maxPax+' von '+seats+' Pax'}`}
 if(empty)txt=`Piste in ${b.ap||f} zu kurz für ${a.icao}, auch leer`;else if(lvl===2)txt+=' (unter 30 % Zuladung)';
 return{tow,lw,zfw,pay,full,frac,maxPax,maxKg,seats,tight,lvl,txt,bind:b.k,rwyLim:b.k==='tow'&&b.rw||b.k==='lw'&&b.rw}}
/* Beide Richtungen einer Strecke; schlechtere zählt */
function rtFeas(a,t,hub){hub=hub||curH();if(!a||!A[t])return null;const o=wtLim(a,hub,t,bmFT(hub,t,a.kt)),r=wtLim(a,t,hub,bmFT(t,hub,a.kt));if(!o||!r)return null;
 const w=o.lvl>r.lvl||o.lvl===r.lvl&&o.frac<=r.frac?o:r;return Object.assign({},w,{o,r,tight:o.tight||r.tight,lvl:Math.max(o.lvl,r.lvl)})}
const rtOk=(a,t,h)=>{h=h||curH();const d=dist(A[h],A[t]);if(!a||a.range*.9<d)return false;const w=rtFeas(a,t,h);return!!w&&w.lvl<2};
/* Hinweis für Flugzeug + Strecke (Serie, Tausch) */
function rwHint(fid,rid){const f=fItem(fid),a=fAc(f),r=O.routes.find(q=>q.id===rid);if(!a||!r)return'';const w=rtFeas(a,r.t);if(!w)return'';
 if(w.lvl===2)return `<p class="small neg rwh">🛬 ${esc(w.o.lvl===2?w.o.txt||'Piste zu kurz':w.r.txt||'Piste zu kurz')} – mit ${esc(a.icao)} nicht machbar.</p>`;
 const L=[w.o,w.r].filter(q=>q.lvl===1).map(q=>q.txt);if(L.length)return `<p class="small warn rwh">⚖ ${esc([...new Set(L)].join(' · '))}</p>`;
 if(w.tight)return `<p class="small warn rwh">🛬 Piste knapp (unter 10 % Reserve), Gewicht passt noch.</p>`;return''}

/* ---------- Werften ---------- */
const NB=a=>grpOf(a)!=='W';
const MROS=[
 {i:'EDHI',n:'Airbus Finkenwerder',c:'Hamburg-Finkenwerder',sp:'nur Airbus · schnell, teuer',ks:['C'],pf:1.35,df:.65,ok:a=>a.mfr==='Airbus'},
 {i:'EDDH',n:'Lufthansa Technik',c:'Hamburg',sp:'alle Muster',ks:['C'],pf:1.1,df:1,ok:()=>true},
 {i:'EDDF',n:'Frankfurt',c:'Frankfurt',sp:'A- und C-Checks',ks:['A','C'],pf:1.15,df:.9,ok:()=>true},
 {i:'EDDC',n:'EFW Dresden',c:'Dresden',sp:'Frachterumbau',ks:['P2F'],pf:1,df:1,ok:a=>!!convKey(a)},
 {i:'EINN',n:'Shannon',c:'Shannon',sp:'günstige C-Checks',ks:['C'],pf:.8,df:1.2,ok:()=>true},
 {i:'LMML',n:'Malta',c:'Malta',sp:'Airbus-Narrowbody',ks:['C'],pf:.85,df:1,ok:a=>a.mfr==='Airbus'&&NB(a)},
 {i:'LHBP',n:'Budapest',c:'Budapest',sp:'Narrowbody',ks:['C'],pf:.85,df:1.1,ok:NB},
 {i:'LBSF',n:'Sofia',c:'Sofia',sp:'Narrowbody',ks:['C'],pf:.75,df:1.2,ok:NB},
 {i:'EYKA',n:'Kaunas',c:'Kaunas',sp:'ATR, Embraer, 737',ks:['C'],pf:.75,df:1.1,ok:a=>/ATR|Embraer/i.test(a.mfr+' '+a.n)||/^737/.test(a.n)},
 {i:'LFBO',n:'Toulouse',c:'Toulouse',sp:'Airbus, Umbau',ks:['C','P2F'],pf:1.2,df:.85,ok:a=>a.mfr==='Airbus'},
 {i:'LTFM',n:'Istanbul',c:'Istanbul',sp:'Widebody',ks:['C'],pf:.9,df:1,ok:a=>grpOf(a)==='W'},
 {i:'LFSB',n:'Basel',c:'Basel',sp:'Business Jets',ks:['C'],pf:1.2,df:.9,ok:a=>a.seg==='jet'}];
MROS.forEach(m=>{MRO[m.i]=m.c});
const MXBASE={A:10*HR,C:3*DAY,P2F:7*DAY};
const mroOf=i=>MROS.find(m=>m.i===i);
/* Standardwerft wie bisher: A an der Basis, C in Hamburg (bzw. Shannon), Umbau in Dresden */
const mroDef=(k,from)=>{from=from||O.hub;return k==='A'?from:k==='P2F'?'EDDC':(from==='EDDH'?'EINN':'EDDH')};
function mroInfo(a,k,i,from){from=from||O.hub;const m=mroOf(i),hub=i===from,base=mxCost(a,k);
 if(hub)return{i,ok:k==='A',why:k==='A'?'':'nur A-Check an der Basis',cost:base,dur:MXBASE[k],d:0,bm:0,name:'Basis '+from};
 const d=Math.round(dist(A[from],A[i])),bm=d?bmFT(from,i,a.kt):0,ok=!!m&&m.ks.includes(k)&&m.ok(a)&&a.range*.9>=d&&A[i].rwy>=a.rwy*.8,
  why=!m?'':!m.ks.includes(k)?'macht kein '+MXD[k]:!m.ok(a)?'nicht für '+a.icao:a.range*.9<d?'außer Reichweite':A[i].rwy<a.rwy*.8?'Piste zu kurz':'';
 return{i,m,ok,why,cost:Math.round(base*(m?m.pf:1)),dur:Math.round(MXBASE[k]*(m?m.df:1)/(30*MIN))*30*MIN,d,bm,name:m?m.n+' '+i:i}}
const durTxt=ms=>ms>=DAY?(ms/DAY).toLocaleString('de-DE',{maximumFractionDigits:1})+' Tage':Math.round(ms/HR)+' h';
function mroOpts(a,k,sel,from){from=from||O.hub;const L=[from,...MROS.map(m=>m.i).filter(i=>i!==from)].map(i=>mroInfo(a,k,i,from)).filter(x=>x.ok||x.m||k==='A');
 return L.sort((p,q)=>(q.ok-p.ok)||(p.cost-q.cost)).map(x=>`<option value="${x.i}"${x.i===sel?' selected':''}${x.ok?'':' disabled'}>${esc(x.name)} · ${x.ok?`${eur(x.cost)} · ${durTxt(x.dur)}${x.d?' · '+x.d+' nm':''}${x.m?' · '+x.m.sp:''}`:esc(x.why||'ungeeignet')}</option>`).join('')}

/* ---------- Finanzen nach Kategorie ---------- */
function catFin(L){const ks=['K','M','L','FK','FM','FL'],all={};ks.forEach(k=>all[k]={fl:0,pr:0,pax:0,seats:0});
 for(const r of O.routes){const s=O.rs[r.id];if(!s)continue;const c=all[(rk(r)==='cargo'?'F':'')+rcatOfR(r)];c.fl+=s.fl;c.pr+=s.profit;c.pax+=s.pax;c.seats+=s.seats}
 const cur=(L&&L.cat)||{},cg=O.ctype!=='pax'&&(O.routes.some(r=>rk(r)==='cargo')||O.fleet.some(f=>isFr(fAc(f)))),pax=O.ctype!=='cargo';
 const rows=K=>K.map(k=>{const m=cur[k]||{fl:0,pr:0},a=all[k],c=k.slice(-1);return `<tr><td>${k[0]==='F'?'<span class="bd b-cargo">Fracht</span> ':''}<span class="rcb rc${c}">${RCAT[c].s}</span> ${RCAT[c].n}</td><td class="num">${m.fl}</td><td class="num ${m.pr<0?'neg':''}">${m.fl?eur(m.pr):'–'}</td><td class="num">${a.fl}</td><td class="num ${a.pr<0?'neg':''}">${a.fl?eur(a.pr):'–'}</td><td class="num">${a.seats?Math.round(a.pax/a.seats*100)+' %':'–'}${k[0]==='F'&&a.pax?`<br><span class="small">${Math.round(a.pax/1000).toLocaleString('de-DE')} t</span>`:''}</td></tr>`}).join('');
 return `<section class="card"><h3>Nach Streckenkategorie</h3><div class="scroll"><table class="stack"><thead><tr><th>Kategorie</th><th class="num">Flüge (Monat)</th><th class="num">Ergebnis (Monat)</th><th class="num">Flüge gesamt</th><th class="num">Ergebnis gesamt</th><th class="num">Auslastung</th></tr></thead><tbody>
 ${pax?rows(['K','M','L']):''}${cg?rows(['FK','FM','FL']):''}</tbody></table></div>
 <p class="small">Kurz ≤ 1.500 km · Mittel bis 4.000 km · Lang darüber. Fracht-Auslastung nach Gewicht. „Gesamt“ zählt alle Flüge der aktuellen Strecken.</p></section>`}
function catLed(L,x,e,inc){const r=O.routes.find(q=>q.id===x.rid),key=(rk(r)==='cargo'||(!r&&e.cargo)?'F':'')+rcat(x.d),c=(L.cat=L.cat||{})[key]||(L.cat[key]={fl:0,pr:0});c.fl++;c.pr+=e.profit+(inc||0)}

/* ---------- Streckenvorschläge ---------- */
const SUG={open:false,c:'',ac:'',show:null,list:null,at:0};
function fleetTypes(){const m=new Map();for(const f of O.fleet){const a=fAc(f);if(a&&!m.has(acName(a)))m.set(acName(a),{a,f})}return[...m.values()]}
/* Freie Blockstunden je Flugzeug in den nächsten 7 Tagen (18 h nutzbar pro Tag) */
function freeH(){const t=now(),L=insts(t,t+7*DAY,'dep'),o={};for(const f of O.fleet){const a=fAc(f);if(!a)continue;const tu=TURNO[grpOf(a)];let used=0;for(const x of L)if(x.fid===f.id)used+=x.bm+tu;
 if(f.mx)used+=Math.max(0,(mxEnd(f.mx)-Math.max(t,f.mx.from))/MIN);if(f.from>t)used+=(f.from-t)/MIN;o[f.id]=Math.max(0,7*18-used/60)}return o}
function sugCalc(){const H=curH(),hub=A[H],M=rtMode(),types=fleetTypes().filter(q=>(M==='cargo')===isFr(q.a));if(!types.length)return[];const R=Math.max(...types.map(q=>q.a.range*.9)),served=new Set(O.routes.filter(r=>rk(r)===M&&rH(r)===H).map(r=>r.t).concat(O.routes.filter(r=>rk(r)===M&&r.t===H).map(r=>rH(r))).concat([H])),fh=freeH(),out=[];
 const cand=APL.filter(x=>x.i!==hub.i&&!served.has(x.i)).map(x=>({x,d:dist(hub,x)})).filter(o=>o.d>=80&&o.d<=R);
 for(const {x,d} of cand){let best=null;const r={id:'tmp',h:H,t:x.i,tier:'mid',k:M,fn:0,created:0};O.routes.push(r);
  try{for(const {a,f} of types){if(a.range*.9<d)continue;const w=rtFeas(a,x.i,H);if(!w||w.lvl===2)continue;const bo=bmFT(H,x.i,a.kt),br=bmFT(x.i,H,a.kt),dep=keyMs(addDays(dayKey(now()),3),9);
    const xo={id:'sug|'+x.i+'|0|o',rid:'tmp',d:Math.round(d),bm:bo,dep,fid:f.id,f:H,t:x.i},xr={id:'sug|'+x.i+'|0|r',rid:'tmp',d:Math.round(d),bm:br,dep:dep+(bo+60)*MIN,fid:f.id,f:x.i,t:H},eo=econX(xo),er=econX(xr);
    const rot=(bo+br+2*TURNO[grpOf(a)])/60,free=Math.max(0,...O.fleet.filter(q=>{const b=fAc(q);return b&&acName(b)===acName(a)}).map(q=>fh[q.id]||0)),
     comp=(O.comp||{})[x.i],ao=(O.aoff||[]).find(o=>o.ap===x.i&&o.exp>now()),cfh=CURF[x.i]&&CURF[x.i].w.some(q=>q[2]==='h'),
     pr=(eo.profit+er.profit)/2,lf=((eo.lf||0)+(er.lf||0))/2,capF=free>=rot*4?1:free>=rot?.75:.4,
     sc=pr*(comp&&M==='pax'?1-comp.s:1)*capF*(cfh?(M==='cargo'?.8:.95):1)*(w.lvl?.9:1)+(ao?Math.abs(pr)*.25+(ao.cash||0)/60:0)+lf*400+(M==='cargo'&&isCargoHub(x)?Math.abs(pr)*.1:0);
    const c={x,d:Math.round(d),a,f,pr,lf,sc,w,comp,ao,cfh,free,rot,cat:rcat(d),kg:eo.cargo?Math.round((eo.kg+er.kg)/2):0};if(!best||c.sc>best.sc)best=c}}finally{O.routes.pop()}
  if(best)out.push(best)}
 return out.sort((p,q)=>q.sc-p.sc)}
function sugHTML(){if(!SUG.open)return'';if(!SUG.list||now()-SUG.at>10*MIN||SUG.m!==rtMode()){SUG.list=sugCalc();SUG.at=now();SUG.m=rtMode()}const types=fleetTypes().filter(q=>(rtMode()==='cargo')===isFr(q.a));
 const L=SUG.list.filter(c=>(!SUG.c||c.cat===SUG.c)&&(!SUG.ac||acName(c.a)===SUG.ac)&&(!SUG.l||apCC(c.x.i)===SUG.l)).slice(0,5);
 return `<div class="sug"><div class="sgrid"><label class="small" for="sugc">Kategorie</label><select id="sugc"><option value="">alle</option>${['K','M','L'].map(k=>`<option value="${k}"${SUG.c===k?' selected':''}>${RCAT[k].n}</option>`).join('')}</select>
 <label class="small" for="sugl">Land</label><select id="sugl">${landOpts(SUG.list.map(c=>c.x.i),SUG.l)}</select>
 <label class="small" for="sugac">Flugzeug</label><select id="sugac"><option value="">bestes aus der Flotte</option>${types.map(q=>`<option${SUG.ac===acName(q.a)?' selected':''}>${esc(acName(q.a))}</option>`).join('')}</select></div>
 ${L.length?L.map((c,i)=>`<div class="sugc${SUG.show===c.x.i?' on':''}"><div class="sugh"><b title="${esc(apFull(c.x.i))}">${i+1}. ${apFlag(c.x.i)} ${esc(c.x.c)} <span class="small">${c.x.i}${apCC(c.x.i)!=='DE'?' · '+esc(apLand(c.x.i)):''}</span></b>${rcatB(c.d)}<span class="szb">${apSz(c.x)}</span></div>
  <p class="small" style="margin:4px 0">${c.d} nm · ${Math.round(c.d*NM_KM).toLocaleString('de-DE')} km · ${esc(acName(c.a))} · ${c.kg?`ca. ${(c.kg/1000).toFixed(1).replace('.',',')} t pro Flug (${Math.round(c.lf*100)} %)`:`ca. ${Math.round(c.lf*100)} % Auslastung`} · <b class="${c.pr<0?'neg':'pos'}">${c.pr>=0?'+':''}${eur(c.pr)}</b> pro Flug</p>
  <p class="small" style="margin:0">${[c.ao?`<span class="pos">Angebot: ${esc(AOK[c.ao.kind])}</span>`:'',c.kg?(isCargoHub(c.x)?'<span class="pos">Fracht-Drehkreuz</span>':''):c.comp?`<span class="neg">Konkurrenz ${esc(c.comp.n)}</span>`:'Keine Konkurrenz',c.cfh?'<span class="warn">Sperrzeit</span>':'',c.w.lvl?`<span class="warn">⚖ ${esc(c.w.txt)}</span>`:c.w.tight?'<span class="warn">Piste knapp</span>':'',`${c.free>=c.rot*4?'':'<span class="warn">'}Flotte frei: ${Math.round(c.free)} h/Woche${c.free>=c.rot*4?'':'</span>'}`].filter(Boolean).join(' · ')}</p>
  <div class="btns" style="margin:8px 0 0"><button type="button" class="pri" data-a="opsopen" data-id="${c.x.i}">Eröffnen</button><button type="button" data-a="opsmap" data-id="${c.x.i}">Auf Karte zeigen</button></div></div>`).join(''):(types.length?'<p class="small">Keine passenden Ziele. Filter ändern.</p>':`<p class="small">${rtMode()==='cargo'?'Ihr habt noch keinen Frachter. Schau mal im Gebrauchtmarkt unter Flotte &amp; Markt.':'Ihr habt noch kein Passagierflugzeug.'}</p>`)}
 <p class="small">${rtMode()==='cargo'?'Bewertung: geschätzter Gewinn pro Flug mit dem besten Frachter, Frachtaufkommen je Richtung, Fracht-Drehkreuze, Nachtflugregeln (zählen bei Fracht doppelt), Pistenlänge bei voller Zuladung und freie Flottenzeit.':'Bewertung: geschätzter Gewinn pro Flug mit dem besten Flugzeug (inkl. Gewichtsbeschränkung), Nachfrage, Konkurrenz, Flughafen-Angebote, Sperrzeiten und freie Flottenzeit.'}</p></div>`}
/* Strecke eröffnen (Formular und Vorschläge) */
function openRoute(t,tier,kind,h,ccs){if(!needP('net'))return;kind=kind||rtMode();h=h||curH();if(!t||t===h||rtExists(h,t,kind))return toast(`Diese ${RKN[kind]}strecke gibt es schon.`);if(!bestAc(t,kind,h))return toast(kind==='cargo'?'Keiner deiner Frachter schafft dieses Ziel.':'Keins deiner Flugzeuge schafft dieses Ziel.');
 const r={id:'R'+O.seq++,h,t,tier:tier||'mid',k:kind,fn:O.fnc,created:now()};O.fnc+=20;O.routes.push(r);ccNew(r,false,ccs&&ccs!=='auto'?ccs:ccAuto(r));feed(now(),`Neue ${kind==='cargo'?'Frachtstrecke':'Strecke'} ${h} ⇄ ${t} eröffnet (${RCAT[rcatOfR(r)].n}). ${ccTxt(r)}.`);const ai=aoApply(r);SUG.list=null;SUG.show=null;
 DSP.day=dayKey(now());DSP.sx=null;O.tab='disp';saveAll();render();toast(`Strecke eröffnet – Vertrag: mind. ${ccUnit(r,r.cc.tg)} pro Woche. Zieh die Vorlage unten in der Disposition auf ein Flugzeug.`+ai)}

/* ---------- Lücken füllen (Disposition) ---------- */
function gapCalc(){const t=now(),t0=Math.max(t+HR,keyMs(DSP.day||dayKey(t),0)),t1=Math.max(keyMs(addDays(DSP.day||dayKey(t),dspDays()),0),t0+DAY),{legs,blks}=withDraft(()=>dspLegs(t0-DAY,t1+DAY)),out=[];
 for(const f of O.fleet){const a=fAc(f);if(!a)continue;const tu=TURNO[grpOf(a)]*MIN,ev=legs.filter(x=>x.fid===f.id&&!x.un).map(x=>({s:x.dep,e:x.arr,f:x.f,t:x.t})).concat(blks.filter(b=>b.fid===f.id).map(b=>({s:b.from,e:b.end,f:b.loc,t:b.loc}))).sort((p,q)=>p.s-q.s);
  const gaps=[];let st=Math.max(t0,f.from),loc=fHub(f);for(const e of ev){if(e.e<=st){loc=e.t;continue}if(e.s>st&&isHub(loc)&&e.f===loc)gaps.push([st,Math.min(e.s,t1),loc]);st=Math.max(st,e.e);loc=e.t;if(st>=t1)break}
  if(st<t1&&isHub(loc))gaps.push([st,t1,loc]);
  for(const[g0,g1,gh]of gaps){if(g1-g0<2*HR)continue;let best=null;
   for(const r of O.routes){if(rH(r)!==gh||!rkOk(r,a)||!rtOk(a,r.t,gh))continue;const bo=bmFT(gh,r.t,a.kt);if(g1-g0<(bo*2+TURNO[grpOf(a)])*MIN+2*tu)continue;
    for(let s=Math.ceil((g0+tu)/(5*MIN))*5*MIN,i=0;i<72&&s<g1;i++,s+=20*MIN){const k=dayKey(s),p=lp(s),S={id:'GAP',rid:r.id,t:r.t,fn:null,fid:f.id,dep:pad(p.h)+':'+pad(p.mi),lay:0,wd:null,dates:[k],from:k,to:k,chg:[]},L=withDraft(()=>dayInsts(S,k,true));
     if(L.length<2||L[0].dep!==s)continue;if(L[1].arr+tu>g1)break;if(L.some(x=>cfSec(x)))continue;const pr=L.reduce((q,x)=>q+econX(Object.assign({},x,{id:'gap|'+x.id})).profit,0),w=rtFeas(a,r.t,gh);
     const c={f,r,S,L,pr,w,g0,g1};if(!best||c.pr>best.pr)best=c;break}}
   if(best)out.push(best)}}
 return out.filter(c=>c.pr>0).sort((p,q)=>q.pr-p.pr).slice(0,10)}
let GAPS=null;
function gapSheet(){if(!GAPS)GAPS=gapCalc();return `<div class="sheet"><div class="sin"><div class="sh"><h3>Lücken füllen</h3><button data-a="dsheetx" aria-label="Schließen">×</button></div>
 <p class="small" style="margin:4px 0 10px">Freie Zeiten an der Basis im angezeigten Zeitraum, gefüllt mit einem Umlauf deiner bestehenden Strecken (einmalig an dem Tag, Sperrzeiten und Pisten geprüft).</p>
 ${GAPS.length?GAPS.map((c,i)=>`<div class="sugc"><div class="sugh"><b>${esc(c.f.reg)} · ${rH(c.r)} ⇄ ${c.r.t}</b>${rcatB(c.L[0].d)}</div><p class="small" style="margin:4px 0">frei ${fT(c.g0)}–${fH(c.g1)} → ${fH(c.L[0].dep)}–${fH(c.L[0].arr)}, zurück ${fH(c.L[1].dep)}–${fH(c.L[1].arr)} · <b class="${c.pr<0?'neg':'pos'}">${c.pr>=0?'+':''}${eur(c.pr)}</b> pro Umlauf${c.w&&c.w.lvl?` · <span class="warn">⚖ ${esc(c.w.txt)}</span>`:''}</p>
 <div class="btns" style="margin:6px 0 0"><button class="pri" data-a="dsgapgo" data-id="${i}">In den Entwurf</button></div></div>`).join(''):'<p class="small">Keine passenden Lücken im angezeigten Zeitraum.</p>'}</div></div>`}
function gapTake(i){if(!needP('net'))return;const c=(GAPS||[])[+i];if(!c)return;const d=draft(),S=Object.assign({},c.S,{id:nid('S')});d.sadd.push(S);GAPS=null;saveAll();toast(`${c.f.reg}: Umlauf nach ${c.r.t} am ${fDay(S.from)} im Entwurf.`)}

/* ---------- Aktionen ---------- */
function opsAct(a,id){switch(a){
 case'opsug':SUG.open=!SUG.open;if(SUG.open)SUG.list=null;break;
 case'opsopen':openRoute(id,($('[name=tier]')||{}).value||'mid');return true;
 case'opsmap':SUG.show=SUG.show===id?null:id;break;
 case'opsrf':RFL.c=id;break;
 case'opsrk':RFL.k=id;SUG.list=null;CMP.init=null;break;
 case'opsrk2':RFL.ck=id;break;
 case'opscmpx':CMP.ks=CMP.ks.filter(k=>k!==id);{const t=$('#rt')&&$('#rt').value;const el=$('#rinfo');if(el)el.dataset.t='';rinfoFill(t)}return true;
 case'opscmpgo':openRoute(id,($('[name=tier]')||{}).value||'mid');return true;
 default:return false}render();return true}
const RFL={c:''};let DLAND=[];
document.addEventListener('change',e=>{const id=e.target.id;
 if(id==='dspfid'){const x=typeof selLeg==='function'&&selLeg(),el=$('#dsprw');if(el&&x&&x.rid)el.innerHTML=rwHint(e.target.value,x.rid);return}
 if(id==='sugc'||id==='sugac'){SUG[id==='sugc'?'c':'ac']=e.target.value;render()}
 else if(id==='rfl2'){RFL.cl=e.target.value;render()}
 else if(id==='sugl'){SUG.l=e.target.value;render()}
 else if(id==='rhub'){RFL.h=e.target.value;SUG.list=null;CMP.init=null;render()}
 else if(id==='hubnew'){HUBF.i=e.target.value;render()}
 else if(id==='rfc'||id==='rfs'||id==='rfl'){RFL[id==='rfc'?'dc':id==='rfs'?'ds':'dl']=e.target.value;const s=$('#rt');if(s){s.innerHTML=destOpts();routePreview()}}});

/* ---------- Länder (aus dem ICAO-Präfix) ---------- */
const ICC={BI:'IS',BK:'XK',DA:'DZ',DB:'BJ',DG:'GH',DI:'CI',DN:'NG',DT:'TN',DX:'TG',EB:'BE',ED:'DE',ET:'DE',EE:'EE',EF:'FI',EG:'GB',EH:'NL',EI:'IE',EK:'DK',EL:'LU',EN:'NO',EP:'PL',ES:'SE',EV:'LV',EY:'LT',
 FA:'ZA',FB:'BW',FI:'MU',FK:'CM',FL:'ZM',FM:'MG',FQ:'MZ',FS:'SC',FV:'ZW',FY:'NA',FZ:'CD',GC:'ES',GL:'LR',GM:'MA',GO:'SN',GU:'GN',GV:'CV',HA:'ET',HD:'DJ',HE:'EG',HK:'KE',HR:'RW',HT:'TZ',HU:'UG',
 LA:'AL',LB:'BG',LC:'CY',LD:'HR',LE:'ES',LF:'FR',LG:'GR',LH:'HU',LI:'IT',LJ:'SI',LK:'CZ',LL:'IL',LM:'MT',LO:'AT',LP:'PT',LQ:'BA',LR:'RO',LS:'CH',LT:'TR',LU:'MD',LW:'MK',LY:'RS',LZ:'SK',
 MB:'TC',MD:'DO',MG:'GT',MK:'JM',MM:'MX',MN:'NI',MP:'PA',MR:'CR',MU:'CU',MW:'KY',MY:'BS',NC:'CK',NF:'FJ',NS:'WS',NT:'PF',NW:'NC',NZ:'NZ',OB:'BH',OE:'SA',OJ:'JO',OK:'KW',OL:'LB',OM:'AE',OO:'OM',OP:'PK',OT:'QA',
 PA:'US',PG:'GU',PH:'US',RC:'TW',RJ:'JP',RK:'KR',RO:'JP',RP:'PH',SA:'AR',SB:'BR',SC:'CL',SE:'EC',SG:'PY',SK:'CO',SL:'BO',SP:'PE',SU:'UY',SV:'VE',TA:'AG',TB:'BB',TF:'FR',TJ:'PR',TL:'LC',TX:'BM',
 UA:'KZ',UB:'AZ',UD:'AM',UG:'GE',UT:'UZ',VA:'IN',VC:'LK',VD:'KH',VE:'IN',VG:'BD',VH:'HK',VI:'IN',VL:'LA',VM:'MO',VN:'NP',VO:'IN',VR:'MV',VT:'TH',VV:'VN',VY:'MM',WA:'ID',WB:'MY',WI:'ID',WM:'MY',WS:'SG',
 BG:'GL',LX:'GI',MZ:'BZ',MH:'HN',MS:'SV',MT:'HT',TI:'VI',TU:'VG',TQ:'AI',TK:'KN',TR:'MS',TD:'DM',TV:'VC',TG:'GD',TT:'TT',SY:'GY',SM:'SR',SO:'GF',FH:'SH',FJ:'IO',SF:'FK',OI:'IR',OR:'IQ',OS:'SY',OY:'YE',OA:'AF',VQ:'BT',UC:'KG',ZM:'MN',WP:'TL',AG:'SB',AY:'PG',NV:'VU',PT:'FM',PK:'MH',NG:'KI',NL:'WF',NI:'NU',HB:'BI',HS:'SD',HC:'SO',HH:'ER',HL:'LY',GQ:'MR',GB:'GM',GG:'GW',GF:'SL',GA:'ML',DF:'BF',DR:'NE',FO:'GA',FG:'GQ',FP:'ST',FC:'CG',FE:'CF',FT:'TD',FX:'LS',FD:'SZ',FW:'MW',FN:'AO',ZB:'CN',ZG:'CN',ZH:'CN',ZP:'CN',ZW:'CN',ZY:'CN',ZJ:'CN',ZL:'CN',ZS:'CN',ZU:'CN',K:'US',C:'CA',Y:'AU'};
const ICCX={UTDD:'TJ',UTAA:'TM',WBSB:'BN',NFTF:'TO',NFTV:'TO',PTRO:'PW',PKMJ:'MH',PGSN:'MP',FMCZ:'YT',FMCH:'KM',FMEP:'RE',TNCB:'BQ',TNCS:'BQ',TNCE:'BQ',TFFJ:'BL',TNCM:'SX',TNCA:'AW',TNCC:'CW',EKVG:'FO'};
const CCN={IS:'Island',XK:'Kosovo',DZ:'Algerien',BJ:'Benin',GH:'Ghana',CI:'Elfenbeinküste',NG:'Nigeria',TN:'Tunesien',TG:'Togo',BE:'Belgien',DE:'Deutschland',EE:'Estland',FI:'Finnland',GB:'Großbritannien',NL:'Niederlande',IE:'Irland',DK:'Dänemark',FO:'Färöer',LU:'Luxemburg',NO:'Norwegen',PL:'Polen',SE:'Schweden',LV:'Lettland',LT:'Litauen',
 ZA:'Südafrika',BW:'Botswana',MU:'Mauritius',CM:'Kamerun',ZM:'Sambia',MG:'Madagaskar',RE:'Réunion',MZ:'Mosambik',SC:'Seychellen',ZW:'Simbabwe',NA:'Namibia',CD:'Kongo',ES:'Spanien',LR:'Liberia',MA:'Marokko',SN:'Senegal',GN:'Guinea',CV:'Kap Verde',ET:'Äthiopien',DJ:'Dschibuti',EG:'Ägypten',KE:'Kenia',RW:'Ruanda',TZ:'Tansania',UG:'Uganda',
 AL:'Albanien',BG:'Bulgarien',CY:'Zypern',HR:'Kroatien',FR:'Frankreich',GR:'Griechenland',HU:'Ungarn',IT:'Italien',SI:'Slowenien',CZ:'Tschechien',IL:'Israel',MT:'Malta',AT:'Österreich',PT:'Portugal',BA:'Bosnien-Herzegowina',RO:'Rumänien',CH:'Schweiz',TR:'Türkei',MD:'Moldau',MK:'Nordmazedonien',RS:'Serbien',ME:'Montenegro',SK:'Slowakei',
 TC:'Turks- und Caicosinseln',DO:'Dominikanische Republik',GT:'Guatemala',JM:'Jamaika',MX:'Mexiko',NI:'Nicaragua',PA:'Panama',CR:'Costa Rica',CU:'Kuba',KY:'Kaimaninseln',BS:'Bahamas',CK:'Cookinseln',FJ:'Fidschi',WS:'Samoa',PF:'Französisch-Polynesien',NC:'Neukaledonien',NZ:'Neuseeland',
 BH:'Bahrain',SA:'Saudi-Arabien',JO:'Jordanien',KW:'Kuwait',LB:'Libanon',AE:'Vereinigte Arabische Emirate',OM:'Oman',PK:'Pakistan',QA:'Katar',US:'USA',GU:'Guam',TW:'Taiwan',JP:'Japan',KR:'Südkorea',PH:'Philippinen',AR:'Argentinien',BR:'Brasilien',CL:'Chile',EC:'Ecuador',PY:'Paraguay',CO:'Kolumbien',BO:'Bolivien',PE:'Peru',UY:'Uruguay',VE:'Venezuela',
 AG:'Antigua und Barbuda',BB:'Barbados',PR:'Puerto Rico',LC:'St. Lucia',BM:'Bermuda',SX:'Sint Maarten',AW:'Aruba',CW:'Curaçao',KZ:'Kasachstan',AZ:'Aserbaidschan',AM:'Armenien',GE:'Georgien',UZ:'Usbekistan',IN:'Indien',LK:'Sri Lanka',KH:'Kambodscha',BD:'Bangladesch',HK:'Hongkong',LA:'Laos',MO:'Macau',NP:'Nepal',MV:'Malediven',TH:'Thailand',VN:'Vietnam',MM:'Myanmar',ID:'Indonesien',MY:'Malaysia',SG:'Singapur',CN:'China',CA:'Kanada',AU:'Australien',GL:'Grönland',GI:'Gibraltar',BZ:'Belize',HN:'Honduras',SV:'El Salvador',HT:'Haiti',VI:'Amerikanische Jungferninseln',VG:'Britische Jungferninseln',AI:'Anguilla',KN:'St. Kitts und Nevis',MS:'Montserrat',DM:'Dominica',VC:'St. Vincent und die Grenadinen',GD:'Grenada',TT:'Trinidad und Tobago',GY:'Guyana',SR:'Suriname',GF:'Französisch-Guayana',SH:'St. Helena',IO:'Brit. Territorium im Indischen Ozean',FK:'Falklandinseln',IR:'Iran',IQ:'Irak',SY:'Syrien',YE:'Jemen',AF:'Afghanistan',BT:'Bhutan',KG:'Kirgisistan',TJ:'Tadschikistan',TM:'Turkmenistan',MN:'Mongolei',TL:'Osttimor',SB:'Salomonen',PG:'Papua-Neuguinea',VU:'Vanuatu',FM:'Mikronesien',PW:'Palau',MH:'Marshallinseln',MP:'Nördliche Marianen',KI:'Kiribati',WF:'Wallis und Futuna',NU:'Niue',TO:'Tonga',BN:'Brunei',BI:'Burundi',SD:'Sudan',SO:'Somalia',ER:'Eritrea',LY:'Libyen',MR:'Mauretanien',GM:'Gambia',GW:'Guinea-Bissau',SL:'Sierra Leone',ML:'Mali',BF:'Burkina Faso',NE:'Niger',GA:'Gabun',GQ:'Äquatorialguinea',ST:'São Tomé und Príncipe',CG:'Republik Kongo',CF:'Zentralafrika',TD:'Tschad',LS:'Lesotho',SZ:'Eswatini',MW:'Malawi',AO:'Angola',YT:'Mayotte',KM:'Komoren',BQ:'Karibische Niederlande',BL:'St. Barthélemy'};
const REG=[['Deutschland',['DE']],['Europa',['GI','AT','CH','FR','IT','ES','PT','GB','IE','NL','BE','LU','DK','FO','NO','SE','FI','IS','EE','LV','LT','PL','CZ','SK','HU','SI','HR','BA','RS','ME','XK','MK','AL','GR','BG','RO','MD','MT','CY','TR']],
 ['Nordafrika',['MA','DZ','TN','LY','EG','SD']],['Naher Osten',['IL','JO','LB','SY','IQ','IR','SA','AE','QA','BH','KW','OM','YE']],['Afrika',['MR','GM','GW','SL','ML','BF','NE','TD','CF','GA','GQ','ST','CG','AO','MW','LS','SZ','YT','KM','BI','SO','ER','SH','CV','SN','GN','LR','CI','GH','TG','BJ','NG','CM','CD','ET','DJ','KE','UG','RW','TZ','ZM','ZW','MZ','MG','RE','MU','SC','BW','NA','ZA']],
 ['Asien',['GE','AM','AZ','KZ','UZ','KG','TJ','TM','AF','MN','BT','BN','TL','IO','PK','IN','NP','BD','LK','MV','MM','TH','LA','KH','VN','MY','SG','ID','PH','CN','HK','MO','TW','KR','JP']],['Nordamerika',['US','CA','GL']],
 ['Mittelamerika & Karibik',['MX','GT','NI','CR','PA','CU','JM','BS','KY','TC','DO','PR','AG','LC','BB','SX','AW','CW','BM','BZ','HN','SV','HT','VI','VG','AI','KN','MS','DM','VC','GD','TT','BQ','BL']],['Südamerika',['GY','SR','GF','FK','CO','VE','EC','PE','BO','BR','PY','UY','AR','CL']],['Ozeanien',['PG','SB','VU','FM','PW','MH','MP','KI','WF','NU','TO','AU','NZ','GU','FJ','WS','CK','PF','NC']]];
function apCC(i){if(ICCX[i])return ICCX[i];if(/^LYTV|^LYPG/.test(i))return'ME';return ICC[i.slice(0,2)]||ICC[i[0]]||''}
const flag=cc=>cc&&/^[A-Z]{2}$/.test(cc)?String.fromCodePoint(...[...cc].map(c=>0x1F1E6+c.charCodeAt(0)-65)):'';
const apFlag=i=>flag(apCC(i));
const apLand=i=>CCN[apCC(i)]||'';
/* Klarname für Hover: „LOWW Wien (Österreich)“ */
const apFull=i=>A[i]?`${i} ${A[i].c}${apCC(i)&&apCC(i)!=='DE'?' ('+apLand(i)+')':''}`:i;
/* Land-Auswahl, nach Regionen gruppiert; L = Liste von ICAOs */
function landOpts(L,sel,all){const n={};for(const i of L){const c=apCC(i);if(c)n[c]=(n[c]||0)+1}
 return `<option value="">${all||'alle Länder'}</option>`+REG.map(([r,cs])=>{const o=cs.filter(c=>n[c]).sort((p,q)=>p==='DE'?-1:CCN[p].localeCompare(CCN[q],'de'));return o.length?`<optgroup label="${r}">${o.map(c=>`<option value="${c}"${sel===c?' selected':''}>${flag(c)} ${CCN[c]} (${n[c]})</option>`).join('')}</optgroup>`:''}).join('')}
/* ICAO-Codes in Hinweistexten um den Ort ergänzen */
const apTxt=t=>String(t).replace(/\b([A-Z]{4})\b(?! \()/g,(m,i)=>A[i]?`${i} (${A[i].c})`:m);

/* ---------- Zielinfo und Flugzeugvergleich (Streckentab) ---------- */
const CMP={ks:[]};
const TAGL={hub:'Drehkreuz',city:'Stadt',resort:'Urlaub',island:'Insel',mountain:'Berge',cargo:'Fracht'};
const mroAt=i=>MROS.find(m=>m.i===i);
function destInfoHTML(t){const H=curH(),ap=A[t],hub=A[H];if(!ap)return'';const d=Math.round(dist(hub,ap)),km=Math.round(d*NM_KM),fl=fleetTypes(),best=bestAc(t,rtMode(),H),kt=best?best.kt:450,
 bo=bmFT(H,t,kt),br=bmFT(t,H,kt),tzd=Math.round((ap.lon-hub.lon)/15),comp=(O.comp||{})[t],ao=(O.aoff||[]).find(o=>o.ap===t&&o.exp>now()),m=mroAt(t),
 shortFor=fl.filter(q=>{const w=rtFeas(q.a,t);return w&&(w.lvl||w.tight)}).map(q=>q.a.icao),biz=(ap.tags||[]).some(g=>g==='hub'||g==='city'),fun=(ap.tags||[]).some(g=>g==='resort'||g==='island'),
 row=(k,v)=>`<dt>${k}</dt><dd>${v}</dd>`;
 return `<div class="rinfo"><h4>${apFlag(t)} ${esc(ap.n)} <span class="small">${t} · ${esc(ap.c)}${apLand(t)?' · '+esc(apLand(t)):''}</span></h4>
 <dl class="kv">${row('Größe',`${apSz(ap)}${(ap.tags||[]).length?' · '+ap.tags.map(g=>TAGL[g]||g).join(', '):''}`)}
 ${row('Piste',`${ap.rwy.toLocaleString('de-DE')} m${shortFor.length?` <span class="warn">· knapp für ${[...new Set(shortFor)].join(', ')}</span>`:''}`)}
 ${row('Entfernung',`${d.toLocaleString('de-DE')} nm · ${km.toLocaleString('de-DE')} km · ${rcatB(d)}`)}
 ${row('Blockzeit',`${dur(bo)} hin · ${dur(br)} zurück${best?' ('+esc(best.icao)+')':''}`)}
 ${row('Zeitverschiebung',tzd?`ca. ${tzd>0?'+':''}${tzd} h zu ${H}`:'keine')}
 ${row('Sperrzeiten',CURF[t]?esc(cfText(t)):'keine bekannt')}
 ${rtMode()==='cargo'?cgInfoRows(t,row):`${row('Konkurrenz',comp?`<span class="neg">${esc(comp.n)}</span>`:'keine')}
 ${ao?row('Angebot',`<span class="pos">${esc(AOK[ao.kind]||'Angebot')}</span>`):''}
 ${row('Verkehr',biz&&fun?'gemischt (Geschäft und Urlaub)':biz?'eher Geschäftsreisende':fun?'eher Urlauber':'regional')}`}
 ${m?row('Werft',`${esc(m.n)} · ${esc(m.sp)}`):''}</dl></div>`}
function cmpRow(a,t,key){const hub=curH(),d=dist(A[hub],A[t]),w=rtFeas(a,t,hub),fr=isFr(a),bo=bmFT(hub,t,a.kt),br=bmFT(t,hub,a.kt),ok=(c,txt)=>`<span class="${c==='y'?'pos':c==='w'?'warn':'neg'}">${c==='y'?'✓':c==='w'?'⚠':'✗'}</span> ${txt}`,
 rng=a.range*.9>=d,ldr=Math.round(a.rwy*LDF),own=O.fleet.filter(f=>{const b=fAc(f);return b&&acName(b)===acName(a)});
 let e=null;if(rng&&w&&w.lvl<2){const tmp={id:'__cmp',key,reg:'',from:0};const fid=own[0]?own[0].id:'__cmp';if(!own[0])O.fleet.push(tmp);
  const r={id:'tmp',t,tier:'mid',k:fr?'cargo':'pax',fn:0,created:0};O.routes.push(r);try{const dep=keyMs(addDays(dayKey(now()),3),9);e=[econX({id:'cmp|o',rid:'tmp',d:Math.round(d),bm:bo,dep,fid,f:hub,t}),econX({id:'cmp|r',rid:'tmp',d:Math.round(d),bm:br,dep:dep+(bo+60)*MIN,fid,f:t,t:hub})]}finally{O.routes.pop();if(!own[0])O.fleet.pop()}}
 let cf=null;if(CURF[t]||CURF[hub]){cf=false;for(let h=5;h<=22&&!cf;h++){const dep=keyMs(addDays(dayKey(now()),3),h),L=[{f:hub,t,dep,arr:dep+bo*MIN},{f:t,t:hub,dep:dep+(bo+45)*MIN,arr:dep+(bo+45+br)*MIN}];if(!L.some(x=>cfSec(x)))cf=true}}
 const fuel=Math.round(a.burn*(bo+br)/60);
 return{a,key,rng,w,e,cf,html:[
  ok(rng?'y':'n',`Reichweite ${Math.round(a.range*.9).toLocaleString('de-DE')} nm (nutzbar) für ${Math.round(d).toLocaleString('de-DE')} nm`),
  ok(A[hub].rwy>=a.rwy?'y':w&&w.lvl<2?'w':'n',`Start ${hub}: braucht ${a.rwy.toLocaleString('de-DE')} m bei MTOW, Piste ${A[hub].rwy.toLocaleString('de-DE')} m`),
  ok(A[t].rwy>=a.rwy?'y':w&&w.lvl<2?'w':'n',`Start ${t}: braucht ${a.rwy.toLocaleString('de-DE')} m, Piste ${A[t].rwy.toLocaleString('de-DE')} m`),
  ok(A[t].rwy>=ldr?'y':'w',`Landung ${t}: ca. ${ldr.toLocaleString('de-DE')} m bei MLW`),
  w?ok(w.lvl===2?'n':w.lvl?'w':'y',w.lvl?esc(w.o.lvl?w.o.txt:w.r.txt):fr?`volle Fracht ${(plOf(a)/1000).toFixed(1).replace('.',',')} t`:`alle ${seatsOf(a)} Plätze nutzbar`):ok('n','keine Gewichtsdaten'),
  `Blockzeit ${dur(bo)} / ${dur(br)} · Treibstoff ca. ${(fuel/1000).toFixed(1).replace('.',',')} t pro Umlauf`,
  e?`Ergebnis <b class="${e[0].profit+e[1].profit<0?'neg':'pos'}">${eur((e[0].profit+e[1].profit)/2)}</b> pro Flug · <b>${eur(e[0].profit+e[1].profit)}</b> pro Umlauf · Kosten ca. ${eur(e.reduce((s,q)=>s+(q.fuel||0)+(q.fees||0)+(q.mx||0)+(q.cg?0:0),0))}`:'<span class="neg">nicht wirtschaftlich machbar</span>',
  e&&fr?`Fracht ca. ${((e[0].kg+e[1].kg)/2000).toFixed(1).replace('.',',')} t pro Flug (hin ${(e[0].kg/1000).toFixed(1).replace('.',',')} t · zurück ${(e[1].kg/1000).toFixed(1).replace('.',',')} t) · ${(((e[0].crg+e[1].crg)/Math.max(1,e[0].kg+e[1].kg))).toFixed(2).replace('.',',')} €/kg`:e&&!fr?`ca. ${Math.round((e[0].pax+e[1].pax)/2)} Passagiere pro Flug`:'',
  cf===null?ok('y','keine Sperrzeiten im Weg'):ok(cf?'y':'n',cf?'Umlauf ohne Sperrzeit-Konflikt möglich':'kein Umlauf ohne Sperrzeit-Konflikt'),
  own.length?`In der Flotte: ${own.length}× (${own.map(f=>esc(f.reg)).join(', ')})`:`Nicht in der Flotte · neu ca. ${eur(acVal(a))}`]}}
function cmpHTML(t){if(!A[t])return'';const M=rtMode(),fl=fleetTypes().filter(q=>(M==='cargo')===isFr(q.a));if(CMP.init!==M){CMP.init=M;CMP.ks=fl.slice(0,2).map(q=>q.f.key)}
 const R=CMP.ks.filter(k=>getAc(k)).filter(k=>(M==='cargo')===isFr(getAc(k))).map(k=>cmpRow(getAc(k),t,k)),score=r=>r.e&&r.rng&&r.w&&r.w.lvl<2?r.e[0].profit+r.e[1].profit:-1e12,bi=R.length>1?R.reduce((b,r,i)=>score(r)>score(R[b])?i:b,0):-1;
 const opts=[...fl.map(q=>({k:q.f.key,a:q.a,own:1})),...ACS.map((a,i)=>({k:'p'+i,a})).filter(o=>o.a.seg==='air'&&(M==='cargo')===isFr(o.a)&&!fl.some(q=>acName(q.a)===acName(o.a))).sort((p,q)=>acName(p.a).localeCompare(acName(q.a),'de'))];
 return `<div class="cmp"><div class="cmph"><h4>Flugzeug vergleichen</h4>${CMP.ks.length<3?`<select id="cmpadd"><option value="">+ Flugzeug hinzufügen …</option><optgroup label="Eure Flotte">${opts.filter(o=>o.own).map(o=>`<option value="${o.k}">${esc(acName(o.a))}</option>`).join('')}</optgroup><optgroup label="Katalog">${opts.filter(o=>!o.own).map(o=>`<option value="${o.k}">${esc(acName(o.a))}</option>`).join('')}</optgroup></select>`:''}</div>
 ${R.length?`<div class="cmpg">${R.map((r,i)=>`<div class="cmpc${i===bi?' best':''}"><div class="sugh"><b>${esc(acName(r.a))}</b>${i===bi?'<span class="rcb rcK">bestes</span>':''}<button type="button" class="lnk" data-a="opscmpx" data-id="${r.key}" aria-label="Entfernen">×</button></div><ul>${r.html.map(h=>`<li>${h}</li>`).join('')}</ul>
 ${r.rng&&r.w&&r.w.lvl<2&&!O.routes.some(q=>q.t===t&&rk(q)===M)&&O.fleet.some(f=>{const b=fAc(f);return b&&acName(b)===acName(r.a)})?`<button type="button" class="pri" data-a="opscmpgo" data-id="${t}">Mit ${esc(r.a.icao)} eröffnen</button>`:''}</div>`).join('')}</div>`:'<p class="small">Wähle bis zu 3 Flugzeuge aus deiner Flotte oder dem Katalog.</p>'}</div>`}
function rinfoFill(t){const el=$('#rinfo');if(!el)return;if(el.dataset.t===t+'|'+rtMode()+'|'+CMP.ks.join()&&el.innerHTML)return;el.dataset.t=t+'|'+rtMode()+'|'+CMP.ks.join();el.innerHTML=t?`<div class="rigrid">${destInfoHTML(t)}${cmpHTML(t)}</div>`:''}
document.addEventListener('change',e=>{if(e.target.id==='cmpadd'&&e.target.value){if(!CMP.ks.includes(e.target.value)&&CMP.ks.length<3)CMP.ks.push(e.target.value);const t=$('#rt')&&$('#rt').value;rinfoFill(t)}});

/* Anderer Flughafen derselben Stadt passt besser? */
function altAp(a,t){const H=curH(),w=rtFeas(a,t,H);if(!w||(!w.lvl&&w.frac>=1))return'';let best=null;
 for(const y of APL){if(y.c!==A[t].c||y.i===t||y.i===H)continue;const v=rtFeas(a,y.i,H);if(v&&v.frac>w.frac&&(!best||v.frac>best.v.frac))best={y,v}}
 if(!best)return'';const fr=isFr(a),now_=fr?`${(w.maxKg/1000).toFixed(1).replace('.',',')} t`:`${w.maxPax} Pax`,alt=best.v.frac>=1?'volle Zuladung':fr?`${(best.v.maxKg/1000).toFixed(1).replace('.',',')} t`:`${best.v.maxPax} Pax`;
 return `<div class="warn" style="margin:6px 0">⚠ Für ${esc(acName(a))} passt <b>${esc(best.y.n)} (${best.y.i})</b> besser: Piste ${best.y.rwy.toLocaleString('de-DE')} m, ${alt} statt ${now_} hier in ${esc(A[t].n)} (Piste ${A[t].rwy.toLocaleString('de-DE')} m).</div>`}
/* Einmalig: Strafen für Congonhas erstatten (Flughafen wurde nur als „São Paulo“ angezeigt) */
function sbspFix(){if(O.sbspFix)return false;O.sbspFix=1;let sum=0;
 for(const f of O.feed||[]){const t=f.txt||'';if(!/SBSP/.test(t)||/erstattet|Erstattung/.test(t))continue;const m=t.match(/(?:Vertragsstrafe|Entschädigung) ([\d.]+) €/);if(!m)continue;const v=+m[1].replace(/\./g,'');if(!v)continue;sum+=v;const L=O.led&&O.led[monthKey(f.t)];if(L&&L.cost)L.cost.comp=Math.max(0,(L.cost.comp||0)-v)}
 if(sum){O.money+=sum;feed(now(),`Erstattung: ${eur(sum)} Strafen für São Paulo-Congonhas zurück – der Flughafen war nur als „São Paulo“ angezeigt.`)}return true}
