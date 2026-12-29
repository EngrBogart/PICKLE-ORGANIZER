/* ---- each player's look comes from a seed number, so the same player always looks the same ---- */
function seedOf(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
const roll=()=>Math.floor(Math.random()*4294967296);
const SKIN=['#f2c9a5','#e8b78e','#d9a074','#bd8258','#8f5c3c'],HAIR=['#1b1413','#2e1f1a','#4a2d20','#6b4226'],SHIRT=['#e4572e','#2a9d8f','#f2b632','#7a4fb5','#e8f04f','#ef7fa0','#f4f6fb'],BG=[0,1,2,3,4];
const POOL={male:['crew','part','spike','curl'],female:['long','bob','pony','bun'],other:['curl','bob','part','crew','pony','long'],'':['crew']};
/* one set of traits drives every drawing of a player */
function look(a){let n=a.s>>>0;const p=l=>{n=n+0x6D2B79F5>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return l[((t^t>>>14)>>>0)%l.length]};
 const sk=p(SKIN),hc=p(HAIR),sh=p(SHIRT),bg=p(BG),x=a.g?p(['','','','band','glass','cap']):'cap',be=p([0,0,0,1]),pool=POOL[a.g]||POOL[''],hr=p(pool),band=p(SHIRT);return{sk,hc,sh,bg,x,be,hr,band,beard:a.g=='male'&&!!be,pd:band==sh?'#fff':band}}
