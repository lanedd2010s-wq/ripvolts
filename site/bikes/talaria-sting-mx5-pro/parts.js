/* Talaria Sting MX5 Pro: the shapes that make this bike recognisable. Built on the Sting R MX4 kit (same maker, same layout); frame brace, battery ribs, lid,
   swingarm, tail, front panel, light, plate, controller cover, chain guards and side panels are this bike's own, measured on square right and left photos.
   Millimetres in bike coordinates (CONTRACT.md). Side outlines come from geometry.json. No names, logos or factory graphics: the red shapes are plain.
   Families: frame:braced subframe:cast fasteners:set swingarm:wide linkage:rocker shock:piggyback skidPlate:belly chainGuard:truss chainGuide:block rearDiscGuard:hook
   axleBlocks:slotted motor:barred motorCover:five primaryDrive:case battery:ribbed batteryTray:arch controller:panel wiring:routed chargePort:cap sideShrouds:shell
   sidePanels:wedge tail:spear rearFender:hugger taillight:bar fork:plain headlight:pod numberPlate:shield frontFender:twoPart brakeHoses:routed frontDisc/rearDisc:blades */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["talaria-sting-mx5-pro"] = window.BIKE_DATA["talaria-sting-mx5-pro"] || {};
(function () {
'use strict';
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, ID = 'talaria-sting-mx5-pro:';

/* ===================== small maths ===================== */
function lerp(a, b, t) { return a + (b - a) * t; }
function mix(a, b, t) { return a.map(function (v, i) { return lerp(v, b[i], t); }); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function tab(t, x) { if (x <= t[0][0]) return t[0][1]; for (var i = 1; i < t.length; i++) if (x <= t[i][0]) return lerp(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return t[t.length - 1][1]; }
function sub(a, b) { return a.map(function (v, i) { return v - b[i]; }); }
function unit(a) { var l = Math.sqrt(a.reduce(function (s, v) { return s + v * v; }, 0)) || 1; return a.map(function (v) { return v / l; }); }
function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
function area(p) { var a = 0; for (var i = 0; i < p.length; i++) { var q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; }
function ccw(p) { return area(p) < 0 ? p.slice().reverse() : p.slice(); }
/* round every corner a little */
function soft(p, r) {
  if (!r) return p.slice(); var o = [], n = p.length;
  p.forEach(function (q, i) {
    var a = p[(i - 1 + n) % n], b = p[(i + 1) % n], la = dist(a, q), lb = dist(b, q), u = [(a[0] - q[0]) / la, (a[1] - q[1]) / la], v = [(b[0] - q[0]) / lb, (b[1] - q[1]) / lb], c = u[0] * v[0] + u[1] * v[1];
    if (c < -0.97) { o.push([q[0], q[1]]); return; }
    var s = Math.min(r, la * 0.42, lb * 0.42), A = [q[0] + u[0] * s, q[1] + u[1] * s], B = [q[0] + v[0] * s, q[1] + v[1] * s];
    [0, 0.33, 0.67, 1].forEach(function (t) { o.push([(1 - t) * (1 - t) * A[0] + 2 * t * (1 - t) * q[0] + t * t * B[0], (1 - t) * (1 - t) * A[1] + 2 * t * (1 - t) * q[1] + t * t * B[1]]); });
  });
  return o;
}
/* extra points along straight edges, bowed by a hair: the triangulator drops points that lie exactly on a line and leaves gaps there */
function dens(p, m) { var o = []; p.forEach(function (a, i) { var b = p[(i + 1) % p.length], L = dist(a, b) || 1, k = Math.max(1, Math.ceil(L / m)); for (var j = 0; j < k; j++) { var t = j / k, h = 0.12 * t * (1 - t); o.push([lerp(a[0], b[0], t) + (b[1] - a[1]) / L * h, lerp(a[1], b[1], t) - (b[0] - a[0]) / L * h]); } }); return o; }
/* move a closed outline inwards by d (outwards when d is negative) */
function inset(p, d) {
  var s = area(p) > 0 ? 1 : -1, n = p.length; return p.map(function (q, i) {
    var u = unit(sub(q, p[(i - 1 + n) % n])), v = unit(sub(p[(i + 1) % n], q)), m = [-(u[1] + v[1]), u[0] + v[0]], l = Math.hypot(m[0], m[1]);
    if (l < 1e-6) return q.slice(); var k = d * s * Math.min(1.6, 2 / l) / l; return [q[0] + m[0] * k, q[1] + m[1] * k]; });
}
/* band beside an open line, between two distances to its left */
function band(line, a, b) {
  function off(d) { return line.map(function (q, i) { var u = unit(sub(line[Math.min(line.length - 1, i + 1)], line[Math.max(0, i - 1)])), k = typeof d === 'function' ? d(i / (line.length - 1)) : d; return [q[0] - u[1] * k, q[1] + u[0] * k]; }); }
  return off(a).concat(off(b).reverse());
}
/* part of an outline on the positive side of a line through p with direction d */
function cut(poly, p, d, keep) {
  var o = [], s = keep || 1, f = function (q) { return s * (d[0] * (q[1] - p[1]) - d[1] * (q[0] - p[0])); };
  poly.forEach(function (a, i) { var b = poly[(i + 1) % poly.length], x = f(a), y = f(b); if (x >= 0) o.push(a); if ((x >= 0) !== (y >= 0)) o.push(mix(a, b, x / (x - y))); }); return o;
}
function hull(p) { p = p.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); function half(q) { var h = []; q.forEach(function (c) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (c[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (c[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(c); }); h.pop(); return h; } return half(p).concat(half(p.slice().reverse())); }
function ring(x, y, r, n, a0) { var o = []; for (var i = 0; i < n; i++) { var a = (a0 || 0) + i / n * 2 * PI; o.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return o; }
function num(v) { return typeof v === 'function' ? v : function () { return v; }; }
function mirror(g) {
  var h = g.clone(), p = h.attributes.position.array, q = h.attributes.normal.array, i; for (i = 2; i < p.length; i += 3) { p[i] = -p[i]; q[i] = -q[i]; }
  if (h.index) { var x = h.index.array; for (i = 0; i < x.length; i += 3) { var t = x[i + 1]; x[i + 1] = x[i + 2]; x[i + 2] = t; } }
  else { [p, q].forEach(function (a) { for (i = 0; i < a.length; i += 9) for (var c = 0; c < 3; c++) { var t = a[i + 3 + c]; a[i + 3 + c] = a[i + 6 + c]; a[i + 6 + c] = t; } }); }
  return h;
}

/* flat triangles that fill an outline with holes, split until no edge is longer than m, so the face can follow a curved z */
function faces(P, H, m) {
  var v2 = function (l) { return l.map(function (p) { return new T.Vector2(p[0], p[1]); }); }, pts = P.slice(); H = H.map(function (h) { return h.slice().reverse(); });
  var F = T.ShapeUtils.triangulateShape(v2(P), H.map(v2)); H.forEach(function (h) { pts = pts.concat(h); });
  for (var pass = 0; pass < 8; pass++) {
    var mids = {}, out = [], any = false, mid = function (a, b) { if (dist(pts[a], pts[b]) < m) return -1; var k = Math.min(a, b) + '_' + Math.max(a, b); if (mids[k] === undefined) { mids[k] = pts.length; pts.push(mix(pts[a], pts[b], 0.5)); any = true; } return mids[k]; };
    F.forEach(function (f) {
      var a = f[0], b = f[1], c = f[2], x = mid(a, b), y = mid(b, c), z = mid(c, a), n = (x >= 0) + (y >= 0) + (z >= 0), t;
      if (!n) { out.push(f); return; } if (n === 3) { out.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]); return; }
      while (!(n === 1 ? x >= 0 : z < 0)) { t = a; a = b; b = c; c = t; t = x; x = y; y = z; z = t; }
      if (n === 1) out.push([a, x, c], [x, b, c]); else out.push([a, x, y], [x, b, y], [a, y, c]);
    }); F = out; if (!any) break;
  }
  if (window.BikeKitPB && window.BikeKitPB.relax) window.BikeKitPB.relax(pts, F, 0);   // even triangles, so the forged faces shade without streaks
  return F.map(function (f) { var q = f.map(function (i) { return pts[i]; }); return (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0 ? [q[0], q[2], q[1]] : q; });
}

/* Thick cast or moulded piece from a side outline. zo and zi: outer and inner face, a number or f(x, y).
   bv [width, depth]: bevel along the outer edge and round every hole. */
function forge(ctx, pts, o) {
  var ed = (o.edge || 23) * (ctx.light ? 1.7 : 1), bw = (o.bv || [2, 1.6])[0], bh = (o.bv || [2, 1.6])[1], zo = num(o.zo), zi = num(o.zi), S = [], r = o.round == null ? 4 : o.round;
  var P0 = dens(soft(ccw(pts), r), ed), P1 = bw ? inset(P0, bw) : P0, H0 = (o.holes || []).map(function (h) { return dens(soft(ccw(h.r ? ring(h.at[0], h.at[1], h.r, ctx.light ? 12 : 20) : h), h.r ? 0 : Math.min(r, 3)), ed); }), H1 = H0.map(function (h) { return bw ? inset(h, -bw * 0.7) : h; });
  faces(P1, H1, ed * 1.6).forEach(function (f) {
    [zo, zi].forEach(function (z, k) { (k ? [f[0], f[2], f[1]] : f).forEach(function (q) { S.push(q[0], q[1], z(q[0], q[1])); }); });
  }); var hb = Math.min(bh, 1);
  function quad(A, B, C, D) { S.push(A[0], A[1], A[2], B[0], B[1], B[2], C[0], C[1], C[2], A[0], A[1], A[2], C[0], C[1], C[2], D[0], D[1], D[2]); }
  function skirt(e0, e1, hole) {
    var rows = [e1.map(function (q) { return [q[0], q[1], zo(q[0], q[1])]; }), e0.map(function (q) { return [q[0], q[1], zo(q[0], q[1]) - bh]; }), e0.map(function (q) { return [q[0], q[1], zi(q[0], q[1]) + hb]; }), e1.map(function (q) { return [q[0], q[1], zi(q[0], q[1])]; })], n = e0.length;
    for (var j = 0; j < 3; j++) for (var i = 0; i < n; i++) { var b = (i + 1) % n; if (hole) quad(rows[j][i], rows[j][b], rows[j + 1][b], rows[j + 1][i]); else quad(rows[j][i], rows[j + 1][i], rows[j + 1][b], rows[j][b]); }
  }
  skirt(P0, P1); H0.forEach(function (h, i) { skirt(h, H1[i], true); });
  return ctx.geoOf.soup(S, o.crease || 34);
}

/* ===================== builder ===================== */
function Kit(ctx) {
  var G = new T.Group(), K = {
    G: G, ctx: ctx, n: function (full, lite) { return ctx.light ? lite : full; },
    add: function (g, zone, kind) { if (g) G.add(g.isObject3D ? g : ctx.mesh(g, zone, kind)); return K; },
    both: function (g, zone, kind) { K.add(g, zone, kind); return K.add(mirror(g), zone, kind); },
    left: function (g, zone, kind) { return K.add(mirror(g), zone, kind); },
    forge: function (p, zo, zi, zone, kind, o) { return K.both(forge(ctx, p, Object.assign({ zo: zo, zi: zi }, o || {})), zone, kind || 'powder'); },
    one: function (s, p, zo, zi, zone, kind, o) { var g = forge(ctx, p, Object.assign({ zo: zo, zi: zi }, o || {})); return s > 0 ? K.add(g, zone, kind || 'powder') : K.left(g, zone, kind || 'powder'); },
    tube: function (p, d, zone, kind, o) { G.add(ctx.tube(p, d, Object.assign({ zone: zone, kind: kind || 'powder' }, o || {}))); return K; },
    tubes: function (p, d, zone, kind, o) { K.tube(p, d, zone, kind, o); return K.tube(p.map(function (q) { return [q[0], q[1], -q[2]]; }), d, zone, kind, o); },
    box: function (s, at, rot, zone, kind, r) { G.add(ctx.box(s, { at: at, rot: rot || [0, 0, 0], r: r == null ? 2 : r, zone: zone, kind: kind || 'plastic' })); return K; },
    boxes: function (s, at, rot, zone, kind, r) { K.box(s, at, rot, zone, kind, r); rot = rot || [0, 0, 0]; return K.box(s, [at[0], at[1], -at[2]], [-rot[0], -rot[1], rot[2]], zone, kind, r); },
    lathe: function (pr, ax, at, zone, kind, o) { G.add(ctx.lathe(pr, Object.assign({ axis: ax, at: at, zone: zone, kind: kind || 'alloy' }, o || {}))); return K; },
    lathes: function (pr, at, zone, kind, o) { K.lathe(pr, [0, 0, 1], at, zone, kind, o); return K.lathe(pr, [0, 0, -1], [at[0], at[1], -at[2]], zone, kind, o); },
    loft: function (s, zone, kind, o) { return K.add(ctx.geoOf.loft(s, Object.assign({ steps: K.n(4, 2) }, o || {})), zone, kind || 'plastic'); },
    bolt: function (p, d, s, o) { G.add(ctx.bolt(p, d, s, Object.assign({ head: 'button' }, o || {}))); return K; },
    bolts: function (p, d, s, o) { K.bolt(p, d, s, o); return K.bolt([p[0], p[1], -p[2]], [d[0], d[1], -d[2]], s, o); },
    /* stacked weld bead along a line, both sides */
    seam: function (p, r, zone) { var L = 0; for (var i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]); return K.tubes(p, function (t) { return 2 * r * (0.86 + 0.16 * Math.abs(Math.sin(t * L / (r * 1.7) * PI / 2))); }, zone, 'powder', { spline: true, step: K.n(r * 0.9, r * 2.2), segs: 7 }); }
  };
  return K;
}
function add(slot, name, fn) { BP.add(slot, ID + name, function (ctx, p) { var K = Kit(ctx); fn(K, ctx, p || {}); return K.G; }); }
function out(ctx, name) { return (ctx.geo.bodyPanels || []).filter(function (b) { return b.name === name; })[0].sidePts; }
/* line of the fork legs at height y: [x, y], and the unit vectors up and ahead of the legs */
function fork(ctx) {
  var a = ctx.P.headBottom, b = ctx.P.headTop, u = unit([b[0] - a[0], b[1] - a[1]]), f = [u[1], -u[0]], off = ctx.S.steerToForkOffset || 38, z = ctx.S.forkSpacing / 2;
  return { u: u, f: f, z: z, at: function (y) { var s = (y - a[1] - f[1] * off) / u[1]; return [a[0] + u[0] * s + f[0] * off, y]; } };
}
/* rounded rectangle ring across the bike: bottom point, top point, half width, corner radius */
function boxRing(b, t, w, r, n) {
  var u = unit(sub(t, b)), H = dist(b, t), o = []; r = Math.min(r, H / 2 - 0.1, w - 0.1); n = n || 4;
  [[H - r, w - r], [H - r, r - w], [r, r - w], [r, w - r]].forEach(function (c, k) { for (var i = 0; i <= n; i++) { var a = (k + i / n) * PI / 2, h = c[0] + r * Math.sin(a), z = c[1] + r * Math.cos(a); o.push([b[0] + u[0] * h, b[1] + u[1] * h, z]); } });
  return o;
}

/* ===================== FRAME: forged spars and uprights ===================== */
var SPAR_Z = [[443, 84], [521, 88], [599, 94], [697, 98], [775, 90], [845, 67], [885, 47], [901, 41], [916, 37]];
function sparZ(x) { return tab(SPAR_Z, x); }
var UP_Z = [[402, 103], [443, 105], [489, 102], [552, 94], [636, 88], [690, 80]], UP_T = [[402, 14], [500, 14], [570, 24], [690, 26]];
function upZ(x, y) { return tab(UP_Z, y); }
var PIL_Z = [[483, 72], [508, 72], [567, 73], [655, 77], [722, 78]];
var POST_Z = [[316, 66], [400, 72], [440, 80], [500, 86], [622, 92]];
function postZ(x, y) { return tab(POST_Z, y); }
add('frame', 'braced', function (K, ctx) {
  var P = ctx.P, Z = 'frame', a = P.headBottom, b = P.headTop, u = unit([b[0] - a[0], b[1] - a[1], 0]), pv = P.swingPivot, L = dist(a, b), i;
  function on(s) { return [a[0] + u[0] * s, a[1] + u[1] * s, 0]; }
  /* head tube with its weld rings and bearing cups, and the neck the spars run into */
  K.lathe([[23, 0], [31, 0], [32.5, 2], [32.5, 13], [30.5, 17], [30.5, L - 17], [32.5, L - 13], [32.5, L - 2], [31, L], [23, L]], u, on(0), Z, 'powder');
  K.add(ctx.weld(on(19), u, 61, { zone: Z })).add(ctx.weld(on(L - 19), u, 61, { zone: Z }));
  K.loft([boxRing([842, 732], [842, 856], 52, 12), boxRing([876, 758], [872, 872], 44, 12), boxRing([914, 781], [898, 890], 32, 12), boxRing([948, 794], [908, 892], 27, 12)], Z, 'powder', { crease: 40 });
  K.seam([[900, 889, 24], [917, 842, 31], [936, 795, 29]], 2.6, Z);
  /* side plate at the head that forks into the spar and the brace below it, with the long open slot between them */
  var sp = out(ctx, 'frameSpar'), slot = ccw(out(ctx, 'frameSparSlot'));
  K.forge(sp, sparZ, function (x) { return sparZ(x) - 22; }, Z, 'powder', { holes: [slot], bv: [3.6, 3], round: 5 });
  /* raised rail along the spar and the lip along the brace: the light catches these two lines */
  K.forge([[470, 672], [508, 691], [600, 740], [698, 789], [757, 815], [815, 849], [868, 868], [872, 861], [817, 838], [758, 803], [700, 777], [602, 728], [512, 680], [474, 663]], function (x) { return sparZ(x) + 2; }, function (x) { return sparZ(x) - 1.5; }, Z, 'powder', { bv: [2, 1.6], round: 3 });
  K.forge([[588, 628], [604, 635], [650, 661], [700, 689], [752, 717], [757, 732], [748, 733], [698, 703], [648, 675], [600, 648], [588, 642]], function (x) { return sparZ(x) + 2; }, function (x) { return sparZ(x) - 1.5; }, Z, 'powder', { bv: [2, 1.6], round: 3 });
  /* upright with pivot eye and lower leg in one piece */
  var up = ccw(out(ctx, 'frameUpright')); K.forge(cut(up, [0, 402], [1, 0], 1), upZ, function (x, y) { return upZ(x, y) - tab(UP_T, y); }, Z, 'powder', { bv: [3.2, 2.6], round: 5 });
  K.forge(cut(up, [0, 412], [1, 0], -1), 77, 58, Z, 'powder', { bv: [3.2, 2.6], round: 5 }).forge([[443, 397], [505, 397], [503, 414], [441, 414]], 95, 60, Z, 'powder', { round: 3 });
  /* pressed line down the upright */
  K.forge([[406, 680], [420, 672], [436, 640], [449, 596], [462, 543], [470, 506], [462, 506], [442, 560], [424, 620]], function (x, y) { return upZ(x, y) + 1.2; }, function (x, y) { return upZ(x, y) - 1; }, 'recess', 'powder', { bv: [1.2, 1], round: 2 });
  /* the brace turns down into a slim post that runs in front of the pivot to the foot */
  K.forge(out(ctx, 'framePost'), postZ, function (x, y) { return postZ(x, y) - 18; }, Z, 'powder', { bv: [3.2, 2.6], round: 6 });
  K.forge([[534, 654], [526, 600], [516, 540], [509, 482], [515, 482], [524, 540], [535, 598], [544, 650]], function (x, y) { return postZ(x, y) + 1.4; }, function (x, y) { return postZ(x, y) - 1; }, 'recess', 'powder', { bv: [1.2, 1], round: 2 });
  /* joints behind the faces, so every piece runs into the next */
  K.forge([[398, 690], [420, 640], [452, 632], [478, 648], [482, 668], [446, 674], [420, 696]], 78, 58, Z, 'powder', { round: 3 });
  K.forge([[518, 640], [524, 684], [580, 692], [590, 628], [572, 598], [530, 604]], 73, 57, Z, 'powder', { round: 3 });
  K.forge([[742, 688], [752, 746], [796, 772], [836, 742], [812, 684]], 70, 56, Z, 'powder', { round: 3 });
  K.forge([[484, 470], [488, 512], [520, 520], [566, 512], [566, 490], [540, 462], [505, 462]], 74, 58, Z, 'powder', { round: 4 });
  /* window: rear post, bottom rail and front pillar */
  K.forge(out(ctx, 'frameFrontPillar'), function (x, y) { return tab(PIL_Z, y) - 2; }, 56, Z, 'powder', { bv: [2, 1.6], round: 5 });
  /* black bracket that carries the top of the motor */
  K.forge(out(ctx, 'motorBracket'), 67, 57, Z, 'powder', { bv: [1.8, 1.4], round: 4 });
  /* cross pieces, shock clevis, motor and link mounts: inferred */
  K.tube([[532, 690, -72], [532, 690, 72]], 24, Z).tube([[498, 330, -66], [498, 330, 66]], 16, Z).tube([[754, 506, -60], [754, 506, 60]], 16, Z).tube([[545, 306, -56], [545, 306, 56]], 12, Z);
  K.forge(hull(ring(P.shockTop[0], P.shockTop[1], 12, 14).concat(ring(532, 690, 15, 14))), 24, 17.5, Z, 'powder', { round: 0, bv: [1.4, 1] });
  var lk = P.linkLower; K.forge(hull(ring(lk[0], lk[1], 11, 12).concat(ring(498, 330, 12, 12))), 45, 39, Z, 'powder', { round: 0, bv: [1.4, 1] });
  /* cast truss between the pivot and the pegs, seen behind the linkage */
  K.forge([[411, 398], [428, 412], [500, 410], [506, 356], [470, 338], [432, 338], [412, 362]], 66, 56, Z, 'powder', { round: 5, bv: [2, 1.6], holes: [[[426, 392], [462, 396], [446, 356], [428, 364]], [[474, 392], [492, 392], [490, 362], [458, 352]]] });
  /* triangular peg bracket off the foot of each upright; the left one also carries the stand */
  K.forge([[419, 296], [419, 334], [436, 340], [500, 350], [518, 338], [520, 316], [500, 306], [462, 293]], 102.6, 95, Z, 'powder', { round: 5, bv: [1.6, 1.2] });
  K.lathes([[0, 0], [14, 0], [12, 14], [12, 34], [0, 34]], [502, 329, 66], Z, 'powder').lathes([[0, 0], [9, 0], [9, 38], [0, 38]], [514, 325, 62], Z, 'powder');
  K.one(-1, [[383, 292], [383, 310], [394, 319], [440, 322], [440, 293], [396, 286]], 96.4, 90, Z, 'powder', { round: 5, bv: [1.6, 1.2] }).boxes([26, 16, 8], [432, 312, 92], null, Z, 'powder', 2);
  /* ears for the seat casting */
  K.forge([[390, 676], [391, 716], [403, 726], [415, 716], [420, 676]], 62, 50, Z, 'powder', { round: 5 });
  K.forge([[524, 690], [534, 734], [547, 743], [561, 735], [580, 712], [560, 690]], 71, 58, Z, 'powder', { round: 5 });
  /* swingarm bolt and its round caps with a ring step and a small hex */
  K.tube([[pv[0], pv[1], -104], [pv[0], pv[1], 104]], 16, 'bare', 'steel');
  K.lathes([[0, 0], [28, 0], [28, 5.5], [26.6, 7], [22, 7], [21, 5.6], [18, 5.6], [17, 7], [6.4, 7], [6.4, 3.5], [0, 3.5]], [pv[0], pv[1], 104.4], 'caps', 'alloy').lathes([[0, 0], [5.6, 0], [5.6, 2.4], [0, 2.4]], [pv[0], pv[1], 107.6], 'bare', 'steel', { segs: 6 });
  /* stacked welds where the plates meet */
  K.seam([[446, 662, 85], [449, 652, 85.5], [457, 641, 87], [470, 645, 85]], 2.7, Z); K.seam([[523, 607, 90], [540, 604, 91.5], [562, 606, 91]], 2.4, Z);
  K.seam([[757, 699, 77], [776, 721, 78], [797, 714, 78], [817, 706, 77]], 2.7, Z);
});

/* ===================== SUBFRAME: one cast arm each side ===================== */
function subZ(x) { return tab([[268, 56], [348, 66], [413, 77], [482, 82], [560, 85]], x); }
add('subframe', 'cast', function (K, ctx) {
  K.forge(out(ctx, 'subframeCasting'), subZ, function (x) { return subZ(x) - 14; }, 'subframe', 'powder', { bv: [2.6, 2.2], round: 4 });
  [[547, 731], [403, 712]].forEach(function (q) { var z = subZ(q[0]); K.lathes([[7, 0], [13, 0], [13, 1.6], [12, 2.6], [7, 2.6]], [q[0], q[1], z - 0.6], 'subframe', 'powder'); });
  /* cross pieces under the seat */
  K.tube([[330, 748, -56], [330, 748, 56]], 13, 'subframe').tube([[284, 772, -49], [284, 772, 49]], 9, 'subframe');
  K.boxes([26, 5, 18], [452, 751, 70], [0, 0, 0.42], 'pads', 'rubber', 1.5).boxes([26, 5, 16], [318, 759, 56], [0, 0, -0.36], 'pads', 'rubber', 1.5);
});

/* ===================== FASTENERS: the bolts that hold frame, seat casting, motor and shock ===================== */
add('fasteners', 'set', function (K, ctx, p) {
  var P = ctx.P, o = function (h) { return { head: p.head || h, zone: p.zone || 'bolts' }; };
  [[700, 468, 57, 6], [645, 438, 67, 6], [672, 455, 67, 6], [578, 472, 67, 6], [860, 850, 57, 6], [540, 326, 77, 6], [488, 330, 77, 6], [P.shockTop[0], P.shockTop[1], 24, 10], [P.linkLower[0], P.linkLower[1], 45, 8], [547, 731, subZ(547) + 2, 8], [403, 712, subZ(403) + 2, 8], [502, 329, 102.6, 8], [430, 328, 109, 6], [458, 328, 109, 6]].forEach(function (q) { K.bolts(q.slice(0, 3), [0, 0, 1], q[3], o(q[3] > 7 && q[1] < 709 ? 'flange' : 'button')); });
});

/* ===================== SWINGARM: gull wing ===================== */
function armO(x) { return tab([[-28, 90], [120, 90], [250, 92], [330, 93], [400, 91], [433, 87.5]], x); }
function armI(x) { return tab([[-28, 71], [330, 70], [433, 69]], x); }
add('swingarm', 'wide', function (K, ctx) {
  var P = ctx.P, pv = P.swingPivot, Z = 'arm', o = out(ctx, 'swingarmSide'), i, eye = [];
  /* the outline stops at the frame; the eye round the pivot is added behind it */
  for (i = 0; i <= 10; i++) { var a = PI * (0.66 - 1.32 * i / 10); eye.push([pv[0] + 28 * Math.cos(a), pv[1] + 28 * Math.sin(a)]); }
  var k = 0; o.forEach(function (q, j) { if (q[0] > o[k][0] || (q[0] === o[k][0] && q[1] < o[k][1])) k = j; });     // last front corner
  var full = []; o.forEach(function (q, j) { if (j === k) { eye.forEach(function (e) { full.push(e); }); } full.push(q); });
  K.forge(full, armO, armI, Z, 'powder', { holes: [out(ctx, 'swingarmWindow'), out(ctx, 'axleWindow')], bv: [3.6, 3], round: 6 });
  /* the upper strut stands proud and crosses the lower beam; the beam has a pressed line */
  K.forge([[112, 380], [136, 387], [162, 405], [204, 440], [260, 476], [288, 493], [311, 498], [341, 493], [371, 480], [412, 467], [411, 458], [372, 470], [341, 482], [309, 484], [262, 452], [214, 414], [170, 378], [140, 356], [118, 352], [150, 382]], function (x) { return armO(x) + 2; }, function (x) { return armO(x) - 1.5; }, Z, 'powder', { bv: [2.2, 1.7], round: 4 });
  K.forge([[188, 372], [300, 396], [398, 420], [400, 412], [304, 386], [192, 362]], function (x) { return armO(x) + 0.8; }, function (x) { return armO(x) - 1; }, Z, 'powder', { bv: [2.4, 0.9], round: 3 });
  K.lathes([[9, 0], [22, 0], [22, 1.4], [9, 1.4]], [pv[0], pv[1], armO(433) - 0.4], 'bare', 'steel');
  /* two webs across the window, set back */
  K.forge([[296, 404], [312, 408], [322, 464], [308, 464]], 80, 71, Z, 'powder', { round: 2, bv: [1.4, 1.1] }).forge([[372, 420], [386, 424], [392, 450], [380, 455]], 80, 71, Z, 'powder', { round: 2, bv: [1.4, 1.1] });
  /* bridge ahead of the tyre, with the ears for the shock rocker */
  var B = [309, 484], q = P.linkRocker;
  K.loft([-72, -58, 0, 58, 72].map(function (z) { var f = Math.abs(z) > 60 ? 1.18 : 1; return [[B[0] + 19 * f, B[1] + 6], [B[0] + 12 * f, B[1] + 16], [B[0] - 6, B[1] + 16 * f], [B[0] - 16 * f, B[1] + 7], [B[0] - 14 * f, B[1] - 12], [B[0] - 2, B[1] - 19 * f], [B[0] + 14 * f, B[1] - 15], [B[0] + 20 * f, B[1] - 4]].map(function (c) { return [c[0], c[1], z]; }); }), Z, 'powder', { ringSteps: 2, crease: 40 });
  K.forge(hull(ring(q[0], q[1], 11, 12).concat([[300, 494], [330, 486]])), 37, 30, Z, 'powder', { round: 0, bv: [1.4, 1] }).bolts([q[0], q[1], 37], [0, 0, 1], 8, { head: 'flange' });
  K.seam([[330, 486, 67.5], [322, 501, 67.5], [303, 503, 67.5], [292, 491, 67.5]], 2.4, Z);
  /* ribs under the axle end, chain rub pad on the pivot */
  for (i = 0; i < 6; i++) { var x = -16 + i * 11; K.boxes([3.4, 7, 15], [x, tab([[-20, 273], [34, 280], [70, 295]], x) + 1, 80.5], [0, 0, 0.13], Z, 'powder', 1); }
  K.add(ctx.geoOf.plate(band([[340, 497], [384, 481], [430, 470], [462, 474]], 0, 4.5), 24, { bevel: 1, z: 60 }), 'slider', 'rubber');
});

/* ===================== LINKAGE ===================== */
add('linkage', 'rocker', function (K, ctx) {
  var P = ctx.P, r = P.linkRocker, s = P.shockBottom, l = P.linkLower, e = [396, 499];
  K.forge([[r[0] - 11, r[1] - 2], [r[0] - 4, r[1] + 11], [r[0] + 8, r[1] + 9], [368, 511], [e[0] + 6, e[1] + 11], [e[0] + 11, e[1]], [e[0] + 3, e[1] - 11], [s[0] + 6, s[1] - 13], [s[0] - 9, s[1] - 10], [r[0] - 3, r[1] - 12]], 28.5, 18.5, 'link', 'powder', { round: 5, bv: [2, 1.6] });
  K.forge(hull(ring(e[0], e[1], 10, 12).concat(ring(l[0], l[1], 10, 12))), 38, 30, 'link', 'powder', { round: 0, bv: [2, 1.6], holes: [hull(ring(lerp(e[0], l[0], 0.24), lerp(e[1], l[1], 0.24), 4, 8).concat(ring(lerp(e[0], l[0], 0.76), lerp(e[1], l[1], 0.76), 4, 8)))] });
  K.tube([[r[0], r[1], -36], [r[0], r[1], 36]], 11, 'bare', 'steel').tube([[e[0], e[1], -38], [e[0], e[1], 38]], 11, 'bare', 'steel').tube([[s[0], s[1], -28], [s[0], s[1], 28]], 10, 'bare', 'steel').tube([[l[0], l[1], -44], [l[0], l[1], 44]], 9, 'bare', 'steel');
  K.lathes([[5, 0], [9, 0], [9, 3.4], [5, 3.4]], [r[0], r[1], 28], 'bare', 'steel').bolts([e[0], e[1], 38], [0, 0, 1], 8, { head: 'flange' }).bolts([s[0], s[1], 28.5], [0, 0, 1], 8, { head: 'flange' });
});

/* ===================== SHOCK with piggyback reservoir ===================== */
add('shock', 'piggyback', function (K, ctx) {
  var A = ctx.P.shockBottom, B = ctx.P.shockTop, L = dist(A, B), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L, 0], q = [-d[1], d[0], 0], tilt = Math.atan2(d[1], d[0]) - PI / 2, i;
  function at(s, o) { return [A[0] + d[0] * s + q[0] * (o || 0), A[1] + d[1] * s + q[1] * (o || 0), 0]; }
  function rev(pr, z, k, o) { K.lathe(pr, d, at(0, o), z, k); }
  /* lower eye with the small red adjuster, rod, bump rubber */
  K.lathe([[5.2, -17], [13, -17], [13, 17], [5.2, 17]], [0, 0, 1], at(0), 'bare', 'alloy').box([22, 26, 26], at(17), [0, 0, tilt], 'bare', 'alloy', 4); K.lathe([[0, 0], [6.5, 0], [6.5, 6], [5.4, 7.4], [0, 7.4]], [0, 0, 1], [at(20)[0], at(20)[1], 13], 'adjuster', 'alloy');
  rev([[0, 27], [24, 27], [26, 29], [26, 34], [17, 37], [0, 37]], 'bare', 'alloy'); rev([[6.5, 30], [6.5, 150]], 'shaft', 'steel'); rev([[6.5, 38], [14, 38], [15.5, 44], [14, 62], [10, 70], [6.5, 70]], 'bumper', 'rubber');
  /* amber collar at the foot of the spring */
  rev([[14, 37], [26.4, 37], [27, 38], [27, 44], [26, 45.5], [14, 45.5]], 'collar', 'alloy');
  /* body, preload rings, head */
  rev([[6.5, 118], [18, 118], [19.5, 121], [19.5, 204], [21, 208], [21, 232], [15, 238], [0, 238]], 'body', 'alloy'); rev([[19.5, 192], [27, 192], [27, 198], [25, 200], [25, 206], [19.5, 206]], 'collar2', 'alloy');
  for (i = 0; i < 4; i++) rev([[19.4, 150 + i * 9], [20.4, 151.4 + i * 9], [20.4, 154.4 + i * 9], [19.4, 156 + i * 9]], 'body', 'alloy');
  K.box([24, 30, 30], at(L - 16), [0, 0, tilt], 'body', 'alloy', 5); K.lathe([[5.2, -16.5], [13, -16.5], [13, 16.5], [5.2, 16.5]], [0, 0, 1], at(L), 'body');
  /* reservoir behind the head */
  rev([[0, 138], [14, 138], [17.6, 142], [18, 146], [18, 224], [16.4, 228], [0, 228]], 'reservoir', 'alloy', 45); rev([[18, 208], [18.8, 209], [18.8, 213], [18, 214]], 'reservoir', 'alloy', 45); rev([[0, 134], [7, 134], [7, 139], [0, 139]], 'adjuster', 'alloy', 45);
  K.box([32, 18, 24], at(219, 23), [0, 0, tilt], 'body', 'alloy', 4);
  /* spring: nine coils, closed ends */
  var p = [], N = 9, m = N * K.n(18, 12), R = 23.7; for (i = 0; i <= m; i++) { var t = i / m, a = t * N * 2 * PI, s = lerp(49, 188, clamp(t * 1.1 - 0.05, 0, 1)), c = at(s, Math.cos(a) * R); p.push([c[0], c[1], Math.sin(a) * R]); }
  K.tube(p, 8.3, 'spring', 'steel', { spline: true, step: 2.6, segs: K.n(8, 6) });
});

/* ===================== BELLY PLATE ===================== */
function bellyW(y) { return tab([[288, 44], [330, 47], [386, 54], [500, 54]], y); }
add('skidPlate', 'belly', function (K, ctx, p) {
  var side = out(ctx, 'bellyPlate'), path = [[521, 294], [537, 283], [600, 283], [658, 285], [703, 332], [750, 383], [763, 396], [768, 424], [768, 460], [767, 480]];
  function hole(n, s) { var h = out(ctx, n), c = h.reduce(function (a, q) { return [a[0] + q[0] / h.length, a[1] + q[1] / h.length]; }, [0, 0]); return h.map(function (q) { return [c[0] + (q[0] - c[0]) * s - 3, c[1] + (q[1] - c[1]) * s + 3]; }); }
  K.forge(side, function (x, y) { return bellyW(y); }, function (x, y) { return bellyW(y) - 3.4; }, 'plate', 'powder', { holes: [hole('bellyHoleUpper', 1.12), hole('bellyHoleLower', 1.12)], bv: [1.6, 1.2], round: 5 });
  /* folded floor, slope and front, one sheet */
  K.loft(path.map(function (q) { var w = bellyW(q[1]) - 2; return [-1, -0.72, -0.4, 0, 0.4, 0.72, 1].map(function (t) { return [q[0], q[1], t * w]; }); }), 'plate', 'powder', { open: true, thickness: 3.4, steps: 1, crease: 22, side: 1 });
  if (p.heavy) { var B = band(path.slice(1, 9), -6.6, -6.6).slice(0, 8);      /* separate thick plate bolted on outside */
    K.loft(B.map(function (q) { var w = bellyW(q[1]) - 1; return [-1, -0.8, 0, 0.8, 1].map(function (t) { return [q[0], q[1] + (Math.abs(t) === 1 ? 2 : 0), t * w]; }); }), 'plate', 'alloy', { open: true, thickness: 6, steps: 1, crease: 20 });
    [[620, 276.8, 28, 0, -1], [729, 349, 28, 0.73, -0.68]].forEach(function (q) { K.bolts([q[0], q[1], q[2]], [q[3], q[4], 0], 6, { head: 'socket' }); }); }
  [[628, 296], [566, 295], [760, 440]].forEach(function (q) { K.bolts([q[0], q[1], bellyW(q[1])], [0, 0, 1], 6); }); K.bolts([730, 476, 54], [0, 0, 1], 6);
  if (!p.heavy) [-24, 24].forEach(function (z) { K.bolt([703 - 0.6, 332 + 0.6, z], [0.72, -0.69, 0], 6); });
});

/* ===================== CHAIN GUARD, DISC GUARD, AXLE BLOCKS ===================== */
add('chainGuard', 'truss', function (K, ctx) {
  /* RIGHT: long level top edge, pointed tail, cut-outs like a truss */
  K.one(1, out(ctx, 'chainGuard'), 73, 69, 'guard', 'plastic', { bv: [1.2, 0.8], round: 4, holes: [[[52, 433], [98, 438], [92, 427], [50, 420]], [[112, 440], [158, 445], [146, 434], [106, 429]], [[60, 408], [92, 416], [110, 419], [94, 402], [66, 396]], [[-2, 414], [22, 419], [28, 400], [10, 394]]] });
  K.one(1, [[34, 386], [56, 392], [70, 366], [44, 358]], 75.5, 71.5, 'guard', 'plastic', { bv: [0.8, 0.6], round: 4 }).one(1, [[186, 456], [208, 460], [222, 440], [204, 430]], 75.5, 71.5, 'guard', 'plastic', { bv: [0.8, 0.6], round: 4 });
  K.bolt([41, 379, 75.5], [0, 0, 1], 6).bolt([143, 418, 73], [0, 0, 1], 6).bolt([200, 451, 75.5], [0, 0, 1], 6);
});
/* ===================== CHAIN GUIDE: block that the lower run passes through, under the arm ===================== */
add('chainGuide', 'block', function (K, ctx) {
  var z = Math.abs(ctx.P.rearSprocket[2]), o = out(ctx, 'chainGuide');
  K.one(1, o, z + 13, z + 9.5, 'guide', 'plastic', { bv: [1.2, 0.9], round: 5, holes: [[[70, 244], [100, 262], [104, 240], [98, 238]], { at: [124, 308], r: 3.4 }] }).one(1, o, z - 9.5, z - 13, 'guide', 'plastic', { bv: [1.2, 0.9], round: 5 });
  /* spacers above and below the chain */
  K.box([44, 9, 19], [80, 221, z], [0, 0, 0.2], 'guide', 'plastic', 2).box([30, 12, 19], [90, 280, z], [0, 0, 0.55], 'guide', 'plastic', 2);
  [[112, 298], [131, 309], [64, 216], [106, 228]].forEach(function (q) { K.bolt([q[0], q[1], z + 13], [0, 0, 1], 5); });
  /* ear up to the arm */
  K.one(1, [[104, 300], [108, 330], [124, 336], [138, 318], [134, 300]], z + 17, z + 12.6, 'guide', 'plastic', { bv: [1, 0.8], round: 5 });
});
add('rearDiscGuard', 'hook', function (K, ctx) {
  /* LEFT: curved blade that hooks under the disc, hung from the arm */
  var o = [[17, 196], [34, 199], [56, 211], [78, 236], [94, 268], [104, 300], [106, 322], [92, 326], [70, 318], [62, 292], [58, 262], [50, 236], [36, 214]];
  K.one(-1, o, 66, 62.4, 'guard', 'plastic', { bv: [1.4, 1], round: 5, holes: [[[70, 250], [80, 262], [86, 282], [80, 284], [73, 268]], [[78, 292], [88, 294], [92, 310], [84, 310]]] });
  K.loft([[36, 201], [56, 212], [77, 237], [93, 269], [103, 301]].map(function (q) { var u = unit([q[0], q[1] - 314]); return [[q[0] - u[0], q[1] - u[1], -63], [q[0] + 0.6 * u[0], q[1] + 0.6 * u[1], -57], [q[0] + 0.6 * u[0], q[1] + 0.6 * u[1], -51]]; }), 'guard', 'plastic', { open: true, thickness: 2.4, steps: K.n(3, 1) });
  [[82, 318], [98, 319]].forEach(function (q) { K.tube([[q[0], q[1], -62], [q[0], q[1], -71.5]], 11, 'guard', 'plastic').bolt([q[0], q[1], -62.6], [0, 0, 1], 5); });
});
add('axleBlocks', 'slotted', function (K, ctx) {
  /* dark block sunk in the arm's window, bright washer, H-shaped adjuster ahead of it */
  var A = ctx.P.rearAxle, t = 0.13, c = Math.cos(t), s = Math.sin(t);
  function r(x, y) { return [A[0] + x * c - y * s, A[1] + x * s + y * c]; }
  K.forge([r(-17, -12.6), r(15, -12.6), r(15, 12.6), r(-17, 12.6)], 88, 72, 'block', 'alloy', { round: 3, bv: [1.2, 1], holes: [{ at: [A[0], A[1]], r: 6.2 }] });
  K.lathes([[6.2, 0], [14, 0], [14, 2.2], [12.8, 3.4], [6.2, 3.4]], [A[0], A[1], 88], 'washer', 'steel');
  [80.5, -80.5].forEach(function (z) { var a = r(14, 0), b = r(34, 0), n = r(20, 0), d = [c, s, 0]; K.tube([[a[0], a[1], z], [b[0], b[1], z]], 7, 'bare', 'steel', { segs: 10 }).lathe([[0, 0], [7, 0], [7, 4.4], [6, 5.4], [0, 5.4]], d, [n[0], n[1], z], 'bare', 'steel', { segs: 6 }); });
});

/* ===================== MOTOR, COVERS, GEARBOX ===================== */
function hexScrews(K, c, r, n, a0, z, s, size) { for (var i = 0; i < n; i++) { var a = a0 + i / n * 2 * PI; K.bolt([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), s * z], [0, 0, s], size); } }
var LEADS = [-38, -18, 2, 21];
add('motor', 'barred', function (K, ctx) {
  var m = ctx.P.motorCentre, c = [m[0], m[1]], R = 86, i, M = [];
  K.lathe([[0, -56], [62, -56], [64, -54], [64, -40], [66, -38], [R - 3, -36], [R, -33], [R, 34], [R - 3, 38], [66, 40], [64, 42], [64, 79], [0, 79]], [0, 0, 1], [c[0], c[1], 0], 'case', 'alloy');
  /* cooling fins round the stator */
  for (i = 0; i < K.n(7, 4); i++) { var z = -27 + i * 55 / (K.n(7, 4) - 1); K.lathe([[R - 1, -1.6], [R + 1.6, -1.2], [R + 1.6, 1.2], [R - 1, 1.6]], [0, 0, 1], [c[0], c[1], z], 'case', 'alloy', { closed: false }); }
  /* RIGHT: round cover, smooth rim, level bars across a sunken face */
  K.lathe([[52, 78.5], [66, 78.5], [68.6, 80.5], [68.6, 86.5], [66.6, 89], [53, 89], [51.6, 87.6], [51, 83.4], [0, 83.4]], [0, 0, 1], [c[0], c[1], 0], 'cover', 'powder');
  for (i = -4; i <= 4; i++) K.box([2 * Math.sqrt(51.5 * 51.5 - i * i * 121), 6.2, 5], [c[0], c[1] + i * 11, 85.6], [0, 0, 0], 'cover', 'powder', 1.4);
  hexScrews(K, c, 59.5, 3, PI / 2, 89, 1, 4);
  /* cable terminals: silver stubs with orange boots, round the front edge */
  LEADS.forEach(function (g) { var a = g * PI / 180, d = [Math.cos(a), Math.sin(a), 0], p = function (r) { return [c[0] + d[0] * r, c[1] + d[1] * r, 68]; };
    K.lathe([[0, 0], [7, 0], [7, 5], [5.4, 6.4], [5.4, 11], [0, 11]], d, p(62), 'terminals', 'steel').lathe([[4.2, 0], [7.6, 0], [8, 1.4], [8, 9], [6.4, 11.5], [5, 16], [0, 16]], d, p(71), 'boots', 'rubber'); });
  /* top ear on the frame bracket, rear ears on the legs */
  K.forge([[628, 432], [640, 452], [662, 452], [668, 436], [640, 408]], 56, 30, 'case', 'alloy', { round: 5 }).forge([[498, 319], [488, 330], [498, 341], [530, 338], [530, 316]], 51, 34, 'case', 'alloy', { round: 5 });
  /* small toothed piece seen in the gap above the motor */
  var o = []; for (i = 0; i < 18; i++) { var b = i / 18 * 2 * PI, h = 2 * PI / 18; [[17, 0], [21, 0.16], [21, 0.42], [17, 0.58]].forEach(function (q) { o.push([612 + q[0] * Math.cos(b + q[1] * h), 466 + q[0] * Math.sin(b + q[1] * h)]); }); }
  K.add(ctx.geoOf.plate(o, 12, { bevel: 0.8, z: 48 }), 'gear', 'alloy').lathe([[0, 0], [8, 0], [8, 2], [7, 3], [0, 3]], [0, 0, 1], [612, 466, 53.5], 'gear', 'alloy');
});
add('motorCover', 'five', function (K, ctx) {
  /* LEFT: large five-sided cover, clean face with a wide soft edge */
  var o = out(ctx, 'gearCoverLeft'), c = [588, 378];
  K.one(-1, inset(ccw(o), -4), 86, 78, 'cover', 'powder', { bv: [2.4, 2], round: 12 }).one(-1, inset(ccw(o), 1.5), 92.5, 84, 'cover', 'powder', { bv: [5, 4], round: 12 }).one(-1, inset(ccw(o), 10), 94, 91, 'cover', 'powder', { bv: [3, 1.6], round: 10 });
  K.lathe([[0, 0], [15, 0], [15, 1.2], [13.6, 2.2], [0, 2.2]], [0, 0, -1], [c[0], c[1], -93.4], 'cover', 'powder');
  K.lathe([[0, 0], [48, 0], [48, 26], [0, 26]], [0, 0, -1], [594, 372, -55], 'cover', 'alloy');
});
add('primaryDrive', 'case', function (K, ctx) {
  /* reduction case from the motor back to the front sprocket, which sits on the swingarm pivot */
  var m = ctx.P.motorCentre, d = ctx.P.driveSprocket, zs = d[2], h = hull(ring(d[0], d[1], 36, 24).concat(ring(m[0] - 20, m[1] + 8, 52, 24)));
  var g = forge(ctx, h, { zo: zs - 16, zi: -46, round: 0, bv: [4, 3.4], holes: [{ at: [d[0], d[1]], r: 10 }] }); K.add(g, 'housing', 'alloy');
  K.add(forge(ctx, inset(ccw(h), -5), { zo: 4, zi: -3, round: 0, bv: [1.4, 1.2], holes: [{ at: [d[0], d[1]], r: 10 }] }), 'housing', 'alloy');
  hexScrews(K, [d[0], d[1]], 29, 5, 1.2, zs - 16, 1, 5);
  K.lathe([[10, 0], [22, 0], [23, 1], [23, 5], [19, 7], [10, 7]], [0, 0, 1], [d[0], d[1], zs - 17], 'housing', 'alloy').lathe([[9, 0], [12.5, 0], [12.5, 12], [9, 12]], [0, 0, 1], [d[0], d[1], zs - 14], 'shaft', 'steel');
});

/* ===================== BATTERY, TRAY, CONTROLLER ===================== */
function packZ(x, y) { return y < 712 ? 63 : Math.min(58, tab([[0, 16], [12, 26], [32, 44], [62, 58]], tab(LID_T, x) - y)); }
add('battery', 'ribbed', function (K, ctx) {
  var side = ccw(out(ctx, 'batterySide')), all = [[558, 518], [696, 517], [718, 529], [733, 558], [743, 598], [755, 694], [770, 760], [790, 830], [784, 866], [752, 882], [704, 878], [676, 858], [650, 838], [612, 817], [580, 700], [562, 606], [556, 557]];
  /* pack: dark case standing in the frame, up into the open sides of the lid */
  K.add(forge(ctx, all, { zo: packZ, zi: function (x, y) { return -packZ(x, y); }, bv: [3, 2.4], round: 7 }), 'ends', 'plastic');
  /* one face in the window with slim upright ribs that lean with the frame */
  K.forge(inset(side, 1), 67, 60, 'case', 'plastic', { bv: [2.4, 2], round: 4 });
  [[586, 0], [632, 0], [680, 0]].forEach(function (q) { var p = cut(cut(inset(side, 3), [q[0], 520], unit([0.17, 1]), -1), [q[0] + 6, 520], unit([0.17, 1]), 1); if (p.length > 2) K.forge(p, 71.5, 65, 'case', 'plastic', { bv: [1.6, 2], round: 1 }); });
  /* red shapes from the stock colour scheme, plain */
  [[704, 626], [646, 570]].forEach(function (q) { K.forge([[q[0], q[1]], [q[0] + 13, q[1] + 22], [q[0] + 34, q[1] + 38], [q[0] + 25, q[1] + 13]], 67.8, 66, 'accent', 'plastic', { bv: [0, 0], round: 1 }); });
  K.forge([[612, 519], [634, 519], [734, 588], [738, 604]], 67.7, 66, 'streak', 'plastic', { bv: [0, 0], round: 1 });
  /* carry strap, plug and latch on top, under the lid */
  K.tube([[676, 852, 0], [688, 880, 0], [708, 895, 0], [738, 896, 0], [754, 878, 0]], 8, 'handle', 'rubber', { spline: true, rect: [7, 26, 3], step: 8 });
  K.box([26, 15, 40], [770, 872, 22], [0, 0, -0.5], 'plug', 'plastic', 3).box([30, 6, 30], [630, 829, 0], [0, 0, 0.47], 'latch', 'steel', 1.5);
});
function cradle(K) {
  /* floor, rubber feet and front stop between the bottom rails */
  K.box([150, 4, 108], [640, 508, 0], [0, 0, 0], 'tray', 'powder', 1.5).box([112, 4.5, 26], [636, 512.4, 34], null, 'pads', 'rubber', 1.5).box([112, 4.5, 26], [636, 512.4, -34], null, 'pads', 'rubber', 1.5);
  K.boxes([30, 14, 4], [596, 504, 53.5], null, 'tray', 'powder', 1).boxes([30, 14, 4], [680, 503, 53.5], null, 'tray', 'powder', 1);
  /* rubber lined stop behind the lid hinge: keeps the pack from rocking */
  K.box([5, 60, 84], [782, 780, 0], [0, 0, -0.2], 'cover', 'plastic', 2).boxes([26, 40, 4], [796, 778, 42], [0, 0, -0.2], 'cover', 'plastic', 1.5);
  [596, 680].forEach(function (x) { K.bolts([x, 503, 55.5], [0, 0, -1], 5); });
}
/* upright finned plate at the very front: ribs pinch in at the middle like an hourglass */
add('controller', 'panel', function (K, ctx) {
  /* upright plate at the very front: smooth waisted centre, thin bright lines beside it, fins out to the edges */
  var H = 122, W = 66, a = [771, 428], b = [817, 672], u = unit(sub(b, a)), n = [u[1], -u[0]], C = mix(a, b, 0.5), i, k, v, m = K.n(16, 9);
  function P(v, z, h) { return [C[0] + u[0] * v * H + n[0] * h, C[1] + u[1] * v * H + n[1] * h, z]; }
  function slab(h0, h1, w, v0, v1, zone, r) { var q = [[w - r, v1], [w, v1 - r / H], [w, v0 + r / H], [w - r, v0], [-w + r, v0], [-w, v0 + r / H], [-w, v1 - r / H], [-w + r, v1]]; K.loft([h0, h1 - 1.2, h1].map(function (h, j) { return q.map(function (c) { var f = j === 2 ? 0.985 : 1; return P(c[1] * f, c[0] * f, h); }); }), zone, 'powder', { steps: 1, crease: 30 }); }
  slab(-2, 6.5, W, -1, 1, 'case', 13); slab(-30, -1.6, 47, -0.24, 0.84, 'ends', 5);
  function wd(v) { return lerp(22, 36, clamp((Math.abs(v) - 0.42) / 0.3, 0, 1)); }                          // half width of the centre
  function rib(line, w, h, zone, h0, kind) { var A = [], j; for (j = 0; j < line.length; j++) { var p = line[j], q0 = line[Math.max(0, j - 1)], q1 = line[Math.min(line.length - 1, j + 1)], dv = (q1[0] - q0[0]) * H, dz = q1[1] - q0[1], l = Math.hypot(dv, dz) || 1, ev = -dz / l * w / 2 / H, ez = dv / l * w / 2; A.push([P(p[0] - ev, p[1] - ez, h0), P(p[0] - ev, p[1] - ez, h), P(p[0] + ev, p[1] + ez, h), P(p[0] + ev, p[1] + ez, h0)]); } K.loft(A, zone, kind || 'powder', { steps: 1, crease: 30 }); }
  var vs = [-0.95, -0.72, -0.42, -0.2, 0.2, 0.42, 0.72, 0.95];
  K.loft(vs.map(function (v) { var w = wd(v); return [P(v, w, 6), P(v, w - 1.6, 13.4), P(v, w - 6, 15.4), P(v, 0, 16), P(v, 6 - w, 15.4), P(v, 1.6 - w, 13.4), P(v, -w, 6)]; }), 'panel', 'powder', { steps: 1, crease: 26 });
  [1, -1].forEach(function (s) {
    for (i = 0; i < 3; i++) rib(vs.map(function (v) { return [v, s * (wd(v) - 4 - i * 4)]; }), 1.3, 16.7, 'tips', 14, 'alloy');
    for (i = 0; i < 7; i++) { var z = 28 + i * 5.2, L = []; for (k = 0; k <= m; k++) { v = -0.92 + 1.84 * k / m; if (wd(v) + 3 < z) L.push([v, s * z]); else if (L.length > 1) { rib(L, 2.6, 15, 'case', 5.5); L = []; } else L = []; } if (L.length > 1) rib(L, 2.6, 15, 'case', 5.5); }
  });
  [[0.86, 61], [-0.86, 61], [0.2, 61.5], [-0.2, 61.5]].forEach(function (q) { [1, -1].forEach(function (s) { K.bolt(P(q[0], s * q[1], 6.5), [n[0], n[1], 0], 5); }); });
  [-26, 0, 26].forEach(function (z) { var p = P(-0.27, z, -16); K.box([18, 14, 18], p, [0, 0, 0.18], 'plugs', 'plastic', 2); });
  K.boxes([12, 26, 14], P(0.62, 54, -9), [0, 0, -0.18], 'bracket', 'powder', 2).boxes([12, 22, 14], P(-0.1, 54, -7), [0, 0, -0.18], 'bracket', 'powder', 2);
});

/* ===================== WIRING, CHARGE PORT ===================== */
add('wiring', 'routed', function (K, ctx) {
  var m = ctx.P.motorCentre, h = ctx.P.headTop, sp = function (p, d, z, st) { K.tube(p, d, z, 'rubber', { spline: true, step: st || 9, segs: K.n(9, 6) }); };
  /* motor leads: out of the boots, in behind the belly plate, up to the controller */
  LEADS.forEach(function (g, i) { var a = g * PI / 180, p = function (r, z) { return [m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r, z]; }; sp([p(82, 68), p(89, 62), p(95, 46), p(100, 36 - i * 2), [706 + i * 3, 392 + i * 14, 36 - i * 6], [728, 440 + i * 5, 34 - i * 8], [736, 480, 28 - i * 8], [737, 503, 27 - i * 9], [748, 520, 27 - i * 9], [762, 523, 27 - i * 9]], 8.2, 'phase'); });
  /* battery leads: down the front of the pack into the top of the controller */
  [[20, 'power'], [33, 'ground']].forEach(function (q) { sp([[776, 868, q[0]], [796, 862, q[0]], [802, 838, q[0]], [796, 790, q[0]], [780, 720, q[0]], [776, 676, q[0]], [779, 650, q[0]]], 8.4, q[1]); });
  /* loom from the controller, under the lid, up behind the head tube to the bars */
  sp([[781, 650, -16], [778, 690, -22], [797, 790, -30], [808, 850, -30], [838, 873, -20], [h[0] - 42, h[1] - 20, -10], [h[0] - 40, h[1] + 4, -9], [h[0] - 43, h[1] + 30, -11]], 9, 'loom', 11);
  /* the part that turns with the bars: up behind the clamps, then along the underside of the left bar to the display and switch */
  var BF = window.BikeFront, BL = BF && BF.barLine ? BF.barLine(ctx) : null;
  if (BL) {
    var FM = BL.F.M, on = function (z, dn, bk) { var q = BL.pos(z).p, v = new T.Vector3(q.x - bk, q.y - dn, 0).applyMatrix4(FM); return [v.x, v.y, -z]; }, rb = function (z) { return lerp(BL.h.clampDia / 2, BL.r, clamp((z - 58) / 96, 0, 1)); }, g0 = K.G.children.length;
    sp([[h[0] - 43, h[1] + 28, -11], [h[0] - 46, h[1] + 52, -14], [h[0] - 40, h[1] + 72, -34], on(72, rb(72) + 6, 18), on(98, rb(98) + 5.4, 5), on(140, rb(140) + 5.4, 3), on(178, BL.r + 5.4, 2), on(BL.lever - 40, BL.r + 5.4, 2), on(BL.lever - 14, BL.r + 9, -2)], 6.4, 'loom', 10);
    [112, 182].forEach(function (z) { var q = BL.pos(z), c = new T.Vector3(q.p.x, q.p.y, -z).applyMatrix4(FM), t = new T.Vector3(q.t.x, q.t.y, -q.t.z).transformDirection(FM), R = rb(z) + 0.4; K.lathe([[R - 1.5, -2], [R + 1, -2], [R + 1, 2], [R - 1.5, 2]], [t.x, t.y, t.z], [c.x, c.y, c.z], 'clips', 'plastic', { closed: true, segs: 18 }); });
    K.G.children.slice(g0).forEach(function (m) { m.userData.steer = true; });
  }
  [[h[0] - 40.5, h[1] - 2, -9.4], [806, 836, -30]].forEach(function (q) { K.lathe([[4.4, -2], [6.2, -2], [6.2, 2], [4.4, 2]], [0, 1, 0], q, 'clips', 'plastic', { segs: 12 }); });
  /* charge lead, tail light lead */
  sp([[786, 806, 60], [797, 838, 58], [796, 866, 50], [782, 884, 34], [766, 886, 24]], 7.6, 'charge');
  sp([[790, 760, -28], [560, 712, -46]].slice(1).concat([[520, 733, -40], [460, 742, -34], [400, 732, -28], [345, 741, -14], [312, 756, -4]]), 4.6, 'signal');
});
/* half width of the lid by height, shared by the port and the lid */
var LID_T = [[566, 824], [569, 847], [582, 867], [600, 876], [620, 885], [650, 896], [672, 903], [700, 910], [725, 916], [758, 919], [782, 912], [815, 900], [850, 889], [870, 884]], LID_B = [[566, 817], [600, 806], [634, 797], [648, 812], [666, 845], [688, 875], [704, 886], [764, 888], [778, 874], [792, 852], [812, 853], [850, 872], [870, 880]], LID_W = [[566, 40], [600, 66], [640, 78], [690, 82], [750, 80], [800, 68], [845, 49], [870, 42]];
/* side of the hood: d = depth below the crease in mm, so the thin rim over the open sides keeps the same slope as the full panel */
function lidSide(x, t, lift) {
  var T0 = tab(LID_T, x), B0 = tab(LID_B, x), w = tab(LID_W, x), c = Math.min(32, w * 0.62), h = Math.max(1, T0 - B0), k = tab([[0, 0], [22, 0.6], [58, 1], [95, 0.98]], h * t), n = lift || 0, s = clamp(1.1 - t, 0.1, 0.8);
  return [x, T0 - h * t + n * s, lerp(c, w, k) + n * (1 - s * 0.6)];
}
function lidT(x, y) { var T0 = tab(LID_T, x), B0 = tab(LID_B, x); return clamp((T0 - y) / Math.max(1, T0 - B0), 0, 1); }
add('chargePort', 'cap', function (K, ctx) {
  /* LEFT: round rubber-lidded socket on the battery, seen through the open side of the lid */
  var c = ctx.P.chargePort, z = packZ(c[0], c[1]) - 1, ax = [0, 0, -1];
  K.lathe([[0, 0], [22, 0], [22, 3], [20, 5], [17, 5], [17, 9], [15.4, 11], [0, 11]], ax, [c[0], c[1], -z], 'housing', 'plastic').lathe([[0, 11], [12, 11], [11, 13], [0, 13.6]], ax, [c[0], c[1], -z], 'plate', 'plastic');
  K.box([14, 8, 5], [c[0] - 18, c[1] + 2, -z - 8], [0, 0, 0.3], 'plate', 'rubber', 2);
});

/* ===================== BATTERY COVER (lid with the pack's floor), DUCT AND HORN ===================== */
add('batteryTray', 'arch', function (K, ctx) {
  cradle(K);
  /* hood shaped like a fuel tank with both sides cut open in an arch: flat strip down the middle, hard crease, sloping sides */
  var xs = K.n([566.5, 568, 572, 580, 590, 600, 612, 624, 634, 641, 648, 657, 666, 677, 688, 696, 704, 725, 742, 764, 771, 778, 785, 792, 802, 815, 832, 850, 868], [566.5, 569, 581, 600, 620, 634, 648, 666, 688, 704, 734, 764, 778, 792, 815, 850, 868]), t = K.n([0, 0.18, 0.36, 0.56, 0.78, 1], [0, 0.3, 0.62, 1]);
  K.loft(xs.map(function (x) { var T0 = tab(LID_T, x), c = lidSide(x, 0)[2], r = t.map(function (k) { return lidSide(x, k); }), mid = [[x, T0 + 1.2, c * 0.5], [x, T0 + 1.6, 0], [x, T0 + 1.2, -c * 0.5]]; return r.slice().reverse().concat(mid, r.map(function (q) { return [q[0], q[1], -q[2]]; })); }), 'panel', 'plastic', { open: true, thickness: 2.8, steps: 1, crease: 26 });
  /* plain red bar on each side, behind the arch */
  [1, -1].forEach(function (s) { K.loft([596, 612, 630, 648, 664, 676].map(function (x) { var a = tab([[596, 826], [676, 862]], x), b = Math.max(tab(LID_B, x) + 3, tab([[596, 812], [676, 849]], x)); return [0, 0.33, 0.67, 1].map(function (k) { var q = lidSide(x, lidT(x, lerp(a, b, k)), 2.2); return [q[0], q[1], s * q[2]]; }); }), 'accent', 'plastic', { open: true, thickness: 1.4, steps: 1, crease: 30 }); });
  /* centre strip plate at the back, hinge bolts at the front */
  K.box([34, 2.4, 34], [650, 896.6, 0], [0, 0, 0.35], 'trim', 'plastic', 1);
  K.bolts([854, 879, lidSide(854, 0.5)[2] + 0.4], [0.1, 0.35, 1], 6);
});
add('sideShrouds', 'shell', function (K, ctx) {
  /* L-shaped panel round the battery window, from under the head to the bottom rail, with plain red shapes */
  var pz = function (x, y) { return x > 790 ? sparZ(x) + 1.6 : Math.max(tab(PIL_Z, y), 70) + tab([[740, 1.6], [790, 4]], x); };
  K.forge(out(ctx, 'sidePanelFront'), pz, function (x, y) { return pz(x, y) - 3.4; }, 'panel', 'plastic', { bv: [2, 1.6], round: 6 });
  [[[762, 652], [784, 676], [800, 706], [832, 734], [838, 728], [812, 702], [806, 676], [792, 656], [782, 662]], [[788, 712], [812, 732], [800, 712]]].forEach(function (p) { K.forge(p, function (x, y) { return pz(x, y) + 0.7; }, function (x, y) { return pz(x, y) - 1; }, 'accent', 'plastic', { bv: [0, 0], round: 1 }); });
  [[822, 716], [806, 640], [790, 560]].forEach(function (q) { K.bolts([q[0], q[1] - 6, pz(q[0] - 6, q[1])], [0, 0, 1], 5); });
  /* duct between the controller and the head */
  var st = [[[826, 654], [812, 680], 62], [[838, 662], [816, 694], 61], [[853, 684], [824, 707], 60], [[868, 692], [832, 715], 58], [[882, 712], [842, 722], 54], [[894, 732], [856, 737], 48], [[905, 756], [870, 752], 42], [[918, 782], [899, 774], 35]];
  K.loft(st.map(function (s) { var f = s[0], b = s[1], w = s[2], m = mix(b, f, 0.62); return [[b[0], b[1], w], [m[0], m[1], w], [lerp(m[0], f[0], 0.7), lerp(m[1], f[1], 0.7), w - 4], [f[0], f[1], w - 13], [f[0] + 1, f[1], 0], [f[0], f[1], -(w - 13)], [lerp(m[0], f[0], 0.7), lerp(m[1], f[1], 0.7), -(w - 4)], [m[0], m[1], -w], [b[0], b[1], -w]]; }), 'duct', 'plastic', { open: true, thickness: 2.8, steps: K.n(3, 2), crease: 34 });
  /* round horn */
  var ax = unit([0.94, -0.34, 0]), o = [862, 742, -20];
  K.lathe([[0, 0], [16, 0], [24, 8], [26, 16], [26, 31], [24.6, 33], [22, 33], [21, 30], [0, 28.6]], ax, o, 'horn', 'plastic'); for (var i = 0; i < 4; i++) K.lathe([[4 + i * 4.4, 29.2], [5 + i * 4.4, 31], [6.4 + i * 4.4, 31], [7.4 + i * 4.4, 29.2]], ax, o, 'horn', 'steel', { segs: K.n(30, 16) });
});

/* ===================== THIN WEDGE UNDER THE SEAT NOSE, WITH THE LOCK ===================== */
add('sidePanels', 'wedge', function (K, ctx) {
  var z = function (x) { return tab([[433, 74], [500, 81], [590, 86], [640, 85], [660, 83]], x); }, l = ctx.P.seatLock;
  K.forge(out(ctx, 'tankSide'), z, function (x) { return z(x) - 3.4; }, 'side', 'plastic', { bv: [2.2, 1.8], round: 4 });
  K.boxes([60, 14, 4], [560, 762, z(560) - 5], [0, 0, 0.1], 'side', 'plastic', 1.5).boxes([10, 34, 6], [556, 746, z(556) - 6], [0, 0, 0], 'side', 'plastic', 1.5);
  K.bolts([636, 777, z(636)], [0, 0, 1], 5);
  /* copper barrel lock, RIGHT only */
  K.lathe([[0, -22], [9.6, -22], [9.6, 0], [13, 0.6], [13, 3], [11.6, 4.4], [9, 4.4], [8.4, 3.4], [0, 3.4]], [0, 0, 1], [l[0], l[1], z(l[0]) - 0.4], 'lock', 'alloy').box([1.8, 8, 0.8], [l[0], l[1], z(l[0]) + 3.2], [0, 0, 0.4], 'keyway', 'black', 0.2);
});

/* ===================== TAIL, HUGGER, TAIL LIGHT ===================== */
add('tail', 'spear', function (K) {
  /* long flat spear: sharp edge all round, point well behind the axle, red stripe on each side */
  var S = [[118, 861, 828, 40], [100, 862, 828, 45], [82, 872, 834, 46], [60, 875.5, 843, 43], [30, 878.5, 854, 37], [0, 881.6, 865, 30], [-35, 885.5, 876.4, 20], [-65, 888.6, 884.4, 11], [-85, 890.6, 888.8, 4.6], [-93, 891.4, 890.4, 1.4]];
  function pt(s, k, up) { var e = lerp(s[2], s[1], 0.62), y = lerp(e, s[1] - (s[1] - s[2]) * 0.05, k), w = lerp(s[3], s[3] * 0.72, k); return [s[0], y + up, w + up * 0.7]; }
  K.loft(S.map(function (s) { var x = s[0], t = s[1], b = s[2], w = s[3], e = lerp(b, t, 0.62); return [[x, t, 0], [x, t - (t - b) * 0.05, w * 0.72], [x, e, w], [x, lerp(b, e, 0.3), w * 0.72], [x, b, w * 0.34], [x, b, -w * 0.34], [x, lerp(b, e, 0.3), -w * 0.72], [x, e, -w], [x, t - (t - b) * 0.05, -w * 0.72]]; }), 'tail', 'plastic', { steps: K.n(3, 2), crease: 22 });
  [1, -1].forEach(function (s) { K.loft(S.slice(2, 8).map(function (q) { return [0.12, 0.5, 0.86].map(function (k) { var p = pt(q, k, 0.8); return [p[0], p[1], s * p[2]]; }); }), 'accent', 'plastic', { open: true, thickness: 0.8, steps: 1 }); });
  /* tongue under the seat, bolted to the castings */
  K.loft([[122, 823, 24], [150, 812, 34], [204, 795, 42], [264, 780, 46], [300, 768, 46]].map(function (s) { return [-1, -0.6, 0, 0.6, 1].map(function (t) { return [s[0], s[1] - (Math.abs(t) > 0.9 ? 5 : 0), t * s[2]]; }); }), 'tail', 'plastic', { open: true, thickness: 3, steps: K.n(3, 2) });
  K.bolts([284, 768.6, 34], [-0.24, -0.97, 0], 6);
});
add('rearFender', 'hugger', function (K, ctx) {
  /* fin that rises off the arm to a point, curved across. upper line, lower line, half width */
  var S = [[[316, 505], [292, 498], 46], [[317, 515], [288, 506], 47], [[307, 532], [279, 520], 48], [[293, 549], [264, 541], 46], [[273, 566], [246, 561], 42], [[250, 580], [230, 575], 34], [[222, 592], [212, 588.6], 22], [[200, 600.6], [196, 598], 10], [[190, 604.4], [189, 603.4], 1.6]];
  K.loft(S.map(function (s) { var u = s[0], l = s[1], w = s[2]; return [[l[0], l[1], w], [lerp(u[0], l[0], 0.55), lerp(u[1], l[1], 0.55), w * 0.93], [lerp(u[0], l[0], 0.14), lerp(u[1], l[1], 0.14), w * 0.62], [u[0], u[1], w * 0.3], [u[0], u[1], 0], [u[0], u[1], -w * 0.3], [lerp(u[0], l[0], 0.14), lerp(u[1], l[1], 0.14), -w * 0.62], [lerp(u[0], l[0], 0.55), lerp(u[1], l[1], 0.55), -w * 0.93], [l[0], l[1], -w]]; }), 'fender', 'plastic', { open: true, thickness: 2.8, steps: K.n(3, 2), crease: 40 });
  /* centre rib and two screws into the bridge */
  K.tube([[314, 521, 0], [292, 551, 0], [250, 581, 0], [205, 599.6, 0]], 5, 'fender', 'plastic', { spline: true, step: 12 }); K.bolts([317, 512, 24], [0.86, 0.5, 0], 6);
});
add('taillight', 'bar', function (K, ctx) {
  /* wide red bar under the back of the seat */
  var t = ctx.P.taillight, a = [0, 0, -0.16]; function at(x, y, z) { return [t[0] + x * Math.cos(0.16) + y * Math.sin(0.16), t[1] - x * Math.sin(0.16) + y * Math.cos(0.16), z || 0]; }
  K.box([15, 17, 92], at(2, 0), a, 'housing', 'plastic', 4).box([7, 13, 88], at(-6, 0), a, 'lens', 'lamp', 2.6).box([22, 3, 40], at(10, 9), a, 'bracket', 'steel', 1);
  for (var i = 0; i < 8; i++) K.box([1.4, 7, 6], at(-9.6, 0, -31.5 + i * 9), a, 'leds', 'glass', 0.6);
  K.lathe([[0, 0], [3.6, 0], [3.6, 5], [2.4, 9], [0, 9]], [1, 0.1, 0], at(9, 1, -4), 'lead', 'rubber');
});

/* ===================== FRONT END ===================== */
add('fork', 'plain', function (K, ctx, p) {
  var g = BP.get('fork', 'usd')(ctx, Object.assign({}, p, { guards: 'none' })), F = fork(ctx), top = ctx.S.forkTopY || 985; while (g.children.length) K.G.add(g.children[0]);
  /* angular guard on the front of each lower leg: height, front reach, rear reach, outer reach */
  var S = [[566, 30, 4, 32], [556, 31, -8, 32], [540, 31.4, -14, 32], [499, 30, -15, 30], [462, 29.4, -15, 29], [428, 29, -15, 28.6], [392, 28.5, -14, 28.4], [366, 28, -12, 28], [350, 27.5, -4, 27.5]];
  function sec(s, lift, r0, r1) {
    var c = F.at(s[0]), f = s[1] + lift, r = s[2], w = s[3] + lift, q = [[r, w * 0.97], [lerp(r, f, 0.28), w * 1.02], [lerp(r, f, 0.55), w * 0.94], [f * 0.86, w * 0.62], [f, w * 0.22], [f * 0.98, -w * 0.2]], o = [];
    q.forEach(function (a) { var l = Math.hypot(a[0], a[1]), m = s[0] > 520 ? 30.2 : 27.4; if (l < m) a = [a[0] * m / l, a[1] * m / l]; o.push([c[0] + F.f[0] * a[0], c[1] + F.f[1] * a[0], F.z + a[1]]); });
    return o.slice(r0 || 0, r1 || 9);
  }
  function side(rows, zone, th, o) { var A = Object.assign({ open: true, thickness: th, steps: K.n(3, 2), crease: 26 }, o || {}), q = ctx.geoOf.loft(rows, A); K.both(q, zone, 'plastic'); }
  side(S.map(function (s) { return sec(s, 0); }), 'guard', 2.6);
  [[380, 0.2], [362, 0.2]].forEach(function (q) { var c = F.at(q[0]); K.bolts([c[0] + F.f[0] * 3, c[1] + F.f[1] * 3, F.z + 28], [0, 0, 1], 5, { zone: 'hardware' }); });
  /* coloured caps: red on the right leg, blue on the left */
  var c = F.at(top), up = [F.u[0], F.u[1], 0]; [[1, 'capR'], [-1, 'capL']].forEach(function (q) { K.lathe([[0, 3], [20.5, 3], [20.5, 9.4], [19, 11], [8, 11], [7, 9.6], [0, 9.6]], up, [c[0], c[1], q[0] * F.z], q[1], 'alloy'); });
});
add('headlight', 'pod', function (K, ctx) {
  /* barrel-shaped pod lying across the bike, one square-cornered lens in the middle */
  var c = ctx.P.headlightCentre, B = ctx.S.headlightBox || [66, 66, 128], a = 0.08, H = B[1] / 2, W = B[2] / 2, n = K.n(40, 24);
  function ell(x, h, w, e) { var o = []; for (var i = 0; i < n; i++) { var t = i / n * 2 * PI, k = Math.cos(t), s = Math.sin(t), q = 2 / (e || 2.6), y = Math.sign(s) * Math.pow(Math.abs(s), q) * h, z = Math.sign(k) * Math.pow(Math.abs(k), q) * w; o.push([c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a), z]); } return o; }
  K.loft([ell(-32, H * 0.46, W * 0.5), ell(-29, H * 0.68, W * 0.68), ell(-18, H * 0.92, W * 0.88), ell(-2, H, W * 0.98), ell(14, H * 0.99, W), ell(23, H * 0.94, W * 0.92), ell(29, H * 0.86, W * 0.68, 3), ell(32, H * 0.82, 32, 4), ell(32, H * 0.74, 28.6, 4.5), ell(22, H * 0.7, 27, 4.5)], 'housing', 'plastic', { steps: K.n(2, 1), crease: 32 });
  K.loft([ell(22.4, H * 0.7, 27, 4.5), ell(20, H * 0.5, 20, 3), ell(16, H * 0.3, 12, 2.4)], 'reflector', 'steel', { steps: 1, crease: 30 });
  K.lathe([[0, 0], [9, 0], [9, 3], [7, 5.4], [0, 6]], [Math.cos(a), Math.sin(a), 0], [c[0] + 15.6, c[1] + 1.2, 0], 'lamp', 'lamp').lathe([[13, 0], [15.6, 0], [15.6, 2.4], [13, 2.4]], [Math.cos(a), Math.sin(a), 0], [c[0] + 19.6, c[1] + 1.6, 0], 'trim', 'plastic');
  K.loft([ell(27, H * 0.73, 28.2, 4.5), ell(30.4, H * 0.7, 27, 4.5), ell(32, H * 0.5, 19, 3.5), ell(32.6, H * 0.12, 5, 2.4)], 'lens', 'glass', { steps: 1, crease: 50 });
  for (var i = -2; i <= 2; i++) K.box([10, 3, 46], [c[0] - 32, c[1] + i * 7 - 2, 0], [0, 0, a], 'housing', 'plastic', 1);
  /* stays back to a band on each fork tube */
  var F = fork(ctx), y = 931, q = F.at(y), R = ctx.S.forkTubeDia / 2; [1, -1].forEach(function (s) {
    K.lathe([[R, -7], [R + 3, -7], [R + 3.6, -6], [R + 3.6, 6], [R + 3, 7], [R, 7]], [F.u[0], F.u[1], 0], [q[0], q[1], s * F.z], 'bracket', 'rubber');
    K.tube([[q[0] + 27, q[1] + 8, s * (F.z - 10)], [c[0] - 24, c[1] - 6, s * (W * 0.92)], [c[0] - 4, c[1] - 1, s * (W + 1.6)]], 9, 'bracket', 'plastic', { rect: [16, 5, 2], up: [0, 1, 0] }).bolt([c[0] - 5, c[1] - 1, s * (W + 4)], [0, 0, s], 5); });
});
add('numberPlate', 'shield', function (K, ctx) {
  /* tall plain shield ahead of the fork: narrow under the light, flaring to the fender, edges folded back */
  var F = fork(ctx), W = ctx.S.numberPlateWidth / 2, off = ctx.S.numberPlateLead || 40, R = ctx.S.forkTubeDia / 2;
  function P(y, z, k) { var c = F.at(y); return [c[0] + F.f[0] * (off + (k || 0)), c[1] + F.f[1] * (off + (k || 0)) + 14, z]; }
  var o = [[930, W * 0.6, 0], [916, W * 0.64, 0], [890, W * 0.65, 0], [862, W * 0.7, 1], [834, W * 0.8, 3], [806, W * 0.92, 6], [786, W, 9], [780, W * 0.985, 9.6]];
  K.loft(o.map(function (q) { var w = q[1], h = q[2]; return [[w * 0.97, h - 27], [w, h - 13], [w * 0.93, h - 4], [w * 0.6, h], [0, h + 1.2], [-w * 0.6, h], [-w * 0.93, h - 4], [-w, h - 13], [-w * 0.97, h - 27]].map(function (c) { return P(q[0], c[0], c[1]); }); }), 'plate', 'plastic', { open: true, thickness: 3, steps: K.n(3, 2), crease: 30 });
  [905, 825].forEach(function (y) { var c = F.at(y); [1, -1].forEach(function (s) {
    K.lathe([[R, -7], [R + 2.6, -7], [R + 3.2, -6], [R + 3.2, 6], [R + 2.6, 7], [R, 7]], [F.u[0], F.u[1], 0], [c[0], c[1], s * F.z], 'strap', 'rubber');
    var a = [c[0] + F.f[0] * 18, c[1] + F.f[1] * 18, s * (F.z - 20)], b = P(y, s * W * 0.58, -4); K.tube([a, b], 6, 'strap', 'rubber', { rect: [12, 6, 1.6], up: [0, 1, 0] }); }); });
});
add('frontFender', 'twoPart', function (K, ctx) {
  /* beak: flat, a peak, then a long droop to a sharp point. x, top, drop of the sides, half width */
  var W = ctx.S.frontFenderWidth / 2, S = [[1014, 774, 9, 0.62], [1034, 781, 15, 0.7], [1080, 791, 22, 0.8], [1130, 801, 26, 0.92], [1165, 808.5, 26, 1], [1187, 813, 25, 1], [1210, 808.5, 20, 0.95], [1240, 798, 14, 0.82], [1284, 783, 7.5, 0.55], [1320, 772, 4.4, 0.29], [1342, 764, 2.6, 0.12], [1353, 759.6, 1.2, 0.02]];
  K.loft(S.map(function (s) { var x = s[0], y = s[1], d = s[2], w = W * s[3], c = w * 0.36, r = Math.min(3.4, d * 0.4); return [[x, y - d, w], [x, y - d * 0.42, w * 0.95], [x, y - r - d * 0.08, w * 0.74], [x, y - r, c + 3], [x, y, c], [x, y + 0.6, 0], [x, y, -c], [x, y - r, -c - 3], [x, y - r - d * 0.08, -w * 0.74], [x, y - d * 0.42, -w * 0.95], [x, y - d, -w]]; }), 'fender', 'plastic', { open: true, thickness: 2.8, steps: K.n(3, 2), crease: 24 });
  [1, -1].forEach(function (k) { K.loft(S.slice(3, 10).map(function (s, i) { var w = W * s[3], c = w * 0.36, h = [2, 6, 8, 8, 7, 4, 1.6][i]; return [[s[0], s[1] + 1, k * c], [s[0], s[1] + 1.1, k * Math.max(0.4, c - h)]]; }), 'accent', 'plastic', { open: true, thickness: 0.8, steps: 1 }); });
  /* rear tongue: blade that hangs down behind the legs */
  var Q = [[[1018, 748], [1014, 730], 41], [[990, 746], [986, 724], 42], [[960, 738], [962, 713], 42], [[932, 724], [940, 697], 39], [[911, 694], [922, 675], 33], [[893, 661], [903, 651], 22], [[881, 639], [887, 635], 9], [[875, 629], [877, 628], 1.6]];
  K.loft(Q.map(function (s) { var a = s[0], b = s[1], w = s[2]; return [[b[0], b[1], w], [lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.3), w * 0.86], [a[0], a[1], w * 0.5], [a[0], a[1], 0], [a[0], a[1], -w * 0.5], [lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.3), -w * 0.86], [b[0], b[1], -w]]; }), 'fender', 'plastic', { open: true, thickness: 2.8, steps: K.n(3, 2), crease: 30 });
  /* shared mount under the lower clamp */
  K.box([66, 6, 66], [1004, 752, 0], [0, 0, 0.43], 'mount', 'plastic', 2).box([14, 26, 40], [1031, 768, 0], [0, 0, 0.12], 'mount', 'plastic', 3);
  [[1032, 782.6, 15], [1066, 787.6, 15]].forEach(function (q) { K.bolts(q, [-0.12, 1, 0], 6); }); K.bolts([1003, 743, 22], [0, -1, 0], 6);
});

/* ===================== DISCS: dark carrier with leaning blades, bright vented ring ===================== */
['front', 'rear'].forEach(function (e) {
  add(e + 'Disc', 'blades', function (K, ctx, p) {
    var F = e === 'front', A = ctx.P[e + 'Axle'], S = ctx.S, R = (p.dia || S[F ? 'discFront' : 'discRear']) / 2, z = S[F ? 'discFrontZ' : 'discRearZ'], t = 3, o = [], holes = [], i, j, n = K.n(18, 12), PC = 50, sz = Math.sign(z);
    function at(r, a) { return [r * Math.cos(a), r * Math.sin(a)]; }
    /* ring: shallow scallops and three rows of slanted vents */
    for (i = 0; i < n; i++) { var a = i / n * 2 * PI, w = 2 * PI / n; [[R, 0.05], [R, 0.4], [R - 2.6, 0.62], [R - 2.6, 0.84]].forEach(function (q) { o.push(at(q[0], a + q[1] * w)); }); }
    var Ri = R - 31; holes.push(ring(0, 0, Ri, K.n(72, 40)));
    for (i = 0; i < K.n(30, 20); i++) for (j = 0; j < 3; j++) { a = (i + (j % 2) * 0.5) / K.n(30, 20) * 2 * PI; var r = R - 8.4 - j * 8, L = 6.2, h = 1.7, lean = (j % 2 ? -1 : 1) * 0.75; holes.push([[-L / 2, -h], [L / 2, -h], [L / 2, h], [-L / 2, h]].map(function (q) { var x = q[0] * Math.cos(lean) - q[1] * Math.sin(lean), y = q[0] * Math.sin(lean) + q[1] * Math.cos(lean), c = Math.cos(a), s = Math.sin(a); return [(r + x) * c - y * s, (r + x) * s + y * c]; })); }
    var g = ctx.geoOf.plate(o, t, { holes: holes, bevel: 0.35, z: z, curve: 6 }); g.translate(A[0], A[1], 0); K.add(g, 'track', 'steel');
    /* carrier */
    var B = [], m = 10; for (i = 0; i < m; i++) { a = i / m * 2 * PI; [[61, -0.2], [59, 0.02], [Ri - 6, 0.3], [Ri + 6, 0.36], [Ri + 6, 0.5], [Ri - 5, 0.47], [66, 0.24]].forEach(function (q) { B.push(at(q[0], a + q[1])); }); }
    var hs = [ring(0, 0, 32, K.n(40, 24))]; for (i = 0; i < 4; i++) { a = i / 4 * 2 * PI; hs.push(ring(PC * Math.cos(a), PC * Math.sin(a), 3.2, 10)); }
    g = ctx.geoOf.plate(ccw(B), 3.4, { holes: hs, bevel: 0.5, z: z + sz * 1.4, curve: 6 }); g.translate(A[0], A[1], 0); K.add(g, 'carrier', 'alloy');
    for (i = 0; i < m; i++) { a = i / m * 2 * PI + 0.43; K.lathe([[0, 0], [5, 0], [5, 1.2], [4, 1.8], [0, 1.8]], [0, 0, sz], [A[0] + (Ri + 2) * Math.cos(a), A[1] + (Ri + 2) * Math.sin(a), z + sz * 3], 'buttons', 'steel', { segs: 12 }); }
    for (i = 0; i < 4; i++) { a = i / 4 * 2 * PI; K.bolt([A[0] + PC * Math.cos(a), A[1] + PC * Math.sin(a), z + sz * 3.1], [0, 0, sz], 6); }
  });
});
/* ===================== CALIPERS: shared four-piston body with two bright caps, as on the photographed bike ===================== */
[['front', [[1156, 313], [1156, 289]]], ['rear', [[0, 404], [28, 398]]]].forEach(function (e) {
  add(e[0] + 'Caliper', 'capped', function (K, ctx, p) {
    var g = BP.get(e[0] + 'Caliper', 'caliper')(ctx, p); K.G.add(g); g.updateMatrixWorld(true); var b = new T.Box3().setFromObject(g);
    e[1].forEach(function (q) { K.lathe([[0, -9], [11.4, -9], [11.4, 1.4], [10.4, 2.6], [8, 2.6], [7, 1.4], [0, 1.4]], [0, 0, -1], [q[0], q[1], b.min.z - 0.4], 'caps', 'alloy'); });
  });
});
/* ===================== BRAKE HOSES: shared front hose, rear hose led inside this frame ===================== */
add('brakeHoses', 'routed', function (K, ctx, p) {
  if ((ctx.geo.hoseRear || []).length > 1) { K.G.add(BP.get('brakeHoses', 'hoses')(ctx, p)); return; }   // way points in geometry.json win
  var g = BP.get('brakeHoses', 'hoses')(ctx, p), e = (g.userData.hoseEnds || {}).rear, h = ctx.P.headTop, keep = [], d = p.dia || 5.4;
  g.children.slice().forEach(function (c) { var s = c.userData.steer; if (s === undefined) c.traverse(function (m) { if (s === undefined) s = m.userData.steer; }); if (s === true || !e) keep.push(c); });
  keep.forEach(function (c) { K.G.add(c); }); if (!e) return;
  var v3 = function (q) { return q.isVector3 ? [q.x, q.y, q.z] : q.slice(0, 3); }, a = v3(e[0]), b = v3(e[1]), w = [a, [h[0] + 4, h[1] + 104, -118], [h[0] - 46, h[1] + 66, -48], [h[0] - 50, h[1] + 24, -24], [h[0] - 42, h[1] - 14, -20], [838, 872, -34], [806, 836, -53], [762, 789, -67], [700, 754, -69.5], [640, 726, -69], [592, 716, -64], [545, 712, -49], [498, 706, -44], [460, 664, -47], [434, 600, -51], [420, 540, -53], [396, 514, -57], [350, 509, -60], [300, 508, -60], [250, 486, -61], [200, 452, -62], [140, 428, -63], [80, 430, -63], b];
  K.tube(w, d, 'rear', p.kind || 'rubber', { spline: true, step: 7, segs: K.n(9, 6) });
  [[a, w[1]], [b, w[w.length - 2]]].forEach(function (q) { K.lathe([[0, -4], [4.6, -4], [4.6, 7], [d / 2 + 1.2, 8], [d / 2 + 1.2, 18], [0, 19]], unit(sub(q[1], q[0])), q[0], 'fittings', 'steel', { segs: 14 }); });
  [[588, 712, -60, -1, 0, 0.1], [250, 486, -61, -0.86, -0.5, 0]].forEach(function (q) { K.lathe([[d / 2, -3], [d / 2 + 1.8, -3], [d / 2 + 1.8, 3], [d / 2, 3]], unit(q.slice(3)), q.slice(0, 3), 'fittings', 'black', { segs: 12 }); });
});

})();
