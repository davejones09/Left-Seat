/* Left Seat – Strecke kündigen mit Enddatum: Folgen anzeigen, ab Datum in der Dispo sperren, am Stichtag entfernen */
const RKS={rid:null,date:null};
const rkFind=id=>O.routes.find(r=>r.id===id);
function rkOpen(id){const r=rkFind(id);if(!r)return;RKS.rid=id;RKS.date=r.end||addDays(dayKey(now()),14)}
function rkInfo(r,dk){const t0=dk===dayKey(now())?now():keyMs(dk,0),xs=insts(Math.max(now(),t0),Math.max(now(),t0)+75*DAY,'dep').filter(x=>x.rid===r.id);let rel=0,n=0,cost=0;
 for(const x of xs){if((O.rel||{})[x.id]){rel++;const q=cxOne(x,'',now());n+=q.n;cost+=q.cost}}
 const cc=r.cc&&r.cc.until>t0?{until:r.cc.until,pen:ccPen(r,r.cc.tg*2)}:null,inc=r.inc&&r.inc.until>t0?r.inc:null,
  back=inc&&inc.cash&&inc.paid!==0&&t0>inc.from?Math.round(inc.cash*(inc.until-t0)/Math.max(1,inc.until-inc.from)):0,
  bsa=(O.bsa||[]).filter(c=>c.t===r.t&&c.end>t0);
 return{t0,flights:xs.length,rel,n,cost,cc,inc,back,bsa}}
function rkSheet(){const r=rkFind(RKS.rid);if(!r)return'';const today=dayKey(now()),I=rkInfo(r,RKS.date),imm=RKS.date===today;
 return `<div class="sheet"><div class="sin"><div class="sh"><h3>Strecke ${rH(r)} ⇄ ${r.t} kündigen</h3><button data-a="rkx" aria-label="Schließen">×</button></div>
 <label class="small" for="rkdate">Letzter Tag mit Flügen bzw. Ende</label><div class="dsph" style="gap:8px;margin:4px 0 10px"><input type="date" id="rkdate" value="${RKS.date}" min="${today}" max="${addDays(today,90)}"><button class="sm" data-a="rknow">Sofort</button></div>
 <ul class="rkl">
 <li>${I.flights?`${I.flights} Flüg${I.flights>1?'e':''} ab ${imm?'jetzt':fDay(RKS.date)} entfallen${I.rel?` (${I.rel} schon freigegeben${I.n?`, ${I.n} gebucht`:''})`:''} – ${I.cost?`Entschädigung ca. <b>${eur(I.cost)}</b>`:'<span class="pos">keine Entschädigung</span>'}`:'<span class="pos">✓ Keine geplanten Flüge ab diesem Datum</span>'}</li>
 <li>${r.cc?(I.cc?`<span class="neg">⚠ Streckenvertrag läuft bis ${fDay(dayKey(I.cc.until))} – Vertragsstrafe ca. <b>${eur(I.cc.pen)}</b></span>`:`<span class="pos">✓ Streckenvertrag endet vorher (${fDay(dayKey(r.cc.until))})</span>`):'Kein Streckenvertrag'}</li>
 ${I.inc?`<li class="warn">Förderung endet vorzeitig${I.back?` – Rückzahlung Startbonus ca. <b>${eur(I.back)}</b>`:''}</li>`:''}
 ${I.bsa.length?`<li class="warn">⚠ Spediteur-Vertrag zu ${r.t} läuft noch bis ${fDay(dayKey(Math.max(...I.bsa.map(c=>c.end))))} – ohne die Strecke drohen Strafen</li>`:''}</ul>
 <p class="small">${imm?'Die Strecke wird sofort entfernt.':`Ab ${fDay(RKS.date)} ist die Strecke in der Dispo gesperrt, am Stichtag wird sie entfernt. Bis dahin kannst du die Kündigung kostenlos zurücknehmen. Strafen werden erst am Stichtag fällig.`}</p>
 <div class="btns" style="margin:8px 0 0"><button class="pri" data-a="rkgo">${imm?'Sofort einstellen':'Zum '+fDay(RKS.date)+' kündigen'}</button>${r.end?'<button data-a="rkundo" data-id="'+r.id+'">Kündigung zurücknehmen</button>':''}</div></div></div>`}
/* sofort entfernen (bisheriges „Einstellen“) */
function routeKill(id,why){const r=rkFind(id);if(!r)return;aoBreak(r,why);const p0=ccCancel(r);if(p0)feed(now(),`Streckenvertrag ${r.t} vorzeitig beendet – Vertragsstrafe ${eur(p0)}.`);routeDrop(id);O.routes=O.routes.filter(x=>x.id!==id);feed(now(),`Strecke ${rH(r)} ⇄ ${r.t} ${why}.`)}
function rkGo(){const r=rkFind(RKS.rid);if(!r)return;const dk=RKS.date,today=dayKey(now());
 if(dk<=today){routeKill(r.id,'eingestellt');RKS.rid=null;saveAll();toast('Strecke eingestellt.');return}
 const t0=keyMs(dk,0);for(const x of insts(t0,t0+75*DAY,'dep'))if(x.rid===r.id&&(O.rel||{})[x.id]){compPay(x,'Strecke gekündigt');delete O.rel[x.id]}
 r.end=dk;feed(now(),`Strecke ${rH(r)} ⇄ ${r.t} zum ${fDay(dk)} gekündigt.`);RKS.rid=null;saveAll();toast(`Gekündigt zum ${fDay(dk)} – ab dann in der Dispo gesperrt.`)}
function rkTick(){const k=dayKey(now());let ch=false;for(const r of O.routes.slice())if(r.end&&r.end<=k){routeKill(r.id,'zum Stichtag eingestellt');ch=true}return ch}
function rkAct(a,id){switch(a){case'rkopen':if(!needP('net'))return true;rkOpen(id);break;case'rkx':RKS.rid=null;break;case'rknow':RKS.date=dayKey(now());break;
 case'rkgo':if(!needP('net'))return true;rkGo();break;case'rkundo':{if(!needP('net'))return true;const r=rkFind(id);if(r){delete r.end;feed(now(),`Kündigung der Strecke ${rH(r)} ⇄ ${r.t} zurückgenommen.`);RKS.rid=null;saveAll()}break}default:return false}render();return true}
document.addEventListener('change',e=>{if(e.target.id==='rkdate'&&RKS.rid){const v=e.target.value,today=dayKey(now());RKS.date=v<today?today:v>addDays(today,90)?addDays(today,90):v;render()}});
