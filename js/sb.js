/* Left Seat – Online-Anbindung der Web-Version (Supabase): Konto, Cloud-Spielstand, Multiplayer.
   Bietet dieselbe Schnittstelle wie die Datenbank der Claude-Version, damit mp.js für beide gleich läuft. */
const SB_URL='https://mjqzwnhpocswevukbjwm.supabase.co',SB_KEY='sb_publishable_VsrOY1py944E9l6GROBlkw_LveMnV6U';
const SB_LIB='js/vendor/supabase-2.120.0.js';
const SBX={c:null,sess:null,load:null};
function sbLoad(){if(window.supabase&&window.supabase.createClient)return Promise.resolve(true);if(SBX.load)return SBX.load;
 SBX.load=new Promise(res=>{const s=document.createElement('script');s.src=SB_LIB;s.onload=()=>res(true);s.onerror=()=>{SBX.load=null;res(false)};document.head.appendChild(s)});return SBX.load}
async function sbClient(){if(SBX.c)return SBX.c;if(!await sbLoad())return null;
 SBX.c=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'leftseat-auth'},
  realtime:{reconnectAfterMs:n=>[2000,5000,10000,30000][n-1]||60000,heartbeatIntervalMs:25000}});
 SBX.c.auth.onAuthStateChange((ev,s)=>{SBX.sess=s||null});return SBX.c}
async function sbSession(){const c=await sbClient();if(!c)return null;try{const{data}=await c.auth.getSession();SBX.sess=data.session||null}catch(e){SBX.sess=null}return SBX.sess}
const sbMail=()=>SBX.sess&&SBX.sess.user?SBX.sess.user.email:'';
const sbUid=()=>SBX.sess&&SBX.sess.user?SBX.sess.user.id:null;

/* Fehler in die Codes der Claude-Version übersetzen */
function sbErr(e){const x=new Error((e&&e.message)||'Fehler');const m=(e&&e.message)||'';
 x.code=e&&(e.code==='42501'||/row-level security|permission denied/i.test(m))?'invalid_argument':/quota|limit/i.test(m)?'quota_exceeded':(e&&e.code)||'unavailable';return x}
const sbOk=r=>{if(r&&r.error)throw sbErr(r.error);return r?r.data:null};
const sbSnap=(d)=>({exists:d!=null,metadata:{fromCache:false,hasPendingWrites:false},data:()=>d});

/* Pfade der Claude-Version → Tabellen */
function sbPath(p){const s=String(p).split('/');
 if(s[0]==='data'&&s[1]==='users'&&s[3]==='profile')return{t:'profiles',uid:s[2]};
 if(s[0]==='data'&&s[1]==='users'&&s[3]==='save')return{t:'saves',uid:s[2]};
 if(s[0]==='airlines'&&s.length===2)return{t:'airlines',aid:s[1]};
 if(s[0]==='airlines'&&s[2]==='members'&&s.length===4)return{t:'members',aid:s[1],uid:s[3]};
 if(s[0]==='airlines'&&s[2]==='members'&&s.length===3)return{t:'memberlist',aid:s[1]};
 if(s[0]==='airlines'&&s[2]==='locks')return{t:'locks',aid:s[1],name:s[3]};
 throw new Error('Unbekannter Pfad: '+p)}

async function sbGet(P){const c=SBX.c;
 if(P.t==='profiles'){const d=sbOk(await c.from('profiles').select('aid').eq('uid',P.uid).maybeSingle());return d&&d.aid?{aid:d.aid}:null}
 if(P.t==='saves'){const d=sbOk(await c.from('saves').select('at,body').eq('uid',P.uid).maybeSingle());return d?{at:+d.at,body:d.body}:null}
 if(P.t==='airlines'){const d=sbOk(await c.rpc('join_airline',{p_aid:P.aid}));return d?{state:d.state,rev:d.rev,by:d.by,at:d.at==null?null:+d.at}:null}
 throw new Error('get nicht möglich')}
async function sbAirRow(aid){const d=sbOk(await SBX.c.from('airlines').select('state,rev,by_uid,at').eq('aid',aid).maybeSingle());return d?{state:d.state,rev:d.rev,by:d.by_uid,at:d.at==null?null:+d.at}:null}
async function sbSet(P,v){const c=SBX.c;
 if(P.t==='profiles')return sbOk(await c.from('profiles').upsert({uid:P.uid,aid:v.aid||null}));
 if(P.t==='saves')return sbOk(await c.from('saves').upsert({uid:P.uid,at:v.at,body:v.body}));
 if(P.t==='members')return sbOk(await c.from('airline_members').upsert({aid:P.aid,uid:P.uid,data:v}));
 if(P.t==='airlines'){const row={state:v.state,rev:v.rev,by_uid:v.by,at:v.at};
  /* nur schreiben, wenn seitdem niemand anders gespeichert hat; sonst Stand zurückgeben zum Zusammenführen */
  const u=sbOk(await c.from('airlines').update(row).eq('aid',P.aid).eq('rev',v.rev-1).select('aid'));if(u&&u.length)return;
  const cur=await sbAirRow(P.aid);if(cur){const x=new Error('Stand veraltet');x.code='aborted';x.remote=cur;throw x}
  return sbOk(await c.from('airlines').insert(Object.assign({aid:P.aid,owner:sbUid()},row)))}
 throw new Error('set nicht möglich')}

/* Live-Abo: Postgres-Änderungen + Abfrage alle 30 s als Rückfallebene */
function sbWatch(name,table,filter,fetch,cb,err){let dead=false,tm=null;
 const run=async()=>{tm=null;if(dead)return;try{const v=await fetch();if(!dead)cb(v)}catch(e){if(!dead&&err)err(sbErr(e))}};
 const soon=()=>{if(!tm)tm=setTimeout(run,400)};
 const ch=SBX.c.channel(name+'-'+Math.random().toString(36).slice(2,8)).on('postgres_changes',{event:'*',schema:'public',table,filter},soon).subscribe();
 const iv=setInterval(run,30000);run();
 return()=>{dead=true;clearInterval(iv);clearTimeout(tm);try{SBX.c.removeChannel(ch)}catch(e){}}}

function sbDoc(path){const P=sbPath(path);return{
 get:async()=>sbSnap(await sbGet(P)),
 set:async v=>{await sbSet(P,v)},
 delete:async()=>{if(P.t==='profiles')return sbOk(await SBX.c.from('profiles').delete().eq('uid',P.uid));if(P.t==='members')return sbOk(await SBX.c.from('airline_members').delete().eq('aid',P.aid).eq('uid',P.uid));throw new Error('delete nicht möglich')},
 acquire:async o=>{const ok=sbOk(await SBX.c.rpc('acquire_lock',{p_aid:P.aid,p_name:P.name,p_ttl_ms:Math.round(o.ttlMs||90000)}));return{acquired:!!ok}},
 onSnapshot:(cb,err)=>{if(P.t!=='airlines')throw new Error('Abo nicht möglich');let first=true;
  return sbWatch('air',`airlines`,`aid=eq.${P.aid}`,async()=>{if(first){first=false;return sbGet(P)}return sbAirRow(P.aid)},d=>cb(sbSnap(d)),err)}}}
function sbCollection(path){const P=sbPath(path);return{
 onSnapshot:(cb,err)=>{if(P.t!=='memberlist')throw new Error('Abo nicht möglich');
  return sbWatch('crew','airline_members',`aid=eq.${P.aid}`,async()=>sbOk(await SBX.c.from('airline_members').select('uid,data').eq('aid',P.aid))||[],
   rows=>cb({docs:rows.map(r=>({id:r.uid,data:()=>r.data||{}}))}),err)}}}

/* Gleiche Schnittstelle wie window.claude */
const LSB={use:async n=>n==='db'?{doc:sbDoc,collection:sbCollection}:n==='user'?{id:async()=>sbUid()}:null};

/* ---------- Konto ---------- */
function sbMsg(e){const m=(e&&e.message)||'';
 if(/invalid login credentials/i.test(m))return 'E-Mail oder Passwort stimmt nicht.';
 if(/already registered|already been registered/i.test(m))return 'Diese E-Mail hat schon ein Konto. Melde dich einfach an.';
 if(/password should be|at least/i.test(m))return 'Das Passwort braucht mindestens 6 Zeichen.';
 if(/email not confirmed/i.test(m))return 'Bitte bestätige zuerst deine E-Mail.';
 if(/invalid.*email|unable to validate email/i.test(m))return 'Die E-Mail-Adresse sieht nicht richtig aus.';
 if(/rate limit|too many/i.test(m))return 'Zu viele Versuche. Warte kurz und probier es nochmal.';
 if(/signups not allowed|signup.*disabled/i.test(m))return 'Neue Konten sind gerade nicht möglich.';
 return 'Das hat nicht geklappt. Prüf deine Verbindung und versuch es nochmal.'}
async function sbAuth(kind,email,pw){const c=await sbClient();if(!c)return{err:'Die Online-Verbindung konnte nicht geladen werden.'};
 email=String(email||'').trim();pw=String(pw||'');if(!email||!pw)return{err:'Bitte E-Mail und Passwort eingeben.'};
 try{const r=kind==='up'?await c.auth.signUp({email,password:pw}):await c.auth.signInWithPassword({email,password:pw});
  if(r.error)return{err:sbMsg(r.error)};SBX.sess=r.data.session||null;
  if(!SBX.sess)return{info:'Fast geschafft: Wir haben dir eine E-Mail geschickt. Bestätige sie und melde dich dann an.'};return{ok:true}}
 catch(e){return{err:sbMsg(e)}}}
async function sbOut(){try{const c=await sbClient();if(c)await c.auth.signOut()}catch(e){}SBX.sess=null}
