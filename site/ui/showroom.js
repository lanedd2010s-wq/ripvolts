/* Rip Volts showroom: my bike alone on the screen, with its mods. The live 3D bike is the page's own; this file draws the few controls over it.
   Everything here can be put away with one button, so only the bike is left. */
(()=>{
'use strict';
window.Screens=window.Screens||{};
const CSS=`
.sr-ui>*{pointer-events:auto}
.sr-head{position:absolute;top:calc(20px + var(--st) + var(--live));left:calc(28px + var(--sl));max-width:calc(100% - 130px);pointer-events:none!important}
.sr-head p{font:600 1.125rem/1.2 var(--cond);margin-bottom:2px}.sr-head h1{font:800 italic clamp(3rem,9vw,6rem)/.86 var(--cond);text-transform:uppercase;color:var(--word);text-shadow:0 2px 18px rgb(var(--scrim)/.7)}
.sr-x{position:absolute!important;top:calc(16px + var(--st) + var(--live));right:calc(16px + var(--sr))}
.sr-mods{position:absolute;top:calc(84px + var(--st) + var(--live));right:calc(28px + var(--sr));bottom:calc(104px + var(--sb));width:264px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;display:flex;flex-direction:column}
.sr-mods>div{margin:auto 0}.sr-mods h2{font:800 italic 1.5rem/1 var(--cond);text-transform:uppercase;margin-bottom:8px}
.sr-mods li{border-top:1px solid var(--line);padding:11px 0;font-size:.9375rem;line-height:1.35}.sr-mods li b{display:block;font:600 1.125rem/1.2 var(--cond)}.sr-mods li span{color:var(--dim)}
.sr-mods .c{display:flex;gap:9px;align-items:center;margin-top:5px;color:var(--dim)}.sr-mods .c .sw{width:16px;height:16px;flex:none}
.sr-bar{position:absolute;left:0;right:0;bottom:calc(20px + var(--sb));padding:0 calc(28px + var(--sr)) 0 calc(28px + var(--sl));display:flex;align-items:center;gap:10px;pointer-events:none!important}.sr-bar>*{pointer-events:auto}
.sr-sets{display:flex;gap:2px;margin-right:auto}.sr-sets button{width:44px;height:44px;border:0;background:none;padding:0;display:grid;place-items:center}
.sr-sets i{width:36px;height:36px;border-radius:50%;background:var(--c) 50%/cover;box-shadow:0 0 0 1.5px #ffffffa0}.sr-sets [aria-pressed=true] i{box-shadow:0 0 0 2px rgb(var(--scrim)),0 0 0 5px var(--hot)}
.sr-bar .btn.q{background:rgb(var(--scrim)/.8);border-color:transparent;box-shadow:0 0 0 1px var(--line)}
.sr-ui{color:var(--ink)}.sr-light{--ink:#121416;--dim:#4a4f56;--line:#00000024;--floor:#d5d7da}.sr-dark{--floor:rgb(var(--scrim))}
@media (forced-colors:active){.sr-sets i,.sr-mods .sw{forced-color-adjust:none}}
.sr-light .sr-bar .btn.q,.sr-light .ib.solid{background:#fffffff0;color:#121416}.sr-light .sr-sets [aria-pressed=true] i{box-shadow:0 0 0 2px #e4e5e7,0 0 0 4px var(--red)}.sr-light .btn[aria-pressed=true]{color:#a50f1f;border-color:var(--red)}
.sr-light :focus-visible{outline-color:#a50f1f}
/* a real place behind the bike: shade the top edge and put the list on a panel, so the words stay readable */
.sr-busy{--dim:#dfe2e6}.sr-busy::before{content:"";position:absolute;inset:0 0 auto;height:200px;background:linear-gradient(rgb(var(--scrim)/.8),rgb(var(--scrim)/.45) 45%,transparent);pointer-events:none!important}.sr-busy.sr-bare::before{display:none}.sr-busy .sr-mods>div{background:rgb(var(--scrim)/.86);border-radius:14px;padding:14px 16px 6px}
.sr-bare .sr-head,.sr-bare .sr-mods,.sr-bare .sr-bar>*:not(.sr-eye),.sr-bare .sr-x{display:none}.sr-bare .sr-eye{margin-left:auto}
body.showing.sr-side #view{right:300px}
/* a drawn room fills the whole screen: the picture hangs over one edge, so the bike still stands clear of the list */
body.showing.sr-room #view{inset:0}body.showing.sr-room.sr-side #view{inset:0 0 0 -300px}
.sr-shot{width:min(860px,calc(100vw - 32px))}.sr-shot img{display:block;margin:0 auto;max-width:100%;max-height:56vh;border-radius:10px;background:var(--raise)}
.sr-shot .seg{margin:14px 0}.sr-shot .seg .btn{flex:1 1 0}
@media (max-width:559px),(max-width:899px) and (max-aspect-ratio:1/1){
.sr-head{left:calc(18px + var(--sl));top:calc(14px + var(--st) + var(--live))}.sr-head h1{font-size:1.75rem}.sr-x{top:calc(8px + var(--st) + var(--live));right:8px}
.sr-bar{flex-wrap:wrap;padding-inline:14px;bottom:calc(14px + var(--sb));gap:8px}.sr-bar .cam{order:9;flex:1 0 100%;min-height:50px}.sr-bar .btn.q{padding:0;width:44px}.sr-bar .btn.q span{display:none}
.sr-mods{top:auto;left:18px;right:18px;width:auto;bottom:calc(178px + var(--sb));max-height:24%;display:block}
body.showing #view{inset:calc(80px + var(--st) + var(--live)) 0 calc(136px + var(--sb))}body.showing.sr-side #view{right:0;bottom:calc(136px + 27vh)}body.showing.sr-room #view{inset:-70px 0 0}body.showing.sr-room.sr-side #view{inset:-30vh 0 0}.sr-shot{width:100%}}
@media (max-width:559px) and (max-height:700px){.sr-mods>div{background:rgb(var(--scrim)/.86);border-radius:14px;padding:12px 14px 4px}.sr-light .sr-mods>div{background:#ffffffe0}.sr-mods{left:10px;right:10px}}
@media (max-width:350px){.sr-bar{gap:3px;padding-inline:8px}.sr-sets{gap:0}.sr-bar .cam{margin-top:5px}}
@media (max-height:480px) and (min-width:560px){.sr-mods{top:calc(64px + var(--st) + var(--live));bottom:70px;width:220px}body.showing.sr-side #view{right:240px}body.showing.sr-room.sr-side #view{inset:0 0 0 -240px}.sr-bar{bottom:10px}.sr-head{top:calc(12px + var(--live))}.sr-head h1{font-size:1.375rem}.sr-shot img{max-height:46vh}}`;
if(!document.getElementById('sr-css')){const s=document.createElement('style');s.id='sr-css';s.textContent=CSS;document.head.append(s)}

const SHAPES=[['wide','Wide',1920,1200],['square','Square',1500,1500],['tall','Tall',1215,2160]];
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let C=null,el=null,box=null,off=null,url='',set='graphite',list=true,turn=false,shape='wide',gen=0,far0=0;

function backdrop(){const s=C.useSet(set);set=s.id;el.classList.toggle('sr-light',!!s.light);el.classList.toggle('sr-busy',!!s.busy);el.classList.toggle('sr-dark',!s.light);
 for(const b of el.querySelectorAll('[data-set]'))b.setAttribute('aria-pressed',b.dataset.set===set)}
function side(){const m=!!el.querySelector('.sr-mods')&&list&&!el.classList.contains('sr-bare');document.body.classList.toggle('sr-side',m);const p=el.querySelector('.sr-mods'),b=el.querySelector('[data-do=list]');if(p)p.hidden=!list;if(b)b.setAttribute('aria-pressed',list)}
function spin(on){turn=on;C.viewer?.spin?.(on);el.querySelector('[data-do=turn]')?.setAttribute('aria-pressed',on)}
/* mods are parts that were swapped. Paint is told apart: one line for each color, with the parts that wear it */
function modsHtml(){const all=C.mods(),e=C.esc;if(!all.length)return '';const l=all.filter(m=>m.swapped),pt=all.filter(m=>!m.swapped&&m.colors.length),by=new Map;
 for(const m of pt)for(const c of m.colors){const k=c.text+c.hex,x=by.get(k)||{...c,on:new Set};x.on.add(m.name);by.set(k,x)}const n=(k,a)=>k+' '+a+(k===1?'':'s'),names=s=>{const a=[...s];return a.slice(0,3).join(', ')+(a.length>3?' and '+(a.length-3)+' more':'')};
 const head=[l.length?n(l.length,'mod'):'',pt.length?n(pt.length,'part')+' painted':''].filter(Boolean).join(', '),paint=[...by.values()].sort((a,b)=>b.on.size-a.on.size).map(c=>`<li><div class="c" style="margin:0;color:var(--ink)"><span class="sw${c.finish==='chrome'?' chr':''}" style="--c:${e(c.hex)}"></span>${e(c.text)}</div><span>${e(names(c.on))}</span></li>`).join('');
 return `<aside class="sr-mods" aria-label="Mods and paint on this bike" tabindex="0"><div><h2>${head}</h2><ul>${l.map(m=>{const c=[...new Map(m.colors.map(x=>[x.hex+x.finish,x])).values()];return `<li><b>${e(m.name)}</b>${m.swapped?`<span>${e(m.part)}${m.brand&&!m.part.toLowerCase().includes(m.brand.toLowerCase())?', '+e(m.brand):''}</span>`:''}${c.slice(0,2).map(x=>`<div class="c"><span class="sw${x.finish==='chrome'?' chr':''}" style="--c:${e(x.hex)}"></span>${e(x.text)}</div>`).join('')}</li>`}).join('')}${paint}</ul></div></aside>`}
function draw(){const b=C.bike,e=C.esc,I=C.icon,m=modsHtml();
 el.innerHTML=`<header class="sr-head"><p>${e(b.brand)}</p><h1 tabindex="-1">${e(b.name)}</h1></header>
 <button class="ib solid sr-x" data-do="close" aria-label="Leave the showroom" title="Leave the showroom">${I('close')}</button>${m}
 <div class="sr-bar"><div class="sr-sets" role="group" aria-label="Background">${C.sets.map(s=>`<button data-set="${s.id}" aria-label="${e(s.name)}" title="${e(s.name)}"><i style="--c:${s.dot||'#7a3416'}"></i></button>`).join('')}</div>
 ${m?`<button class="btn q" data-do="list" aria-label="Mods" title="Mods">${I('list')}<span>Mods</span></button>`:''}<button class="btn q" data-do="turn" aria-label="Turn" title="Turn">${I('turn')}<span>Turn</span></button><button class="btn q sr-eye" data-do="bare" aria-label="Hide the controls" title="Hide the controls">${I('eye')}</button>
 <button class="lk-go cam" data-do="photo">${I('camera')}Take picture</button></div>`;backdrop();side();spin(turn)}

/* ---- take a picture: choose its shape, then save or send it ---- */
/* someone who zoomed in wants that close-up. Everyone else gets the whole bike, filling the shape they chose */
const far=()=>{const v=C?.viewer?._;return v?.camera&&v.controls?v.camera.position.distanceTo(v.controls.target):0};
async function shot(){const mine=++gen,[,,w,h]=SHAPES.find(s=>s[0]===shape),img=box.querySelector('img'),say=box.querySelector('.sr-say');say.hidden=false;say.textContent='Taking the picture.';
 for(const b of box.querySelectorAll('[data-shape]'))b.setAttribute('aria-pressed',b.dataset.shape===shape);
 try{const p=await C.picture({w,h,set,fill:!(far0&&far()<far0*.8)});if(mine!==gen||!box)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(p);box.blob=p;img.src=url;img.hidden=false;
  say.textContent='Hold the picture to save it.';say.hidden=!!C.caps.save;for(const b of box.querySelectorAll('.sr-out .btn[disabled]'))b.disabled=false}
 catch(e){console.error('picture',e);if(mine===gen&&box)say.textContent='The picture could not be made. Try again.'}}
function photo(){if(box)return;const was=turn;let ready=false;spin(false);box=document.createElement('dialog');box.className='sr-shot';box.setAttribute('aria-label','Your picture');
 box.innerHTML=`<div><img alt="Your bike in the showroom" hidden><p class="sr-say dim" role="status" style="text-align:center;margin-top:10px"></p><div class="seg" role="group" aria-label="Picture shape">${SHAPES.map(([k,l])=>`<button class="btn" data-shape="${k}">${l}</button>`).join('')}</div>
 <div class="row sr-out">${C.caps.save?'<button class="lk-go" data-do="save" disabled>Save picture</button>':''}${C.caps.share==='sheet'?'<button class="btn" data-do="share" disabled>Share</button>':''}<button class="btn" data-do="done">Done</button></div></div>`;
 const name=C.bikeId+'-showroom';
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===box)return void(ready&&box.close());if(!b)return;e.stopPropagation();
  if(b.dataset.shape){shape=b.dataset.shape;shot()}else if(b.dataset.do==='save'){const say=box.querySelector('.sr-say'),me=box;b.disabled=true;Promise.resolve(C.save(name+'-'+shape+'.jpg',box.blob)).then(r=>{if(box!==me)return;b.disabled=false;say.hidden=false;say.textContent=r?.ok?'Picture saved. '+(r.how==='download'?'Look in your downloads.':r.message||''):r?.code==='declined'?'Not saved.':(r?.message||'It didn\'t save.')+' You can also hold the picture to save it.'})}else if(b.dataset.do==='share')C.shareImage(box.blob);else if(b.dataset.do==='done')box.close()});
 box.addEventListener('close',()=>{gen++;box?.remove();box=null;if(url)URL.revokeObjectURL(url);url='';if(el){spin(was);el.querySelector('[data-do=photo]')?.focus()}});
 document.body.append(box);box.showModal?box.showModal():box.setAttribute('open','');/* the second tap of a double tap comes in late when the picture keeps the page busy */shot().catch(()=>{}).then(()=>setTimeout(()=>{ready=true},400))}

window.Screens.showroom={
 async open(e,ctx){C=ctx;el=e;el.classList.add('sr-ui','full');const s=ctx.store.get('bike.show',{})||{};set=s.set||ctx.look?.scene?.()||'';list=s.list!==false;turn=!calm();el.textContent='';
  const keep=()=>ctx.store.set('bike.show',{set,list});
  const click=v=>{const b=v.target.closest('button');if(!b)return;const d=b.dataset;
   if(d.set){set=d.set;backdrop();keep()}
   else if(d.do==='close')ctx.go('build');
   else if(d.do==='list'){list=!list;side();keep()}
   else if(d.do==='turn')spin(!turn);
   else if(d.do==='bare'){const on=el.classList.toggle('sr-bare');b.setAttribute('aria-label',on?'Show the controls':'Hide the controls');b.title=on?'Show the controls':'Hide the controls';side()}
   else if(d.do==='photo')C.viewer?photo():ctx.toast('The bike is still loading.')};
  el.addEventListener('click',click);const me=el;off=()=>{};
  /* the controls are there at once. The picture button waits for the bike */
  if(!ctx.viewer){draw();const b=el.querySelector('[data-do=photo]');b.disabled=true}
  const ok=await ctx.ready();if(el!==me)return;
  if(!ok){el.innerHTML=`<button class="ib solid sr-x" data-do="close" aria-label="Leave the showroom">${ctx.icon('close')}</button>`;return}
  const v=ctx.viewer,old=v.onSpinStop;v.onSpinStop=()=>{old?.();turn=false;el?.querySelector('[data-do=turn]')?.setAttribute('aria-pressed','false')};off=()=>{v.onSpinStop=old};
  document.body.classList.toggle('sr-room',!!(v.room&&v.showroom));v.select?.(null);if(v.showroom){v.showroom(true,{turn,room:C.useSet(set).id});C.aim?.()}else v.view?.('three',true);draw();far0=0;setTimeout(()=>{if(el===me)far0=far()},2200)},
 close(){off?.();box?.close?.();C?.viewer?.spin?.(false);document.body.classList.remove('sr-side','sr-room');gen++;el=null}};
})();

;(window.BYB_PARTS=window.BYB_PARTS||{})["ui/showroom.js"]="ed92f88542d5";
