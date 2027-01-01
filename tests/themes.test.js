/* Themes: every theme is complete and readable, and the choice follows the account. Runs the real code from src/. No installs: node --test */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8'),css=src('page.html');
/* server: answer(method, body) gives {ok, j} or throws. `who` is the signed-in account */
function load(answer,kept={}){const disk={...kept},root={dataset:{}},A={};
  const app=new Function('KEY','LINK','A','J','get','put','call','token','document','addEventListener','soon','openDlg','$','isoEmpty',`let who={id:'me'},dlg=null;const AKEY='login';`+src('themes.js')+';return{SKINS,skinSync,skinFrom,skin}')
   ('k',null,A,JSON.stringify,(k,or)=>k=='login'?{id:'me'}:disk[k]??or,(k,v)=>{v==null?delete disk[k]:disk[k]=v},async(p,o={})=>answer(o.method,o.body&&JSON.parse(o.body)),async()=>'t',{documentElement:root},()=>{},()=>{},()=>{},()=>null,()=>{});
  return{...app,A,disk,shown:()=>root.dataset.skin}}
const user=theme=>({ok:true,j:{user_metadata:{theme}}});

test('a theme picked on another device shows here',async()=>{const t=load(()=>user('clay'));assert.equal(t.shown(),'night');await t.skinSync();assert.equal(t.shown(),'clay')});
test('a pick shows at once, stays while offline, and is sent later',async()=>{let on=false;const sent=[];const t=load((m,b)=>{if(!on)throw Object.assign(Error(),{kind:'offline'});sent.push([m,b]);return user(b.data.theme)});
  t.A.skin('ocean');assert.equal(t.shown(),'ocean');await t.skinSync();assert.equal(t.skin().todo,true);
  t.skinFrom(user('berry').j);assert.equal(t.shown(),'ocean');
  on=true;await t.skinSync();assert.deepEqual(sent,[['PUT',{data:{theme:'ocean'}}]]);assert.equal(t.skin().todo,undefined)});
test('a second pick while the first is being sent is kept and sent too',async()=>{const sent=[];const t=load((m,b)=>{sent.push(b.data.theme);if(sent.length==1)t.A.skin('berry');return user(b.data.theme)});
  t.A.skin('clay');await t.skinSync();assert.equal(t.shown(),'berry');await t.skinSync();assert.deepEqual(sent,['clay','berry']);assert.ok(!t.skin().todo)});
test('an unknown theme from the server or this browser falls back',async()=>{const t=load(()=>user('constructor'),{'k-theme':{v:'old'}});assert.equal(t.shown(),'night');await t.skinSync();assert.equal(t.shown(),'night')});

const vars=k=>Object.fromEntries([...css.match(new RegExp(`\\[data-skin=${k}\\]\\{([^}]*)\\}`))[1].matchAll(/--([\w]+):(light-dark\([^)]*\)|[^;]+)/g)].map(m=>[m[1],m[2]]));
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return.2126*c[0]+.7152*c[1]+.0722*c[2]};
const ratio=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
test('every theme sets its own colors, and text on them can be read',()=>{const names=Object.keys(load(()=>{}).SKINS),night=Object.keys(vars('night')).filter(v=>!['ball2','live','lvb'].includes(v));assert.ok(names.length>=6);
  for(const k of names){const v=vars(k),act=v.act.match(/#\w+/g),ok=(what,a,b,min)=>assert.ok(ratio(a,b)>=min,`${k}: ${what} ${ratio(a,b).toFixed(2)}`);
   for(const n of night)assert.ok(v[n],`${k} has no --${n}`);
   for(const n of['nav','out1','out2','c1','c2','blue'])ok('white on '+n,'#ffffff',v[n],4.5);
   ok('tabs',v.navt,v.nav,4.5);ok('button text on the accent','#0b1430',v.ball,7);ok('accent on courts area',v.ball,v.out1,3);
   ok('buttons, light',act[0],'#ffffff',4.5);ok('button label, dark','#ffffff',act[1],3.9);ok('links, dark',act[1],'#10151f',3)}});
