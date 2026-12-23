/* Left Seat – Karte: Flugzeugsymbole nach Bauart, Kartenfilter, Auslieferung mit Überführungsflug, Taufnamen */
/* Bauart: tw = 2 Triebwerke unter den Flügeln, q = 4 Triebwerke, tri = 3 Triebwerke, rear = Triebwerke hinten am Rumpf,
   rq = 4 Triebwerke Hochdecker (Avro RJ), tph = Turboprop Hochdecker, tpl = Turboprop Tiefdecker, bj = Businessjet */
const SILQ=['A343','A346','A388','B744','B748'],SILT=['MD11'],SILR=['E135','E145','E45X','CRJ2','CRJ7','CRJ9','CRJX','MD82','MD88','B712','F70','F100','SU95','AJ27'],SILRQ=['RJ85','RJ1H'],SILH=['AT46','AT75','AT76','DH8A','DH8C','DH8D','D328'],SILL=['SF34','SB20'];
function silOf(a){if(!a)return'tw';const i=a.icao||'';if(SILQ.includes(i))return'q';if(SILT.includes(i))return'tri';if(SILRQ.includes(i))return'rq';if(SILH.includes(i))return'tph';if(SILL.includes(i))return'tpl';if(SILR.includes(i))return'rear';
 if(a.seg==='jet'&&!['B','G','X','U'].includes(a.cls))return'bj';if(a.seg==='jet'&&a.cls!=='B')return'bj';return'tw'}
const silScale=a=>a?clamp(.62+.95*Math.sqrt((a.mtow||60000)/575000),.62,1.6):1;
/* Zeichnen in Einheiten (Nase oben bei y=-10), ein Strich in Kartenfarbe als Rand */
function drawSil(c,k,s,fill,edge,cargo){c.save();c.scale(s,s);c.lineJoin='round';c.fillStyle=fill;c.strokeStyle=cargo?'#e8892b':edge;c.lineWidth=(cargo?2.2:1.8)/s;
 const P=pts=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()},mir=pts=>pts.concat(pts.slice().reverse().map(([x,y])=>[-x,y]));
 const E=(x,y,rx,ry)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.stroke();c.fill()};
 const straight=k==='tph'||k==='tpl'||k==='rq',wy=k==='rear'||k==='bj'?1.2:straight?-1.5:-1.8;
 // Flügel
 if(straight)P(mir([[1.1,wy-1],[10.5,wy-.4],[10.5,wy+1.3],[1.1,wy+1.6]]));else P(mir([[1.1,wy],[k==='bj'?8:10,wy+5],[k==='bj'?8:10,wy+6.4],[1.1,wy+3.4]]));c.stroke();c.fill();
 // Höhenleitwerk
 P(mir([[.8,6.4],[4,8.6],[4,9.7],[.8,8.9]]));c.stroke();c.fill();
 // Rumpf
 c.beginPath();c.moveTo(0,-10);c.quadraticCurveTo(1.35,-9,1.35,-6.5);c.lineTo(1.25,8);c.quadraticCurveTo(0,10.4,-1.25,8);c.lineTo(-1.35,-6.5);c.quadraticCurveTo(-1.35,-9,0,-10);c.closePath();c.stroke();c.fill();
 // Triebwerke
 if(k==='tw'){E(4.4,wy+1.6,.85,1.8);E(-4.4,wy+1.6,.85,1.8)}
 else if(k==='q'){E(3.6,wy+1,.75,1.6);E(-3.6,wy+1,.75,1.6);E(7,wy+3.3,.75,1.6);E(-7,wy+3.3,.75,1.6)}
 else if(k==='tri'){E(4.4,wy+1.6,.85,1.8);E(-4.4,wy+1.6,.85,1.8);E(0,6.6,.9,1.7)}
 else if(k==='rear'||k==='bj'){E(2.25,5.2,.85,1.9);E(-2.25,5.2,.85,1.9)}
 else if(k==='rq'){[2.9,5.6,-2.9,-5.6].forEach(x=>E(x,wy-1.2,.6,1.3))}
 else{[3.8,-3.8].forEach(x=>{c.beginPath();c.rect(x-.6,wy-3.4,1.2,4.2);c.stroke();c.fill();c.beginPath();c.moveTo(x-1.8,wy-3.6);c.lineTo(x+1.8,wy-3.6);c.lineWidth=.9/s;c.strokeStyle=edge;c.stroke();c.lineWidth=(cargo?2.2:1.8)/s;c.strokeStyle=cargo?'#e8892b':edge})}
 c.restore()}
/* ---------- Kartenfilter nach Hub und Typ ---------- */
const MAPF={h:'',k:''};
function mapFOk(f){if(!f)return true;if(MAPF.h&&fHub(f)!==MAPF.h)return false;if(MAPF.k){const a=fAc(f);if(!a||acName(a)!==MAPF.k)return false}return true}
function mapFHTML(){if(typeof SH==='undefined'||SH.mode!=='own'||!O.fleet||!O.fleet.length)return'';const H=hubsAll(),T=[...new Set(O.fleet.map(f=>{const a=fAc(f);return a?acName(a):null}).filter(Boolean))].sort((p,q)=>p.localeCompare(q,'de',{numeric:true}));
 if(H.length<2&&T.length<2)return'';return `<div class="mapf">${H.length>1?`<select id="mapfh" aria-label="Hub"><option value="">alle Hubs</option>${H.map(h=>`<option value="${h}"${MAPF.h===h?' selected':''}>${h}</option>`).join('')}</select>`:''}${T.length>1?`<select id="mapft" aria-label="Typ"><option value="">alle Typen</option>${T.map(t=>`<option${MAPF.k===t?' selected':''}>${esc(t)}</option>`).join('')}</select>`:''}</div>`}
document.addEventListener('change',e=>{const id=e.target.id;if(id==='mapfh'||id==='mapft'){MAPF[id==='mapfh'?'h':'k']=e.target.value;if(typeof _lp!=='undefined')_lp.t=0;render()}});
/* ---------- Auslieferung: Überführungsflug vom Werk und Meldung bei Ankunft ---------- */
const FAC={Airbus:['EDHI','LFBO'],Boeing:['KSEA','KBFI','KPAE'],'McDonnell Douglas':['KLGB','KLAX'],Embraer:['SBSJ','SBGR'],ATR:['LFBO'],Bombardier:['CYUL'],'De Havilland':['CYYZ'],Fokker:['EHAM'],BAe:['EGCC'],Saab:['ESSL'],Dornier:['EDMO'],COMAC:['ZSPD'],Sukhoi:['UUEE','ZSPD'],Honda:['KGSO'],Cessna:['KICT'],Gulfstream:['KSAV'],Dassault:['LFBD'],Pilatus:['LSZC']};
function facOf(a){const L=a&&a.mfr==='Airbus'&&grpOf(a)==='W'?['LFBO']:(FAC[a&&a.mfr]||[]);for(const i of L)if(A[i])return i;return null}
function delivFeed(f,a){if(!f||!a||f.from<=now()+HR)return;const fc=facOf(a);if(fc&&fc!==fHub(f))f.fac=fc;f.dlv=0}
function delivTick(){const t=now();let ch=false;for(const f of O.fleet||[]){if(f.dlv===0&&t>=f.from){f.dlv=1;const a=fAc(f);feedU(`${a?acName(a):'Neues Flugzeug'} ${f.reg}${f.name?` „${f.name}“`:''} ist ${f.fac?'vom Werk in '+A[f.fac].c+' ':''}in ${A[fHub(f)]?A[fHub(f)].c:fHub(f)} angekommen und einsatzbereit.`);ch=true}}return ch}
function ferryPlanes(){const v=[],t=now();for(const f of O.fleet||[]){if(f.dlv!==0||!f.fac||!mapFOk(f))continue;const a=fAc(f),F=A[f.fac],T=A[fHub(f)];if(!a||!F||!T)continue;if(MAPK!=='all'&&!mapKOk(isFr(a)))continue;
 const dur=dist(F,T)/Math.max(200,a.kt)*HR,s=f.from-dur;if(t<s||t>=f.from)continue;const fr=(t-s)/dur,p=gcAt(F,T,fr),q=gcAt(F,T,Math.min(1,fr+.01));v.push({lat:p.lat,lon:p.lon,hd:brg(p,q),label:f.reg+' Überführung',sil:silOf(a),sc:silScale(a),fr:isFr(a)})}return v}
/* ---------- Taufnamen (optional) ---------- */
const regN=f=>f?esc(f.reg)+(f.name?` <span class="small">„${esc(f.name)}“</span>`:''):'';
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.fname)return;const f=fItem(t.dataset.fname);if(!f||!oc('fleet'))return;const v=t.value.trim().slice(0,30);if(v)f.name=v;else delete f.name;saveAll();render()});
