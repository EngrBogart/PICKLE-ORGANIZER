/* The winner poster: who it names and which final it shows. Runs the real code from src/. No installs: node --test */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8');
const code=src('core.js').replace('/*DATA*/','null')+src('open.js')+src('poster.js')+`;return{podium,calc,run:(names,D=[])=>{const d=newDiv('mixed_doubles','novice',{t:11,w:1,b:1},{semi:11,final:15},names.map(n=>({id:n[0].toLowerCase(),name:n,players:n.includes(' / ')?n.split(' / '):[n+' one',n+' two'],av:[]})));Object.assign(d,doubleElim(d.teams.map(t=>t.id)),{phase:'bracket'});S={courts:1,live:[],D:[d,...D]};return d}}`;
const load=()=>new Function('document','location',code)({addEventListener(){}},{hash:''});
/* plays every match that is ready; `win` picks the winner's side */
const play=(t,d,win,res=()=>({}))=>{for(let i=0;i<40;i++){const c=t.calc(d),m=d.ms.find(m=>c[m.id].st=='ready');if(!m)return;const o=c[m.id],a=win(o)=='a';d.res[m.id]={a:o.a,b:o.b,w:a?o.a:o.b,sa:a?15:9,sb:a?9:15,...res(o)}}};
const N=['Ana / Marco','Bea / Luis','Carla / Jomar','Dina / Paolo'];

test('no poster before there is a champion',()=>{const t=load(),d=t.run(N);assert.equal(t.podium(d),null)});
test('first, second and third come from the finals',()=>{const t=load(),d=t.run(N);play(t,d,()=>'a');const p=t.podium(d),c=t.calc(d);
  assert.equal(p.title,'Mixed Doubles champions');assert.deepEqual(p.lines,['Ana &','Marco']);assert.equal(p.score,'15–9');
  const nm=id=>d.teams.find(x=>x.id==id).players.join(' & ');assert.equal(p.second,nm(c.gf1.l));assert.equal(p.third,nm(c.l2m1.l));assert.equal(new Set([p.t.id,c.gf1.l,c.l2m1.l]).size,3)});
test('when a deciding final was played, the poster shows that one',()=>{const t=load(),d=t.run(N);play(t,d,o=>o.id=='gf1'?'b':'a',o=>o.id=='gf2'?{sa:15,sb:13}:{});const p=t.podium(d),c=t.calc(d);
  assert.equal(c.gf2.st,'done');assert.equal(p.score,'15–13');assert.equal(p.second.includes(d.teams.find(x=>x.id==c.gf2.l).players[0]),true)});
test('a final won by forfeit has no score, and a team’s own name leads',()=>{const t=load(),d=t.run(['Smashers','Bea / Luis','Carla / Jomar','Dina / Paolo']);play(t,d,()=>'a',o=>o.id=='gf1'?{ff:true}:{});const p=t.podium(d);
  assert.equal(p.score,'');assert.equal(p.how,'Won the final by forfeit');assert.deepEqual(p.lines,['Smashers']);assert.equal(p.players,'Smashers one & Smashers two')});
