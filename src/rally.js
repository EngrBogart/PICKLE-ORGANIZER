/* ---- bird's-eye rally: court is 44 x 20 feet, net at x = 22. It is only an animation and never touches the score ---- */
const sims=new Map(),simKey=l=>l.div+':'+l.id,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function newSim(d,o){const mk=(id,side)=>{const t=tm(d,id);return t.players.map((n,i)=>({n,L:look(t.av[i]),side,i,two:t.players.length>1,x:0,y:0,tx:0,ty:0,ph:rnd(0,6),sw:0,mv:0,up:0,wt:rnd(0,.35),tm:rnd(0,9),a:Math.PI/2}))};
 const s={P:[...mk(o.a,0),...mk(o.b,1)],b:{x:0,y:0,h:0},tr:[],fx:[],sv:0,sq:0,sig:''};seat(s);s.P.forEach(p=>{p.x=p.tx;p.y=p.ty});return s}
/* the bench runs along the top sideline, one end for each team */
function seat(s){s.st='bench';s.b.off=true;s.P.forEach(p=>{p.tx=(p.side?27:0)+(p.two?(p.i?12.100:4.900):8.500);p.ty=-3})}
function enter(s){place(s);s.st='enter';s.b.off=true}
const seated=s=>s.st=='bench'&&s.P.every(p=>Math.hypot(p.tx-p.x,p.ty-p.y)<.15);
const turn=(p,g,dt,k)=>{p.a+=Math.atan2(Math.sin(g-p.a),Math.cos(g-p.a))*Math.min(1,dt*k)};
/* on the bench: everyone sits and looks up at you */
function wait(s,dt){s.P.forEach(p=>{p.tm+=dt;p.hold=(p.hold||0)+dt;p.mv+=-p.mv*Math.min(1,dt*10);p.sw=Math.max(0,p.sw-dt*3.200);if(p.hold>p.wt){turn(p,Math.PI/2,dt,7);p.up+=(1-p.up)*Math.min(1,dt*7)}})}
/* positions before a serve: server and receiver stand diagonally, partners take the other half */
function place(s){s.P.forEach(p=>{const srv=p.side==s.sv,right=s.sq%2==0,top=p.side==0?!right:right; // right-hand box as seen facing the net
  if(!p.two){p.tx=p.side?44.600:-.6;p.ty=top?5.500:14.500}
  else{const mine=(p.i==(s.sq>>1)%2)==top;p.ty=mine?5:15;p.tx=srv?(p.side?44.600:-.6):mine==top?(p.side?43.500:.5):(p.side?30.500:13.500)}})}
const near=(s,side,y)=>s.P.filter(p=>p.side==side).sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y))[0];
function hold(s){s.b.off=false;const right=s.sq%2==0,top=s.sv==0?!right:right;s.who=near({P:s.P.map(p=>p)},s.sv,top?5:15);const c=s.P.filter(p=>p.side==s.sv).sort((a,b)=>Math.abs(a.ty-(top?5:15))-Math.abs(b.ty-(top?5:15)))[0];s.who=c;s.st='hold';s.t=1.100;s.n=0}
function shot(s){const h=s.who,to=1-h.side,dir=to?1:-1,b=s.b;h.sw=1;s.n++;s.fx.push({x:b.x,y:b.y,t:0,c:h.L.pd});let x,y,kind='drive';
 const deepH=Math.abs(h.x-22)>10,end=s.n>4&&Math.random()<.13;
 if(s.n==1){x=22+dir*rnd(15,20);y=h.y<10?rnd(12,18):rnd(2,8)}
 else if(!deepH&&Math.random()<.65){x=22+dir*rnd(3,6.500);y=rnd(2,18);kind='dink'}
 else{x=22+dir*(s.n<4?rnd(13,20):rnd(8,19));y=rnd(2,18)}
 s.end=null;if(end){if(Math.random()<.4){x=22-dir*.6;y=clamp(h.y+rnd(-3,3),1,19);s.end='net'}else{x=22+dir*rnd(22.500,24);s.end='out'}}
 const D=Math.hypot(x-b.x,y-b.y);s.f={x0:b.x,y0:b.y,x,y,t:0,d:kind=='dink'?clamp(D/13,.55,1.100):clamp(D/27,.6,1.450),h:kind=='dink'?2.200:3.200};s.st='fly';
 /* the receiver runs to the ball; everyone else drifts up to the kitchen line */
 s.P.forEach(p=>{p.tx=p.side?30.400+rnd(0,.8):13.600-rnd(0,.8);p.ty=p.two?clamp((p.i^(p.y0>10))*0+(p.ty<10?5.500:14.500)+(y-10)*.18,2,18):10+(y-10)*.35;if(!p.two&&s.n<4)p.tx=p.side?rnd(37,41):rnd(3,7)});
 if(s.n==1)s.P.filter(p=>p.side==h.side).forEach(p=>p.tx=p.side?42.500:1.500);
 const r=near(s,to,y);s.nx=r;if(s.end!='net'){r.tx=x+(to?1.500:-1.500);r.ty=clamp(y+(y<r.y?.9:-.9),1,19);if(to?r.tx<23.800:r.tx>20.200)r.tx=to?23.800:20.200}}
function tick(s,dt){const b=s.b;s.fx=s.fx.filter(f=>(f.t+=dt*2.600)<1);if(b.off)s.tr=[];else{s.tr.push([b.x,b.y,b.h]);if(s.tr.length>16)s.tr.shift()}
 s.P.forEach(p=>{const dx=p.tx-p.x,dy=p.ty-p.y,D=Math.hypot(dx,dy),tr=s.st=='enter'||s.st=='bench',v=Math.min(D*5,tr?10.500:s.st=='walk'?7:15);p.hold=0;p.tm+=dt;p.up+=-p.up*Math.min(1,dt*9);p.mv+=((D>.15?v/15:0)-p.mv)*Math.min(1,dt*10);if(D>.02){p.x+=dx/D*Math.min(D,v*dt);p.y+=dy/D*Math.min(D,v*dt)}p.ph+=dt*(3+p.mv*16);p.sw=Math.max(0,p.sw-dt*3.200);
  if(tr&&D>.8)return turn(p,Math.atan2(dy,dx),dt,10);if(s.st=='bench')return turn(p,Math.PI/2,dt,7);let g=b.off?(p.side?Math.PI:0):Math.atan2(b.y-p.y,b.x-p.x);const f=p.side?Math.PI:0;let e=Math.atan2(Math.sin(g-f),Math.cos(g-f));g=f+clamp(e,-.8,.8);e=Math.atan2(Math.sin(g-p.a),Math.cos(g-p.a));p.a+=e*Math.min(1,dt*8)});
 if(s.st=='bench')return;if(s.st=='enter'){if(s.P.every(p=>Math.hypot(p.tx-p.x,p.ty-p.y)<.25))hold(s);return}
 if(s.st=='hold'){const h=s.who;b.x=h.x+Math.cos(h.a)*1.500-Math.sin(h.a)*1.300;b.y=h.y+Math.sin(h.a)*1.500+Math.cos(h.a)*1.300;b.h=.3+Math.abs(Math.sin(s.t*5))*.5;if((s.t-=dt)<=0)shot(s)}
 else if(s.st=='fly'){const f=s.f;f.t+=dt/f.d;const k=Math.min(1,f.t);b.x=f.x0+(f.x-f.x0)*k;b.y=f.y0+(f.y-f.y0)*k;b.h=.4+4*k*(1-k)*f.h;if(k>=1){if(s.end){s.st='dead';s.t=1.100;s.win=s.end=='net'?1-s.who.side:s.who.side==0?1:0}else{s.who=s.nx;shot(s)}}}
 else if(s.st=='dead'){b.h*=.9;if((s.t-=dt)<=0){s.sq=Math.floor(rnd(0,4));s.sv=s.win??s.sv;s.st='walk';s.t=1.900;place(s)}}
 else if((s.t-=dt)<=0)hold(s)}
/* one player, seen from above */
function man(g,px,py,u,p){const L=p.L,k=1.180,el=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};g.save();g.translate(px,py);el(.25*u,.35*u,1.700*u,1.500*u,'#0b122040');g.rotate(p.a);g.scale(u*k,u*k);
  const sit=clamp((-1.800-p.y)/1.200,0,1),st=Math.sin(p.ph)*.75*p.mv,tap=p.up*Math.max(0,Math.sin(p.tm*7))*.28,sw=Math.sin(p.sw*Math.PI);
  if(sit)for(const q of[-.55,.55]){g.strokeStyle='#14213a';g.lineWidth=.62;g.lineCap='round';g.beginPath();g.moveTo(.2,q);g.lineTo(.2+sit*1.150,q);g.stroke()}
  el(.15+st+sit*1.500+p.up*.65,-.55,.62,.32,'#fff');el(.15-st+sit*1.500+p.up*.65+tap,.55,.62,.32,'#fff'); // shoes
  g.lineCap='round';g.lineWidth=.5;g.strokeStyle=L.sk;g.beginPath();g.moveTo(0,-1.150);g.lineTo(.95-st*.5,-1.250);g.stroke();
  const A=.55-sw*1.500,ex=.1+Math.cos(A)*1.250,ey=1.100+Math.sin(A)*1.250; // paddle arm, on the right-hand side
  g.beginPath();g.moveTo(0,1.050);g.lineTo(ex,ey);g.stroke();g.save();g.translate(ex,ey);g.rotate(A);g.fillStyle='#14213a';g.fillRect(0,-.12,.5,.24);g.fillStyle=L.pd;g.strokeStyle='#14213a';g.lineWidth=.1;g.beginPath();g.roundRect(.4,-.48,1.150,.96,.3);g.fill();g.stroke();g.restore();
  g.fillStyle=L.sh;g.beginPath();g.roundRect(-.68,-1.450,1.300,2.900,.65);g.fill();g.strokeStyle='#0002';g.lineWidth=.08;g.stroke();
  g.globalAlpha=1-clamp(p.up*2-1,0,1); // the head from above fades as the face tips back, or its hair shows under the chin like a beard
  if(L.hr=='long')el(-.75,0,.75,.72,L.hc);if(L.hr=='pony')el(-1.150-.12*Math.abs(st),st*.25,.65,.28,L.hc);if(L.hr=='bun')el(-.85,0,.38,.38,L.hc);
  el(.2,0,.78,.7,L.sk);el(-.08,0,L.hr=='curl'||L.hr=='bob'?.92:.84,L.hr=='curl'||L.hr=='bob'?.92:.82,L.hc);
  if(L.x=='cap'){el(.55,0,.62,.66,L.band);el(-.02,0,.84,.8,L.band);el(-.02,0,.14,.14,'#0003')}if(L.x=='band'){g.strokeStyle=L.band;g.lineWidth=.24;g.beginPath();g.ellipse(0,0,.8,.76,0,0,7);g.stroke()}
  g.restore();if(p.up>.02)face(g,px,py-.95*p.up*u,u*k*(1+.12*p.up),p)}
function draw(cv,s){const w=cv.clientWidth,H=cv.clientHeight;if(!w)return;const r=Math.min(2,devicePixelRatio||1);if(cv.width!=Math.round(w*r)){cv.width=Math.round(w*r);cv.height=Math.round(H*r)}
 const g=cv.getContext('2d'),u=w*r/47;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);const X=x=>(x+1.500)*u,Y=y=>(y+6.200)*u,el=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
 for(const f of s.fx){const q=1-f.t;g.globalAlpha=q;g.strokeStyle='#f4ff8a';g.lineWidth=.22*u*q+1;g.beginPath();g.arc(X(f.x),Y(f.y),(.6+f.t*2.600)*u,0,7);g.stroke();g.lineCap='round';g.strokeStyle='#fff';for(let i=0;i<8;i++){const z=i*.785+.3,r1=(.9+f.t*2.400)*u,r2=r1+.8*q*u;g.beginPath();g.moveTo(X(f.x)+Math.cos(z)*r1,Y(f.y)+Math.sin(z)*r1);g.lineTo(X(f.x)+Math.cos(z)*r2,Y(f.y)+Math.sin(z)*r2);g.stroke()}}g.globalAlpha=1;
 s.tr.forEach(([x,y,z],i)=>{const q=i/s.tr.length;g.globalAlpha=q*.55;el(X(x),Y(y),(.12+q*.38)*u,(.12+q*.38)*u,'#eaff4d')});g.globalAlpha=1;
 for(const p of s.P)man(g,X(p.x),Y(p.y),u,p);
 const b=s.b;if(!b.off){el(X(b.x)+b.h*.22*u,Y(b.y)+b.h*.3*u,.36*u,.3*u,'#0b122066');const R=(.42+b.h*.07)*u;g.globalAlpha=.28;el(X(b.x),Y(b.y),R*2.100,R*2.100,'#f4ff8a');g.globalAlpha=1;el(X(b.x),Y(b.y),R,R,'#eaff4d');g.strokeStyle='#5f6a0e';g.lineWidth=Math.max(1,.07*u);g.stroke()}
 g.textAlign='center';g.textBaseline='middle';const fs=Math.max(12*r,1.350*u);g.font=`650 ${fs}px "Archivo Variable",sans-serif`;
 for(const p of s.P){const tw=g.measureText(p.n).width+8*r,x=clamp(X(p.x),tw/2,cv.width-tw/2),y=clamp(Y(p.y)+(p.y<-1.800?2.550:2.700+p.up*.35)*u,0,cv.height-fs*.65);g.fillStyle='#14213ad0';g.beginPath();g.roundRect(x-tw/2,y-fs*.62,tw,fs*1.240,fs*.3);g.fill();g.fillStyle='#fff';g.fillText(p.n,x,y+fs*.05)}}
/* the head tipped back: eyes on whoever is watching the screen */
function face(g,x,y,z,p){const L=p.L,E=(a,b,c,d,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(a,b,c,d,0,0,7);g.fill()};g.save();g.translate(x,y);g.scale(z,z);g.globalAlpha=Math.min(1,p.up*1.300);g.rotate(Math.sin(p.tm*.9)*.09);g.lineCap='round';
 if(L.hr=='pony')E(.95,-.35,.42,.75,L.hc);if(L.hr=='bun')E(0,-1.250,.45,.42,L.hc);if(L.hr=='long'||L.hr=='bob'){g.fillStyle=L.hc;for(const q of[-1.120,.5]){g.beginPath();g.roundRect(q,-.8,.62,L.hr=='long'?2.200:1.750,.3);g.fill()}} // two sides, nothing under the chin
 E(-.98,.08,.2,.24,L.sk);E(.98,.08,.2,.24,L.sk);E(0,0,1,1.060,L.hc);E(0,.1,.95,.98,L.sk);
 if(L.beard){g.fillStyle=L.hc;g.beginPath();g.moveTo(-.94,.15);g.quadraticCurveTo(-.85,1.120,0,1.120);g.quadraticCurveTo(.85,1.120,.94,.15);g.quadraticCurveTo(.6,.5,0,.46);g.quadraticCurveTo(-.6,.5,-.94,.15);g.fill()}
 g.fillStyle=L.hc;if(L.hr=='curl')for(const[q,w]of[[-.8,-.5],[-.42,-.88],[0,-1],[.42,-.88],[.8,-.5]])E(q,w,.38,.36,L.hc);else{g.beginPath();g.moveTo(-1,-.05);g.quadraticCurveTo(-1,-1.080,0,-1.080);g.quadraticCurveTo(1,-1.080,1,-.05);g.quadraticCurveTo(.75,-.5,L.hr=='part'?.2:0,-.5);g.quadraticCurveTo(-.75,-.5,-1,-.05);g.fill()}
 if(L.x=='cap'){g.fillStyle=L.band;g.beginPath();g.moveTo(-1.040,-.3);g.quadraticCurveTo(-1,-1.250,0,-1.250);g.quadraticCurveTo(1,-1.250,1.040,-.3);g.quadraticCurveTo(0,-.62,-1.040,-.3);g.fill();g.strokeStyle='#0003';g.lineWidth=.07;g.beginPath();g.moveTo(-1.020,-.32);g.quadraticCurveTo(0,-.64,1.020,-.32);g.stroke()}
 if(L.x=='band'){g.strokeStyle=L.band;g.lineWidth=.26;g.beginPath();g.moveTo(-.95,-.34);g.quadraticCurveTo(0,-.62,.95,-.34);g.stroke()}
 const shut=p.tm%3.200<.13;for(const q of[-.36,.36])if(shut){g.strokeStyle='#1b1a22';g.lineWidth=.1;g.beginPath();g.moveTo(q-.15,.12);g.lineTo(q+.15,.12);g.stroke()}else{E(q,.1,.2,.21,'#fff');E(q,.11,.125,.14,'#1b1a22');E(q+.05,.05,.04,.04,'#fff')}
 if(L.x=='glass'){g.strokeStyle='#1b1a22';g.lineWidth=.09;for(const q of[-.36,.36]){g.beginPath();g.arc(q,.1,.31,0,7);g.stroke()}}
 g.strokeStyle=L.beard?'#fff':'#8a3b2c';g.lineWidth=.11;g.beginPath();g.moveTo(-.2,.62);g.quadraticCurveTo(0,.7,.22,.58);g.stroke();g.restore()}
const played=l=>(l.el||0)+(l.st=='play'?Math.max(0,Date.now()-l.at):0),clock=l=>{const s=Math.floor(played(l)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
/* one animation per match: live ones by "division:match", the next ones waiting on the bench by "n:division:match" */
function simOf(key){if(key=='home'){let h=sims.get(key);if(!h){const L=sorted().flatMap(s=>s.S.D).filter(d=>d.teams.length>1),d=L.find(d=>!single(d))||L[0];if(!d)return null;h=newSim(d,{a:d.teams[0].id,b:d.teams[1].id});enter(h);sims.set(key,h)}return h}if(!S)return null;const q=key.split(':'),n=q[0]=='n'&&q.shift(),d=S.D[q[0]],o=calc(d)[q[1]],l=n?null:liveOf(+q[0],q[1]);if(!o?.a||!o?.b)return null;const sig=JSON.stringify([o.a,o.b].map(i=>{const t=tm(d,i);return[t.players,t.av]}));let s=sims.get(key);if(!s||s.sig!=sig){s=newSim(d,o);s.sig=sig;if(l?.st=='play')enter(s);sims.set(key,s)}return s}
let raf=0,last=0;const calm=matchMedia('(prefers-reduced-motion:reduce)');
/* the "VS" cover in a match's first seconds. Only its animation takes it away again, so leave it out when that can't run on time:
   animations are off on this device, or the match was started on a device whose clock is ahead of this one */
const intro=l=>{const t=Date.now()-l.at;return!l.el&&!calm.matches&&t>=0&&t<2300};
function paint(dt){const done=new Set();document.querySelectorAll('canvas[data-sim]').forEach(e=>{const s=simOf(e.dataset.sim);if(!s)return;if(dt&&!done.has(s)){done.add(s);seated(s)?wait(s,dt):tick(s,dt)}e.dataset.iso?isoDraw(e,s,e.dataset.iso):draw(e,s)});
 document.querySelectorAll('canvas[data-live]').forEach(e=>one(e,dt));
 document.querySelectorAll('[data-clock]').forEach(e=>{const[i,id]=e.dataset.clock.split(':'),l=liveOf(+i,id);if(!l)return;const t=clock(l);if(e.textContent!=t)e.textContent=t})}
function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;paint(dt);raf=document.querySelector('canvas[data-sim],canvas[data-live],[data-clock]')?requestAnimationFrame(loop):0}
function wake(){const use=new Set([...(S?.live||[]).map(simKey),...[...document.querySelectorAll('canvas[data-sim]')].map(e=>e.dataset.sim)]);for(const k of sims.keys())if(!use.has(k))sims.delete(k);figs();isoEmpty();paint(0);if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}}
/* small figurines in lists and forms */
const NONE={sk:'#c9d1de',hc:'#a9b3c4',sh:'#b8c1d0',pd:'#c9d1de',hr:'crew',x:''};
const fig=(a,c='',live)=>`<canvas class="fg ${c}${a?'':' no'}" ${live?'data-live':'data-fig'}="${a?a.g+','+a.s:''}" aria-hidden="true"></canvas>`;
function one(e,dt=0){const w=e.clientWidth;if(!w)return;const r=Math.min(2,devicePixelRatio||1),k=e.dataset.live??e.dataset.fig;if(e._k!=k){e._k=k;const[g,s]=k.split(',');e._p={L:k?look({g,s:+s}):NONE,a:Math.PI/2,up:1,mv:0,ph:0,sw:0,tm:rnd(.3,2.500),y:0}}e._p.tm+=dt;if(e.width!=Math.round(w*r))e.width=e.height=Math.round(w*r);const g=e.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,e.width,e.height);man(g,e.width*.56,e.width*.54,e.width/6.300,e._p)}
const figs=()=>document.querySelectorAll('canvas[data-fig],canvas[data-live]').forEach(e=>one(e));
/* the winner's moment: confetti and a banner, gone after three seconds */
let pt=0;function party(c){const d=S.D[c.div],t=tm(d,c.w),win=calc(d).champ==c.w,e=$('party');clearTimeout(pt);e.innerHTML=`<canvas></canvas><div class="pb"><div class="pf2">${t.av.map(a=>fig(a,'',1)).join('')}</div><p>${win?CAT[d.cat]+' champion':c.label}</p><strong>${esc(t.name)}</strong>${scoreCards(c.score,-500)}</div>`;noWins();e.hidden=false;wake();pt=setTimeout(()=>{e.hidden=true;e.innerHTML=''},win?5200:3200);if(calm.matches)return;
 const cv=e.firstChild,g=cv.getContext('2d'),W=cv.width=innerWidth,H=cv.height=innerHeight,C=['#eaff4d','#2f7bff','#ff5a36','#19c39a','#fff','#c06bff'],B=Array.from({length:win?260:150},(_,i)=>{const L=i%2,z=rnd(.9,1.350),v=rnd(.75,1.500)*Math.max(H,600)*1.050;return{x:L?W+10:-10,y:H*.85,vx:(L?-1:1)*Math.cos(z)*v*1.100,vy:-Math.sin(z)*v,a:rnd(0,6),s:rnd(-9,9),w:rnd(6,12),h:rnd(8,16),c:C[i%6]}});let q=performance.now();const t0=q,R=clamp(W*.045,20,38),ball=new Image();ball.src='data:image/svg+xml,'+encodeURIComponent(PBALL.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="76" height="76"'));
 (function f(n){if(!cv.isConnected)return;const dt=Math.min(.04,Math.max(0,(n-q)/1000));q=n;g.clearRect(0,0,W,H);for(const b of B){b.vy+=900*dt;b.vx*=1-dt*.9;b.vy*=1-dt*.7;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.s*dt;g.save();g.translate(b.x,b.y);g.rotate(b.a);g.scale(1,Math.cos(b.a*1.700));g.fillStyle=b.c;g.fillRect(-b.w/2,-b.h/2,b.w,b.h);g.restore()}
  /* a ball bounces across, each bounce lower than the last */
  const k=(n-t0)/2600;if(k<1&&ball.complete&&ball.naturalWidth){g.save();g.translate(-R+(W+2*R)*k,H*.9-R-Math.abs(Math.cos(k*Math.PI*3.500))*H*.42*(1-k*.6));g.rotate(k*9);g.drawImage(ball,-R,-R,2*R,2*R);g.restore()}requestAnimationFrame(f)})(q)}
document.fonts?.ready.then(()=>paint(0));
