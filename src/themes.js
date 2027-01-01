/* ---- themes: each account picks its own ----
   The colors are in page.html, under [data-skin]. The choice is kept in this browser, and online in the account's
   own user details, so it follows the account. `todo` means it was picked here and is not online yet. */
const SKINS={night:'Night court',ocean:'Ocean',clay:'Clay',sunset:'Sunset',berry:'Berry',graphite:'Graphite'},TKEY=KEY+'-theme';
const okSkin=v=>typeof v=='string'&&Object.hasOwn(SKINS,v),skin=()=>{const t=LINK?null:get(TKEY,null);return okSkin(t?.v)?t:{v:'night'}};
function skinOn(){document.documentElement.dataset.skin=skin().v}
const skinKeep=t=>{try{put(TKEY,t)}catch(e){}skinOn();isoEmpty()};
/* what the server says about the account. A choice made here that it doesn't have yet stays */
function skinFrom(user){if(LINK||!user||skin().todo)return;const v=user.user_metadata?.theme;skinKeep({v:okSkin(v)?v:'night'})}
let skinSeen='';
/* part of saving online. Never stops the sessions from being saved */
async function skinSync(){const me=who?.id,t=skin();if(!t.todo&&skinSeen==me)return;
 try{const r=await call('/auth/v1/user',{method:t.todo?'PUT':'GET',token:await token(),...(t.todo&&{body:J({data:{theme:t.v}})})});
  if(!r.ok||get(AKEY,null)?.id!=me)return;
  skinSeen=me;if(t.todo&&skin().v==t.v)skinKeep({v:t.v});else if(!t.todo)skinFrom(r.j);
  if(dlg?.k=='acct'&&$('skn'))$('skn').textContent=skinText()}catch(e){if(!e.kind)console.error(e)}}
const skinText=()=>!who?'Saved in this browser.':skin().todo?'Saved on this device. Saving to your account…':'Saved to your account, for all your devices.';
const skinPick=()=>`<h3 id="skh">Theme</h3><div class="sks" role="group" aria-labelledby="skh">${Object.entries(SKINS).map(([k,n])=>`<button id="sk-${k}" data-a="skin" data-v="${k}" aria-pressed="${skin().v==k}"><span class="sk" data-skin="${k}"><i></i></span>${n}</button>`).join('')}</div><p class="skn" id="skn" role="status">${skinText()}</p>`;
A.skin=v=>{if(!okSkin(v))return;skinKeep({v,todo:!!who});openDlg('sk-'+v);soon(0)};
addEventListener('storage',e=>{if(e.key==TKEY){skinOn();isoEmpty()}});
skinOn();
