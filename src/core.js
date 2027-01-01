const OLD=/*DATA*/;
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),clone=o=>JSON.parse(JSON.stringify(o));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4),low=s=>s.trim().toLowerCase();
const CAT={open_singles:'Open Singles',open_doubles:'Open Doubles',mens_singles:'Men’s Singles',womens_singles:'Women’s Singles',mens_doubles:'Men’s Doubles',womens_doubles:'Women’s Doubles',mixed_doubles:'Mixed Doubles',play_doubles:'Open Play Doubles',play_singles:'Open Play Singles'};
const SKL={beginner_low:'Beginner Low',beginner_high:'Beginner High',beginner:'Beginner',novice_low:'Novice Low',novice_high:'Novice High',novice:'Novice',intermediate:'Intermediate',professional:'Professional',all:'All levels'};
const single=d=>d.cat.endsWith('singles'),today=()=>{const t=new Date();return[t.getFullYear(),t.getMonth()+1,t.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
const nice=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en',{month:'long',day:'numeric',year:'numeric'})};
const newDiv=(cat,skill,cfg,bs,teams=[])=>({id:uid(),cat,skill,cfg,bs,phase:'reg',teams,groups:[],gm:[],ms:[],seeds:{},res:{},out:{},log:[]});

/* ---- names of rounds and points to play to ---- */
const top=(d,s)=>Math.max(0,...d.ms.filter(m=>m.stage==s).map(m=>m.round));
const rname=(d,s,r)=>{const R=top(d,s);return r==R?'Final':r==R-1?'Semifinal':s=='winners'&&r==R-2&&R>3?'Quarterfinal':'Round '+r};
const stage=(m,d=D())=>m.stage=='open'?'Open play':m.stage=='group'?`Group ${m.g}, round ${m.round}`:m.stage=='final'?(m.id=='gf1'?'Grand final':'Deciding final'):(m.stage=='winners'?'Winners ':'Losers ')+rname(d,m.stage,m.round).toLowerCase();
const target=(d,m)=>{if(m.stage=='group'||m.stage=='open')return d.cfg.t;if(m.stage=='final')return d.bs.final;const R=top(d,m.stage);return m.round==R?d.bs.final:m.round==R-1?d.bs.semi:d.cfg.t};
const ml=d=>d.phase=='bracket'?d.ms:d.phase=='groups'||isOpen(d)?d.gm:[];

/* ---- drawing groups: 4 to 6 teams each where possible, everyone plays everyone in their group ---- */
const sizes=n=>{if(n==7)return[4,3];if(n<4)return[n];const c=Math.ceil(n/6),b=Math.floor(n/c),r=n%c,z=Array.from({length:c},(_,i)=>b+(i<r?1:0));return Math.min(...z)<4?[n]:z};
function drawGroups(d){const ids=d.teams.map(t=>t.id);for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 let c=0;d.gm=[];d.res={};d.out={};d.ms=[];d.seeds={};d.groups=sizes(ids.length).map((z,i)=>({id:'g'+i,name:'Group '+String.fromCharCode(65+i),ids:ids.slice(c,c+=z)}));
 d.groups.forEach((g,gi)=>{const r=[...g.ids];if(r.length%2)r.push(null);const n=r.length,L=g.name.slice(-1);let k=0;for(let q=1;q<n;q++){for(let i=0;i<n/2;i++){const a=r[i],b=r[n-1-i];if(a&&b)d.gm.push({id:`g${gi}m${++k}`,label:L+k,stage:'group',g:L,round:q,num:k,a,b})}r.splice(1,0,r.pop())}});
 d.gm.sort((x,y)=>x.round-y.round);d.phase='groups'}
const standings=(d,c=calc(d))=>d.groups.map(g=>({g,rows:g.ids.map(id=>{const o={id,w:0,l:0,f:0,a:0,n:0};d.gm.forEach(m=>{const x=c[m.id];if(x.st!='done'||x.how=='empty'||(m.a!=id&&m.b!=id))return;o.n++;x.w==id?o.w++:o.l++;if(x.how=='score'){const me=m.a==id;o.f+=me?x.r.sa:x.r.sb;o.a+=me?x.r.sb:x.r.sa}});return o}).sort((x,y)=>y.w-x.w||(y.f-y.a)-(x.f-x.a)||y.f-x.f).map((o,i)=>({...o,pos:i+1}))}));

/* ---- double elimination for any number of teams; missing places are byes ---- */
const order=n=>{let o=[1,2];while(o.length<n){const x=o.length*2;o=o.flatMap(s=>[s,x+1-s])}return o};
function doubleElim(ids){const R=Math.max(2,Math.ceil(Math.log2(ids.length))),n=2**R,ms=[],W={},L={};let q=1;
 const add=(id,stage,round,num)=>{const m={id,label:'G'+q++,stage,round,num};ms.push(m);return m};
 for(let r=1;r<=R;r++){W[r]=[];for(let i=0;i<n/2**r;i++){const m=add(`w${r}m${i+1}`,'winners',r,i+1);W[r].push(m);if(r<R){m.next=`w${r+1}m${(i>>1)+1}`;m.slot=i%2?'b':'a'}}}
 const Q=2*R-2;for(let r=1;r<=Q;r++){L[r]=[];const k=n/2**(Math.ceil(r/2)+1);for(let i=0;i<k;i++){const m=add(`l${r}m${i+1}`,'losers',r,i+1);L[r].push(m);if(r<Q){m.next=`l${r+1}m${r%2?i+1:(i>>1)+1}`;m.slot=r%2?'a':i%2?'b':'a'}}}
 add('gf1','final',1,1);add('gf2','final',2,2);Object.assign(W[R][0],{next:'gf1',slot:'a'});Object.assign(L[Q][0],{next:'gf1',slot:'b'});
 W[1].forEach((m,i)=>{m.loserNext=L[1][i>>1].id;m.loserSlot=i%2?'b':'a'});for(let r=2;r<=R;r++){const t=L[2*r-2];W[r].forEach((m,i)=>{m.loserNext=t[t.length-1-i].id;m.loserSlot='b'})}
 const o=order(n),seeds={};W[1].forEach((m,i)=>seeds[m.id]={a:ids[o[i*2]-1]??null,b:ids[o[i*2+1]-1]??null});return{ms,seeds}}
const advancing=(d,k)=>standings(d).flatMap(s=>s.rows).filter(r=>r.pos<=k&&!d.out[r.id]).sort((x,y)=>x.pos-y.pos||y.w/(y.n||1)-x.w/(x.n||1)||(y.f-y.a)/(y.n||1)-(x.f-x.a)/(x.n||1)||y.f-x.f).map(r=>r.id);

/* ---- results engine: worked out from seeds + results every time, so any change is safe to undo ---- */
function calc(d){const by={},feed={},out={};
 const judge=(o,a,b,r)=>{const ok=r&&r.a===a&&r.b===b,A=a&&!d.out[a],B=b&&!d.out[b];o.stale=!!r&&!ok;
  if(ok){o.st='done';o.r=r;o.w=r.w;o.l=r.ns?null:r.w===a?b:a;o.how=r.ff?'forfeit':r.ns?'no score':'score'}
  else if(!A&&!B)Object.assign(o,{st:'done',w:null,l:null,how:'empty'});
  else if(!A||!B)Object.assign(o,{st:'done',w:A?a:b,l:A?b:a,how:a&&b?'walkover':'bye'});
  else o.st='ready';return o};
 d.gm.forEach(m=>out[m.id]=judge({id:m.id,m,a:m.a,b:m.b},m.a,m.b,d.res[m.id]));
 if(!d.ms.length)return out;
 d.ms.forEach(m=>{by[m.id]=m;feed[m.id]??={}});d.ms.forEach(m=>{if(m.next)feed[m.next][m.slot]=[m.id,'w'];if(m.loserNext)feed[m.loserNext][m.loserSlot]=[m.id,'l']});
 const get=id=>{if(out[id])return out[id];let a,b,skip=false;
  if(d.seeds[id])({a,b}=d.seeds[id]);
  else if(id=='gf2'){const g=get('gf1');if(g.st=='done'){if(g.w===g.a||!g.w||!g.l)skip=true;else a=g.a,b=g.b}}
  else{const f=s=>{const[p,k]=feed[id][s],r=get(p);return r.st=='done'?r[k]:undefined};a=f('a');b=f('b')}
  const r=d.res[id],o={id,m:by[id],a,b,st:'wait',stale:!!r};
  if(skip)o.st='skip';else if(a!==undefined&&b!==undefined)judge(o,a,b,r);
  return out[id]=o};
 d.ms.forEach(m=>get(m.id));const g1=out.gf1,g2=out.gf2;out.champ=g2.st=='done'?g2.w:g1.st=='done'&&g2.st=='skip'?g1.w:null;return out}
const D=()=>S.D[V.div],tm=(d,id)=>d.teams.find(t=>t.id==id),nm=(d,id)=>tm(d,id)?.name??'',liveOf=(i,id)=>S?.live.find(l=>l.div==i&&l.id==id);
const src=(d,m,s)=>{for(const x of d.ms){if(x.next==m.id&&x.slot==s)return'Winner of '+x.label;if(x.loserNext==m.id&&x.loserSlot==s)return'Loser of '+x.label}return m.id=='gf2'?'Only if needed':'To be decided'};
const sideName=(d,o,s)=>o[s]?nm(d,o[s]):o[s]===null?'Bye':src(d,o.m,s);
const scoreTxt=o=>o.how=='score'?`${Math.max(o.r.sa,o.r.sb)}–${Math.min(o.r.sa,o.r.sb)}`:o.how=='empty'||o.how=='bye'?'':o.how;

/* ---- opening a backup from the earlier Tournament Manager ---- */
function fromOld(o,name,date){if(!o||!Array.isArray(o.divs)||!o.divs.length)throw Error('This backup has no divisions.');
 return{id:uid(),name:name||o.name,date:date||today(),lock:false,S:{courts:2,live:[],D:o.divs.map(v=>{if(v.cfg.b!=1)throw Error('Best-of-3 and best-of-5 divisions can’t be opened here yet.');
  const G={male:'male',female:'female',other:'other'},b=v.brackets.length==1&&v.brackets[0].format=='double'?v.brackets[0]:null;
  const d=newDiv(v.cat,v.skill,{t:v.cfg.t,w:v.cfg.w,b:1},{semi:v.bracketScores?.semi||v.cfg.t,final:v.bracketScores?.final||v.cfg.t},v.teams.map(t=>({id:t.id,name:t.name,players:t.players.map(p=>p.n),av:t.players.map(p=>({g:G[p.g]||'',s:seedOf(p.n)}))})));
  const put=m=>{if(m.status=='completed'&&m.games?.length)d.res[m.nid]={a:m.a,b:m.b,w:m.winner,sa:m.games[0][0],sb:m.games[0][1]}};
  if(v.groups.length){d.groups=v.groups.map((g,i)=>({id:'g'+i,name:'Group '+String.fromCharCode(65+i),ids:g.teamIds}));const k={};v.matches.forEach(m=>{const i=v.groups.findIndex(g=>g.id==m.gid),L=String.fromCharCode(65+i);k[i]=(k[i]||0)+1;m.nid=`g${i}m${k[i]}`;d.gm.push({id:m.nid,label:L+k[i],stage:'group',g:L,round:m.round,num:k[i],a:m.a,b:m.b});put(m)});d.gm.sort((x,y)=>x.round-y.round);d.phase='groups'}
  if(b){b.matches.forEach(m=>{const x={id:m.id,label:m.label,stage:m.stage,round:m.round,num:m.num};for(const f of['next','slot','loserNext','loserSlot'])if(m[f])x[f]=m[f];d.ms.push(x);if(m.stage=='winners'&&m.round==1)d.seeds[m.id]={a:m.a,b:m.b};m.nid=m.id;put(m)});d.phase='bracket'}
  return d})}}}

/* ---- sessions, saved in this browser (and online, see cloud.js) ---- */
/* a share link (see link.js) keeps its own copy, apart from an organizer's sessions in the same browser */
const LINK=(()=>{try{return/^#(watch|score)=([0-9a-f]{32})$/.exec(location.hash)}catch(e){return null}})();
const KEY=LINK?'pickleball-link-'+LINK[2]:'pickleball-sessions-v1';let DB=null,saveBad=false,savedAt=0,lastJson='';
const okId=s=>typeof s=='string'&&/^[\w-]{1,40}$/.test(s),okN=n=>Number.isInteger(n)&&n>=0&&n<1000;
/* a match's running score: points a, points b, serving side, serve 1 or 2 */
const okPt=x=>Array.isArray(x)&&x.length==4&&[x[0],x[1]].every(n=>okN(n)&&n<100)&&['a','b'].includes(x[2])&&[1,2].includes(x[3]);
function okSession(s){try{return okId(s.id)&&typeof s.name=='string'&&/^\d{4}-\d\d-\d\d$/.test(s.date)&&okN(s.S.courts)&&s.S.courts>0&&s.S.courts<9&&s.S.D.length>0&&s.S.live.every(l=>okId(l.id)&&s.S.D[l.div]&&['play','pause','stop'].includes(l.st)&&(l.pt==null||okPt(l.pt)))&&s.S.D.every(d=>{const T=new Set(d.teams.map(t=>t.id)),M=[...d.gm,...d.ms];const has=x=>x==null||T.has(x);
 return okId(d.id)&&CAT[d.cat]&&SKL[d.skill]&&['reg','groups','bracket','open'].includes(d.phase)&&(isOpen(d)?okOpen(d):!d.cat.startsWith('play_'))&&[d.cfg.t,d.cfg.w,d.bs.semi,d.bs.final].every(okN)&&d.teams.every(t=>okId(t.id)&&typeof t.name=='string'&&t.players.length==t.av.length&&t.players.every(p=>typeof p=='string')&&t.av.every(a=>['','male','female','other'].includes(a.g)&&Number.isFinite(a.s)))&&d.groups.every(g=>/^Group [A-Z]$/.test(g.name)&&g.ids.every(has))&&M.every(m=>okId(m.id)&&/^[A-Z]\d+$/.test(m.label)&&['group','winners','losers','final','open'].includes(m.stage)&&okN(m.round)&&okN(m.num)&&has(m.a)&&has(m.b)&&[m.next,m.loserNext].every(x=>x==null||M.some(y=>y.id==x)))&&Object.entries(d.seeds).every(([k,x])=>okId(k)&&has(x.a)&&has(x.b))&&Object.values(d.res).every(r=>has(r.a)&&has(r.b)&&has(r.w)&&(r.ff||r.ns||okN(r.sa)&&okN(r.sb)))&&Array.isArray(d.log)&&calc(d)})}catch(e){return false}}
function load(){let j=null;try{j=localStorage.getItem(KEY)}catch(e){saveBad=true}
 if(j)try{const o=JSON.parse(j);if(o.v==1&&Array.isArray(o.list)){DB=o;lastJson=j;savedAt=Date.now()}}catch(e){}
 if(!DB){if(j)try{localStorage.setItem(KEY+'-unreadable',j)}catch(e){}DB={v:1,list:[]};if(OLD&&!LINK){const s=fromOld(OLD,'San Isidro Tournament','2026-12-29');s.lock=true;DB.list.push(s)}save()}
 DB.list.forEach(s=>s.S.live.forEach(l=>{if(l.st=='play'&&Date.now()-l.at>108e5)l.st='pause'}))}
function save(){if(!DB)return;const s=ses();if(s&&S)s.S=S;const j=JSON.stringify(DB);if(j==lastJson)return;try{localStorage.setItem(KEY,j);lastJson=j;savedAt=Date.now();saveBad=false}catch(e){saveBad=true}changed()}
const ses=()=>DB.list.find(s=>s.id==V.sid);
let S=null,V={home:true,sid:null,div:0,tab:'play',rd:'w',adv:0,tv:false,pt:null},past=[],T=0,dlg=null;

/* ---- every change goes through here: works out the knock-on effects, asks if needed, then can be undone ---- */
function change(msg,mut,{ask,log,yes='Continue',cheer}={}){const before=clone(S),i=V.div,c0=calc(S.D[i]);mut(S.D[i]);const c1=calc(S.D[i]),d=S.D[i],all=[...d.gm,...d.ms];
 const lost=all.filter(m=>c1[m.id].stale).map(m=>`${m.label} result is cleared and must be played again`);
 const auto=all.filter(m=>c1[m.id].how=='walkover'&&c0[m.id].how!='walkover').map(m=>`${nm(d,c1[m.id].w)} wins ${m.label} without playing`);
 const fin=()=>{all.forEach(m=>{if(c1[m.id].stale)delete d.res[m.id]});tidy();if(log)d.log.unshift(log);past.push(JSON.stringify(before));close();render();toast(msg);if(cheer)party(cheer)};
 if(lost.length||ask){const after=S;S=before;dlg={k:'ask',title:ask||'This changes later matches',items:[...lost,...auto],yes,go:()=>{S=after;fin()}};openDlg()}else fin()}
const tidy=()=>{const z=S.D.map(calc);S.live=S.live.filter(l=>z[l.div]?.[l.id]?.st=='ready')};
function toast(t,u=true){$('toast').innerHTML=`<span>${esc(t)}</span>${u&&!V.home?'<button class="link" data-a="undo">Undo</button>':''}`;$('toast').hidden=false;clearTimeout(T);T=setTimeout(()=>$('toast').hidden=true,8000)}
const close=()=>{dlg=null;if($('dlg').open)$('dlg').close()};
const step=mut=>{past.push(JSON.stringify(S));mut();tidy();render()};
const winPts=(d,m,l)=>Math.max(target(d,m),l+d.cfg.w);
const A={
 tab(v){V.tab=v;render();scrollTo(0,0)},div(v){V.div=+v;render()},rd(v){V.rd=v;render()},
 more(){dlg={k:'more'};openDlg()},
 tv(){close();V.tv=true;render();tvKey();$('tv').querySelector('[data-a=tvx]').focus()},tvx(){V.tv=false;render()},
 courts(v){const n=S.courts+ +v;if(n<1||n>8)return;if(S.live.some(l=>l.court>n))return toast(`Finish the match on Court ${S.courts} first`,false);step(()=>S.courts=n);if(dlg?.k=='more')openDlg()},
 stop(id,di){close();step(()=>S.live=S.live.filter(l=>!(l.div==di&&l.id==id)))},
 score(id,di){if(di!=null)V.div=+di;const o=calc(D())[id];dlg={k:'score',id,w:o.r&&!o.r.ff?o.w:null,l:o.r&&!o.r.ff&&!o.r.ns?Math.min(o.r.sa,o.r.sb):null,had:!!o.r};openDlg()},
 w(v){dlg.w=v;openDlg()},l(v){dlg.l=+v;openDlg()},
 save(){const d=D(),o=calc(d)[dlg.id],{id,w,l}=dlg,p=winPts(d,o.m,l);change(`${o.m.label}: ${nm(d,w)} wins ${p}–${l}`,d=>{d.res[id]={a:o.a,b:o.b,w,sa:w==o.a?p:l,sb:w==o.a?l:p,...(isOpen(d)&&{at:d.res[id]?.at??Date.now()})}},{yes:'Save score',cheer:{div:V.div,w,score:`${p}–${l}`,label:`${o.m.label} ${stage(o.m)}`}})},
 clear(){const id=dlg.id,m=ml(D()).find(x=>x.id==id);change(`${m.label} score removed`,d=>delete d.res[id])},
 swap(){const d=D(),x=dlg.t,y=$('sw').value,a=nm(d,x),b=nm(d,y);change(`${a} and ${b} swapped places`,d=>{for(const s of Object.values(d.seeds))for(const k of['a','b'])s[k]=s[k]==x?y:s[k]==y?x:s[k]},{log:`${a} and ${b} swapped bracket places`})},
 ff(id){const d=D(),t=dlg.t,o=calc(d)[id],opp=o.a==t?o.b:o.a;change(`${nm(d,opp)} wins ${o.m.label} by forfeit`,d=>{d.res[id]={a:o.a,b:o.b,w:opp,ff:true}},{log:`${nm(d,t)} forfeited ${o.m.label}`})},
 out(){const t=dlg.t,n=nm(D(),t);change(`${n} withdrawn`,d=>{d.out[t]=1},{ask:`Withdraw ${n}?`,yes:'Withdraw team',log:`${n} withdrew`})},
 back(){const t=dlg.t,n=nm(D(),t);change(`${n} is back in`,d=>{delete d.out[t]},{log:`${n} returned`})},
 go(){dlg.go()},x(){close()},
 /* moving a division forward */
 draw(){const d=D();if(d.teams.length<3)return toast('Register at least 3 teams first.',false);step(()=>{drawGroups(D());V.tab='play'});scrollTo(0,0);toast(`${D().groups.length==1?'One group':D().groups.length+' groups'} drawn at random`)},
 reopen(){step(()=>{const d=D();Object.assign(d,{phase:'reg',groups:[],gm:[],ms:[],seeds:{},res:{},out:{}});V.tab='teams'});toast('Registration is open again')},
 mkb(){const d=D(),k=V.adv||99,ids=advancing(d,k);if(ids.length<3)return toast('At least 3 teams must advance.',false);step(()=>{const d=D();Object.assign(d,doubleElim(ids));d.phase='bracket';V.tab='bracket'});scrollTo(0,0);toast(`Bracket created with ${ids.length} teams`)},
 unb(){step(()=>{const d=D();d.ms.forEach(m=>delete d.res[m.id]);Object.assign(d,{ms:[],seeds:{},phase:'groups'});V.tab='groups'});toast('Back to group play')}
};
