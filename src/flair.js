/* ---- match graphics: score cards that flip, the winner's moment on a court, and badges with initials ---- */
/* a number on a scoreboard card. `u` is the number it flips from, `age` how many ms ago (below 0: still to come).
   The screens are redrawn at any time, so a flip picks up where it was. The <i> parts are only for the eye */
const FLIP=600;
const flipCard=(v,u=v,age=FLIP)=>{const go=String(u)!=String(v)&&age<FLIP&&!calm.matches,i=(c,n)=>`<i class="${c}" data-n="${esc(n)}" aria-hidden="true"></i>`;
 return`<strong class="fp${go?' go':''}"${go?` style="--d:${-Math.round(age)}ms"`:''}>${esc(v)}${go?i('o',u)+i('lt',u)+i('lb',v):''}</strong>`};
/* the same card, remembering what it showed before. `key` names the place on the screen */
const flips=new Map();
function flip(key,v,now=Date.now()){let f=flips.get(key);if(!f)flips.set(key,f={v,u:v,at:0});else if(f.v!==v)flips.set(key,f={v,u:f.v,at:now});return flipCard(f.v,f.u,now-f.at)}
const scoreCards=(s,age)=>`<span class="fps">${s.split('–').map(n=>flipCard(n,0,age)).join('<span>–</span>')}</span>`;

/* when a match with a score leaves its court, the court shows the winner for a moment: on the TV display, the links and the
   organizer's other devices. The device that saved the score has the full screen one instead, see party() in rally.js */
const WIN=5000,wins=new Map();let seen=null;
function noteWins(now=Date.now()){if(!S||V.home){seen=null;wins.clear();return}
 if(seen?.sid==V.sid)for(const l of seen.live)if(S.D[l.div]&&!liveOf(l.div,l.id)&&calc(S.D[l.div])[l.id]?.how=='score'){wins.set(l.court,{div:l.div,id:l.id,at:now});setTimeout(()=>document.querySelectorAll('.wn').forEach(e=>{if(Date.now()-e.dataset.at>=WIN)e.remove()}),WIN+50)}
 seen={sid:V.sid,live:S.live.map(l=>({...l}))}}
const noWins=()=>{wins.clear();document.querySelectorAll('.wn').forEach(e=>e.remove())};
const PBALL='<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="17" fill="#e0f04b" stroke="#8c9b1a"/><g fill="#8c9b1a"><circle cx="18" cy="18" r="2.500"/><circle cx="10" cy="13" r="2.300"/><circle cx="26" cy="13" r="2.300"/><circle cx="10" cy="24" r="2.300"/><circle cx="26" cy="24" r="2.300"/><circle cx="18" cy="8" r="2"/><circle cx="18" cy="28.500" r="2"/></g></svg>';
const BITS=['#eaff4d','#2f7bff','#ff5a36','#19c39a','#fff','#c06bff'];
function winOn(court,now=Date.now()){const x=wins.get(court),d=x&&S.D[x.div],o=d&&calc(d)[x.id],age=x?now-x.at:WIN;if(age>=WIN||o?.how!='score')return'';
 const bits=calm.matches?'':Array.from({length:26},(_,i)=>{const a=i*2.400,r=18+i%5*8;return`<i style="--x:${Math.round(Math.cos(a)*r*1.200)}cqw;--y:${Math.round(Math.sin(a)*r*.5-10)}cqw;--r:${i*97%720}deg;background:${BITS[i%6]}"></i>`}).join('');
 return`<div class="wn" style="--d:${-age}ms" data-at="${x.at}" aria-hidden="true">${bits}${calm.matches?'':`<span class="bb">${PBALL}</span>`}<div><p>${o.m.label} winner</p><b>${nb(nm(d,o.w))}</b>${scoreCards(scoreTxt(o),age-700)}</div></div>`}

/* a player's badge: initials on the color of their shirt, so it matches the figurine */
const initials=n=>{const w=n.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean),f=s=>[...s][0];return(!w.length?'?':w.length>1?f(w[0])+f(w[w.length-1]):[...w[0]].slice(0,2).join('')).toUpperCase()};
const badgeInk=c=>{const[r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return r*.299+g*.587+b*.114>115?'#0b1430':'#fff'};
const badge=(n,a)=>{const c=look(a).sh;return`<span class="ib" style="background:${c};color:${badgeInk(c)}" aria-hidden="true">${esc(initials(n))}</span>`};
const badged=(d,id)=>{const t=tm(d,id);return`<span class="ibn">${t.players.map((n,i)=>badge(n,t.av[i])).join('')}<span>${esc(t.name)}</span></span>`};
