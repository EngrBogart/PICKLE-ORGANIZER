/* ---- stats card: one player's wins, points and longest winning streak as a 1080 x 1350 picture to share. Drawn on this device, nothing is sent ---- */
/* matches are in playing order within a division, so a streak is counted in one division at a time. Games without a score don't count */
function statsOf(name){const{done,w,l}=meOf(name),run={};let best=0,pts=0;
 for(const x of[...done].reverse()){if(x.o.how=='no score')continue;run[x.i]=x.won?(run[x.i]||0)+1:0;best=Math.max(best,run[x.i]);if(x.o.how=='score')pts+=x.o.r['s'+(x.side=='a'?'b':'a')]}
 return{w,l,pts,best}}
function statCard(p){const t=statsOf(p.n),e=document.createElement('canvas'),g=e.getContext('2d'),W=e.width=1080,H=e.height=1350,M=72;
 const font=(w,s,x='')=>g.font=`${w} ${x} ${s}px "Archivo Variable",sans-serif`,wide='semi-expanded';
 const fit=(v,w,s,max,x)=>{font(w,s,x);return Math.floor(s*Math.min(1,max/g.measureText(v).width))},text=(v,x,y,w,s,c,z)=>{font(w,s,z);g.fillStyle=c;g.fillText(v,x,y)};
 g.fillStyle='#2467e6';g.fillRect(0,0,W,H);
 text(ses().name,M,104,650,fit(ses().name,650,38,W-2*M),'#fff');text(nice(ses().date),M,154,650,32,'#c9dbff');
 text(p.n,M,312,900,fit(p.n,900,150,W-2*M,wide),'#e0f04b',wide);
 const z=500;man(g,W/2+z*.06,842-z*.46+20,z/6.300,{L:look(p.a),a:Math.PI/2,up:1,mv:0,ph:0,sw:0,tm:.6,y:0});
 g.fillStyle='#0b1430';g.fillRect(0,842,W,H-842);g.fillStyle='#fff';g.fillRect(0,842,W,14);
 const big=`${t.w} ${t.w==1?'win':'wins'}`;text(big,M-6,1018,900,140,'#fff',wide);font(900,140,wide);const x=M+g.measureText(big).width+28;text(count(t.l,'loss','losses'),x,1018,650,46,'#c6d0ec');
 for(const[i,[v,a]]of[[t.best,'longest winning streak'],[t.pts,'points scored']].entries()){const x=M+i*(W-2*M+40)/2;text(v,x-4,1196,900,116,'#e0f04b',wide);text(a,x,1252,650,36,'#fff')}
 return{canvas:e,...t}}
Object.assign(A,{stat(n){const p=everyone().find(p=>low(p.n)==low(n));let t;if(p)return picture({title:'Stats card',cat:p.n,again:`data-a="stat" data-v="${esc(p.n)}"`},()=>(t=statCard(p)).canvas,
 ()=>`${p.n}: ${count(t.w,'win','wins')}, ${count(t.l,'loss','losses')}, longest winning streak ${t.best}, ${t.pts} points scored`,p.n+' '+ses().name)}});
