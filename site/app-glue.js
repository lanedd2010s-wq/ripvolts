/* Joins the page to app-shell.js. Runs before the page's own script, on the website and in the phone app. */
(function(){
'use strict';
const APP=window.APP;if(!APP)return;
const $=i=>document.getElementById(i);
/* the page's save buttons expect save({filename,data}) and an error with a code */
window.BYB_SAVE=APP.ready.then(r=>r.save?{async save({filename,data}){const a=await APP.save(filename,data);if(!a.ok)throw Object.assign(new Error(a.message),{code:a.code});return a}}:null);
if(!APP.native)return;

/* ---- phone app only ---- */
/* shop links open over the app and never replace the page */
addEventListener('click',e=>{if(e.defaultPrevented||!(e.target instanceof Element))return;const a=e.target.closest('a[href]');
 if(a&&/^https?:$/.test(a.protocol)&&a.origin!==location.origin){e.preventDefault();APP.openLink(a.href)}});
/* copying: some phone web views have no clipboard tool */
if(!navigator.clipboard?.writeText){const writeText=async t=>{const a=document.createElement('textarea');a.value=t;a.readOnly=true;a.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';(document.querySelector('dialog[open]')||document.body).append(a);a.select();a.setSelectionRange(0,t.length);const ok=document.execCommand('copy');a.remove();if(!ok)throw new Error('blocked')};
 try{Object.defineProperty(navigator,'clipboard',{value:{writeText},configurable:true})}catch{}}
/* Android's back button: close a window, go back a step, go to the bike list, then leave */
const P=window.Capacitor?.Plugins?.App;
const shown=e=>!!e&&!e.hidden&&!e.disabled&&e.getClientRects().length>0;
P?.addListener?.('backButton',()=>{
 const d=[...document.querySelectorAll('dialog[open]')].pop();if(d){d.close();return}
 if(!$('pick')){history.length>1?history.back():P.exitApp?.();return}
 const see=q=>[...document.querySelectorAll(q)].find(shown),home=()=>(see('#places [data-v=build]')||$('p-build')||$('mark'))?.click(),at=document.body.dataset.place;
 if(at==='pick'){P.exitApp?.();return}
 if(at==='garage'){const up=see('#garage [data-a=gBackList]');up?up.click():home();return}
 if(at==='scr'){const up=see('#scr .hub-sub [aria-label="Back"]');up?up.click():home();return}
 if(at==='showroom'){home();return}
 const up=see('#back')||see('#app [data-a=change]');up?up.click():P.exitApp?.()});
})();
