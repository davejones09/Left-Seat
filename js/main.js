/* Left Seat – Start, Rendern, Ereignisse, Echtzeit-Takt */
(function migrate(){if(J)return;const o=ld('captains-career-v1');if(!o||!o.ac)return;
 (o.my||[]).forEach(a=>{if(!SH.my.some(x=>x.id===a.id))SH.my.push(Object.assign({seg:'own'},a))});J=jMigrateV1(o);if(!SH.mode)SH.mode='jet';saveAll()})();
if(J&&J.ac&&!getAc(J.ac.key)&&J.ac.key)J.ac.key='p2';
const inputBusy=()=>{const a=document.activeElement;return a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)&&!/checkbox|radio|button/.test(a.type||'')};
/* Bearbeitung läuft: offener Editor-Bereich und letzte Eingabe vor weniger als 30 s */
let LASTEDIT=0;const editing=()=>Date.now()-LASTEDIT<30000&&!!document.querySelector('details[open] .rtl,details[open] .avl');
/* Zustand über Neuaufbau retten: aufgeklappte Bereiche und Fokus */
const _ce=s=>window.CSS&&CSS.escape?CSS.escape(s):String(s).replace(/["\\]/g,'\\$&');
let UISC=null;
function uiState(){const sc={y:window.scrollY||0,h:{}};document.querySelectorAll('#app .scroll,#app [data-sk]').forEach((el,i)=>{if(el.scrollLeft||el.scrollTop)sc.h[(el.dataset.sk||'s')+i]=[el.scrollLeft,el.scrollTop]});UISC=sc;const ds=[...document.querySelectorAll('#app details')],cnt={},open=new Set();ds.forEach(d=>{const s=d.querySelector('summary'),k=(s?s.textContent.trim():'')+'#';cnt[k]=(cnt[k]||0)+1;if(d.open)open.add(k+cnt[k])});
 const a=document.activeElement;let foc=null;if(a&&a!==document.body&&a.closest&&a.closest('#app')){if(a.id)foc='#'+_ce(a.id);else{const k=Object.keys(a.dataset||{})[0];if(k)foc=`[data-${k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())}="${_ce(a.dataset[k])}"]`+(a.value&&a.type==='checkbox'?`[value="${_ce(a.value)}"]`:'')}}
 let sel=null;try{if(a&&typeof a.selectionStart==='number')sel=[a.selectionStart,a.selectionEnd]}catch(_){}return{open,foc,sel}}
/* Scrollposition nach dem Neuzeichnen wiederherstellen (iPhone springt sonst nach oben) */
let SCTOK=0;const _sto=window.scrollTo.bind(window);window.scrollTo=function(){SCTOK++;return _sto.apply(null,arguments)};
if(window.Element&&Element.prototype.scrollIntoView){const _siv=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(){SCTOK++;return _siv.apply(this,arguments)}}
function scRestore(sc){if(!sc)return;const tok=++SCTOK,go=()=>{if(tok!==SCTOK)return;document.querySelectorAll('#app .scroll,#app [data-sk]').forEach((el,i)=>{const v=sc.h[(el.dataset.sk||'s')+i];if(v){el.scrollLeft=v[0];el.scrollTop=v[1]}});if(Math.abs((window.scrollY||0)-sc.y)>2)_sto(0,sc.y)};go();if(window.requestAnimationFrame)requestAnimationFrame(go);setTimeout(go,60)}
function uiRestore(st){if(!st)return;const cnt={};document.querySelectorAll('#app details').forEach(d=>{const s=d.querySelector('summary'),k=(s?s.textContent.trim():'')+'#';cnt[k]=(cnt[k]||0)+1;if(st.open.has(k+cnt[k]))d.open=true});
 if(st.foc){const e=document.querySelector(st.foc);if(e){try{e.focus({preventScroll:true});if(st.sel&&typeof e.setSelectionRange==='function')e.setSelectionRange(st.sel[0],st.sel[1])}catch(_){}}}}
function render(){
 if(typeof DRAG!=='undefined'&&DRAG&&DRAG.on||typeof TDRAG!=='undefined'&&TDRAG&&TDRAG.on)return;
 if(typeof applyUI==='function'&&!render._ui){render._ui=1;applyUI()}
 if(!SH.mode)return renderChoose();
 let html;
 if(SH.mode==='jet'){if(!J||!J.ac)return jSetup();const v={board:jBoard,flight:jFlight,clients:jClients,log:()=>logHTML(J.log),quals:jQuals,hangar:jHangar}[J.tab]||jBoard;const body=v();html=jTop()+`<main class="band"><div class="wrap">${body}</div></main>`}
 else if(SH.mode==='own'){if(!O||!O.air||!O.air.n)return oSetup();if(isMP()&&!MPX.ok){$('#app').innerHTML=`<header class="top hero"><div class="tin"><div class="who"><div class="op">Online-Airline ${esc(O.mpAid)}</div><h1>${esc(O.air.n)}</h1><p>${MPX.tried?(MPX.web?'Melde dich an, um mit deiner Online-Airline weiterzuspielen.':'Diese Airline ist online und läuft nur in der Claude-Version von Left Seat.'):'Verbinde mit deiner Online-Airline …'}</p></div></div></header><main class="band"><div class="wrap">${MPX.tried&&MPX.web?`<section class="card" style="margin-bottom:16px">${vLogin()}</section>`:''}<button data-a="mode">Karriere wechseln</button></div></main>`;return}const v={dash:oDash,plan:oPlan,disp:oDisp,prot:oProt,flight:oFlight,fleet:oFleet,routes:oRoutes,staff:oStaff,fin:oFin,log:()=>logHTML(O.log),company:oCompany,social:oSocial}[O.tab]||oDash;const body=v();html=oTop()+`<main class="band"><div class="wrap">${offCard()}${body}</div></main>`}
 else{if(!AL||!AL.fleet.length)return aSetup();const v={roster:aRoster,flight:aFlight,swap:aSwap,log:()=>logHTML(AL.log),career:aCareer,company:aCompany}[AL.tab]||aRoster;const body=v();html=aTop()+`<main class="band"><div class="wrap">${body}</div></main>`}
 const _st=uiState(),_sc=UISC;$('#app').innerHTML=html;uiRestore(_st);scRestore(_sc);updSpec();routePreview();mapMount();if(typeof dspScroll==='function')dspScroll();if(typeof acPaintAll==='function')acPaintAll()}
const cur=()=>SH.mode==='jet'?J:SH.mode==='own'?O:AL;
function tick(){if(!SH.mode)return;let ch=false;
 if(SH.mode==='jet'&&J&&J.ac)ch=jTick();else if(SH.mode==='air'&&AL&&AL.fleet.length)ch=aTick();else if(SH.mode==='own'&&O&&O.air&&O.air.n){if(isMP())mpTick();else ch=oSim();if(offCheck())ch=true}
 const c=$('#clk');if(c)c.innerHTML=clockHTML();const d=$('#duty');if(d)d.innerHTML=`<small style="font-size:16px;opacity:1">${SH.mode==='jet'?(J&&J.ac?jDutyTxt():''):(AL&&AL.fleet&&AL.fleet.length?aDutyTxt():'')}</small>`;
 const rc=$('#runclk');if(rc){const s=SH.mode==='jet'?J.active:SH.mode==='own'?(O&&O.claims[O.active]):(curSec()||{}).s;if(s&&s.off)rc.textContent='Unterwegs seit '+dur((now()-s.off)/MIN)}
 if(ch){saveAll();if(!inputBusy()&&!editing()&&!$('[data-f=deb]'))render()}else if(typeof MP!=='undefined'&&MP&&MP.draw&&MP.data&&MP.data.planesFn)MP.draw()}
function parseBlock(v){v=String(v).trim();return v.includes(':')?(+v.split(':')[0])*60+(+v.split(':')[1]||0):+v}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;const S=cur();
 const arm=txt=>{if(!b.dataset.armed){b.dataset.armed=1;b.textContent=txt;return false}return true};
 window.armB=arm;if(/^(more|uiopen|uipal|uimode|uiintro)$/.test(a)&&typeof uiAct==='function'&&uiAct(a,id))return;if(/^rk(open|x|now|go|undo)$/.test(a)&&typeof rkAct==='function'&&rkAct(a,id))return;if(/^(mpx|mpdisp|mapbig)$/.test(a)&&typeof dashAct==='function'&&dashAct(a,id))return;if(a==='topx'){SH.topOpen=!SH.topOpen;saveAll();render();return}if(/^(dsp|dsc|dwh|dni|drel|dmx|dmov|dcab|dsheet|dser|plv|mapk|mnav|mgo|onew)/.test(a)&&dspAct(a,id))return;if(/^(ros|logo)/.test(a)&&rosAct(a,id))return;if(/^nwo/.test(a)&&typeof nwoAct==='function'&&nwoAct(a,id))return;if(/^prot/.test(a)&&protAct(a,id))return;if(/^ops/.test(a)&&opsAct(a,id))return;if(/^trv/.test(a)&&trvAct(a,id))return;if(/^ki/.test(a)&&kiAct(a,id))return;if(/^cfg/.test(a)&&cfgAct(a,id))return;if(/^(hub|hh|crewh)/.test(a)&&hubAct(a,id))return;if(/^bsa/.test(a)&&bsaAct(a,id))return;if(/^soc/.test(a)&&socAct(a,id))return;if(/^(mk|lc|sell)/.test(a)&&mkAct(a,id))return;if(/^pm/.test(a)&&pmAct(a,id))return;
 switch(a){
 case'pickmode':SH.mode=id;tick();saveAll();render();break;
 case'mode':SH.mode=null;saveAll();render();scrollTo(0,0);break;
 case'tab':S.tab=id;saveAll();render();scrollTo(0,0);break;
 case'sel':J.sel=+id;render();break;
 case'psel':if(e.target.closest('button'))break;AL.sel=id;render();break;
 case'accept':e.stopPropagation();jAccept(+id);break;
 case'jnote':J.note=null;saveAll();render();break;
 case'anote':AL.note=null;saveAll();render();break;
 case'offblock':{const s=SH.mode==='jet'?J.active:SH.mode==='own'?O.claims[O.active]:curSec().s;s.off=now();if(SH.mode==='air')s.ph='air';else s.st='air';saveAll();render();break}
 case'onblock':{const s=SH.mode==='jet'?J.active:SH.mode==='own'?O.claims[O.active]:curSec().s;s.on=now();if(SH.mode==='air')s.ph='deb';else s.st='deb';saveAll();render();break}
 case'onote':O.note=null;saveAll();render();break;
 case'oclaim':oClaim(id);break;
 case'oactv':if(O.claims[id]){O.active=id;O.last=null;O.tab='flight';saveAll()}break;
 case'oabort':oAbort();break;
 case'obuy':case'olease':{if(!needP('fleet'))break;const mm=O.market.list.find(x=>x.id===id);if(mm)oAcquire(mm,a==='obuy'?'buy':'lease');break}
 case'odisp':if(!needP('fleet'))break;if(!arm('Wirklich?'))break;oDispose(id);break;
 case'ocrew':{if(!needP('staff'))break;const[g,v]=id.split('|');oCrew(g,v==='='?need()[g]:O.crews[g]+(+v));break}
 case'rdisp':DSP.day=dayKey(now());DSP.sx=null;O.tab='disp';render();break;
 case'odelr':if(!needP('net'))break;{const r1=O.routes.find(x=>x.id===id),cp=r1&&r1.cc&&now()<r1.cc.until?ccPen(r1,r1.cc.tg*2):0;const dc=routeDropCost(id);if(!arm(`Wirklich einstellen?${cp?` Der Streckenvertrag läuft noch – das kostet ca. ${eur(cp)} Vertragsstrafe.`:''}${dc.n?` ${dc.n} gebuchte Gäste/Sendungen: ${dc.c?'Entschädigung ca. '+eur(dc.c):'kostenlos (mehr als 14 Tage vorher)'}.`:''}`))break}aoBreak(O.routes.find(x=>x.id===id),'Strecke eingestellt');{const r0=O.routes.find(x=>x.id===id),p0=ccCancel(r0);if(p0)feed(now(),`Streckenvertrag ${r0.t} vorzeitig beendet – Vertragsstrafe ${eur(p0)}.`)}routeDrop(id);O.routes=O.routes.filter(x=>x.id!==id);feed(now(),'Strecke eingestellt.');saveAll();render();break;
 case'oloan':if(!needP('fin'))break;oLoan(+id);break;
 case'oloanx':{if(!needP('fin'))break;const v=parseFloat(String(($('#loanx')||{}).value||'').replace(',','.'));if(!(v>0))return toast('Betrag in Mio € eingeben.');oLoan(-Math.round(v*1e6));break}
 case'ofo':oJoinFO(id);break;
 case'odeal':{if(!needP('net'))break;const[d,y]=id.split('|');oDeal(d,y==='1');break}
 case'oconv':if(!needP('fleet'))break;if(!arm('Wirklich umbauen?'))break;oConvert(id);break;
 case'mponline':mpGoOnline();break;
 case'lgup':mpLogin('up');break;
 case'lgout':mpLogout();break;
 case'install':pwaInstall();break;
 case'pwaupd':pwaReload();break;
 case'mpleave':if(!arm('Wirklich verlassen?'))break;mpLeave();break;
 case'mprejoin':mpJoin(MPX.ptr,(O&&O.pilot)||(AL&&AL.pilot)||(J&&J.pilot)||'Kapitän');break;
 case'mpcopy':try{navigator.clipboard.writeText(O.mpAid).then(()=>toast('Code kopiert.'),()=>toast('Code: '+O.mpAid))}catch(x){toast('Code: '+O.mpAid)}break;
 case'jabort':J.active=null;saveAll();render();toast('Erledigt. Ohne Folgen.');break;
 case'aabort':aAbort();break;
 case'astart':{const[p,i]=id.split('|');aStart(p,i);break}
 case'agive':e.stopPropagation();if(!arm('Wirklich abgeben?'))break;aGive(id);break;
 case'atake':aTake(id);break;
 case'areplan':if(!arm('Wirklich neu planen?'))break;aReplan();break;
 case'adel':AL.fleet=AL.fleet.filter(f=>f.key!==id);saveAll();render();break;
 case'rndair':{const r=rndAirline();$('#an').value=r.n;$('#ai').value=r.icao;$('#acs').value=r.cs;break}
 case'buy':{const q=QL.find(x=>x.id===id);if(q&&J.money>=q.p&&!J.quals.includes(q.id)&&jRank()>=q.r){J.money-=q.p;J.quals.push(q.id);jFill();saveAll();render();toast(q.n+' erworben.')}break}
 case'copy':{const t=$('#'+id);if(!t)break;try{navigator.clipboard.writeText(t.value).then(()=>toast('Kopiert.'),()=>toast('Kopieren nicht erlaubt. Bitte manuell markieren.'))}catch(x){toast('Kopieren nicht erlaubt.')}break}
 case'wsedit':SH.wsEdit=+id;render();$('[data-f=ws]')?.scrollIntoView();break;
 case'wscancel':SH.wsEdit=null;render();break;
 case'wsdel':{const used=(J&&J.ac&&J.ac.key==='m'+id)||(AL&&AL.fleet.some(f=>f.key==='m'+id))||(O&&O.fleet.some(f=>f.key==='m'+id));if(used)return toast('Das Muster ist gerade im Einsatz. Wechsle oder entferne es zuerst.');if(!arm('Wirklich löschen?'))break;SH.my=SH.my.filter(x=>x.id!==+id);if(SH.wsEdit===+id)SH.wsEdit=null;saveAll();render();break}
 case'rfree':rFree();break;case'expf':expFile();break;case'impf':{const i=$('#impfile');if(i)i.click();break}case'impgo':if(!arm('Wirklich überschreiben?'))break;impGo();break;case'offok':OFFB=null;render();break;case'aotake':aoTake(id);break;case'aodel':O.aoff=(O.aoff||[]).filter(o=>o.id!==id);saveAll();render();break;case'reset':if(!arm('Wirklich diese Karriere löschen?'))break;if(SH.mode==='jet'){J=null;try{localStorage.removeItem(K.jet)}catch(x){}}else if(SH.mode==='own'){O=null;try{localStorage.removeItem(K.own)}catch(x){}}else{AL=null;try{localStorage.removeItem(K.air)}catch(x){}}saveAll();render();break;
 case'mz':MP&&MP.zoom(+id>0?1.5:1/1.5);break;
 case'mfit':MP&&MP.fit();break}});
document.addEventListener('input',e=>{if(e.target.closest('[data-f=oroute]'))routePreview()});
document.addEventListener('change',e=>{if(e.target.id==='catmfr'||e.target.id==='catcls'){CAT[e.target.id==='catmfr'?'mfr':'cls']=e.target.value;render();return}if(e.target.id==='sbopt'){SH.sbOpt=e.target.checked;saveAll();render();return}if(e.target.id==='impfile'&&e.target.files&&e.target.files[0]){impRead(e.target.files[0]);e.target.value='';return}if(e.target.dataset&&e.target.dataset.role){mpRole(e.target.dataset.role,e.target.value);return}if(e.target.id==='rfid'){$('#rt').innerHTML=destOpts(e.target.value)}if(e.target.closest('[data-f=oroute]'))routePreview();if(e.target.id==='acsel')updSpec();if(e.target.id==='tpl'&&e.target.value!==''){const p=JSON.parse(JSON.stringify(ACS[+e.target.value]));p.n=p.n+' Variante';$('#wsf').innerHTML=wsFields(p)}});
const up3=v=>String(v||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,3);
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,fd=new FormData(f),k=f.dataset.f;
 if(k==='jstart'){const key=fd.get('ac');let a=key==='new'?readWs(fd):getAc(key);if(typeof a==='string')return toast(a);const base=fd.get('base');if(A[base].rwy<a.rwy)return toast(`Die Piste in ${A[base].c} ist zu kurz für die ${a.n}.`);
  J=jFresh();J.pilot=String(fd.get('pilot')).trim();J.op=String(fd.get('op')).trim()||'Hanisch Airways';J.icao=up3(fd.get('icao'))||'HAN';
  if(key==='new'){const id=Date.now()%1e7;SH.my.push(Object.assign({id},a));a=Object.assign({id,key:'m'+id},a)}
  a.reg=genReg(a.mtow);J.ac=a;J.regs[a.key]={reg:a.reg};J.base=J.loc=base;SH.mode='jet';jFill();saveAll();render()}
 else if(k==='astart'){const keys=fd.getAll('fl');if(!keys.length)return toast('Wähle mindestens einen Flugzeugtyp für die Firma.');
  AL=aFresh();AL.pilot=String(fd.get('pilot')).trim();AL.air={n:String(fd.get('an')).trim(),icao:up3(fd.get('ai'))||'XXX',cs:String(fd.get('ac2')).trim().toUpperCase()};AL.hub=AL.loc=fd.get('hub');
  AL.fleet=keys.map(k=>{const a=getAc(k);return{key:k,reg:genReg(a.mtow),sbid:''}});AL.prefs={time:fd.get('pt'),short:fd.has('psh'),avoidLong:fd.has('pal')};AL.sal.m=monthKey(now());
  SH.mode='air';genRoster();genPool();saveAll();render();toast('Willkommen an Bord! Dein Dienstplan steht.')}
 else if(k==='ferry')jFerry(fd.get('to'));
 else if(k==='deb'){const bl=parseBlock(fd.get('block')),fpmS=String(fd.get('fpm')||'').trim(),fpm=fpmS===''?null:+fpmS;if(!(bl>0&&bl<1500))return toast('Blockzeit bitte als h:mm eingeben, z. B. 1:25.');if(fpm!==null&&!(fpm>=0))return toast('Die Landerate bitte als Zahl eintragen – oder leer lassen.');
  const inp={block:Math.round(bl),fpm,fuel:+fd.get('fuel')||0,punct:+fd.get('punct')||0,pa:fd.has('pa'),ga:fd.has('ga'),turb:fd.has('turb'),lim:fd.has('lim'),div:fd.has('div')};SH.mode==='jet'?jComplete(inp):SH.mode==='own'?oComplete(inp):aComplete(inp)}
 else if(k==='ostart'){O=oFresh();O.pilot=String(fd.get('pilot')).trim();O.air={n:String(fd.get('an')).trim(),icao:up3(fd.get('ai'))||'XXX',cs:String(fd.get('ac2')).trim().toUpperCase()};O.hub=O.loc=fd.get('hub');O.model=fd.get('model')||'lc';O.ctype=fd.get('ctype')||'pax';O.diff=fd.get('diff')||'easy';O.money=DIFF[O.diff].cap;O.lastSim=now();O.lastDay=dayKey(now());genMarket();SH.mode='own';O.tab='fleet';saveAll();render();toast('Airline gegründet! Jetzt brauchst du ein Flugzeug.')}
 else if(k==='login')mpLogin('in');
 else if(k==='mpjoin')mpJoin(fd.get('code'),String(fd.get('pilot')).trim());
 else if(k==='oorder'){if(!needP('fleet'))return;cfgOpen({key:fd.get('k'),mode:'new',m:fd.get('m'),lt:fd.get('lt')})}
 else if(k==='oroute'){openRoute(fd.get('t'),fd.get('tier'),null,null,fd.get('ccs')||'auto')}
 else if(k==='oair'){if(!needP('company'))return;const ct=fd.get('ctype');if(ct&&ct!==O.ctype){O.ctype=ct;genMarket()}O.air={n:String(fd.get('an')).trim()||O.air.n,icao:up3(fd.get('ai'))||O.air.icao,cs:String(fd.get('ac2')).trim().toUpperCase()||O.air.cs};saveAll();render();toast('Gespeichert.')}
 else if(k==='jac'){if(J.active)return;const key=fd.get('ac'),a=getAc(key);if(!a)return;a.reg=String(fd.get('reg')).trim().toUpperCase()||genReg(a.mtow);a.sbid=String(fd.get('sbid')).trim();
  J.regs[key]={reg:a.reg,sbid:a.sbid};const chg=key!==J.ac.key;J.ac=a;J.op=String(fd.get('op')).trim()||J.op;J.icao=up3(fd.get('icao'))||J.icao;
  if(chg){J.offers=J.offers.filter(o=>o.ex);jFill()}saveAll();render();toast(chg?'Flugzeug gewechselt, die Börse wurde aktualisiert.':'Gespeichert.')}
 else if(k==='ws'){const a=readWs(fd);if(typeof a==='string')return toast(a);
  if(SH.wsEdit!=null){const id=SH.wsEdit,i=SH.my.findIndex(x=>x.id===id);if(i>=0)SH.my[i]=Object.assign({id},a);if(J&&J.ac&&J.ac.key==='m'+id)J.ac=Object.assign({},a,{id,key:'m'+id,reg:J.ac.reg,sbid:J.ac.sbid});SH.wsEdit=null;toast('Flugzeug gespeichert.')}
  else{SH.my.push(Object.assign({id:Date.now()%1e7},a));toast(a.n+' angelegt. Du findest es jetzt in der Flugzeugauswahl.')}saveAll();render()}
 else if(k==='aair'){AL.air={n:String(fd.get('an')).trim()||AL.air.n,icao:up3(fd.get('ai'))||AL.air.icao,cs:String(fd.get('ac2')).trim().toUpperCase()||AL.air.cs};AL.prefs={time:fd.get('pt'),short:fd.has('psh'),avoidLong:fd.has('pal')};saveAll();render();toast('Gespeichert. Neue Wünsche gelten für neu geplante Dienste.')}
 else if(k==='afleet'){AL.fleet.forEach(fe=>{const r=fd.get('reg_'+fe.key),s=fd.get('sbid_'+fe.key);if(r!=null)fe.reg=String(r).trim().toUpperCase()||fe.reg;if(s!=null)fe.sbid=String(s).trim()});saveAll();render();toast('Flotte gespeichert.')}
 else if(k==='aadd'){const key=fd.get('k'),a=getAc(key);if(!a)return;AL.fleet.push({key,reg:genReg(a.mtow),sbid:''});saveAll();render();toast(acName(a)+' ist jetzt in der Flotte.')}
 else if(k==='imp'){try{const j=JSON.parse(decodeURIComponent(escape(atob(String(fd.get('c')).trim()))));
  if(j.SH){SH=j.SH;J=j.J;AL=j.AL;O=j.O||null}else if(j.ac){J=jMigrateV1(j);SH.mode='jet'}else throw 0;saveAll();render();toast('Spielstand geladen.')}catch(x){toast('Der Code ist ungültig.')}}});
render();tick();setInterval(tick,30000);mpInit();
