/* Left Seat – Flugzeugbilder: weiße Seitenansicht je Typ, Airline-Logo wird aufs Leitwerk gemalt.
   Neues Bild: icons/ac/<name>.webp (1000 px breit, freigestellt) + Eintrag hier. c = ICAO-Codes (Frachter mit F), f = Leitwerk-Mitte x/y und Radius (Anteil der Bildbreite/-höhe). */
const ACIMG={'a350-900':{c:["A359"],f:[0.903, 0.3309, 0.0354]},'a321':{c:["A321"],f:[0.918, 0.3177, 0.0383]},'a320neo':{c:["A20N"],f:[0.898, 0.2954, 0.0449]},'e195':{c:["E195"],f:[0.918, 0.3105, 0.0361]},'erj145':{c:["E145", "E45X"],f:[0.879, 0.2735, 0.034]},'a300-600f':{c:["A306F"],f:[0.899, 0.3235, 0.042]},'737-800':{c:["B738"],f:[0.9, 0.3668, 0.0434]},'737-max-8':{c:["B38M"],f:[0.895, 0.35, 0.045]},'a220-300':{c:["BCS3"],f:[0.907, 0.3301, 0.041]},'a330-300':{c:["A333"],f:[0.908, 0.3247, 0.0382]},'787-9':{c:["B789"],f:[0.892, 0.3464, 0.0375]},'777-300er':{c:["B77W"],f:[0.912, 0.3481, 0.0361]},'777-9':{c:["B779"],f:[0.908, 0.355, 0.0342]},'a380-800':{c:["A388"],f:[0.881, 0.3313, 0.046]},'72-600':{c:["AT76"],f:[0.896, 0.2964, 0.0452]},'dash-8-400':{c:["DH8D"],f:[0.903, 0.3233, 0.0416]},'777f':{c:["B77LF"],f:[0.916, 0.3103, 0.0389]}};
const ACIMGC={};for(const s in ACIMG)for(const c of ACIMG[s].c)ACIMGC[c]=s;
function acImgKey(a){if(!a)return null;const fr=isFr(a)?'F':'';for(const c of[a.icao,a.sb])if(c&&ACIMGC[c+fr])return ACIMGC[c+fr];return null}
const ACL={sym:null,symKey:'',cache:{},wait:{}};
const acLogo=()=>SH.mode==='own'&&O&&O.logo?O.logo:null;
const tailCut=()=>O&&O.tailCut!=null?O.tailCut:(O&&O.logo===LOGO_DAJU?.52:1);
const acKey=(s,L)=>s+'|'+L.length+'|'+L.slice(-32)+'|'+tailCut();
function acImg(a,cls){const s=acImgKey(a);if(!s)return'';const L=acLogo(),c=L&&ACL.cache[acKey(s,L)];
 return `<img class="acimg ${cls||''}" src="${c||'icons/ac/'+s+'.webp'}" data-acl="${s}" alt="${esc(a.n||'')}" decoding="async">`}
/* Logo vorbereiten: Weiß raus, auf den oberen Teil zuschneiden (Symbol ohne Schriftzug), knapp beschneiden */
function acSym(L,cb){const k=L.length+'|'+L.slice(-32)+'|'+tailCut();if(ACL.symKey===k)return cb(ACL.sym);const im=new Image();
 im.onload=()=>{try{const s=Math.min(1,500/im.width,500/im.height),w=Math.max(1,Math.round(im.width*s)),h=Math.max(1,Math.round(im.height*s)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);
  const d=x.getImageData(0,0,w,h),p=d.data;let x0=w,x1=-1,y0=h,y1=-1;
  for(let i=0;i<p.length;i+=4){const a=Math.max(0,Math.min(1,(765-p[i]-p[i+1]-p[i+2])/120));p[i+3]=Math.round(p[i+3]*a);if(p[i+3]>40){const q=i/4,xx=q%w,yy=(q-xx)/w;if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}}
  if(x1<0){ACL.symKey=k;ACL.sym=null;return cb(null)}x.putImageData(d,0,0);const yc=Math.round(y0+(y1-y0+1)*tailCut());
  let a0=w,a1=-1,b1=-1;for(let yy=y0;yy<yc;yy++)for(let xx=x0;xx<=x1;xx++)if(p[(yy*w+xx)*4+3]>40){if(xx<a0)a0=xx;if(xx>a1)a1=xx;b1=yy}
  const o=document.createElement('canvas');o.width=a1-a0+1;o.height=b1-y0+1;o.getContext('2d').drawImage(c,a0,y0,o.width,o.height,0,0,o.width,o.height);ACL.symKey=k;ACL.sym=o;cb(o)}catch(e){cb(null)}};im.onerror=()=>cb(null);im.src=L}
function acPaint(img){const s=img.dataset.acl,L=acLogo();if(!s||!L||!ACIMG[s])return;const key=acKey(s,L);if(ACL.cache[key]){if(img.getAttribute('src')!==ACL.cache[key])img.src=ACL.cache[key];return}
 if(ACL.wait[key])return void ACL.wait[key].push(img);ACL.wait[key]=[img];
 const done=url=>{if(url)ACL.cache[key]=url;for(const i of ACL.wait[key]||[])if(url&&i.isConnected)i.src=url;delete ACL.wait[key];if(url)document.querySelectorAll(`img[data-acl="${s}"]`).forEach(i=>{if(i.getAttribute('src')!==url)i.src=url})};
 acSym(L,sym=>{if(!sym)return done(null);const b=new Image();b.onload=()=>{try{const W=b.naturalWidth,H=b.naturalHeight,[fx,fy,fr]=ACIMG[s].f,r=fr*W,hd=Math.hypot(1,sym.height/sym.width)/2,w=r/hd,h=w*sym.height/sym.width,lx=fx*W-w/2,ly=fy*H-h/2;
  const o=document.createElement('canvas');o.width=W;o.height=H;const ox=o.getContext('2d');ox.drawImage(sym,lx,ly,w,h);ox.globalCompositeOperation='multiply';ox.drawImage(b,0,0);ox.globalCompositeOperation='destination-in';ox.drawImage(sym,lx,ly,w,h);
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(b,0,0);x.globalAlpha=.96;x.drawImage(o,0,0);
  if(c.toBlob)c.toBlob(bl=>done(bl?URL.createObjectURL(bl):null),'image/webp',.88);else done(c.toDataURL())}catch(e){done(null)}};b.onerror=()=>done(null);b.src='icons/ac/'+s+'.webp'})}
function acPaintAll(){if(!acLogo())return;document.querySelectorAll('img[data-acl]').forEach(acPaint)}
/* Vorschau im Logo-Bereich */
function tailBox(){const L=acLogo();if(!L)return'';const k=(O.fleet.map(f=>acImgKey(fAc(f))).find(Boolean))||'a320neo',a={icao:ACIMG[k].c[0].replace(/F$/,''),n:'',cargo:/F$/.test(ACIMG[k].c[0])};
 return `<div class="tailbox"><p class="small">So sieht euer Logo auf dem Leitwerk aus. Hat das Logo unten einen Schriftzug, schneidet ihn der Regler ab – aufs Leitwerk kommt dann nur das Symbol.</p>${acImg(a,'acbig')}
 <label class="small">Leitwerk: oberer Teil des Logos <b>${Math.round(tailCut()*100)} %</b> <input type="range" id="tailcut" min="30" max="100" step="2" value="${Math.round(tailCut()*100)}"${oc('company')?'':' disabled'}></label></div>`}
document.addEventListener('change',e=>{const t=e.target;if(t.id!=='tailcut'||SH.mode!=='own'||!O||!oc('company'))return;O.tailCut=+t.value/100;saveAll();render()});
