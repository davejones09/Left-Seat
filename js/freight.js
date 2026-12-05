/* Left Seat – Fracht auf Augenhöhe: eigene Frachtstrecken, Frachtaufkommen je Richtung, Hauptwaren,
   Fracht-Infos im Streckentab und Spediteur-Verträge (fest gebuchte Tonnen pro Woche). */

/* ---------- Streckenart ---------- */
const rk=r=>(r&&r.k)||'pax';
const RKN={pax:'Passagier',cargo:'Fracht'};
const rkOk=(r,a)=>!r||r.mixOk||!!(a&&a.qc)||(rk(r)==='cargo')===isFr(a);
/* einmalig: bestehende Strecken einordnen (nur Frachter → Fracht, gemischt → bleibt Passagier, Frachter erlaubt) */
function rkFix(){for(const r of O.routes){if(r.k)continue;const fids=new Set(serAll().filter(S=>S.rid===r.id&&S.fid).map(S=>S.fid));if(r.fid)fids.add(r.fid);
  const ac=[...fids].map(id=>fAc(fItem(id))).filter(Boolean),fr=ac.filter(isFr).length;
  r.k=O.ctype==='cargo'||(ac.length&&fr===ac.length)?'cargo':'pax';if(fr&&fr<ac.length)r.mixOk=1}
 O.rkFix=1}
const rtMode=()=>O.ctype==='cargo'?'cargo':O.ctype==='pax'?'pax':(RFL.k||'pax');

/* ---------- Frachtprofil je Flughafen ---------- */
const GOODS={elec:['Elektronik','GEN'],ecom:['Onlinehandel','GEN'],flow:['Schnittblumen','PER'],fish:['Fisch und Meeresfrüchte','PER'],fruit:['Obst und Gemüse','PER'],meat:['Fleisch','PER'],
 pharma:['Pharma','PIL'],expr:['Express und Post','MAL'],auto:['Autoteile','GEN'],mach:['Maschinen und Ersatzteile','HEA'],fash:['Mode und Luxus','VAL'],gold:['Edelmetalle','VAL'],chem:['Chemie','DG'],anim:['Tiere','AVI'],oil:['Ölfeld-Ausrüstung','HEA'],text:['Textilien','GEN']};
const CGC={CN:['elec','ecom'],HK:['elec','ecom'],TW:['elec'],KR:['elec','auto'],JP:['elec','auto'],SG:['elec','pharma'],VN:['elec','text'],TH:['elec','auto'],MY:['elec'],PH:['elec'],ID:['text'],IN:['pharma','text'],BD:['text'],PK:['text'],
 DE:['auto','mach','pharma'],CH:['pharma','gold'],IE:['pharma'],BE:['pharma','chem'],FR:['fash','pharma'],IT:['fash','mach'],NL:['flow','pharma'],GB:['pharma','mach'],US:['ecom','mach','expr'],CA:['mach','fish'],
 NO:['fish'],IS:['fish'],FO:['fish'],KE:['flow','fruit'],ET:['flow','meat'],CO:['flow'],EC:['flow','fruit'],CL:['fish','fruit'],PE:['fruit'],ZA:['fruit'],MA:['fruit'],TZ:['flow'],UG:['fish'],NZ:['meat','fruit'],AR:['meat'],BR:['meat','fruit'],MX:['fruit','auto'],AU:['meat'],
 AE:['gold','elec'],QA:['chem'],TR:['text','fruit'],SA:['oil'],NG:['oil'],AO:['oil']};
const CG_EXP=new Set(['CN','HK','TW','KR','JP','SG','VN','TH','MY','PH','ID','IN','BD','PK']),CG_PER=new Set(['KE','ET','CO','EC','CL','PE','ZA','MA','TZ','UG','NZ','AR','NO','IS','FO']),
 CG_IMP=new Set(['DE','FR','GB','NL','BE','IT','ES','US','CA','AT','CH','SE','DK','FI','IE','PL','CZ','PT','AU']),CG_MID=new Set(['AE','QA','TR']);
const CGI={EDDP:{g:['expr','ecom'],o:1,i:1},EBLG:{g:['ecom','expr'],o:1,i:1},KMEM:{g:['expr'],o:1,i:1},KSDF:{g:['expr'],o:1,i:1},KCVG:{g:['expr','ecom'],o:1,i:1},PANC:{g:['elec','ecom'],o:1,i:1},
 EDDF:{g:['pharma','mach','anim']},LSZH:{g:['pharma','gold']},LFSB:{g:['pharma']},ELLX:{g:['mach','pharma'],o:1,i:1},KMIA:{g:['flow','fruit'],o:.95,i:1.25},EHAM:{g:['flow','pharma']},OMDB:{g:['gold','elec'],o:1,i:1},OTHH:{g:['chem','pharma'],o:1,i:1}};
const CGP={};
function cgProf(i){if(CGP[i])return CGP[i];const a=A[i],cc=apCC(i),ov=CGI[i]||{},hub=isCargoHub(a),s=a.sz||1;
 let o=.95,n=1.05;if(CG_EXP.has(cc)){o=1.35;n=.8}else if(CG_PER.has(cc)){o=1.25;n=.85}else if(CG_IMP.has(cc)){o=.9;n=1.15}else if(CG_MID.has(cc)){o=1;n=1}
 if(cc==='NO'||cc==='IS'){o=1.2;n=.9}if(ov.o)o=ov.o;if(ov.i)n=ov.i;
 const g=ov.g||CGC[cc]||(hub?['expr','mach']:['mach','expr']);
 const eq=hub?'Hauptdeck-Lader, Kühlhaus, Gefahrgut-Lager, Tierstation':s>=3?'Hauptdeck-Lader, Kühlhaus':s===2?'Hauptdeck-Lader':'nur Unterflur-Abfertigung – Hauptdeck mit mobilem Lader';
 return CGP[i]={o,n,g,hub,eq,fee:s===1?120:hub?55:80}}
/* Richtung: Exportland → Importland ist voller als umgekehrt */
const cgDirF=(f,t)=>A[f]&&A[t]?cgProf(f).o*cgProf(t).n:1;
/* Ladung passend zum Abflugort */
function cgPickAt(f,seed){const P=A[f]?cgProf(f):null;if(P&&seed<.6){const g=P.g[Math.floor(seed/.6*P.g.length)%P.g.length];return GOODS[g][1]}return cgPick(seed<.6?seed/.6:(seed-.6)/.4)}
/* Wochen-Nachfrage in kg (ohne Richtung und Ereignisse) */
function cgDemW(t,tier,distF,repF,h){const A1=A[h||O.hub],A2=A[t];return 55000*A1.sz*A2.sz*(isCargoHub(A1)?1.7:1)*(isCargoHub(A2)?1.7:1)*distF*D_().dem*repF*TIER[tier||'mid'].d}
const cgDistF=d=>d<300?.8:d<1500?1:d<4000?.9:.8;
const cgRate=d=>.4+d*.00045;
/* Fracht mag die Nacht: abends und nachts mehr Ladung, sonntags weniger */
function cgVar(x){const p=lp(x.dep);return(.85+.3*hsh(x.id))*(p.h>=20||p.h<6?1.1:.95)*(p.wd==='So'?.8:1)}

/* ---------- Spediteur-Verträge (Blocked Space Agreement) ---------- */
const FWN=['Rheinfracht Spedition','Hanse Logistik','Bergmann & Söhne','Nordkap Logistics','TransEuropa Cargo','Sundara Freight','Alpenland Cargo Services','Weserport Logistik','Atlantis Forwarding','Kontor 7 Spedition'];
const bsaWk=t=>wkKey(t||now());
const bsaL=()=>O.bsa||(O.bsa=[]);
function bsaFr(){return O.fleet.map(fAc).filter(a=>a&&isFr(a))}
function bsaGen(){const wk=bsaWk(),F=bsaFr();if(!F.length)return null;if(O.bsaOff&&O.bsaOff.wk===wk&&(O.bsaOff.h||O.hub)===curH())return O.bsaOff;
 const H=curH(),R=Math.max(...F.map(a=>a.range*.9)),cap=Math.max(...F.map(plOf)),hub=A[H],cr=O.routes.filter(r=>rk(r)==='cargo'&&rH(r)===H).map(r=>r.t);
 const cand=APL.filter(x=>x.i!==H&&dist(hub,x)>=150&&dist(hub,x)<=R&&F.some(a=>rtOk(a,x.i,H))&&(cr.includes(x.i)||isCargoHub(x)||(x.sz||1)>=3));if(!cand.length)return null;
 const L=[];for(let j=0;j<4&&cand.length;j++){const s=hsh(H+wk+j),x=cand.splice(Math.floor(s*cand.length)%cand.length,1)[0],d=dist(hub,x),dir=cgDirF(H,x.i)>=cgDirF(x.i,H)?'out':'in';
  const fl=1+Math.floor(hsh(wk+j+'f')*3),kgW=Math.max(5,Math.floor(cap/1000))*1000*fl,g=GOODS[(dir==='out'?cgProf(H):cgProf(x.i)).g[0]],cg=g[1];
  L.push({id:'B'+wk+H+j,h:H,need:cg==='PER'||cg==='PIL'?'cool':cg==='DG'?'dg':cg==='AVI'?'avi':null,fw:FWN[Math.floor(hsh(wk+j+'n')*FWN.length)],t:x.i,dir,kgW,good:g[0],cg,rate:Math.round(cgRate(d)*CG[cg].pay*(1.02+hsh(wk+j+'r')*.1)*100)/100,weeks:[8,12,26][Math.floor(hsh(wk+j+'w')*3)]})}
 return O.bsaOff={wk,h:H,list:L}}
/* aktiver Vertrag für diesen Flug: Tonnen pro Flug in Vertragsrichtung */
function bsaFor(r,x){if(!r||!O.bsa||!O.bsa.length)return null;const h=rH(r),out=(x.f||h)===h;for(const c of O.bsa){if(c.t!==r.t||(c.h||O.hub)!==h||c.end<x.dep||c.start>x.dep||(c.dir==='out')!==out)continue;return{c,per:Math.round(c.kgW/Math.max(1,rFreq(r.id)))}}return null}
/* Spediteur-Vertrag: Startwoche vorschlagen (erste Woche mit genug freier Frachterzeit) */
function bsaAuto(o){const H=o.h||O.hub,fl=O.fleet.filter(f=>{const a=fAc(f);return a&&isFr(a)});if(!fl.length)return ccStarts()[0];const a0=fAc(fl[0]),rot=Math.max(60,bmFT(H,o.t,a0.kt)*2+2*TURNO[grpOf(a0)]);return stAuto(fl,Math.ceil(o.kgW/Math.max(1,plOf(a0)))*rot)}
const BSAS={};
function bsaStartSel(o){const a=bsaAuto(o),v=BSAS[o.id]||'auto';return `<label class="small" style="display:inline-flex;gap:6px;align-items:center">Vertragsbeginn <select data-bsas="${o.id}"><option value="auto"${v==='auto'?' selected':''}>Vorschlag: ${fDay(a)} (KW ${isoWk(a)})</option>${ccStarts().map(m=>`<option value="${m}"${v===m?' selected':''}>${fDay(m)} (KW ${isoWk(m)})</option>`).join('')}</select></label>`}
function bsaBook(b,x){const c=bsaL().find(q=>q.id===b.id);if(!c)return;const w=bsaWk(x.dep);c.del=c.del||{};c.del[w]=(c.del[w]||0)+b.kg}
function bsaTick(){const L=O.bsa;if(!L||!L.length)return false;const t=now(),wk=bsaWk(t);let ch=false;
 for(const c of L.slice()){c.done=c.done||{};
  for(let w=+c.wk0+1;w<+wk;w++){if(c.done[w])continue;c.done[w]=1;ch=true;const got=(c.del||{})[w]||0,short=c.kgW-got;
   if(short>c.kgW*.1&&!(c.grace&&c.grace>(+w*7-3)*DAY)){const pen=Math.round(short*c.rate*.5);O.money-=pen;const Lg=led(monthKey(t));Lg.cost.comp=(Lg.cost.comp||0)+pen;feed(t,`${c.fw}: nur ${(got/1000).toFixed(1)} von ${(c.kgW/1000).toFixed(0)} t nach ${c.dir==='out'?c.t:(c.h||O.hub)} geflogen – Vertragsstrafe ${eur(pen)}.`)}}
  if(c.end<=t){L.splice(L.indexOf(c),1);feed(t,`Spediteur-Vertrag mit ${c.fw} (${c.h||O.hub}${c.dir==='out'?'→':'←'}${c.t}) ist ausgelaufen.`);ch=true}}
 return ch}
function bsaAct(a,id){switch(a){
 case'bsaok':{if(!needP('net'))return true;const o=((O.bsaOff||{}).list||[]).find(q=>q.id===id);if(!o)return true;
  if(o.need&&!frHasAny(o.need))return toast(`Dafür braucht ein Frachter die Ausstattung „${FRX[o.need].n}“ (Flotte → Ausstattung).`),true;const oh=o.h||O.hub;if(!O.routes.some(r=>r.t===o.t&&rH(r)===oh&&rk(r)==='cargo')){if(!bsaFr().some(a=>rtOk(a,o.t,oh)))return toast('Keiner eurer Frachter schafft dieses Ziel.'),true;O.routes.push({id:'R'+O.seq++,h:oh,t:o.t,tier:'mid',k:'cargo',fn:O.fnc,created:now()});O.fnc+=20;feed(now(),`Neue Frachtstrecke ${oh} ⇄ ${o.t} für den Spediteur-Vertrag eröffnet.`)}
  const t=now(),sk=BSAS[id]&&BSAS[id]!=='auto'?BSAS[id]:bsaAuto(o),st=keyMs(sk,0);bsaL().push(Object.assign({},o,{start:st,end:st+o.weeks*7*DAY,wk0:String(+bsaWk(st)-1),st:1,del:{},done:{}}));O.bsaOff.list=O.bsaOff.list.filter(q=>q.id!==id);
  feed(t,`Spediteur-Vertrag mit ${o.fw}: ${(o.kgW/1000)} t ${o.good} pro Woche ${o.dir==='out'?oh+' → '+o.t:o.t+' → '+oh}, ${o.weeks} Wochen ab ${fDay(sk)} (KW ${isoWk(sk)}).`);saveAll();render();toast(`Vertrag unterschrieben – Beginn ${fDay(sk)} (KW ${isoWk(sk)}). Plane ab dann genug Frachtflüge in der Disposition.`);return true}
 case'bsaend':{const c=bsaL().find(q=>q.id===id);if(!c||!armB('Vertrag vorzeitig beenden? Das kostet zwei Wochen Strafe.'))return true;const pen=Math.round(c.kgW*c.rate);O.money-=pen;const Lg=led(monthKey(now()));Lg.cost.comp=(Lg.cost.comp||0)+pen;O.bsa=bsaL().filter(q=>q!==c);feed(now(),`Vertrag mit ${c.fw} vorzeitig beendet, Strafe ${eur(pen)}.`);saveAll();render();return true}}
 return false}
function bsaHTML(){const off=bsaGen(),L=bsaL(),wk=bsaWk();if(!off&&!L.length)return'';
 return `<section class="card" style="margin-top:16px"><h3>Spediteur-Verträge</h3><p class="small" style="margin-top:-4px">Feste Tonnen pro Woche zum Festpreis – der Spediteur zahlt den gebuchten Platz. Fliegt ihr zu wenig, wird die halbe Fracht als Strafe fällig.</p>
 ${L.length?`<div class="scroll"><table class="stack"><thead><tr><th>Spediteur</th><th>Richtung</th><th class="num">Diese Woche</th><th class="num">Preis</th><th>Laufzeit</th><th></th></tr></thead><tbody>${L.map(c=>{const got=(c.del||{})[wk]||0;return `<tr><td><b>${esc(c.fw)}</b><br><span class="small">${esc(c.good)}</span></td><td>${c.dir==='out'?(c.h||O.hub)+' → '+c.t:c.t+' → '+(c.h||O.hub)}</td><td class="num">${(got/1000).toFixed(1).replace('.',',')} / ${c.kgW/1000} t<div class="meter"><i style="width:${Math.min(100,Math.round(got/c.kgW*100))}%"></i></div></td><td class="num">${c.rate.toFixed(2).replace('.',',')} €/kg</td><td>${c.start>now()?`ab ${fDay(dayKey(c.start))}<br>`:''}bis ${fDay(dayKey(c.end))}${c.grace>now()?`<br><span class="small">Schonfrist bis ${fDay(dayKey(c.grace))}</span>`:''}</td><td><button data-a="bsaend" data-id="${c.id}">Beenden</button></td></tr>`}).join('')}</tbody></table></div>`:''}
 ${off&&off.list.length?`<h4 style="margin:14px 0 6px">Angebote diese Woche</h4>${off.list.map(o=>`<div class="sugc"><div class="sugh"><b>${esc(o.fw)}</b><span class="small">${esc(o.good)} · ${CG[o.cg].n}</span><b style="margin-left:auto">${o.kgW/1000} t / Woche</b></div>
  <p class="small" style="margin:4px 0">${o.dir==='out'?`${o.h||O.hub} → ${apFlag(o.t)} ${esc(A[o.t].c)} (${o.t})`:`${apFlag(o.t)} ${esc(A[o.t].c)} (${o.t}) → ${o.h||O.hub}`} · ${o.rate.toFixed(2).replace('.',',')} €/kg · ${o.weeks} Wochen · ca. <b class="pos">${eur(o.kgW*o.rate)}</b> pro Woche${o.need?` · <span class="${frHasAny(o.need)?'small':'warn'}">braucht ${FRX[o.need].n}</span>`:''}${O.routes.some(r=>r.t===o.t&&rH(r)===(o.h||O.hub)&&rk(r)==='cargo')?'':' · Frachtstrecke wird eröffnet'}</p>
  <div class="btns" style="margin:6px 0 0;align-items:center">${bsaStartSel(o)}<button class="pri" data-a="bsaok" data-id="${o.id}"${oc('net')?'':' disabled'}>Unterschreiben</button></div></div>`).join('')}`:'<p class="small">Neue Angebote kommen jeden Montag.</p>'}</section>`}

/* ---------- Fracht-Zielinfo ---------- */
function cgInfoRows(t,row){const HB=curH(),P=cgProf(t),H=cgProf(HB),d=dist(A[HB],A[t]),D=cgDemW(t,'mid',cgDistF(d),.8+(O.rep||0)/250,HB),out=D*cgDirF(HB,t),inn=D*cgDirF(t,HB),tt=v=>(Math.round(v/100)/10).toLocaleString('de-DE');
 const imb=out/inn,koop=kiKoopF(HB,t)>1;
 return row('Frachtaufkommen',`ca. ${tt(out)} t/Woche hin · ${tt(inn)} t zurück${imb>1.25?' <span class="small">(zurück eher leer)</span>':imb<.8?' <span class="small">(hin eher leer)</span>':''}`)
  +row('Hauptwaren',`ab ${HB}: ${H.g.map(g=>GOODS[g][0]).join(', ')} · ab ${t}: ${P.g.map(g=>GOODS[g][0]).join(', ')}`)
  +row('Fracht-Drehkreuz',P.hub?'<span class="pos">ja</span> – mehr Ladung, rund um die Uhr Abfertigung':'nein')
  +row('Ausstattung',esc(P.eq))+row('Handling und Zoll',`ca. ${P.fee} € pro Tonne`)
  +(koop?row('Kooperation','<span class="pos">Ziel im Netz eines Fracht-Partners: +12 % Ladung</span>'):'')
  +row('Nachtflug',CURF[t]?`<span class="warn">${esc(cfText(t))}</span> – für Fracht wichtig`:'<span class="pos">keine Beschränkung bekannt</span>')}
document.addEventListener('change',e=>{const id=e.target.dataset&&e.target.dataset.bsas;if(id)BSAS[id]=e.target.value});
