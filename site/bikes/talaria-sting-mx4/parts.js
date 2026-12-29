/* Talaria Sting R MX4: the shapes that make this bike recognisable. Everything else comes from the shared families.
   Millimetres in bike coordinates (CONTRACT.md). Side outlines come from geometry.json. No names, logos or factory graphics.
   Families: frame:forged subframe:cast fasteners:set swingarm:gull linkage:rocker shock:piggyback skidPlate:belly chainGuard:blade rearDiscGuard:shield
   axleBlocks:cubes motor:round motorCover:five primaryDrive:case battery:grooved batteryTray:lid controller:hourglass wiring:routed
   chargePort:lid sideShrouds:duct sidePanels:wedge tail:dart rearFender:hugger taillight:strip fork:guarded headlight:oval numberPlate:slim
   frontFender:twoPart brakeHoses:routed graphics:kit frontDisc/rearDisc:triangles */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["talaria-sting-mx4"] = window.BIKE_DATA["talaria-sting-mx4"] || {};
(function () {
'use strict';
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, ID = 'talaria-sting-mx4:';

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
add('frame', 'forged', function (K, ctx) {
  var P = ctx.P, Z = 'frame', a = P.headBottom, b = P.headTop, u = unit([b[0] - a[0], b[1] - a[1], 0]), pv = P.swingPivot, L = dist(a, b), i;
  function on(s) { return [a[0] + u[0] * s, a[1] + u[1] * s, 0]; }
  /* head tube with its weld rings and bearing cups, and the neck the spars run into */
  K.lathe([[23, 0], [31, 0], [32.5, 2], [32.5, 13], [30.5, 17], [30.5, L - 17], [32.5, L - 13], [32.5, L - 2], [31, L], [23, L]], u, on(0), Z, 'powder');
  K.add(ctx.weld(on(19), u, 61, { zone: Z })).add(ctx.weld(on(L - 19), u, 61, { zone: Z }));
  K.loft([boxRing([842, 732], [842, 856], 52, 12), boxRing([876, 758], [872, 872], 44, 12), boxRing([914, 781], [898, 890], 32, 12), boxRing([948, 794], [908, 892], 27, 12)], Z, 'powder', { crease: 40 });
  K.seam([[900, 889, 24], [917, 842, 31], [936, 795, 29]], 2.6, Z);
  /* spar: top edge and front end as measured; the lower edge leaves room for the sunken facet */
  var sp = out(ctx, 'frameSpar'), top = sp.slice(0, 17), tailEnd = sp.slice(22), slot = inset(ccw(out(ctx, 'frameSparSlot')), 1.4);
  var main = top.concat([[751, 710], [697, 713], [648, 695], [609, 684], [588, 685], [540, 668], [532, 661]], tailEnd.filter(function (q) { return q[0] < 527; }));
  K.forge(main, sparZ, function (x) { return sparZ(x) - 22; }, Z, 'powder', { holes: [slot], bv: [3.2, 2.6], round: 5 });
  K.forge([[534, 666], [533, 637], [575, 613], [648, 651], [697, 679], [752, 706], [753, 714], [697, 719], [648, 702], [609, 691], [588, 692]], function (x) { return sparZ(x) - 9; }, function (x) { return sparZ(x) - 22; }, 'recess', 'powder', { bv: [2, 1.6], round: 3 });
  /* coloured band along the spar, above the slot */
  K.forge([[506, 670], [590, 702], [638, 727], [697, 754], [738, 782], [790, 805], [862, 850], [858, 858], [814, 836], [756, 803], [697, 776], [648, 751], [599, 727], [551, 701], [514, 681]], function (x) { return sparZ(x) + 1.5; }, function (x) { return sparZ(x) - 1.5; }, 'insert', 'powder', { bv: [1.5, 1.2], round: 3 });
  /* upright with pivot eye and lower leg in one piece */
  var up = ccw(out(ctx, 'frameUpright')); K.forge(cut(up, [0, 402], [1, 0], 1), upZ, function (x, y) { return upZ(x, y) - tab(UP_T, y); }, Z, 'powder', { bv: [3.2, 2.6], round: 5 });
  K.forge(cut(up, [0, 412], [1, 0], -1), 77, 58, Z, 'powder', { bv: [3.2, 2.6], round: 5 }).forge([[443, 397], [505, 397], [503, 414], [441, 414]], 95, 60, Z, 'powder', { round: 3 });
  K.forge([[401, 680], [422, 670], [437, 640], [450, 596], [464, 543], [474, 506], [466, 506], [446, 548], [428, 600], [414, 640]], function (x, y) { return upZ(x, y) + 1.4; }, function (x, y) { return upZ(x, y) - 1; }, 'insert', 'powder', { bv: [1.4, 1.1], round: 2 });
  /* joints behind the faces, so every piece runs into the next */
  K.forge([[398, 690], [420, 640], [452, 632], [478, 648], [482, 668], [446, 674], [420, 696]], 78, 58, Z, 'powder', { round: 3 });
  K.forge([[518, 640], [524, 684], [580, 692], [590, 628], [572, 598], [530, 604]], 73, 57, Z, 'powder', { round: 3 });
  K.forge([[742, 688], [752, 746], [796, 772], [836, 742], [812, 684]], 70, 56, Z, 'powder', { round: 3 });
  K.forge([[498, 486], [505, 522], [560, 520], [566, 490], [540, 470], [505, 470]], 92, 60, Z, 'powder', { round: 4 });
  /* window: rear post, bottom rail and front pillar */
  K.forge(out(ctx, 'frameBodyRear'), function (x, y) { return tab([[493, 82], [528, 75], [587, 77], [650, 84]], y); }, 56, Z, 'powder', { bv: [4, 3.2], round: 5 });
  K.forge(out(ctx, 'frameFrontPillar'), function (x, y) { return tab(PIL_Z, y); }, 56, Z, 'powder', { bv: [3, 2.4], round: 5 });
  var edge = [[812, 696], [803, 685], [792, 634], [782, 577], [772, 521], [764, 510], [748, 503], [732, 494], [711, 488.5], [640, 492], [574, 498]];
  K.forge(band(edge, -1.5, -7.5), function (x, y) { return tab(PIL_Z, y) + 1.2; }, function (x, y) { return tab(PIL_Z, y) - 1.4; }, 'insert', 'powder', { bv: [1, 0.8], round: 0 });
  /* knurled grip strip on the pillar */
  var kn = [[786, 700], [779, 655], [770, 597], [760, 545], [751, 520]], M = [], kx = kn.map(function (q) { return [q[1], q[0]]; }).reverse();
  K.forge(band(kn, -7, 7), function (x, y) { return tab(PIL_Z, y) + 0.8; }, function (x, y) { return tab(PIL_Z, y) - 1.4; }, 'strip', 'plastic', { bv: [1, 0.8], round: 0 });
  for (i = 0; i < K.n(40, 22); i++) { var y = lerp(525, 696, i / (K.n(40, 22) - 1)), z = tab(PIL_Z, y) + 1.2; [1, -1].forEach(function (s) { M.push(ctx.matrix([tab(kx, y), y, s * z], [0, 1, 0], [11.5, K.n(2.2, 4), 1.6], [0, 0, 1])); }); }
  G1(K, M, 'strip');
  /* black bracket that carries the top of the motor */
  K.forge(out(ctx, 'motorBracket'), 67, 57, Z, 'powder', { bv: [1.8, 1.4], round: 4 });
  /* cross pieces, shock clevis, motor and link mounts: inferred */
  K.tube([[532, 690, -72], [532, 690, 72]], 24, Z).tube([[498, 330, -66], [498, 330, 66]], 16, Z).tube([[754, 506, -60], [754, 506, 60]], 16, Z).tube([[545, 306, -56], [545, 306, 56]], 12, Z);
  K.forge(hull(ring(P.shockTop[0], P.shockTop[1], 12, 14).concat(ring(532, 690, 15, 14))), 24, 17.5, Z, 'powder', { round: 0, bv: [1.4, 1] });
  var lk = P.linkLower; K.forge(hull(ring(lk[0], lk[1], 11, 12).concat(ring(498, 330, 12, 12))), 45, 39, Z, 'powder', { round: 0, bv: [1.4, 1] });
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
  K.seam([[446, 662, 85], [449, 652, 85.5], [457, 641, 87], [470, 645, 85]], 2.7, Z); K.seam([[528, 652, 81], [545, 646, 82], [562, 632, 81], [572, 611, 79]], 2.7, Z);
  K.seam([[757, 699, 77], [776, 721, 78], [797, 714, 78], [817, 706, 77]], 2.7, Z); K.seam([[557, 481, 88], [532, 494, 88], [511, 503, 87]], 2.7, Z);
});
function G1(K, M, zone) { K.G.add(K.ctx.instances(new T.BoxGeometry(1, 1, 1), M, { zone: zone, kind: 'plastic' })); }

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
  [[654, 441, 67, 8], [650, 489, 71.8, 6], [586, 498, 71.8, 6], [P.shockTop[0], P.shockTop[1], 24, 10], [P.linkLower[0], P.linkLower[1], 45, 8], [547, 731, subZ(547) + 2, 8], [403, 712, subZ(403) + 2, 8], [502, 329, 102.6, 8], [430, 328, 109, 6], [458, 328, 109, 6]].forEach(function (q) { K.bolts(q.slice(0, 3), [0, 0, 1], q[3], o(q[3] > 7 && q[1] < 709 ? 'flange' : 'button')); });
});

/* ===================== SWINGARM: gull wing ===================== */
function armO(x) { return tab([[-28, 90], [120, 90], [250, 92], [330, 93], [400, 91], [433, 87.5]], x); }
function armI(x) { return tab([[-28, 71], [330, 70], [433, 69]], x); }
add('swingarm', 'gull', function (K, ctx) {
  var P = ctx.P, pv = P.swingPivot, Z = 'arm', o = out(ctx, 'swingarmSide'), i, eye = [];
  /* the outline stops at the frame; the eye round the pivot is added behind it */
  for (i = 0; i <= 10; i++) { var a = PI * (0.66 - 1.32 * i / 10); eye.push([pv[0] + 28 * Math.cos(a), pv[1] + 28 * Math.sin(a)]); }
  var k = 0; o.forEach(function (q, j) { if (q[0] > o[k][0] || (q[0] === o[k][0] && q[1] < o[k][1])) k = j; });     // last front corner
  var full = []; o.forEach(function (q, j) { if (j === k) { eye.forEach(function (e) { full.push(e); }); } full.push(q); });
  var slot = [[-14, 296], [44, 311], [37, 341], [-20, 326]];
  K.forge(full, armO, armI, Z, 'powder', { holes: [out(ctx, 'swingarmWindow'), slot], bv: [3.4, 2.8], round: 5 });
  /* broad coloured stripe along the top edge */
  var top = [[96, 384], [130, 393], [160, 411], [208, 440], [248, 469], [282, 494], [306, 501], [336, 497], [384, 479], [418, 470]];
  K.forge(band(top, function (t) { return -5 - 1 * t; }, function (t) { return t < 0.08 ? -9 : -19; }), function (x) { return armO(x) + 1.4; }, function (x) { return armO(x) - 1.4; }, 'insert', 'powder', { bv: [1.4, 1.1], round: 2 });
  /* pressed line on the lower beam, bosses at the pivot */
  K.forge([[120, 344], [208, 371], [306, 394], [396, 416], [398, 424], [306, 404], [208, 381], [122, 352]], function (x) { return armO(x) + 0.7; }, function (x) { return armO(x) - 1; }, Z, 'powder', { bv: [2, 0.9], round: 3 });
  K.lathes([[9, 0], [22, 0], [22, 1.4], [9, 1.4]], [pv[0], pv[1], armO(433) - 0.4], 'bare', 'steel');
  /* bridge ahead of the tyre, with the ears for the shock rocker */
  var B = [309, 484], q = P.linkRocker;
  K.loft([-72, -58, 0, 58, 72].map(function (z) { var f = Math.abs(z) > 60 ? 1.18 : 1; return [[B[0] + 19 * f, B[1] + 6], [B[0] + 12 * f, B[1] + 16], [B[0] - 6, B[1] + 16 * f], [B[0] - 16 * f, B[1] + 7], [B[0] - 14 * f, B[1] - 12], [B[0] - 2, B[1] - 19 * f], [B[0] + 14 * f, B[1] - 15], [B[0] + 20 * f, B[1] - 4]].map(function (c) { return [c[0], c[1], z]; }); }), Z, 'powder', { ringSteps: 2, crease: 40 });
  K.forge(hull(ring(q[0], q[1], 11, 12).concat([[300, 494], [330, 486]])), 37, 30, Z, 'powder', { round: 0, bv: [1.4, 1] }).bolts([q[0], q[1], 37], [0, 0, 1], 8, { head: 'flange' });
  K.seam([[330, 486, 67.5], [322, 501, 67.5], [303, 503, 67.5], [292, 491, 67.5]], 2.4, Z);
  /* ribs under the axle end, chain rub pad on the pivot */
  for (i = 0; i < 6; i++) { var x = -2 + i * 13; K.boxes([3.4, 9, 15], [x, tab([[-7, 284], [33, 296], [72, 315]], x) + 1, 80.5], [0, 0, 0.3], Z, 'powder', 1); }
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
  var side = out(ctx, 'bellyPlate'), path = [[523, 299], [537, 290], [600, 291], [656, 294], [700, 339], [744, 386], [757, 396], [762, 424], [762, 460], [761, 495]];
  function hole(n, s) { var h = out(ctx, n), c = h.reduce(function (a, q) { return [a[0] + q[0] / h.length, a[1] + q[1] / h.length]; }, [0, 0]); return h.map(function (q) { return [c[0] + (q[0] - c[0]) * s - 3, c[1] + (q[1] - c[1]) * s + 3]; }); }
  K.forge(side, function (x, y) { return bellyW(y); }, function (x, y) { return bellyW(y) - 3.4; }, 'plate', 'powder', { holes: [hole('bellyHoleUpper', 1.12), hole('bellyHoleLower', 1.12)], bv: [1.6, 1.2], round: 5 });
  /* folded floor, slope and front, one sheet */
  K.loft(path.map(function (q) { var w = bellyW(q[1]) - 2; return [-1, -0.72, -0.4, 0, 0.4, 0.72, 1].map(function (t) { return [q[0], q[1], t * w]; }); }), 'plate', 'powder', { open: true, thickness: 3.4, steps: 1, crease: 22, side: 1 });
  if (p.heavy) { var B = band(path.slice(1, 9), -6.6, -6.6).slice(0, 8);      /* separate thick plate bolted on outside */
    K.loft(B.map(function (q) { var w = bellyW(q[1]) - 1; return [-1, -0.8, 0, 0.8, 1].map(function (t) { return [q[0], q[1] + (Math.abs(t) === 1 ? 2 : 0), t * w]; }); }), 'plate', 'alloy', { open: true, thickness: 6, steps: 1, crease: 20 });
    [[620, 284.6, 28, 0, -1], [724, 355, 28, 0.73, -0.68]].forEach(function (q) { K.bolts([q[0], q[1], q[2]], [q[3], q[4], 0], 6, { head: 'socket' }); }); }
  [[628, 303], [566, 302], [752, 440]].forEach(function (q) { K.bolts([q[0], q[1], bellyW(q[1])], [0, 0, 1], 6); }); K.bolts([738, 491, 54], [0, 0, 1], 6);
  if (!p.heavy) [-24, 24].forEach(function (z) { K.bolt([700 + 1.6, 339 - 1.4, z], [0.72, -0.69, 0], 6); });
});

/* ===================== CHAIN GUARD, DISC GUARD, AXLE BLOCKS ===================== */
add('chainGuard', 'blade', function (K, ctx) {
  K.one(1, out(ctx, 'chainGuard'), 72, 69, 'guard', 'plastic', { bv: [1.2, 0.8], round: 4 });
  /* tabs down to the arm */
  K.one(1, [[46, 402], [64, 404], [70, 366], [50, 358]], 75.5, 71.5, 'guard', 'plastic', { bv: [0.8, 0.6], round: 4 }).one(1, [[192, 458], [213, 461], [222, 440], [204, 430]], 75.5, 71.5, 'guard', 'plastic', { bv: [0.8, 0.6], round: 4 });
  K.bolt([57, 394, 75.5], [0, 0, 1], 6).bolt([203, 453, 75.5], [0, 0, 1], 6);
});
add('rearDiscGuard', 'shield', function (K, ctx) {
  /* curved shield behind and under the disc, on the inner face of the left arm */
  var a, o = [], n = [], R = (ctx.S.discRear || 220) / 2 + 5; for (a = -112; a <= -8; a += 8) { o.push([Math.cos(a * PI / 180) * R, 314 + Math.sin(a * PI / 180) * R]); n.push([Math.cos(a * PI / 180) * (R - 36), 314 + Math.sin(a * PI / 180) * (R - 36)]); }
  K.one(-1, o.concat([[116, 336], [84, 332]], n.reverse()), 66, 62.6, 'guard', 'plastic', { bv: [1.4, 1], round: 4, holes: [2, 5, 8].map(function (i) { var b = (-112 + i * 8 + 4) * PI / 180, c = b + 0.24, r0 = R - 26, r1 = R - 11; return [[Math.cos(b) * r0, 314 + Math.sin(b) * r0], [Math.cos(b) * r1, 314 + Math.sin(b) * r1], [Math.cos(c) * r1, 314 + Math.sin(c) * r1], [Math.cos(c) * r0, 314 + Math.sin(c) * r0]]; }) });
  K.loft(o.slice(0, 12).map(function (q) { var u = unit([q[0], q[1] - 314]); return [[q[0] - u[0], q[1] - u[1], -63], [q[0] + 0.6 * u[0], q[1] + 0.6 * u[1], -57], [q[0] + 0.6 * u[0], q[1] + 0.6 * u[1], -50]]; }), 'guard', 'plastic', { open: true, thickness: 2.4, steps: 1 });
  [[94, 322], [106, 330]].forEach(function (q) { K.tube([[q[0], q[1], -62], [q[0], q[1], -71.5]], 11, 'guard', 'plastic').bolt([q[0], q[1], -62.6], [0, 0, 1], 5); });
});
add('axleBlocks', 'cubes', function (K, ctx) {
  var A = ctx.P.rearAxle, t = 0.25, c = Math.cos(t), s = Math.sin(t);
  function r(x, y) { return [A[0] + x * c - y * s, A[1] + x * s + y * c]; }
  K.forge([r(-14, -13), r(16, -13), r(16, 13), r(-14, 13)], 90, 72, 'block', 'alloy', { round: 2, bv: [1, 0.8], holes: [{ at: [A[0], A[1]], r: 6.2 }] });
  K.forge([r(-19, -18), r(19, -18), r(19, 18), r(-19, 18)], 95, 90.4, 'block', 'alloy', { round: 3, bv: [1.4, 1.1], holes: [{ at: [A[0], A[1]], r: 6.2 }] });
  /* adjuster bolt ahead of each block, with its lock nut */
  [80.5, -80.5].forEach(function (z) { var a = r(15, 0), b = r(47, 0), n = r(37, 0), d = [c, s, 0]; K.tube([[a[0], a[1], z], [b[0], b[1], z]], 7, 'bare', 'steel', { segs: 10 }).lathe([[0, 0], [7, 0], [7, 5], [6, 6], [0, 6]], [-d[0], -d[1], 0], [n[0], n[1], z], 'bare', 'steel', { segs: 6 }); });
});

/* ===================== MOTOR, COVERS, GEARBOX ===================== */
function hexScrews(K, c, r, n, a0, z, s, size) { for (var i = 0; i < n; i++) { var a = a0 + i / n * 2 * PI; K.bolt([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), s * z], [0, 0, s], size); } }
var LEADS = [-38, -18, 2, 21];
add('motor', 'round', function (K, ctx) {
  var m = ctx.P.motorCentre, c = [m[0], m[1]], R = 86, i, M = [];
  K.lathe([[0, -56], [62, -56], [64, -54], [64, -40], [66, -38], [R - 3, -36], [R, -33], [R, 34], [R - 3, 38], [66, 40], [64, 42], [64, 79], [0, 79]], [0, 0, 1], [c[0], c[1], 0], 'case', 'alloy');
  /* cooling fins round the stator */
  for (i = 0; i < K.n(7, 4); i++) { var z = -27 + i * 55 / (K.n(7, 4) - 1); K.lathe([[R - 1, -1.6], [R + 1.6, -1.2], [R + 1.6, 1.2], [R - 1, 1.6]], [0, 0, 1], [c[0], c[1], z], 'case', 'alloy', { closed: false }); }
  /* RIGHT: flat round cover with a raised centre and three small screws */
  K.lathe([[52, 78.5], [68.6, 78.5], [71, 80.5], [71, 85.5], [69, 88], [33, 88], [30, 86.6], [28, 88], [28, 90.6], [26.6, 92], [0, 92]], [0, 0, 1], [c[0], c[1], 0], 'cover', 'powder'); hexScrews(K, c, 50, 3, PI / 2, 88, 1, 5);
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
  /* LEFT: five-sided cover pointing forward */
  var o = out(ctx, 'gearCoverLeft'), c = [575, 380];
  K.one(-1, o, 91, 80, 'cover', 'powder', { bv: [6, 4], round: 9 }).one(-1, inset(ccw(o), 13), 93, 90, 'cover', 'powder', { bv: [3, 2], round: 9 });
  K.lathe([[0, 0], [27, 0], [27, 3], [25.4, 4.6], [20, 4.6], [18.6, 3], [0, 3]], [0, 0, -1], [c[0], c[1], -92.6], 'cover', 'powder');
  K.lathe([[0, 0], [48, 0], [48, 26], [0, 26]], [0, 0, -1], [594, 372, -55], 'cover', 'alloy');
  [[528, 384], [566, 423], [610, 420], [664, 385], [612, 323], [543, 321]].forEach(function (q) { K.bolt([q[0], q[1], -88.6], [0, 0, -1], 5, { head: 'socket' }); });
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
add('battery', 'grooved', function (K, ctx) {
  var side = ccw(out(ctx, 'batterySide')), s = 0.15, i, all = [[572, 518], [696, 517], [718, 529], [733, 558], [743, 598], [755, 694], [768, 760], [786, 838], [782, 858], [748, 874], [712, 864], [655, 842], [612, 817], [586, 700], [574, 606], [569, 557]];
  /* pack: dark case standing in the frame, up to the underside of the lid */
  K.add(forge(ctx, all, { zo: packZ, zi: function (x, y) { return -packZ(x, y); }, bv: [3, 2.4], round: 7 }), 'ends', 'plastic');
  /* coloured faces in the window, split by slanted grooves */
  var face = inset(side, 1), cuts = [637, 690, 742].map(function (x) { return [x, 600]; }), d = unit([s, 1]), g = 5;
  for (i = 0; i <= 3; i++) { var p = face; if (i > 0) p = cut(p, [cuts[i - 1][0] + g, 600], d, -1); if (i < 3) p = cut(p, [cuts[i][0] - g, 600], d, 1); if (p.length > 2 && Math.abs(area(p)) > 60) K.forge(p, 68.5, 62, 'case', 'plastic', { bv: [2.4, 2], round: 4 }); }
  /* carry strap, plug and latch on top, under the lid */
  K.tube([[664, 846, 0], [672, 866, 0], [694, 877, 0], [718, 878, 0], [732, 868, 0]], 8, 'handle', 'rubber', { spline: true, rect: [7, 26, 3], step: 8 });
  K.box([26, 15, 40], [768, 864, 22], [0, 0, -0.5], 'plug', 'plastic', 3).box([30, 6, 30], [630, 829, 0], [0, 0, 0.47], 'latch', 'steel', 1.5);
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
add('controller', 'hourglass', function (K, ctx) {
  var H = 122, W = 64, a = [764, 430], b = [810, 673], u = unit(sub(b, a)), n = [u[1], -u[0]], C = mix(a, b, 0.5), i, k, v, m = K.n(16, 9);
  function P(v, z, h) { return [C[0] + u[0] * v * H + n[0] * h, C[1] + u[1] * v * H + n[1] * h, z]; }
  /* base plate and the box behind it */
  function slab(h0, h1, w, v0, v1, zone, r) { var q = [[w - r, v1], [w, v1 - r / H], [w, v0 + r / H], [w - r, v0], [-w + r, v0], [-w, v0 + r / H], [-w, v1 - r / H], [-w + r, v1]]; K.loft([h0, h1 - 1.2, h1].map(function (h, j) { return q.map(function (c) { var f = j === 2 ? 0.985 : 1; return P(c[1] * f, c[0] * f, h); }); }), zone, 'powder', { steps: 1, crease: 30 }); }
  slab(-2, 6.5, W, -1, 1, 'case', 5); slab(-30, -1.6, 47, -0.24, 0.84, 'ends', 5);
  /* ribs, dark with a bare tip */
  function rib(line, w, h, zone, h0) { var A = [], j; for (j = 0; j < line.length; j++) { var p = line[j], q0 = line[Math.max(0, j - 1)], q1 = line[Math.min(line.length - 1, j + 1)], dv = (q1[0] - q0[0]) * H, dz = q1[1] - q0[1], l = Math.hypot(dv, dz) || 1, ev = -dz / l * w / 2 / H, ez = dv / l * w / 2; A.push([P(p[0] - ev, p[1] - ez, h0), P(p[0] - ev, p[1] - ez, h), P(p[0] + ev, p[1] + ez, h), P(p[0] + ev, p[1] + ez, h0)]); }
    K.loft(A, zone, zone === 'tips' ? 'alloy' : 'powder', { steps: 1, crease: 30 }); }
  var mid = [6.5, 14.5, 22.5, 30.5, 39], end = [25, 33, 41, 49, 57];
  for (i = 0; i < 5; i++) [1, -1].forEach(function (s) { var L = []; for (k = 0; k <= m; k++) { v = -0.93 + 1.86 * k / m; L.push([v, s * lerp(mid[i], end[i], Math.pow(Math.min(1, Math.abs(v) / 0.93), 1.7))]); } rib(L, 3.4, 16, 'case', 5.5); rib(L, 2.3, 17, 'tips', 15.6); });
  /* chevrons fill the gap at the top and the bottom */
  [1, -1].forEach(function (s) { for (i = 0; i < 5; i++) { var e = 0.93 - i * 0.115, w = lerp(4, 21, Math.pow(Math.max(0, e) / 0.93, 1.7)) - 1.5, dp = 0.07 * (w / 18); if (w < 4) continue; var L = [[s * e, -w], [s * (e - dp * 1.4), 0], [s * e, w]]; rib(L, 3.2, 16, 'case', 5.5); rib(L, 2.2, 17, 'tips', 15.6); } });
  /* corner bolts, plugs at the foot */
  [[0.94, 60], [-0.94, 60]].forEach(function (q) { [1, -1].forEach(function (s) { K.bolt(P(q[0], s * (q[1] - 0.5), 6.5), [n[0], n[1], 0], 5); }); });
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
  sp([[728, 812, -67], [744, 800, -66.5], [775, 806, -64], [797, 812, -48], [800, 800, -34]], 5.4, 'charge');
  sp([[790, 760, -28], [560, 712, -46]].slice(1).concat([[520, 733, -40], [460, 742, -34], [400, 732, -28], [345, 741, -14], [312, 756, -4]]), 4.6, 'signal');
});
/* half width of the lid by height, shared by the port and the lid */
var LID_T = [[566, 822], [599, 841], [630, 853], [639, 859], [678, 880], [718, 895], [742, 901], [767, 901], [807, 895], [831, 883], [845, 868]], LID_B = [[566, 817], [599, 806], [640, 793], [682, 780], [698, 791], [757, 826], [797, 844], [845, 865]], LID_W = [[566, 32], [600, 62], [640, 75], [690, 80], [750, 78], [800, 64], [845, 45]];
function lidSide(x, t, lift) { /* t 0 at the crease, 1 at the lower edge */
  var T0 = tab(LID_T, x), B0 = tab(LID_B, x), w = tab(LID_W, x), c = Math.min(30, w * 0.62), h = Math.max(1, T0 - B0), k = tab([[0, 0], [0.3, 0.62], [0.74, 1], [1, 0.97]], t), n = lift || 0, s = clamp(1.1 - t, 0.1, 0.8);
  return [x, T0 - h * t + n * s, lerp(c, w, k) + n * (1 - s * 0.6)];
}
function lidT(x, y) { var T0 = tab(LID_T, x), B0 = tab(LID_B, x); return clamp((T0 - y) / Math.max(1, T0 - B0), 0, 1); }
add('chargePort', 'lid', function (K, ctx) {
  /* LEFT: rounded triangle set in the side of the lid, round socket inside */
  var c = ctx.P.chargePort, tri = [[c[0] - 31, c[1] + 15], [c[0] + 5, c[1] + 25], [c[0] + 30, c[1] + 19], [c[0] + 12, c[1] - 11], [c[0] - 4, c[1] - 26], [c[0] - 14, c[1] - 22]];
  function z(x, y) { var T0 = tab(LID_T, x), B0 = tab(LID_B, x); return lidSide(x, clamp((T0 - y) / Math.max(1, T0 - B0), 0, 1))[2]; }
  K.one(-1, tri, function (x, y) { return z(x, y) + 3.6; }, function (x, y) { return z(x, y) - 1; }, 'plate', 'plastic', { round: 12, bv: [2, 1.8], holes: [inset(ccw(soft(tri, 12)), 6)] });
  K.one(-1, inset(ccw(soft(tri, 12)), 4), function (x, y) { return z(x, y) + 1.6; }, function (x, y) { return z(x, y) - 1.4; }, 'recess', 'plastic', { round: 0, bv: [0, 0] });
  var o = [c[0], c[1] + 4], zz = z(o[0], o[1]) + 0.6, ax = unit([0, 0.3, -1]);
  K.lathe([[0, 0], [13, 0], [13, 5], [11.6, 6.4], [9.4, 6.4], [9, 2.6], [0, 2.6]], ax, [o[0], o[1], -zz], 'housing', 'plastic'); [0, 1, 2].forEach(function (i) { var a = i / 3 * 2 * PI + 0.5; K.lathe([[0, 0], [1.5, 0], [1.5, 4], [0, 4.4]], ax, [o[0] + 4.6 * Math.cos(a), o[1] + 4.6 * Math.sin(a) + 0.8, -zz - 2.2], 'pins', 'copper', { segs: 10 }); });
});

/* ===================== BATTERY COVER (lid with the pack's floor), DUCT AND HORN ===================== */
add('batteryTray', 'lid', function (K, ctx) {
  cradle(K);
  /* faceted lid shaped like a fuel tank: flat strip down the middle, hard crease, sloping sides */
  var xs = K.n([568, 580, 599, 619, 639, 660, 680, 698, 718, 742, 767, 788, 807, 822, 836, 844], [568, 585, 605, 639, 680, 698, 720, 742, 767, 807, 831, 844]), t = [0, 0.3, 0.52, 0.74, 1];
  function rows(f) { return xs.map(f); }
  K.loft(rows(function (x) { var T0 = tab(LID_T, x), c = lidSide(x, 0)[2], r = t.map(function (k) { return lidSide(x, k); }), mid = [[x, T0 + 1.2, c * 0.5], [x, T0 + 1.6, 0], [x, T0 + 1.2, -c * 0.5]]; return r.slice().reverse().concat(mid, r.map(function (q) { return [q[0], q[1], -q[2]]; })); }), 'panel', 'plastic', { open: true, thickness: 2.8, steps: 1, crease: 24 });
  /* coloured lower half of each side */
  var x1 = K.n([636, 655, 672, 684, 698, 718, 742, 767, 790, 812, 830], [636, 660, 682, 698, 730, 767, 800, 830]);
  [1, -1].forEach(function (s) { K.loft(x1.map(function (x, i) { var a = tab([[636, 812], [672, 838], [742, 861], [800, 868], [830, 875]], x), b = tab([[636, 803], [690, 809], [757, 837], [830, 869]], x); return [0, 0.33, 0.67, 1].map(function (k) { var q = lidSide(x, lidT(x, lerp(a, b, k)), 2.4); return [q[0], q[1], s * q[2]]; }); }), 'insert', 'plastic', { open: true, thickness: 1.6, steps: 1, crease: 30 }); });
  /* inner lip that closes the gap down to the spar */
  K.forge([[630, 798], [640, 748], [698, 778], [756, 804], [814, 838], [846, 858], [848, 868], [797, 852], [757, 836], [698, 804], [646, 802]], function (x) { return Math.min(66, tab(LID_W, x) - 4); }, function (x) { return Math.min(66, tab(LID_W, x) - 4) - 3; }, 'panel', 'plastic', { bv: [1, 0.8] });
  /* small plate at the back of the strip, edge ribs, hinge bolt at the front */
  K.box([44, 3, 40], [622, 851.6, 0], [0, 0, 0.44], 'trim', 'plastic', 1.4); [-13, 13].forEach(function (z) { K.bolt([622 - 1, 853.2, z], [-0.42, 0.9, 0], 4); });
  var fb = ctx.P.tankFrontBolt; K.bolts([fb[0], fb[1] - 1, lidSide(fb[0], 0.5)[2] + 0.4], [0.1, 0.35, 1], 6);
});
add('sideShrouds', 'duct', function (K, ctx) {
  /* duct between the controller and the head */
  var st = [[[812, 656], [807, 680], 60], [[825, 661], [812, 694], 59], [[842, 689], [820, 707], 57], [[857, 695], [829, 715], 54], [[874, 723], [838, 721], 50], [[889, 740], [853, 736], 45], [[901, 759], [868, 751], 40], [[917, 782], [899, 774], 35]];
  K.loft(st.map(function (s) { var f = s[0], b = s[1], w = s[2], m = mix(b, f, 0.62); return [[b[0], b[1], w], [m[0], m[1], w], [lerp(m[0], f[0], 0.7), lerp(m[1], f[1], 0.7), w - 4], [f[0], f[1], w - 13], [f[0] + 1, f[1], 0], [f[0], f[1], -(w - 13)], [lerp(m[0], f[0], 0.7), lerp(m[1], f[1], 0.7), -(w - 4)], [m[0], m[1], -w], [b[0], b[1], -w]]; }), 'duct', 'plastic', { open: true, thickness: 2.8, steps: K.n(3, 2), crease: 34 });
  /* round horn */
  var ax = unit([0.94, -0.34, 0]), o = [858, 733, 0];
  K.lathe([[0, 0], [16, 0], [24, 8], [26, 16], [26, 31], [24.6, 33], [22, 33], [21, 30], [0, 28.6]], ax, o, 'horn', 'plastic'); for (var i = 0; i < 4; i++) K.lathe([[4 + i * 4.4, 29.2], [5 + i * 4.4, 31], [6.4 + i * 4.4, 31], [7.4 + i * 4.4, 29.2]], ax, o, 'horn', 'steel', { segs: K.n(30, 16) });
});

/* ===================== THIN WEDGE UNDER THE SEAT NOSE, WITH THE LOCK ===================== */
add('sidePanels', 'wedge', function (K, ctx) {
  var z = function (x) { return tab([[433, 74], [500, 81], [590, 86], [640, 85], [682, 81]], x); }, l = ctx.P.seatLock;
  K.forge(out(ctx, 'tankSide'), z, function (x) { return z(x) - 3.4; }, 'side', 'plastic', { bv: [2.2, 1.8], round: 4 });
  K.boxes([60, 14, 4], [560, 762, z(560) - 5], [0, 0, 0.1], 'side', 'plastic', 1.5).boxes([10, 34, 6], [556, 746, z(556) - 6], [0, 0, 0], 'side', 'plastic', 1.5);
  K.bolts([524, 766, z(524)], [0, 0, 1], 5);
  /* copper barrel lock, RIGHT only */
  K.lathe([[0, -22], [9.6, -22], [9.6, 0], [13, 0.6], [13, 3], [11.6, 4.4], [9, 4.4], [8.4, 3.4], [0, 3.4]], [0, 0, 1], [l[0], l[1], z(l[0]) - 0.4], 'lock', 'copper').box([1.8, 8, 0.8], [l[0], l[1], z(l[0]) + 3.2], [0, 0, 0.4], 'keyway', 'black', 0.2);
});

/* ===================== TAIL, HUGGER, TAIL LIGHT ===================== */
add('tail', 'dart', function (K) {
  /* flat dart: sharp edge all round, point at the back */
  var S = [[116, 862, 834, 41], [98, 860, 832.5, 44], [80, 871, 838, 43], [62, 876, 843, 39], [40, 880, 852.5, 32.5], [15, 884, 864, 25], [-10, 887, 875.5, 15], [-28, 888.6, 883.5, 7], [-39, 888.8, 887, 1.6]];
  K.loft(S.map(function (s) { var x = s[0], t = s[1], b = s[2], w = s[3], e = lerp(b, t, 0.62); return [[x, t, 0], [x, t - (t - b) * 0.05, w * 0.72], [x, e, w], [x, lerp(b, e, 0.3), w * 0.72], [x, b, w * 0.34], [x, b, -w * 0.34], [x, lerp(b, e, 0.3), -w * 0.72], [x, e, -w], [x, t - (t - b) * 0.05, -w * 0.72]]; }), 'tail', 'plastic', { steps: K.n(3, 2), crease: 22 });
  /* tongue under the seat, bolted to the castings */
  K.loft([[122, 823, 24], [150, 812, 34], [204, 795, 42], [264, 780, 46], [300, 768, 46]].map(function (s) { return [-1, -0.6, 0, 0.6, 1].map(function (t) { return [s[0], s[1] - (Math.abs(t) > 0.9 ? 5 : 0), t * s[2]]; }); }), 'tail', 'plastic', { open: true, thickness: 3, steps: K.n(3, 2) });
  K.bolts([284, 768.6, 34], [-0.24, -0.97, 0], 6);
});
add('rearFender', 'hugger', function (K, ctx) {
  /* fin that rises off the arm to a point, curved across. upper line, lower line, half width */
  var S = [[[296, 503], [286, 498], 46], [[301, 516], [281, 505], 47], [[292, 533], [268, 521], 47], [[278, 549], [256, 537], 45], [[258, 565], [240, 556], 41], [[231, 580], [218, 575], 33], [[200, 597], [192, 592], 21], [[178, 608.6], [174, 606], 9], [[168, 614], [167, 613], 1.6]];
  K.loft(S.map(function (s) { var u = s[0], l = s[1], w = s[2]; return [[l[0], l[1], w], [lerp(u[0], l[0], 0.55), lerp(u[1], l[1], 0.55), w * 0.93], [lerp(u[0], l[0], 0.14), lerp(u[1], l[1], 0.14), w * 0.62], [u[0], u[1], w * 0.3], [u[0], u[1], 0], [u[0], u[1], -w * 0.3], [lerp(u[0], l[0], 0.14), lerp(u[1], l[1], 0.14), -w * 0.62], [lerp(u[0], l[0], 0.55), lerp(u[1], l[1], 0.55), -w * 0.93], [l[0], l[1], -w]]; }), 'fender', 'plastic', { open: true, thickness: 2.8, steps: K.n(3, 2), crease: 40 });
  /* centre rib and two screws into the bridge */
  K.tube([[299, 521, 0], [277, 552, 0], [231, 582, 0], [186, 606, 0]], 5, 'fender', 'plastic', { spline: true, step: 12 }); K.bolts([302, 512, 24], [0.86, 0.5, 0], 6);
});
add('taillight', 'strip', function (K, ctx) {
  /* small red strip hanging under the seat, facing back */
  var t = ctx.P.taillight, a = [0, 0, -0.2]; function at(x, y, z) { return [t[0] + x * Math.cos(0.2) + y * Math.sin(0.2), t[1] - x * Math.sin(0.2) + y * Math.cos(0.2), z || 0]; }
  K.box([13, 15, 66], at(0, 0), a, 'housing', 'plastic', 3).box([4, 10, 60], at(-6.2, 0), a, 'lens', 'lamp', 1.4).box([20, 3, 28], at(9, 8), a, 'bracket', 'steel', 1).box([3, 14, 28], at(20, 6), [0, 0, -0.5], 'bracket', 'steel', 1);
  for (var i = 0; i < 6; i++) K.box([1.4, 6, 5], at(-8, 0, -22.5 + i * 9), a, 'leds', 'glass', 0.6);
  K.lathe([[0, 0], [3.6, 0], [3.6, 5], [2.4, 9], [0, 9]], [1, 0.1, 0], at(6, 1, -4), 'lead', 'rubber');
});

/* ===================== FRONT END ===================== */
add('fork', 'guarded', function (K, ctx, p) {
  var g = BP.get('fork', 'usd')(ctx, Object.assign({}, p, { guards: 'none' })), F = fork(ctx), top = ctx.S.forkTopY || 985; while (g.children.length) K.G.add(g.children[0]);
  /* angular guard on the front of each lower leg: height, front reach, rear reach, outer reach */
  var S = [[560, 29, 15, 31], [545, 31, 10, 32], [528, 33, 5, 31], [499, 32, 1, 28.5], [462, 31, -2, 28], [428, 30, -3, 28], [392, 28.5, -5, 28], [366, 28, -7, 28], [350, 27.5, -2, 27.5]];
  function sec(s, lift, r0, r1) {
    var c = F.at(s[0]), f = s[1] + lift, r = s[2], w = s[3] + lift, q = [[r, w * 0.97], [lerp(r, f, 0.28), w * 1.02], [lerp(r, f, 0.55), w * 0.94], [f * 0.86, w * 0.62], [f, w * 0.22], [f * 0.98, -w * 0.2]], o = [];
    q.forEach(function (a) { var l = Math.hypot(a[0], a[1]), m = s[0] > 520 ? 30.2 : 27.4; if (l < m) a = [a[0] * m / l, a[1] * m / l]; o.push([c[0] + F.f[0] * a[0], c[1] + F.f[1] * a[0], F.z + a[1]]); });
    return o.slice(r0 || 0, r1 || 9);
  }
  function side(rows, zone, th, o) { var A = Object.assign({ open: true, thickness: th, steps: K.n(3, 2), crease: 26 }, o || {}), q = ctx.geoOf.loft(rows, A); K.both(q, zone, 'plastic'); }
  side(S.map(function (s) { return sec(s, 0); }), 'guard', 2.6);
  side([[536, 32, 8, 31.4], [510, 32.4, 3, 29.4], [470, 31, -1, 28], [430, 30, -2, 28], [404, 29, -4, 28]].map(function (s, i) { var r = sec(s, 1.5); return i === 0 ? [mix(r[1], r[2], 0.7), mix(r[2], r[3], 0.1), mix(r[2], r[3], 0.3)] : i === 4 ? [mix(r[0], r[1], 0.55), mix(r[0], r[1], 0.8), r[1]] : [mix(r[1], r[2], i === 1 ? 0.3 : i === 2 ? 0 : -0.1), mix(r[1], r[2], 0.62), mix(r[2], r[3], i === 1 ? 0.55 : 0.3)]; }), 'flash', 1.2, { steps: 2 });
  [[380, 0.2], [362, 0.2]].forEach(function (q) { var c = F.at(q[0]); K.bolts([c[0] + F.f[0] * 3, c[1] + F.f[1] * 3, F.z + 28], [0, 0, 1], 5, { zone: 'hardware' }); });
  /* coloured caps: red on the right leg, blue on the left */
  var c = F.at(top), up = [F.u[0], F.u[1], 0]; [[1, 'capR'], [-1, 'capL']].forEach(function (q) { K.lathe([[0, 3], [20.5, 3], [20.5, 9.4], [19, 11], [8, 11], [7, 9.6], [0, 9.6]], up, [c[0], c[1], q[0] * F.z], q[1], 'alloy'); });
});
add('headlight', 'oval', function (K, ctx) {
  /* wide oval pod, sides tapering back, one lens */
  var c = ctx.P.headlightCentre, B = ctx.S.headlightBox || [48, 62, 118], a = -0.06, H = B[1] / 2, W = B[2] / 2, n = K.n(36, 20);
  function ell(x, h, w, e) { var o = []; for (var i = 0; i < n; i++) { var t = i / n * 2 * PI, k = Math.cos(t), s = Math.sin(t), q = 2 / (e || 2.5), y = Math.sign(s) * Math.pow(Math.abs(s), q) * h, z = Math.sign(k) * Math.pow(Math.abs(k), q) * w; o.push([c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a), z]); } return o; }
  K.loft([ell(-24, H * 0.5, W * 0.52), ell(-20, H * 0.72, W * 0.7), ell(-6, H * 0.88, W * 0.86), ell(8, H * 0.98, W * 0.98), ell(18, H, W), ell(23, H * 0.98, W * 0.985), ell(25, H * 0.93, W * 0.96), ell(25, H * 0.83, W * 0.9), ell(12, H * 0.76, W * 0.85)], 'housing', 'plastic', { steps: 1, crease: 30 });
  K.loft([ell(12.4, H * 0.76, W * 0.84), ell(13.4, H * 0.7, W * 0.8), ell(10.6, H * 0.42, W * 0.5)], 'reflector', 'steel', { steps: 1, crease: 30 });
  K.box([5, 14, 62], [c[0] + 13, c[1] - 1, 0], [0, 0, a], 'lamp', 'lamp', 2).box([7, 2.2, 88], [c[0] + 15, c[1] + 10, 0], [0, 0, a], 'trim', 'plastic', 0.8);
  K.loft([ell(21, H * 0.84, W * 0.905), ell(24.6, H * 0.8, W * 0.87), ell(28, H * 0.5, W * 0.6), ell(29, H * 0.14, W * 0.2)], 'lens', 'glass', { steps: 1, crease: 50 });
  for (var i = -2; i <= 2; i++) K.box([12, 3, 40], [c[0] - 22, c[1] + i * 7, 0], [0, 0, a], 'housing', 'plastic', 1);
  /* stays back to a band on each fork tube */
  var F = fork(ctx), y = 931, q = F.at(y), R = ctx.S.forkTubeDia / 2; [1, -1].forEach(function (s) {
    K.lathe([[R, -7], [R + 3, -7], [R + 3.6, -6], [R + 3.6, 6], [R + 3, 7], [R, 7]], [F.u[0], F.u[1], 0], [q[0], q[1], s * F.z], 'bracket', 'rubber');
    K.tube([[q[0] + 26, q[1] + 8, s * (F.z - 10)], [c[0] - 20, c[1] + 0, s * (W * 0.84)], [c[0] - 4, c[1] + 1, s * (W * 0.86)]], 9, 'bracket', 'plastic', { rect: [16, 5, 2], up: [0, 1, 0] }).bolt([c[0] - 5, c[1] + 1, s * (W * 0.88 + 1)], [0, 0, s], 5); });
});
add('numberPlate', 'slim', function (K, ctx) {
  /* narrow six-sided plate between the legs, on two rubber straps */
  var F = fork(ctx), W = ctx.S.numberPlateWidth / 2, off = 19, R = ctx.S.forkTubeDia / 2;
  function P(y, z, k) { var c = F.at(y); return [c[0] + F.f[0] * (off + (k || 0)), c[1] + F.f[1] * (off + (k || 0)) - 12, z]; }
  var o = [[942, 22], [936, 27], [900, W - 1], [886, W], [838, W - 3], [806, W * 0.66], [799, W * 0.56]];
  K.loft(o.map(function (q) { var w = q[1]; return [[w, -5], [w * 0.72, 0], [0, 1.4], [-w * 0.72, 0], [-w, -5]].map(function (c) { return P(q[0], c[0], c[1]); }); }), 'plate', 'plastic', { open: true, thickness: 3, steps: 1, crease: 14 });
  K.loft(o.slice(1, 6).map(function (q, i) { var w = q[1] * 0.68 * (i === 0 || i === 4 ? 0.9 : 1), y = lerp(872, q[0], 0.86); return [w, 0, -w].map(function (c) { return P(y, c, c ? 1.3 : 2.7); }); }), 'field', 'plastic', { open: true, thickness: 1.2, steps: 1, crease: 30 });
  [915, 840].forEach(function (y) { var c = F.at(y); [1, -1].forEach(function (s) {
    K.lathe([[R, -7], [R + 2.6, -7], [R + 3.2, -6], [R + 3.2, 6], [R + 2.6, 7], [R, 7]], [F.u[0], F.u[1], 0], [c[0], c[1], s * F.z], 'strap', 'rubber');
    var a = [c[0] + F.f[0] * 21, c[1] + F.f[1] * 21, s * (F.z - 19)], b = P(y + 8, s * (W * 0.7), -4); K.tube([a, [lerp(a[0], b[0], 0.6), lerp(a[1], b[1], 0.6), s * (W * 0.92)], b], 6, 'strap', 'rubber', { rect: [11, 5, 1.6], up: [0, 1, 0] }).lathe([[0, 0], [6, 0], [6, 2.4], [4, 3.6], [0, 3.6]], [F.f[0], F.f[1], 0], P(y + 8, s * W * 0.7, 0), 'strap', 'rubber', { segs: 14 }); }); });
});
add('frontFender', 'twoPart', function (K, ctx) {
  /* beak: flat, a peak, then a long droop to a sharp point. x, top, drop of the sides, half width */
  var W = ctx.S.frontFenderWidth / 2, S = [[1014, 774, 9, 0.62], [1034, 781, 15, 0.7], [1080, 791, 22, 0.8], [1130, 801, 26, 0.92], [1165, 808.5, 26, 1], [1187, 813, 25, 1], [1210, 808.5, 20, 0.95], [1240, 798, 14, 0.82], [1284, 783, 7.5, 0.55], [1320, 772, 4.4, 0.29], [1342, 764, 2.6, 0.12], [1353, 759.6, 1.2, 0.02]];
  K.loft(S.map(function (s) { var x = s[0], y = s[1], d = s[2], w = W * s[3], c = w * 0.36, r = Math.min(3.4, d * 0.4); return [[x, y - d, w], [x, y - d * 0.42, w * 0.95], [x, y - r - d * 0.08, w * 0.74], [x, y - r, c + 3], [x, y, c], [x, y + 0.6, 0], [x, y, -c], [x, y - r, -c - 3], [x, y - r - d * 0.08, -w * 0.74], [x, y - d * 0.42, -w * 0.95], [x, y - d, -w]]; }), 'fender', 'plastic', { open: true, thickness: 2.8, steps: K.n(3, 2), crease: 24 });
  /* rear tongue: blade that hangs down behind the legs */
  var Q = [[[1016, 748], [1018, 742], 41], [[985, 746], [990, 738], 42], [[952, 737], [962, 727], 42], [[922, 724], [936, 712], 39], [[902, 694], [918, 685], 33], [[884, 660], [898, 655], 22], [[873, 638], [881, 636], 9], [[867, 628], [869, 627], 1.6]];
  K.loft(Q.map(function (s) { var a = s[0], b = s[1], w = s[2]; return [[b[0], b[1], w], [lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.3), w * 0.86], [a[0], a[1], w * 0.5], [a[0], a[1], 0], [a[0], a[1], -w * 0.5], [lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.3), -w * 0.86], [b[0], b[1], -w]]; }), 'fender', 'plastic', { open: true, thickness: 2.8, steps: K.n(3, 2), crease: 30 });
  /* shared mount under the lower clamp */
  K.box([66, 6, 66], [1004, 752, 0], [0, 0, 0.43], 'mount', 'plastic', 2).box([14, 26, 40], [1031, 768, 0], [0, 0, 0.12], 'mount', 'plastic', 3);
  [[1032, 782.6, 15], [1066, 787.6, 15]].forEach(function (q) { K.bolts(q, [-0.12, 1, 0], 6); }); K.bolts([1003, 743, 22], [0, -1, 0], 6);
});

/* ===================== DISCS: stepped edge, six triangular windows, rows of square holes ===================== */
['front', 'rear'].forEach(function (e) {
  add(e + 'Disc', 'triangles', function (K, ctx, p) {
    var F = e === 'front', A = ctx.P[e + 'Axle'], S = ctx.S, R = (p.dia || S[F ? 'discFront' : 'discRear']) / 2, z = S[F ? 'discFrontZ' : 'discRearZ'], t = 3, o = [], holes = [], i, j, n = 12, PC = 50;
    function at(r, a) { return [r * Math.cos(a), r * Math.sin(a)]; }
    for (i = 0; i < n; i++) { var a = i / n * 2 * PI, w = 2 * PI / n; [[R, 0.04], [R, 0.29], [R, 0.54], [R - 4, 0.6], [R - 4, 0.8], [R - 4, 0.98]].forEach(function (q) { o.push(at(q[0], a + q[1] * w)); }); }
    var ri = R - 30, r0 = 58;
    for (i = 0; i < 6; i++) { a = i / 6 * 2 * PI + PI / 12; holes.push(soft([at(ri, a - 0.36), at(ri + 2.4, a - 0.18), at(ri + 3, a), at(ri + 2.4, a + 0.18), at(ri, a + 0.36), at(r0 - 11 + 4, a)], 3)); }
    for (i = 0; i < 24; i++) for (j = 0; j < 3; j++) { a = (i + j * 0.27) / 24 * 2 * PI; var r = R - 9.6 - j * 6.6, h = 2; holes.push([[-h, -h], [h, -h], [h, h], [-h, h]].map(function (q) { var c = Math.cos(a), s = Math.sin(a); return [(r + q[0]) * c - q[1] * s, (r + q[0]) * s + q[1] * c]; })); }
    holes.push(ring(0, 0, 32, K.n(48, 28)));
    for (i = 0; i < 4; i++) { a = i / 4 * 2 * PI; holes.push(ring(PC * Math.cos(a), PC * Math.sin(a), 3.2, 10)); }
    var g = ctx.geoOf.plate(o, t, { holes: holes, bevel: 0.35, z: z, curve: 6 }); g.translate(A[0], A[1], 0); K.add(g, 'track', 'steel');
    for (i = 0; i < 4; i++) { a = i / 4 * 2 * PI; K.bolt([A[0] + PC * Math.cos(a), A[1] + PC * Math.sin(a), z + Math.sign(z) * t / 2], [0, 0, Math.sign(z)], 6); }
  });
});
/* ===================== BRAKE HOSES: shared front hose, rear hose led inside this frame ===================== */
add('brakeHoses', 'routed', function (K, ctx, p) {
  if ((ctx.geo.hoseRear || []).length > 1) { K.G.add(BP.get('brakeHoses', 'hoses')(ctx, p)); return; }   // way points in geometry.json win
  var g = BP.get('brakeHoses', 'hoses')(ctx, p), e = (g.userData.hoseEnds || {}).rear, h = ctx.P.headTop, keep = [], d = p.dia || 5.4;
  g.children.slice().forEach(function (c) { var s = c.userData.steer; if (s === undefined) c.traverse(function (m) { if (s === undefined) s = m.userData.steer; }); if (s === true || !e) keep.push(c); });
  keep.forEach(function (c) { K.G.add(c); }); if (!e) return;
  var v3 = function (q) { return q.isVector3 ? [q.x, q.y, q.z] : q.slice(0, 3); }, a = v3(e[0]), b = v3(e[1]), w = [a, [h[0] + 4, h[1] + 104, -118], [h[0] - 46, h[1] + 66, -48], [h[0] - 50, h[1] + 24, -24], [h[0] - 42, h[1] - 14, -20], [838, 872, -34], [806, 836, -53], [762, 789, -64], [700, 754, -67], [640, 724, -66], [588, 712, -60], [545, 712, -49], [498, 706, -44], [460, 664, -47], [434, 600, -51], [420, 540, -53], [396, 514, -57], [350, 509, -60], [300, 508, -60], [250, 486, -61], [200, 452, -62], [140, 428, -63], [80, 430, -63], b];
  K.tube(w, d, 'rear', p.kind || 'rubber', { spline: true, step: 7, segs: K.n(9, 6) });
  [[a, w[1]], [b, w[w.length - 2]]].forEach(function (q) { K.lathe([[0, -4], [4.6, -4], [4.6, 7], [d / 2 + 1.2, 8], [d / 2 + 1.2, 18], [0, 19]], unit(sub(q[1], q[0])), q[0], 'fittings', 'steel', { segs: 14 }); });
  [[588, 712, -60, -1, 0, 0.1], [250, 486, -61, -0.86, -0.5, 0]].forEach(function (q) { K.lathe([[d / 2, -3], [d / 2 + 1.8, -3], [d / 2 + 1.8, 3], [d / 2, 3]], unit(q.slice(3)), q.slice(0, 3), 'fittings', 'black', { segs: 12 }); });
});

/* ===================== GRAPHICS: plain shapes on lid, battery and arm ===================== */
add('graphics', 'kit', function (K, ctx) {
  function lidBar(x0, x1, t0, t1, zone, up) { [1, -1].forEach(function (s) { if (s < 0 && x0 < 762 && x1 > 684) return; K.loft([0, 0.5, 1].map(function (i) { return [0, 0.5, 1].map(function (k) { var t = lerp(t0, t1, k), q = lidSide(lerp(x0, x1, i) + (0.5 - k) * 26, t, up); return [q[0], q[1], s * q[2]]; }); }), zone, 'plastic', { open: true, thickness: 0.8, steps: 1 }); }); }
  lidBar(655, 676, 0.3, 0.62, 'mark', 3.6); lidBar(768, 790, 0.3, 0.8, 'mark', 3.6); lidBar(797, 808, 0.3, 0.8, 'mark2', 3.6);
  var face = inset(ccw(out(ctx, 'batterySide')), 7), d = unit([0.62, 1]), P = [[0, 'mark', 16], [34, 'mark2', 8], [58, 'mark', 12]];
  P.forEach(function (q) { var p = cut(cut(face, [630 + q[0], 600], d, -1), [630 + q[0] + q[2], 600], d, 1); if (p.length > 2) K.forge(p, 69.4, 68, q[1], 'plastic', { bv: [0, 0], round: 0 }); });
  K.forge([[150, 377], [226, 398], [214, 384], [150, 366]], function (x) { return armO(x) + 0.7; }, function (x) { return armO(x) - 1; }, 'mark', 'plastic', { bv: [0, 0], round: 0 });
  K.forge([[232, 400], [300, 416], [288, 402], [222, 387]], function (x) { return armO(x) + 0.9; }, function (x) { return armO(x) - 1; }, 'mark2', 'plastic', { bv: [0, 0], round: 0 });
});
})();
