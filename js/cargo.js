/* Left Seat – Cargo-Ops: Frachter, Frachtarten, Fracht-Drehkreuze, Wartung & Überführungen (Stammdaten + Helfer) */
/* zusätzliche Fracht-Drehkreuze */
`EBLG|Lüttich|Lüttich|50.637|5.443|3690|2|cf|
EBOS|Ostende-Brügge|Ostende|51.199|2.862|3200|1|cf|
KMEM|Memphis|Memphis|35.042|-89.977|3389|3|cf|
KSDF|Louisville|Louisville|38.174|-85.736|3624|3|cf|
KCVG|Cincinnati/Northern Kentucky|Cincinnati|39.049|-84.668|3658|3|cf|`.split('\n').forEach(l=>{const p=l.trim().split('|');if(A[p[0]])return;const a={i:p[0],n:p[1],c:p[2],lat:+p[3],lon:+p[4],rwy:+p[5],sz:+p[6],tags:['city'],q:[]};A[a.i]=a;APL.push(a)});
['EDDP','EDDK','EDDF','ELLX','EDFH','EBLG','EBOS','PANC','VHHH','OMDB','OTHH','RKSI','ZSPD','KMIA','KORD','EHAM','LIMC','LFPG','KMEM','KSDF','KCVG','KJFK','KLAX','LTFM','WSSS','HAAB','FAOR','SBGR','EGSS','LEZL'].forEach(i=>{if(A[i]&&!A[i].tags.includes('cargo'))A[i].tags.push('cargo')});
const isCargoHub=a=>a.tags.includes('cargo');
/* Frachter: Payload in kg (pl), pax = 0 */
function PF(n,mfr,cls,range,kt,rwy,burn,icao,oew,mzfw,mtow,mlw,fuel,ceil,pl,sb,note){return Object.assign(P('air',n,mfr,cls,range,kt,0,rwy,burn,icao,oew,mzfw,mtow,mlw,fuel,ceil,note||'Frachter'),{cargo:1,pl,sb:sb||icao})}
[PF('72-600F','ATR','R',900,275,1400,650,'AT76',12950,21000,23000,22350,5000,250,9000),
 PF('737-800BCF','Boeing','N',2000,453,2300,2500,'B738',43000,66200,79000,66300,20800,410,23900),
 PF('A321P2F','Airbus','N',1900,450,2300,2600,'A321',48500,76500,93500,77800,23500,390,28000),
 PF('A300-600F','Airbus','W',2650,470,2500,5600,'A306',80000,129000,170500,140000,54900,400,48000),
 PF('767-300F','Boeing','W',3250,470,2800,5000,'B763',86000,140000,186900,147900,73000,430,52000),
 PF('A330-200F','Airbus','W',4000,470,2800,5600,'A332',109000,178000,233000,182000,109000,410,69000),
 PF('777F','Boeing','W',4970,490,3200,7000,'B77L',144400,248100,347800,260800,145500,431,102000),
 PF('747-8F','Boeing','W',4120,490,3300,9500,'B748',197000,329000,447700,346000,182000,430,132000)].forEach(a=>{ACS.push(a);if(!SBT.includes(a.sb))SBT.push(a.sb)});
const isFr=a=>!!(a&&(a.cargo||a.pl&&!a.pax));
const plOf=a=>a.pl||Math.max(0,(a.mzfw||0)-(a.oew||0)-200);
/* Umbau Passagier → Frachter (P2F) bei den Elbe Flugzeugwerken in Dresden */
const CONV={'737-800':'737-800BCF','A321neo':'A321P2F','A300-600R':'A300-600F'};
const convKey=a=>{const t=CONV[a.n];if(!t)return null;const i=ACS.findIndex(x=>x.n===t);return i>=0?'p'+i:null};
/* Frachtarten */
const CG={GEN:{n:'Stückgut',note:'Stückgut auf Paletten und ULDs.',pay:1,land:1,pun:1},
DG:{n:'Gefahrgut (DG)',note:'Gefahrgut an Bord: Notoc prüfen und unterschreiben, Klassen 3 und 9.',pay:1.2,land:1,pun:1},
AVI:{n:'Lebende Tiere (AVI)',note:'Pferde an Bord: Frachtraum 18 °C, sanft rollen und landen.',pay:1.25,land:1.6,pun:1},
PER:{n:'Verderblich (PER)',note:'Frischfisch und Blumen: Kühlkette, Pünktlichkeit ist alles.',pay:1.15,land:1,pun:1.6},
PIL:{n:'Pharma 2–8 °C',note:'Impfstoffe in aktiven Kühlcontainern, Temperatur überwachen.',pay:1.3,land:1.3,pun:1.3},
HEA:{n:'Übergröße (HEA)',note:'Triebwerk auf dem Hauptdeck: Schwerpunkt und Verzurrung prüfen.',pay:1.2,land:1.2,pun:1},
MAL:{n:'Post',note:'Express-Post: festes Zeitfenster am Ziel.',pay:1.05,land:1,pun:1.5},
VAL:{n:'Wertfracht',note:'Wertfracht unter Bewachung, Übergabe an der Parkposition.',pay:1.3,land:1.1,pun:1.2}};
const CGW={GEN:5,DG:2,AVI:.6,PER:1.5,PIL:1,HEA:.8,MAL:1.5,VAL:.4};
const cgPick=seed=>{const ks=Object.keys(CGW),t=ks.reduce((s,k)=>s+CGW[k],0);let r=(seed==null?Math.random():seed)*t;for(const k of ks){r-=CGW[k];if(r<=0)return k}return'GEN'};
/* Wartung */
const MRO={EDDH:'Hamburg',EINN:'Shannon',EDDC:'Dresden (Umbau)'};
const ACHK={R:40000,N:70000,W:180000},CCHK={R:900000,N:1600000,W:4500000},P2FC={N:6e6,W:12e6},A_INT=500,C_INT=3000;
const cgLine=(kg,cg)=>`${(kg/1000).toLocaleString('de-DE',{maximumFractionDigits:1})} t ${CG[cg]?CG[cg].n:'Fracht'}`;
/* Privatjet: Fracht-Charter-Kunden (fiktiv) */
[{id:'aerotech',n:'AeroTech MRO (AOG-Service)',k:'crg',t:1,p:[0,0],pref:['hub','cargo'],s:1.8,cg:['GEN','HEA'],kg:[60,900],urgent:1},
 {id:'medivia',n:'Medivia Pharma',k:'crg',t:1,p:[0,0],pref:['city','cargo'],s:1.6,cg:['PIL'],kg:[40,600]},
 {id:'brandt',n:'Kunstspedition Brandt',k:'crg',t:2,p:[0,0],pref:['city','resort'],s:1.3,cg:['VAL'],kg:[100,1200]},
 {id:'velo',n:'Scuderia Velo Racing',k:'crg',t:2,p:[0,0],pref:['city','hub'],s:1.5,cg:['GEN','HEA'],kg:[300,2000]}].forEach(c=>{CU.push(c);CX[c.id]=c});
N.crg=['Fracht'];
