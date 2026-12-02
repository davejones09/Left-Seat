/* Left Seat – Betriebsprotokoll mit Kategorien und Filtern (Inhaber-Modus) */
const PCAT={flt:['✈️','Flüge'],dis:['⚠️','Störungen'],mx:['🔧','Wartung'],plan:['📅','Planung'],crew:['👥','Personal'],fin:['💶','Finanzen'],mkt:['🏢','Markt'],misc:['•','Sonstiges']};
function fcat(t){t=String(t||'');
 if(/fällt aus|Verspät|Streik|Unwetter|Störung|Sperrung|überfällig|Nebel|Schnee|Gewitter|Ausfall|Vogelschlag|technisch/i.test(t))return'dis';
 if(/Check|Wartung|Überführung|umgebaut|Umbau|ausgeliefert|wieder im Dienst/.test(t))return'mx';
 if(/bietet dir|Angebot|Konkurrenz|Anfrage|Charter|Markt/.test(t))return'mkt';
 if(/Flugplan|freigegeben|Freigabe|Serie|Umlauf|Strecke|disponiert/.test(t))return'plan';
 if(/Schichtplan|Dienst|beigetreten|verlassen|Crew|Rolle/.test(t))return'crew';
 if(/Pax|\d t (Fracht|an Bord)|\/\d+ t|geflogen von/.test(t))return'flt';
 if(/€|Kredit|gekauft|geleast|verkauft|zurückgegeben|Entschädigung|Förderung|Leasing|Startbonus|Zuschlag/.test(t))return'fin';return'misc'}
const PROT={off:new Set(),range:'7',q:'',who:'',n:60};
function protWho(f){if(!isMP())return'';const m=String(f.txt).match(/^([^:]{2,30}): /);return m?m[1]:''}
function protItems(){const t=now(),lim=PROT.range==='all'?0:PROT.range==='1'?keyMs(dayKey(t),0):t-(+PROT.range)*DAY,q=PROT.q.trim().toLowerCase();
 return(O.feed||[]).filter(f=>f.t>=lim&&f.t<=t+DAY&&(!q||String(f.txt).toLowerCase().includes(q))&&(!PROT.who||protWho(f)===PROT.who||String(f.txt).includes(PROT.who))).sort((a,b)=>b.t-a.t)}
function protLine(f){const c=f.c||fcat(f.txt),[ic]=PCAT[c]||PCAT.misc;return `<li class="pl pc-${c}"><span class="pt">${fH(f.t)}</span><span class="pi" aria-hidden="true">${ic}</span><span class="px">${esc(f.txt)}</span></li>`}
function protList(L,compact){if(!L.length)return'<p class="empty">Keine Einträge für diese Auswahl.</p>';const today=dayKey(now()),yest=addDays(today,-1);let out='',last=null;
 for(const f of L){const k=dayKey(f.t);if(k!==last){if(last!==null)out+='</ul>';out+=`<h4 class="pday">${k===today?'Heute':k===yest?'Gestern':fDay(k)}</h4><ul class="prot${compact?' cmp':''}">`;last=k}out+=protLine(f)}return out+'</ul>'}
function oProt(){const base=protItems(),cnt={};base.forEach(f=>{const c=f.c||fcat(f.txt);cnt[c]=(cnt[c]||0)+1});const L=base.filter(f=>!PROT.off.has(f.c||fcat(f.txt)));
 const names=isMP()?Object.values(O.members||{}).map(m=>m.pilot).filter(Boolean):[];
 return `<h2>Betriebsprotokoll</h2><div class="pfil">
 <div class="pchips">${Object.keys(PCAT).filter(c=>cnt[c]||PROT.off.has(c)).map(c=>`<button class="pchip pc-${c}${PROT.off.has(c)?'':' on'}" data-a="protc" data-id="${c}">${PCAT[c][0]} ${PCAT[c][1]} <b>${cnt[c]||0}</b></button>`).join('')}<button class="lnk small" data-a="protall">alle</button></div>
 <div class="prow"><div class="seg">${[['1','Heute'],['7','7 Tage'],['30','30 Tage'],['all','Alle']].map(([v,l])=>`<button data-a="protr" data-id="${v}"${PROT.range===v?' class="on"':''}>${l}</button>`).join('')}</div>
 <input type="search" id="protq" placeholder="Flugnummer, Kennzeichen, Flughafen" value="${esc(PROT.q)}">${names.length>1?`<select id="protw"><option value="">alle Spieler</option>${names.map(n=>`<option${PROT.who===n?' selected':''}>${esc(n)}</option>`).join('')}</select>`:''}</div></div>
 <p class="small">${L.length} Einträge</p>${protList(L.slice(0,PROT.n))}${L.length>PROT.n?`<div class="btns"><button data-a="protmore">Mehr laden</button></div>`:''}`}
function protAct(a,id){switch(a){case'protc':PROT.off.has(id)?PROT.off.delete(id):PROT.off.add(id);break;case'protall':PROT.off.clear();break;case'protr':PROT.range=id;PROT.n=60;break;case'protmore':PROT.n+=60;break;default:return false}render();return true}
document.addEventListener('input',e=>{if(e.target.id==='protq'){PROT.q=e.target.value;clearTimeout(PROT.tm);PROT.tm=setTimeout(()=>{const p=e.target.selectionStart;render();const i=$('#protq');if(i){i.focus();try{i.setSelectionRange(p,p)}catch(_){}}},250)}});
document.addEventListener('change',e=>{if(e.target.id==='protw'){PROT.who=e.target.value;render()}});
