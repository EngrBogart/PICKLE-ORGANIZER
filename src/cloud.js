/* ---- login and online saving ----
   Everything is still saved in this browser first, so courts and scores keep working without internet.
   After signing in, sessions are also kept online (Supabase) and shared between that account's devices.
   Each organizer sees their own sessions. The account marked sees_all in the database sees everyone's.
   The address and key below are meant to be public. What protects the data is the access rules in supabase/migrations. */
const CLOUD={url:'https://wbtuzsdxhsheiauepzcd.supabase.co',key:'sb_publishable_iGpPKQbWtBqHENnxkq3yiA_fzDZSg0Q'};
const cloudOn=(()=>{try{return self===window.top}catch(e){return false}})(); // not inside another page
const AKEY=KEY+'-login',MKEY=KEY+'-online',XKEY=KEY+'-deleted',UKEY=KEY+'-user',CKEY=KEY+'-crew',J=JSON.stringify;
const get=(k,or)=>{try{return JSON.parse(localStorage.getItem(k))??or}catch(e){return or}};
const put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,J(v))}catch(e){saveBad=true;throw err('full')}};
const err=(kind,msg)=>Object.assign(Error(msg||kind),{kind});
let who=get(AKEY,null),lg={email:'',e:'',busy:false};
const AGAIN='Please sign in again. Nothing saved on this device was lost.';
/* the login service only knows emails, so a username is stored as one that can never receive mail */
const NOMAIL='@pickle-organizer.invalid',mailOf=x=>x.includes('@')?x:x.replace(/\s/g,'').toLowerCase()+NOMAIL,nameOf=m=>(m||'').replace(NOMAIL,'');
lg.email=nameOf(who?.email);
const gated=()=>cloudOn&&!who&&!LINK;

/* ---- talking to the server ---- */
async function call(path,{method='GET',body,token,head}={}){let r;
 try{r=await fetch(CLOUD.url+path,{method,body,signal:AbortSignal.timeout?.(20000),headers:{apikey:CLOUD.key,...(token&&{Authorization:'Bearer '+token}),...(body&&{'Content-Type':'application/json'}),...head}})}catch(e){throw err('offline')}
 if(r.status>=500)throw err('down');
 let j=null;try{j=await r.json()}catch(e){if(r.ok&&r.status!=204)throw err('offline')}
 return{ok:r.ok,status:r.status,j}}
const inPage={};
const lock=(n,f)=>navigator.locks?navigator.locks.request(KEY+n,f):inPage[n]=(inPage[n]||Promise.resolve()).catch(()=>{}).then(f);
const keep=(j,old)=>{who={at:j.access_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1000,id:j.user?.id||old?.id,email:j.user?.email||old?.email};put(AKEY,who);skinFrom(j.user)};
/* the login ended on the server: ask to sign in again, and keep what this browser saved */
function expire(msg){who=null;try{put(AKEY,null)}catch(e){}lg.e=msg;close();render()}
const token=(fresh)=>lock('-token',async()=>{who=get(AKEY,null);if(!who)throw err('out');if(!fresh&&who.exp-Date.now()>60000)return who.at;
 const r=await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:J({refresh_token:who.rt})});
 if(!get(AKEY,null))throw err('out');
 if(r.ok){keep(r.j,who);return who.at}
 if(r.status==429)throw err('down');
 expire(AGAIN);throw err('out')});
async function rest(path,o={}){const me=who?.id;let r=await call('/rest/v1/'+path,{...o,token:await token()});
 if(r.status==401)r=await call('/rest/v1/'+path,{...o,token:await token(true)});
 if(!me||get(AKEY,null)?.id!=me)throw err('out'); // signed out while waiting, maybe in another window
 return r}
const good=r=>{if(!r.ok)throw err(r.status==429?'down':'refused');return r.j};
const organizer=async()=>good(await rest('organizers?select=user_id')).length>0;

/* ---- two devices changed the same session: combine both ---- */
const isObj=x=>x&&typeof x=='object',same=(a,b)=>a===b||isObj(a)&&isObj(b)&&Array.isArray(a)==Array.isArray(b)&&[...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>same(a[k],b[k]));
const EASY=['courts','name','date','lock'],idOf=(k,x)=>k=='live'?x.div+':'+x.id:x.id;
/* b: the version both started from, m: mine, t: theirs. `up` is the name of the list or object that k is in */
function mix(b,m,t,note,k='',up=''){if(same(m,t)||same(m,b))return t;if(same(t,b))return m;
 if(up=='res'){note.two=true;return t}if(up=='live'&&b&&m&&t)return same(m.pt,b.pt)?t:{...t,pt:m.pt}; // whoever saved first, but a point just scored here stays
 if(up=='live'||EASY.includes(k))return t; // small things: whoever saved first
 const all=[b,m,t];
 if(k=='log')return[...m.slice(0,Math.max(0,m.length-b.length)),...t];
 if(all.every(l=>Array.isArray(l)&&l.every(x=>isObj(x)&&x.id))){const[B,M,T]=all.map(l=>new Map(l.map(x=>[idOf(k,x),x])));return[...new Set([...T.keys(),...M.keys()])].map(i=>mix(B.get(i),M.get(i),T.get(i),note,'',k)).filter(Boolean)}
 if(all.every(x=>isObj(x)&&!Array.isArray(x))){const o={};for(const i of new Set([...Object.keys(t),...Object.keys(m)])){const v=mix(b[i],m[i],t[i],note,i,k);if(v!==undefined)o[i]=v}return o}
 throw err('clash')}
/* in open play the games still to come are worked out again, so they never count as a difference */
const firm=s=>{s=clone(s);s.S.D.forEach((d,i)=>{if(!isOpen(d))return;d.gm=d.gm.filter(m=>d.res[m.id]||s.S.live.some(l=>l.div==i&&l.id==m.id));d.teams=d.teams.filter(t=>d.gm.some(m=>m.a==t.id||m.b==t.id))});return s};
/* gives the combined session, or null when the two can't be combined safely */
function merge(b,m,t){const note={};try{const s=mix(firm(b),firm(m),firm(t),note);if(!okRemote(s))return null;const z=s.S.D.map(calc),court=new Set();
  if(s.S.D.some((d,i)=>[...d.gm,...d.ms].some(x=>z[i][x.id].stale)))return null;
  s.S.live=s.S.live.filter(l=>z[l.div][l.id]?.st=='ready'&&l.court<=s.S.courts&&!court.has(l.court)&&court.add(l.court));
  return{s,two:note.two}}catch(e){return null}}
const okRemote=s=>isObj(s)&&okSession(s)&&s.S.live.every(l=>okN(l.court)&&l.court>0&&Number.isFinite(l.at)&&Number.isFinite(l.el));

/* ---- keeping this browser and the server the same ----
   For each session we remember the online version we last had and its text (`base`). A session that no longer
   matches its `base` has changes to send. The server only takes them if nobody saved a newer version since. */
let net='',dirty=true,onlineAt=0,syncing=null,timer=0,again=false;const unreadable=new Map();
const signed=()=>cloudOn&&(LINK?!linkOff:!!who); // may talk to the server
const soon=(ms=1000)=>{if(!signed())return;clearTimeout(timer);timer=setTimeout(sync,ms)};
const changed=()=>{dirty=true;soon()}; // called by save()
function sync(){if(!signed())return Promise.resolve();if(syncing)return again=true,syncing;clearTimeout(timer);again=false;
 return syncing=lock('-sync',LINK?linkRound:round).then(()=>{net='ok';onlineAt=Date.now()},e=>{if(!e.kind)console.error(e);net=e.kind||'refused'}).finally(()=>{syncing=null;if(signed())V.home&&LINK?render():foot();if(again)soon(1500);else if(dirty||!document.hidden)soon(LINK&&!scorer()?10000:5000)}) // look for other devices' changes while the page is showing
}
async function round(){await skinSync();adopt();const meta=get(MKEY,{}),has=id=>DB.list.some(s=>s.id==id),gone=()=>get(XKEY,[]);
 for(const id in meta)if(!has(id)&&!gone().includes(id))delete meta[id]; // lost here without being deleted: fetch it again
 const rows=good(await rest('tournaments?select=id,version,deleted,owner'));
 if(!rows.length&&!await organizer()){expire('This account is not on the organizer list.');throw err('out')}
 await credit(rows);const kept=lost(meta,rows);
 const wait=new Set(rows.filter(r=>meta[r.id]?.v!==r.version&&!(r.deleted&&!meta[r.id]&&!has(r.id))).map(r=>r.id)),ask=[...wait].filter(id=>unreadable.get(id)!==rows.find(r=>r.id==id).version);
 for(let i=0;i<ask.length;i+=10){const full=good(await rest(`tournaments?select=id,version,deleted,data&id=in.(${ask.slice(i,i+10).join()})`));
  if(dlg&&!['acct','share'].includes(dlg.k)){again=true;break} // don't change things under an open form
  pull(full,meta).forEach(id=>wait.delete(id))}
 kept.forEach(id=>wait.add(id));let left=wait.size;adopt();
 for(const s of[...DB.list]){const j=J(s),m=meta[s.id];if(m?.base==j||wait.has(s.id))continue;
  const r=await rest(m?`tournaments?select=version&id=eq.${s.id}&version=eq.${m.v}`:'tournaments?select=version',{method:m?'PATCH':'POST',body:m?`{"data":${j}}`:`{"id":"${s.id}","data":${j}}`,head:{Prefer:'return=representation'}});
  if(r.status==409||r.ok&&!r.j.length){again=true;left++; // someone saved first: fetch theirs, then combine
   if(r.status==409&&taken.has(s.id)){const x=DB.list.find(x=>x.id==s.id),id=uid();if(x){if(V.sid==x.id)V.sid=id;x.id=id;save()}}else if(r.status==409)taken.add(s.id);continue} // still not ours to fetch: another account has that id
  meta[s.id]={v:good(r)[0].version,base:j};put(MKEY,meta)}
 for(const id of gone()){if(wait.has(id))continue;
  if(meta[id]){const r=good(await rest(`tournaments?select=version&id=eq.${id}&version=eq.${meta[id].v}`,{method:'PATCH',body:'{"deleted":true,"data":null}',head:{Prefer:'return=representation'}}));if(!r.length){again=true;continue}delete meta[id]}
  put(MKEY,meta);put(XKEY,gone().filter(x=>x!=id))}
 put(MKEY,meta);adopt();dirty=left>0||DB.list.some(s=>meta[s.id]?.base!=J(s))}
/* who made each session, for the account that sees everyone's */
let crew=get(CKEY,{n:{},o:{}});const taken=new Set(),asked=new Set();
const madeBy=id=>id in crew.o?crew.n[crew.o[id]]||'a removed organizer':'';
async function credit(rows){const o=Object.fromEntries(rows.filter(r=>!r.deleted&&r.owner!=who.id).map(r=>[r.id,r.owner])),n={...crew.n},miss=Object.values(o).filter(x=>x&&!n[x]&&!asked.has(x));
 if(miss.length){for(const x of good(await rest('organizers?select=user_id,name')))n[x.user_id]=x.name;miss.forEach(x=>asked.add(x))}
 if(!same(crew,{n,o})){crew={n,o};put(CKEY,crew);if(V.home&&!dlg)render()}}
/* sessions that were online and are no longer shown to this account leave this browser, unless they have changes to keep */
function lost(meta,rows){if(rows.length>=1000)return[];const on=new Set(rows.map(r=>r.id)),ids=Object.keys(meta).filter(id=>!on.has(id));if(!ids.length)return[];
 if(dlg&&!['acct','share'].includes(dlg.k)){again=true;return ids}
 adopt();let say='';for(const id of ids){const i=DB.list.findIndex(s=>s.id==id),s=DB.list[i],base=meta[id].base;delete meta[id];if(!s)continue;
  if(J(s)==base)DB.list.splice(i,1);else{s.id=uid();if(V.sid==id)V.sid=s.id;say=`${s.name} now belongs to another account. Your changed copy was kept.`}}
 refresh();put(MKEY,meta);put(XKEY,get(XKEY,[]).filter(x=>!ids.includes(x)));if(say)toast(say,false);return[]}
/* takes in what other devices saved. No waiting in here, so nothing can change halfway */
function pull(full,meta){adopt();const done=[],say=[];
 for(const r of full){const m=meta[r.id],i=DB.list.findIndex(s=>s.id==r.id),mine=DB.list[i],edited=mine&&(!m||J(mine)!=m.base);
  if(r.deleted){delete meta[r.id];done.push(r.id);if(!mine)continue;
   if(edited){mine.id=uid();if(V.sid==r.id)V.sid=mine.id;say.push(`${mine.name} was deleted on another device, but you had changed it, so it was kept.`)}else DB.list.splice(i,1);continue}
  const t=r.data;if(!okRemote(t)||t.id!=r.id){unreadable.set(r.id,r.version);continue}
  const base=J(t);
  if(!mine){DB.list.push(t);if(get(XKEY,[]).includes(r.id)){put(XKEY,get(XKEY,[]).filter(x=>x!=r.id));say.push(`${t.name} was changed on another device, so it was not deleted.`)}}
  else if(!edited||same(mine,t))DB.list[i]=t;
  else{const g=m&&merge(JSON.parse(m.base),mine,t);
   if(g){DB.list[i]=g.s;if(g.two)say.push('The same match was changed on two devices. The result saved online first was kept.')}
   else{DB.list[i]=t;DB.list.push({...clone(mine),id:uid(),name:mine.name+' (this device)'});say.push(`${t.name} was changed on two devices. Your version is kept as a separate session on the home page.`)}}
  meta[r.id]={v:r.version,base};done.push(r.id)}
 if(done.length){refresh();put(MKEY,meta)}
 if(say.length)toast(say[0],false);return done}
/* show the sessions again after they changed from outside this window */
function refresh(){if(!V.home){const s=ses();if(!s)return A.home();if(s.S!==S){S=s.S;V.div=Math.min(V.div,S.D.length-1);past=[]}}
 if($('dlg').open)save();else render()}
/* another window in this browser may have saved something newer */
function adopt(){save();let j=null;try{j=localStorage.getItem(KEY)}catch(e){}if(j&&j!=lastJson)take(j)}
function take(j){try{DB=JSON.parse(j)}catch(e){return}lastJson=j;savedAt=Date.now();refresh()}

/* ---- signing in and out ---- */
async function signIn(email,pw){lg={email,e:'',busy:true};render();
 try{const r=await call('/auth/v1/token?grant_type=password',{method:'POST',body:J({email:mailOf(email),password:pw})});
  if(!r.ok)throw err('login',r.status==429?'Too many tries. Wait a minute, then try again.':r.j?.error_code=='email_not_confirmed'?'This account has not been confirmed yet.':r.status==400?'Wrong username or password.':'Signing in did not work. Try again.');
  if(!good(await call('/rest/v1/organizers?select=user_id',{token:r.j.access_token})).length)throw err('login','This account is not on the organizer list.');
  own(r.j.user.id);keep(r.j);net='';lg={email,e:'',busy:false};dirty=true;adopt();render();scrollTo(0,0);await sync()}
 catch(e){who=null;try{put(AKEY,null)}catch(_){}lg={email,e:e.kind=='login'?e.message:e.kind=='full'?'This browser isn’t letting the app save, so you can’t sign in here.':'Can’t reach the login service. Check your internet and try again.',busy:false};render()}}
/* someone else signs in where another login ended: they must not see or upload that person's sessions.
   Changes that were not online yet are set aside until that person signs in here again */
function own(id){const was=get(UKEY,null),ls=localStorage;if(was!=id&&(was||ls.getItem(KEY+':'+id))){const hold=was&&unsent().length>0;
  for(const k of[KEY,MKEY,XKEY]){const j=ls.getItem(k),mine=ls.getItem(k+':'+id);if(hold&&j)ls.setItem(k+':'+was,j);if(mine)ls.setItem(k,mine);else ls.removeItem(k);ls.removeItem(k+':'+id)}
  put(CKEY,null);put(TKEY,null);skinOn();crew={n:{},o:{}};S=null;past=[];V={...V,home:true,sid:null,tv:false};sims.clear();
  const j=ls.getItem(KEY);DB=j?JSON.parse(j):{v:1,list:[]};lastJson=j||J(DB)}
 put(UKEY,id)}
if(who&&!LINK&&!get(UKEY,null))try{put(UKEY,who.id)}catch(e){}
/* signing out also clears this browser, so the next person on the device can't see the tournaments */
function wipe(){ptWipe();skinOn();crew={n:{},o:{}};clearTimeout(timer);who=null;net='';lg={email:'',e:'',busy:false};DB={v:1,list:[]};lastJson=J(DB);S=null;past=[];V={...V,home:true,sid:null,tv:false};sims.clear();try{sessionStorage.removeItem(KEY+'-view')}catch(e){}close();$('toast').hidden=true;render()}
const unsent=()=>{const m=get(MKEY,{});return DB.list.filter(s=>m[s.id]?.base!=J(s))};
Object.assign(A,{
 acct(){dlg={k:'acct',pw:'',e:'',ok:''};openDlg()},
 async signout(){const d=dlg;if(!d.sure){d.busy=true;openDlg();await sync();if(dlg!=d)return;d.busy=false;d.left=unsent().map(s=>s.name);if(d.left.length){d.sure=true;return openDlg()}}
  const at=who?.at;for(const k of[KEY,MKEY,XKEY,CKEY,UKEY,TKEY,AKEY])try{put(k,null)}catch(e){}wipe();if(at)call('/auth/v1/logout?scope=local',{method:'POST',token:at}).catch(()=>{})},
 async newpw(){const d=dlg;d.ok='';d.e=d.pw.length<8?'Use at least 8 characters.':'';if(d.e||d.busy)return openDlg('npw');d.busy=true;openDlg();
  try{const r=await call('/auth/v1/user',{method:'PUT',token:await token(),body:J({password:d.pw})});if(r.ok){d.ok='Password changed.';d.pw=''}else d.e=r.j?.error_code=='same_password'?'That is already your password.':r.j?.error_code=='weak_password'?'Choose a stronger password.':r.j?.error_code=='reauthentication_needed'?'Sign out, sign in again, then change it.':'The password was not changed. Try again.'}catch(e){d.e='Can’t reach the login service. Check your internet and try again.'}
  d.busy=false;if(dlg==d)openDlg()}
});
document.addEventListener('submit',e=>{if(e.target.id!='login')return;e.preventDefault();if(!lg.busy)signIn($('lge').value.trim(),$('lgp').value)});
const loginView=()=>`<div class="band hero"><div class="wrap"><div><h2>Organizer sign in</h2><p>Sign in to run tournaments and open play.</p><form id="login">${lg.e?`<p class="err" role="alert">${esc(lg.e)}</p>`:''}<label for="lge">Username or email<input id="lge" autocomplete="username" autocapitalize="none" spellcheck="false" required value="${esc(lg.email)}"></label><label for="lgp">Password<input id="lgp" type="password" autocomplete="current-password" required></label><button class="pri" ${lg.busy?'disabled':''}>${lg.busy?'Signing in…':'Sign in'}</button></form></div><div class="ct iso"><canvas data-empty="live" aria-hidden="true"></canvas></div></div></div>`;
const netText=()=>{const t=n=>new Date(n).toLocaleTimeString('en',{hour:'numeric',minute:'2-digit'});return net=='offline'?'Saved in this browser. There is no connection, so it will be saved online later.':net&&net!='ok'?'<b class="neg">Saved in this browser, but saving online isn’t working right now. The app keeps trying.</b>':dirty||!onlineAt?'Saved in this browser. Saving online…':`Saved online at ${t(onlineAt)}.`};
function cloudDlg(hd){if(dlg.k!='acct')return'';
 if(dlg.sure)return hd('Sign out now?','Some changes are not online yet')+`<p>Signing out clears this browser. These sessions would lose their latest changes:</p><ul>${dlg.left.map(n=>`<li>${esc(n)}</li>`).join('')}</ul><div class="row"><button class="bad" data-a="signout">Sign out anyway</button><button data-a="x">Stay signed in</button></div>`;
 return hd('Account',nameOf(who?.email))+(dlg.e?`<p class="err" role="alert">${esc(dlg.e)}</p>`:'')+(dlg.ok?`<p role="status" class="pos">${esc(dlg.ok)}</p>`:'')+skinPick()+`<div class="frm"><label for="npw">New password<input id="npw" type="password" data-f="pw" autocomplete="new-password" value="${esc(dlg.pw)}"></label><button data-a="newpw" ${dlg.busy?'disabled':''}>Change password</button></div>`+opt2('Sign out','Clears the sessions from this browser. They stay online.',`<button data-a="signout" ${dlg.busy?'disabled':''}>Sign out</button>`)}
addEventListener('storage',e=>{if(e.key!=AKEY)return;const was=who;who=get(AKEY,null);let left=null;try{left=localStorage.getItem(KEY)}catch(x){}if(!who&&!left)wipe();else if(!was!=!who){if(who&&left&&left!=lastJson)take(left);else{if(who&&!left){DB={v:1,list:[]};lastJson=J(DB);S=null;V={...V,home:true,sid:null}}if(!who)lg.e=AGAIN;close();render()}soon(200)}});
addEventListener('online',()=>soon(200));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)soon(200)});
