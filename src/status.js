/* ---- court status: green when a court is free, amber while a match is on it, red at match point ----
   The running score comes from a scorer who keeps it point by point, see points.js. Without one, a court stays amber */
const ptOf=(l,o)=>scorer()&&ptGet(l.div,o).at(-1)||l.pt;
const mpOf=(l,o)=>l.st=='play'&&ptMatch(ptOf(l,o),target(S.D[l.div],o.m),S.D[l.div].cfg.w);
const serveBall=(x,two)=>`<i class="sb" aria-hidden="true">${two?x[3]:''}</i>`;
/* the ball belongs beside side s: it serves, and the match is still going */
const serving=(l,o,s)=>{const d=S.D[l.div],x=ptOf(l,o);return x&&x[2]==s&&l.st!='stop'&&!ptWon(x,target(d,o.m),d.cfg.w)?serveBall(x,!single(d)):''};
/* the names under a court, with the running score when somebody keeps it */
const versus=(l,o)=>{const d=S.D[l.div],x=ptOf(l,o),n=s=>esc(nm(d,o[s]));return x?`<span class="run">${['a','b'].map((s,i)=>`<b>${serving(l,o,s)}${n(s)}</b><strong>${x[i]}</strong>`).join('')}</span>`:`<b>${n('a')} vs ${n('b')}</b>`};

/* ---- the strip along the bottom of the TV display: every court, then the latest final scores ---- */
const tickHtml=(l,o)=>{const d=S.D[l.div],x=ptOf(l,o);return`${serving(l,o,'a')}${esc(nm(d,o.a))} ${x?`<strong>${x[0]}–${x[1]}</strong>`:'vs'} ${serving(l,o,'b')}${esc(nm(d,o.b))}`};
function tickList(){const L=Array.from({length:S.courts},(_,k)=>{const l=S.live.find(l=>l.court==k+1),d=l&&S.D[l.div],o=l&&calc(d)[l.id];
  return l?{st:mpOf(l,o)?'mp':l.st,head:'Court '+(k+1),text:`${nm(d,o.a)} ${(x=>x?`${x[0]}–${x[1]}`:'vs')(ptOf(l,o))} ${nm(d,o.b)}`,html:tickHtml(l,o),key:l.st=='play'&&!mpOf(l,o)?simKey(l):'',note:{play:mpOf(l,o)?'Match point':clock(l),pause:'Paused',stop:'Match over'}[l.st]}:{st:'off',head:'Court '+(k+1),text:'Free'}});
 for(const d of S.D){const c=calc(d),dn=ml(d).map(m=>c[m.id]).filter(o=>o.how=='score');if(isOpen(d))dn.sort((x,y)=>x.r.at-y.r.at);
  for(const o of dn.slice(-3).reverse())L.push({st:'fin',head:'Final',text:`${nm(d,o.w)} beat ${nm(d,o.l)}`,note:scoreTxt(o)})}
 return L}
/* the list is shown twice and slides by half, so it never jumps. Where it is follows the time of day, so drawing it again doesn't start it over.
   With animations turned off on the device it stands still and begins with the next entry every ten seconds */
function ticker(){const L=tickList(),k=calm.matches?tvTurn(L.length):0,item=t=>`<li class="${t.st}"><b>${t.head}</b> ${t.html||esc(t.text)}${t.note?` <em${t.key?` data-clock="${t.key}"`:''}>${t.note}</em>`:''}</li>`;
 const len=L.reduce((n,t)=>n+14+t.text.length,0),reps=Math.ceil(200/len),list=[...L.slice(k),...L.slice(0,k)].map(item).join(''),secs=Math.round(len*reps/5);
 return calm.matches?`<ul>${list}</ul>`:`<div style="animation-duration:${secs}s;animation-delay:-${Date.now()/1000%secs}s"><ul>${list.repeat(reps)}</ul><ul aria-hidden="true">${list.repeat(reps)}</ul></div>`}
setInterval(()=>{const e=$('tk');if(V.tv&&S&&e&&calm.matches)e.innerHTML=ticker()},10000);
