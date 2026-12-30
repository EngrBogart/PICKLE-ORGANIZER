/* Point by point scoring: serve order and when a game is won. Runs the real code from src/. No installs: node --test */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'..','src','points.js'),'utf8')+';return{ptStep,ptWon}';
const {ptStep,ptWon}=new Function('KEY','get','A',code)('k',()=>({}),{});
const play=(...acts)=>acts.reduce((h,x)=>ptStep(h,...[x].flat()),[]),last=h=>h[h.length-1];

test('the side that starts the game begins on its second serve',()=>assert.deepEqual(last(play(['first','b'])),[0,0,'b',2]));
test('a point goes to the serving side and keeps the serve',()=>assert.deepEqual(last(play(['first','a'],'point','point')),[2,0,'a',2]));
test('after a side out the other side is on its first serve, then its second',()=>{
  assert.deepEqual(last(play(['first','a'],'point','out')),[1,0,'b',1]);
  assert.deepEqual(last(play(['first','a'],'point','out','point',['serve',2])),[1,1,'b',2])});
test('undo takes back one tap at a time, back to choosing who serves first',()=>{const h=play(['first','a'],'point','out');
  assert.deepEqual(last(ptStep(h,'undo')),[1,0,'a',2]);assert.equal(play(['first','a'],'undo').length,0)});
test('tapping the serve that is already on adds nothing to undo',()=>assert.equal(play(['first','a'],['serve',2]).length,1));
test('a game is won at the target with the right lead',()=>{
  assert.equal(ptWon([10,3],11,1),null);assert.equal(ptWon([11,10],11,1),'a');assert.equal(ptWon([11,10],11,2),null);assert.equal(ptWon([12,14],11,2),'b')});
