/* Rip Volts: profiles, posts, groups, rides, live location and safety tools. One interface, three homes.
   Load after app-shell.js. It draws nothing: screens call it. Every text it hands out was typed by people: put it on the page with textContent.

   window.Community
     ready          Promise -> status. It takes at most 12 seconds
     status()       {says: true sentences for this home, see below, mode:"supabase"|"claude"|"device", can:{post,video,groups,rides,live}, why, needs:""|"signin"|"join", owner, moderator, minAge, limits, uid}
                    why is ready to show. needs says which screen comes first. Ask again after onChange(fn) -> stop().
   Every call resolves {ok, code, data, message} and never throws. message is ready to show, "" when there is nothing to say.
   A failed list call still has an empty list in data. A failed feed has {items:[],next:null}. Dates are ISO text.

   Joining (his website and phone apps)
     signIn({email})                        someone who joined before. A 6-digit code is mailed
     signIn({email,birthYear,invite})       someone new. Ask the year first, then the invite code, and the email last
     confirm({code,name,agree})             the mailed code. name and agree (the rules box) only for someone new
     join({name,agree,birthYear,invite})    when needs is "join"
     signOut()
   On the claude.ai page there is no sign-in: the first saveMe also takes {birthYear, agree:true}.
     rules, reasons, cities                 the rules in plain words, [{id,label}] for report(), [{name,county,lon,lat}]
   People and bikes
     me() -> {id,name,bio,city,photo,photoWaiting,private,under18,owner,moderator,asking} or null     moderator: may look at reports (the owner too). owner: also codes and moderators
     saveMe({name,bio,city,photo,private})  only what you pass changes. photo: a File, or "" to remove it. city: a name from cities
     profile(id) -> {id,name,photo,bio,city,private,open,mine,following:""|"asked"|"ok",posts,followers,likes,groups:[{id,name,city}]}   open false: a private profile
     find({text,city,bikeId}) -> [{person,city,bikes:[{bikeId,name}],following}]   by part of a name, a city or a bike. A private rider only by the whole name. Blocked people and anyone under 18 never
     saveBike({id,bikeId,name,build,miles,photo}) -> {id}   with an id all of it is replaced; leave photo out to keep the old one
        bikes(userId) -> [{id,bikeId,name,build,miles,photo,mine}]      removeBike(id)
   Posts
     feed({kind:"new"|"near"|"following"|"bike"|"person"|"group"|"groups"|"post",bikeId,userId,groupId,postId,cursor}) -> {items,next}   newest first. next goes back in as cursor
       group: one group's posts. groups: posts from every group I'm in. Group posts show nowhere else, except in my own "person" list. An unknown kind shows nothing
       item {id,text,at,area,status:"live"|"review"|"hidden",mine,canRemove,groupId,group,author:{id,name,photo,private}|null,bike:{id,bikeId,name,build}|null, following:""|"asked"|"ok"|null (the writer, by me; missing on claude.ai),
             media:[{kind:"photo"|"video",url,cover,w,h,seconds}],likes,liked,comments}      review: only its author sees it for now
     post({text,files,bikeRef,area,groupId,onProgress,signal}) -> {id,status}     groupId: only people in that group see it. files: Files, or what media.prepare gave back
       onProgress({step:"prepare"|"upload"|"check"|"save",file,files,part:0..1|null})   part null: no number is known
       when it fails, data.retry() goes on from where it stopped and data.draft holds the saved words
     removePost(id)  (also for the organizer of its group)  like(id,on) -> {likes,liked}  comments(id) -> [{id,text,at,mine,canRemove,author}]  comment(id,text)  removeComment(id)
     follow(id,on) -> {state}     followers() -> [{person,state}]     answerFollower(userId,on)
     drafts() saveDraft({id,text,area,bikeRef}) removeDraft(id)      kept on this device only, words only
   Groups: join is "ask" or "invite"
     groups({city,mine}) -> [{id,name,about,city,join,cover,owner,isOwner,state:""|"asked"|"invited"|"in",members,asking,status}]
     createGroup({name,about,city,join,cover}) -> {id}     join(id) -> {state}     leave(id)     closeGroup(id)
     members(id) -> [{person,state,owner}]     approve(id,userId,on)   on: let them in or invite them. off: no, or take them out
   Rides
     rides({groupId,city,from}) -> [{id,groupId,group,city,title,at,place:{kind:"spot"|"point"|"gone",name,lon,lat,emoto,rules},pace,note,by,mine,canCancel,going,imGoing,riders,helmet}]
     createRide({groupId,title,at,spotId | lon+lat,pace:"easy"|"medium"|"fast",note})   rsvp(id,on) -> {going}   cancelRide(id)
   Live location: off until goLive, seen only by people in that one group, 60 minutes to start and 4 hours at most
     goLive({groupId,minutes}) -> {groupId,until}   sendSpot({lon,lat,acc})   stopLive()   live() -> {state:"checking"|"on"|"off",on,checking,here,groupId,until,ended}
     checking: the server hasn't said yet, so don't say off. on without here: it runs, but this page isn't sending (after a reload). Restart sending or it ends in 20 seconds.
     A spot disappears 2 minutes after the last fresh point. ended: why it stopped, ready to show
     watchLive(groupId,cb) -> {stop}      cb([{id,name,photo,lon,lat,acc,at,until}])
   Bike photos: readPhoto({bikeId,photo,signal}) -> the answer photo.js expects. photo: the blob from BikePhoto.prepare
     photoAsk(bikeId) -> what BikePhoto.read takes as ask. await ask.limits() -> {images:bool, left, message}. images false: no button, tapping still works
     Before the first one, tell the rider that the photo goes to Claude, made by Anthropic, and get a yes.
   says: {post,group,askGroup,inviteGroup,ride,block,remove,hide,live,location,private}, each a true sentence for this home. media.says: {photo,video}
   Safety: report({kind:"person"|"post"|"comment"|"group"|"ride"|"bike",id,why,note})  block(userId)  unblock(userId)  blocked()  deleteAccount()
   Moderators and owner: reports()  hide(kind,id,on)     Owner: helpers() -> [{id,name}]  helper(userId,on)  invites() -> {open,codes}  makeInvite({uses,days,note}) -> {code}  revokeInvite(code)  setOpen(on)
   Media: media.pick({kind,multiple,camera})  media.recorder({facing})  media.prepare(file,{from,to,coverAt,onProgress,signal})  see that part below.

   join(id) asks to join a group, or says yes to an invitation. join({...}) with an object joins the community. */
(function(){
'use strict';
const W=window,D=W.document;
/* the file checker, the same text the server runs */
/*MEDIA-START*/
const MEDIA=(()=>{
const txt=(u,a,n)=>{let s='';for(let i=a;i<a+n&&i<u.length;i++)s+=String.fromCharCode(u[i]);return s};
const view=u=>new DataView(u.buffer,u.byteOffset,u.byteLength);
const bad=m=>{throw new Error(m)};
/* a place written as +27.9506-082.4572, the way phones write it into videos */
const PLACE=/[+-]\d{1,3}\.\d+[+-]\d{1,3}\.\d+|location|\bgps/i;

/* ---- JPEG ---- */
function jpeg(u){
 const cut=[];let p=2,end=-1,gps=false,frame=false,w=0,h=0;const d=view(u);
 while(p+2<=u.length){
  if(u[p]!==0xFF)bad('broken');const m=u[p+1];if(m===0xFF){p++;continue}if(m===0xD9){end=p+2;break}if(p+4>u.length)bad('broken');
  const n=d.getUint16(p+2);if(n<2||p+2+n>u.length)bad('broken');
  /* 0: basics, 2: colors, 14: Adobe colors. All other notes go: Exif, XMP, maker's notes, comments */
  if((m>=0xE1&&m<=0xEF&&m!==0xEE&&!(m===0xE2&&txt(u,p+4,11)==='ICC_PROFILE'))||m===0xFE){cut.push([p,p+2+n]);if(m===0xE1)gps=gps||PLACE.test(txt(u,p+4,n-2))||hasGps(u,p+4,n-2)}
  if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC){if(n<8)bad('broken');frame=true;h=Math.max(h,d.getUint16(p+5));w=Math.max(w,d.getUint16(p+7))}
  p+=2+n;
  if(m===0xDA){while(p<u.length-1&&!(u[p]===0xFF&&u[p+1]!==0&&!(u[p+1]>=0xD0&&u[p+1]<=0xD7)&&u[p+1]!==0xFF))p++}}
 if(end<0||!frame)bad('broken');
 return{type:'jpeg',w,h,cut,end,location:gps,extra:cut.length>0||end<u.length}}
function hasGps(u,a,n){if(txt(u,a,4)!=='Exif')return false;const t=a+6,le=u[t]===0x49,d=view(u);try{const o=t+d.getUint32(t+4,le),c=d.getUint16(o,le);for(let i=0;i<c;i++)if(d.getUint16(o+2+i*12,le)===0x8825)return true}catch{return true}return false}

/* ---- MP4 and MOV ----
   Every box is walked to its end. Only boxes on these lists may hold anything; whatever else is found is a note and gets blanked,
   and so is every byte of picture data that no picture or sound track points to. */
const filled=(u,a,z)=>{for(let i=a;i<z;i++)if(u[i])return true;return false};
function boxes(u,a,z){const d=view(u),r=[];let p=a;
 while(p+8<=z){let n=d.getUint32(p),h=8;const type=txt(u,p+4,4);if(n===1){if(p+16>z)bad('broken');n=d.getUint32(p+8)*4294967296+d.getUint32(p+12);h=16}else if(n===0){if(!filled(u,p,z)){p=z;break}n=z-p}
  if(n<h||p+n>z)bad('broken');r.push({type,at:p,from:p+h,to:p+n});p+=n;if(r.length>20000)bad('broken')}
 if(p<z&&filled(u,p,z))bad('loose data');
 return r}
const kid=(u,b,t)=>b&&boxes(u,b.from,b.to).find(x=>x.type===t);
const deep=(u,b,...p)=>p.reduce((x,t)=>kid(u,x,t),b);
const set=t=>new Set(t.split(' ')),PAD=set('free skip wide'),ONLY={top:set('ftyp moov mdat moof mfra sidx styp'),moov:set('mvhd trak mvex'),mvex:set('mehd trex trep'),trak:set('tkhd edts mdia tref'),mdia:set('mdhd hdlr minf elng'),minf:set('vmhd smhd hdlr dinf stbl gmhd nmhd'),
 stbl:set('stsd stts ctts stss stsc stsz stco co64 sdtp sbgp sgpd cslg stps'),moof:set('mfhd traf'),traf:set('tfhd tfdt trun sbgp sgpd subs saiz saio'),
 entry:set('avcC hvcC vpcC av1C dvcC dvvC dvwC colr pasp fiel btrt clap mdcv clli cclv amve hvcE SmDm CoLL')};
function mp4(u){
 const d=view(u),wipe=[],tracks=new Map,times=[],used=[];let extra=false,location=false;
 const note=b=>{if(!filled(u,b.from,b.to))return;wipe.push(b);extra=true;const t=txt(u,b.from,Math.min(b.to-b.from,2e6));if(PLACE.test(t)||/\u00a9xyz|loci/.test(t)||/gps/i.test(b.type))location=true};
 const walk=(b,name)=>boxes(u,b.from,b.to).filter(x=>ONLY[name].has(x.type)||(note(x),false));
 const top=boxes(u,0,u.length).filter(x=>ONLY.top.has(x.type)||(note(x),false)),moov=top.find(b=>b.type==='moov');if(!moov||top.filter(b=>b.type==='moov').length>1)bad('broken');const ft=top.find(b=>b.type==='ftyp');
 const long=(p,v)=>v?d.getUint32(p)*4294967296+d.getUint32(p+4):d.getUint32(p);
 const dur=b=>{const v=u[b.from];times.push([b.from+4,v?16:8]);const s=d.getUint32(b.from+(v?20:12)),x=long(b.from+(v?24:16),v);return{scale:s||1,n:x===4294967295||x>=18446744073709551000?0:x}};
 let secs=0;const mk=walk(moov,'moov'),mv=mk.find(b=>b.type==='mvhd');if(!mv)bad('broken');{const x=dur(mv);secs=x.n/x.scale}
 for(const b of mk){
  if(b.type!=='trak')continue;
  const tkids=walk(b,'trak'),mdia=tkids.find(x=>x.type==='mdia');if(!mdia)bad('broken');const mkids=walk(mdia,'mdia'),hd=mkids.find(x=>x.type==='hdlr'),mh=mkids.find(x=>x.type==='mdhd'),minf=mkids.find(x=>x.type==='minf'),tk=tkids.find(x=>x.type==='tkhd');if(!hd||!mh||!tk||!minf)bad('broken');
  const kind=txt(u,hd.from+8,4),av=kind==='vide'||kind==='soun',st=(av?walk(minf,'minf'):boxes(u,minf.from,minf.to)).find(x=>x.type==='stbl');if(!st)bad('broken');if(av)walk(st,'stbl');
  times.push([tk.from+4,u[tk.from]?16:8]);
  /* the track's label can hold any words */
  if(av&&filled(u,Math.min(hd.from+24,hd.to),hd.to))times.push([hd.from+24,hd.to-hd.from-24]);
  const di=kid(u,minf,'dinf');if(av&&di&&di.to-di.from>64)bad('data track');
  const m=dur(mh),id=d.getUint32(tk.from+(u[tk.from]?20:12)),sd=kid(u,st,'stsd'),tt=kid(u,st,'stts');let n=0;
  if(tt){const c=d.getUint32(tt.from+4);if(tt.from+8+c*8>tt.to)bad('broken');for(let i=0;i<c;i++)n+=d.getUint32(tt.from+8+i*8)*d.getUint32(tt.from+12+i*8)}
  /* a picture track's description: known parts only. 78 bytes come before them */
  if(kind==='vide'&&sd)for(const q of boxes(u,sd.from+8,sd.to)){if(q.from+78<=q.to)for(const x of boxes(u,q.from+78,q.to))if(!ONLY.entry.has(x.type))note(x);if(filled(u,q.from+42,q.from+74))times.push([q.from+42,32])}
  const t={id,kind,scale:m.scale,codec:sd?txt(u,sd.from+12,4):'',n:Math.max(n,m.n),box:b,st,av};if(tracks.has(id))bad('broken');tracks.set(id,t);
  if(!av){extra=true;if(kind!=='tmcd')location=true}else for(const r of samples(u,t))used.push(r)}
 /* pieces, the way browsers record */
 const trex=new Map,mvex=mk.find(b=>b.type==='mvex');if(mvex)for(const x of walk(mvex,'mvex'))if(x.type==='trex')trex.set(d.getUint32(x.from+4),[d.getUint32(x.from+12),d.getUint32(x.from+16)]);
 for(const mf of top.filter(b=>b.type==='moof')){let next=mf.at;for(const tf of walk(mf,'moof')){if(tf.type!=='traf')continue;
  const tk=walk(tf,'traf'),hd=tk.find(x=>x.type==='tfhd');if(!hd)bad('broken');const fl=d.getUint32(hd.from)&0xFFFFFF,id=d.getUint32(hd.from+4),t=tracks.get(id);if(!t)bad('broken');t.pieces=true;
  let q=hd.from+8,base=fl&0x20000?mf.at:next;if(fl&1){base=d.getUint32(q)*4294967296+d.getUint32(q+4);q+=8}if(fl&2)q+=4;let def=(trex.get(id)||[0,0])[0],size=(trex.get(id)||[0,0])[1];if(fl&8){def=d.getUint32(q);q+=4}if(fl&16)size=d.getUint32(q);
  const td=tk.find(x=>x.type==='tfdt');let sum=td?long(td.from+4,u[td.from]):t.sum||0,at=base;
  for(const tr of tk){if(tr.type!=='trun')continue;const f=d.getUint32(tr.from)&0xFFFFFF,c=d.getUint32(tr.from+4);let r=tr.from+8;if(f&1){at=base+d.getInt32(r);r+=4}if(f&4)r+=4;const step=(f&0x100?4:0)+(f&0x200?4:0)+(f&0x400?4:0)+(f&0x800?4:0);if(r+c*step>tr.to||(!step&&c>1e6))bad('broken');
   let len=0;for(let i=0;i<c;i++,r+=step){sum+=f&0x100?d.getUint32(r):def;len+=f&0x200?d.getUint32(r+(f&0x100?4:0)):size}
   if(at<0||at+len>u.length)bad('broken');if(t.av)used.push([at,at+len]);at+=len}
  next=at;t.sum=sum;t.n=Math.max(t.n,sum)}}
 /* anything in the picture data that no track points to. Some cameras keep their GPS log there */
 used.sort((a,b)=>a[0]-b[0]);const loose=[];
 for(const m of top.filter(b=>b.type==='mdat')){let p=m.from;for(const[a,z]of used){if(z<=p)continue;if(a>=m.to)break;if(a>p&&filled(u,p,a))loose.push([p,a]);p=Math.max(p,z)}if(p<m.to&&filled(u,p,m.to))loose.push([p,m.to])}
 if(loose.length){extra=true;if(loose.some(([a,z])=>PLACE.test(txt(u,a,Math.min(z-a,2e6)))))location=true}
 const list=[...tracks.values()];for(const t of list)if(t.av)secs=Math.max(secs,t.n/t.scale);
 const v=list.find(t=>t.kind==='vide');
 return{type:!ft||txt(u,ft.from,4)==='qt  '?'mov':'mp4',seconds:secs,video:!!v,codec:v?.codec||'',location,extra,wipe,loose,tracks:list,times}}
/* where a track's pictures or sounds lie in the file */
function samples(u,t){const d=view(u),r=[],sz=kid(u,t.st,'stsz'),sc=kid(u,t.st,'stsc'),co=kid(u,t.st,'stco'),c6=kid(u,t.st,'co64');if(!sz||!sc||!(co||c6))bad('data track');
 const one=d.getUint32(sz.from+4),n=d.getUint32(sz.from+8),runs=d.getUint32(sc.from+4),ch=co||c6,chunks=d.getUint32(ch.from+4);if((!one&&sz.from+12+n*4>sz.to)||sc.from+8+runs*12>sc.to||ch.from+8+chunks*(co?4:8)>ch.to||n>5e7)bad('broken');let s=0,q=0;
 for(let i=0;i<chunks&&s<n;i++){while(q+1<runs&&d.getUint32(sc.from+8+(q+1)*12)<=i+1)q++;const a=co?d.getUint32(co.from+8+i*4):d.getUint32(c6.from+8+i*8)*4294967296+d.getUint32(c6.from+12+i*8);let p=a,k=Math.min(d.getUint32(sc.from+12+q*12),n-s);if(one){p+=one*k;s+=k}else for(;k>0;k--,s++)p+=d.getUint32(sz.from+12+s*4);if(p>u.length)bad('broken');r.push([a,p])}
 return r}
function wipeMp4(u,m){
 const empty=b=>{u.set([0x66,0x72,0x65,0x65],b.at+4);u.fill(0,b.from,b.to)};
 for(const t of m.tracks)if(!t.av){
  /* a data track, like a camera's GPS log: blank every one of its samples, then the track itself */
  if(t.pieces)bad('data track');for(const[a,z]of samples(u,t))u.fill(0,a,z);empty(t.box)}
 for(const[a,z]of m.loose)u.fill(0,a,z);
 for(const b of m.wipe)if(txt(u,b.at+4,4)!=='\0\0\0\0')empty(b);
 for(const[p,n]of m.times)if(!m.tracks.some(t=>!t.av&&p>t.box.at&&p<t.box.to)&&!m.wipe.some(b=>p>b.at&&p<b.to))u.fill(0,p,p+n)}

/* ---- WebM ---- */
function vint(u,p,keep){if(p>=u.length)bad('broken');let n=1,m=0x80;while(n<=8&&!(u[p]&m)){m>>=1;n++}if(n>8||p+n>u.length)bad('broken');let v=keep?u[p]:u[p]&(m-1),all=(u[p]&(m-1))===m-1;for(let i=1;i<n;i++){v=v*256+u[p+i];if(u[p+i]!==0xFF)all=false}return{v,n,open:all&&!keep}}
/* sizes, numbers and codec names. No labels, dates, tags, attachments or padding with something in it */
const EBML=new Set([0x4286,0x42F7,0x42F2,0x42F3,0x4287,0x4285,0x53AB,0x53AC,0x4D80,0x5741,0xD7,0x73C5,0x9C,0x88,0x55AA,0xB9,0x6DE7,0x6DF8,0x55EE,0x22B59C,0x22B59D,0x63A2,0x56AA,0x56BB,0x23E383,0x23314F,0xB0,0xBA,0x9A,0x9D,0x53B8,0x53C0,0x54AA,0x54BB,0x54CC,0x54DD,0x54B0,0x54BA,0x54B2,0x54B3,0x2383E3,0xB5,0x78B5,0x9F,0x6264,
 0x55B1,0x55B2,0x55B3,0x55B4,0x55B5,0x55B6,0x55B7,0x55B8,0x55B9,0x55BA,0x55BB,0x55BC,0x55BD,0xB3,0xF7,0xF1,0xF0,0xB2,0x5378,0xA7,0xAB,0x9B,0xFB,0x75A2,0xBF]);
function webm(u){
 const d=view(u);let p=0,scale=1e6,info=0,last=0,cl=0,video=false,codec='',extra=false,location=false,doc='';const wipe=[];
 const note=(a,p,z,id)=>{if(!filled(u,p,z))return;extra=true;if(PLACE.test(txt(u,p,Math.min(z-p,2e6))))location=true;wipe.push([a,p,z,id])};
 const num=(a,n)=>{let v=0;for(let i=0;i<n;i++)v=v*256+u[a+i];return v};
 while(p<u.length){const a=p,i=vint(u,p,true);p+=i.n;const s=vint(u,p);p+=s.n;const id=i.v,n=s.v,z=p+n;
  if([0x18538067,0x1F43B675,0xA0,0x1549A966,0x1654AE6B,0xAE,0x1A45DFA3,0xE0,0xE1,0x55B0,0x1C53BB6B,0xBB,0xB7,0x114D9B74,0x4DBB].includes(id)){if(!s.open&&z>u.length)bad('broken');continue}
  if(s.open||z>u.length)bad('broken');
  if(id===0x4282)doc=txt(u,p,n);else if(id===0x2AD7B1)scale=num(p,n);else if(id===0x4489)info=n===4?d.getFloat32(p):d.getFloat64(p);
  else if(id===0x83){const k=num(p,n);if(k===1)video=true;else if(k!==2)bad('data track')}else if(id===0x86){if(/^V_/.test(txt(u,p,n)))codec=txt(u,p,n)}
  else if(id===0xE7){cl=num(p,n);last=Math.max(last,cl)}else if(id===0xA3||id===0xA1){const t=vint(u,p);last=Math.max(last,cl+d.getInt16(p+t.n))}
  else if(!EBML.has(id))note(a,p,z,id)
  p=z}
 if(doc!=='webm'||(!last&&!info))bad('broken');
 return{type:'webm',seconds:Math.max(last,info)*scale/1e9,video,codec,location,extra,wipe}}
function wipeWebm(u,m){for(const[a,p,z,id]of m.wipe){u.fill(0,p,z);if(id===0x7BA9||id===0x4461||id===0x73A4||id===0x536E)continue;const n=z-a;u.fill(0,a,p);u[a]=0xEC;if(n<9)u[a+1]=0x80|(n-2);else{let v=n-9;u[a+1]=1;for(let i=8;i>1;i--){u[a+i]=v%256;v=Math.floor(v/256)}}}}

/* ---- what the rest of the app calls ---- */
function look(u){if(u.length>12){if(u[0]===0xFF&&u[1]===0xD8&&u[2]===0xFF)return jpeg(u);if(u[0]===0x1A&&u[1]===0x45&&u[2]===0xDF&&u[3]===0xA3)return webm(u);if(['ftyp','moov','wide','mdat','free','skip'].includes(txt(u,4,4)))return mp4(u)}return null}
/* a copy with the place, the time and every other note taken out. Throws when it can't be sure */
function clean(u){const m=look(u);if(!m)bad('unknown');
 if(m.type==='jpeg'){const keep=[];let p=0;for(const[a,z]of m.cut){keep.push(u.subarray(p,a));p=z}keep.push(u.subarray(p,m.end));const r=new Uint8Array(keep.reduce((n,x)=>n+x.length,0));let o=0;for(const x of keep){r.set(x,o);o+=x.length}return r}
 const r=u.slice();m.type==='webm'?wipeWebm(r,m):wipeMp4(r,m);const c=look(r);if(c.extra||c.location)bad('not clean');return r}
/* the server's yes or no */
function judge(u,{kind,ext,max,seconds}){
 if(u.length>max)return{ok:false,why:'big'};let m;try{m=look(u)}catch(e){return{ok:false,why:/^(data track|loose data)$/.test(e.message)?'notes':'broken'}}
 if(!m||(kind==='photo')!==(m.type==='jpeg')||{jpeg:'jpg'}[m.type]!==ext&&m.type!==ext)return{ok:false,why:'type'};
 /* a small file can unfold into a picture that stops a phone. The app itself never sends more than 1600 a side */
 if(kind==='photo'&&(!m.w||!m.h||m.w>6000||m.h>6000||m.w*m.h>25e6))return{ok:false,why:'big'};
 if(m.location)return{ok:false,why:'location'};if(m.extra)return{ok:false,why:'notes'};
 if(kind==='video'){if(!m.video)return{ok:false,why:'type'};if(!(m.seconds>0))return{ok:false,why:'broken'};if(m.seconds>seconds+1)return{ok:false,why:'long'}}
 return{ok:true,seconds:kind==='video'?Math.round(m.seconds*100)/100:null}}
return{look,clean,judge}})();
/*MEDIA-END*/
const YES=(data=null,message='')=>({ok:true,code:'',data,message});
const NO=(code,message,data=null)=>({ok:false,code,data,message});
class Stop extends Error{constructor(code,message,data){super(message);this.code=code;this.say=message;this.data=data??null}}
const stop=(code,message,data)=>{throw new Stop(code,message,data)};
const SAY={offline:'No connection. Try again when you\'re online.',slow:'This is taking too long. Try again in a moment.',busy:'The community is having trouble right now. Try again in a moment.',
 cancelled:'Stopped. Nothing was posted.',signin:'Sign in first.',app:'Works in the app and on the website, not on this page.',readonly:'You can look around here, but you can\'t post.'};
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const within=(p,ms,v)=>{let t;return Promise.race([p,new Promise(r=>{t=setTimeout(()=>r(v),ms)})]).finally(()=>clearTimeout(t))};
const uuid=()=>W.crypto?.randomUUID?.()||'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(+c^W.crypto.getRandomValues(new Uint8Array(1))[0]&15>>+c/4).toString(16));
const store={get(k){try{return W.APP?.storage?W.APP.storage.get(k):W.localStorage.getItem(k)}catch{return null}},
 set(k,v){try{if(W.APP?.storage)return W.APP.storage.set(k,v).ok;W.localStorage.setItem(k,v);return true}catch{return false}},
 del(k){try{W.APP?.storage?W.APP.storage.remove(k):W.localStorage.removeItem(k)}catch{}}};
const readJson=k=>{try{return JSON.parse(store.get(k))}catch{return null}};

/* cities instead of addresses: a profile, a post and a group never say more than this */
const CITIES='Tampa;Hillsborough;-82.4572;27.9506|Brandon;Hillsborough;-82.2859;27.9378|Plant City;Hillsborough;-82.1147;28.0186|Riverview;Hillsborough;-82.3265;27.8661|Ruskin;Hillsborough;-82.4332;27.7209|Temple Terrace;Hillsborough;-82.3893;28.0353|Lutz;Hillsborough;-82.4615;28.1511|St. Petersburg;Pinellas;-82.6403;27.7676|Clearwater;Pinellas;-82.8001;27.9659|Largo;Pinellas;-82.7873;27.9095|Tarpon Springs;Pinellas;-82.7568;28.1461|New Port Richey;Pasco;-82.7193;28.2442|Dade City;Pasco;-82.1959;28.3647|Zephyrhills;Pasco;-82.1812;28.2336|Wesley Chapel;Pasco;-82.3279;28.2397|Brooksville;Hernando;-82.3899;28.5553|Spring Hill;Hernando;-82.5254;28.4769|Lakeland;Polk;-81.9498;28.0395|Winter Haven;Polk;-81.7329;28.0222|Bartow;Polk;-81.8431;27.8964|Auburndale;Polk;-81.7887;28.0653|Haines City;Polk;-81.6201;28.1142|Davenport;Polk;-81.6017;28.1614|Lake Wales;Polk;-81.5859;27.9014|Mulberry;Polk;-81.9734;27.8953|Polk City;Polk;-81.8240;28.1825|Fort Meade;Polk;-81.8017;27.7522|Frostproof;Polk;-81.5306;27.7459|Orlando;Orange;-81.3792;28.5383|Winter Park;Orange;-81.3392;28.6000|Apopka;Orange;-81.5322;28.6934|Winter Garden;Orange;-81.5862;28.5653|Ocoee;Orange;-81.5440;28.5692|Kissimmee;Osceola;-81.4076;28.2920|St. Cloud;Osceola;-81.2812;28.2489|Clermont;Lake;-81.7729;28.5494|Leesburg;Lake;-81.8779;28.8108|Groveland;Lake;-81.8512;28.5581|Mount Dora;Lake;-81.6445;28.8025|Sanford;Seminole;-81.2731;28.8003|Oviedo;Seminole;-81.2081;28.6700|Daytona Beach;Volusia;-81.0228;29.2108|DeLand;Volusia;-81.3031;29.0283|Deltona;Volusia;-81.2637;28.9005|Melbourne;Brevard;-80.6081;28.0836|Titusville;Brevard;-80.8076;28.6122|Cocoa;Brevard;-80.7420;28.3861|Ocala;Marion;-82.1401;29.1872|Gainesville;Alachua;-82.3248;29.6516|Bushnell;Sumter;-82.1129;28.6650|Bradenton;Manatee;-82.5748;27.4989|Sarasota;Sarasota;-82.5307;27.3364|Venice;Sarasota;-82.4543;27.0998|Sebring;Highlands;-81.4409;27.4956|Wauchula;Hardee;-81.8115;27.5473|Arcadia;DeSoto;-81.8584;27.2159|Fort Myers;Lee;-81.8723;26.6406|Cape Coral;Lee;-81.9495;26.5629|Naples;Collier;-81.7948;26.1420|Port Charlotte;Charlotte;-82.0906;26.9762|Vero Beach;Indian River;-80.3973;27.6386|Port St. Lucie;St. Lucie;-80.3582;27.2730|West Palm Beach;Palm Beach;-80.0534;26.7153|Boca Raton;Palm Beach;-80.0831;26.3683|Fort Lauderdale;Broward;-80.1373;26.1224|Hollywood;Broward;-80.1495;26.0112|Pembroke Pines;Broward;-80.2241;26.0078|Miami;Miami-Dade;-80.1918;25.7617|Hialeah;Miami-Dade;-80.2781;25.8576|Homestead;Miami-Dade;-80.4776;25.4687|Doral;Miami-Dade;-80.3553;25.8195|Jacksonville;Duval;-81.6557;30.3322|St. Augustine;St. Johns;-81.3124;29.9012|Tallahassee;Leon;-84.2807;30.4383|Pensacola;Escambia;-87.2169;30.4213|Panama City;Bay;-85.6602;30.1588'.split('|').map(s=>{const[name,county,lon,lat]=s.split(';');return{name,county,lon:+lon,lat:+lat}});
const city=n=>CITIES.find(c=>c.name===n);
const miles=(a,b)=>{const r=Math.PI/180;return 3959*Math.acos(Math.min(1,Math.sin(a.lat*r)*Math.sin(b.lat*r)+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.cos((a.lon-b.lon)*r)))};

const RULES=['You must be 18 or older. Use your own account.','Be decent. No bullying, threats or hate.','Nothing sexual, no nudity, and nothing that puts a child at risk. That gets reported to the authorities.',
 'Post only photos and videos that are yours, and ask people before you post them.','Don\'t share phone numbers, addresses, plates or anyone\'s private life.',
 'Ride only where e-motos are allowed. Wear a helmet and gear. No stunts on roads and no racing in traffic.','Nothing stolen for sale, and no spam.','Meet in public places. If you are under 18, tell a parent and bring someone you know.',
 'Report what breaks the rules. Things that do are taken down and the account can be closed.'];
const REASONS=[{id:'child',label:'A child may be at risk'},{id:'sexual',label:'Nudity or sexual, or a private picture shared without a yes'},{id:'threat',label:'Threats or violence'},{id:'bully',label:'Bullying or harassment'},{id:'hate',label:'Hate'},
 {id:'private_info',label:'Shows someone\'s private details'},{id:'dangerous',label:'Dangerous or illegal riding'},{id:'spam',label:'Spam, a scam or stolen goods'},{id:'other',label:'Something else'}];
const HELMET='Wear a helmet and gear. Ride only where e-motos are allowed.';
const LIMITS={photos:6,photoMB:8,videoMB:50,videoSeconds:60,text:1000,comment:500};

/* the same checks as the database, for the page that has no server of its own */
const rot=s=>s.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97));
const WORDS=new Set(rot('avttre,avttref,avttn,avttnf,snttbg,snttbgf,snt,sntf,xvxr,xvxrf,fcvp,puvax,tbbx,envaurnq,genaal,ergneq,ergneqf,ergneqrq,phag,phagf,chffl,pbpx,pbpxf,qvyqb,cbea,cbeab,uragnv,ahqr,ahqrf,obbof,gvgf,juber,juberf,fyhg,fyhgf,encr,encvfg,xlf,anmv,cbeauho,baylsnaf').split(','));
function tidy(t,lo,hi,label,lines){let s=typeof t==='string'?t:t==null?'':String(t);s=s.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'');if(s.toWellFormed)s=s.toWellFormed();
 s=(lines?s.replace(/\n{3,}/g,'\n\n'):s.replace(/\s+/g,' ')).replace(/^[ \n]+|[ \n]+$/g,'');const n=[...s].length;
 if(n<lo)stop('short',lo<=1?label+' is empty.':`${label} needs at least ${lo} characters.`);if(n>hi)stop('long',`${label} is too long. Keep it under ${hi+1} characters.`);return s}
function decent(t){const l=t.toLowerCase(),m=l.replace(/[013457@$!]/g,c=>'oieastasi'['013457@$!'.indexOf(c)]);
 if([...l.split(/[^a-z]+/),...m.split(/[^a-z]+/)].some(w=>WORDS.has(w)))stop('words','That has a word that isn\'t allowed here. Change it and try again.');
 if(/(^|[^0-9])(\+?1[ .-]?)?\(?[0-9]{3}\)?[ .-]?[0-9]{3}[ .-]?[0-9]{4}($|[^0-9])/.test(t)||/[a-z0-9._%+-]+@[a-z0-9-]+\.[a-z]{2,}/i.test(t)||/\b[0-9]{3,5}\s+(?!(w|watts?|v|volts?|miles?|mi|mph|km|lbs?|rpm|hours?|minutes?|dollars?)\b)([a-z0-9]+\.?\s+){1,3}(street|st|avenue|ave|road|rd|lane|ln|boulevard|blvd|circle|terrace)\b/i.test(t)
  ||/\b[0-9]{2,5}\s+([A-Z0-9][A-Za-z0-9]*\.?\s+){1,4}(Dr|Drive|Ct|Court|Way|Pl|Place|Loop|Cir|St|Rd|Ave|Ln|Ter|Pkwy|Hwy)\b/.test(t)||/[0-9]{2}\.[0-9]{3,}\s*,?\s*-?[0-9]{2}\.[0-9]{3,}/.test(t)||/(maps\.app\.goo\.gl|goo\.gl\/maps|google\.[a-z.]+\/maps|maps\.(apple|google)\.|what3words|w3w\.co)/i.test(t))
  stop('contact','Leave out phone numbers, emails, street addresses, map links and exact coordinates. Strangers can read this.');return t}
const goodCity=(c,must)=>{if(!c){if(must)stop('city','Pick a city from the list.');return''}if(!city(c))stop('city','Pick a city from the list.');return c};

/* where a ride meets. Spots come from the map data. A place that says no to e-motos is never a meetup */
const spotOf=id=>Array.isArray(W.FL_SPOTS)?W.FL_SPOTS.find(s=>s?.id===id):null;
function place(r){if(r.spotId){const s=spotOf(r.spotId);return s&&s.emoto!=='no'?{kind:'spot',id:s.id,name:s.name,lon:s.lon,lat:s.lat,city:s.city,emoto:s.emoto,rules:s.rules||'',url:s.url||''}:{kind:'gone',name:'This place isn\'t on the map. Ask the group where to meet.',lon:null,lat:null}}
 return Number.isFinite(r.lon)&&Number.isFinite(r.lat)?{kind:'point',name:'Meeting point',lon:r.lon,lat:r.lat,emoto:'ask',rules:'Only a place to meet. Check that e-motos are allowed before you ride.'}:{kind:'gone',name:'The meeting point was erased.',lon:null,lat:null}}
function rideIn(o){const at=new Date(o.at);if(!Number.isFinite(at.getTime())||at<Date.now()-3e5||at>Date.now()+180*864e5)stop('time','Pick a time from now to 6 months ahead.');
 const lon=o.lon==null||o.lon===''?null:+o.lon,lat=o.lat==null||o.lat===''?null:+o.lat,spot=o.spotId||null;
 if(!spot&&(lon===null||lat===null||!Number.isFinite(lon)||!Number.isFinite(lat)))stop('place','Pick a place to meet.');
 if(spot){const s=spotOf(spot);if(!s)stop('place','That place isn\'t on the map anymore. Pick another.');if(s.emoto==='no')stop('place','E-motos aren\'t allowed there. Pick another place to meet.')}
 else if(lon<-87.7||lon>-79.8||lat<24.3||lat>31.1)stop('place','The meeting point must be in Florida.');
 if(o.pace&&!['easy','medium','fast'].includes(o.pace))stop('bad','Pick a pace: easy, medium or fast.');
 return{groupId:o.groupId,title:tidy(o.title,3,80,'The title'),at:at.toISOString(),spotId:spot,lon:spot?null:Math.round(lon*1e5)/1e5,lat:spot?null:Math.round(lat*1e5)/1e5,pace:o.pace||'easy',note:tidy(o.note,0,500,'The note',true)}}
/* only the year is known, so everyone counts as the youngest they could be */
function age(y){y=Number(y);const now=new Date().getFullYear();if(!Number.isInteger(y)||y<now-110||y>now)stop('age','Pick the year you were born.');return now-y-1}
/* the youngest year given on this device stays for 30 days, so "no" can't be turned into "yes" by going back. The server keeps its own by email */
const YEAR='bike.community.year';
function keepYear(y){y=Number(y);const o=readJson(YEAR),was=isObj(o)&&o.t>Date.now()-30*864e5?Number(o.y)||0:0;if(was&&y<was)stop('year','You gave a different birth year on this device before. If that was a typo, ask the person who runs the community.');store.set(YEAR,JSON.stringify({y,t:Date.now()}))}
const YOUNG='bike.community.young',YOUNG_SAY='You can\'t join the community yet. Everything else in the app still works.';

/* drafts: words only, this device only */
const DRAFTS='bike.community.drafts';
const drafts=()=>{const l=readJson(DRAFTS);return Array.isArray(l)?l.filter(d=>isObj(d)&&typeof d.text==='string'&&typeof d.id==='string'):[]};
function saveDraft(o){const text=tidy(o?.text,0,LIMITS.text,'Your post',true);if(!text)return NO('short','There are no words to keep.');const l=drafts().filter(d=>d.id!==o.id),d={id:typeof o.id==='string'&&o.id?o.id:uuid(),text,area:city(o.area)?o.area:'',bikeRef:o.bikeRef||'',groupId:o.groupId||'',at:new Date().toISOString()};
 return store.set(DRAFTS,JSON.stringify([d,...l].slice(0,30)))?YES(d,'Draft saved on this device only.'):NO('full','This device couldn\'t save the draft. Copy your words to keep them.',d)}
function removeDraft(id){store.set(DRAFTS,JSON.stringify(drafts().filter(d=>d.id!==id)));return YES()}
/* ===== photos and videos =====
   media.pick({kind:"photo"|"video"|"any", multiple, camera}) -> [File]      call it from a tap. camera:true opens the phone's own camera
   media.recorder({facing:"environment"|"user"}) -> {stream, start(), stop() -> File, close(), seconds()}   records on the page and stops by itself at 60 seconds
   media.prepare(file,{from,to,coverAt,onProgress,signal}) -> {kind,blob,w,h,seconds,cover,preview,coverPreview,notes,release()}
     photos are drawn again and saved fresh, so place, date and phone details never leave the device
     videos: made again from picture and sound where the browser can, which takes as long as the video. Where it can't, every note that can be found is blanked out.
     say: one true sentence on what was taken out and what wasn't, ready to show
     show preview in <img> or <video controls playsinline>. Call release() when done. Calling prepare again with other from, to or coverAt is fine. */
const STAYS=' Anything you can see or hear in it stays, like a street sign or a house.';
const SAID={photo:'The photo was drawn again, so its place, date and phone details are gone.'+STAYS,made:'The video was made again from its picture and sound, so its place, date and camera notes are gone.'+STAYS,here:'Recorded here, with no place in it.'+STAYS,
 blanked:'Every place, date and note that could be found was taken out. This browser couldn\'t make the video again, so something hidden inside the picture data can\'t be ruled out.'+STAYS};
const recorded=new WeakSet;
const MB=1048576,TYPE={mp4:'video/mp4',mov:'video/quicktime',webm:'video/webm',jpeg:'image/jpeg'};
const gone=s=>{if(s?.aborted)stop('cancelled','Stopped.')};
const kindOf=f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|heic|heif|avif)$/i.test(f.name||'')?'photo':/^video\//.test(f.type)||/\.(mp4|m4v|mov|webm)$/i.test(f.name||'')?'video':'';
const fit=(w,h,max)=>{const k=Math.min(1,max/Math.max(w,h));return[Math.max(2,Math.round(w*k/2)*2),Math.max(2,Math.round(h*k/2)*2)]};
const canvas=(w,h)=>{const c=D.createElement('canvas');c.width=w;c.height=h;return c};
async function jpegOf(c,q=.84){const b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(!b)stop('photo','This browser couldn\'t save that picture.');return new Blob([MEDIA.clean(new Uint8Array(await b.arrayBuffer()))],{type:'image/jpeg'})}
function release(p){for(const k of['preview','coverPreview'])if(p[k]){URL.revokeObjectURL(p[k]);p[k]=''}}
const finish=p=>{p.preview=URL.createObjectURL(p.blob);p.coverPreview=p.cover?URL.createObjectURL(p.cover):'';p.release=()=>release(p);p.prepared=true;return p};
async function photo(f,o={}){
 let im,url='';try{im=await W.createImageBitmap(f,{imageOrientation:'from-image'})}catch{url=URL.createObjectURL(f);im=await new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=url})}
 try{gone(o.signal);if(!im)stop('photo',/hei[cf]/i.test(f.type+' '+f.name)?'This browser can\'t open iPhone HEIC photos. Post it from the iPhone, or save it as a JPEG first.':'That photo can\'t be opened. It may be damaged or a kind this browser doesn\'t know.');
  const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;let b,w,h,max=1600;
  do{[w,h]=fit(iw,ih,max);const c=canvas(w,h),x=c.getContext('2d');if(!x)stop('photo','This device is out of memory for pictures. Close other apps and try again.');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);b=await jpegOf(c);max=Math.round(max*.7);c.width=c.height=0}while(b.size>LIMITS.photoMB*MB&&max>300);
  gone(o.signal);return finish({kind:'photo',blob:b,w,h,seconds:null,cover:null,notes:[],say:SAID.photo})}
 finally{im?.close?.();if(url)URL.revokeObjectURL(url)}}

const once=(el,ev,ms,sig)=>new Promise((r,j)=>{const done=(f,v)=>()=>{clearTimeout(t);el.removeEventListener(ev,a);el.removeEventListener('error',b);sig?.removeEventListener('abort',c);f(v)},a=done(r,true),b=done(j,new Error('error')),c=done(j,new Stop('cancelled','Stopped.')),t=setTimeout(done(j,new Error('slow')),ms);el.addEventListener(ev,a);el.addEventListener('error',b);sig?.addEventListener('abort',c)});
async function openVideo(blob,sig){const v=D.createElement('video'),url=URL.createObjectURL(blob);v.muted=true;v.playsInline=true;v.preload='auto';v.setAttribute('playsinline','');v.src=url;const close=()=>{v.pause();v.removeAttribute('src');v.load();URL.revokeObjectURL(url)};
 try{v.load();if(v.readyState<1)await once(v,'loadedmetadata',20000,sig);
  /* a video just recorded in a browser doesn't know its own length until it's asked for the end */
  if(!Number.isFinite(v.duration)){v.currentTime=1e7;for(let i=0;i<50&&!Number.isFinite(v.duration);i++)await wait(100);v.currentTime=0;await once(v,'seeked',5000,sig).catch(()=>{})}
  if(!v.videoWidth)throw new Error('no picture');return{v,close}}catch(e){close();if(e instanceof Stop)throw e;
  stop('video','This browser can\'t open that video. On an iPhone, go to Settings, Camera, Formats and pick Most Compatible, or post it from the phone it was made on.')}}
async function seek(v,t,sig){const to=Math.max(0,Math.min(t,(Number.isFinite(v.duration)?v.duration:t)-.05));if(Math.abs(v.currentTime-to)<.01&&v.readyState>=2)return;const p=once(v,'seeked',10000,sig);v.currentTime=to;await p;if(v.readyState<2)await once(v,'loadeddata',8000,sig).catch(e=>{if(e instanceof Stop)throw e})}
async function still(v,t,sig){await seek(v,t,sig);const[w,h]=fit(v.videoWidth,v.videoHeight,960),c=canvas(w,h);c.getContext('2d').drawImage(v,0,0,w,h);return jpegOf(c,.8)}
const MAKE=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'];
const maker=()=>typeof W.MediaRecorder==='function'&&typeof W.HTMLCanvasElement?.prototype.captureStream==='function'?MAKE.find(t=>{try{return W.MediaRecorder.isTypeSupported(t)}catch{return false}})||'':'';
/* plays the chosen part and records it again, smaller. It runs at normal speed, so 40 seconds take 40 seconds */
async function remake(blob,from,to,o){
 const type=maker(),{v,close}=await openVideo(blob,o.signal);let ac,rec,raf=0,alive=true;const[w,h]=fit(v.videoWidth,v.videoHeight,1280),c=canvas(w,h),x=c.getContext('2d',{alpha:false});
 try{await seek(v,from,o.signal);const s=c.captureStream(30);
  /* the sound goes into the recording, not out of the speaker */
  try{const AC=W.AudioContext||W.webkitAudioContext;ac=new AC;const out=ac.createMediaStreamDestination();ac.createMediaElementSource(v).connect(out);await within(ac.resume(),1500);v.muted=false;for(const t of out.stream.getAudioTracks())s.addTrack(t)}catch{v.muted=true}
  const bits=[];rec=new W.MediaRecorder(s,{mimeType:type,videoBitsPerSecond:3500000,audioBitsPerSecond:96000});rec.ondataavailable=e=>{if(e.data?.size)bits.push(e.data)};
  const ended=new Promise((r,j)=>{rec.onstop=r;rec.onerror=()=>j(new Error('recorder'))});
  await new Promise((done,fail)=>{const quit=e=>{alive=false;clearInterval(t);D.removeEventListener('visibilitychange',hid);o.signal?.removeEventListener('abort',off);e?fail(e):done()};
   const hid=()=>{if(D.hidden)quit(new Stop('hidden','The video stopped being made because the page was closed or covered. Keep it open and try again.'))},off=()=>quit(new Stop('cancelled','Stopped.'));
   let last=-1,seen=Date.now();const draw=()=>{if(!alive)return;if(v.currentTime!==last){last=v.currentTime;seen=Date.now();x.drawImage(v,0,0,w,h);o.onProgress?.({step:'prepare',part:Math.min(1,Math.max(0,(v.currentTime-from)/(to-from)))})}if(v.currentTime>=to||v.ended)return quit();raf=W.requestAnimationFrame(draw)};
   const t=setInterval(()=>{if(Date.now()-seen>12000)quit(new Stop('video','The video got stuck while it was being made smaller. Try again, or trim it in your phone\'s photo app first.'))},1000);
   D.addEventListener('visibilitychange',hid);o.signal?.addEventListener('abort',off);if(o.signal?.aborted)return off();
   x.drawImage(v,0,0,w,h);rec.start(1000);v.play().then(draw,()=>quit(new Stop('tap','Tap the button again to start making the video.')))});
  v.pause();rec.stop();await within(ended,8000);const b=new Blob(bits,{type:type.split(';')[0]});if(b.size<500)stop('video','The video couldn\'t be made. Trim it in your phone\'s photo app, then pick it again.');return b}
 finally{alive=false;W.cancelAnimationFrame(raf);try{if(rec?.state!=='inactive')rec?.stop()}catch{}try{ac?.close()}catch{}close();c.width=c.height=0}}
async function video(f,o={}){
 const mb=o.maxMB||LIMITS.videoMB,max=mb*MB,types=o.types||['video/mp4','video/quicktime','video/webm'],notes=[];if(f.size>2048*MB)stop('big','That video is too big for this device to open. Trim it in your phone\'s photo app first.');
 o.onProgress?.({step:'prepare',part:0});
 const first=await openVideo(f,o.signal),dur=first.v.duration;first.close();
 const from=Math.max(0,Math.min(Number(o.from)||0,Math.max(0,dur-.5))),want=Number.isFinite(+o.to)&&+o.to>from?Math.min(+o.to,dur):dur,to=Math.min(want,from+LIMITS.videoSeconds);
 const cut=from>.05||to<dur-.05;let bytes=null,seen=null,odd='';
 if(f.size<=max&&!cut)try{bytes=MEDIA.clean(new Uint8Array(await f.arrayBuffer()));seen=MEDIA.look(bytes)}catch{odd='notes'}
 gone(o.signal);
 const must=cut||f.size>max||!seen||!types.includes(TYPE[seen?.type]),can=!!maker(),better=!recorded.has(f);let out;
 if(must&&!can)stop('trim',cut&&dur>LIMITS.videoSeconds?`That video is ${Math.round(dur)} seconds, and this browser can't trim. Trim it to 60 seconds in your phone's photo app, then pick it again.`:f.size>max?`That video is over ${mb} MB, and this browser can't make it smaller. Trim it in your phone's photo app, then pick it again.`:cut?'This browser can\'t trim. Trim it in your phone\'s photo app, then pick it again.':odd?'That video may hold a place that this browser can\'t remove, so it wasn\'t used. Open it in your phone\'s photo app, trim it a little, save it as a new video, then pick that one.':'This page takes MP4 and WebM videos. Save it as MP4, then pick it again.');
 if(must||(better&&can)){try{out=await remake(f,from,to,o)}catch(e){if(must||['cancelled','hidden'].includes(e.code))throw e}
  if(out){if(dur>LIMITS.videoSeconds&&!Number.isFinite(+o.to))notes.push('Only the first 60 seconds are used.');bytes=MEDIA.clean(new Uint8Array(await out.arrayBuffer()));seen=MEDIA.look(bytes)}}
 const j=MEDIA.judge(bytes,{kind:'video',ext:seen.type,max,seconds:LIMITS.videoSeconds});if(!j.ok)stop(j.why,FILE_SAY[j.why]||FILE_SAY.broken);
 const b=new Blob([bytes],{type:TYPE[seen.type]}),e=await openVideo(b,o.signal);
 try{return finish({kind:'video',blob:b,w:e.v.videoWidth,h:e.v.videoHeight,seconds:j.seconds,cover:await still(e.v,Number.isFinite(+o.coverAt)&&o.coverAt!=null?+o.coverAt:Math.min(.5,j.seconds/2),o.signal),notes,say:out?SAID.made:recorded.has(f)?SAID.here:SAID.blanked})}finally{e.close()}}
const FILE_SAY={big:'That file is too big.',long:'Videos can be up to 60 seconds.',type:'That isn\'t a photo or video that can be posted.',broken:'That file is damaged or cut off. Try another copy of it.',location:'That file still says where it was made, so it wasn\'t posted. Pick it again.',notes:'That file holds hidden notes that couldn\'t be removed, so it wasn\'t posted. Trim it a little, save it as a new one, then pick it again.',
 missing:'The upload didn\'t arrive. Try again.',busy:SAY.busy,signin:SAY.signin};
async function prepare(f,o){if(f?.prepared)return f;if(!(f instanceof Blob)||!f.size)stop('file','Pick a photo or a video first.');const k=kindOf(f);if(!k)stop('type','Only photos and videos can be posted.');gone(o?.signal);return k==='photo'?photo(f,o):video(f,o)}
/* one tap, one answer. An empty list means the person closed the picker */
function pick(o={}){return new Promise(r=>{const i=D.createElement('input');i.type='file';i.accept=o.kind==='photo'?'image/*':o.kind==='video'?'video/*':'image/*,video/*';i.multiple=!!o.multiple;if(o.camera)i.setAttribute('capture',o.facing==='user'?'user':'environment');i.style.cssText='position:fixed;left:-99px;opacity:0';const end=l=>{i.remove();r(YES(l))};
 i.addEventListener('change',()=>end([...i.files||[]]));i.addEventListener('cancel',()=>end([]));D.body.appendChild(i);i.click()})}
async function recorder(o={}){
 if(mode==='claude')stop('app','Recording works in the app and on the website. Here, pick a video instead.');
 if(!W.navigator?.mediaDevices?.getUserMedia||typeof W.MediaRecorder!=='function')stop('camera','This browser can\'t record here. Use your phone\'s camera, then pick the video.');
 let s;try{s=await W.navigator.mediaDevices.getUserMedia({video:{facingMode:o.facing||'environment',width:{ideal:1280},height:{ideal:720}},audio:true})}
 catch(e){stop('camera',{NotAllowedError:'The camera or microphone is off for this app. Turn both on in your phone\'s settings, or pick a video instead.',NotFoundError:'No camera was found. Pick a video instead.',NotReadableError:'Another app is using the camera. Close it and try again.'}[e?.name]||'The camera didn\'t start. Pick a video instead.')}
 const type=MAKE.find(t=>W.MediaRecorder.isTypeSupported(t))||'',bits=[];let rec,t0=0,timer,end;const done=new Promise(r=>end=r),close=()=>{clearTimeout(timer);for(const t of s.getTracks())t.stop()};
 return{stream:s,seconds:()=>t0?(Date.now()-t0)/1000:0,close,
  start(){if(rec)return;rec=new W.MediaRecorder(s,{...(type?{mimeType:type}:{}),videoBitsPerSecond:3500000});rec.ondataavailable=e=>{if(e.data?.size)bits.push(e.data)};rec.onstop=()=>{close();const m=(rec.mimeType||type||'video/mp4').split(';')[0];const f=new File(bits,'ride.'+(m==='video/webm'?'webm':'mp4'),{type:m});recorded.add(f);end(f)};rec.start(1000);t0=Date.now();timer=setTimeout(()=>{if(rec.state!=='inactive')rec.stop()},(LIMITS.videoSeconds-.3)*1000)},
  stop(){if(rec&&rec.state!=='inactive')rec.stop();else if(!rec){close();end(null)}return done},finished:done}}
/* ===== driver: his own website and phone apps, on Supabase =====
   Needs window.BYB_COMMUNITY={url:"https://....supabase.co", key:"sb_publishable_..."} before this file. That key is made to be public:
   it opens nothing by itself, the rules in the database decide. The secret key must never be here, and this file refuses it. */
const KEPT='If something of yours was reported, a copy of its words is kept for the person who runs the community, until 90 days after they looked at it and a year at most.';
const LIVE_SAY='Keep this page open while you ride. If it closes or your phone locks, your spot disappears after about 2 minutes. People who join the group later can see it too.';
const PHOTO_SAY={off:'Reading photos isn\'t turned on here. Tap the parts in your photo instead.',join:'Join the community first, then Claude can look at your photo.',signin:'Sign in first, then Claude can look at your photo.',under18:'Claude can look at photos only for riders 18 and older. Tap the parts instead.',day:'You used today\'s photo reads. Tap the parts instead, or try again tomorrow.',month:'This month\'s photo reads are used up for everyone. Tap the parts instead.',
 bike:'That bike can\'t be read from a photo yet. Tap the parts instead.',big:'That photo is too big. Pick it again.',photo:'That photo couldn\'t be read. Pick it again.',busy:'Claude is busy right now. Try again in a moment.',refused:'Claude couldn\'t help with this photo.',nonsense:'Claude\'s answer didn\'t make sense this time.'};
function supabase(cfg){
 const base=cfg.url.replace(/\/+$/,''),key=cfg.key,SESS='bike.community.session',PEND='bike.community.pending';
 let me=null,open=null,minAge=18,sess=readJson(SESS),busyRefresh=null;
 const put=s=>{sess=s;s?store.set(SESS,JSON.stringify(s)):store.del(SESS)};
 const keep=r=>put({a:r.access_token,r:r.refresh_token,x:Date.now()+(Number(r.expires_in)||3600)*1000});
 async function send(path,{method='POST',body,auth=true,signal,ms=20000,raw,last}={}){
  const h={apikey:key};if(body!==undefined&&!raw)h['Content-Type']='application/json';if(auth&&sess)h.Authorization='Bearer '+sess.a;
  const c=new AbortController,off=()=>c.abort();signal?.addEventListener('abort',off);const t=setTimeout(()=>c.abort(),ms);
  try{const r=await fetch(base+path,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body),signal:c.signal,cache:'no-store',credentials:'omit',...(last?{keepalive:true}:{})});const x=await r.text();let j=null;try{j=x?JSON.parse(x):null}catch{}return{s:r.status,ok:r.ok,j}}
  catch{if(signal?.aborted)stop('cancelled','Stopped.');c.signal.aborted?stop('slow',SAY.slow):stop('offline',SAY.offline)}
  finally{clearTimeout(t);signal?.removeEventListener('abort',off)}}
 function signedOut(){put(null);me=null;liveOff('');changed()}
 /* one renewal at a time, also across tabs. No connection never signs anyone out */
 const renew=()=>busyRefresh||(busyRefresh=(async()=>{const go=async()=>{const s=readJson(SESS);if(s&&sess&&s.a!==sess.a&&s.x>Date.now()+6e4){sess=s;return}
   const r=await send('/auth/v1/token?grant_type=refresh_token',{body:{refresh_token:sess.r},auth:false});if(r.ok&&r.j?.access_token)keep(r.j);else if(r.s>=400&&r.s<500&&r.s!==429){signedOut();stop('signin','You were signed out. Sign in again.')}else stop('busy',SAY.busy)};
  try{await(W.navigator?.locks?W.navigator.locks.request('byb-community',go):go())}finally{busyRefresh=null}})());
 async function call(path,o={}){if(sess&&sess.x<Date.now()+6e4)await renew();let r=await send(path,o);if(r.s===401&&sess&&o.auth!==false){await renew();r=await send(path,o)}return r}
 async function rpc(f,a={},o={}){const r=await call('/rest/v1/rpc/'+f,{...o,body:a});if(r.ok){if(r.j?.refused==='no')stop(String(r.j.hint||'bad'),String(r.j.message));return r.j}
  const code=String(r.j?.code||''),hint=String(r.j?.hint||'');
  if(code==='P0001'){if(hint==='signin'&&sess)signedOut();if(hint==='closed'||hint==='join')load().catch(()=>{});stop(hint||'bad',String(r.j.message).replace('Write to the address on','See'))}
  if(r.s===401||code==='42501')stop('signin',SAY.signin);if(r.s===429)stop('slow_down','That\'s a lot in a short time. Wait a bit, then try again.');
  if(code==='PGRST202'||code==='42883')stop('setup','The community isn\'t set up on the server yet.');if(/^22/.test(code))stop('bad','That can\'t be used. Check it and try again.');stop('busy',SAY.busy)}
 async function load(){if(!sess){me=null;return}me=await rpc('c_me');changed()}

 /* links to private files. Each works for 15 minutes and is made only for someone allowed to see it */
 const links=new Map;
 async function sign(paths){const now=Date.now(),need=[...new Set(paths.filter(p=>typeof p==='string'&&p&&!(links.get(p)?.x>now)))];
  for(let i=0;i<need.length;i+=100){const r=await call('/storage/v1/object/sign/media',{body:{expiresIn:900,paths:need.slice(i,i+100)}}).catch(()=>null);for(const l of Array.isArray(r?.j)?r.j:[]){const u=l.signedURL||l.signedUrl;if(l.path&&u)links.set(l.path,{u:base+'/storage/v1'+u,x:now+12*6e4})}}
  if(links.size>2000)links.clear()}
 const url=p=>p?links.get(p)?.u||'':'';
 const face=c=>c?{id:c.id,name:c.name,private:!!c.private,photo:url(c.photo)}:null;
 const faces=l=>sign(l.map(c=>c?.photo));
 const items=async l=>{await sign(l.flatMap(p=>[p.author?.photo,...p.media.flatMap(m=>[m.path,m.cover])]));return l.map(p=>({...p,author:face(p.author),media:p.media.map(m=>({kind:m.kind,url:url(m.path),cover:url(m.cover),w:m.w,h:m.h,seconds:m.seconds}))}))};

 async function putFile(blob,{onProgress,signal,slot}={}){
  const type=blob.type;if(!slot.path)slot.path=await rpc('c_start_file',{p_type:type,p_bytes:blob.size},{signal});
  if(!slot.sent){if(sess.x<Date.now()+3e5)await renew();
   await new Promise((done,fail)=>{const x=new XMLHttpRequest,off=()=>x.abort();let moved=Date.now();const t=setInterval(()=>{if(Date.now()-moved>45000){clearInterval(t);x.abort()}},2000),end=f=>{clearInterval(t);signal?.removeEventListener('abort',off);f()};
    x.open('POST',base+'/storage/v1/object/media/'+slot.path);x.setRequestHeader('apikey',key);x.setRequestHeader('Authorization','Bearer '+sess.a);x.setRequestHeader('Content-Type',type);x.setRequestHeader('x-upsert','false');x.setRequestHeader('cache-control','max-age=3600');
    x.upload.onprogress=e=>{moved=Date.now();onProgress?.(e.lengthComputable?e.loaded/e.total:null)};
    x.onload=()=>end(()=>{/* "already there" is what a second try hears when only the answer got lost */
     if(x.status<300||x.status===409||/duplicate|already exists/i.test(x.responseText))return done();if(x.status===413)return fail(new Stop('big',FILE_SAY.big));
     if(x.status<500&&x.status!==429){slot.path=''}fail(new Stop('busy','The upload was refused. Try again.'))});
    x.onerror=()=>end(()=>fail(new Stop('offline','The connection dropped while uploading. Try again and it goes on from here.')));
    x.onabort=()=>end(()=>fail(signal?.aborted?new Stop('cancelled',SAY.cancelled):new Stop('slow','The upload stopped moving. Try again on a better connection.')));
    if(signal?.aborted)return end(()=>fail(new Stop('cancelled',SAY.cancelled)));signal?.addEventListener('abort',off);x.send(blob)});
   slot.sent=true}
  if(!slot.ok){const r=await call('/functions/v1/community',{body:{do:'check',path:slot.path},signal,ms:90000});if(!r.j?.ok){const w=r.j?.why||'busy';if(w!=='busy'&&w!=='signin'){slot.path='';slot.sent=false}stop(w==='busy'?'busy':'file',FILE_SAY[w]||SAY.busy)}slot.ok=true;slot.path=r.j.path||slot.path}
  return slot.path}
 const dropFile=s=>s?.path&&s.sent?call('/storage/v1/object/media',{method:'DELETE',body:{prefixes:[s.path]}}).catch(()=>{}):null;

 const group=async l=>{await sign(l.flatMap(g=>[g.cover,g.owner?.photo]));return l.map(g=>({...g,cover:url(g.cover),owner:face(g.owner)}))};
 const mine=async()=>{const m=me;if(!m?.joined)return null;await sign([m.photo]);return{id:m.id,name:m.name,bio:m.bio,city:m.city||'',photo:url(m.photo),photoWaiting:!!m.photoWaiting,private:!!m.private,under18:!!m.under18,owner:!!m.owner,moderator:!!m.moderator,asking:m.asking||0}};
 const enter=async o=>{const y=o.birthYear??readJson(PEND)?.y,inv=o.invite??readJson(PEND)?.i;
  age(y);keepYear(y);if(age(y)<minAge){store.set(YOUNG,'1');await rpc('c_join',{p_year:+y,p_agree:true,p_name:'x'}).catch(()=>{});store.del(PEND);signedOut();stop('young',YOUNG_SAY)}
  const r=await rpc('c_join',{p_year:+y,p_agree:o.agree===true,p_name:String(o.name??''),p_code:inv?String(inv):null});
  if(r?.refused==='too_young'){store.set(YOUNG,'1');store.del(PEND);signedOut();stop('young',YOUNG_SAY)}
  if(r?.refused==='code')stop('invite','That invite code doesn\'t work. It may be used up or too old. Ask the person who gave it to you for a new one.');
  store.del(PEND);me=r;askLive();changed();return YES(await mine(),me.under18?'Welcome! Your profile is private: people see your posts only after you say yes to them.':'Welcome!')};
 /* ---- am I sharing where I am? The server knows, this page only repeats it. "checking" until it answered, never a guess ---- */
 const MUST='bike.community.stop',CLOSED='Sharing stopped because the page was closed or the phone was locked. Turn it on again if you want to.';
 let L={state:sess?'checking':'off',here:false,groupId:'',until:'',ended:''},endT,backT,beatT,lastSent=0,asking=false,seenAt='';
 const say=x=>{const was=JSON.stringify(L);L={...L,...x};if(JSON.stringify(L)!==was)changed()};
 function liveOff(ended){for(const t of[endT,backT])clearTimeout(t);clearInterval(beatT);say({state:'off',here:false,groupId:'',until:'',ended:ended||''})}
 function liveOn(r,here){clearTimeout(endT);endT=setTimeout(()=>liveOff('Time\'s up. Your group can\'t see you anymore.'),Math.max(0,Math.min(new Date(r.until)-Date.now(),2e9)));say({state:'on',here,groupId:r.groupId,until:r.until,ended:''})}
 async function tryStop(){try{await rpc('c_stop_live',{},{last:true});store.del(MUST)}catch(e){if(e.code==='signin'){store.del(MUST);return}throw e}}
 async function askLive(){clearTimeout(backT);if(!sess)return liveOff('');
  try{if(store.get(MUST)){await tryStop();return liveOff('')}
   const r=await rpc('c_my_live');if(L.here)return;if(!r.live)return liveOff(L.state==='on'?CLOSED:'');
   /* the server still has a spot, but this page isn't the one sending. Show it, and unless a fresh point comes from somewhere, end it */
   const moved=L.state!=='on'||seenAt!==r.at;seenAt=r.at;if(!moved){await tryStop();return liveOff(CLOSED)}
   liveOn(r,false);backT=setTimeout(askLive,20000)}
  catch(e){if(e.code==='signin')return liveOff('');backT=setTimeout(askLive,5000)}}
 async function spot(o){const r=await rpc('c_send_spot',{p_lon:o.lon,p_lat:o.lat,p_acc:Number.isFinite(+o.acc)&&o.acc!=null?Math.round(+o.acc):null});if(L.state!=='on')return;if(!r.live){liveOff('Sharing your location has ended. Turn it on again if you want to.');stop('ended',L.ended)}lastSent=Date.now();if(!L.here){clearTimeout(backT);say({here:true})}}
 /* standing still can leave the phone quiet, and the server drops a spot after two minutes. So ask for a real, fresh point, never repeat an old one */
 const beat=()=>{clearInterval(beatT);beatT=setInterval(()=>{const g=W.navigator?.geolocation;if(L.state!=='on'||!L.here||asking||Date.now()-lastSent<30000||!g)return;asking=true;const done=()=>{asking=false};
  g.getCurrentPosition(p=>{spot({lon:p.coords.longitude,lat:p.coords.latitude,acc:p.coords.accuracy}).catch(()=>{}).then(done)},done,{enableHighAccuracy:true,maximumAge:10000,timeout:20000})},10000)};
 W.addEventListener?.('online',()=>{if(store.get(MUST)||L.state==='checking')askLive()});
 D.addEventListener?.('visibilitychange',()=>{if(!D.hidden&&sess&&!L.here)askLive()});

 return{
  async start(){const d=await send('/rest/v1/rpc/c_door',{body:{},auth:false,ms:10000}).catch(e=>e);open=d?.j?.open===true;minAge=+d?.j?.minAge||18;if(sess){askLive();await within(load().catch(()=>{}),10000)}},
  status(){const joined=me?.joined&&!me.closed,all=v=>({post:v,video:v,groups:v,rides:v,live:v});
   if(me?.closed)return{minAge,can:all(false),needs:'',owner:false,why:'This account was closed for breaking the community rules. See the Help page if that\'s a mistake.'};
   if(joined)return{minAge,can:all(true),needs:'',owner:!!me.owner,moderator:!!me.moderator,uid:me.id,why:me.private?'You can post. Your profile is private, so only riders you said yes to see it.':'You can post. Every rider who joined can see it.'};
   if(sess&&me)return{minAge,can:all(false),needs:'join',owner:false,why:'One more step: pick your name and accept the rules.'};
   if(sess)return{minAge,can:all(false),needs:'',owner:false,why:'You\'re signed in, but the community can\'t be reached. Try again when you\'re online.'};
   return{minAge,can:all(false),needs:'signin',owner:false,why:open?'Sign in with your email to see and share rides.':'The community is invite-only for now. Sign in, or join with an invite code.'}},
  says:()=>({post:me?.private?'Your profile is private: only riders you said yes to see it.':'Every rider who joined can see it.',group:'Only people in the group can see it, also those who join later.',askGroup:'Everyone who joined the Hub can find it and ask. You say yes or no.',inviteGroup:'Only people you invite can see it.',ride:'Only people in the group see it and its place. Use a public place, not a home. The exact point is erased a week after the ride.',
   block:'You won\'t see each other anywhere here: posts, comments, groups, rides, location. They aren\'t told. If you\'re both in someone else\'s group, you can still meet on a ride.',remove:'Everything you put in the Hub is deleted for everyone. '+KEPT,hide:'Hidden from everyone but its writer.',live:LIVE_SAY,location:'Your location is off until you turn it on from the map for one group. It stops by itself, and nothing is kept after.',
   private:'When this is on, only riders you say yes to see your bikes and posts. Turning it on makes everyone who follows you ask again. People in your groups still see what you post there.'}),
  async signIn(o){const email=String(o?.email??'').trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)||email.length>200)stop('email','That email doesn\'t look right.');const fresh=o.birthYear!=null;
   if(fresh){if(store.get(YOUNG))stop('young',YOUNG_SAY);age(o.birthYear);keepYear(o.birthYear);if(age(o.birthYear)<minAge){store.set(YOUNG,'1');stop('young',YOUNG_SAY)}
    const d=await send('/rest/v1/rpc/c_door',{body:{p_code:String(o.invite??'')},auth:false});if(!d.ok)stop('busy',SAY.busy);open=d.j?.open===true;if(!d.j.open&&!d.j.good)stop('invite','That invite code doesn\'t work. Check it, or ask for a new one.');
    store.set(PEND,JSON.stringify({y:+o.birthYear,i:o.invite||''}))}else store.del(PEND);
   const r=await send('/auth/v1/otp',{body:{email,create_user:fresh},auth:false});
   if(r.s===429)stop('slow_down','A code was just sent, or too many were. Wait a minute, then try again.');
   /* the same answer whether or not that email joined, so nobody can test other people's addresses */
   if(!r.ok&&!(!fresh&&r.s>=400&&r.s<500))stop('mail','The code couldn\'t be mailed. Try again in a few minutes.');
   store.set('bike.community.mail',email);return YES(null,fresh?'Look in your email for the code.':'If that email joined before, a code is on its way.')},
  async confirm(o){const email=o?.email||store.get('bike.community.mail'),code=String(o?.code??'').replace(/\D/g,'');if(!email)stop('email','Type your email first.');if(code.length<6||code.length>10)stop('code','Type the whole code from the email.');
   const r=await send('/auth/v1/verify',{body:{type:'email',email,token:code},auth:false});if(r.s===429)stop('slow_down','Too many tries. Wait a minute.');if(r.s>=500)stop('busy',SAY.busy);if(!r.ok||!r.j?.access_token)stop('code','That code is wrong or too old. Ask for a new one.');
   keep(r.j);store.del('bike.community.mail');await load();askLive();if(me?.joined)return YES(await mine(),me.closed?'':'You\'re signed in.');if(readJson(PEND)&&o.name)return enter(o);return YES(null,'One more step: pick your name and accept the rules.')},
  join:o=>{if(!sess)stop('signin',SAY.signin);if(store.get(YOUNG))stop('young',YOUNG_SAY);return enter(o||{})},
  async signOut(){if(L.state!=='off')await tryStop().catch(()=>{});if(sess)await call('/auth/v1/logout?scope=local').catch(()=>{});signedOut();links.clear();return YES(null,'You\'re signed out on this device.')},
  async me(){if(sess&&!me)await load();return YES(await mine())},
  async saveMe(o,x){if(sess&&me&&!me.joined)return enter(o);const a={};for(const k of['name','bio','city'])if(o[k]!==undefined)a['p_'+k]=String(o[k]??'');if(typeof o.private==='boolean')a.p_private=o.private;if(o.photo!==undefined)a.p_photo=o.photo?await x.one(o.photo):'';me=await rpc('c_save_me',a);changed();return YES(await mine(),me.photoWaiting&&o.photo?'Saved. New riders\' photos are checked by a person before others see them.':'Saved.')},
  async find(o){const l=await rpc('c_find',{p_text:o.text,p_city:o.city,p_bike:o.bikeId});await faces(l.map(x=>x.person));return YES(l.map(x=>({...x,person:face(x.person)})))},
  async profile(id){const p=await rpc('c_person',{p_id:id});await sign([p.photo]);return YES({...p,city:p.city||'',photo:url(p.photo)})},
  async bikes(id){const l=await rpc('c_bikes',{p_user:id||null});await sign(l.map(b=>b.photo));return YES(l.map(b=>({...b,photo:url(b.photo)})))},
  async saveBike(o,x){const id=await rpc('c_save_bike',{p_bike_id:o.bikeId,p_name:String(o.name??''),p_build:o.build||'',p_miles:o.miles===''||o.miles==null?null:Number(o.miles),p_id:o.id||null,p_photo:o.photo===undefined?null:o.photo?await x.one(o.photo):''});return YES({id},'Saved.')},
  async removeBike(id){await rpc('c_remove_bike',{p_id:id});return YES()},
  async feed(o){const[at,id]=o.cursor?String(o.cursor).split('|'):[null,null];const l=await rpc('c_feed',{p_kind:o.kind||'new',p_bike:o.bikeId||null,p_user:o.userId||null,p_at:at,p_id:o.kind==='post'?o.postId:id,p_n:20,p_group:o.groupId||null});return YES({items:await items(l),next:l.length===20?l[19].at+'|'+l[19].id:null})},
  putFile,dropFile,
  async savePost(p){const r=await rpc('c_post',{p_id:p.id,p_text:p.text,p_area:p.area||null,p_bike:p.bikeRef||null,p_group:p.groupId||null,p_media:p.media.map(m=>({path:m.ref,...(m.cover?{cover:m.cover}:{}),w:m.w,h:m.h}))});return YES(r,r.status==='review'?'Sent. Your first few photos and videos are checked by a person before others see them.':p.groupId?'Posted. Only people in the group can see it.':'Posted.')},
  async removePost(id){await rpc('c_remove_post',{p_id:id});call('/functions/v1/community',{body:{do:'sweep'}}).catch(()=>{});return YES(null,'Post removed.')},
  async like(id,on){return YES(await rpc('c_like',{p_id:id,p_on:on}))},
  async comments(id){const l=await rpc('c_comments',{p_id:id});await faces(l.map(c=>c.author));return YES(l.map(c=>({...c,author:face(c.author)})))},
  async comment(id,text){return YES({id:await rpc('c_comment',{p_id:id,p_text:String(text??'')})})},
  async removeComment(id){await rpc('c_remove_comment',{p_id:id});return YES()},
  async follow(id,on){const s=await rpc('c_follow',{p_id:id,p_on:on});return YES({state:s||''},s==='asked'?'Asked. You see their posts after they say yes.':'')},
  async followers(){const l=await rpc('c_followers');await faces(l.map(f=>f.person));return YES(l.map(f=>({...f,person:face(f.person)})))},
  async answerFollower(id,on){await rpc('c_answer_follower',{p_id:id,p_on:on});return YES()},
  async groups(o){return YES(await group(await rpc('c_groups',{p_city:o.city||null,p_mine:!!o.mine})))},
  async createGroup(o,x){const id=await rpc('c_create_group',{p_name:String(o.name??''),p_about:String(o.about??''),p_city:o.city||'',p_join:o.join||'',p_cover:o.cover?await x.one(o.cover):null});return YES({id},'Group made.')},
  async joinGroup(id){const s=await rpc('c_join_group',{p_id:id});return YES({state:s},s==='in'?'You\'re in.':'Asked. The person who runs the group decides.')},
  async leave(id){await rpc('c_leave_group',{p_id:id});if(L.groupId===id)liveOff('');return YES(null,'You left the group.')},
  async closeGroup(id){await rpc('c_close_group',{p_id:id});if(L.groupId===id)liveOff('');return YES(null,'Group closed.')},
  async members(id){const l=await rpc('c_members',{p_id:id});await faces(l.map(m=>m.person));return YES(l.map(m=>({...m,person:face(m.person)})))},
  async approve(id,u,on){const s=await rpc('c_approve',{p_id:id,p_user:u,p_on:on});return YES({state:s},{in:'They\'re in.',invited:'Invited. They still have to say yes.',out:'They\'re out of the group.'}[s]||'')},
  async rides(o){const l=await rpc('c_rides',{p_group:o.groupId||null,p_city:o.city||null,p_from:o.from?new Date(o.from).toISOString():null});await faces(l.flatMap(r=>[r.by,...r.riders]));return YES(l.map(r=>({...r,by:face(r.by),riders:r.riders.filter(Boolean).map(face)})))},
  async createRide(r){return YES({id:await rpc('c_create_ride',{p_group:r.groupId,p_title:r.title,p_at:r.at,p_spot:r.spotId,p_lon:r.lon,p_lat:r.lat,p_pace:r.pace,p_note:r.note})},'Ride planned. '+HELMET)},
  async rsvp(id,on){return YES({going:await rpc('c_rsvp',{p_id:id,p_on:on})},on?HELMET:'')},
  async cancelRide(id){await rpc('c_cancel_ride',{p_id:id});return YES(null,'Ride canceled.')},
  async goLive(o){const r=await rpc('c_go_live',{p_group:o.groupId,p_minutes:o.minutes});store.del(MUST);lastSent=Date.now();clearTimeout(backT);liveOn(r,true);beat();return YES(r,'People in this group can see where you are until '+new Date(r.until).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+'. '+LIVE_SAY)},
  async sendSpot(o){if(L.state==='checking')stop('checking','Still checking whether you\'re sharing. Try again in a moment.');if(L.state!=='on')stop('off','Your location is off.');await spot(o);beat();return YES()},
  /* sending stops here at once. Until the server has said so too, this says "checking" and keeps trying */
  async stopLive(){for(const t of[endT,backT])clearTimeout(t);clearInterval(beatT);store.set(MUST,'1');say({state:'checking',here:false,ended:''});for(let i=0;;i++)try{await tryStop();liveOff('');return YES(null,'Your location is off and erased.')}
   catch{if(i>=2){backT=setTimeout(()=>{store.del(MUST);liveOff('')},125000);return NO('offline','Your phone stopped sending, but there is no connection. Your last spot can still show for up to 2 minutes, then it disappears by itself.')}await wait(1500)}},
  live:()=>({state:L.state,on:L.state==='on',checking:L.state==='checking',here:L.here,groupId:L.groupId,until:L.until,ended:L.ended}),
  watchLive(g,cb){let on=true,t,good=Date.now();const go=async()=>{if(!on)return;if(!D.hidden)try{const l=await rpc('c_live',{p_group:g});await faces(l);good=Date.now();if(on)cb(l.map(p=>({...face(p),lon:p.lon,lat:p.lat,acc:p.acc,at:p.at,until:p.until})))}catch(e){/* an old dot is worse than no dot */if(on&&(Date.now()-good>60000||e.code==='signin'))cb([])}if(on)t=setTimeout(go,6000)};go();return()=>{on=false;clearTimeout(t)}},
  async photoLimits(){const r=await rpc('c_photo');return YES(r,r.on?'':PHOTO_SAY[r.why]||PHOTO_SAY.off)},
  async readPhoto({bikeId,photo,signal}){if(!sess)stop('signin',SAY.signin);if(sess.x<Date.now()+6e4)await renew();
   /* cleaned again here, so nothing about the place or the phone goes along */
   let b;try{b=new Blob([MEDIA.clean(new Uint8Array(await photo.arrayBuffer()))],{type:'image/jpeg'})}catch{stop('photo',PHOTO_SAY.photo)}
   if(b.size>2*MB)stop('photo',PHOTO_SAY.big);const c=new AbortController,off=()=>c.abort(),t=setTimeout(off,110000);signal?.addEventListener('abort',off);gone(signal);
   let r;try{const q=await fetch(base+'/functions/v1/read-photo',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+sess.a,'Content-Type':'image/jpeg','x-bike':String(bikeId)},body:b,signal:c.signal,cache:'no-store',credentials:'omit'});r=await q.json().catch(()=>null);if(q.status===404)r={why:'off'}}
   catch{if(signal?.aborted)stop('cancelled','Stopped.');stop('busy',W.navigator?.onLine===false?SAY.offline:PHOTO_SAY.busy)}finally{clearTimeout(t);signal?.removeEventListener('abort',off)}
   if(!r?.ok)stop(r?.why||'busy',PHOTO_SAY[r?.why]||PHOTO_SAY.busy);return YES(r.data)},
  async report(o){await rpc('c_report',{p_kind:o.kind,p_id:o.id,p_why:o.why,p_note:o.note||''});return YES(null,'Thanks. The person who runs the community will look at it. You can block them too.')},
  async block(id,on){await rpc('c_block',{p_id:id,p_on:on});return YES(null,on?'Blocked. You won\'t see each other anywhere here.':'Unblocked.')},
  async blocked(){return YES(await rpc('c_blocked'))},
  async deleteAccount(){if(!sess)stop('signin',SAY.signin);const r=await call('/functions/v1/community',{body:{do:'delete',confirm:'DELETE'},ms:120000});if(!r.j?.ok)stop('busy','Your account wasn\'t deleted. Try again in a moment.');signedOut();links.clear();store.del(DRAFTS);return YES(null,'Your account and everything in it is deleted. '+KEPT)},
  async reports(){const l=await rpc('c_reports');await sign(l.flatMap(r=>(r.media||[]).flatMap(m=>[m.path,m.cover])));return YES(l.map(r=>({...r,media:(r.media||[]).map(m=>({kind:m.kind,url:url(m.path),cover:url(m.cover)}))})))},
  async hide(kind,id,on){await rpc('c_hide',{p_kind:kind,p_id:id,p_on:on});call('/functions/v1/community',{body:{do:'sweep'}}).catch(()=>{});return YES(null,on?(kind==='person'?'Account closed.':'Hidden.'):kind==='person'?'Account open again.':'Approved. It shows now.')},
  async invites(){return YES(await rpc('c_invites'))},
  async makeInvite(o){return YES({code:await rpc('c_make_invite',{p_uses:o.uses??1,p_days:o.days??7,p_note:o.note||''})})},
  async revokeInvite(c){await rpc('c_revoke_invite',{p_code:c});return YES(null,'That code no longer works.')},
  async helpers(){return YES(await rpc('c_helpers'))},
  async helper(id,on){await rpc('c_helper',{p_id:id,p_on:on});return YES(null,on?'They can look at reports and first posts now.':'They don\'t moderate anymore.')},
  async setOpen(on){await rpc('c_set_open',{p_on:on});open=on;return YES(null,on?'Anyone '+minAge+' or older can join now.':'Joining needs an invite code again.')}}}
/* ===== driver: the claude.ai page, the owner's own preview =====
   Everyone who can open the page can read what is here. Each person writes only their own documents (the page's rules see to it), and the owner can hide and remove.
   One document per person and kind: people/<id>, posts/<id>... holding a map, changed one key at a time, so two tabs don't wipe each other's work.
   Likes are one mark in each person's own document, so nobody counts twice. */
const COLS=['people','bikes','posts','likes','comments','groups','members','rides','going'];
function claudePage(db,assets,user){
 let uid='',owner=false,edit=false,may=null,settings={},settled=false;const subs=new Map,line=new Map;
 const oid=(u,k)=>u+'~'+k,part=id=>{const s=String(id??''),i=s.lastIndexOf('~');return i>0&&/^[a-z0-9]{6,20}$/.test(s.slice(i+1))?[s.slice(0,i),s.slice(i+1)]:stop('missing','That isn\'t here anymore.')},newKey=()=>uuid().replace(/-/g,'').slice(0,14);
 const say=e=>({quota_exceeded:['full','The page\'s storage is full. Remove old posts, or ask the owner to.'],resource_exhausted:['slow_down','That\'s a lot in a short time. Wait a bit, then try again.'],revoked:['off','This page lost its connection to the posts. Open it again.'],not_granted:['off','This view can\'t reach the posts.'],capability_disabled:['off','This view can\'t reach the posts.'],capability_removed:['off','This view can\'t reach the posts.']}[e?.code]||['busy',SAY.busy]);
 const fail=e=>{if(e instanceof Stop)throw e;stop(...say(e))};
 const again=async f=>{try{return await f()}catch(e){if(e?.code!=='unavailable')throw e;await wait(300+Math.random()*700);return f()}};

 /* one listener per list, kept for the visit. fresh: the store itself answered, not a copy from an earlier visit */
 function watch(path,one){let s=subs.get(path);if(s&&!s.dead)return s;s={docs:new Map,fresh:false,any:false,dead:false};subs.set(path,s);let ready;s.first=new Promise(r=>ready=r);
  try{s.off=(one?db.doc(path):db.collection(path)).onSnapshot(q=>{s.any=true;s.docs=new Map((one?(q.exists?[q]:[]):q.docs).map(d=>[d.id,d.data()]));if(!q.metadata.fromCache){s.fresh=true;ready()}changed()},e=>{s.dead=true;s.err=e;ready();changed()})}catch(e){s.dead=true;s.err=e;ready()}
  return s}
 let stale=false;
 async function load(...paths){const l=paths.map(p=>watch(...[p].flat()));await Promise.all(l.map(s=>s.fresh?0:within(s.first,10000)));
  for(const s of l){if(s.dead)fail(s.err);if(!s.any)stop('slow','The posts can\'t be reached yet. Try again in a moment.')}stale=l.some(s=>!s.fresh);return l.map(s=>s.docs)}
 const MOD=['mod/state',true],mineDoc=n=>`data/users/${uid}/${n}`;
 const readDone=l=>YES(l,stale?'This may be out of date. The page is still catching up.':'');

 /* everything other people wrote is only believed as far as its shape is right */
 const T=(x,n)=>typeof x==='string'?tidy(x.slice(0,n*2),0,n*2,'',true).slice(0,n):'',when=x=>{const t=typeof x==='number'?x:0;return t>1.7e12&&t<Date.now()+6e5?t:0},asset=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{16,64}$/.test(x)?'/_blob/'+x:'',N=(x,a,b)=>typeof x==='number'&&x>=a&&x<=b?x:null;
 const entries=(d,f='items')=>isObj(d?.[f])?Object.entries(d[f]).filter(([k,v])=>/^[a-z0-9]{6,20}$/.test(k)&&isObj(v)):[];
 const marks=(d)=>isObj(d?.on)?Object.keys(d.on).filter(k=>d.on[k]===true||typeof d.on[k]==='string'):[];
 const all=(docs,skip)=>[...docs].filter(([u])=>!skip(u)).flatMap(([u,d])=>entries(d).map(([k,v])=>({u,id:oid(u,k),v})));
 /* a visitor without an id has no private list of blocks */
 async function world(...cols){const blocks=uid?(await load([mineDoc('blocks'),true]))[0]:new Map;const[mod,people,...rest]=await load(MOD,'people',...cols);const h=mod.get('state')?.hidden,b=new Set(marks(blocks.get('blocks')));const hidden=k=>isObj(h)&&h[k]===true;
  return{people,rest,hidden,skip:u=>b.has(u)||(u!==uid&&hidden('person:'+u))||!people.has(u),blocks:b}}
 const card=(w,u)=>{const p=w.people.get(u);return p&&!w.skip(u)?{id:u,name:T(p.name,30)||'A rider',private:false,photo:asset(p.photo)}:null};

 /* ---- writing: one at a time per document, and never over something that wasn't read ---- */
 const inLine=(path,f)=>{const p=(line.get(path)||Promise.resolve()).catch(()=>{}).then(f);line.set(path,p);return p};
 const size=o=>new Blob([JSON.stringify(o)]).size,CAP=230000,lease=async ref=>{let r;try{r=await ref.acquire({holder:uid+uuid().slice(0,8),ttlMs:8000})}catch{return}if(r?.acquired===false)stop('busy','This is open in another tab that is saving right now. Try again in a moment.')};
 const set=(path,field,key,value)=>inLine(path,async()=>{const ref=db.doc(path),now=subs.get(path.split('/')[0])?.docs.get(uid);
  if(value!==null&&now&&path.endsWith('/'+uid)&&size(now)+size(value)>CAP)await shrink(ref,field,size(value));
  const patch=field?{[field]:{[key]:value}}:value;
  try{await again(()=>ref.update(patch))}catch(e){if(e?.code!=='invalid_argument')fail(e);
   /* update says the same thing for "not there yet" and "not allowed": look before making it */
   const s=await again(()=>ref.get()).catch(fail);if(s.exists)refused();if(s.metadata.fromCache)stop('slow',SAY.slow);
   if(value===null)return;await lease(ref);const t=await again(()=>ref.get()).catch(fail);try{await again(()=>t.exists?ref.update(patch):ref.set(patch))}catch(e){if(e?.code==='invalid_argument')refused();fail(e)}}
  may=true});
 function refused(){may=false;changed();stop('readonly',status().why)}
 async function shrink(ref,field,more){const s=await again(()=>ref.get()).catch(fail);if(s.metadata.fromCache)stop('slow',SAY.slow);const d={...s.data()},f=isObj(d[field])?d[field]:{};d[field]=Object.fromEntries(Object.entries(f).filter(e=>e[1]!==null));if(size(d)+more>CAP)stop('full','Your space on this page is full. Remove something old first.');await lease(ref);await again(()=>ref.set(d)).catch(fail)}
 function joined(){if(!uid)stop('readonly',status().why);if(settled&&!settings.adult)stop('join','Pick your name and accept the rules first.')}
 const mark=(col,key,v)=>set(`${col}/${uid}`,'on',key,v===false?null:v);

 function status(){const no=!uid||may===false,v=!no&&!!assets;const can={post:!no,video:v,groups:!no,rides:!no,live:false};
  const outside='People outside your Claude organization can look, but can\'t post unless you make them Editors in the Share menu. An Editor can also change this page, so only do that for people you trust.';
  return{can,needs:!no&&settled&&!settings.adult?'join':'',owner,moderator:owner,uid,why:no?'You can look around here, but you can\'t post. The person who owns this page picks who can. This page is a preview: the website and app are where riders join.'
   :(owner?'This is your own preview. Anyone who can open this page can read what is posted. '+outside:'You can post here. Anyone who can open this page can read it.')+(assets?'':' Photos and videos are off for you here, words work.')+' Live location works only in the app and on the website.'}}
 const app=()=>stop('app',SAY.app);
 const groupState=(w,members,g)=>{const who=isObj(g.v.who)?g.v.who:{},st=u=>{if(u===g.u)return'in';const x=who[u],asks=marks(members.get(u)).includes(g.id);return x==='out'?'out':x==='in'&&asks?'in':x==='invited'||x==='in'?(asks?'in':'invited'):asks?'asked':''};return st};
 async function groupList(){const w=await world('groups','members'),[groups,members]=w.rest;
  return{w,members,list:all(groups,w.skip).map(g=>({...g,st:groupState(w,members,g)})).filter(g=>city(g.v.city)&&T(g.v.name,50)&&when(g.v.at)&&(g.u===uid||(!w.hidden('group:'+g.id)&&g.st(uid)!=='out'&&(g.v.join==='ask'||g.st(uid)==='in'||g.st(uid)==='invited'))))}}
 async function myGroup(id,run){const{list,...x}=await groupList(),g=list.find(g=>g.id===id);if(!g)stop('missing','That group isn\'t here, or you need an invitation.');if(run&&g.u!==uid)stop('owner','Only the person who runs the group can do that.');return{g,...x}}
 const bikeOf=(bikes,w,id)=>{try{const[u,k]=part(id);const b=!w.skip(u)&&!w.hidden('bike:'+id)&&entries(bikes.get(u)).find(e=>e[0]===k)?.[1];return b?{id,bikeId:T(b.bikeId,60),name:T(b.name,60),build:/^(BIKE|IN10)-[\w-]{1,16000}$/.test(b.build)?b.build:''}:null}catch{return null}};
 const OPEN='Anyone who can open this page can read it, not only the group. Only the website and app keep group posts inside the group.';
 async function postList(){const G=new Map((await groupList()).list.map(g=>[g.id,g])),w=await world('posts','likes','comments','bikes'),[posts,likes,comments,bikes]=w.rest,count=new Map,cc=new Map;
  for(const[u,d]of likes)if(!w.skip(u))for(const k of marks(d))count.set(k,(count.get(k)||0)+1);
  for(const c of all(comments,w.skip))if(!w.hidden('comment:'+c.id)&&typeof c.v.post==='string')cc.set(c.v.post,[...cc.get(c.v.post)||[],c.id]);const mine=new Set(marks(likes.get(uid)));
  const list=all(posts,w.skip).map(p=>{const gid=typeof p.v.group==='string'?p.v.group:'',g=G.get(gid);return{...p,gid,g,gone:!!g&&isObj(g.v.gone)&&g.v.gone[p.id]===true,inside:!gid||(!!g&&g.st(uid)==='in'&&g.st(p.u)==='in')}})
   .filter(p=>when(p.v.at)&&(p.u===uid||(!w.hidden('post:'+p.id)&&p.inside&&!p.gone))).map(p=>({id:p.id,groupId:p.gid||null,group:p.g?T(p.g.v.name,50):null,inside:p.inside,canRemove:p.u===uid||owner||p.g?.u===uid,text:T(p.v.text,1000),at:new Date(p.v.at).toISOString(),t:p.v.at,area:city(p.v.area)?p.v.area:'',status:w.hidden('post:'+p.id)||p.gone?'hidden':'live',mine:p.u===uid,author:card(w,p.u),
   bike:p.v.bike&&String(p.v.bike).startsWith(p.u+'~')?bikeOf(bikes,w,p.v.bike):null,media:(Array.isArray(p.v.media)?p.v.media:[]).slice(0,6).filter(m=>isObj(m)&&asset(m.id)).map(m=>({kind:m.kind==='video'?'video':'photo',url:asset(m.id),cover:asset(m.cover),w:N(m.w,1,1e4),h:N(m.h,1,1e4),seconds:N(m.s,0,61)})),likes:count.get(p.id)||0,liked:mine.has(p.id),comments:(cc.get(p.id)||[]).filter(c=>!(isObj(p.g?.v.gone)&&p.g.v.gone[c]===true)).length})).filter(p=>p.text||p.media.length);
  return{w,list:list.sort((a,b)=>b.t-a.t||(a.id<b.id?1:-1))}}
 async function rideList(){const{w,list}=await groupList(),[[rides,going]]=[await load('rides','going')],by=new Map(list.map(g=>[g.id,g])),out=[];
  for(const r of all(rides,w.skip)){const g=by.get(r.v.groupId),at=typeof r.v.at==='number'?r.v.at:0;if(!g||g.st(uid)!=='in'||g.st(r.u)!=='in'||!at||!T(r.v.title,80)||w.hidden('ride:'+r.id))continue;
   const who=[...going].filter(([u,d])=>!w.skip(u)&&g.st(u)==='in'&&marks(d).includes(r.id)).map(e=>e[0]);
   out.push({id:r.id,groupId:g.id,group:T(g.v.name,50),city:g.v.city,title:T(r.v.title,80),at:new Date(at).toISOString(),spotId:T(r.v.spotId,80)||null,lon:N(r.v.lon,-87.7,-79.8),lat:N(r.v.lat,24.3,31.1),pace:['easy','medium','fast'].includes(r.v.pace)?r.v.pace:'easy',note:T(r.v.note,500),by:card(w,r.u),mine:r.u===uid,canCancel:r.u===uid,status:'live',going:who.length,imGoing:who.includes(uid),riders:who.map(u=>card(w,u))})}
  return out.sort((a,b)=>a.at<b.at?-1:1)}
 const only=()=>{if(!owner)stop('owner','Only the owner of this page can do that.')};
 const wipeFiles=async l=>{for(const id of l)if(id)try{await assets?.delete(id)}catch{}};
 const filesOf=p=>(Array.isArray(p?.media)?p.media:[]).flatMap(m=>[m?.id,m?.cover]);
 const profileJson=async()=>{const w=await world(),p=w.people.get(uid);return p&&settings.adult?{id:uid,name:T(p.name,30),bio:T(p.bio,300),city:city(p.city)?p.city:'',photo:asset(p.photo),photoWaiting:false,private:false,under18:false,owner,moderator:owner,asking:0}:null};
 return{status,
  async start(){[uid,owner,edit,may]=await Promise.all([user?.id?.()??'',user?.isOwner?.()??false,user?.canEdit?.()??false,user?.can?.('data.write')??null]);uid=uid||'';if(edit&&uid)may=true;if(!uid)may=false;
   if(uid)try{const s=await within(again(()=>db.doc(mineDoc('settings')).get()),8000);if(s&&!s.metadata.fromCache||s?.exists){settings=s.data()||{};settled=true}}catch{}},
  signIn:()=>stop('app','You\'re signed in through Claude on this page.'),confirm:app,join:(o,x)=>this_.saveMe(o,x),signOut:app,
  async me(){return YES(await profileJson())},
  async saveMe(o,x){if(!uid)stop('readonly',status().why);
   if(!settled){const s=await again(()=>db.doc(mineDoc('settings')).get()).catch(fail);if(s.metadata.fromCache&&!s.exists)stop('slow',SAY.slow);settings=s.data()||{};settled=true}
   const first=!settings.adult;if(first){if(o.birthYear==null)stop('age','What year were you born? It isn\'t shown to anyone.');keepYear((age(o.birthYear),o.birthYear));if(age(o.birthYear)<18){settings={...settings,notAdult:true};await set(mineDoc('settings'),'','',{notAdult:true}).catch(()=>{})}if(settings.notAdult)stop('young','This preview page is for people 18 and older, like claude.ai itself. Riders 13 and older join in the app.');if(o.agree!==true)stop('rules','Read the community rules and tick the box to join.');if(o.name==null)stop('short','Pick a name.')}
   const p={};if(o.name!=null)p.name=decent(tidy(o.name,2,30,'Your name'));if(o.bio!=null)p.bio=decent(tidy(o.bio,0,300,'About you',true));if(o.city!=null)p.city=goodCity(o.city);const was=(await load('people'))[0].get(uid)?.photo;if(o.photo!==undefined)p.photo=o.photo?await x.one(o.photo):'';
   if(first){await set('people/'+uid,'','',{...p,at:Date.now()});await set(mineDoc('settings'),'','',{adult:true,rules:1,at:Date.now()});settings.adult=true}else if(Object.keys(p).length)await set('people/'+uid,'','',p);
   if(o.photo!==undefined&&was)await wipeFiles([was]);changed();return YES(await profileJson(),o.private===true?'Saved. On this page a profile can\'t be private: everyone who can open the page sees it.':'Saved.')},
  async find(o){const w=await world('bikes'),t=o.text.toLowerCase().replace(/\s+/g,' '),f=uid?marks((await load([mineDoc('follows'),true]))[0].get('follows')):[],out=[];if(t.length<2&&!o.city&&!o.bikeId)return YES([]);
   for(const u of w.people.keys()){const c=u!==uid&&card(w,u);if(!c||w.hidden('person:'+u)||t.length>1&&!c.name.toLowerCase().includes(t))continue;const at=T(w.people.get(u).city,40),b=entries(w.rest[0].get(u)).filter(([k])=>!w.hidden('bike:'+oid(u,k))).map(e=>({bikeId:T(e[1].bikeId,60),name:T(e[1].name,60)}));
    if(o.city&&at!==o.city||o.bikeId&&!b.some(x=>x.bikeId===o.bikeId))continue;out.push({person:c,city:city(at)?at:'',bikes:b.slice(0,3),following:f.includes(u)?'ok':''})}
   return readDone(out.sort((a,b)=>a.person.name.localeCompare(b.person.name)).slice(0,40))},
  async profile(id){const{w,list}=await postList(),c=card(w,id);if(!c)stop('missing','That rider isn\'t here.');const p=w.people.get(id),f=uid?(await load([mineDoc('follows'),true]))[0].get('follows'):null;return YES({...c,bio:T(p.bio,300),city:city(p.city)?p.city:'',open:true,mine:id===uid,following:marks(f).includes(id)?'ok':'',posts:list.filter(q=>!q.groupId&&q.author?.id===id).length,likes:list.filter(q=>!q.groupId&&q.author?.id===id).reduce((n,q)=>n+q.likes,0),groups:[],followers:null})},
  async bikes(id){const w=await world('bikes'),u=id||uid;if(w.skip(u))return YES([]);return readDone(entries(w.rest[0].get(u)).map(([k,b])=>({id:oid(u,k),bikeId:T(b.bikeId,60),name:T(b.name,60),build:/^(BIKE|IN10)-[\w-]{1,16000}$/.test(b.build)?b.build:'',miles:N(b.miles,0,1e6),photo:asset(b.photo),mine:u===uid,at:new Date(when(b.at)||0).toISOString()})).filter(b=>b.name&&!w.hidden('bike:'+b.id)))},
  async saveBike(o,x){joined();const name=decent(tidy(o.name,1,60,'The bike\'s name'));if(!/^[a-z0-9][a-z0-9-]{0,59}$/.test(o.bikeId||''))stop('bad','Pick which bike this is.');if(o.build&&!/^(BIKE|IN10)-[\w-]{1,16000}$/.test(o.build))stop('bad','That build code can\'t be read.');const n=o.miles===''||o.miles==null?null:Number(o.miles);if(n!==null&&!(n>=0&&n<=1e6))stop('bad','Miles must be a plain number.');
   const k=o.id?part(o.id)[1]:newKey(),have=entries((await load('bikes'))[0].get(uid)),old=have.find(e=>e[0]===k)?.[1];if(o.id&&(!old||part(o.id)[0]!==uid))stop('missing','That bike isn\'t on your profile.');if(!o.id&&have.length>=12)stop('full','A profile here holds up to 12 bikes.');
   const ph=o.photo===undefined?old?.photo||'':o.photo?await x.one(o.photo):'';await set('bikes/'+uid,'items',k,{bikeId:o.bikeId,name,build:o.build||'',miles:n,photo:ph,at:old?.at||Date.now()});if(old?.photo&&old.photo!==ph)await wipeFiles([old.photo]);return YES({id:oid(uid,k)},'Saved.')},
  async removeBike(id){const[u,k]=part(id);if(u!==uid)stop('missing','That bike isn\'t on your profile.');const old=entries((await load('bikes'))[0].get(uid)).find(e=>e[0]===k)?.[1];await set('bikes/'+uid,'items',k,null);await wipeFiles([old?.photo]);return YES()},
  async feed(o){const{w,list}=await postList(),k=o.kind||'new',grp=k==='group'||k==='groups';let l=list.filter(p=>grp?p.groupId&&p.inside&&(k==='groups'||p.groupId===o.groupId):!p.groupId||(k==='person'&&o.userId===uid&&p.mine));
   if(k==='group'){const{g}=await myGroup(o.groupId);if(g.st(uid)!=='in')stop('group','Join the group to see its posts.')}
   if(o.kind==='near'){const c=city(w.people.get(uid)?.city);if(!c)stop('city','Add your city to your profile to see posts near you.');l=l.filter(p=>p.area&&miles(c,city(p.area))<=45)}
   else if(o.kind==='following'){const f=new Set(uid?marks((await load([mineDoc('follows'),true]))[0].get('follows')):[]);l=l.filter(p=>f.has(p.author?.id))}else if(o.kind==='bike')l=l.filter(p=>p.bike?.bikeId===o.bikeId);else if(o.kind==='person')l=l.filter(p=>p.author?.id===o.userId);else if(k==='post')l=l.filter(p=>p.id===o.postId);else if(k!=='new'&&!grp)l=[];
   if(o.cursor){const[t,id]=String(o.cursor).split('|');l=l.filter(p=>p.t<+t||(p.t===+t&&p.id<id))}const page=l.slice(0,20);const r=readDone({items:page.map(({t,inside,...p})=>p),next:l.length>20?page[19].t+'|'+page[19].id:null});return grp?{...r,message:[r.message,OPEN].filter(Boolean).join(' ')}:r},
  async putFile(blob,{signal,slot,onProgress}){joined();if(!assets)stop('files','Photos and videos can\'t be posted from this view. Post words here, or use the app.');if(slot.path)return slot.path;onProgress?.(null);if(blob.size>32*MB)stop('big','On this page a file can be up to 32 MB. Trim the video a little.');
   const go=()=>assets.upload(blob,{type:blob.type});let r;try{r=await go().catch(async e=>{if(e?.code!=='store_unavailable')throw e;await wait(800);return go()})}
   catch(e){stop('file',e?.code==='unsupported_type'?String(e.message||FILE_SAY.type):{too_large:'That file is too big for this page.',quota_or_state:'The page\'s photo and video space is full.',rate_limited:'That\'s a lot in a short time. Wait a bit, then try again.',upstream_auth:'Claude signed you out. Reload the page.',not_granted:'Photos and videos can\'t be posted from this view.',capability_disabled:'Photos and videos can\'t be posted from this view.'}[e?.code]||'The upload didn\'t work. Try again.')}
   slot.path=r.id;if(signal?.aborted){await wipeFiles([r.id]);slot.path='';stop('cancelled',SAY.cancelled)}return r.id},
  dropFile:s=>wipeFiles([s?.path]),
  async savePost(p){joined();if(p.groupId){const{g}=await myGroup(p.groupId);if(g.st(uid)!=='in')stop('group','Join the group first.')}if(entries((await load('posts'))[0].get(uid)).length>=150)stop('full','You have 150 posts here, which is the most. Remove an old one first.');decent(p.text);const k=p.id.replace(/-/g,'').slice(0,14);
   await set('posts/'+uid,'items',k,{text:p.text,area:goodCity(p.area),at:Date.now(),...(p.bikeRef?{bike:String(p.bikeRef).slice(0,300)}:{}),...(p.groupId?{group:p.groupId}:{}),media:p.media.map(m=>({kind:m.kind,id:m.ref,...(m.cover?{cover:m.cover}:{}),w:m.w,h:m.h,...(m.seconds?{s:m.seconds}:{})}))});return YES({id:oid(uid,k),status:'live'},p.groupId?'Posted in the group. '+OPEN:'Posted. Anyone who can open this page can read it.')},
  async removePost(id){const[u,k]=part(id);if(u!==uid&&!owner){const q=(await postList()).list.find(p=>p.id===id);/* another person's document can't be touched, so the organizer's own group document says it's gone */
    if(q?.canRemove){await set('groups/'+uid,'items',part(q.groupId)[1],{gone:{[id]:true}});return YES(null,'Removed from the group.')}}if(u!==uid&&!owner)stop('missing','That post isn\'t yours or is already gone.');const p=entries((await load('posts'))[0].get(u)).find(e=>e[0]===k)?.[1];if(!p)stop('missing','That post isn\'t yours or is already gone.');await set('posts/'+u,'items',k,null);await wipeFiles(filesOf(p));return YES(null,'Post removed.')},
  async like(id,on){joined();const{list}=await postList(),p=list.find(p=>p.id===id&&p.inside);if(!p)stop('missing','That post isn\'t here anymore.');await mark('likes',id,on);return YES({likes:Math.max(0,p.likes+(on?1:0)-(p.liked?1:0)),liked:on})},
  async comments(id){const w=await world('comments','posts'),q=(await postList()).list.find(p=>p.id===id&&p.inside),g=q?.groupId?(await groupList()).list.find(g=>g.id===q.groupId):null,cut=c=>!!g&&isObj(g.v.gone)&&g.v.gone[c]===true;if(!q)stop('missing','That post isn\'t here anymore.');return readDone(all(w.rest[0],w.skip).filter(c=>c.v.post===id&&when(c.v.at)&&T(c.v.text,500)&&!w.hidden('comment:'+c.id)&&!cut(c.id)).sort((a,b)=>a.v.at-b.v.at).slice(-200).map(c=>({id:c.id,text:T(c.v.text,500),at:new Date(c.v.at).toISOString(),mine:c.u===uid,canRemove:c.u===uid||owner||g?.u===uid,author:card(w,c.u),status:'live'})))},
  async comment(id,text){joined();const t=decent(tidy(text,1,500,'Your comment',true)),{list}=await postList();if(!list.some(p=>p.id===id&&p.inside))stop('missing','That post isn\'t here anymore.');if(entries((await load('comments'))[0].get(uid)).length>=300)stop('full','You have 300 comments here, which is the most. Remove some old ones first.');const k=newKey();await set('comments/'+uid,'items',k,{post:id,text:t,at:Date.now()});return YES({id:oid(uid,k)})},
  async removeComment(id){const[u,k]=part(id);if(u!==uid&&!owner){const c=entries((await load('comments'))[0].get(u)).find(e=>e[0]===k)?.[1],q=(await postList()).list.find(p=>p.id===c?.post),g=q?.groupId&&(await groupList()).list.find(g=>g.id===q.groupId);if(g&&g.u===uid){await set('groups/'+uid,'items',part(g.id)[1],{gone:{[id]:true}});return YES()}}if(u!==uid&&!owner)stop('missing','You can only remove your own comments.');await set('comments/'+u,'items',k,null);return YES()},
  async follow(id,on){joined();if(id===uid)stop('bad','That\'s you.');const w=await world();if(on&&!card(w,id))stop('missing','That rider isn\'t here.');await set(mineDoc('follows'),'on',id,on?true:null);return YES({state:on?'ok':''})},
  followers:async()=>YES([],'On this page nobody can see who follows whom.'),answerFollower:app,
  async groups(o){const{w,members,list}=await groupList();return readDone(list.filter(g=>(!o.city||g.v.city===o.city)&&(!o.mine||g.st(uid))).map(g=>{const us=[...w.people.keys()].filter(u=>!w.skip(u));return{id:g.id,name:T(g.v.name,50),about:T(g.v.about,500),city:g.v.city,join:g.v.join==='invite'?'invite':'ask',cover:asset(g.v.cover),owner:card(w,g.u),isOwner:g.u===uid,state:g.st(uid),members:us.filter(u=>g.st(u)==='in').length,asking:g.u===uid?us.filter(u=>g.st(u)==='asked').length:0,status:w.hidden('group:'+g.id)?'hidden':'live',at:new Date(g.v.at).toISOString()}}).sort((a,b)=>!!b.state-!!a.state||(a.at<b.at?1:-1)))},
  async createGroup(o,x){joined();const name=decent(tidy(o.name,3,50,'The group\'s name')),about=decent(tidy(o.about,0,500,'About the group',true));if(!['ask','invite'].includes(o.join))stop('bad','Pick how people get in: they ask first, or you invite them.');const c=goodCity(o.city,true);if(entries((await load('groups'))[0].get(uid)).length>=5)stop('full','One rider can run up to 5 groups.');const k=newKey();await set('groups/'+uid,'items',k,{name,about,city:c,join:o.join,cover:o.cover?await x.one(o.cover):'',at:Date.now(),who:{}});return YES({id:oid(uid,k)},'Group made. On this page, everyone who can open it could read a group\'s rides. Groups are truly closed in the app.')},
  async joinGroup(id){joined();const{g}=await myGroup(id),s=g.st(uid);if(s==='in'||s==='asked')return YES({state:s});await mark('members',id,true);return YES({state:s==='invited'?'in':'asked'},s==='invited'?'You\'re in.':'Asked. The person who runs the group decides.')},
  async leave(id){const{g}=await myGroup(id);if(g.u===uid)stop('owner','You run this group. Close it instead.');await mark('members',id,false);return YES(null,'You left the group.')},
  async closeGroup(id){const{g}=await myGroup(id,true);await set('groups/'+uid,'items',part(id)[1],null);await wipeFiles([g.v.cover]);return YES(null,'Group closed.')},
  async members(id){const{g,w}=await myGroup(id),run=g.u===uid;if(!run&&g.st(uid)!=='in')return YES([]);return readDone([...w.people.keys()].filter(u=>!w.skip(u)&&(g.st(u)==='in'||(run&&['asked','invited'].includes(g.st(u))))).map(u=>({person:card(w,u),state:g.st(u),owner:u===g.u})))},
  async approve(id,u,on){const{g,w}=await myGroup(id,true);if(u===uid)stop('bad','You already run this group.');if(on&&!card(w,u))stop('missing','That rider isn\'t here.');const s=g.st(u);if(on&&s==='in')return YES({state:'in'});const v=on?(s==='asked'?'in':'invited'):s==='invited'?null:'out';await set('groups/'+uid,'items',part(id)[1],{who:{[u]:v}});return YES({state:v||''},{in:'They\'re in.',invited:'Invited. They still have to say yes.',out:'They\'re out of the group.'}[v]||'')},
  async rides(o){const from=o.from?new Date(o.from).getTime():Date.now()-216e5;return readDone((await rideList()).filter(r=>(!o.groupId||r.groupId===o.groupId)&&(!o.city||r.city===o.city)&&Date.parse(r.at)>=from))},
  async createRide(r){joined();const{g}=await myGroup(r.groupId);if(g.st(uid)!=='in')stop('group','Join the group first.');decent(r.title);if(entries((await load('rides'))[0].get(uid)).length>=60)stop('full','You planned 60 rides here. Remove an old one first.');const k=newKey(),{at,...v}=r;await set('rides/'+uid,'items',k,{...v,at:Date.parse(at),made:Date.now()});await mark('going',oid(uid,k),true);return YES({id:oid(uid,k)},'Ride planned. '+HELMET+' On this page, everyone who can open it could read the meeting point.')},
  async rsvp(id,on){joined();const r=(await rideList()).find(r=>r.id===id);if(!r)stop('missing','That ride isn\'t here anymore.');await mark('going',id,on);return YES({going:Math.max(0,r.going+(on?1:0)-(r.imGoing?1:0))},on?HELMET:'')},
  async cancelRide(id){const[u,k]=part(id);if(u!==uid&&!owner)stop('missing','Only the person who planned it can cancel it.');await set('rides/'+u,'items',k,null);return YES(null,'Ride canceled.')},
  goLive:app,sendSpot:app,stopLive:async()=>YES(null,'Your location is off.'),live:()=>({state:'off',on:false,checking:false,here:false,groupId:'',until:'',ended:''}),watchLive:app,
  says:()=>({post:'Anyone who can open this page can read it.',group:OPEN,askGroup:'Anyone who can open this page can find it and read what is in it. You say who counts as a member.',inviteGroup:'The page hides it from others, but anyone who can open this page could read it.',ride:'Anyone who can open this page can read it, with the meeting point. Don\'t use a real one here.',
   block:'You won\'t see anything from them. They can still see what you post: on this page a block works one way.',remove:'Everything you put on this page is deleted. If something was reported, the report with a copy of its words stays with the owner.',hide:'It is hidden on this page, but its words stay in the page\'s data until the post is removed.',live:SAY.app,location:'Live location works only in the app and on the website.',private:'On this page a profile can\'t be private.'}),
  async report(o){joined();if(!REASONS.some(r=>r.id===o.why))stop('bad','Pick a reason.');let copy='',about='';if(o.kind==='person'){about=o.id;const p=(await load('people'))[0].get(o.id);copy=T(p?.name,30)+'\n'+T(p?.bio,300)}else{const[u,k]=part(o.id),col={post:'posts',comment:'comments',group:'groups',ride:'rides',bike:'bikes'}[o.kind];if(!col)stop('bad','That can\'t be reported.');about=u;const v=entries((await load(col))[0].get(u)).find(e=>e[0]===k)?.[1];copy=T(v?.text||[v?.name||v?.title,v?.about||v?.note].filter(Boolean).join('\n'),1000)}
   await set('reports/'+uid,'items',newKey(),{kind:o.kind,id:String(o.id).slice(0,300),about,why:o.why,note:tidy(o.note,0,500,'The note',true),copy,at:Date.now()});return YES(null,'Thanks. The owner of this page will look at it. You can block them too.')},
  async block(id,on){if(!uid)stop('readonly',status().why);if(id===uid)stop('bad','You can\'t block yourself.');await set(mineDoc('blocks'),'on',id,on?true:null);if(on)await set(mineDoc('follows'),'on',id,null);return YES(null,on?'Blocked. You won\'t see anything from them. On this page they can still see your posts; in the app a block works both ways.':'Unblocked.')},
  async blocked(){const w=await world();return YES([...w.blocks].map(u=>({id:u,name:T(w.people.get(u)?.name,30)||'A rider'})))},
  async deleteAccount(){if(!uid)stop('readonly',status().why);const[posts,bikes,groups,people]=await load('posts','bikes','groups','people');const f=[...entries(posts.get(uid)).flatMap(e=>filesOf(e[1])),...entries(bikes.get(uid)).map(e=>e[1].photo),...entries(groups.get(uid)).map(e=>e[1].cover),people.get(uid)?.photo];
   for(const p of[...COLS.filter(c=>c!=='people').map(c=>c+'/'+uid),'reports/'+uid,mineDoc('blocks'),mineDoc('follows'),'people/'+uid,mineDoc('settings')])await inLine(p,()=>again(()=>db.doc(p).delete())).catch(e=>{if(e?.code!=='invalid_argument')fail(e)});
   await wipeFiles(f);settings={};changed();return YES(null,'Everything you put on this page is deleted.')},
  async reports(){only();const w=await world(),[reps,done]=await load('reports',['modlog/done',true]),fin=done.get('done')?.on||{},by=new Map;for(const r of all(reps,()=>false)){if(!when(r.v.at)||typeof r.v.id!=='string')continue;const k=r.v.kind+':'+r.v.id;if(typeof fin[k]==='string'&&+fin[k]>=r.v.at)continue;const g=by.get(k)||{type:'report',kind:T(r.v.kind,20),id:r.v.id,who:new Set,why:new Set,notes:[],text:T(r.v.copy,1000),person:{id:T(r.v.about,200),name:T(w.people.get(r.v.about)?.name,30)||'Gone'},at:new Date(r.v.at).toISOString(),status:w.hidden(k)?'hidden':'live',media:[]};g.who.add(r.u);g.why.add(T(r.v.why,20));if(r.v.note)g.notes.push(T(r.v.note,500));by.set(k,g)}
   const{list}=await postList();return readDone([...by.values()].map(({who,...g})=>({...g,why:[...g.why],count:who.size,media:g.kind==='post'?list.find(p=>p.id===g.id)?.media||[]:[]})).sort((a,b)=>b.why.some(y=>['child','sexual','threat'].includes(y))-a.why.some(y=>['child','sexual','threat'].includes(y))||(a.at<b.at?-1:1)))},
  async hide(kind,id,on){only();if(!['person','post','comment','group','ride','bike'].includes(kind))stop('bad','That can\'t be hidden.');if(kind==='person'&&id===uid)stop('bad','You can\'t hide yourself.');await set('mod/state','hidden',kind+':'+id,on?true:null);await set('modlog/done','on',kind+':'+id,String(Date.now()));return YES(null,on?'Hidden on this page. The words are still stored in its data, where anyone who can open the page could find them. To erase them, remove the post.':'It shows again.')},
  helpers:app,helper:app,invites:()=>stop('app','On this page you let people in with the Share menu. Invite codes are for the website and app.'),makeInvite:app,revokeInvite:app,setOpen:app}}
/* ===== driver: nothing to connect to ===== */
function deviceOnly(why){const off=()=>stop('off',why),live=()=>({state:'off',on:false,checking:false,here:false,groupId:'',until:'',ended:''}),says=()=>({post:why,group:why,askGroup:why,inviteGroup:why,ride:why,block:why,remove:why,hide:why,live:why,location:'Your location isn\'t shared from here.',private:why});return new Proxy({start:async()=>{},live,says,me:async()=>YES(null,why),stopLive:async()=>YES(null,'Your location is off.'),status:()=>({can:{post:false,video:false,groups:false,rides:false,live:false},needs:'',owner:false,why})},{get:(t,k)=>own(t,k)?t[k]:typeof k==='string'&&k!=='then'?off:undefined})}
const OFF='The feed isn\'t open yet. Your bike, garage and map all work now.';

/* ===== the one door ===== */
let mode='device',drv=deviceOnly(OFF),this_=null;const hears=new Set;let told=false,settled=false;
function changed(){if(told)return;told=true;setTimeout(()=>{told=false;for(const f of[...hears])try{f()}catch{}},0)}
const use=(m,d)=>{mode=m;drv=d;this_=d;changed()};
const status=()=>{const s=drv.status();return{mode,uid:'',moderator:false,minAge:18,...s,says:drv.says(),limits:{...LIMITS,...(mode==='claude'?{videoMB:32}:{})}}};
const EMPTY={find:()=>[],helpers:()=>[],feed:()=>({items:[],next:null}),bikes:()=>[],comments:()=>[],groups:()=>[],members:()=>[],rides:()=>[],blocked:()=>[],reports:()=>[],followers:()=>[]};
const guard=(name,f)=>async(...a)=>{try{await C.ready;const r=await f(...a);return isObj(r)&&own(r,'ok')?r:YES(r??null)}
 catch(e){const known=e instanceof Stop;if(!known)try{console.warn('community',name,e?.message||e)}catch{}return NO(known?e.code:'busy',known?e.say:SAY.busy,known&&e.data!=null?e.data:EMPTY[name]?.()??null)}};
const must=(x,what)=>{if(typeof x!=='string'||!x)stop('bad',what);return x},ID='Something is missing. Go back and try again.';
const types=()=>mode==='claude'?['video/mp4','video/webm']:undefined;
const prep=(f,o={})=>prepare(f,{types:types(),...(mode==='claude'?{maxMB:32}:{}),...o});
/* a single picture for a profile, a bike or a group */
const one=async f=>{const p=await prep(f);if(p.kind!=='photo'){if(f!==p)p.release();stop('type','Pick a photo, not a video.')}try{return await drv.putFile(p.blob,{slot:{}})}finally{if(f!==p)p.release()}};

/* posting, one step at a time. The job remembers what is done, so "try again" doesn't send a video twice */
async function runPost(job,{onProgress,signal}={}){
 const n=job.files.length,tell=(step,file,part)=>{try{onProgress?.({step,file,files:n,part})}catch{}};
 try{gone(signal);
  for(let i=0;i<n;i++)if(!job.files[i].prepared)job.files[i]=await prep(job.files[i],{signal,onProgress:p=>tell('prepare',i+1,p.part??null)}),job.made.push(job.files[i]);
  const vids=job.files.filter(f=>f.kind==='video').length;if(vids>1||(vids&&n>1)||n>LIMITS.photos)stop('files','A post holds up to 6 photos, or one video.');
  for(let i=0;i<n;i++){const f=job.files[i],s=job.slots[i]||(job.slots[i]={main:{},cover:{}});tell('upload',i+1,0);
   await drv.putFile(f.blob,{slot:s.main,signal,onProgress:p=>tell(p!==null&&p>=1?'check':'upload',i+1,p)});if(f.cover)await drv.putFile(f.cover,{slot:s.cover,signal})}
  gone(signal);tell('save',n,null);
  const r=await drv.savePost({...job.post,media:job.files.map((f,i)=>({kind:f.kind,ref:job.slots[i].main.path,cover:f.cover?job.slots[i].cover.path:'',w:f.w,h:f.h,seconds:f.seconds}))});
  job.made.forEach(release);if(job.draft)removeDraft(job.draft);return r}
 catch(e){const known=e instanceof Stop,code=known?e.code:'busy',data={};if(!known)try{console.warn('community post',e?.message||e)}catch{}
  if(code==='cancelled'){for(const s of job.slots)for(const k of['main','cover'])if(s?.[k])Promise.resolve(drv.dropFile(s[k])).catch(()=>{});job.slots=[];job.made.forEach(release);return NO(code,SAY.cancelled,data)}
  if(['offline','slow','busy','file','signin','hidden','tap','slow_down'].includes(code))data.retry=o=>guard('post',()=>runPost(job,o||{onProgress,signal}))();
  let m=known?e.say:SAY.busy;if(['offline','slow','busy','signin','full','slow_down'].includes(code)&&job.post.text){const d=saveDraft({...job.post,id:job.draft});if(d.ok){job.draft=d.data.id;data.draft=d.data;m+=' Your words are kept as a draft on this device.'}}
  return NO(code,m,data)}}
async function post(o={}){
 const text=tidy(o.text,0,LIMITS.text,'Your post',true),files=[...(o.files||[])].filter(Boolean);
 if(mode==='device'){const d=saveDraft({text,area:o.area,bikeRef:o.bikeRef,groupId:o.groupId});return d.ok?NO('draft','Posting is off here. Your words are saved as a draft on this device only.'+(files.length?' Photos and videos aren\'t kept.':''),{draft:d.data}):NO('off',OFF)}
 const s=status();if(!s.can.post)stop(s.needs||'readonly',s.why);if(!text&&!files.length)stop('short','Write something or add a photo.');if(files.length>LIMITS.photos)stop('files','A post holds up to 6 photos, or one video.');decent(text);
 if(files.length&&!s.can.video)stop('files','Photos and videos can\'t be posted from this view. Post words only, or use the app.');
 return runPost({post:{id:uuid(),text,area:goodCity(o.area),bikeRef:o.bikeRef||null,groupId:o.groupId||null},files,slots:[],made:[]},o)}

const withPlace=r=>{const{spotId,lon,lat,...x}=r;return{...x,place:place(r),helmet:HELMET}};
const API={
 find:o=>{o=isObj(o)?o:{};return drv.find({text:String(o.text??'').trim().slice(0,30),city:o.city||null,bikeId:o.bikeId||null})},helpers:()=>drv.helpers(),helper:(id,on=true)=>drv.helper(must(id,ID),!!on),
 signIn:o=>drv.signIn(o||{}),confirm:o=>drv.confirm(o||{}),signOut:()=>drv.signOut(),
 join:x=>typeof x==='string'?drv.joinGroup(must(x,ID)):isObj(x)?drv.join(x,{one}):stop('bad',ID),
 me:()=>drv.me(),saveMe:o=>drv.saveMe(isObj(o)?o:{},{one}),profile:id=>drv.profile(must(id,ID)),
 bikes:id=>drv.bikes(id),saveBike:o=>drv.saveBike(isObj(o)?o:{},{one}),removeBike:id=>drv.removeBike(must(id,ID)),
 feed:o=>{o=isObj(o)?o:{};if(o.kind==='group')must(o.groupId,'Pick a group first.');if(o.kind==='post')must(o.postId,ID);return drv.feed(o)},post,removePost:id=>drv.removePost(must(id,ID)),like:(id,on=true)=>drv.like(must(id,ID),!!on),comments:id=>drv.comments(must(id,ID)),comment:(id,t)=>drv.comment(must(id,ID),t),removeComment:id=>drv.removeComment(must(id,ID)),
 follow:(id,on=true)=>drv.follow(must(id,ID),!!on),followers:()=>drv.followers(),answerFollower:(id,on)=>drv.answerFollower(must(id,ID),!!on),
 groups:o=>drv.groups(isObj(o)?o:{}),createGroup:o=>drv.createGroup(isObj(o)?o:{},{one}),leave:id=>drv.leave(must(id,ID)),closeGroup:id=>drv.closeGroup(must(id,ID)),members:id=>drv.members(must(id,ID)),approve:(id,u,on=true)=>drv.approve(must(id,ID),must(u,ID),!!on),
 rides:async o=>{const r=await drv.rides(isObj(o)?o:{});return{...r,data:r.data.map(withPlace)}},createRide:o=>{must(o?.groupId,'Pick a group first.');return drv.createRide(rideIn(o))},rsvp:(id,on=true)=>drv.rsvp(must(id,ID),!!on),cancelRide:id=>drv.cancelRide(must(id,ID)),
 goLive:o=>{must(o?.groupId,'Pick a group first.');const m=o.minutes==null?60:Math.round(Number(o.minutes));if(!(m>=5))stop('bad','Share for at least 5 minutes.');return drv.goLive({groupId:o.groupId,minutes:Math.min(m,240)})},
 sendSpot:o=>{const lon=Number(o?.lon),lat=Number(o?.lat);if(o?.lon==null||o?.lat==null||!(Math.abs(lon)<=180)||!(Math.abs(lat)<=90))stop('bad','That location can\'t be read.');return drv.sendSpot({lon,lat,acc:o.acc})},stopLive:()=>drv.stopLive(),
 report:o=>{if(!isObj(o))stop('bad',ID);must(o.id,ID);return drv.report(o)},block:id=>drv.block(must(id,ID),true),unblock:id=>drv.block(must(id,ID),false),blocked:()=>drv.blocked(),deleteAccount:()=>drv.deleteAccount(),
 readPhoto:o=>{if(!(o?.photo instanceof Blob))stop('photo',PHOTO_SAY.photo);must(o.bikeId,ID);if(mode!=='supabase')stop('off',PHOTO_SAY.off);return drv.readPhoto(o)},
 reports:()=>drv.reports(),hide:(k,id,on=true)=>drv.hide(must(k,ID),must(id,ID),!!on),invites:()=>drv.invites(),makeInvite:o=>drv.makeInvite(isObj(o)?o:{}),revokeInvite:c=>drv.revokeInvite(must(c,ID)),setOpen:on=>drv.setOpen(!!on),
 drafts:()=>YES(drafts()),saveDraft:o=>saveDraft(isObj(o)?o:{}),removeDraft:id=>removeDraft(id)};
const C={rules:RULES,rulesVersion:1,reasons:REASONS,cities:CITIES,helmet:HELMET,status,live:()=>settled||mode!=='device'?drv.live():{state:'checking',on:false,checking:true,here:false,groupId:'',until:'',ended:''},onChange(f){if(typeof f!=='function')return()=>{};hears.add(f);return()=>hears.delete(f)}};
for(const k in API)C[k]=guard(k,API[k]);
/* the answer is a promise that also has stop(), so a screen can close before the answer came */
C.watchLive=(id,cb)=>{let off=null,dead=false;const end=()=>{dead=true;off?.()},p=guard('watchLive',()=>{must(id,'Pick a group first.');if(typeof cb!=='function')stop('bad',ID);const s=status();if(!s.can.live)stop(s.needs||'app',s.mode==='claude'?SAY.app:s.why);if(!dead)off=drv.watchLive(id,l=>{if(!dead)cb(l)});return YES({stop:end})})();p.stop=end;return p};
/* fits BikePhoto.read's ask. The text photo.js makes is left out on purpose: the server has its own */
C.photoAsk=bikeId=>{const CODE={cancelled:'cancelled',refused:'refused',nonsense:'invalid_json',photo:'image_rejected',big:'image_rejected',day:'rate_limited',month:'rate_limited',busy:'rate_limited'};
 const ask=async(_text,o={})=>{const r=await C.readPhoto({bikeId,photo:o.images?.[0],signal:o.signal});if(!r.ok)throw Object.assign(new Error(r.message),{code:CODE[r.code]||'images_unavailable'});return r.data};
 const lim=guard('photoLimits',()=>{const s=status();if(mode!=='supabase')stop('off',PHOTO_SAY.off);if(s.needs)stop(s.needs,PHOTO_SAY[s.needs]);return drv.photoLimits()});
 ask.limits=async()=>{const r=await lim();return{images:r.ok&&r.data?.on===true,left:r.data?.left??0,message:r.message,month:r.data?.month??null}};return ask};
C.media={get says(){return{photo:SAID.photo.replace('was drawn again','is drawn again'),video:(maker()?'The video is made again from its picture and sound, which takes as long as the video. Its place, date and camera notes are gone after that.':'Every place, date and note that can be found is taken out. This browser can\'t make the video again, so something hidden inside the picture data can\'t be ruled out.')+STAYS}},pick:o=>pick(o).catch(()=>NO('file','The picker didn\'t open. Try again.',[])),recorder:guard('recorder',recorder),prepare:guard('prepare',prep)};

/* ---- which home is this? ---- */
const onClaude=()=>{try{return typeof W.claude?.use==='function'}catch{return false}};
async function begin(){
 if(onClaude()){const ask=n=>{try{return Promise.resolve(W.claude.use(n)).catch(()=>null)}catch{return Promise.resolve(null)}},all=Promise.all([ask('db'),ask('assets'),ask('user')]);
  const go=async([db,assets,user])=>{if(!db)return false;const d=claudePage(db,assets,user);this_=d;await within(d.start(),8000);use('claude',d);return true};
  drv=deviceOnly('This view can\'t reach the shared posts. You may need to sign in to Claude, or open the page on claude.ai. Drafts stay on this device only.');
  const first=await within(all,11000,null);if(first)await go(first).catch(()=>false);else all.then(go).catch(()=>{});return}
 const c=W.BYB_COMMUNITY;if(!isObj(c)||!c.url||!c.key)return;
 let role='';if(/^eyJ/.test(c.key))try{role=JSON.parse(atob(c.key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role}catch{}
 if(/^sb_secret_/.test(c.key)||(role&&role!=='anon')){try{console.error('community: a secret Supabase key is in the page. Remove it, make a new one, and use the publishable key.')}catch{}drv=deviceOnly('The community is off because it was set up with the wrong key.');return}
 if(!/^https:\/\/[\w.-]+$|^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(String(c.url).replace(/\/+$/,''))||!(role==='anon'||/^sb_publishable_/.test(c.key))){drv=deviceOnly('The community is off because its address or key isn\'t right.');return}
 await(W.APP?.storage?.ready??0);const d=supabase(c);use('supabase',d);await within(d.start(),11000)}
C.ready=begin().catch(e=>{try{console.warn('community',e?.message||e)}catch{}}).then(()=>{settled=true;changed();return status()});
W.Community=C;
})();

;(window.BYB_PARTS=window.BYB_PARTS||{})["community.js"]="ed92f88542d5";
/* Added to the end of community.js by scripts/sync-web.mjs. The page, its screens and the database must come from the same delivery.
   If they don't, nothing new is sent: an old page could, for example, put a group post in front of everyone.
   Stopping location, leaving, blocking, reporting and deleting always work. */
(function(){
'use strict';
const C=window.Community,V=window.BYB_VERSION,K=window.BYB_COMMUNITY;if(!C||!V||!K)return;
let good=0;
const mixed=()=>Object.values(window.BYB_PARTS||{}).some(b=>b!==V.build);
/* "same", "other" or "unknown" (no answer) */
async function look(){
 if(mixed())return'other';if(Date.now()-good<6e5)return'same';
 for(let i=0;i<2;i++){const c=new AbortController,t=setTimeout(()=>c.abort(),8000);
  try{const r=await fetch(K.url+'/rest/v1/rpc/c_stamp',{method:'POST',headers:{apikey:K.key,'Content-Type':'application/json'},body:'{}',signal:c.signal,cache:'no-store',credentials:'omit'}),j=await r.json().catch(()=>null);
   if(r.ok)return j===V.stamp?(good=Date.now(),'same'):'other';if(r.status===404||/^(PGRST202|42883)$/.test(j?.code))return'other'}catch{}finally{clearTimeout(t)}
  await new Promise(r=>setTimeout(r,500))}
 return'unknown'}
for(const k of['post','comment','saveBike','createGroup','createRide','goLive']){const go=C[k];if(typeof go!=='function')continue;
 C[k]=async(...a)=>{if(C.status().mode!=='supabase')return go(...a);const s=await look();if(s==='same')return go(...a);
  let kept='',data=null;if(k==='post')try{const d=C.saveDraft(a[0]||{}),r=await d;if(r?.ok){kept=' Your words are kept as a draft on this device.';data={draft:r.data}}}catch{}
  if(s==='other'){navigator.serviceWorker?.getRegistration?.().then(r=>r?.update()).catch(()=>{});return{ok:false,code:'version',data,message:'This page and the server are on different versions, so nothing was sent.'+kept+' Close the app and open it again. If it stays, tell the person who runs the community.'}}
  return{ok:false,code:'offline',data,message:'The server couldn\'t be reached, so nothing was sent.'+kept+' Try again.'}}}
})();
