/* Rip Volts: the photo screen. window.Screens.photo = { open(el, ctx, args), close() }
   Two ways to use a picture of the real bike, both through window.BikePhoto (photo.js):
     "Copy my bike"      1 a camera over the bike, 2 found colors as balls on the photo and the mods with pictures, 3 photo and 3D copy with a line to drag
     "Try on my photo"   colors and parts on the picture itself, then save it
   Drawn with window.Look (ui/look.js, ui/look.css). The screen keeps itself clear of the tab bar by measuring it (fit()).
   args, all optional: {mode:"copy"|"try"}

   Nothing goes on the bike until the person says yes to it: one by one, or all of it with one tap on a button that says how many.
   "All" takes the colors and the mods that are clear. A mod that needs an answer first (which one is it?) is never in "all". One Undo takes it all back.
   "Post it" opens the Hub's own composer with the picture in it. Nothing is sent from here.
   The photo leaves the device only for Claude to read it: on claude.ai through "sample" (a switch on step 1), on his own site and
   apps through Community.photoAsk (a clear yes for every photo). Step 1 says which it is. "Try it on my photo" never sends anything.
   A photo can't show how shiny a part is, so every color starts with the part's own factory finish and six swatches to correct it.
   BikePhoto redraws every photo first, so location, date and camera data are gone before anything else happens.
   The last photo and answers are kept in memory (never stored), so changing tabs doesn't lose them. */
(function () {
"use strict";
const W = window, D = document;
W.Screens = W.Screens || {};

const FIN = { gloss: "Gloss", satin: "Satin", matte: "Matte", metallic: "Metallic", candy: "Candy", wrinkle: "Wrinkle", chrome: "Chrome", raw: "Bare metal", anodised: "Anodized", carbon: "Carbon" };
const SIX = ["gloss", "satin", "matte", "metallic", "chrome", "raw"];
const ANGLES = [["right", "Right side"], ["left", "Left side"], ["three", "Front corner"]];

const CSS = `
.photo{position:relative;min-height:100%;padding:0 0 var(--ub,0px) var(--ul,0px);background:var(--bg);color:var(--ink);--ph:100vh}
.photo .lk-scene{left:0}.photo .lk-head{top:var(--pt,0px);left:0;padding-left:var(--gut)}.photo .dim{font-size:.9375rem}.photo ul{list-style:none;margin:0;padding:0}
.photo-in{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:0}
.photo-wait,.photo-none.solo{min-height:var(--ph);display:grid;place-content:center;justify-items:center;gap:14px;text-align:center;padding:24px}.photo-none.solo .lk-h1{font-size:2.5rem}
.photo-none:not(.solo){position:absolute;z-index:3;left:var(--gut);right:var(--gut);bottom:28px;display:grid;gap:22px;justify-items:start}
.photo-track{width:min(264px,70vw);animation:photo-roll .5s linear infinite}@keyframes photo-roll{to{-webkit-mask-position:44px 50%;mask-position:44px 50%}}
.photo-acts{display:flex;flex-wrap:wrap;gap:10px}
.photo-modes [aria-pressed=true]{color:var(--ink)}.photo-first .lk-scene::before{height:260px;background:linear-gradient(rgb(var(--scrim)/.86),rgb(var(--scrim)/.6) 45%,rgb(var(--scrim)/0))}
.photo-modes{position:relative;z-index:4;margin-top:calc(var(--headH) + var(--pt,0px));text-shadow:0 1px 3px rgb(var(--scrim)/.8)}

/* 1: the camera */
.photo-first{position:relative;height:calc(var(--ph) - var(--ub,0px));min-height:430px;overflow:hidden;display:flex;flex-direction:column}
.photo-first .lk-scene::after{height:min(400px,62%)}
.photo-first .lk-scene>.photo-like{position:absolute;inset:auto;left:50%;top:46%;transform:translate(-50%,-50%);width:min(86%,560px);height:auto;aspect-ratio:3/2;border-radius:10px;overflow:hidden;object-fit:cover}
.photo-frame{position:absolute;z-index:2;pointer-events:none;left:5%;right:5%;top:calc(50% - 34vw);height:71vw;--b:var(--ink);--n:30px;--w:3px;filter:drop-shadow(0 1px 3px rgb(var(--scrim)/.7));background:linear-gradient(var(--b),var(--b)) 0 0/var(--n) var(--w),linear-gradient(var(--b),var(--b)) 0 0/var(--w) var(--n),linear-gradient(var(--b),var(--b)) 100% 0/var(--n) var(--w),linear-gradient(var(--b),var(--b)) 100% 0/var(--w) var(--n),linear-gradient(var(--b),var(--b)) 0 100%/var(--n) var(--w),linear-gradient(var(--b),var(--b)) 0 100%/var(--w) var(--n),linear-gradient(var(--b),var(--b)) 100% 100%/var(--n) var(--w),linear-gradient(var(--b),var(--b)) 100% 100%/var(--w) var(--n);background-repeat:no-repeat}
.photo-drop .photo-frame{--b:var(--hot);--w:5px;--n:60px}
.photo-cam{position:relative;z-index:3;margin-top:auto;padding:0 var(--gut) 12px;display:grid;gap:12px;justify-items:center}
.photo-tips{display:flex;gap:6px 20px;flex-wrap:wrap;justify-content:center;font:600 1.0625rem/1 var(--cond)}.photo-tips li{display:flex;gap:7px;align-items:center;min-height:26px}.photo-tips .lk-ic{width:22px;height:22px;color:var(--hot)}
.photo-shoot{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;justify-items:center;width:100%;max-width:420px}
.photo-shut{position:relative;display:grid;justify-items:center;gap:8px;font:800 italic 1.375rem/1 var(--cond);text-transform:uppercase;cursor:pointer}
.photo-shut i{display:grid;place-items:center;width:92px;height:92px;border-radius:50%;background:var(--red);color:var(--onred);box-shadow:inset 0 0 0 4px rgb(var(--scrim)),0 0 0 4px var(--ink),0 6px 26px rgb(var(--scrim)/.7);transition:transform .16s var(--pop)}.photo-shut .lk-ic{width:44px;height:44px}.photo-shut:active i{transform:scale(.9)}
.photo-small{position:relative;border:0;padding:0;background:none;color:var(--ink);display:grid;justify-items:center;gap:7px;font:600 1rem/1 var(--cond);cursor:pointer;min-width:76px;text-align:center}.photo-small i{display:grid;place-items:center;width:58px;height:58px;border-radius:12px;background:rgb(var(--scrim)/.66);box-shadow:inset 0 0 0 2px var(--ink);transition:transform .16s var(--pop)}.photo-small:active i{transform:scale(.9)}.photo-small.r i{border-radius:50%}
.photo-shut:focus-within i,.photo-small:focus-within i{outline:3px solid var(--hot);outline-offset:6px}
.photo-priv{width:100%;max-width:520px;text-align:center;text-wrap:balance}.photo-priv p{font:500 1rem/1.25 var(--cond);color:var(--ink);opacity:.92}.photo-priv .switch{min-height:44px;font:600 1.125rem/1.1 var(--cond);justify-content:center;grid-template-columns:auto 48px}
.photo .err:empty{display:none}.photo-cam .err{background:var(--bg);border-radius:8px;padding:10px 14px}

/* 2: the photo on top, what was found under it */
.photo-work{display:block}
.photo-top{position:relative;overflow:hidden;display:flex;flex-direction:column;background:var(--bg)}
.photo-stage{position:relative;overflow:hidden;display:grid;place-items:center;min-height:120px;margin-top:4px}
.photo-pan{overflow:auto;max-width:100%;max-height:calc(var(--ph)*.46);overscroll-behavior:contain;scrollbar-width:none}.photo-pan::-webkit-scrollbar{display:none}
.photo-pad{position:relative;margin:auto;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.photo-pad.still{touch-action:auto;cursor:default}
.photo-pad canvas{display:block;width:100%;height:100%}.photo-pad:focus-visible{outline-offset:-3px}
.photo-dot{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:var(--c);box-shadow:0 0 0 2.5px #fff,0 2px 8px 3px #0009;pointer-events:none;transition:transform .16s var(--pop)}.photo-dot.on{transform:scale(1.35);box-shadow:0 0 0 2px #fff,0 0 0 4.5px var(--red),0 2px 8px 4px #0009;z-index:1}
.photo-cross{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;box-shadow:inset 0 0 0 2px #fff,0 0 0 2px #000b;pointer-events:none}.photo-cross::after{content:"";position:absolute;left:13px;top:13px;width:4px;height:4px;border-radius:50%;background:#fff;box-shadow:0 0 0 1px #000}
.photo-loupe{position:absolute;z-index:3;width:116px;height:116px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 3px #fff,0 0 0 6px var(--red),0 8px 24px #000c;pointer-events:none;background:#000}.photo-loupe canvas{width:116px;height:116px;display:block}
.photo-zoom{position:absolute;z-index:2;right:8px;bottom:8px;display:flex;gap:6px}.photo-zb{width:44px;height:44px;border:0;padding:0;border-radius:8px;background:rgb(var(--scrim)/.72);color:var(--ink);display:grid;place-items:center}.photo-zb:disabled{opacity:.4}.photo-zb .lk-ic,.photo-zb .i{width:22px;height:22px}
.photo-say{position:relative;z-index:1;padding:12px var(--gut) 2px;min-height:44px}.photo-say .lk-t{font-size:2.125rem;line-height:.9}.photo-say:empty{display:none}
.photo-found{position:relative;z-index:1;padding-block:12px 14px}
.photo-chip{border:0;background:none;padding:0;width:66px;color:var(--ink);display:grid;justify-items:center;align-content:start;gap:6px;font:600 1rem/1.02 var(--cond);text-align:center;position:relative;text-shadow:0 1px 3px rgb(var(--scrim)/.8)}
.photo-chip .lk-ball{width:60px;height:60px;box-shadow:inset 0 0 0 1px #ffffff2e,0 3px 12px rgb(var(--scrim)/.7)}.photo-chip:active .lk-ball,.photo-chip:active u{transform:scale(.88)}
.photo-chip[aria-pressed=true] .lk-ball{box-shadow:0 0 0 3px rgb(var(--scrim)),0 0 0 6px var(--hot)}.photo-chip[aria-pressed=true]{color:var(--hot)}
.photo-chip u{display:grid;place-items:center;width:60px;height:60px;border-radius:50%;border:2px dashed var(--edge);color:var(--ink);background:rgb(var(--scrim)/.5);text-decoration:none;transition:transform .16s var(--pop)}.photo-chip[aria-pressed=true] u{border:3px solid var(--hot);color:var(--hot)}.photo-chip u .lk-ic{width:24px;height:24px}
.photo-yes{position:absolute;right:0;top:-3px;width:24px;height:24px;border-radius:50%;background:var(--red);color:var(--onred);display:grid;place-items:center;box-shadow:0 0 0 2px rgb(var(--scrim))}.photo-yes .lk-ic{width:15px;height:15px;stroke-width:3}
.photo-side{padding:14px var(--gut) 14px;max-width:760px;margin:0 auto}
.photo-side h2.lk-t{font-size:1.875rem;margin:26px 0 10px}.photo-side>h2.lk-t:first-child,.photo-list>h2.lk-t:first-child{margin-top:4px}
.photo-one .top{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:center}.photo-pair{display:flex;align-items:center}
.photo-one strong{display:block;font:800 italic 1.75rem/.95 var(--cond);text-transform:uppercase;overflow-wrap:anywhere}.photo-one small{display:block;font:600 1.0625rem/1.2 var(--cond);color:var(--dim);margin-top:4px}.photo-one p{font-size:.9375rem;color:var(--dim);margin-top:8px}
.photo-sw{width:64px;height:64px;border-radius:12px;background:var(--c);box-shadow:inset 0 0 0 1px #ffffff40;display:block}.photo-ball{width:64px;height:64px;display:block}.photo-pair .photo-ball{margin-left:-16px;filter:drop-shadow(-3px 0 5px rgb(var(--scrim)/.7))}
.photo-six{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2px;margin-top:12px}.photo-six button{display:grid;justify-items:center;gap:5px;padding:7px 0 8px;border:0;border-radius:10px;background:none;color:var(--ink);font:600 1rem/1 var(--cond);min-width:0}.photo-six .photo-ball{width:min(48px,90%);height:auto;aspect-ratio:1}.photo-six button:active .photo-ball{transform:scale(.88)}.photo-six [aria-pressed=true]{background:var(--press);color:var(--hot);box-shadow:inset 0 0 0 2px var(--hot)}
.photo-line{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.photo-line .lk-chip .photo-pc{width:22px;height:22px;border-radius:50%;background:var(--c);box-shadow:inset 0 0 0 1px #ffffff47;flex:none}.photo-line .lk-chip{text-align:left}
.photo-edit{background:var(--raise);border-radius:10px;padding:2px 14px 14px;margin-top:12px}.photo .hex{display:grid;grid-template-columns:56px minmax(0,1fr);gap:8px}
.photo .lab{font:600 1.0625rem/1.2 var(--cond)}.photo .sl{font:600 1.0625rem/1.2 var(--cond)}.photo .sl input{accent-color:var(--red)}
.photo-mods{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:18px 20px}.photo-mods li{display:grid;grid-template-columns:112px minmax(0,1fr);gap:4px 14px;align-content:start;align-items:center}
.photo-mods i{display:grid;place-items:center;width:112px;height:104px;border-radius:8px;background:var(--raise);overflow:hidden}.photo-mods i img{width:100%;height:100%;object-fit:contain}.photo-mods i .lk-ic{width:36px;height:36px;color:var(--dim)}.photo i.wait{background:linear-gradient(100deg,var(--raise) 40%,var(--press) 50%,var(--raise) 60%) 0/300% 100%;animation:lk-wait 1.2s linear infinite}
.photo-mods .yes i{box-shadow:inset 0 0 0 3px var(--hot)}.photo-mods strong{display:block;font:600 1.25rem/1.1 var(--cond);overflow-wrap:anywhere}.photo-mods small{display:block;font:500 1.0625rem/1.2 var(--cond);color:var(--dim);margin-top:3px}.photo-mods .photo-line{margin-top:9px;gap:6px}.photo-mods .lk-chip{padding-inline:11px}.photo-mods .more{grid-column:1/-1}.photo-mods p{font-size:.9375rem;color:var(--dim);margin-top:4px}
.photo-add{border:0;padding:0;background:none;color:var(--ink);text-align:left;display:grid;grid-template-columns:112px minmax(0,1fr);gap:14px;align-items:center;font:800 italic 1.5rem/1 var(--cond);text-transform:uppercase;width:100%}.photo-add i{border:2px dashed var(--edge);background:none!important}.photo-add i .lk-ic{color:var(--ink)!important}.photo-add:active i{transform:scale(.96)}
.photo-note{background:var(--raise);border-radius:10px;padding:12px 14px;margin:0 0 14px;font-size:.9375rem;line-height:1.4}.photo-note.warn{box-shadow:inset 0 0 0 1.5px var(--warn)}.photo-note .photo-line{margin-top:10px}.photo-note .lk-chip{background:var(--press)}
.photo-more{margin-top:26px;border-top:1px solid var(--line)}.photo-more summary{font:600 1.0625rem/1.2 var(--cond)}.photo-more li{padding:5px 0}
.photo-end{position:sticky;bottom:var(--ub,0px);z-index:3;display:flex;gap:10px;margin:18px calc(-1*var(--gut)) 0;padding:20px var(--gut) 12px;background:linear-gradient(rgb(var(--scrim)/0),var(--bg) 18px)}.photo-end:empty{display:none}.photo-end .lk-go{flex:1 1 auto;min-height:56px;font-size:1.5rem;padding-inline:14px}.photo-end .lk-alt{flex:none;min-height:56px;padding-inline:13px;gap:8px;background:var(--raise)}.photo-end .lk-alt.wide{flex:1 1 auto}
.photo-busy{display:grid;gap:14px;justify-items:start}.photo-scan{position:absolute;z-index:2;left:0;right:0;top:0;height:100%;pointer-events:none;overflow:hidden}.photo-scan::after{content:"";position:absolute;left:0;right:0;height:3px;background:var(--red);box-shadow:0 0 18px 5px rgb(255 95 73/.55);animation:photo-scan 1.9s ease-in-out infinite alternate}@keyframes photo-scan{from{top:4%}to{top:95%}}

/* 3: photo and 3D copy, with a line to drag */
.photo-wipe{position:relative;margin:4px auto 0;width:min(100%,calc(var(--ph)*.56*var(--ar)));aspect-ratio:var(--ar);overflow:hidden;--x:50%;background:var(--bg)}.photo-wipe>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}.photo-wipe>img.a{clip-path:inset(0 calc(100% - var(--x)) 0 0)}
.photo-wipe input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y;z-index:3}.photo-wipe b{position:absolute;z-index:2;top:0;bottom:0;left:var(--x);width:4px;margin-left:-2px;background:var(--red);pointer-events:none}.photo-wipe b::after{content:"";position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:var(--red) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 7l-5 5 5 5M15 7l5 5-5 5'/%3E%3C/svg%3E") center/28px no-repeat;box-shadow:0 2px 12px #0009}.photo-wipe input:focus-visible+b::after{outline:3px solid var(--ink);outline-offset:3px}
.photo-wipe em{position:absolute;z-index:2;top:10px;padding:5px 9px 6px;border-radius:5px;background:rgb(var(--scrim)/.8);font:800 italic 1.0625rem/1 var(--cond);text-transform:uppercase;pointer-events:none}.photo-wipe em.l{left:10px}.photo-wipe em.r{right:10px}
.photo-hold{position:absolute;inset:0 0 0 50%;display:grid;place-content:center;justify-items:center;text-align:center;gap:12px;padding:14px;font:600 1.125rem/1.2 var(--cond)}
.photo-sides{position:relative;z-index:1;border:0;margin:0;padding:12px var(--gut);display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.photo-sides .lk-chip{background:rgb(var(--scrim)/.7)}.photo-sides .lk-chip[aria-pressed=true]{background:var(--ink);color:var(--bg)}
.photo-big{font-size:3.25rem}.photo .photo-did{display:flex;flex-wrap:wrap;gap:14px 12px;margin:14px 0 20px}.photo-did li{width:66px;display:grid;justify-items:center;gap:6px;font:600 1rem/1.05 var(--cond);text-align:center}.photo-did .lk-ball{width:60px;height:60px}

/* colors and parts on the photo itself */
.photo-tools .lk-words{margin:0 calc(-1*var(--gut)) 12px}.photo-tools .lk-strip{margin-inline:calc(-1*var(--gut))}.photo-tools h2.lk-t{font-size:1.625rem;margin:20px 0 6px}
.photo-seg{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.photo-seg .lk-chip[aria-pressed=true]{background:var(--ink);color:var(--bg)}.photo-brush{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 18px;align-items:end}.photo-brush .sl{margin:0}
.photo-nudge{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:12px}.photo-nudge .lk-chip{justify-content:center;padding-inline:4px}
.photo-sheet .lk-words{margin:0 calc(-1*var(--gut)) 8px}.photo-sheet .lk-parts{flex-wrap:wrap;overflow:visible;padding-inline:0;gap:16px 10px}.photo-sheet .lk-part{--w:calc((100% - 10px)/2)}.photo-sheet .lk-part>i{height:auto;aspect-ratio:1/.9}
@media(min-width:560px){.photo-sheet .lk-part{--w:calc((100% - 20px)/3)}}
@media(max-width:350px){.photo-chip{width:58px}.photo-chip .lk-ball,.photo-chip u{width:52px;height:52px}.photo-mods li,.photo-add{grid-template-columns:92px minmax(0,1fr)}.photo-mods i{width:92px;height:88px}.photo-shut i{width:78px;height:78px}.photo-six button{font-size:.875rem}}
@media(max-height:620px){.photo-shut i{width:74px;height:74px}.photo-cam{gap:8px}.photo-shut .lk-ic{width:36px;height:36px}.photo-small i{width:50px;height:50px}}
@media(max-height:480px) and (orientation:landscape){.photo-first{min-height:0}.photo-tips{display:none}.photo-first .photo-modes{margin-left:auto;margin-top:0;position:absolute;right:62px;top:4px}.photo-frame{display:none}.photo-shut span{display:none}.photo-shut i{width:60px;height:60px}.photo-priv p{font-size:.9375rem}}
@media(min-width:900px){
.photo-first .photo-cam{padding-bottom:26px}.photo-frame{left:12%;right:12%;top:12%;height:76%;--n:44px;--w:4px}.photo-first .photo-modes,.photo-top .photo-modes{padding-left:var(--gut)}
.photo-work{display:grid;grid-template-columns:minmax(0,1fr) clamp(360px,32vw,480px)}
.photo-top{position:sticky;top:0;height:var(--ph);--room:calc(var(--ph) - 270px)}.photo-top .photo-stage{flex:1 1 auto}.photo-pan{max-height:var(--room)}.photo-found{padding-bottom:22px}.photo-top .photo-found{justify-content:safe center}.photo-say{text-align:center}.photo-say .lk-t{font-size:3rem}
.photo-side{margin:0;max-width:none;padding:22px 24px 0;--gut:24px;min-height:var(--ph);display:flex;flex-direction:column}.photo-side>.photo-end{margin-top:auto;margin-bottom:-14px}.photo-wipe{margin:auto;width:min(94%,calc((var(--ph) - 200px)*var(--ar)))}.photo-zb{width:48px;height:48px}}
@media(max-height:480px) and (orientation:landscape){.photo-pan{max-height:calc(var(--ph)*.66)}}
@media(prefers-reduced-motion:reduce){.photo-scan::after,.photo-track,.photo i.wait{animation:none}.photo-scan::after{top:50%}}
`;

/* ---------- small helpers ---------- */
const NS = "http://www.w3.org/2000/svg";
const icon = n => { if (W.Look) return W.Look.icon(n); const s = D.createElementNS(NS, "svg"), u = D.createElementNS(NS, "use"); s.setAttribute("class", "i"); s.setAttribute("aria-hidden", "true"); u.setAttribute("href", "#i-" + n); s.append(u); return s; };
function h(tag, o, ...kids) { /* strings become text nodes, never markup */
  const [t, ...c] = tag.split("."), e = D.createElement(t); if (c.length) e.className = c.join(" "); if (t === "button") e.type = "button";
  for (const [k, v] of Object.entries(o || {})) { if (v == null || v === false) continue; if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "c") e.style.setProperty("--c", v); else if (k === "value") e.value = v; else e.setAttribute(k, v === true ? "" : v); }
  e.append(...kids.flat(3).filter(k => k != null && k !== false && k !== "")); return e;
}
/* cls "go": the one red button. "chip": a small one. Nothing: a dark one */
const btn = (label, ic, f, cls, o) => { const c = String(cls || "").split(" ").filter(Boolean), k = c.includes("go") ? "lk-go" : c.includes("chip") ? "lk-chip" : "lk-alt"; return h("button." + [k, ...c.filter(x => x !== "go" && x !== "chip")].join("."), { onclick: f, ...o }, ic && icon(ic), h("span", 0, label)); };
const lnk = (label, f, o) => h("button.lnk", { onclick: f, ...o }, label);
const HEX = /^#[0-9a-f]{6}$/i, hexOk = (v, d) => HEX.test(v || "") ? v : d || "#808080", clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sw = (hex, fin, say) => fin ? h("img.photo-ball", { src: ball(hexOk(hex), fin), alt: say, width: 64, height: 64 }) : h("span.photo-sw", { c: hexOk(hex), "data-f": fin, role: "img", "aria-label": say });
/* a small studio shot of a painted ball, worked out per pixel, so the six finishes really look different */
const balls = new Map();
const MAT = { gloss: [1, .05, .03, 0], satin: [1, .045, .3, 0], matte: [1, .02, .85, 0], metallic: [.5, .1, .24, .5], candy: [.6, .08, .06, .45], wrinkle: [1, .02, .8, 0], anodised: [.35, .06, .26, .7], chrome: [0, 0, .02, 1], raw: [.12, 0, .3, .88] };
function ball(hex, fin) {
  const key = hex + fin; if (balls.has(key)) return balls.get(key); const n = 128, c = D.createElement("canvas"), g = c.getContext("2d"), im = g.createImageData(n, n), lin = i => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2), base = fin === "chrome" ? [.93, .95, .97] : [lin(1), lin(3), lin(5)], [dif, coat, rough, metal] = MAT[fin] || MAT.gloss; c.width = c.height = n;
  const st = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, rnd = (x, y) => { let q = Math.imul(x * 374761393 + y * 668265263, 1274126177); return ((q ^ (q >>> 15)) & 1023) / 1023 - .5; };
  /* the room: dark, a big softbox up left, a thin strip on the right, a pale floor with a dark horizon. Rough finishes see it blurred */
  const room = (x, y, z) => { const w = .05 + rough * 1.1, box = st(-w, w, .42 - Math.abs(x + .45)) * st(-w, w, .3 - Math.abs(y - .62)), strip = st(-w, w, .09 - Math.abs(x - .8)) * st(-w, w, .5 - Math.abs(y - .1)), floor = st(-w * .6, w * .6, -y - .12); return .05 + .16 * st(-.2, 1, y) + box * (2.6 - rough * 1.5) + strip * (1.3 - rough) + floor * .42 * (1 - .5 * z); };
  for (let j = 0, p = 0; j < n; j++) for (let i = 0; i < n; i++, p += 4) {
    const x = (i + .5) / n * 2 - 1, y = 1 - (j + .5) / n * 2, d = Math.hypot(x, y); if (d >= 1) continue; const z = Math.sqrt(1 - d * d); let nx = x, ny = y; if (fin === "raw") ny += rnd(3, j) * .16; if (fin === "wrinkle") { nx += rnd(i >> 1, j >> 1) * .5; ny += rnd(j >> 1, i >> 1) * .5; }
    const rx = 2 * z * nx, ry = 2 * z * ny, e = room(rx, ry, 2 * z * z - 1), key1 = Math.max(0, -.48 * nx + .66 * ny + .58 * z), sh = .1 + .95 * key1, fr = coat + (coat ? .5 : 0) * Math.pow(1 - z, 4) * (1 - rough), fl = fin === "metallic" ? 1 + rnd(i, j) * .7 * key1 : 1;
    for (let k = 0; k < 3; k++) { const v = base[k] * (dif * sh * (1 - metal * .5) + metal * e * fl) + fr * e; im.data[p + k] = Math.round(255 * Math.pow(1 - Math.exp(-v * 1.55), 1 / 2.2)); } im.data[p + 3] = 255 * clamp((1 - d) * n / 2, 0, 1);
  }
  g.putImageData(im, 0, 0); const u = c.toDataURL(); if (balls.size > 200) balls.clear(); balls.set(key, u); return u;
}
const shiny = (hex, fin) => h("img.photo-ball", { src: ball(hexOk(hex), fin), alt: "", width: 44, height: 44 });
/* the finish question. value may be empty: nothing is picked for the person */
const finishes = (label, hex, value, f) => h("div.photo-six", { role: "group", "aria-label": label }, SIX.map(k => h("button", { "data-fin": k, "aria-pressed": String(k === value), onclick: () => f(k) }, shiny(k === "raw" ? "#b9bec4" : hex, k), h("span", 0, k === "raw" ? "Raw" : FIN[k]))));
const chooser = (label, list, value, f) => { const s = h("fieldset.seg", 0, h("legend.sr", 0, label), list.map(([k, t]) => h("button.lk-chip", { "aria-pressed": String(k === value), onclick(e) { s.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === e.currentTarget))); f(k); } }, t))); return s; };
const scripts = {};
const script = src => scripts[src] || (scripts[src] = new Promise((ok, no) => { const s = D.createElement("script"); s.src = src; s.onload = () => ok(); s.onerror = () => { delete scripts[src]; s.remove(); no(new Error(src)); }; D.head.append(s); }));

/* ---------- can Claude look at photos here? ---------- */
/* reader: undefined while finding out, then {ask, site, message}. ask null: tap the parts instead, message says why */
let reader; const NOREAD = { ask: null, site: false, message: "" };
async function findReader(bikeId) {
  if (typeof W.claude?.use === "function") {
    if (reader?.ask && !reader.site) return reader;
    try { const s = await W.claude.use("sample"); if (typeof s !== "function") return NOREAD; const l = typeof s.limits === "function" ? await s.limits().catch(() => null) : null; return l && l.images === false ? NOREAD : { ask: s, site: false, message: "" }; } catch { return NOREAD; }
  }
  try { /* asked again every time: signing in or today's count can change the answer */
    if (!W.Community) await script("community.js"); await W.Community.ready; if (typeof W.Community.photoAsk !== "function") return NOREAD;
    const ask = W.Community.photoAsk(bikeId), l = await ask.limits(); return { ask: l.images === true ? ask : null, site: true, left: l.left, message: l.images === true ? "" : String(l.message || "") };
  } catch { return NOREAD; }
}
/* the shared pieces. The page loads them first; this is for a page that doesn't yet */
async function looks() { if (W.Look) return true; if (!D.querySelector('link[href$="ui/look.css"]')) D.head.append(h("link", { rel: "stylesheet", href: "ui/look.css" })); try { await script("ui/look.js"); } catch { /* said below */ } return !!W.Look; }
const soon = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);

let S = null;    /* the open screen */
let K = null;    /* the photo being worked on, kept while the page is open: {bikeId, photo, res, colors:Map, parts, pick, before, done, step, how} */
let useClaude = true;
const say = t => { const s = S; if (!s) return; s.live.textContent = ""; setTimeout(() => { s.live.textContent = t; }, 50); };
const toast = (t, u) => S?.ctx.toast?.(t, u);
const token = n => getComputedStyle(D.documentElement).getPropertyValue(n).trim();

/* how much of this screen the tab bar covers: at the bottom on phones, on the left on computers. Measured, so it is right in any page */
function fit() {
  const s = S; if (!s?.main) return; const r = s.el.getBoundingClientRect(), t = D.querySelector(".lk-tabs")?.getBoundingClientRect(); let l = 0, b = 0;
  if (t && t.width && t.height) { if (t.width < innerWidth * .5) l = Math.max(0, t.right - r.left); else b = Math.max(0, r.bottom - t.top); }
  const st = s.main.style; st.setProperty("--ul", Math.round(l) + "px"); st.setProperty("--ub", Math.round(b) + "px"); st.setProperty("--ph", Math.round(s.el.clientHeight) + "px"); st.setProperty("--pt", r.top < 2 ? "var(--st,0px)" : "0px");
}

/* ---------- pictures of parts, from the 3D ---------- */
let shooting = 0, pics = null;
function partPic(slot, id) {
  const c = S?.ctx, v = c?.viewer; if (!c) return Promise.resolve(""); if (typeof c.partPic === "function") return Promise.resolve(c.partPic(slot, id)).then(crop);
  if (!v?._?.camera || !W.Look?.pics) return Promise.resolve(W.PART_PICS?.[c.bikeId + "/" + slot + "/" + id] || "");
  if (!pics || pics.v !== v || pics.id !== c.bikeId) { pics?.p.stop(); pics = { v, id: c.bikeId, p: W.Look.pics(v, { size: [768, 720], bikeId: c.bikeId, catalog: c.catalog, quiet: () => !!S && !shooting, now: () => whole(c, c.build), resolve: (s, i) => { const b = c.build || {}; (b.parts ||= {})[s] = i; if (b.off) delete b.off[s]; b.hidden = (b.hidden || []).filter(x => x !== s); return whole(c, b); } }) }; }
  return pics.p.get(slot, id).then(crop);
}
/* the part fills its tile: the empty edge round it goes away */
const crops = new Map();
async function crop(u) {
  if (!/^data:/.test(u || "")) return u; if (crops.has(u)) return crops.get(u); let out = u; try {
    const im = new Image(); im.src = u; await im.decode(); const w = im.naturalWidth, q = im.naturalHeight, c = h("canvas", { width: w, height: q }), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, w, q).data; let a = w, b = q, x1 = -1, y1 = -1;
    for (let y = 0, i = 0; y < q; y++) for (let x = 0; x < w; x++, i += 4) if (d[3] < 40 ? d[i + 3] > 90 : Math.abs(d[i] - d[0]) + Math.abs(d[i + 1] - d[1]) + Math.abs(d[i + 2] - d[2]) > 36) { if (x < a) a = x; if (x > x1) x1 = x; if (y < b) b = y; if (y > y1) y1 = y; }
    const cw = x1 - a + 1, ch = y1 - b + 1; if (cw > 8 && ch > 4) { const k = Math.min(.86 * 448 / cw, .86 * 416 / ch, 3), o = h("canvas", { width: 448, height: 416 }), z = o.getContext("2d"); if (d[3] >= 40) { z.fillStyle = "rgb(" + d[0] + "," + d[1] + "," + d[2] + ")"; z.fillRect(0, 0, 448, 416); } z.imageSmoothingQuality = "high"; z.drawImage(c, a, b, cw, ch, (448 - cw * k) / 2, (416 - ch * k) / 2, cw * k, ch * k); out = o.toDataURL("image/webp", .9); }
  } catch { /* the picture as it is */ } crops.set(u, out); return out;
}
const tilePic = (slot, id) => { const i = h("i", 0, icon("parts")); i.classList.add("wait"); partPic(slot, id).then(u => { i.classList.remove("wait"); if (u) i.replaceChildren(h("img.lk-fade", { src: u, alt: "" })); }, () => i.classList.remove("wait")); return i; };

/* ---------- post it: the Hub's own composer, with the pictures already in it ---------- */
async function post(three) {
  const s = S, k = K; if (!s || !k) return; const files = [], add = (b, n) => { if (b instanceof Blob) files.push(new File([b], n, { type: b.type || "image/jpeg" })); };
  if (three) add(three, "my-bike-3d.jpg"); add(k.t?.T && k.mode === "try" ? await k.t.T.export().catch(() => null) : k.photo.blob, "my-bike.jpg"); if (S !== s) return;
  toast("Look for faces and plates before you post."); s.ctx.go?.("hub", { view: "compose", kind: "photo", files, st: { kind: "photo", files, text: "", bike: "", area: "", from: 0, group: null } });
}

/* ---------- the picture people tap or paint on: finger, mouse and keyboard ---------- */
/* o: {label, on, tap(x,y), move(x,y,phase) while painting: 0 down, 1 drag, 2 up, 3 never mind, ring() brush size as a share of the longer side}
   One finger taps or paints, two fingers move and zoom. Zoomed in, one finger moves the picture while tapping. */
function stage(canvas, w, hgt, o) {
  const pad = h("div.photo-pad", { tabindex: 0, role: "application", "aria-label": o.label }), pan = h("div.photo-pan", 0, pad), box = h("div.photo-stage", 0, pan), cross = h("div.photo-cross", { hidden: true }), lens = h("div.photo-loupe", { hidden: true }), lc = h("canvas", { width: 232, height: 232 }), dots = h("div");
  lens.append(lc); pad.append(canvas, dots, cross); box.append(lens); let zoom = 1, kx = .5, ky = .5, down = null, duo = null; const pt = new Map();
  const size = () => { const W0 = box.clientWidth, max = parseFloat(getComputedStyle(pan).maxHeight) || 500; if (!W0) return; const s = Math.min(W0 / w, max / hgt) * zoom; pad.style.width = Math.round(w * s) + "px"; pad.style.height = Math.round(hgt * s) + "px"; zg.style.right = Math.max(8, (W0 - Math.min(W0, w * s)) / 2 + 8) + "px"; };
  const setZoom = (z, mx, my) => { const r = pan.getBoundingClientRect(), ox = mx == null ? pan.clientWidth / 2 : mx - r.left, oy = my == null ? pan.clientHeight / 2 : my - r.top, cx = (pan.scrollLeft + ox) / pad.offsetWidth, cy = (pan.scrollTop + oy) / pad.offsetHeight; zoom = clamp(z, 1, 5); size(); pan.scrollLeft = cx * pad.offsetWidth - ox; pan.scrollTop = cy * pad.offsetHeight - oy; zo.disabled = zoom <= 1; zi.disabled = zoom >= 5; };
  const zo = h("button.photo-zb", { "aria-label": "Zoom out", disabled: true, onclick: () => setZoom(zoom / 1.7) }, icon("minus")), zi = h("button.photo-zb", { "aria-label": "Zoom in", onclick: () => setZoom(zoom * 1.7) }, icon("plus")); const zg = h("div.photo-zoom", 0, zo, zi); box.append(zg);
  const at = e => { const r = pad.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)]; };
  function look(x, y, on) { /* the magnifier: what is under the finger, shown beside it */
    lens.hidden = !on; if (!on) return; const g = lc.getContext("2d"), dim = Math.max(w, hgt), ring = o.move && o.ring ? o.ring() * dim : 0, n = Math.max(24, dim * .07, ring * 3.2), r = box.getBoundingClientRect(), q = pad.getBoundingClientRect(), px = q.left - r.left + x * q.width, py = q.top - r.top + y * q.height, cw = canvas.width / w, R = ring ? Math.max(5, ring / n * 232) : 13;
    g.fillStyle = "#000"; g.fillRect(0, 0, 232, 232); g.drawImage(canvas, (x * w - n / 2) * cw, (y * hgt - n / 2) * cw, n * cw, n * cw, 0, 0, 232, 232); g.strokeStyle = "#000"; g.lineWidth = 6; g.beginPath(); g.arc(116, 116, R, 0, 7); g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 3; g.stroke();
    lens.style.left = clamp(px - 58, 6, r.width - 122) + "px"; lens.style.top = (py > 146 ? py - 140 : Math.min(py + 34, r.height - 122)) + "px"; if (py <= 146 && py + 34 > r.height - 122) lens.style.left = (px > r.width / 2 ? Math.max(6, px - 176) : Math.min(r.width - 122, px + 60)) + "px";
  }
  const span = () => { const [a, b] = [...pt.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1 }; };
  pad.addEventListener("pointerdown", e => {
    if (!o.on || e.button > 0) return; pt.set(e.pointerId, [e.clientX, e.clientY]); try { pad.setPointerCapture(e.pointerId); } catch { /* not a real pointer */ } cross.hidden = true;
    if (pt.size === 2) { if (down && o.move) o.move(0, 0, 3); down = null; look(0, 0, false); duo = { ...span(), z: zoom }; return; } if (pt.size > 2) return;
    const [x, y] = at(e); down = { id: e.pointerId, x: e.clientX, y: e.clientY, l: pan.scrollLeft, t: pan.scrollTop, off: false }; if (o.move) { o.move(x, y, 0); look(x, y, true); } else if (zoom === 1) look(x, y, true);
  });
  pad.addEventListener("pointermove", e => {
    if (!pt.has(e.pointerId)) return; pt.set(e.pointerId, [e.clientX, e.clientY]);
    if (duo) { if (pt.size < 2) return; const n = span(); pan.scrollLeft -= n.x - duo.x; pan.scrollTop -= n.y - duo.y; setZoom(duo.z * n.d / duo.d, n.x, n.y); duo.x = n.x; duo.y = n.y; return; }
    if (!down || e.pointerId !== down.id) return; const [x, y] = at(e); if (o.move) { o.move(x, y, 1); look(x, y, true); } else if (zoom === 1) look(x, y, true); else { if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) down.off = true; if (down.off) { pan.scrollLeft = down.l - e.clientX + down.x; pan.scrollTop = down.t - e.clientY + down.y; } }
  });
  const end = (e, ok) => { if (!pt.delete(e.pointerId)) return; if (duo) { if (!pt.size) duo = null; return; } if (!down || e.pointerId !== down.id) return; const d = down, [x, y] = at(e); down = null; look(0, 0, false); if (o.move) o.move(x, y, ok ? 2 : 3); else if (ok && !d.off) { kx = x; ky = y; o.tap?.(x, y); } };
  pad.addEventListener("pointerup", e => end(e, true)); pad.addEventListener("pointercancel", e => end(e, false));
  /* no click after a tap: the page may have moved, and the click would press whatever is there now */
  pad.addEventListener("touchend", e => { if (o.on && e.cancelable) e.preventDefault(); }, { passive: false });
  pad.addEventListener("wheel", e => { if (!o.on || !(e.ctrlKey || e.metaKey)) return; e.preventDefault(); setZoom(zoom * Math.exp(-e.deltaY * .004), e.clientX, e.clientY); }, { passive: false });
  pad.addEventListener("keydown", e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!o.on) return; if (m) { const k = e.shiftKey ? .06 : .012; kx = clamp(kx + m[0] * k, 0, 1); ky = clamp(ky + m[1] * k, 0, 1); cross.hidden = false; cross.style.left = kx * 100 + "%"; cross.style.top = ky * 100 + "%"; look(kx, ky, true); } else if ((e.key === "Enter" || e.key === " ") && !e.repeat) { look(0, 0, false); if (o.move) { o.move(kx, ky, 0); o.move(kx, ky, 2); } else o.tap?.(kx, ky); } else return; e.preventDefault(); });
  pad.addEventListener("blur", () => { cross.hidden = true; look(0, 0, false); });
  const ro = W.ResizeObserver && new ResizeObserver(size); ro?.observe(box); S.stops.push(() => ro?.disconnect()); requestAnimationFrame(size);
  return { box, pad, o, dots(list) { dots.textContent = ""; list.forEach(d => { const n = h("span.photo-dot" + (d.on ? ".on" : ""), { c: hexOk(d.hex) }); n.style.left = d.x * 100 + "%"; n.style.top = d.y * 100 + "%"; dots.append(n); }); }, live(on) { o.on = on; pad.classList.toggle("still", !on); pad.tabIndex = on ? 0 : -1; }, redraw: size };
}

/* ---------- frame of the screen ---------- */
async function open(el, ctx, args) {
  if (S) close(); if (!D.getElementById("photo-css")) D.head.append(h("style", { id: "photo-css" }, CSS));
  const s = S = { el, ctx: ctx || {}, mode: args?.mode === "try" ? "try" : args?.mode === "copy" ? "copy" : K?.mode || "copy", stops: [], ctl: null };
  s.live = h("div.sr", { role: "status" }); s.main = h("div.photo"); s.el.append(s.main, s.live);
  s.main.append(h("div.photo-wait", { role: "status" }, h("h1.sr", { tabindex: "-1" }, "Your bike in a photo"), h("div.photo-track.lk-track", { "aria-label": "Loading" })));
  const okLook = await looks(); if (S !== s) return; if (!okLook) return fail(s, "This part didn't load", "Check your connection, then try again.");
  fit(); const again = () => S === s && fit(), ro = W.ResizeObserver && new ResizeObserver(again); ro?.observe(s.el); addEventListener("resize", again); const bg = () => { if (S === s) s.scene?.(); }; addEventListener("lk-scene", bg); s.ends = [() => { ro?.disconnect(); removeEventListener("resize", again); removeEventListener("lk-scene", bg); }];
  if (!s.ctx.bikeId) { s.main.replaceChildren(h("div.photo-first", 0, h("div.lk-scene", 0, h("div.lk-bg")), h("div.photo-none", 0, h("h1.lk-t.lk-name.long.lk-shade", { tabindex: "-1" }, "Pick your bike first"), btn("Pick my bike", "bike", () => s.ctx.go?.("pick"), "go")))); return; }
  reader = undefined; const looking = findReader(s.ctx.bikeId).then(v => { if (S === s) reader = v; return v; }); s.looking = looking;
  try { if (!W.BikePhoto) await script("photo.js"); if (!W.BikePhoto) throw 0; } catch { if (S === s) fail(s, "This part didn't load", "Check your connection, then try again."); return; }
  for (let i = 0; !s.ctx.catalog && i < 300; i++) { await new Promise(r => setTimeout(r, 200)); if (S !== s) return; }
  if (!s.ctx.catalog) return fail(s, "Your bike didn't load", "Open it in the builder once, then come back.");
  if (K && K.bikeId !== s.ctx.bikeId) K = null; draw();
}
function fail(s, title, text) { s.main.replaceChildren(h("div.photo-none.solo", { role: "alert" }, h("h1.lk-t.lk-h1", { tabindex: "-1" }, title), h("p.dim", 0, text), h("div.photo-acts", 0, btn("Try again", "", () => { const { el, ctx } = s; close(); open(el, ctx); }, "go"), btn("Back to my bike", "", () => s.ctx.go?.("build"))))); }

/* the line on top of every step: back, title, icons; under it the two ways to use a photo */
function bars(s, title, back, right) {
  const L = W.Look; return [L.head({ title, back, right: right || [] }), (() => { const w = L.words({ label: "Ways to use a photo", items: [{ id: "copy", name: "Copy my bike" }, { id: "try", name: "Try on my photo" }], value: s.mode, on(k) { if (s.mode === k) return; s.ctl?.abort(); s.mode = k; if (K) { K.mode = k; if (k === "copy" && !K.res) { read(); return; } } draw(true); } }); w.classList.add("photo-modes"); return w; })()];
}
const work = (top, side) => h("div.photo-work", 0, h("div.photo-top", 0, top), h("div.photo-side", 0, side));
/* another photo. What was picked from this one goes away, so it asks first */
function another() {
  const s = S, k = K; if (!s || !k) return; const out = () => { k.t?.T.destroy?.(); K = null; draw(true); }, any = k.colors.size || k.parts.some(p => k.pick[p.id]?.a) || k.t?.T.size?.ops || k.t?.T.size?.layers;
  if (!any) return out(); const d = W.Look.sheet({ title: "Use another photo?", body: h("div", { "data-id": "leave" }, h("p.dim", 0, "The colors and mods you picked from this one go away."), h("div.photo-acts", { style: "margin-top:16px" }, btn("Use another photo", "", () => { d.close(); out(); }, "go"), btn("Keep this one", "", () => d.close()))) }); s.stops.push(() => d.open && d.close());
}
function draw(focus) {
  const s = S; if (!s) return; s.stops.splice(0).forEach(f => f()); s.scene = null; const step = s.mode === "try" ? (K ? 2 : 1) : K?.step || 1;
  s.main.replaceChildren(!K ? first(s) : s.mode === "try" ? tryIt(s) : step === 3 ? show3d(s) : check(s)); s.main.dataset.step = step; fit(); s.el.scrollTop = 0; if (focus) s.main.querySelector("h1")?.focus({ preventScroll: true });
}

/* ---------- step 1: the camera, open over the bike ---------- */
/* the bike cut out with the same camera the scene picture was made with (DESIGN5.md), turned side-on: that is how the photo should look */
const CAMS = { phone: { w: 780, h: 1688, pad: 1.1 }, wide: { w: 1920, h: 1200, pad: 1.5 } }, cuts = new Map();
async function cutOut(s, box) {
  const c = s.ctx, kind = matchMedia("(min-aspect-ratio:1/1)").matches ? "wide" : "phone", room = W.Look.scene(), key = [c.bikeId, kind, room, JSON.stringify(c.build)].join("|"), on = () => S === s && box.isConnected && key.startsWith([c.bikeId, kind, W.Look.scene()].join("|"));
  const put1 = u => { if (!on()) return; box.querySelectorAll(".lk-cut,.photo-like").forEach(x => x.remove()); box.append(h("img.lk-cut.lk-fade", { src: u, alt: "" })); }; if (cuts.has(key)) return put1(cuts.get(key));
  const card = () => { if (!on() || box.querySelector(".lk-cut,.photo-like")) return; const l = [c.bike?.pic, c.bike?.thumb].filter(Boolean); if (!l.length) return; const im = h("img.photo-like.lk-fade", { src: l.shift(), alt: "", onerror() { if (l.length) im.src = l.shift(); else im.remove(); } }); box.append(im); }, late = setTimeout(card, 1500);
  try {
    if (typeof c.ready === "function" && !await c.ready() || typeof c.viewer?.photo !== "function" || !on()) throw 0; await new Promise(r => setTimeout(r, 60));
    const b = await inLine(() => on() ? still(c.viewer, { ...CAMS[kind], angle: 8, tilt: (W.Look.CAM?.[room]?.[kind === "wide" ? "wide" : "home"] || [0, kind === "wide" ? 4 : 3])[1], transparent: true, room }) : null); if (!(b instanceof Blob)) throw 0;
    if (cuts.size > 3) { const [k0, u0] = cuts.entries().next().value; cuts.delete(k0); URL.revokeObjectURL(u0); } cuts.set(key, URL.createObjectURL(b)); clearTimeout(late); put1(cuts.get(key));
  } catch { clearTimeout(late); card(); }
}
function first(s) {
  const copy = s.mode === "copy", err = h("p.err", { role: "alert" }), touch = matchMedia("(pointer:coarse)").matches, b = s.ctx.bike;
  const file = (cls, label, say1, ic, cam) => { const i = h("input.photo-in", { type: "file", accept: "image/*", capture: cam ? "environment" : null, "aria-label": say1, onchange() { const f = i.files?.[0]; i.value = ""; if (f) take(f, err); } }); return h("label." + cls, 0, h("i", 0, icon(ic)), h("span", { "aria-hidden": "true" }, label), i); };
  const priv = h("div.photo-priv"), words = () => {
    const on = !!reader?.ask, waiting = reader === undefined; priv.replaceChildren(...(!copy ? [h("p", 0, "Stays on this device. The photo isn't sent anywhere.")] :
      waiting ? [h("p", 0, "Checking how photos can be read here.")] : on && reader.site ? [h("p", 0, "Next you choose: Claude reads it, or you tap the parts. Nothing is sent before you say yes.")] : on ? [h("label.switch", 0, h("span", 0, "Let Claude read my photo"), h("input", { type: "checkbox", role: "switch", checked: useClaude, onchange(e) { useClaude = e.target.checked; words(); priv.querySelector("input").focus(); } })),
        h("p", 0, useClaude ? "A copy goes to Claude. Location, date and camera details are taken out first." : "Stays on this device. You tap each part for its color. Mods can't be spotted this way.")]
        : [h("p", 0, "Stays on this device. You tap each part and the app reads its color."), reader?.message && !/turned on/.test(reader.message) && h("p", { style: "margin-top:4px" }, reader.message)].filter(Boolean)));
  };
  words(); if (reader === undefined) s.looking.then(() => { if (S === s && priv.isConnected) words(); }); setTimeout(() => { if (S === s && reader === undefined) { reader = NOREAD; if (priv.isConnected) words(); } }, 13000);
  const scene = h("div.lk-scene", 0, h("div.lk-bg")); s.scene = () => cutOut(s, scene); setTimeout(() => S === s && scene.isConnected && cutOut(s, scene), 30);
  const tips = [["bike", "Side on"], ["parts", "Both wheels"], ["sun", "In the shade"], !touch && ["image", "Drop it here"]].filter(Boolean);
  const page = h("div.photo-first", 0, scene, h("div.photo-frame", { "aria-hidden": "true" }), bars(s, copy ? "Match my bike" : "Try it first", () => s.ctx.go?.("build"), [W.Look.sceneButton()]),
    h("div.photo-cam", 0, h("ul.photo-tips", { "aria-label": "For a good photo" }, tips.map(([i, t]) => h("li", 0, icon(i), t))), err,
      h("div.photo-shoot", 0, h("button.photo-small.r", { "aria-label": "Change bike" + (b?.full ? ", now " + b.full : ""), onclick: () => s.ctx.go?.("pick") }, h("i", 0, icon("bike")), h("span", 0, b?.name || "Change bike")),
        touch ? file("photo-shut", "Take photo", "Take a photo", "camera", true) : file("photo-shut", "Pick a photo", "Pick a photo", "image"), touch ? file("photo-small", "Pick a photo", "Pick a photo I have", "image") : h("span")), priv));
  const over = on => page.classList.toggle("photo-drop", on);
  page.addEventListener("dragover", e => { e.preventDefault(); over(true); }); page.addEventListener("dragleave", e => { if (!page.contains(e.relatedTarget)) over(false); }); page.addEventListener("drop", e => { e.preventDefault(); over(false); const f = e.dataTransfer?.files?.[0]; if (f) take(f, err); });
  return page;
}
async function take(f, err) {
  const s = S; if (s.busy) return; s.busy = true; err.textContent = ""; say("Opening your photo");
  let P; try { P = await W.BikePhoto.prepare(f); } catch { P = { ok: false, message: "That photo couldn't be opened. Try another one." }; }
  s.busy = false; if (S !== s) return; if (!P.ok) { err.textContent = P.message || "That photo couldn't be opened. Try another one."; return; }
  K = { bikeId: s.ctx.bikeId, mode: s.mode, photo: P, step: 2, res: null, colors: new Map(), parts: [], pick: {}, spots: {}, before: null, done: false, how: "" };
  if (s.mode === "copy") read(); else draw(true);
}

/* the parts for sale, the way riders look for them. A wheel set fills ten slots of the bike: it is one thing here.
   -> [{id, name, items:[{id, v, slot (for its picture), slots:[all it goes on]}]}] */
const FIRST = [["wheels", "Wheels", ["frontRim", "frontTire", "rearRim", "rearTire", "frontSpokes", "rearSpokes", "frontHub", "rearHub"]], ["seat", "Seat", ["seat"]], ["handlebar", "Handlebar", ["handlebar"]], ["fork", "Fork", ["fork"]], ["headlight", "Headlight", ["headlight"]], ["fenders", "Fenders", ["frontFender", "rearFender"]]];
const sold = v => v.fit !== "stock" && v.id !== "none", alsoOn = (C, v) => Object.keys(C.slots).filter(x => C.slots[x].variants?.some(z => z.id === v.id && z.name === v.name && sold(z)));
function kinds(C) {
  const had = new Set(), L = FIRST.concat(Object.entries(C.slots).filter(([x]) => !FIRST.some(f => f[2].includes(x))).map(([x, d]) => [x, d.name, [x]]));
  return L.map(([id, name, slots]) => ({ id, name, items: slots.flatMap(x => (C.slots[x]?.variants || []).filter(sold).map(v => { const k1 = v.id + "|" + v.name; if (had.has(k1)) return null; had.add(k1); return { id: x + "/" + v.id, v, slot: x, slots: alsoOn(C, v) }; }).filter(Boolean)) })).filter(g => g.items.length);
}
/* the same thing found on several slots is one row; "also" keeps the other slots */
function fold(C, l) { const out = []; for (const p of l) { const v = C.slots[p.slot]?.variants?.find(x => x.id === p.variantId), on = v && !p.alike?.length ? alsoOn(C, v) : [p.slot], q = out.find(x => x.variantId === p.variantId && on.includes(x.slot) && v && !x.alike?.length); if (q) { (q.also ||= []).push(p.slot); q.sure = Math.max(q.sure, p.sure); q.slotName = groupName(C, q.slot); } else out.push(p); } return out; }
const groupName = (C, x) => (FIRST.find(f => f[2].includes(x)) || [])[1] || C.slots[x]?.name || "";

/* reads the photo: Claude if it is there and the person said yes, else straight to tapping */
async function read(yes) { /* yes: true or false once the person has answered */
  const s = S, k = K; k.step = 2; k.busy = true; k.question = false;
  if (reader === undefined) { k.asking = false; draw(true); await soon(s.looking, 4000); if (S !== s || K !== k) return; }
  if (reader?.site && yes !== false) { reader = await soon(findReader(s.ctx.bikeId), 8000) || NOREAD; if (S !== s || K !== k) return; }
  if (reader?.ask && reader.site && yes === undefined) { k.question = true; draw(true); return; }
  const ask = reader?.ask && yes !== false && (reader.site ? yes === true : useClaude || yes) ? reader.ask : null; s.ctl = new AbortController(); k.asking = !!ask; if (S === s && K === k) draw(true);
  let r; try { r = await W.BikePhoto.read(k.photo, { bikeId: s.ctx.bikeId, catalog: s.ctx.catalog, geo: s.ctx.geo, ask, signal: s.ctl.signal }); } catch { r = null; }
  if (K !== k) return; k.busy = false; k.res = r && r.session ? r : { colors: [], parts: [], notes: ["The photo couldn't be read this time. You can tap the parts instead."], how: "device", session: W.BikePhoto.session(k.photo, { catalog: s.ctx.catalog }) };
  k.how = k.res.how; k.colors = new Map((k.res.colors || []).map(c => [c.id, c])); k.parts = fold(S?.ctx.catalog || { slots: {} }, (k.res.parts || []).map(p => ({ ...p }))); k.pick = {}; k.active = null; k.got = null;
  if (S) { if (S.mode === "copy") draw(true); const n = k.colors.size, m = k.parts.length; say(k.how === "claude" ? n + (n === 1 ? " color" : " colors") + " and " + m + (m === 1 ? " mod" : " mods") + " found. Check each one." : "Tap each part in your photo."); }
}

/* ---------- step 2: check ---------- */
/* a mod that can go on with "all of it": one part on the list, reasonably sure, and not said no to */
const clear = p => typeof p.variantId === "string" && !p.alike?.length && p.sure >= .65 && !K.pick[p.id]?.a;
const chosen = k => ({ colors: [...k.colors.values()].filter(c => k.pick[c.id]?.on), parts: k.parts.filter(p => { const q = k.pick[p.id]; return q?.a === "yes" && typeof (q.variantId ?? p.variantId) === "string"; }) });
/* the finish starts as the part's factory finish, a photo can't tell. The person corrects it with one tap */
const nowLook = (c, q) => { if (q?.powder && c.powder) return { hex: c.powder.hex, look: c.powder.finish }; const look = q?.look || (FIN[c.look] ? c.look : "gloss"), seen = c.measured || c.claudeHex || c.hex; return { hex: q?.hex || (look === "chrome" ? "#dfe3e7" : look === "raw" ? "#b9bec4" : /^(chrome|raw)$/.test(c.look) ? seen : c.hex), look }; };

function check(s) {
  const k = K, P = k.photo, C = s.ctx.catalog, L = W.Look, list = h("div.photo-list");
  const st = stage(P.canvas, P.w, P.h, { label: "Your photo. Arrow keys move the pointer, Enter reads the color there.", on: false, tap: (x, y) => tapped(x, y) }); k.st = st;
  const ask = h("div.photo-say", { role: "status" }), found = h("div.photo-found.lk-strip", { role: "group", "aria-label": "Colors in your photo" }), top = [...bars(s, "Match my bike", another, [{ icon: "camera", label: "Use another photo", on: another }]), st.box, ask, found];
  if (k.question) {
    st.live(false); return work(top, h("div", 0, h("h2.lk-t", 0, "Let Claude read this photo?"), h("p", 0, "A copy goes to Anthropic, the company that makes Claude, to find the colors and mods. Location, date and camera details are already taken out."), h("p.dim", { style: "margin-top:8px" }, "Say no and it stays on this device. You tap the parts instead."), h("p.dim", { style: "margin-top:8px" }, "If there are people or a license plate in it, use another photo or say no."),
      h("div.photo-acts", { style: "margin-top:18px" }, btn("Yes, read it", "", () => read(true), "go"), btn("No, I'll tap the parts", "", () => read(false))), reader?.left > 0 && h("p.dim", { style: "margin-top:12px" }, reader.left + (reader.left === 1 ? " photo" : " photos") + " left to read today.")));
  }
  if (k.busy) {
    st.live(false); if (k.asking) st.box.append(h("div.photo-scan", { "aria-hidden": "true" }));
    return work(top, h("div.photo-busy", { role: "status" }, h("h2.lk-t.photo-big", 0, k.asking ? "Looking at your bike" : "One moment"), h("div.photo-track.lk-track"), k.asking && h("p.dim", 0, "Claude is finding the colors and mods. Nothing goes on your bike until you say so."), k.asking && btn("Stop, I'll tap the parts", "", () => s.ctl?.abort())));
  }
  const ses = k.res.session, steps = ses.steps, has = q => [...k.colors.values()].find(c => c.step === q.id) || [...k.colors.values()].find(c => q.slots.includes(c.slot));
  /* tapping: k.active is a step id, or "light:<kind>". k.got is the color on show under the photo */
  function arm(id) { k.active = id; k.got = null; k.open = false; paint(); if (s.el.scrollTop > 40) s.el.scrollTo({ top: 0, behavior: L.calm() ? "auto" : "smooth" }); }
  function tapped(x, y) {
    const a = k.active; if (!a) return;
    if (a.startsWith("light:")) { const r = ses.neutral(a.slice(6), x, y); toast(r.message); say(r.message); if (!r.ok) return; ses.result().colors.forEach(c => { if (k.colors.get(c.id)?.step) k.colors.set(c.id, c); }); k.lit = true; k.active = k.back || (k.how === "claude" ? null : next()); k.back = null; return paint(true); }
    const st1 = steps.find(q => q.id === a); if (ses.empty?.(x, y)) { const w1 = "That's the background. Tap the " + st1.label.toLowerCase() + " itself."; toast(w1); return say(w1); }
    if (ses.doubt?.(x, y) && !(k.sure?.a === a && Math.hypot(k.sure.x - x, k.sure.y - y) < .06)) { k.sure = { a, x, y }; const w1 = "That looks like the background. Tap the " + st1.label.toLowerCase() + ", or the same spot again if it's right."; toast(w1); return say(w1); }
    const c = ses.tap(a, x, y); if (!c) return; const was = k.pick[c.id]; k.colors.delete(c.id); k.colors.set(c.id, c); k.spots[a] = { x, y, hex: c.measured || c.hex }; k.pick[c.id] = { on: true, look: was?.look }; k.got = c.id; k.skip?.delete(a); k.active = next(a); if (!k.active) k.skipped = true; const nx = steps.find(q => q.id === k.active);
    say(c.label + ": " + spoken(c, k.pick[c.id]) + ". It's on your list. Change the finish if it isn't right." + (nx ? " " + nx.ask + " next." : "")); paint(true); const b = found.querySelector("[aria-pressed=true] .lk-ball"); if (b) L.sparks(b);
  }
  const spoken = (c, q) => { const m = nowLook(c, q), seen = c.measured || c.hex; return m.look === "chrome" || m.look === "raw" ? FIN[m.look] : cap(W.BikePhoto.colorName(q.hex || (/^(chrome|raw)$/.test(c.look) ? seen : c.hex))) + ", " + (FIN[m.look] || "").toLowerCase(); };
  const next = a => { const l = steps.filter(q => q.main && !k.skip?.has(q.id)), i = l.findIndex(q => q.id === a); return (l.slice(i + 1).find(q => !k.spots[q.id]) || l.find(q => !k.spots[q.id]) || {}).id || null; };
  const stepOf = c => c.step || steps.find(q => q.slots.includes(c.slot))?.id;
  if (k.how !== "claude" && k.active == null && !Object.keys(k.spots).length && !k.skipped) k.active = steps.find(q => q.main)?.id || null;
  if (k.how === "claude" && !k.got && !k.active) k.got = k.colors.keys().next().value || null;

  /* the balls on the photo: what was found, then what can still be tapped */
  function chips() {
    const at = found.scrollLeft, cs = [...k.colors.values()], done = new Set(), one = c => { const m = nowLook(c, k.pick[c.id]), on = k.pick[c.id]?.on; done.add(stepOf(c)); return h("button.photo-chip", { "data-chip": c.id, "aria-pressed": String(k.got === c.id), "aria-label": c.label + ", " + spoken(c, k.pick[c.id] || {}) + (on ? ", using it" : ""), onclick() { k.got = c.id; k.open = false; if (k.how === "claude") k.active = null; paint(); } }, L.ball(m.hex, m.look === "raw" ? "satin" : m.look), h("span", 0, c.label), on && h("span.photo-yes", 0, icon("check"))); };
    const hole = q => h("button.photo-chip", { "data-chip": q.id, "aria-pressed": String(k.active === q.id), "aria-label": "Read the " + q.label.toLowerCase() + " from the photo", onclick: () => arm(q.id) }, h("u", 0, icon("plus")), h("span", 0, q.label));
    const all = k.how === "claude" ? cs.map(one) : steps.map(q => { const c = cs.find(x => x.step === q.id); return c && one(c); }).filter(Boolean), left = steps.filter(q => !done.has(q.id) && !has(q)), lightOn = String(k.active || "").startsWith("light:");
    if (k.how !== "claude") all.reverse(); /* the newest is where the thumb is */
    const light = (ses.neutrals || []).length > 0 && h("button.photo-chip", { "data-chip": "light", "aria-pressed": String(lightOn), "aria-label": k.lit ? "Fix the light again" : "Fix the light", onclick() { const b = k.active; arm("light:" + (ses.neutrals.find(n => n.kind === "white") || ses.neutrals[0]).kind); k.back = b && !b.startsWith("light:") ? b : null; } }, h("u", 0, icon("sun")), h("span", 0, "Light"), k.lit && h("span.photo-yes", 0, icon("check")));
    const act = left.findIndex(q => q.id === k.active); if (act > 0 && k.how !== "claude") left.unshift(...left.splice(act, 1));
    found.replaceChildren(...(k.how === "claude" ? [...all, ...left.map(hole), light] : k.got ? [...all, ...left.map(hole), light] : [...left.slice(0, 1).map(hole), ...all, ...left.slice(1).map(hole), light]).filter(Boolean)); found.scrollLeft = k.how === "claude" ? at : 0;
  }
  /* one color, close up */
  function card(c) {
    const q = k.pick[c.id] || (k.pick[c.id] = {}), m = nowLook(c, q), pw = c.powder && c.powder.name && c.powder.off <= 12 ? c.powder : null, w1 = t => String(t || "").split(/[\s-]/)[0].toLowerCase(), pn = pw && [w1(pw.maker) === w1(pw.code) ? "" : pw.maker, pw.code, pw.name].filter(Boolean).join(" ");
    const seen = c.measured || c.claudeHex || c.hex, nm = q.powder && pw ? "Powder coat " + pn : spoken(c, q), tapNow = k.active && k.active === stepOf(c), set = f => { q.look = f; q.powder = false; q.on = true; paint(); };
    const edit = k.open && h("div.photo-edit", 0, h("label.lab", { for: "photo-h" }, "Color"), h("div.hex", 0, h("input", { type: "color", "aria-label": "Color picker for " + c.label, value: hexOk(m.hex), oninput(e) { q.hex = e.target.value; q.powder = false; q.on = true; tidy(); }, onchange: () => paint() }), h("input.fld", { id: "photo-h", value: hexOk(m.hex), maxlength: 7, spellcheck: "false", autocomplete: "off", onchange(e) { let v = e.target.value.trim(); if (v[0] !== "#") v = "#" + v; if (HEX.test(v)) { q.hex = v.toLowerCase(); q.powder = false; q.on = true; paint(); } else { e.target.setAttribute("aria-invalid", "true"); toast("Type a color like #1b2c3d."); } } })),
      h("label.lab", { for: "photo-f" }, "Other finishes"), h("select.fld", { id: "photo-f", onchange(e) { if (e.target.value) set(e.target.value); } }, h("option", { value: "" }, "Pick one"), Object.entries(FIN).filter(([v]) => !SIX.includes(v)).map(([v, t]) => h("option", { value: v, selected: v === m.look }, t))),
      h("div.photo-line", 0, q.hex && btn("Back to the photo's color", "undo", () => { delete q.hex; paint(); }, "chip"), k.colors.size > 1 && btn("Same finish on all " + k.colors.size, "", () => { k.colors.forEach(x => { const z = k.pick[x.id] ||= {}; z.look = m.look; z.powder = false; z.on = true; }); paint(); toast("Every color is " + (FIN[m.look] || "").toLowerCase() + " now."); }, "chip"), btn("Remove", "", () => { k.colors.delete(c.id); delete k.pick[c.id]; if (c.step) { ses.drop(c.id); delete k.spots[c.step]; } k.got = k.how === "claude" ? k.colors.keys().next().value || null : null; k.open = false; if (k.how !== "claude" && !k.active) k.active = c.step; paint(); }, "chip")));
    return h("div.photo-one", { "data-id": "got" }, h("div.top", 0, h("div.photo-pair", 0, sw(seen, "", "In your photo"), sw(m.hex, m.look, "Our match")), h("div", 0, h("strong", 0, c.label), h("small", 0, nm)), h("button.lk-chip", { "aria-pressed": String(!!q.on), "aria-label": "Use " + nm + " for " + c.label, onclick() { q.on = !q.on; paint(); if (q.on) { const b = found.querySelector("[aria-pressed=true] .lk-ball"); if (b) L.sparks(b); } } }, q.on && icon("check"), q.on ? "Using it" : "Use it")),
      finishes("Finish of " + c.label, m.hex, m.look, set), (c.notes || []).slice(0, 1).map(n => h("p", 0, n)),
      h("div.photo-line", 0, 
        pw && !/^(chrome|raw|anodised)$/.test(q.look || "") && h("button.lk-chip", { "aria-pressed": String(!!q.powder), onclick() { q.powder = !q.powder; q.on = true; paint(); } }, h("span.photo-pc", { c: hexOk(pw.hex) }), h("span", 0, "Closest powder: " + pn)),
        btn(k.open ? "Done" : "Change color", "paint", () => { k.open = !k.open; paint(); }, "chip", { "aria-expanded": String(!!k.open) }), stepOf(c) && !tapNow && btn(k.how === "claude" ? "Tap it in the photo" : "Tap it again", "", () => arm(stepOf(c)), "chip")), edit);
  }
  /* what to do next, when no color is on show */
  function prompt1() {
    const a = k.active, q = steps.find(z => z.id === a), n = (ses.neutrals || []).find(z => "light:" + z.kind === a); if (!q && !n) return null;
    return h("div", 0, h("p.dim", 0, q ? "Tap a plain spot. Hold to zoom." : "It tells the app what color the light was."),
      n && h("div.photo-line", { role: "group", "aria-label": "What to tap" }, ses.neutrals.map(z => h("button.lk-chip", { "aria-pressed": String(z === n), onclick() { const b = k.back; arm("light:" + z.kind); k.back = b; } }, z.ask))),
      h("div.photo-line", 0, btn(q && k.how !== "claude" ? "Skip it" : "Cancel", "", () => { if (q && k.how !== "claude") { k.skip = (k.skip || new Set()).add(a); const l = steps.filter(z => z.main && !k.spots[z.id] && !k.skip.has(z.id)); k.active = l[0]?.id || null; if (!k.active) k.skipped = true; } else { k.active = k.back || null; k.back = null; if (k.how === "claude") k.got = k.colors.keys().next().value || null; } paint(true); }, "chip"), !k.lit && q && k.how !== "claude" && btn("Fix the light first", "sun", () => { const b = a; arm("light:white"); k.back = b; }, "chip")));
  }
  /* the mods: found in the photo, added by hand, and already on the 3D bike */
  function modRow(p) {
    const q = k.pick[p.id] || (k.pick[p.id] = {}), all = C.slots[p.slot]?.variants || [], need = !p.added && q.a === "yes" && p.variantId !== "none" && (p.variantId === null || p.alike?.length), opts = need && (p.variantId === null ? all.filter(v => v.fit !== "stock") : all.filter(v => v.id === p.variantId || p.alike.includes(v.id)));
    const ansd = a => { q.a = a; if (a !== "yes") delete q.variantId; paint(); }, id = q.variantId || p.variantId;
    if (p.added) return h("li.yes", { "data-id": p.id }, tilePic(p.slot, p.variantId), h("div", 0, h("strong", 0, p.label), h("small", 0, p.slotName), h("div.photo-line", 0, btn("Take it off", "", () => { k.parts = k.parts.filter(x => x !== p); delete k.pick[p.id]; paint(); }, "chip"))));
    return h("li" + (q.a === "yes" ? ".yes" : ""), { "data-id": p.id }, id && id !== "none" ? tilePic(p.slot, id) : h("i", 0, icon("parts")), h("div", 0, h("strong", 0, p.label), h("small", 0, [p.slotName, p.variantId === null ? "" : p.sure >= .85 ? "Looks right" : p.sure >= .65 ? "Probably" : "Not certain"].filter(Boolean).join(". ")),
      h("div.photo-line", { role: "group", "aria-label": "Is this on your bike? " + p.label }, [["yes", "That's mine"], ["no", "No"], ["unsure", "Not sure"]].map(([a, t]) => h("button.lk-chip", { "aria-pressed": String(q.a === a), onclick(e) { if (a === "yes") L.sparks(e.currentTarget); ansd(a); } }, t)))),
      need && opts.length > 0 && h("div.more", 0, h("label.lab", { for: "photo-v" + p.slot }, p.variantId === null ? "Which one is closest?" : "These look the same. Which is yours?"), h("select.fld", { id: "photo-v" + p.slot, onchange(e) { q.variantId = e.target.value || undefined; if (!e.target.value) delete q.variantId; paint(); } }, h("option", { value: "", selected: !q.variantId }, p.variantId === null ? "It's not on the list" : p.label), opts.filter(v => v.id !== p.variantId).map(v => h("option", { value: v.id, selected: q.variantId === v.id }, v.name)))),
      q.a === "yes" && p.variantId === null && !q.variantId && h("p.more", 0, "Then the stock part stays on the 3D copy."), q.a === "unsure" && h("p.more", 0, "It stays off the 3D copy. You can add it later."));
  }
  const already = () => { const b = k.before || s.ctx.build || {}, had = new Set(k.parts.flatMap(p => [p.slot, ...(p.also || [])])), out = []; for (const f of FIRST.flatMap(x => x[2]).concat(Object.keys(b.parts || {}))) { if (had.has(f)) continue; const v = C.slots[f]?.variants?.find(x => x.id === b.parts?.[f]); if (!v || !sold(v)) continue; alsoOn(C, v).forEach(x => { if (b.parts[x] === v.id) had.add(x); }); had.add(f); out.push({ slot: f, v }); } return out; };
  const seen = new Map(); /* the pictures stay when the list is drawn again */
  function mods() {
    const on = already(), rows = k.parts.map(modRow), max = k.allMods ? 99 : 4;
    return [h("h2.lk-t", 0, "On your bike"), h("ul.photo-mods", 0, rows, on.slice(0, max).map(x => { const key = x.slot + x.v.id; if (!seen.has(key)) seen.set(key, h("li", { "data-id": "on:" + x.slot }, tilePic(x.slot, x.v.id), h("div", 0, h("strong", 0, x.v.name), h("small", 0, groupName(C, x.slot) + ". On your 3D bike")))); return seen.get(key); }),
      h("li", { style: "display:block" }, h("button.photo-add", { onclick: addMod }, h("i", 0, icon("plus")), h("span", 0, "Add a mod")))), on.length > max && btn("All " + on.length + " on your 3D bike", "", () => { k.allMods = true; paint(); }, "chip")];
  }
  function addMod() {
    const G = kinds(C); if (!G.length) return toast("No other parts are sold for this bike yet."); let g = G.find(x => x.id === k.addAt) || G[0]; const box = h("div"), w = L.words({ label: "Part of the bike", items: G.map(x => ({ id: x.id, name: x.name })), value: g.id, on(v) { k.addAt = v; g = G.find(x => x.id === v); w.pick(v); show(); } });
    const show = () => box.replaceChildren(L.parts({ label: g.name, value: g.items.find(x => k.parts.some(p => p.added && p.variantId === x.v.id && x.slots.includes(p.slot)))?.id, items: g.items.map(x => ({ id: x.id, name: x.v.name, sub: x.v.own ? "Not checked for fit" : "" })), load: id => { const x = g.items.find(z => z.id === id); return partPic(x.slot, x.v.id); }, on(y) {
      const x = g.items.find(z => z.id === y.id), id = "add:" + x.slot; k.parts = k.parts.filter(p => !x.slots.includes(p.slot) && !(p.also || []).some(z => x.slots.includes(z))); k.parts.push({ id, slot: x.slot, also: x.slots.filter(z => z !== x.slot), slotName: g.name, variantId: x.v.id, label: x.v.name, sure: 1, alike: [], ask: null, added: true }); k.pick[id] = { a: "yes" }; sheet1.close(); paint(); const li = [...list.querySelectorAll("[data-id]")].find(e => e.dataset.id === id); li?.scrollIntoView({ block: "center" }); if (li) L.sparks(li.querySelector("i")); say(x.v.name + " is on your list."); } }));
    const sheet1 = L.sheet({ title: "Add a mod", body: [w, box] }); sheet1.classList.add("photo-sheet"); s.stops.push(() => sheet1.open && sheet1.close()); show();
  }
  const end = h("div.photo-end"), tidy = () => {
    const c = chosen(k), n = c.colors.length + c.parts.length, cs = [...k.colors.values()], all = cs.filter(x => k.pick[x.id]?.on !== false).length + c.parts.length + k.parts.filter(clear).length, open1 = k.parts.find(p => !k.pick[p.id]?.a);
    end.replaceChildren(...[n ? btn(n > 1 ? "Put " + n + " on my bike" : c.colors.length ? "Put this color on" : "Put this mod on", "", () => put(), "go") : all ? btn(all === 1 ? "Put it on my bike" : "Put all " + all + " on my bike", "", () => put(true), "go") : open1 ? btn("Is this mod yours?", "", () => { const r1 = [...list.querySelectorAll("[data-id]")].find(x => x.dataset.id === open1.id); r1?.scrollIntoView({ block: "center" }); r1?.querySelector("button")?.focus({ preventScroll: true }); }, "wide") : null,
      n > 0 && all > n && btn("All " + all, "", () => put(true)), (n || all || open1) && btn("Post", "share", () => post())].filter(Boolean));
  };
  function paint(jump) {
    const f = D.activeElement, row = f?.closest?.("[data-id]"), id = row?.dataset.id, ix = row ? [...row.querySelectorAll("button,input,select")].indexOf(f) : -1, inList = list.contains(f), chip = f?.closest?.("[data-chip]")?.dataset.chip;
    const cs = [...k.colors.values()], r = k.res, wrong = r.wrongBike, notes = (r.notes || []).filter(n => n !== wrong?.text), alert = r.people && (r.people.face || r.people.child || r.people.plate) ? notes[0] : "", got = k.got && k.colors.get(k.got), q = steps.find(z => z.id === k.active), n = (ses.neutrals || []).find(z => "light:" + z.kind === k.active);
    st.live(!!k.active); st.dots(cs.map(c => { const at = c.step && k.spots[c.step] || (c.at && { x: c.at[0], y: c.at[1] }); return at && { x: at.x, y: at.y, hex: nowLook(c, k.pick[c.id]).hex, on: c.id === k.got }; }).filter(Boolean)); chips();
    const words = q ? q.ask.replace(/ in your photo$/, "") : n ? "Tap " + n.ask.toLowerCase().replace(/^tap /, "") : ""; if (ask.textContent !== words) ask.replaceChildren(...(words ? [h("p.lk-t.lk-shade", 0, words)] : []));
    list.replaceChildren(...[
      wrong && h("div.photo-note.warn", 0, h("p", 0, wrong.text), h("div.photo-line", 0, btn("Change bike", "", () => s.ctx.go?.("pick"), "chip"))),
      r.whyDevice && !cs.length && h("p.photo-note", 0, r.whyDevice + " Tap the parts in your photo instead."), alert && h("p.photo-note.warn", 0, alert), r.noBike && h("div.photo-note.warn", 0, h("p", 0, "No bike was found in this photo. Try one of the whole bike from the side."), h("div.photo-line", 0, btn("Use another photo", "camera", another, "chip"))),
      got ? card(got) : prompt1(), mods(),
      k.how === "claude" && !k.parts.length && !r.noBike && h("p.dim", { style: "margin-top:12px" }, "No mods stood out in the photo. Add yours."),
      h("details.photo-more", { open: k.notesOpen, ontoggle(e) { k.notesOpen = e.target.open; } }, h("summary", 0, "Good to know"), h("ul", { style: "padding:0 0 10px" }, ["A photo shows the color, not how shiny it is. The finish starts as the factory one.", ...notes].map(x => h("li", 0, h("p.dim", 0, x)))), k.how !== "claude" && reader?.ask && btn("Let Claude read it instead", "", () => { useClaude = true; read(reader.site ? undefined : true); }, "chip"))
    ].flat(2).filter(Boolean)); tidy();
    if (chip) (found.querySelector("[aria-pressed=true]") || found.firstChild)?.focus({ preventScroll: true });
    else if (id && ix >= 0) { const l = [...list.querySelectorAll("[data-id]")].find(x => x.dataset.id === id)?.querySelectorAll("button,input,select"); l?.[Math.min(ix, l.length - 1)]?.focus({ preventScroll: true }); }
    else if (inList && k.active) st.pad.focus({ preventScroll: true }); else if (jump && inList) list.querySelector("button,select")?.focus({ preventScroll: true });
  }
  paint(); return work(top, [list, end]);
}
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);

function put(all) {
  const s = S, k = K; if (all) { [...k.colors.values()].forEach(x => { const q = k.pick[x.id] ||= {}; if (q.on !== false) q.on = true; }); k.parts.filter(clear).forEach(p => { (k.pick[p.id] ||= {}).a = "yes"; }); }
  const c = chosen(k), want = {}, first1 = c.colors.filter(x => !x.step), last = c.colors.filter(x => x.step);
  c.colors.forEach(x => { const q = k.pick[x.id], o = {}; if (q.powder && x.powder) o.powder = true; else { const m = nowLook(x, q); o.hex = m.hex; o.look = m.look; } want[x.id] = Object.keys(o).length ? o : true; }); c.parts.forEach(p => { const q = k.pick[p.id]; want[p.id] = q.variantId ? { variantId: q.variantId } : true; });
  if (!k.before) k.before = s.ctx.build; let next; try { next = W.BikePhoto.apply(k.before, { colors: [...first1, ...last], parts: c.parts.flatMap(p => [p, ...(want[p.id] === true ? p.also || [] : []).map(slot => { want[p.id + "+" + slot] = true; return { ...p, id: p.id + "+" + slot, slot }; })]) }, want, s.ctx.catalog); } catch { toast("That didn't work. Nothing was changed."); return; }
  const n = c.colors.length + c.parts.length; if (s.ctx.setBuild?.(next, n + (n === 1 ? " change is" : " changes are") + " on your 3D bike.") === false) { toast("Your bike isn't ready yet. Try again in a moment."); return; } k.done = true; k.step = 3; k.count = c; draw(true);
}

/* the 3D bike takes one picture at a time, so these wait in line */
let line = Promise.resolve(); const inLine = f => { shooting++; const p = line.then(f, f); line = p.catch(() => {}).then(() => { shooting--; }); return p; };
async function still(V, o) { for (let i = 0; ; i++) try { return await V.photo(o); } catch (e) { if (i > 15 || !/already/.test(e?.message || "")) throw e; await new Promise(r => setTimeout(r, 300)); } }
/* which side of the bike the photo shows: marked wheels say it, else the parts that were tapped, else the side of the example */
function sideOf(k) {
  const q = k.t?.hubs; if (q?.length === 2) return q[1][0] < q[0][0] ? "left" : "right"; const m = l => { const v = l.map(i => k.spots[i]?.x).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const L1 = [...k.colors.values()].filter(c => c.at), z = r => { const v = L1.filter(c => r.test(c.slot)).map(c => c.at[0]); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; }, a1 = z(/^(front|fork|handlebar|tripleClamps|headlight|numberPlate)/), b1 = z(/^(rear|seat|swingarm|subframe|tail|shock)/); if (a1 != null && b1 != null && Math.abs(a1 - b1) > .05) return a1 < b1 ? "left" : "right";
  const f = m(["fork", "fender", "clamps", "bars"]), b = m(["seat", "frame", "swingarm", "subframe", "plastics", "spring"]); return f != null && b != null && Math.abs(f - b) > .03 ? f < b ? "left" : "right" : "right"; /* the example picture faces right */
}

/* ---------- step 3: your photo and the 3D copy, with a line to drag ---------- */
async function shot3d(s, ang, w, hgt) { /* in the place that is on now, if this 3D has places. Else the page's own picture */
  const V = s.ctx.viewer, room = W.Look.scene(); if (typeof V?.photo === "function" && (W.BikeCore?.rooms || []).some(r => r.id === room)) try { const b = await still(V, { w, h: hgt, angle: ang, room, type: "image/jpeg", pad: 1.12 }); if (b instanceof Blob) return b; } catch { /* the plain one, then */ }
  return s.ctx.picture({ w, h: hgt, ...(typeof V?.photo === "function" ? { angle: ang } : {}) });
}
function show3d(s) {
  const k = K, P = k.photo, C = s.ctx.catalog, L = W.Look, c = k.count || chosen(k), all = typeof s.ctx.viewer?.photo === "function", ar = clamp(P.w / P.h, .8, 1.78), W1 = ar >= 1 ? 1280 : Math.round(1280 * ar), H1 = Math.round(W1 / ar); let ang = k.angle || sideOf(k), url = "", turn = 0, pic = null; s.stops.push(() => { if (url) URL.revokeObjectURL(url); });
  const hold = h("div.photo-hold", { role: "status" }), wipe = h("div.photo-wipe", 0, h("img.b", { alt: "", hidden: true }), h("img.a", { src: P.canvas.toDataURL("image/jpeg", .85), alt: "Your photo" }), h("input", { type: "range", min: 0, max: 100, value: 50, "aria-label": "Drag to compare your photo with the 3D copy", oninput(e) { wipe.style.setProperty("--x", e.target.value + "%"); } }), h("b"), h("em.l", 0, "Photo"), h("em.r", 0, "3D"), hold), img = wipe.firstChild; wipe.style.setProperty("--ar", ar.toFixed(3));
  async function shot() {
    const t = ++turn; img.hidden = true; hold.hidden = false; hold.replaceChildren(h("div.photo-track.lk-track", { style: "width:132px" }), "Building it in 3D");
    try { if (typeof s.ctx.ready === "function" && !await s.ctx.ready()) throw 0; await new Promise(r => setTimeout(r, 60)); if (S !== s || t !== turn) return; const b = await inLine(() => S === s && t === turn ? shot3d(s, ang, W1, H1) : null); if (S !== s || t !== turn) return; if (url) URL.revokeObjectURL(url); pic = b; url = URL.createObjectURL(b); img.src = url; img.alt = "Your 3D bike with the new colors" + (c.parts.length ? " and mods" : ""); img.hidden = false; hold.hidden = true; img.className = "b lk-fade"; if (!k.sparked) { k.sparked = true; const r = wipe.getBoundingClientRect(); L.sparks({ x: r.left + r.width * .75, y: r.top + r.height * .6 }); } }
    catch { if (S === s && t === turn) { pic = null; hold.replaceChildren("The 3D picture can't be shown here, but the changes are on your bike."); } }
  }
  s.scene = shot; setTimeout(shot, 0); const n = c.colors.length + c.parts.length, sides = chooser("Side", ANGLES, ang, a => { k.angle = ang = a; shot(); }); sides.className = "photo-sides";
  const undone = () => { s.ctx.setBuild?.(k.before, "Your bike is back how it was."); k.before = null; k.done = false; k.step = 2; draw(true); }, back = () => { k.step = 2; draw(true); };
  return work([...bars(s, "Your 3D copy", back, [{ icon: "undo", label: "Undo all of it", on: undone }, { icon: "camera", label: "Use another photo", on: another }]), wipe, all && sides],
    [h("h2.lk-t.photo-big", 0, n === 1 ? "It's on" : n + " on your bike"), c.colors.length > 0 && h("ul.photo-did", 0, c.colors.map(x => { const m = nowLook(x, k.pick[x.id]); return h("li", 0, L.ball(m.hex, m.look === "raw" ? "satin" : m.look), h("span", 0, x.label)); })),
      c.parts.length > 0 && h("ul.photo-mods", { style: "margin-bottom:18px" }, c.parts.map(p => { const v = k.pick[p.id].variantId || p.variantId, nm = C.slots[p.slot]?.variants.find(z => z.id === v)?.name; return h("li.yes", 0, v && v !== "none" ? tilePic(p.slot, v) : h("i", 0, icon("parts")), h("div", 0, h("strong", 0, nm || p.label), h("small", 0, p.slotName))); })),
      h("div.photo-line", 0, btn("Only my bike", "eye", () => s.ctx.go?.("showroom"), "chip"), btn("Change something", "edit", back, "chip"), btn("Undo all of it", "undo", undone, "chip")), h("p.dim", { style: "margin:14px 0 6px" }, "Colors on a screen are close, not exact. Check a real swatch before you order powder."),
      h("div.photo-end", 0, btn("Post it", "share", () => post(pic), "go"), btn("Open in 3D", "turn", () => s.ctx.go?.("build")))]);
}

/* ---------- the other way: try colors and parts on the picture itself ---------- */
/* the whole build as the 3D view wants it: every part and every color named */
function whole(ctx, st) {
  if (typeof ctx.resolve === "function") return ctx.resolve(st); const r = { parts: {}, colors: {}, hidden: [...(st.hidden || [])], seatCfg: null };
  for (const [s, d] of Object.entries(ctx.catalog.slots)) { const v = d.variants || [], stock = (v.find(x => x.fit === "stock") || {}).id || "none", id = st.parts?.[s] || stock, pc = v.find(x => x.id === id)?.params?.colors || {}; r.parts[s] = id; r.colors[s] = {}; (d.zones || []).forEach(z => { const c = st.colors?.[s]?.[z.id]; r.colors[s][z.id] = { hex: c?.hex || pc[z.id] || z.color, finish: c?.finish || z.finish }; }); } return r;
}
/* where the axles are in a side picture of the whole bike: each tire touches the ground right under its own */
function wheelsIn(img, geo, side) {
  const w = img.width, H = img.height, d = img.data, low = new Int32Array(w).fill(-1); let g = -1; for (let x = 0; x < w; x++) for (let y = H - 1; y >= 0; y--) if (d[(y * w + x) * 4 + 3] > 225) { low[x] = y; g = Math.max(g, y); break; } if (g < 0 || !geo?.points) return null;
  const tol = Math.max(2, H * .008), runs = []; let a = -1, gap = 0; for (let x = 0; x <= w; x++) { if (x < w && low[x] >= g - tol) { if (a < 0) a = x; gap = 0; } else if (a >= 0 && (++gap > w * .02 || x === w)) { runs.push((a + x - gap) / 2); a = -1; gap = 0; } } if (runs.length < 2) return null;
  const F = geo.points.frontAxle, R = geo.points.rearAxle, x0 = runs[0], x1 = runs[runs.length - 1], k = (x1 - x0) / Math.hypot(F[0] - R[0], F[1] - R[1]), hub = (x, p) => [x, g - p[1] * k]; return side === "left" ? { front: hub(x0, F), rear: hub(x1, R) } : { rear: hub(x0, R), front: hub(x1, F) };
}
function tryIt(s) {
  const k = K, P = k.photo; if (!W.BikePhoto.tryOn) return h("div.photo-none.solo", 0, h("p", 0, "Trying colors on a photo isn't ready here yet."));
  /* way: tap, add or rub. strokes: what was painted since the last tap, so "more or less" can pick again and keep it */
  const t = k.t || (k.t = { T: W.BikePhoto.tryOn(P), tool: "color", way: "tap", tol: .3, size: .018, hubs: [], hex: "", look: "gloss", last: null, strokes: [], back: [], fwd: [] }), T = t.T, side = h("div.photo-tools"), L = W.Look, C = s.ctx.catalog;
  let lastAt = null, was0 = null, stroke = null; const foot = h("div.photo-say", { role: "status" });
  const st = stage(T.canvas, T.w, T.h, { label: "Your photo. Arrow keys move the pointer, Enter picks or paints there.", on: true, tap: hit, ring: () => t.size });
  const ib = (l, i, f) => h("button.lk-x", { "aria-label": l, title: l, onclick: f }, icon(i)), undoB = ib("Undo", "undo", () => step(true)), redoB = ib("Redo", "redo", () => step(false)); s.stops.push(() => T.handles(false));
  /* one tap of Undo takes back one thing the person did, however many steps that was inside */
  const snap = () => ({ n: T.size.undo, last: t.last, tol: t.tol, strokes: t.strokes.slice(), all: t.all, more: t.more, way: t.way, hex: t.hex, look: t.look }), use = q => Object.assign(t, { last: q.last, tol: q.tol, strokes: q.strokes.slice(), all: q.all, more: q.more, way: q.way, hex: q.hex, look: q.look });
  const did = q => { if (T.size.undo === q.n && T.size.undo < 40) return; t.back.push({ from: q, to: snap(), n: Math.max(1, T.size.undo - q.n) }); if (t.back.length > 40) t.back.shift(); t.fwd = []; };
  function step(un) {
    const l = un ? t.back : t.fwd, top = l[l.length - 1], loose = un ? top && T.size.undo > top.to.n || !top && T.size.undo : false; /* dragging a part keeps its own steps */
    if (loose) T.undo(); else if (top) { l.pop(); for (let i = 0; i < top.n; i++) un ? T.undo() : T.redo(); use(un ? top.from : top.to); (un ? t.fwd : t.back).push(top); } else if (!un) T.redo(); paint(); say(un ? "Undone" : "Done again");
  }
  /* a tap shows a new color right away, one that stands out from the part. The person changes it from there */
  const start = m => { if (t.hex || /^(chrome|raw)$/.test(t.look)) return; const c = (m.from?.s || []), red = Math.hypot(c[1], c[2]) > 25 && c[1] > 15; t.hex = red ? "#1238b4" : "#c4161c"; };
  /* the color goes back on whenever the area changes */
  const recolor = () => { if (T.mask && t.look && (t.hex || /^(chrome|raw)$/.test(t.look))) return T.recolor(T.mask, { hex: t.look === "chrome" ? "#dfe3e7" : t.look === "raw" ? "#b9bec4" : t.hex, finish: t.look }) !== false; return null; };
  const seg = (x, y, a, add, r) => { const n = a ? Math.min(30, Math.ceil(Math.hypot(x - a[0], y - a[1]) / (r * .35))) || 1 : 1; for (let i = 1; i <= n; i++) T.brush(a ? a[0] + (x - a[0]) * i / n : x, a ? a[1] + (y - a[1]) * i / n : y, r, add); };
  function brush(x, y, phase) {
    if (phase === 0) { was0 = snap(); stroke = { add: t.way !== "rub", r: t.size, p: [] }; lastAt = null; }
    if (!stroke) return;
    if (phase === 3) { while (T.size.undo > was0.n) T.undo(); stroke = lastAt = null; return paint(); }
    if (phase < 2) { seg(x, y, lastAt, stroke.add, stroke.r); stroke.p.push([x, y]); lastAt = [x, y]; return; }
    /* a tap, not a stroke: take the whole piece under it */
    const p0 = stroke.p[0], tap = stroke.add && p0 && stroke.p.every(v => Math.hypot((v[0] - p0[0]) * T.w, (v[1] - p0[1]) * T.h) < Math.max(T.w, T.h) * .008); let took = false;
    if (tap) {
      while (T.size.undo > was0.n) T.undo(); const n0 = T.size.undo, m0 = T.mask, i0 = Math.floor(p0[1] * T.h) * T.w + Math.floor(p0[0] * T.w);
      if (!(m0 && m0.a[i0] > 127)) { const m = T.pickArea(p0[0], p0[1], { add: true }); took = !!m && !P.picker?.empty(p0[0], p0[1]) && !bg(m) && m.n - (m0?.n || 0) > 12; if (!took) while (T.size.undo > n0) T.undo(); }
      if (took) { stroke = { add: true, pick: p0, p: [] }; if (!t.last) { t.last = p0; t.tol = T.mask.tol ?? .3; stroke = null; } start(T.mask); t.more = T.more(); if (stroke) t.strokes.push(stroke); recolor(); T.showArea(false); say("Added that piece."); }
      else { seg(p0[0], p0[1], null, true, stroke.r); t.strokes.push(stroke); recolor(); }
    } else { t.strokes.push(stroke); start(T.mask); recolor(); }
    stroke = lastAt = null; did(was0); paint();
  }
  const bg = q => q && (q.share > .3 || q.box[1] <= 1 && q.box[3] >= T.h - 1 || q.box[0] <= 1 && q.box[2] >= T.w - 1);
  /* what to tap next: [wheel, 0 its middle or 1 its top], or null when all is marked. A photo from a corner needs the tops too */
  t.tops ||= []; const mark = () => !t.hubs.length ? [0, 0] : t.corner && !t.tops.length ? [0, 1] : t.hubs.length < 2 ? [1, 0] : t.corner && t.tops.length < 2 ? [1, 1] : null;
  function hit(x, y) {
    if (t.tool === "part") { const m = mark(); if (m) { (m[1] ? t.tops : t.hubs).push([x, y]); if (!mark()) { const z = t.redo; t.redo = null; return z ? laying(z.item, z.old) : laying(t.item); } paint(); } return; }
    const q = snap(), back = w1 => { while (T.size.undo > q.n) T.undo(); paint(); toast(w1); say(w1); }; let m = T.pickArea(x, y, {});
    if (m && P.picker?.empty(x, y) && m.share > .05) return back("That's the background. Tap the part itself.");
    if (!m || m.n < 12) { t.way = "add"; return back("No clear edge there. Paint over the part with your finger instead."); }
    if (bg(m)) { const tol = Math.max(0, (m.tol || .3) / 2); T.undo(); m = T.pickArea(x, y, { tol }); if (bg(m)) { t.way = "add"; return back("No clear edge there. Paint over the part with your finger instead."); } }
    Object.assign(t, { tol: m.tol ?? .3, last: [x, y], strokes: [], way: "add", all: false, more: T.more() }); if (!t.look) t.look = "gloss"; start(m); recolor(); T.showArea(false); did(q); paint(); st.redraw(); say("That part is now " + named() + ". Pick any color, tap another piece to add it, or paint what's missing.");
  }
  const named = () => (t.look === "chrome" || t.look === "raw" ? "" : W.BikePhoto.colorName(t.hex) + ", ") + (FIN[t.look] || "").toLowerCase();
  /* pick again from the same spot, wider or not, with the pieces and painting added since put back on top */
  function pickAgain(tol, all, no) {
    const q = snap(), undo = () => { while (T.size.undo > q.n) T.undo(); use(q); paint(); toast(no); }; T.pickArea(t.last[0], t.last[1], { tol, same: true }); if (bg(T.mask)) return undo();
    if (all && (!T.allOf() || T.mask.share > .45)) return undo();
    t.strokes.forEach(z => z.pick ? T.pickArea(z.pick[0], z.pick[1], { add: true }) : z.p.forEach((v, i) => seg(v[0], v[1], i ? z.p[i - 1] : null, z.add, z.r)));
    Object.assign(t, { tol, all }); recolor(); T.showArea(false); did(q); paint(); if (all !== q.all) say(all ? "Every piece of that color is " + named() : "Back to just that piece");
  }
  const again = tol => pickAgain(tol, false, "Any more would take in the background. Paint the rest instead."), every = on => pickAgain(t.tol, on, "That would take in the background too. Tap the other pieces instead.");
  function color(hex, look, name) {
    const q = snap(); if (hex) t.hex = hex; if (look) t.look = look; if (!t.look) t.look = "gloss"; if (!t.hex) t.hex = "#c4161c"; T.showArea(false); const r = recolor(); if (r === false) toast("That area is too small to color."); did(q); paint(); say(r ? (name || cap(named())) + " is on." : "Tap the part first.");
  }
  function colorTool() {
    const m = T.mask, powders = Array.isArray(W.POWDERS) ? W.POWDERS : [], makers = [...new Set(powders.map(p => p.maker))];
    if (!m && t.way === "tap") return h("div", 0, h("p.dim", 0, "It changes color right away. Then pick any color."), h("div.photo-line", 0, btn("Paint it all myself", "paint", () => { t.way = "add"; paint(); }, "chip")));
    const strip = m && L.colors({ list: L.PAINTS, value: { hex: (L.PAINTS.find(p => p.finish === t.look && /^(chrome|raw)$/.test(t.look)) || {}).hex || t.hex, finish: t.look }, on: c => { t.more1 = false; color(c.hex, c.finish, c.name); }, more: () => { t.more1 = !t.more1; paint(); } });
    return [
      m && [strip, finishes("Finish", t.hex || "#7d8288", t.look, f => color("", f)),
        t.last && (t.more > .05 || t.all) && h("div", { style: "margin-top:14px" }, chooser("How much to color", [["one", "Just this piece"], ["all", "All of this color"]], t.all ? "all" : "one", v => { if ((v === "all") !== !!t.all) every(v === "all"); })),
        t.more1 && h("div.photo-edit", 0, h("label.lab", { for: "photo-tc" }, "Any color"), h("div.hex", 0, h("input", { type: "color", id: "photo-tc", value: hexOk(t.hex, "#c4161c"), onchange(e) { color(e.target.value); } }), h("input.fld", { "aria-label": "Color code", value: t.hex, placeholder: "#1b2c3d", maxlength: 7, spellcheck: "false", autocomplete: "off", onchange(e) { let v = e.target.value.trim(); if (v[0] !== "#") v = "#" + v; HEX.test(v) ? color(v.toLowerCase()) : toast("Type a color like #1b2c3d."); } })),
          h("label.lab", { for: "photo-tf2" }, "Other finishes"), h("select.fld", { id: "photo-tf2", onchange(e) { if (e.target.value) color("", e.target.value); } }, h("option", { value: "" }, "Pick one"), Object.entries(FIN).filter(([v]) => !SIX.includes(v)).map(([v, n]) => h("option", { value: v, selected: v === t.look }, n))),
          powders.length > 0 && [h("label.lab", { for: "photo-tp" }, "Real powder coat colors"), h("select.fld", { id: "photo-tp", onchange(e) { const p = powders[e.target.value]; if (p) { t.powder = +e.target.value; color(p.hex.toLowerCase(), FIN[p.finish] ? p.finish : "gloss", p.name); } } }, h("option", { value: "" }, "Pick a powder"), makers.map(mk => h("optgroup", { label: mk }, powders.map((p, i) => p.maker === mk && h("option", { value: i, selected: t.powder === i && powders[i].hex.toLowerCase() === t.hex }, p.name + ", " + p.code)))))])],
      h("h2.lk-t", 0, "Fix the edges"), h("p.dim", { style: "margin:0 0 8px" }, t.way === "rub" ? "Paint over what doesn't belong." : "Tap another piece to add it, or paint over what's missing."),
      h("div.photo-brush", 0, chooser("Brush", [["add", "Add"], ["rub", "Remove"]], t.way, v => { t.way = v; paint(); }),
        h("label.sl", 0, "Brush size", h("output", 0, Math.round(t.size * 1000)), h("input", { type: "range", min: 4, max: 60, value: Math.round(t.size * 1000), oninput(e) { t.size = e.target.value / 1000; e.target.previousElementSibling.textContent = e.target.value; } }))),
      t.last && !t.all && h("label.sl", { style: "margin-top:8px" }, "Less or more", h("output", 0, Math.round(t.tol * 100) + "%"), h("input", { id: "photo-tol", type: "range", min: 0, max: 100, step: 5, value: Math.round(t.tol * 100), oninput(e) { e.target.previousElementSibling.textContent = e.target.value + "%"; }, onchange(e) { again(e.target.value / 100); } })),
      h("div.photo-line", 0, btn(m ? "Color another part" : "Start with a tap", "", () => { const q = snap(); if (m) T.clearArea(); Object.assign(t, { last: null, strokes: [], all: false, more: 0, way: "tap" }); did(q); paint(); }, "chip"))];
  }
  /* where the middle of a wheel is in the picture V.photo is about to take: the same sum its own camera does */
  function hubAt(V, slot, w, hgt) {
    const q = V._, g = q?.live?.[slot], c = q?.camera, TH = W.THREE; if (!g || !c || !TH) return null; const b = new TH.Box3().setFromObject(g); if (b.isEmpty()) return null; const p = b.getCenter(new TH.Vector3()); c.updateMatrixWorld(); p.project(c);
    const A = w / hgt, fit1 = A < c.aspect; return [(p.x * (fit1 ? 1 : c.aspect / A) + 1) / 2 * w, (1 - p.y * (fit1 ? A / c.aspect : 1)) / 2 * hgt];
  }
  /* Where the phone stood, worked out from four taps: the middle and the top of each tire. A wheel that is nearer looks bigger, and how much
     bigger gives the distance; how close together the wheels sit for their size gives the turn; how much lower the near one sits, the height.
     yaw: the person's own turn, in degrees, or null to work it out. Puts the 3D camera there -> {yaw} */
  function stand(V, side, yaw) {
    const TH = W.THREE, { camera: c, controls: q, live } = V._, box = x => new TH.Box3().setFromObject(live[x]), F = box("frontHub"), R = box("rearHub"), mid = b => b.getCenter(new TH.Vector3()), f = mid(F), b = mid(R), floor = 0, rf = f.y, rb = b.y, /* the bike stands on the floor, at 0 */ wb = Math.abs(f.x - b.x), dir = Math.sign(f.x - b.x) || 1;
    const px = p => [p[0] * T.w, p[1] * T.h], [hb, hf] = t.hubs.map(px), [tb, tf] = t.tops.map(px), sf = Math.hypot(tf[0] - hf[0], tf[1] - hf[1]) / rf, sb = Math.hypot(tb[0] - hb[0], tb[1] - hb[1]) / rb, ratio = clamp(sf / sb, .5, 2), near = ratio >= 1 ? 1 : -1;
    const turn = yaw == null ? Math.acos(clamp(Math.abs(hf[0] - hb[0]) / (wb * (sf + sb) / 2), .35, 1)) * near : yaw * Math.PI / 180, a = wb / 2 * Math.sin(Math.abs(turn)), rr = Math.max(ratio, 1 / ratio), D = clamp(rr > 1.02 ? a * (rr + 1) / (rr - 1) : 99, wb * 1.5, wb * 7);
    const H = Math.abs(sf - sb) > .06 * sb ? clamp((hf[1] - hb[1] + sf * (f.y - floor) - sb * (b.y - floor)) / (sf - sb), wb * .3, wb * 1.7) : wb * .9, m = f.clone().add(b).multiplyScalar(.5);
    q.minDistance = .01; c.fov = clamp(2 * Math.atan(wb * .85 / D) * 180 / Math.PI + 6, 20, 62); q.target.set(m.x, floor + wb * .42, m.z); c.position.set(m.x + dir * Math.sin(turn) * D, floor + H, m.z + (side === "left" ? -1 : 1) * Math.cos(turn) * D); c.lookAt(q.target); c.updateProjectionMatrix(); q.update(); return Math.round(turn * 180 / Math.PI);
  }
  /* the part alone with nothing behind it. Side-on, the wheels come from a picture of the whole bike; turned, from the camera */
  async function shoot(V, state, side, slots, yaw, corner) {
    const o = { w: 1600, h: 1100, transparent: true, type: "image/png" }, all = Object.keys(state.parts); V.select?.(null); V.set({ ...state, hidden: [] }); V.view(side, true); V.settle?.(); const cam = V._?.camera, was = cam && { fov: cam.fov, min: V._.controls.minDistance };
    try {
    if (corner) yaw = stand(V, side, yaw); else if (yaw) { const { camera: c, controls: q } = V._, d = c.position.distanceTo(q.target), a = (side === "left" ? 180 - yaw : yaw) * Math.PI / 180, z = 5 * Math.PI / 180; c.position.set(q.target.x + Math.sin(a) * Math.cos(z) * d, q.target.y + Math.sin(z) * d, q.target.z + Math.cos(a) * Math.cos(z) * d); q.update(); }
    const byCam = () => { const front = hubAt(V, "frontHub", o.w, o.h), rear = hubAt(V, "rearHub", o.w, o.h); return front && rear ? { front, rear } : null; }; let hubs = byCam();
    if (!yaw && !corner) { const im = await createImageBitmap(await still(V, o)), c = h("canvas", { width: im.width, height: im.height }), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); im.close?.(); hubs = wheelsIn(g.getImageData(0, 0, c.width, c.height), s.ctx.geo, side) || hubs; }
    if ((yaw || corner) && !hubs) throw 0; V.set({ ...state, hidden: all.filter(x => !slots.includes(x)) }); return { blob: await still(V, o), hubs, yaw };
    } finally { if (was) { cam.fov = was.fov; V._.controls.minDistance = was.min; cam.updateProjectionMatrix(); } }
  }
  /* old: the layer this one takes the place of, when the part is only turned */
  async function laying(it, old) {
    if (t.busy) return; it ||= t.item; if (!it) return; t.busy = true; paint(); const c = s.ctx, build = c.build, corner = !!t.corner && t.tops.length === 2; let r, yaw = corner ? t.yaw : t.yaw || 0;
    try { if (typeof c.ready === "function" && !await c.ready() || !c.viewer) throw 0; const next = JSON.parse(JSON.stringify(build)); it.slots.forEach(x => { (next.parts ||= {})[x] = it.v.id; if (next.off) delete next.off[x]; }); const state = whole(c, next), at = { rearHub: t.hubs[0], frontHub: t.hubs[1], label: it.v.name, geo: c.geo };
      r = await inLine(async () => { let pic = null; if (typeof c.viewer.photo === "function") try { pic = await shoot(c.viewer, state, sideOf(k), it.slots, yaw, corner); yaw = pic.yaw ?? yaw; } catch { pic = null; } return T.place(pic ? { ...at, ...pic } : { ...at, partBlobFrom: c.viewer, state, slots: it.slots }); }); }
    catch { r = { ok: false, message: "The 3D bike isn't ready, so the part's picture couldn't be made. Open your bike once, then try again." }; }
    try { c.viewer?.set(whole(c, build)); c.viewer?.view?.("three", true); } catch { /* the builder sets it again when it opens */ }
    t.busy = false; if (!r.ok && /wheel/.test(r.message || "")) t.hubs = []; t.said = r.message || ""; if (r.ok) { if (old != null) T.remove(old); t.layer = r.id; (t.meta ||= new Map()).set(r.id, { item: it, yaw: yaw || 0, corner }); t.yaw = yaw || 0; } if (S === s) { paint(); say(t.said); }
  }
  function partTool() {
    if (t.busy) return h("div.photo-busy", { role: "status" }, h("h2.lk-t.photo-big", 0, "Bolting it on"), h("div.photo-track.lk-track"));
    const STAND = [[0, "Side on"], [1, "From a corner"]], G = kinds(C), layers = T.layers, cur = layers.find(l => l.id === t.layer) || layers[layers.length - 1], own = cur && t.meta?.get(cur.id);
    const ch = o => () => { T.change(cur.id, o); st.redraw(); };
    if (!G.length) return h("p.photo-note", 0, "No other parts are sold for this bike yet, so there's nothing to lay over.");
    if (t.want && mark()) return h("div", 0, h("h2.lk-t", { style: "margin-top:4px" }, "How did you take it?"), chooser("How did you take the photo?", STAND, t.corner ? 1 : 0, v => { t.corner = !!v; t.yaw = v ? null : 0; if (!mark()) laying(t.redo?.item || t.item, t.redo?.old); else paint(); }), h("p.dim", { style: "margin-top:12px" }, t.corner ? "The middle and the top of each tire show how you stood, so the part turns the same way." : "The wheels set the size, so the part lands in the right place."), h("div.photo-line", 0, btn("Cancel", "", () => { if (t.redo) t.corner = false; else { t.hubs = []; t.item = null; } t.tops = []; t.redo = null; t.want = false; paint(); }, "chip")));
    const g = G.find(x => x.id === t.group) || G.find(x => x.id === "seat") || G[0], pick1 = [L.words({ label: "Part of the bike", items: G.map(x => ({ id: x.id, name: x.name })), value: g.id, on(v) { t.group = v; paint(); } }),
      L.parts({ label: g.name, items: g.items.map(x => ({ id: x.id, name: x.v.name })), value: t.item?.id, load: id => { const x = g.items.find(z => z.id === id); return partPic(x.slot, x.v.id); }, on(y) { t.item = g.items.find(z => z.id === y.id); t.want = true; s.el.scrollTo({ top: 0 }); if (!mark()) laying(t.item); else paint(); } }),
      t.hubs.length === 2 && h("div.photo-line", 0, btn("Mark the wheels again", "", () => { t.hubs = []; t.tops = []; if (t.corner) t.yaw = null; if (own) { t.item = own.item; t.redo = { item: own.item, old: cur.id }; } t.want = !!t.item; paint(); }, "chip"))];
    const turn = v => { t.yaw = v; laying(own.item, cur.id); };
    return [!cur && pick1, t.said && !cur && h("p.photo-note", { style: "margin-top:14px" }, t.said),
      cur && own && t.hubs.length === 2 && [h("h2.lk-t", { style: "margin-top:4px" }, "How did you take it?"), chooser("How did you take the photo?", STAND, own.corner ? 1 : 0, v => { if (!!v === own.corner) return; t.corner = !!v; t.yaw = v ? null : 0; if (!mark()) return laying(own.item, cur.id); t.want = true; t.redo = { item: own.item, old: cur.id }; s.el.scrollTo({ top: 0 }); paint(); }),
        h("label.sl", { style: "margin-top:10px" }, "Turn the part", h("output", 0, own.yaw + "°"), h("input", { id: "photo-yaw", type: "range", min: -60, max: 60, step: 2, value: own.yaw, oninput(e) { e.target.previousElementSibling.textContent = e.target.value + "°"; }, onchange: e => turn(+e.target.value) }))],
      cur && [h("h2.lk-t", 0, "Move it"), layers.length > 1 && h("select.fld", { "aria-label": "Which part to move", style: "margin-top:10px", onchange(e) { t.layer = +e.target.value; paint(); } }, layers.map(l => h("option", { value: l.id, selected: l.id === cur.id }, l.label))), h("p.dim", { style: "margin-top:4px" }, "Drag " + cur.label + " on the photo. Two fingers size and turn it. Or use these."),
        h("div.photo-nudge", 0, [["Left", { dx: -.005 }, "back"], ["Right", { dx: .005 }, "go"], ["Bigger", { scale: 1.03 }, "plus"], ["Smaller", { scale: 1 / 1.03 }, "minus"]].map(([n, o, i]) => h("button.lk-chip", { onclick: ch(o) }, n)), [["Up", { dy: -.005 }], ["Down", { dy: .005 }], ["Turn left", { rotate: -1.5 }], ["Turn right", { rotate: 1.5 }]].map(([n, o]) => h("button.lk-chip", { onclick: ch(o) }, n))),
        h("label.sl", 0, "See through", h("output", 0, Math.round((1 - cur.alpha) * 100) + "%"), h("input", { type: "range", min: 0, max: 80, step: 5, value: Math.round((1 - cur.alpha) * 100), oninput(e) { e.target.previousElementSibling.textContent = e.target.value + "%"; }, onchange(e) { T.change(cur.id, { alpha: 1 - e.target.value / 100 }); } })),
        h("div.photo-line", 0, btn("Take " + cur.label + " off", "", () => { T.remove(cur.id); t.layer = null; t.said = ""; t.item = null; paint(); }, "chip")), t.said && h("p.dim", { style: "margin-top:10px" }, t.said), h("h2.lk-t", 0, "Add another part"), pick1]];
  }
  const end = h("div.photo-end");
  function paint() {
    if (S !== s) return; const f = D.activeElement, was = side.contains(f) ? [...side.querySelectorAll("button,input,select")].indexOf(f) : -1, key = f?.id, z = T.size, part = t.tool === "part", marking = part && t.want && !!mark() && !t.busy;
    const painting = !part && t.way !== "tap"; st.o.move = painting ? brush : null; st.live(!part || marking); st.redraw(); T.handles(part && !marking && T.layers.length > 0, null); undoB.disabled = !z.undo; redoB.disabled = !z.redo; st.dots(marking ? [...t.hubs, ...t.tops].map(q => ({ x: q[0], y: q[1], hex: token("--hot") || "#ff514b" })) : []);
    const mk1 = marking && mark(), word = marking ? mk1[1] ? "Top of the " + (mk1[0] ? "front" : "back") + " tire" : mk1[0] ? "Middle of the front wheel" : "Middle of the back wheel" : part || t.busy ? "" : !painting && !T.mask ? "Tap a part" : ""; if (foot.textContent !== word) foot.replaceChildren(...(word ? [h("p.lk-t.lk-shade", 0, word)].filter(Boolean) : []));
    const keep = [...side.querySelectorAll(".lk-strip")].map(e => e.scrollLeft);
    const done = z.ops || z.layers, tool = L.words({ label: "What to try", items: [{ id: "color", name: "Change a color" }, { id: "part", name: "Add a part" }], value: t.tool, on(v) { t.tool = v; T.showArea(false); paint(); } });
    side.replaceChildren(...[tool, h("div", 0, part ? partTool() : colorTool())]);
    end.replaceChildren(...!done ? [] : [btn("Save", "download", save, "go", { disabled: !done }), ...[typeof s.ctx.shareImage === "function" && btn("Share", "share", share, "", { disabled: !done }), btn("Post", "plus", () => post(), "", { disabled: !done })].filter(Boolean)]);
    requestAnimationFrame(() => requestAnimationFrame(() => [...side.querySelectorAll(".lk-strip")].forEach((e, i) => { if (keep.length === side.querySelectorAll(".lk-strip").length && keep[i]) e.scrollLeft = keep[i]; })));
    if (was >= 0) ((key && D.getElementById(key)) || side.querySelectorAll("button,input,select")[was])?.focus({ preventScroll: true });
  }
  const file = async () => { try { return await T.export(); } catch { toast("The picture couldn't be made. Try again."); return null; } };
  async function save() { const b = await file(); if (!b) return; if (typeof s.ctx.save === "function") s.ctx.save("my-bike-idea.jpg", b); else { const r = await W.APP?.save?.("my-bike-idea.jpg", b); toast(r?.message || (r?.ok ? "Saved." : "This view can't save files.")); } }
  async function share() { const b = await file(); if (b) s.ctx.shareImage(b, "An idea for my bike"); }
  paint(); return work([...bars(s, "Try it", another, [undoB, redoB, { icon: "camera", label: "Use another photo", on: another }]), st.box, foot], [side, h("p.dim", { style: "margin-top:18px" }, "A preview on your own photo. It stays on this device unless you share it."), end]);
}

function close() { const s = S; if (!s) return; s.ctl?.abort(); S = null; pics?.p.stop(); pics = null; [...s.stops, ...(s.ends || [])].forEach(f => { try { f(); } catch { /* already gone */ } }); s.el.textContent = ""; }
W.Screens.photo = { open, close };
})();

;(window.BYB_PARTS=window.BYB_PARTS||{})["ui/photo-screen.js"]="ed92f88542d5";
