/* Isometric view: who is drawn in front of the net, where the ball is, and that links may switch the view. Runs the real code from src/. No installs: node --test */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8');
const iso=(kept={})=>{const A={},t=new Function('KEY','A','get','put','render','dlg','openDlg',src('iso.js')+';return{isoAt,isoOrder,isoBall,IW,IH,isoSeg,on:()=>iso}')('k',A,(k,or)=>kept[k]??or,(k,v)=>{kept[k]=v},()=>{},null,()=>{});return{...t,A,kept}};

test('players past the net are drawn after it, and the nearest last',()=>{const[far,near]=iso().isoOrder([{n:'d',x:40,y:15},{n:'a',x:5,y:5},{n:'c',x:30,y:5},{n:'b',x:10,y:15}]);assert.deepEqual(far.map(p=>p.n),['a','b']);assert.deepEqual(near.map(p=>p.n),['c','d'])});
test('the whole court fits in the picture',()=>{const t=iso();for(const x of[-2.5,46.5])for(const y of[-4.5,22]){const[a,b]=t.isoAt(x,y);assert.ok(a>=0&&a<=t.IW&&b>=0&&b<=t.IH,`${x},${y}`)}});
test('the ball rests on the floor and is hit above the net',()=>{const t=iso();assert.equal(t.isoBall(0),0);assert.ok(Math.abs(t.isoBall(.4)-2.8)<1e-9);assert.ok(t.isoBall(1.5)>3)});
test('the choice is kept on the device',()=>{const t=iso();assert.equal(t.on(),false);t.A.iso('1');assert.equal(iso(t.kept).on(),true);t.A.iso('0');assert.equal(iso(t.kept).on(),false)});
test('players and scorers can switch the view too',()=>{const may=/const MAY=(\{.*?\});/.exec(src('link.js'))[1],M=new Function('return '+may)();assert.ok(M.view.includes('iso')&&M.score.includes('iso'))});
