/* Point by point scoring: serve order and when a game is won. Runs the real code from src/. No installs: node --test */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'..','src','points.js'),'utf8')+';return{ptSteps,ptBack,ptStep,ptWon,ptMatch}';
const {ptSteps,ptBack,ptStep,ptWon,ptMatch}=new Function('KEY','get','A','same',code)('k',()=>({}),{},(a,b)=>JSON.stringify(a)==JSON.stringify(b));
const play=(...acts)=>acts.reduce((h,x)=>ptStep(h,...[x].flat()),[]),last=h=>h[h.length-1];

test('the side that starts the game begins on its second serve',()=>assert.deepEqual(last(play(['first','b'])),[0,0,'b',2]));
test('a point goes to the serving side and keeps the serve',()=>assert.deepEqual(last(play(['first','a'],'point','point')),[2,0,'a',2]));
const lost=['lost',true];
test('doubles: a lost rally goes from first to second serve, then to a side out',()=>{
  assert.deepEqual(last(play(['first','a'],'point',lost)),[1,0,'b',1]);
  assert.deepEqual(last(play(['first','a'],'point',lost,'point',lost)),[1,1,'b',2]);
  assert.deepEqual(last(play(['first','a'],'point',lost,'point',lost,lost)),[1,1,'a',1])});
test('singles: every lost rally is a side out',()=>{
  assert.equal(last(play(['first','a'],['lost',false]))[2],'b');assert.equal(last(play(['first','a'],['lost',false],['lost',false]))[2],'a')});
test('undo takes back one tap at a time, back to choosing who serves first',()=>{const h=play(['first','a'],'point',lost);
  assert.deepEqual(last(ptStep(h,'undo')),[1,0,'a',2]);assert.equal(play(['first','a'],'undo').length,0)});
test('a game is won at the target with the right lead',()=>{
  assert.equal(ptWon([10,3],11,1),null);assert.equal(ptWon([11,10],11,1),'a');assert.equal(ptWon([11,10],11,2),null);assert.equal(ptWon([12,14],11,2),'b')});
test('match point: only when the serving side wins with its next point',()=>{
  assert.equal(ptMatch([10,3,'a',1],11,1),true);assert.equal(ptMatch([10,3,'b',1],11,1),false);assert.equal(ptMatch([10,10,'b',2],11,2),false);
  assert.equal(ptMatch([10,11,'b',2],11,2),true);assert.equal(ptMatch([11,3,'a',1],11,1),false);assert.equal(ptMatch(undefined,11,1),false)});
test('the score on the court counts: a second phone carries on from it, and an older phone falls in line',()=>{const h=play(['first','a'],'point','point'),on=[5,2,'b',1];
  assert.deepEqual(ptSteps([],on),[on]);assert.deepEqual(ptSteps(h,on),[on]);assert.deepEqual(ptSteps(h,h[2]),h);assert.deepEqual(ptSteps(h,h[1]),h.slice(0,2));assert.deepEqual(ptSteps(h,undefined),[]);
  assert.equal(ptBack([on]),false);assert.equal(ptBack([]),false);assert.equal(ptBack(h),true);assert.equal(ptBack(h.slice(0,1)),true)});
