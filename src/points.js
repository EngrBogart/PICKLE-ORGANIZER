/* ---- keeping score point by point: one screen with only the numbers and the serve ----
   Side-out scoring: only the serving side scores. In doubles both partners serve before a side out, except that the
   side starting the game begins on its second serve. Only on the scorer link. Every tap also puts the newest step on the
   court (live[].pt), so the TV and the players' link show the running score. The steps before it stay on that phone.
   Another scorer's phone carries on from the score on the court.
   One button follows a lost rally: in doubles from first to second serve, then to a side out. In singles always a side out.
   A match is a list of steps [points a, points b, serving side, serve 1 or 2], newest last, so any tap can be undone */
const PKEY=KEY+'-points';let pts=get(PKEY,{});
const ptStep=(h,act,v)=>{if(act=='first')return[[0,0,v,2]];if(act=='undo')return h.slice(0,-1);
 let[a,b,s,n]=h[h.length-1];if(act=='point')s=='a'?a++:b++;if(act=='lost'){if(v&&n==1)n=2;else{s=s=='a'?'b':'a';n=1}}return[...h,[a,b,s,n]]};
/* the side that has won, if any: enough points and far enough ahead */
const ptWon=([a,b],to,by)=>Math.max(a,b)>=to&&Math.abs(a-b)>=by?a>b?'a':'b':null;
/* the serving side wins the match with its next point. Only the serving side can score */
const ptMatch=(x,to,by)=>!!x&&!ptWon(x,to,by)&&!!ptWon([x[0]+(x[2]=='a'),x[1]+(x[2]=='b')],to,by);
const ptId=(i,id)=>V.sid+':'+S.D[i].id+':'+id;
/* the steps this phone knows. The score on the court (live[].pt) is the one that counts, since another phone may have kept
   score in the meantime: go back to where the two agree, or carry on from the court's score without the steps before it */
const ptSteps=(h,x)=>{if(!x)return[];const k=h.findLastIndex(y=>same(x,y));return k<0?[x]:h.slice(0,k+1)};
const ptGet=(i,o)=>{const r=pts[ptId(i,o.id)],l=liveOf(i,o.id),h=r&&r.a==o.a&&r.b==o.b?r.h:[];return l?ptSteps(h,l.pt):h}; // other teams now play this match: start again
/* a score taken over from another phone can't be undone further back. At 0-0 undo asks again who serves */
const ptBack=h=>h.length>1||!!h.length&&!h[0][0]&&!h[0][1];
function ptPut(i,o,h){const k=ptId(i,o.id);delete pts[k];if(h)pts[k]={a:o.a,b:o.b,h};const l=liveOf(i,o.id);if(l){if(h?.length)l.pt=h.at(-1);else delete l.pt}for(const x of Object.keys(pts).slice(0,-40))delete pts[x];try{put(PKEY,pts)}catch(e){}}
const ptWipe=()=>{pts={};try{put(PKEY,null)}catch(e){}};
const ptBtn=(l,o)=>{if(!scorer())return'';const h=ptGet(l.div,o),x=h[h.length-1];return`<button class="pts" data-a="pts" data-v="${o.id}" data-d="${l.div}">${x?`Keep score, now ${x[0]}–${x[1]}`:'Keep score'}</button>`};
const ptNow=()=>{const d=D(),o=calc(d)[V.pt],h=ptGet(V.div,o),x=h[h.length-1];return{d,o,h,x,won:x&&ptWon(x,target(d,o.m),d.cfg.w)}};
const ptDo=(act,v)=>{const{o,h}=ptNow();ptPut(V.div,o,ptStep(h,act,v));save();pad()};

let padKey='';
function pad(){const e=$('pad'),on=!V.home&&!gated()&&!!V.pt;e.hidden=!on;document.body.classList.toggle('pt',on);if(!on){e.innerHTML=padKey='';return}
 const{d,o,h,x,won}=ptNow(),two=!single(d),l=liveOf(V.div,o.id),go=x&&!won,mp=ptMatch(x,target(d,o.m),d.cfg.w),serve=x&&(two?x[3]==1?'First serve':'Second serve':'Serving');
 const side=(s,i)=>{const n=esc(nm(d,o[s])),me=x?.[2]==s;
  return x?`<button class="sd${me&&!won?' on':''}${me&&mp?' mp':''}${won==s?' won':''}" data-a="ptadd" aria-label="${n}, ${x[i]}${me&&go?`, ${serve}${mp?', match point':''}. Add a point`:''}"${me&&go?'':' disabled'}><span>${me&&go?serveBall(x,two):''}${n}</span>${flip('p'+ptId(V.div,o.id)+s,x[i])}<em>${won==s?'Winner':me&&go?(mp?'<b>Match point</b>':'')+serve:''}</em></button>`
  :`<button class="sd" data-a="ptfirst" data-v="${s}"><span>${n}</span><em>Serves first</em></button>`};
 const key=J([V.pt,l.court,nm(d,o.a),nm(d,o.b),x,ptBack(h)]);if(key==padKey)return;padKey=key; // drawing the same again would swallow a tap that is under way
 e.innerHTML=`<header><button data-a="ptx">Back</button><p>Court ${l.court}, ${o.m.label} to ${target(d,o.m)}</p><button data-a="ptundo"${ptBack(h)?'':' disabled'}>Undo</button></header>
 <div class="sds">${side('a',0)}${side('b',1)}</div><div class="pc">${!x?'<p>Who serves first? Tap the team.</p>'
 :won?`<p>${esc(nm(d,o[won]))} wins</p><button class="big" data-a="ptsave">Send ${Math.max(x[0],x[1])}–${Math.min(x[0],x[1])} to the organizer</button>`
 :`<p>Score call <b>${x[2]=='a'?`${x[0]}–${x[1]}`:`${x[1]}–${x[0]}`}${two?'–'+x[3]:''}</b></p><button class="big${two&&x[3]==1?' sv2':''}" data-a="ptlost">${two&&x[3]==1?'Second serve':'Side out'}</button>`}</div>`}
Object.assign(A,{
 pts(id,di){V.div=+di;V.pt=id;render()},ptx(){V.pt=null;render()},
 ptfirst(s){ptDo('first',s)},ptadd(){if(!ptNow().won)ptDo('point')},ptlost(){ptDo('lost',!single(D()))},ptundo(){if(ptBack(ptNow().h))ptDo('undo')},
 ptsave(){const{o,x,won}=ptNow();if(!won)return;V.pt=null;dlg={k:'score',id:o.id,w:o[won],l:Math.min(x[0],x[1])};A.save()}
});
