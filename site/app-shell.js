/* Rip Volts: the one place that saves files, shares, opens links and keeps data.
   Works in three homes: a claude.ai page, a normal browser, and the Capacitor phone app. Load it before garage.js.

   window.APP
     native                        true in the phone app
     ready                         Promise -> {save:bool, share:"sheet"|"copy"}. Hide the save buttons when save is false.
     save(name, data)              data: text, Blob, ArrayBuffer, typed array, or a data: URL for a picture. Call it from a tap.
     share({title, text, image})   image: Blob or data: URL, optional. Call it from a tap.
     openLink(url)                 https only. Keep a real <a href target="_blank"> on the page and call this only when native.
     storage                       get(key) set(key,text) remove(key) keys(prefix) state() onChange(fn) flush() ready

   save, share and openLink always resolve, never throw:
     {ok, how, code, message}      message is ready to show; it is "" when the person simply said no (code "declined").
     share adds text when copying failed too (show it in a box to select), and pictureLeftOut:true when only words went.
   storage reads and writes at once, but wait for storage.ready before the first read: the phone app may still be bringing data back.
   storage.set and remove answer at once: {ok, code:"full"|"blocked"|"bad", message}. */
(function(){
'use strict';
const W=window,D=W.document;
const cap=()=>W.Capacitor;
const isNative=()=>{const c=cap();try{return !!c&&(typeof c.isNativePlatform==='function'?!!c.isNativePlatform():/^(ios|android)$/.test(c.getPlatform?.()||''))}catch{return false}};
const plug=n=>{try{return cap()?.Plugins?.[n]||null}catch{return null}};
const onClaude=()=>{try{return typeof W.claude?.use==='function'}catch{return false}};
const yes=(how,message,more)=>({ok:true,how,code:'',message:message||'',...more});
const no=(code,message,more)=>({ok:false,how:'',code,message:message||'',...more});
const cancelled=e=>e?.name==='AbortError'||/cancel/i.test(String(e?.message??e?.errorMessage??''));

/* ---- files ---- */
const TYPES={txt:'text/plain',json:'application/json',csv:'text/csv',md:'text/markdown',html:'text/html',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',pdf:'application/pdf'};
const extOf=n=>(/\.([a-z0-9]{1,8})$/i.exec(n)?.[1]||'').toLowerCase();
/* a name every phone and computer accepts */
function fileName(n,fallback='txt'){
 let s=String(n??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').replace(/[\\/:*?"<>|]+/g,'-').replace(/\s+/g,' ').replace(/^[.\s-]+|[.\s]+$/g,'');
 let e=extOf(s),b=e?s.slice(0,-e.length-1):s;
 b=[...b].slice(0,60).join('').trim()||'my-bike';
 if(/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(b))b+='-file';
 return b+'.'+(e||fallback)}
const DATAURL=/^data:([\w.+-]+\/[\w.+-]+)?((?:;[\w=.-]+)*?)(;base64)?,/i;
function fromDataUrl(u){const m=DATAURL.exec(u);if(!m)return null;
 try{const d=u.slice(m[0].length),s=m[3]?atob(d):null;return new Blob([s===null?decodeURIComponent(d):Uint8Array.from(s,c=>c.charCodeAt(0))],{type:m[1]||'text/plain'})}catch{return null}}
/* text stays text; everything else becomes a Blob. null means there is nothing usable */
function body(name,data){
 const type=TYPES[extOf(name)]||'application/octet-stream';
 if(typeof data==='string'){if(!data)return null;if(/^(image|application\/pdf)/.test(type)&&/^data:/i.test(data))return fromDataUrl(data);return data}
 if(data instanceof Blob)return data.size?data:null;
 if(data instanceof ArrayBuffer||ArrayBuffer.isView(data))return data.byteLength?new Blob([data],{type}):null;
 return null}
async function base64(blob){const a=new Uint8Array(await blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s)}

/* ---- claude.ai saves go through its downloads capability; it is asked for early so a tap can use it at once ---- */
let dl,dlAsked=null;
const askDl=()=>dlAsked||(dlAsked=(async()=>{try{return dl=await W.claude.use('downloads')||null}catch{return dl=null}})());
const wait=(p,ms,v)=>Promise.race([p,new Promise(r=>{const t=setTimeout(()=>r(v),ms);t?.unref?.()})]);
const NOSAVE='This view can\'t save files. Copy the text instead, or open the page in a browser.';
const CLAUDE={declined:'',rate_limited:'Another save is still open. Finish that one, then try again.',too_large:'That file is too big to save here.',
 rejected_extension:'That kind of file can\'t be saved here.',extension_not_enabled:'That kind of file can\'t be saved here.',
 bad_request:'That file couldn\'t be made. Nothing was saved.',transform_error:'That file couldn\'t be made. Nothing was saved.',
 host_unavailable:'This app can\'t save files. Open the page in a browser or on a computer to save it.'};
async function saveClaude(name,data){
 if(dl===undefined&&await wait(askDl(),8000,'slow')==='slow')return no('busy','Saving isn\'t ready yet. Try again in a moment.');
 if(!dl)return no('unavailable',NOSAVE);
 try{await dl.save({filename:name,data});return yes('claude','Saved '+name+'.')}
 catch(e){const c=String(e?.code||'unavailable'),known=Object.prototype.hasOwnProperty.call(CLAUDE,c);
  if(!known||c==='host_unavailable')dl=null;
  return known?no(c,CLAUDE[c]):no('unavailable',NOSAVE)}}

function saveWeb(name,data){
 try{const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:(TYPES[extOf(name)]||'text/plain')+';charset=utf-8'})),a=D.createElement('a');
  a.href=u;a.download=name;a.rel='noopener';a.style.display='none';D.body.appendChild(a);a.click();a.remove();
  const t=setTimeout(()=>URL.revokeObjectURL(u),60000);t?.unref?.();
  /* a browser never tells the page how a download ended, so this doesn't claim more than it knows */
  return yes('download','Download started: '+name+'. Look in your downloads.')}
 catch{return no('unavailable',NOSAVE)}}

/* ---- phone app: files go to the cache folder, the only one Android lets an app share from ---- */
const DIR='build-your-bike';
async function putCache(name,data){const F=plug('Filesystem');if(!F?.writeFile)throw new Error('no filesystem');
 const o={path:DIR+'/'+name,directory:'CACHE',recursive:true};
 if(typeof data==='string'){o.data=data;o.encoding='utf8'}else o.data=await base64(data);
 const r=await F.writeFile(o);if(r?.uri)return r.uri;
 const g=await F.getUri({path:o.path,directory:'CACHE'});if(!g?.uri)throw new Error('no uri');return g.uri}
const phoneFull=e=>/space|quota|ENOSPC|full/i.test(String(e?.message||''));
async function saveNative(name,data){
 let uri;try{uri=await putCache(name,data)}catch(e){return phoneFull(e)?no('full','This phone is out of space. Free some up and try again.'):no('unavailable','The app couldn\'t write that file. Nothing was saved.')}
 const S=plug('Share');
 if(S?.share)try{await S.share({title:name,files:[uri],dialogTitle:'Save or send '+name});return yes('sheet','Done. The file went where you chose.')}
 catch(e){if(cancelled(e))return no('declined')}
 /* no share sheet: put it in Documents */
 try{const F=plug('Filesystem'),o={path:name,directory:'DOCUMENTS',recursive:true};if(typeof data==='string'){o.data=data;o.encoding='utf8'}else o.data=await base64(data);
  await F.writeFile(o);return yes('documents','Saved '+name+' in this app\'s Documents folder.')}
 catch(e){return phoneFull(e)?no('full','This phone is out of space. Free some up and try again.'):no('unavailable','The phone wouldn\'t let the app save that file. Nothing was saved.')}}

async function save(name,data){
 try{const n=fileName(name),b=body(n,data);if(b===null)return no('bad_request','There was nothing to save.');
  return isNative()?await saveNative(n,b):onClaude()?await saveClaude(n,b):saveWeb(n,b)}
 catch{return no('unavailable',NOSAVE)}}

/* ---- sharing ---- */
async function copyText(t){
 try{await W.navigator.clipboard.writeText(t);return true}catch{}
 let a;const f=D.activeElement;
 try{a=D.createElement('textarea');a.value=t;a.readOnly=true;a.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';D.body.appendChild(a);a.select();a.setSelectionRange?.(0,t.length);return !!D.execCommand?.('copy')}
 catch{return false}finally{a?.remove?.();try{f?.focus?.({preventScroll:true})}catch{}}}
async function shareCopy(text,left){
 const more=left?{pictureLeftOut:true}:{};
 if(!text)return no('unavailable','Pictures can\'t be shared from here. Save the picture instead.',more);
 if(await copyText(text))return yes('copied','Copied. Paste it in a message.'+(left?' The picture isn\'t included, so save it separately.':''),more);
 return no('copy_blocked','Copying is blocked here. Select the text and copy it yourself.',{text,...more})}
async function share(o){
 try{const title=String(o?.title??'').slice(0,200),text=String(o?.text??''),im=o?.image;
  const pic=im instanceof Blob?(im.size?im:null):typeof im==='string'?fromDataUrl(im):null,asked=!!im;
  if(!text&&!pic)return no('bad_request','There was nothing to share.');
  const ext=pic?({'image/jpeg':'jpg','image/webp':'webp'}[pic.type]||'png'):'',pname=pic?fileName((title||'my-bike')+'.'+ext):'';
  if(isNative()){
   const S=plug('Share');if(!S?.share)return shareCopy(text,asked);
   let files=null;if(pic)try{files=[await putCache(pname,pic)]}catch{}
   if(!files&&!text)return no('unavailable','The app couldn\'t share that picture.');
   try{const m={dialogTitle:title||'Share your bike'};if(title)m.title=title;if(text)m.text=text;if(files)m.files=files;await S.share(m);
    return asked&&!files?yes('sheet','Shared without the picture.',{pictureLeftOut:true}):yes('sheet')}
   catch(e){return cancelled(e)?no('declined'):shareCopy(text,asked)}}
  if(!onClaude()&&typeof W.navigator?.share==='function'){
   const m={};if(title)m.title=title;if(text)m.text=text;let left=asked;
   if(pic)try{const f=new File([pic],pname,{type:pic.type||'image/png'});if(W.navigator.canShare?.({files:[f]})){m.files=[f];left=false}}catch{}
   if(m.text||m.files)try{await W.navigator.share(m);return left?yes('sheet','Shared without the picture.',{pictureLeftOut:true}):yes('sheet')}
   catch(e){if(cancelled(e))return no('declined')}}
  return shareCopy(text,asked)}
 catch{return no('unavailable','Sharing isn\'t working here.')}}

/* ---- shop links ---- */
function httpsUrl(u){try{const x=new URL(String(u??''));return x.protocol==='https:'&&!x.username&&!x.password?x.href:''}catch{return ''}}
async function openLink(u){
 const url=httpsUrl(u);if(!url)return no('bad_link','That link can\'t be opened.');
 if(isNative()){const B=plug('Browser');if(B?.open)try{await B.open({url});return yes('browser','',{url})}catch{}}
 /* the same as tapping a plain link. No page is told whether a tab really opened. */
 try{const a=D.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.style.display='none';D.body.appendChild(a);a.click();a.remove();return yes('link','',{url})}
 catch{return no('blocked','The link didn\'t open. Copy this address: '+url,{url})}}

/* ---- storage. localStorage answers at once. The phone app also keeps a second copy in Preferences, because a
   phone may clear localStorage by itself. Each copy carries a time stamp, so after a restart the newer one wins. ---- */
const PRE='byb:',STAMPS='bike.stamps',FULL='This device\'s storage for this page is full. Nothing was changed.',BLOCKED='This browser is blocking saved data.';
const ls=()=>W.localStorage;
let subs=[],backup='none',queue=Promise.resolve(),lastN=0;
const tell=k=>{for(const f of [...subs])try{f(k)}catch{}};
const isFull=e=>e?.name==='QuotaExceededError'||e?.name==='NS_ERROR_DOM_QUOTA_REACHED'||e?.code===22||e?.code===1014;
const fail=e=>{let n=0;try{n=ls().length}catch{}return isFull(e)&&n>0?no('full',FULL):no('blocked',BLOCKED)};
const stamps=()=>{try{const o=JSON.parse(ls().getItem(STAMPS));return new Map(Object.entries(o&&typeof o==='object'&&!Array.isArray(o)?o:{}).filter(e=>Number.isFinite(e[1])))}catch{return new Map}};
const putStamps=m=>{try{ls().setItem(STAMPS,JSON.stringify(Object.fromEntries(m)))}catch{}};
const stamp=k=>{lastN=Math.max(lastN+1,Date.now());const m=stamps();m.set(k,lastN);putStamps(m);return lastN};
function later(job){queue=queue.then(job).then(()=>{backup='ok'},()=>{backup='failed'})}
const P=()=>isNative()?plug('Preferences'):null;
const pushCopy=(k,n,v)=>{const p=P();if(p?.set)later(()=>p.set({key:PRE+k,value:JSON.stringify({n,v})}))};
const dropCopy=k=>{const p=P();if(p?.remove)later(()=>p.remove({key:PRE+k}))};
const goodKey=k=>typeof k==='string'&&k.length>0&&k!==STAMPS;
const storage={
 state(){try{const s=ls();if(!s)return'blocked';s.getItem('bike.test');return'ok'}catch{return'blocked'}},
 get(k){try{return goodKey(k)?ls().getItem(k):null}catch{return null}},
 set(k,v){if(!goodKey(k)||typeof v!=='string')return no('bad','That can\'t be saved.');
  try{ls().setItem(k,v);if(ls().getItem(k)!==v)return no('blocked',BLOCKED)}catch(e){return fail(e)}
  if(P())pushCopy(k,stamp(k),v);return yes('device')},
 remove(k){if(!goodKey(k))return no('bad','That can\'t be removed.');
  try{ls().removeItem(k);if(ls().getItem(k)!==null)return no('blocked',BLOCKED)}catch(e){return fail(e)}
  if(P()){stamp(k);dropCopy(k)}return yes('device')},
 keys(prefix=''){try{const s=ls(),r=[];for(let i=0;i<s.length;i++){const k=s.key(i);if(k!==null&&k!==STAMPS&&k.startsWith(prefix))r.push(k)}return r.sort()}catch{return[]}},
 onChange(f){if(typeof f!=='function')return()=>{};subs.push(f);return()=>{subs=subs.filter(x=>x!==f)}},
 /* resolves when the phone's second copy is written. ok:false means only the first copy exists. */
 async flush(){let q;do{q=queue;await q}while(q!==queue);return backup==='failed'?no('backup_failed','The phone didn\'t keep a second copy of your data. Export it to be safe.'):yes(backup==='ok'?'phone':'device')},
 ready:Promise.resolve(false)};
/* another tab changed something. key is null when everything was cleared */
W.addEventListener?.('storage',e=>{if(e.key!==STAMPS)tell(e.key??null)});

async function restore(){
 const p=P();if(!p?.keys||!p?.get)return false;let changed=false;const copied=new Set;
 for(const pk of (await p.keys())?.keys||[]){
  if(!pk.startsWith(PRE))continue;const k=pk.slice(PRE.length);if(!goodKey(k))continue;
  let o;try{o=JSON.parse((await p.get({key:pk}))?.value)}catch{continue}
  if(typeof o?.v!=='string'||!Number.isFinite(o.n))continue;
  copied.add(k);
  /* read the local side after the wait, so a change made meanwhile is seen */
  const m=stamps(),n=m.get(k),here=storage.get(k);if(here===o.v)continue;
  if(n===undefined?here===null:o.n>n){try{ls().setItem(k,o.v);m.set(k,o.n);putStamps(m);lastN=Math.max(lastN,o.n);changed=true;tell(k)}catch{}}
  else if(here===null)dropCopy(k);
  else pushCopy(k,n??stamp(k),here)}
 /* anything whose second copy never made it is written again */
 for(const[k,n]of stamps())if(!copied.has(k)&&storage.get(k)!==null)pushCopy(k,n,storage.get(k));
 return changed}
if(isNative()){
 storage.ready=wait(restore().catch(()=>false),4000,false);
 /* files handed to the share sheet last time are done with */
 try{plug('Filesystem')?.rmdir?.({path:DIR,directory:'CACHE',recursive:true})?.catch?.(()=>{})}catch{}}

const ready=(async()=>{await storage.ready;
 if(isNative())return{save:!!plug('Filesystem')?.writeFile,share:plug('Share')?.share?'sheet':'copy'};
 if(onClaude())return{save:!!await askDl(),share:'copy'};
 return{save:typeof URL.createObjectURL==='function',share:typeof W.navigator?.share==='function'?'sheet':'copy'}})();

W.APP={native:isNative(),ready,save,share,openLink,storage};
})();
