/* TV display: what "Get ready" says, and that the scorer's link never shows. Runs the real code from src/. No installs: node --test */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'..','src','tv.js'),'utf8')+';return{upcoming,tvLink}';
const tv=(S,court={},link=null,role='view')=>new Function('S','ready','onCourt','people','clash','LINK','role','V','setInterval',code)(S,i=>S.D[i],()=>new Map(Object.entries(court)),(i,o)=>o.who,(i,o,m)=>o.who.map(p=>m.get(p)).find(Boolean),link,()=>role,{sid:'s'},()=>{});
const m=(label,...who)=>({m:{label},who}),say=(...a)=>tv(...a).upcoming(3).map(x=>x.o.m.label+(x.by?' after '+x.by:''));

test('matches that can start now come before matches that wait for a court',()=>assert.deepEqual(say({D:[[m('A1','ann'),m('A2','bob')]]},{ann:1}),['A2','A1 after Court 1']));
test('a match with a player from an earlier match in the list waits for that match',()=>assert.deepEqual(say({D:[[m('A1','ann','bob'),m('A2','bob','cat')]]}),['A1','A2 after A1']));
test('divisions take turns, and the list stops at three',()=>assert.deepEqual(say({D:[[m('A1','a'),m('A2','b'),m('A3','c')],[m('B1','d'),m('B2','e')]]}),['A1','B1','A2']));
test('the QR code is only ever the link for players',()=>{const S={D:[]};
  assert.equal(tv(S,{},['','watch','k']).tvLink(),'k');assert.equal(tv(S,{},['','score','k'],'score').tvLink(),'');
  assert.equal(tv(S,{},['','watch','k'],'score').tvLink(),'');assert.equal(tv(S).tvLink(),'')});
