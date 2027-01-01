/* Combining two devices' changes to one session. Runs the real code from src/. No installs: node --test */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const read=n=>fs.readFileSync(path.join(__dirname,'..','src',n),'utf8');
const quiet={getElementById:()=>({}),addEventListener(){}},store={getItem:()=>null,setItem(){},removeItem(){}};
// "window" and "self" differ, so login is off and nothing contacts a server
const app=new Function('document','localStorage','sessionStorage','window','self','addEventListener',
  read('core.js').replace('/*DATA*/','null')+read('open.js')+read('cloud.js')+';return{okSession,newDiv,drawGroups,newOpen,merge,clone,uid,calc}')(quiet,store,store,{top:{}},{},()=>{});
const {clone}=app;
function tournament(){const teams=Array.from({length:8},(_,i)=>({id:'t'+i,name:'Team '+i,players:['a'+i,'b'+i],av:[{g:'male',s:i},{g:'female',s:i}]}));
  const d=app.newDiv('open_doubles','novice',{t:11,w:1,b:1},{semi:15,final:15},teams);app.drawGroups(d);
  return{id:'s1',name:'Cup',date:'2026-12-30',lock:false,S:{courts:2,live:[],D:[d]}}}
const score=(s,i,l)=>{const d=s.S.D[0],m=d.gm[i];d.res[m.id]={a:m.a,b:m.b,w:m.a,sa:11,sb:l};return m.id};
const live=(s,i,court)=>s.S.live.push({court,div:0,id:s.S.D[0].gm[i].id,st:'play',el:0,at:1});
const both=(b,f,g)=>{const m=clone(b),t=clone(b);f(m);g(t);return app.merge(b,m,t)};

test('scores for different matches are both kept',()=>{let x,y;const r=both(tournament(),s=>x=score(s,0,3),s=>y=score(s,1,4));
  assert.equal(r.s.S.D[0].res[x].sb,3);assert.equal(r.s.S.D[0].res[y].sb,4);assert.ok(!r.two)});
test('two scores for one match: the online one stays, and it is reported',()=>{let x;const r=both(tournament(),s=>x=score(s,0,3),s=>score(s,0,9));
  assert.equal(r.s.S.D[0].res[x].sb,9);assert.equal(r.two,true)});
test('one court never gets two matches',()=>{const r=both(tournament(),s=>live(s,0,1),s=>live(s,1,1));
  assert.equal(r.s.S.live.length,1);assert.equal(r.s.S.live[0].id,r.s.S.D[0].gm[1].id)});
test('a match finished on one device leaves the court',()=>{const b=tournament();live(b,0,1);const r=both(b,s=>{score(s,0,2);s.S.live=[]},s=>score(s,1,5));
  assert.equal(r.s.S.live.length,0);assert.equal(Object.keys(r.s.S.D[0].res).length,2)});
test('a removed score stays removed',()=>{const b=tournament(),x=score(b,0,3);const r=both(b,s=>delete s.S.D[0].res[x],s=>score(s,1,5));assert.ok(!r.s.S.D[0].res[x])});
test('two different draws are not combined',()=>assert.equal(both(tournament(),s=>app.drawGroups(s.S.D[0]),s=>app.drawGroups(s.S.D[0])),null));
test('player changes from both devices are listed',()=>{const b=tournament();b.S.D[0].log=['old'];
  assert.deepEqual(both(b,s=>s.S.D[0].log.unshift('mine'),s=>s.S.D[0].log.unshift('theirs')).s.S.D[0].log,['mine','theirs','old'])});
test('open play players added on both devices are kept',()=>{const p=n=>({id:n,n,g:'male',s:1,on:true,since:0,base:0});
  const b={id:'s2',name:'Open',date:'2026-12-30',lock:false,S:{courts:2,live:[],D:[app.newOpen('play_doubles',{t:11,w:1,b:1},{semi:11,final:11})]}};
  const r=both(b,s=>s.S.D[0].roster.push(p('ann')),s=>s.S.D[0].roster.push(p('ben')));assert.deepEqual(r.s.S.D[0].roster.map(x=>x.id).sort(),['ann','ben'])});

test('a point just scored is kept when the court changed on another device',()=>{const b=tournament();live(b,0,1);const r=both(b,s=>s.S.live[0].pt=[3,2,'a',1],s=>s.S.live[0].st='pause');
  assert.deepEqual(r.s.S.live[0].pt,[3,2,'a',1]);assert.equal(r.s.S.live[0].st,'pause')});
test('someone else’s change does not bring back an older running score',()=>{const b=tournament();live(b,0,1);b.S.live[0].pt=[3,2,'a',1];const r=both(b,s=>s.S.live[0].st='pause',s=>s.S.live[0].pt=[4,2,'a',1]);
  assert.deepEqual(r.s.S.live[0].pt,[4,2,'a',1])});
test('a running score from elsewhere must be four clean values',()=>{const ok=pt=>{const s=tournament();live(s,0,1);s.S.live[0].pt=pt;return app.okSession(s)};
  assert.ok(ok([3,2,'a',1]));for(const x of[['<b>',2,'a',1],[3,2,'c',1],[3,2,'a',3],[3,2],'3-2',[300,2,'a',1]])assert.ok(!ok(x),JSON.stringify(x))});
