/* Left Seat – Sperrzeiten und Nachtbeschränkungen europäischer Flughäfen.
   Zeiten in Ortszeit des Flughafens. h = Sperrzeit (nicht planbar), s = Nachtbeschränkung (Warnung).
   m: 'dep' nur Starts, 'arr' nur Landungen, sonst beides. d: nur an diesen Wochentagen. tz: Abstand zur deutschen Zeit in Stunden. */
const CURF={
 EDDF:{w:[['23:00','05:00','h'],['22:00','23:00','s'],['05:00','06:00','s']]},
 EDDM:{w:[['00:00','05:00','h'],['22:00','24:00','s'],['05:00','06:00','s']]},
 EDDB:{w:[['23:30','05:30','h'],['22:00','23:30','s'],['05:30','06:00','s']]},
 EDDH:{w:[['23:00','06:00','h']]},
 EDDL:{w:[['22:00','06:00','h','dep'],['23:00','06:00','h','arr'],['22:00','23:00','s','arr']]},
 EDDS:{w:[['23:30','06:00','h']]},
 EDDC:{w:[['23:30','05:30','h']]},
 EDJA:{w:[['22:00','06:00','h']]},
 LSZH:{w:[['23:00','06:00','h']]},
 LSGG:{w:[['22:00','06:00','h','dep'],['00:00','06:00','h','arr'],['22:00','24:00','s','arr']]},
 LFPO:{w:[['23:30','06:00','h']]},
 LIRA:{w:[['23:00','06:00','h']]},
 LHBP:{w:[['00:00','05:00','h']]},
 EHAM:{w:[['23:00','07:00','s']]},
 EGLC:{tz:-1,w:[['22:00','06:30','h'],['12:30','24:00','h',null,['Sa']],['00:00','12:30','h',null,['So']]]},
 EGLL:{tz:-1,w:[['23:30','06:00','s']]},
 EGKK:{tz:-1,w:[['23:30','06:00','s']]},
 EGSS:{tz:-1,w:[['23:30','06:00','s']]},
 EBCI:{w:[['23:00','06:30','h']]},
 LFOB:{w:[['00:00','05:00','h'],['23:00','24:00','s']]},
 ESSB:{w:[['22:00','07:00','h']]},
 EGAC:{tz:-1,w:[['21:30','06:30','h']]},
 EGHI:{tz:-1,w:[['23:00','06:00','h']]},
 LIPH:{w:[['23:00','06:00','h']]},
 LIPB:{w:[['23:00','06:00','h']]},
 LSZR:{w:[['22:00','06:00','h']]},
 EDHI:{w:[['22:00','06:00','h']]},
 RJOO:{tz:8,w:[['21:00','07:00','h']]},
 LSZA:{w:[['22:30','06:00','h']]},
 LSGS:{w:[['22:00','06:00','h']]},
 EDNY:{w:[['22:00','06:00','h']]},
 KSNA:{tz:-9,w:[['22:00','07:00','h']]},
 KBUR:{tz:-9,w:[['22:00','07:00','s']]},
 KLGB:{tz:-9,w:[['23:00','07:00','h']]},
 CYTZ:{tz:-6,w:[['23:00','06:45','h']]},
 KSAN:{tz:-9,w:[['23:30','06:30','h','dep']]}};
const _cm=s=>{const[h,m]=s.split(':').map(Number);return h*60+m};
/* Trifft ein Zeitpunkt (ms) an einem Flughafen eine Sperrzeit? mode: 'dep' | 'arr' | undefined (beides) */
function cfHit(icao,ms,mode){const c=CURF[icao];if(!c)return null;const p=lp(ms+(c.tz||0)*HR),t=p.h*60+p.mi;let soft=null;
 for(const[f,u,k,m,d]of c.w){if(m&&mode&&m!==mode)continue;if(d&&!d.includes(p.wd))continue;const a=_cm(f),b=_cm(u),inn=a<b?t>=a&&t<b:t>=a||t<b;if(!inn)continue;
  const w={k,txt:`${f}–${u==='24:00'?'24:00':u}${d?' ('+d.join('/')+')':''}`,m};if(k==='h')return w;soft=soft||w}return soft}
const cfHard=(icao,ms,mode)=>{const w=cfHit(icao,ms,mode);return w&&w.k==='h'?w:null};
/* Kurztext für die Anzeige, z. B. „Sperrzeit 23:00–05:00“ */
function cfText(icao){const c=CURF[icao];if(!c)return'';const h=c.w.filter(w=>w[2]==='h'),s=c.w.filter(w=>w[2]==='s'),f=w=>`${w[0]}–${w[1]}${w[3]==='dep'?' Starts':w[3]==='arr'?' Landungen':''}${w[4]?' '+w[4].join('/'):''}`;
 return [h.length?'Sperrzeit '+h.map(f).join(', '):'',s.length?'Nachtbeschränkung '+s.map(f).join(', '):''].filter(Boolean).join(' · ')+(c.tz?' (Ortszeit)':'')}
/* Prüft einen Sektor {f,t,dep,arr}: liefert Sperrzeit-Konflikt oder null */
function cfSec(s){const a=cfHard(s.f,s.dep,'dep');if(a)return{ap:s.f,at:s.dep,what:'Start',w:a};const b=cfHard(s.t,s.arr,'arr');if(b)return{ap:s.t,at:s.arr,what:'Landung',w:b};return null}
function cfSoft(s){const a=cfHit(s.f,s.dep,'dep');if(a&&a.k==='s')return{ap:s.f,at:s.dep,what:'Start',w:a};const b=cfHit(s.t,s.arr,'arr');if(b&&b.k==='s')return{ap:s.t,at:s.arr,what:'Landung',w:b};return null}
const cfOk=p=>!!p&&(p.secs||[]).every(s=>!cfSec(s));
