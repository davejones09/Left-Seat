/* Left Seat – App-Funktionen: Service Worker (Offline-Start), Hinweis auf neue Version, Installieren */
const PWA={prompt:null,waiting:null,standalone:matchMedia('(display-mode: standalone)').matches||navigator.standalone===true};
const pwaIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function pwaBanner(){if(document.getElementById('pwaupd'))return;const d=document.createElement('div');d.id='pwaupd';d.className='upd';d.setAttribute('role','status');
 d.innerHTML='<span>Neue Version verfügbar</span><button data-a="pwaupd">Neu laden</button>';document.body.appendChild(d)}
function pwaReload(){if(typeof csFlush==='function')try{csFlush()}catch(e){}if(PWA.waiting)PWA.waiting.postMessage('skip');else location.reload()}
function pwaWatch(w){if(!w)return;const chk=()=>{if(w.state==='installed'&&navigator.serviceWorker.controller){PWA.waiting=w;pwaBanner()}};chk();w.addEventListener('statechange',chk)}
(function(){const inFrame=(()=>{try{return window.self!==window.top}catch(e){return true}})();
 if(!('serviceWorker' in navigator)||inFrame||location.protocol!=='https:'&&location.hostname!=='localhost')return;
 let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloaded||!PWA.waiting)return;reloaded=true;location.reload()});
 addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').then(r=>{if(r.waiting)pwaWatch(r.waiting);r.addEventListener('updatefound',()=>pwaWatch(r.installing));
  setInterval(()=>r.update().catch(()=>{}),30*60000);addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update().catch(()=>{})})}).catch(()=>{})})})();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();PWA.prompt=e;if(typeof SH!=='undefined'&&!SH.mode)render()});
addEventListener('appinstalled',()=>{PWA.prompt=null;PWA.standalone=true;toast('Left Seat ist jetzt als App installiert.')});
async function pwaInstall(){if(!PWA.prompt)return;PWA.prompt.prompt();try{await PWA.prompt.userChoice}catch(e){}PWA.prompt=null;render()}
function pwaBox(){if(PWA.standalone||window.claude)return'';
 if(PWA.prompt)return `<h3 style="margin-top:20px">Als App installieren</h3><p class="small" style="margin-top:0">Left Seat startet dann wie eine normale App, im Vollbild und auch offline.</p><div class="btns" style="margin:0"><button class="pri" data-a="install">App installieren</button></div>`;
 if(pwaIOS())return `<h3 style="margin-top:20px">Als App installieren</h3><p class="small" style="margin-top:0">In Safari unten auf <b>Teilen</b> tippen, dann <b>Zum Home-Bildschirm</b>. Left Seat startet dann wie eine normale App.</p>`;
 return ''}
