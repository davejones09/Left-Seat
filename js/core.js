/* Left Seat – Kern: Hilfsfunktionen, Echtzeit, Speicher, Weltkarte, gemeinsame Bausteine */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rad=d=>d*Math.PI/180,ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pad=n=>String(n).padStart(2,'0');
const eur=n=>Math.round(n).toLocaleString('de-DE')+' €',kg=n=>Math.round(n).toLocaleString('de-DE')+' kg';
const hm=m=>{m=Math.max(0,Math.round(m));return Math.floor(m/60)+':'+pad(m%60)},dur=m=>hm(m)+' h';
const MIN=6e4,HR=36e5,DAY=864e5,TZ='Europe/Berlin';
const now=()=>Date.now();
const r5=ms=>Math.ceil(ms/(5*MIN))*5*MIN;
function dist(a,b){const p1=rad(a.lat),p2=rad(b.lat),h=Math.sin((p2-p1)/2)**2+Math.cos(p1)*Math.cos(p2)*Math.sin(rad(b.lon-a.lon)/2)**2;return 2*3440.065*Math.asin(Math.sqrt(h))}
function wpick(arr,w){if(!arr.length)return null;const ws=arr.map(w),t=ws.reduce((x,y)=>x+y,0);let r=Math.random()*t;for(let i=0;i<arr.length;i++){r-=ws[i];if(r<=0)return arr[i]}return arr[arr.length-1]}
const amer=a=>a.lon<-30;
/* Blockzeit: Umweg über Luftstraßen (+5 % und 30 nm für SID/STAR), Rollzeit 22 min, Wind (westwärts +5 %, ostwärts −3 %) */
/* Wind wirkt nur anteilig nach Ost-West-Anteil der Strecke */
const windF=(a,b)=>{if(!a||!b)return 1;let dl=b.lon-a.lon;if(dl>180)dl-=360;if(dl<-180)dl+=360;const dx=dl*Math.cos((a.lat+b.lat)/2*Math.PI/180),dy=b.lat-a.lat,h=Math.hypot(dx,dy);if(h<.1)return 1;const ew=clamp((Math.abs(dx)/h-.5)/.5,0,1);return 1+(dx<0?.05:-.03)*ew};
const blockMin=(d,kt,wf=1)=>{const f=Math.min(1,Math.max(0,(d-1500)/2500));return Math.round((d*(1.05-.02*f)+30)/(kt*(.87+.08*f))*60*wf+22+(d<500?5:0))};
/* Kurs in Grad (0–360) */
const brg=(a,b)=>{const r=Math.PI/180,y=Math.sin((b.lon-a.lon)*r)*Math.cos(b.lat*r),x=Math.cos(a.lat*r)*Math.sin(b.lat*r)-Math.sin(a.lat*r)*Math.cos(b.lat*r)*Math.cos((b.lon-a.lon)*r);return(Math.atan2(y,x)/r+360)%360};
const bmFT=(f,t,kt)=>blockMin(dist(A[f],A[t]),kt,windF(A[f],A[t]));

/* ---------- Echtzeit (deutsche Zeit + UTC) ---------- */
const _fmt=new Intl.DateTimeFormat('en-GB',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',weekday:'short',hourCycle:'h23'});
const WDN={Mon:'Mo',Tue:'Di',Wed:'Mi',Thu:'Do',Fri:'Fr',Sat:'Sa',Sun:'So'};
function lp(ms){const o={};for(const p of _fmt.formatToParts(ms))o[p.type]=p.value;return{y:+o.year,m:+o.month,d:+o.day,h:+o.hour%24,mi:+o.minute,wd:WDN[o.weekday]||o.weekday}}
const tzOff=ms=>{const p=lp(ms);return Date.UTC(p.y,p.m-1,p.d,p.h,p.mi)-Math.floor(ms/MIN)*MIN};
function localMs(y,m,d,h,mi){const g=Date.UTC(y,m-1,d,h,mi);return g-tzOff(g)}
const dayKey=ms=>{const p=lp(ms);return `${p.y}-${pad(p.m)}-${pad(p.d)}`},monthKey=ms=>dayKey(ms).slice(0,7);
const keyMs=(k,h=0,mi=0)=>{const[y,m,d]=k.split('-').map(Number);return localMs(y,m,d,h,mi)};
const addDays=(k,n)=>{const[y,m,d]=k.split('-').map(Number);const t=new Date(Date.UTC(y,m-1,d+n));return `${t.getUTCFullYear()}-${pad(t.getUTCMonth()+1)}-${pad(t.getUTCDate())}`};
const fT=ms=>{const p=lp(ms);return `${p.wd} ${pad(p.d)}.${pad(p.m)}. ${pad(p.h)}:${pad(p.mi)}`};
const fH=ms=>{const p=lp(ms);return `${pad(p.h)}:${pad(p.mi)}`};
const fZ=ms=>{const t=new Date(ms);return `${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}Z`};
const fDay=k=>{const p=lp(keyMs(k,12));return `${p.wd} ${pad(p.d)}.${pad(p.m)}.`};
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const fMonth=k=>MON[+k.slice(5,7)-1]+' '+k.slice(0,4);
/* Vereinfachte EASA-FDP-Grenze: Startzeit und Anzahl Sektoren */
function maxFDP(startMs,sectors,cap){const h=lp(startMs).h;let b=h>=6&&h<14?13:h>=14&&h<18?12:11;b=Math.max(9,b-.5*Math.max(0,sectors-2));if(cap)b=Math.min(b,cap);return b*HR}

/* ---------- Speicher ---------- */
const K={jet:'leftseat-jet',air:'leftseat-air',own:'leftseat-own',sh:'leftseat-shared'};
function ld(k){try{const j=localStorage.getItem(k);return j?JSON.parse(j):null}catch(e){return null}}
function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
let SH=ld(K.sh)||{mode:null,my:[],wsEdit:null};SH.my=SH.my||[];
let J=ld(K.jet),AL=ld(K.air),O=ld(K.own);
let LASTSAVE=0;
/* Cloud-Spielstand (Claude-Version und Web-Version mit Konto), Logik in mp.js */
const CS={ready:false,loaded:false,timer:null,last:'',at:0,err:false};
const savedTxt=()=>LASTSAVE?'Gespeichert '+fH(LASTSAVE)+(CS.at?' · Cloud':''):'Speichert automatisch';
function saveAll(){sv(K.sh,SH);if(J)sv(K.jet,J);if(AL)sv(K.air,AL);if(O){sv(K.own,O);if(typeof mpPush==='function'&&O.mpAid)mpPush()}LASTSAVE=now();if(CS.ready)sv('leftseat-at',LASTSAVE);if(typeof csQueue==='function')csQueue();const e=document.getElementById('saved');if(e)e.textContent=savedTxt()}

let _tt;function toast(m){const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(_tt);_tt=setTimeout(()=>t.classList.remove('on'),4200)}

/* ---------- Flugzeuge (Vorlagen + Werkstatt) ---------- */
const allAc=seg=>[...ACS.map((a,i)=>Object.assign({key:'p'+i},a)).filter(a=>!seg||a.seg===seg),...SH.my.map(a=>Object.assign({key:'m'+a.id},a))];
const getAc=k=>{const a=allAc().find(x=>x.key===k);return a?JSON.parse(JSON.stringify(a)):null};
function genReg(m){const L='ABCDEFGHIJKLMNOPQRSTUVWXYZ';return(m<=5700?'D-I':m<=20000?'D-C':'D-A')+[0,0,0].map(()=>L[ri(0,25)]).join('')}
const acName=a=>(a.mfr?a.mfr+' ':'')+a.n;
const WF=[['n','Name','text'],['mfr','Hersteller','text'],['icao','ICAO-Typcode','text'],['sb','SimBrief-Basismuster','sb'],['range','Reichweite (nm)'],['kt','Reiseflug (kt TAS)'],['mach','Reiseflug (Mach)','dec'],['pax','Max. Passagiere'],['rwy','Mindest-Piste (m)'],['burn','Verbrauch (kg/h)'],['oew','OEW / Leergewicht (kg)'],['mzfw','MZFW (kg)'],['mtow','MTOW (kg)'],['mlw','MLW (kg)'],['fuel','Max. Kraftstoff (kg)'],['ceil','Dienstgipfelhöhe (FL)']];
function wsFields(v){v=v||{n:'',mfr:'',cls:'N',icao:'',sb:'',range:3000,kt:460,mach:.8,pax:150,rwy:2000,burn:2400,oew:42000,mzfw:62000,mtow:78000,mlw:66000,fuel:19000,ceil:410};
 return `<div class="g2"><label>Klasse<select name="w_cls">${Object.keys(CL).map(k=>`<option value="${k}"${k===v.cls?' selected':''}>${CL[k].n}${CL[k].al?' (Airline)':''}</option>`).join('')}</select></label>
 ${WF.map(f=>`<label>${f[1]}<input name="w_${f[0]}" ${f[2]==='text'?`value="${esc(v[f[0]]||'')}"`:f[2]==='sb'?`list="sbt" value="${esc(v.sb||'')}" placeholder="z. B. A20N"`:`type="number" step="${f[2]==='dec'?'0.01':'1'}" min="0" value="${v[f[0]]}"`}></label>`).join('')}</div>
 <datalist id="sbt">${SBT.map(t=>`<option value="${t}">`).join('')}</datalist>`}
function readWs(fd){const a={cls:fd.get('w_cls'),seg:'own'};for(const f of WF){const v=String(fd.get('w_'+f[0])??'').trim();a[f[0]]=f[2]==='text'||f[2]==='sb'?v:+v}
 a.icao=(a.icao||'ZZZZ').toUpperCase();a.sb=(a.sb||a.icao).toUpperCase();
 if(!a.n)return'Bitte gib dem Flugzeug einen Namen.';
 if(['range','kt','mach','pax','rwy','burn','oew','mzfw','mtow','mlw','fuel','ceil'].some(k=>!(a[k]>0)))return'Bitte alle Zahlenwerte größer 0 ausfüllen.';
 if(!(a.oew<a.mzfw&&a.mzfw<=a.mtow&&a.mlw<=a.mtow))return'Gewichte prüfen: OEW < MZFW ≤ MTOW und MLW ≤ MTOW.';return a}
function afRows(a,op){return[['Muster',acName(a)],['ICAO-Typcode',a.icao],['SimBrief-Basismuster',a.sb],['Registrierung',a.reg||'–'],['Betreiber',op],['OEW',kg(a.oew)],['MZFW',kg(a.mzfw)],['MTOW',kg(a.mtow)],['MLW',kg(a.mlw)],['Max. Kraftstoff',kg(a.fuel)],['Max. Passagiere',a.pax],['Dienstgipfelhöhe','FL'+a.ceil],['Reiseflug',`M${(+a.mach).toFixed(2)} / ${a.kt} kt TAS`],['Verbrauch Reiseflug',a.burn+' kg/h'],['Reichweite',a.range.toLocaleString('de-DE')+' nm'],['Mindest-Piste',a.rwy+' m']]}
function afBlock(a,op,id){return `<table><tbody>${afRows(a,op).map(r=>`<tr><td>${r[0]}</td><td class="num">${esc(r[1])}</td></tr>`).join('')}</tbody></table>
 <textarea id="${id}" hidden readonly>${esc(afRows(a,op).map(r=>r[0]+': '+r[1]).join('\n'))}</textarea><div class="btns"><button data-a="copy" data-id="${id}">Daten kopieren</button></div>`}
const SBHOW=sb=>`<p class="small">In SimBrief unter „Airframes“ ein neues Airframe auf Basis von ${esc(sb)} anlegen, diese Werte eintragen und speichern. Trägst du die Airframe-ID hier ein, nutzt jeder Flugplan direkt dein Airframe. So geht's auch mit fiktiven Mustern. Die Gewichte sind Richtwerte, gleich sie mit deinem Add-on ab.</p>`;
function sbLink(p){const d=new Date(p.dep),M=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
 const q={airline:p.airline,fltnum:p.fltnum,type:p.type,orig:p.orig,dest:p.dest,date:pad(d.getUTCDate())+M[d.getUTCMonth()]+String(d.getUTCFullYear()).slice(2),deph:d.getUTCHours(),depm:d.getUTCMinutes(),steh:Math.floor(p.bm/60),stem:p.bm%60,reg:p.reg,pax:p.pax,fl:'FL'+p.fl,cpt:String(p.cpt||'').toUpperCase()};
 if(SH.sbOpt)delete q.fl;q.units='KGS';if(p.kg)q.cargo=(p.kg/1000).toFixed(1);if(p.altn)q.altn=p.altn;return'https://dispatch.simbrief.com/options/custom?'+new URLSearchParams(q).toString()}
/* Reiseflughöhe: Band nach Entfernung, Halbkreisregel (ostwärts ungerade, westwärts gerade), schwer = tiefer, Zufall je Flug */
function cruiseFL(d,ac,f,t,seed=.5,load=0){const c=ac.ceil||410;let lo,hi;if(d<120){lo=150;hi=220}else if(d<250){lo=230;hi=290}else if(d<450){lo=290;hi=350}else if(d<800){lo=330;hi=390}else{lo=c>=450?390:350;hi=c}
 if(load>.85&&d>1500)hi-=20;hi=Math.min(hi,c);lo=Math.min(lo,hi);const east=f&&t&&A[f]&&A[t]?brg(A[f],A[t])<180:true,ok=x=>((x/10)%2===1)===east,lv=[];
 for(let x=lo;x<=hi;x+=10)if(ok(x))lv.push(x);if(!lv.length)lv.push(ok(hi)?hi:hi-10);return lv[Math.min(lv.length-1,Math.floor(seed*lv.length))]}
const sbOptHTML=()=>`<label class="chk small"><input type="checkbox" id="sbopt"${SH.sbOpt?' checked':''}> Flughöhe von SimBrief optimieren lassen (inkl. Step Climbs)</label>`;
const flTxt=fl=>SH.sbOpt?`von SimBrief optimiert (Vorschlag FL${fl})`:'FL'+fl;
function altnFor(t,rwy){const x=APL.filter(a=>a.i!==t.i&&a.rwy>=rwy).map(a=>({a,d:dist(t,a)})).sort((p,q)=>p.d-q.d)[0];return x||null}

/* Werkstatt (geteilt zwischen beiden Karrieren) */
function vWorkshop(activeKeys){const ed=SH.wsEdit!=null?SH.my.find(a=>a.id===SH.wsEdit):null;
 return `<section class="card" style="margin-top:24px"><h3>Flugzeug-Werkstatt</h3><p class="small" style="margin-top:0">Leg eigene Muster an, auch fiktive. Sie stehen danach in beiden Karrieren zur Auswahl.</p>
 ${SH.my.length?`<div class="scroll"><table class="stack"><thead><tr><th>Name</th><th>Typ / SimBrief</th><th>Klasse</th><th class="num">Reichweite</th><th class="num">Pax</th><th>Aktionen</th></tr></thead><tbody>${SH.my.map(a=>`<tr><td><b>${esc(acName(a))}</b></td><td>${esc(a.icao)} / ${esc(a.sb)}</td><td>${CL[a.cls].n}</td><td class="num">${a.range} nm</td><td class="num">${a.pax}</td><td><button data-a="wsedit" data-id="${a.id}">Bearbeiten</button> <button data-a="wsdel" data-id="${a.id}">Löschen</button></td></tr>`).join('')}</tbody></table></div>`:''}
 <form data-f="ws" style="display:grid;gap:14px;margin-top:16px"><h3 style="font-size:20px;margin:0">${ed?'Bearbeiten: '+esc(ed.n):'Neues Flugzeug'}</h3>
 <div class="g2"><label>Werte aus Vorlage übernehmen<select id="tpl"><option value="">Ohne Vorlage</option>${ACS.map((a,i)=>`<option value="${i}">${esc(acName(a))}</option>`).join('')}</select></label></div>
 <div id="wsf">${wsFields(ed)}</div><div class="btns" style="margin:0"><button class="pri">${ed?'Änderungen speichern':'Flugzeug anlegen'}</button>${ed?'<button type="button" data-a="wscancel">Abbrechen</button>':''}</div></form></section>`}
function code(){try{return btoa(unescape(encodeURIComponent(JSON.stringify({SH,J,AL,O}))))}catch(e){return''}}
function fileBox(){return `<div class="btns" style="margin:8px 0 0"><button data-a="expf">Spielstand als Datei sichern</button><button data-a="impf">Datei laden</button><input type="file" id="impfile" accept=".json,application/json" hidden></div><div id="impmsg"></div>`}
let IMP=null;
/* Dateien speichern: über die Download-Freigabe der Umgebung, sonst klassisch */
async function dlSave(name,data,ok,fail){let D=null;try{D=window.claude&&window.claude.use?await window.claude.use('downloads'):null}catch(e){}
 if(D){try{await D.save({filename:name,data});toast(ok);return true}catch(e){const c=e&&e.code;toast(c==='declined'?'Speichern abgebrochen.':c==='rate_limited'?'Gerade läuft schon eine Speicherabfrage. Kurz warten.':c==='host_unavailable'?'Diese App kann keine Dateien speichern. Öffne Left Seat im Browser oder am Computer.':fail);return false}}
 try{const b=data instanceof Blob?data:new Blob([data]),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast(ok);return true}catch(e){toast(fail);return false}}
function expFile(){dlSave(`left-seat-${dayKey(now())}.json`,JSON.stringify({app:'left-seat',at:now(),SH,J,AL,O}),'Spielstand gesichert.','Download nicht möglich. Nimm den Code weiter unten.')}
function impRead(file){const r=new FileReader();r.onload=()=>{let j;try{j=JSON.parse(r.result);if(!j||!j.SH)throw 0}catch(e){IMP=null;$('#impmsg').innerHTML='<p class="small neg">Das ist keine Left-Seat-Datei.</p>';return}IMP=j;
 const has=[j.J&&j.J.ac?'Privatjet':'',j.AL&&j.AL.fleet&&j.AL.fleet.length?'Airline (Angestellter)':'',j.O&&j.O.air&&j.O.air.n?'Airline (Inhaber): '+esc(j.O.air.n):''].filter(Boolean).join(', ')||'keine Karriere';
 $('#impmsg').innerHTML=`<p class="small">Datei${j.at?' vom '+fT(j.at):''} mit: ${has}.<br>Laden ersetzt deinen aktuellen Spielstand in diesem Browser.</p><div class="btns" style="margin:0"><button class="pri" data-a="impgo">Jetzt laden</button></div>`};r.readAsText(file)}
function impGo(){const j=IMP;if(!j)return;SH=j.SH;SH.my=SH.my||[];J=j.J||null;AL=j.AL||null;O=j.O||null;IMP=null;
 if(O&&typeof MPX!=='undefined'){MPX.unsub.forEach(u=>u());MPX.unsub=[];Object.assign(MPX,{aid:null,loaded:false,rev:0,last:''});
  if(O.mpAid&&MPX.web&&!MPX.ok){saveAll();render();scrollTo(0,0);return toast('Spielstand geladen. Melde dich an, damit deine Airline übernommen wird.')}
  if(O.mpAid&&MPX.ok)mpConnect(O.mpAid);else if(!O.mpAid&&MPX.uid)oToMe([MPX.uid],false)}
 saveAll();render();scrollTo(0,0);toast('Spielstand geladen.')}
function vSave(){return `<section class="card" style="margin-top:24px"><h3>Spielstand</h3><p class="small" style="margin-top:0">Alle Karrieren werden in diesem Browser gespeichert. Online-Airlines liegen zusätzlich in der gemeinsamen Datenbank. Für ein anderes Gerät kopierst du den Code und fügst ihn dort ein.</p>
 ${fileBox()}<p class="small">Oder per Code:</p><textarea id="code" readonly>${code()}</textarea><div class="btns" style="margin-top:8px"><button data-a="copy" data-id="code">Code kopieren</button></div>
 <form data-f="imp" style="display:grid;gap:10px;margin-top:18px"><label>Spielstand laden<textarea name="c" placeholder="Code hier einfügen"></textarea></label><div><button>Laden</button></div></form>
 <div class="btns" style="margin-top:24px"><button data-a="reset">Diese Karriere zurücksetzen</button></div></section>`}

/* ---------- Weltkarte (Canvas, Mercator, zoom- und verschiebbar) ---------- */
const MV={};let MQ=null,MP=null,_land=null,_bord=null;
const mx=lon=>rad(lon),my=lat=>Math.log(Math.tan(Math.PI/4+rad(clamp(lat,-85,85))/2));
function prepWorld(){if(_land)return;const conv=arr=>arr.map(r=>{const f=new Float32Array(r.length);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,pl=null;for(let i=0;i<r.length;i+=2){let lo=r[i];if(pl!==null){while(lo-pl>180)lo-=360;while(lo-pl<-180)lo+=360}pl=lo;const x=mx(lo),y=my(r[i+1]);f[i]=x;f[i+1]=y;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return{f,b:[x0,x1,y0,y1]}});
 _land=conv(typeof WORLD_LAND!=='undefined'?WORLD_LAND:[]);_bord=conv(typeof WORLD_BORDERS!=='undefined'?WORLD_BORDERS:[])}
function gcPts(a,b,n=48){const p1=rad(a.lat),l1=rad(a.lon),p2=rad(b.lat),l2=rad(b.lon),d=2*Math.asin(Math.sqrt(Math.sin((p2-p1)/2)**2+Math.cos(p1)*Math.cos(p2)*Math.sin((l2-l1)/2)**2)),o=[];
 if(!d)return[[a.lat,a.lon]];for(let i=0;i<=n;i++){const f=i/n,x1=Math.sin((1-f)*d)/Math.sin(d),x2=Math.sin(f*d)/Math.sin(d),x=x1*Math.cos(p1)*Math.cos(l1)+x2*Math.cos(p2)*Math.cos(l2),y=x1*Math.cos(p1)*Math.sin(l1)+x2*Math.cos(p2)*Math.sin(l2),z=x1*Math.sin(p1)+x2*Math.sin(p2);
 o.push([Math.atan2(z,Math.hypot(x,y))*180/Math.PI,Math.atan2(y,x)*180/Math.PI])}
 for(let i=1;i<o.length;i++){while(o[i][1]-o[i-1][1]>180)o[i][1]-=360;while(o[i][1]-o[i-1][1]<-180)o[i][1]+=360}return o}
const mapHTML=extra=>`<div class="mapbox"><div class="fig"><canvas id="map" role="img" aria-label="Weltkarte mit Strecken"></canvas><div class="mapctl"><button data-a="mz" data-id="1" aria-label="Hineinzoomen">+</button><button data-a="mz" data-id="-1" aria-label="Herauszoomen">−</button><button data-a="mfit" aria-label="Karte einpassen">⤢</button></div>${typeof SH!=='undefined'&&SH.mode==='own'?`<div class="mapk">${[['all','Alle'],['pax','Passagier'],['cargo','Fracht']].map(([k,n])=>`<button data-a="mapk" data-id="${k}"${MAPK===k?' class="on"':''}>${n}</button>`).join('')}</div>${typeof mapFHTML==='function'?mapFHTML():''}`:''}</div>${extra||''}</div>`;
let MAPK='all';
/* Kartenfilter: Flugzeug bzw. Strecke passt zur Auswahl? */
const mapKOk=fr=>MAPK==='all'||(MAPK==='cargo')===!!fr;
function routeKind(r){const S=(O.series||[]).filter(q=>q.rid===r.id&&q.fid).map(q=>fAc(fItem(q.fid))).filter(Boolean);if(!S.length)return null;const c=S.filter(isFr).length;return c===S.length?true:c===0?false:null}
const mapROk=r=>{if(MAPK==='all')return true;const k=routeKind(r);return k===null||mapKOk(k)};
/* data: {key, routes:[{a,b,hi}], marks:[{a,cls,label,bold}], dots:[{a,on}] } */
function mapQueue(data){MQ=data}
function cssCol(v){const p=document.createElement('span');p.style.color=`var(${v})`;document.body.appendChild(p);const c=getComputedStyle(p).color;p.remove();return c}
function mapMount(){const cv=$('#map');if(!cv||!MQ){MQ=null;MP=null;return}prepWorld();const data=MQ;MQ=null;
 const st=MP&&MP.key===data.key&&MV[data.key]?MV[data.key]:null;MP={cv,data,key:data.key,ptr:new Map()};
 data.routes=(data.routes||[]).map(r=>Object.assign(r,{p:gcPts(r.a,r.b)}));
 const box=()=>{const r=cv.getBoundingClientRect();return{W:r.width,H:r.height}};
 const fit=()=>{const {W,H}=box();if(!W)return;const pts=[];data.routes.forEach(r=>r.p.forEach(q=>pts.push(q)));(data.marks||[]).forEach(m=>pts.push([m.a.lat,m.a.lon]));
  if(!pts.length)pts.push([50,10]);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;pts.forEach(([la,lo])=>{const x=mx(lo),y=my(la);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});
  const dx=Math.max(x1-x0,rad(14)),dy=Math.max(y1-y0,rad(8));MP.k=clamp(Math.min(W/(dx*1.3),H/(dy*1.35)),W/(2*Math.PI),9000);MP.cx=(x0+x1)/2;MP.cy=(y0+y1)/2;save()};
 const save=()=>{MV[data.key]={k:MP.k,cx:MP.cx,cy:MP.cy}};MP.fit=()=>{fit();draw()};
 if(st)Object.assign(MP,st);else MP.needFit=1;
 const col={sea:cssCol('--sea'),land:cssCol('--land'),bord:cssCol('--bord'),gr:cssCol('--line'),r0:cssCol('--pet2'),r1:'#ff6b4a',ink:cssCol('--ink'),card:cssCol('--card'),mute:cssCol('--mute')};
 function draw(){const {W,H}=box();if(!W||!H)return;if(MP.needFit){MP.needFit=0;fit()}const dpr=window.devicePixelRatio||1;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
  const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=col.sea;c.fillRect(0,0,W,H);
  const k=MP.k,X=x=>W/2+(x-MP.cx)*k,Y=y=>H/2-(y-MP.cy)*k;const vx0=MP.cx-W/2/k,vx1=MP.cx+W/2/k,vy0=MP.cy-H/2/k,vy1=MP.cy+H/2/k;
  const offs=[-2*Math.PI,0,2*Math.PI].filter(o=>vx1>-Math.PI+o&&vx0<Math.PI+o);
  c.strokeStyle=col.gr;c.lineWidth=1;const span=(vx1-vx0)*180/Math.PI,stp=span>120?30:span>40?10:5;c.beginPath();
  for(let lo=Math.floor(vx0*180/Math.PI/stp)*stp;lo<=vx1*180/Math.PI;lo+=stp){const x=X(rad(lo));c.moveTo(x,0);c.lineTo(x,H)}
  for(let la=-80;la<=80;la+=stp){const y=Y(my(la));if(y>=0&&y<=H){c.moveTo(0,y);c.lineTo(W,y)}}c.stroke();
  const path=(set,close)=>{c.beginPath();for(const o of offs)for(const r of set){if(r.b[1]+o<vx0||r.b[0]+o>vx1||r.b[3]<vy0||r.b[2]>vy1)continue;const f=r.f;c.moveTo(X(f[0]+o),Y(f[1]));for(let i=2;i<f.length;i+=2)c.lineTo(X(f[i]+o),Y(f[i+1]));if(close)c.closePath()}};
  c.fillStyle=col.land;path(_land,1);c.fill('evenodd');c.strokeStyle=col.bord;c.lineWidth=.8;path(_bord,0);c.stroke();
  for(const d of data.dots||[])for(const o of offs){const x=X(mx(d.a.lon)+o),y=Y(my(d.a.lat));if(x<-4||x>W+4||y<-4||y>H+4)continue;c.fillStyle=d.on?col.r0:col.mute;c.globalAlpha=d.on?.8:.35;c.beginPath();c.arc(x,y,2.6,0,7);c.fill()}c.globalAlpha=1;
  const rl=(r)=>{for(const o of offs){c.beginPath();r.p.forEach((q,i)=>{const x=X(mx(q[1])+o),y=Y(my(q[0]));i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()}};
  c.lineCap='round';data.routes.filter(r=>!r.hi).forEach(r=>{c.strokeStyle=col.r0;c.globalAlpha=.55;c.lineWidth=1.8;rl(r)});c.globalAlpha=1;
  data.routes.filter(r=>r.hi).forEach(r=>{c.strokeStyle=col.r1;c.lineWidth=3.4;rl(r)});
  const pl=data.planesFn?data.planesFn():[];MP.hits=[];c.textBaseline='middle';c.font='700 11px Barlow, system-ui, sans-serif';
  for(const p of pl)for(const o of offs){const x=X(mx(p.lon)+o),y=Y(my(p.lat));if(x<-12||x>W+12||y<-12||y>H+12)continue;MP.hits.push({x,y,p});c.save();c.translate(x,y);c.rotate(p.hd*Math.PI/180);if(p.sil&&typeof drawSil==='function'){drawSil(c,p.sil,(p.sc||1)*1.2,p.me?col.r1:col.ink,col.card,p.fr);c.restore()}else{c.fillStyle=p.me?col.r1:col.ink;c.strokeStyle=col.card;c.lineWidth=2;c.lineJoin='round';c.beginPath();
   [[0,-9],[1.6,-3],[9,1.5],[9,3.5],[1.6,1.5],[1.2,6],[3.6,8],[3.6,9.4],[0,8.6],[-3.6,9.4],[-3.6,8],[-1.2,6],[-1.6,1.5],[-9,3.5],[-9,1.5],[-1.6,-3]].forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.stroke();c.fill();c.restore()}
   if(p.label){c.lineWidth=3;c.strokeStyle=col.card;c.strokeText(p.label,x+11,y-9);c.fillStyle=col.ink;c.fillText(p.label,x+11,y-9)}}
  const placed=[];c.font='600 13px Barlow, system-ui, sans-serif';c.textBaseline='middle';
  const marks=(data.marks||[]).slice().sort((a,b)=>(b.bold||0)-(a.bold||0));
  for(const m of marks)for(const o of offs){const x=X(mx(m.a.lon)+o),y=Y(my(m.a.lat));if(x<-10||x>W+10||y<-10||y>H+10)continue;
   c.fillStyle=m.cls==='here'||m.bold?col.r1:col.r0;c.beginPath();c.arc(x,y,m.cls==='here'?6:4.5,0,7);c.fill();
   if(m.cls==='here'){c.strokeStyle=col.r1;c.globalAlpha=.35;c.lineWidth=2;c.beginPath();c.arc(x,y,12,0,7);c.stroke();c.globalAlpha=1}
   if(!m.label)continue;c.font=(m.bold?'700':'600')+' 13px Barlow, system-ui, sans-serif';const w=c.measureText(m.label).width+6,h=18;
   for(const dx of[9,-9-w]){const bx=x+dx,by=y-h/2;if(bx<2||bx+w>W-2||by<2||by+h>H-2)continue;if(placed.some(p=>bx<p[0]+p[2]&&bx+w>p[0]&&by<p[1]+p[3]&&by+h>p[1]))continue;
    placed.push([bx,by,w,h]);c.lineWidth=4;c.strokeStyle=col.card;c.strokeText(m.label,bx+3,y);c.fillStyle=col.ink;c.fillText(m.label,bx+3,y);break}}
 }
 MP.draw=draw;
 const zoomAt=(f,px,py)=>{const {W,H}=box();const k0=MP.k,k1=clamp(k0*f,W/(2*Math.PI),20000);const wx=MP.cx+(px-W/2)/k0,wy=MP.cy-(py-H/2)/k0;MP.k=k1;MP.cx=wx-(px-W/2)/k1;MP.cy=wy+(py-H/2)/k1;MP.cy=clamp(MP.cy,-3,3);save();draw()};
 MP.zoom=f=>{const {W,H}=box();zoomAt(f,W/2,H/2)};
 cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();zoomAt(e.deltaY<0?1.25:.8,e.clientX-r.left,e.clientY-r.top)},{passive:false});
 cv.addEventListener('dblclick',e=>{const r=cv.getBoundingClientRect();zoomAt(1.8,e.clientX-r.left,e.clientY-r.top)});
 let pinch=0;
 cv.addEventListener('pointerdown',e=>{MP.tap=[e.clientX,e.clientY,Date.now()];cv.setPointerCapture(e.pointerId);MP.ptr.set(e.pointerId,[e.clientX,e.clientY]);if(MP.ptr.size===2){const[a,b]=[...MP.ptr.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}});
 cv.addEventListener('pointermove',e=>{if(!MP.ptr.has(e.pointerId))return;const pr=MP.ptr.get(e.pointerId);
  if(MP.ptr.size===1){MP.cx-=(e.clientX-pr[0])/MP.k;MP.cy+=(e.clientY-pr[1])/MP.k;MP.cy=clamp(MP.cy,-3,3);MP.ptr.set(e.pointerId,[e.clientX,e.clientY]);save();draw()}
  else{MP.ptr.set(e.pointerId,[e.clientX,e.clientY]);const[a,b]=[...MP.ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch){const r=cv.getBoundingClientRect();zoomAt(d/pinch,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top)}pinch=d}});
 const up=e=>{const T=MP.tap;MP.ptr.delete(e.pointerId);pinch=0;if(e.type==='pointerup'&&T&&!MP.ptr.size&&Math.hypot(e.clientX-T[0],e.clientY-T[1])<7&&Date.now()-T[2]<500&&typeof window.mapTap==='function'){const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;let best=null,bd=22;for(const h of MP.hits||[]){const d=Math.hypot(h.x-px,h.y-py);if(d<bd){bd=d;best=h}}window.mapTap(best?best.p:null,best?{x:best.x,y:best.y}:null)}MP.tap=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 if(MP.ro)MP.ro.disconnect();MP.ro=new ResizeObserver(()=>draw());MP.ro.observe(cv);draw()}

/* ---------- Kopf & Start ---------- */
function clockHTML(){const t=now();return `${fT(t)} <small>· ${fZ(t)}</small>`}
function tabsHTML(tabs,cur){return `<nav class="tabs"><div class="scroll">${tabs.map(t=>`<button data-a="tab" data-id="${t[0]}" class="${cur===t[0]?'on':''}">${t[1]}</button>`).join('')}</div></nav>`}
let CITYC=null;
function apNm(i){const a=A[i];if(!a)return i;if(!CITYC){CITYC={};for(const x of APL)CITYC[x.c]=(CITYC[x.c]||0)+1}return CITYC[a.c]>1&&a.n&&a.n!==a.c?(a.n.includes(a.c)?a.n:`${a.c} ${a.n}`):a.c}
function repF(v){v=Math.floor((+v||0)*10)/10;return v>=100?'100':v.toFixed(1).replace('.',',')}
function headHTML(o){return `<header class="top${SH.topOpen?' open':''}${o.slim?' slim':''}"><button class="topx" data-a="topx" aria-expanded="${!!SH.topOpen}" aria-label="Details ein- und ausblenden">${SH.topOpen?'▴':'▾'}</button><div class="tin"><div class="who"><div class="op">${o.op}</div><h1>Kpt. ${esc(o.pilot)}</h1>
 <div class="rk"><span>${esc(o.rank)}</span><div class="bar"><i style="width:${o.pr}%"></i></div><small>${o.xpTxt}</small><button class="mode" data-a="mode">Karriere wechseln</button><small class="saved" id="saved">${savedTxt()}</small></div></div>
 <dl class="stats">${o.stats.map(s=>`<div><dt>${s[0]}</dt><dd${s[2]?` id="${s[2]}"`:''}>${s[1]}</dd></div>`).join('')}</dl></div></header>`}
function renderChoose(){const C=[['jet','Privatjet-Charter','Aufträge von Geschäftsleuten, Familien, Touren und Königshäusern. Du wählst, was du fliegst.',J&&J.ac],
 ['air','Airline · Angestellter','Fiktive Airline, Firmenflotte, Dienstplan mit Tauschbörse, Gehalt und Rangaufstieg.',AL&&AL.fleet&&AL.fleet.length],
 ['own','Airline · Inhaber','Eigene Airline gründen: Flugzeuge kaufen oder leasen, Crews einstellen, Strecken eröffnen und selbst mitfliegen.',O&&O.air&&O.air.n]];
 $('#app').innerHTML=`<header class="top hero"><div class="tin"><div class="who"><div class="op">Karriere-Modus für deinen Flugsimulator</div><h1>Left Seat</h1>
 <p>Du sitzt links. Wähle deine Karriere. Alle laufen getrennt und in Echtzeit, du kannst jederzeit wechseln.</p></div></div></header>
 <main class="band"><div class="wrap g3">${C.map(c=>`<button class="choice" data-a="pickmode" data-id="${c[0]}"><b>${c[1]}</b><span>${c[2]}</span><em>${c[3]?'Weiterspielen':'Neu starten'}</em></button>`).join('')}</div><div class="wrap" style="margin-top:28px"><section class="card"><h3>Spielstand</h3><p class="small" style="margin-top:0">Left Seat speichert automatisch in diesem Browser. Mit einer Datei sicherst du alle Karrieren oder nimmst sie auf ein anderes Gerät mit.</p>${fileBox()}${typeof vAcct==='function'?vAcct():''}${typeof pwaBox==='function'?pwaBox():''}</section></div></main>`}
