/* Open play ranking: who is ahead, ties, and what does not count. Runs the real code from src/. No installs: node --test */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8');
const t=new Function('document','setInterval','location',src('core.js').replace('/*DATA*/','null')+src('open.js')+src('tv.js')+';return{ranking,newOpen,tvPages,run:D=>{S={courts:1,live:[],D}}}')({addEventListener(){}},()=>{},{hash:''});
const play=(names,...games)=>{const d=t.newOpen('play_doubles',{t:11,w:1,b:1},{semi:11,final:11},[...names].map(n=>({n,g:'',s:1}))),id=n=>d.roster.find(p=>p.n==n).id;
 games.forEach(([a,b,sa,sb],i)=>{const k='p'+i;for(const[s,x]of[['a',a],['b',b]])d.teams.push({id:k+s,name:x,players:[...x],av:[],pids:[...x].map(id)});
  d.gm.push({id:k,label:'P'+i,stage:'open',round:i,num:i,a:k+'a',b:k+'b'});d.res[k]={a:k+'a',b:k+'b',at:i,...(sa==null?{w:null,ns:true}:{w:k+(sa>sb?'a':'b'),sa,sb})}});return d};
const say=d=>t.ranking(d).map(x=>`${x.pos} ${x.p.n} ${x.w}-${x.l} ${x.f-x.a}`);

test('each partner gets the win and the points, and more wins beats a bigger difference',()=>
  assert.deepEqual(say(play('efabcd',['ab','cd',11,9],['ad','bc',11,9],['ef','bc',11,0])),['1 a 2-0 4','2 e 1-0 11','2 f 1-0 11','4 d 1-1 0','5 b 1-2 -11','6 c 0-3 -15']));
test('players level on wins, difference and points share a place',()=>
  assert.deepEqual(say(play('abcd',['ab','cd',11,4])),['1 a 1-0 7','1 b 1-0 7','3 c 0-1 -7','3 d 0-1 -7']));
test('a game without a score does not count, and players without a scored game come last without a place',()=>
  assert.deepEqual(say(play('efabcd',['ab','cd',4,11],['ef','ab',null])),['1 c 1-0 7','1 d 1-0 7','3 a 0-1 -7','3 b 0-1 -7','0 e 0-0 0','0 f 0-0 0']));
test('the TV shows the ranking in open play, and says when it starts',()=>{t.run([play('abcd')]);assert.match(t.tvPages()[0],/Starts after the first game/);
  t.run([play('abcdefgh',['ab','cd',11,4],['ef','gh',11,5])]);const P=t.tvPages();assert.equal(P.length,3);assert.match(P[0],/Ranking/);assert.equal(P[0].match(/<tr>/g).length,7);assert.match(P[2],/Results/)});
