/* Opening the page without internet. Runs the real sw.js with a pretend network and storage. No installs: node --test */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8'),SCOPE='https://x.test/app/';
const page=(text,o)=>new Response(text,o);
async function worker(first='v1'){const on={},kept=new Map(),w={net:()=>page(first)};
  const cache={match:async k=>kept.get(k)?.clone(),put:async(k,r)=>{kept.set(k,new Response(await r.arrayBuffer()))}};
  new Function('self','caches','fetch','setTimeout',code)({registration:{scope:SCOPE},addEventListener:(k,f)=>on[k]=f,skipWaiting(){}},{open:async()=>cache},async()=>w.net(),f=>setTimeout(f,20));
  let p;on.install({waitUntil:x=>p=x});w.installed=await p.then(()=>true,()=>false);
  w.go=async(url=SCOPE,mode='navigate')=>{let r;on.fetch({request:{url,mode,method:'GET'},respondWith:x=>r=x,waitUntil(){}});return r&&(await r).text()};
  return w}
const down=()=>{throw TypeError('offline')};

test('without internet the saved page opens, also from a share link',async()=>{const w=await worker();w.net=down;
  assert.equal(await w.go(),'v1');assert.equal(await w.go(SCOPE+'index.html'),'v1');assert.equal(await w.go(SCOPE+'#score=abc'),'v1')});
test('with internet the newest page opens and is kept for later',async()=>{const w=await worker();w.net=()=>page('v2');
  assert.equal(await w.go(),'v2');w.net=down;assert.equal(await w.go(),'v2')});
test('a signal too weak to load the page falls back to the saved one',async()=>{const w=await worker();w.net=()=>new Promise(()=>{});assert.equal(await w.go(),'v1')});
test('a server error neither shows nor replaces the saved page',async()=>{const w=await worker();w.net=()=>page('broken',{status:503});
  assert.equal(await w.go(),'v1');w.net=down;assert.equal(await w.go(),'v1')});
test('a page that stops halfway is not used',async()=>{const w=await worker();w.net=()=>page(new ReadableStream({start(c){c.enqueue(new Uint8Array([60]));c.error(Error('cut off'))}}));assert.equal(await w.go(),'v1')});
test('an error during setup does not count as ready',async()=>{const w=await worker();assert.equal(w.installed,true);
  const on={};new Function('self','caches','fetch',code)({registration:{scope:SCOPE},addEventListener:(k,f)=>on[k]=f,skipWaiting(){}},{open:async()=>({put(){}})},async()=>page('no',{status:404}));
  let p;on.install({waitUntil:x=>p=x});await assert.rejects(p)});
test('everything else, such as saving online, is left alone',async()=>{const w=await worker();
  assert.equal(await w.go('https://db.test/rest/v1/x','cors'),undefined);assert.equal(await w.go(SCOPE+'other.html'),undefined)});
