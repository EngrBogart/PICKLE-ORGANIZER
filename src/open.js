/* ---- open play: no groups and no bracket. Players queue, and every free court gets the fairest next game ----
   A game is a normal match between two temporary teams, so courts, clocks, scores, the TV and undo work as in a tournament.
   d.roster holds the players: {id, n: name, g, s: figurine, on: playing or sitting out, since: joined the queue, base: games credited for joining late} */
const isOpen=d=>d.phase=='open',size=d=>single(d)?1:2,pl=(d,id)=>d.roster.find(p=>p.id==id),who4=(d,m)=>[m.a,m.b].flatMap(t=>tm(d,t).pids);
const newOpen=(cat,cfg,bs,players=[])=>({...newDiv(cat,'all',cfg,bs),phase:'open',roster:players.map(p=>({id:uid(),n:p.n,g:p.g,s:p.s,on:true,since:0,base:0}))});
const started=(i,d=S.D[i])=>d.gm.filter(m=>d.res[m.id]||liveOf(i,m.id));

/* one line per player: games so far (including one being played), record, and when their wait began */
function tally(i){const d=S.D[i],T=new Map(d.roster.map(p=>[p.id,{p,n:0,w:0,l:0,at:p.since,court:0}]));
 for(const m of started(i)){const r=d.res[m.id],l=liveOf(i,m.id);for(const t of[m.a,m.b])for(const id of tm(d,t).pids){const x=T.get(id);x.n++;if(l)x.court=l.court;if(r){x.at=Math.max(x.at,r.at);if(!r.ns)r.w==t?x.w++:x.l++}}}
 for(const x of T.values())x.q=x.n+x.p.base;return T}
/* the ranking: most wins, then point difference, then points scored. Players level on all three share a place.
   Only games with a score count; players without one come last, without a place */
function ranking(d,c=calc(d)){const T=new Map(d.roster.map(p=>[p.id,{p,w:0,l:0,f:0,a:0,pos:0}])),by=(x,y)=>y.w-x.w||(y.f-y.a)-(x.f-x.a)||y.f-x.f;
 for(const m of d.gm){const o=c[m.id];if(o.how!='score')continue;for(const s of['a','b'])for(const id of tm(d,o[s]).pids){const x=T.get(id);x.w+=o.w==o[s];x.l+=o.w!=o[s];x.f+=o.r['s'+s];x.a+=o.r[s=='a'?'sb':'sa']}}
 const all=[...T.values()],on=all.filter(x=>x.w+x.l).sort(by);on.forEach((x,i)=>x.pos=i&&!by(on[i-1],x)?on[i-1].pos:i+1);return[...on,...all.filter(x=>!x.pos)]}
const plus=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
/* rotation rule: fewest games first, then longest wait */
const queue=i=>[...tally(i).values()].filter(x=>x.p.on&&!x.court).sort((x,y)=>x.q-y.q||x.at-y.at);
/* someone who arrives late or comes back starts level with the player who has the fewest games, so they don't get every game */
const levelUp=(i,p)=>{const T=tally(i),me=T.get(p.id),q=[...T.values()].filter(x=>x.p.on&&x.p!=p).map(x=>x.q);if(q.length)p.base=Math.max(p.base,Math.min(...q)-me.n)};

const pick=(l,k)=>!k?[[]]:l.flatMap((x,i)=>pick(l.slice(i+1),k-1).map(r=>[x,...r]));
/* players with fewer games always play. Between players level on games, the longest wait always plays and
   the other places go to whoever gives the freshest partners, then the freshest opponents */
function bestGame(q,k,met){const need=2*k,cut=q[need-1].q,must=q.filter(x=>x.q<cut),[first,...tie]=q.filter(x=>x.q==cut).slice(0,need-must.length+3);
 let best=null,low=1/0;for(const c of pick(tie,need-must.length-1)){const g=[...must,first,...c].map(x=>x.p.id);
  for(const s of k==1?[[0,1]]:[[0,1,2,3],[0,2,1,3],[0,3,1,2]]){const[a,b]=[s.slice(0,k),s.slice(k)].map(z=>z.map(j=>g[j]));let v=0;if(k==2)v+=3*(met.with(a[0],a[1])+met.with(b[0],b[1]));for(const x of a)for(const y of b)v+=met.vs(x,y);if(v<low){low=v;best=[a,b]}}}
 return best}
/* games not started yet are worked out again after every change; a game is fixed once it is on a court */
function plan(i){const d=S.D[i];if(!isOpen(d))return;d.gm=started(i);const P={},key=(x,y)=>x<y?x+y:y+x,add=(t,x,y)=>P[t+key(x,y)]=(P[t+key(x,y)]||0)+1;
 for(const m of d.gm){const[a,b]=[m.a,m.b].map(t=>tm(d,t).pids);for(const s of[a,b])if(s.length>1)add('w',...s);for(const x of a)for(const y of b)add('v',x,y)}
 const met={with:(x,y)=>P['w'+key(x,y)]||0,vs:(x,y)=>P['v'+key(x,y)]||0},k=size(d),used=new Set(d.gm.map(m=>m.num));d.teams=d.teams.filter(t=>d.gm.some(m=>m.a==t.id||m.b==t.id));
 let q=queue(i);for(let c=Math.max(1,S.courts-S.live.length),n=1;c>0&&q.length>=2*k;c--){while(used.has(n))n++;used.add(n);const g=bestGame(q,k,met),id='p'+n;
  g.forEach((ids,j)=>d.teams.push(side(d,id+'ab'[j],ids)));d.gm.push({id,label:'P'+n,stage:'open',round:n,num:n,a:id+'a',b:id+'b'});q=q.filter(x=>!g.flat().includes(x.p.id))}}
const side=(d,id,pids)=>{const p=pids.map(x=>pl(d,x));return{id,name:p.map(x=>x.n).join(' / '),players:p.map(x=>x.n),av:p.map(x=>({g:x.g,s:x.s})),pids}};
const okOpen=d=>{const R=new Set(d.roster.map(p=>p.id)),T=new Set(d.teams.map(t=>t.id));return R.size==d.roster.length&&d.cat.startsWith('play_')&&!d.ms.length&&!d.groups.length&&d.roster.every(p=>okId(p.id)&&typeof p.n=='string'&&['','male','female','other'].includes(p.g)&&[p.s,p.since].every(Number.isFinite)&&okN(p.base)&&typeof p.on=='boolean')&&d.teams.every(t=>t.pids.length==size(d)&&t.players.length==size(d)&&t.pids.every(x=>R.has(x)))&&d.gm.every(m=>m.stage=='open'&&T.has(m.a)&&T.has(m.b))&&Object.values(d.res).every(r=>Number.isFinite(r.at))};

/* ---- screens ---- */
const games=n=>`${n} ${n==1?'game':'games'}`,oplan=(d,c)=>d.gm.map(m=>c[m.id]).filter(o=>o.st=='ready'&&!liveOf(V.div,o.id));
function onext(d){const n=d.roster.filter(p=>p.on).length,need=2*size(d),off=d.roster.length-n,go=n>=need;
 return`<div class="nxt"><div class="wrap"><p>${go?`${n} playing${off?`, ${off} sitting out`:''}. ${games(Object.keys(d.res).length)} finished.`:`${n?n+' ready to play. ':''}Add at least ${need} players to start.`}</p><div class="row"><button class="${go?'':'pri'}" data-a="oreg">Add a player</button></div></div></div>`}
const oview={
 play(d,c){const free=S.courts-S.live.length,nx=free?[]:oplan(d,c),soon=new Set(oplan(d,c).flatMap(o=>who4(d,o.m))),q=queue(V.div).filter(x=>!soon.has(x.p.id)),dn=d.gm.map(m=>c[m.id]).filter(o=>o.st=='done').sort((x,y)=>y.r.at-x.r.at);
  return onext(d)+courtBand()+`<div class="wrap">${nx.length?`<section class="sec"><h2>Next free court</h2><div class="ls">${nx.map(o=>`<div class="li">${bd(o.m)}<span class="n">${badged(d,o.a)}<i>vs</i>${badged(d,o.b)}</span></div>`).join('')}</div></section>`:''}
  <section class="sec"><h2>Waiting</h2>${q.length?`<div class="ls">${q.map((x,i)=>`<div class="li"><span class="st" style="grid-column:auto;grid-row:auto">${i+1}</span><span class="n"><span class="ibn">${badge(x.p.n,x.p)}<span>${esc(x.p.n)}</span></span></span><span class="st">${games(x.n)}</span><button data-a="osit" data-v="${x.p.id}" aria-label="${esc(x.p.n)} sits out">Sit out</button></div>`).join('')}</div>`:`<p class="mut">${d.roster.length?'Nobody else is waiting.':'Players appear here after you add them.'}</p>`}<p class="mut" style="margin-top:12px">Fewest games go first, then the longest wait. Partners and opponents are mixed.</p></section>
  ${dn.length?`<section class="sec"><h2>Finished</h2><div class="ls">${dn.map(o=>`<div class="li">${bd(o.m)}<span class="n">${o.r.ns?`${esc(nm(d,o.a))}<i>vs</i>${esc(nm(d,o.b))}`:`${esc(nm(d,o.w))} ${scoreTxt(o)} <s>${esc(nm(d,o.l))}</s>`}</span><span class="st">${o.r.ns?'No score':''}</span><button class="link" data-a="score" data-v="${o.id}">${o.r.ns?'Add score':'Fix score'}</button></div>`).join('')}</div></section>`:''}</div>`},
 ranking(d,c){const R=ranking(d,c);return onext(d)+`<div class="wrap"><section class="sec"><h2>Ranking</h2>${R[0]?.pos?`<table class="rk"><thead><tr><th></th><th>Player</th><th>W–L</th><th>+/−</th></tr></thead><tbody>${R.map(x=>{const n=x.f-x.a;return`<tr><td>${x.pos||'–'}</td><td><span class="tn"><span class="avp">${fig(x.p)}</span>${esc(x.p.n)}</span></td><td>${x.pos?`${x.w}–${x.l}`:'–'}</td><td class="${n>0?'pos':n<0?'neg':''}">${x.pos?plus(n):'–'}</td></tr>`}).join('')}</tbody></table>`:'<p class="mut">The ranking starts after the first game with a score.</p>'}<p class="mut" style="margin-top:12px">Ranked by wins, then point difference. Games finished without a score don’t count.</p></section></div>`},
 teams(d,c){const T=tally(V.div),nx=new Map(oplan(d,c).flatMap(o=>who4(d,o.m).map(p=>[p,o.m])));
  return onext(d)+`<div class="wrap"><section class="sec"><h2>${d.roster.length} ${d.roster.length==1?'player':'players'}</h2><div class="ls">${d.roster.map(p=>{const x=T.get(p.id);return`<div class="li" style="grid-template-columns:minmax(0,1fr) auto auto"><span class="n tn"><span class="avp">${fig(p)}</span><span>${esc(p.n)} <s>${games(x.n)}${x.w+x.l?`, won ${x.w}, lost ${x.l}`:''}</s></span></span><span class="st" style="grid-column:auto;grid-row:auto">${x.court?'On Court '+x.court+(p.on?'':', then out'):!p.on?'Sitting out':nx.has(p.id)?'Next '+bd(nx.get(p.id)):'Waiting'}</span><button style="grid-column:auto;grid-row:auto" data-a="opl" data-v="${p.id}" aria-label="Change ${esc(p.n)}">Change</button></div>`}).join('')||'<p class="mut" style="padding:18px 0">Nobody has been added yet.</p>'}</div></section></div>`}
};
function openDlgs(hd,d){const err=dlg.e?`<p class="err" role="alert">${esc(dlg.e)}</p>`:'';
 if(dlg.k=='oreg')return hd('Add a player','They join the queue straight away')+err+pform(0,'Player name')+'<button class="go full" data-a="oadd">Add</button><button class="full" style="margin-top:8px" data-a="oaddm">Add and enter another</button>';
 if(dlg.k!='opl')return'';
 const p=pl(d,dlg.t),x=tally(V.div).get(p.id),wt=x.court?queue(V.div):[];
 return hd(p.n,x.court?`On Court ${x.court} now`:p.on?'In the rotation':'Sitting out')
  +(x.court?opt2('Replace in this game',wt.length?`${esc(p.n)} sits out and the score and clock carry on`:'Nobody is waiting to step in','')+(wt.length?`<div class="f" style="padding-bottom:14px"><label for="os">Who steps in?<select id="os">${wt.map(y=>`<option value="${y.p.id}">${esc(y.p.n)} (${games(y.n)})</option>`).join('')}</select></label><button class="go" data-a="osub">Replace</button></div>`:''):'')
  +(p.on?opt2('Sit out',x.court?'Finishes this game, then is not called':'Not called until they are back in',`<button data-a="osit" data-v="${p.id}">Sit out</button>`):opt2('Back in','Joins the queue again',`<button class="go" data-a="oback" data-v="${p.id}">Back in</button>`))
  +`<div class="opt2"><div class="row edr">${fig(p,'mid',1)}<div class="seg" role="group" aria-label="Gender">${GN.map(([k,l])=>`<button data-a="olook" data-v="${k}" aria-pressed="${p.g==k}" aria-label="${l}">${l[0]}</button>`).join('')}</div><button class="link" data-a="olook">New look</button></div></div>`
  +(x.w+x.l?opt2('Stats card','Wins, points and longest streak, to share',`<button data-a="stat" data-v="${esc(p.n)}">Make</button>`):'')
  +(x.n?'':opt2('Remove','They have not played yet',`<button class="bad" data-a="orm">Remove</button>`))}
Object.assign(A,{
 oreg(){dlg={k:'oreg',e:'',p:[blank()]};openDlg('pn0')},
 oadd(more){const d=D(),x=dlg.p[0],n=x.n.trim(),bad=e=>{dlg.e=e;openDlg('pn0')};if(!n)return bad('Enter the player’s name.');if(d.roster.some(p=>low(p.n)==low(n)))return bad(n+' is already in this session.');if(d.roster.length>=100)return bad('A session can have up to 100 players.');
  close();step(()=>{const p={id:uid(),n,g:x.g,s:x.s??roll(),on:true,since:Date.now(),base:0};D().roster.push(p);levelUp(V.div,p)});toast(n+' added');if(more===true)A.oreg()},
 oaddm(){A.oadd(true)},
 opl(id){dlg={k:'opl',t:id,e:''};openDlg()},
 osit(id){close();const n=pl(D(),id).n;step(()=>pl(D(),id).on=false);toast(n+' is sitting out')},
 oback(id){close();const n=pl(D(),id).n;step(()=>{const p=pl(D(),id);p.on=true;p.since=Date.now();levelUp(V.div,p)});toast(n+' is back in')},
 osub(){const id=dlg.t,by=$('os').value,d=D(),a=pl(d,id).n,b=pl(d,by).n;close();step(()=>{const d=D(),m=d.gm.find(m=>liveOf(V.div,m.id)&&who4(d,m).includes(id)),t=[m.a,m.b].map(x=>tm(d,x)).find(t=>t.pids.includes(id));Object.assign(t,side(d,t.id,t.pids.map(x=>x==id?by:x)));pl(d,id).on=false});toast(`${b} replaces ${a}`)},
 olook(g){const id=dlg.t;step(()=>{const d=D(),p=pl(d,id);if(g)p.g=g;else p.s=roll();d.teams.forEach(t=>t.pids.forEach((x,i)=>{if(x==id)t.av[i]={g:p.g,s:p.s}}))});openDlg()},
 orm(){const id=dlg.t,n=pl(D(),id).n;close();step(()=>{const d=D();d.roster=d.roster.filter(p=>p.id!=id)});toast(n+' removed')},
 odone(){const id=dlg.id;change(`${calc(D())[id].m.label} finished`,d=>{const m=d.gm.find(m=>m.id==id);d.res[id]={a:m.a,b:m.b,w:null,ns:true,at:d.res[id]?.at??Date.now()}})},
 mode(v){dlg.mode=v;dlg.from='';dlg.e='';openDlg()},fmt(v){dlg.fmt=v;openDlg()}
});
