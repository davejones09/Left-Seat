/* Left Seat – Disposition (Gantt im IVU-Stil), Monatsansicht, Live-Flüge, Typenkatalog (Inhaber-Modus) */

/* ---------- Live-Flüge ---------- */
function gcAt(a,b,f){const r=Math.PI/180,p1=a.lat*r,l1=a.lon*r,p2=b.lat*r,l2=b.lon*r,d=2*Math.asin(Math.sqrt(Math.sin((p2-p1)/2)**2+Math.cos(p1)*Math.cos(p2)*Math.sin((l2-l1)/2)**2));if(!d)return{lat:a.lat,lon:a.lon};
 const x1=Math.sin((1-f)*d)/Math.sin(d),x2=Math.sin(f*d)/Math.sin(d),x=x1*Math.cos(p1)*Math.cos(l1)+x2*Math.cos(p2)*Math.cos(l2),y=x1*Math.cos(p1)*Math.sin(l1)+x2*Math.cos(p2)*Math.sin(l2),z=x1*Math.sin(p1)+x2*Math.sin(p2);
 return{lat:Math.atan2(z,Math.hypot(x,y))/r,lon:Math.atan2(y,x)/r}}
const liveFrac=x=>clamp((now()-x.dep)/(x.arr-x.dep),0,1);
function liveTag(x){const p=Math.round(liveFrac(x)*100);return `<b class="live">● Live</b> <span class="small">${p} % · an ${fH(x.arr)}</span><div class="lbar"><i style="width:${p}%"></i></div>`}
let _lp={t:0,v:[]};
function livePlanes(){const t=now();if(t-_lp.t<10000)return _lp.v;const v=[];
 try{for(const x of insts(t-20*HR,t,'dep')){if(x.arr<=t||cxReason(x))continue;const F=A[x.f],T=A[x.t];if(!F||!T)continue;const f=liveFrac(x),p=gcAt(F,T,f),q=gcAt(F,T,Math.min(1,f+.01)),c=O.claims[x.id];
  v.push({lat:p.lat,lon:p.lon,hd:brg(p,q),label:O.air.icao+x.fn,me:!!(c&&c.st!=='rel')})}}catch(e){}
 _lp={t,v};return v}

/* ---------- Datenblatt und Typenkatalog ---------- */
const GRPN={R:'Regional',N:'Kurz-/Mittelstrecke',W:'Langstrecke'};
function dsheet(a,f){const g=grpOf(a),t=n=>(n/1000).toLocaleString('de-DE',{maximumFractionDigits:1})+' t';
 return `<dl class="kv dsk"><dt>Hersteller</dt><dd>${esc(a.mfr)}</dd><dt>ICAO / SimBrief</dt><dd>${esc(a.icao)} / ${esc(a.sb||a.icao)}</dd><dt>Klasse</dt><dd>${GRPN[g]||g}${isFr(a)?' · Frachter':''}</dd>
 <dt>${isFr(a)?'Nutzlast':'Sitze'}</dt><dd>${isFr(a)?t(plOf(a)):seatsOf(a)+' ('+M_().n+')'}</dd><dt>Reichweite</dt><dd>${a.range.toLocaleString('de-DE')} nm</dd><dt>Reisegeschwindigkeit</dt><dd>${a.kt} kt</dd><dt>Gipfelhöhe</dt><dd>FL${a.ceil||410}</dd>
 <dt>Pistenlänge</dt><dd>${a.rwy.toLocaleString('de-DE')} m</dd><dt>Verbrauch</dt><dd>${a.burn.toLocaleString('de-DE')} kg/h</dd><dt>Tank</dt><dd>${t(a.fuel)}</dd>
 <dt>MTOW / MLW</dt><dd>${t(a.mtow)} / ${t(a.mlw)}</dd><dt>MZFW / OEW</dt><dd>${t(a.mzfw)} / ${t(a.oew)}</dd><dt>Crews nötig</dt><dd>${CREWN[g]} ${g}-Crews</dd>
 <dt>Neupreis</dt><dd>${mio(acVal(a))}</dd><dt>Leasing neu</dt><dd>${eur(leaseOf(a,0))} / Monat</dd>
 ${f?`<dt>Alter</dt><dd>${(f.age||0).toFixed(1)} Jahre</dd><dt>Blockstunden</dt><dd>${Math.round(f.bh||0)} h</dd><dt>Einsatz</dt><dd>${Math.round(util(f.id))} / 140 h pro Woche</dd>`:''}</dl>`}
const CAT={mfr:'',cls:''};
function catHTML(){const pool=ACS.map((a,i)=>({a,k:'p'+i})).filter(x=>x.a.seg==='air'&&ctOk(x.a)),mfrs=[...new Set(pool.map(x=>x.a.mfr))].sort();
 const L=pool.filter(x=>(!CAT.mfr||x.a.mfr===CAT.mfr)&&(!CAT.cls||(CAT.cls==='F'?isFr(x.a):grpOf(x.a)===CAT.cls&&!isFr(x.a))));
 return `<h2 style="margin-top:28px">Typenkatalog</h2><p class="small" style="margin-top:-6px">Alle Muster mit Datenblatt. Neu bestellt in 2 Tagen da, die ersten beiden Flugzeuge sofort.</p>
 <div class="catf"><label>Hersteller<select id="catmfr"><option value="">Alle</option>${mfrs.map(m=>`<option${CAT.mfr===m?' selected':''}>${esc(m)}</option>`).join('')}</select></label>
 <label>Klasse<select id="catcls"><option value="">Alle</option>${[['R','Regional'],['N','Kurz-/Mittelstrecke'],['W','Langstrecke'],['F','Frachter']].map(([v,n])=>`<option value="${v}"${CAT.cls===v?' selected':''}>${n}</option>`).join('')}</select></label></div>
 <div class="cat">${L.map(({a,k})=>`<details class="card catc"><summary><b>${esc(acName(a))}</b><span class="small">${isFr(a)?(plOf(a)/1000).toFixed(0)+' t':seatsOf(a)+' Sitze'} · ${a.range.toLocaleString('de-DE')} nm · ${mio(acVal(a))}</span></summary>
 ${dsheet(a)}<div class="btns" style="margin:10px 0 0"><button class="pri" data-a="onew" data-id="${k}"${O.money<acVal(a)?' disabled':''}>Neu kaufen</button><button data-a="onewl" data-id="${k}">Neu leasen</button></div></details>`).join('')||'<p class="empty">Keine Muster für diese Auswahl.</p>'}</div>`}

/* ---------- Monatsansicht ---------- */
let PLV='48h',PLM=0;
const plvBar=()=>`<div class="seg" style="margin-bottom:16px"><button data-a="plv" data-id="48h"${PLV==='48h'?' class="on"':''}>48 Stunden</button><button data-a="plv" data-id="month"${PLV==='month'?' class="on"':''}>Monat</button></div>`;
function oMonth(){const t=now(),p=lp(t);let y=p.y,m=p.m+PLM;while(m>12){m-=12;y++}const first=`${y}-${pad(m)}-01`,days=new Date(Date.UTC(y,m,0)).getUTCDate(),wd0=['Mo','Di','Mi','Do','Fr','Sa','So'].indexOf(lp(keyMs(first,12)).wd);
 const MN=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],today=dayKey(t);let cells='';for(let i=0;i<wd0;i++)cells+='<div class="mday off"></div>';
 for(let d=1;d<=days;d++){const k=`${y}-${pad(m)}-${pad(d)}`,xs=insts(keyMs(k,0),keyMs(addDays(k,1),0),'dep'),fl=xs.filter(x=>!x.ferry),ac=new Set(fl.map(x=>x.fid)).size,mx=O.fleet.filter(f=>f.mx&&f.mx.from<keyMs(addDays(k,1),0)&&mxEnd(f.mx)>keyMs(k,0)).length;
  let rev=0;for(const x of fl){if(cxReason(x))continue;const e=econX(x);rev+=e.tix+e.anc+(e.crg||0)}const cf=k>=today?dspConf(keyMs(k,0),keyMs(addDays(k,1),0)).hard.length:0;
  cells+=`<button class="mday${k===today?' today':''}${cf?' bad':''}${k<today?' past':''}" data-a="mgo" data-id="${k}"><b>${d}</b><span>${fl.length} Flüge</span><span>${ac} Flieger${mx?' · '+mx+' Wartung':''}</span><span>${rev?Math.round(rev/1000).toLocaleString('de-DE')+' T€':'–'}</span>${cf?`<span class="neg">${cf} Konflikt${cf>1?'e':''}</span>`:''}</button>`}
 return `${plvBar()}<div class="mhead"><button data-a="mnav" data-id="-1"${PLM<=0?' disabled':''}>‹</button><h2 style="margin:0">${MN[m-1]} ${y}</h2><button data-a="mnav" data-id="1"${PLM>=1?' disabled':''}>›</button></div>
 <p class="small">Pro Tag: Flüge, eingesetzte Flugzeuge, Wartungen und erwartete Einnahmen. Antippen öffnet den Tag in der Disposition.</p>
 <div class="mgrid">${['Mo','Di','Mi','Do','Fr','Sa','So'].map(d=>`<div class="mwd">${d}</div>`).join('')}${cells}</div>`}

/* ---------- Disposition ---------- */
const DSP={view:'day',day:null,sel:null,pend:null};let DRAG=null;
const dspPx=()=>DSP.view==='day'?1.2:DSP.view==='3d'?.5:.2;
const dspDays=()=>DSP.view==='day'?1:DSP.view==='3d'?3:7;
function draft(){if(!O.draft)O.draft={ovr:{},rt:{},base:O.planRev||0};return O.draft}
const draftN=()=>{const d=O.draft;return d?Object.keys(d.ovr).length+Object.keys(d.rt).length:0};
function draftCtx(){const d=O.draft||{ovr:{},rt:{}},ovr=Object.assign({},O.ovr||{});for(const k in d.ovr){if(d.ovr[k]===null)delete ovr[k];else ovr[k]=d.ovr[k]}return{ovr,rt:d.rt}}
function withDraft(fn){const p=DCTX;DCTX=draftCtx();try{return fn()}finally{DCTX=p}}
const rotKey=x=>x.id.split('|').slice(0,3).join('|');
const isLocked=r=>r.arr<=now()||r.dep<=now()||[r.o,r.b].some(x=>x&&O.claims[x.id]&&O.claims[x.id].st!=='rel');
/* Umläufe und Sondersegmente im Zeitfenster (aktueller Kontext) */
function dspItems(t0,t1){const rots=[],segs=[];let k=addDays(dayKey(t0),-1);const end=dayKey(t1);
 for(let i=0;i<20&&k<=end;i++,k=addDays(k,1))for(const r of O.routes){const xs=dayInsts(r,k,true);for(let q=0;q<xs.length;q+=2){const o=xs[q],b=xs[q+1];if(b.arr<=t0||o.dep>=t1)continue;rots.push({key:rotKey(o),rid:r.id,k,o,b,fid:o.un?null:o.fid,dep:o.dep,arr:b.arr,fn:o.fn+'/'+b.fn})}}
 for(const x of mxInsts().concat(O.extra||[]))if(x.arr>t0&&x.dep<t1)segs.push(x);return{rots,segs}}
/* Plausibilisierung */
function dspConf(t0,t1){const {rots,segs}=dspItems(t0,t1),hard=[],soft=[],bad=new Set(),t=now();
 const add=(r,txt,h)=>{(h?hard:soft).push({key:r.key,txt:`${fT(r.dep)} ${O.air.icao}${r.fn} ${O.hub}⇄${r.o.t}: ${txt}`});if(h)bad.add(r.key)};
 for(const r of rots){if(r.arr<=t)continue;if(!r.fid){add(r,'nicht zugeteilt, fällt aus',0);continue}const f=fItem(r.fid),a=fAc(f);if(!a){add(r,'Flugzeug fehlt',1);continue}
  if(f.from>r.dep)add(r,`${f.reg} ist erst ab ${fT(f.from)} da`,1);if(f.mx&&r.dep<mxEnd(f.mx)&&r.arr>f.mx.from)add(r,`${f.reg} ist in der Wartung`,1);
  if(r.o.d>a.range*.9)add(r,`Reichweite von ${a.icao} reicht nicht`,1);if(A[r.o.t].rwy<a.rwy)add(r,`Piste in ${r.o.t} zu kurz für ${a.icao}`,1);
  for(const x of[r.o,r.b]){const c=cfSec(x);if(c){add(r,`${c.what} ${fH(c.at)} in ${c.ap} während der Sperrzeit`,1);break}const s=cfSoft(x);if(s)add(r,`${s.what} in ${s.ap} in der Nachtbeschränkung`,0)}}
 const by={};for(const r of rots)if(r.fid)(by[r.fid]=by[r.fid]||[]).push({dep:r.dep,arr:r.arr,r});for(const x of segs)(by[x.fid]=by[x.fid]||[]).push({dep:x.dep,arr:x.arr,seg:x});
 for(const fid in by){const a=fAc(fItem(fid)),tu=a?TURNO[grpOf(a)]*MIN:0,L=by[fid].sort((p,q)=>p.dep-q.dep);for(let i=1;i<L.length;i++){const p=L[i-1],q=L[i];if(q.arr<=t)continue;if(q.dep<p.arr+tu){const r=q.r||p.r;if(r&&(!bad.has(r.key)||true))add(r,`überschneidet sich auf ${fItem(fid).reg} mit ${(p.r?O.air.icao+p.r.fn:p.seg.ferry?'Überführung':'Sonderflug')}`,1)}}}
 return{hard,soft,bad}}
const dspSel=()=>{if(!DSP.sel)return null;const p=DSP.sel.split('|'),k=p[1];return withDraft(()=>dspItems(keyMs(k,0)-DAY,keyMs(addDays(k,2),0)).rots.find(r=>r.key===DSP.sel))};
function oDisp(){if(!DSP.day)DSP.day=dayKey(now());const t=now(),t0=keyMs(DSP.day,0),t1=keyMs(addDays(DSP.day,dspDays()),0),px=dspPx(),W=Math.round((t1-t0)/MIN*px),X=ms=>Math.round((ms-t0)/MIN*px);
 const {rots,segs}=withDraft(()=>dspItems(t0,t1)),C=withDraft(()=>dspConf(t0,t1)),d=O.draft||{ovr:{},rt:{}},n=draftN(),can=oc('net');
 const chg=r=>r.key in d.ovr||r.rid in d.rt;
 const bar=r=>{const L=X(r.dep),w=Math.max(6,X(r.arr)-L),lv=r.dep<=t&&r.arr>t,cls=['gbar',r.arr<=t?'done':'',lv?'livebar':'',chg(r)?'chg':'',C.bad.has(r.key)?'bad':'',isLocked(r)||!can?'lock':'',DSP.sel===r.key?'sel':''].join(' '),oW=Math.round((r.o.arr-r.o.dep)/MIN*px),bL=Math.round((r.b.dep-r.dep)/MIN*px);
  return `<div class="${cls}" data-rot="${esc(r.key)}" style="left:${L}px;width:${w}px" title="${esc(O.air.icao+r.fn)} ${O.hub}⇄${r.o.t} ${fH(r.dep)}–${fH(r.arr)}"><i class="seg1" style="width:${oW}px"></i><i class="seg2" style="left:${bL}px;width:${Math.max(2,w-bL)}px"></i><span>${esc(r.fn)} ${r.o.t} ${fH(r.dep)}</span></div>`};
 const segBar=x=>`<div class="gseg${x.ferry?' mx':''}" style="left:${X(x.dep)}px;width:${Math.max(4,X(x.arr)-X(x.dep))}px" title="${x.f}→${x.t} ${fH(x.dep)}–${fH(x.arr)}"><span>${x.ferry?'Überf. ':''}${x.f}→${x.t}</span></div>`;
 const blocks=f=>{let s='';if(f.from>t0)s+=`<div class="gblk na" style="left:0;width:${Math.min(W,X(f.from))}px"><span>Auslieferung ${fT(f.from)}</span></div>`;if(f.mx){const a=Math.max(t0,f.mx.from),b=Math.min(t1,mxEnd(f.mx));if(b>a)s+=`<div class="gblk mx" style="left:${X(a)}px;width:${X(b)-X(a)}px"><span>${esc(mxName(f.mx))}</span></div>`}return s};
 let bands='';{let st=t0,sk=null;for(let q=t0;q<=t1;q+=10*MIN){const w=q<t1?cfHit(O.hub,q):null,kk=w?w.k:null;if(kk!==sk){if(sk)bands+=`<i class="gcf ${sk}" style="left:${X(st)}px;width:${X(q)-X(st)}px"></i>`;st=q;sk=kk}}}
 const nowL=t>t0&&t<t1?`<i class="gnow" style="left:${X(t)}px"></i>`:'';
 let ticks='';const step=DSP.view==='day'?60:DSP.view==='3d'?180:360;for(let q=t0;q<t1;q+=step*MIN){const p=lp(q);ticks+=`<em style="left:${X(q)}px">${p.h===0?`<b>${p.wd} ${p.d}.${p.m}.</b>`:pad(p.h)+':00'}</em>`}
 const row=(fid,lab,sub,inner)=>`<div class="grow" data-fid="${fid}"><div class="glab"><b>${lab}</b><span class="small">${sub}</span></div><div class="gtrk" style="width:${W}px">${bands}${nowL}${inner}</div></div>`;
 const un=rots.filter(r=>!r.fid);
 const rows=row('','Nicht zugeteilt',un.length?un.length+' Umläufe':'—',un.map(bar).join(''))+O.fleet.map(f=>{const a=fAc(f);return row(f.id,esc(f.reg),a?esc(a.icao):'',blocks(f)+segs.filter(x=>x.fid===f.id).map(segBar).join('')+rots.filter(r=>r.fid===f.id).map(bar).join(''))}).join('');
 const sel=dspSel();
 return `<div class="dsph"><div class="seg"><button data-a="dspv" data-id="day"${DSP.view==='day'?' class="on"':''}>Tag</button><button data-a="dspv" data-id="3d"${DSP.view==='3d'?' class="on"':''}>3 Tage</button><button data-a="dspv" data-id="wk"${DSP.view==='wk'?' class="on"':''}>Woche</button></div>
 <div class="seg"><button data-a="dspn" data-id="-1" aria-label="Zurück">‹</button><button data-a="dspn" data-id="0">Heute</button><button data-a="dspn" data-id="1" aria-label="Vor">›</button></div><b>${fDay(DSP.day)}${dspDays()>1?' – '+fDay(addDays(DSP.day,dspDays()-1)):''}</b></div>
 ${n||C.hard.length?`<div class="dbar${C.hard.length?' bad':''}"><span><b>Entwurf: ${n} Änderung${n===1?'':'en'}</b>${C.hard.length?` · <b class="neg">${C.hard.length} Konflikt${C.hard.length>1?'e':''}</b>`:''}${C.soft.length?` · ${C.soft.length} Hinweis${C.soft.length>1?'e':''}`:''}</span>${n?`<span class="btns" style="margin:0"><button data-a="dspdisc">Verwerfen</button><button class="pri" data-a="dsppub">Flugplan veröffentlichen</button></span>`:''}</div>`:''}
 <p class="small">${can?'Balken ziehen: auf ein anderes Flugzeug = Tausch, nach links/rechts = Zeit verschieben (5-Minuten-Raster). Antippen öffnet die Details. Änderungen gelten erst nach „Flugplan veröffentlichen“.':'Nur ansehen: Planen dürfen Inhaber, Mitinhaber und Netzplaner.'}</p>
 <div class="gantt"><div class="gin"><div class="grow ghead"><div class="glab"></div><div class="gtrk" style="width:${W}px">${ticks}${nowL}</div></div>${rows}</div></div>
 <p class="small wleg"><i class="sw g1"></i>Hinflug <i class="sw g2"></i>Rückflug <i class="sw chg"></i>geändert <i class="sw bad"></i>Konflikt <i class="sw live"></i>Live <i class="sw mx"></i>Wartung/Überführung <i class="sw cf"></i>Sperrzeit ${esc(O.hub)}</p>
 ${C.hard.length||C.soft.length?`<h3 style="margin-top:20px">Prüfung</h3><ul class="dconf">${C.hard.map(c=>`<li><button class="lnk neg" data-a="dspgo" data-id="${esc(c.key)}">${esc(c.txt)}</button></li>`).join('')}${C.soft.map(c=>`<li><button class="lnk" data-a="dspgo" data-id="${esc(c.key)}">${esc(c.txt)}</button></li>`).join('')}</ul>`:''}
 ${sel?dspSheet(sel):''}${DSP.pend?dspPendSheet():''}`}
function dspSheet(r){const lock=isLocked(r)||!oc('net'),f=r.fid&&fItem(r.fid),cur=draftCtx().ovr[r.key]||{};
 return `<div class="sheet"><div class="sin"><div class="sh"><h3>${esc(O.air.icao+r.fn)} · ${O.hub} ⇄ ${r.o.t}</h3><button data-a="dspx" aria-label="Schließen">×</button></div>
 <p class="small" style="margin:4px 0 10px">${fDay(r.k)} · Hin ${fH(r.o.dep)}–${fH(r.o.arr)} · Rück ${fH(r.b.dep)}–${fH(r.b.arr)} · ${f?esc(f.reg):'nicht zugeteilt'}${cur.sh?` · ${cur.sh>0?'+':''}${cur.sh} min`:''}</p>
 ${lock?`<p class="small">${r.arr<=now()?'Bereits geflogen.':r.dep<=now()?'Gerade unterwegs, nicht mehr änderbar.':!oc('net')?'Planen dürfen Inhaber, Mitinhaber und Netzplaner.':'Von einem Piloten übernommen, nicht mehr änderbar.'}</p>`:`
 <div class="seg" style="margin-bottom:10px"><button data-a="dscope" data-id="day"${DSP.scope!=='always'?' class="on"':''}>Nur an diesem Tag</button><button data-a="dscope" data-id="always"${DSP.scope==='always'?' class="on"':''}>Ab jetzt immer</button></div>
 <div class="btns" style="margin:0 0 10px">${[-15,-5,5,15].map(v=>`<button data-a="dspsh" data-id="${v}">${v>0?'+':''}${v} min</button>`).join('')}</div>
 <div class="btns" style="margin:0 0 10px"><select id="dspfid">${O.fleet.map(x=>`<option value="${x.id}"${x.id===r.fid?' selected':''}>${esc(x.reg)} · ${esc((fAc(x)||{}).icao||'')}</option>`).join('')}</select><button data-a="dspfid">Flugzeug zuweisen</button></div>
 <div class="btns" style="margin:0"><button data-a="dspoff">${r.fid?'Abziehen (nicht zuteilen)':'Wieder zuteilen'}</button><button data-a="dsprst">Änderungen an diesem Tag zurücksetzen</button></div>`}</div></div>`}
function dspPendSheet(){const p=DSP.pend,f=p.fid&&fItem(p.fid);return `<div class="sheet"><div class="sin"><div class="sh"><h3>Änderung übernehmen</h3><button data-a="dspcan" aria-label="Abbrechen">×</button></div>
 <p>${esc(O.air.icao+p.fn)}: ${p.fid===undefined?'':p.fid?'auf '+esc(f.reg)+' ':'abziehen '}${p.sh?(p.sh>0?'+':'')+p.sh+' min':''}</p>
 <div class="btns" style="margin:0"><button class="pri" data-a="dspap" data-id="day">Nur an diesem Tag</button>${p.fid!==''?'<button data-a="dspap" data-id="always">Ab jetzt immer</button>':''}<button data-a="dspcan">Abbrechen</button></div></div></div>`}
/* Änderung in den Entwurf schreiben. ch: {fid?, sh?, off?, reset?} */
function dspChange(key,ch,scope){if(!needP('net'))return;const[rid,k]=key.split('|'),r=O.routes.find(x=>x.id===rid);if(!r)return;const d=draft(),R=Object.assign({},r,d.rt[rid]||{});
 if(scope==='always'){if(ch.off)return toast('Dauerhaft abziehen heißt Strecke einstellen. Das geht im Reiter Strecken.');const nr=Object.assign({},d.rt[rid]||{});if(ch.fid)nr.fid=ch.fid;if(ch.sh){const[h,m]=R.dep.split(':').map(Number);let v=((h*60+m+ch.sh)%1440+1440)%1440;nr.dep=pad(Math.floor(v/60))+':'+pad(v%60)}
  if(nr.fid===r.fid)delete nr.fid;if(nr.dep===r.dep)delete nr.dep;if(Object.keys(nr).length)d.rt[rid]=nr;else delete d.rt[rid];return}
 const live=(O.ovr||{})[key],cur=Object.assign({},draftCtx().ovr[key]||{});let nv=ch.reset?{}:cur;
 if(!ch.reset){if(ch.fid!==undefined){if(ch.fid===''){nv.off=1;delete nv.fid}else{delete nv.off;nv.fid=ch.fid}}if(ch.on)delete nv.off;if(ch.sh)nv.sh=(nv.sh||0)+ch.sh}
 if(nv.fid===R.fid)delete nv.fid;if(!nv.sh)delete nv.sh;if(!nv.off)delete nv.off;const empty=!Object.keys(nv).length;
 if(empty){if(live)d.ovr[key]=null;else delete d.ovr[key]}else{if(live&&JSON.stringify(live)===JSON.stringify(nv))delete d.ovr[key];else d.ovr[key]=nv}}
function dspPublish(){if(!needP('net'))return;const d=O.draft;if(!d||!draftN())return;const t=now(),C=withDraft(()=>dspConf(t,t+14*DAY));
 if(C.hard.length)return toast(`Erst die Konflikte lösen: ${C.hard[0].txt}`);if(C.soft.length&&!armB(`${C.soft.length} Hinweis${C.soft.length>1?'e':''}, trotzdem veröffentlichen?`))return;
 /* laufende oder übernommene Umläufe bei Musteränderungen festhalten */
 const before=dspItems(t-DAY,t+2*DAY).rots;for(const r of before)if(r.rid in d.rt&&isLocked(r)&&!(r.key in (O.ovr||{}))){const R=Object.assign({},O.routes.find(x=>x.id===r.rid),d.rt[r.rid]),[h,m]=R.dep.split(':').map(Number),[h0,m0]=O.routes.find(x=>x.id===r.rid).dep.split(':').map(Number);O.ovr=O.ovr||{};O.ovr[r.key]={fid:r.fid,sh:(h0*60+m0)-(h*60+m)};if(!O.ovr[r.key].sh)delete O.ovr[r.key].sh}
 O.ovr=O.ovr||{};let n=0;for(const k in d.ovr){const r=before.find(x=>x.key===k);if(r&&isLocked(r))continue;if(d.ovr[k]===null)delete O.ovr[k];else O.ovr[k]=d.ovr[k];n++}
 for(const rid in d.rt){const r=O.routes.find(x=>x.id===rid);if(r){Object.assign(r,d.rt[rid]);n++}}
 const other=(O.planRev||0)>(d.base||0);O.planRev=(O.planRev||0)+1;O.draft=null;feed(now(),`Flugplan veröffentlicht (${n} Änderung${n===1?'':'en'})${isMP()?' von '+O.pilot:''}.`);saveAll();render();
 toast(other?'Veröffentlicht. Hinweis: Jemand anderes hatte zwischendurch auch veröffentlicht, dein Entwurf liegt jetzt darüber.':'Flugplan veröffentlicht.')}
function dspPrune(){const lim=addDays(dayKey(now()),-3);for(const k in O.ovr||{})if(k.split('|')[1]<lim)delete O.ovr[k]}

/* Ziehen (Pointer Events) */
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.gbar');if(!b||SH.mode!=='own')return;DRAG={el:b,key:b.dataset.rot,x0:e.clientX,y0:e.clientY,on:false,lock:b.classList.contains('lock'),id:e.pointerId}});
document.addEventListener('pointermove',e=>{if(!DRAG||DRAG.lock)return;const dx=e.clientX-DRAG.x0,dy=e.clientY-DRAG.y0;if(!DRAG.on&&Math.hypot(dx,dy)<7)return;if(!DRAG.on){DRAG.on=true;DRAG.el.classList.add('drag');try{DRAG.el.setPointerCapture(DRAG.id)}catch(_){}}
 e.preventDefault();const st=Math.round(dx/dspPx()/5)*5;DRAG.el.style.transform=`translate(${st*dspPx()}px,${dy}px)`;DRAG.el.dataset.sh=st;const lb=DRAG.el.querySelector('span');if(lb&&!DRAG.lb)DRAG.lb=lb.textContent;if(lb)lb.textContent=(st?(st>0?'+':'')+st+' min · ':'')+DRAG.lb},{passive:false});
document.addEventListener('pointerup',e=>{if(!DRAG)return;const D=DRAG;DRAG=null;if(!D.on){DSP.sel=D.key;DSP.scope='day';render();return}
 D.el.style.visibility='hidden';const tgt=document.elementFromPoint(e.clientX,e.clientY);D.el.style.visibility='';const row=tgt&&tgt.closest('.grow:not(.ghead)'),sh=+(D.el.dataset.sh||0);
 const r=withDraft(()=>{const p=D.key.split('|');return dspItems(keyMs(p[1],0)-DAY,keyMs(addDays(p[1],2),0)).rots.find(x=>x.key===D.key)});
 if(!r){render();return}const fid=row?row.dataset.fid:(r.fid||'');const nf=fid===(r.fid||'')?undefined:fid;if(nf===undefined&&!sh){render();return}
 DSP.pend={key:D.key,fn:r.fn,fid:nf,sh};render()});
document.addEventListener('pointercancel',()=>{if(DRAG){DRAG=null;render()}});

/* Aktionen aus main.js */
function dspAct(a,id){switch(a){
 case'dspv':DSP.view=id;break;case'dspn':DSP.day=+id===0?dayKey(now()):addDays(DSP.day,+id*dspDays());break;
 case'dspx':DSP.sel=null;break;case'dscope':DSP.scope=id;break;case'dspcan':DSP.pend=null;break;
 case'dspap':{const p=DSP.pend;DSP.pend=null;if(p)dspChange(p.key,{fid:p.fid,sh:p.sh},id);saveAll();break}
 case'dspsh':dspChange(DSP.sel,{sh:+id},DSP.scope);saveAll();break;
 case'dspfid':{const v=$('#dspfid');if(v)dspChange(DSP.sel,{fid:v.value},DSP.scope);saveAll();break}
 case'dspoff':{const r=dspSel();if(r)dspChange(DSP.sel,r.fid?{fid:''}:{on:1},'day');saveAll();break}
 case'dsprst':dspChange(DSP.sel,{reset:1},'day');saveAll();break;
 case'dspdisc':if(!armB('Entwurf wirklich verwerfen?'))return true;O.draft=null;saveAll();toast('Entwurf verworfen.');break;
 case'dsppub':dspPublish();return true;
 case'dspgo':{DSP.sel=id;const k=id.split('|')[1];if(k)DSP.day=k;DSP.view='day';break}
 case'plv':PLV=id;break;case'mnav':PLM=clamp(PLM+ +id,0,1);break;
 case'mgo':DSP.day=id;DSP.view='day';DSP.sel=null;O.tab='disp';break;
 case'onew':case'onewl':if(!needP('fleet'))return true;oOrderNew(id,a==='onew'?'buy':'lease');return true;
 default:return false}
 render();return true}
