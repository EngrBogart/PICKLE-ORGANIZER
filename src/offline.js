/* ---- opening the page without internet: sw.js keeps a copy of it on this device ---- */
let offReady=false;
if(cloudOn&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
 navigator.serviceWorker.register('sw.js').catch(()=>{}); // some browsers inside other apps don't allow it
 navigator.serviceWorker.ready.then(()=>{offReady=true;gated()||foot()});
 // ask the browser not to clear this site's storage by itself
 if(who||LINK?.[1]=='score')navigator.storage?.persist?.().catch(()=>{})}

/* ---- a new version of the page: pages stay open for days, so look for one now and then and offer to reload ----
   build.py puts a mark in the page that changes with its contents. The TV display has nobody to tap it, so it reloads by itself */
const BUILD='/*BUILD*/',NKEY=KEY+'-newer',buildOf=t=>/const BUILD='(\w+)'/.exec(t)?.[1];let lookedAt=Date.now(),newer='';
async function lookNewer(){if(!navigator.onLine||document.hidden||Date.now()-lookedAt<60000)return;lookedAt=Date.now();
 try{const r=await fetch(location.pathname,{cache:'no-cache'}),v=r.ok&&buildOf(await r.text());if(!v)return;newer=v==BUILD?'':v}catch(e){return}newShow()}
function newShow(){const on=!!newer&&!saveBad;$('newv').hidden=!on;document.body.classList.toggle('newv',on);
 if(on&&V.tv&&!dlg)try{if(sessionStorage.getItem(NKEY)!=newer){sessionStorage.setItem(NKEY,newer);sessionStorage.setItem(NKEY+'-tv','1');location.reload()}}catch(e){}} // once per version, in case the old page comes back
const wasTv=()=>{try{const t=sessionStorage.getItem(NKEY+'-tv');sessionStorage.removeItem(NKEY+'-tv');return!!t}catch(e){return false}};
if(cloudOn&&/^https?:$/.test(location.protocol)){setInterval(lookNewer,300000);document.addEventListener('visibilitychange',lookNewer);$('newv').addEventListener('click',()=>{save();location.reload()})}
