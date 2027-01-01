/* Match graphics: initials, flipping score cards and the winner on a court. Runs the real code from src/. No installs: node --test */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'..','src','flair.js'),'utf8')+';return{initials,badgeInk,flip,noteWins,winOn}';
function flair(quiet=false){const w={S:null,V:{home:false,sid:'s'}},t=new Function('w','esc','calm','calc','liveOf','look','tm','nm','nb','scoreTxt','document','setTimeout',`with(w){${code}}`)
  (w,String,{matches:quiet},d=>d.c,(i,id)=>w.S.live.find(l=>l.div==i&&l.id==id),()=>({sh:'#fff'}),()=>{},(d,id)=>id,String,o=>`${o.sa}–${o.sb}`,{querySelectorAll:()=>[]},()=>{});return{...t,w}}
const on={div:0,id:'m1',court:2},score={how:'score',w:'Ana',sa:11,sb:7,m:{label:'A1'}},state=(live,o={how:undefined})=>({live,D:[{c:{m1:o}}]});

test('initials: first and last name, or two letters of a single name',()=>{const{initials:i}=flair();
  assert.deepEqual(['Ana Cruz','Maria de la Paz','ben','Ñino Óscar','J','(2)','—'].map(i),['AC','MP','BE','ÑÓ','J','2','?'])});
test('the letters stand out on light and dark shirts',()=>{const{badgeInk:b}=flair();assert.equal(b('#f4f6fb'),'#0b1430');assert.equal(b('#7a4fb5'),'#fff')});
test('a card flips only when its number changes, and the flip ends',()=>{const{flip}=flair();
  assert.doesNotMatch(flip('a',3,1000),/ go/);assert.match(flip('a',4,2000),/ go.*data-n="3"/);assert.match(flip('a',4,2300),/--d:-300ms/);assert.doesNotMatch(flip('a',4,2700),/ go/)});
test('no flip when the device asks for less motion',()=>{const{flip}=flair(true);flip('a',3,1000);assert.doesNotMatch(flip('a',4,2000),/ go/)});
test('a match that ends shows its winner on its own court, then stops',()=>{const t=flair();t.w.S=state([on]);t.noteWins(0);t.w.S=state([],score);t.noteWins(1000);
  assert.match(t.winOn(2,1500),/Ana/);assert.equal(t.winOn(1,1500),'');t.noteWins(2000);assert.match(t.winOn(2,2500),/--d:-1500ms/);assert.equal(t.winOn(2,6000),'')});
test('nothing is celebrated without a score, or when a session is opened',()=>{const t=flair();t.w.S=state([on]);t.noteWins(0);t.w.S=state([]);t.noteWins(1);assert.equal(t.winOn(2,2),'');
  const u=flair();u.w.S=state([],score);u.noteWins(0);assert.equal(u.winOn(2,1),'')});
test('undoing the result takes the winner away',()=>{const t=flair();t.w.S=state([on]);t.noteWins(0);t.w.S=state([],score);t.noteWins(1);t.w.S=state([]);assert.equal(t.winOn(2,2),'')});
