/* RIP VOLTS: THE SHARED PIECES (window.Look). Load after core.js is not needed: it only touches the 3D when you hand it a viewer.
   Words always go in as text, never as HTML. Every piece returns a plain element you put where you want. CSS: ui/look.css. How screens use them: DESIGN5.md
   Look.h(tag,{props},...kids)  Look.icon(name)
   Look.scene() -> "sunset"|"night"     Look.scene("night") switches and remembers; window hears "lk-scene"
   Look.sceneButton()                   the one-tap switch, keeps itself right
   Look.tabs({on(id)})                  the bar; el.now("bike"|"feed"|"map"|"me"), el.solid(true)
   Look.rail([{id,icon,label}],on)      Look.head({title,back,right:[{icon,label,on}]})   Look.logo(on)
   Look.words({label,items:[{id,name,dot}],value,on})      Look.areas({label,items:[{id,name,pic}],value,on})
   Look.colors({label,list,value,on})   Look.PAINTS   list: [{id,name,hex,finish}]; value: id or {hex,finish}
   Look.parts({label,items:[{id,name,sub,pic,state,tag}],value,on,load})   state: ""|"wait"|"gone"|"stop". load(id)->Promise<url> is asked for a tile only when it comes near the screen
        the three strips have el.pick(value) to move the mark without drawing again
   Look.sheet({title,body,on close}) -> dialog      Look.plus({on(id), can(id)})   the + menu
   Look.sparks(element|{x,y})           when a part goes on
   Look.pics(viewer,{resolve,catalog})  pictures of parts from the 3D: .get(slot,variantId) -> Promise<url|"">  .stop()  .wake()
   Look.CAM, Look.aim(viewer,"home"|"build"|"wide")   the best angle for the scene that is on; call it after viewer.view("hero",true)
   Look.AREAS, Look.pieces(areaId,catalog)  what can be painted or swapped, in the words of BikeCore.paint                                    */
(function(){
'use strict';
const W=window,D=document,R=D.documentElement,NS='http://www.w3.org/2000/svg';
const calm=()=>W.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
/* icons that index.html doesn't have yet are drawn here, on the same 24 grid */
const OWN={bike:'<circle cx="5" cy="16.500" r="3.500"/><circle cx="19" cy="16.500" r="3.500"/><path d="M5 16.500l4-6h6l-3 6H9.500M15 10.500l-1.500-4h3M15 10.500l4 6M4 9h5"/>',
feed:'<rect x="3.500" y="4" width="17" height="16" rx="3"/><path d="m10 9 5 3-5 3z"/>',plus:'<path d="M12 5v14M5 12h14"/>',map:'<path d="M12 21c4.500-5 6.500-8.200 6.500-11.200a6.500 6.500 0 0 0-13 0C5.500 12.800 7.500 16 12 21z"/><circle cx="12" cy="9.800" r="2.300"/>',
me:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.6-4 3.500-6 7.500-6s6.900 2 7.500 6"/>',paint:'<path d="M12 3.500c3.400 4 5.500 7 5.500 10a5.500 5.500 0 0 1-11 0c0-3 2.100-6 5.500-10zM9.500 14a2.600 2.600 0 0 0 2.500 2.500"/>',
parts:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2.200"/><path d="M12 3.500v6.300M12 14.200v6.300M3.500 12h6.300M14.200 12h6.300"/>',inside:'<path d="m12 3 8 4-8 4-8-4zM4 12l8 4 8-4M4 17l8 4 8-4"/>',
gears:'<circle cx="12" cy="12" r="6.200"/><circle cx="12" cy="12" r="2"/><path d="M12 2.800v3M12 18.200v3M2.800 12h3M18.200 12h3M5.500 5.500l2.100 2.100M16.400 16.400l2.100 2.100M18.500 5.500l-2.100 2.100M7.600 16.400l-2.100 2.100"/>',
camera:'<path d="M4 8h3.500L9 5.500h6L16.500 8H20a1 1 0 0 1 1 1v9.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.200" r="3.600"/>',video:'<rect x="3" y="6.500" width="12.500" height="11" rx="2"/><path d="m15.500 11 5.500-3v8l-5.500-3z"/>',
pair:'<rect x="3.500" y="5" width="17" height="14" rx="2"/><path d="M12 3v18M7 10l-1.500 2L7 14M17 10l1.500 2L17 14"/>',image:'<rect x="3.500" y="4.500" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.500"/><path d="m4 17 5-4 3.500 2.500L16 12l4.500 4"/>',
ride:'<path d="M5.500 21V4M5.500 4.500h12l-2.500 4 2.500 4h-12"/>',share:'<path d="M12 14.500v-11M8 7l4-3.500L16 7M6.500 11H5v9.500h14V11h-1.500"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2.200M12 18.800V21M3 12h2.200M18.800 12H21M5.600 5.600l1.600 1.600M16.800 16.800l1.600 1.600M18.400 5.600l-1.600 1.600M7.200 16.800l-1.600 1.600"/>',
moon:'<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',back:'<path d="m14.500 5.500-6.500 6.500 6.500 6.500"/>',undo:'<path d="M8.500 5 4 9.500 8.500 14M4 9.500h10a5 5 0 0 1 0 10h-3"/>',redo:'<path d="M15.500 5 20 9.500 15.500 14M20 9.500H10a5 5 0 0 0 0 10h3"/>',check:'<path d="m4.500 12.500 5 5 10-11"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',search:'<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5"/>',list:'<path d="M6 3.500h12v17l-3-1.800-3 1.800-3-1.800-3 1.800zM9 8h6M9 11.500h6M9 15h3.500"/>'};
function icon(n){const s=D.createElementNS(NS,'svg');s.setAttribute('class','lk-ic');s.setAttribute('aria-hidden','true');s.setAttribute('viewBox','0 0 24 24');if(OWN[n])s.innerHTML=OWN[n];else{const u=D.createElementNS(NS,'use');u.setAttribute('href','#i-'+n);s.append(u)}return s}
function h(tag,p,...kids){const e=D.createElement(tag);if(tag==='button')e.type='button';for(const k in p||{}){const v=p[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k==='css')for(const c in v)e.style.setProperty(c,v[c]);else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':String(v))}e.append(...kids.flat(3).filter(x=>x!=null&&x!==false&&x!==''));return e}

/* ---------- the two scenes ---------- */
const KEY='rv.scene',keep={get(){try{return localStorage.getItem(KEY)}catch{return null}},set(v){try{localStorage.setItem(KEY,v)}catch{}}};
function scene(v){if(v==='sunset'||v==='night'){keep.set(v);if(R.dataset.scene!==v){R.dataset.scene=v;D.querySelector('meta[name=theme-color]')?.setAttribute('content',v==='night'?'#08080a':'#140b08');W.dispatchEvent(new CustomEvent('lk-scene',{detail:v}))}}return R.dataset.scene==='night'?'night':'sunset'}
if(!R.dataset.scene){const k=keep.get(),t=new Date().getHours();R.dataset.scene=k==='night'||k==='sunset'?k:t>=18||t<6?'night':'sunset'}
function sceneButton(){const b=h('button',{class:'lk-x',onclick(){scene(scene()==='night'?'sunset':'night')}}),face=()=>{const n=scene()==='night';b.replaceChildren(icon(n?'sun':'moon'));b.setAttribute('aria-label',n?'Switch to Sunset':'Switch to Night ride');b.title=n?'Sunset':'Night ride'};face();const f=()=>b.isConnected||!b.was?face():W.removeEventListener('lk-scene',f);W.addEventListener('lk-scene',()=>face());return b}

/* ---------- bar, rail, top line ---------- */
const TABS=[['bike','Bike'],['feed','Feed'],['plus',''],['map','Map'],['me','Me']];
const logo=on=>h('button',{class:'lk-logo','aria-label':'Rip Volts, my bike',onclick:on},h('img',{src:'ui/logo/mark.svg',alt:'',width:30,height:30}));
function tabs({on}){const el=h('nav',{class:'lk-tabs','aria-label':'Places'},logo(()=>on('bike')),TABS.map(([id,l])=>id==='plus'?h('button',{class:'plus','aria-label':'Add','data-tab':id,onclick:()=>on(id)},h('i',null,icon('plus'))):h('button',{'data-tab':id,onclick:()=>on(id)},icon(id),h('span',null,l))));
 el.now=id=>{for(const b of el.querySelectorAll('[data-tab]'))b.dataset.tab===id?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')};el.solid=v=>el.classList.toggle('solid',!!v);return el}
const rail=(l,on)=>h('div',{class:'lk-rail',role:'group','aria-label':'Change my bike'},l.map(x=>h('button',{'data-id':x.id,onclick:()=>on(x.id)},icon(x.icon),h('span',null,x.label))));
const xb=x=>h('button',{class:'lk-x '+(x.class||''),'aria-label':x.label,title:x.label,id:x.id,disabled:x.off,onclick:x.on},icon(x.icon));
const head=({title,back,right=[],level=1})=>h('header',{class:'lk-head'},back&&xb({icon:'back',label:'Back',on:back}),typeof title==='string'?h('h'+level,{class:'lk-t lk-shade',tabindex:-1},title):title,right.map(x=>x instanceof Node?x:xb(x)));

/* ---------- strips ---------- */
const same=(a,b)=>a===b||!!a&&!!b&&typeof a==='object'&&typeof b==='object'&&String(a.hex).toLowerCase()===String(b.hex).toLowerCase()&&a.finish===b.finish;
function strip(cls,label,btns,val,value,on){const el=h('div',{class:'lk-strip '+cls,role:'group','aria-label':label},btns);
 el.pick=(v,see)=>{let hit=null;btns.forEach((b,i)=>{const y=val(i,v);b.setAttribute('aria-pressed',y);if(y)hit=b});if(hit&&see!==false)show(el,hit)};el.pick(value,false);
 el.addEventListener('click',e=>{const b=e.target.closest('button'),i=btns.indexOf(b);if(i<0)return;show(el,b);on(i,b)});
 el.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,i=btns.indexOf(D.activeElement);if(!d||i<0)return;e.preventDefault();btns[Math.max(0,Math.min(btns.length-1,i+d))].focus()});
 requestAnimationFrame(()=>{const p=btns.find(b=>b.getAttribute('aria-pressed')==='true');if(p&&el.scrollWidth>el.clientWidth)el.scrollLeft=p.offsetLeft-el.offsetLeft-(el.clientWidth-p.offsetWidth)/2});return el}
function show(el,b){if(el.scrollWidth<=el.clientWidth)return;const r=b.getBoundingClientRect(),q=el.getBoundingClientRect();if(r.left<q.left+30||r.right>q.right-30)el.scrollBy({left:r.left+r.width/2-q.left-q.width/2,behavior:calm()?'auto':'smooth'})}
const words=({label,items,value,on})=>strip('lk-words',label,items.map(x=>h('button',{class:x.dot?'lk-chg':null},x.name)),(i,v)=>items[i].id===v,value,i=>on(items[i].id));
const areas=({label='Part of the bike',items,value,on})=>strip('lk-areas',label,items.map(x=>{const i=h('i',null,x.pic?h('img',{src:x.pic,alt:''}):icon(x.icon||'parts'));const b=h('button',{'data-id':x.id},i,h('span',null,x.name));b.pic=u=>u&&i.replaceChildren(h('img',{src:u,alt:''}));return b}),(i,v)=>items[i].id===v,value,i=>on(items[i].id));
const ball=(hex,finish)=>h('span',{class:'lk-ball '+(finish||'gloss')+(finish==='chrome'&&!/^#(d9dbde|ffffff)$/i.test(hex)?' tint':''),css:{'--c':/^#[0-9a-f]{6}$/i.test(hex)?hex:'#888888'}});
const PAINTS=[['Chrome','#d9dbde','chrome'],['Cherry','#74061a','metallic'],['Black','#141416','gloss'],['White','#f2f2f0','gloss'],['Red','#c4161c','gloss'],['Orange','#e2560f','gloss'],['Gold','#b08a35','metallic'],['Yellow','#f2c012','gloss'],['Lime','#6fc21d','gloss'],['Green','#0f4a2c','metallic'],['Teal','#0b6a70','metallic'],['Blue','#1238b4','gloss'],['Candy blue','#0b4fd0','candy'],['Purple','#4a1c86','metallic'],['Pink','#d81f78','candy'],['Gunmetal','#3b3f45','metallic'],['Silver','#a7abb0','metallic'],['Raw','#9b9d9f','raw'],['Matte black','#17171a','matte']].map(([name,hex,finish])=>({id:name.toLowerCase().replace(/ /g,'-'),name,hex,finish}));
function colors({label='Color',list=PAINTS,value,on,more}){const L=more?[...list,{id:'more',name:'More',hex:'#3a3a3a',finish:'more'}]:list;
 return strip('lk-colors',label,L.map(c=>h('button',null,c.id==='more'?h('span',{class:'lk-ball',css:{background:'conic-gradient(#e33,#ec3,#3c5,#3cd,#36e,#c3c,#e33)'}}):ball(c.hex,c.finish==='raw'?'satin':c.finish),h('span',null,c.name))),(i,v)=>L[i].id===v||same(L[i],v),value,i=>L[i].id==='more'?more():on(L[i]))}
function parts({label,items,value,on,load}){const B=items.map(x=>{const i=h('i',null,x.pic?h('img',{src:x.pic,alt:'',loading:'lazy',decoding:'async'}):icon('parts'),x.tag&&h('em',{class:'lk-tag'+(x.state==='stop'?' stop':'')},x.tag));
  const b=h('button',{class:'lk-part '+(x.state||'')+(load&&!x.pic?' wait':''),'data-id':x.id},i,h('strong',null,x.name),x.sub&&h('small',null,x.sub));b.pic=u=>{b.classList.remove('wait');if(u)i.querySelector('.lk-ic,img')?.replaceWith(h('img',{src:u,alt:'',class:'lk-fade'}))};return b});
 const el=strip('lk-parts',label,B,(i,v)=>items[i].id===v,value,(i,b)=>on(items[i],b));
 if(load){const ask=b=>{const x=items[B.indexOf(b)];Promise.resolve(load(x.id,x)).then(u=>b.pic(u),()=>b.pic(''))};if(W.IntersectionObserver){const o=new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){o.unobserve(e.target);ask(e.target)}},{rootMargin:'120px 160px'});B.forEach((b,i)=>items[i].pic||o.observe(b))}else B.forEach((b,i)=>items[i].pic||ask(b))}
 return el}

/* ---------- sheet and the + menu ---------- */
function sheet({title,body,close}){const d=h('dialog',{class:'lk-sheet','aria-label':title},h('div',null,h('div',{class:'lk-top'},h('h2',{class:'lk-t lk-h2'},title),h('button',{class:'lk-x','aria-label':'Close',onclick:()=>d.close()},icon('close'))),body));
 d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{d.remove();close?.()});D.body.append(d);d.showModal?d.showModal():d.setAttribute('open','');return d}
const PLUS=[['video','Video','video','red'],['photo','Photo','image'],['pair','Before / after','pair'],['match','Match my bike','camera'],['ride','Plan a ride','ride'],['bike','Add a bike','bike']];
/* can(id) -> true, or a short reason. A reason greys the button out and is written under the six */
function plus({on,can}){const why=new Set,b=PLUS.map(([id,l,ic,c])=>{const ok=can?can(id):true;if(ok!==true)why.add(String(ok||'Not here yet.'));return h('button',{class:c||'',disabled:ok!==true,onclick(){d.close();on(id)}},icon(ic),h('span',null,l))});const d=sheet({title:'Add',body:[h('div',{class:'lk-six'},b),[...why].map(t=>h('p',{class:'lk-small',css:{'margin-top':'12px'}},t))]});return d}

/* ---------- sparks ---------- */
function sparks(at){if(calm()||!D.body.animate||!at)return;const r=at.getBoundingClientRect?.(),x=r?r.left+r.width/2:at.x,y=r?r.top+r.height/2:at.y,f=h('span',{class:'lk-sparks','aria-hidden':'true',css:{left:x+'px',top:y+'px'}});D.body.append(f);let n=0;
 for(let i=0;i<22;i++){const a=-Math.PI*(.08+.62*Math.random()),v=70+170*Math.random(),t=300+360*Math.random(),dx=Math.cos(a)*v,dy=Math.sin(a)*v,e=h('i',{css:{'--l':(7+15*Math.random()).toFixed(0)+'px'}});f.append(e);
  const g=k=>{const X=dx*k,Y=dy*k+210*k*k,A=Math.atan2(dy+420*k,dx);return{transform:`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) rotate(${A.toFixed(2)}rad)`,opacity:k<.7?1:Math.max(0,(1-k)/.3)}};n++;e.animate([0,.2,.4,.6,.8,1].map(g),{duration:t,easing:'linear',fill:'forwards'}).onfinish=()=>--n||f.remove()}}

/* ---------- pictures of parts, taken from the 3D one at a time while nothing moves ----------
   resolve(slot,variantId) -> the full state with that one part on, in its own colors (the page's own resolve() on a copy of the build)
   now() -> the full state that belongs on the screen. quiet() -> false while the bike spins, is taken apart, or a finger is down. W/PART_PICS[bikeId+"/"+slot+"/"+id] = address wins, if pictures were made ahead */
function pics(viewer,{resolve,now,quiet,bikeId='',size=[256,240]}){const done=new Map,Q=[];let T=0,off=false,hold=0;
 const key=(s,i)=>s+'|'+i;const wake=(ms=60)=>{clearTimeout(T);if(!off&&Q.length)T=setTimeout(step,ms)};
 const touch=()=>{hold=Date.now()};for(const e of['pointerdown','wheel','touchmove'])addEventListener(e,touch,{passive:true,capture:true});
 function step(){if(off||!Q.length)return;if(D.hidden||Date.now()-hold<450||quiet&&!quiet())return wake(300);const j=Q.shift(),t0=performance.now();let u='';
  const{camera:c,controls:o}=viewer._||{};if(c&&o){const p=c.position.clone(),t=o.target.clone(),f=c.fov;try{viewer.set(resolve(j.s,j.i));viewer.settle?.();viewer.isolate(j.s);viewer.focus(j.s,true);u=viewer.snapshot(size[0],size[1],{fine:false})}catch(e){console.warn('part picture',j.s,j.i,e)}
   try{viewer.isolate(null);viewer.set(now());viewer.settle?.()}catch(e){console.warn('part picture, back',e)}c.fov=f;c.position.copy(p);o.target.copy(t);c.updateProjectionMatrix();o.update()}
  u=/^data:image\//.test(u)?u:'';j.ok(u);wake(Math.max(50,(performance.now()-t0)*2))}
 return{get(s,i){const k=key(s,i),m=W.PART_PICS?.[bikeId+'/'+s+'/'+i];if(m)return Promise.resolve(m);if(!done.has(k))done.set(k,new Promise(ok=>Q.push({s,i,ok})));wake();return done.get(k)},forget(){done.clear();Q.length=0},wake,stop(){off=true;clearTimeout(T);Q.splice(0).forEach(j=>j.ok(''));for(const e of['pointerdown','wheel','touchmove'])removeEventListener(e,touch,{capture:true})}}}

/* ---------- the angle each scene looks best from: [degrees round the bike (0 right side, 90 front), tilt]. The backgrounds in ui/bg are made with these ---------- */
const CAM={sunset:{home:[42,3],build:[30,6],wide:[38,4]},night:{home:[55,3],build:[55,6],wide:[55,4]}};
/* turn the live camera to one of them, at the distance the engine picked. Call after viewer.view(...) */
function aim(viewer,where='home',now=scene()){const{camera:c,controls:o}=viewer?._||{},[a,t]=CAM[now][where]||CAM[now].home;if(!c||!o)return false;const d=c.position.distanceTo(o.target),y=a*Math.PI/180,z=t*Math.PI/180;c.position.set(o.target.x+Math.sin(y)*Math.cos(z)*d,o.target.y+Math.sin(z)*d,o.target.z+Math.cos(y)*Math.cos(z)*d);o.update();return true}

/* ---------- what can be changed, area by area ----------
   [piece name, paint target for viewer.paint / BikeCore.paintFine ("" = no paint), slot whose parts are shown] */
const AREAS=[
{id:'frame',name:'Frame',face:'frame',pieces:[['Frame','frame.frame','frame'],['Swingarm','swingarm.arm','swingarm'],['Subframe','subframe.subframe','subframe'],['Shock','spring','shock'],['Pegs','pegs','pegs'],['Skid plate','skidPlate','skidPlate'],['Kickstand','kickstand','kickstand'],['Bolts',['bolts:frame','bolts:swingarm','bolts:subframe','bolts:fasteners','bolts:pegs'],'fasteners']]},
{id:'wheels',name:'Wheels',face:'frontRim',pieces:[['Rims','rims','frontRim'],['Lip','lips','frontRim'],['Spokes','spokes','frontSpokes'],['Hubs','hubs','frontHub'],['Tires','','frontTire'],['Discs','discs','frontDisc'],['Calipers','calipers','frontCaliper'],['Sprocket','sprockets','rearSprocket'],['Chain','chain','chain'],['Nipples','nipples','frontSpokes'],['Bolts',['bolts:frontDisc','bolts:rearDisc','bolts:frontCaliper','bolts:rearCaliper','bolts:rearSprocket','axles'],'frontAxle']]},
{id:'seat',name:'Seat',face:'seat',pieces:[['Stripes','stripes','seat'],['Cover','seat.top','seat'],['Sides','seat.sides','seat'],['Stitching','seat.thread','seat']]},
{id:'front',name:'Front',face:'handlebar',pieces:[['Bars','handlebar.bar','handlebar'],['Grips','grips','grips'],['Fork','forkTubes','fork'],['Fork caps','forkCaps','fork'],['Clamps','clamps','tripleClamps'],['Risers','risers','risers'],['Levers','levers','leverL'],['Light','headlight','headlight'],['Plate','numberPlate','numberPlate'],['Fender','frontFender','frontFender'],['Display','display','display'],['Guards','handguards','handguards'],['Bolts',['bolts:handlebar','bolts:tripleClamps','bolts:risers','bolts:fork','bolts:headlight'],'fork']]},
{id:'body',name:'Body',face:'sideShrouds',pieces:[['Side panels','sideShrouds','sideShrouds'],['Rear panels','sidePanels','sidePanels'],['Tail','tail','tail'],['Rear fender','rearFender','rearFender'],['Tail light','taillight','taillight'],['Graphics','graphics','graphics'],['Bolts',['bolts:sideShrouds','bolts:sidePanels','bolts:tail','bolts:rearFender'],'sideShrouds']]},
{id:'power',name:'Power',face:'motor',pieces:[['Motor','motor','motor'],['Cover','motorCover','motorCover'],['Battery','battery','battery'],['Battery cover','batteryTray','batteryTray'],['Controller','controller','controller'],['Drive','primaryDrive','primaryDrive'],['Wiring','wiring','wiring'],['Bolts',['bolts:motor','bolts:motorCover','bolts:controller'],'motorCover']]},
{id:'bolts',name:'Bolts',face:'fasteners',pieces:[['Every bolt','bolts','fasteners'],['Front','bolts:front','fasteners'],['Rear','bolts:rear','fasteners']]}];
/* only what this bike has. -> [{id,name,target,slot,parts:number of other choices}] */
function pieces(area,catalog){const A=AREAS.find(a=>a.id===area),C=catalog?.slots||{},real=v=>v&&v.id!=='none'&&v.family!=='none';if(!A)return[];
 return A.pieces.map(([name,t,slot])=>({id:name.toLowerCase().replace(/ /g,'-'),name,target:t,slot,parts:(C[slot]?.variants||[]).filter(v=>real(v)&&v.fit!=='stock').length})).filter(p=>p.target==='stripes'?!!C.seat:p.target&&W.BikeCore?.bitsOf?W.BikeCore.bitsOf(catalog,p.target).length>0:!!C[p.slot]?.variants?.some(real))}

W.Look={h,icon,scene,sceneButton,tabs,logo,rail,head,words,areas,colors,ball,PAINTS,parts,sheet,plus,sparks,pics,CAM,aim,AREAS,pieces,calm};
})();

;(window.BYB_PARTS=window.BYB_PARTS||{})["ui/look.js"]="ed92f88542d5";
