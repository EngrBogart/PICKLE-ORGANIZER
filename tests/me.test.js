/* The Me tab: what a player is told, and their results from their own side. Runs the real code from src/. No installs: node --test */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8'),views=src('views.js');
const code=src('core.js').replace('/*DATA*/','null')+src('open.js')+views.slice(0,views.indexOf('function picks('))+';const scorer=()=>false,get=()=>null;'+src('tv.js')+src('me.js')+src('stats.js')+
 `;return{meOf,statsOf,run:(D,live=[])=>{S={courts:2,live,D}},group:n=>{const d=newDiv('open_singles','novice',{t:11,w:1,b:1},{semi:11,final:11},n.map(x=>({id:x,name:x,players:[x],av:[{g:'male',s:1}]})));d.phase='groups';d.groups=[{id:'g0',name:'Group A',ids:n}];return d},doubleElim,newOpen,plan}`;
const load=()=>new Function('document','setInterval','location',code)({addEventListener(){}},()=>{},{hash:''});
const m=(k,a,b)=>({id:'g0m'+k,label:'A'+k,stage:'group',g:'A',round:k,num:k,a,b});
const three=t=>{const d=t.group(['ann','bob','cat']);d.gm=[m(1,'ann','bob'),m(2,'bob','cat'),m(3,'cat','ann')];return d};

test('a match on court comes first, and the next one says which court it waits for',()=>{const t=load(),d=three(t);t.run([d],[{div:0,id:'g0m1',court:2,st:'play'}]);
  assert.equal(t.meOf('Ann').top.head,'Go to Court 2');const c=t.meOf('cat').top;assert.equal(c.head,'You’re next');assert.match(c.why,/Court 2/)});
test('results are told from the player’s own side, wherever they stand in the match',()=>{const t=load(),d=three(t);d.res.g0m1={a:'ann',b:'bob',w:'bob',sa:4,sb:11};d.res.g0m2={a:'bob',b:'cat',w:'bob',sa:11,sb:7};t.run([d]);
  const b=t.meOf('bob'),a=t.meOf('ann');assert.deepEqual([b.w,b.l,a.w,a.l],[2,0,0,1]);assert.equal(b.done.every(x=>x.won),true);assert.equal(a.done[0].won,false);assert.equal(b.top.head,'Group matches done')});
test('in the bracket a player who waits is told whose winner they play, and group results stay',()=>{const t=load(),d=t.group(['a','b','c','d']);d.gm=[m(1,'a','b')];d.res.g0m1={a:'a',b:'b',w:'a',sa:11,sb:2};Object.assign(d,t.doubleElim(['a','b','c','d']),{phase:'bracket'});d.res.w1m1={a:'a',b:'d',w:'a',sa:11,sb:3};t.run([d]);
  const a=t.meOf('a');assert.equal(a.top.head,'Waiting for your opponent');assert.equal(a.top.why,'You play the winner of G2');assert.equal(a.w,2)});
test('open play: a player who sits out is told so',()=>{const t=load(),d=t.newOpen('play_singles',{t:11,w:1,b:1},{semi:11,final:11},['a','b','c'].map(n=>({n,g:'male',s:1})));d.roster[2].on=false;t.run([d]);t.plan(0);
  assert.equal(t.meOf('c').top.head,'You’re sitting out');assert.equal(t.meOf('a').top.head,'You’re next')});

test('stats card: wins, points and the longest streak, without counting games that have no score',()=>{const t=load(),d=t.newOpen('play_singles',{t:11,w:1,b:1},{semi:11,final:11},['a','b'].map(n=>({n,g:'male',s:1})));
  const pid=n=>d.roster.find(p=>p.n==n).id,game=(k,sa,sb)=>{const id='p'+k;for(const[x,n]of[['a','a'],['b','b']])d.teams.push({id:id+x,name:n,players:[n],av:[{g:'male',s:1}],pids:[pid(n)]});d.gm.push({id,label:'P'+k,stage:'open',round:k,num:k,a:id+'a',b:id+'b'});d.res[id]=sa==null?{a:id+'a',b:id+'b',w:null,ns:true,at:k}:{a:id+'a',b:id+'b',w:id+(sa>sb?'a':'b'),sa,sb,at:k}};
  game(1,11,5);game(2,11,7);game(3,null);game(4,11,9);game(5,2,11);game(6,11,0);t.run([d]);assert.deepEqual(t.statsOf('a'),{w:4,l:1,pts:46,best:3});assert.deepEqual(t.statsOf('b'),{w:1,l:4,pts:32,best:1})});
