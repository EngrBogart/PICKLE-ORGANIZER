/* ---- opening the page without internet: sw.js keeps a copy of it on this device ---- */
let offReady=false;
if(cloudOn&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
 navigator.serviceWorker.register('sw.js').catch(()=>{}); // some browsers inside other apps don't allow it
 navigator.serviceWorker.ready.then(()=>{offReady=true;gated()||foot()});
 // ask the browser not to clear this site's storage by itself
 if(who||LINK?.[1]=='score')navigator.storage?.persist?.().catch(()=>{})}
