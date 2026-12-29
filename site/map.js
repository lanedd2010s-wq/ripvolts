/* Rip Volts: ride map. Plain script, canvas, no libraries, no tiles, no network.
   window.RideMap = { create(el,opts), locate(), watch(cb), words, glyph(kind) -> the little sign on a pin }
   See CONTRACT4.md for the data formats. Extra, optional parts are listed above create(). */
(function () {
"use strict";

/* ---------- small helpers ---------- */
var RAD = Math.PI / 180, EARTH = 40075016.686;
function wx(lon) { return (lon + 180) / 360 * 256; }
function wy(lat) { lat = Math.max(-85, Math.min(85, lat)); var s = Math.sin(lat * RAD); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 256; }
function unLon(x) { return x / 256 * 360 - 180; }
function unLat(y) { return Math.atan(Math.sinh(Math.PI * (1 - 2 * y / 256))) / RAD; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function num(v) { return typeof v === "number" && isFinite(v); }
function okPos(p) { return !!p && num(p.lon) && num(p.lat) && Math.abs(p.lon) <= 180 && Math.abs(p.lat) <= 85; }
function clock() { return performance.now(); }
function str(v) { return v == null ? "" : String(v); }
function stops(z, zs, vs) {
  if (z <= zs[0]) return vs[0];
  for (var i = 1; i < zs.length; i++) if (z <= zs[i]) return vs[i - 1] + (vs[i] - vs[i - 1]) * (z - zs[i - 1]) / (zs[i] - zs[i - 1]);
  return vs[vs.length - 1];
}
function calm() { return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
function later(f) { setTimeout(f, 0); }
function mk(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function svg(paths, size, box) { /* paths: [d, fill, stroke, width] */
  var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg");
  s.setAttribute("viewBox", box || "0 0 24 24"); s.setAttribute("width", size); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
  paths.forEach(function (p) {
    var e = document.createElementNS(ns, "path"); e.setAttribute("d", p[0]); e.setAttribute("fill", p[1] || "none"); e.setAttribute("stroke", p[2] || "none");
    e.setAttribute("stroke-width", p[3] || 2); e.setAttribute("stroke-linecap", "round"); e.setAttribute("stroke-linejoin", "round"); s.appendChild(e);
  });
  return s;
}

/* ---------- looks: black and graphite first, light second ---------- */
var THEMES = {
  dark: {
    accent: "#d62f45",
    sea: "#0a121a", shore: "#2b3944", shallow: "rgba(58,84,106,.20)", land: "#191b1e", beyond: "#121417", park: "#1c2622", county: "rgba(255,255,255,.11)",
    road1: "#a3a7ae", edge1: "#0d0e10", thin1: "#868a91", road2: "#5b5f66", edge2: "#0f1012", thin2: "#484b51", road3: "#3b3e44", edge3: "#111214", thin3: "#303338",
    text: "#f3f4f6", soft: "#b7bbc1", countyText: "#7f838a", parkText: "#86a593", roadText: "#c3c6cb", halo: "rgba(15,16,18,.92)",
    i: ["#dcdfe3", "#111214", "#0d0e10"], u: ["#2a2d31", "#f1f2f4", "#8e9298"], s: ["#212327", "#c5c8cd", "#5f636a"],
    shop: ["#eceef0", "#16171a", "#0c0d0f"], charge: ["#b9bdc3", "#16171a", "#0c0d0f"], place: ["#555a61", "#ffffff", "#0c0d0f"], person: "#f3f4f6", ride: ["#d62f45", "#ffffff", "#0c0d0f"],
    surface: "#222529", ink: "#f3f4f6", dim: "#b0b4ba", line: "rgba(255,255,255,.13)", press: "#30343a", glass: "rgba(12,13,15,.78)", shadow: "rgba(0,0,0,.7)"
  },
  light: {
    accent: "#c8102e",
    sea: "#bccdd8", shore: "#a2b7c5", shallow: "rgba(226,235,241,.6)", land: "#f3f2ef", beyond: "#e7e6e2", park: "#dbe4d5", county: "rgba(60,62,70,.20)",
    road1: "#85898f", edge1: "#5d6167", thin1: "#8d9197", road2: "#ffffff", edge2: "#b3b1ab", thin2: "#b5b3ad", road3: "#ffffff", edge3: "#cbc9c3", thin3: "#cccac4",
    text: "#1c1e21", soft: "#4f5257", countyText: "#74767b", parkText: "#3f6547", roadText: "#46494e", halo: "rgba(249,248,246,.93)",
    i: ["#2b2e33", "#ffffff", "#ffffff"], u: ["#ffffff", "#1c1e21", "#1c1e21"], s: ["#ffffff", "#46494e", "#8a8c90"],
    shop: ["#24272b", "#ffffff", "#ffffff"], charge: ["#565b62", "#ffffff", "#ffffff"], place: ["#6f747b", "#ffffff", "#ffffff"], person: "#ffffff", ride: ["#c8102e", "#ffffff", "#ffffff"],
    surface: "#ffffff", ink: "#17181a", dim: "#55585e", line: "rgba(20,24,30,.16)", press: "#efeeeb", glass: "rgba(249,248,246,.86)", shadow: "rgba(20,24,30,.40)"
  }
};
var KIND = {
  park:   { on: "parks",  look: "place",  say: "Park",     d: "M12 2 6.4 9.3h2.7L5 15.4h5.5V21h3v-5.6H19l-4.1-6.1h2.7z" },
  track:  { on: "parks",  look: "place",  say: "Track",    d: "M5 3h2v18H5zM8 4h12v9H8zM11 4v3h3V4zM17 4v3h3V4zM8 7v3h3V7zM14 7v3h3V7zM11 10v3h3v-3zM17 10v3h3v-3z" },
  trail:  { on: "parks",  look: "place",  say: "Trail",    d: "M2.2 19.5 9 6.5l3.7 6.8 2.4-4L21.8 19.5z" },
  shop:   { on: "shops",  look: "shop",   say: "Shop",     d: "M4 4h16l1.6 5.4H2.4zM4 11h16v9h-5.6v-5.6H9.6V20H4z" },
  charge: { on: "charge", look: "charge", say: "Charging", d: "M13.6 2 5 13.6h5.7L9.4 22 19 9.9h-6.1z" }
};
var RIDE = "M4.6 2.6h2.2v18.8H4.6zM8 3.6h13l-3.4 5 3.4 5H8z";
var EMOTO = { yes: "E-motos allowed", ask: "Ask first about e-motos", no: "E-motos not allowed" };
function kindOf(o) { return Object.prototype.hasOwnProperty.call(KIND, o.kind) ? KIND[o.kind] : KIND.park; }

var CSS =
".rm{position:absolute;inset:0;overflow:hidden;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;--sh:0 1px 2px rgba(0,0,0,.22),0 6px 18px rgba(0,0,0,.2);color:var(--i);font-size:16px;line-height:1.35;text-align:left}" +
".rm *{box-sizing:border-box}.rm [hidden]{display:none!important}" +
".rm>canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block;outline:0;cursor:grab}.rm>canvas.drag{cursor:grabbing}.rm>canvas.hit{cursor:pointer}.rm.pick>canvas{cursor:crosshair}" +
".rm>canvas:focus-visible{outline:3px solid var(--i);outline-offset:-3px}" +
".rm button{font:inherit;color:inherit;margin:0;min-width:44px;min-height:44px;cursor:pointer;touch-action:manipulation}.rm button:focus-visible{outline:3px solid var(--i);outline-offset:2px}" +
".rm-ctl{position:absolute;right:calc(12px + var(--pr,0px));top:calc(12px + var(--pt,0px));display:flex;flex-direction:column;align-items:center;gap:10px}" +
".rm-n{width:36px;height:36px;border-radius:50%;background:var(--f);box-shadow:var(--sh);border:1px solid var(--l);display:grid;place-items:center}" +
".rm-z{display:flex;flex-direction:column;background:var(--f);border:1px solid var(--l);border-radius:8px;box-shadow:var(--sh);overflow:hidden}.rm-z button{border:0;background:none;padding:0;display:grid;place-items:center}.rm-z button+button{border-top:1px solid var(--l)}.rm .rm-z button:focus-visible{outline-offset:-3px}" +
".rm-z button[aria-disabled=true]{opacity:.38;cursor:default}" +
".rm-l{border:1px solid var(--l);background:var(--f);border-radius:8px;box-shadow:var(--sh);padding:0;display:grid;place-items:center;width:46px;height:46px}.rm-l.on svg path:last-child{fill:var(--a);stroke:var(--a)}.rm-l.busy svg{animation:rmspin 1.2s linear infinite}" +
"@media(hover:hover){.rm button:hover{background:var(--h)}.rm .rm-row button.go:hover{background:var(--a);filter:brightness(1.12)}}" +
".rm-foot{position:absolute;left:calc(12px + var(--pl,0px));right:calc(12px + var(--pr,0px));bottom:calc(8px + var(--pb,0px));display:flex;justify-content:space-between;align-items:flex-end;gap:12px;pointer-events:none}" +
".rm-s{font-size:12px;font-weight:600;line-height:1;background:var(--g);border-radius:4px;padding:5px 6px;white-space:nowrap;flex:none}.rm-s i{display:block;height:5px;margin-top:3px;border:solid var(--i);border-width:0 1.5px 1.5px}" +
".rm button.rm-c{font-size:11px;line-height:1.3;color:var(--d);background:var(--g);border:0;border-radius:4px;padding:3px 6px;min-width:0;min-height:0;text-align:right;max-width:min(66%,34rem);overflow-wrap:anywhere;pointer-events:auto;position:relative;cursor:pointer}.rm button.rm-c:disabled{cursor:default;pointer-events:none}.rm-c.fold:after{content:'';position:absolute;right:-12px;bottom:-8px;width:88px;height:44px}" +
".rm-me{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;will-change:transform}.rm-me b,.rm-me u{position:absolute;border-radius:50%}.rm-me b{left:-10px;top:-10px;width:20px;height:20px;background:var(--a);border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.6)}" +
".rm-me u{left:-24px;top:-24px;width:48px;height:48px;background:var(--a);opacity:.3;animation:rmpulse 2.8s ease-out infinite}.rm-me.set b{background:#fff;border-color:var(--a)}.rm-me.set u{display:none}" +
"@keyframes rmpulse{0%{transform:scale(.4);opacity:.42}78%,100%{transform:scale(1.3);opacity:0}}@keyframes rmspin{to{transform:rotate(360deg)}}" +
"@media(prefers-reduced-motion:reduce){.rm-me u{animation:none;opacity:.24;transform:scale(.8)}.rm-l.busy svg{animation:none;opacity:.45}}" +
".rm-pin{position:absolute;pointer-events:none;width:36px;height:46px;margin:-44px 0 0 -18px;filter:drop-shadow(0 3px 5px rgba(0,0,0,.5))}" +
".rm-card{position:absolute;left:calc(12px + var(--pl,0px));right:calc(12px + var(--pr,0px));bottom:calc(46px + var(--pb,0px));max-width:26rem;margin:0 auto;background:var(--f);border:1px solid var(--l);border-radius:10px;box-shadow:var(--sh);padding:14px 16px;display:flex;flex-direction:column;gap:12px}" +
".rm-card p{margin:0}.rm-card p:first-child{font-weight:600}.rm-card p+p{color:var(--d);font-size:15px;margin-top:-8px}.rm-row{display:flex;gap:8px;flex-wrap:wrap}.rm-row button{flex:1 1 auto;border:1px solid var(--l);background:none;border-radius:6px;padding:8px 14px;font-weight:600}.rm-row button.go{background:var(--a);color:var(--oa);border-color:transparent}.rm-row button:disabled{opacity:.4;cursor:default}" +
".rm-many{list-style:none;margin:0 -8px;padding:0;overflow:auto;max-height:min(15rem,40vh)}.rm-many button{display:block;width:100%;text-align:left;border:0;background:none;border-radius:6px;padding:8px}.rm-many small{display:block;color:var(--d);font-size:14px}" +
".rm-hint{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:var(--i);color:var(--f);border-radius:6px;padding:9px 14px;font-weight:600;font-size:15px;pointer-events:none;opacity:0;transition:opacity .2s;text-align:center;max-width:80%}.rm-hint.on{opacity:.94}" +
".rm-vh{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}" +
".rm-open{position:absolute;left:calc(12px + var(--pl,0px));top:calc(12px + var(--pt,0px));background:var(--f);border:1px solid var(--l);border-radius:8px;box-shadow:var(--sh);padding:8px 14px;font-weight:600}" +
".rm button.rm-open:not(:focus):not([aria-expanded=true]){width:1px;height:1px;min-width:0;min-height:0;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}" +
".rm-list.show{position:absolute;left:calc(12px + var(--pl,0px));top:calc(64px + var(--pt,0px));width:min(20rem,calc(100% - 84px));max-height:calc(100% - 124px);overflow:auto;background:var(--f);border:1px solid var(--l);border-radius:10px;box-shadow:var(--sh);padding:8px}" +
".rm-list h3{font:inherit;font-weight:700;margin:4px 8px}.rm-list ul{list-style:none;margin:0;padding:0}.rm-list button{display:block;width:100%;text-align:left;border:0;background:none;border-radius:6px;padding:8px}" +
".rm-none{position:absolute;inset:0;display:grid;place-items:center;padding:24px;text-align:center;background:var(--f)}";

/* ---------- geometry ---------- */
function toWorld(list) {
  var out = new Float64Array(list.length * 2), n = 0, i, p;
  for (i = 0; i < list.length; i++) { p = list[i]; if (!p || !num(p[0]) || !num(p[1])) continue; out[n++] = wx(p[0]); out[n++] = wy(p[1]); }
  return n === out.length ? out : out.slice(0, n);
}
function boxOf(a, i0, i1) {
  var b = [Infinity, Infinity, -Infinity, -Infinity];
  for (var i = i0; i <= i1; i++) { var x = a[2 * i], y = a[2 * i + 1]; if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; }
  return b;
}
function hits(b, c) { return b[0] <= c[2] && b[2] >= c[0] && b[1] <= c[3] && b[3] >= c[1]; }
function inside(b, c) { return b[0] >= c[0] && b[2] <= c[2] && b[1] >= c[1] && b[3] <= c[3]; }

/* Douglas-Peucker without recursion */
function thin(a, tol) {
  var n = a.length / 2; if (n < 4 || tol <= 0) return a;
  var keep = new Uint8Array(n), stack = [0, n - 1], t2 = tol * tol, i, cnt = 0; keep[0] = keep[n - 1] = 1;
  if (a[0] === a[2 * n - 2] && a[1] === a[2 * n - 1]) { /* ring: split at the far point */
    var far = 0, fd = -1; for (i = 1; i < n - 1; i++) { var ex = a[2 * i] - a[0], ey = a[2 * i + 1] - a[1], e2 = ex * ex + ey * ey; if (e2 > fd) { fd = e2; far = i; } }
    keep[far] = 1; stack = [0, far, far, n - 1];
  }
  while (stack.length) {
    var q = stack.pop(), p = stack.pop(), best = -1, bi = 0, ax = a[2 * p], ay = a[2 * p + 1], dx = a[2 * q] - ax, dy = a[2 * q + 1] - ay, l2 = dx * dx + dy * dy;
    for (i = p + 1; i < q; i++) {
      var ux = a[2 * i] - ax, uy = a[2 * i + 1] - ay, d;
      if (l2 > 0) { var t = clamp((ux * dx + uy * dy) / l2, 0, 1); ux -= t * dx; uy -= t * dy; }
      d = ux * ux + uy * uy; if (d > best) { best = d; bi = i; }
    }
    if (best > t2) { keep[bi] = 1; stack.push(p, bi, bi, q); }
  }
  for (i = 0; i < n; i++) cnt += keep[i];
  var out = new Float64Array(cnt * 2), k = 0;
  for (i = 0; i < n; i++) if (keep[i]) { out[k++] = a[2 * i]; out[k++] = a[2 * i + 1]; }
  return out;
}
/* cut a filled ring to a box (Sutherland-Hodgman); the box sits outside the picture so its edge never shows */
function cutRing(a, c) {
  var src = a, side, i, n, out, px, py, qx, qy, pin, qin, t;
  for (side = 0; side < 4; side++) {
    out = []; n = src.length / 2; if (!n) return src;
    px = src[2 * n - 2]; py = src[2 * n - 1]; pin = side === 0 ? px >= c[0] : side === 1 ? px <= c[2] : side === 2 ? py >= c[1] : py <= c[3];
    for (i = 0; i < n; i++) {
      qx = src[2 * i]; qy = src[2 * i + 1]; qin = side === 0 ? qx >= c[0] : side === 1 ? qx <= c[2] : side === 2 ? qy >= c[1] : qy <= c[3];
      if (qin !== pin) {
        if (side < 2) { var X = side ? c[2] : c[0]; t = (X - px) / (qx - px); out.push(X, py + t * (qy - py)); }
        else { var Y = side === 3 ? c[3] : c[1]; t = (Y - py) / (qy - py); out.push(px + t * (qx - px), Y); }
      }
      if (qin) out.push(qx, qy);
      px = qx; py = qy; pin = qin;
    }
    src = out;
  }
  return src;
}
function inRing(a, x, y) {
  var c = false, n = a.length / 2, i, j;
  for (i = 0, j = n - 1; i < n; j = i++) { var yi = a[2 * i + 1], yj = a[2 * j + 1]; if ((yi > y) !== (yj > y) && x < (a[2 * j] - a[2 * i]) * (y - yi) / (yj - yi) + a[2 * i]) c = !c; }
  return c;
}
function ringMid(a) { /* middle of the area; ok is false when that falls outside the shape */
  var n = a.length / 2, s = 0, x = 0, y = 0, i, j, ox = a[0], oy = a[1];
  for (i = 0, j = n - 1; i < n; j = i++) { var x0 = a[2 * j] - ox, y0 = a[2 * j + 1] - oy, x1 = a[2 * i] - ox, y1 = a[2 * i + 1] - oy, f = x0 * y1 - x1 * y0; s += f; x += (x0 + x1) * f; y += (y0 + y1) * f; }
  if (!s) return null; x = x / (3 * s) + ox; y = y / (3 * s) + oy;
  return { x: x, y: y, ok: inRing(a, x, y) };
}
function flip(a) { var n = a.length, b = new Float64Array(n); for (var i = 0; i < n; i += 2) { b[i] = a[n - 2 - i]; b[i + 1] = a[n - 1 - i]; } return b; }
/* join pieces of the same road end to end, taking the straightest way on, so names and signs can be spaced evenly */
function joinRoads(roads) {
  var groups = new Map(), out = [];
  function key(x, y) { return Math.round(x * 2e5) + "," + Math.round(y * 2e5); }
  roads.forEach(function (r) { var a = toWorld(r && r.line || []); if (a.length < 4) return; var k = r.k === 1 || r.k === 2 ? r.k : 3, name = str(r.name).trim(), q = k + "|" + name; if (!groups.has(q)) groups.set(q, { k: k, name: name, l: [] }); groups.get(q).l.push(a); });
  groups.forEach(function (G) {
    var L = G.l, used = new Uint8Array(L.length), ends = new Map();
    L.forEach(function (a, i) { var n = a.length; [key(a[0], a[1]), key(a[n - 2], a[n - 1])].forEach(function (k) { if (!ends.has(k)) ends.set(k, []); ends.get(k).push(i); }); });
    function next(x, y, dx, dy) {
      var best = null, bc = 0.35, k = key(x, y); /* a cosine: no sharp turns */
      (ends.get(k) || []).forEach(function (i) {
        if (used[i]) return; var a = L[i], n = a.length, fwd = key(a[0], a[1]) === k;
        var ex = fwd ? a[2] - a[0] : a[n - 4] - a[n - 2], ey = fwd ? a[3] - a[1] : a[n - 3] - a[n - 1], c = (ex * dx + ey * dy) / ((Math.hypot(ex, ey) * Math.hypot(dx, dy)) || 1);
        if (c > bc) { bc = c; best = { i: i, fwd: fwd }; }
      });
      return best;
    }
    L.forEach(function (a, i) {
      if (used[i]) return; used[i] = 1; var parts = [a], pass, cur, m, n;
      for (pass = 0; pass < 2; pass++) {
        if (pass) parts = parts.reverse().map(flip); cur = parts[parts.length - 1];
        for (;;) { n = cur.length; m = next(cur[n - 2], cur[n - 1], cur[n - 2] - cur[n - 4], cur[n - 1] - cur[n - 3]); if (!m) break; used[m.i] = 1; cur = m.fwd ? L[m.i] : flip(L[m.i]); parts.push(cur); }
      }
      var len = parts.reduce(function (s, p) { return s + p.length - 2; }, 2), b = new Float64Array(len), at = 0;
      parts.forEach(function (p, j) { b.set(j ? p.subarray(2) : p, at); at += p.length - (j ? 2 : 0); });
      out.push({ k: G.k, name: G.name, a: b });
    });
  });
  return out;
}
/* "I-4;US 92" gives signs; "Polk Parkway" gives words */
function readName(name) {
  var refs = [], words = "";
  str(name).split(/[;,\/]/).forEach(function (s) {
    s = s.trim(); if (!s) return; var m, kind = (/\b(Alt|Bus)\b/i.exec(s) || [])[1]; kind = kind ? " " + kind.charAt(0).toUpperCase() + kind.slice(1).toLowerCase() : ""; /* US 19 Alt is another road than US 19 */
    if ((m = /^(?:I|Interstate)[\s-]*(\d{1,3})\b/i.exec(s))) refs.push(["i", m[1]]);
    else if ((m = /^U\.?\s?S\.?(?:\s*(?:Highway|Hwy|Route|Rte))?[\s-]*(\d{1,3}[A-Z]?)\b/i.exec(s))) refs.push(["u", m[1] + kind]);
    else if ((m = /^(?:S\.?R\.?|FL|State\s*(?:Road|Rd|Route|Hwy|Highway)|Toll|FL\s*Toll)[\s-]*(A1A|\d{1,4}[A-Z]?)\b/i.exec(s))) refs.push(["s", m[1] + kind]);
    else words = words || s;
  });
  return { refs: refs.slice(0, 2), words: words };
}

/* Alabama and Georgia, very roughly, so the ground north of Florida doesn't look like water. Its south side runs under Florida and never shows. */
var BEYOND = [[-90, 30.32], [-88.4, 30.34], [-88.1, 30.24], [-87.52, 30.28], [-87.3, 30.75], [-85, 30.78], [-84.7, 30.55], [-82.4, 30.42], [-82.05, 30.3], [-81.8, 30.6], [-81.44, 30.706], [-81.4, 31.0], [-81.15, 31.6], [-80.8, 32.1], [-79.5, 33], [-79.5, 36], [-90, 36], [-90, 30.32]];
var LEVELS = [7.4, 9.2, 11.2, 99]; /* zoom where each level of detail stops */
function World(data) {
  this.levels = [];
  function rings(list) { return (Array.isArray(list) ? list : []).map(function (r) { var ring = Array.isArray(r) ? r : r && r.ring; return { a: toWorld(ring || []), name: str(r && r.name) }; }).filter(function (r) { return r.a.length >= 6; }).map(function (r) { r.b = boxOf(r.a, 0, r.a.length / 2 - 1); return r; }); }
  this.beyond = rings([BEYOND]); this.coast = rings(data.coast); this.water = rings(data.water); this.parks = rings(data.parks); this.counties = rings(data.counties);
  this.roads = joinRoads(Array.isArray(data.roads) ? data.roads : []);
  this.roads.forEach(function (r) { var n = readName(r.name); r.refs = n.refs; r.words = n.words; });
  this.cities = (Array.isArray(data.cities) ? data.cities : []).filter(okPos).map(function (c) { return { name: str(c.name), x: wx(c.lon), y: wy(c.lat), rank: num(c.rank) ? clamp(Math.round(c.rank), 1, 6) : 4 }; }).sort(function (a, b) { return a.rank - b.rank; });
  this.parks.concat(this.counties).forEach(function (r) { r.mid = ringMid(r.a); });
  var b = data.bounds; if (!Array.isArray(b) || b.length < 4 || !b.slice(0, 4).every(num)) b = [-87.7, 24.4, -79.9, 31.1];
  this.lonlat = b; this.box = [wx(b[0]), wy(b[3]), wx(b[2]), wy(b[1])];
}
World.prototype.level = function (z) { var i = 0; while (z > LEVELS[i]) i++; return this.levels[i] || (this.levels[i] = this.build(i)); };
World.prototype.build = function (i) {
  var last = i === LEVELS.length - 1, px = 1 / Math.pow(2, last ? 15 : LEVELS[i]), tol = last ? 0 : 0.45 * px, small = last ? 0 : 2.2 * px;
  function rings(list) { var out = []; list.forEach(function (r) { if (Math.max(r.b[2] - r.b[0], r.b[3] - r.b[1]) < small) return; var a = thin(r.a, tol); if (a.length >= 6) out.push({ a: a, b: r.b }); }); return out; }
  var lines = [], bits = { 1: [], 2: [], 3: [] };
  this.roads.forEach(function (r, id) {
    if (r.k === 3 && i === 0) return;
    var a = thin(r.a, tol), n = a.length / 2, cum = new Float64Array(n), j;
    for (j = 1; j < n; j++) cum[j] = cum[j - 1] + Math.hypot(a[2 * j] - a[2 * j - 2], a[2 * j + 1] - a[2 * j - 1]);
    for (j = 0; j < n - 1; j += 32) { var e = Math.min(n - 1, j + 32); bits[r.k].push({ a: a, i: j, j: e, b: boxOf(a, j, e) }); }
    if (r.name) lines.push({ id: id, a: a, cum: cum, len: cum[n - 1], b: boxOf(a, 0, n - 1), r: r });
  });
  lines.sort(function (p, q) { return p.r.k - q.r.k || q.len - p.len; });
  return { coast: rings(this.coast), water: rings(this.water), parks: rings(this.parks), counties: rings(this.counties), bits: bits, lines: lines };
};

/* ---------- where am I ---------- */
var lastTap = -1e9;
["pointerup", "click", "keydown", "touchend"].forEach(function (t) { window.addEventListener(t, function (e) { if (e.isTrusted) lastTap = clock(); }, { capture: true, passive: true }); });
function tapped() { var u = navigator.userActivation; return !!(u && u.isActive) || clock() - lastTap < 8000; }

var WORDS = {
  blocked: "This page isn't allowed to use your location. It works in the app.",
  denied: "You said no to location, so the map can't find you. You can change that in your browser or phone settings.",
  nosignal: "Your device can't get a location signal right now. Try again outside or by a window.",
  timeout: "Finding you took too long. Try again.",
  off: "Location is switched off on this device. Turn it on in settings, then try again.",
  tap: "Tap the location button and the map will look for you."
};
function fail(why) { return { ok: false, lon: null, lat: null, acc: null, why: why, message: WORDS[why] }; }
function good(p) {
  var c = p && p.coords; if (!c || !num(c.longitude) || !num(c.latitude)) return fail("nosignal");
  return { ok: true, lon: c.longitude, lat: c.latitude, acc: num(c.accuracy) ? c.accuracy : null, why: null, message: "" };
}
function plugin() {
  var C = window.Capacitor; if (!C) return null;
  try { if (typeof C.isNativePlatform === "function" && !C.isNativePlatform()) return null; } catch (e) { /* older shells */ }
  var G = C.Plugins && C.Plugins.Geolocation; return G && typeof G.getCurrentPosition === "function" ? G : null;
}
function framed() { try { return window.top !== window; } catch (e) { return true; } }
function hostBlocks() {
  if (!navigator.geolocation || window.isSecureContext === false) return true;
  var P = document.permissionsPolicy || document.featurePolicy;
  try { return !!(P && typeof P.allowsFeature === "function" && !P.allowsFeature("geolocation")); } catch (e) { return false; }
}
function whyOf(err, started) {
  var code = err && err.code, m = (str(err && (err.message || err.errorMessage)) + " " + str(code)).toLowerCase();
  if (/permissions? policy|feature policy|secure origin|does not have permission/.test(m)) return "blocked";
  if (/services? (are |is )?(not enabled|disabled|off)|gloc-0007/.test(m)) return "off";
  if (code === 1 || /denied|not authori[sz]ed|gloc-0003/.test(m)) return framed() && !plugin() && clock() - started < 250 ? "blocked" : "denied"; /* nobody answers a prompt that fast */
  if (code === 3 || /time ?out|timed out|gloc-0010/.test(m)) return "timeout";
  return "nosignal";
}
function allow(G) { /* ask for the phone's own permission through the app shell */
  function yes(s) { return !!s && (s.location === "granted" || s.coarseLocation === "granted"); }
  if (!G.checkPermissions) return Promise.resolve(true);
  return G.checkPermissions().then(function (s) { return yes(s) || !G.requestPermissions ? yes(s) : G.requestPermissions({ permissions: ["location", "coarseLocation"] }).then(yes); });
}
function once(high, ms) {
  var o = { enableHighAccuracy: high, timeout: ms, maximumAge: high ? 5000 : 60000 }, G = plugin(), t0 = clock();
  return new Promise(function (done) {
    var guard = setTimeout(function () { done(fail("timeout")); }, 75000); /* some web views never answer; long, because a person may be reading the prompt */
    function end(r) { clearTimeout(guard); done(r); }
    function bad(e) { end(fail(whyOf(e, t0))); }
    try {
      if (G) allow(G).then(function (ok) { return ok ? G.getCurrentPosition(o).then(function (p) { end(good(p)); }) : end(fail("denied")); }).catch(bad);
      else navigator.geolocation.getCurrentPosition(function (p) { end(good(p)); }, bad, o);
    } catch (e) { bad(e); }
  });
}
function locate() {
  if (!tapped()) return Promise.resolve(fail("tap"));
  if (!plugin() && hostBlocks()) return Promise.resolve(fail("blocked"));
  return once(true, 12000).then(function (r) { return r.ok || (r.why !== "timeout" && r.why !== "nosignal") ? r : once(false, 8000).then(function (s) { return s.ok ? s : r; }); });
}
function watch(cb, opt) { /* opt.resume: no tap needed. Only for going on after a reload, when location is already allowed */
  var over = false, id = null, G = plugin(), t0 = clock(), o = { enableHighAccuracy: true, timeout: 20000, maximumAge: 3000 };
  function tell(r) { if (!over) try { cb(r); } catch (e) { later(function () { throw e; }); } }
  function bad(e) { tell(fail(whyOf(e, t0))); }
  function clear() { if (id == null) return; try { if (G) { var p = G.clearWatch({ id: id }); if (p && p.catch) p.catch(function () {}); } else navigator.geolocation.clearWatch(id); } catch (e) { /* already gone */ } id = null; }
  if (!(opt && opt.resume) && !tapped()) later(function () { tell(fail("tap")); });
  else if (!G && hostBlocks()) later(function () { tell(fail("blocked")); });
  else try {
    if (G) allow(G).then(function (ok) {
      if (over) return; if (!ok) return tell(fail("denied"));
      return G.watchPosition(o, function (p, e) { if (e || !p) bad(e); else tell(good(p)); }).then(function (n) { id = n; if (over) clear(); });
    }).catch(bad);
    else id = navigator.geolocation.watchPosition(function (p) { tell(good(p)); }, bad, o);
  } catch (e) { bad(e); }
  return function stop() { over = true; clear(); };
}

/* ---------- the map ----------
   opts: data, spots, theme, and if wanted: events, people, layers, view {lon,lat,zoom},
     gestures "auto"|"full"|"page" (page: one finger scrolls the page, two move the map; auto picks page when the map is small),
     controls false, locate false (hide "center on me").
   theme: "dark" | "light" | "auto", or an object { name:"dark", accent:"#...", any key of THEMES }.
   face: a narrow font for the names and signs, such as "Barlow Condensed" (weights 500, 600, 800). Big cities then stand in slanted capitals.
   Theme keys for pins, each [pin, sign on it, edge]: shop, charge, place, ride.
   setLayers({me,people,events,shops,parks,charge}). On at the start: me, people, events, shops. "parks" covers parks, tracks and trails;
     they come up by themselves while a meeting point is picked. "spots" sets shops, parks and charge together.
   Extras: setSpots, setGestures(mode), setPadding({top,right,bottom,left}), select(id|null), getView(), getMe(), on("me",cb).
   A dot the person placed by hand has manual:true. It stays on the device: never send it anywhere.
   on(...) returns a function that stops listening. pick(cb) returns a function that cancels; cb gets {lon,lat[,spotId,name]} or null. */
function create(el, opts) {
  opts = opts || {};
  var data = opts.data || window.FL_MAP, W = 0, H = 0, D = 1, dead = false, T = THEMES.dark, offs = [], subs = {};
  if (!document.getElementById("rm-css")) { var st = mk("style"); st.id = "rm-css"; st.textContent = CSS; document.head.appendChild(st); }
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  var root = mk("div", "rm"); el.appendChild(root);
  function on(t, name, f, o) { t.addEventListener(name, f, o); offs.push(function () { t.removeEventListener(name, f, o); }); }

  var cv = mk("canvas"), g = cv.getContext("2d", { alpha: false }), base = document.createElement("canvas"), bg = base.getContext("2d", { alpha: false });
  cv.tabIndex = 0; cv.setAttribute("role", "application"); cv.setAttribute("aria-roledescription", "map"); cv.setAttribute("aria-label", "Ride map"); root.appendChild(cv);
  var world = new World(data || {}), hasMap = world.coast.length + world.roads.length > 0;

  /* view: middle in world units, and zoom. px = (world - middle) * 2^zoom */
  var cx = 0, cy = 0, z = 8, placed = false, zMin = 5, zMax = 15.5, pad = { top: 0, right: 0, bottom: 0, left: 0 }, cardH = 0;
  var buf = { ok: false, cx: 0, cy: 0, z: 0, w: 0, h: 0, ex: 0, ey: 0 }, slow = 19, drew = false, moving = false, anim = null, raf = 0, lastFrame = 0;
  var spots = [], events = [], people = [], layers = { me: true, people: true, events: true, shops: true, parks: false, charge: false }, sel = null, hover = null, me = null, meDraw = null;
  var avoid = [], went = false, groups = [], groupKey = "", labels = new Map(), labelsDirty = true, sprites = new Map(), widths = new Map();
  var gestures = opts.gestures || "auto", picking = null, family = getComputedStyle(el).fontFamily || "sans-serif", stats = { frames: 0, grounds: 0 }, face = opts.face ? "\"" + String(opts.face).replace(/["\\]/g, "") + "\"," : "", FS = face ? 1.18 : 1, PIN = 1.22, PICKED = 1.62;
  if (face && document.fonts && document.fonts.load) ["500", "600", "italic 800", "800"].forEach(function (w) { document.fonts.load(w + " 16px " + face.slice(0, -1)).catch(function () {}); });
  var zoomGoal = null, wheelTo = null, keyGoal = null, follow = false, tellNext = false;

  function S() { return Math.pow(2, z); }
  function sx(x) { return (x - cx) * S() + W / 2; }
  function sy(y) { return (y - cy) * S() + H / 2; }
  function at(px, py) { return { lon: unLon(cx + (px - W / 2) / S()), lat: unLat(cy + (py - H / 2) / S()) }; }
  function mpp() { return EARTH * Math.cos(unLat(cy) * RAD) / (256 * S()); }
  function tidy() { z = clamp(z, zMin, zMax); cx = clamp(cx, world.box[0], world.box[2]); cy = clamp(cy, world.box[1], world.box[3]); }
  function zoomAt(nz, px, py) { nz = clamp(nz, zMin, zMax); var a = S(), b = Math.pow(2, nz); cx += (px - W / 2) * (1 / a - 1 / b); cy += (py - H / 2) * (1 / a - 1 / b); z = nz; tidy(); }
  function offX() { return (pad.left - pad.right) / 2; }
  function offY() { return (pad.top - pad.bottom - (picking ? cardH + 30 : 0)) / 2; }
  function mid() { return { x: W / 2 + offX(), y: Math.max(56, H / 2 + offY()) }; }
  function emit(name, v) { (subs[name] || []).slice().forEach(function (f) { try { f(v); } catch (e) { later(function () { throw e; }); } }); }

  /* ----- the ground is drawn into a buffer a bit bigger than the screen, and that is slid about while you move ----- */
  function trace(c, r, box, s, ox, oy) {
    var a = r.a, i, n; if (!hits(r.b, box) || Math.max(r.b[2] - r.b[0], r.b[3] - r.b[1]) * s < 1.2) return;
    if (!inside(r.b, box)) a = cutRing(a, box);
    n = a.length; if (n < 6) return;
    c.moveTo(a[0] * s + ox, a[1] * s + oy); for (i = 2; i < n; i += 2) c.lineTo(a[i] * s + ox, a[i + 1] * s + oy); c.closePath();
  }
  function ground() {
    var m = clamp((Math.sqrt(9.5e6 / (W * H * D * D)) - 1) / 2, 0.06, 0.25), ex = Math.ceil(W * m), ey = Math.ceil(H * m), w = W + 2 * ex, h = H + 2 * ey, s = S(), L = world.level(z), i;
    if (base.width !== Math.round(w * D) || base.height !== Math.round(h * D)) { base.width = Math.round(w * D); base.height = Math.round(h * D); }
    buf = { ok: true, cx: cx, cy: cy, z: z, w: w, h: h, ex: ex, ey: ey }; stats.grounds++;
    var ox = w / 2 - cx * s, oy = h / 2 - cy * s, p = 24 / s, box = [cx - w / 2 / s - p, cy - h / 2 / s - p, cx + w / 2 / s + p, cy + h / 2 / s + p];
    bg.setTransform(D, 0, 0, D, 0, 0); bg.lineJoin = "round"; bg.lineCap = "round"; bg.fillStyle = T.sea; bg.fillRect(0, 0, w, h);
    function shape(list) { var q = new Path2D(); for (var j = 0; j < list.length; j++) trace(q, list[j], box, s, ox, oy); return q; }
    var land = shape(L.coast), wet = shape(L.water);
    bg.strokeStyle = T.shallow; bg.lineWidth = stops(z, [6, 9, 13], [5, 14, 26]); bg.stroke(land); bg.lineWidth *= 0.5; bg.stroke(land);
    bg.fillStyle = T.beyond; bg.fill(shape(world.beyond)); bg.fillStyle = T.land; bg.fill(land);
    bg.save(); bg.clip(land); bg.fillStyle = T.park; bg.fill(shape(L.parks)); /* some parks and counties reach out to sea */
    if (z > 7) { bg.strokeStyle = T.county; bg.lineWidth = 1; bg.stroke(shape(L.counties)); }
    bg.restore();
    bg.fillStyle = T.sea; bg.fill(wet); bg.strokeStyle = T.shore; bg.lineWidth = stops(z, [6, 10, 14], [0.5, 0.9, 1.3]); bg.stroke(wet); bg.stroke(land);
    /* roads: the width covers fill plus casing, so a road thins out into one quiet line */
    var full = {}, way = {}, edge = stops(z, [7, 10, 14], [0.35, 0.9, 1.3]);
    full[1] = stops(z, [5.5, 7.5, 9, 11, 13, 15.5], [1.2, 2.1, 3.5, 5.8, 9, 17]);
    full[2] = stops(z, [6.2, 7.5, 9, 11, 13, 15.5], [0, 0.9, 1.6, 4, 7, 14]);
    full[3] = stops(z, [8.4, 9.5, 11, 13, 15.5], [0, 0.8, 1.9, 5, 11]);
    [3, 2, 1].forEach(function (k) {
      if (full[k] <= 0.05) return; var q = new Path2D(), list = L.bits[k], b, a, j, n = 0;
      for (i = 0; i < list.length; i++) { b = list[i]; if (!hits(b.b, box)) continue; n++; a = b.a; q.moveTo(a[2 * b.i] * s + ox, a[2 * b.i + 1] * s + oy); for (j = b.i + 1; j <= b.j; j++) q.lineTo(a[2 * j] * s + ox, a[2 * j + 1] * s + oy); }
      if (n) way[k] = q;
    });
    function stroke(k, cased) {
      if (!way[k]) return; var inner = full[k] - 2 * edge, open = inner > 0.8; if (!cased && !open) return;
      bg.strokeStyle = cased ? T[(open ? "edge" : "thin") + k] : T["road" + k]; bg.lineWidth = cased ? full[k] : inner; bg.stroke(way[k]);
    }
    stroke(3, true); stroke(2, true); stroke(3, false); stroke(2, false); stroke(1, true); stroke(1, false);
  }

  /* ----- words, signs and pins as small ready-made pictures ----- */
  function sprite(key, w, h, draw) {
    var s = sprites.get(key); if (s) return s;
    if (sprites.size > 700) sprites.clear();
    var c = document.createElement("canvas"); w = Math.ceil(w); h = Math.ceil(h); c.width = Math.ceil(w * D); c.height = Math.ceil(h * D);
    var q = c.getContext("2d"); q.scale(D, D); q.lineJoin = "round"; q.lineCap = "round"; q.textAlign = "center"; q.textBaseline = "middle"; draw(q, w, h);
    s = { c: c, w: w, h: h }; sprites.set(key, s); return s;
  }
  var rule = document.createElement("canvas").getContext("2d");
  function font(size, weight) { /* 750: a big city */
    if (!face) return (weight === 750 ? 600 : weight) + " " + size + "px " + family;
    return (weight === 750 ? "italic " : "") + (weight >= 700 ? 800 : weight >= 600 ? 600 : 500) + " " + Math.round(size * FS * 10) / 10 + "px " + face + family;
  }
  function measure(t, f) { var k = f + t, w = widths.get(k); if (w == null) { if (widths.size > 4000) widths.clear(); rule.font = f; w = rule.measureText(t).width; widths.set(k, w); } return w; }
  function wrap(t, f, max) {
    if (measure(t, f) <= max) return [t]; var out = [""], i = 0;
    t.split(/\s+/).forEach(function (w) { var next = out[i] ? out[i] + " " + w : w; if (out[i] && measure(next, f) > max && i < 2) out[++i] = w; else out[i] = next; });
    return out.map(function (l) { if (measure(l, f) <= max * 1.7) return l; while (l.length > 4 && measure(l + "…", f) > max * 1.7) l = l.slice(0, -1); return l + "…"; });
  }
  function words(text, size, weight, color, max, gap) {
    var f = font(size, weight), lines = max ? wrap(text, f, max) : [text], lh = size * FS * (face ? 1.04 : 1.14), w = 0, i;
    gap = gap || 0; lines.forEach(function (l) { w = Math.max(w, measure(l, f) + gap * l.length); });
    return sprite(["t", text, size, weight, color, max || 0, gap].join("|"), w + 8, lh * lines.length + 6, function (q, sw) {
      q.font = f; q.strokeStyle = T.halo; q.lineWidth = 3.4; q.fillStyle = color;
      for (var pass = 0; pass < 2; pass++) for (i = 0; i < lines.length; i++) {
        var y = 3 + lh * (i + 0.5) + size * 0.04, l = lines[i];
        if (!gap) { if (pass) q.fillText(l, sw / 2, y); else q.strokeText(l, sw / 2, y); continue; }
        var x = (sw - measure(l, f) - gap * (l.length - 1)) / 2; q.textAlign = "left";
        for (var j = 0; j < l.length; j++) { if (pass) q.fillText(l[j], x, y); else q.strokeText(l[j], x, y); x += measure(l[j], f) + gap; }
      }
    });
  }
  function round(q, x, y, w, h, r) { q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); }
  function sign(type, n) { /* plain signs of our own: solid plate for interstates, squared outline for US roads, round-ended for state roads */
    var f = font(11, 700), c = T[type], w = Math.max(type === "s" ? 25 : 22, Math.ceil(measure(n, f)) + (type === "s" ? 13 : 10)), h = 17;
    return sprite("s|" + type + n, w + 4, h + 4, function (q, sw, sh) {
      q.beginPath(); round(q, 2, 2, sw - 4, sh - 4, type === "s" ? 8.5 : type === "i" ? 4.5 : 2);
      q.strokeStyle = T.halo; q.lineWidth = 3.4; q.stroke(); q.fillStyle = c[0]; q.fill(); q.strokeStyle = c[2]; q.lineWidth = type === "u" ? 1.4 : 1; q.stroke();
      q.fillStyle = c[1]; q.font = f; q.fillText(n, sw / 2, sh / 2 + 0.6);
    });
  }
  function tint(c, other) { return typeof c === "string" && /^(#([0-9a-f]{3}|[0-9a-f]{6})|(rgb|hsl)\([\d\s.,%/deg]+\))$/i.test(c.trim()) ? c.trim() : other || "#7d8f9e"; }
  function onTint(c) { rule.fillStyle = "#46618f"; rule.fillStyle = c; var m = /^#(..)(..)(..)$/.exec(rule.fillStyle); if (!m) return "#ffffff"; var l = [m[1], m[2], m[3]].map(function (h) { var v = parseInt(h, 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] > 0.183 ? "#101113" : "#ffffff"; }
  function initials(n) { var p = str(n).trim().split(/\s+/).filter(Boolean); return p.length ? (Array.from(p[0])[0] + (p[1] ? Array.from(p[1])[0] : "")).toUpperCase() : "?"; }
  function stale(p) { var t = typeof p.at === "number" ? p.at : p.at instanceof Date ? +p.at : Date.parse(p.at); return num(t) && Date.now() - t > 3e5; }
  function pinColors(it) { return it.t === "event" ? T.ride : T[kindOf(it.o).look]; }

  function pinSprite(it, big) {
    var k = big ? PICKED : PIN, o = it.o;
    function lift(q) { q.shadowColor = T.shadow; q.shadowBlur = 5 * D; q.shadowOffsetY = 1.5 * D; }
    if (it.t === "person") {
      var col = tint(o.color), old = stale(o), ini = initials(o.name);
      return sprite(["p", ini, col, old, big].join("|"), 44 * k, 44 * k, function (q) {
        q.scale(k, k); lift(q); q.beginPath(); q.arc(22, 22, 16, 0, 7); q.fillStyle = big ? T.accent : old ? T.dim : T.person; q.fill(); q.shadowColor = "transparent";
        q.beginPath(); q.arc(22, 22, big ? 13 : 14, 0, 7); q.fillStyle = old ? T.surface : col; q.fill(); q.fillStyle = old ? T.dim : onTint(col); q.font = font(ini.length > 1 ? 12 : 14, 700); q.fillText(ini, 22, 22.8);
      });
    }
    var ride = it.t === "event", K = kindOf(o), c = pinColors(it), mark = !ride && K.on === "parks" && (o.emoto === "ask" || o.emoto === "no") ? o.emoto : "";
    return sprite(["m", ride ? "ride" : K.say, mark, big].join("|"), 44 * k, 52 * k, function (q) { /* the tip is at 22,46 */
      q.scale(k, k);
      function body(r, tip) {
        q.beginPath();
        if (ride) { var b = r * 0.36, y = 20 + r; round(q, 22 - r, 20 - r, 2 * r, 2 * r, b); q.moveTo(22 - r * 0.42, y - 0.5); q.lineTo(22, tip); q.lineTo(22 + r * 0.42, y - 0.5); q.closePath(); }
        else { var a = Math.acos(r / (tip - 20)); q.arc(22, 20, r, Math.PI / 2 + a, Math.PI / 2 - a + 2 * Math.PI); q.lineTo(22, tip); q.closePath(); }
      }
      lift(q); body(16, 46); q.fillStyle = big ? (ride ? T.person : T.accent) : c[2]; q.fill(); q.shadowColor = "transparent"; body(big ? 13.6 : 14.4, big ? 41.8 : 43.2); q.fillStyle = c[0]; q.fill();
      q.save(); q.translate(22 - 8.4, 20 - 8.4); q.scale(0.7, 0.7); q.fillStyle = c[1]; q.fill(new Path2D(ride ? RIDE : K.d), "evenodd"); q.restore();
      if (mark) { q.beginPath(); q.arc(34, 9, 7.4, 0, 7); q.fillStyle = c[2]; q.fill(); q.beginPath(); q.arc(34, 9, 6.1, 0, 7); q.fillStyle = T.person; q.fill(); q.fillStyle = "#17181a"; q.font = font(10, 700); if (mark === "ask") q.fillText("?", 34, 9.6); else q.fillRect(30.6, 8, 6.8, 2); }
    });
  }
  function groupSprite(G) {
    var n = G.items.length, cols = new Map(), keys, isP = G.items.every(function (it) { return it.t === "person"; }), r = n > 99 ? 26 : n > 9 ? 24 : 21;
    G.items.forEach(function (it) { var c = it.t === "person" ? tint(it.o.color) : pinColors(it)[0]; cols.set(c, (cols.get(c) || 0) + 1); });
    keys = Array.from(cols.keys()).sort();
    var one = G.items.every(function (it) { return it.t === G.items[0].t && (it.t !== "spot" || kindOf(it.o) === kindOf(G.items[0].o)); }) && !isP ? (G.items[0].t === "event" ? RIDE : kindOf(G.items[0].o).d) : "";
    return sprite("g|" + isP + (one ? one.length : 0) + "|" + n + keys.map(function (c) { return c + cols.get(c); }).join(), 2 * r + 14, 2 * r + 14, function (q, w) {
      var m = w / 2, a = -Math.PI / 2;
      q.shadowColor = T.shadow; q.shadowBlur = 6 * D; q.shadowOffsetY = 1.5 * D; q.beginPath(); q.arc(m, m, r, 0, 7); q.fillStyle = T.surface; q.fill(); q.shadowColor = "transparent";
      q.lineCap = "butt"; q.lineWidth = 4.5; keys.forEach(function (c) { var e = a + cols.get(c) / n * 2 * Math.PI; q.beginPath(); q.arc(m, m, r - 3.2, a, e); q.strokeStyle = c; q.stroke(); a = e; });
      if (isP) { q.beginPath(); q.arc(m, m, r - 6.8, 0, 7); q.fillStyle = T.ink; q.fill(); }
      q.fillStyle = isP ? T.surface : T.ink; q.font = font(n > 99 ? 14 : 17, 700); if (one) { q.save(); q.translate(m - 6.6, m - r + 7.5); q.scale(0.55, 0.55); q.fill(new Path2D(one), "evenodd"); q.restore(); } q.fillText(String(n), m, one ? m + r * 0.36 : m + 0.8);
    });
  }

  /* ----- grouping: worked out for the whole map at half-zoom steps, so groups hold still while you move ----- */
  function id(it) { return it.t + ":" + it.o.id; }
  function group() {
    var zq = Math.floor(z * 2) / 2, key = zq + "|" + (sel || ""); if (key === groupKey) return; groupKey = key; groups = []; labelsDirty = true;
    var choosing = picking && !picking.me, seen = spots.filter(function (it) { return layers[kindOf(it.o).on] || (choosing && kindOf(it.o).on === "parks") || id(it) === sel; });
    /* a meetup never hides in a bubble of shops. Zoomed out, people join the places; closer in they stand on their own, over them */
    var sets = !layers.people ? [seen] : zq < 10 ? [seen.concat(people)] : [seen, people]; if (layers.events) sets.push(events);
    sets.forEach(function (all) {
      var R = 46 / Math.pow(2, zq), cells = new Map();
      all.forEach(function (it) {
        if (id(it) === sel) { groups.push({ x: it.x, y: it.y, items: [it], sel: true }); return; }
        var gx = Math.floor(it.x / R), gy = Math.floor(it.y / R), best = null, bd = R * R, i, j, near;
        for (i = -1; i < 2; i++) for (j = -1; j < 2; j++) { near = cells.get((gx + i) + "," + (gy + j)) || []; for (var n = 0; n < near.length; n++) { var d = (near[n].sx - it.x) * (near[n].sx - it.x) + (near[n].sy - it.y) * (near[n].sy - it.y); if (d < bd) { bd = d; best = near[n]; } } }
        if (best) best.items.push(it);
        else { var G = { sx: it.x, sy: it.y, items: [it] }, k = gx + "," + gy; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(G); groups.push(G); }
      });
    });
    groups.forEach(function (G) { G.x = G.items[0].x; G.y = G.items[0].y; }); /* a group sits on its first pin, so groups never crowd each other */
    var ev = function (G) { return G.items[0].t === "event" ? 1 : 0; }, by = 27 / Math.pow(2, zq); /* a meetup at a shop stands just beside it, so both can be tapped */
    groups.forEach(function (G) { if (ev(G) && !G.sel && groups.some(function (o) { return !ev(o) && o.items[0].t === "spot" && Math.hypot(o.x - G.x, o.y - G.y) < by; })) G.nx = 32; });
    groups.sort(function (a, b) { return (a.sel ? 1 : 0) - (b.sel ? 1 : 0) || (a.items[0].t === "person" ? 1 : 0) - (b.items[0].t === "person" ? 1 : 0) || ev(a) - ev(b) || a.y - b.y; }); /* far to near, people over places, the chosen one on top */
  }
  function look(G) { var l = sits(G), nx = G.nx || 0; l.dx += nx; l.mx = nx; return l; }
  function sits(G) { /* the picture, where it sits from its point, and the middle of its round part */
    var s, it = G.items[0], big = !!G.sel, k = big ? PICKED : PIN;
    if (G.items.length > 1) { s = groupSprite(G); return { s: s, dx: -s.w / 2, dy: -s.h / 2, my: 0, r: s.w / 2 - 6 }; }
    s = pinSprite(it, big); return it.t === "person" ? { s: s, dx: -s.w / 2, dy: -s.h / 2, my: 0, r: 16 * k } : { s: s, dx: -22 * k, dy: -46 * k, my: -26 * k, r: 16 * k };
  }
  function pinAt(px, py, reach) {
    var best = null, bd = 1e9; group();
    groups.forEach(function (G) { var l = look(G), d = Math.hypot(sx(G.x) + l.mx - px, sy(G.y) + l.my - py) - (G.sel ? 4 : 0); if (d < Math.max(reach, l.r) && d < bd) { bd = d; best = G; } });
    return best;
  }

  /* ----- which names fit. Boxes never overlap. Places are kept in world units and drawn at true size every frame ----- */
  function layout() {
    labelsDirty = false; group();
    var s = S(), w2 = W / 2 + buf.ex, h2 = H / 2 + buf.ey, taken = [], next = new Map(), L = world.level(z), box = [cx - w2 / s, cy - h2 / s, cx + w2 / s, cy + h2 / s], i, seen = new Map();
    function X(x) { return (x - cx) * s; } function Y(y) { return (y - cy) * s; }
    function here(x, y) { return x > box[0] && x < box[2] && y > box[1] && y < box[3]; }
    function free(b, from) { for (var n = from || 0; n < taken.length; n++) { var t = taken[n]; if (b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]) return false; } return true; }
    function put(key, spr, x, y, dx, dy, pos) { var o = labels.get(key); next.set(key, { s: spr, x: x, y: y, dx: dx, dy: dy, a: o ? o.a : 0, to: 1, pos: pos }); }
    function rect(spr, x, y, dx, dy, m) { var l = X(x) + dx, t = Y(y) + dy; return [l - m, t - m, l + spr.w + m, t + spr.h + m]; }
    function far(name, x, y, min) { return (seen.get(name) || []).every(function (p) { return Math.hypot(p[0] - x, p[1] - y) > min; }); }
    function note(name, x, y) { if (!seen.has(name)) seen.set(name, []); seen.get(name).push([x, y]); }
    groups.forEach(function (G) { if (!here(G.x, G.y)) return; var l = look(G), x = X(G.x) + l.mx, y = Y(G.y) + l.my, r = l.r; taken.push([x - r, y - r, x + r, y + r]); });
    if (meDraw && layers.me) taken.push([X(meDraw.x) - 11, Y(meDraw.y) - 11, X(meDraw.x) + 11, Y(meDraw.y) + 11]);
    var pins = taken.length; avoid.forEach(function (r) { taken.push([r[0] - W / 2, r[1] - H / 2, r[2] - W / 2, r[3] - H / 2]); });
    groups.forEach(function (G) { /* the chosen or pointed-at pin always says its name */
      var it = G.items[0]; if (!(G.sel || (hover && G.items.length === 1 && id(it) === hover))) return;
      var t = words(nameOf(it), 13, 700, T.text, 130), dy = it.t === "person" ? look(G).r + 1 : 1; put("n:" + id(it), t, G.x, G.y, -t.w / 2, dy); taken.push(rect(t, G.x, G.y, -t.w / 2, dy, 0));
    });
    /* cities */
    var dots = z < 9.6, need = [0, 0, 6.6, 7.9, 9.1, 10.2, 11];
    world.cities.forEach(function (c, n) {
      var r = c.rank; if (z < need[r] || !here(c.x, c.y)) return;
      var size = Math.round(stops(z, [6, 9, 12], r === 1 ? [13, 17, 21] : r === 2 ? [11.5, 14, 18] : [11, 12.5, 15]) * 2) / 2, t = words(face && r < 3 ? c.name.toUpperCase() : c.name, size, r < 3 ? 750 : 500, r < 3 ? T.text : T.soft, 0), key = "c:" + n, old = labels.get(key), order, j, from, hit = false;
      var c1 = dots ? [[5, -t.h / 2], [-t.w - 5, -t.h / 2], [-t.w / 2, -t.h - 3], [-t.w / 2, 3], [24, -t.h / 2], [-t.w - 24, -t.h / 2], [-t.w / 2, -t.h - 24], [-t.w / 2, 24], [30, -t.h / 2], [-t.w - 30, -t.h / 2], [-t.w / 2, 32], [-t.w / 2, -t.h - 40]] : [[-t.w / 2, -t.h / 2], [-t.w / 2, 14], [-t.w / 2, -t.h - 14], [16, -t.h / 2], [-t.w - 16, -t.h / 2]].concat(r < 3 ? [[-t.w / 2, 32], [30, -t.h / 2], [-t.w - 30, -t.h / 2], [-t.w / 2, -t.h - 34]] : []);
      if (dots && r > 2) c1.length = 4; /* small towns stay next to their dot or give way */
      order = c1.map(function (_, q) { return q; }); if (old && c1[old.pos]) { order.splice(old.pos, 1); order.unshift(old.pos); }
      for (from = 0; !hit && from <= (r === 1 ? pins : 0); from += pins || 1) for (j = 0; j < order.length && !hit; j++) { var d = c1[order[j]], b = rect(t, c.x, c.y, d[0], d[1], r < 3 ? 0 : 3); if (free(b, from)) { put(key, t, c.x, c.y, d[0], d[1], order[j]); taken.push(b); hit = true; } }
      if (hit && dots) { var ds = sprite("dot" + (r < 3), 8, 8, function (q) { q.beginPath(); q.arc(4, 4, r < 3 ? 2.8 : 2.2, 0, 7); q.fillStyle = T.land; q.fill(); q.strokeStyle = r < 3 ? T.text : T.soft; q.lineWidth = 1.4; q.stroke(); }); put("d:" + n, ds, c.x, c.y, -4, -4); taken.push(rect(ds, c.x, c.y, -4, -4, 0)); }
    });
    if (z >= 10.6) groups.forEach(function (G) { /* names of single pins, once there is room */
      if (G.items.length > 1 || G.sel || !here(G.x, G.y)) return; var it = G.items[0], k = "n:" + id(it); if (next.has(k)) return;
      var t = words(nameOf(it), 12, 600, T.soft, 112), dy = it.t === "person" ? 20 : 1, dx = (G.nx || 0) - t.w / 2, b = rect(t, G.x, G.y, dx, dy, 0); if (free(b)) { put(k, t, G.x, G.y, dx, dy); taken.push(b); }
    });
    /* road signs, then road names along the line */
    var zi = Math.floor(z), step = 300 / Math.pow(2, zi);
    function point(l, d) { var c = l.cum, lo = 0, hi = c.length - 1, m; while (hi - lo > 1) { m = (lo + hi) >> 1; if (c[m] <= d) lo = m; else hi = m; } var t = (d - c[lo]) / ((c[hi] - c[lo]) || 1), a = l.a; return [a[2 * lo] + t * (a[2 * hi] - a[2 * lo]), a[2 * lo + 1] + t * (a[2 * hi + 1] - a[2 * lo + 1])]; }
    function each(l, f) { var n = Math.max(1, Math.round(l.len / step)); for (var q = 0; q < n; q++) { for (var u = 0; u < 7; u++) { var d = (q + 0.5 + [0, 0.12, -0.12, 0.25, -0.25, 0.4, -0.4][u]) / n * l.len, p = point(l, d); if (here(p[0], p[1]) && f(d, p, q)) break; } } } /* slide along the road until it fits */
    L.lines.forEach(function (l) {
      var R = l.r; if (!R.refs.length || l.len * s < 46 || !hits(l.b, box) || (R.k === 2 && z < 7.8) || (R.k === 3 && z < 9.8)) return;
      var tag = "#" + R.refs.map(function (f) { return f.join(""); }).join("+");
      each(l, function (d, p, q) {
        var x = X(p[0]), y = Y(p[1]); if (!far(tag, x, y, R.k === 1 ? 170 : 210)) return false;
        var ss = R.refs.map(function (f) { return sign(f[0], f[1]); }), w = ss.reduce(function (a, b) { return a + b.w - 2; }, 0), b = [x - w / 2 - 5, y - 13, x + w / 2 + 5, y + 13]; if (!free(b)) return false;
        taken.push(b); note(tag, x, y); var dx = -w / 2; ss.forEach(function (sp, n) { put(["r", l.id, zi, q, n].join(":"), sp, p[0], p[1], dx, -sp.h / 2); dx += sp.w - 2; }); return true;
      });
    });
    function letter(c, f) { return (c === " " ? 4.8 : measure(c, f)) + 0.4; }
    function along(l, d, t, f, tw) { /* one letter at a time along the road; no name on a sharp bend or a steep line */
      var a = d - tw / 2 / s, b = d + tw / 2 / s; if (a < 0 || b > l.len) return null; var back = point(l, b)[0] < point(l, a)[0], c = point(l, d), run = 0, out = [], last = null, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, h = 6 / s;
      for (var n = 0; n < t.length; n++) {
        var gw = letter(t[n], f), m = run + gw / 2, e = back ? b - m / s : a + m / s, u = point(l, clamp(e - h, 0, l.len)), v = point(l, clamp(e + h, 0, l.len)), q = point(l, e), an = back ? Math.atan2(u[1] - v[1], u[0] - v[0]) : Math.atan2(v[1] - u[1], v[0] - u[0]);
        if (Math.abs(an) > 1.7 || (last != null && Math.abs(an - last) > 0.36)) return null;
        last = an; run += gw; var gx = (q[0] - c[0]) * s, gy = (q[1] - c[1]) * s; out.push([gx, gy, an, t[n]]); x0 = Math.min(x0, gx); x1 = Math.max(x1, gx); y0 = Math.min(y0, gy); y1 = Math.max(y1, gy);
      }
      return { g: out, x: x0 - 12, y: y0 - 12, w: x1 - x0 + 24, h: y1 - y0 + 24 };
    }
    L.lines.forEach(function (l) {
      var R = l.r, t = R.words; if (!t || z < (R.k === 1 ? 9 : R.k === 2 ? 10.4 : 11.6) || !hits(l.b, box)) return;
      var f = font(11.5, 600), tw = 0; for (var n = 0; n < t.length; n++) tw += letter(t[n], f); if (l.len * s < tw * 1.15) return;
      each(l, function (d, p, q) {
        var ox = X(p[0]), oy = Y(p[1]); if (!far(t, ox, oy, 240)) return false; var c = along(l, d, t, f, tw); if (!c) return false;
        var bs = c.g.map(function (h) { return [ox + h[0] - 8, oy + h[1] - 8, ox + h[0] + 8, oy + h[1] + 8]; }); if (!bs.every(function (b) { return free(b); })) return false;
        bs.forEach(function (b) { taken.push(b); }); note(t, ox, oy);
        put(["w", l.id, zi, q].join(":"), sprite(["w", l.id, d.toFixed(4), z.toFixed(2)].join("|"), c.w, c.h, function (k) { k.font = f; k.strokeStyle = T.halo; k.lineWidth = 3.2; k.fillStyle = T.roadText; for (var pass = 0; pass < 2; pass++) c.g.forEach(function (h) { k.save(); k.translate(h[0] - c.x, h[1] - c.y); k.rotate(h[2]); if (pass) k.fillText(h[3], 0, 0.6); else k.strokeText(h[3], 0, 0.6); k.restore(); }); }), p[0], p[1], c.x, c.y); return true;
      });
    });
    /* parks and counties, quietest last */
    if (z >= 9.8) world.parks.forEach(function (p, n) {
      if (!p.name || !p.mid || !p.mid.ok || !here(p.mid.x, p.mid.y) || (p.b[2] - p.b[0]) * s < 58) return; var t = words(p.name, 11.5, 500, T.parkText, 96), b = rect(t, p.mid.x, p.mid.y, -t.w / 2, -t.h / 2, 4), key = "park " + p.name;
      if (free(b) && far(key, X(p.mid.x), Y(p.mid.y), 260)) { put("k:" + n, t, p.mid.x, p.mid.y, -t.w / 2, -t.h / 2); taken.push(b); note(key, X(p.mid.x), Y(p.mid.y)); }
    });
    if (z >= 7.9 && z < 11.4) world.counties.forEach(function (p, n) {
      if (!p.name || !p.mid || !here(p.mid.x, p.mid.y)) return; var name = p.name.replace(/\s+county$/i, "").toUpperCase(); if ((p.b[2] - p.b[0]) * s < name.length * 11) return;
      var t = words(name, 10.5, 600, T.countyText, 0, 2.2), tries = [0, 34, -34, 62, -62]; for (var q = 0; q < tries.length; q++) { var b = rect(t, p.mid.x, p.mid.y, -t.w / 2, tries[q] - t.h / 2, 5); if (free(b)) { put("y:" + n, t, p.mid.x, p.mid.y, -t.w / 2, tries[q] - t.h / 2); taken.push(b); break; } }
    });
    if (!calm()) labels.forEach(function (o, k) { if (!next.has(k) && o.a > 0) { o.to = 0; next.set(k, o); } });
    labels = next; if (calm()) labels.forEach(function (o) { o.a = 1; });
  }
  function nameOf(it) { return str(it.t === "event" ? it.o.title : it.o.name) || (it.t === "event" ? "Ride" : it.t === "person" ? "Rider" : "Place"); }

  /* ----- one frame ----- */
  function ask() { if (!raf && !dead) raf = requestAnimationFrame(frame); }
  function frame(t) {
    raf = 0; if (dead || !W || !H) return; var gapMs = t - lastFrame, dt = clamp(gapMs, 1, 50); lastFrame = t;
    if (drew && gapMs < 200) slow = slow * 0.7 + gapMs * 0.3; drew = false; /* how long a frame takes when the ground is redrawn */
    if (anim && !anim(t, dt)) anim = null;
    moving = !!anim || !!(drag && drag.live); tidy();
    var s = S(), r = Math.pow(2, z - buf.z), still = Math.abs(r - 1) < 1e-6, covers = buf.ok && Math.abs(cx - buf.cx) * s <= buf.w / 2 * r - W / 2 + 0.5 && Math.abs(cy - buf.cy) * s <= buf.h / 2 * r - H / 2 + 0.5;
    if (!covers || (!still && (!moving || r < 0.8 || r > 1.28 || slow < 18.5))) { ground(); r = 1; still = true; labelsDirty = true; drew = moving; }
    if (went && !moving && avoid.length) labelsDirty = true; went = moving;
    group(); if (labelsDirty) layout();
    var bx = (W / 2 - buf.w / 2 * r + (buf.cx - cx) * s) * D, by = (H / 2 - buf.h / 2 * r + (buf.cy - cy) * s) * D;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    if (still) g.drawImage(base, Math.round(bx), Math.round(by)); else g.drawImage(base, bx, by, base.width * r, base.height * r);
    if (meDraw && layers.me && me.acc > 0) { var R = me.acc / mpp(); if (R > 12 && R < 6000) { g.setTransform(D, 0, 0, D, 0, 0); g.beginPath(); g.arc(sx(meDraw.x), sy(meDraw.y), R, 0, 7); g.fillStyle = g.strokeStyle = T.accent; g.globalAlpha = 0.14; g.fill(); g.globalAlpha = 0.55; g.lineWidth = 1; g.stroke(); g.setTransform(1, 0, 0, 1, 0, 0); } }
    var fading = false;
    labels.forEach(function (o, k) {
      if (o.a !== o.to) { o.a = o.to > o.a ? Math.min(1, o.a + dt / 160) : Math.max(0, o.a - dt / 120); if (o.a !== o.to) fading = true; else if (!o.to) { labels.delete(k); return; } }
      var x = sx(o.x) + o.dx, y = sy(o.y) + o.dy; if (x > W || y > H || x + o.s.w < 0 || y + o.s.h < 0) return;
      g.globalAlpha = o.a; g.drawImage(o.s.c, Math.round(x * D), Math.round(y * D));
    });
    g.globalAlpha = 1;
    groups.forEach(function (G) { var px = sx(G.x), py = sy(G.y); if (px < -60 || py < -20 || px > W + 60 || py > H + 80) return; var l = look(G); g.drawImage(l.s.c, Math.round((px + l.dx) * D), Math.round((py + l.dy) * D)); });
    if (meDraw) meEl.style.transform = "translate(" + (Math.round(sx(meDraw.x) * D) / D) + "px," + (Math.round(sy(meDraw.y) * D) / D) + "px)";
    furniture(); stats.frames++;
    if (anim || fading) ask(); if (!moving) settle();
  }

  /* ----- moving about ----- */
  function stopAnim() { anim = null; wheelTo = null; zoomGoal = null; }
  function goal(lon, lat, zoom) { var nz = clamp(zoom, zMin, zMax), s = Math.pow(2, nz); return { x: clamp(wx(lon) - offX() / s, world.box[0], world.box[2]), y: clamp(wy(lat) - (mid().y - H / 2) / s, world.box[1], world.box[3]), z: nz }; }
  function fly(to, quick) { /* van Wijk and Nuij: rises on long trips, stays level on short ones */
    follow = false; stopAnim(); if (!placed || !W || calm() || document.hidden) { cx = to.x; cy = to.y; z = to.z; placed = true; ask(); return; }
    var x0 = cx, y0 = cy, z0 = z, s0 = S(), w0 = Math.max(W, H) / s0, w1 = Math.max(W, H) / Math.pow(2, to.z), dx = to.x - x0, dy = to.y - y0, u1 = Math.hypot(dx, dy), rho = 1.38, r2 = rho * rho, len, r0, from = null, flat = u1 * s0 < 1 || !!quick;
    if (!flat) { var b0 = (w1 * w1 - w0 * w0 + r2 * r2 * u1 * u1) / (2 * w0 * r2 * u1), b1 = (w1 * w1 - w0 * w0 - r2 * r2 * u1 * u1) / (2 * w1 * r2 * u1); r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0); len = (Math.log(Math.sqrt(b1 * b1 + 1) - b1) - r0) / rho; flat = !isFinite(len); }
    var ms = flat ? (quick || 320) : clamp(Math.abs(len) * 480, 380, 1500);
    anim = function (t) {
      if (from === null) from = t; var k = clamp((t - from) / ms, 0, 1), e = flat ? 1 - Math.pow(1 - k, 3) : k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      if (k >= 1) { cx = to.x; cy = to.y; z = to.z; return false; }
      if (flat) { z = z0 + (to.z - z0) * e; cx = x0 + dx * e; cy = y0 + dy * e; }
      else { var q = rho * e * len + r0, c0 = Math.cosh(r0), u = w0 / r2 * (c0 * Math.tanh(q) - Math.sinh(r0)) / u1; cx = x0 + dx * u; cy = y0 + dy * u; z = Math.log2(Math.max(W, H) / (w0 * c0 / Math.cosh(q))); }
      return true;
    }; ask();
  }
  function fitBox(b, zoomMax, now) { /* b in world units */
    var w = Math.max(60, W - pad.left - pad.right - 40), h = Math.max(60, H - pad.top - pad.bottom - 60), nz = Math.min(zoomMax, Math.log2(Math.min(w / ((b[2] - b[0]) || 1e-9), h / ((b[3] - b[1]) || 1e-9)))), to = goal(unLon((b[0] + b[2]) / 2), unLat((b[1] + b[3]) / 2), nz);
    if (now) { cx = to.x; cy = to.y; z = to.z; placed = true; ask(); } else fly(to);
  }
  function home(now) { var a = [wx(-82.85), wy(28.7), wx(-81.15), wy(27.7)]; fitBox(hits(a, world.box) ? a : world.box, 11, now); } /* Tampa to Orlando */
  function zoomBy(d, px, py) {
    if (px == null) { px = mid().x; py = mid().y; } var from = z, to = clamp((anim && zoomGoal != null ? zoomGoal : z) + d, zMin, zMax), t0 = null; follow = false; stopAnim();
    if (calm()) { zoomAt(to, px, py); return ask(); } zoomGoal = to;
    anim = function (t) { if (t0 === null) t0 = t; var k = clamp((t - t0) / 260, 0, 1); zoomAt(from + (to - from) * (1 - Math.pow(1 - k, 3)), px, py); if (k >= 1) zoomGoal = null; return k < 1; }; ask();
  }

  /* ----- fingers, mouse, keys ----- */
  var fingers = new Map(), trail = [], drag = null, tapBefore = null, tapTimer = 0;
  function shared() { return !picking && (gestures === "page" || (gestures === "auto" && H < window.innerHeight * 0.62)); }
  function setTouch() { cv.style.touchAction = shared() ? "pan-x pan-y" : "none"; }
  function where(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function pinch() { var a = Array.from(fingers.values()); return { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.max(20, Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y)) }; }
  function near2(p) { return tapBefore && clock() - tapBefore.t < 300 && Math.hypot(p.x - tapBefore.x, p.y - tapBefore.y) < 32; }
  on(cv, "pointerdown", function (e) {
    if ((e.pointerType === "mouse" && e.button !== 0) || fingers.size > 1) return;
    stopAnim(); var p = where(e); fingers.set(e.pointerId, p); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* not a real pointer */ }
    foldCredit();
    trail = []; drag = { sx: p.x, sy: p.y, x: p.x, y: p.y, live: false, tap: fingers.size === 1, type: e.pointerType, zoom: null, pin: fingers.size === 2 ? pinch() : null };
    if (drag.pin) drag.live = true;
    else if (e.pointerType !== "mouse" && near2(p)) { drag.zoom = { z: z, x: p.x, y: p.y }; clearTimeout(tapTimer); } /* tap, then hold and slide to zoom with one thumb */
    ask();
  });
  on(cv, "pointermove", function (e) {
    var p = where(e);
    if (!fingers.has(e.pointerId)) { if (e.pointerType === "mouse" && !fingers.size) { var G = pinAt(p.x, p.y, 18), h = G && G.items.length === 1 ? id(G.items[0]) : null; cv.classList.toggle("hit", !!G); if (h !== hover) { hover = h; labelsDirty = true; ask(); } } return; }
    fingers.set(e.pointerId, p); if (!drag) return;
    if (drag.pin && fingers.size === 2) { var n = pinch(); follow = false; cx -= (n.x - drag.pin.x) / S(); cy -= (n.y - drag.pin.y) / S(); zoomAt(z + Math.log2(n.d / drag.pin.d), n.x, n.y); drag.pin = n; ask(); return; }
    if (!drag.live) {
      if (Math.hypot(p.x - drag.sx, p.y - drag.sy) < (e.pointerType === "mouse" ? 4 : 8)) return; drag.tap = false;
      if (shared() && e.pointerType === "touch" && !drag.zoom) return; drag.live = true; follow = false; drag.x = p.x; drag.y = p.y; cv.classList.add("drag");
    }
    if (drag.zoom) { zoomAt(drag.zoom.z + (p.y - drag.sy) / 110, drag.zoom.x, drag.zoom.y); ask(); return; }
    cx -= (p.x - drag.x) / S(); cy -= (p.y - drag.y) / S(); drag.x = p.x; drag.y = p.y; tidy();
    var t = clock(); trail.push([t, p.x, p.y]); while (trail.length > 2 && t - trail[0][0] > 90) trail.shift(); ask();
  });
  function lift(e, cancelled) {
    if (!fingers.has(e.pointerId)) return; fingers.delete(e.pointerId); var d = drag; if (!d) return;
    if (fingers.size) { var rest = fingers.values().next().value; drag = { sx: rest.x, sy: rest.y, x: rest.x, y: rest.y, live: !shared(), tap: false, type: d.type, zoom: null, pin: null }; trail = []; ask(); return; }
    drag = null; cv.classList.remove("drag"); ask();
    if (!d.tap && !d.live && shared() && d.type === "touch") return hint("Use two fingers to move the map");
    if (cancelled) { if (d.tap && shared()) hint("Use two fingers to move the map"); return; }
    if (d.tap) return tap(d.sx, d.sy, e);
    var n = trail.length, dt = n > 1 ? trail[n - 1][0] - trail[0][0] : 0;
    if (!d.zoom && dt > 8 && clock() - trail[n - 1][0] < 45 && !calm()) { /* glide */
      var vx = (trail[n - 1][1] - trail[0][1]) / dt, vy = (trail[n - 1][2] - trail[0][2]) / dt, v = Math.hypot(vx, vy), cap = Math.min(1, 3.2 / (v || 1)); vx *= cap; vy *= cap;
      if (v > 0.12) anim = function (t, ms) { cx -= vx * ms / S(); cy -= vy * ms / S(); tidy(); var k = Math.exp(-ms / 310); vx *= k; vy *= k; return Math.hypot(vx, vy) > 0.012; };
    }
  }
  on(cv, "pointerup", function (e) { lift(e, false); }); on(cv, "pointercancel", function (e) { lift(e, true); });
  on(cv, "pointerleave", function () { if (hover) { hover = null; labelsDirty = true; ask(); } });
  on(cv, "touchmove", function (e) { if (e.cancelable && (!shared() || e.touches.length > 1)) e.preventDefault(); }, { passive: false });
  ["gesturestart", "gesturechange"].forEach(function (n) { on(cv, n, function (e) { e.preventDefault(); }, { passive: false }); });
  on(cv, "contextmenu", function (e) { if (e.pointerType === "touch") e.preventDefault(); });
  function tap(x, y, e) {
    clearTimeout(tapTimer); if (near2({ x: x, y: y })) { tapBefore = null; return zoomBy(e.shiftKey ? -1 : 1, x, y); }
    tapBefore = { t: clock(), x: x, y: y }; var G = pinAt(x, y, 22), spot = at(x, y);
    if (G && !picking) return openGroup(G);
    tapTimer = setTimeout(function () { if (dead) return; if (picking) return pickTap(spot, G); closeCard(); if (sel) { sel = null; groupKey = ""; ask(); } emit("tap", spot); }, 280); /* wait: it may be a double tap */
  }
  function openGroup(G) {
    if (G.items.length === 1) return choose(G.items[0]);
    var b = [Infinity, Infinity, -Infinity, -Infinity]; G.items.forEach(function (it) { b[0] = Math.min(b[0], it.x); b[1] = Math.min(b[1], it.y); b[2] = Math.max(b[2], it.x); b[3] = Math.max(b[3], it.y); });
    if (Math.max(b[2] - b[0], b[3] - b[1]) * Math.pow(2, zMax) > 60 && z < zMax - 0.3) { tapBefore = null; return fly(goal(unLon((b[0] + b[2]) / 2), unLat((b[1] + b[3]) / 2), Math.max(z + 1, Math.min(zMax, Math.log2(Math.min(Math.max(80, W - 110) / ((b[2] - b[0]) || 1e-9), Math.max(80, H - 150) / ((b[3] - b[1]) || 1e-9))))))); }
    var ul = mk("ul", "rm-many"); G.items.forEach(function (it) { var li = mk("li"), bt = mk("button", "", nameOf(it)); bt.type = "button"; bt.appendChild(mk("small", "", about(it))); bt.onclick = function () { choose(it); }; li.appendChild(bt); ul.appendChild(li); });
    card([mk("p", "", G.items.length + " at this place"), ul], [["Close", closeCard]]); ul.querySelector("button").focus({ preventScroll: true });
  }
  function choose(it) { closeCard(); sel = id(it); groupKey = ""; labelsDirty = true; ask(); emit(it.t, it.o); }
  on(cv, "wheel", function (e) {
    if (shared() && !e.ctrlKey && !e.metaKey) return hint((/Mac|iP/.test(navigator.platform || "") ? "Hold ⌘" : "Hold Ctrl") + " and scroll to zoom");
    e.preventDefault(); var p = where(e), d = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 300 : 1), k = e.ctrlKey && Math.abs(d) < 40 ? 0.011 : 0.0032; follow = false;
    if (!wheelTo) { stopAnim(); wheelTo = { z: z }; } wheelTo.z = clamp(wheelTo.z - clamp(d, -240, 240) * k, zMin, zMax); wheelTo.x = p.x; wheelTo.y = p.y;
    if (calm()) { zoomAt(wheelTo.z, p.x, p.y); wheelTo = null; return ask(); }
    if (!anim) anim = function (t, ms) { if (!wheelTo) return false; var left = wheelTo.z - z; if (Math.abs(left) < 0.004) { zoomAt(wheelTo.z, wheelTo.x, wheelTo.y); wheelTo = null; return false; } zoomAt(z + left * (1 - Math.exp(-ms / 65)), wheelTo.x, wheelTo.y); return true; }; ask();
  }, { passive: false });
  on(cv, "keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return; var k = e.key, m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
    if (m) { var s = S(), step = (e.shiftKey ? 240 : 90) / s, q = keyGoal && anim ? keyGoal : { x: cx, y: cy }, to = { x: clamp(q.x + m[0] * step, world.box[0], world.box[2]), y: clamp(q.y + m[1] * step, world.box[1], world.box[3]), z: z }; fly(to, 180); keyGoal = to; tellNext = true; }
    else if (k === "+" || k === "=" || k === "-" || k === "_") { zoomBy(k === "+" || k === "=" ? 1 : -1); tellNext = true; }
    else if (k === "Home" || k === "0") { home(); tellNext = true; }
    else if (k === "Enter" && picking) usePick();
    else if (k === "Escape" && picking) endPick(null);
    else if (k === "Escape" && !cardEl.hidden) closeCard();
    else if (k === "Escape" && sel) { sel = null; refresh(); }
    else return;
    e.preventDefault(); e.stopPropagation();
  });

  /* ----- buttons, scale, credit, cards ----- */
  function button(cls, label, paths, size, f) { var b = mk("button", cls); b.type = "button"; b.setAttribute("aria-label", label); b.title = label; b.appendChild(svg(paths, size)); b.onclick = f; return b; }
  var CC = "currentColor", meEl = mk("div", "rm-me"), pinEl = mk("div", "rm-pin"); meEl.appendChild(mk("u")); meEl.appendChild(mk("b"));
  [meEl, pinEl].forEach(function (n) { n.hidden = true; n.setAttribute("aria-hidden", "true"); root.appendChild(n); });
  var openB = mk("button", "rm-open", "List what's on this map"), listEl = mk("div", "rm-list rm-vh"), listH = mk("h3", "", "On this map"), listU = mk("ul"); openB.type = "button"; openB.setAttribute("aria-expanded", "false"); listEl.appendChild(listH); listEl.appendChild(listU); root.appendChild(openB); root.appendChild(listEl);
  function openList(o) { openB.setAttribute("aria-expanded", o); openB.textContent = o ? "Close the list" : "List what's on this map"; listEl.className = o ? "rm-list show" : "rm-list rm-vh"; listU.querySelectorAll("button").forEach(function (b) { b.tabIndex = o ? 0 : -1; }); }
  openB.onclick = function () { openList(openB.getAttribute("aria-expanded") !== "true"); };
  [listEl, openB].forEach(function (n) { on(n, "keydown", function (e) { if (e.key === "Escape" && openB.getAttribute("aria-expanded") === "true") { openList(false); openB.focus(); e.stopPropagation(); } }); });
  var ctl = mk("div", "rm-ctl"), north = mk("div", "rm-n"), zb = mk("div", "rm-z"), locB = null; north.setAttribute("role", "img"); north.setAttribute("aria-label", "North is up"); north.appendChild(svg([["M12 1.8 15.4 9 12 7.4 8.6 9z", CC], ["M8.4 21.2V13l7.2 8.2V13", "", CC, 2.1]], 24));
  var zIn = button("", "Zoom in", [["M12 5v14M5 12h14", "", CC]], 22, function () { zoomBy(1); }), zOut = button("", "Zoom out", [["M5 12h14", "", CC]], 22, function () { zoomBy(-1); }); zb.appendChild(zIn); zb.appendChild(zOut); ctl.appendChild(north); ctl.appendChild(zb);
  if (opts.locate !== false) { locB = button("rm-l", "Center on me", [["M12 1.8v4M12 18.2v4M1.8 12h4M18.2 12h4", "", CC], ["M12 18.2a6.2 6.2 0 1 0 0-12.4 6.2 6.2 0 0 0 0 12.4z", "", CC], ["M12 13.6a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2z", CC, CC, 1]], 24, findMe); ctl.appendChild(locB); }
  ctl.hidden = opts.controls === false; root.appendChild(ctl);
  var foot = mk("div", "rm-foot"), scale = mk("div", "rm-s"), scaleT = mk("span"), scaleB = mk("i"), creditText = str(data && data.credit), credit = mk("button", "rm-c", creditText); credit.type = "button"; credit.onclick = function () { creditOpen = !creditOpen; creditLook(); }; scale.appendChild(scaleT); scale.appendChild(scaleB); foot.appendChild(scale); foot.appendChild(credit); credit.hidden = !creditText; root.appendChild(foot);
  var creditOpen = false; /* on a narrow map the credit starts as two words and opens with a tap. On a wide one it is always in full */
  function creditLook() { var fold = W < 640; credit.disabled = !fold; if (fold) credit.setAttribute("aria-expanded", creditOpen); else credit.removeAttribute("aria-expanded"); credit.classList.toggle("fold", fold && !creditOpen); credit.textContent = fold && !creditOpen ? "Map credits" : creditText; }
  var hintEl = mk("div", "rm-hint"), hintT = 0; hintEl.setAttribute("aria-hidden", "true"); root.appendChild(hintEl);
  function hint(t) { hintEl.textContent = t; hintEl.classList.add("on"); clearTimeout(hintT); hintT = setTimeout(function () { hintEl.classList.remove("on"); }, 1400); }
  var cardEl = mk("div", "rm-card"), live = mk("div", "rm-vh"), sayT = 0; cardEl.hidden = true; cardEl.setAttribute("role", "group"); cardEl.setAttribute("aria-label", "Map message"); live.setAttribute("role", "status"); root.appendChild(cardEl); root.appendChild(live);
  function say(t) { live.textContent = ""; clearTimeout(sayT); sayT = setTimeout(function () { live.textContent = t; }, 60); }
  function foldCredit() { if (creditOpen && W < 640) { creditOpen = false; creditLook(); } }
  function card(nodes, buttons) { foldCredit(); cardEl.textContent = ""; nodes.forEach(function (n) { cardEl.appendChild(n); }); var row = mk("div", "rm-row"); buttons.forEach(function (b) { var x = mk("button", b[2] || "", b[0]); x.type = "button"; x.onclick = b[1]; row.appendChild(x); }); cardEl.appendChild(row); cardEl.hidden = false; return row; }
  function closeCard() { if (picking || cardEl.hidden) return; var had = cardEl.contains(document.activeElement); cardEl.hidden = true; if (had) cv.focus({ preventScroll: true }); }
  on(cardEl, "keydown", function (e) { if (e.key !== "Escape") return; e.stopPropagation(); if (picking) endPick(null); else closeCard(); });

  var STEPS = [50, 100, 200, 500, 1000, 2000, 2640, 5280, 10560, 26400, 52800, 105600, 264000, 528000], scaleNow = "";
  function furniture() {
    var ft = mpp() * 3.28084, best = STEPS[0], i; for (i = 0; i < STEPS.length; i++) if (STEPS[i] / ft <= 96) best = STEPS[i];
    var t = best < 2640 ? best + " ft" : best === 2640 ? "½ mi" : best / 5280 + " mi", w = Math.round(best / ft), hi = z >= zMax - 0.01, lo = z <= zMin + 0.01, key = [t, w, hi, lo].join();
    if (key !== scaleNow) { scaleNow = key; scaleT.textContent = t; scaleB.style.width = w + "px"; zIn.setAttribute("aria-disabled", hi); zOut.setAttribute("aria-disabled", lo); }
    if (picking) pickWords();
  }

  /* ----- the list for screen readers and keyboards ----- */
  function about(it) {
    var o = it.o; if (it.t === "person") return "Rider" + (stale(o) ? ", last seen over 5 minutes ago" : "");
    if (it.t === "event") { var t = new Date(o.at); return "Ride" + (isNaN(t) || o.at == null ? "" : ", " + t.toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })); }
    var K = kindOf(o); return K.say + (o.city ? " in " + o.city : "") + (K.on === "parks" && EMOTO[o.emoto] ? ". " + EMOTO[o.emoto] : "");
  }
  function visible() { var out = []; groups.forEach(function (G) { G.items.forEach(function (it) { var x = sx(it.x), y = sy(it.y); if (x >= 0 && y >= 0 && x <= W && y <= H) out.push([Math.hypot(x - W / 2, y - H / 2), it]); }); }); return out.sort(function (a, b) { return a[0] - b[0]; }).map(function (p) { return p[1]; }); }
  function nearCity() { var best = "", bd = 1e9, m = mid(), x = cx + (m.x - W / 2) / S(), y = cy + (m.y - H / 2) / S(); world.cities.forEach(function (c) { var d = Math.hypot(c.x - x, c.y - y) * (1 + 0.12 * c.rank); if (d < bd) { bd = d; best = c.name; } }); return bd * EARTH / 256 < 45000 ? best : ""; }
  var settleT = 0, listKey = "";
  function settle() { clearTimeout(settleT); settleT = setTimeout(function () {
    if (dead) return; var v = visible(), near = nearCity(), n = v.length, line = (n ? n + (n === 1 ? " pin" : " pins") : "No pins") + " on this map" + (near ? ", near " + near : ""), key = v.map(function (it) { return id(it) + nameOf(it) + about(it); }).join("\n") + line; keyGoal = null;
    if (key !== listKey && !listU.contains(document.activeElement)) {
      listKey = key; listU.textContent = ""; listH.textContent = line; var open = openB.getAttribute("aria-expanded") === "true";
      v.slice(0, 60).forEach(function (it) { var li = mk("li"), b = mk("button", "", nameOf(it).replace(/\.$/, "") + ". " + about(it) + "."); b.type = "button"; b.tabIndex = open ? 0 : -1; b.onclick = function () { openList(false); cv.focus({ preventScroll: true }); fly(goal(it.o.lon, it.o.lat, Math.max(z, 12))); if (picking && !picking.me && it.t !== "person") picking.spot = it; else choose(it); }; li.appendChild(b); listU.appendChild(li); });
      if (n > 60) listU.appendChild(mk("li", "", "And " + (n - 60) + " more. Zoom in to see them."));
      cv.setAttribute("aria-label", "Ride map. " + line + ". Arrow keys move, plus and minus zoom.");
    }
    if (tellNext) { tellNext = false; say(line); }
    for (var i = 0; i < LEVELS.length; i++) if (!world.levels[i]) { world.level(LEVELS[i] - 0.01); settle(); break; } /* get the next level of detail ready while nothing moves */
  }, 260); }

  /* ----- you are here ----- */
  var stopWatch = null, meTween = 0;
  function endWatch() { if (stopWatch) stopWatch(); stopWatch = null; }
  function showMe() { meEl.hidden = !me || !layers.me; if (locB) { locB.classList.toggle("on", !!me); var t = stopWatch ? "Center on me. Tap again when centered to turn location off" : "Center on me"; locB.setAttribute("aria-label", t); locB.title = t; } }
  function setMe(m) {
    if (!okPos(m)) { endWatch(); me = meDraw = null; follow = false; cancelAnimationFrame(meTween); showMe(); refresh(); emit("me", null); return; }
    var x = wx(m.lon), y = wy(m.lat), had = meDraw, x0, y0, t0 = null; me = { lon: m.lon, lat: m.lat, acc: num(m.acc) && m.acc > 0 ? m.acc : 0, manual: !!m.manual }; meEl.classList.toggle("set", me.manual); cancelAnimationFrame(meTween);
    if (had && W && !calm() && !document.hidden && Math.hypot(had.x - x, had.y - y) * S() < 300) {
      x0 = had.x; y0 = had.y; (function go() { meTween = requestAnimationFrame(function (t) { if (dead || !meDraw) return; if (t0 === null) t0 = t; var k = clamp((t - t0) / 450, 0, 1); meDraw = { x: x0 + (x - x0) * k, y: y0 + (y - y0) * k }; if (follow && !moving) { var s = S(); cx = meDraw.x - offX() / s; cy = meDraw.y - (mid().y - H / 2) / s; } ask(); if (k < 1) go(); }); })();
    } else { meDraw = { x: x, y: y }; if (follow) { fly(goal(m.lon, m.lat, z)); follow = true; } labelsDirty = true; ask(); }
    showMe(); emit("me", { lon: me.lon, lat: me.lat, acc: me.acc, manual: me.manual });
  }
  function inMap(p) { var b = world.lonlat; return p.lon >= b[0] && p.lon <= b[2] && p.lat >= b[1] && p.lat <= b[3]; }
  function toMe() { fly(goal(me.lon, me.lat, Math.max(z, me.acc > 2000 ? 10 : 13))); follow = !me.manual; }
  function findMe() {
    if (locB.classList.contains("busy")) return; if (picking && picking.me) endPick(null);
    if (me && !me.manual && inMap(me)) { var m = mid(); if (stopWatch && !anim && Math.hypot(sx(meDraw.x) - m.x, sy(meDraw.y) - m.y) < 6) { setMe(null); say("Location is off"); hint("Location is off"); } else toMe(); return; }
    locB.classList.add("busy"); locB.setAttribute("aria-busy", "true"); say("Looking for you"); endWatch();
    locate().then(function (r) {
      if (dead) return; locB.classList.remove("busy"); locB.removeAttribute("aria-busy"); if (picking) return;
      if (r.ok && !inMap(r)) { var t = "You're outside the part of Florida this map covers."; card([mk("p", "", t)], [["OK", closeCard]]); say(t); return; }
      if (r.ok) { closeCard(); lastTap = clock(); /* still the same tap */ stopWatch = watch(function (w) { if (w.ok && inMap(w)) setMe(w); }); setMe(r); toMe(); say("The map is centered on you"); return; }
      if (me && me.manual) toMe();
      card([mk("p", "", r.message), mk("p", "", "You can tap the map to say \"I'm here\". That stays on this device.")], [["Set where I am", placeMe, "go"], ["Close", closeCard]]); say(r.message + " You can also set where you are on the map.");
    });
  }
  function placeMe() { startPick({ me: true, cb: function (p) { if (p) { endWatch(); setMe({ lon: p.lon, lat: p.lat, acc: 0, manual: true }); say("Set. This stays on your device."); } } }); }

  /* ----- drop a meeting point ----- */
  function startPick(p) {
    if (picking) endPick(null); closeCard(); openList(false); hintEl.classList.remove("on"); sel = null; p.head = mk("p"); p.sub = mk("p"); var row = card([p.head, p.sub], [[p.me ? "I'm here" : "Use this spot", usePick, "go"], ["Cancel", function () { endPick(null); }]]); p.go = row.firstChild;
    picking = p; root.classList.add("pick"); setTouch(); drawPin(); pinEl.hidden = false; pickWords(); cardH = cardEl.offsetHeight; placePin(); say(p.head.textContent + " " + p.sub.textContent); cv.focus({ preventScroll: true }); refresh();
  }
  function drawPin() { pinEl.textContent = ""; pinEl.appendChild(svg([["M18 44C12 34 3 28 3 17.5a15 15 0 0 1 30 0C33 28 24 34 18 44z", T.accent, "#ffffff", 2], ["M18 12a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z", onTint(T.accent)]], 36, "0 0 36 46")); }
  function placePin() { var m = mid(); pinEl.style.left = m.x + "px"; pinEl.style.top = m.y + "px"; }
  function pickWords() {
    var p = picking, m = mid(); if (p.spot && !anim && Math.hypot(sx(p.spot.x) - m.x, sy(p.spot.y) - m.y) > 14) p.spot = null;
    var no = !!p.spot && p.spot.t === "spot" && p.spot.o.emoto === "no", near = p.me || p.spot ? "" : nearCity(), h = p.me ? "Where are you?" : p.spot ? nameOf(p.spot) : "Meeting point" + (near ? " near " + near : ""), s = p.me ? "Tap the map, or move it under the pin. This stays on your device." : no ? "E-motos aren't allowed here. Pick another place." : p.spot ? about(p.spot) : "Tap a place, or move the map under the pin.";
    if (p.head.textContent !== h) p.head.textContent = h; if (p.sub.textContent !== s) p.sub.textContent = s; if (p.go.disabled !== no) p.go.disabled = no;
  }
  function pickTap(p, G) {
    if (picking.me) return endPick(p); var it = G && G.items[0];
    if (G && it.t !== "person") {
      if (G.items.length > 1 && z < zMax - 0.4) { fly(goal(unLon(G.x), unLat(G.y), Math.min(zMax, z + 2.5))); return; }
      it = G.items.filter(function (i) { return i.t === "spot"; })[0] || it; fly(goal(it.o.lon, it.o.lat, Math.max(z, 13))); picking.spot = it; say(nameOf(it) + ". " + about(it)); return;
    }
    picking.spot = null; fly(goal(p.lon, p.lat, z), 260);
  }
  function usePick() {
    if (!picking || picking.go.disabled) return; var m = mid(), p = at(m.x, m.y), s = picking.spot; if (s && anim) return;
    if (s) { p = { lon: s.o.lon, lat: s.o.lat, name: nameOf(s) }; if (s.t === "spot") p.spotId = s.o.id; } p.lon = Math.round(p.lon * 1e5) / 1e5; p.lat = Math.round(p.lat * 1e5) / 1e5; endPick(p);
  }
  function endPick(v) { var p = picking; if (!p) return; picking = null; cardH = 0; root.classList.remove("pick"); pinEl.hidden = true; closeCard(); setTouch(); refresh(); try { p.cb(v); } catch (e) { later(function () { throw e; }); } }

  /* ----- size, theme, life ----- */
  function resize() {
    if (dead) return; var w = root.clientWidth, h = root.clientHeight, d = clamp(window.devicePixelRatio || 1, 1, 3); if (!w || !h) return; setTouch(); if (w === W && h === H && d === D) return;
    if (d !== D) sprites.clear(); W = w; H = h; D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); buf.ok = false; labelsDirty = true;
    var b = world.box; zMin = clamp(Math.log2(Math.min(W / (b[2] - b[0]), H / (b[3] - b[1]))) - 0.15, 3, 9); if (picking) cardH = cardEl.offsetHeight; creditLook();
    if (!placed) { var v = opts.view; if (okPos(v)) { var to = goal(v.lon, v.lat, num(v.zoom) ? v.zoom : 10); cx = to.x; cy = to.y; z = to.z; placed = true; } else home(true); }
    setTouch(); placePin(); cancelAnimationFrame(raf); raf = 0; frame(clock()); /* in the same tick, so a resize never flashes blank */
  }
  function setTheme(t) {
    var o = t && typeof t === "object" ? t : null, name = o ? o.name || o.mode || "dark" : t || "dark"; if (name === "auto") name = window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"; if (name !== "light") name = "dark";
    T = Object.assign({}, THEMES[name]); if (o) Object.keys(THEMES[name]).forEach(function (k) { if (typeof o[k] === typeof T[k] && o[k]) T[k] = o[k]; }); T.accent = tint(T.accent, THEMES[name].accent);
    var v = { "--f": T.surface, "--i": T.ink, "--d": T.dim, "--l": T.line, "--h": T.press, "--g": T.glass, "--a": T.accent, "--oa": onTint(T.accent) }; Object.keys(v).forEach(function (k) { root.style.setProperty(k, v[k]); }); root.style.background = T.sea; root.style.colorScheme = name;
    sprites.clear(); labels.forEach(function (l) { l.a = 1; }); labelsDirty = true; buf.ok = false; if (picking) drawPin(); ask();
  }
  function take(list, t) { return (Array.isArray(list) ? list : []).filter(okPos).map(function (o, i) { return { t: t, o: o.id == null ? Object.assign({}, o, { id: t + i }) : o, x: wx(o.lon), y: wy(o.lat) }; }); }
  function refresh() { groupKey = ""; labelsDirty = true; if (sel && !spots.concat(events, people).some(function (it) { return id(it) === sel; })) sel = null; ask(); }
  function setLayers(l) { if (!l) return; if ("spots" in l) layers.shops = layers.parks = layers.charge = !!l.spots; Object.keys(layers).forEach(function (k) { if (k in l) layers[k] = !!l[k]; }); showMe(); refresh(); }
  var ro = window.ResizeObserver ? new ResizeObserver(resize) : null; if (ro) ro.observe(root); on(window, "resize", resize);
  if (document.fonts) { var fonts = function () { if (dead) return; sprites.clear(); widths.clear(); labelsDirty = true; ask(); }; if (document.fonts.ready) document.fonts.ready.then(fonts); if (document.fonts.addEventListener) on(document.fonts, "loadingdone", fonts); }

  var api = {
    setTheme: setTheme, setMe: setMe, resize: resize, setLayers: setLayers,
    setPeople: function (l) { people = take(l, "person"); refresh(); },
    setEvents: function (l) { events = take(l, "event"); refresh(); },
    setSpots: function (l) { spots = take(l, "spot"); refresh(); },
    flyTo: function (lon, lat, zoom) { if (okPos({ lon: lon, lat: lat })) fly(goal(lon, lat, num(zoom) ? zoom : Math.max(z, 12))); },
    fitCity: function (name) { /* a city, or a county such as Polk */
      var want = str(name).toLowerCase().replace(/,.*$/, "").trim(), c, p; if (!want) return false;
      c = world.cities.filter(function (o) { return o.name.toLowerCase() === want; })[0]; if (c) { fly(goal(unLon(c.x), unLat(c.y), c.rank <= 1 ? 10.6 : c.rank === 2 ? 11.2 : 12)); return true; }
      want = want.replace(/\s+county$/, ""); p = world.counties.filter(function (o) { return o.name.toLowerCase().replace(/\s+county$/, "") === want; })[0]; if (p) { fitBox(p.b, 11.5); return true; } return false;
    },
    pick: function (cb) { var p = { cb: typeof cb === "function" ? cb : function () {} }; startPick(p); return function () { if (picking === p) endPick(null); }; },
    on: function (name, cb) { (subs[name] = subs[name] || []).push(cb); return function () { subs[name] = (subs[name] || []).filter(function (f) { return f !== cb; }); }; },
    select: function (want) { sel = null; if (want != null) spots.concat(events, people).some(function (it) { if (id(it) === want || it.o.id === want) { sel = id(it); return true; } return false; }); refresh(); },
    setAvoid: function (l) { var was = avoid.join(); avoid = Array.isArray(l) ? l : []; if (avoid.join() !== was) { labelsDirty = true; ask(); } }, /* [[left,top,right,bottom]] in map pixels: no names or road signs under these buttons */
    setPadding: function (p) { ["top", "right", "bottom", "left"].forEach(function (k) { if (p && num(p[k])) pad[k] = p[k]; root.style.setProperty("--p" + k[0], pad[k] + "px"); }); placePin(); ask(); },
    setGestures: function (m) { gestures = m; setTouch(); },
    home: function () { home(true); }, /* the first view again, clear of the padding */
    getView: function () { var p = at(W / 2, H / 2); return { lon: p.lon, lat: p.lat, zoom: z }; },
    getMe: function () { return me && { lon: me.lon, lat: me.lat, acc: me.acc, manual: me.manual }; },
    stats: function () { return { frames: stats.frames, grounds: stats.grounds, groups: groups.length, labels: labels.size, moving: moving }; },
    destroy: function () { if (dead) return; endPick(null); dead = true; [raf, meTween].forEach(cancelAnimationFrame.bind(window)); [tapTimer, settleT, hintT, sayT].forEach(clearTimeout); endWatch(); if (ro) ro.disconnect(); offs.forEach(function (f) { f(); }); sprites.clear(); labels.clear(); cv.width = cv.height = base.width = base.height = 0; root.remove(); subs = {}; }
  };
  spots = take(opts.spots === undefined ? window.FL_SPOTS : opts.spots, "spot"); events = take(opts.events, "event"); people = take(opts.people, "person"); setTheme(opts.theme); setLayers(opts.layers);
  if (!hasMap) { var none = mk("div", "rm-none", "The map didn't load. Close this and try again."); none.setAttribute("role", "alert"); root.appendChild(none); }
  resize(); return api;
}

window.RideMap = { create: create, locate: locate, watch: watch, words: WORDS, glyph: function (kind) { return svg([[kind === "ride" ? RIDE : kind === "person" ? "M12 12.4a4.7 4.7 0 1 0 0-9.4 4.7 4.7 0 0 0 0 9.4zM3 21.4c.5-4.8 3.800-7.300 9-7.300s8.500 2.500 9 7.300z" : kindOf({ kind: kind }).d, "currentColor"]], 24); } };
})();
