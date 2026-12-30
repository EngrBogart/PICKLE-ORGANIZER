/* ---- keeping score point by point: one screen with only the numbers and the serve ----
   Side-out scoring: only the serving side scores. In doubles both partners serve before a side out, except that the
   side starting the game begins on its second serve. Only on the scorer link. The running score stays on that phone
   until the scorer sends the final score.
   A match is a list of steps [points a, points b, serving side, serve 1 or 2], newest last, so any tap can be undone */
const PKEY=KEY+'-points';let pts=get(PKEY,{});
const ptStep=(h,act,v)=>{if(act=='first')return[[0,0,v,2]];if(act=='undo')return h.slice(0,-1);
 let[a,b,s,n]=h[h.length-1];if(act=='point')s=='a'?a++:b++;if(act=='serve'){if(n==v)return h;n=v}if(act=='out'){s=s=='a'?'b':'a';n=1}return[...h,[a,b,s,n]]};
/* the side that has won, if any: enough points and far enough ahead */
const ptWon=([a,b],to,by)=>Math.max(a,b)>=to&&Math.abs(a-b)>=by?a>b?'a':'b':null;
const ptId=(i,id)=>V.sid+':'+S.D[i].id+':'+id;
const ptGet=(i,o)=>{const r=pts[ptId(i,o.id)];return r&&r.a==o.a&&r.b==o.b?r.h:[]}; // other teams now play this match: start again
function ptPut(i,o,h){const k=ptId(i,o.id);delete pts[k];if(h)pts[k]={a:o.a,b:o.b,h};for(const x of Object.keys(pts).slice(0,-40))delete pts[x];try{put(PKEY,pts)}catch(e){}}
const ptWipe=()=>{pts={};try{put(PKEY,null)}catch(e){}};
const ptBtn=(l,o)=>{if(!scorer())return'';const h=ptGet(l.div,o),x=h[h.length-1];return`<button class="pts" data-a="pts" data-v="${o.id}" data-d="${l.div}">${x?`Keep score, now ${x[0]}–${x[1]}`:'Keep score'}</button>`};
const ptNow=()=>{const d=D(),o=calc(d)[V.pt],h=ptGet(V.div,o),x=h[h.length-1];return{d,o,h,x,won:x&&ptWon(x,target(d,o.m),d.cfg.w)}};
const ptDo=(act,v)=>{const{o,h}=ptNow();ptPut(V.div,o,ptStep(h,act,v));pad()};

function pad(){const e=$('pad'),on=!V.home&&!gated()&&!!V.pt;e.hidden=!on;document.body.classList.toggle('pt',on);if(!on){e.innerHTML='';return}
 const{d,o,x,won}=ptNow(),two=!single(d),l=liveOf(V.div,o.id),go=x&&!won,serve=x&&(two?x[3]==1?'First serve':'Second serve':'Serving');
 const side=(s,i)=>{const n=esc(nm(d,o[s])),me=x?.[2]==s;
  return x?`<button class="sd${me&&!won?' on':''}${won==s?' won':''}" data-a="ptadd" aria-label="${n}, ${x[i]}${me&&go?`, ${serve}. Add a point`:''}"${me&&go?'':' disabled'}><span>${n}</span><strong>${x[i]}</strong><em>${won==s?'Winner':me&&go?serve:''}</em></button>`
  :`<button class="sd" data-a="ptfirst" data-v="${s}"><span>${n}</span><em>Serves first</em></button>`};
 e.innerHTML=`<header><button data-a="ptx">Back</button><p>Court ${l.court}, ${o.m.label} to ${target(d,o.m)}</p><button data-a="ptundo"${x?'':' disabled'}>Undo</button></header>
 <div class="sds">${side('a',0)}${side('b',1)}</div><div class="pc">${!x?'<p>Who serves first? Tap the team.</p>'
 :won?`<p>${esc(nm(d,o[won]))} wins</p><button class="big" data-a="ptsave">Send ${Math.max(x[0],x[1])}–${Math.min(x[0],x[1])} to the organizer</button>`
 :`<p>Score call <b>${x[2]=='a'?`${x[0]}–${x[1]}`:`${x[1]}–${x[0]}`}${two?'–'+x[3]:''}</b></p>${two?`<div class="sv" role="group" aria-label="Serve">${[1,2].map(n=>`<button data-a="ptserve" data-v="${n}" aria-pressed="${x[3]==n}">${n==1?'First':'Second'} serve</button>`).join('')}</div>`:''}<button class="big" data-a="ptout">Side out</button>`}</div>`}
Object.assign(A,{
 pts(id,di){V.div=+di;V.pt=id;render()},ptx(){V.pt=null;render()},
 ptfirst(s){ptDo('first',s)},ptadd(){if(!ptNow().won)ptDo('point')},ptserve(n){ptDo('serve',+n)},ptout(){ptDo('out')},ptundo(){ptDo('undo')},
 ptsave(){const{o,x,won}=ptNow();if(!won)return;V.pt=null;dlg={k:'score',id:o.id,w:o[won],l:Math.min(x[0],x[1])};A.save()}
});
