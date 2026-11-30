/* Left Seat – Phase 4: Empty Legs & Großveranstaltungen (Privatjet), Ereignisse, Großaufträge & Konkurrenz (Inhaber) */
/* ---------- Privatjet: Großveranstaltungen ---------- */
const HOTS=[['LSGG','Automesse in Genf'],['LFMN','Formel-1-Wochenende in Monaco'],['LSZS','Weltwirtschaftsforum in Davos'],['LFSB','Kunstmesse in Basel'],['LFMD','Filmfestspiele in Cannes'],
['EDDM','Oktoberfest in München'],['EGLF','Luftfahrtmesse in Farnborough'],['LIML','Modewoche in Mailand'],['LEIB','Saisonstart auf Ibiza'],['OMDW','Airshow in Dubai'],['LIPZ','Biennale in Venedig'],
['EGLC','Finanzgipfel in London'],['LOWS','Festspiele in Salzburg'],['LGMK','Yachtwoche auf Mykonos'],['KTEB','UN-Generalversammlung in New York'],['LFPB','Paris Air Show'],['EDDB','Sicherheitskonferenz in Berlin']];
function jHot(){const t=now(),k=dayKey(t);if(J.hot&&J.hot.until<t)J.hot=null;if(J.hotDay===k)return false;J.hotDay=k;if(J.hot||Math.random()<.4)return false;
 const c=HOTS.filter(h=>A[h[0]]&&h[0]!==J.loc&&dist(A[J.loc],A[h[0]])<=J.ac.range*.9&&A[h[0]].rwy>=J.ac.rwy);if(!c.length)return false;const h=pick(c);J.hot={ap:h[0],n:h[1],until:t+ri(2,3)*DAY};
 J.note=`${h[1]}: In den nächsten Tagen gibt es viele Aufträge nach ${A[h[0]].c}, mit 20 % Aufschlag.`;return true}
/* ---------- Privatjet: Empty Legs ---------- */
const PARTY=['Familie Lindqvist','Herr Okafor mit Begleitung','zwei Geschäftsleute','ein Paar auf Hochzeitsreise','eine Golfgruppe','eine Fotografin mit Ausrüstung','Familie Brandner','drei Studenten, die sich das gönnen'];
function mkEmpty(to,home){const d=Math.round(dist(A[J.loc],A[to]));return{id:J.seq++,fn:String(ri(900,989)),c:null,f:J.loc,t:to,d,pax:0,dep:r5(now()+ri(3,16)*30*MIN),type:'empty',home:home?1:0,ex:1,
 note:home?'Rückführung zur Heimatbasis. Der Betreiber bietet den Flug günstig als Empty Leg an.':`Der Betreiber braucht den Jet in ${A[to].c}. Wird günstig als Empty Leg angeboten.`}}
function jEmptyFill(){if(!J.ac)return false;let ch=false;const here=A[J.loc],base=A[J.base];if(J.loc!==J.base&&!J.away)J.away=now();
 if(J.loc!==J.base&&J.away&&now()-J.away>24*HR&&!J.offers.some(o=>o.type==='empty'&&o.home)&&!(J.active&&J.active.home)&&dist(here,base)<=J.ac.range*.9&&base.rwy>=J.ac.rwy){J.offers.unshift(mkEmpty(J.base,1));ch=true}
 if(!J.offers.some(o=>o.type==='empty'&&!o.home)&&Math.random()<.04){const c=APL.filter(a=>a.sz>=3&&okDest(here,a)&&!missing(here,a).length&&a.i!==J.base);if(c.length){J.offers.push(mkEmpty(pick(c).i,0));ch=true}}
 const cands=[...J.offers.filter(o=>o.type==='empty'),...(J.active&&(J.active.type==='empty'||J.active.type==='ferry')&&J.active.st==='plan'?[J.active]:[])];
 for(const o of cands)if(!o.pax&&now()<o.dep-20*MIN&&J.ac.pax>0&&Math.random()<.004){o.pax=ri(1,Math.min(5,J.ac.pax));o.party=pick(PARTY);o.note+=` Gebucht: ${o.party} (${o.pax} Pax).`;J.note=`Empty Leg gebucht! ${o.party} fliegt mit dir ${o.f} → ${o.t} (${o.pax} Pax).`;ch=true}
 return ch}

/* ---------- Inhaber: Ereignisse, Großaufträge, Konkurrenz ---------- */
const CNTRY={ED:'Deutschland',LF:'Frankreich',LI:'Italien',LE:'Spanien',EG:'Großbritannien',EH:'den Niederlanden',EB:'Belgien',LO:'Österreich',LS:'der Schweiz',LG:'Griechenland',LP:'Portugal',EK:'Dänemark',ES:'Schweden',EN:'Norwegen',EP:'Polen',EI:'Irland',LK:'Tschechien',LH:'Ungarn',LT:'der Türkei'};
const RIVAL=['Skylark Air','Vectra Airways','Blaumeer Jet','Aerolinea Sol','Nordstern Air','Kestrel Connect','Polaris Wings','Azura Air','FlyFalcon','Brisa Airlines'];
const DEALS={pax:['Fußballcharter zum Auswärtsspiel','Pilgerflug','Incentive-Reise eines Konzerns','Konzertreise mit Fans','Abiturfahrt'],cargo:['Autoteile für ein Werk','Hilfsgüter','Pferde für ein Turnier','Messebau-Fracht','Express-Pakete zum Black Friday']};
const evOn=(e,t)=>t>=e.from&&t<e.to;
const evAct=(k,t)=>(O.events||[]).filter(e=>e.k===k&&evOn(e,t));
function evFuel(t){return evAct('fuel',t).reduce((m,e)=>m*e.val,1)}
function evDemand(ap,t){let f=1;for(const e of evAct('dem',t))if(e.ap===ap)f*=1.4;const c=(O.comp||{})[ap];if(c)f*=1-c.s;return f}
function evCx(x){for(const e of evAct('strike',x.dep))if(x.f.startsWith(e.cc)||x.t.startsWith(e.cc))if(hsh(x.id+'s')<.6)return'Fluglotsenstreik in '+CNTRY[e.cc];
 for(const e of evAct('wx',x.dep))if((x.f===e.ap||x.t===e.ap)&&hsh(x.id+'w')<.25)return'Unwetter in '+A[e.ap].c;
 for(const e of evAct('aog',x.dep))if(x.fid===e.fid)return'Technischer Defekt (AOG)';return null}
const evLate=x=>evAct('wx',x.dep).some(e=>x.f===e.ap||x.t===e.ap)?.45:0;
function evPush(e){O.events=O.events||[];O.events.push(Object.assign({id:nid('E')},e));feed(e.from,e.txt)}
function rollEvents(k){if(!O.fleet.length)return;const R=Math.random,neg=O.diff==='easy'?.4:O.diff==='pro'?1.4:1,t=keyMs(k,ri(6,16)),dests=[...new Set(O.routes.map(r=>r.t))];O.comp=O.comp||{};
 if(R()<.1*neg){const v=+(1.15+R()*.2).toFixed(2);evPush({k:'fuel',val:v,from:t,to:t+ri(3,6)*DAY,txt:`Kraftstoff wird teurer: +${Math.round((v-1)*100)} % für ein paar Tage.`})}
 else if(R()<.08){const v=+(.8+R()*.1).toFixed(2);evPush({k:'fuel',val:v,from:t,to:t+ri(3,6)*DAY,txt:`Kraftstoff wird günstiger: −${Math.round((1-v)*100)} % für ein paar Tage.`})}
 const ccs=[...new Set([O.hub,...dests].map(i=>i.slice(0,2)).filter(c=>CNTRY[c]))];if(ccs.length&&R()<.06*neg){const cc=pick(ccs),f=keyMs(k,0);evPush({k:'strike',cc,from:f,to:f+DAY,txt:`Fluglotsenstreik in ${CNTRY[cc]} am ${fDay(k)}: viele Flüge dorthin fallen aus.`})}
 if(dests.length&&R()<.1*neg){const ap=pick([O.hub,...dests]);evPush({k:'wx',ap,from:t,to:t+ri(8,14)*HR,txt:`Unwetter in ${A[ap].c}: Verspätungen und einzelne Ausfälle.`})}
 const rdy=O.fleet.filter(f=>!f.mx&&f.from<=t);if(rdy.length&&R()<.05*neg){const f=pick(rdy),a=fAc(f),c=ri(4,20)*10000*(grpOf(a)==='W'?3:1);O.money-=c;led(monthKey(t)).cost.mx+=c;evPush({k:'aog',fid:f.id,from:t,to:t+ri(12,30)*HR,txt:`${f.reg} bleibt mit technischem Defekt am Boden (AOG), Reparatur ${eur(c)}.`})}
 if(dests.length&&R()<.12){const ap=pick(dests);evPush({k:'dem',ap,from:t,to:t+3*DAY,txt:`Großveranstaltung in ${A[ap].c}: drei Tage lang deutlich mehr Nachfrage.`})}
 if(dests.length&&R()<.06*neg){const free=dests.filter(d=>!O.comp[d]);if(free.length){const ap=pick(free),s=+(O.diff==='pro'?.3+R()*.15:.18+R()*.15).toFixed(2);O.comp[ap]={n:pick(RIVAL),s,since:t};feed(t,`Konkurrenz: ${O.comp[ap].n} fliegt jetzt auch nach ${A[ap].c}. Etwa ${Math.round(s*100)} % weniger Nachfrage dort.`)}}
 for(const ap in O.comp){const r=O.routes.filter(q=>q.t===ap),lo=r.some(q=>q.tier==='lo'),p=(.012+(lo?.02:0)+(O.rep>70?.015:0)+(!r.length?.2:0));if(R()<p){feed(t,`${O.comp[ap].n} zieht sich von der Strecke nach ${A[ap].c} zurück.`);delete O.comp[ap]}}
 if(R()<.18)genDeal(k);
 const cut=now()-2*DAY;O.events=(O.events||[]).filter(e=>e.to>cut);O.deals=(O.deals||[]).filter(d=>d.exp>now())}
function genDeal(k){const rdy=O.fleet.filter(f=>fAc(f)&&!f.mx);if(!rdy.length)return;const f=pick(rdy),a=fAc(f),fr=isFr(a),hub=A[O.hub];
 const c=APL.filter(x=>x.i!==hub.i&&x.sz>=2&&x.rwy>=a.rwy&&dist(hub,x)<=a.range*.9&&dist(hub,x)>=200);if(!c.length)return;const t=pick(c),d=Math.round(dist(hub,t)),bm=bmFT(hub.i,t.i,a.kt);
 const dep=keyMs(addDays(k,2),ri(8,14),0),cap=fr?plOf(a):seatsOf(a),rev=Math.round((fr?cap*.9*(.4+d*.00045):cap*.95*(45+d*.14))*1.6*2/1000)*1000;
 O.deals=O.deals||[];O.deals.push({id:nid('D'),title:pick(DEALS[fr?'cargo':'pax']),t:t.i,fid:f.id,d,bm,dep,rev,exp:dep-24*HR});feed(now(),`Neue Anfrage: ${O.deals[O.deals.length-1].title} nach ${t.c} am ${fT(dep)}.`)}
function oDeal(id,yes){const dl=(O.deals||[]).find(x=>x.id===id);if(!dl)return;O.deals=O.deals.filter(x=>x!==dl);if(!yes){saveAll();render();return}
 const f=fItem(dl.fid);if(!f||!fAc(f))return toast('Das Flugzeug ist nicht mehr in der Flotte.');const a=fAc(f),tu=TURNO[grpOf(a)]*MIN,o={id:`DL|${dl.id}|o`,rid:null,f:O.hub,t:dl.t,dep:dl.dep,arr:dl.dep+dl.bm*MIN,bm:dl.bm,d:dl.d,fid:dl.fid,fn:String(ri(800,899)),deal:{rev:dl.rev/2,title:dl.title}};
 const r=Object.assign({},o,{id:`DL|${dl.id}|r`,f:dl.t,t:O.hub,dep:o.arr+tu+60*MIN,arr:o.arr+tu+60*MIN+dl.bm*MIN,fn:String(+o.fn+1)});O.extra=(O.extra||[]).concat([o,r]);feedU(`Auftrag angenommen: ${dl.title} nach ${A[dl.t].c}, ${eur(dl.rev)}.`);saveAll();render();toast('Auftrag angenommen. Die Flüge stehen im Flugplan.')}
function vEvents(){const t=now(),ev=(O.events||[]).filter(e=>evOn(e,t)||e.from>t),dl=O.deals||[],comp=Object.entries(O.comp||{});if(!ev.length&&!dl.length&&!comp.length)return'';
 return `<h2 style="margin-top:24px">Ereignisse & Anfragen</h2>${dl.map(d=>`<div class="pair"><div class="oh"><span class="bd b-tour">Anfrage</span><b>${esc(d.title)}</b></div><p class="small" style="margin:6px 0">${O.hub} ⇄ ${d.t} (${esc(A[d.t].c)}) am ${fT(d.dep)} mit ${esc((fItem(d.fid)||{}).reg||'')} · Erlös ${eur(d.rev)} · Antwort bis ${fT(d.exp)}</p><div class="btns" style="margin:0"><button class="pri" data-a="odeal" data-id="${d.id}|1">Annehmen</button><button data-a="odeal" data-id="${d.id}|0">Ablehnen</button></div></div>`).join('')}
 ${ev.length?`<ul class="feed">${ev.map(e=>`<li><b>${e.from>t?'ab '+fT(e.from):'bis '+fT(e.to)}</b> ${esc(e.txt)}</li>`).join('')}</ul>`:''}
 ${comp.length?`<p class="small">Konkurrenz: ${comp.map(([ap,c])=>`${esc(c.n)} nach ${esc(A[ap].c)} (−${Math.round(c.s*100)} %)`).join(', ')}. Günstige Preise und guter Ruf vertreiben sie schneller.</p>`:''}`}
