/* ---- isometric view: the same rally as in rally.js, drawn from a corner instead of from above.
   Feet on the court become picture units: x runs down to the right, y down to the left, z (height) straight up ---- */
const IKEY=KEY+'-iso';let iso=!!get(IKEY,false);
Object.assign(A,{iso(v){iso=v=='1';try{put(IKEY,iso||null)}catch(e){}render();if(dlg?.k=='more')openDlg()}});
const isoSeg=()=>`<div class="seg vws" role="group" aria-label="Court view">${[['0','From above'],['1','Isometric']].map(([v,t])=>`<button data-a="iso" data-v="${v}" aria-pressed="${iso==(v=='1')}">${t}</button>`).join('')}</div>`;
const IW=75.5,IH=44.5,UP=1.2247; // size of the picture, and how tall one foot of height looks
const isoAt=(x,y,z=0)=>[x-y+24.5,(x+y)/2-z*UP+8.6];
/* the net is drawn between the players on the far side (x below 22) and those on the near side */
const isoOrder=P=>{const s=[...P].sort((a,b)=>a.x+a.y-b.x-b.y);return[s.filter(p=>p.x<22),s.filter(p=>p.x>=22)]};
/* the ball is hit at waist height, clears the net, and drops to the floor when the rally ends */
const isoBall=h=>h<.4?h*7:2.8+(h-.4)*1.200;
const EDGE={off:'#35e08a',play:'#ff9d1e',pause:'#ff9d1e',mp:'#ff3b30'}; // the same colors as --free, --busy and --mpt in page.html
/* the canvas takes its colors from the theme, see [data-skin] in page.html */
let isoSkin='',isoC={};const isoColors=()=>{const e=document.documentElement;if(isoSkin!=e.dataset.skin){isoSkin=e.dataset.skin;const c=getComputedStyle(e);for(const k of['fl','fl2','fl3','c2','kit','o2','o3','ball','nav'])isoC[k]=c.getPropertyValue('--'+k).trim()}return isoC};
function isoDraw(cv,s,st){const w=cv.clientWidth,H=cv.clientHeight;if(!w)return;const C=isoColors(),r=Math.min(2,devicePixelRatio||1);if(cv.width!=Math.round(w*r)||cv.height!=Math.round(H*r)){cv.width=Math.round(w*r);cv.height=Math.round(H*r)}
 const g=cv.getContext('2d'),u=Math.min(w/IW,H/IH)*r;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(u,0,0,u,(cv.width-IW*u)/2,(cv.height-IH*u)/2);g.lineJoin=g.lineCap='round';
 const path=(...p)=>{g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...isoAt(...q)))},area=(c,...p)=>{path(...p);g.closePath();g.fillStyle=c;g.fill()},line=(c,t,...p)=>{path(...p);g.strokeStyle=c;g.lineWidth=t;g.stroke()};
 const rect=(c,x,y,X,Y,z=0)=>area(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]),live=st!='off',ball=(x,y,z,R,c)=>{const[a,b]=isoAt(x,y,z);g.fillStyle=c;g.beginPath();g.arc(a,b,R,0,7);g.fill()};
 /* floor, court and lines */
 area(C.fl2,[-2.500,22,0],[46.500,22,0],[46.500,22,-.9],[-2.500,22,-.9]);area(C.fl3,[46.500,-4.500,0],[46.500,22,0],[46.500,22,-.9],[46.500,-4.500,-.9]);rect(C.fl,-2.500,-4.500,46.500,22);
 const edge={home:C.ball,...EDGE}[st];if(edge){path([0,0],[44,0],[44,20],[0,20]);g.closePath();g.strokeStyle=edge;g.lineWidth=1.100;g.stroke()}
 rect(live?C.c2:C.o2,0,0,44,20);rect(live?C.kit:C.o3,15,0,29,20);
 for(const q of[[[0,0],[44,0],[44,20],[0,20],[0,0]],[[15,0],[15,20]],[[29,0],[29,20]],[[0,10],[15,10]],[[29,10],[44,10]]])line('#fff',.32,...q);
 /* a bench for each team behind the far sideline */
 for(const x of[3,30]){rect('#0b122033',x,-4,x+11,-1.800);for(const q of[x+.6,x+10.400])line('#5f3d1e',.4,[q,-2.400,0],[q,-2.400,1.300]);area('#8a5a2c',[x,-2,1.100],[x+11,-2,1.100],[x+11,-2,1.500],[x,-2,1.500]);rect('#d8a064',x,-4,x+11,-2,1.500)}
 const net=()=>{area('#0b122030',[22,0],[22,20],[20.600,20],[20.600,0]);area('#0b143055',[22,-1,0],[22,21,0],[22,21,3],[22,-1,3]);g.globalAlpha=.4;for(let y=0;y<21;y++)line('#fff',.09,[22,y,0],[22,y,2.900]);for(const z of[.7,1.400,2.100])line('#fff',.09,[22,-1,z],[22,21,z]);g.globalAlpha=1;line('#fff',.55,[22,-1,2.900],[22,21,2.900]);for(const y of[-1,21])line(C.nav,.5,[22,y,0],[22,y,3.100])};
 const b=s?.b,inPlay=b&&!b.off,z=b?isoBall(b.h):0;
 if(inPlay){const[x,y]=isoAt(b.x,b.y);g.fillStyle='#0b122066';g.beginPath();g.ellipse(x,y,.6,.3,0,0,7);g.fill()}
 const fly=()=>{if(!inPlay)return;s.tr.forEach(([x,y,h],i)=>{const q=i/s.tr.length;g.globalAlpha=q*.5;ball(x,y,isoBall(h),.15+q*.45,'#eaff4d')});g.globalAlpha=.28;ball(b.x,b.y,z,1.500,'#f4ff8a');g.globalAlpha=1;ball(b.x,b.y,z,.72,'#eaff4d');g.strokeStyle='#5f6a0e';g.lineWidth=.12;g.stroke()};
 const[far,nearer]=s?isoOrder(s.P):[[],[]];for(const p of far)isoMan(g,p);if(inPlay&&b.x<22)fly();net();for(const p of nearer)isoMan(g,p);if(inPlay&&b.x>=22)fly();
 if(!s)return;
 for(const f of s.fx){const[x,y]=isoAt(f.x,f.y,2.800);g.globalAlpha=1-f.t;g.strokeStyle='#f4ff8a';g.lineWidth=.35;g.beginPath();g.arc(x,y,.8+f.t*3,0,7);g.stroke()}g.globalAlpha=1;
 /* names under the feet, in screen pixels so they stay readable */
 const m=g.getTransform();g.setTransform(1,0,0,1,0,0);g.textAlign='center';g.textBaseline='middle';const fs=Math.max((w<280?10:12)*r,1.700*u);g.font=`650 ${fs}px "Archivo Variable",sans-serif`;
 for(const p of s.P){const[a,c]=isoAt(p.x,p.y),R=fs*.8,tw=g.measureText(p.n).width+6*r+R*2,x=clamp(m.e+a*u,tw/2,cv.width-tw/2),y=clamp(m.f+(c+1.100)*u+fs*.7,0,cv.height-fs*.65);g.fillStyle='#14213ae0';g.beginPath();g.roundRect(x-tw/2,y-fs*.62,tw,fs*1.240,fs*.3);g.fill();g.fillStyle='#fff';g.fillText(p.n,x+R-r,y+fs*.05);
  /* the badge with initials, in front of the name */
  const bx=x-tw/2+R*.9;g.fillStyle=p.L.sh;g.strokeStyle='#fff';g.lineWidth=1.200*r;g.beginPath();g.arc(bx,y,R,0,7);g.fill();g.stroke();g.save();g.font=`800 ${fs*.78}px "Archivo Variable",sans-serif`;g.fillStyle=badgeInk(p.L.sh);g.fillText(initials(p.n),bx,y+fs*.05);g.restore()}}
/* one standing (or seated) player. Every part is placed in feet, forward and to the right of where the player looks, then drawn back to front */
function isoMan(g,p){const L=p.L,k=1.250,c=Math.cos(p.a),n=Math.sin(p.a),[X,Y]=isoAt(p.x,p.y),at=(f,r,z)=>{const x=(f*c-r*n)*k,y=(f*n+r*c)*k;return[X+x-y,Y+(x+y)/2-z*k*UP,x+y]};
 const sit=clamp((-1.800-p.y)/1.200,0,1),st=Math.sin(p.ph)*.8*p.mv,sw=Math.sin(p.sw*Math.PI),tap=p.up*Math.max(0,Math.sin(p.tm*7))*.2,hip=2-.7*sit,sh=hip+1.750,Q=[];
 const limb=(d,t,c,...q)=>{const P=q.map(v=>at(...v));Q.push([P.reduce((a,v)=>a+v[2],0)/P.length+d,()=>{g.strokeStyle=c;g.lineWidth=t;g.beginPath();P.forEach((v,i)=>g[i?'lineTo':'moveTo'](v[0],v[1]));g.stroke()}])};
 g.fillStyle='#0b122044';g.beginPath();g.ellipse(X,Y,1.900,.95,0,0,7);g.fill();
 for(const[r,q]of[[-.42,st],[.42,-st]]){const kn=[q*.5+sit*1.300+.1,r,hip*.5+sit*.65],ft=[q+sit*1.300,r,.15+(r>0?tap:0)+Math.max(0,q)*.25];limb(-.1,.95,'#14213a',[0,r,hip],kn);limb(-.1,.7,L.sk,kn,ft);limb(0,.75,'#fff',ft,[ft[0]+.35,r,ft[2]])}
 limb(0,2.100,L.sh,[0,0,hip+.25],[0,0,sh-.45]);limb(.02,1.300,L.sh,[0,-.62,sh-.35],[0,.62,sh-.35]);
 limb(0,.62,L.sk,[0,-1,sh-.35],[.35-st*.4,-1.200,sh-1],[.8-st*.5,-1.050,sh-1.250]);
 const A=.5-sw*1.400,hx=.25+Math.cos(A)*.95,hy=1.050+Math.sin(A)*.95,hz=sh-1+sw*.5;limb(0,.62,L.sk,[0,1,sh-.35],[.2,1.300,sh-1],[hx,hy,hz]);
 const px=hx+Math.cos(A)*.45,py=hy+Math.sin(A)*.45,pz=hz+.65;limb(.1,.35,'#14213a',[hx,hy,hz],[px,py,pz]);limb(.12,1.650,'#14213a',[px,py,pz+.25],[px,py,pz+.7]);limb(.14,1.350,L.pd,[px,py,pz+.25],[px,py,pz+.7]);
 Q.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
 isoHead(g,p,at(.08,0,sh+.75))}
/* the head turns with the player, and toward you while they wait on the bench */
function isoHead(g,p,[x,y]){const L=p.L,t=p.a+Math.atan2(Math.sin(Math.PI/4-p.a),Math.cos(Math.PI/4-p.a))*p.up,R=1.450,c=Math.cos(t),n=Math.sin(t);
 /* a point on the head: forward, right, up, in head sizes. d tells how far it faces you */
 const at=(f,r,z)=>{const a=f*c-r*n,b=f*n+r*c;return{x:(a-b)*.7071*R,y:((a+b)*.3536-z*.866)*R,d:(a+b)*.6124+z*.5}},dot=(q,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(q.x,q.y,a*R,b*R,0,0,7);g.fill()},seen=d=>clamp((d+.1)*3,0,1);
 const wide=(q,a)=>Math.max(.05,a*clamp(q.d*1.400,0,1)),back=[],add=(q,a,b)=>back.push([q,a,b]);
 if(L.hr=='long')add(at(-.55,0,-.55),.72,.85);if(L.hr=='bob')add(at(-.3,0,-.25),.95,.8);if(L.hr=='pony')add(at(-1.150,0,-.15),.36,.72);if(L.hr=='bun')add(at(-.55,0,.95),.42,.38);
 g.save();g.translate(x,y);g.rotate(p.up*Math.sin(p.tm*.9)*.07);for(const[q,a,b]of back)if(q.d<0||L.hr=='bun')dot(q,a,b,L.hc);
 dot({x:0,y:0},1,1,L.hc);g.save();g.beginPath();g.arc(0,0,R*1.010,0,7);g.clip(); // hair all round, then the face on the side they look
 const f=at(.5,0,-.3);g.globalAlpha=seen(at(1,0,-.1).d+.35);dot(f,.86,.84,L.sk);
 if(L.beard){const q=at(.72,0,-.72);g.globalAlpha=seen(q.d+.2);dot(q,.6,.4,L.hc)}
 for(const r of[-.34,.34]){const q=at(.93,r,-.08);g.globalAlpha=seen(q.d);if(p.tm%3.200<.13&&p.up>.5)dot(q,.14,.03,'#1b1a22');else dot(q,wide(q,.13),.17,'#1b1a22');if(L.x=='glass'){g.strokeStyle='#1b1a22';g.lineWidth=.14;g.beginPath();g.ellipse(q.x,q.y,wide(q,.3)*R,.3*R,0,0,7);g.stroke()}}
 const mo=at(.87,0,-.5);g.globalAlpha=seen(mo.d);g.strokeStyle=L.beard?'#fff':'#8a3b2c';g.lineWidth=.2;g.beginPath();g.moveTo(mo.x-.3,mo.y-.05);g.quadraticCurveTo(mo.x,mo.y+.2,mo.x+.3,mo.y-.05);g.stroke();g.globalAlpha=1;
 const ring=(z,w)=>{g.beginPath();for(let i=0;i<=24;i++){const e=i/24*Math.PI*2,q=at(Math.cos(e)*.92,Math.sin(e)*.92,z);q.d>-.05?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y)}g.strokeStyle=L.band;g.lineWidth=w;g.stroke()};
 if(L.x=='band')ring(.38,.42);if(L.x=='cap'){const q=at(-.12,0,.6);dot(q,1.050,.72,L.band)}g.restore();
 if(L.hr=='curl'&&L.x!='cap')for(let i=0;i<7;i++){const e=i/7*Math.PI*2+t,q=at(Math.cos(e)*.72-.2,Math.sin(e)*.75,.62);dot(q,.38,.34,L.hc)}
 if(L.hr=='spike'&&L.x!='cap')for(const r of[-.5,0,.5])dot(at(.1,r,.95),.24,.34,L.hc);
 if(L.x=='cap'){const q=at(1.020,0,.28);if(q.d>-.2)dot(q,.55,.2,L.band)}
 for(const[q,a,b]of back)if(q.d>=0&&L.hr!='bun')dot(q,a,b,L.hc);
 g.restore()}
/* open courts have nobody on them, so they are drawn once and not animated */
const isoEmpty=()=>document.querySelectorAll('canvas[data-empty]').forEach(e=>isoDraw(e,null,e.dataset.empty||'off'));
