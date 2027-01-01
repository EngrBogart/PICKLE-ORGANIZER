/* ---- "Me" on the players' link: pick your name, then see your court, your next opponent and your results.
   The name stays on this phone. A player is found by name, so one name covers every division they play in */
const YKEY=KEY+'-me',player=()=>!!LINK&&!scorer();let meQ='';
const everyone=()=>{const M=new Map();for(const d of S.D)for(const[n,a,w]of isOpen(d)?d.roster.map(p=>[p.n,p,'']):d.teams.flatMap(t=>t.players.map((n,i)=>[n,t.av[i],t.players.filter((_,j)=>j!=i).join(', ')])))if(!M.has(low(n)))M.set(low(n),{n,a,w});return[...M.values()].sort((x,y)=>x.n.localeCompare(y.n))};
const count=(n,one,many)=>`${n} ${n==1?one:many}`,nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
/* everything about one player, the most urgent thing first: a match on court, then the next match, then waiting */
function meOf(name){const k=low(name),up=upcoming(1e3),now=[],later=[],done=[],rest=[];let w=0,l=0;
 S.D.forEach((d,i)=>{const c=calc(d),T=new Set(d.teams.filter(t=>t.players.some(p=>low(p)==k)).map(t=>t.id)),p=isOpen(d)?d.roster.find(p=>low(p.n)==k):null;if(!T.size&&!p)return;
  const own=[...T][0],team=own&&!p?own:null;let busy=false;
  for(const m of d.phase=='bracket'?[...d.gm,...d.ms]:ml(d)){const o=c[m.id],s=T.has(o.a)?'a':T.has(o.b)?'b':'';if(!s||o.st=='skip')continue;const x={i,d,o,me:o[s],vs:o[s=='a'?'b':'a'],side:s=='a'?'b':'a'},lv=liveOf(i,o.id);
   if(o.st=='done'){if(o.how=='bye'||o.how=='empty')continue;const won=o.w==x.me;if(o.how!='no score')won?w++:l++;done.push({...x,won});continue}
   if(d.phase=='bracket'&&m.stage=='group')continue;
   busy=true;
   if(lv)now.push({...x,rank:0,head:lv.st=='stop'?`Match over on Court ${lv.court}`:`Go to Court ${lv.court}`,why:lv.st=='stop'?'The score is on its way':lv.st=='pause'?'Your match is paused':'Your match is on now'});
   else if(o.st=='ready'){const n=up.findIndex(u=>u.i==i&&u.o.id==o.id),by=up[n].by;now.push({...x,rank:1+n,head:n?`${count(n,'match','matches')} before yours`:'You’re next',why:by?`Waiting for ${by.startsWith('Court')?'the match on '+by:'match '+by} to finish`:'Stay near the courts'})}
   else now.push({...x,rank:1e4,head:'Waiting for your opponent',why:'You play the '+src(d,o.m,x.side).replace(/^./,z=>z.toLowerCase())})}
  if(busy)return;
  const say=(rank,head,why)=>rest.push({i,d,me:team,rank,head,why});
  if(p){if(!p.on)say(2e4,'You’re sitting out','Tell the organizer when you want to play again.');else{const soon=new Set(oplan(d,c).flatMap(o=>who4(d,o.m))),n=queue(i).filter(x=>!soon.has(x.p.id)).findIndex(x=>x.p.id==p.id);say(1e4,'Waiting for a game',n<0||d.roster.filter(p=>p.on).length<2*size(d)?'More players are needed to start.':n?`${count(n,'player','players')} in line before you`:'You’re first in line')}}
  else if(c.champ==own)say(3e4,'You won the tournament!',lbl(d));
  else if(d.out[own])say(5e4,'Your team is withdrawn','Ask the organizer if this is wrong.');
  else if(d.phase=='reg')say(2e4,'You’re registered','Your matches show here after the groups are drawn.');
  else if(d.phase=='groups')say(2e4,'Group matches done','The bracket comes next. Stay close.');
  else say(4e4,'You’re finished',d.ms.some(m=>[c[m.id].a,c[m.id].b].includes(own))?'Thanks for playing!':'Your team is not in the bracket.')});
 const L=[...now,...rest].sort((x,y)=>x.rank-y.rank);done.sort((x,y)=>(x.o.r?.at||0)-(y.o.r?.at||0));return{top:L[0],later:L.slice(1).filter(x=>x.o),done:done.reverse(),w,l}}
function meView(){const all=everyone(),me=all.find(p=>low(p.n)==low(get(YKEY,'')||''));
 if(!me)return`<div class="wrap"><section class="sec"><h2 class="mh">Who are you?</h2><p class="mut">See when and where you play next.</p>${all.length?`<label for="mq" class="lab">Your name<input id="mq" autocomplete="off" value="${esc(meQ)}"></label><div class="ls">${all.map(p=>`<button class="ml" data-a="me" data-v="${esc(p.n)}"${low(p.n).includes(low(meQ))?'':' hidden'}>${fig(p.a)}<b>${esc(p.n)}</b><span class="mut">${p.w?'with '+esc(p.w):''}</span></button>`).join('')}</div><p class="mut" id="mno"${all.some(p=>low(p.n).includes(low(meQ)))?' hidden':''}>No player with that name. Check the spelling or ask the organizer.</p>`:'<p class="mut">Nobody is registered yet.</p>'}</section></div>`;
 const{top:t,later,done,w,l}=meOf(me.n),many=S.D.length>1,cat=x=>many?`<small>${CAT[x.d.cat]}</small>`:'';
 const half=(d,id,or)=>`<div class="s">${id?`${pair(tm(d,id))}<b>${nb(nm(d,id))}</b>`:`<b>${or}</b>`}</div>`;
 const vs=x=>x.vs?esc(nm(x.d,x.vs)):esc(src(x.d,x.o.m,x.side));
 return`<div class="band mb"><div class="wrap"><div class="row">${fig(me.a)}<b>${esc(me.n)}</b><button data-a="mex">Change player</button></div><div role="status"><h2>${t.head}</h2><p>${esc(t.why)}${(x=>x?`. You ${x[t.side=='a'?1:0]}, they ${x[t.side=='a'?0:1]}`:'')(t.o&&(l=>l&&ptOf(l,t.o))(liveOf(t.i,t.o.id)))}</p></div>${t.o?`<div class="cs">${half(t.d,t.me)}<i></i><i class="net"></i><i></i>${half(t.d,t.vs,vs(t))}</div><p class="mm">${bd(t.o.m)} ${many?CAT[t.d.cat]+', ':''}${stage(t.o.m,t.d)}, to ${target(t.d,t.o.m)}</p>`:''}</div></div>
 <div class="wrap">${later.length?`<section class="sec"><h2>Later</h2><div class="ls">${later.map(x=>`<div class="mr">${bd(x.o.m)}<span>vs ${vs(x)}${cat(x)}</span></div>`).join('')}</div></section>`:''}
 ${done.length?`<section class="sec"><div class="row sp mr0"><h2>Your results</h2><span class="mut">${count(w,'win','wins')}, ${count(l,'loss','losses')}</span></div>${w+l?`<button class="full stb" data-a="stat" data-v="${esc(me.n)}">My stats card</button>`:''}<div class="ls">${done.map(x=>`<div class="mr">${bd(x.o.m)}<span>vs ${vs(x)}${cat(x)}</span><b class="${x.won?'won':''}">${x.o.how=='no score'?'Played':`${x.won?'Won':'Lost'}${x.o.how=='score'?` ${x.o.r['s'+(x.side=='a'?'b':'a')]}–${x.o.r['s'+x.side]}`:', '+x.o.how}`}</b></div>`).join('')}</div></section>`:''}</div>`}
Object.assign(A,{me(n){meQ='';put(YKEY,n);render();scrollTo(0,0)},mex(){put(YKEY,null);render();$('mq')?.focus()}});
document.addEventListener('input',e=>{if(e.target.id!='mq')return;meQ=e.target.value;let n=0;document.querySelectorAll('.ml').forEach(b=>{b.hidden=!low(b.dataset.v).includes(low(meQ));n+=!b.hidden});$('mno').hidden=n>0;figs()});
