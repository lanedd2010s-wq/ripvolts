/* RIP VOLTS, THE FEED: full-screen posts, one at a time, swiped up and down  (window.HubFeed = {view(v,args,K), profile(v,K,person,mine), find(v,K), grid(v,K,args)})
   ui/hub.js owns the Hub: its views, dialogs, reports, blocks and every call to Community. This file only draws the feed and hands
   everything else back through K, the kit hub.js gives it. How the two fit together is in FEED5.md. Shared pieces and colors: ui/look.js (window.Look) and ui/look.css.
   - Words people wrote go in as text nodes (K.h never takes HTML). Pictures and videos go through K.srcOf, which lets only safe addresses by.
   - Nothing is made up: no sample posts, no invented counts. A number shows only when the database sent one.
   - Only the slide on screen moves. Three <video> elements are made once and used again for every post, because phones run out of them.
   args: {kind:"new"|"following"|"near"|"bike"|"groups"|"group"|"person"|"post", userId, groupId, bikeId, postId, reel:true (a back arrow instead of tabs), fresh:true (don't go back to the last post seen),
          items, cursor, start (post id)}   */
(function(){
'use strict';
const W=window,D=document;
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const TABS=[['new','For you'],['following','Following'],['near','Near me']];
const COLS=3,ROWS=4,PER=COLS*ROWS,PAIR='[Before/after]'; // the sheets of a turning build, and the last line of a before and after post
let sound=false,POOL=null,last=null,resume=false,hinted=false;

/* ---------- the three videos ---------- */
function pool(){if(POOL)return POOL;POOL=[0,1,2].map(()=>{const x=D.createElement('video'),s={x,c:null,src:''};
  x.playsInline=x.muted=x.defaultMuted=x.loop=true;x.setAttribute('playsinline','');x.setAttribute('muted','');x.preload='none';x.disablePictureInPicture=true;try{x.disableRemotePlayback=true}catch{}x.tabIndex=-1;x.className='ff-vid';
  for(const e of['playing','pause','waiting','timeupdate','loadeddata','loadedmetadata','error'])x.addEventListener(e,()=>s.c?.on?.(e,x));return s});return POOL}
function empty(s){const x=s.x;s.c&&(s.c.slot=null);s.c=null;x.pause();if(s.src){s.src='';x.removeAttribute('src');x.load()}x.classList.remove('on');x.remove()}
const freeAll=()=>POOL?.forEach(empty);

const isPair=(p,K)=>K.clean(p.text).trimEnd().endsWith(PAIR)&&p.media?.length===2&&p.media.every(m=>m.kind==='photo');
const kindOf=(p,K)=>{const l=(p.media||[]).slice(0,6);return !l.length?'words':K.isSpin(p)?'spin':isPair(p,K)?'pair':l.some(m=>m.kind==='video')?'video':'photos'};
const caption=(p,K)=>{const t=K.postText(p);return t.endsWith(PAIR)?t.slice(0,-PAIR.length).trim():t};
const fill=(e,...l)=>e.replaceChildren(...l.flat().filter(Boolean));
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const short=(n,K)=>{n=Math.max(0,Math.round(+n||0));return n<1e4?K.num(n):n<1e6?(n/1e3).toFixed(n<1e5?1:0).replace(/\.0$/,'')+'K':(n/1e6).toFixed(1).replace(/\.0$/,'')+'M'};

/* Add someone: one tap, from a video, the search or their profile. A private rider is asked first, and the button says so. Tap again to take it back */
function addButton(K,u,told,o={}){const S=K.S,F=S.follows||=new Map,A=S.added||=new Set;let st=F.get(u.id)||'';const b=K.h('button',{type:'button',class:'ff-add '+(o.class||'')});
 const face=()=>{b.dataset.st=st;b.replaceChildren(K.icon(st==='ok'?'check':st==='asked'?'clock':'plus'),K.h('span',null,st==='ok'?'Following':st==='asked'?'Asked':'Follow'));b.setAttribute('aria-label',(st==='ok'?'Following, take back: ':st==='asked'?'Asked, take back: ':'Follow ')+K.nameOf(u))};face();
 b.onclick=async()=>{if(b.getAttribute('aria-disabled')==='true')return;if(K.guest()){K.toast(K.clean(S.info.why)||'Join the Hub to follow riders.');return}const was=st,on=!st;st=on?(u.private?'asked':'ok'):'';face();if(on)sparks(b,K);b.setAttribute('aria-disabled','true');const r=await K.call('follow',u.id,on);b.removeAttribute('aria-disabled');if(!K.S)return;
  if(!r.ok){st=was;face();if(!K.gone(r))K.toast(K.clean(r.message)||'That didn\u2019t go through.');return}st=on?r.data?.state||'ok':'';F.set(u.id,st);on?A.add(u.id):A.delete(u.id);face();if(r.message)K.toast(K.clean(r.message));K.say(on?'Following.':'Not following anymore.');told?.(st,was)};return b}
const sparks=(el,K,x,y)=>W.Look?.sparks?.(x==null?el:{x,y});
const link=(K,what,id)=>(K.S.ctx.site||location.origin+location.pathname)+'#hub/'+what+'/'+encodeURIComponent(id);
async function shareLink(K,what,id,title){const url=link(K,what,id);try{if(navigator.share){await navigator.share({title,url});return}}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);K.toast('Link copied. It opens for riders who joined the Hub.')}catch{K.toast('This browser won\u2019t copy the link.')}}

function view(v,a,K){
 if(!D.getElementById('ff-css'))D.head.append(K.h('style',{id:'ff-css'},CSS));
 const{h,icon,ib,btn}=K,S=()=>K.S,me=S().me||{},calm=K.calm(),lean=K.saver(),reel=!!a.reel;
 const again=!reel&&resume&&!a.kind&&!a.fresh&&last&&last.uid===(me.id||'')&&Date.now()-last.at<18e5?last:null; // back from the builder: the same post
 let kind=a.kind||again?.kind||'new';a.kind=kind;
 if(!reel)resume=false;const keepers=a.keepers||=again?.keepers||{};for(const k in keepers)if(!again&&(!keepers[k].items?.length||!(Date.now()-keepers[k].at<3e5)))delete keepers[k]; // one list for each tab, so going back and forth loses nothing
 let cells=[],cur=-1,goal=null,H=1,FW=1,wide=false,awake=true,dead=false,run=0,load=null,settleT=0,modsT=0,sheet=null,smooth=false;
 const off=[],hear=(t,e,f,o)=>{t.addEventListener(e,f,o);off.push(()=>t.removeEventListener(e,f,o))};

 /* ---------- the frame around it ---------- */
 const scroll=h('div',{class:'ff-scroll',role:'feed',tabindex:'0','aria-label':'Posts. Use the up and down arrow keys.','aria-busy':'true'}),note=h('p',{class:'ff-note',hidden:true});
 const snd=h('button',{type:'button',class:'ib ff-snd',onclick:()=>setSound(!sound)});
 const tabs=reel?ib('back','Back',K.back,{class:'solid ff-back'}):h('nav',{class:'ff-tabs','aria-label':'Which posts'},TABS.map(([k,l])=>h('button',{type:'button','data-k':k,onclick:()=>k===kind?fresh():pickTab(k)},l)));
 const goHub=n=>K.go(n,S().keep[n]||{},'root');
 const up=ib('go','Post before',()=>step(-1),{class:'solid ff-up'}),down=ib('go','Next post',()=>step(1),{class:'solid ff-down'});
 const root=h('div',{class:'ff'+(reel?' ff-reel':'')},h('h1',{class:'sr',tabindex:'-1'},reel?'Posts':'Feed'),h('div',{class:'ff-stage'},scroll,h('div',{class:'ff-top'},tabs,note),!reel&&ib('search','Search riders',()=>K.go('find',{type:true},'root'),{class:'ff-find'}),!reel&&ib('users','Riders and groups',()=>goHub('find'),{class:'ff-crew'}),snd,h('div',{class:'ff-step'},up,down)));
 v.box.className='ff-host';v.box.append(root);
 if(S().mode==='claude'&&S().info.why&&!S().toldWhy&&S().ctx.store?.get?.('hub.why','')!==S().info.why)root.append(h('div',{class:'ff-why'},h('p',null,K.clean(S().info.why)),btn('OK',e=>{S().toldWhy=true;S().ctx.store?.set?.('hub.why',S().info.why);e.currentTarget.parentNode.remove();scroll.focus()},{class:'text'})));

 const face=()=>{const c=cells[cur],on=c?.kind==='video';snd.hidden=!on;snd.replaceChildren(icon(sound?'sound':'mute'),sound?'':h('span',null,'Tap for sound'));snd.classList.toggle('ff-off',!sound);snd.setAttribute('aria-label',sound?'Turn sound off':'Turn sound on');up.disabled=cur<=0;down.disabled=cur>=count()-1};
 /* sound needs a tap. A tap on this button opens it for all three videos at once, so the next post keeps it */
 function setSound(on){sound=on;const c=cells[cur];for(const s of pool()){s.x.muted=!on;if(on&&IOS&&s.c&&s.c!==c)s.x.load()}if(on&&c?.kind==='video'){c.held=false;play(c,true)}face()}

 /* ---------- one post, one slide ---------- */
 function cell(p){p=K.keep(p);const c={p,kind:kindOf(p,K),el:h('article',{class:'ff-slide','aria-label':label(p)}),slot:null,held:false,built:false,stop:[],subs:null};c.el._c=c;
  K.onPost(v,p,what=>{if(what==='face')c.face?.();else if(what==='gone')drop(c)});return c}
 const label=p=>({video:'Video',photos:'Photos',spin:'3D build',pair:'Before and after',words:'Post'})[kindOf(p,K)]+' by '+K.nameOf(p.author);

 function build(c){if(c.built)return;c.built=true;const p=c.p,by=K.nameOf(p.author),txt=caption(p,K);
  const med=c.med=h('div',{class:'ff-media ff-'+c.kind}),frame=c.frame=h('div',{class:'ff-frame'},med,h('div',{class:'ff-shade','aria-hidden':'true'}));
  MAKE[c.kind](c,med,by);
  /* who, what they said, which bike */
  const who=h('button',{type:'button',class:'ff-who',onclick:()=>K.openPerson(p.author)},K.avatar(p.author),h('strong',{class:'lk-t'},K.nm(p.author?.name))),fol=h('span',{class:'ff-fol'});c.fol=fol;
  const words=txt&&c.kind!=='words'&&h('p',{class:'ff-cap',dir:'auto'},txt),more=words&&h('button',{type:'button',class:'ff-morew',hidden:true,'aria-expanded':'false',onclick:()=>{const on=words.classList.toggle('ff-open');more.textContent=on?'less':'more';more.setAttribute('aria-expanded',String(on))}},'more');c.fit=()=>{if(words&&!words.classList.contains('ff-open'))more.hidden=words.scrollHeight<=words.clientHeight+2};
  const facts=[more,K.ago(p.at),p.area&&K.clean(p.area),p.group&&h('span',null,'in ',K.nm(p.group))].filter(Boolean),line=h('p',{class:'ff-when'},facts.map((x,i)=>[i>(more?1:0)&&' \u00b7 ',x]));
  const state=p.mine&&p.status==='review'?['clock','Only you see this until it has been checked.']:p.mine&&p.status==='hidden'?['eye','Hidden by the person who runs the Hub.']:null;
  c.see=p.bike&&p.author&&p.bike.build!==''&&h('button',{type:'button',class:'lk-chip ff-see',onclick:e=>see(c,e.currentTarget)},icon('build'),h('span',null,p.bike.build?'See this build in 3D':'See this bike in 3D'));
  const bike=p.bike&&h('div',{class:'ff-ride'},c.see,h('button',{type:'button',class:'ff-bike',onclick:()=>K.go('bike',{id:p.bike.id,user:p.author})},h('strong',null,K.nm(p.bike.name)),h('small',null,K.model(p.bike.bikeId))));
  const info=h('div',{class:'ff-info'},state&&h('p',{class:'ff-state'},icon(state[0]),state[1]),h('div',{class:'ff-by'},p.author?who:h('strong',null,'Rider'),fol),words,line,bike);
  /* the buttons by the thumb */
  const act=(ic,l,f,cls='')=>h('button',{type:'button',class:'ff-act '+cls,onclick:f,'aria-label':l,title:l},h('i',null,icon(ic)),h('span'));
  const heart=act('heart','Like',()=>like(c),'ff-like'),talk=act('comment','Comments',()=>openTalk(c)),share=S().mode!=='claude'&&act('share','Share',()=>shareIt(c)),mod=p.bike&&p.author&&act('build','Mods',()=>openMods(c)),dots=act('more','More',()=>openMore(c));
  if(share)share.lastChild.textContent='Share';if(mod)mod.lastChild.textContent='Mods';
  c.face=()=>{heart.lastChild.textContent=short(p.likes,K);heart.setAttribute('aria-pressed',String(!!p.liked));heart.setAttribute('aria-label',(p.liked?'Take back like, ':'Like, ')+K.many(p.likes,'like'));talk.lastChild.textContent=short(p.comments,K);talk.setAttribute('aria-label','Comments, '+K.num(p.comments))};
  c.count=n=>{if(mod){mod.lastChild.textContent=n===1?'1 mod':n?n+' mods':'Stock'}};
  add(frame,[info,h('div',{class:'ff-rail'},heart,talk,share,mod,dots)]);c.el.replaceChildren(frame);c.face();fitMedia(c);c.fit();follow(c);if(c.mods)chips(c);touch(c)}
 const add=(e,l)=>l.forEach(x=>x&&e.append(x));
 function unbuild(c){if(!c.built)return;if(c.slot)empty(c.slot);for(const f of c.stop.splice(0))try{f()}catch{}c.built=false;c.on=c.go=c.halt=c.face=c.med=c.frame=c.fit=c.seek=c.side=c.refit=null;c.el.replaceChildren()}

 /* fills the screen when little is cut off, else the whole picture with its own soft colors behind it */
 function fitMedia(c){if(!c.med)return;const r=c.ratio||(c.p.media?.[0]?.w/c.p.media?.[0]?.h)||0,R=c.frame.clientWidth/(c.frame.clientHeight||1);c.r=r;const cut=r?1-Math.min(r,R)/Math.max(r,R):0;c.full=!!r&&cut<=.2;c.med.classList.toggle('ff-fill',c.full);if(r)c.med.style.setProperty('--ar',r);c.med.style.setProperty('--wide',r>R?1:0);c.refit?.();lift(c)}
 function soft(c,pic){try{const k=D.createElement('canvas'),w=pic.naturalWidth||pic.videoWidth,q=pic.naturalHeight||pic.videoHeight;if(!w||c.med?.querySelector('.ff-soft'))return;k.width=12;k.height=20;k.className='ff-soft';const s=Math.max(12/w,20/q);k.getContext('2d').drawImage(pic,(12-w*s)/2,(20-q*s)/2,w*s,q*s);c.med.prepend(k)}catch{}}
 const pic=(m,alt,o={})=>{const i=h('img',{alt,decoding:'async',draggable:'false',class:o.class});i._m=m;return i};
 const broke=(c,t)=>{if(!c.med)return;c.med.querySelector('.ff-broke')?.remove();c.med.append(h('div',{class:'ff-broke'},icon('alert'),h('p',null,t),btn('Try again',()=>{c.tries=0;unbuild(c);build(c);window_();c===cells[cur]&&play(c,true)})))};
 /* links end after a while: ask for that page of the feed once more, then try the new address */
 async function renew(c,i,was,f=K.srcOf){const o=S()?.posts.get(c.p.id),r=run;if(!o?.again||(c.tries=(c.tries||0)+1)>4)return'';await o.again();if(dead||r!==run||!c.built)return'';const s=f(c.p.media?.[i]||{});return s&&s!==was?s:''}
 function show(c,img,i,f=K.srcOf){let s=f(img._m);if(!s){broke(c,'This photo didn\u2019t load.');return}img.onload=()=>{img.classList.add('on');if(!i&&!c.ratio&&!c.p.media[0].w){c.ratio=img.naturalWidth/img.naturalHeight;fitMedia(c)}if(!i)soft(c,img)};
  img.onerror=async()=>{const n=await renew(c,i,s,f);if(n)img.src=s=n;else if(c.built&&f===K.srcOf)broke(c,'This photo didn\u2019t load.')};img.src=s}

 const MAKE={
  video(c,med,by){const i=c.p.media.findIndex(m=>m.kind==='video'),m=c.vm=c.p.media[i],cover=K.coverOf(m),big=h('span',{class:'ff-big','aria-hidden':'true'},icon('play')),b=scrub(c,'Video position');c.vi=i;c.ratio=m.w&&m.h?m.w/m.h:0;
   if(cover){const im=pic(m,'',{class:'ff-cover'});med.append(im);show(c,im,i,K.coverOf);im.addEventListener('load',()=>soft(c,im))}med.append(big,b);
   if(m.w>m.h)med.append(btn('Full screen',()=>{const x=c.slot?.x;if(x)try{(x.requestFullscreen||x.webkitEnterFullscreen).call(x)}catch{}},{icon:'full',class:'ff-fs'}));
   let slow=0;const wait=on=>{clearTimeout(slow);if(on)slow=setTimeout(()=>b.classList.add('ff-wait'),350);else b.classList.remove('ff-wait')};c.stop.push(()=>clearTimeout(slow));
   c.paused=()=>{med.classList.toggle('ff-held',c.held)};c.paused();
   c.on=(e,x)=>{const here=c===cells[cur];
    if(e==='loadedmetadata'&&!c.ratio&&x.videoWidth){c.ratio=x.videoWidth/x.videoHeight;fitMedia(c)}
    else if(e==='loadeddata'){if(!cover){x.classList.add('on');soft(c,x)}if(here)soft(c,x)}
    else if(e==='playing'){wait(false);x.classList.add('on');c.tries=0;if(!here)x.pause();else warm()}
    else if(e==='waiting'&&here)wait(true);
    else if(e==='timeupdate'&&here&&x.duration&&!c.drag)b.set(x.currentTime/x.duration,mmss(x.currentTime)+' of '+mmss(x.duration));
    /* a phone stops a video that got its sound without a tap. Go on without sound rather than stand still */
    else if(e==='pause'&&here&&awake&&!D.hidden&&!c.held&&!x.seeking&&!x.ended&&!x.error){const t=performance.now();if(t-(c.kick||0)>1500){c.kick=t;if(!x.muted){sound=false;x.muted=true;face()}x.play().catch(()=>hold(c))}else hold(c)}
    else if(e==='error'&&c.slot&&x.getAttribute('src'))(async()=>{const s=c.slot,n=await renew(c,i,s.src);if(n&&c.slot===s){s.src=n;x.src=n;if(c===cells[cur])play(c)}else if(c.built){wait(false);broke(c,'This video can\u2019t play here. Your connection may have dropped, or this browser can\u2019t open its format.')}})()};
   c.seek=f=>{const x=c.slot?.x;if(x?.duration){x.currentTime=Math.max(0,Math.min(.999,f))*x.duration;b.set(f,mmss(x.currentTime)+' of '+mmss(x.duration))}};c.at=()=>{const x=c.slot?.x;return x?.duration?x.currentTime/x.duration:0};c.step=()=>5/(c.slot?.x.duration||50)},

  photos(c,med,by){const l=c.p.media.filter(m=>m.kind==='photo').slice(0,6),n=l.length,im=l.map((m,i)=>pic(m,n>1?'Photo '+(i+1)+' of '+n+' by '+by:'Photo by '+by)),got=new Set,get=i=>{if(im[i]&&!got.has(i)){got.add(i);show(c,im[i],c.p.media.indexOf(im[i]._m))}};
   const strip=h('div',{class:'ff-strip'},im.map(x=>h('div',null,x)));med.append(strip);get(0);if(n<2)return;
   const seg=h('div',{class:'ff-seg','aria-hidden':'true'},l.map(()=>h('i'))),num=h('span',{class:'ff-num'}),L=ib('back','Photo before',()=>c.side(-1),{class:'solid ff-l'}),R=ib('go','Next photo',()=>c.side(1),{class:'solid ff-r'});let at=-1;
   const now=()=>{const i=Math.round(strip.scrollLeft/(strip.clientWidth||1));if(i===at)return;at=i;get(i);get(i+1);num.textContent=(i+1)+' / '+n;[...seg.children].forEach((x,k)=>x.classList.toggle('on',k===i));L.hidden=!i;R.hidden=i===n-1};
   strip.addEventListener('scroll',now,{passive:true});c.side=d=>strip.scrollTo({left:(at+d)*strip.clientWidth,behavior:calm?'auto':'smooth'});c.refit=()=>{strip.scrollLeft=Math.max(0,at)*strip.clientWidth};c.go=()=>get(1);med.append(seg,num,L,R);now()},

  /* before and after: one picture over the other with a line to drag. A tap jumps to one side or the other */
  pair(c,med,by){const[b,f]=c.p.media,ib4=pic(b,'Before, by '+by),iaf=pic(f,'After, by '+by),box=h('div',{class:'ff-two'},iaf,h('div',{class:'ff-cut'},ib4)),grip=h('div',{class:'ff-grip',role:'slider',tabindex:'0','aria-label':'Compare before and after','aria-valuemin':'0','aria-valuemax':'100'},h('i',null,icon('back'),icon('go')));let x=50;
   const set=(n,ease)=>{x=Math.max(0,Math.min(100,n));box.classList.toggle('ff-ease',!!ease&&!calm);box.style.setProperty('--x',x+'%');grip.setAttribute('aria-valuenow',Math.round(x));grip.setAttribute('aria-valuetext',x<8?'All after':x>92?'All before':Math.round(x)+'% before');box.dataset.at=x<18?'after':x>82?'before':''};
   box.append(h('span',{class:'ff-tag ff-tb'},'Before'),h('span',{class:'ff-tag ff-ta'},'After'),grip);med.append(box);show(c,iaf,1);show(c,ib4,0);set(50);
   c.side=d=>set(x+d*10,true);c.tap=e=>{const r=box.getBoundingClientRect();set(x>=99?0:x<=1?100:e.clientX<r.left+r.width/2?100:0,true)};
   c.drag2=(e,first)=>{const r=box.getBoundingClientRect();set((e.clientX-r.left)/r.width*100,false)};
   grip.addEventListener('keydown',e=>{const d={ArrowLeft:-5,ArrowRight:5}[e.key];if(d){e.preventDefault();e.stopPropagation();set(x+d)}});
   c.go=()=>{if(hinted||calm)return;hinted=true;const t=[setTimeout(()=>set(30,true),500),setTimeout(()=>set(70,true),1000),setTimeout(()=>set(50,true),1500)];c.stop.push(()=>t.forEach(clearTimeout));c.cancel=()=>t.forEach(clearTimeout)}},

  /* a build that turns: one sharp picture, then three sheets of twelve. The sheets are only in memory while this slide is on screen */
  spin(c,med,by){const im=pic(c.p.media[0],'3D build by '+by),cv=h('canvas',{'aria-hidden':'true',hidden:true}),n=(c.p.media.length-1)*PER,b=scrub(c,'Turn the bike');let sheets=null,wait=null,at=0,t=0;c.ratio=1.5;med.append(h('div',{class:'ff-floor'},im,cv),b);show(c,im,0);
   const draw=()=>{if(!sheets)return;const f=((Math.floor(at)%n)+n)%n,s=sheets[Math.floor(f/PER)],k=f%PER,w=s.naturalWidth/COLS,q=s.naturalHeight/ROWS;if(cv.width!==Math.round(w)){cv.width=Math.round(w);cv.height=Math.round(q)}cv.getContext('2d').drawImage(s,(k%COLS)*w,Math.floor(k/COLS)*q,w,q,0,0,cv.width,cv.height);cv.hidden=false;b.set(f/n,Math.round(f/n*360)+' degrees')};
   const pull=()=>Promise.all(c.p.media.slice(1).map(m=>new Promise((r,x)=>{const i=new Image;i.onload=()=>r(i);i.onerror=x;i.src=K.srcOf(m)}))),get=()=>wait||=pull().catch(async e=>{if(!await renew(c,1,K.srcOf(c.p.media[1])))throw e;return pull()}).then(l=>{if(c===cells[cur])sheets=l;return true},()=>{wait=null;return false});
   c.halt=()=>{clearInterval(t);t=0;sheets=wait=null;if(c.built){cv.hidden=true;cv.width=cv.height=0}};c.stop.push(c.halt);
   c.go=async()=>{if(await get()&&c===cells[cur]&&awake&&!c.held&&!t)t=setInterval(()=>{at++;draw()},110)};
   c.paused=()=>{med.classList.toggle('ff-held',false);if(c.held){clearInterval(t);t=0}else c.go()};
   let a0=0,x0=0;c.drag2=async(e,first)=>{if(first){c.held=true;clearInterval(t);t=0;a0=at;x0=e.clientX;await get()}at=a0-(e.clientX-x0)/c.frame.clientWidth*n*.9;draw()};
   c.side=async d=>{c.held=true;c.paused();if(await get()){at+=d;draw()}};c.seek=async f=>{c.held=true;clearInterval(t);t=0;if(await get()){at=f*n;draw()}};c.at=()=>(at%n)/n;c.step=()=>1/n},

  words(c,med){med.classList.add('ff-back9');med.append(h('div',{class:'lk-bg'}));const t=caption(c.p,K),n=t.length,p=h('p',{class:'ff-words'+(n<90?' lk-t':''),'data-n':n<90?'1':n<260?'2':n<560?'3':'4',dir:'auto'},t);med.append(p);if(n>420){const m=h('button',{type:'button',class:'ff-morew',onclick:()=>openWords(c)},'Read all of it');med.append(m)}}};

 /* the thin line at the bottom: how far along, and a handle to drag */
 function scrub(c,name){const fill=h('i'),b=h('div',{class:'ff-scrub',role:'slider',tabindex:'0','aria-label':name,'aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'0'},fill,h('output'));let was=0;
  b.set=(f,t)=>{f=Math.max(0,Math.min(1,f));fill.classList.toggle('ff-jump',f<was||c.drag);was=f;fill.style.transform='scaleX('+f+')';b.setAttribute('aria-valuenow',Math.round(f*100));b.setAttribute('aria-valuetext',t);b.lastChild.textContent=t};
  const go=e=>{const r=b.getBoundingClientRect();c.seek((e.clientX-r.left)/r.width)};
  b.addEventListener('pointerdown',e=>{c.drag=true;b.classList.add('ff-grab');try{b.setPointerCapture(e.pointerId)}catch{}go(e)});b.addEventListener('pointermove',e=>c.drag&&go(e));for(const n of['pointerup','pointercancel'])b.addEventListener(n,()=>{c.drag=false;b.classList.remove('ff-grab')});
  b.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();e.stopPropagation();c.seek(c.at()+d*c.step())}});return b}

 /* ---------- fingers: tap, double tap, hold, sideways ---------- */
 function touch(c){const m=c.med;let t0=0,x0=0,y0=0,tapT=0,holdT=0,drag=0,down=false,skip=false;c.stop.push(()=>{clearTimeout(tapT);clearTimeout(holdT)});
  const own=e=>e.target.closest('button,a,.ff-scrub');
  m.addEventListener('pointerdown',e=>{if(own(e)||e.button)return;c.cancel?.();down=true;drag=0;skip=false;x0=e.clientX;y0=e.clientY;clearTimeout(holdT);if(e.pointerType!=='mouse')holdT=setTimeout(()=>{if(down&&!drag){skip=true;openMore(c)}},500);if(e.target.closest('.ff-grip')&&c.drag2)drag=1});
  m.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-x0,dy=e.clientY-y0;if(Math.hypot(dx,dy)>10)clearTimeout(holdT);if(!drag&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)){drag=1;if(c.drag2){try{m.setPointerCapture(e.pointerId)}catch{}c.drag2(e,true)}}if(drag&&c.drag2)c.drag2(e)});
  m.addEventListener('pointerup',e=>{if(!down)return;down=false;clearTimeout(holdT);const dx=e.clientX-x0;if(drag){skip=true;
    /* a swipe to the left goes to the rider, where nothing else is meant by it */
    if(e.pointerType==='touch'&&dx<-70&&Math.abs(e.clientY-y0)<60&&(c.kind==='video'||c.kind==='words')&&c.p.author)K.openPerson(c.p.author)}setTimeout(()=>{skip=false},0)});
  m.addEventListener('pointercancel',()=>{down=false;clearTimeout(holdT)});
  m.addEventListener('click',e=>{if(own(e)||skip)return;if(sheet){closeSheet();return}const now=performance.now(),two=now-t0<300&&Math.hypot(e.clientX-x1,e.clientY-y1)<70;x1=e.clientX;y1=e.clientY;t0=now;
   if(two){clearTimeout(tapT);burst(c,e);sparks(c.frame,K,e.clientX,e.clientY-20);if(!c.p.liked)like(c);return}
   if(c.kind==='video'||c.kind==='spin'){if(c.held){c.held=false;c.paused();play(c,true)}else tapT=setTimeout(()=>hold(c),240)}else if(c.tap)tapT=setTimeout(()=>c.tap(e),240)});let x1=0,y1=0}
 function burst(c,e){const r=c.frame.getBoundingClientRect(),b=h('span',{class:'ff-burst','aria-hidden':'true',css:{'--bx':e.clientX-r.left+'px','--by':e.clientY-r.top+'px','--tilt':(Math.random()*36-18).toFixed(0)+'deg'}},icon('heart'));c.frame.append(b);setTimeout(()=>b.remove(),calm?450:820)}
 function hold(c){c.held=true;c.slot?.x.pause();c.paused?.()}

 /* ---------- playing: one at a time ---------- */
 async function play(c,asked){if(!c||c!==cells[cur]||!awake||D.hidden)return;if(c.held&&!asked)return;c.held=false;c.paused?.();if(c.kind!=='video'){c.go?.();return}
  if(!c.slot)give(c,'auto');const x=c.slot?.x;if(!x)return;x.muted=!sound;
  try{await x.play()}catch(e){if(c!==cells[cur]||c.slot?.x!==x)return;if(e?.name!=='NotAllowedError')return;if(!x.muted){x.muted=true;sound=false;face();try{await x.play();return}catch{}}hold(c)}}
 function halt(c){if(!c)return;c.slot?.x.pause();c.halt?.()}
 function give(c,how){const src=K.srcOf(c.vm);if(!src){broke(c,'This video didn\u2019t load.');return}
  if(!c.slot){const s=pool().find(s=>!s.c)||pool().filter(s=>s.c!==cells[cur]).sort((a,b)=>Math.abs(cells.indexOf(b.c)-cur)-Math.abs(cells.indexOf(a.c)-cur))[0];empty(s);s.c=c;c.slot=s;s.src=src;s.x.muted=!sound;s.x.preload=how;s.x.src=src+(IOS&&/^https?:/.test(src)&&!src.includes('#')?'#t=0.001':'');c.med.querySelector('.ff-big').before(s.x)}
  else if(how==='auto'&&c.slot.x.preload!=='auto')c.slot.x.preload='auto'}
 /* once this one plays, the next gets loaded and the one after it only its first bytes */
 let dir=1,warmed=-1;function warm(){if(lean||warmed===cur||goal!=null)return;warmed=cur;const want=[cells[cur],cells[cur+dir],cells[cur+2*dir]||cells[cur-dir]];
  for(const s of pool())if(s.c&&!want.includes(s.c))empty(s);want.forEach((c,i)=>{if(i&&c?.kind==='video'&&c.built)give(c,i===1?'auto':'metadata')})}

 /* ---------- which slide is on screen ---------- */
 const count=()=>scroll.children.length,place=()=>scroll.scrollTop/H;
 function measure(){const r=scroll.getBoundingClientRect();if(!r.height)return;H=(scroll.firstElementChild||scroll).getBoundingClientRect().height||r.height;const b=root.getBoundingClientRect();wide=b.width>=700&&b.height>=520;root.classList.toggle('ff-wide',wide);root.style.setProperty('--w',Math.min((r.height-32)*.5625,r.width-240)+'px');root.classList.toggle('ff-low',!wide&&b.height<430)}
 function window_(){cells.forEach((c,i)=>{const d=Math.abs(i-cur);if(d<=(lean?1:2))build(c);else if(d>3)unbuild(c)})}
 function set(i){i=Math.max(0,Math.min(count()-1,i));if(i===cur)return;const old=cells[cur];dir=i<cur?-1:1;cur=i;warmed=-1;halt(old);window_();for(const c of cells)c.el.inert=c!==cells[cur];const c=cells[cur];
  if(c){c.held=calm||lean&&c.kind==='video';c.paused?.();if(!c.held)play(c);if(old)K.say(label(c.p))}
  if(sheet&&!(wide&&sheet.talk&&c))closeSheet(true);else if(sheet?.talk&&c&&sheet.c!==c)openTalk(c);face();save();if(c&&cur>=cells.length-8)more()}
 function settle(){clearTimeout(settleT);goal=null;smooth=false;if(dead||!awake)return;const i=Math.round(place());if(i!==cur)set(i);const c=cells[cur];if(!c){if(cur>=cells.length-1)more();return}
  if(c.kind!=='video'||c.held||c.slot&&!c.slot.x.paused)warm();else setTimeout(()=>!dead&&c===cells[cur]&&warm(),1500);clearTimeout(modsT);modsT=setTimeout(()=>{if(!dead&&c===cells[cur])look(c)},450);if(cur>=cells.length-6)more()}
 hear(scroll,'scroll',()=>{if(!awake)return;const p=place();if(Math.abs(p-cur)>.55)set(Math.round(p));clearTimeout(settleT);settleT=setTimeout(settle,smooth?160:110)},{passive:true});
 if('onscrollend'in W)hear(scroll,'scrollend',()=>awake&&settle());
 function step(d){const from=goal??cur,to=Math.max(0,Math.min(count()-1,from+d));if(to===from)return;goal=to;smooth=!calm;scroll.scrollTo({top:to*H,behavior:calm?'auto':'smooth'})}
 /* a wheel or a touchpad moves one post for each push, however hard */
 let spun=0,sum=0,busy=0,lastD=0,used=false;hear(root,'wheel',e=>{if(e.ctrlKey||e.target.closest('.ff-sheet,.ff-open'))return;e.preventDefault();if(sheet&&!wide)return;
  const t=performance.now(),d=e.deltaMode===1?e.deltaY*30:e.deltaY,n=Math.abs(d),rest=t-spun;if(rest>400||rest>120&&n>=lastD||t>busy&&(n>lastD*1.5+10||n>=100&&n===lastD)){sum=0;used=false}spun=t;lastD=n;if(used||t<busy)return;sum+=d;if(Math.abs(sum)>28){used=true;busy=t+380;step(sum>0?1:-1)}},{passive:false});
 hear(D,'keydown',e=>{if(!awake||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;const f=D.activeElement;if(f&&f!==D.body&&!root.contains(f)||D.querySelector('dialog[open]')||e.target.closest?.('input,textarea,select,.menu'))return;
  if(e.key==='Escape'&&sheet){e.preventDefault();closeSheet();return}if(e.target.closest?.('.ff-sheet'))return;const c=cells[cur],k=e.key.length===1?e.key.toLowerCase():e.key,inBtn=e.target.closest?.('button');
  const m={ArrowDown:()=>step(1),PageDown:()=>step(1),j:()=>step(1),ArrowUp:()=>step(-1),PageUp:()=>step(-1),k:()=>step(-1),Home:()=>jump(0),ArrowRight:()=>c?.side?.(1),ArrowLeft:()=>c?.side?.(-1),m:()=>c?.kind==='video'&&setSound(!sound),l:()=>c&&like(c),c:()=>c&&openTalk(c),' ':()=>{if(!c||c.kind!=='video'&&c.kind!=='spin')return;c.held?(c.held=false,c.paused(),play(c,true)):hold(c)}}[k];
  if(!m||(k===' '&&inBtn))return;e.preventDefault();m()});
 function jump(i){goal=null;scroll.scrollTop=i*H;set(i);settle()}

 /* ---------- the list ---------- */
 const list=()=>keepers[kind]||={items:a.items||null,cursor:a.cursor??null,done:!!a.items&&!a.cursor,id:a.start||null,note:'',at:Date.now()};
 const save=()=>{const k=list();if(cells[cur])k.id=cells[cur].p.id;if(!reel)last={uid:me.id||'',at:Date.now(),kind,keepers}};
 const ask=c=>K.api.feed({kind,cursor:c,...(kind==='person'&&{userId:a.userId}),...(kind==='group'&&{groupId:a.groupId}),...(kind==='bike'&&{bikeId:a.bikeId}),...(kind==='post'&&{postId:a.postId})});
 const tail=h('section',{class:'ff-slide ff-tail'});
 function put(posts,from){const k=list(),f=D.createDocumentFragment(),have=new Set(cells.map(c=>c.p.id));let asking=null;const again=()=>asking||=ask(from).then(q=>{if(S()&&q.ok)for(const p of q.data.posts)K.keep(p);setTimeout(()=>{asking=null},15e3)});let n=0;
  for(const p of posts){if(have.has(p.id)||S().blocked.has(p.author?.id))continue;have.add(p.id);const c=cell(p);S().posts.get(p.id).again=p._again||=again;cells.push(c);f.append(c.el);n++}
  tail.before(f);cells.forEach((c,i)=>{c.el.setAttribute('aria-posinset',i+1);c.el.setAttribute('aria-setsize',k.done?cells.length:-1)});return n}
 function pickTab(k){save();kind=a.kind=k;show_()}
 function fresh(){delete keepers[kind];show_()}
 function show_(){run++;load=null;closeSheet(true);clearTimeout(settleT);clearTimeout(modsT);for(const c of cells)unbuild(c);cells=[];cur=-1;goal=null;
  if(!reel)for(const b of tabs.children)b.dataset.k===kind?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
  scroll.replaceChildren(tail);const k=list();said(k.note);snd.hidden=true;measure();
  if(k.items?.length){put(k.items,null);if(!cells.length)k.items=null;else{end();const i=Math.max(0,cells.findIndex(c=>c.p.id===k.id));scroll.scrollTop=i*H;set(i);settle();return}}
  tail.replaceChildren(h('div',{class:'ff-frame ff-ghost',role:'status','aria-label':'Loading posts'},h('div',{class:'lk-track ff-roll'}),h('i'),h('i'),h('i')));more()}
 function said(t){const c=K.clean(me.city),x=kind==='near'&&c?'Around '+c+', by city. Never by your location.':t;note.textContent=x||'';note.hidden=!x}
 async function more(){const k=list();if(load||dead)return;if(k.done){end();return}const r0=run,at=k.cursor;load=true;scroll.setAttribute('aria-busy','true');
  const slow=setTimeout(()=>{if(cur>=cells.length)tail.append(h('p',{class:'ff-slowly'},'Still loading. Your connection may be slow.'))},7000),r=await ask(at);clearTimeout(slow);if(dead||r0!==run)return;load=false;scroll.setAttribute('aria-busy','false');
  if(!r.ok){if(K.gone(r))return;if(r.code==='city'){stop_('pin','Which city are you in?','Add your city to see posts near you. Only the city is used, never your location.',btn('Add my city',()=>K.go('editMe'),{class:'go'}));return}
   stop_('alert','That didn\u2019t load',K.clean(r.message)||'Check your connection.',btn('Try again',()=>{tail.replaceChildren(h('div',{class:'ff-frame ff-ghost',role:'status','aria-label':'Loading posts'},h('div',{class:'lk-track ff-roll'}),h('i'),h('i'),h('i')));more()},{class:'go'}));return}
  k.cursor=r.data.cursor;k.done=!r.data.cursor||!r.data.posts.length;k.items=[...k.items||[],...r.data.posts];if(r.data.note&&!k.note){k.note=K.clean(r.data.note);said(k.note)}
  const was=cells.length,n=put(r.data.posts,at);if(!n&&!k.done&&(k.dry=(k.dry||0)+1)<5){more();return}end();
  if(was===0&&cells.length){const i=Math.max(0,cells.findIndex(c=>c.p.id===k.id));cur=-1;measure();scroll.scrollTop=i*H;set(i);settle()}else if(cur>=was&&n){const i=was;goal=null;cur=-1;scroll.scrollTop=i*H;set(i);settle()}else{window_();warm();face()}}
 /* the last slide: loading, an honest end, or why there is nothing */
 const stop_=(ic,t,s,...b)=>{tail.hidden=false;tail.replaceChildren(h('div',{class:'ff-frame ff-stop'},h('div',{class:'lk-scene'},h('div',{class:'lk-bg'})),h('div',{class:'ff-say9'},h('h2',{class:'lk-t'},t),h('p',null,s),h('div',{class:'row'},b))));measure();if(!cells.length)cur=0;face()};
 function end(){const k=list();if(!cells.length&&k.done){nothing();return}if(!k.done){tail.hidden=false;if(!tail.querySelector('.ff-ghost'))tail.replaceChildren(h('div',{class:'ff-frame ff-ghost',role:'status','aria-label':'Loading more'},h('div',{class:'lk-track ff-roll'}),h('i'),h('i'),h('i')));return}
  if(reel){tail.remove();face();return}stop_('check','You\u2019re all caught up','That\u2019s every post here, newest first.',btn('Back to the top',()=>jump(0),{class:'go'}),btn('New post',()=>K.go('compose')))}
 function nothing(){const city=K.clean(me.city),mk=btn('Post the first one',()=>K.go('compose'),{class:'go',icon:'plus'}),pick=btn('See For you',()=>pickTab('new'),{class:'go'});
  const[t,s,b]=kind==='following'?['No posts from riders you follow','See a ride you like? Tap Follow by their name. Their posts show here.',[pick,btn('Find riders',()=>goHub('find'),{icon:'search'})]]:kind==='near'?['Nothing near '+(city||'you')+' yet','Posts tagged with a city close to yours show here.',[mk,btn('See For you',()=>pickTab('new'))]]:
   kind==='person'?['No posts yet','',[]]:kind==='post'?['That post isn\u2019t here','It may have been removed, or only some riders can see it.',[btn('Go to the feed',()=>goHub('feed'),{class:'go'})]]:kind==='groups'||kind==='group'?['No group posts yet','What people post in your groups shows here.',[mk]]:['Nobody has posted yet','',[mk]];
  const cutout=h('img',{class:'lk-cut',alt:'',hidden:true});tail.hidden=false;tail.replaceChildren(h('div',{class:'ff-frame ff-stop ff-first'},h('div',{class:'lk-scene'},h('div',{class:'lk-bg'}),cutout),h('div',{class:'ff-say9'},h('h2',{class:'lk-t'},t),s&&h('p',null,s),h('div',{class:'row'},b))));standIn(cutout);measure();cur=0;face()}
 /* the rider's own bike on the backdrop, drawn once by the 3D that is already there. The camera is the one the backdrop was made with */
 async function standIn(img){const V=S().ctx.viewer,big=innerWidth>=innerHeight;if(!V?.photo)return;try{const o=await V.photo({...(big?{w:1920,h:1200,angle:38,tilt:4,pad:1.5}:{w:780,h:1688,angle:42,tilt:3,pad:1.1}),transparent:true,room:W.Look?.scene?.()||'sunset'});if(dead||!img.isConnected)return;const u=URL.createObjectURL(o);off.push(()=>URL.revokeObjectURL(u));img.src=u;img.hidden=false;img.classList.add('lk-fade')}catch{}}
 function drop(c){const i=cells.indexOf(c);if(i<0)return;const k=list();k.items=(k.items||[]).filter(p=>p.id!==c.p.id);unbuild(c);cells.splice(i,1);const had=c.el.contains(D.activeElement);c.el.remove();if(sheet?.c===c)closeSheet(true);
  if(!cells.length){k.done?nothing():more();return}if(i<=cur){const j=Math.min(i<cur?cur-1:i,cells.length-1);cur=-1;goal=null;scroll.scrollTop=j*H;set(j);settle()}if(had||D.activeElement===D.body)scroll.focus({preventScroll:true})}

 /* ---------- like, follow, share ---------- */
 async function like(c){const p=c.p;if(K.guest()){K.toast(K.clean(S().info.why)||'Join the Hub to like posts.');return}if(c.liking){c.again=true;return}c.liking=true;const was=[p.liked,p.likes],on=!p.liked;p.liked=on;p.likes=Math.max(0,(+p.likes||0)+(on?1:-1));K.tell(p,'face');
  const r=await K.call('like',p.id,on);c.liking=false;if(!S())return;if(!r.ok){[p.liked,p.likes]=was;if(!K.gone(r))K.toast(K.clean(r.message)||'That like didn\u2019t go through.')}else if(typeof r.data?.likes==='number')p.likes=r.data.likes;K.tell(p,'face')}
 const FOL=S().follows||=new Map;
 function follow(c){const u=c.p.author;if(!u||c.p.mine||u.id===me.id||K.guest()||!c.fol)return;const st=FOL.has(u.id)?FOL.get(u.id):c.p.following;c.fol.replaceChildren();if(st!==''&&!K.S.added?.has(u.id))return; // not known yet, or added long ago: no button
  c.fol.append(addButton(K,u,()=>{delete keepers.following;for(const x of cells)if(x!==c&&x.built&&x.p.author?.id===u.id)follow(x)}))}
 const shareIt=c=>shareLink(K,'post',c.p.id,K.nameOf(c.p.author)+' on Rip Volts');

 /* ---------- the build behind the post. The names come from our own parts list, never from the post ---------- */
 async function code(c){const b=c.p.bike;if(typeof b.build==='string')return b.build;const k=c.p.author.id,M=S().ffBikes||=new Map;if(!M.has(k))M.set(k,K.api.bikes(k));const r=await M.get(k);if(!r.ok){M.delete(k);return null}return r.data.find(x=>x.id===b.id)?.build||''}
 async function look(c){if(c.p.author&&!c.p.mine&&c.p.following===undefined&&!FOL.has(c.p.author.id)&&!K.guest()){const u=c.p.author.id;K.call('profile',u).then(r=>{if(r.ok&&S()){FOL.set(u,r.data?.following||'');if(!dead)for(const x of cells)if(x.built&&x.p.author?.id===u)follow(x)}})}
  if(!c.p.bike||!c.p.author||c.mods||lean)return;const s=await code(c);if(s==null||dead)return;if(!s){c.mods={none:true};chips(c);return}const b=K.decode(s),cat=b&&await K.catalogOf(b.bikeId||c.p.bike.bikeId);if(!cat||dead)return;c.mods=K.modsOf(b.state,cat);chips(c)}
 function chips(c){if(!c.built||!c.p.bike)return;const m=c.mods;if(m.none){c.see?.remove();c.count(0);return}c.count(m.parts.filter(x=>x.name!=='Taken off').length)}
 async function see(c,b){if(b.getAttribute('aria-disabled')==='true')return;b.setAttribute('aria-disabled','true');const s=await code(c);b.removeAttribute('aria-disabled');if(dead)return;if(s==null){K.toast('That didn\u2019t load. Try again.');return}save();resume=true;K.seeBuild({build:s,bikeId:c.p.bike.bikeId,name:c.p.bike.name})}

 /* ---------- the sheet that comes up from the bottom (a panel at the side on a wide screen) ---------- */
 function openSheet(o){closeSheet(true);const was=D.activeElement,id='ff-s'+(S().n++),x=ib('close','Close',()=>closeSheet()),head=h('div',{class:'ff-shead'},h('i',{'aria-hidden':'true'}),h('h2',{id,tabindex:'-1'},o.title),x),body=h('div',{class:'ff-sbody'},o.body),el=h('section',{class:'ff-sheet'+(o.tall?' ff-tall':''),role:'dialog','aria-labelledby':id},head,body,o.foot);
  sheet={...o,el,head,body,was};root.append(el);root.classList.add('ff-sheeted');root.classList.toggle('ff-talking',!!o.tall);scroll.classList.toggle('ff-still',!(wide&&o.talk));void el.offsetHeight;el.classList.add('on');lift(cells[cur]);if(wide&&o.talk)resized();
  let y0=null,dy=0,t0=0;head.addEventListener('pointerdown',e=>{if(wide||e.target.closest('button'))return;y0=e.clientY;t0=performance.now();el.style.transition='none';head.setPointerCapture(e.pointerId)});head.addEventListener('pointermove',e=>{if(y0==null)return;dy=Math.max(0,e.clientY-y0);el.style.transform='translateY('+dy+'px)'});
  for(const n of['pointerup','pointercancel'])head.addEventListener(n,()=>{if(y0==null)return;const fast=dy/(performance.now()-t0+1)>.5;y0=null;el.style.transition=el.style.transform='';if(dy>110||fast&&dy>24)closeSheet();dy=0});
  if(!o.quiet)head.querySelector('h2').focus({preventScroll:true});return sheet}
 function closeSheet(now){const s=sheet;if(!s)return;sheet=null;s.el.classList.remove('on');root.classList.remove('ff-sheeted','ff-talking');scroll.classList.remove('ff-still');lift(cells[cur]);if(wide)resized();now||calm?s.el.remove():setTimeout(()=>s.el.remove(),280);if(!now&&!dead){s.was?.isConnected&&root.contains(s.was)&&!s.was.closest('[inert]')?s.was.focus({preventScroll:true}):scroll.focus({preventScroll:true})}}
 /* while comments are open the picture moves up and gets smaller, so it stays in sight */
 function lift(c){if(!c?.med)return;const m=c.med;if(!sheet?.tall||wide){m.style.transform='';return}const F=c.frame.clientHeight,w=c.frame.clientWidth,shown=c.full||!c.r||c.kind==='words'?F:Math.min(F,w/c.r),pad=parseFloat(getComputedStyle(root).getPropertyValue('--ftop'))||0,room=root.clientHeight*(1-.64)-pad-8;if(room<60)return;const k=Math.min(1,room/shown);m.style.transform='translateY('+(pad+4+room/2-F/2).toFixed(1)+'px) scale('+k.toFixed(4)+')'}

 function openTalk(c){const p=c.p,ul=h('ul',{class:'ff-talk'}),none=h('p',{class:'ff-none'},'Loading\u2026'),t=h('textarea',{class:'fld',rows:'1',maxlength:'500',placeholder:'Add a comment','aria-label':'Add a comment'}),send=ib('send','Send',()=>go(),{class:'ff-send'}),r0=run;let sending=false;
  const title=()=>+p.comments?K.many(p.comments,'comment'):'Comments',quiet=sheet?.talk;
  const s=openSheet({talk:true,tall:true,c,quiet,title:title(),body:[none,ul],foot:K.guest()?null:h('div',{class:'ff-say'},K.avatar(me),t,send)}),alive=()=>!dead&&sheet===s;
  const head=()=>{s.head.querySelector('h2').textContent=title()};const size=()=>{t.style.height='auto';t.style.height=Math.min(120,t.scrollHeight+2)+'px';send.disabled=!t.value.trim()};t.addEventListener('input',size);size();t.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!K.touch){e.preventDefault();go()}});
  async function go(){const w=t.value.trim();if(!w||sending)return;sending=true;send.disabled=true;try{if(!await K.careful(w,t,'comment')||!alive())return;const r=await K.call('comment',p.id,w);if(!S())return;if(!r.ok){if(!K.gone(r))K.toast(K.clean(r.message)||'That didn\u2019t send. Try again.');return}p.comments=(+p.comments||0)+1;K.tell(p,'face');if(!alive())return;t.value='';head();K.say('Comment sent.');await fill();s.body.scrollTop=s.body.scrollHeight}finally{sending=false;size()}}
  const one=x=>{const li=h('li',null,h('button',{type:'button',class:'ff-face',onclick:()=>K.openPerson(x.author),'aria-label':K.nameOf(x.author)},K.avatar(x.author)),h('div',null,h('p',{class:'ff-cby'},h('strong',null,K.nm(x.author?.name)),' ',K.ago(x.at)),h('p',{class:'ff-ctx',dir:'auto'},K.clean(x.text))),
    ib('more','More about this comment',e=>K.menu(e.currentTarget,[(x.mine||x.canRemove||p.mine)&&['trash','Remove comment',async()=>{const r=await K.call('removeComment',x.id);if(!r.ok){if(!K.gone(r))K.toast(K.clean(r.message));return}li.remove();p.comments=Math.max(0,p.comments-1);K.tell(p,'face');head();none.hidden=!!ul.children.length;K.toast('Comment removed.')},1],!x.mine&&['flag','Report comment',()=>K.report('comment',x.id,'this comment')],!x.mine&&x.author&&['block','Block '+K.nameOf(x.author),async()=>{if(await K.block(x.author)&&alive())fill()},1]]),{menu:true}));return li};
  async function fill(){const r=await K.api.comments(p.id);if(!alive()||r0!==run)return;if(!r.ok){if(K.gone(r))return;none.hidden=false;none.replaceChildren(K.clean(r.message)||'The comments didn\u2019t load.',' ',btn('Try again',fill,{class:'text'}));return}const l=r.data.filter(x=>!S().blocked.has(x.author?.id));ul.replaceChildren(...l.map(one));none.textContent='No comments yet. Start it off.';none.hidden=!!l.length}
  fill()}
 function openMods(c){const b=c.p.bike,box=h('div',null,h('p',{class:'dim'},'Loading\u2026')),s=openSheet({c,tall:true,title:K.nameOf(b),body:[h('p',{class:'dim'},K.model(b.bikeId)),box]});
  const fill=async()=>{const x=await code(c);if(dead||sheet!==s)return;if(x==null){box.replaceChildren(h('p',{class:'dim'},'The parts list didn\u2019t load. '),btn('Try again',fill));return}box.replaceChildren(K.modsList({build:x,bikeId:b.bikeId}));if(x)box.prepend(h('button',{type:'button',class:'lk-go ff-go9',onclick:e=>see(c,e.currentTarget)},icon('build'),h('span',null,b.build?'See this build in 3D':'See this bike in 3D')))};fill()}
 function openWords(c){openSheet({c,tall:true,title:K.nameOf(c.p.author),body:[h('p',{class:'ff-ctx',dir:'auto'},caption(c.p,K))]})}
 function openMore(c){const p=c.p,row=([ic,l,f,bad])=>h('button',{type:'button',class:bad?'ff-bad':null,onclick:()=>{closeSheet(true);f()}},icon(ic),h('span',null,l));openSheet({c,title:'This post',body:h('div',{class:'ff-rows'},[p.author&&row(['user','Go to '+K.nameOf(p.author),()=>K.openPerson(p.author)]),S().mode!=='claude'&&row(['share','Share',()=>shareIt(c)]),...K.postItems(p).filter(Boolean).map(row)])})}

 /* ---------- waking and sleeping ---------- */
 function resized(){if(!awake)return;measure();if(!cells.length){return}const i=Math.max(0,cur);scroll.scrollTop=i*H;for(const c of cells)if(c.built){fitMedia(c);c.fit()}}
 const ro=new ResizeObserver(()=>resized());ro.observe(root);off.push(()=>ro.disconnect());
 const body=on=>{D.body.classList.toggle('feeding',on)};
 function sleep(){if(!awake)return;save();awake=false;body(false);halt(cells[cur]);freeAll();warmed=-1}
 function wake(){if(awake||dead)return;awake=true;body(true);measure();if(cells.length){const i=Math.max(0,cur);scroll.scrollTop=i*H;window_();const c=cells[i];c&&!c.held&&play(c);settleT=setTimeout(settle,60)}}
 /* another Hub page on top of this one takes it off the page without ending it */
 const mo=new MutationObserver(()=>root.isConnected?wake():sleep());mo.observe(S().host,{childList:true});off.push(()=>mo.disconnect());
 hear(D,'visibilitychange',()=>{if(!awake)return;const c=cells[cur];if(D.hidden)halt(c);else if(c&&!c.held)play(c)});
 v.off.push(()=>{if(dead)return;save();dead=true;run++;clearTimeout(settleT);clearTimeout(modsT);sheet?.el.remove();sheet=null;for(const c of cells)unbuild(c);freeAll();for(const f of off)f();body(false)});
 body(true);show_();
 /* only for tests: what is alive right now */
 root._ff={get now(){return{cur,n:cells.length,built:cells.filter(c=>c.built).length,playing:pool().filter(s=>!s.x.paused).length,loaded:pool().filter(s=>s.src).map(s=>cells.indexOf(s.c)-cur).sort(),kind,sound,H}},step,jump};
}

/* ---------- a rider's posts, three across ---------- */
function grid(v,K,a){if(!D.getElementById('ff-css'))D.head.append(K.h('style',{id:'ff-css'},CSS));const{h,icon,btn}=K,ul=h('ul',{class:'ff-grid'}),foot=h('div',{class:'ff-gfoot'}),box=h('div',null,ul,foot),items=[],r0=v.run;let cursor=null,done=false,busy=false;
 const tile=p=>{K.keep(p);const k=kindOf(p,K),m=p.media?.[0],vid=k==='video'&&p.media.find(x=>x.kind==='video'),src=vid?K.coverOf(vid):k==='words'?'':K.srcOf(m),t=caption(p,K);
  const fall=()=>p.bike?K.bikePic(p.bike.bikeId):icon(vid?'video':'image'),img=src?h('img',{src,alt:'',loading:'lazy',decoding:'async',draggable:'false',onerror:e=>e.target.replaceWith(fall())}):k==='words'?h('p',{dir:'auto'},t):fall();
  const mark=vid?(vid.seconds?mmss(vid.seconds):icon('play')):k==='pair'?'Before / after':k==='spin'?'3D':p.media?.length>1?'1 / '+Math.min(6,p.media.length):'';
  const real=typeof p.plays==='number'?[icon('play'),short(p.plays,K)]:+p.likes>0?[icon('heart'),short(p.likes,K)]:null; // plays only when the database counts them
  const b=h('button',{type:'button','aria-label':({video:'Video',photos:'Photo',pair:'Before and after',spin:'3D build',words:'Post'})[k]+(t?': '+t.slice(0,80):'')+(+p.likes?', '+K.many(p.likes,'like'):''),onclick:()=>K.go('reel',{reel:true,kind:'person',userId:a.userId,items:items.slice(),cursor,start:p.id})},img,mark&&h('span',{class:'ff-gm'},mark),real&&h('span',{class:'ff-gn'},real),p.mine&&p.status!=='live'&&h('span',{class:'ff-gw'},icon(p.status==='review'?'clock':'eye'),p.status==='review'?'Being checked':'Hidden'));
  const li=h('li',null,b);K.onPost(v,p,w=>{if(w==='gone'){li.remove();const i=items.indexOf(p);if(i>=0)items.splice(i,1)}});return li};
 async function next(){if(busy||done||v.dead||v.run!==r0)return;busy=true;const at=cursor;foot.replaceChildren(h('p',{class:'dim'},'Loading\u2026'));const r=await K.api.feed({kind:'person',userId:a.userId,cursor:at});busy=false;if(!K.S||v.dead||v.run!==r0)return;foot.replaceChildren();
  if(!r.ok){if(!K.gone(r))foot.append(h('p',{class:'dim'},K.clean(r.message)||'The posts didn\u2019t load.'),btn('Try again',next));return}
  for(const p of r.data.posts){if(items.some(x=>x.id===p.id))continue;const li=tile(p);items.push(p);ul.append(li)}cursor=r.data.cursor;done=!cursor;
  if(!items.length&&done)foot.append(h('div',{class:'ff-gnone'},icon('image'),h('p',null,a.mine?'Nothing here yet. Your rides and builds go here.':'No posts yet.'),a.mine&&btn('New post',()=>K.go('compose'),{class:'go',icon:'plus'})));else if(!done)foot.append(btn('Show more',next))}
 v.off.push(K.S.mv.near(foot,y=>{if(y&&items.length)next()}));next();return box}

/* ---------- a rider: the bike on top, real numbers, then Mods, Posts, Groups ---------- */
function profile(v,K,p0,mine){css(K);const{h,icon,btn}=K,L=W.Look,id=p0.id,box=h('div',{class:'pf'}),r0=v.run,alive=()=>K.S&&!v.dead&&v.run===r0;v.box.append(box);
 const view=h('div',{class:'pf-view'}),hud=h('div',{class:'pf-hud'}),stage=h('div',{class:'pf-stage'},h('div',{class:'lk-scene calm'},h('div',{class:'lk-bg'})),view,hud),who=h('div',{class:'pf-who'}),garage=h('div'),words=h('div'),pane=h('div',{class:'pf-pane'});box.append(stage,who,garage,words,pane);
 let stop=null,shown=0,tab=v.args.tab||'mods',bikes=null,on=null,p=p0,crew=null;const unstage=()=>{shown++;try{stop?.()}catch{}stop=null;view.replaceChildren();view.classList.remove('on')};v.off.push(unstage);
 /* the live bike comes from the page (ctx.stage). Until it is there, or without it, its picture stands in as a card */
 function put(b){unstage();const n=shown,x=b&&K.decode(b.build),card=h('div',{class:'pf-card'},b?K.bikePic(b.bikeId):icon(p.open===false?'lock':'build'));view.append(card);
  hud.replaceChildren(...[b?h('button',{type:'button',class:'pf-name9',onclick:()=>K.go('bike',{id:b.id,b,user:p})},h('strong',null,K.nm(b.name)),h('small',null,K.model(b.bikeId))):p.open===false?null:h('span',null,mine?'Your bike goes here':'No bike yet'),x&&h('button',{type:'button',class:'lk-chip',onclick:()=>K.seeBuild(b)},icon('build'),h('span',null,'Open in 3D'))].filter(Boolean));
  if(!x||!K.S.ctx.stage||K.saver())return;const live=h('div',{class:'pf-live'});view.append(live);let t=0;const wait=setTimeout(()=>{if(n!==shown||!alive())return;try{stop=K.S.ctx.stage(live,{bikeId:x.bikeId||b.bikeId,build:b.build});if(typeof stop!=='function')stop=null}catch{}
    /* the card goes when the canvas has a picture */
    const t0=Date.now();t=setInterval(()=>{const c=live.querySelector('canvas');if(n!==shown||Date.now()-t0>6e4){clearInterval(t);return}if(c&&c.width>1&&(live.dataset.up==='1'||Date.now()-t0>15e3&&painted(c))){clearInterval(t);live.style.touchAction='pan-y';for(const e of live.children)e.style.touchAction='pan-y';view.classList.add('on')}},200)},250);const old=stop;v.off.push(()=>{clearTimeout(wait);clearInterval(t)})}
 /* a GL canvas reads as empty after its frame, so copy it inside a frame of our own */
 const painted=c=>{try{const k=D.createElement('canvas');k.width=k.height=16;const x=k.getContext('2d');x.drawImage(c,0,0,16,16);return[...x.getImageData(0,0,16,16).data].some(Boolean)||Date.now()%5===0}catch{return true}};
 function face(){const n1=(n,l)=>typeof n==='number'&&h('span',null,h('b',{class:'lk-num'},short(n,K)),h('small',null,l)),nums=h('div',{class:'pf-nums'},n1(p.followers,+p.followers===1?'follower':'followers'),n1(p.likes,+p.likes===1?'like':'likes'),n1(p.posts,+p.posts===1?'post':'posts')),acts=h('div',{class:'row pf-acts'});
  if(mine)acts.append(btn('Edit',()=>K.go('editMe'),{icon:'edit',class:'alt'}),btn('Settings',()=>K.go('settings'),{icon:'gear',class:'alt'}));
  else if(!K.guest()){(K.S.follows||=new Map).set(id,p.following||'');acts.append(addButton(K,p,(st,was)=>{if(typeof p.followers==='number'){p.followers+=(st==='ok'?1:0)-(was==='ok'?1:0);const b=nums.querySelector('b');if(b)b.textContent=short(p.followers,K)}if(p.open===false&&st==='ok')start()},{class:'pf-add'}))}
  if(K.S.mode!=='claude')acts.append(btn('Share',()=>shareLink(K,'person',id,K.nameOf(p)+' on Rip Volts'),{icon:'share',class:'alt'}));
  who.replaceChildren(...[h('div',{class:'pf-id'},K.avatar(p),h('div',null,h('h2',{class:'lk-t pf-name'},K.nm(p.name)),h('p',{class:'lk-small'},[K.clean(p.city),p.private&&'Private'].filter(Boolean).join(' \u00b7 ')))),acts,nums,p.bio&&h('p',{class:'pf-bio',dir:'auto'},K.clean(p.bio)),mine&&p.photoWaiting&&h('p',{class:'dim'},'Your new photo shows to others after a quick check.')].filter(Boolean))}
 const fail=(el,r,again)=>{if(!K.gone(r))el.replaceChildren(h('p',{class:'dim'},K.clean(r.message)||'That didn\u2019t load.'),btn('Try again',again))};
 function tabs(){const g=crew?.length;const w=L.words({label:'This page',items:[{id:'mods',name:'Mods'},{id:'posts',name:'Posts'},{id:'groups',name:'Groups',dot:g>0}],value:tab,on:t=>{t=t?.id||t;tab=v.args.tab=t;w.pick?.(t);show()}});words.replaceChildren(w)}
 function show(){pane.replaceChildren();if(tab==='posts')pane.append(grid(v,K,{userId:id,mine}));else if(tab==='groups')groups();else mods()}
 async function mods(){const b=on,box2=h('div');pane.append(box2);if(!b){box2.append(h('div',{class:'ff-gnone'},h('p',null,mine?'Add your bike and its mods show here.':'No bike here yet.'),mine&&btn('Add my bike',()=>K.go('editBike'),{class:'go'})));return}
  const x=K.decode(b.build),cat=x&&await K.catalogOf(x.bikeId||b.bikeId);if(on!==b||tab!=='mods'||!alive()||!box2.isConnected)return;if(!cat){box2.append(h('p',{class:'dim'},x?'The parts list didn\u2019t load.':'No 3D build saved with this bike.'));return}
  const m=K.modsOf(x.state,cat),l=m.parts.filter(q=>q.id),by=new Map(m.colors.map(c=>[c.hex.toLowerCase()+c.finish,c])),pic=q=>partPic(K,b.bikeId,q.key,q.id),usd=q=>typeof q.price==='number'?'$'+q.price.toLocaleString('en-US'):K.clean(q.price||'')||'See shop';
  if(!l.length&&!by.size){box2.append(h('p',{class:'dim pf-stock'},'All stock.'));return}
  box2.append(...[l.length>0&&L.parts({label:'Mods on this bike',items:l.map(q=>({id:q.key,name:q.name,sub:usd(q)})),on:key=>{const q=l.find(y=>y.key===(key?.id||key));if(q)part(q,usd(q),pic(q))},load:key=>pic(l.find(y=>y.key===(key?.id||key)))}),
   by.size>0&&h('div',{class:'lk-strip pf-cols'},[...by.values()].slice(0,14).map(c=>h('span',null,h('i',{class:'lk-ball '+(c.finish==='gloss'?'':c.finish),css:{'--c':c.hex}}),h('small',null,c.slot)))),
   l.length>0&&h('ul',{class:'pf-list'},l.map(q=>h('li',null,h('span',null,h('strong',null,q.name),h('small',null,[q.slot,q.brand,usd(q)].filter(Boolean).join(' \u00b7 '))),shop(q)&&h('a',{href:q.url,target:'_blank',rel:'noopener noreferrer nofollow','aria-label':'Where to get '+q.name},'Get it',icon('go')))))].filter(Boolean))}
 const shop=q=>/^https:\/\//.test(q.url||'');
 function part(q,price,pic){const i=h('img',{alt:'',class:'pf-pic',hidden:true});Promise.resolve(pic).then(u=>{if(u){i.src=u;i.hidden=false}});L.sheet({title:q.name,body:h('div',{class:'pf-part'},i,h('p',{class:'lk-sub'},[q.slot,q.brand].filter(Boolean).join(' \u00b7 ')),h('p',{class:'lk-num'},price),shop(q)?h('a',{class:'lk-go wide',href:q.url,target:'_blank',rel:'noopener noreferrer nofollow'},'Go to shop'):h('p',{class:'dim'},'No shop link for this one.'))})}
 /* groups: only those the person looking may see. Rides: only the ones in their own groups */
 function groups(){const l=crew;if(!l){pane.append(h('p',{class:'dim'},'Loading\u2026'));return}if(!l.length){pane.append(h('div',{class:'ff-gnone'},h('p',null,mine?'No crew yet.':'No groups to show.'),mine&&btn('Find a group',()=>K.go('groups',{},'root'),{class:'go'})));return}
  pane.append(h('div',{class:'pf-row'},l.map(x=>h('button',{type:'button',onclick:x.go},icon(x.ride?'calendar':'users'),h('strong',null,K.nm(x.name)),h('small',null,x.sub)))))}
 async function start(){who.replaceChildren(h('p',{class:'dim'},'Loading\u2026'));let r=await K.call('profile',id);if(!alive())return;if(!r.ok&&!mine){stage.remove();fail(who,r,start);return}p={...p0,...r.data};face();pane.replaceChildren();words.replaceChildren();
  if(!mine&&p.open===false){put(null);pane.append(h('p',{class:'note'},'Private page. Tap Follow to ask. The bike and posts show after a yes.'));return}
  tabs();r=await K.api.bikes(id);if(!alive())return;if(!r.ok){fail(pane,r,start);return}bikes=r.data;on=bikes.find(b=>b.id===v.args.bike)||bikes[0]||null;const chips=()=>garage.replaceChildren(...(bikes.length>1||mine?[h('div',{class:'lk-strip pf-bikes',role:'group','aria-label':'Bikes'},bikes.map(b=>h('button',{type:'button',class:'lk-chip','aria-pressed':String(b===on),onclick:()=>{if(on===b)return;on=b;v.args.bike=b.id;put(b);chips();if(tab==='mods')show()}},K.nm(b.name))),...(mine?[h('button',{type:'button',class:'lk-chip',onclick:()=>K.go('editBike')},icon('plus'),h('span',null,'Bike'))]:[]))]:[]));chips();put(on);show();
  const[g,d]=await Promise.all([mine?K.api.groups({mine:true}).then(x=>x.ok?x.data.filter(q=>q.state==='in'||q.isOwner):[]):Array.isArray(p.groups)?p.groups:[],K.api.rides({}).then(x=>x.ok?x.data.filter(q=>q.riders?.some(z=>z?.id===id)):[])]);if(!alive())return;
  crew=[...d.map(q=>({ride:true,name:q.title,sub:new Date(q.at).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}),go:()=>K.go('ride',{id:q.id,r:q})})),...g.map(q=>({name:q.name,sub:K.clean(q.city),go:()=>K.go('group',{id:q.id,g:q.about!=null?q:undefined})}))];tabs();if(tab==='groups')show()}
 start()}
const css=K=>{if(!D.getElementById('ff-css'))D.head.append(K.h('style',{id:'ff-css'},CSS))};
/* a part's picture: made ahead, or drawn by the page when that bike is the one that is open */
const partPic=(K,bikeId,slot,id)=>{const u=W.PART_PICS?.[bikeId+'/'+slot+'/'+id],c=K.S?.ctx;if(u)return Promise.resolve(u);if(!c)return Promise.resolve('');try{return Promise.resolve(c.partPic&&(c.bikeId===bikeId||c.partPic.length>2)?c.partPic(slot,id,bikeId):'').then(x=>x||'').catch(()=>'')}catch{return Promise.resolve('')}};

/* ---------- find riders: by name, city or bike, or with a link someone sent ---------- */
function find(v,K){css(K);const{h}=K,L=W.Look,q=h('input',{class:'fld',type:'search',placeholder:'Name, or paste a link','aria-label':'Name, or paste a link',autocomplete:'off',autocapitalize:'none',maxlength:'300',enterkeyhint:'search'}),city=K.citySelect(K.S.me?.city,'Pick a city'),bike=h('select',{class:'fld','aria-label':'Bike'},h('option',{value:''},'Pick a bike'),(K.S.ctx.bikes||[]).map(b=>h('option',{value:b.id},b.full))),list=h('ul',{class:'fr-list'}),msg=h('p',{class:'dim',role:'status'}),slot=h('div');
 let by=v.args.by||'name',t=0,n=0;const r0=v.run;city.setAttribute('aria-label','City');if(K.S.ctx.bikeId)bike.value=K.S.ctx.bikeId;const w=L.words({label:'Find by',items:[{id:'name',name:'Name'},{id:'city',name:'City'},{id:'bike',name:'Bike'}],value:by,on:x=>{x=x?.id||x;by=v.args.by=x;w.pick?.(x);pane(true)}});v.box.append(h('div',{class:'fr'},w,slot,msg,list));
 const pane=focus=>{const e={name:q,city,bike}[by];slot.replaceChildren(e);list.replaceChildren();go();if(focus&&by==='name'||!K.touch&&focus)e.focus({preventScroll:true})};
 const row=x=>{const p=x.person;(K.S.follows||=new Map).set(p.id,x.following||'');const bits=[K.clean(x.city),...(x.bikes||[]).slice(0,2).map(b=>K.model(b.bikeId))].filter(Boolean);return h('li',null,h('button',{type:'button',onclick:()=>K.openPerson(p)},K.avatar(p),h('span',null,h('strong',null,K.nm(p.name)),h('small',null,bits.join(' \u00b7 ')||(p.private?'Private':'')))),addButton(K,p))};
 async function go(){const s=q.value.trim(),me=++n;if(by==='name'){const m=/#hub\/(post|person)\/([\w~%-]{1,120})/.exec(s);if(m){let id=m[2];try{id=decodeURIComponent(id)}catch{}q.value='';m[1]==='post'?K.go('reel',{reel:true,kind:'post',postId:id}):K.go('person',{id,p:{id,name:''}});return}}
  const o=by==='name'?{text:s}:by==='city'?{city:city.value}:{bikeId:bike.value};let near='';if(by==='name'&&s.length<2){const c=K.clean(K.S.me?.city),b=K.S.ctx.bikeId;delete o.text;if(c){o.city=c;near='In '+c}else if(b){o.bikeId=b;near='On a '+K.model(b)}else{list.replaceChildren();msg.textContent='Type a name, or pick City or Bike.';return}}else if(by!=='name'&&!Object.values(o)[0]){list.replaceChildren();msg.textContent='';return}msg.textContent='Looking\u2026';const r=await K.call('find',o);if(!K.S||v.dead||v.run!==r0||me!==n)return;
  if(!r.ok){if(K.gone(r))return;list.replaceChildren();msg.textContent=K.clean(r.message)||'That didn\u2019t load. Try again.';return}const l=(Array.isArray(r.data)?r.data:[]).filter(x=>x?.person?.id&&!K.S.blocked.has(x.person.id));list.replaceChildren(...l.map(row));msg.textContent=near?l.length?near:near+': nobody else yet. Type a name, or send a friend an invite.':l.length?K.many(l.length,'rider'):by==='name'?'Nobody found. Private riders come up only by their whole name.':'Nobody found.'}
 q.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(go,300)});city.addEventListener('change',go);bike.addEventListener('change',go);v.off.push(()=>clearTimeout(t));const typing=v.args.type;v.args.type=false;pane(!K.touch);if(typing&&by==='name')queueMicrotask(()=>q.focus({preventScroll:true}))}

const CSS=`
.ff-host{position:absolute;inset:0}
.ff{--ftop:0px;--fb:var(--tab,0px);--rail:60px;position:absolute;inset:0;overflow:hidden;background:#000;color:#fff;isolation:isolate;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.ff-stage{position:absolute;inset:0}.ff-scroll{position:absolute;inset:0;overflow-y:scroll;overflow-x:hidden;scroll-snap-type:y mandatory;overscroll-behavior:contain;scrollbar-width:none;outline:none}.ff-scroll::-webkit-scrollbar,.ff-strip::-webkit-scrollbar{display:none}.ff-still{overflow:hidden!important}
.ff-slide{position:relative;height:100%;width:100%;scroll-snap-align:start;scroll-snap-stop:always;overflow:hidden;contain:layout paint;display:grid;place-items:center}
.ff-frame{position:relative;width:100%;height:100%;min-height:0;overflow:hidden}
.ff-media{position:absolute;inset:0;overflow:hidden;background:#070505;touch-action:pan-y;transition:transform .26s var(--ease)}.ff-photos{touch-action:pan-x pan-y}
.ff-media img,.ff-vid{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;-webkit-user-drag:none}.ff-fill img,.ff-fill .ff-vid{object-fit:cover}.ff-media img{opacity:0}.ff-media img.on{opacity:1}
.ff-vid{opacity:0;pointer-events:none}.ff-vid.on{opacity:1}
.ff-soft{position:absolute;inset:-4%;width:108%;height:108%;opacity:.42;pointer-events:none}
.ff-shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgb(var(--scrim)/.62),rgb(var(--scrim)/0) 130px),linear-gradient(0deg,rgb(var(--scrim)/.86) var(--fb),rgb(var(--scrim)/.5) calc(var(--fb) + 130px),rgb(var(--scrim)/0) calc(var(--fb) + 300px));transition:opacity .2s}
.ff-big{position:absolute;inset:0;margin:auto;width:84px;height:84px;display:grid;place-items:center;border-radius:50%;background:#0007;opacity:0;transform:scale(1.35);transition:opacity .14s,transform .14s;pointer-events:none}.ff-big .i{width:44px;height:44px;fill:#fff;stroke:none}.ff-held .ff-big{opacity:1;transform:none}
.ff-broke{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:12px;padding:24px 84px;text-align:center;font-size:.9375rem;background:var(--bg)}
.ff-fs.btn{position:absolute;left:12px;bottom:calc(50% + 50cqw/var(--ar,1.78) + 10px);background:#0009;border-color:#fff5;border-radius:22px}.ff-video{container-type:inline-size}
/* top: tabs over the picture */
.ff-find,.ff-crew{position:absolute;z-index:4;left:4px;top:calc(var(--ftop) + 4px);color:#fff}.ff-crew{left:auto;right:4px}.ff-find .i,.ff-crew .i{filter:drop-shadow(0 1px 2px #000a);stroke-width:2}.ff-top{position:absolute;z-index:3;top:var(--ftop);left:0;right:0;display:grid;justify-items:center;pointer-events:none;padding:4px 0 0}.ff-top>*{pointer-events:auto}
.ff-tabs{display:flex}.ff-tabs button{position:relative;min-height:44px;padding:0 10px;border:0;background:none;color:#fff;opacity:.78;font:600 1.1875rem/1 var(--cond);text-shadow:0 1px 4px #000c;white-space:nowrap}.ff-tabs [aria-current]{opacity:1}.ff-tabs [aria-current]::after{content:"";position:absolute;left:10px;right:10px;bottom:2px;height:4px;background:var(--hot)}
.ff-note{margin:0 16px;max-width:34rem;padding:5px 12px;border-radius:14px;background:#000a;font-size:.8125rem;line-height:1.35;text-align:center}.ff-back{justify-self:start;margin:4px 0 0 10px}
.ff-snd{position:absolute;z-index:3;right:8px;top:calc(var(--ftop) + 52px);background:#000a;color:#fff;grid-auto-flow:column}.ff-snd.ff-off{width:auto;border-radius:22px;padding:0 14px 0 11px;gap:7px;font-size:.875rem;font-weight:600}.ff-snd .i{width:22px;height:22px}
/* bottom: who, what, which bike */
.ff-info{position:absolute;z-index:2;left:calc(14px + var(--sl));right:calc(var(--rail) + 18px + var(--sr));bottom:calc(var(--fb) + 14px);display:grid;grid-template-columns:minmax(0,1fr);justify-items:start;gap:5px;text-shadow:0 1px 3px #000b;transition:opacity .16s;pointer-events:none}.ff-info>*{pointer-events:auto;max-width:100%}
.ff-fol{flex:none}.ff-by{display:flex;align-items:center;gap:10px}.ff-who{display:flex;align-items:center;gap:10px;min-height:44px;border:0;background:none;padding:0;color:#fff;text-align:left}.ff-who strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:1.5rem;line-height:1.1;padding-right:3px}.ff-who .avatar{width:38px;height:38px;box-shadow:0 0 0 1.5px #fff;flex:none}
.ff-add{position:relative;isolation:isolate;display:inline-flex;align-items:center;gap:5px;min-height:44px;padding:0 15px 0 12px;border:0;background:none;color:var(--onred);font:800 italic 1.125rem/1 var(--cond);text-transform:uppercase;text-shadow:none;transition:transform .14s var(--pop)}.ff-add::before{content:"";position:absolute;z-index:-1;inset:4px 0;border-radius:4px;background:var(--red);transform:skewX(-12deg)}.ff-add:active{transform:scale(.93)}.ff-add .i{width:18px;height:18px;stroke-width:2.8}.ff-add:not([data-st=""])::before{background:rgb(var(--scrim)/.72);box-shadow:inset 0 0 0 1.5px var(--edge)}.ff-add.pf-add{min-height:50px;padding:0 24px 0 19px;font-size:1.3125rem}.ff-add.pf-add::before{inset:0}
.ff-roll{position:absolute;left:0;right:0;top:46%;height:26px;-webkit-mask-size:64px 26px;mask-size:64px 26px;animation:ff-roll .5s linear infinite}@keyframes ff-roll{to{-webkit-mask-position:64px 50%;mask-position:64px 50%}}
.ff .lk-scene,.pf .lk-scene{left:0}.ff-stop .lk-t{font-size:clamp(2.5rem,13vw,4rem);color:var(--word)}
.ff-cap{font-size:.9688rem;line-height:1.38;overflow-wrap:anywhere;white-space:pre-line;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.ff-cap.ff-open{display:block;max-height:34vh;overflow-y:auto;overscroll-behavior:contain;-webkit-user-select:text;user-select:text}
.ff-morew{border:0;background:none;color:#fff;font-weight:600;padding:12px 10px 12px 0;margin:-12px 0;font-size:.9375rem;position:relative}
.ff-when{font-size:.8438rem;color:#ffffffd9}.ff-state{display:flex;gap:8px;align-items:center;font-size:.875rem;background:#000a;border-radius:14px;padding:5px 12px 5px 8px}.ff-state .i{width:18px;height:18px}
.ff-ride{display:flex;align-items:center;gap:12px;margin-top:5px}.ff-ride .ff-see{flex:none;background:rgb(var(--scrim)/.72);color:#fff;text-shadow:none}.ff-bike{border:0;background:none;color:#fff;text-align:left;padding:0;min-height:44px;overflow:hidden}.ff-bike strong,.ff-bike small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 1.0625rem/1.15 var(--cond)}.ff-bike small{font-weight:500;color:#ffffffdb}

/* right: the buttons */
.ff-rail{position:absolute;z-index:2;right:calc(6px + var(--sr));bottom:calc(var(--fb) + 14px);width:var(--rail);display:grid;justify-items:center;gap:6px;transition:opacity .16s}
.ff-act{display:grid;justify-items:center;gap:0;min-width:48px;border:0;background:none;padding:2px 0;color:#fff;font:600 1rem/1.1 var(--cond);font-variant-numeric:tabular-nums;text-shadow:0 1px 3px #000c}.ff-act i{display:grid;place-items:center;width:46px;height:44px;transition:transform .16s var(--pop)}.ff-act:active i{transform:scale(.86)}.ff-act .i{width:32px;height:32px;stroke-width:1.9;filter:drop-shadow(0 1px 3px #000c)}.ff-act span:empty{display:none}
.ff-like .i{fill:#fff3}.ff-like[aria-pressed=true] .i{fill:#ff3346;stroke:#ff3346;animation:ff-pop .32s var(--ease)}@keyframes ff-pop{40%{transform:scale(1.28)}}
.ff-burst{position:absolute;z-index:4;left:var(--bx);top:var(--by);width:104px;height:104px;margin:-68px 0 0 -52px;pointer-events:none;rotate:var(--tilt);animation:ff-burst .8s var(--ease) both}.ff-burst .i{width:100%;height:100%;fill:#ff3346;stroke:none}@keyframes ff-burst{0%{transform:scale(.3);opacity:0}18%{transform:scale(1.12);opacity:1}32%{transform:scale(1)}62%{transform:scale(1);opacity:1}100%{transform:translateY(-56px) scale(1.25);opacity:0}}
/* the line along the bottom */
.ff-scrub{position:absolute;z-index:3;left:0;right:0;bottom:var(--fb);height:18px;touch-action:pan-y;cursor:pointer}.ff-scrub::before,.ff-scrub>i{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;background:#ffffff3d}.ff-scrub>i{background:#fff;transform:scaleX(0);transform-origin:0 0;transition:transform .26s linear}.ff-scrub>i.ff-jump{transition:none}.ff-grab::before,.ff-grab>i{height:8px}.ff-scrub output{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);font-size:1.375rem;font-weight:600;font-variant-numeric:tabular-nums;text-shadow:0 1px 4px #000;opacity:0;white-space:nowrap}.ff-grab output{opacity:1}
.ff-wait::before{animation:ff-wait 1s linear infinite;background:linear-gradient(90deg,#fff2 30%,#fff 50%,#fff2 70%) 0 0/200% 100%}@keyframes ff-wait{from{background-position:100% 0}to{background-position:-100% 0}}
/* photos */
.ff-strip{position:absolute;inset:0;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}.ff-strip>div{position:relative;flex:0 0 100%;scroll-snap-align:start;scroll-snap-stop:always}
.ff-seg{position:absolute;z-index:3;left:10px;right:10px;bottom:calc(var(--fb) + 5px);display:flex;gap:4px;pointer-events:none}.ff-seg i{flex:1;height:3px;border-radius:2px;background:#ffffff4d}.ff-seg .on{background:#fff}.ff-num{position:absolute;z-index:3;left:14px;top:calc(var(--ftop) + 60px);background:#000a;border-radius:14px;padding:4px 11px;font-size:.875rem;font-weight:600;font-variant-numeric:tabular-nums}
.ff-l,.ff-r{position:absolute;z-index:3;top:calc(50% - 22px);left:10px}.ff-r{left:auto;right:10px}@media(hover:none){.ff-l,.ff-r{display:none}}
/* before and after */
.ff-pair{display:grid;place-items:center;cursor:ew-resize}.ff-two{--x:50%;position:relative;width:min(100%,100cqh*var(--ar,.8));aspect-ratio:var(--ar,.8);max-height:100%;overflow:hidden}.ff-pair{container-type:size}.ff-pair .ff-two img{object-fit:cover}.ff-pair.ff-fill .ff-two{width:100%;height:100%;aspect-ratio:auto}
.ff-cut{position:absolute;inset:0;clip-path:inset(0 calc(100% - var(--x)) 0 0)}.ff-grip{position:absolute;top:0;bottom:0;left:var(--x);width:44px;margin-left:-22px;touch-action:pan-y;outline-offset:-3px}.ff-grip::before{content:"";position:absolute;left:21px;top:0;bottom:0;width:2px;background:#fff;box-shadow:0 0 6px #000a}.ff-grip i{position:absolute;top:calc(50% - 23px);left:-1px;width:46px;height:46px;border-radius:50%;background:#fff;color:#111;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 12px #0009}.ff-grip .i{width:18px;height:18px;stroke-width:2.4;margin:0 -1px}
.ff-ease .ff-cut{transition:clip-path .38s var(--ease)}.ff-ease .ff-grip{transition:left .38s var(--ease)}
.ff-tag{position:absolute;top:14px;padding:5px 12px;border-radius:14px;background:#000b;font-weight:600;font-size:.875rem;transition:opacity .2s}.ff-tb{left:12px}.ff-ta{right:12px}.ff-two[data-at=after] .ff-tb,.ff-two[data-at=before] .ff-ta{opacity:0}.ff-pair.ff-fill .ff-tag{top:calc(var(--ftop) + 62px)}
/* a build that turns, and words alone */
.ff-spin{background:radial-gradient(70% 34% at 50% 40%,#5d6067 0,#3c3e43 40%,#1e2022 75%,var(--bg)00 100%),var(--bg)}.ff-spin{cursor:grab}.ff-spin .ff-soft{display:none}.ff-floor{position:absolute;left:0;right:0;top:40%;aspect-ratio:1.5;transform:translateY(-50%);-webkit-mask-image:linear-gradient(#0000,#000 16%,#000 84%,#0000);mask-image:linear-gradient(#0000,#000 16%,#000 84%,#0000)}.ff-floor canvas{position:absolute;inset:0;width:100%;height:100%}
.ff-back9::after{content:"";position:absolute;inset:0;background:rgb(var(--scrim)/.42)}.ff-back9>*{position:relative;z-index:1}.ff-back9>.lk-bg{position:absolute;inset:0;z-index:0}.ff-media.ff-words{position:absolute;display:grid;align-content:center;justify-items:start;gap:14px;padding:calc(var(--ftop) + 100px) calc(var(--rail) + 24px) calc(var(--fb) + 110px) 20px}p.ff-words{font-weight:600;letter-spacing:-.015em;line-height:1.25;overflow-wrap:anywhere;white-space:pre-line;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;font-size:2.75rem;-webkit-line-clamp:9}p.ff-words.lk-t{line-height:.98;letter-spacing:-.01em}p.ff-words[data-n="2"]{font-size:1.4375rem;-webkit-line-clamp:12}p.ff-words[data-n="3"],p.ff-words[data-n="4"]{font-size:1.125rem;font-weight:500;line-height:1.4;-webkit-line-clamp:12}
/* loading, the end, nothing here */
.ff-ghost{background:var(--bg)}.ff-ghost i{position:absolute;left:16px;bottom:52px;width:56%;height:13px;border-radius:7px;background:#ffffff1f;animation:ff-ghost 1.3s ease-in-out infinite alternate}.ff-ghost i:nth-child(2){bottom:28px;width:38%}.ff-ghost i:first-child{bottom:80px;width:40px;height:40px;border-radius:50%}@keyframes ff-ghost{to{opacity:.35}}.ff-slowly{position:absolute;bottom:132px;left:16px;right:16px;font-size:.9375rem}
.ff-stop{display:grid;align-content:end;padding:90px 20px calc(var(--fb) + 28px)}.ff-say9{position:relative;z-index:2;display:grid;gap:12px;justify-items:start;text-shadow:0 1px 8px rgb(var(--scrim)/.8)}.ff-say9 p{max-width:30ch}.ff-say9 .row{margin-top:4px;align-items:center}
.ff-step{display:none}
.ff-why{position:absolute;z-index:4;left:12px;right:12px;top:calc(var(--ftop) + 56px);display:flex;gap:10px;align-items:center;background:#17191cf5;border-radius:12px;padding:10px 8px 10px 16px;font-size:.9375rem;max-width:34rem;margin:auto}
/* sheets */
.ff-sheet{position:absolute;z-index:5;left:0;right:0;bottom:0;max-height:min(64%,560px);display:grid;grid-template-rows:auto minmax(0,1fr) auto;background:var(--panel);color:var(--ink);border-radius:16px 16px 0 0;transform:translateY(102%);transition:transform .26s var(--ease)}.ff-sheet.on{transform:none}.ff-tall{height:64%;max-height:none}
.ff-shead{position:relative;display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;min-height:54px;padding:6px 6px 0;touch-action:none}.ff-shead>i{position:absolute;left:50%;top:7px;width:36px;height:4px;margin-left:-18px;border-radius:2px;background:#62676e}.ff-shead h2{grid-column:2;font-size:1rem;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ff-sbody{overflow-y:auto;overscroll-behavior:contain;padding:4px 16px 18px;-webkit-user-select:text;user-select:text}.ff-sbody .ff-see{margin:4px 0;color:var(--hot);text-decoration-color:currentColor}
.ff-none{color:var(--dim);text-align:center;padding:36px 12px}.ff-talk li{display:grid;grid-template-columns:36px minmax(0,1fr) 44px;gap:12px;padding:9px 0}.ff-talk li>.ib{margin:-6px -8px 0 0;color:var(--dim)}.ff-face{border:0;background:none;padding:0;width:36px;height:44px;display:block}.ff-face .avatar,.ff-say .avatar{width:36px;height:36px;font-size:1rem}.ff-cby{font-size:.8438rem;color:var(--dim)}.ff-cby strong{color:#d3d6da}.ff-ctx{overflow-wrap:anywhere;white-space:pre-line;overflow:hidden;overflow:clip}
.ff-say{display:grid;grid-template-columns:36px minmax(0,1fr) 44px;gap:8px;align-items:end;padding:9px 8px 9px 14px;border-top:1px solid var(--line)}.ff-say .avatar{margin-bottom:4px}.ff-say .fld{min-height:44px;resize:none;border-radius:22px;padding:10px 16px;font-size:1rem;margin:0}.ff-send{color:var(--hot)}.ff-send:disabled{color:#7d838b}
.ff-rows button{display:flex;gap:16px;align-items:center;width:100%;min-height:52px;border:0;background:none;text-align:left;padding:4px 2px;font-size:1.0313rem}.ff-rows span{overflow:hidden;text-overflow:ellipsis}.ff-bad{color:var(--bad)}
.ff:not(.ff-wide).ff-talking .ff-info,.ff:not(.ff-wide).ff-talking .ff-rail,.ff:not(.ff-wide).ff-talking .ff-shade,.ff:not(.ff-wide).ff-talking .ff-top,.ff:not(.ff-wide).ff-talking .ff-snd,.ff:not(.ff-wide).ff-talking .ff-find,.ff:not(.ff-wide).ff-talking .ff-crew,.ff:not(.ff-wide).ff-talking .ff-scrub{opacity:0;pointer-events:none}.ff:not(.ff-wide).ff-talking .ff-slide *{pointer-events:none}.ff:not(.ff-wide).ff-talking .ff-media{pointer-events:auto}
/* a phone on its side */
.ff-low .ff-cap{display:none}.ff-low .ff-rail{grid-auto-flow:column;bottom:16px;width:auto}.ff-low .ff-info{right:310px}.ff-low .ff-media.ff-words{padding:56px 20px 90px}
/* a computer: a phone-width stage in the middle, buttons beside it */
.ff-wide{background:var(--bg)}.ff-wide .ff-frame{overflow:visible;width:auto;height:calc(100% - 32px);aspect-ratio:9/16;max-width:calc(100% - 240px)}.ff-wide .ff-media,.ff-wide .ff-shade,.ff-wide .ff-ghost,.ff-wide .ff-stop{border-radius:14px}.ff-wide .ff-top{top:20px;left:50%;right:auto;transform:translateX(-50%);max-width:min(100%,calc((100% - 32px)*.5625))}.ff-wide .ff-rail{right:auto;left:calc(100% + 14px);bottom:8px;gap:12px}.ff-wide .ff-info{right:16px}.ff-wide{--fb:0px}.ff-wide .ff-find{left:18px;top:18px}.ff-wide .ff-crew{left:66px;right:auto;top:18px}
.ff-wide .ff-snd{top:18px;right:auto;left:calc(50% + var(--w)/2 + 14px);background:#ffffff1a}.ff-wide .ff-step{display:grid;gap:10px;position:absolute;left:min(calc(50% + var(--w)/2 + 96px),calc(100% - 62px));top:calc(50% - 54px)}.ff-wide.ff-sheeted .ff-step{display:none}.ff-wide .ff-step .ib{width:50px;height:50px}.ff-up .i{transform:rotate(-90deg)}.ff-down .i{transform:rotate(90deg)}
@media(hover:hover){.ff-act:hover .i{color:var(--hot)}}
.ff-wide .ff-sheet{left:auto;right:0;top:0;bottom:0;width:min(400px,46%);height:auto;max-height:none;border-radius:0;transform:translateX(102%);box-shadow:-1px 0 var(--line)}.ff-wide .ff-sheet.on{transform:none}.ff-wide .ff-shead>i{display:none}.ff-wide.ff-sheeted .ff-stage{right:min(400px,46%)}
.ff-reel.ff-wide .ff-top{left:16px;transform:none}
@media(max-width:350px){.ff-tabs button{padding:0 8px;font-size:.9375rem}.ff{--rail:56px}}
/* the page around it: the picture goes behind the tab bar and the clock */
body.feeding #scr{bottom:0}body.feeding:not(.live) #scr{top:0}body.feeding:not(.live) .ff{--ftop:var(--st,0px)}body.feeding.kb #scr{bottom:var(--kb,0px)}body.feeding.kb .ff{--fb:0px}.ff-sheet{padding-bottom:var(--fb)}
/* the grid on a profile */
/* a rider's page: the bike first */
.pf{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}.pf-stage{position:relative;height:min(55vh,560px);margin:0 calc(-1*clamp(16px,3vw,32px));overflow:hidden;color:#fff;background:var(--bg)}.hub-sub:has(+.pf){position:relative;z-index:3;margin-bottom:-60px}.hub-sub:has(+.pf) .h1{visibility:hidden}
.hub:has(>.pf){position:relative;padding-top:0}.hub-sub:has(+.pf){padding-top:8px}
.hub-head:has(~.pf){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0}.hub-words:has(~.pf){position:absolute;z-index:3;top:8px;left:0;right:0;margin:0;color:#fff;text-shadow:0 1px 6px #000}.hub-words:has(~.pf) button{color:#fff}.hub:has(>.pf)>.hub-why{margin-top:64px}
.pf-view{position:absolute;inset:0;z-index:1}.pf-live{position:absolute;inset:0;opacity:0;transition:opacity .24s}.pf-view.on .pf-live{opacity:1}.pf-view.on .pf-card{display:none}.pf-card{position:absolute;inset:0;display:grid;place-items:center}.pf-card img{width:100%;height:100%;object-fit:cover;display:block}
.pf-stage::after{content:"";position:absolute;z-index:1;inset:0;pointer-events:none;background:linear-gradient(rgb(var(--scrim)/.74),rgb(var(--scrim)/0) 120px),linear-gradient(0deg,rgb(var(--scrim)/.8),rgb(var(--scrim)/0) 130px)}.hub-sub:has(+.pf) .ib{color:#fff;filter:drop-shadow(0 1px 4px rgb(var(--scrim)/.9))}
.pf-hud{position:absolute;z-index:2;left:clamp(16px,3vw,32px);right:clamp(16px,3vw,32px);bottom:12px;display:flex;align-items:end;justify-content:space-between;gap:12px;text-shadow:0 1px 6px #000;pointer-events:none}.pf-hud>*{pointer-events:auto}.pf-name9{border:0;background:none;padding:0;color:#fff;text-align:left;min-height:44px}.pf-name9 strong,.pf-name9 small{display:block;font:600 1.25rem/1.15 var(--cond)}.pf-name9 small{font-size:1.0625rem;font-weight:500}.pf-hud .lk-chip{flex:none;background:rgb(var(--scrim)/.72);color:#fff}
.pf-who{display:grid;gap:12px}.pf-id{display:grid;grid-template-columns:64px minmax(0,1fr);gap:14px;align-items:center}.pf-id .avatar{width:64px;height:64px;font-size:1.5rem;box-shadow:0 0 0 3px var(--red)}.pf-name{font-size:clamp(2rem,9.5vw,3.25rem);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;padding:2px 4px 2px 0}
.pf-nums{display:flex;gap:28px}.pf-nums .lk-num{display:block;font-size:2.125rem}.pf-nums small{font:500 1.0625rem/1 var(--cond);color:var(--dim)}.pf-bio{white-space:pre-line;overflow-wrap:anywhere}.pf-acts>*{flex:0 1 auto!important}
.pf .lk-strip{margin:0 calc(-1*clamp(16px,3vw,32px));padding-inline:clamp(16px,3vw,32px)}.pf-pane{min-height:40vh}.pf-cols span{display:grid;justify-items:center;gap:4px;width:58px;text-align:center}.pf-cols small{font:500 .9375rem/1.1 var(--cond)}
.pf-list li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:center;min-height:56px;padding:8px 0;border-top:1px solid var(--line)}.pf-list strong,.pf-list small{display:block;overflow-wrap:anywhere}.pf-list strong{font-weight:500}.pf-list small{color:var(--dim)}.pf-list a{display:inline-flex;align-items:center;gap:4px;min-height:44px;color:var(--hot);font:600 1.125rem/1 var(--cond);text-decoration:none}.pf-list a .i{width:17px;height:17px}
.pf-bikes .lk-chip[aria-pressed=true]{background:var(--raise);color:var(--ink);box-shadow:inset 0 0 0 2px var(--hot)}
.pf-part{display:grid;gap:12px;justify-items:start}.pf-pic{width:100%;max-height:240px;object-fit:contain;background:var(--raise);border-radius:8px}.pf-stock{padding:18px 0}
.pf-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:10px;margin-top:10px}.pf-row button{text-align:left;border:0;border-radius:10px;padding:14px;background:var(--raise);display:grid;gap:3px}.pf-row strong,.pf-row small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pf-row small{color:var(--dim)}.pf-row .i{color:var(--hot)}
@media(min-width:900px){.pf-who{grid-template-columns:minmax(0,1fr) auto;align-items:center}.pf-bio{grid-column:1/-1}}
.fr .lk-strip{margin:0 -18px}
/* find riders */
.fr{display:grid;gap:14px;max-width:44rem}.fr-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.fr-list li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px 0}.fr-list li>button:first-child{display:grid;grid-template-columns:52px minmax(0,1fr);gap:12px;align-items:center;border:0;background:none;padding:0;text-align:left;min-height:56px}.fr-list .avatar{width:52px;height:52px}.fr-list strong,.fr-list small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fr-list small{color:var(--dim);font-size:.875rem}
.ff-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;margin:0 calc(-1*clamp(16px,3vw,32px))}.ff-grid button{position:relative;display:grid;place-items:center;width:100%;aspect-ratio:3/4;border:0;padding:0;overflow:hidden;background:var(--raise);color:#fff}.ff-grid img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.ff-grid button>p{padding:12px;font-size:.875rem;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:6;overflow-wrap:anywhere;text-align:left}
.ff-gm,.ff-gn,.ff-gw{position:absolute;display:inline-flex;align-items:center;gap:3px;font-size:.8125rem;font-weight:600;text-shadow:0 1px 3px #000c;font-variant-numeric:tabular-nums}.ff-gm{right:6px;top:5px}.ff-gn{left:6px;bottom:5px}.ff-gw{left:0;right:0;bottom:0;justify-content:center;background:#000b;padding:5px}.ff-gm .i,.ff-gn .i,.ff-gw .i{width:15px;height:15px}.ff-gn .i{fill:#fff}
.ff-gfoot{display:grid;justify-items:center;gap:10px;padding:16px 0}.ff-gnone{display:grid;justify-items:center;gap:12px;padding:32px 0;color:var(--dim);text-align:center}.ff-gnone>.i{width:36px;height:36px}@media(min-width:900px){.ff-grid{gap:4px;max-width:900px}}
@media(prefers-reduced-motion:reduce){.ff-burst{opacity:1}}
@media(forced-colors:active){.ff-act[aria-pressed=true],.ff-tabs [aria-current]{outline:2px solid Highlight}}
`;
W.HubFeed={view,profile,find,grid,PAIR,forget(){last=null}};
})();

;(window.BYB_PARTS=window.BYB_PARTS||{})["ui/feed.js"]="ed92f88542d5";
