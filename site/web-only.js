/* Website only: opens without a connection, and says when a new version is ready. */
(function(){
'use strict';
const app=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
if(app)document.getElementById('keepTip')?.remove();
if(!('serviceWorker'in navigator)||!isSecureContext)return;
function offer(){if(document.getElementById('newV'))return;const b=document.createElement('div');b.id='newV';b.setAttribute('role','status');
 b.style.cssText='position:fixed;z-index:20;top:calc(8px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 16px);display:flex;gap:10px;align-items:center;background:#2a1910;color:#fff6e8;font:600 16px/1.2 "Hanken Grotesk",Arial,sans-serif;padding:6px 8px 6px 16px;border-radius:12px;box-shadow:0 0 0 1px #ffe9d324,0 16px 40px #000a';
 const t=document.createElement('span');t.textContent='New version ready.';
 const mk=(l,f,go)=>{const x=document.createElement('button');x.type='button';x.textContent=l;x.style.cssText='min-height:44px;padding:0 14px;border:0;border-radius:7px;background:'+(go?'#e0162a':'none')+';color:#fff;font:inherit';x.onclick=f;return x};
 b.append(t,mk('Update',()=>location.reload(),1),mk('Later',()=>b.remove()));document.body.append(b)}
const S=navigator.serviceWorker,mine=()=>window.BYB_VERSION?.build;
/* a helper from another build than this page means the files changed while the page was open */
const ask=()=>{const c=new MessageChannel;c.port1.onmessage=e=>{if(mine()&&e.data!==mine())offer()};S.controller?.postMessage('build',[c.port2])};S.addEventListener('controllerchange',ask);
const start=()=>setTimeout(async()=>{try{
 const reg=await S.register('sw.js',{updateViaCache:'none'});await S.ready;
 /* what this page loaded before the helper was there, so it opens next time too */
 const keep=[location.href.split('#')[0],...performance.getEntriesByType('resource').map(r=>r.name)].filter(u=>u.startsWith(location.origin));
 (S.controller||reg.active)?.postMessage({keep});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})})}catch{}},2500);
if(document.readyState==='complete')start();else addEventListener('load',start);
})();
