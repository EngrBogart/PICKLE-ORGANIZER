/* ---- winner poster: a 1080 x 1350 picture of a division's champion to post online. Drawn on this device, nothing is sent ---- */
/* what the poster says. The final is the last grand final match that was played; third place lost the losers bracket final */
function podium(d){const c=calc(d);if(!c.champ)return null;const f=c.gf2.st=='done'?c.gf2:c.gf1,o=c[`l${top(d,'losers')}m1`],team=id=>{const t=id&&tm(d,id);return t?t.name==t.players.join(' / ')?t.players.join(' & '):t.name:''};
 const t=tm(d,c.champ),own=t.name!=t.players.join(' / '),same=S.D.filter(x=>x.cat==d.cat).length>1;
 return{t,title:`${CAT[d.cat]}${same?' '+SKL[d.skill]:''} champion${single(d)?'':'s'}`,lines:own?[t.name]:t.players.map((p,i)=>i<t.players.length-1?p+' &':p),players:own?t.players.join(' & '):'',score:f.how=='score'?scoreTxt(f):'',how:f.how=='score'?'Final':/^(forfeit|walkover)$/.test(f.how)?'Won the final by '+f.how:'Unopposed in the final',second:team(f.l),third:team(o?.l)}}
function poster(d){const p=podium(d),e=document.createElement('canvas'),g=e.getContext('2d'),W=e.width=1080,H=e.height=1350,M=72;
 const font=(w,s,x='')=>g.font=`${w} ${x} ${s}px "Archivo Variable",sans-serif`;
 /* the largest size, up to s, at which every line fits */
 const fit=(L,w,s,max,x)=>{font(w,s,x);const r=Math.min(1,max/Math.max(...L.map(t=>g.measureText(t).width)));return Math.floor(s*r)};
 const text=(t,x,y,w,s,c,z)=>{font(w,s,z);g.fillStyle=c;g.fillText(t,x,y)};
 g.fillStyle='#2467e6';g.fillRect(0,0,W,H);g.textBaseline='alphabetic';
 const day=nice(ses().date);font(650,36);const dw=g.measureText(day).width;const own=fit([ses().name],650,36,W-2*M-dw-40)<28,Y=own?46:0; // a long session name gets the whole line, with the date under it
 if(own)text(day,M,98+Y,650,32,'#c9dbff');else text(day,W-M-dw,98,650,36,'#fff');text(ses().name,M,98,650,fit([ses().name],650,36,own?W-2*M:W-2*M-dw-40),'#fff');
 text(p.title,M,180+Y,650,fit([p.title],650,46,W-2*M),'#fff');
 let L=p.lines;if(L.length==1&&fit(L,900,176,W-2*M,'semi-expanded')<110&&L[0].includes(' ')){const w=L[0].split(' '),cut=w.map((_,i)=>i).slice(1).sort((a,b)=>Math.abs(w.slice(0,a).join(' ').length*2-L[0].length)-Math.abs(w.slice(0,b).join(' ').length*2-L[0].length))[0];L=[w.slice(0,cut).join(' '),w.slice(cut).join(' ')]}
 const s=fit(L,900,L.length>1?p.players||own?140:164:220,W-2*M,'semi-expanded');let y=180+Y;for(const[i,t]of L.entries()){y+=!i?s*.74+44:s*.94;text(t,M-s*.04,y,900,s,'#e0f04b','semi-expanded')}
 if(p.players)text(p.players,M,y+62,650,fit([p.players],650,42,W-2*M),'#fff');
 g.fillStyle='#0b1430';g.fillRect(0,994,W,H-994);g.fillStyle='#fff';g.fillRect(0,994,W,14);
 const n=p.t.av.length,z=440;p.t.av.forEach((a,i)=>man(g,W/2+(i-(n-1)/2)*450+z*.06,994-z*.46+18,z/6.300,{L:look(a),a:Math.PI/2,up:1,mv:0,ph:0,sw:0,tm:.6,y:0}));
 const side=[['Second',p.second],['Third',p.third]].filter(x=>x[1]);
 if(p.score){text(p.how,M,1118,400,34,'#c6d0ec');text(p.score,M-6,1248,900,fit([p.score],900,144,500,'semi-expanded'),'#fff','semi-expanded')}else(p.how.startsWith('Won')?['Won the final','by '+p.how.split(' by ')[1]]:['Unopposed','in the final']).forEach((t,i)=>text(t,M,1160+i*62,750,54,'#fff'));
 const x=636,w=W-M-x;let q=1098;for(const[l,t]of side){text(l,x,q,400,32,'#c6d0ec');let T=[t];if(fit(T,750,38,w)<30&&t.includes(' & '))T=t.split(' & ').map((v,i,a)=>i<a.length-1?v+' &':v);const s=fit(T,750,38,w);for(const v of T)text(v,x,q+=44,750,s,'#fff');q+=54}
 return e}
let posterUrl='';
/* makes a picture and shows it with buttons to share and save. Also used for the stats card, see stats.js */
async function picture(q,make,alt,file){q=dlg={k:'poster',...q};openDlg();await Promise.all(['650 40px','900 semi-expanded 40px'].map(f=>document.fonts.load(f+' "Archivo Variable"'))).catch(()=>{});
 const b=await new Promise(r=>make().toBlob(r,'image/png'));if(dlg!=q)return;if(!b){q.e='The picture could not be made. Try again.';return openDlg()}
 URL.revokeObjectURL(posterUrl);q.url=posterUrl=URL.createObjectURL(b);q.alt=alt();q.name=file.replace(/[^\p{L}\p{N}]+/gu,'-')+'.png';q.file=new File([b],q.name,{type:'image/png'});openDlg()}
Object.assign(A,{
 poster(){const d=D();return picture({title:'Winner poster',cat:CAT[d.cat],again:'data-a="poster"'},()=>poster(d),()=>{const w=podium(d);return[w.title+': '+w.lines.join(' '),w.players,w.how+(w.score?' '+w.score:''),w.second&&'second '+w.second,w.third&&'third '+w.third].filter(Boolean).join(', ')},ses().name+' '+CAT[d.cat])},
 async pshare(){try{await navigator.share({files:[dlg.file]})}catch(e){if(e.name!='AbortError'&&dlg?.k=='poster'){dlg.e='Sharing didn’t open. Save the picture instead.';openDlg()}}}
});
function posterDlg(hd){if(dlg.k!='poster')return'';const{title,again,url,file,name,alt,e}=dlg,can=file&&navigator.canShare?.({files:[file]});
 return hd(title,dlg.cat)+(e?`<p class="err" role="alert">${esc(e)}</p>`:'')+(url?`<img class="po" src="${url}" width="1080" height="1350" alt="${esc(alt)}">${can?'<button class="go full" data-a="pshare">Share picture</button>':''}<a class="btn full${can?'':' go'}" href="${url}" download="${esc(name)}">Save picture</a>`:e?`<button class="full" ${again}>Try again</button>`:'<p class="mut">Making the picture…</p>')}
