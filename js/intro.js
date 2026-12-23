/* Left Seat – Startanimation
   Sonnenaufgang im Cockpitfenster, das Licht wandert über den Sitz, die Instrumente gehen an,
   vier Streifen fliegen ein, dann geht es durchs Fenster in die App.
   Aufruf:  LeftSeatIntro.play({ base: 'icons/intro/' })   → Promise, fertig sobald die App frei ist
   Tippen, Klicken oder eine Taste überspringt. Bewegt wird nur transform/opacity, damit es auch
   flüssig bleibt, während die App im Hintergrund lädt. */
(() => {
const NAVY = '#001044';
const EXIT = 2800, END = 3420;            // ms: Beginn und Ende des Übergangs in die App
const D = 1932, CUT = .765625;            // Maße der Zeichenvorlage, Höhe des Cockpitbilds im Quadrat

/* Bereiche des Cockpits, die nacheinander Licht bekommen: [Beginn, Dauer, Art, Umriss] */
const LIT = [
 [ 740,480,'', [[540,180],[1420,280],[1665,612],[1500,616],[1360,372],[862,276],[664,700],[668,772],[916,742],[886,768],[684,792],[650,745],[618,672],[796,270]]],
 [ 800,480,'', [[684,792],[886,768],[1000,690],[1240,630],[1500,612],[1770,596],[1770,634],[1390,650],[1090,712],[930,806],[694,836]]],
 [ 900,460,'', [[770,1110],[770,1020],[930,970],[960,780],[1130,780],[1130,960],[1235,1005],[1040,1105]]],
 [ 940,480,'', [[180,360],[610,360],[610,630],[540,645],[430,655],[250,672],[180,640]]],
 [1000,520,'', [[160,640],[250,672],[430,630],[444,694],[540,880],[650,1230],[620,1420],[160,1420]]],
 [ 960,520,'', [[430,630],[600,640],[850,1165],[790,1165],[690,880],[671,838],[650,795],[628,752],[606,711],[578,681],[444,694]]],
 [1060,520,'', [[600,1420],[640,1215],[850,1120],[1180,1070],[1340,1120],[1340,1300],[1250,1420]]],
 [1180,260,'on',[[1382,640],[1790,640],[1790,740],[1376,734]]],
 [1240,260,'on',[[1190,770],[1250,770],[1236,955],[1150,955]]],
 [1240,420,'tv',[[1262,755],[1490,760],[1450,985],[1230,965]]],
 [1360,420,'tv',[[1496,762],[1740,770],[1706,1005],[1460,985]]],
 [1420,260,'on',[[1450,1008],[1730,1020],[1690,1190],[1380,1150]]]
];
/* Schulterstreifen am Sitz, von unten nach oben – leuchten mit dem jeweiligen großen Balken auf */
const EPA = [
 [[512,826],[650,803],[672,840],[528,874]], [[490,782],[629,760],[650,797],[508,826]],
 [[468,738],[607,716],[629,755],[488,780]], [[444,695],[577,680],[606,712],[466,738]]
];
/* Die vier großen Balken von unten nach oben: links/rechts oben, links/rechts unten, y1, y2 (von 1536) */
const BAR = [
 [317,1219,342,1195,1369,1416],[275,1261,301,1236,1291,1338],[233,1304,257,1279,1212,1258],[190,1348,214,1322,1131,1179]
];
const HOLE = '44.79% 14.76%,69.49% 18.32%,69.89% 18.42%,70.25% 18.56%,70.59% 18.72%,70.90% 18.91%,71.19% 19.13%,71.45% 19.37%,71.70% 19.64%,71.93% 19.93%,72.15% 20.25%,79.23% 31.97%,77.07% 32.12%,74.79% 32.30%,72.42% 32.49%,70.00% 32.70%,67.56% 32.93%,65.14% 33.19%,62.77% 33.48%,60.49% 33.81%,58.34% 34.16%,56.82% 34.46%,55.53% 34.75%,54.37% 35.06%,52.95% 35.40%,51.99% 35.76%,51.09% 36.16%,50.25% 36.58%,49.45% 37.05%,48.68% 37.56%,47.91% 38.11%,47.33% 38.56%,36.56% 39.59%,36.06% 39.54%,35.63% 39.42%,35.28% 39.23%,35.01% 38.97%,34.80% 38.67%,34.67% 38.31%,34.61% 37.91%,34.62% 37.48%,34.70% 37.02%,36.25% 33.38%,40.49% 23.26%,44.20% 15.30%,44.25% 15.20%,44.31% 15.09%,44.36% 15.00%,44.42% 14.93%,44.47% 14.87%,44.53% 14.83%,44.59% 14.80%,44.65% 14.78%,44.72% 14.77%,44.79% 14.76%';
const WORD = 'M54 -12V-688Q54 -693 58 -696Q61 -700 66 -700H158Q163 -700 166 -696Q170 -693 170 -688V-105Q170 -100 175 -100H391Q396 -100 400 -96Q403 -93 403 -88V-12Q403 -7 400 -4Q396 0 391 0H66Q61 0 58 -4Q54 -7 54 -12ZM956 -600H740Q735 -600 735 -595V-406Q735 -401 740 -401H868Q873 -401 876 -398Q880 -394 880 -389V-312Q880 -307 876 -304Q873 -300 868 -300H740Q735 -300 735 -295V-105Q735 -100 740 -100H956Q961 -100 964 -96Q968 -93 968 -88V-12Q968 -7 964 -4Q961 0 956 0H631Q626 0 622 -4Q619 -7 619 -12V-688Q619 -693 622 -696Q626 -700 631 -700H956Q961 -700 964 -696Q968 -693 968 -688V-612Q968 -607 964 -604Q961 -600 956 -600ZM1540 -600H1325Q1320 -600 1320 -595V-406Q1320 -401 1325 -401H1452Q1457 -401 1460 -398Q1464 -394 1464 -389V-312Q1464 -307 1460 -304Q1457 -300 1452 -300H1325Q1320 -300 1320 -295V-12Q1320 -7 1316 -4Q1313 0 1308 0H1216Q1211 0 1208 -4Q1204 -7 1204 -12V-688Q1204 -693 1208 -696Q1211 -700 1216 -700H1540Q1545 -700 1548 -696Q1552 -693 1552 -688V-612Q1552 -607 1548 -604Q1545 -600 1540 -600ZM2140 -688V-612Q2140 -607 2136 -604Q2133 -600 2128 -600H2001Q1996 -600 1996 -595V-12Q1996 -7 1992 -4Q1989 0 1984 0H1892Q1887 0 1884 -4Q1880 -7 1880 -12V-595Q1880 -600 1875 -600H1755Q1750 -600 1746 -604Q1743 -607 1743 -612V-688Q1743 -693 1746 -696Q1750 -700 1755 -700H2128Q2133 -700 2136 -696Q2140 -693 2140 -688ZM2681 -173V-199Q2681 -204 2684 -208Q2688 -211 2693 -211H2784Q2789 -211 2792 -208Q2796 -204 2796 -199V-179Q2796 -140 2816 -116Q2835 -92 2866 -92Q2897 -92 2917 -114Q2937 -137 2937 -174Q2937 -200 2926 -219Q2915 -238 2895 -255Q2875 -272 2831 -304Q2781 -340 2750 -368Q2720 -396 2700 -436Q2679 -475 2679 -527Q2679 -610 2729 -659Q2779 -708 2861 -708Q2944 -708 2995 -656Q3046 -605 3046 -520V-496Q3046 -491 3042 -488Q3039 -484 3034 -484H2944Q2939 -484 2936 -488Q2932 -491 2932 -496V-522Q2932 -561 2912 -584Q2893 -608 2861 -608Q2831 -608 2812 -586Q2793 -565 2793 -527Q2793 -491 2814 -466Q2834 -441 2894 -397Q2955 -352 2986 -324Q3017 -295 3034 -261Q3051 -227 3051 -180Q3051 -95 3000 -44Q2949 8 2866 8Q2783 8 2732 -42Q2681 -92 2681 -173ZM3622 -600H3406Q3401 -600 3401 -595V-406Q3401 -401 3406 -401H3534Q3539 -401 3542 -398Q3546 -394 3546 -389V-312Q3546 -307 3542 -304Q3539 -300 3534 -300H3406Q3401 -300 3401 -295V-105Q3401 -100 3406 -100H3622Q3627 -100 3630 -96Q3634 -93 3634 -88V-12Q3634 -7 3630 -4Q3627 0 3622 0H3297Q3292 0 3288 -4Q3285 -7 3285 -12V-688Q3285 -693 3288 -696Q3292 -700 3297 -700H3622Q3627 -700 3630 -696Q3634 -693 3634 -688V-612Q3634 -607 3630 -604Q3627 -600 3622 -600ZM4141 -11 4122 -116Q4122 -121 4116 -121H3970Q3964 -121 3964 -116L3945 -11Q3944 0 3932 0H3841Q3827 0 3830 -13L3978 -689Q3980 -700 3991 -700H4097Q4108 -700 4110 -689L4258 -13V-9Q4258 0 4247 0H4154Q4142 0 4141 -11ZM3987 -212H4098Q4104 -212 4103 -217L4045 -533Q4044 -536 4042 -536Q4040 -536 4039 -533L3982 -217Q3981 -212 3987 -212ZM4847 -688V-612Q4847 -607 4844 -604Q4840 -600 4835 -600H4708Q4703 -600 4703 -595V-12Q4703 -7 4700 -4Q4696 0 4691 0H4599Q4594 0 4590 -4Q4587 -7 4587 -12V-595Q4587 -600 4582 -600H4462Q4457 -600 4454 -604Q4450 -607 4450 -612V-688Q4450 -693 4454 -696Q4457 -700 4462 -700H4835Q4840 -700 4844 -696Q4847 -693 4847 -688Z';

const CSS = `
.lsi{position:fixed;inset:0;z-index:99999;overflow:hidden;contain:strict;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.lsi.in{position:absolute}
.lsi *{position:absolute;margin:0;padding:0;border:0;box-sizing:border-box;max-width:none;pointer-events:none}
.lsi .bg{inset:0;background:${NAVY}}
.lsi .st{left:50%;top:50%;width:var(--s);height:var(--s);margin:calc(var(--s)*-.575) 0 0 calc(var(--s)*-.5);transform-origin:55.1% 30.6%;visibility:hidden}
.lsi.go .st{visibility:visible}
.lsi .an{will-change:transform,opacity}
.lsi .ln{left:-150%;width:410%;top:30.45%;height:max(2px,.42%);transform-origin:50% 50%;background:linear-gradient(90deg,#ff8a3c00,#ff8a3c66 22%,#ffb454 40%,#fff3c8 50%,#ffb454 60%,#ff8a3c66 78%,#ff8a3c00)}
.lsi .wi{left:0;top:0;width:100%;height:100%;clip-path:polygon(${HOLE})}
.lsi .sk{left:33.008%;top:13.477%;width:47.852%;height:27.539%}
.lsi .nt{background:#030a2a}
.lsi .gl{left:35.1%;top:10.6%;width:40%;height:40%;border-radius:50%;background:radial-gradient(closest-side,#ffe9a8,#ffb04acc 22%,#ff7a3c66 52%,#ff7a3c00)}
.lsi .su{left:51.86%;top:29.49%;width:6.446%;height:6.446%;border-radius:50%;background:linear-gradient(#ffe353,#ffd84a)}
.lsi .cl{left:33.008%;top:30.664%;width:47.852%;height:10.352%}
.lsi .co{left:0;top:0;width:100%;height:${CUT*100}%}
.lsi .li{overflow:hidden}
.lsi .ba{overflow:hidden;background:linear-gradient(#fffbd0 0,#fff3b000 9%,#fff3b000 90%,#fff3b088),linear-gradient(90deg,#e29c37 2%,#f2b54b 12%,#fac65a 21%,#fbd36b 31%,#fcdf86 40%,#fceaa6 50%,#fce9a4 60%,#fcdc7e 69%,#fbcd64 79%,#f6bd52 88%,#e9a53e 98%)}
.lsi .sh{top:0;left:0;width:26%;height:100%;background:linear-gradient(100deg,#fff0,#fffffff0 50%,#fff0)}
.lsi .wo{left:28%;top:96.1%;width:44%;height:6.573%;overflow:visible}
.lsi .bl{left:-34.9%;top:-59.4%;width:180%;height:180%;border-radius:50%;background:radial-gradient(closest-side,#ffe2a6b0,#ff9e5a80 14%,#c0628080 28%,#6a4a9466 46%,#35409433 70%,#20308000)}
`;

const el = (p, c, tag = 'div') => { const e = document.createElement(tag); e.className = c; p.appendChild(e); return e; };
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

function play(opt = {}) {
 const base = opt.base || 'intro/', v = opt.v ? '?v=' + opt.v : '', host = opt.target || document.body;
 if (!document.getElementById('lsi-css')) { const s = document.createElement('style'); s.id = 'lsi-css'; s.textContent = CSS; document.head.appendChild(s); }
 const root = el(host, 'lsi' + (opt.target ? ' in' : '')); root.setAttribute('aria-hidden', 'true');
 const bg = el(root, 'bg'), st = el(root, 'st an');
 const size = () => { const w = root.clientWidth, h = root.clientHeight; root.style.setProperty('--s', Math.min(w * 1.08, h * .8) + 'px'); };
 size(); const ro = new ResizeObserver(size); ro.observe(root);
 /* Statusleiste während der Animation im Blau des Logos */
 const meta = !opt.target && document.querySelector('meta[name=theme-color]'), was = meta && meta.content; if (meta) meta.content = NAVY;

 const need = [], img = (p, c, n) => { const i = el(p, c, 'img'); i.alt = ''; i.src = base + n + '.webp' + v; need.push(i.decode()); return i; };
 const A = [], an = (e, from, dur, frames, ease = 'cubic-bezier(.22,.7,.2,1)') => { e.classList.add('an'); A.push([e, frames, { delay: from, duration: dur, easing: ease, fill: 'both' }]); };

 /* Lichtstreif am Horizont */
 const ln = el(st, 'ln'); an(ln, 40, 960, [{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'scaleX(.35)', opacity: 1, offset: .2 }, { transform: 'scaleX(1)', opacity: 1, offset: .55 }, { transform: 'scaleX(1)', opacity: 0 }]);

 /* Blick aus dem Fenster */
 const wi = el(st, 'wi'); an(wi, 240, 380, [{ opacity: 0 }, { opacity: 1 }], 'ease');
 img(wi, 'sk', 'sky');
 const n1 = el(wi, 'sk nt'); an(n1, 340, 960, [{ opacity: 1 }, { opacity: 0 }], 'cubic-bezier(.4,0,.5,1)');
 const gl = el(wi, 'gl'); an(gl, 340, 1500, [{ transform: 'scale(.25)', opacity: 0 }, { transform: 'scale(.9)', opacity: .85, offset: .5 }, { transform: 'scale(1.1)', opacity: 0 }], 'ease-in-out');
 const su = el(wi, 'su'); an(su, 460, 1000, [{ transform: 'translateY(26%)' }, { transform: 'translateY(0)' }]);
 const cb = el(wi, 'cl'); img(cb, 'cx', 'clouds').style.cssText = 'left:0;top:0;width:100%;height:100%';
 an(cb, 240, 2560, [{ transform: 'translateX(2.4%) scale(1.03)' }, { transform: 'none' }], 'cubic-bezier(.2,.5,.3,1)');
 const n2 = el(wi, 'cl nt'); an(n2, 560, 900, [{ opacity: .94 }, { opacity: 0 }], 'ease-in-out');

 /* Cockpit: erst Nachtansicht, dann Licht bereichsweise, am Ende das komplette Logo */
 const co = img(st, 'co', 'nacht'); an(co, 360, 480, [{ opacity: 0 }, { opacity: 1 }], 'ease');
 const patch = poly => {
  const xs = poly.map(p => p[0] / D), ys = poly.map(p => Math.min(p[1] / D, CUT)), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
  const d = el(st, 'li'); d.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%;clip-path:polygon(${xs.map((a, i) => ((a - x) / w * 100).toFixed(2) + '% ' + ((ys[i] - y) / h * 100).toFixed(2) + '%')})`;
  img(d, '', 'cockpit').style.cssText = `width:${100 / w}%;height:${CUT / h * 100}%;left:${-x / w * 100}%;top:${-y / h * 100}%`;
  return d;
 };
 for (const [t, d, kind, poly] of LIT) an(patch(poly), t, d,
  kind === 'tv' ? [{ opacity: 0 }, { opacity: .7, offset: .18 }, { opacity: .15, offset: .34 }, { opacity: .85, offset: .55 }, { opacity: .6, offset: .68 }, { opacity: 1 }] : [{ opacity: 0 }, { opacity: 1 }], kind ? 'linear' : 'ease-in-out');
 EPA.forEach((p, i) => an(patch(p), 1690 + i * 95, 260, [{ opacity: 0 }, { opacity: 1 }], 'ease-out'));
 an(img(st, 'co', 'cockpit'), 2060, 260, [{ opacity: 0 }, { opacity: 1 }], 'ease');

 /* Vier Streifen */
 const far = -(root.clientWidth / 2 + parseFloat(getComputedStyle(root).getPropertyValue('--s')) * .4);
 BAR.forEach(([a, b, c, d, y1, y2], i) => {
  const w = b - a, e = el(st, 'ba');
  e.style.cssText = `left:${a / 15.36}%;top:${y1 / 15.36}%;width:${w / 15.36}%;height:${(y2 - y1) / 15.36}%;clip-path:polygon(0 0,100% 0,${(d - a) / w * 100}% 100%,${(c - a) / w * 100}% 100%)`;
  an(e, 1440 + i * 95, 560, [{ transform: `translateX(${far}px)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'none', opacity: 1 }], 'cubic-bezier(.12,.75,.15,1)');
  an(el(e, 'sh'), 2120 + (3 - i) * 45, 620, [{ transform: 'translateX(-110%)' }, { transform: 'translateX(400%)' }], 'cubic-bezier(.45,.1,.4,1)');
 });

 /* Schriftzug */
 if (opt.name !== false) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '54 -708 4793 716'); s.setAttribute('class', 'wo'); st.appendChild(s);
  s.innerHTML = `<path fill="#fceaa6" d="${WORD}"/>`;
  an(s, 1960, 520, [{ transform: 'translateY(45%)', opacity: 0 }, { transform: 'none', opacity: 1 }]);
 }

 /* Lichtschein, sanfte Kamerafahrt und Übergang durchs Fenster in die App */
 const bl = el(st, 'bl'); an(bl, 420, 1500, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(.95)', opacity: .8, offset: .45 }, { transform: 'scale(1.1)', opacity: 0 }], 'ease-in-out');
 const cam = END, k = t => t / cam;
 A.push([st, [{ transform: 'scale(1.09)', opacity: 1, easing: 'cubic-bezier(.2,.6,.25,1)' }, { transform: 'scale(1)', opacity: 1, offset: k(2300) }, { transform: 'scale(1)', opacity: 1, offset: k(EXIT), easing: 'cubic-bezier(.55,0,.85,.45)' }, { transform: 'scale(2.7)', opacity: 1, offset: k(EXIT + 330), easing: 'cubic-bezier(.3,.3,.6,1)' }, { transform: 'scale(6)', opacity: 0 }], { duration: cam, fill: 'both' }]);
 A.push([bg, [{ opacity: 1 }, { opacity: 1, offset: k(EXIT + 230), easing: 'ease-in-out' }, { opacity: 0 }], { duration: cam, fill: 'both' }]);

 let run = [], over = false, done; const end = new Promise(r => done = r);
 const finish = () => { if (over) return; over = true; ro.disconnect(); removeEventListener('keydown', skip); root.remove(); if (meta && meta.content === NAVY) meta.content = was; done(); };
 const skip = () => { if (run.length && run[0].currentTime < EXIT) run.forEach(a => a.currentTime = EXIT); };
 const seek = t => run.forEach(a => { a.pause(); a.currentTime = t; });
 root.addEventListener('click', skip); if (!opt.target) addEventListener('keydown', skip);

 /* Höchstens 2,5 s auf die Bilder warten – die App darf nie an der Animation hängen */
 const ready = Promise.race([Promise.all(need), new Promise((_, no) => setTimeout(no, 2500))]).then(() => {
  if (over) return;
  root.classList.add('go');
  run = A.map(([e, f, o]) => { const a = e.animate(f, o); if (opt.paused) a.pause(); return a; });
  if (opt.paused) return;
  if (calm()) { seek(EXIT); setTimeout(() => root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'both' }).finished.then(finish, finish), 900); return; }
  run[run.length - 1].finished.then(finish, finish);
 }).catch(finish);
 return { ready, seek, skip, stop: finish, finished: end, length: END };
}
window.LeftSeatIntro = { play };
})();
