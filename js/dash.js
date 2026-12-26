/* Left Seat – Startseite (Ops-Dashboard): Hinweise, Kennzahlen mit Verlauf, Live-Karte mit Antippen, Abflugtafel, Flotte, Aktivität */
/* ---------- Tageswerte für die Verlaufslinien ---------- */
function dlyBook(x,e,late){if(!e||e.ferry)return;const D=O.dly||(O.dly={}),k=dayKey(x.dep),d=D[k]||(D[k]={p:0,pax:0,seats:0,kg:0,kgc:0,fl:0,otp:0});d.p+=Math.round(e.profit||0);if(e.cargo){d.kg+=e.kg||0;d.kgc+=e.cap||0}else{d.pax+=e.pax||0;d.seats+=e.seats||0}d.fl++;if(!late)d.otp++;
 const lim=addDays(dayKey(now()),-45);for(const q in D)if(q<lim)delete D[q]}
function dlySeries(f,n=7){const D=O.dly||{},out=[];for(let i=n-1;i>=0;i--){const d=D[addDays(dayKey(now()),-i)];out.push(d?f(d):null)}return out}
function spark(v,cls){const pts=v.map((y,i)=>[i,y]).filter(p=>p[1]!=null&&isFinite(p[1]));if(pts.length<2)return'';const ys=pts.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),r=hi-lo||1,W=80,H=22;
 return `<svg class="spark ${cls||''}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" points="${pts.map(([i,y])=>`${(i/(v.length-1)*W).toFixed(1)},${(H-2-(y-lo)/r*(H-4)).toFixed(1)}`).join(' ')}"/></svg>`}
const trendTxt=(a,b,pct)=>{if(b==null||!isFinite(b)||a==null)return'';const d=a-b;if(Math.abs(d)<(pct?.5:1))return'<span class="tr">± Vormonat</span>';return `<span class="tr ${d>0?'pos':'neg'}">${d>0?'↑':'↓'} ${pct?Math.abs(Math.round(d))+' Pkt.':mio(Math.abs(d))} ggü. Vormonat</span>`};
/* ---------- Hinweise ---------- */
let DHC={t:0,v:[]};
function dashHints(){const t=now();if(t-DHC.t<60000&&DHC.o===O)return DHC.v;const H=[];
 if(!O.fleet.length)H.push(['Kauf oder least dein erstes Flugzeug.','tab','fleet']);else if(!O.routes.length)H.push(['Leg deine erste Strecke an.','tab','routes']);
 try{const n=need();const miss=Object.keys(n).filter(g=>O.crews[g]<n[g]);if(miss.length)H.push([`Es fehlen Crews (${miss.map(g=>g+' '+(n[g]-O.crews[g])).join(', ')}).`,'tab','staff'])}catch(e){}
 try{const C=dspConf(t,t+14*DAY);if(C.hard.length)H.push([`${C.hard.length} Konflikt${C.hard.length>1?'e':''} in der Disposition.`,'tab','disp'])}catch(e){}
 try{const n=insts(t,t+3*DAY,'dep').filter(x=>x.rid&&!isRel(x)).length;if(n)H.push([`${n} Flüg${n>1?'e':''} in den nächsten 3 Tagen noch nicht freigegeben.`,'tab','disp'])}catch(e){}
 try{const k0=isoWk(dayKey(t)),k1=isoWk(addDays(dayKey(t),7)),so=ordSoft().filter(c=>!c.info&&(c.key.endsWith('|'+k0)||c.key.endsWith('|'+k1)));if(so.length)H.push([`${so.length} Auftragswoche${so.length>1?'n':''} in KW ${k0}/${k1} noch nicht erfüllt.`,'tab','disp'])}catch(e){}
 for(const[k,D]of Object.entries(O.hdeal||{}))if(D.st==='counter'){const a=getAc(k);H.push([`Gegenangebot von ${a?a.mfr:'Hersteller'} für ${a?acName(a):''}.`,'tab','fleet'])}
 try{for(const[id,N]of Object.entries(mk().nego||{}))if(N.st==='counter'){const o=mk().list.find(q=>q.id===id),a=o&&getAc(o.key);H.push([`Gegenangebot auf dem Gebrauchtmarkt${a?' für '+acName(a):''}.`,'tab','fleet'])}}catch(e){}
 try{const LC=leaseCap();if(O.fleet.length&&LC.cap>(O.lcapSeen||0)&&LC.ok)H.push([`Neuer Leasing-Platz frei (${LC.n} von ${LC.cap} genutzt).`,'tab','fleet'])}catch(e){}
 const soon=O.fleet.filter(f=>!f.mx&&(A_INT-(f.aBh||0)<25||C_INT-(f.cBh||0)<60));if(soon.length)H.push([`${soon.length} Flugzeug${soon.length>1?'e brauchen':' braucht'} bald einen Check.`,'tab','fleet']);
 DHC={t,v:H,o:O};return H}
/* ---------- Abflugtafel ---------- */
function boardRows(){const t=now(),xs=insts(t-20*HR,t+12*HR,'dep').filter(x=>x.arr>t&&(x.rid||x.ferry||x.deal)).sort((p,q)=>p.dep-q.dep).slice(0,10);
 return xs.map(x=>{const f=fItem(x.fid),a=fAc(f),cx=cxReason(x),c=O.claims[x.id],fly=!O.active&&!O.trip&&x.dep<t+6*HR&&x.dep>t-30*MIN&&x.f===myLoc()&&isRel(x)&&!(c&&c.st!=='rel')&&!cx;
  const st=cx?['x','fällt aus']:x.dep<=t?['air','unterwegs']:x.dep-t<40*MIN?['brd','Boarding']:!isRel(x)?['un','nicht freigegeben']:c&&c.st!=='rel'?['me',c.pilot?esc(c.pilot):'übernommen']:['ok','geplant'];
  return `<div class="dep"><span class="t mono">${fH(x.dep)}</span><span class="fn mono">${esc(FNO(x))}</span><span class="to"><b>${x.t}</b> <span class="small">${esc((A[x.t]||{}).c||'')}</span></span><span class="ac small">${f?regN(f):'–'}${a?' · '+esc(a.icao):''}</span><span class="stt s-${st[0]}">${st[1]}</span>${fly?`<button class="pri sm" data-a="oclaim" data-id="${esc(x.id)}">Fliegen</button>`:''}</div>`}).join('')}
/* ---------- Flotte auf einen Blick ---------- */
function fleetGlance(){const t=now(),air=new Set(insts(t-20*HR,t,'dep').filter(x=>x.arr>t&&x.fid).map(x=>x.fid));let ok=0,up=0,mx=0,dl=0,soon=0;
 for(const f of O.fleet){if(f.from>t)dl++;else if(f.mx)mx++;else if(air.has(f.id))up++;else ok++;if(!f.mx&&(A_INT-(f.aBh||0)<25||C_INT-(f.cBh||0)<60))soon++}
 const n=O.fleet.length||1,seg=(v,c,l)=>v?`<i class="${c}" style="flex:${v}" title="${l}: ${v}"></i>`:'';
 return `<div class="glance" role="button" tabindex="0" data-a="tab" data-id="fleet"><div class="fgbar">${seg(up,'g-air','unterwegs')}${seg(ok,'g-ok','einsatzbereit')}${seg(mx,'g-mx','Werft')}${seg(dl,'g-dl','in Auslieferung')}</div>
 <div class="gleg small"><span><i class="g-air"></i>${up} unterwegs</span><span><i class="g-ok"></i>${ok} bereit</span><span><i class="g-mx"></i>${mx} Werft</span>${dl?`<span><i class="g-dl"></i>${dl} Auslieferung</span>`:''}${soon?`<span class="warn">${soon} bald Check</span>`:''}</div></div>`}
/* ---------- Antippen auf der Karte ---------- */
let MTAP=null;
window.mapTap=(p,pos)=>{MTAP=p&&(p.id||p.label)?{p,pos}:null;const el=document.getElementById('mpop');if(el)el.outerHTML=mpopHTML();else{const box=document.querySelector('.mapbox .fig');if(box)box.insertAdjacentHTML('beforeend',mpopHTML())}};
function mpopHTML(){if(!MTAP)return'<div id="mpop" hidden></div>';const{p,pos}=MTAP,t=now();const x=p.id?insts(t-20*HR,t+HR,'dep').find(q=>q.id===p.id):null,f=fItem(p.fid||(x&&x.fid)),a=fAc(f);
 let body='';if(x){const fr=liveFrac(x);let e=null;try{e=econX(x)}catch(_){}body=`<b class="mono">${esc(FNO(x))}</b> ${x.f} → ${x.t}<br><span class="small">${f?regN(f):''}${a?' · '+esc(acName(a)):''}</span><br><span class="small">Ankunft ${fH(x.arr)} · ${Math.round(fr*100)} % geflogen${e&&!e.ferry?` · ${e.cargo?Math.round(e.kg/1000)+' t Fracht':e.pax+' Gäste'}`:''}</span>`}
 else body=`<b>${esc(p.label||'')}</b>${f?`<br><span class="small">${regN(f)}${a?' · '+esc(acName(a)):''}</span>`:''}`;
 const L=pos?Math.max(8,Math.min(pos.x+12,(document.querySelector('.mapbox .fig')||{clientWidth:400}).clientWidth-230)):8,T=pos?Math.max(8,pos.y-10):8;
 return `<div id="mpop" class="mpop" style="left:${L}px;top:${T}px">${body}<div class="btns" style="margin:6px 0 0">${x?`<button class="sm" data-a="mpdisp" data-id="${esc(x.id)}">In der Dispo zeigen</button>`:''}<button class="sm lnk" data-a="mpx">schließen</button></div></div>`}
function dashAct(a,id){switch(a){case'mpx':MTAP=null;{const el=document.getElementById('mpop');if(el)el.hidden=true}return true;
 case'mpdisp':{const t=now(),x=insts(t-20*HR,t+HR,'dep').find(q=>q.id===id);MTAP=null;O.tab='disp';if(x){DSP.day=dayKey(x.dep);DSP.sel=x.id}render();return true}
 case'mapbig':document.body.classList.toggle('mapbig');if(typeof MP!=='undefined'&&MP&&MP.cv)setTimeout(()=>{try{MP.cv.dispatchEvent(new Event('resize'))}catch(e){}},50);return true}return false}
/* ---------- Startseite ---------- */
function oDash2(){const t=now(),mk_=monthKey(t),L=led(mk_),P=pnl(L),pm=(()=>{const d=new Date(t);d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-1);return monthKey(d.getTime())})(),LP=(O.led||{})[pm]?led(pm):null,PP=LP?pnl(LP):null;
 netMap('own-net');if(MQ){const live=Object.values(O.claims).filter(c=>c.st==='air'||c.st==='plan');live.forEach(c=>{MQ.routes.push({a:A[c.x.f],b:A[c.x.t],hi:1})})}
 const H=dashHints(),lf=L.seats?L.pax/L.seats*100:null,lfP=LP&&LP.seats?LP.pax/LP.seats*100:null,cf=L.kgc?L.kg/L.kgc*100:null,otp=L.fl?L.otp/L.fl*100:null,otpP=LP&&LP.fl?LP.otp/LP.fl*100:null;
 const today=(O.dly||{})[dayKey(t)]||{fl:0};
 const tile=(lab,val,cls,sp,tr)=>`<div class="tile"><span class="tl">${lab}</span><b class="mono ${cls||''}">${val}</b>${sp||''}${tr||''}</div>`;
 const live=isMP()?Object.values(O.claims).filter(c=>c.st==='air'&&c.pilot):[];
 return `${O.note?`<p class="notice">${esc(O.note)} <button data-a="onote">OK</button></p>`:''}
 <div class="hints">${H.length?H.slice(0,5).map(h=>`<button class="hint" data-a="${h[1]}" data-id="${h[2]}"><span>${h[0]}</span><span aria-hidden="true">›</span></button>`).join(''):'<div class="hint okh">Alles im Plan ✓</div>'}</div>
 ${isMP()?`<p class="small mpline">${onlineTxt()}${live.length?' · '+live.map(c=>`${esc(c.pilot)} fliegt ${esc(FNO(c.x))} ${c.x.f}→${c.x.t}`).join(' · '):''}</p>`:''}
 <div class="tiles">${tile('Kontostand',mio(O.money),O.money<0?'neg':'',spark(dlySeries(d=>d.p).reduce((a,v,i)=>{a.push((a[i-1]||0)+(v||0));return a},[]),'s-acc'))}
 ${tile('Ergebnis '+MON[+mk_.slice(5)-1],(P.res>=0?'+':'')+mio(P.res),P.res<0?'neg':'pos',spark(dlySeries(d=>d.p),'s-acc'),PP?trendTxt(P.res,PP.res):'')}
 ${tile('Sitzauslastung',lf!=null?Math.round(lf)+' %':'–','',spark(dlySeries(d=>d.seats?d.pax/d.seats*100:null),'s-acc'),lfP!=null&&lf!=null?trendTxt(lf,lfP,1):'')}
 ${L.kgc?tile('Frachtauslastung',Math.round(cf)+' %','',spark(dlySeries(d=>d.kgc?d.kg/d.kgc*100:null),'s-acc')):''}
 ${tile('Pünktlichkeit',otp!=null?Math.round(otp)+' %':'–','',spark(dlySeries(d=>d.fl?d.otp/d.fl*100:null),'s-acc'),otpP!=null&&otp!=null?trendTxt(otp,otpP,1):'')}
 ${tile('Flüge heute',today.fl,'',spark(dlySeries(d=>d.fl),'s-acc'),`<span class="tr">${L.fl} im ${MON[+mk_.slice(5)-1]}</span>`)}
 ${O.loan.rem>0?tile('Kredit offen',mio(O.loan.rem),'warn'):''}</div>
 <div class="dashg"><section class="mapc">${mapHTML(`<div class="sel"><b>Live · ${hubsAll().join(', ')}</b><span>${O.routes.length} Strecken · ${O.fleet.length} Flugzeuge · Flugzeug antippen für Details</span><button class="sm mapbigb" data-a="mapbig" aria-label="Karte groß">⤢ Groß</button></div>`)}</section>
 <section class="dcol"><div class="card dboard"><div class="dsph" style="justify-content:space-between"><h3 style="margin:0">Nächste Abflüge</h3><button class="lnk small" data-a="tab" data-id="plan">Flugplan</button></div>${boardRows()||'<p class="empty">Keine Abflüge in den nächsten 12 Stunden.</p>'}</div>
 ${O.fleet.length?`<div class="card"><h3 style="margin:0 0 8px">Flotte</h3>${fleetGlance()}</div>`:''}
 ${vEvents()}${vCrewBox()}
 <div class="card"><div class="dsph" style="justify-content:space-between"><h3 style="margin:0">Aktivität</h3><button class="lnk small" data-a="tab" data-id="prot">alle anzeigen</button></div>${O.feed.length?protList(O.feed.slice().sort((a,b)=>b.t-a.t).slice(0,5),true):'<p class="empty">Noch ruhig hier.</p>'}</div></section></div>`}
