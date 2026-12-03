/* Left Seat – KI-Airlines: 24 ausgedachte Airlines aus der Logo-Galerie (L01–L24).
   Sie fliegen nach festen Regeln (Basen + Netz), lassen sich im Reiseplaner buchen und
   im Airlines-Tab ansehen. Mitflug-Abkommen bzw. Fracht-Kooperation (O.kiAg) gelten für die ganze Airline. */

const KTY={
 N:{n:'Netzwerk-Airline',deps:[6.5,9,12.5,16,19.5],lh:[10.5,21.75],max:7500,kt:450,base:70,km:.11,skip:.3,rep:35},
 L:{n:'Billigflieger',deps:[6.25,13.5,21],max:2200,kt:430,base:25,km:.065,skip:.35,rep:20},
 R:{n:'Regional-Airline',deps:[6.75,11,15.5,19],max:900,kt:290,base:55,km:.16,skip:.25,rep:20},
 F:{n:'Ferienflieger',deps:[7,14.5],lh:[11],max:5500,kt:450,base:60,km:.09,skip:.4,rep:25},
 P:{n:'Premium-Airline',deps:[9,18.5],lh:[13.5,22.5],max:9000,kt:480,base:180,km:.2,skip:.2,rep:60},
 C:{n:'Frachtairline',deps:[1.5,4,22.5],lh:[2.5,23.25],max:7500,kt:460,skip:.35,rep:30}};

/* c = Logo, n = Name, i = ICAO, cs = Rufzeichen, ty = Art, b = Basen (erste = Heimat), fl = Flotte, d = Kurztext */
const KIA=[
 {c:'L01',n:'Halcyon Airways',i:'HLY',cs:'HALCYON',ty:'N',b:['EDDM','EDDF'],fl:[['A320neo',38],['A321neo',22],['A350-900',14],['787-9',9]],d:'Klassische Netzwerk-Airline aus Bayern mit dichtem Europa-Netz und Langstrecke ab München.'},
 {c:'L02',n:'Wayfinder Cargo',i:'WFC',cs:'WAYFINDER',ty:'C',b:['EBLG'],fl:[['747-8F',6],['777F',8],['767-300F',10]],d:'Frachtairline aus Lüttich. Onlinehandel, Express und viel Nachtverkehr durch ganz Europa.'},
 {c:'L03',n:'Bluesail',i:'BSL',cs:'SAILOR',ty:'L',b:['LEBL','LEMD'],fl:[['A320',34],['A321neo',18]],d:'Spanischer Billigflieger. Sonne, Strand und Städtetrips – ohne Schnickschnack.'},
 {c:'L04',n:'Padma Airways',i:'PDM',cs:'PADMA',ty:'N',b:['VIDP','VABB'],fl:[['A320neo',46],['A321neo',20],['787-8',12],['777-300ER',8]],d:'Indiens Lotus der Lüfte: großes Inlandsnetz und Langstrecke nach Europa und Asien.'},
 {c:'L05',n:'Orbis Air Freight',i:'ORF',cs:'ORBIS',ty:'C',b:['OMDB'],fl:[['777F',12],['A330-200F',6]],d:'Fracht-Drehkreuz Dubai: Umschlag zwischen Asien, Afrika und Europa rund um die Uhr.'},
 {c:'L06',n:'Savanna Airways',i:'SVN',cs:'SAVANNA',ty:'N',b:['HKJK','FAOR'],fl:[['Dash 8-400',14],['E190',10],['737-800',16],['787-8',4]],d:'Afrikanische Airline mit Basen in Nairobi und Johannesburg – fliegt auch kleine Lodges im Busch an.'},
 {c:'L07',n:'Meridian Airways',i:'MRD',cs:'MERIDIAN',ty:'N',b:['EGLL'],fl:[['A320',40],['A321neo',16],['777-300ER',18],['A350-1000',10]],d:'Britische Netzwerk-Airline ab Heathrow mit starkem Transatlantik-Programm.'},
 {c:'L08',n:'Zephyr Air',i:'ZPH',cs:'ZEPHYR',ty:'L',b:['EGKK','EHAM'],fl:[['737-8',42],['737-800',20]],d:'Der günstige Rückenwind: Billigflieger ab Gatwick und Amsterdam quer durch Europa.'},
 {c:'L09',n:'Ursa Nordic',i:'URS',cs:'URSA',ty:'R',b:['ENGM','ENTC'],fl:[['ATR 72-600',18],['Dash 8-400',8],['E195-E2',6]],d:'Regionalflüge im hohen Norden – Fjorde, Inseln und Polarnacht.'},
 {c:'L10',n:'Hibiscus Air',i:'HBS',cs:'HIBISCUS',ty:'F',b:['PHNL','LTAI'],fl:[['A321neo',12],['A330-300',6]],d:'Ferienflieger mit Insel-Gefühl: Hawaii und das türkische Mittelmeer.'},
 {c:'L11',n:'Sonnalp Air',i:'SNA',cs:'SONNALP',ty:'R',b:['LOWI','LOWW'],fl:[['Dash 8-400',9],['E195',6]],d:'Alpen-Regionalflieger. Steile Anflüge nach Innsbruck und Bozen sind Alltag.'},
 {c:'L12',n:'Aurelia',i:'AUR',cs:'AURELIA',ty:'P',b:['LSZH'],fl:[['A220-300',10],['A350-1000',8],['787-10',6]],d:'Premium-Airline aus Zürich. Kleine Kabinen, viel Platz, eigener Lounge-Service.'},
 {c:'L13',n:'Globalis Cargo',i:'GLX',cs:'GLOBALIS',ty:'C',b:['KMEM','KMIA'],fl:[['777F',14],['767-300F',22],['A300-600F',9]],d:'Amerikanische Frachtairline: Express-Drehkreuz Memphis, Frischware über Miami.'},
 {c:'L14',n:'Kestrel Cargo',i:'KSC',cs:'KESTREL',ty:'C',b:['EDDP'],fl:[['A330-200F',5],['757-200F',8],['ATR 72F',6]],d:'Nachtfracht ab Leipzig – Pakete abends rein, morgens beim Kunden.'},
 {c:'L15',n:'Cordillera Airlines',i:'CDL',cs:'CORDILLERA',ty:'N',b:['SCEL','SKBO'],fl:[['A320neo',30],['787-9',10]],d:'Südamerikas Andenflieger zwischen Santiago, Bogotá und dem Rest des Kontinents.'},
 {c:'L16',n:'Sonnenflug',i:'SNF',cs:'SUNFLIGHT',ty:'F',b:['EDDL','EDDH'],fl:[['737-800',18],['A321neo',8],['A330-200',4]],d:'Deutscher Ferienflieger: Kanaren, Mittelmeer und im Winter Karibik.'},
 {c:'L17',n:'Leonis Royal',i:'LNR',cs:'LEONIS',ty:'P',b:['WSSS'],fl:[['A350-900',16],['777-300ER',10],['A380',4]],d:'Königliche Premium-Airline aus Singapur. Langstrecke mit Stil.'},
 {c:'L18',n:'Hinode Air',i:'HNO',cs:'HINODE',ty:'N',b:['RJTT','RJBB'],fl:[['737-800',30],['787-8',16],['777-300ER',8]],d:'Japanische Netzwerk-Airline – pünktlich auf die Sekunde, Shinkansen-Niveau.'},
 {c:'L19',n:'Northlight',i:'NLT',cs:'NORTHLIGHT',ty:'R',b:['BIKF','BIRK'],fl:[['Dash 8-200',6],['757-200',5]],d:'Island-Airline unter dem Polarlicht: Inselhüpfer und Brücke nach Europa.'},
 {c:'L20',n:'Heron Connect',i:'HRN',cs:'HERON',ty:'R',b:['EIDW','EGCC'],fl:[['ATR 72-600',16],['E190',6]],d:'Zubringer zwischen Irland, Großbritannien und dem Kontinent.'},
 {c:'L21',n:'Colibri',i:'CLB',cs:'COLIBRI',ty:'L',b:['MMMX','MMUN'],fl:[['A320neo',28],['A321neo',14]],d:'Mexikanischer Billigflieger – klein, flink und überall in Mittelamerika.'},
 {c:'L22',n:'Ionia Airways',i:'ION',cs:'IONIA',ty:'N',b:['LGAV'],fl:[['A320',22],['ATR 72-600',12],['A330-200',3]],d:'Griechische Airline: Inseln im Sommer, Europa das ganze Jahr.'},
 {c:'L23',n:'Lotus Air Cargo',i:'LTC',cs:'LOTUS CARGO',ty:'C',b:['VHHH','ZSPD'],fl:[['747-400F',8],['777F',10]],d:'Fracht aus dem Perlflussdelta: Elektronik und Onlinehandel in die ganze Welt.'},
 {c:'L24',n:'Borealis Cargo',i:'BRC',cs:'BOREALIS',ty:'C',b:['PANC'],fl:[['747-8F',5],['747-400F',6]],d:'Tankstopp und Drehkreuz Anchorage – die Brücke zwischen Asien und Amerika.'}].filter(al=>al.b.every(b=>A[b]));

const kiBy=c=>KIA.find(al=>al.c===c);
const kiT=al=>KTY[al.ty];
const kiCargo=al=>al.ty==='C';
/* Logo vergeben (eigene Airline oder Mitspieler mit Galerie-Logo) → diese KI-Airline ruht */
function kiTaken(){const s=new Set();if(O&&/^L\d{2}$/.test(O.logoId||''))s.add(O.logoId);if(typeof SOC!=='undefined')for(const d of SOC.dirs||[])if(/^L\d{2}$/.test(d.logo||''))s.add(d.logo);return s}
function kiList(){const t=kiTaken();return KIA.filter(al=>!t.has(al.c))}

/* ---------- Netz ---------- */
function kiSpoke(al,b,o){if(b===o||!A[b]||!A[o])return false;const T=kiT(al),d=dist(A[b],A[o]);if(d<60||d>T.max)return false;
 const s=A[o].sz||1,tg=A[o].tags||[],fun=tg.includes('resort')||tg.includes('island'),cg=tg.includes('cargo');
 if(al.b.includes(o))return true;
 if(d>1500&&!(s>=3||(al.ty==='F'&&fun&&s>=2)||(al.ty==='C'&&cg)))return false;
 if(d>3000&&al.ty==='N'&&!(s>=4||tg.includes('hub')||fun))return false;
 const p=al.ty==='N'?[.25,.55,.9,1][s-1]:al.ty==='R'?[.7,.85,1,1][s-1]:al.ty==='L'?[0,.5,.8,.9][s-1]:al.ty==='F'?(fun?.85:s>=3?.25:.05):al.ty==='P'?(s>=4?.9:s>=3?.45:0):(cg?1:s>=4?.6:s>=3?.4:s===2?.12:0);
 return hsh(al.c+o)<p}
/* Zubringer: Plätze ohne jeden Linienflug bekommt die nächste passende Basis */
const KFEED={};
function kiFeed(i){if(i in KFEED)return KFEED[i];let r=null;const any=KIA.some(al=>!kiCargo(al)&&al.b.some(b=>kiSpoke(al,b,i)));
 if(!any){let bd=1e9;for(const al of KIA){if(kiCargo(al)||al.ty==='P')continue;for(const b of al.b){const d=dist(A[b],A[i]);if(d<bd&&d<=Math.min(kiT(al).max,1600)){bd=d;r={c:al.c,b}}}}}
 return KFEED[i]=r}
function kiServes(al,f,t){if(f===t||!A[f]||!A[t])return false;
 if(al.b.includes(f)&&kiSpoke(al,f,t))return true;if(al.b.includes(t)&&kiSpoke(al,t,f))return true;
 if(al.ty==='L'){const cc=apCC(al.b[0]),d=dist(A[f],A[t]),home=x=>apCC(x)===cc||al.b.some(b=>dist(A[b],A[x])<=450);if((A[f].sz||1)>=2&&(A[t].sz||1)>=2&&d>=150&&d<=kiT(al).max&&(home(f)||home(t))&&apCC(f)!==apCC(t)&&hsh(al.c+[f,t].sort().join(''))<.2)return true}
 if(!kiCargo(al)){const a=kiFeed(f),b=kiFeed(t);if(a&&a.c===al.c&&a.b===t)return true;if(b&&b.c===al.c&&b.b===f)return true}
 return false}
const KNET={};
function kiNet(al){if(KNET[al.c])return KNET[al.c];const S=new Set();for(const x of APL)if(!al.b.includes(x.i)&&al.b.some(b=>kiServes(al,b,x.i)))S.add(x.i);for(const b of al.b)if(al.b.some(c=>c!==b&&kiServes(al,c,b)))S.add(b);return KNET[al.c]=[...S]}
/* Flüge einer KI-Airline zwischen f und t an Tag k */
function kiLegs(al,f,t,k){if(!kiServes(al,f,t))return[];const T=kiT(al),d=dist(A[f],A[t]),long=d>2500&&T.lh,deps=long?T.lh:T.deps,out=[];
 if(al.ty==='F'&&hsh(al.c+f+t+k)>.55)return[];
 const bm=bmFT(f,t,T.kt)+10,n0=100+Math.floor(hsh(al.c+[f,t].sort().join(''))*440)*2,num=j=>al.i+' '+(n0+(f<t?0:1)+j*1000);
 deps.forEach((h,j)=>{if(j&&hsh(al.c+f+t+k+j)<T.skip)return;const dep=keyMs(k,Math.floor(h),Math.round(h%1*60))+Math.round(hsh(f+t+j+al.c)*6)*5*MIN;
  out.push({kind:'ext',al:al.c,car:al.n,fn:num(j),f,t,dep,arr:dep+bm*MIN,km:d*NM_KM,cg:kiCargo(al)?1:0})});return out}

/* ---------- Abkommen ---------- */
const kiAg=()=>O.kiAg||(O.kiAg={});
const kiAgOn=c=>{const g=kiAg()[c];return!!g&&g.until>now()};
/* Fracht-Kooperation: Ladung als Unterauftrag auf Zielen im Netz des Partners */
function kiKoopF(f,t){for(const al of KIA){if(!kiCargo(al)||!kiAgOn(al.c))continue;const N=kiNet(al);if(al.b.includes(f)||al.b.includes(t)||N.includes(f)||N.includes(t))return 1.12}return 1}
/* Flugpreis (Abkommen: Mitarbeitertarif −50 %) */
function kiPrice(x){const al=kiBy(x.al);if(!al||kiCargo(al))return 0;const T=kiT(al);return Math.round((T.base+T.km*x.km)*priceF(x.dep)*(kiAgOn(al.c)?.5:1)/5)*5}
/* buchbare Airlines im Reiseplaner: alle Passagier-Airlines, Frachter nur mit Kooperation (Jumpseat) */
const kiBookable=()=>kiList().filter(al=>!kiCargo(al)||kiAgOn(al.c));
function kiLegsAny(f,t,k,tmin){const out=[];for(const al of kiBookable())for(const x of kiLegs(al,f,t,k))if(x.dep>=tmin)out.push(x);return out}
/* Umsteigepunkte: Basen der Airlines, die den Ort anfliegen */
function kiVia(i){const S=new Set();for(const al of kiBookable())if(al.b.includes(i)||al.b.some(b=>kiServes(al,b,i)))al.b.forEach(b=>S.add(b));const fd=kiFeed(i);if(fd)S.add(fd.b);S.delete(i);return[...S]}
function kiTrips(f,to,k,t0,t1){const R=[],firstLeg=(a,b,tmin)=>{for(const n of[0,1,2]){const L=kiLegsAny(a,b,addDays(k,n),tmin).sort((p,q)=>p.arr-q.arr);if(L.length)return L[0]}return null},
  price=L=>Math.round(L.reduce((s,x)=>s+kiPrice(x),0)*(L.length>1?.85:1)/5)*5;
 for(const x of kiLegsAny(f,to,k,t0))R.push({legs:[x],price:kiPrice(x)});
 const S1=kiVia(f),E1=kiVia(to),paths=[];for(const X of new Set([...S1,...E1]))if(X!==to)paths.push([f,X,to]);
 for(const X of S1)for(const Y of E1)if(X!==Y&&X!==to&&Y!==f)paths.push([f,X,Y,to]);
 const seen=new Set();for(const p of paths.slice(0,60)){let L=[],tmin=t0,ok=true;for(let j=0;j<p.length-1;j++){const c=firstLeg(p[j],p[j+1],tmin);if(!c){ok=false;break}L.push(c);tmin=c.arr+75*MIN}
  if(!ok||L[0].dep>=t1)continue;const sig=L.map(x=>x.fn+x.dep).join();if(seen.has(sig))continue;seen.add(sig);R.push({legs:L,price:price(L)})}
 return R.sort((p,q)=>p.legs[p.legs.length-1].arr-q.legs[q.legs.length-1].arr).slice(0,10)}

/* ---------- Oberfläche ---------- */
const kiImg=(al,cls)=>`<img class="${cls||'dlogo'}" src="${logoSrc(al.c)}" alt="">`;
const kiFleetN=al=>al.fl.reduce((s,q)=>s+q[1],0);
function kiCard(al){const H=A[al.b[0]];return `<button class="dcard" data-a="socview" data-id="ki:${al.c}">${kiImg(al)}<span><b>${esc(al.n)}</b> <span class="small">${al.i}</span> <span class="kib">KI-Airline</span><br><span class="small">${apFlag(al.b[0])} ${esc(H.c)} · ${kiT(al).n} · ${kiFleetN(al)} Flugzeuge · ${kiNet(al).length} Ziele${kiAgOn(al.c)?' · <span class="pos">'+(kiCargo(al)?'Kooperation':'Abkommen')+'</span>':''}</span></span></button>`}
function kiSection(F){F=F||{};const L=kiList().filter(al=>!F.land||al.b.some(b=>apCC(b)===F.land));
 return `<h2 style="margin-top:28px">KI-Airlines</h2><p class="small" style="margin-top:-6px">Sie fliegen in der Welt von Left Seat mit. Buchbar im Reiseplaner, Abkommen bringen Mitarbeitertarife oder Fracht als Unterauftrag.</p>
 ${L.length?`<div class="dgrid">${L.map(kiCard).join('')}</div>`:'<p class="empty">Keine KI-Airline mit Basis in diesem Land.</p>'}`}
function kiDeps(al,here){const t=now(),k0=dayKey(t),out=[];const dests=al.b.includes(here)?kiNet(al):al.b.filter(b=>kiServes(al,here,b));
 for(const to of dests)for(const k of[k0,addDays(k0,1)])for(const x of kiLegs(al,here,to,k))if(x.dep>t+30*MIN&&x.dep<t+30*HR)out.push(x);return out.sort((p,q)=>p.dep-q.dep).slice(0,10)}
function kiProfile(c){const al=kiBy(c);if(!al){SOC.view=null;return oSocial()}const T=kiT(al),H=A[al.b[0]],N=kiNet(al),here=myLoc(),D=kiDeps(al,here),on=kiAgOn(c),g=kiAg()[c],need=T.rep,cg=kiCargo(al);
 mapQueue({key:'ki-'+c,routes:al.b.flatMap(b=>N.filter(x=>A[x]&&kiServes(al,b,x)).slice(0,140).map(x=>({a:A[b],b:A[x]}))),marks:[...al.b.map(b=>({a:A[b],cls:'here',label:b+' · '+A[b].c,bold:1})),...N.slice(0,60).filter(x=>A[x]).map(x=>({a:A[x],label:x}))]});
 return `<p><button data-a="socback">← Alle Airlines</button></p><section class="card"><div class="sugh">${kiImg(al,'dlogo l')}<div><h2 style="margin:0">${esc(al.n)} <span class="small">${al.i} · „${esc(al.cs)}“</span> <span class="kib">KI-Airline</span></h2>
 <span class="small">${T.n} · ${al.b.map(b=>apFlag(b)+' '+esc(A[b].c)+' ('+b+')').join(' · ')}</span></div></div>
 <p style="margin:12px 0">${esc(al.d)}</p>
 <dl class="kv"><dt>Flotte</dt><dd>${al.fl.map(q=>`${q[1]}× ${esc(q[0])}`).join(' · ')}</dd><dt>Ziele</dt><dd>${N.length}${cg?' · Fracht, keine Passagiere':''}</dd>
 <dt>${cg?'Fracht-Kooperation':'Mitflug-Abkommen'}</dt><dd>${on?`<span class="pos">aktiv bis ${fDay(dayKey(g.until))}</span>`:`möglich ab Ruf ${need}${(O.rep||0)<need?` <span class="small">(ihr habt ${Math.round(O.rep||0)})</span>`:''}`}</dd></dl>
 <p class="small">${cg?'Kooperation: Auf Zielen im Netz von '+esc(al.n)+' bekommt ihr Ladung als Unterauftrag (+12 % Fracht auf euren Frachtflügen), und ihr dürft auf ihren Frachtern im Jumpseat mitfliegen.':'Abkommen: Mitarbeitertarif −50 % auf alle Tickets von '+esc(al.n)+' für eure Crews.'}</p>
 <div class="btns" style="margin-top:10px">${on?`<button data-a="kiagend" data-id="${c}">${cg?'Kooperation':'Abkommen'} beenden</button>`:`<button class="pri" data-a="kiag" data-id="${c}"${(O.rep||0)>=need&&oc('company')?'':' disabled'}>${cg?'Fracht-Kooperation':'Mitflug-Abkommen'} schließen (6 Monate)</button>`}</div></section>
 <section class="card"><h3>Nächste Abflüge ab ${esc(A[here].c)} (${here})</h3>${D.length?`<div class="scroll"><table class="stack"><thead><tr><th>Flug</th><th>Nach</th><th class="num">Abflug</th><th class="num">Preis</th><th></th></tr></thead><tbody>${D.map(x=>`<tr><td><b>${esc(x.fn)}</b></td><td>${apFlag(x.t)} ${esc(A[x.t].c)} <span class="small">${x.t}</span></td><td class="num">${fT(x.dep)}</td><td class="num">${cg?(on?'Jumpseat':'–'):eur(kiPrice(x))}</td><td>${!cg||on?`<button data-a="kitrip" data-id="${x.t}|${dayKey(x.dep)}">Reise planen</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:`<p class="small">${esc(al.n)} fliegt nicht ab ${esc(A[here].c)}. Nächste Basis: ${al.b.map(b=>esc(A[b].c)).join(', ')}.</p>`}</section>${mapHTML()}`}
function kiAct(a,id){switch(a){
 case'kiag':{const al=kiBy(id);if(!al||!needP('company'))return true;if((O.rep||0)<kiT(al).rep)return toast(`${al.n} möchte erst ab Ruf ${kiT(al).rep}.`),true;kiAg()[id]={at:now(),until:now()+182*DAY};feedU(`${kiCargo(al)?'Fracht-Kooperation':'Mitflug-Abkommen'} mit ${al.n} geschlossen (6 Monate).`);saveAll();render();toast(kiCargo(al)?'Kooperation aktiv.':'Abkommen aktiv.');return true}
 case'kiagend':{const al=kiBy(id);if(!armB('Wirklich beenden?'))return true;delete kiAg()[id];feedU(`Abkommen mit ${al?al.n:id} beendet.`);saveAll();render();return true}
 case'kitrip':{const[t,k]=id.split('|');TRV.to=t;TRV.k=k;TRV.opts=null;SOC.view=null;O.tab='flight';saveAll();render();scrollTo(0,0);return true}}
 return false}
/* abgelaufene Abkommen melden */
function kiTick(){const G=kiAg(),t=now();let ch=false;for(const c in G)if(G[c].until<=t){const al=kiBy(c);feedU(`Abkommen mit ${al?al.n:c} ist ausgelaufen. Im Airlines-Tab verlängern.`);delete G[c];ch=true}return ch}
