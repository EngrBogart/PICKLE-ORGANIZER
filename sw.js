/* Lets the page open and reload without internet. The browser runs this file next to the page (see src/offline.js).
   With internet the newest page is always used. Without it, or when the signal is too weak, the last copy opens.
   Only the page itself is handled here: sessions and scores are saved by the page. */
const PAGE=self.registration.scope,STORE='pickle-organizer-page',WAIT=4000;
const whole=async r=>{await r.clone().arrayBuffer();return r}; // a page that stops halfway counts as no internet

self.addEventListener('install',e=>e.waitUntil((async()=>{
 const r=await fetch(PAGE,{cache:'no-cache'});if(!r.ok||r.redirected)throw Error('page not loaded');
 await(await caches.open(STORE)).put(PAGE,await whole(r));self.skipWaiting()})()));

self.addEventListener('fetch',e=>{const q=e.request,url=q.url.split(/[?#]/)[0];
 if(q.mode!='navigate'||q.method!='GET'||url!=PAGE&&url!=PAGE+'index.html')return;
 const fresh=(async()=>{const r=await fetch(q,{cache:'no-cache'});if(!r.ok)return r;await whole(r);
  try{await(await caches.open(STORE)).put(PAGE,r.clone())}catch(x){} // storage full: the page still opens
  return r})();
 e.waitUntil(fresh.catch(()=>{})); // on a weak signal, finish loading for next time
 e.respondWith((async()=>{const old=await caches.open(STORE).then(c=>c.match(PAGE)).catch(()=>null);if(!old)return fresh;
  return Promise.race([fresh.then(r=>r.ok||r.type=='opaqueredirect'?r:old,()=>old),new Promise(f=>setTimeout(()=>f(old),WAIT))])})())});
