/* Rip Volts: the map screen. window.Screens.map = { open(el, ctx, args), close() }
   Draws with RideMap (map.js), data from maps/florida.js and maps/spots.js, people and meetups from Community.
   args, all optional: {city, spotId, rideId, share:true, plan:true, groupId, rules:true, riding:true}
   Look: the map from edge to edge, a search line and cities on top, pins to switch on and off down the right side, and two big buttons:
   Who's riding, Plan a ride. A tapped place comes up as a card. Colors are read from ui/look.css and again when the scene changes (skin()).

   LOCATION. Nothing is asked for or sent until the person taps. "Show me" keeps the spot on this screen. "Share with my group"
   sends it to one group for 1, 2 or 4 hours. Sharing itself, the watch and the bar with Stop live in ui/live-bar.js, on every tab.
   A dot placed by hand is never sent. Text from other people only ever goes in with textContent. */
(function () {
"use strict";
const W = window, D = document;
W.Screens = W.Screens || {};

const CITIES = [["Tampa", -82.4572, 27.9506, 10.6], ["Orlando", -81.3792, 28.5383, 10.6], ["Miami", -80.1918, 25.7617, 10.6], ["Lakeland", -81.9498, 28.0395, 11.2], ["Polk", -81.70, 27.95, 9.2]];
const KIND = { park: "Riding park", track: "Track", trail: "Trail", shop: "Shop", charge: "Charging" };
const EMOTO = { yes: "E-motos are allowed here", ask: "Ask first if e-motos are allowed", no: "E-motos aren't allowed here" };
const PACE = { easy: "Easy", medium: "Medium", fast: "Fast" };
const REASONS = [["dangerous", "Dangerous riding or a dangerous place"], ["bully", "Bullying"], ["threat", "Threats"], ["hate", "Hate"], ["sexual", "Sexual content"], ["child", "A child is at risk"], ["private_info", "Someone's private details"], ["spam", "Spam or a scam"], ["other", "Something else"]];
const TINTS = ["#f2c063", "#ff9a5c", "#eadfc8", "#ff7a68", "#d6a566", "#c9bfb4"];
const HELMET = "Wear a helmet, gloves and boots, and ride only where it's allowed.";

const CSS = `
.map{position:absolute;inset:0 0 var(--ub,0px) var(--ul,0px);overflow:hidden;color:var(--ink);background:var(--bg)}.map ul{list-style:none;margin:0;padding:0}
.map-box{position:absolute;inset:0}
.map-box .rm-open{top:var(--mt,12px)}.map-box .rm-list.show{top:calc(var(--mt,12px) + 52px);max-height:max(120px,calc(100% - var(--mt,12px) - 170px))}
.map-box .rm-n{display:none}.map-box .rm-ctl{top:auto;right:auto;left:calc(10px + var(--sl,0px));bottom:calc(40px + var(--pb,0px))}.map-box .rm-z{border:0;border-radius:8px;box-shadow:none;background:rgb(var(--scrim)/.74)}.map-box .rm-foot{right:calc(72px + var(--pr,0px))}
.map-box .rm-card{border:0;border-radius:14px;background:var(--panel);bottom:calc(14px + var(--pb,0px));padding:16px}.map-box .rm-card>p:first-child{font:800 italic 1.625rem/1 var(--cond);text-transform:uppercase}.map-box .rm-row button{border:0;border-radius:7px;background:var(--raise);font:800 italic 1.25rem/1 var(--cond);text-transform:uppercase;min-height:50px}.map-box .rm-row button.go{background:var(--red);color:var(--onred);clip-path:polygon(9px 0,100% 0,calc(100% - 9px) 100%,0 100%)}.map-box .rm-many button{font:600 1.125rem/1.2 var(--cond);min-height:48px}
.map-top{position:absolute;z-index:3;top:0;left:0;right:0;padding:calc(8px + var(--pt,0px)) 0 14px;display:grid;gap:4px;pointer-events:none;background:linear-gradient(rgb(var(--scrim)/.94),rgb(var(--scrim)/.72) 62%,rgb(var(--scrim)/0))}.map-top>*{pointer-events:auto}
.map-find{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin:0 12px}
.map-find .fld{border:0;border-radius:8px;background:var(--raise);padding-left:44px;min-height:48px;font:600 max(16px,1.125rem)/1.2 var(--cond);color:var(--ink)}.map-find .fld::placeholder{color:var(--dim)}.map-find .fld:focus{outline:2px solid var(--hot);outline-offset:0}
.map-find>.lk-ic,.map-find>.i{position:absolute;z-index:1;left:12px;top:12px;width:24px;height:24px;color:var(--ink);pointer-events:none}
.map-info{border:0;border-radius:8px;background:var(--raise);color:var(--ink);min-width:58px;padding:0 8px;display:grid;justify-items:center;align-content:center;gap:1px;font:600 .9375rem/1 var(--cond)}.map-info .lk-ic{width:21px;height:21px}
.map-hits{position:absolute;z-index:4;top:54px;left:0;right:0;background:var(--panel);border-radius:12px;box-shadow:0 0 0 1px var(--line),0 16px 40px #000a;padding:6px!important;max-height:min(400px,52vh);overflow-y:auto}
.map-hits li{padding:8px 12px;border-radius:8px;min-height:52px;cursor:pointer;display:grid;align-content:center}.map-hits li[aria-selected=true],.map-hits li:hover{background:var(--press)}.map-hits strong{font:600 1.1875rem/1.15 var(--cond);display:block;overflow-wrap:anywhere}.map-hits small{font:500 1.0625rem/1.2 var(--cond);color:var(--dim)}
.map-cities{padding-inline:14px}.map-cities button{opacity:1;text-shadow:0 1px 4px rgb(var(--scrim))}
.map-miss,.map-on{display:flex;align-items:center;gap:12px;background:var(--panel);border-radius:10px;padding:6px 6px 6px 14px;margin:0 12px;justify-self:start;font:600 1.0625rem/1.15 var(--cond)}.map-miss[hidden],.map-on[hidden]{display:none}.map-miss .lk-alt{min-height:44px}
.map-ask{display:none;padding:10px 16px}.map-ask .lk-t{font-size:2.5rem}.map-picking .map-ask{display:block!important}
.map-rail,.map-near{position:absolute;z-index:2;right:calc(6px + var(--sr,0px));display:grid;gap:8px}.map-rail{top:calc(116px + var(--pt,0px))}.map-near{bottom:78px}
.map-rail button,.map-near button{border:0;background:none;padding:0;width:58px;color:var(--ink);display:grid;justify-items:center;gap:4px;font:600 1rem/1 var(--cond);text-shadow:0 0 4px rgb(var(--scrim)),0 1px 6px rgb(var(--scrim)),0 0 10px rgb(var(--scrim))}
.map-rail i,.map-near i{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;transition:transform .16s var(--pop);box-shadow:0 2px 10px rgb(var(--scrim)/.7)}.map-rail button:active i,.map-near button:active i{transform:scale(.86)}
.map-mark{--p:var(--ink);--g:var(--bg);font-style:normal;background:var(--p);color:var(--g);display:grid;place-items:center;border-radius:50%;flex:none}.map-mark svg{width:26px;height:26px;display:block}.map-mark[data-k=park],.map-mark[data-k=track],.map-mark[data-k=trail]{--p:var(--warn)}.map-mark[data-k=ride]{--p:var(--red);--g:var(--onred)}.map-mark[data-k=charge]{--p:var(--dim)}.map-mark[data-k=person]{--p:var(--ink);box-shadow:inset 0 0 0 3px var(--red),0 2px 10px rgb(var(--scrim)/.7)}
.map-rail [aria-pressed=false] i{background:rgb(var(--scrim)/.8);color:var(--ink);box-shadow:inset 0 0 0 2px var(--edge)}.map-rail [aria-pressed=false] svg{opacity:.75}
.map-near i{background:rgb(var(--scrim)/.86);box-shadow:inset 0 0 0 2px var(--ink),0 2px 10px rgb(var(--scrim)/.7)}.map-near [aria-pressed=true] i{background:var(--red);color:var(--onred)}.map-near .lk-ic,.map-near .i{width:24px;height:24px}.map-near [aria-busy] i{animation:map-pulse .8s ease-in-out infinite alternate}@keyframes map-pulse{to{transform:scale(.88)}}
.map-bar{position:absolute;z-index:2;left:12px;right:12px;bottom:12px;display:grid;grid-template-columns:1fr 1fr;gap:10px}.map-bar button{min-height:54px;padding-inline:8px;font-size:min(1.4375rem,7vw);line-height:.95;box-shadow:none;position:relative;gap:8px}.map-bar .lk-alt{background:var(--panel);box-shadow:inset 0 0 0 1.5px var(--edge)}
.map-n{position:absolute;right:-6px;top:-8px;display:inline-grid;place-items:center;min-width:26px;height:26px;padding:0 6px;border-radius:13px;background:var(--red);color:var(--onred);font:800 1.0625rem/1 var(--cond)}.map-n[hidden]{display:none}
.map-picking .map-bar,.map-picking .map-rail,.map-picking .map-near,.map-picking .map-top>*{display:none}
.map-sheet{position:absolute;z-index:3;left:0;right:0;bottom:0;max-height:66%;overflow-y:auto;overscroll-behavior:contain;background:var(--panel);border-radius:18px 18px 0 0;padding:18px 18px 20px;box-shadow:0 -10px 40px #0008;animation:lk-up .22s cubic-bezier(.2,.8,.2,1)}.map-sheet[hidden]{display:none}
.map-sheet h2.lk-t{font-size:2.125rem;line-height:.92}.map-sheet h3.lk-t{font-size:1.5rem;margin:18px 0 4px}.map-sheet p,.map-sheet dd,.map-sheet li{overflow-wrap:anywhere}
.map-hd{display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:12px;align-items:start}.map-hd:has(>i){grid-template-columns:auto minmax(0,1fr) 44px}.map-hd .lk-x{margin:-8px -8px 0 0;filter:none}.map-hd .map-mark,.map-hd .map-face{width:54px;height:54px}.map-hd .map-mark svg{width:32px;height:32px}
.map-hd small{display:block;color:var(--dim);font:600 1.0625rem/1.15 var(--cond);margin-bottom:4px}
.map-face{--c:var(--dim);display:grid;place-items:center;width:62px;height:62px;border-radius:50%;background:var(--c);color:#141416;font:800 1.375rem/1 var(--cond);box-shadow:0 0 0 3px var(--panel),0 0 0 6px var(--red);flex:none}
.map-now{display:flex;gap:16px;overflow-x:auto;scrollbar-width:none;padding:16px 8px 4px;margin:0 -8px}.map-now button{border:0;padding:0;background:none;color:var(--ink);width:72px;flex:none;display:grid;justify-items:center;gap:11px;font:600 1rem/1.05 var(--cond);text-align:center;overflow-wrap:anywhere}
.map-list button{width:100%;border:0;background:none;color:var(--ink);text-align:left;padding:10px 0;display:grid;grid-template-columns:54px minmax(0,1fr);gap:14px;align-items:center}.map-list li+li{border-top:1px solid var(--line)}.map-list strong{display:block;font:600 1.25rem/1.1 var(--cond)}.map-list small{font:500 1.0625rem/1.2 var(--cond);color:var(--dim)}
.map-day{display:grid;justify-items:center;align-content:center;gap:2px;width:54px;height:56px;border-radius:8px;background:var(--red);color:var(--onred);font:600 1rem/1 var(--cond);font-style:normal}.map-day b{font:800 italic 1.75rem/.9 var(--cond)}
.map-dl{margin:12px 0 0;border-top:1px solid var(--line)}.map-dl div{display:grid;grid-template-columns:minmax(5.5rem,auto) minmax(0,1fr);gap:4px 16px;padding:11px 0;border-bottom:1px solid var(--line);font-size:.9375rem;line-height:1.45}.map-dl dt{color:var(--dim)}.map-dl dd{margin:0}
.map-say{margin-top:12px;line-height:1.5}.map-pre{white-space:pre-line}.map-line{margin-top:10px;font-size:1rem;line-height:1.4}.map-when{margin-top:10px;font:600 1.3125rem/1.15 var(--cond)}
.map-ok{display:flex;gap:10px;align-items:flex-start;margin-top:10px;font:600 1.0625rem/1.25 var(--cond)}.map-ok .lk-ic,.map-ok .i{width:21px;height:21px;color:var(--dim);flex:none}.map-ok.warn-i .lk-ic,.map-ok.warn-i .i{color:var(--warn)}.map-ok.bad-i .lk-ic,.map-ok.bad-i .i{color:var(--bad)}
.map-warn{border-radius:8px;padding:12px 14px;margin-top:12px;background:var(--raise);box-shadow:inset 0 0 0 1.5px var(--warn);font-size:.9375rem}
.map-act{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}.map-act>.lk-go,.map-act>.lk-alt{flex:1 1 auto;padding-inline:16px;background-color:var(--raise)}.map-act>.lk-go{background-color:var(--red)}.map-act+.map-act{margin-top:10px}.map-act .danger{color:var(--bad)}
.map-foot{margin-top:14px;font-size:.875rem;line-height:1.45;color:var(--dim)}.map-more{margin-top:14px;border-top:1px solid var(--line)}.map-more summary{font:600 1.0625rem/1.2 var(--cond)}
.map-sheet .lab{font:600 1.0625rem/1.2 var(--cond)}.map-sheet .seg{border:0;margin:16px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.map-sheet .seg legend{font:600 1.0625rem/1.2 var(--cond);margin:0 0 6px;padding:0}.map-sheet .seg .lk-chip{flex:1 1 auto;justify-content:center}.map-sheet .two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.map-sheet form>.lk-go.wide{margin-top:18px}.map-sheet .fld{background-color:var(--raise)}
.map-rule{border-top:1px solid var(--line);padding:16px 0}.map-rule:first-of-type{margin-top:16px}.map-rule h3{font:800 italic 1.375rem/1 var(--cond);text-transform:uppercase}.map-rule p{font-size:.9375rem;margin-top:6px;line-height:1.5}.map-rule a{display:inline-flex;align-items:center;min-height:44px;font-size:.9375rem}
.map-load{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:16px;text-align:center;padding:24px}.map-roll{width:220px;animation:map-roll .5s linear infinite}@keyframes map-roll{to{-webkit-mask-position:44px 50%;mask-position:44px 50%}}
.map-open .map-bar,.map-open .map-near,.map-open .map-box .rm-ctl,.map-open .map-rail,.map-open .map-cities{visibility:hidden}
@media(max-width:350px){.map-bar button{font-size:min(1.1875rem,6.6vw);gap:6px}.map-bar .lk-ic{width:22px;height:22px}}
@media(max-height:720px){.map-rail span,.map-near span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.map-rail,.map-near{gap:2px;right:0}.map-rail button,.map-near button{width:52px;min-height:44px;place-content:center}.map-rail i,.map-near i{width:40px;height:40px}.map-mark svg{width:22px;height:22px}}
#map-live#map-live{background:var(--panel);color:var(--ink);box-shadow:0 0 0 1.5px var(--red),0 8px 24px #0008}
@media(min-width:900px),(orientation:landscape) and (min-width:560px){
.map-top{right:auto;width:min(480px,56%);background:none;padding-top:calc(14px + var(--pt,0px))}.map-top::before{content:"";position:absolute;z-index:-1;inset:0 -60vw auto 0;height:170px;background:linear-gradient(rgb(var(--scrim)/.85),rgb(var(--scrim)/0));pointer-events:none}.map-find,.map-miss,.map-on{margin-inline:18px}.map-cities{padding-inline:20px}
.map-rail{top:18px;right:18px;grid-auto-flow:column;gap:10px}.map-near{right:18px;bottom:26px}.map-bar{left:18px;right:auto;bottom:56px;grid-template-columns:auto auto}.map-bar button{min-height:60px;padding-inline:28px;font-size:1.625rem}
.map-box .rm-ctl{left:auto;right:calc(24px + var(--pr,0px));bottom:190px}.map-box .rm-foot{left:auto;right:calc(96px + var(--pr,0px));bottom:10px}
.map-open .map-box .rm-s{display:none}.map-open .map-box .rm-foot{left:18px;right:calc(10px + var(--pr,0px));justify-content:flex-start;bottom:6px}.map-open .map-box .rm-c{max-width:100%;text-align:left}.map-open .map-bar{bottom:68px}
.map-sheet{left:auto;right:18px;bottom:18px;width:min(430px,46%);max-height:calc(100% - 36px);border-radius:16px;padding:22px}.map-sheet h2.lk-t{font-size:2.5rem}.map-open .map-bar,.map-open .map-cities{visibility:visible}.map-box .rm-card{left:auto;right:auto;margin:0 auto;left:0;right:0}}
@media(max-height:480px) and (orientation:landscape){.map-cities{display:none}.map-bar button{min-height:48px;font-size:1.25rem;padding-inline:16px}.map-near{grid-auto-flow:column;bottom:12px}.map-box .rm-ctl,.map-box .rm-s{display:none}.map-box .rm-foot{right:136px}.map-box .rm-c{max-width:24vw!important}.map-bar{bottom:10px}.map-rail{top:10px}.map-open .map-bar{visibility:hidden}}
@media(prefers-reduced-motion:reduce){.map-roll,.map-near [aria-busy] i,.map-sheet{animation:none}}
`;

/* ---------- small helpers ---------- */
const NS = "http://www.w3.org/2000/svg";
const icon = n => { if (W.Look) return W.Look.icon(n); const s = D.createElementNS(NS, "svg"), u = D.createElementNS(NS, "use"); s.setAttribute("class", "i"); s.setAttribute("aria-hidden", "true"); u.setAttribute("href", "#i-" + n); s.append(u); return s; };
/* h("p.dim", {onclick, ...}, "text", node): strings become text nodes, never markup */
function h(tag, o, ...kids) {
  const [t, ...c] = tag.split("."), e = D.createElement(t); if (c.length) e.className = c.join(" ");
  if (t === "button") e.type = "button";
  for (const [k, v] of Object.entries(o || {})) { if (v == null || v === false) continue; if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "value") e.value = v; else e.setAttribute(k, v === true ? "" : v); }
  e.append(...kids.flat().filter(k => k != null && k !== false && k !== "")); return e;
}
/* cls "go": the one red button. "chip": a small one. "danger": stops or removes. Nothing: a dark one */
const face = cls => { const c = String(cls || "").split(" ").filter(Boolean); return [c.includes("go") ? "lk-go" : c.includes("chip") ? "lk-chip" : "lk-alt", ...c.filter(x => x !== "go" && x !== "chip")].join("."); };
const btn = (label, ic, f, cls, o) => h("button." + face(cls), { onclick: f, ...o }, ic && icon(ic), h("span", 0, label));
const num = v => typeof v === "number" && isFinite(v), str = v => v == null ? "" : String(v).trim();
const web = u => { try { const x = new URL(str(u)); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch { return ""; } };
const plain = s => str(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const apple = () => /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent || "");
const small = () => matchMedia("(max-width:899px) and (max-aspect-ratio:1/1),(max-width:559px)").matches;
function link(label, url, ic, cls) { /* a real link; the phone app opens it through its own shell */
  const a = h("a." + face(cls), { href: url, target: "_blank", rel: "noopener noreferrer" }, ic && icon(ic), h("span", 0, label), h("span.sr", 0, " (opens a new page)"));
  if (W.APP?.native && /^https/.test(url)) a.addEventListener("click", e => { e.preventDefault(); W.APP.openLink(url); }); return a;
}
const dirUrl = (name, address, lon, lat) => { const to = address ? encodeURIComponent((name ? name + ", " : "") + address) : lat + "," + lon; return apple() ? "https://maps.apple.com/?daddr=" + to : "https://www.google.com/maps/dir/?api=1&destination=" + to; };
/* a listing's note holds the address and phone as their own sentences: "Repairs. 1850 US Hwy 92 W. (863) 956-3895." */
const ROAD = /\b(St|Ave|Blvd|Rd|Dr|Hwy|Ct|Pl|Ln|Lane|Trail|Trl|Pkwy|Way|Terr?|Cir|Road|Street|Avenue|US \d+)\b/, PHONE = /\(\d{3}\) ?\d{3}-\d{4}/;
const theirs = t => str(t).replace(/^Not on the page\b/, "Not on their website").replace(/\bon the page\b/g, "on their website").replace(/\bThe page does not\b/g, "Their website doesn't");
function listing(o) {
  const parts = str(o.note).split(/\.\s+(?=[A-Z0-9(])/).map(x => x.replace(/\.$/, "").trim()).filter(Boolean), street = str(o.address) || parts.find(x => /^\d[\d-]* \S/.test(x) && ROAD.test(x) && x.length < 70) || "", phone = str(o.phone) || (PHONE.exec(str(o.note)) || [""])[0];
  const said = parts.filter(x => x !== street && !(PHONE.test(x) && x.replace(PHONE, "").trim() === "")).join(". "); return { street, phone, said: theirs(said && said + (/[.!?]$/.test(said) ? "" : ".")) };
}
/* an estimated pin is for looking at, so directions go to the street address */
const wayTo = o => { const a = o.about === true && listing(o).street; return a ? dirUrl("", a.replace(/,? (#|(Suite|Unit|Ste)\b).*$/i, "") + (o.city ? ", " + o.city : "") + ", FL", o.lon, o.lat) : dirUrl(o.name, str(o.address), o.lon, o.lat); };
const left = ms => { const m = Math.max(1, Math.ceil(ms / 60000)), hr = Math.floor(m / 60); return hr ? hr + " h" + (m % 60 ? " " + m % 60 + " min" : "") : m + " min"; };
const ago = t => { const m = Math.round((Date.now() - new Date(t)) / 60000); return !(m >= 0) ? "" : m < 1 ? "just now" : m === 1 ? "1 minute ago" : m < 60 ? m + " minutes ago" : "over an hour ago"; };
const when = t => { const d = new Date(t); return isNaN(d) ? "Time not set" : d.toLocaleString([], { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }); };
const clockAt = t => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

const loads = {};
function script(src) { return loads[src] || (loads[src] = new Promise((ok, no) => { const s = D.createElement("script"); s.src = src; s.onload = () => ok(); s.onerror = () => { delete loads[src]; s.remove(); no(new Error(src)); }; D.head.append(s); })); }

/* ---------- people and meetups: every call goes through here, so a missing backend is a sentence, not a crash ---------- */
const NOHUB = "Groups and rides aren't connected on this page yet.";
async function hub() { /* {mode, can, why, needs} as it is now */
  const C = W.Community, no = { mode: "none", can: {}, why: NOHUB, needs: "" }; if (!C) return no;
  try { const r = await C.ready; return { ...no, why: "", ...(typeof C.status === "function" ? C.status() : r) }; } catch { return no; }
}
async function ask(name, ...a) {
  const f = W.Community?.[name]; if (typeof f !== "function") return { ok: false, message: NOHUB };
  try { return await f.apply(W.Community, a) || { ok: false, message: "That didn't work. Try again." }; } catch { return { ok: false, message: "That didn't work. Try again." }; }
}
const says = k => { try { return str(W.Community.status().says?.[k]); } catch { return ""; } }; /* true sentences for this home */
const listOf = d => Array.isArray(d) ? d : Array.isArray(d?.items) ? d.items : [];

/* the one watch, and sharing: see ui/live-bar.js */
const live = () => W.LiveBar.now(), gps = () => W.LiveBar.gps;
function follow(s) { /* the bar or the phone's location changed */
  if (S !== s || !s.map) return; const g = gps(); if (g.show && g.last) { s.hand = false; s.map.setMe(g.last); } else if (s.dot && !s.hand) s.map.setMe(null); s.dot = !!(g.show && g.last); drawOn();
}

/* ---------- colors: the map drawn in the scene that is on now ---------- */
const token = n => getComputedStyle(D.documentElement).getPropertyValue(n).trim();
const mix = (a, b, t) => { const f = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = f(a), y = f(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
function skin() {
  const hex = (n, d) => /^#[0-9a-f]{6}$/i.test(token(n)) ? token(n) : d, bg = hex("--bg", "#140b08"), raise = hex("--raise", "#2a1910"), press = hex("--press", "#3a2417"), ink = hex("--ink", "#fff6e8"), dim = hex("--dim", "#d0bba8"), red = hex("--red", "#e0162a"), gold = hex("--warn", "#f2c063"), night = D.documentElement.dataset.scene === "night", land = mix(raise, press, night ? .1 : .45), glow = night ? ink : gold;
  return { name: "dark", accent: red, sea: night ? mix(bg, "#000000", .5) : mix(bg, "#27324a", .55), shore: mix(land, glow, .3), shallow: "rgb(" + (token("--scrim") || "20 11 8") + "/.5)", land, beyond: mix(bg, raise, .55), park: mix(land, gold, night ? .1 : .17), county: mix(land, ink, .12),
    road1: mix(land, glow, night ? .62 : .78), edge1: bg, thin1: mix(land, glow, .6), road2: mix(land, glow, .36), edge2: bg, thin2: mix(land, glow, .32), road3: mix(land, ink, .17), edge3: mix(land, bg, .6), thin3: mix(land, ink, .13),
    text: ink, soft: dim, countyText: mix(land, dim, .62), parkText: mix(dim, gold, .5), roadText: dim, halo: "rgb(" + (token("--scrim") || "20 11 8") + "/.9)", i: [dim, bg, bg], u: [raise, ink, mix(land, ink, .5)], s: [raise, dim, mix(land, ink, .35)],
    shop: [ink, bg, bg], charge: [dim, bg, bg], place: [gold, bg, bg], ride: [red, "#ffffff", bg], person: "#ffffff", surface: hex("--panel", "#1d110c"), ink, dim, line: token("--line") || "#ffffff21", press, glass: "rgb(" + (token("--scrim") || "20 11 8") + "/.78)" };
}
async function looks() { if (W.Look) return; if (!D.querySelector('link[href$="ui/look.css"]')) D.head.append(h("link", { rel: "stylesheet", href: "ui/look.css" })); await script("ui/look.js"); }

/* ---------- the screen ---------- */
let S = null; /* what belongs to the open screen */
let toastTo = null; const toast = t => { if (toastTo) toastTo(t); };
const say = t => { if (!S) return; S.live.textContent = ""; const s = S; setTimeout(() => { s.live.textContent = t; }, 50); };

function drawOn() { /* "your location is on" and the Show me button */
  if (!S) return; const on = gps().show && !!gps().stop, hand = !on && !!S.hand; S.meB.setAttribute("aria-pressed", String(on || hand)); S.shareB.setAttribute("aria-pressed", String(live().state === "on"));
  S.on.hidden = !(on || hand) || live().state === "on"; S.on.lastChild.textContent = on ? "Turn off" : "Remove"; S.on.firstChild.textContent = on ? "Your location is on" : "Your own dot, only on this device"; S.fit();
}

async function open(el, ctx, args) {
  if (S) close(); args = args || {}; toastTo = t => typeof ctx?.toast === "function" && ctx.toast(t);
  if (!D.getElementById("map-css")) D.head.append(h("style", { id: "map-css" }, CSS));
  el.classList.add("full");
  const s = S = { el, ctx: ctx || {}, map: null, events: [], people: new Map(), groups: [], me: null, stops: [], layers: { people: true, events: true, shops: true, parks: false }, back: null, hand: false, fit() {} };
  s.live = h("div.sr", { role: "status" });
  const wait = h("div.map-load", { role: "status" }, h("div.map-roll.lk-track"), h("p.lk-t.lk-h2", 0, "Loading the map"));
  el.append(h("h1.sr", { tabindex: "-1" }, "Map"), wait, s.live);
  try { await Promise.all([looks(), W.FL_MAP || script("maps/florida.js"), W.FL_SPOTS || script("maps/spots.js").catch(() => {}), W.FL_RULES || script("maps/rules.js").catch(() => {}), W.RideMap || script("map.js"), W.LiveBar || script("ui/live-bar.js").then(() => W.LiveBar.start()), W.Community || script("community.js").catch(() => {})]); if (!W.RideMap || !W.FL_MAP || !W.LiveBar) throw 0; }
  catch {
    if (S !== s) return; wait.remove();
    el.append(h("div.map-load", { role: "alert" }, h("h2.lk-t.lk-h1", 0, "The map didn't load"), h("p", 0, "Check your connection, then try again."), btn("Try again", "", () => { close(); open(el, ctx, args); }, "go"))); return;
  }
  if (S !== s) return; wait.remove(); s.spots = Array.isArray(W.FL_SPOTS) ? W.FL_SPOTS : [];
  build(s, args); people(s, args);
}

const mark = kind => h("i.map-mark", { "data-k": kind, "aria-hidden": "true" }, W.RideMap.glyph(kind));
const tintOf = id => { let n = 0; for (const c of str(id)) n = (n * 31 + c.charCodeAt(0)) >>> 0; return TINTS[n % TINTS.length]; };
const avatar = p => { const n = str(p.name) || "Rider", i = h("i.map-face", { "aria-hidden": "true" }, n.split(/\s+/).slice(0, 2).map(w => Array.from(w)[0] || "").join("").toUpperCase()); i.style.setProperty("--c", tintOf(p.id)); return i; };

function build(s, args) {
  const L = W.Look, box = h("div.map-box"); s.top = h("div.map-top");
  /* find */
  s.find = h("input.fld", { id: "map-q", type: "search", role: "combobox", "aria-label": "Find a shop, park or city", placeholder: "Find a shop, park or city", autocomplete: "off", autocapitalize: "off", spellcheck: "false", enterkeyhint: "search", "aria-autocomplete": "list", "aria-expanded": "false", "aria-controls": "map-hits" });
  s.hits = h("ul.map-hits", { id: "map-hits", role: "listbox", "aria-label": "Places", hidden: true });
  const cities = L.words({ label: "Go to a city", items: CITIES.map(c => ({ id: c[0], name: c[0] === "Polk" ? "Polk County" : c[0] })), value: args.city || "", on(id) { cities.pick(id); goCity(s, id); } }); cities.classList.add("map-cities");
  s.on = h("div.map-on", { hidden: true }, h("span"), h("button.lk-chip", { onclick() { hideMe(s); } }, "Turn off")); s.askEl = h("div.map-ask"); s.miss = h("div.map-miss", { role: "alert", hidden: true });
  s.top.append(s.askEl, h("div.map-find", 0, icon("search"), s.find, h("button.map-info", { "aria-label": "Rules for riding in Florida", title: "Riding rules", onclick: () => rules(s) }, icon("flag"), h("span", 0, "Rules")), s.hits), s.miss, cities, s.on);
  /* what the map shows: the same pins, on and off */
  s.rail = h("div.map-rail", { role: "group", "aria-label": "Show on the map" }, [["shops", "Shops", "shop"], ["parks", "Parks", "park"], ["events", "Rides", "ride"], ["people", "Friends", "person"]].map(([k, t, g]) => h("button", { "data-k": k, "aria-pressed": String(!!s.layers[k]), onclick(e) { flip(s, k, e.currentTarget); } }, mark(g), h("span", 0, t))));
  s.meB = h("button", { "data-k": "me", "aria-pressed": "false", onclick: () => showMe(s) }, h("i", 0, icon("locate")), h("span", 0, "Show me"));
  s.shareB = h("button", { "data-k": "share", "aria-pressed": "false", "aria-label": "Share where I am with my group", onclick: () => shareSheet(s) }, h("i", 0, icon("share")), h("span", 0, "Share"));
  s.near = h("div.map-near", { role: "group", "aria-label": "Where I am" }, s.shareB, s.meB); s.badge = h("b.map-n", { hidden: true });
  const bar = h("div.map-bar", { role: "group", "aria-label": "Rides" }, btn("Who's riding", "users", () => riding(s), "", { "data-k": "riding" }), btn("Plan a ride", "ride", () => plan(s), "go", { "data-k": "plan" })); bar.firstChild.append(s.badge);
  s.sheet = h("aside.map-sheet", { hidden: true, "aria-labelledby": "map-h" });
  s.sheet.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); shut(s); } });
  s.root = h("div.map", 0, box, s.top, s.rail, s.near, bar, s.sheet); s.el.append(s.root);
  s.map = W.RideMap.create(box, { data: W.FL_MAP, spots: s.spots, locate: false, gestures: "full", layers: s.layers, face: "Barlow Condensed", theme: skin() });
  const scene = () => S === s && s.map.setTheme(skin()); addEventListener("lk-scene", scene); s.stops.push(() => removeEventListener("lk-scene", scene));
  const gone = [s.map.on("spot", o => place(s, o)), s.map.on("event", o => meetup(s, o.id)), s.map.on("person", o => rider(s, o.id)), s.map.on("tap", () => { closeHits(s); if (!s.sheet.hidden && !s.sheet.querySelector("form")) shut(s); })];
  s.stops.push(() => gone.forEach(f => typeof f === "function" && f()));
  /* keep the map's own buttons and the picked pin clear of the panels */
  s.fit = () => {
    if (S !== s || !s.map) return; const e = s.el.getBoundingClientRect(), t = D.querySelector(".lk-tabs")?.getBoundingClientRect(); let l = 0, u = 0; /* what the tab bar covers: the bottom on phones, the left on computers */
    if (t && t.width && t.height) { if (t.width < innerWidth * .5) l = Math.max(0, t.right - e.left); else u = Math.max(0, e.bottom - t.top); }
    s.root.style.setProperty("--ul", Math.round(l) + "px"); s.root.style.setProperty("--ub", Math.round(u) + "px"); s.root.style.setProperty("--pt", e.top < 2 ? "var(--st,0px)" : "0px");
    const ph = small(), open = !s.sheet.hidden, q = s.root.getBoundingClientRect(), r = s.top.getBoundingClientRect(), b = bar.getBoundingClientRect(); box.style.setProperty("--mt", Math.round(r.bottom - q.top + 4) + "px");
    s.map.setPadding({ top: ph && !s.picking ? Math.round(r.height) : 4, right: !ph && open ? s.sheet.offsetWidth + 20 : ph && !open && !s.picking ? 56 : 4, left: 4, bottom: s.picking ? 0 : ph ? (open ? s.sheet.offsetHeight : q.bottom - b.top) + 2 : 4 });
  };
  const fit0 = s.fit; s.fit = () => { fit0(); if (S !== s || !s.map) return; const q = box.getBoundingClientRect(); s.map.setAvoid?.([s.rail, s.near, bar, ...box.querySelectorAll(".rm-c,.rm-s,.rm-z")].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== "hidden").map(e => { const r = e.getBoundingClientRect(); return [r.left - q.left - 3, r.top - q.top - 3, r.right - q.left + 3, r.bottom - q.top + 3].map(Math.round); })); };
  const ro = W.ResizeObserver && new ResizeObserver(() => s.fit()); if (ro) { ro.observe(s.el); ro.observe(s.top); ro.observe(s.sheet); const again = () => s.fit(); addEventListener("resize", again); s.stops.push(() => removeEventListener("resize", again)); s.stops.push(() => ro.disconnect()); }
  search(s); if (!s.spots.length) missing(s, args); W.LiveBar.hook(); s.stops.push(W.LiveBar.on(() => follow(s))); follow(s); s.fit(); s.map.home?.();
  if (args.city) goCity(s, args.city); else if (args.spotId) { const o = s.spots.find(x => x.id === args.spotId); if (o) setTimeout(() => S === s && toSpot(s, o), 60); } else if (args.rules) setTimeout(() => S === s && rules(s), 60);
}

/* the parts that wait for the hub */
async function people(s, args) {
  const i = await hub(); if (S !== s) return; s.can = i.can || {}; s.why = str(i.why); s.mode = i.mode; s.needs = str(i.needs);
  if (s.can.groups !== false && i.mode !== "none") {
    const [m, g] = await Promise.all([ask("me"), ask("groups", { mine: true })]); if (S !== s) return;
    s.me = m.ok ? m.data : null; s.groups = g.ok ? listOf(g.data).filter(x => !x.state || x.state === "in") : [];
    if (s.groups.length) await loadRides(s); if (S !== s) return;
    if (s.can.live !== false && typeof W.Community?.watchLive === "function") s.groups.forEach(g => {
      let stop; try { stop = W.Community.watchLive(g.id, d => { if (S !== s) return; s.people.set(g.id, listOf(d?.data || d).map(p => ({ ...p, group: g.name }))); drawPeople(s); }); } catch { return; }
      s.stops.push(() => typeof stop === "function" ? stop() : stop?.stop?.());
    });
  }
  s.ready = true;
  if (args.rideId) meetup(s, args.rideId, true); else if (args.share) shareSheet(s, args.groupId); else if (args.plan) plan(s, null, args.groupId); else if (args.riding) riding(s);
}
async function loadRides(s) {
  const r = await ask("rides", {}); if (S !== s || !r.ok) return;
  s.events = listOf(r.data).map(e => { const p = e.place || {}; return { ...e, lon: p.lon, lat: p.lat, place: str(p.name), spot: p.kind === "spot" && s.spots.find(x => x.name === p.name && x.lon === p.lon && x.lat === p.lat), gone: p.kind === "gone", placeRules: p.rules, ask: p.emoto === "ask" }; });
  s.map.setEvents(s.events.filter(e => num(e.lon) && num(e.lat)).map(e => ({ id: e.id, title: str(e.title), lon: e.lon, lat: e.lat, at: e.at })));
}
const everyone = s => { const m = new Map(); s.people.forEach(l => l.forEach(p => { if (p?.id && num(p.lon) && num(p.lat)) m.set(p.id, p); })); return [...m.values()]; };
function drawPeople(s) {
  const l = everyone(s); let n; s.map.setPeople(l.map(p => { n = 0; for (const c of str(p.id)) n = (n * 31 + c.charCodeAt(0)) >>> 0; return { id: p.id, name: str(p.name) || "Rider", lon: p.lon, lat: p.lat, at: p.at, color: TINTS[n % TINTS.length] }; }));
  if (s.badge) { s.badge.hidden = !l.length; s.badge.textContent = l.length; } if (s.riding && !s.sheet.hidden) riding(s);
  if (s.rider && !l.some(p => p.id === s.rider)) { s.rider = null; shut(s); s.ctx.toast?.("That rider stopped sharing."); }
}
function flip(s, k, b) {
  s.layers[k] = !s.layers[k]; b.setAttribute("aria-pressed", s.layers[k]); s.map.setLayers({ [k]: s.layers[k] });
  if (k === "parks") s.parks = false; if (!s.layers[k]) return; const none = k === "people" && !everyone(s).length ? "No one in your groups is sharing right now." : k === "events" && !s.events.length ? "No rides are planned in your groups yet." : k === "shops" && !s.spots.some(x => x.kind === "shop") ? "No shops are listed yet." : ""; if (none) s.ctx.toast?.(none);
}

/* the shops file didn't come: say so, and get it without starting the map over */
function missing(s, args) {
  const b = btn("Try again", "", async () => {
    b.disabled = true; try { await script("maps/spots.js"); } catch { /* said below */ } if (S !== s) return; b.disabled = false; s.spots = Array.isArray(W.FL_SPOTS) ? W.FL_SPOTS : [];
    if (!s.spots.length) return say("Shops still didn't load. Check your connection, then try again.");
    s.map.setSpots(s.spots); s.miss.hidden = true; s.miss.textContent = ""; s.fit(); s.find.focus({ preventScroll: true }); say("Shops and riding places are on the map"); const o = s.spots.find(x => x.id === args?.spotId); if (o) toSpot(s, o);
  });
  s.miss.append(h("span", 0, "Shops and riding places didn't load."), b); s.miss.hidden = false;
}

/* ---------- find ---------- */
/* what people type, made plain: "bike shops near Lakeland" is shop + Lakeland */
const FILL = new Set("near nearby nearest closest close around by in at me my the a an and or of for to with bike bikes place places best good find where can i get is do does florida fl some any".split(" "));
const same = t => (" " + plain(t) + " ").replace(/ sur ron/g, " surron").replace(/ e (bike|moto|scooter)/g, " e$1").replace(/ powdercoat/g, " powder coat").replace(/ saint /g, " st ").replace(/ st pete /g, " st petersburg ").replace(/ ft /g, " fort ").replace(/ (fix|fixed|fixing|mechanics?) /g, " repair ").trim();
const stem = w => w.length > 3 ? w.replace(/(coat)(ing|ings|er|ers|ed|s)$/, "$1").replace(/(charg)(e|er|ers|ing)$/, "$1").replace(/([^s])s$/, "$1") : w;
const miles = (a, b) => { const q = Math.PI / 180, x = (b.lon - a.lon) * q * Math.cos((a.lat + b.lat) / 2 * q), y = (b.lat - a.lat) * q; return Math.hypot(x, y) * 3959; };
function goCity(s, name) { s.city = name === "Polk" ? "Polk County" : name; closeHits(s); if (!s.sheet.hidden) shut(s, true); if (!s.map.fitCity(name)) { const c = CITIES.find(x => x[0] === name); if (c) s.map.flyTo(c[1], c[2], c[3]); } say("The map is on " + (name === "Polk" ? "Polk County" : name)); }
function toSpot(s, o) { closeHits(s); place(s, o); s.map.flyTo(o.lon, o.lat, 12.2); }
function closeHits(s) { s.hits.hidden = true; s.find.setAttribute("aria-expanded", "false"); s.find.removeAttribute("aria-activedescendant"); s.pick = -1; }
function search(s) {
  const all = [], add = (name, sub, rank, go) => all.push({ name, sub, key: plain(name), more: plain(sub), rank, go }), seen = new Set();
  (W.FL_MAP.cities || []).forEach(c => { const k = plain(c.name); if (!k || seen.has(k)) return; seen.add(k); add(str(c.name), "City", c.rank || 4, () => goCity(s, c.name)); });
  (W.FL_MAP.counties || []).forEach(c => { const n = str(c.name).replace(/\s+county$/i, ""), k = plain(n) + " county"; if (!n || seen.has(k)) return; seen.add(k); add(n + " County", "County", 5, () => goCity(s, n)); });
  const known = (W.FL_MAP.cities || []).filter(c => num(c.lon)).map(c => ({ key: same(c.name), name: str(c.name), lon: c.lon, lat: c.lat })).concat({ key: "polk", name: "Polk County", lon: CITIES[4][1], lat: CITIES[4][2] }).sort((a, b) => b.key.length - a.key.length);
  /* where miles count from: me, the city that was picked while the map is still there, else the big city nearest to the middle */
  const big = (W.FL_MAP.cities || []).filter(c => num(c.lon) && c.rank === 1), base = () => { const me = s.map.getMe?.(); if (me) return { at: me, name: "me" }; const v = s.map.getView(), c = known.find(x => s.city && x.name === s.city), n = c && miles(v, c) < 15 ? c : big.slice().sort((a, b) => miles(v, a) - miles(v, b))[0]; return n ? { at: n, name: str(n.name) } : { at: v, name: "the middle of the map" }; };
  let from = null, spots = []; const fill = () => { if (from === s.spots) return; from = s.spots; spots = from.map(o => { const sub = (KIND[o.kind] || "Place") + (o.city ? " in " + o.city : ""), L = listing(o);
    /* "does not mention electric bikes" must not be found by "electric" */
    return { name: str(o.name), sub, key: plain(o.name), more: plain(sub), rank: o.kind === "shop" ? 2 : 3, go: () => toSpot(s, o), o, text: " " + same([o.name, sub, o.kind === "shop" ? "" : "ride riding", o.does, o.what, L.said.split(/\.\s+/).filter(x => !/\b(not|no word|doesn't)\b/i.test(x)).join(" ")].join(" ")) }; }); };
  /* a kind of place, maybe near a city. Nearest first: to the city they named, or to the middle of the map */
  const near = raw => {
    let q = " " + same(raw) + " ", at = null; const c = known.find(k => k.key && q.includes(" " + k.key + " ")); if (c) { q = q.replace(" " + c.key + " ", " ").replace(/ county /, " "); at = c; }
    const w = q.trim().split(" ").filter(x => x.length > 1 && !FILL.has(x)).map(stem); if (!w.length && (!c || !/ bikes? | places? /.test(q))) return [];
    const mid = at || (/ me | nearby /.test(q) && num(s.me?.lon) ? s.me : base().at); let ride = w.length && w.every(x => /^rid(e|ing)$/.test(x)), bikes = w.includes("shop") && / bikes? /.test(q) && !/ (powder|coat|paint|blast|sandblast)/.test(q), l = spots.filter(r => num(r.o.lon) && !(ride && r.o.kind === "shop") && !(bikes && r.text.includes(" powder coat")) && w.every(x => r.text.includes(" " + x))).map(r => ({ r, d: miles(mid, r.o) })).sort((a, b) => a.d - b.d);
    if (at) { const n = l.filter(x => x.d < 45); l = n.length ? n : l.slice(0, 3); }
    return l.map(({ r, d }) => at && plain(r.o.city) !== plain(at.name) && d >= 1.5 ? { ...r, sub: r.sub + ", " + Math.round(d) + " miles from " + at.name } : r);
  };
  let rows = [];
  const run = i => { const r = rows[i]; if (!r) return; s.find.value = r.name; closeHits(s); s.find.blur(); r.go(); };
  const mark = i => { s.pick = i; [...s.hits.children].forEach((n, j) => n.setAttribute("aria-selected", String(j === i))); const n = s.hits.children[i]; if (n) { s.find.setAttribute("aria-activedescendant", n.id); n.scrollIntoView({ block: "nearest" }); } else s.find.removeAttribute("aria-activedescendant"); };
  const draw = () => {
    const q = plain(s.find.value); if (!q) return closeHits(s); const w = q.split(" "); fill();
    const pool = all.concat(spots, s.events.filter(e => num(e.lon)).map(e => ({ name: str(e.title), sub: "Ride, " + when(e.at), key: plain(e.title), more: plain(e.group), rank: 3, go: () => { s.map.flyTo(e.lon, e.lat, 13); meetup(s, e.id); } })));
    rows = pool.map(r => { const both = r.key + " " + r.more; return w.every(x => (" " + both).includes(" " + x)) || r.key.includes(q) ? { r, n: (r.key === q ? 0 : r.key.startsWith(q) ? 10 : (" " + r.key).includes(" " + q) ? 20 : 30) + r.rank } : null; }).filter(Boolean).sort((a, b) => a.n - b.n || (a.r.o && b.r.o ? miles(base().at, a.r.o) - miles(base().at, b.r.o) : a.r.name.length - b.r.name.length)).map(x => x.r);
    /* names and cities that match what was typed, then the places it describes */
    const kinds = near(s.find.value), named = kinds.length ? rows.filter(r => r.o ? r.key.startsWith(q) : (" " + r.key).includes(" " + q)) : rows, has = new Set(named.map(r => r.o || r)); rows = named.concat(kinds.filter(r => !has.has(r.o))).slice(0, 8);
    s.hits.textContent = ""; s.hits.hidden = false; s.find.setAttribute("aria-expanded", String(!!rows.length)); s.pick = -1; s.find.removeAttribute("aria-activedescendant");
    if (!rows.length) { s.hits.append(h("li", { role: "option", "aria-disabled": "true", "aria-selected": "false" }, h("small", 0, s.spots.length ? "Nothing found. Try a city, like Lakeland, or \"powder coat Tampa\"." : "Shops didn't load, so only cities can be found. Use Try again on the map."))); say("Nothing found"); return; }
    const b0 = base(), here = b0.at, mid = b0.name; rows = rows.map(r => r.o && num(r.o.lon) && !/ miles from /.test(r.sub) ? { ...r, sub: r.sub + ", " + Math.round(miles(here, r.o)) + " miles from " + mid } : r);
    rows.forEach((r, i) => s.hits.append(h("li", { role: "option", id: "map-hit" + i, "aria-selected": "false", onpointerdown: e => e.preventDefault(), onclick: () => run(i) }, h("strong", 0, r.name), h("small", 0, r.sub)))); say(rows.length + (rows.length === 1 ? " place" : " places"));
  };
  s.find.addEventListener("input", draw); s.find.addEventListener("focus", () => { if (s.find.value) draw(); s.find.select(); }); s.find.addEventListener("blur", () => setTimeout(() => S === s && closeHits(s), 120));
  s.find.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (s.hits.hidden) draw(); if (rows.length) mark(((s.pick < 0 && e.key === "ArrowUp" ? 0 : s.pick) + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length); }
    else if (e.key === "Enter") { e.preventDefault(); if (!s.hits.hidden && rows.length) run(Math.max(0, s.pick)); }
    else if (e.key === "Escape") { if (!s.hits.hidden) { e.stopPropagation(); closeHits(s); } }
  });
}

/* ---------- the sheet ---------- */
function sheet(s, over, title, ...kids) {
  const was = s.sheet.hidden; if (was) s.back = D.activeElement; s.rider = null; s.riding = false;
  s.sheet.textContent = ""; const h2 = h("h2.lk-t", { id: "map-h", tabindex: "-1" }, title);
  s.sheet.append(h("div.map-hd", 0, s.mark, h("div", 0, over && h("small", 0, over), h2), h("button.lk-x", { "aria-label": "Close", onclick() { shut(s); } }, icon("close"))), ...kids.flat().filter(Boolean));
  s.mark = null; s.sheet.hidden = false; s.sheet.scrollTop = 0; s.el.classList.add("map-open"); s.fit(); h2.focus({ preventScroll: true });
}
function shut(s, quiet) {
  if (s.sheet.hidden) return; s.sheet.hidden = true; s.sheet.textContent = ""; s.el.classList.remove("map-open"); s.rider = null; s.riding = false; s.map.select?.(null); if (s.parks) { s.parks = false; s.map.setLayers({ parks: s.layers.parks }); } s.fit();
  if (quiet) return; const b = s.back; (b && b.isConnected && s.el.contains(b) && b.offsetParent !== null ? b : s.el.querySelector("canvas"))?.focus?.({ preventScroll: true });
}
const rowsOf = l => { const r = l.filter(x => str(x[1])); return r.length ? h("dl.map-dl", 0, r.map(([k, v]) => h("div", 0, h("dt", 0, k), h("dd.map-pre", 0, str(v))))) : null; };
const flag = (ic, text, cls) => h("p.map-ok" + (cls ? "." + cls : ""), 0, icon(ic), h("span", 0, text));

function place(s, o) {
  if (o.kind !== "shop") { s.parks = true; s.map.setLayers({ parks: true, charge: o.kind === "charge" || undefined }); } s.map.select?.(o.id);
  const url = web(o.url || o.site), L = listing(o), tel = L.phone.replace(/[^\d+]/g, ""), ride = o.kind !== "shop" && o.kind !== "charge", more = web(o.source), me = s.map.getMe?.(), d = me && miles(me, o), hours = theirs(o.hours), acts = h("div.map-act"), about = [str(o.does || o.what), L.said].filter(Boolean).join(". ").replace(/\.\. /g, ". "), bits = about.match(/[^.!?]+[.!?]?(\s|$)/g) || [], care = /call first|call ahead|ask first|changed?|closed|moved|appointment|not confirmed/i, plainly = about.length <= 170 ? about : bits.filter((x, i) => i === 0 || care.test(x)).join("").trim();
  acts.append(link("Directions", wayTo(o), "", "go")); if (tel.length > 6) acts.append(h("a.lk-alt", { href: "tel:" + tel }, h("span", 0, "Call"))); if (url) acts.append(link("Website", url));
  s.mark = mark(o.kind); sheet(s, [(KIND[o.kind] || "Place") + (o.city ? " in " + o.city : ""), num(d) && (d < 10 ? d.toFixed(1) : Math.round(d)) + " miles away"].filter(Boolean).join(", "), str(o.name),
    ride && EMOTO[o.emoto] && flag(o.emoto === "yes" ? "check" : o.emoto === "no" ? "block" : "alert", EMOTO[o.emoto], o.emoto === "yes" ? "" : o.emoto === "no" ? "bad-i" : "warn-i"),
    !ride && o.kind === "shop" && o.emoto === "yes" && flag("bolt", "Handles electric dirt bikes"),
    plainly && h("p.map-line", 0, plainly),
    flag("clock", hours || "Hours aren't published. Call before you go."), o.about === true && flag("pin", "Pin is approximate, use Directions"), acts,
    o.emoto === "no" && ride ? null : h("div.map-act", 0, btn("Plan a ride here", "ride", () => plan(s, { spotId: o.id, name: str(o.name), lon: o.lon, lat: o.lat, ask: ride && o.emoto === "ask" }), "chip")),
    h("details.map-more", { open: ride && !!str(o.rules) && !small() }, h("summary", 0, ride && str(o.rules) ? "Rules, cost and address" : "Good to know"), plainly !== about && h("p.map-say.map-pre", 0, str(o.does || o.what) || L.said),
      rowsOf([["Rules", o.rules], ["Cost", o.cost], ["Address", L.street], ["Phone", L.phone], ["Note", (o.does || o.what) && L.said]]),
      h("p.map-foot", 0, o.checked ? "Checked " + new Date(o.checked + "T12:00").toLocaleDateString([], { month: "long", day: "numeric", year: "numeric" }) + ". Places change, so check before you ride out." : "Places change, so check before you ride out.", more && more !== url ? [" ", h("a", { href: more, target: "_blank", rel: "noopener noreferrer" }, "Where this comes from")] : "")));
  clear(s, o);
}

async function meetup(s, id, fly) {
  const e = s.events.find(x => x.id === id); if (!e) { if (fly) s.ctx.toast?.("That ride isn't here anymore."); return; }
  s.map.select?.(e.id);
  const names = listOf(e.riders).map(p => str(p?.name)).filter(Boolean), n = num(e.going) ? e.going : names.length;
  const go = btn(e.imGoing ? "I can't make it" : "I'm going", e.imGoing ? "" : "check", async () => { go.disabled = true; const r = await ask("rsvp", e.id, !e.imGoing); if (S !== s) return; if (!r.ok) { go.disabled = false; return s.ctx.toast?.(r.message); } await loadRides(s); if (S === s) { meetup(s, id); s.ctx.toast?.(e.imGoing ? "You're off the list." : "You're on the list."); } }, e.imGoing ? "" : "go");
  s.mark = mark("ride"); sheet(s, "Ride" + (e.group ? " with " + str(e.group) : ""), str(e.title), h("p.map-when", 0, when(e.at)), flag("alert", HELMET), h("div.map-act", 0, go, num(e.lon) && link("Directions", e.spot ? wayTo(e.spot) : dirUrl("", "", e.lon, e.lat))),
    rowsOf([["Meet at", e.gone ? "This place isn't on the map anymore" : e.place || "The point on the map"], ["Place rules", e.placeRules], ["Pace", PACE[e.pace] || e.pace], ["Going", n + (names.length ? ": " + names.slice(0, 12).join(", ") + (n > 12 ? " and more" : "") : "")], ["Planned by", e.by?.name], ["Note", e.note]]),
    h("div.map-act", 0, btn("Share where I am with this group", "locate", () => shareSheet(s, e.groupId), "chip"), e.canCancel ? h("button.lk-chip", { onclick() { sure(s, "Cancel this ride?", "Everyone going will see that it's gone. This can't be undone.", "Cancel the ride", async () => { const r = await ask("cancelRide", e.id); if (S !== s) return; s.ctx.toast?.(r.message || "The ride is canceled."); if (r.ok) { shut(s); loadRides(s); } }, () => meetup(s, id)); } }, "Cancel this ride") : h("button.lk-chip", { onclick() { report(s, "ride", e.id, "Report this ride", () => meetup(s, id)); } }, "Report")));
  clear(s, e, fly && 13);
}
/* a sheet from below must not cover the pin it is about */
function clear(s, o, zoom) { if (num(o.lon) && num(o.lat) && (zoom || small())) s.map.flyTo(o.lon, o.lat, Math.max(zoom || 0, s.map.getView?.().zoom || 12)); }
function sure(s, title, text, yes, f, back) { sheet(s, "", title, h("p.map-say", 0, text), h("div.map-act", 0, btn(yes, "", e => { e.currentTarget.disabled = true; f(); }, "danger"), btn("Go back", "", back))); }

function rider(s, id) {
  const p = everyone(s).find(x => x.id === id); if (!p) return; const seen = ago(p.at), nm = str(p.name) || "Rider", til = +new Date(p.until);
  s.mark = avatar(p); sheet(s, p.group ? "In " + str(p.group) : "In your group", nm, h("p.map-say", 0, seen ? "Here " + seen + "." : "Sharing now.", til > Date.now() ? " Sharing until " + clockAt(til) + "." : ""),
    h("div.map-act", 0, btn("Center on " + nm, "locate", () => { const q = everyone(s).find(x => x.id === id); if (q) s.map.flyTo(q.lon, q.lat, 14); }), btn("See profile", "user", () => s.ctx.go?.("hub", { view: "person", id }))),
    h("div.map-act", 0, h("button.lk-chip", { onclick() { report(s, "person", id, "Report " + nm, () => rider(s, id)); } }, "Report"), h("button.lk-chip", { onclick() { sure(s, "Block " + nm + "?", says("block") || "You won't see each other's posts, rides or location.", "Block", async () => { const r = await ask("block", id); if (S !== s) return; s.ctx.toast?.(r.ok ? nm + " is blocked." : r.message); if (r.ok) { shut(s); s.people.forEach((l, k) => s.people.set(k, l.filter(x => x.id !== id))); drawPeople(s); } }, () => rider(s, id)); } }, "Block")));
  s.rider = id; clear(s, p);
}
function report(s, kind, id, title, back) {
  const sel = h("select.fld", { id: "map-why" }, (Array.isArray(W.Community?.reasons) ? W.Community.reasons.map(r => [r.id, r.label]) : REASONS).map(w => h("option", { value: w[0] }, w[1]))), err = h("p.err", { role: "alert" });
  sheet(s, "", title, h("form", { onsubmit: async e => { e.preventDefault(); const b = e.target.querySelector(".lk-go"); b.disabled = true; const r = await ask("report", { kind, id, why: sel.value }); if (S !== s) return; b.disabled = false; if (!r.ok) { err.textContent = r.message; return; } shut(s); s.ctx.toast?.("Thanks. The report was sent."); } },
    h("label.lab", { for: "map-why" }, "What's wrong?"), sel, err, h("p.map-foot", 0, "If someone is in danger, call 911 first."), h("div.map-act", 0, h("button.lk-go", { type: "submit" }, "Send report"), btn("Go back", "", back))));
}

/* ---------- show me ---------- */
async function showMe(s) {
  const g = gps(); if (g.show && g.last) return s.map.flyTo(g.last.lon, g.last.lat, 13);
  if (s.busy) return; s.busy = true; s.meB.setAttribute("aria-busy", "true"); const word = s.meB.querySelector("span"), was = word.textContent; word.textContent = "Looking"; say("Looking for you"); g.show = true;
  const r = await W.LiveBar.find(), off = () => { g.show = false; W.LiveBar.rest(); }; s.busy = false; if (S !== s) { return live().state === "on" || off(); } s.meB.removeAttribute("aria-busy"); word.textContent = was;
  if (r.ok) {
    const b = W.FL_MAP.bounds; if (b && (r.lon < b[0] || r.lon > b[2] || r.lat < b[1] || r.lat > b[3])) { off(); follow(s); return noSpot(s, "You're outside the part of Florida this map covers.", ""); }
    follow(s); s.map.flyTo(r.lon, r.lat, r.acc > 2000 ? 10 : 13); say("The map is centered on you"); return;
  }
  off(); follow(s); noSpot(s, r.message || "This page can't get your location.", r.why);
}
function noSpot(s, text, why) { sheet(s, "", "Can't show where you are", h("p.map-say", 0, text), h("p.map-foot", 0, "You can put the dot on the map yourself. It stays on this device and is never shared."), h("div.map-act", 0, btn("Set my spot", "pin", () => byHand(s), "go"), why && why !== "blocked" && btn("Try again", "", () => { shut(s); showMe(s); }), btn("Close", "", () => shut(s)))); }
function byHand(s) { picker(s, "Where are you?", p => { if (!p) return; s.hand = true; s.map.setMe({ lon: p.lon, lat: p.lat, acc: 0, manual: true }); drawOn(); s.ctx.toast?.("Your dot is on the map. Only you can see it."); }); }
function hideMe(s) { gps().show = false; s.hand = false; s.map.setMe(null); W.LiveBar.rest(); follow(s); s.meB.focus({ preventScroll: true }); s.ctx.toast?.(live().state === "on" ? "Your dot is hidden here. You're still sharing with " + live().group + "." : "Location is off."); }
function picker(s, word, cb) { shut(s, true); s.picking = true; s.el.classList.add("map-picking"); s.askEl.replaceChildren(h("p.lk-t.lk-shade", 0, word)); s.fit(); say(word); s.map.pick(p => { if (S !== s) return; s.picking = false; s.el.classList.remove("map-picking"); s.fit(); cb(p); }); }

/* ---------- share with my group ---------- */
const wall = (s, title, text) => sheet(s, "", title, h("p.map-say", 0, text), h("div.map-act", 0, btn("Open groups", "users", () => s.ctx.go?.("hub", { view: "groups" }), "go"), btn("Close", "", () => shut(s))));
/* what has to be true before a group can be used here; true when it's all fine */
function canGroup(s, what, need) {
  if (!s.ready) { sheet(s, "", "One moment", h("p.map-say", 0, "Still loading your groups. Try again in a second.")); return false; }
  if (s.needs === "signin" || s.needs === "join") { wall(s, what, "Join the Hub first. It's where groups are, and only people in your group can see this."); return false; }
  if (need === "live" && s.mode === "claude") { sheet(s, "", what, h("p.map-say", 0, "This works in the app. This page can't use your location, so nothing is shared from here."), h("div.map-act", 0, btn("Close", "", () => shut(s)))); return false; }
  if (!W.Community || !s.can?.[need]) { sheet(s, "", what, h("p.map-say", 0, s.mode === "device" ? "Groups aren't set up here yet, so there's no one to " + (need === "live" ? "share with." : "plan with.") : s.why || NOHUB), need === "live" && h("p.map-foot", 0, "Your location is not being shared."), h("div.map-act", 0, btn("Close", "", () => shut(s)))); return false; }
  if (!s.me) { wall(s, what, "Join the Hub first. It's where groups are, and only people in your group can see this."); return false; }
  if (!s.groups.length) { wall(s, what, "You're not in a group yet. Make one or ask to join one in the Hub."); return false; }
  return true;
}
function shareSheet(s, want) {
  const n = live(); if (n.state === "on") { sheet(s, "", "You're sharing", h("p.map-say", 0, "People in " + n.group + " can see where you are until " + clockAt(n.until) + "."), !n.mine && h("p.map-foot", 0, "It isn't sent from this page. Stop turns it off everywhere."), h("div.map-act", 0, btn("Stop sharing", "stop", () => { shut(s); W.LiveBar.stop(); }, "danger"), btn("Keep sharing", "", () => shut(s)))); return; }
  if (n.state === "checking") { sheet(s, "", "Checking if you're still sharing", h("p.map-say", 0, "The server hasn't answered yet. You can share again once it's sure the last time has ended."), h("div.map-act", 0, btn("Stop sharing", "stop", () => { shut(s); W.LiveBar.stop(); }, "danger"), btn("Close", "", () => shut(s)))); return; }
  if (!canGroup(s, "Share with my group", "live")) return;
  const young = !!s.me.under18, fits = g => !young || g.join === "invite", good = s.groups.filter(fits);
  if (!good.length) return wall(s, "Share with my group", "Under 18, you can only share where you are in an invite-only group. You're not in one yet.");
  const sel = h("select.fld", { id: "map-g" }, s.groups.map(g => h("option", { value: g.id, disabled: !fits(g) }, str(g.name) + (fits(g) ? "" : " (not invite-only)")))); sel.value = good.some(g => g.id === want) ? want : good[0].id;
  let min = 60; const err = h("p.err", { role: "alert" }), note = h("p.map-foot"), words = () => { const g = s.groups.find(x => x.id === sel.value); note.textContent = "Everyone in " + str(g?.name) + (num(g?.members) ? " (" + g.members + (g.members === 1 ? " person" : " people") + ")" : "") + " will see you on their map until about " + clockAt(Date.now() + min * 60000) + ". Then it's erased. You can stop at any time."; };
  const seg = h("fieldset.seg", 0, h("legend", 0, "For how long?"), [[60, "1 hour"], [120, "2 hours"], [240, "4 hours"]].map(([m, t]) => h("button.lk-chip", { "aria-pressed": String(m === 60), onclick(e) { min = m; seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === e.currentTarget))); words(); } }, t)));
  const go = h("button.lk-go.wide", { type: "submit" }, icon("locate"), h("span", 0, "Share where I am"));
  sel.addEventListener("change", words); words();
  sheet(s, "", "Share with my group", h("form", { onsubmit: async e => {
    e.preventDefault(); if (go.disabled) return; go.disabled = true; err.textContent = ""; go.lastChild.textContent = "Finding you"; const g = s.groups.find(x => x.id === sel.value), r = await W.LiveBar.begin(g, min); if (S !== s) return;
    go.disabled = false; go.lastChild.textContent = "Share where I am"; if (!r.ok) { err.textContent = (r.message || "Your location can't be read.") + " Nothing was shared."; return; }
    shut(s, true); follow(s); if (gps().last) s.map.flyTo(gps().last.lon, gps().last.lat, 13); W.LiveBar.focus(); say("Sharing with " + str(g.name)); } },
    h("label.lab", { for: "map-g" }, "Group"), sel, seg, note, err, go), h("p.map-foot", 0, says("live") || "Keep this page open while you ride. If it closes or your phone locks, your spot disappears after about 2 minutes. People who join the group later can see it too."));
}

/* ---------- who's riding: friends sharing right now, then the rides that are planned ---------- */
function riding(s) {
  if (!canGroup(s, "Who's riding", "rides")) return; const on = everyone(s), next = s.events.filter(e => !(new Date(e.at) < Date.now() - 3 * 36e5)).sort((a, b) => new Date(a.at) - new Date(b.at)), day = e => { const d = new Date(e.at); return isNaN(d) ? h("i.map-day") : h("i.map-day", { "aria-hidden": "true" }, d.toLocaleDateString([], { month: "short" }), h("b", 0, d.getDate())); };
  sheet(s, "", "Who's riding",
    on.length ? h("div.map-now", { role: "group", "aria-label": "Sharing right now" }, on.map(p => h("button", { onclick() { rider(s, p.id); s.map.flyTo(p.lon, p.lat, 13); } }, avatar(p), h("span", 0, str(p.name) || "Rider")))) : h("p.map-say", 0, "Nobody in your groups is sharing right now."),
    next.length ? [h("h3.lk-t", 0, "Next rides"), h("ul.map-list", 0, next.slice(0, 20).map(e => h("li", 0, h("button", { onclick() { meetup(s, e.id, true); } }, day(e), h("span", 0, h("strong", 0, str(e.title)), h("small", 0, [when(e.at), str(e.group), num(e.going) && e.going + " going"].filter(Boolean).join(", ")))))))] : h("p.map-say", 0, "No rides are planned yet."),
    h("div.map-act", 0, btn("Plan a ride", "ride", () => plan(s), "go"), btn("Share where I am", "locate", () => shareSheet(s))));
  s.riding = true;
}

/* ---------- plan a ride ---------- */
function plan(s, at, want) {
  if (!canGroup(s, "Plan a ride", "rides")) return; if (at) return planForm(s, at, want);
  picker(s, "Where do you meet?", p => { if (p) planForm(s, { ...p, ask: s.spots.find(x => x.id === p.spotId)?.emoto === "ask" }, want); });
}
function planForm(s, at, want) {
  const d = new Date(Date.now() + 864e5); d.setHours(10, 0, 0, 0); const two = n => String(n).padStart(2, "0"), iso = x => x.getFullYear() + "-" + two(x.getMonth() + 1) + "-" + two(x.getDate());
  const g = h("select.fld", { id: "map-pg" }, s.groups.map(x => h("option", { value: x.id }, str(x.name)))), t = h("input.fld", { id: "map-pt", maxlength: 80, required: true, placeholder: "Sunday ride", autocomplete: "off" }), day = h("input.fld", { id: "map-pd", type: "date", required: true, min: iso(new Date()), value: iso(d) }), hr = h("input.fld", { id: "map-ph", type: "time", required: true, value: "10:00" }), note = h("textarea.fld", { id: "map-pn", rows: 3, maxlength: 500 }), err = h("p.err", { role: "alert" });
  if (want && s.groups.some(x => x.id === want)) g.value = want; let pace = "easy";
  const seg = h("fieldset.seg", 0, h("legend", 0, "Pace"), Object.entries(PACE).map(([k, v]) => h("button.lk-chip", { "aria-pressed": String(k === pace), onclick(e) { pace = k; seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === e.currentTarget))); } }, v)));
  const go = h("button.lk-go.wide", { type: "submit" }, "Plan this ride");
  sheet(s, at.name ? "Meet at " + str(at.name) : "Meet at the point you picked", "Plan a ride", at.ask && h("p.map-warn", 0, "Ask this place first if e-motos are allowed, before people ride out."),
    h("form", { novalidate: true, onsubmit: async e => {
      e.preventDefault(); if (go.disabled) return; const time = new Date(day.value + "T" + hr.value), bad = t.value.trim().length < 3 ? [t, "Give it a name with at least 3 letters."] : isNaN(time) ? [day, "Pick a day and a time."] : time < Date.now() ? [day, "That time is in the past. Pick a later one."] : null;
      [t, day].forEach(x => x.removeAttribute("aria-invalid")); if (bad) { err.textContent = bad[1]; bad[0].setAttribute("aria-invalid", "true"); bad[0].focus(); return; }
      go.disabled = true; err.textContent = ""; const r = await ask("createRide", { groupId: g.value, title: t.value.trim(), at: time.toISOString(), pace, note: note.value.trim(), ...(at.spotId ? { spotId: at.spotId } : { lon: at.lon, lat: at.lat }) }); if (S !== s) return; go.disabled = false;
      if (!r.ok) { err.textContent = r.message; return; } await loadRides(s); if (S !== s) return; s.ctx.toast?.(r.message || "Planned. Your group can see it now."); const id = r.data?.id || r.data; if (s.events.some(x => x.id === id)) meetup(s, id, true); else shut(s); } },
      h("label.lab", { for: "map-pg" }, "Group"), g, h("label.lab", { for: "map-pt" }, "Name of the ride"), t, h("div.two", 0, h("div", 0, h("label.lab", { for: "map-pd" }, "Day"), day), h("div", 0, h("label.lab", { for: "map-ph" }, "Time"), hr)), seg, h("label.lab", { for: "map-pn" }, "Note (optional)"), note, flag("alert", HELMET), err, go),
    h("p.map-foot", 0, says("ride") || "Use a public place, not a home. The exact point is erased a week after the ride."));
}

/* ---------- the rules ---------- */
function rules(s) {
  const R = W.FL_RULES, list = Array.isArray(R) ? R : listOf(R?.rules || R?.items || R), top = Array.isArray(R) ? null : R, day = str(top?.checked || list[0]?.checked);
  sheet(s, "", str(top?.title) || "Florida riding rules", str(top?.intro || top?.short) && h("p.map-say", 0, str(top.intro || top.short)),
    list.length ? list.map(r => { const links = [].concat(r.links || r.sources || [], r.url || r.source || []).map(l => typeof l === "string" ? { url: l } : l).filter(l => web(l?.url)); const head = str(r.title || r.name || r.q); return h("section.map-rule", 0, head && h("h3", 0, head), [].concat(r.text || r.say || r.body || r.a || r.note || []).map(p => h("p", 0, str(p))), links.map(l => h("a", { href: web(l.url), target: "_blank", rel: "noopener noreferrer", onclick(e) { if (W.APP?.native) { e.preventDefault(); W.APP.openLink(web(l.url)); } } }, str(l.name || l.title || l.label) || str(r.sourceName) || "Read it at " + new URL(web(l.url)).hostname.replace(/^www\./, "")))); }) : h("p.map-say", 0, "The rules didn't load. Close the map and open it again."),
    h("p.map-foot", 0, str(top?.note) || "This is a plain-words summary, not legal advice. Laws change, so read the official page too.", day ? " Checked " + new Date(day + "T12:00").toLocaleDateString([], { month: "long", day: "numeric", year: "numeric" }) + "." : ""));
}

function close() {
  const s = S; if (!s) return; S = null; s.stops.forEach(f => { try { f(); } catch { /* already gone */ } }); if (W.LiveBar) { if (live().state !== "on") gps().show = false; W.LiveBar.rest(); }
  s.map?.destroy(); s.el.classList.remove("full", "map-open", "map-picking"); s.el.textContent = "";
}
W.Screens.map = { open, close };
})();

;(window.BYB_PARTS=window.BYB_PARTS||{})["ui/map-screen.js"]="ed92f88542d5";
