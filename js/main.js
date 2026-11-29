/* Left Seat – Start, Rendern, Ereignisse, Echtzeit-Takt */
(function migrate(){if(J)return;const o=ld('captains-career-v1');if(!o||!o.ac)return;
 (o.my||[]).forEach(a=>{if(!SH.my.some(x=>x.id===a.id))SH.my.push(Object.assign({seg:'own'},a))});J=jMigrateV1(o);if(!SH.mode)SH.mode='jet';saveAll()})();
if(J&&J.ac&&!getAc(J.ac.key)&&J.ac.key)J.ac.key='p2';
const inputBusy=()=>{const a=document.activeElement;return a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)};
function render(){
 if(!SH.mode)return renderChoose();
 let html;
 if(SH.mode==='jet'){if(!J||!J.ac)return jSetup();const v={board:jBoard,flight:jFlight,clients:jClients,log:()=>logHTML(J.log),quals:jQuals,hangar:jHangar}[J.tab]||jBoard;const body=v();html=jTop()+`<main class="band"><div class="wrap">${body}</div></main>`}
 else{if(!AL||!AL.fleet.length)return aSetup();const v={roster:aRoster,flight:aFlight,swap:aSwap,log:()=>logHTML(AL.log),career:aCareer,company:aCompany}[AL.tab]||aRoster;const body=v();html=aTop()+`<main class="band"><div class="wrap">${body}</div></main>`}
 $('#app').innerHTML=html;updSpec();mapMount()}
const cur=()=>SH.mode==='jet'?J:AL;
function tick(){if(!SH.mode)return;let ch=false;
 if(SH.mode==='jet'&&J&&J.ac)ch=jTick();else if(SH.mode==='air'&&AL&&AL.fleet.length)ch=aTick();
 const c=$('#clk');if(c)c.innerHTML=clockHTML();const d=$('#duty');if(d)d.innerHTML=`<small style="font-size:16px;opacity:1">${SH.mode==='jet'?(J&&J.ac?jDutyTxt():''):(AL&&AL.fleet.length?aDutyTxt():'')}</small>`;
 const rc=$('#runclk');if(rc){const s=SH.mode==='jet'?J.active:(curSec()||{}).s;if(s&&s.off)rc.textContent='Unterwegs seit '+dur((now()-s.off)/MIN)}
 if(ch){saveAll();if(!inputBusy()&&!$('[data-f=deb]'))render()}}
function parseBlock(v){v=String(v).trim();return v.includes(':')?(+v.split(':')[0])*60+(+v.split(':')[1]||0):+v}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;const S=cur();
 const arm=txt=>{if(!b.dataset.armed){b.dataset.armed=1;b.textContent=txt;return false}return true};
 switch(a){
 case'pickmode':SH.mode=id;saveAll();render();break;
 case'mode':SH.mode=SH.mode==='jet'?'air':'jet';if(SH.mode==='air'&&AL&&AL.fleet.length)aTick();if(SH.mode==='jet'&&J&&J.ac)jTick();saveAll();render();scrollTo(0,0);break;
 case'tab':S.tab=id;saveAll();render();break;
 case'sel':J.sel=+id;render();break;
 case'psel':if(e.target.closest('button'))break;AL.sel=id;render();break;
 case'accept':e.stopPropagation();jAccept(+id);break;
 case'jnote':J.note=null;saveAll();render();break;
 case'anote':AL.note=null;saveAll();render();break;
 case'offblock':{const s=SH.mode==='jet'?J.active:curSec().s;s.off=now();if(SH.mode==='jet')s.st='air';else s.ph='air';saveAll();render();break}
 case'onblock':{const s=SH.mode==='jet'?J.active:curSec().s;s.on=now();if(SH.mode==='jet')s.st='deb';else s.ph='deb';saveAll();render();break}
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
 case'wsdel':{const used=(J&&J.ac&&J.ac.key==='m'+id)||(AL&&AL.fleet.some(f=>f.key==='m'+id));if(used)return toast('Das Muster ist gerade im Einsatz. Wechsle oder entferne es zuerst.');if(!arm('Wirklich löschen?'))break;SH.my=SH.my.filter(x=>x.id!==+id);if(SH.wsEdit===+id)SH.wsEdit=null;saveAll();render();break}
 case'reset':if(!arm('Wirklich diese Karriere löschen?'))break;if(SH.mode==='jet'){J=null;try{localStorage.removeItem(K.jet)}catch(x){}}else{AL=null;try{localStorage.removeItem(K.air)}catch(x){}}saveAll();render();break;
 case'mz':MP&&MP.zoom(+id>0?1.5:1/1.5);break;
 case'mfit':MP&&MP.fit();break}});
document.addEventListener('change',e=>{if(e.target.id==='acsel')updSpec();if(e.target.id==='tpl'&&e.target.value!==''){const p=JSON.parse(JSON.stringify(ACS[+e.target.value]));p.n=p.n+' Variante';$('#wsf').innerHTML=wsFields(p)}});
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
 else if(k==='deb'){const bl=parseBlock(fd.get('block')),fpm=+fd.get('fpm');if(!(bl>0&&bl<1500))return toast('Blockzeit bitte als h:mm eingeben, z. B. 1:25.');if(!(fpm>=0))return toast('Bitte die Landerate eintragen.');
  const inp={block:Math.round(bl),fpm,fuel:+fd.get('fuel')||0,punct:+fd.get('punct')||0,pa:fd.has('pa'),ga:fd.has('ga'),turb:fd.has('turb'),lim:fd.has('lim'),div:fd.has('div')};SH.mode==='jet'?jComplete(inp):aComplete(inp)}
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
  if(j.SH){SH=j.SH;J=j.J;AL=j.AL}else if(j.ac){J=jMigrateV1(j);SH.mode='jet'}else throw 0;saveAll();render();toast('Spielstand geladen.')}catch(x){toast('Der Code ist ungültig.')}}});
render();tick();setInterval(tick,30000);
