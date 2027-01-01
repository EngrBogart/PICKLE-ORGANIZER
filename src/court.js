/* ---- one phone per court, on the scorer link: the scorer taps which court the phone is for, and it then shows only that court.
   The choice stays on this phone. 'all' shows every court, as the organizer sees them ---- */
const COURTKEY=KEY+'-court',courtOf=(v,n)=>Number.isInteger(v)&&v>0&&v<=n?v:0;
const myCourt=()=>scorer()&&S.courts>1?courtOf(get(COURTKEY,0),S.courts):0;
const courtAsk=()=>scorer()&&S.courts>1&&!myCourt()&&get(COURTKEY,0)!='all';
function courtPick(){return`<div class="wrap"><section class="sec cpk"><h2 class="mh">Which court is this phone for?</h2><p class="mut">It will show only that court. You can change it later.</p>${Array.from({length:S.courts},(_,k)=>{const l=S.live.find(l=>l.court==k+1),d=l&&S.D[l.div],o=l&&calc(d)[l.id],x=l&&ptOf(l);
 return`<button class="${l?l.st+(mpOf(l,o)?' mp':''):'off'}" data-a="court" data-v="${k+1}"><b>Court ${k+1}</b><span>${l?`${esc(nm(d,o.a))} ${x?`${x[0]}–${x[1]}`:'vs'} ${esc(nm(d,o.b))}`:'Free'}</span></button>`}).join('')}<button class="all" data-a="court" data-v="all">Show all courts</button></section></div>`}
const courtOne=n=>`<div class="band" style="--n:1"><div class="wrap one1"><div class="row sp hd"><h2>Court ${n}</h2><button data-a="courtx">Change court</button></div><div class="cts">${courts()}</div></div></div>`;
Object.assign(A,{court(v){try{put(COURTKEY,v=='all'?v:+v)}catch(e){}V.tab='play';render();scrollTo(0,0)},courtx(){try{put(COURTKEY,null)}catch(e){}render();scrollTo(0,0)}});
