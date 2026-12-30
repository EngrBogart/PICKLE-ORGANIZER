/* The "VS" cover hides the players on a court, so it must never stay. Runs the real code from src/. No installs: node --test */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'..','src','rally.js'),'utf8')+';return intro';
const load=calm=>new Function('document','matchMedia',code)({},()=>({matches:calm}));
const match=(ago,el=0)=>({st:'play',el,at:Date.now()-ago});

test('a match that just started shows the cover, and only at first',()=>{const intro=load(false);
  assert.equal(intro(match(500)),true);assert.equal(intro(match(5000)),false);assert.equal(intro(match(500,60000)),false)});
test('no cover when the device that started the match has a clock that is ahead',()=>assert.equal(load(false)(match(-120000)),false));
test('no cover when animations are turned off, because nothing would remove it',()=>assert.equal(load(true)(match(500)),false));
