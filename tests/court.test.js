/* A scorer's phone for one court: which court it shows, and that phones agree on who plays where. Runs the real code from src/. No installs: node --test */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8'),views=src('views.js');
const phone=(kept,{courts=3,scorer=true}={})=>new Function('KEY','get','put','scorer','S','A','render',src('court.js')+';return{myCourt,courtAsk}')('k',()=>kept,()=>{},()=>scorer,{courts},{},()=>{});
test('a scorer is asked first, then sees the chosen court',()=>{assert.equal(phone(0).courtAsk(),true);const p=phone(2);assert.equal(p.courtAsk(),false);assert.equal(p.myCourt(),2)});
test('showing all courts is a choice too',()=>{const p=phone('all');assert.equal(p.courtAsk(),false);assert.equal(p.myCourt(),0)});
test('a court that was taken away is asked for again',()=>{const p=phone(3,{courts:2});assert.equal(p.myCourt(),0);assert.equal(p.courtAsk(),true)});
test('nobody else is asked, and one court needs no choice',()=>{assert.equal(phone(0,{scorer:false}).courtAsk(),false);assert.equal(phone(2,{scorer:false}).myCourt(),0);assert.equal(phone(0,{courts:1}).courtAsk(),false)});
test('phones for one court offer the same matches, whatever division was open',()=>{const code=views.slice(views.indexOf('function picks('),views.indexOf('const nb='));
  const picks=(div,court)=>new Function('onCourt','V','S','ready','clash','people','myCourt',code+';return picks(2).map(p=>p.o)')(()=>new Map(),{div},{D:[0,1]},i=>['m'+i],()=>null,()=>[],()=>court);
  assert.deepEqual(picks(1,2),['m0','m1']);assert.deepEqual(picks(0,3),['m0','m1']);assert.deepEqual(picks(1,0),['m1','m0'])});
