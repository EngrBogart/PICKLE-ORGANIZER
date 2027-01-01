/* ---- share links: people without an account open a session with a key in the address ----
   #watch=KEY shows live scores. #score=KEY can also run the courts and enter scores. The server decides what a key
   may do (supabase/migrations); hiding buttons here only keeps the screen simple. */
const SITE='https://engrbogart.github.io/PICKLE-ORGANIZER/';
let linkOff=false;
const role=()=>get(MKEY,{}).role||'view',scorer=()=>!!LINK&&role()=='score';
const MAY={view:['tab','div','rd','tv','tvx','iso','me','mex','stat','pshare','x'],score:['tab','div','rd','tv','tvx','iso','start','pause','resume','halt','stop','score','w','l','save','clear','odone','go','x','undo','pts','ptx','ptfirst','ptadd','ptlost','ptundo','ptsave','court','courtx']};
const may=a=>!LINK||MAY[role()].includes(a);
/* takes away the buttons this link can't use. Matches stay visible, but can't be tapped */
function trim(){if(!LINK)return;for(const b of document.querySelectorAll('[data-a]')){const ok=may(b.dataset.a);if(b.closest('.hdr'))b.style.display=ok?'':'none';else if(!ok)b.matches('.bm,.gm')?b.disabled=true:b.remove()}
 document.querySelector('label[for=adv]')?.remove();document.querySelectorAll('.ctl:empty,.cnt:empty').forEach(e=>e.remove())}
const asOf=()=>{const t=get(MKEY,{}).at;return t?new Date(t).toLocaleTimeString('en',{hour:'numeric',minute:'2-digit'}):''};
const unsaved=()=>{const s=DB.list[0],b=get(MKEY,{}).base;return scorer()&&!!s&&!!b&&!same(firm(s),firm(JSON.parse(b)))};
function strip(){const e=$('lk');if(!LINK||!e)return;const bad=net&&net!='ok';e.hidden=!S;e.className=bad?'off':'';
 e.textContent=bad?(net=='offline'?'No connection. ':'Can’t reach the live scores. ')+(unsaved()?'Your scores are '+(saveBad?'sent when it is back. Don’t close this page.':'kept on this phone and sent when it is back. If you close this page, open the link again later to send them.'):`Scores as of ${asOf()}.`):scorer()?unsaved()?'Scorer. Saving…':'Scorer. All scores are saved.'+(offReady?' This link also opens without internet on this phone.':''):`Live scores. Last checked at ${asOf()}.`}
const linkHome=()=>`<div class="wrap"><section class="sec none"><h2>${linkOff?'This link is turned off':net&&net!='ok'?'Can’t reach the scores':'Opening the scores…'}</h2><p class="mut">${linkOff?'Ask the organizer for a new one.':net&&net!='ok'?'Check your internet. This page keeps trying.':''}</p></section></div>`;

const ask=async(fn,body)=>{const r=await call('/rest/v1/rpc/'+fn,{method:'POST',body:J({k:LINK[2],...body})});if(!r.ok)throw err(r.status==429?'down':'refused');return r.j};
async function linkRound(){adopt();let m=get(MKEY,{});if(!DB.list.length)m={role:m.role};
 const r=await ask('live_session',{seen:m.v??null});
 if(!accept(r,DB.list[0]&&m.base))return;
 if(!unsaved()){dirty=again;return}
 const s=DB.list[0],sent=J(s),q=await ask('live_save',{v:get(MKEY,{}).v,live:s.S.live,divs:s.S.D.map(d=>({res:d.res,...(isOpen(d)&&{gm:d.gm,teams:d.teams.map(t=>({id:t.id,pids:t.pids}))})}))});
 if(q?.late)again=true; // someone saved first: the next round combines both
 else accept(q,sent);
 dirty=again||unsaved()}
/* takes in the server's version. `base` is the text this browser's copy started from */
function accept(r,base){if(!r){linkOff=true;for(const k of[KEY,MKEY])try{put(k,null)}catch(e){}wipe();return false}
 const m=get(MKEY,{});if(!r.data){put(MKEY,{...m,role:r.role,at:Date.now()});return true}
 if(dlg&&dlg.k!='poster'){again=true;return false} // don't change things under an open form
 adopt();const t=r.data,s=DB.list[0];if(!okRemote(t))throw err('refused');let say='';
 if(!s)DB.list=[t];
 else if(r.role!='score'||!base||same(firm(s),firm(JSON.parse(base))))same(firm(s),firm(t))||(DB.list=[t]);
 else{const g=merge(JSON.parse(base),s,t);DB.list=[g?g.s:t];
  if(!g)say='The organizer changed this session, so your last change was not saved. Check it and enter it again.';else if(g.two)say='Someone else already entered a score for the same match. Theirs was kept.'}
 put(MKEY,{v:r.v,base:J(t),role:r.role,at:Date.now()});
 if(V.home)A.open(DB.list[0].id);else refresh();
 if(say)toast(say,false);return true}

/* ---- the organizer's side: turning links on and off ---- */
const newKey=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
const linkUrl=(kind,k)=>(location.protocol=='https:'||location.hostname=='localhost'?location.href.split('#')[0]:SITE)+`#${kind}=${k}`;
async function links(o){const d=dlg,id=V.sid,q='share_links?select=view_key,score_key&tournament_id=eq.'+id;d.e='';d.busy=true;d.sure='';openDlg();
 try{await sync();let r=o&&await rest(o.method=='POST'?'share_links':q,{...o,body:o.body&&J(o.body),head:{Prefer:'return=representation'}});
  if(r&&!r.ok&&r.status!=409)throw err('refused');
  d.row=good(await rest(q))[0]||null}
 catch(e){d.e=e.kind=='offline'?'There is no connection. Try again when you are online.':'That didn’t work. Try again.'}
 d.busy=false;if(dlg==d)openDlg()}
Object.assign(A,{
 share(){if(!cloudOn)return toast('Open the app in its own window to share scores.',false);dlg={k:'share',e:''};links()},
 lkon(){links({method:'POST',body:{tournament_id:V.sid,view_key:newKey()}})},
 lkoff(){if(dlg.sure!='all'){dlg.sure='all';return openDlg()}links({method:'DELETE'})},
 scon(){links({method:'PATCH',body:{score_key:newKey()}})},
 scoff(){if(dlg.sure!='score'){dlg.sure='score';return openDlg()}links({method:'PATCH',body:{score_key:null}})},
 async lkcp(kind){const u=linkUrl(kind,dlg.row[kind=='watch'?'view_key':'score_key']);try{await navigator.clipboard.writeText(u);dlg.ok=kind}catch(e){dlg.ok='';$('lk-'+kind)?.select()}if(dlg.ok)openDlg()}
});
function shareDlg(hd){if(dlg.k!='share')return'';const{row,busy,sure,ok}=dlg,off=busy?' disabled':'';
 const one=(kind,k)=>{const u=linkUrl(kind,k);return`<div class="lkb">${qr(u)}<div><input id="lk-${kind}" readonly value="${esc(u)}" aria-label="Link"><button class="go" data-a="lkcp" data-v="${kind}">${ok==kind?'Copied':'Copy link'}</button></div></div>`};
 return hd('Share live scores',ses().name)+(dlg.e?`<p class="err" role="alert">${esc(dlg.e)}</p>`:'')
 +(row===undefined?busy?'<p class="mut">Checking the links…</p>':'<button class="full" data-a="share">Try again</button>'
 :!row?`<p>Players follow the courts, scores and standings on their phones, without logging in. Anyone with the link can see the players’ names.</p><button class="go full" data-a="lkon"${off}>Create a link for players</button>`
 :`<h3>For players</h3><p class="mut">They can only watch.</p>${one('watch',row.view_key)}<h3>For a scorer</h3>${row.score_key?`<p class="mut">Anyone with this link can enter scores. Send it only to your scorer.</p>${one('score',row.score_key)}<button class="link bad" data-a="scoff"${off}>${sure=='score'?'Tap again to turn off the scorer link':'Turn off the scorer link'}</button>`:`<p class="mut">A separate link to run the courts and enter scores. It can’t change teams or the draw.</p><button class="full" data-a="scon"${off}>Create a scorer link</button>`}<div class="row ft"><button class="link bad" data-a="lkoff"${off}>${sure=='all'?'Tap again to turn off sharing':'Turn off sharing'}</button></div>`)}

/* ---- QR code, version 5 with low error correction: one size that fits every link (up to 106 characters) ---- */
function qr(text){const b=[...new TextEncoder().encode(text)],N=37;if(b.length>106)return'';
 let bits='0100'+b.length.toString(2).padStart(8,'0')+b.map(x=>x.toString(2).padStart(8,'0')).join('')+'0000';
 const w=bits.match(/.{1,8}/g).map(x=>parseInt(x.padEnd(8,'0'),2));while(w.length<108)w.push((w.length-b.length-2)%2?17:236);w.length=108;
 const mul=(x,y)=>{let z=0;for(;y;y>>=1){if(y&1)z^=x;x=x<<1^(x>>7)*285}return z};
 let g=[1];for(let i=0,r=1;i<26;i++,r=mul(r,2))g=[...g,0].map((c,j)=>c^(j?mul(g[j-1],r):0));
 const rem=[...w,...Array(26).fill(0)];for(let i=0;i<108;i++){const f=rem[i];if(f)g.forEach((c,j)=>rem[i+j]^=mul(c,f))}
 bits=[...w,...rem.slice(108)].map(x=>x.toString(2).padStart(8,'0')).join('');
 const M=Array.from({length:N},()=>Array(N).fill(null)),put=(r,c,v)=>{if(r>=0&&c>=0&&r<N&&c<N)M[r][c]=v?1:0};
 for(const[r,c]of[[3,3],[3,N-4],[N-4,3]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const d=Math.max(Math.abs(x),Math.abs(y));put(r+y,c+x,d!=2&&d!=4)}
 for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)put(30+y,30+x,Math.max(Math.abs(x),Math.abs(y))!=1);
 for(let i=8;i<N-8;i++)M[6][i]=M[i][6]=i%2?0:1;
 const F='111011111000100';for(let i=0;i<15;i++){const v=+F[i];put(8,i<6?i:i<7?7:i<8?8:N-15+i,v);if(i==8)put(7,8,v);else if(i>8)put(14-i,8,v);else if(i<7)put(N-1-i,8,v)}
 put(8,N-8,+F[7]);put(8,8,+F[7]);put(7,8,+F[8]);put(N-8,8,1);
 let k=0;for(let c=N-1,up=true;c>0;c-=2,up=!up){if(c==6)c--;for(let i=0;i<N;i++){const r=up?N-1-i:i;for(const x of[c,c-1])if(M[r][x]==null)M[r][x]=+(bits[k++]||0)^((r+x)%2?0:1)}}
 return`<svg class="qr" viewBox="-4 -4 45 45" role="img" aria-label="QR code for this link"><path fill="#fff" d="M-4-4h45v45h-45z"/><path fill="#000" shape-rendering="crispEdges" d="${M.flatMap((l,r)=>l.map((v,c)=>v?`M${c} ${r}h1v1h-1z`:'')).join('')}"/></svg>`}
