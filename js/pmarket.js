/* Left Seat – Spielermarkt (Web-Version): Flugzeuge an andere Spieler verkaufen oder verleasen.
   Allianz-Partner sehen neue Angebote 24 h früher. Abwicklung: Käufer holt ab (zahlt, Flieger kommt in die Flotte),
   Verkäufer verbucht danach das Geld. Verleaste Flieger kommen nach Vertragsende automatisch zurück. */

const PM={offers:null,bids:null,busy:false,at:0,err:null};
const pmOn=()=>typeof socOn==='function'&&socOn();
async function pmLoad(force){if(!pmOn()||PM.busy)return;if(!force&&PM.offers&&now()-PM.at<60*1000)return;PM.busy=true;const c=SBX.c;
 try{const[o,b]=await withTO(Promise.all([c.from('market_offers').select('*').order('created_at',{ascending:false}).limit(200),c.from('market_bids').select('*').order('created_at',{ascending:false}).limit(300)]),8000);
  if(o.error)throw o.error;if(b.error)throw b.error;PM.offers=o.data;PM.bids=b.data;PM.at=now();PM.err=null;await pmSettle()}catch(e){PM.err=(e&&e.message)||'Verbindung fehlgeschlagen'}
 PM.busy=false;if(O.tab==='fleet')render()}
const pmRpc=async(fn,args,ok)=>{try{const r=await withTO(SBX.c.rpc(fn,args),8000);if(r.error)throw r.error;if(ok)toast(ok);await pmLoad(true);return true}catch(e){toast('Das hat nicht geklappt: '+((e&&e.message)||e));return false}};
const pmSnap=f=>({key:f.key,reg:f.reg,age:+(f.age||0).toFixed(2),bh:Math.round(f.bh||0),aBh:Math.round(f.aBh||0),cBh:Math.round(f.cBh||0),cab:f.cab||1,cfg:f.cfg||null,frx:f.frx||0,key0:f.key0||null,cond:f.cond||'m',feat:f.feat||[],hist:Object.assign({},f.hist||{},{from:O.air.n})});

/* Abwicklung beider Seiten, läuft nach jedem Laden */
async function pmSettle(){const me=dirId(),t=now();let ch=false;O.pmOut=O.pmOut||[];O.pmDone=O.pmDone||{};
 for(const b of PM.bids||[]){if(b.status!=='accepted')continue;const o=(PM.offers||[]).find(q=>q.id===b.offer);if(!o)continue;
  /* Käufer: abholen */
  if(b.bidder===me&&!b.picked&&!O.pmDone['p'+b.id]){const a=getAc(o.ac.key);if(!a)continue;const pay=o.kind==='sale'?b.amount:0;if(O.money<pay)continue;
   O.money-=pay;const L=led(monthKey(t));if(o.kind==='sale')L.capex+=pay;
   const f=Object.assign({id:nid('F'),mode:o.kind==='sale'?'buy':'lease',val:o.kind==='sale'?b.amount:0,lease:o.kind==='lease'?b.amount:0,from:t+Math.round((6+bmFT(o.ac.loc||O.hub,O.hub,a.kt)/60)*HR),bh:o.ac.bh},pmSnap(o.ac));f.reg=o.ac.reg||genReg(a.mtow);
   if(o.kind==='lease')f.lc={start:t,end:t+(o.term||12)*30*DAY,term:o.term||12,rate:b.amount,dep:0,resid:0,hpy:3200,bh0:o.ac.bh||0,dec:'ret',pm:{offer:o.id,lessor:o.seller_name}};
   O.fleet.push(f);O.pmDone['p'+b.id]=1;feedU(`${acName(a)} ${f.reg} von ${o.seller_name} ${o.kind==='sale'?'gekauft für '+eur(b.amount):`geleast (${o.term} Monate, ${eur(b.amount)}/Monat)`}. Verfügbar ab ${fT(f.from)}.`);ch=true;
   SBX.c.rpc('pm_done',{p_bid:b.id,p_what:'picked'}).then(()=>{},()=>{})}
  /* Verkäufer: Flieger abgeben, Geld verbuchen sobald abgeholt */
  if(o.seller===me){const f=O.fleet.find(q=>q.pmOffer===o.id);if(f){O.fleet=O.fleet.filter(q=>q!==f);for(const S of O.series)if(S.fid===f.id)S.fid=null;
    if(o.kind==='lease')O.pmOut.push({offer:o.id,snap:pmSnap(f),start:t,end:t+(o.term||12)*30*DAY,rate:b.amount,to:b.bidder_name,paidTo:t});
    feedU(`${f.reg} an ${b.bidder_name} ${o.kind==='sale'?'verkauft':'verleast'} – wird abgeholt.`);ch=true}
   if(b.picked&&!b.paid&&!O.pmDone['s'+b.id]&&o.kind==='sale'){O.money+=b.amount;led(monthKey(t)).capex-=b.amount;O.pmDone['s'+b.id]=1;feedU(`Zahlung von ${b.bidder_name} erhalten: ${eur(b.amount)}.`);ch=true;SBX.c.rpc('pm_done',{p_bid:b.id,p_what:'paid'}).then(()=>{},()=>{})}}}
 if(ch)saveAll()}
/* Verleaste Flieger: Raten kassieren, nach Vertragsende zurückholen (täglich) */
function pmTick(){const L0=O.pmOut||[],t=now();let ch=false;for(const p of L0){const upto=Math.min(t,p.end),days=Math.floor((upto-p.paidTo)/DAY);if(days>0){const v=Math.round(p.rate/30*days);O.money+=v;led(monthKey(t)).rev.oth+=v;p.paidTo+=days*DAY;ch=true}
  if(t>=p.end&&!p.back){p.back=1;const a=getAc(p.snap.key);if(a){const f=Object.assign({id:nid('F'),mode:'buy',val:0,lease:0,from:t+6*HR},p.snap);f.age=(p.snap.age||0)+(p.end-p.start)/(365*DAY);O.fleet.push(f);feedU(`${f.reg} ist vom Leasing an ${p.to} zurück.`)}ch=true}}
 O.pmOut=L0.filter(p=>!p.back);return ch}

/* ---------- Oberfläche (unter dem Gebrauchtmarkt) ---------- */
function pmHTML(){if(!MPX.web)return'';if(!pmOn())return'<h2 style="margin-top:28px">Spielermarkt</h2><p class="small">Melde dich an, um mit anderen Spielern zu handeln.</p>';
 if(!PM.offers){pmLoad(true);return'<h2 style="margin-top:28px">Spielermarkt</h2><p class="small">Lade …</p>'}
 const me=dirId(),mine=PM.offers.filter(o=>o.seller===me&&o.status==='open'),open=PM.offers.filter(o=>o.seller!==me&&o.status==='open'),myBids=PM.bids.filter(b=>b.bidder===me&&['open','countered','accepted'].includes(b.status)&&!b.picked);
 const acT=o=>{const a=getAc(o.ac.key);return a?esc(acName(a)):'?'};
 return `<h2 style="margin-top:28px">Spielermarkt <span class="small">${open.length} Angebote anderer Airlines</span></h2>
 <p class="small" style="margin-top:-6px">Flugzeuge von Mitspielern kaufen oder leasen. Allianz-Partner sehen neue Angebote 24 Stunden früher.${PM.err?` <span class="warn">${esc(PM.err)}</span> <button class="lnk" data-a="pmref">Nochmal</button>`:''}</p>
 ${myBids.length?`<h3>Eure Gebote</h3><ul class="nego">${myBids.map(b=>{const o=PM.offers.find(q=>q.id===b.offer);return o?`<li>${acT(o)} ${esc(o.ac.reg||'')} von ${esc(o.seller_name)}: ${eur(b.amount)}${o.kind==='lease'?'/Monat':''} · ${b.status==='open'?'wartet auf Antwort':b.status==='countered'?`Gegenangebot <b>${eur(b.counter)}</b> <button class="lnk" data-a="pmyes" data-id="${b.id}">annehmen</button> <button class="lnk" data-a="pmno" data-id="${b.id}">ablehnen</button>`:'<span class="pos">angenommen – wird abgeholt</span>'}</li>`:''}).join('')}</ul>`:''}
 ${mine.length?`<h3>Eure Inserate</h3><div class="mkl">${mine.map(o=>{const B=PM.bids.filter(b=>b.offer===o.id&&['open','countered'].includes(b.status));return `<div class="mkc"><div class="mkb" style="padding-top:10px"><b>${acT(o)} ${esc(o.ac.reg||'')}</b> · ${o.kind==='sale'?'Verkauf':'Leasing '+o.term+' Monate'} · ${eur(o.ask)}${o.kind==='lease'?'/Monat':''} <button class="lnk" data-a="pmwd" data-id="${o.id}">zurückziehen</button>
  ${B.length?`<ul class="nego">${B.map(b=>`<li>${esc(b.bidder_name)}: <b>${eur(b.amount)}</b>${b.status==='countered'?` · euer Gegenangebot ${eur(b.counter)}`:` <button class="lnk" data-a="pmacc" data-id="${b.id}">annehmen</button> <button class="lnk" data-a="pmdec" data-id="${b.id}">ablehnen</button> <input type="number" class="mkbid s" id="pmc-${b.id}" step="0.1" placeholder="Mio. €"><button class="lnk" data-a="pmctr" data-id="${b.id}">Gegenangebot</button>`}</li>`).join('')}</ul>`:'<p class="small">Noch keine Gebote.</p>'}</div></div>`}).join('')}</div>`:''}
 <div class="mkl">${open.map(o=>{const a=getAc(o.ac.key),ally=new Date(o.ally_until).getTime()>now();return a?`<details class="mkc"><summary><b>${acT(o)}</b> <span class="small">${esc(o.ac.reg||'')} · ${(+o.ac.age||0).toFixed(0)} J. · ${condN[o.ac.cond]||'mittel'} · von ${esc(o.seller_name)}${ally?' · <span class="pos">nur für Partner</span>':''}</span><span class="mkp">${o.kind==='sale'?mio(o.ask):eur(o.ask)+'/Monat'}</span></summary>
  <div class="mkb"><dl class="kv"><dt>Art</dt><dd>${o.kind==='sale'?'Verkauf':'Leasing, '+o.term+' Monate'}</dd><dt>Flugstunden</dt><dd>${(o.ac.bh||0).toLocaleString('de-DE')} h</dd><dt>Checks</dt><dd>A-Check in ${Math.max(0,A_INT-(o.ac.aBh||0))} h · C-Check in ${Math.max(0,C_INT-(o.ac.cBh||0))} h</dd>${(o.ac.feat||[]).length?`<dt>Besonderheiten</dt><dd>${o.ac.feat.map(esc).join(', ')}</dd>`:''}</dl>
  <div class="btns"><input type="number" class="mkbid" id="pmb-${o.id}" step="0.1" min="0.1" value="${o.kind==='sale'?(o.ask*.95/1e6).toFixed(1):(o.ask/1e6).toFixed(2)}" aria-label="Gebot in Mio. €"><button data-a="pmbid" data-id="${o.id}"${oc('fleet')?'':' disabled'}>${o.kind==='sale'?'Gebot abgeben':'Rate anbieten'} (Mio. €)</button></div></div></details>`:''}).join('')||'<p class="empty">Gerade bietet niemand etwas an.</p>'}</div>`}
/* Inserat-Knopf in der Flottentabelle */
function pmCell(f){if(!MPX.web||!pmOn()||f.mode!=='buy'||f.pmOffer)return f.pmOffer?'<br><span class="small">im Spielermarkt inseriert</span>':'';
 return `<details class="pmsell"><summary class="small">im Spielermarkt anbieten</summary><div class="btns" style="margin:4px 0 0"><select id="pmk-${f.id}" aria-label="Art"><option value="sale">Verkauf</option><option value="lease">Leasing</option></select><input type="number" class="mkbid s" id="pmp-${f.id}" step="0.1" value="${(fVal(f)/1e6).toFixed(1)}" aria-label="Preis in Mio. € bzw. Rate in Mio. €/Monat"><select id="pmt-${f.id}" aria-label="Laufzeit">${[6,12,24].map(m=>`<option value="${m}">${m} Monate</option>`).join('')}</select><button class="lnk" data-a="pmlist" data-id="${f.id}">inserieren</button></div><p class="small">Bei Leasing ist der Preis die Monatsrate in Mio. €, z. B. 0,15.</p></details>`}
function pmAct(a,id){const me=dirId();switch(a){
 case'pmref':pmLoad(true);return true;
 case'pmlist':{if(!needP('fleet'))return true;const f=fItem(id);if(!f)return true;const kind=($('#pmk-'+id)||{}).value||'sale',v=Math.round(+(($('#pmp-'+id)||{}).value||0)*1e6),term=+(($('#pmt-'+id)||{}).value||12);if(!(v>0))return toast('Bitte einen Preis eingeben.');
  if(O.series.some(S=>S.fid===id&&(!S.to||S.to>=dayKey(now()))))return toast(`${f.reg} ist noch in Umläufen eingeplant. Erst in der Dispo abziehen.`);
  socPublish(true).then(async()=>{try{const r=await SBX.c.rpc('pm_list',{p_seller:me,p_name:O.air.n,p_kind:kind,p_ac:Object.assign(pmSnap(f),{loc:O.hub}),p_ask:v,p_term:kind==='lease'?term:null});if(r.error)throw r.error;f.pmOffer=r.data;saveAll();toast('Inseriert. Allianz-Partner sehen es zuerst.');pmLoad(true)}catch(e){toast('Das hat nicht geklappt: '+(e.message||e))}});return true}
 case'pmwd':{const f=O.fleet.find(q=>q.pmOffer===id);pmRpc('pm_withdraw',{p_offer:id},'Inserat zurückgezogen.').then(ok=>{if(ok&&f){delete f.pmOffer;saveAll();render()}});return true}
 case'pmbid':{if(!needP('fleet'))return true;const o=(PM.offers||[]).find(q=>q.id===id),v=Math.round(+(($('#pmb-'+id)||{}).value||0)*1e6);if(!o||!(v>0))return true;if(o.kind==='sale'&&O.money<v)return toast(`Dafür fehlen ${eur(v-O.money)}.`);
  socPublish(true).then(()=>pmRpc('pm_bid',{p_offer:id,p_bidder:me,p_name:O.air.n,p_amount:v},'Gebot abgegeben.'));return true}
 case'pmacc':pmRpc('pm_answer',{p_bid:id,p_action:'accept',p_counter:0},'Angenommen. Der Käufer holt das Flugzeug ab.');return true;
 case'pmdec':pmRpc('pm_answer',{p_bid:id,p_action:'decline',p_counter:0});return true;
 case'pmctr':{const v=Math.round(+(($('#pmc-'+id)||{}).value||0)*1e6);if(!(v>0))return toast('Bitte einen Betrag eingeben.');pmRpc('pm_answer',{p_bid:id,p_action:'counter',p_counter:v},'Gegenangebot geschickt.');return true}
 case'pmyes':pmRpc('pm_respond',{p_bid:id,p_accept:true},'Gegenangebot angenommen.');return true;
 case'pmno':pmRpc('pm_respond',{p_bid:id,p_accept:false});return true}return false}
setInterval(()=>{if(pmOn()&&(O.tab==='fleet'||(O.pmOut||[]).length||O.fleet.some(f=>f.pmOffer)))pmLoad()},60*1000);
