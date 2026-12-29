/* Rip Volts: the location sharing bar. Loaded with the page, so it works on every tab and right after a reload.
   window.LiveBar = { start(need), begin(group, minutes), stop(), now(), focus(), on(fn), gps, find(), rest() }

   THE RULE: the bar never says less than what may be true. Community.live() is the only judge of on and off:
     "checking"  the server hasn't answered: say so, with Stop
     "on"        group, time left, Stop
     "off"       no bar, or one sentence on why it ended by itself, until the person taps OK
   A page that comes back after a reload or crash sends again only if THIS device was the one sharing (a note is kept here) and the
   phone already allows location. Another device just shows the bar and Stop, and never sends where it is instead.
   A dot placed by hand (manual) is never sent. An old point is never sent again. */
(function () {
"use strict";
const W = window, D = document; if (W.LiveBar) return;
const str = v => v == null ? "" : String(v).trim(), NOTE = "bike.live.mine";
const GONE = "Your phone stopped sending. Your last spot can still show for up to 2 minutes, then it disappears by itself.";
const store = {
  get(k) { try { return W.APP?.storage ? W.APP.storage.get(k) : W.localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { W.APP?.storage ? W.APP.storage.set(k, v) : W.localStorage.setItem(k, v); } catch { /* private window */ } },
  del(k) { try { W.APP?.storage ? W.APP.storage.remove(k) : W.localStorage.removeItem(k); } catch { /* private window */ } }
};
const note = () => { try { const n = JSON.parse(store.get(NOTE)); return n && typeof n === "object" ? n : null; } catch { return null; } };
const left = ms => { const m = Math.max(1, Math.ceil(ms / 60000)), hr = Math.floor(m / 60); return hr ? hr + " h" + (m % 60 ? " " + m % 60 + " min" : "") : m + " min"; };
const toast = t => { try { W.ShowroomCtx?.toast?.(t); } catch { /* the bar itself said it */ } };
async function ask(name, ...a) { const f = W.Community?.[name]; if (typeof f !== "function") return { ok: false, code: "missing", message: "" }; try { return await f.apply(W.Community, a) || { ok: false, message: "" }; } catch { return { ok: false, message: "" }; } }
const live = () => { try { return W.Community?.live?.() || { state: "off" }; } catch { return { state: "off" }; } };
const set = () => !!(W.BYB_COMMUNITY && W.BYB_COMMUNITY.url); /* only his own site and apps can share a location */

let load = null, hears = new Set(), tick = 0, hooked = false;
let share = null;      /* what the bar shows while on: {groupId, group, until, mine, sentAt, busy, bad} */
let starting = false, stopping = false, trouble = "", ended = "", failed = false, slow = false, lastBar = "";
const tell = () => hears.forEach(f => { try { f(); } catch (e) { setTimeout(() => { throw e; }, 0); } });

/* ---------- where this phone is: one watch, used by "Show me" on the map and by sharing ---------- */
const gps = { stop: null, last: null, show: false, waiting: [], lent: false }; /* lent: the dot is on only because sharing is */
function find(resume) { /* resolves with the first answer. Call it straight from a tap, or with resume when location is already allowed */
  if (gps.stop && gps.last) return Promise.resolve(gps.last);
  return new Promise(done => {
    gps.waiting.push(done); if (gps.stop) return;
    gps.stop = W.RideMap.watch(r => {
      if (r.ok) { gps.last = { ...r, t: Date.now() }; send(); }
      else if (gps.last && (r.why === "timeout" || r.why === "nosignal")) return; /* a gap, not the end */
      else { const was = !!gps.last; drop(); if (was) gps.show = false; if (share?.mine && was) stop("Sharing stopped. " + str(r.message)); }
      gps.waiting.splice(0).forEach(f => f(r)); tell();
    }, { resume: resume === true });
  });
}
function drop() { const f = gps.stop; gps.stop = null; gps.last = null; f?.(); }
function rest() { if (!gps.show && !share?.mine && !starting) drop(); }
const sendable = p => !!p && p.ok === true && p.manual !== true;

/* ---------- sharing ---------- */
async function begin(g, minutes) {
  if (share || starting || stopping || live().state === "checking") return { ok: false, message: "Still checking the last time you shared. Try again in a moment." };
  starting = true; ended = trouble = "";
  try {
    const r = await find(); if (!r.ok) return r; if (!sendable(r)) return { ok: false, message: "Only a real location can be shared." };
    store.set(NOTE, JSON.stringify({ groupId: g.id, group: str(g.name), until: Date.now() + minutes * 60000 })); const a = await ask("goLive", { groupId: g.id, minutes });
    if (!a.ok) { store.del(NOTE); if (/^(offline|slow|busy|)$/.test(str(a.code))) ask("stopLive"); return a; } /* no answer isn't a no: make sure it's off */
    if (!gps.show) gps.show = gps.lent = true; return { ok: true };
  } finally { starting = false; sync(); rest(); send(); }
}
async function send() { /* only fresh points, at most every 10 seconds */
  const s = share, p = gps.last; if (!s?.mine || stopping || s.busy || !sendable(p) || p.sent || Date.now() - p.t > 30000 || Date.now() - s.sentAt < 10000) return;
  s.busy = true; const r = await ask("sendSpot", { lon: p.lon, lat: p.lat, acc: p.acc }); s.busy = false; if (share !== s) return;
  if (r.ok) { p.sent = true; s.okAt = s.sentAt = Date.now(); s.bad = false; } else { s.sentAt = Date.now() - 6000; if (r.code === "group" || r.code === "under18") return stop("Sharing stopped. " + str(r.message)); if (r.code !== "checking") s.bad = true; }
  draw();
}
/* why: a sentence when it wasn't the person who stopped it */
async function stop(why) {
  if (stopping) return; const g = share?.group || note()?.group || "Your group"; stopping = true; trouble = ended = ""; failed = false; if (share) share.mine = false; if (gps.lent) gps.show = gps.lent = false; rest(); draw(); tell();
  if (!W.Community) await community().catch(() => {}); const r = W.Community ? await ask("stopLive") : { ok: false, message: GONE }; stopping = false;
  if (r.ok) { store.del(NOTE); share = null; if (why) ended = why; else toast("Stopped. " + (g === "Your group" ? g : "People in " + g) + " can't see you anymore."); }
  else trouble = str(r.message) || GONE;
  sync();
}

/* ---------- what is true now ---------- */
function sync() {
  const l = live(), n = note(), st = l.state || (l.on ? "on" : "off");
  if (st === "on") {
    trouble = ""; const same = share && share.groupId === l.groupId, mine = !stopping && (l.here === true || starting || !!(n && !n.closed && n.groupId === l.groupId && n.until > Date.now()));
    if (!same) { share = { groupId: l.groupId, group: n?.groupId === l.groupId ? str(n.group) : "", until: 0, mine, sentAt: 0, okAt: Date.now(), busy: false, bad: false }; if (!share.group) name(share); }
    share.until = +new Date(l.until) || share.until; share.mine = mine; ended = ""; if (mine && !gps.stop && !starting) resume();
  } else if (st === "off") {
    /* a note left here means this phone was sharing and nobody pressed Stop: say that it ended, and why */
    if (!starting && !stopping && !ended && (share || n)) ended = str(l.ended) || (n?.closed ? "Sharing stopped because the page was closed." : share?.mine || n ? "Sharing has ended. Your group can't see you anymore." : "");
    share = null;
    trouble = ""; if (!starting) { store.del(NOTE); if (gps.lent) gps.show = gps.lent = false; } rest();
  }
  clearInterval(tick); if (share) tick = setInterval(beat, 5000); draw(); tell();
}
function beat() { if (!share) return clearInterval(tick); if (share.until && Date.now() > share.until + 5000) return stop("Time's up. Your group can't see you anymore."); send(); fresh(); draw(); }
/* standing still, the phone tells the page nothing new, and the server drops a quiet spot. So ask for a real new point, never repeat an old one.
   It is also how this page finds out that it was taken out of the group or stopped from somewhere else */
let asking = 0;
function fresh() {
  if (!share?.mine || !gps.stop || Date.now() - share.sentAt < 12000 || Date.now() - asking < 15000) return; asking = Date.now(); const o = { enableHighAccuracy: true, maximumAge: 5000, timeout: 12000 }, got = p => { asking = 0; const c = p?.coords; if (!c || !gps.stop || !share?.mine) return; gps.last = { ok: true, lon: c.longitude, lat: c.latitude, acc: c.accuracy, t: Date.now() }; send(); };
  try { const P = W.Capacitor?.isNativePlatform?.() && W.Capacitor.Plugins?.Geolocation; if (P) P.getCurrentPosition(o).then(got, () => {}); else navigator.geolocation.getCurrentPosition(got, () => {}, o); } catch { /* the watch goes on */ }
}
async function name(s) { const r = await ask("groups", { mine: true }), g = r.ok && Array.isArray(r.data) && r.data.find(x => x.id === s.groupId); if (g) { s.group = str(g.name); draw(); tell(); } }
/* after a reload: go on only where the phone has already said yes, so no question pops up by itself */
let trying = false;
async function resume() {
  if (trying) return; trying = true;
  try {
    const P = W.Capacitor?.isNativePlatform?.() && W.Capacitor.Plugins?.Geolocation; let yes = false;
    try { yes = P ? /granted/.test(JSON.stringify(await P.checkPermissions())) : (await navigator.permissions.query({ name: "geolocation" })).state === "granted"; } catch { yes = false; }
    if (!yes || !share?.mine) return; if (!W.RideMap) await load?.("map.js"); if (W.RideMap && share?.mine && !gps.stop) await find(true);
  } finally { trying = false; }
}

/* ---------- the bar ---------- */
const NS = "http://www.w3.org/2000/svg"; let bar = null;
function draw() {
  const st = live().state, asked = !!note() || !!store.get("bike.community.stop"), wait = set() && !share && (st === "checking" || !W.Community && asked) && (slow || asked);
  let text = "", act = "", f = null, danger = false;
  if (stopping) { text = "Stopping. Waiting for the server to say so"; }
  else if (trouble) { text = trouble; act = "Try again"; f = () => stop(); }
  else if (share) { const quiet = share.mine && (share.bad || Date.now() - share.okAt > 90000); text = "Sharing with " + (share.group || "your group") + (share.until ? ", " + left(share.until - Date.now()) + " left" : "") + (share.mine ? quiet ? Date.now() - share.okAt > 130000 ? ". No new location for 2 minutes, so your group can't see you now" : ". Nothing is getting through right now" : "" : ". Not sent from this page"); act = "Stop"; danger = true; f = () => stop(); }
  else if (failed && asked) { text = "Can't reach the server to check if you're still sharing. A spot disappears about 2 minutes after your phone stops sending."; act = "Try again"; f = () => { failed = false; draw(); community().then(hook, () => { failed = true; draw(); }); }; }
  else if (wait) { text = "Checking if you're still sharing"; act = "Stop"; danger = true; f = () => stop(); }
  else if (ended) { text = ended; act = "OK"; f = () => { ended = ""; draw(); }; }
  if (!text) { bar?.remove(); bar = null; lastBar = ""; return; }
  if (!bar) {
    if (!D.getElementById("live-css")) { const s = D.createElement("style"); s.id = "live-css"; s.textContent = "#map-live{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;background:#1d2a35;border-radius:12px;box-shadow:0 0 0 1px #a5d3ff66,0 8px 24px #0008;padding:4px 4px 4px 14px;font-size:.9375rem;font-weight:500;line-height:1.3;min-height:52px}#map-live>.i{width:20px;height:20px;color:var(--hot)}#map-live span{overflow-wrap:anywhere}#map-live .btn{min-height:44px}body>#map-live{position:fixed;z-index:9;top:calc(var(--top,56px) + var(--st,0px) + 8px);left:12px;right:12px;max-width:520px;margin:0 auto}"; D.head.append(s); }
    bar = D.createElement("div"); bar.id = "map-live"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Location sharing");
    const i = D.createElementNS(NS, "svg"), u = D.createElementNS(NS, "use"), t = D.createElement("span"), b = D.createElement("button"); i.setAttribute("class", "i"); i.setAttribute("aria-hidden", "true"); u.setAttribute("href", "#i-locate"); i.append(u); t.setAttribute("role", "status"); b.type = "button"; b.className = "btn"; bar.append(i, t, b); (D.getElementById("liveSlot") || D.body).append(bar);
  }
  const [, t, b] = bar.children, key = text.replace(/, [\dhmin ]+ left/, ""); t.setAttribute("aria-live", key === lastBar ? "off" : "polite"); lastBar = key; if (t.textContent !== text) t.textContent = text;
  b.hidden = !act; if (b.textContent !== act) b.textContent = act; b.classList.toggle("danger", danger); b.onclick = f;
}

/* ---------- life ---------- */
function community() { if (W.Community) return Promise.resolve(); return Promise.resolve(load ? load("community.js") : false).then(ok => { if (!W.Community) throw new Error(ok ? "empty" : "not loaded"); }); }
function hook() { if (hooked || !W.Community) return; hooked = true; failed = false; W.Community.onChange?.(sync); Promise.resolve(W.Community.ready).then(sync, sync); sync(); }
async function start(need) {
  load = need || load; if (!set()) { let n = 0; const t = setInterval(() => { if (W.Community || ++n > 1200) { clearInterval(t); hook(); } }, 1500); return; }
  setTimeout(() => { slow = true; draw(); }, 800); draw();
  /* someone who never signed in on this device can't be sharing from it: leave the file for the Hub to fetch */
  if (!note() && !store.get("bike.community.stop") && !store.get("bike.community.session")) { const t = setInterval(() => { if (W.Community) { clearInterval(t); hook(); } }, 1000); return; }
  try { await community(); hook(); } catch { failed = true; draw(); const again = () => { if (hooked) return removeEventListener("online", again); community().then(hook, () => {}); }; addEventListener("online", again); }
}
/* the page is going away: say stop while it still can. Community keeps trying on the next visit when this didn't get through */
addEventListener("pagehide", () => { if (!share?.mine && !starting) return; const n = note(); if (n) store.set(NOTE, JSON.stringify({ ...n, closed: 1 })); if (share) share.mine = false; gps.show = false; drop(); ask("stopLive"); });
addEventListener("pageshow", e => { if (e.persisted) sync(); });
D.addEventListener("visibilitychange", () => { if (!D.hidden && hooked) { sync(); send(); } });

W.LiveBar = { start, begin, stop: () => stop(), hook, find: () => find(), rest, gps, on(f) { hears.add(f); return () => hears.delete(f); }, focus() { bar?.querySelector("button")?.focus({ preventScroll: true }); },
  now: () => share && !stopping && !trouble ? { state: "on", groupId: share.groupId, group: share.group || "your group", until: share.until, mine: share.mine } : { state: stopping || trouble || set() && W.Community && live().state === "checking" ? "checking" : "off" } };
})();

;(window.BYB_PARTS=window.BYB_PARTS||{})["ui/live-bar.js"]="ed92f88542d5";
