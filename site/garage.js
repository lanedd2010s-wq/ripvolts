/* Rip Volts: the riders' own bikes, with miles, hours and a log of work and costs.
   Everything stays on this device. Nothing is sent anywhere. Load after app-shell.js (it also runs without it).

   window.BikeGarage
     list()            -> [bike]           oldest first, always fresh copies
     get(id)           -> bike | null
     save(fields)      -> {ok, id, bike, message}    no id: a new bike. With an id only the fields you pass change; the log never does.
                          Pass bike.rev back and a change made meanwhile in another tab is refused (code "changed") instead of overwritten.
     remove(id)        -> {ok, undo, message}        undo is text: import(undo) brings the bike back
     log(id, entry)    -> {ok, entry, bike, message} no date means today. entry.id edits that line; {id, remove:true} deletes it.
     due(id, info)     -> [{task, status, when, source, note, forThisBike}]  worst first
     export()          -> text                       "" when the garage can't be read
     import(text)      -> {ok, added, updated, same, skipped, problems:[text], message}   adds to what is here, never replaces the garage
     status()          -> {stored:"device"|"memory"|"unreadable", bikes, damaged:[{id, text}], message}
     onChange(fn)      fn() runs when another tab changes the garage. Returns a stop function.
     ready             wait for this before the first list()
   Nothing here throws. A refusal is {ok:false, code, field, message} and leaves everything as it was.
   codes: bad, missing, changed, full, blocked, damaged, newer.   Always show message when it isn't "".

   bike  = {id, rev, name, bikeId, year, build, miles, hours, bought, notes, remind, log, created, updated}
   remind = "" or JSON text, the rider's own reminders: [{task, miles|hours|months: every}]
   entry = {id, date, task, miles, hours, cost, note}
   miles, hours and cost are numbers, or null for "not known". Dates are plain local days, "2026-12-22". Costs are US dollars.
   Every text is exactly what a person typed or pasted: put it on the page as text, never as HTML.

   How due() decides
   - A log line counts for a job when its task has the same words as the service list (capitals, spaces and punctuation don't matter).
   - It counts from the last time the job was logged. Never logged: from 0 miles and 0 hours, and from the day the bike was bought.
   - Hours and miles both measure riding, so one of the two is enough. Months need a date.
   - Any limit reached: overdue. Any limit close: soon (last 15% of the interval, for months 7 to 30 days).
   - "ok" only when riding AND time are both known wherever the list asks for them. Otherwise "unknown", with what to add. */
(function(){
'use strict';
const W=window,KEY='bike.garage.',BAD='bike.garage-damaged.',VERSION=1,APP_NAME='Rip Volts',DAY=864e5;
const MAX={name:60,year:40,build:20000,notes:5000,task:120,note:2000,num:1e6,log:5000,bikes:300,text:2e7};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);

/* ---- storage: app-shell's when it is there, else plain localStorage ---- */
const plain={
 state(){try{const s=W.localStorage;if(!s)return'blocked';s.getItem('bike.test');return'ok'}catch{return'blocked'}},
 get(k){try{return W.localStorage.getItem(k)}catch{return null}},
 set(k,v){try{W.localStorage.setItem(k,v);return{ok:W.localStorage.getItem(k)===v,code:'blocked'}}
  catch(e){let n=0;try{n=W.localStorage.length}catch{}return{ok:false,code:n>0&&(/quota/i.test(e?.name||'')||e?.code===22||e?.code===1014)?'full':'blocked'}}},
 remove(k){try{W.localStorage.removeItem(k);return{ok:W.localStorage.getItem(k)===null,code:'blocked'}}catch{return{ok:false,code:'blocked'}}},
 keys(p){try{const r=[];for(let i=0;i<W.localStorage.length;i++){const k=W.localStorage.key(i);if(k?.startsWith(p))r.push(k)}return r.sort()}catch{return[]}},
 onChange(f){const h=e=>f(e.key??null);W.addEventListener?.('storage',h);return()=>W.removeEventListener?.('storage',h)},
 ready:Promise.resolve(false)};
const disk=()=>W.APP?.storage?.keys?W.APP.storage:plain;
/* when the browser keeps nothing, bikes live here until the page closes, and every answer says so */
const mem=new Map;
const rawGet=k=>mem.has(k)?mem.get(k):disk().get(k);
const rawKeys=p=>[...new Set([...disk().keys(p),...[...mem.keys()].filter(k=>k.startsWith(p))])].sort();
function rawSet(k,v){
 const r=disk().set(k,v);
 if(r.ok){mem.delete(k);
  for(const[mk,mv]of [...mem])if(disk().get(mk)===null&&disk().set(mk,mv).ok)mem.delete(mk);
  return{ok:true,where:'device'}}
 if(r.code==='full')return{ok:false,code:'full'};
 mem.set(k,v);return{ok:true,where:'memory'}}
function rawRemove(k){
 const had=mem.delete(k);if(disk().state()!=='ok')return had?{ok:true}:{ok:false,code:'blocked'};
 return disk().get(k)===null||disk().remove(k).ok?{ok:true}:{ok:false,code:'blocked'}}

const SAY={full:'This device\'s storage for this page is full, so nothing was saved. Remove something you don\'t need, then try again.',
 blocked:'This browser is blocking saved data. Nothing was changed.',
 memory:'This browser won\'t keep your garage after you close the page. Copy your garage text to keep it.',
 unreadable:'This browser is blocking saved data, so your garage can\'t be read right now.',
 missing:'That bike isn\'t in your garage anymore. It may have been removed in another tab.',
 changed:'This bike was changed somewhere else, maybe in another tab. Look at the new version, then make your change again.',
 damaged:'The saved data for this bike is damaged. It is still here, untouched, and goes along when you export.',
 newer:'This bike was saved by a newer version of the app. Reload the page to open it.'};
const no=(code,message,more)=>({ok:false,code,message:message??SAY[code]??'',...more});
const join=(...a)=>a.filter(Boolean).join(' ');

/* ---- days: plain "YYYY-MM-DD" in the rider's own time zone. Counting is done in UTC so clock changes never shift a day ---- */
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date;return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
function dayNo(s){const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s);if(!m)return null;const[y,mo,d]=[+m[1],+m[2],+m[3]],t=new Date(Date.UTC(y,mo-1,d));
 return y>=1950&&t.getUTCFullYear()===y&&t.getUTCMonth()===mo-1&&t.getUTCDate()===d?t.getTime()/DAY:null}
/* one day of slack: a rider who flew west can hold a log line dated "tomorrow" */
const future=s=>dayNo(s)>dayNo(today())+1;
function addMonths(s,n){const[y,m,d]=s.split('-').map(Number),t=y*12+m-1+Math.trunc(n),Y=Math.floor(t/12),M=t%12,last=new Date(Date.UTC(Y,M+1,0)).getUTCDate();
 return Date.UTC(Y,M,Math.min(d,last))/DAY+Math.round((n%1)*30.4)}
const MON='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const sayDay=n=>{const d=new Date(n*DAY);return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`};
const num=n=>{const[a,b]=String(Math.round(n*100)/100).split('.');return a.replace(/\B(?=(\d{3})+$)/g,',')+(b?'.'+b:'')};
const few=(n,w)=>`${num(n)} ${w}${num(n)==='1'?'':'s'}`;

/* ---- checking. Each check returns {v} or {err}. Nothing is cut short or changed quietly ---- */
function text(x,max,label,lines){
 if(x==null)return{v:''};if(typeof x!=='string'&&typeof x!=='number')return{err:`${label} must be text.`};
 let s=String(x).replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'');
 if(!lines)s=s.replace(/\s+/g,' ');s=s.trim();if(s.toWellFormed)s=s.toWellFormed();
 return s.length>max?{err:`${label} is too long. Keep it under ${num(max)} characters.`}:{v:s}}
function amount(x,label,money){
 if(x==null||x==='')return{v:null};let n=x;
 if(typeof x==='string'){let s=x.trim();if(money)s=s.replace(/^\$\s*/,'');if(!s)return{v:null};
  n=/^(\d+(\.\d*)?|\.\d+|\d{1,3}(,\d{3})+(\.\d*)?)$/.test(s)?+s.replace(/,/g,''):NaN}
 return typeof n==='number'&&n>=0&&n<=MAX.num?{v:Math.round(n*100)/100}:{err:`${label} must be a plain number from 0 to ${num(MAX.num)}, like 1250 or 12.5.`}}
function day(x,label){
 if(x==null||x==='')return{v:''};
 return typeof x==='string'&&dayNo(x.trim())!=null?{v:x.trim()}:{err:`${label} must be a real date, like ${today()}.`}}
const goodId=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9-]{0,39}$/.test(x);
const goodBikeId=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,59}$/.test(x);
/* the page's own build code: BIKE- or the older IN10-, then base64url JSON holding the bike id in b */
function readBuild(t){
 for(const m of [...String(t).replace(/\s+/g,'').matchAll(/(BIKE|IN10)-([\w-]+)/g)].reverse())try{
  const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[2].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
  if(isObj(o))return{code:m[0],bikeId:m[1]==='IN10'?'yozma-in10':String(o.b??'')}}catch{}
 return null}
function build(x,bikeId){
 if(x==null||x==='')return{v:''};
 if(typeof x!=='string'||x.length>MAX.build)return{err:'That build code can\'t be read.'};
 const r=readBuild(x);if(!r)return{err:'That build code can\'t be read. Copy the whole code, starting with BIKE-.'};
 return r.bikeId===bikeId?{v:r.code}:{err:'That build is for a different bike model.'}}
const rnd=n=>{const a=new Uint8Array(n);try{W.crypto.getRandomValues(a)}catch{for(let i=0;i<n;i++)a[i]=Math.random()*256}return[...a].map(b=>'abcdefghijklmnopqrstuvwxyz234567'[b&31]).join('')};

/* the rider's own reminders, kept as text: [{"task":"Clean the chain","miles":100}]. One of miles, hours or months each */
function remind(x){if(x==null||x==='')return{v:''};let l;try{l=JSON.parse(x)}catch{}
 if(typeof x!=='string'||!Array.isArray(l)||l.length>30)return{err:'Those reminders can\'t be read.'};const v=[];
 for(const o of l){const t=isObj(o)?text(o.task,MAX.task,'The job'):{err:1},k=isObj(o)&&['miles','hours','months'].find(k=>typeof o[k]==='number'&&o[k]>0&&o[k]<=MAX.num);if(t.err||!t.v||!k)return{err:'Those reminders can\'t be read.'};v.push({task:t.v,[k]:o[k]})}
 return{v:v.length?JSON.stringify(v):''}}
/* field name, how to check it. bikeId is checked before build because a build belongs to one model */
const FIELDS={
 name:x=>{const r=text(x,MAX.name,'The name');return r.err||r.v?r:{err:'Give the bike a name.'}},
 bikeId:x=>goodBikeId(x)?{v:x}:{err:'Pick which bike this is.'},
 year:x=>text(x,MAX.year,'The year'),
 build:(x,b)=>build(x,b.bikeId),
 miles:x=>amount(x,'Miles'),hours:x=>amount(x,'Hours'),
 bought:x=>day(x,'The day you got it'),
 notes:x=>text(x,MAX.notes,'Notes',true),
 remind:x=>remind(x)};
const LOG={
 date:x=>{const r=day(x,'The date');return r.err||r.v?r:{err:'Add a date.'}},
 task:x=>{const r=text(x,MAX.task,'The job');return r.err||r.v?r:{err:'Say what was done.'}},
 miles:x=>amount(x,'Miles'),hours:x=>amount(x,'Hours'),cost:x=>amount(x,'Cost',true),
 note:x=>text(x,MAX.note,'The note',true)};
const EMPTY={year:'',build:'',miles:null,hours:null,bought:'',notes:'',remind:''};
/* reads one bike from storage or a file. Keeps all that is good and lists all that isn't. No bike at all: {bike:null} */
function tidy(o,id){
 const bad=[];if(!isObj(o))return{bike:null,bad:['It isn\'t a bike.']};
 if(!goodId(id??o.id))return{bike:null,bad:['It has no usable id.']};
 const b={id:id??o.id,rev:typeof o.rev==='string'&&/^[a-z2-7]{1,20}$/.test(o.rev)?o.rev:''};
 for(const f in FIELDS){const r=FIELDS[f](own(o,f)?o[f]:undefined,b);
  if(!r.err){b[f]=r.v;continue}
  if(f==='bikeId')return{bike:null,bad:['It doesn\'t say which bike model it is.']};
  bad.push(r.err);b[f]=f==='name'?'My bike':EMPTY[f]}
 b.log=[];const seen=new Set;
 if(own(o,'log')&&!Array.isArray(o.log))bad.push('Its log can\'t be read.');
 else (o.log||[]).forEach((e,i)=>{
  if(b.log.length>=MAX.log)return void(i===MAX.log&&bad.push(`Only the first ${num(MAX.log)} log lines fit.`));
  if(!isObj(e))return void bad.push(`Log line ${i+1} can't be read.`);
  const n={id:goodId(e.id)&&!seen.has(e.id)?e.id:rnd(10)};
  for(const f in LOG){const r=LOG[f](own(e,f)?e[f]:undefined);
   if(!r.err)n[f]=r.v;else if(f==='date'||f==='task')return void bad.push(`Log line ${i+1} was left out. ${r.err}`);
   else{bad.push(`Log line ${i+1}: ${r.err}`);n[f]=f==='note'?'':null}}
  seen.add(n.id);b.log.push(n)});
 for(const f of['created','updated'])b[f]=Number.isFinite(o[f])&&o[f]>0&&o[f]<864e13?o[f]:0;
 return{bike:b,bad}}

/* ---- one stored bike per key, so one damaged bike or one busy tab never touches the others ---- */
function read(id){
 const raw=goodId(id)?rawGet(KEY+id):null;
 if(raw===null)return{state:disk().state()==='ok'?'missing':'blocked',bike:null,raw:null};
 let o;try{o=JSON.parse(raw)}catch{return{state:'damaged',bike:null,raw}}
 if(isObj(o)&&Number.isFinite(o.v)&&o.v>VERSION)return{state:'newer',bike:null,raw};
 const t=tidy(o,id);return t.bike?{state:t.bad.length?'partly':'ok',bike:t.bike,raw,bad:t.bad}:{state:'damaged',bike:null,raw}}
function write(b,was){
 /* parts that can't be read are set aside, never overwritten */
 let aside='';
 if(was?.state==='partly'){const k=BAD+b.id+'.'+rnd(6),r=rawSet(k,was.raw);if(!r.ok)return no(r.code);aside='Part of this bike\'s old data was damaged. A copy of it is kept and goes along when you export.'}
 const n={...b,rev:rnd(8),created:b.created||Date.now(),updated:Date.now()},r=rawSet(KEY+b.id,JSON.stringify({v:VERSION,...n}));
 return r.ok?{ok:true,bike:n,message:join(r.where==='memory'&&SAY.memory,aside)}:no(r.code)}
const ids=()=>rawKeys(KEY).map(k=>k.slice(KEY.length)).filter(goodId);
const open=id=>{const r=read(id);return r.bike?r:{...r,err:no(r.state,r.state==='blocked'?SAY.unreadable:undefined)}};

function list(){return ids().map(i=>read(i).bike).filter(Boolean).sort((a,b)=>a.created-b.created||(a.id<b.id?-1:1))}
function get(id){return read(id).bike}

function save(f){
 if(!isObj(f))return no('bad','There was nothing to save.');
 const isNew=f.id==null||f.id==='';
 if(!isNew&&!goodId(f.id))return no('bad','That bike id can\'t be used.',{field:'id'});
 const was=isNew?null:read(f.id);let b;
 if(was?.bike){if(f.rev!=null&&f.rev!==was.bike.rev)return no('changed',undefined,{bike:was.bike});b=was.bike}
 /* a rev means the bike existed when the form was opened: bringing it back without its log would hide a loss */
 else if(was&&(was.state!=='missing'||f.rev!=null))return no(was.state,was.state==='blocked'?SAY.unreadable:undefined);
 else{if(ids().length>=MAX.bikes)return no('bad',`A garage holds up to ${MAX.bikes} bikes.`);
  b={id:isNew?rnd(12):f.id,rev:'',name:'',bikeId:'',...EMPTY,log:[],created:0,updated:0}}
 const old={miles:b.miles,hours:b.hours,has:!!was?.bike};
 for(const k in FIELDS){
  /* the build is checked again when the model changes, even if only the model was passed */
  const given=own(f,k)&&f[k]!==undefined;if(!given&&old.has&&!(k==='build'&&f.bikeId!==undefined))continue;
  const r=FIELDS[k](given?f[k]:b[k],b);
  if(r.err)return no('bad',!given&&k==='build'?'The saved build is for the old bike model. Clear it or save a new build too.':r.err,{field:k});
  b[k]=r.v}
 if(own(f,'bought')&&b.bought&&future(b.bought))return no('bad','The day you got it can\'t be in the future.',{field:'bought'});
 const down=['miles','hours'].filter(k=>old[k]!=null&&b[k]!=null&&b[k]<old[k]).map(k=>`${k==='miles'?'Miles':'Hours'} went down from ${num(old[k])} to ${num(b[k])}. Change it back if that was a typo.`);
 const w=write(b,was);return w.ok?{ok:true,id:b.id,bike:w.bike,message:join(...down,w.message)}:w}

function remove(id){
 /* a set-aside damaged copy, by the id status() gives it */
 const old=typeof id==='string'&&id?rawGet(BAD+id):null;
 if(old!==null){const d=rawRemove(BAD+id);return d.ok?{ok:true,undo:file([],[{id:id.split('.')[0],text:old}]),message:''}:no(d.code)}
 const r=read(id);if(r.state==='missing')return no('missing');if(r.state==='blocked')return no('blocked');
 const undo=r.bike&&r.state==='ok'?file([r.bike],[]):file(r.bike?[r.bike]:[],[{id,text:r.raw}]),d=rawRemove(KEY+id);
 return d.ok?{ok:true,undo,message:''}:no(d.code)}

function log(id,e){
 if(!isObj(e))return no('bad','There was nothing to add.');
 const r=open(id);if(r.err)return r.err;const b=r.bike;let n,msg='';
 const at=e.id==null||e.id===''?-1:b.log.findIndex(x=>x.id===e.id);
 if(at<0&&e.id!=null&&e.id!=='')return no('missing','That log line isn\'t there anymore. It may have been removed in another tab.');
 if(e.remove===true){if(at<0)return no('bad','Pick a log line to remove.');n=b.log.splice(at,1)[0]}
 else{
  if(at<0&&b.log.length>=MAX.log)return no('bad',`One bike's log holds up to ${num(MAX.log)} lines. Export it, then clear some old ones.`);
  n=at<0?{id:rnd(10)}:b.log[at];
  for(const f in LOG){const given=own(e,f)&&e[f]!==undefined;if(!given&&at>=0)continue;
   const c=LOG[f](f==='date'&&(!given||e.date==='')?today():e[f]);if(c.err)return no('bad',c.err,{field:f});n[f]=c.v}
  if((at<0||own(e,'date'))&&future(n.date))return no('bad','That date is in the future. Log work after it\'s done.',{field:'date'});
  if(at<0)b.log.push(n);
  /* the bike can't have fewer miles or hours than its own log says */
  for(const k of['miles','hours'])if(own(e,k)&&n[k]!=null&&(b[k]==null||n[k]>b[k])){b[k]=n[k];msg=join(msg,`The bike's ${k} are now ${num(n[k])}.`)}}
 const w=write(b,r);return w.ok?{ok:true,entry:n,bike:w.bike,message:join(msg,w.message)}:w}

/* ---- what is due ---- */
const same=t=>String(t??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const gap=x=>typeof x==='number'&&Number.isFinite(x)&&x>0?x:null;
const link=u=>typeof u==='string'&&/^https:\/\/[^\s"'<>]+$/.test(u)?u:'';
const RANK={overdue:0,soon:1,unknown:2,ok:3};
/* hours or miles against one interval */
function byUse(b,last,every,k,once){
 const unit=k==='miles'?'mile':'hour',now=b[k];
 if(now==null)return{s:'unknown',t:`Add the bike's ${k} to work this out.`};
 if(last&&last[k]==null)return{s:'unknown',t:`Last done ${sayDay(dayNo(last.date))}, but without the ${k}. Add them to that log line.`};
 const from=last?last[k]:0;
 if(from>now)return{s:'unknown',t:`The log says ${few(from,unit)} but the bike says ${num(now)}. Fix the one that's wrong.`};
 const left=Math.round((from+every-now)*100)/100;
 if(left<=0)return{s:'overdue',t:!last?`Not in your log. ${once?'First one due at':'Due every'} ${few(every,unit)}, and the bike has ${num(now)}.`:left===0?'Due now.':`Overdue by ${few(-left,unit)}.`};
 return{s:left<=every*.15?'soon':'ok',t:`Due in ${few(left,unit)}.`}}
function byTime(b,last,every){
 const from=last?last.date:b.bought;
 if(!from)return{s:'unknown',t:'Add the day you got the bike, or log this job, to work this out.'};
 if(future(from))return{s:'unknown',t:`${last?'The last log line for this job':'The day you got the bike'} is dated in the future. Fix that date.`};
 const at=addMonths(from,every),left=at-dayNo(today()),len=at-dayNo(from);
 if(left<=0)return{s:'overdue',t:left===0?'Due today.':`${last?'':'Not in your log. '}Was due ${sayDay(at)}.`};
 return{s:left<=Math.min(30,Math.max(7,len*.15))?'soon':'ok',t:`Due by ${sayDay(at)}.`}}
function due(id,info){
 const b=get(id),jobs=Array.isArray(info?.service)?info.service:[];if(!b)return[];
 return jobs.filter(j=>isObj(j)&&typeof j.task==='string'&&j.task.trim()).map(j=>{
  /* the latest line for this job; on the same day the higher reading, then the line added last */
  const key=same(j.task),last=!key?null:b.log.filter(e=>same(e.task)===key).reduce((a,e)=>{if(!a)return e;const d=dayNo(e.date)-dayNo(a.date)||(e.hours??-1)-(a.hours??-1)||(e.miles??-1)-(a.miles??-1);return d>=0?e:a},null);
  const h=gap(j.everyHours),m=gap(j.everyMiles),mo=gap(j.everyMonths),use=[h&&byUse(b,last,h,'hours'),m&&byUse(b,last,m,'miles'),
   /* a first service happens once: it counts until the job is in the log */
   !last&&gap(j.onceAtHours)&&byUse(b,null,j.onceAtHours,'hours',true),!last&&gap(j.onceAtMiles)&&byUse(b,null,j.onceAtMiles,'miles',true)].filter(Boolean),time=mo?[byTime(b,last,mo)]:[],all=[...use,...time],
   often=j.everyRide===true?'Before every ride.':j.whenStored===true?'While the bike is stored.':'';
  let status,when;
  const pick=s=>all.filter(x=>x.s===s).map(x=>x.t);
  if(!all.length&&often){status='ok';when=often}
  else if(!all.length&&last&&(gap(j.onceAtHours)||gap(j.onceAtMiles))){status='ok';when=`Done ${sayDay(dayNo(last.date))}. This one is only needed once.`}
  else if(!all.length){status='unknown';when=(typeof j.note==='string'&&j.note.trim()?'No fixed hours, miles or months. See the note.':'No set time published.')+(last?` Last done ${sayDay(dayNo(last.date))}.`:'')}
  else if(pick('overdue').length){status='overdue';when=pick('overdue').join(' ').replace(/(Not in your log\. .*)Not in your log\. /,'$1')}
  else if(pick('soon').length){status='soon';when=pick('soon').join(' ')}
  else{
   const lost=[use,time].filter(g=>g.length&&g.every(x=>x.s==='unknown'));
   if(lost.length){status='unknown';when=[...new Set(lost.map(g=>g[0].t))].join(' ')+(pick('ok').length?' '+pick('ok').join(' '):'')}
   else{status='ok';when=pick('ok').join(' Or: ')}}
  if(often&&all.length)when=often+' '+when;
  return{task:j.task,status,when,source:link(j.source),note:typeof j.note==='string'?j.note:'',forThisBike:j.forThisBike===true,kind:j.everyRide===true?'ride':j.whenStored===true?'stored':'service'}
 }).map((x,i)=>[x,i]).sort((a,c)=>RANK[a[0].status]-RANK[c[0].status]||a[1]-c[1]).map(x=>x[0])}

/* ---- export and import ---- */
const file=(bikes,damaged)=>JSON.stringify({app:APP_NAME,kind:'garage',v:VERSION,saved:today(),bikes,...(damaged.length?{damaged}:{})},null,1);
const damaged=()=>[...ids().filter(i=>!read(i).bike).map(id=>({id,text:rawGet(KEY+id)})),...rawKeys(BAD).map(k=>({id:k.slice(BAD.length),text:rawGet(k)}))].filter(d=>d.text!==null);
function exportAll(){
 if(disk().state()!=='ok'&&!mem.size)return'';
 const all=ids().map(id=>({id,...read(id)}));
 return file(all.map(r=>r.bike).filter(Boolean),[...all.filter(r=>r.state==='partly').map(r=>({id:r.id,text:r.raw})),...damaged()])}

const FACTS=Object.keys(FIELDS);
/* the same bike on both sides: the side changed last wins its details, and log lines from both are kept */
function merge(mine,theirs,say){
 const stamp=t=>t>Date.now()+DAY?0:t,win=stamp(theirs.updated)>stamp(mine.updated)?theirs:mine,lose=win===mine?theirs:mine,b={...mine};
 for(const f of FACTS)b[f]=win[f];
 const diff=FACTS.filter(f=>win[f]!==lose[f]);
 /* a blank never wipes out a fact, but a build only stays with its own bike model */
 for(const f of diff)if((win[f]===''||win[f]===null)&&(f!=='build'||win.bikeId===lose.bikeId))b[f]=lose[f];
 const over=diff.filter(f=>b[f]===win[f]&&lose[f]!==''&&lose[f]!==null);
 if(over.length)say(`${b.name}: both copies had a different ${over.map(f=>({bikeId:'bike model',bought:'bought date',remind:'reminders'}[f]||f)).join(', ')}. The one changed last was kept${win===mine?', which is yours here':', which is the one you brought in'}.`);
 const txt=e=>JSON.stringify(Object.keys(LOG).map(k=>e[k])),by=new Map(mine.log.map(e=>[e.id,e]));b.log=[...mine.log];
 for(const e of theirs.log){const m=by.get(e.id);if(!m){if(b.log.length>=MAX.log){say(`${b.name}: the log is full, so some lines were left out.`);break}b.log.push(e);by.set(e.id,e)}
  else if(txt(m)!==txt(e)){b.log.push({...e,id:rnd(10)});say(`${b.name}: "${e.task}" was different in the two copies, so both lines are in the log. Remove the wrong one.`)}}
 return b}
const facts=b=>JSON.stringify([FACTS.map(f=>b[f]),b.log]);
function importText(t){
 const out={ok:false,code:'bad',added:0,updated:0,same:0,skipped:0,problems:[]},stop=(message,code='bad')=>({...out,added:0,updated:0,code,message});
 if(typeof t!=='string'||!t.trim())return stop('Paste your garage text first.');
 if(t.length>MAX.text)return stop('That text is too big to be a garage.');
 /* a pasted message may have words around it */
 let o;try{o=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}catch{return stop('That text can\'t be read. It may be cut off. Copy all of it and try again. Nothing was changed.')}
 if(!isObj(o)||o.kind!=='garage'||!Array.isArray(o.bikes)||!Number.isFinite(o.v))return stop('That isn\'t a Rip Volts garage. Nothing was changed.');
 if(o.v>VERSION)return stop('That garage comes from a newer version of the app. Reload this page, then try again.','newer');
 if(disk().state()!=='ok'&&!mem.size&&!o.bikes.length)return stop(SAY.unreadable,'blocked');
 const say=x=>out.problems.push(x),done=[],taken=new Set;let room=MAX.bikes-ids().length,note='';
 for(const[i,x]of o.bikes.entries()){
  const p=tidy(x),nm=p.bike?.name||text(isObj(x)?x.name:'',MAX.name,'').v||`Bike ${i+1}`;
  if(!p.bike){out.skipped++;say(`${nm} was left out. ${p.bad.join(' ')}`);continue}
  for(const e of p.bad)say(`${nm}: ${e} That part was left out.`);
  let b=p.bike;b.rev='';
  if(taken.has(b.id))b.id=rnd(12);taken.add(b.id);
  let was=read(b.id);
  if(was.state==='damaged'||was.state==='newer'){say(`${nm}: the copy already here can't be read, so this one was added next to it.`);b.id=rnd(12);was=read(b.id)}
  if(was.bike){const m=merge(was.bike,b,say);if(facts(m)===facts(was.bike)){out.same++;continue}b=m}
  else if(room--<=0){out.skipped++;say(`${nm} was left out. A garage holds up to ${MAX.bikes} bikes.`);continue}
  const back=rawGet(KEY+b.id),keep=b.updated,w=write(b,was);
  if(!w.ok){ /* out of room part way: put everything back as it was */
   let clean=true;for(const[k,v]of done.reverse())clean=(v===null?rawRemove(k):rawSet(k,v)).ok&&clean;
   return stop(clean?SAY[w.code]:'Storage ran out part way, and some bikes from the text may already be here. Export now to be safe.',w.code)}
  /* a bike that is only being brought in keeps its own "last changed" time, so a later merge still knows which is newer */
  if(!was.bike&&keep&&keep<=Date.now()+DAY)rawSet(KEY+b.id,JSON.stringify({v:VERSION,...w.bike,updated:keep}));
  done.push([KEY+b.id,back]);note=w.message||note;was.bike?out.updated++:out.added++}
 /* damaged leftovers inside the file travel along, so nothing gets lost by moving to a new phone */
 let left=0;const have=new Set(damaged().map(d=>d.text));
 for(const d of (Array.isArray(o.damaged)?o.damaged:[]).slice(0,MAX.bikes))if(isObj(d)&&typeof d.text==='string'&&!have.has(d.text)){
  const r=rawSet(BAD+(goodId(d.id)?d.id:'x')+'.'+rnd(6),d.text);have.add(d.text);if(r.ok)left++;else say('A damaged bike in the text didn\'t fit and was left out.')}
 if(left)say(`${few(left,'damaged piece')} came along. The app can't read ${left===1?'it':'them'}, but nothing was thrown away.`);
 const parts=[out.added&&`${few(out.added,'bike')} added`,out.updated&&`${few(out.updated,'bike')} updated`,out.same&&`${few(out.same,'bike')} already here`,out.skipped&&`${few(out.skipped,'bike')} left out`].filter(Boolean);
 const any=out.added+out.updated+out.same+left>0||!o.bikes.length;
 return{...out,ok:any,code:any?'':'bad',message:join((parts.join(', ')||'No bikes in that text')+'.',out.problems.length&&'Some things need a look.',note)}}

function status(){
 const all=ids().map(i=>read(i).state),d=damaged(),newer=all.filter(x=>x==='newer').length,bad=d.length-newer+all.filter(x=>x==='partly').length;
 const stored=mem.size?'memory':disk().state()==='ok'?'device':'unreadable';
 return{stored,bikes:list().length,damaged:d,message:join({memory:SAY.memory,unreadable:SAY.unreadable}[stored],newer&&SAY.newer,bad&&'Some saved bike data is damaged. Nothing was thrown away. Export your garage to keep a copy.')}}
function onChange(f){return typeof f==='function'?disk().onChange(k=>{if(k===null||k.startsWith(KEY))try{f()}catch{}}):()=>{}}

W.BikeGarage={list,get,save,remove,log,due,export:exportAll,import:importText,status,onChange,ready:Promise.resolve(disk().ready).then(()=>true,()=>true)};
})();
