/* ---- TV display: the courts, who gets ready next, and standings or latest results, on one screen ---- */
/* the next matches, one division after the other. Says what a match waits for: a court, or an earlier match with the same player */
function upcoming(n){const busy=onCourt(),c0=new Map([...busy].map(([p,c])=>[p,'Court '+c]));
 const Q=S.D.map((d,i)=>{const r=ready(i),free=r.filter(o=>!clash(i,o,busy));return[...free,...r.filter(o=>!free.includes(o))].map(o=>({i,o}))}),L=[];
 for(let k=0;L.length<n&&Q.some(q=>q[k]);k++)for(const q of Q)if(q[k]&&L.length<n)L.push(q[k]);
 return L.map(x=>{const p=people(x.i,x.o),by=p.map(a=>c0.get(a)).find(Boolean);p.forEach(a=>{if(!c0.has(a))c0.set(a,x.o.m.label)});return{...x,by}})}
/* open play: the ranking, six players at a time and the best 18 at most, so it comes round again soon. Phones show everyone */
function tvRank(d,c,of){const R=ranking(d,c).filter(x=>x.pos).slice(0,18),n=Math.ceil(R.length/6);
 return n?Array.from({length:n},(_,k)=>`<table class="rk" style="--r:6"><thead><tr><th>Ranking ${of}</th><th>W–L</th><th>+/−</th></tr></thead><tbody>${R.slice(k*6,k*6+6).map(x=>`<tr><td><i>${x.pos}</i><b>${esc(x.p.n)}</b></td><td>${x.w}–${x.l}</td><td>${plus(x.f-x.a)}</td></tr>`).join('')}</tbody></table>`):[`<h2>Ranking ${of}</h2><p class="emp">Starts after the first game with a score.</p>`]}
/* what the middle panel shows in turn: each group's standings, or a division's latest results */
function tvPages(){const many=S.D.length>1;return S.D.flatMap(d=>{const c=calc(d),of=many?`<small>${CAT[d.cat]}</small>`:'',P=[];
 if(many&&c.champ)P.push(`<h2>Champion ${of}</h2><p class="won">${esc(nm(d,c.champ))}</p>`);
 if(d.phase=='groups')for(const{g,rows}of standings(d,c))P.push(`<table style="--r:${rows.length}"><thead><tr><th>${g.name} ${many?`<small>${CAT[d.cat]}</small>`:''}</th><th>W–L</th><th>+/−</th></tr></thead><tbody>${rows.map(o=>{const x=o.f-o.a;return`<tr><td><b>${esc(nm(d,o.id))}</b></td><td>${o.w}–${o.l}</td><td>${x>0?'+':x<0?'−':''}${Math.abs(x)}</td></tr>`}).join('')}</tbody></table>`);
 else{if(isOpen(d))P.push(...tvRank(d,c,of));const dn=ml(d).map(m=>c[m.id]).filter(o=>o.how=='score');if(isOpen(d))dn.sort((x,y)=>x.r.at-y.r.at);if(dn.length)P.push(`<table><thead><tr><th>Results ${many?`<small>${CAT[d.cat]}</small>`:''}</th><th></th></tr></thead><tbody>${dn.slice(-4).reverse().map(o=>`<tr><td><b>${esc(nm(d,o.w))}</b></td><td>${scoreTxt(o)}</td></tr>`).join('')}</tbody></table>`)}
 return P})}
const TURN=10000,tvTurn=n=>n?Math.floor(Date.now()/TURN)%n:0;
let tvOn=0,tvShare=null;
/* the players' link, if the organizer has turned sharing on. The scorer's link is never shown */
async function tvKey(){if(LINK||!cloudOn||!who)return;const id=V.sid;try{const r=good(await rest('share_links?select=view_key&tournament_id=eq.'+id))[0];tvShare=r?{id,key:r.view_key}:null}catch(e){return}if(V.tv&&V.sid==id)render()}
const tvLink=()=>LINK?LINK[1]=='watch'&&role()=='view'?LINK[2]:'':tvShare?.id==V.sid?tvShare.key:'';
function tvCourts(){return Array.from({length:S.courts},(_,k)=>{const n=k+1,l=S.live.find(l=>l.court==n),d=l&&S.D[l.div],o=l&&calc(d)[l.id],key=l&&simKey(l);
 const lines='<div class="s"></div><div class="k"></div><div class="k"></div><div class="s"></div><i class="bn"></i><i class="bn r"></i>';
 return l?`<section class="tc"><div class="ct lv ${l.st}${mpOf(l,o)?' mp':''}${iso?' iso':''}">${iso?'':lines}<canvas data-sim="${key}"${iso?` data-iso="${mpOf(l,o)?'mp':l.st}"`:''} aria-hidden="true"></canvas>${l.st=='play'?'':`<div class="ov"><b>${l.st=='pause'?'Paused':'Match over'}</b></div>`}</div><div class="in"><p>Court ${n}, ${o.m.label}${S.D.length>1?' '+CAT[d.cat]:''}${mpOf(l,o)?', match point':''}</p><span class="tag ${l.st}${mpOf(l,o)?' mp':''}" data-clock="${key}">${clock(l)}</span>${['a','b'].map((s,i)=>{const t=nm(d,o[s]),x=ptOf(l,o);const b=`<b${t.length>(x?15:20)?' class="lg"':''}>${esc(t)}</b>`;return x?`<span class="sv">${serving(l,o,s)}${b}</span><strong>${x[i]}</strong>`:b}).join('')}</div></section>`
 :`<section class="tc"><div class="ct off${iso?' iso':''}">${iso?'<canvas data-empty></canvas>':lines}${winOn(n)}</div><div class="in"><p>Court ${n}</p><b>Open</b></div></section>`}).join('')}
function tvView(){const n=S.courts,cols=n<5?n:n<7?3:4,two=n>4,up=upcoming(3),P=tvPages(),k=tvLink(),d=S.D[0],c=calc(d),won=S.D.length==1&&c.champ;tvOn=tvTurn(P.length);
 const sub=S.D.length>1?S.D.map(d=>CAT[d.cat]).filter((x,i,a)=>a.indexOf(x)==i).join(', '):CAT[d.cat]+({groups:', round robin',bracket:', double elimination'}[d.phase]||'');
 const had=document.activeElement?.closest?.('#tv')!=null;
 $('tv').innerHTML=`<header class="row sp"><div><h1>${esc(ses().name)}</h1><p>${sub}</p></div><div class="row">${isoSeg()}<button data-a="tvx">Close display</button></div></header>
 <div class="tcs${two?' r2':n==4?' n4':''}" style="--n:${cols};--w:${two?12.4:n<3?33:40}">${tvCourts()}</div>
 <div class="tp"><div>${won?`<h2>Champion</h2><p class="won">${esc(nm(d,won))}</p>`:`<h2>Get ready</h2>${up.length?`<ol>${up.map(({i,o,by})=>`<li>${bd(o.m)}<b>${esc(nm(S.D[i],o.a))} <i>vs</i> ${esc(nm(S.D[i],o.b))}</b>${by?`<em>after ${by}</em>`:'<em>next</em>'}</li>`).join('')}</ol>`:`<p class="emp">${S.D.every(d=>d.phase=='reg')?'Matches appear here after the groups are drawn.':'The next matches appear here as scores come in.'}</p>`}`}</div>
 <div id="tvp">${P[tvOn]||''}</div>${k?`<div class="qt">${qr(linkUrl('watch',k))}<p>Scan for live scores</p></div>`:''}</div><div id="tk">${ticker()}</div>`;
 if(had)$('tv').querySelector('[data-a=tvx]').focus()}
setInterval(()=>{if(!V.tv||!S||$('tv').hidden)return;const P=tvPages(),i=tvTurn(P.length);if(i!=tvOn&&$('tvp')){tvOn=i;$('tvp').innerHTML=P[i]||''}},1000);
