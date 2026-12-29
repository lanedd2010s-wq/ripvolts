/* E Ride Pro SR: the shapes only this bike has. Families are "eride-pro-sr:<name>".
   Same frame as the SS 3.0, so the frame-mounted parts are drawn in that bike's coordinates (SS below) and laid
   into place with one small turn and shift; the arm has its own. Everything after "SR ONLY" is in SR coordinates.
   Hidden in the photos, so a guess: cross tubes, belt drive, motor, tray, cable runs. */
(function () {
"use strict";
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, SIDES = [1, -1], ID = "eride-pro-sr:";
function lite(c) { return !!(c.light || c.lite || c.quality === "light" || window.BIKE_LIGHT); }
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
/* table [[x, y]...] rising in x -> y at x */
function tab(L, x) { if (x <= L[0][0]) return L[0][1]; for (var i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; }
function pts(c, name) { var p = (c.geo.bodyPanels || []).filter(function (q) { return q.name === name; })[0]; return p.sidePts.map(function (q) { return [q[0], q[1]]; }); }
var SS = {"points":{"rearAxle":[0,303,0],"frontAxle":[1260,313,0],"headTop":[908,938,0],"headBottom":[969,800,0],"swingPivot":[471,432,0],"motorCentre":[597,378,0],"jackshaft":[471,432,0],"driveSprocket":[471,432,62],"rearSprocket":[0,303,62],"shockTop":[562,683,-20],"shockBottom":[349,525,-20],"pegL":[448,321,-165],"pegR":[448,321,165],"pegPivotL":[455,309,-105],"pegPivotR":[455,309,105],"pegTipL":[446,334,-215],"pegTipR":[446,334,215],"kickstandPivot":[393,307,-95],"kickstandFoot":[448,20,-190],"seatNose":[558,822,0],"seatTail":[104,886,0],"barClamp":[894,1001,0],"forkUpperClamp":[929,965,0],"forkLowerClamp":[1008,788,0],"controllerCentre":[815,569,0],"batteryCentre":[687,641,0],"tailTip":[-58,925,0],"frontFenderCentre":[1195,786,0],"headlightCentre":[1003,992,0],"displayCentre":[897,1080,0],"barPadCentre":[904,1019,0],"gripTipL":[825,1071,-392],"gripTipR":[825,1071,392],"gripInnerL":[869,1071,-272],"gripInnerR":[869,1071,272],"leverTipL":[953,1062,-330],"leverTipR":[953,1062,330],"throttleHousing":[882,1072,255],"keySwitch":[838,889,0],"chargePort":[703,827,-55],"frontCaliper":[1160,288,-72],"rearCaliper":[14,398,-60],"tankHingeBolt":[808,862,-70],"subframeBoltFrontL":[616,733,-90],"subframeBoltFrontR":[616,733,90],"subframeBoltLowerL":[523,573,-90],"subframeBoltLowerR":[523,573,90],"pivotBoltL":[471,430,-96],"pivotBoltR":[471,430,96],"taillight":[289,755,0],"frontAxleBoltL":[1260,313,-96],"frontAxleBoltR":[1260,313,96]},"sizes":{"wheelbase":1260,"seatHeight":838,"seatDipPhoto":838,"barHeight":1105,"groundClearance":254,"groundClearancePhoto":266,"rakeDeg":24,"trail":70,"steerToForkOffset":30,"axleLead":37,"forkTubeDia":46,"forkStanchionDia":36,"forkSpacing":168,"forkOuterLen":410,"forkOuterBottomY":540,"forkTopY":985,"frontTireOD":625,"frontTireW":70,"rearTireOD":609,"rearTireW":76,"frontRimIn":19,"rearRimIn":18,"frontRimOuterDia":510,"frontRimInnerDia":456,"rearRimOuterDia":483,"rearRimInnerDia":428,"frontSpokes":36,"rearSpokes":36,"discFront":220,"discRear":220,"discFrontZ":-50,"discRearZ":-48,"barWidth":780,"gripDia":36,"gripLen":120,"barDia":22.2,"frameTube":62,"frameSparWidth":36,"motorDia":134,"motorW":126,"motorCapDia":66,"batteryBox":[210,300,136],"controllerBox":[40,215,144],"headlightBox":[38,40,165],"displayBox":[70,18,110],"numberPlateBox":[140,196],"frontAxleHalfLen":95,"rearAxleHalfLen":108,"seatWidth":164,"seatWidthNose":110,"seatWidthTail":90,"bodyWidthMax":200,"frontFenderWidth":124,"chainPitch":12.7,"chainLinks":114,"driveTeeth":14,"drivenTeeth":58,"headTubeLen":153,"shockLen":263,"shockCoilOD":54,"shockCoils":9,"seatLen":455,"swingarmHeight":62,"axleBlock":[40,28,8],"discBolts":6},"bodyPanels":[{"name":"frameSide","sidePts":[[928,892],[802,833],[658,769],[648,754],[603,680],[543,574],[510,524],[482,499],[457,468],[447,433],[453,412],[476,399],[493,377],[497,346],[510,310],[513,274],[520,271],[570,272],[575,279],[574,300],[560,310],[545,336],[531,382],[536,407],[561,422],[606,430],[641,422],[661,404],[673,390],[689,394],[696,416],[719,447],[729,445],[759,445],[767,467],[781,558],[801,648],[814,694],[831,700],[851,743],[881,773],[930,813],[948,836]]},{"name":"frameWindow","sidePts":[[767,727],[778,722],[770,648],[759,596],[747,578],[702,539],[602,493],[564,492],[587,533],[642,639],[693,699],[732,715]]},{"name":"frameSlotUpper","sidePts":[[640,657],[605,591],[584,586],[579,591],[603,627],[625,649]]},{"name":"frameSlotLower","sidePts":[[602,576],[587,575],[550,514],[562,513]]},{"name":"subframeSide","sidePts":[[485,758],[603,747],[625,744],[631,731],[625,721],[608,719],[489,731],[479,725],[476,712],[532,578],[537,568],[527,556],[514,566],[459,684],[444,705],[405,735],[365,765],[405,756],[440,752],[475,757]]},{"name":"seatRail","sidePts":[[105,879],[129,852],[204,819],[303,786],[363,760],[358,755],[293,779],[194,814],[139,837],[80,877]]},{"name":"battery","sidePts":[[556,484],[606,484],[706,530],[752,568],[774,596],[786,712],[799,806],[793,813],[690,795],[661,752],[634,690],[581,574]]},{"name":"motorHousing","sidePts":[[545,333],[533,379],[546,410],[576,425],[611,425],[646,406],[669,384],[672,351],[650,317],[618,299],[590,297],[565,310]]},{"name":"swingarmSide","sidePts":[[457,469],[402,480],[313,502],[301,498],[252,470],[111,392],[60,349],[39,334],[-36,317],[-40,298],[-20,281],[49,294],[200,334],[401,388],[456,403],[471,431]]},{"name":"swingarmWindowFront","sidePts":[[304,460],[396,427],[301,407],[256,376],[243,387],[241,401],[256,431]]},{"name":"swingarmWindowRear","sidePts":[[239,427],[223,387],[235,370],[145,341],[130,343],[140,362]]},{"name":"chainGuard","sidePts":[[-32,480],[100,476],[165,474],[175,458],[110,455],[-22,473]]}]};
/* frame: turn 0.68 degrees; arm: 1.14 degrees the other way about the pivot, so that the axle sits right */
var TURN = 0.0119157, SHIFT = [2.831, -0.988], PLACE = true, ARMTURN = -0.01985;
var ON_FRAME = " frame subframe skidPlate pegs kickstand motor motorCover primaryDrive battery batteryTray tankCover chargePort sidePanels tail seat taillight horn keySwitch fasteners rearFender ", ON_ARM = " swingarm linkage axleBlocks ";
function XF(p) { var c = Math.cos(TURN), s = Math.sin(TURN), o = [p[0] * c - p[1] * s + SHIFT[0], p[0] * s + p[1] * c + SHIFT[1]]; if (p.length > 2) o.push(p[2]); return o; }
function XA(p) { var a = [471, 432], b = XF(a), c = Math.cos(ARMTURN), s = Math.sin(ARMTURN), x = p[0] - a[0], y = p[1] - a[1]; return [b[0] + x * c - y * s, b[1] + x * s + y * c]; }
function put(g, slot) {
  var arm = ON_ARM.indexOf(" " + slot + " ") >= 0, o = arm ? XA([0, 0]) : XF([0, 0]); if (slot === "axleBlocks") { var q = XA([0, 303]); o = [o[0] - q[0], o[1] + 318 - q[1]]; }
  g.rotation.z = arm ? ARMTURN : TURN; g.position.set(o[0], o[1], 0);
}
function ssCtx(ctx) { /* the same tools, reading the SS 3.0 numbers */
  var c = Object.create(ctx), p = Object.assign({}, SS.points, { kickstandFoot: [440, 15, -195] }), h = new T.Vector3().fromArray(p.headBottom);
  c.geo = Object.assign({}, ctx.geo, { points: p, sizes: SS.sizes, bodyPanels: SS.bodyPanels }); c.P = p; c.S = SS.sizes; c.head = { origin: h, dir: new T.Vector3().fromArray(p.headTop).sub(h).normalize() }; return c;
}
function add(slot, name, build) {
  var k = " " + slot + " ", moved = PLACE && (ON_FRAME.indexOf(k) >= 0 || ON_ARM.indexOf(k) >= 0);
  BP.add(slot, ID + name, function (ctx, params) {
    var g = new T.Group(), h = moved ? new T.Group() : g; if (moved) { put(h, slot); g.add(h); }
    build(moved ? ssCtx(ctx) : ctx, function () { for (var i = 0; i < arguments.length; i++) if (arguments[i]) h.add(arguments[i]); }, params || {}, g);
    return g;
  });
}

/* ===================================================================== slab: a flat-faced, chamfered plate that may bend in z */
function area(P) { var a = 0; P.forEach(function (p, i) { var q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a / 2; }
function round2(P, r, n) { /* corners eased; a point's own third number wins */
  var o = [], N = P.length;
  P.forEach(function (b, i) {
    var a = P[(i + N - 1) % N], c = P[(i + 1) % N], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    var cs = ((a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1])) / (la * lc || 1), d = Math.min(b[2] === undefined ? r : b[2], la * 0.45, lc * 0.45);
    if (d < 0.3 || cs < -0.985) { o.push([b[0], b[1]]); return; }
    for (var k = 0; k <= n; k++) { var t = k / n, u = 1 - t, A = d / la, C = d / lc; o.push([u * u * lerp(b[0], a[0], A) + 2 * u * t * b[0] + t * t * lerp(b[0], c[0], C), u * u * lerp(b[1], a[1], A) + 2 * u * t * b[1] + t * t * lerp(b[1], c[1], C)]); }
  });
  return o;
}
/* extra corners where an edge crosses one of the bend lines x = c */
function cutLoop(P, C) {
  var o = []; P.forEach(function (p, i) {
    var q = P[(i + 1) % P.length], H = []; o.push(p); C.forEach(function (c) { if ((p[0] - c) * (q[0] - c) < -1e-9) H.push([c, lerp(p[1], q[1], (c - p[0]) / (q[0] - p[0]))]); });
    H.sort(function (a, b) { return Math.abs(a[0] - p[0]) - Math.abs(b[0] - p[0]); }).forEach(function (h) { h.cut = [q[0] - p[0], q[1] - p[1]]; o.push(h); });
  }); return o;
}
function inset(P, d) { /* material lies on the left of the loop */
  var N = P.length; return P.map(function (p, i) {
    var a = P[(i + N - 1) % N], c = P[(i + 1) % N], ux = p[0] - a[0], uy = p[1] - a[1], vx = c[0] - p[0], vy = c[1] - p[1], l = Math.hypot(ux, uy) || 1, m = Math.hypot(vx, vy) || 1;
    var nx = -uy / l - vy / m, ny = ux / l + vx / m, k = Math.hypot(nx, ny) || 1; nx /= k; ny /= k; var c2 = Math.max(0.55, -uy / l * nx + ux / l * ny); var x = p[0] + nx * d / c2, y = p[1] + ny * d / c2;
    if (p.cut && Math.abs(p.cut[0]) > 0.3 * Math.abs(p.cut[1])) { y += p.cut[1] * (p[0] - x) / p.cut[0]; x = p[0]; } return [x, y];
  });
}
/* flat triangles with soft normals below the crease angle */
function soup(P, deg) {
  var n = P.length / 9, F = [], M = {}, cs = Math.cos((deg || 30) * PI / 180), N = new Float32Array(P.length), i, j, k;
  function key(o) { return Math.round(P[o] * 20) + "," + Math.round(P[o + 1] * 20) + "," + Math.round(P[o + 2] * 20); }
  for (i = 0; i < n; i++) {
    var o = i * 9, a = [P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]], b = [P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]], c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(c[0], c[1], c[2]);
    F.push(l > 1e-9 ? [c[0] / l, c[1] / l, c[2] / l, l] : [0, 0, 0, 0]); for (j = 0; j < 3; j++) { k = key(o + j * 3); (M[k] = M[k] || []).push(i); }
  }
  for (i = 0; i < n; i++) for (j = 0; j < 3; j++) {
    o = i * 9 + j * 3; var f = F[i], s = [0, 0, 0]; M[key(o)].forEach(function (q) { var g = F[q]; if (g[0] * f[0] + g[1] * f[1] + g[2] * f[2] >= cs) { s[0] += g[0] * g[3]; s[1] += g[1] * g[3]; s[2] += g[2] * g[3]; } });
    l = Math.hypot(s[0], s[1], s[2]) || 1; N[o] = s[0] / l; N[o + 1] = s[1] / l; N[o + 2] = s[2] / l;
  }
  var g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); return g;
}
/* o: in, out (number or f(x, y), positive = away from the bike), side, holes, r corner easing, bevel, bevelIn, cuts = x of the bend lines */
function slab(ctx, outline, o) {
  var L = lite(ctx), side = o.side || 1, bo = o.bevel === undefined ? 1 : o.bevel, bi = o.bevelIn === undefined ? Math.min(bo, 1) : o.bevelIn, n = L ? 2 : 4, C = o.cuts || [];
  var zo = typeof o.out === "function" ? o.out : function () { return o.out; }, zi = typeof o.in === "function" ? o.in : function () { return o.in; };
  function prep(P, cw) { var q = round2(P, o.r === undefined ? (P.length > 18 ? 0 : 3) : o.r, n); if ((area(q) < 0) !== cw) q.reverse(); return cutLoop(q, C); }
  var loops = [prep(outline, false)].concat((o.holes || []).map(function (h) { return prep(Array.isArray(h) ? h : circle(h.at[0], h.at[1], h.r, L ? 12 : 24), true); })), S = [];
  function put(a, b, c) { if (side < 0) { var t = b; b = c; c = t; } [a, b, c].forEach(function (p) { S.push(p[0], p[1], p[2] * side); }); }
  function strip(A, B) { for (var i = 0; i < A.length; i++) { var j = (i + 1) % A.length; put(A[i], A[j], B[j]); put(A[i], B[j], B[i]); } }
  function lift(P, f, d) { return P.map(function (p) { return [p[0], p[1], f(p[0], p[1]) + d]; }); }
  function face(ls, f, up) {
    var V = function (l) { return l.map(function (p) { return new T.Vector2(p[0], p[1]); }); }, F = T.ShapeUtils.triangulateShape(V(ls[0]), ls.slice(1).map(V)), Q = [];
    ls.forEach(function (l) { l.forEach(function (p) { Q.push(p); }); });
    C.forEach(function (c) { /* fold the triangles along the bend line */
      var nf = [], M = {}; function on(a, b) { var k = Math.min(a, b) + "_" + Math.max(a, b); if (M[k] === undefined) { M[k] = Q.length; Q.push([c, lerp(Q[a][1], Q[b][1], (c - Q[a][0]) / (Q[b][0] - Q[a][0]))]); } return M[k]; }
      F.forEach(function (t) {
        var g = t.map(function (v) { var d = Q[v][0] - c; return Math.abs(d) < 1e-6 ? 0 : d < 0 ? -1 : 1; }); if (g.indexOf(1) < 0 || g.indexOf(-1) < 0) { nf.push(t); return; }
        [-1, 1].forEach(function (sd) { var R = []; for (var i = 0; i < 3; i++) { var j = (i + 1) % 3; if (g[i] * sd >= 0) R.push(t[i]); if (g[i] * g[j] < 0) R.push(on(t[i], t[j])); } for (i = 1; i + 1 < R.length; i++) nf.push([R[0], R[i], R[i + 1]]); });
      }); F = nf;
    });
    var W = Q.map(function (p) { return [p[0], p[1], f(p[0], p[1])]; }); F.forEach(function (t) { var a = W[t[0]], b = W[t[1]], c = W[t[2]], pos = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0; if (pos === up) put(a, b, c); else put(a, c, b); });
  }
  var top = loops.map(function (l) { return bo ? inset(l, bo) : l; }), bot = loops.map(function (l) { return bi ? inset(l, bi) : l; });
  loops.forEach(function (l, i) {
    strip(lift(l, zi, bi), lift(l, zo, -bo)); if (bo) strip(lift(l, zo, -bo), top[i].map(function (p) { return [p[0], p[1], zo(p[0], p[1])]; })); if (bi) strip(bot[i].map(function (p) { return [p[0], p[1], zi(p[0], p[1])]; }), lift(l, zi, bi));
  });
  face(top, zo, true); face(bot, zi, false);
  return ctx.mesh(soup(S, o.crease || 30), o.zone, o.kind || "powder");
}
function slab2(ctx, outline, o) { return SIDES.map(function (s) { return slab(ctx, outline, Object.assign({}, o, { side: s })); }); }
function circle(x, y, r, n) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * 2 * PI; o.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return o; }
function hull(P) {
  P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  function half(Q) { var o = []; Q.forEach(function (p) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 1e-9) o.pop(); o.push(p); }); o.pop(); return o; }
  return half(P).concat(half(P.reverse()));
}
/* outline hugging round eyes [[x, y, r]...] */
function link(E, n) { var c = []; E.forEach(function (e) { c = c.concat(circle(e[0], e[1], e[2], n || 24)); }); return hull(c); }
function rod(ctx, x, y, z0, z1, d, o) { return ctx.cyl([x, y, z0], [x, y, z1], d, o); }
function ring(ctx, x, y, z0, z1, ri, ro, o) { return ctx.lathe([[ri, 0], [ro - 0.8, 0], [ro, 0.8], [ro, z1 - z0 - 0.8], [ro - 0.8, z1 - z0], [ri, z1 - z0]], Object.assign({ axis: "z", at: [x, y, z0], closed: true }, o || {})); }
/* rippled weld bead laid on a face */
function bead(ctx, a, b, zone, d) {
  if (lite(ctx)) return null; var l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), n = Math.max(2, Math.round(l / 3)), P = [], i; d = d || 6;
  for (i = 0; i <= n; i++) P.push([lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), lerp(a[2], b[2], i / n)]);
  return ctx.tube(P, function (t) { return d * (0.86 + 0.14 * Math.cos(t * n * PI)); }, { zone: zone, segs: 6, bend: 0.1 });
}
/* fork axes: point at f ahead of the steerer, h up it from the lower bearing, z across */
function onFork(ctx) {
  var F = window.BikeFront.frameOf(ctx.geo), H = F.H0, u = F.u, f = F.f;
  return { F: F, u: [u.x, u.y, 0], f: [f.x, f.y, 0], p: function (a, h, z) { return [H.x + f.x * a + u.x * h, H.y + f.y * a + u.y * h, z || 0]; } };
}

/* ===================================================================== shared positions */
var ARMZ = 74, CAPX = -4.6, PV = [471, 432], MOT = [597, 378], SHZ = -20;
var CROSS = { shock: [609, 697, 22, 72], low: [600, 467, 22, 72], nose: [747, 470, 22, 72], front: [808, 712, 24, 72], foot: [557, 290, 24, 72] };
function frameOut(x) { return tab([[790, 94], [845, 84], [890, 60], [922, 38], [950, 29]], x); }
function frameIn(x) { return x < 512 ? tab([[498, 84.6], [512, 70]], x) : tab([[790, 70], [845, 61], [890, 40], [922, 18], [950, 10]], x); }

/* the long seat body: seat, one-piece cover, tail and side arm change together */
var LONG = {
  cover: [[486, 765.5], [623, 756], [660, 776], [690, 792], [735, 813], [742, 820], [831, 850], [876, 871], [886, 873], [855, 880], [800, 894.5], [762, 899], [713.6, 867.5], [600, 818]],
  arm: [[39.5, 865.6], [180, 835], [278, 810], [400, 775], [609, 746.8], [624, 744], [630, 734], [624, 722], [608, 718], [496, 718], [479.5, 700], [532, 580], [536, 570], [527, 559], [516, 563], [439, 676], [383, 727.5], [278.4, 771.7], [56, 832.4], [38.3, 848.6]],
  tail: [[-216, 899.6], [-156, 902.9], [-11, 893], [60, 880]]
};
function isLong(ctx) { var q = ctx.paramsOf ? ctx.paramsOf("seat") : null; return !!(q && q.long); }

/* ===================================================================== FRAME */
add("frame", "window", function (ctx, add) {
  var Z = { zone: "frame" }, hb = ctx.P.headBottom, ht = ctx.P.headTop, len = Math.hypot(ht[0] - hb[0], ht[1] - hb[1]);
  add(ctx.lathe([[21, 0], [28, 0], [29.5, 1.5], [29.5, 15], [27, 19], [27, len - 19], [29.5, len - 15], [29.5, len - 1.5], [28, len], [21, len]], { axis: ctx.head.dir, at: hb, closed: true, zone: "frame" }));
  [[-1, 8], [len - 7, 8]].forEach(function (q) { var p = ctx.head.origin.clone().addScaledVector(ctx.head.dir, q[0]); add(ctx.lathe([[13, 0], [22, 0], [22, q[1]], [13, q[1]]], { axis: ctx.head.dir, at: p, closed: true, zone: "bare", kind: "steel" })); });
  var win = pts(ctx, "frameWindow"), up = pts(ctx, "frameSlotUpper"), lo = pts(ctx, "frameSlotLower"), side = pts(ctx, "frameSide");
  slab2(ctx, side, { in: frameIn, out: frameOut, holes: [win, up, lo], r: 9, bevel: 6, bevelIn: 1.5, cuts: [498, 512, 790, 845, 890, 922], zone: "frame", crease: 26 }).forEach(function (m) { add(m); });
  SIDES.forEach(function (s) {
    function w(a, b, d) { add(bead(ctx, [a[0], a[1], s * (frameOut(a[0]) - 0.6)], [b[0], b[1], s * (frameOut(b[0]) - 0.6)], "frame", d)); }
    /* joints between the beams */
    w([653, 758], [688, 704]); w([783, 726], [822, 700]); w([838, 846], [852, 752]); w([538, 562], [566, 502]); w([743, 575], [775, 556]); w([514, 384], [530, 390]);
    /* ears for the subframe */
    add(slab(ctx, link([[616, 733, 12], [650, 728, 15]]), { side: s, in: 70, out: 75.5, holes: [{ at: [616, 733], r: 5 }], zone: "frame" }), slab(ctx, link([[523, 573, 11], [554, 566, 14]]), { side: s, in: 70, out: 75.5, holes: [{ at: [523, 573], r: 5 }], zone: "frame" }));
    /* pivot boss, sunk into the plate */
    add(ring(ctx, PV[0], PV[1], s > 0 ? 84 : -95.5, s > 0 ? 95.5 : -84, 9, 21, Z));
    add(ring(ctx, 557, 288, s > 0 ? 71 : -95, s > 0 ? 95 : -71, 5, 12, Z));
    /* arms that hold the top of the shock */
    var zc = SHZ + s * 17.5; add(slab(ctx, link([[609, 697, 15], [ctx.P.shockTop[0], ctx.P.shockTop[1], 13]]), { in: zc - 3, out: zc + 3, holes: [{ at: [609, 697], r: 11 }, { at: [ctx.P.shockTop[0], ctx.P.shockTop[1]], r: 5.2 }], zone: "frame" }));
  });
  Object.keys(CROSS).forEach(function (k) { var c = CROSS[k]; add(rod(ctx, c[0], c[1], -c[3], c[3], c[2], Z)); if (!lite(ctx)) SIDES.forEach(function (s) { add(ctx.weld([c[0], c[1], s * 70], [0, 0, s], c[2], { r: 2.2, zone: "frame" })); }); });
  /* closing sheets behind the head: a narrow one on top that carries the lock, a full one underneath */
  function sheet(L, t) { add(ctx.loft(L.map(function (p) { return [[p[0], p[1], -p[2]], [p[0], p[1], 0], [p[0], p[1], p[2]]]; }), { open: true, thickness: t, steps: 1, zone: "frame" })); }
  sheet([[822, 838, 30], [862, 858, 30], [902, 877, 26]], 4); sheet([[848, 746, 61], [880, 777, 45], [928, 816, 15]], 4);
  SIDES.forEach(function (s) { add(ctx.box([8, 6, 38], { at: [826, 836, s * 47], rot: [0, 0, 0.45], r: 1, zone: "frame" }), ctx.box([8, 6, 14], { at: [892, 870, s * 33], rot: [0, 0, 0.45], r: 1, zone: "frame" })); });
});

/* ===================================================================== SUBFRAME */
add("subframe", "wye", function (ctx, add) {
  if (isLong(ctx)) {
    slab2(ctx, LONG.arm, { in: function (x) { return tab([[40, 32], [278, 46], [448, 76]], x); }, out: function (x) { return tab([[40, 48], [278, 62], [448, 94]], x); }, r: 7, bevel: 3.5, cuts: [278, 448], holes: [{ at: [616, 733], r: 4.6 }, { at: [523, 572], r: 4.6 }], zone: "subframe" }).forEach(function (m) { add(m); });
    [[452, 727, 78, 17], [300, 783, 50, 14], [110, 836, 38, 14]].forEach(function (c) { add(rod(ctx, c[0], c[1], -c[2], c[2], c[3], { zone: "subframe" })); });
    SIDES.forEach(function (s) { [[380, 769, 60], [250, 807, 50], [120, 842, 42]].forEach(function (p) { add(ctx.box([24, 5, 12], { at: [p[0], p[1] + 7, s * p[2]], rot: [0, 0, -0.27], r: 1.5, zone: "pads", kind: "rubber" })); }); });
    return;
  }
  var zi = function (x) { return tab([[365, 38], [448, 76]], x); }, zo = function (x) { return tab([[365, 54], [448, 94]], x); };
  slab2(ctx, pts(ctx, "subframeSide"), { in: zi, out: zo, r: 7, bevel: 3.5, cuts: [448], holes: [{ at: [616, 733], r: 4.6 }, { at: [523, 572], r: 4.6 }], zone: "subframe" }).forEach(function (m) { add(m); });
  slab2(ctx, pts(ctx, "seatRail"), { in: 38, out: 52, r: 3, bevel: 2, zone: "subframe" }).forEach(function (m) { add(m); });
  [[452, 727, 78, 17], [300, 779, 40, 14], [140, 839, 40, 14]].forEach(function (c) { add(rod(ctx, c[0], c[1], -c[2], c[2], c[3], { zone: "subframe" })); });
  SIDES.forEach(function (s) {
    add(ctx.bolt([365, 761.5, s * 53], [0, 0, s], 6, { head: "button", zone: "bolts" }));
    [[400, 752], [250, 800], [150, 836]].forEach(function (p) { add(ctx.box([24, 5, 12], { at: [p[0], p[1] + (p[0] > 390 ? 0 : 1), s * (p[0] > 390 ? 50 : 44)], rot: [0, 0, -0.33], r: 1.5, zone: "pads", kind: "rubber" })); });
  });
});

/* ===================================================================== SWINGARM */
function armOut(x) { return tab([[384, 102], [436, 83.4]], x); }
function armIn(x) { return tab([[384, 76], [436, ARMZ]], x); }
add("swingarm", "boomerang", function (ctx, add) {
  var O = pts(ctx, "swingarmSide"), Q = [], L = lite(ctx);
  O.forEach(function (p) { /* open fork at the axle, round eye at the pivot */
    if (p[0] === -36) Q.push([-36, 318], [-37, 311, 1], [17, 311, 5], [23, 303], [17, 295, 5], [-37, 295, 1]); else if (p[0] === -40) Q.push([-36, 287]);
    else if (p[0] === 471) Q.push([474, 410, 12], [494, 424, 10], [494, 442, 10], [476, 456, 12]); else Q.push(p);
  });
  slab2(ctx, Q, { in: armIn, out: armOut, r: 8, bevel: 5, bevelIn: 2, cuts: [384, 436], zone: "arm", crease: 26, holes: [pts(ctx, "swingarmWindowFront"), pts(ctx, "swingarmWindowRear"), { at: PV, r: 13 }] }).forEach(function (m) { add(m); });
  add(rod(ctx, 322, 477, -78, 78, 26, { zone: "arm" }), ctx.box([30, 18, 152], { at: [350, 479, 0], rot: [0, 0, -0.24], r: 4, zone: "arm" }));
  SIDES.forEach(function (s) {
    add(ring(ctx, PV[0], PV[1], s > 0 ? ARMZ - 0.4 : -84.3, s > 0 ? 84.3 : 0.4 - ARMZ, 13, 20, { zone: "arm" }));
    if (!L) add(ctx.weld([322, 477, s * 76], [0, 0, s], 26, { r: 2.2, zone: "arm" }));
    add(bead(ctx, [296, 494, s * 101.4], [304, 462, s * 101.4], "arm"), bead(ctx, [114, 392, s * 101.4], [131, 344, s * 101.4], "arm"), bead(ctx, [402, 477, s * armOut(402)], [400, 428, s * armOut(400)], "arm"));
  });
  /* chain slider under the top run */
  add(slab(ctx, [[372, 440], [424, 444.5], [432, 437], [424, 430], [372, 427]], { in: 54, out: 74, r: 3, bevel: 1.5, zone: "slider", kind: "plastic" }));
});

/* ===================================================================== SHOCK, and the black plate that carries it */
add("shock", "reservoir", function (ctx, add, o) {
  var r0 = o.resFrom || 82, rl = (o.resLen || 126);
  var a = ctx.P.shockBottom, b = ctx.P.shockTop, d = [b[0] - a[0], b[1] - a[1], 0], l = Math.hypot(d[0], d[1]), L = lite(ctx), z = SHZ; d = [d[0] / l, d[1] / l, 0]; var n = [-d[1], d[0], 0];
  function p(t, o, w) { return [a[0] + d[0] * t + n[0] * (o || 0), a[1] + d[1] * t + n[1] * (o || 0), z + (w || 0)]; }
  function lat(prof, t, zone, kind, o) { return ctx.lathe(prof, { axis: d, at: p(t, o), zone: zone, kind: kind }); }
  [[0, 13], [l, 13]].forEach(function (e) { var q = p(e[0]); add(ring(ctx, q[0], q[1], z - 14, z + 14, 6, e[1], { zone: "body", kind: "alloy" }), ring(ctx, q[0], q[1], z - 14.4, z + 14.4, 5, 7.2, { zone: "bare", kind: "steel" })); });
  add(lat([[0, 0], [11, 0], [11, 12], [16, 16], [16, 24], [27, 25], [28.5, 27], [28.5, 31], [21, 32], [21, 38], [0, 38]], 9, "collar", "alloy"));     /* lower eye and spring cup */
  add(lat([[0, 0], [8, 0], [8, 80], [0, 80]], 40, "shaft", "steel"), lat([[0, 0], [14, 0], [16, 4], [14, 8], [16, 12], [13, 18], [0, 18]], 48, "bump", "rubber"));
  add(lat([[0, 0], [16, 0], [18.4, 2], [18.4, 124], [0, 124]], 92, "body", "alloy"));
  add(lat([[18.4, 0], [28.5, 0], [28.5, 5], [26, 7], [26, 9], [28.5, 11], [28.5, 17], [18.4, 17]], 210, "collar", "alloy"));                         /* preload rings */
  add(lat([[0, 0], [19, 0], [21, 2], [21, 14], [17, 20], [11, 24], [11, 34], [0, 34]], 222, "body", "alloy"));
  /* spring: 9 coils, 54 across */
  var N = 9, R = 22.8, w = 8.2, y0 = 45, y1 = 206, S = [], st = N * (L ? 11 : 18), u = [n[0], n[1], 0];
  for (var i = 0; i <= st; i++) { var t = i / st, k = clamp(t * N, 0, N), e = k < 1 ? k * k * 0.5 * 0.7 : k > N - 1 ? (N - 1.3) + 0.0 + (1 - Math.pow(N - k, 2)) * 0.35 : 0.35 + (k - 1) * (N - 1.65) / (N - 2), h = lerp(y0, y1, clamp(e / (N - 0.95), 0, 1)), c = Math.cos(k * 2 * PI) * R, s = Math.sin(k * 2 * PI) * R, q = p(h); S.push([q[0] + u[0] * c, q[1] + u[1] * c, q[2] + s]); }
  add(ctx.tube(S, w, { zone: "spring", segs: 9, spline: true, step: L ? 11 : 1 }));
  /* reservoir: above and behind, on a bridge from the head */
  add(lat([[0, 0], [12, 0], [19, 3], [21, 7], [21, 9], [20, 11], [20, 14], [21, 16], [21, rl - 4], [19, rl], [0, rl]], r0, "reservoir", "alloy", 52));
  add(lat([[21.6, 0], [22.4, 0.8], [22.4, 15], [21.6, 16], [21, 16], [21, 0]], r0 + rl - 26, "body", "alloy", 52));
  add(ctx.loft([[218, 8, 20], [210, 24, 17], [198, 38, 17]].map(function (q) { var c = p(q[0], q[1]); return [[d[0] * 9, d[1] * 9, q[2]], [-d[0] * 9, -d[1] * 9, q[2]], [-d[0] * 9, -d[1] * 9, -q[2]], [d[0] * 9, d[1] * 9, -q[2]]].map(function (v) { return [c[0] + v[0], c[1] + v[1], c[2] + v[2] * 0.7]; }); }), { steps: 2, zone: "body", kind: "alloy", crease: 40 }));
  /* red knob at the bottom, small blue one at the top */
  add(ctx.cyl(p(18, -8), p(18, -21), 13, { zone: "rebound", kind: "alloy" }), ctx.cyl(p(214, 50, -21), p(214, 50, -21).map(function (v, j) { return v + d[j] * 8; }), 10, { zone: "body", kind: "alloy" }));
  add(ctx.lathe([[0, 0], [6.5, 0], [6.5, 6], [5.6, 7], [0, 7]], { axis: d, at: p(207, 52), zone: "adjuster", kind: "alloy" }));
});
add("linkage", "saddle", function (ctx, add) {
  var b = ctx.P.shockBottom, Z = { zone: "link" };
  /* saddle across both arms, lying on their top edge */
  add(ctx.loft([[305, 500.4], [314, 502.6], [352, 493.2], [394, 482.8]].map(function (p) { return [[p[0], p[1] + 5, -79], [p[0], p[1] + 5, -34], [p[0], p[1] + 5, 34], [p[0], p[1] + 5, 79]]; }), { open: true, thickness: 5, steps: 1, zone: "link" }));
  SIDES.forEach(function (s) {
    var zc = SHZ + s * 18.6;
    add(slab(ctx, [[307, 502], [338, 536], [350, 541], [362, 534], [392, 508], [392, 484], [314, 503]], { in: zc - 3.5, out: zc + 3.5, r: 9, bevel: 1, zone: "link", holes: [{ at: [b[0], b[1]], r: 5.4 }] }));
    [[330, 503], [372, 492]].forEach(function (p) { add(ctx.bolt([p[0], p[1], s * 62], [0.24, 0.97, 0], 8, { washer: true, zone: "bolts" })); });
  });
  add(ctx.bolt([b[0], b[1], SHZ + 22.1], [0, 0, 1], 10, { washer: true, zone: "bolts" }), ctx.bolt([b[0], b[1], SHZ - 22.1], [0, 0, -1], 10, { nut: true, zone: "bolts" }), rod(ctx, b[0], b[1], SHZ - 22, SHZ + 22, 9.8, { zone: "bolts", kind: "steel" }));
});

/* ===================================================================== BELLY GUARD */
/* ===================================================================== PEGS, STAND, CHAIN GUARD, AXLE BLOCKS, BOLTS */
add("pegs", "saw", function (ctx, add, p) {
  SIDES.forEach(function (s) {
    var P = ctx.P.pegPivotR, T1 = ctx.P.pegTipR, x = P[0], y = P[1], dy = (T1[1] - y - 14) / (T1[2] - 125), B = { zone: "body" }, M = { zone: "mount" };
    /* bracket on the outside of the frame leg */
    add(slab(ctx, link([[545, 300, 13], [516, 352, 13], [x, y, 17]]), { side: s, in: 94.4, out: 99.4, r: 0, zone: "mount", holes: [{ at: [545, 300], r: 4 }, { at: [516, 352], r: 4 }, [[486, 306], [518, 302], [506, 334], [488, 318]]] }));
    [[545, 300], [516, 352]].forEach(function (q) { add(ctx.bolt([q[0], q[1], s * 99.4], [0, 0, s], 8, { washer: true, zone: "bare" })); });
    [-15, 15].forEach(function (e) { add(ctx.plate([[99, y - 13], [112, y - 11], [119, y], [112, y + 10], [99, y + 12]].map(function (q) { return [q[0] * s, q[1]]; }), 5, { rot: [0, -PI / 2, 0], at: [x + e, 0, 0], zone: "mount" })); });
    add(ctx.cyl([x - 21, y, s * 111], [x + 21, y, s * 111], 8, { zone: "bare", kind: "steel" }), ctx.cyl([x - 12, y, s * 111], [x + 12, y, s * 111], 15, B));
    /* tread: two toothed rails, a rounded toothed end and three webs, rising a little outwards */
    function Y(z) { return y + 7 + (z - 118) * dy; }
    function rail(xx) {
      var o = [[118, Y(118) - 8], [204, Y(204) - 8], [204, Y(204) + 3]], n = 8; for (var i = n; i > 0; i--) { var z1 = 118 + 86 * i / n, z0 = 118 + 86 * (i - 1) / n; o.push([z1 - 1, Y(z1) + 8], [lerp(z0, z1, 0.5), Y(z0) + 8], [lerp(z0, z1, 0.35), Y(z0) + 2.5], [z0 + 0.5, Y(z0) + 2.5]); }
      add(ctx.plate(o.map(function (q) { return [q[0] * s, q[1]]; }), 5, { rot: [0, -PI / 2, 0], at: [xx, 0, 0], zone: "body", bevel: 0.5 }));
    }
    if (p.plat) { /* wide platform with windows and steel studs */
      var h = p.plat > 1 ? 9 : 11, X0 = x - 33, X1 = x + 25, win = [], st = [], M4 = new T.Matrix4().makeRotationX(-s * Math.atan(dy)), G = new T.Group(); G.matrixAutoUpdate = true;
      for (var a = 0; a < 2; a++) for (var c = 0; c < 3; c++) win.push([[X0 + 7 + a * 25.5, 127 + c * 26], [X0 + 25.5 + a * 25.5, 127 + c * 26], [X0 + 25.5 + a * 25.5, 147 + c * 26], [X0 + 7 + a * 25.5, 147 + c * 26]]);
      var pl = slab(ctx, [[X0 + 5, 119], [X1 - 5, 119], [X1, 132], [X1, 200], [X1 - 12, 213], [X0 + 12, 213], [X0, 200], [X0, 132]], { in: -h / 2, out: h / 2, r: 6, bevel: 1.2, holes: win.map(function (w) { return w; }), zone: "body" });
      G.add(pl); for (a = 0; a < 5; a++) [X0 + 3.6, X1 - 3.6].forEach(function (q) { st.push([q, 134 + a * 16]); }); [[x - 4, 124], [x - 4, 150], [x - 4, 176], [x - 12, 209], [x + 4, 209]].forEach(function (q) { st.push(q); });
      st.forEach(function (q) { G.add(ctx.lathe([[0, h / 2 - 1], [2.6, h / 2 - 1], [2.6, h / 2 + 4], [1.8, h / 2 + 5], [0, h / 2 + 5]], { axis: "z", at: [q[0], q[1], 0], zone: "pins", kind: "steel", segs: 8 })); });
      /* drawn flat in x and "out"; laid down so that its face looks up */
      G.matrixAutoUpdate = false; G.matrix.makeBasis(new T.Vector3(1, 0, 0), new T.Vector3(0, dy, s), new T.Vector3(0, 1, -s * dy)).setPosition(0, y + 9 - 118 * dy, 0);
      add(G, ctx.box([20, 10, 16], { at: [x, y + 3, s * 118], r: 2, zone: "body" }));
      return;
    }
    rail(x - 27); rail(x + 18);
    add(ctx.tube([[x - 27, Y(203) - 2, s * 203], [x - 25, Y(212) - 2, s * 213], [x - 4.5, Y(215) - 2, s * 218], [x + 16, Y(212) - 2, s * 213], [x + 18, Y(203) - 2, s * 203]], 1, { rect: [11, 5, 1], up: [0, 1, 0], bend: 9, zone: "body" }));
    [120.5, 148, 176].forEach(function (z) { add(ctx.box([46, 9, 5], { at: [x - 4.5, Y(z) - 3, s * z], r: 1, zone: "body" })); });
    add(ctx.box([20, 10, 14], { at: [x, y + 2, s * 116], r: 2, zone: "body" }), ctx.box([5, 8, 92], { at: [x - 4.5, Y(165) - 3.5, s * 165], rot: [-s * Math.atan(dy), 0, 0], r: 1, zone: "body" }));
  });
});
add("kickstand", "long", function (ctx, add) {
  var k = ctx.P.kickstandPivot, f = ctx.P.kickstandFoot, Z = { zone: "stand" }, g0 = f[1] - 20;
  add(slab(ctx, link([[540, 292, 14], [470, 296, 12], [k[0], k[1], 14]]), { side: -1, in: 63.5, out: 69.4, r: 0, zone: "stand", holes: [{ at: [k[0], k[1]], r: 5 }] }));
  SIDES.forEach(function (s) { add(slab(ctx, link([[k[0], k[1], 13], [k[0] + 5, k[1] - 30, 9]]), { side: -1, in: s > 0 ? 58 : 69.8, out: s > 0 ? 63 : 74.8, r: 0, zone: "stand" })); });
  add(rod(ctx, k[0], k[1], -57, -76, 10, { zone: "bare", kind: "steel" }), ctx.bolt([k[0], k[1], -75.4], [0, 0, -1], 10, { washer: true, zone: "bare" }));
  var a = [k[0] + 5, k[1] - 28, -67], b = [k[0] + 14, k[1] - 74, -80];
  add(ctx.tube([a, b, [f[0], g0 + 25, f[2]]], 19, { bend: 50, zone: "stand" }), ctx.box([54, 7, 34], { at: [f[0] + 4, g0 + 3.8, f[2] - 3], r: 3, zone: "stand" }), ctx.cyl([f[0], g0 + 7, f[2]], [f[0] - 1, g0 + 22, f[2] + 6], [25, 19], Z));
  /* spring on the inner side */
  var p = [k[0] + 34, k[1] + 4, -54], q = [k[0] + 21, k[1] - 100, -76], S = [], n = lite(ctx) ? 72 : 132, i;
  for (i = 0; i <= n; i++) { var t = i / n, e = t * 12 * 2 * PI, h = 0.1 + 0.8 * t; S.push([lerp(p[0], q[0], h) + Math.cos(e) * 5, lerp(p[1], q[1], h), lerp(p[2], q[2], h) + Math.sin(e) * 5]); }
  add(ctx.tube(S, 2, { zone: "bare", kind: "steel", segs: 5, spline: true, step: 1 }), ctx.cyl(p, S[0], 2, { zone: "bare", kind: "steel" }), ctx.cyl(q, S[n], 2, { zone: "bare", kind: "steel" }));
  add(rod(ctx, p[0], p[1], -50, -66, 6, { zone: "bare", kind: "steel" }), ctx.cyl(q, [k[0] + 19, k[1] - 100, -87], 6, { zone: "bare", kind: "steel" }));
});
add("axleBlocks", "square", function (ctx, add) {
  SIDES.forEach(function (s) {
    add(slab(ctx, [[-19, 317.5], [19, 316], [19, 289], [-19, 290]], { side: s, in: 102.2, out: 105.2, r: 2, bevel: 0.7, zone: "block", kind: "alloy", holes: [{ at: [0, 303], r: 6.3 }] }));
    add(slab(ctx, [[-17, 310.6], [16, 310.6], [16, 295.4], [-17, 295.4]], { side: s, in: 78, out: 102.2, r: 1, bevel: 0.6, zone: "block", kind: "alloy", holes: [{ at: [0, 303], r: 6.3 }] }));
    /* cap across the open end, with the adjuster screw */
    add(ctx.box([5, 34, 20], { at: [-41 + CAPX, 303, s * 89], r: 1.5, zone: "block", kind: "alloy" }), ctx.cyl([-44 + CAPX, 303, s * 89], [-17, 303, s * 89], 7, { zone: "bare", kind: "steel" }), ctx.bolt([-43.5 + CAPX, 303, s * 89], [-1, 0, 0], 8, { nut: true, zone: "bare" }));
  });
});
add("fasteners", "set", function (ctx, add, p) {
  SIDES.forEach(function (s) {
    add(p.pivot ? ctx.bolt([PV[0], PV[1], s * 95.5], [0, 0, s], 19, { head: "socket", washer: true, zone: "pivot" }) : ctx.bolt([PV[0], PV[1], s * 95.5], [0, 0, s], 17, { head: s > 0 ? "flange" : "hex", washer: true, zone: "pivot" }));
    [[557, 288, 95, 10], [657, 432, 94, 8], [690, 441, 94, 8], [575, 463, 94, 8], [745, 470, 94, 8]].forEach(function (b) { add(ctx.bolt([b[0], b[1], s * b[2]], [0, 0, s], b[3], { head: "socket", washer: true, zone: "bolts" })); });
    add(ctx.bolt([616, 733, s * 94], [0, 0, s], 8, { washer: true, zone: "bolts" }), ctx.bolt([523, 572, s * 94], [0, 0, s], 8, { washer: true, zone: "bolts" }));
    add(ctx.bolt([ctx.P.shockTop[0], ctx.P.shockTop[1], SHZ + s * 20.6], [0, 0, s], 10, { washer: true, zone: "bolts" }));
    add(ctx.bolt([800, 540 + 128, s * 94], [0, 0, s], 6, { head: "button", zone: "bolts" }));
  });
  add(rod(ctx, ctx.P.shockTop[0], ctx.P.shockTop[1], SHZ - 21, SHZ + 21, 9.8, { zone: "bolts", kind: "steel" }));
});

/* ===================================================================== WHEEL HUBS: castle blocks on the spoke flanges */
["front", "rear"].forEach(function (e) {
  add(e + "Hub", "castle", function (ctx, add, p) {
    var base = BP.get(e + "Hub", "hub")(ctx, p), h = base.userData.hub, a = ctx.P[e + "Axle"], M = [], n = 9, v = new T.Vector3(); add(base); if (!h) return;
    [h.zd, h.zo].forEach(function (z, k) { for (var i = 0; i < n; i++) { var t = (i + k * 0.5) / n * 2 * PI, r = h.fl.r + 2.2; M.push(ctx.matrix(v.set(a[0] + Math.cos(t) * r, a[1] + Math.sin(t) * r, a[2] + z).toArray(), [Math.cos(t), Math.sin(t), 0], 1, [0, 0, 1])); } });
    add(ctx.instances(ctx.geoOf.box([11, 15, 12], 1.6), M, { zone: "hub", kind: "powder" }));
  });
});
/* rear hose: over the battery under the lid, then down behind the frame leg */
add("brakeHoses", "underLid", function (ctx, add, p, g) {
  var c = Object.create(ctx), geo = Object.assign({}, ctx.geo);
  geo.frameTubes = [{ name: "run", dia: 2, pts: [[902, 893, -46], [862, 853, -54], [812, 829, -58], [704, 806, -71], [640, 772, -71], [592, 700, -72], [552, 624, -73], [512, 548, -73], [478, 516, -73]].map(XF) }]; c.geo = geo;
  var h = BP.get("brakeHoses", "hoses")(c, p); add(h); Object.assign(g.userData, h.userData);
});

/* ===================================================================== FRONT END */
add("forkGuards", "halfRound", function (ctx, add) {
  var K = onFork(ctx), F = K.F, y0 = F.axle.y + 26, y1 = F.outerBottom + 21, L = lite(ctx);
  SIDES.forEach(function (s) {
    var n = L ? 9 : 14, S = [[0, 0.62, 26.5], [0.05, 0.9, 27.5], [0.16, 1, 28.6], [0.5, 1, 29.4], [0.84, 1, 29], [0.95, 0.9, 28.6], [1, 0.66, 28.4]].map(function (q) {
      var R = [], h = lerp(y0, y1, q[0]); for (var i = 0; i <= n; i++) { var a = lerp(s === F.disc ? -42 : -72, 104, 0.5 + (i / n - 0.5) * q[1]) * PI / 180; R.push(K.p(F.off + Math.cos(a) * q[2], h, s * (F.half + Math.sin(a) * q[2]))); } return R; });
    add(ctx.loft(S, { open: true, thickness: 2.4, steps: 3, zone: "guard", kind: "plastic", side: 1 }));
    [[0.1, 30], [0.1, 78], [0.24, 78]].forEach(function (q) { var a = q[1] * PI / 180, h = lerp(y0, y1, q[0]), d = [K.f[0] * Math.cos(a), K.f[1] * Math.cos(a), s * Math.sin(a)]; add(ctx.bolt(K.p(F.off + Math.cos(a) * 28.6, h, s * (F.half + Math.sin(a) * 28.6)), d, 5, { head: "button", zone: "bolts" })); add(ctx.cyl(K.p(F.off + Math.cos(a) * 17, h, s * (F.half + Math.sin(a) * 17)), K.p(F.off + Math.cos(a) * 27, h, s * (F.half + Math.sin(a) * 27)), 9, { zone: "guard" })); });
  });
});
add("tripleClamps", "tall", function (ctx, add, p) {
  var K = onFork(ctx), F = K.F, y1 = F.lowTop - F.lowH + 1, y0 = y1 - 38; add(BP.get("tripleClamps", "cast")(ctx, p));
  SIDES.forEach(function (s) {
    add(ctx.lathe([[F.R + 0.1, 0], [F.R + 5.5, 0], [F.R + 7.5, 2], [F.R + 7.5, y1 - y0], [F.R + 0.1, y1 - y0]], { axis: K.u, at: K.p(F.off, y0, s * F.half), closed: true, zone: "clamps", kind: "alloy" }));
    [-7, 7].forEach(function (z) { add(ctx.loft([y0 + 1, y1].map(function (h) { return [[-F.R - 4, z - 5], [-F.R - 4, z + 5], [-F.R - 15, z + 5], [-F.R - 15, z - 5]].map(function (q) { return K.p(F.off + q[0], h, s * F.half + q[1]); }); }), { steps: 1, zone: "clamps", kind: "alloy" })); });
    [10, 27].forEach(function (h) { add(ctx.bolt(K.p(F.off - F.R - 10, y0 + h, s * F.half + 12), [0, 0, 1], 5, { head: "socket", zone: "hardware" })); });
  });
});
/* lock in a short black tower on the sheet behind the head; the lamp and horn switch box on the bar is the shared one */
add("keySwitch", "tower", function (ctx, add) {
  var box = BP.get("keySwitch", "keyed")(ctx, { plate: false, noKey: true }); box.children.slice().forEach(function (m) { if (m.userData.steer) add(m); });
  var h = new T.Group(), d = [-0.36, 0.933, 0], k = ctx.P.keySwitch, c = [k[0] + 0.36 * 38, k[1] - 0.933 * 38, 0]; h.userData.steer = false; function on(m) { h.add(m); }
  on(ctx.lathe([[0, 0], [19, 0], [19, 4], [15.5, 7], [15.5, 32], [17, 33.5], [17, 37], [15.5, 38.4], [12, 38.4]], { axis: d, at: c, zone: "pod", kind: "plastic" }));
  on(ctx.lathe([[0, 34], [12, 34], [12, 39.4], [10.6, 40.4], [0, 40.4]], { axis: d, at: c, zone: "barrel", kind: "steel" }));
  function at(t, x) { return [c[0] + d[0] * t + 0.933 * (x || 0), c[1] + d[1] * t + 0.36 * (x || 0), 0]; }
  on(ctx.box([9, 13, 1.9], { at: at(46), rot: [0, 0, 0.368], r: 0.5, zone: "key", kind: "steel" })); on(ctx.box([20, 17, 5], { at: at(59), rot: [0, 0, 0.368], r: 2.2, zone: "keyHead", kind: "plastic" }));
  add(h);
});
/* flat square screen on a tall bracket in the middle of the bar */
add("display", "square", function (ctx, add) {
  var c = ctx.P.displayCentre, b = ctx.P.barClamp, a = 0.42, R = [0, 0, a], u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]], W = 110, H = 84;
  function p(s, t, z) { return [c[0] + u[0] * s + n[0] * t, c[1] + u[1] * s + n[1] * t, z]; }
  add(ctx.box([H, 15, W], { at: p(0, 0, 0), rot: R, r: 4, zone: "case", kind: "plastic" }), ctx.box([H - 7, 2.4, W - 7], { at: p(0, 7.4, 0), rot: R, r: 1, zone: "bezel", kind: "plastic" }), ctx.box([H - 22, 1.2, W - 16], { at: p(3, 8.5, 0), rot: R, r: 0.4, zone: "screen", kind: "screen" }));
  function seg(s, z, l, w, k) { add(ctx.box([l, 0.6, w], { at: p(s, 9.3, z), rot: R, r: 0.1, zone: k || "readout", kind: k ? "plastic" : "lamp" })); }
  /* a plain "0" and a charge bar */
  [[-9, 0, 2.6, 15], [19, 0, 2.6, 15]].forEach(function (q) { seg(q[0], q[1], q[2], q[3]); }); [[-2, -8], [-2, 8], [12, -8], [12, 8]].forEach(function (q) { seg(q[0], q[1], 11.4, 2.6); });
  for (var i = 0; i < 8; i++) seg(-20, -28 + i * 8, 4, 6, i > 5 ? "icons" : null);
  [-34, 34].forEach(function (z) { add(ctx.box([5, 2.4, 14], { at: p(-H / 2 + 7, 8.2, z), rot: R, r: 1, zone: "buttons", kind: "rubber" })); });
  SIDES.forEach(function (s) {
    var r = (ctx.S.barDia || 22.2) / 2; add(ring(ctx, b[0], b[1], s > 0 ? 9 : -19, s > 0 ? 19 : -9, r, r + 4, { zone: "mount", kind: "plastic" }));
    add(ctx.tube([[b[0] - 3, b[1] + r + 1, s * 14], [b[0] - 7, b[1] + 38, s * 14], p(4, -7, s * 14)], 1, { rect: [6, 9, 1.4], bend: 16, up: [1, 0, 0], zone: "mount", kind: "plastic" }), ctx.bolt([b[0] + r + 3.6, b[1], s * 14], [1, 0, 0], 4, { head: "button", zone: "seals" }));
  });
  add(ctx.tube([p(20, -7, 22), p(26, -20, 20), [b[0] + 24, b[1] + 10, 24], [b[0] + 26, b[1] - 24, 22]], 5, { spline: true, zone: "seals", kind: "rubber" }));
});
/* bolted to the frame, so it stays put when the bars turn */
add("horn", "disc", function (ctx, put) {
  function add() { [].slice.call(arguments).forEach(function (m) { m.userData.steer = false; put(m); }); }
  var d = [0.82, -0.572, 0], c = [880, 716, 0];
  add(ctx.lathe([[0, -13], [13, -13], [16, -11], [18, -5], [23, -3], [24.5, -1], [24.5, 4], [23, 5.4], [0, 5.4]], { axis: d, at: c, zone: "horn", kind: "powder" }));
  add(ctx.lathe([[0, 8.6], [8, 8.4], [9, 7], [12, 6], [17, 7.4], [21, 6], [21, 5]].reverse(), { axis: d, at: c, zone: "face", kind: "alloy" }));
  add(ctx.tube([[869, 724, 0], [866, 742, 0], [872, 771, 0]], 1, { rect: [4, 22, 1], up: [1, 0, 0], bend: 8, zone: "horn" }), ctx.bolt([869, 723, 0], [-0.82, 0.572, 0], 6, { zone: "bolts" }));
  SIDES.forEach(function (s) { add(ctx.tube([[874, 720, s * 7], [858, 728, s * 9], [850, 738, s * 14]], 3, { spline: true, zone: "horn", kind: "rubber" })); });
});

/* ===================================================================== MOTOR AND DRIVE */
add("motor", "inner", function (ctx, add) {
  var x = MOT[0], y = MOT[1], A = { axis: "z", at: [x, y, 0], zone: "case", kind: "powder" }, fins = [], i, L = lite(ctx);
  var P = [[14, -62], [44, -62], [48, -60], [62, -56], [64, -53]]; for (i = 0; i < (L ? 5 : 9); i++) { var z = lerp(-48, 8, i / (L ? 4 : 8)); P.push([63, z - 2.2], [67, z - 1.6], [67, z + 1.6], [63, z + 2.2]); } P.push([64, 13], [62, 16], [44, 20], [14, 20]);
  add(ctx.lathe(P, A), rod(ctx, x, y, -64, -60, 60, { zone: "caps", kind: "alloy" }));
  add(rod(ctx, x, y, 18, 46, 18, { zone: "shaft", kind: "steel" }));
  for (i = 0; i < 6; i++) { var a = (i + 0.5) / 6 * 2 * PI; add(ctx.bolt([x + 54 * Math.cos(a), y + 54 * Math.sin(a), -58.6], [0, 0, -1], 5, { head: "socket", zone: "bolts" })); }
  /* lugs to the lower cross tubes */
  SIDES.forEach(function (s) { [[557, 290], [600, 467], [747, 470]].forEach(function (c, j) { var z0 = s > 0 ? 4 : -50, v = [x - c[0], y - c[1]], l = Math.hypot(v[0], v[1]), r = l - 60; add(slab(ctx, link([[c[0], c[1], j === 1 ? 13.4 : 17], [c[0] + v[0] / l * r, c[1] + v[1] / l * r, 15]]), { in: z0, out: z0 + 8, r: 0, zone: "case", holes: [{ at: c, r: j === 1 ? 11 : j ? 11 : 12 }] })); }); });
  /* lead block on top front */
  add(ctx.box([30, 26, 40], { at: [x + 54, y + 34, -34], rot: [0, 0, 0.7], r: 4, zone: "case" }));
});
add("motorCover", "recess", function (ctx, add, p) {
  var H = pts(ctx, "motorHousing"), c = [596, 381], n = lite(ctx) ? 28 : 48;
  SIDES.forEach(function (s) {
    function hit(a) { var dx = Math.cos(a), dy = Math.sin(a), b = 60; H.forEach(function (p, i) { var q = H[(i + 1) % H.length], ex = q[0] - p[0], ey = q[1] - p[1], D = dx * ey - dy * ex, t, u; if (Math.abs(D) < 1e-6) return; t = ((p[0] - c[0]) * ey - (p[1] - c[1]) * ex) / D; u = ((p[0] - c[0]) * dy - (p[1] - c[1]) * dx) / D; if (t > 0 && u >= 0 && u <= 1) b = t; }); return b; }
    function rg(f, z) { var R = []; for (var i = 0; i < n; i++) { var a = i / n * 2 * PI, h = hit(a), r = f(h); R.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, s * z]); } return R; }
    add(ctx.loft([rg(function (h) { return h + 8; }, 69), rg(function (h) { return Math.max(52, h - 2); }, 69), rg(function (h) { return Math.max(48, h - 7); }, 65.6), rg(function () { return 46; }, 65)], { steps: 1, thickness: 2.4, zone: "cover", kind: "plastic", crease: 24 }));
    if (p.caps && s > 0) { /* right: flat round cover, eight small screws */
      add(ctx.lathe([[47, 0], [47, 13], [45.5, 15], [42, 15], [41, 14], [0, 14]], { axis: "z", at: [c[0], c[1], 65], zone: "cap", kind: "plastic", segs: 48 }));
      for (var j = 0; j < 8; j++) { var a = (j + 0.5) / 8 * 2 * PI; add(ctx.bolt([c[0] + 35 * Math.cos(a), c[1] + 35 * Math.sin(a), 79], [0, 0, 1], 4, { head: "button", zone: "bolts" })); }
      return;
    }
    if (p.caps) [-9, 9].forEach(function (o) { add(ctx.box([7, 40, 6], { at: [c[0] + o, c[1], -89], rot: [0, 0, 0.5], r: 2.4, zone: "cap", kind: "plastic" })); });
    var w = s > 0 ? 40 : 33;
    add(ctx.lathe([[46.4, 0], [46.4, 3], [44, 5], [w + 3, 5], [w + 2, 2.5], [w, 2.5], [w, s > 0 ? 17 : 22], [w - 3, s > 0 ? 20 : 25], [w - 9, s > 0 ? 20 : 25], [w - 11, s > 0 ? 18.5 : 23], [0, s > 0 ? 18.5 : 23]], { axis: [0, 0, s], at: [c[0], c[1], s * 64], zone: "cap", kind: "plastic" }));
    [38, 218].forEach(function (d) { var a = d * PI / 180, r = hit(a) - 9; add(ctx.bolt([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, s * 65.6], [0, 0, s], 6, { head: "button", zone: "bolts" })); });
  });
});
add("primaryDrive", "belt", function (ctx, add) {
  var O = link([[PV[0], PV[1], 74], [MOT[0], MOT[1], 34]], 56), I = link([[PV[0], PV[1], 70], [MOT[0], MOT[1], 30]], 56), L = lite(ctx);
  /* half-open case: ribbed face on the right, belt visible from the left */
  add(slab(ctx, O, { in: 22, out: 50, r: 0, bevel: 3, holes: [I], zone: "cover", kind: "powder" }), slab(ctx, inset(I, -1), { in: 45, out: 49.4, r: 0, bevel: 0.5, zone: "cover", holes: [{ at: PV, r: 13 }] }));
  add(ring(ctx, PV[0], PV[1], 49, 51.6, 13, 30, { zone: "cover" }));
  for (var i = 0; i < 6; i++) { var a = (i + 0.5) / 6 * 2 * PI; add(ctx.box([34, 4, 2.4], { at: [PV[0] + 47 * Math.cos(a), PV[1] + 47 * Math.sin(a), 50], rot: [0, 0, a], r: 0.8, zone: "cover" })); }
  /* pulleys, belt, jackshaft */
  add(ctx.lathe([[12, 24], [60, 24], [60, 26], [58, 26], [58, 44], [12, 44]], { axis: "z", at: [PV[0], PV[1], 0], closed: true, zone: "pulley", kind: "alloy" }), ctx.lathe([[9.2, 24], [21, 24], [21, 26], [18.6, 26], [18.6, 44], [9.2, 44]], { axis: "z", at: [MOT[0], MOT[1], 0], closed: true, zone: "pulley", kind: "alloy" }));
  add(slab(ctx, link([[PV[0], PV[1], 61.6], [MOT[0], MOT[1], 22.2]], 56), { in: 26.4, out: 43.6, r: 0, bevel: 0.3, zone: "belt", kind: "rubber", holes: [link([[PV[0], PV[1], 58.2], [MOT[0], MOT[1], 18.8]], 56)] }));
  add(rod(ctx, PV[0], PV[1], -66, 47, 24, { zone: "shaft", kind: "steel" }), ctx.lathe([[12, -64], [24, -64], [26, -62], [26, 18], [24, 20], [12, 20]], { axis: "z", at: [PV[0], PV[1], 0], closed: true, zone: "cover" }));
  if (!L) [[418, 480], [523, 470], [625, 383], [560, 356], [452, 368]].forEach(function (p) { add(ctx.bolt([p[0], p[1], 50], [0, 0, 1], 4, { head: "button", zone: "bolts" })); });
});

/* ===================================================================== BATTERY, TRAY, LID, PLUG */
add("battery", "tall", function (ctx, add, p) {
  var O = pts(ctx, "battery"), hw = 68;
  SIDES.forEach(function (s) { add(slab(ctx, O, { side: s, in: 0, out: hw, r: 8, bevel: 5, bevelIn: 0, zone: "case", kind: "plastic" })); });
  /* two raised ribs that lean back with the frame, and a shallow frame round them */
  SIDES.forEach(function (s) {
    if (p.smooth) { add(slab(ctx, [[606, 518], [690, 552], [738, 596], [752, 700], [716, 692], [660, 630]], { side: s, in: hw - 1, out: hw + 4, r: 14, bevel: 4, zone: "ribs", kind: "plastic" })); return; }
    [[[628, 512], [648, 518], [730, 696], [708, 690]], [[688, 543], [708, 556], [764, 700], [744, 700]]].forEach(function (r) { add(slab(ctx, r, { side: s, in: hw - 1, out: hw + 7, r: 5, bevel: 3, zone: "ribs", kind: "plastic" })); });
  });
  /* seam and strap on the lid end */
  add(ctx.tube([[708, 800, -30], [716, 818, -30], [716, 818, 30], [708, 800, 30]].map(function (p) { return [p[0] + 42, p[1] + 10, p[2] * 0.9]; }), 1, { rect: [4, 18, 1.5], bend: 9, up: [1, 0, 0], zone: "handle", kind: "rubber" }));
});
add("batteryTray", "floor", function (ctx, add, p) {
  var B = [[560, 480.5], [606, 480.5], [706, 526.5], [751, 565]];
  add(ctx.loft(B.map(function (q) { return [[q[0], q[1] + 14, -69.6], [q[0], q[1] - 0.4, -69.6], [q[0], q[1] - 0.4, 69.6], [q[0], q[1] + 14, 69.6]]; }), { open: true, thickness: 1.6, steps: 1, zone: "tray", kind: "powder" }));
  [580, 660].forEach(function (x, i) { add(ctx.box([26, 1.6, 90], { at: [x + (i ? 0 : -2), i ? 506.4 : 481.4, 0], rot: [0, 0, i ? 0.43 : 0], r: 0.6, zone: "pads", kind: "rubber" })); });
  if (p.plate) { /* guard plate ahead of the battery, between the front beams */
    add(ctx.loft([[779, 604], [786.6, 680], [789.6, 704]].map(function (q) { return [[q[0], q[1], -67], [q[0], q[1], 67], [q[0] + 3.2, q[1], 67], [q[0] + 3.2, q[1], -67]]; }), { steps: 1, zone: "guard", kind: "alloy" }));
    SIDES.forEach(function (s) { [622, 690].forEach(function (y) { add(ctx.bolt([781.2 + 3.2 + (y - 622) * 0.1, y, s * 54], [1, -0.1, 0], 5, { head: "button", zone: "bolts" })); }); });
  }
});
add("tankCover", "lid", function (ctx, add, p) {
  if (isLong(ctx)) {
    var zo = function (x) { return tab([[600, 80], [735, 77], [886, 44]], x); };
    slab2(ctx, LONG.cover, { in: function (x) { return zo(x) - 6; }, out: zo, r: 5, bevel: 2.5, cuts: [600, 735], zone: "lid", kind: "plastic", crease: 20 }).forEach(function (m) { add(m); });
    /* sharp crease along the side */
    slab2(ctx, [[500, 767], [600, 787], [735, 846], [858, 871], [735, 834], [610, 771]], { in: function (x) { return zo(x) - 1; }, out: function (x) { return zo(x) + 3.4; }, r: 1, bevel: 3, cuts: [600, 735], zone: "lid", kind: "plastic" }).forEach(function (m) { add(m); });
    add(ctx.loft([[755, 896, 73], [800, 894, 63], [855, 879.5, 51], [886, 872.6, 42]].map(function (r) { return [[r[0], r[1] - 5, -r[2]], [r[0], r[1] + 1, -r[2] + 10], [r[0], r[1] + 3, 0], [r[0], r[1] + 1, r[2] - 10], [r[0], r[1] - 5, r[2]]]; }), { open: true, thickness: 4, steps: 2, zone: "lid", kind: "plastic", side: 1, crease: 34 }));
    SIDES.forEach(function (s) { add(ctx.bolt([860, 869, s * 50], [0, 0, s], 6, { head: "button", washer: true, zone: "bolts" }), ctx.bolt([650, 778, s * 79.2], [0, 0, s], 6, { head: "button", washer: true, zone: "bolts" })); });
    return;
  }
  /* x, top, shoulder: the deck folds down 32 mm to each side */
  var D = [[562, 814, 813], [599, 865, 850], [660, 878.5, 864], [731, 894, 880], [803, 879, 866], [814, 871, 861], [818.5, 855, 852]], K = { kind: "plastic" };
  add(ctx.loft(D.map(function (r) { return [[r[0], r[2], -72], [r[0], r[1], -42], [r[0], r[1], 42], [r[0], r[2], 72]]; }), { open: true, thickness: 4, steps: 1, crease: 12, zone: "lid", kind: "plastic", side: 1 }));
  slab2(ctx, [[562, 813.4, 1], [599, 850.4, 1], [660, 864.4, 0], [731, 880.4, 1], [803, 866.4, 1], [814, 861.4, 1], [818, 852], [802, 841], [783, 835.5], [775, 842], [763, 855], [728, 861], [684, 849], [677, 841], [673, 803], [628, 798], [608, 798]], Object.assign({ in: 67, out: 72, r: 3, bevel: 0.6, zone: "lid" }, K)).forEach(function (m) { add(m); });
  /* lighter facet along the top */
  add(ctx.loft([[610, 868.4, 30], [660, 879.4, 38], [729, 894.6, 38], [788, 883, 30]].map(function (r) { return [[r[0], r[1] + 1.2, -r[2]], [r[0], r[1] + 1.2, r[2]], [r[0], r[1] - 2, r[2] + 1.4], [r[0], r[1] - 2, -r[2] - 1.4]]; }), Object.assign({ steps: 1, zone: "facet", crease: 12 }, K)));
  /* round seat lock on the right, hinge bolts at the front */
  add(ctx.lathe([[0, 0], [11, 0], [11, 3], [9.6, 4.4], [6, 4.4], [5.4, 3], [0, 3]], { axis: "z", at: [620, 832, 71.8], zone: "lock", kind: "steel" }));
  SIDES.forEach(function (s) { add(ctx.bolt([799, 855, s * 72], [0, 0, s], 8, { head: "button", washer: true, zone: "bolts" }), slab(ctx, link([[799, 855, 11], [806, 838, 10]]), { side: s, in: 61.5, out: 66.6, r: 0, zone: "lid" })); });
  if (p.row) SIDES.forEach(function (s) { [[640, 806], [652, 808], [664, 810]].forEach(function (q) { add(ctx.bolt([q[0], q[1], s * 72], [0, 0, s], 4, { head: "button", zone: "bolts" })); }); });
});
add("chargePort", "plug", function (ctx, add) {
  var O = [[683, 841], [716, 841], [726, 828], [716, 813], [683, 815]];
  SIDES.forEach(function (s) {
    add(slab(ctx, O, { side: s, in: 20, out: 56, r: 7, bevel: 3, zone: "housing", kind: "plastic" }), slab(ctx, inset(O.slice().reverse(), 6), { side: s, in: 55, out: 58, r: 5, bevel: 1.2, zone: "cap", kind: "rubber" }));
    add(ctx.box([30, 18, 26], { at: [700, 806, s * 38], rot: [0, 0, 0.33], r: 2, zone: "housing", kind: "plastic" }));
  });
});
/* ===================================================================== SEAT, SIDE COVERS, TAIL */
function seatShape(long) {
  /* x, top, bottom, half width */
  var S = [[560.5, 822, 813, 40], [556, 836, 809, 50], [548, 845.5, 804, 56], [532, 849, 791, 62], [503, 845, 769, 71], [472, 842.5, 752, 79], [437, 843.5, 745.5, 82], [402, 848, 749.5, 80], [353, 858.5, 763.5, 74], [303, 868.5, 780.5, 68], [253, 878.5, 797.5, 62], [203, 887.5, 816.5, 56], [160, 894.5, 837, 51], [134, 897, 850.5, 47], [117, 896, 866, 43], [108, 891, 877, 38]];
  /* a slim motocross seat that runs up onto the cover */
  if (long) S = [[762, 911, 902, 33], [752, 911.6, 896, 38], [741, 909.5, 889, 43], [713, 902, 871.5, 50], [680, 895, 855.5, 56], [636, 886.8, 835, 62], [600, 880.5, 818, 67], [556, 873.5, 797, 72], [512, 869, 777, 77], [462, 866, 764.5, 79], [424, 865, 772.5, 78], [387, 865, 781, 75], [330, 871, 794, 69], [274, 878, 807, 63], [214, 885.5, 822, 57], [160, 891, 836, 53], [109, 895.5, 850, 49], [60, 899, 863, 46], [7, 901.5, 877, 41], [-8, 898, 885, 35]];
  return S;
}
add("seat", "wedge", function (ctx, add, p) {
  var S = seatShape(p.long), st = lite(ctx) ? 1 : 2;
  function sec(r) { /* half profile from the middle of the top to the lower edge: [z, y] */
    var h = r[1] - r[2], w = r[3], c = Math.min(4, h * 0.12); return [[0, r[1]], [w * 0.42, r[1] - c * 0.25], [w * 0.72, r[1] - c], [w * 0.88, r[1] - c - h * 0.07], [w * 0.955, r[1] - c - h * 0.2], [w, r[1] - c - h * 0.42], [w * 0.985, lerp(r[1], r[2], 0.78)], [w * 0.93, r[2] + h * 0.04], [w * 0.86, r[2]]];
  }
  var T1 = [], A = [], B = [], C = [];
  S.forEach(function (r) { var q = sec(r), x = r[0], a = q.slice(0, 5), b = q.slice(4); T1.push(a.slice(1).reverse().map(function (v) { return [x, v[1], -v[0]]; }).concat(a.map(function (v) { return [x, v[1], v[0]]; }))); A.push(b.map(function (v) { return [x, v[1], v[0]]; })); B.push(b.map(function (v) { return [x, v[1], -v[0]]; })); C.push([[x, r[2] + 0.4, -r[3] * 0.87], [x, r[2] + 0.4, 0], [x, r[2] + 0.4, r[3] * 0.87]]); });
  var O = { open: true, thickness: 3, steps: st, ringSteps: lite(ctx) ? 1 : 2, kind: "vinyl", crease: 60, side: 1 };
  add(ctx.loft(T1, Object.assign({ zone: "top" }, O)));
  [[A, 1], [B, -1]].forEach(function (k) { add(ctx.loft(k[0].map(function (s) { return s.map(function (v) { return v.slice(); }); }), Object.assign({}, O, { zone: "sides" }))); });
  add(ctx.loft(C, { open: true, thickness: 3, steps: st, zone: "pan", kind: "plastic", crease: 60 }));
  /* end walls */
  [0, S.length - 1].forEach(function (i) { var r = S[i], q = sec(r), x = r[0] + (i ? 0.6 : -0.6), P = q.map(function (v) { return [v[0], v[1]]; }).concat(q.slice(1).reverse().map(function (v) { return [-v[0], v[1]]; })); add(ctx.plate(P, 1.4, { rot: [0, -PI / 2, 0], at: [x, 0, 0], bevel: 0, zone: "sides", kind: "vinyl" })); });
  if (p.ribs) [180, 222, 264, 306, 348, 390, 432, 474].forEach(function (x) { /* gripper ribs across the top */
    var r = [0, 1, 2, 3].map(function (k) { return tab(S.map(function (q) { return [q[0], q[k]]; }).reverse(), x); }), q = sec(r), P = q.slice(0, 5).slice(1).reverse().map(function (v) { return [x, v[1] + 0.8, -v[0]]; }).concat(q.slice(0, 5).map(function (v) { return [x, v[1] + 0.8, v[0]]; }));
    add(ctx.tube(P, 5, { spline: true, zone: "ribs", kind: "vinyl", segs: 7 }));
  });
  /* seam where the top meets the sides */
  SIDES.forEach(function (s) { add(ctx.tube(S.slice(1, -1).map(function (r) { var q = sec(r)[4]; return [r[0], q[1], s * (q[0] + 0.5)]; }), 2, { spline: true, zone: "thread", kind: "vinyl", segs: 6 })); });
});
add("sidePanels", "wedge", function (ctx, add) {
  if (isLong(ctx)) return;                                     /* the long cover takes their place */
  slab2(ctx, [[508, 771], [549, 805], [561, 812], [608, 796.5], [628, 796], [668, 800], [691, 789.5], [659, 771], [645, 757], [642, 752], [564, 755.5], [506, 765]], { in: function (x) { return tab([[588, 52], [610, 71.5]], x); }, out: function (x) { return tab([[500, 76], [560, 82], [640, 82], [693, 76]], x); }, r: 4, bevel: 3, cuts: [560, 588, 610, 640], zone: "side", kind: "plastic" }).forEach(function (m) { add(m); });
  SIDES.forEach(function (s) { add(ctx.bolt([672, 790, s * 78.2], [0, 0, s], 6, { head: "button", washer: true, zone: "bolts" }), rod(ctx, 640, 762, s * 70, s * 78, 9, { zone: "side" })); });
});
add("tail", "blade", function (ctx, add) {
  if (isLong(ctx)) {
    add(ctx.loft([[62, 861, 40], [36, 868, 42], [-11, 877, 48], [-60, 890, 54], [-110, 898, 56], [-156, 902, 52, 12], [-196, 902, 42, 7], [-218, 900, 24, 4]].map(function (r) { var w = r[2], q = r[3] || 14; return [[r[0], r[1] - q, -w], [r[0], r[1] - 3, -w * 0.95], [r[0], r[1], -w * 0.7], [r[0], r[1] + 1.4, 0], [r[0], r[1], w * 0.7], [r[0], r[1] - 3, w * 0.95], [r[0], r[1] - q, w]]; }), { open: true, thickness: 3, steps: 3, crease: 36, zone: "tail", kind: "plastic", side: 1 }));
    SIDES.forEach(function (s) { add(ctx.box([26, 14, 8], { at: [52, 851, s * 34], rot: [0, 0, -0.2], r: 2, zone: "tail", kind: "plastic" })); });
    return;
  }
  var S = [[104, 896, 884, 43], [98, 898, 880.5, 43], [76, 903, 881, 42.5], [40, 909.5, 889, 41.5], [0, 916, 898, 39.5], [-30, 921.4, 908, 36], [-50, 925, 916, 30], [-58, 926.4, 923.5, 20]];
  add(ctx.loft(S.map(function (r) { var w = r[3], t = r[1], b = r[2]; return [[r[0], b, -w * 0.8], [r[0], lerp(b, t, 0.55), -w], [r[0], t - 1.4, -w * 0.9], [r[0], t, 0], [r[0], t - 1.4, w * 0.9], [r[0], lerp(b, t, 0.55), w], [r[0], b, w * 0.8]]; }), { open: true, thickness: 3, steps: 3, crease: 32, zone: "tail", kind: "plastic", side: 1 }));
  add(ctx.box([26, 6, 84], { at: [92, 882.5, 0], rot: [0, 0, -0.18], r: 1.5, zone: "tail", kind: "plastic" })); SIDES.forEach(function (s) { add(ctx.bolt([92, 881, s * 28], [0, -1, 0], 6, { head: "button", zone: "bolts" })); });
});
/* loose extras for the rear fender, in SS coordinates */
function extraFender(ctx, add, p) {
  var Z = { zone: "fender", kind: "plastic" };
  if (p.long) add(ctx.loft([[104, 824, 34], [60, 832, 38], [36, 841, 41], [-45, 865, 50], [-100, 875, 50], [-156, 881, 44, 9], [-190, 885, 24, 4]].map(function (r) { var w = r[2], q = r[3] || 15; return [[r[0], r[1] - q, -w], [r[0], r[1] - 3, -w * 0.94], [r[0], r[1], -w * 0.6], [r[0], r[1] + 1.5, 0], [r[0], r[1], w * 0.6], [r[0], r[1] - 3, w * 0.94], [r[0], r[1] - q, w]]; }), Object.assign({ open: true, thickness: 3, steps: 3, crease: 36, side: 1 }, Z)));
  if (p.flap) { /* soft flap below the scoop's rear lip, and one under the tail */
    add(ctx.loft([[-44, 912, 28], [-66, 880, 36], [-80, 830, 40], [-86, 784, 38]].map(function (r) { return [[r[0], r[1], -r[2]], [r[0] - 3, r[1], 0], [r[0], r[1], r[2]]]; }), { open: true, thickness: 2.4, steps: 3, zone: "flap", kind: "rubber" }));
    SIDES.forEach(function (s) { add(ctx.bolt([-51, 902, s * 18], [-0.82, 0.57, 0], 5, { head: "button", zone: "bolts" })); });
  }
}
add("taillight", "square", function (ctx, add) {
  if (isLong(ctx)) return;                                     /* the long seat bike has none */
  var c = [296, 757], R = [0, 0, -0.36];
  add(ctx.box([22, 32, 46], { at: [c[0], c[1], 0], rot: R, r: 4, zone: "housing", kind: "plastic" }), ctx.box([5, 27, 41], { at: [c[0] - 11.4, c[1] + 4.2, 0], rot: R, r: 2.2, zone: "lens", kind: "plastic" }));
  for (var i = 0; i < 6; i++) add(ctx.box([1.2, 6.5, 9.5], { at: [c[0] - 14 + (i > 2 ? 3.4 : -0.6) , c[1] + (i > 2 ? -2.3 : 10), [-12.5, 0, 12.5][i % 3]], rot: R, r: 0.5, zone: "leds", kind: "lamp" }));
  add(ctx.tube([[300, 768, 0], [301, 782, 0]], 1, { rect: [5, 20, 1], zone: "bracket" }), ctx.bolt([307, 758, 0], [0.94, -0.35, 0], 6, { zone: "bolts" }));
});
/* ===================================================================== SR ONLY. From here on: real SR coordinates. */
PLACE = false;
/* open truss belly guard with an orange-red part behind the front slots */
add("skidPlate", "truss", function (ctx, add) {
  var O = [[566, 278, 2], [655, 291, 12], [703, 317, 12], [790, 410, 12], [809, 440, 3]], In = [[743, 443, 3], [731, 441, 4], [713, 397], [685, 353], [639, 325], [599, 312], [575, 306, 2]];
  var H = [[[580, 288], [612, 293], [596, 303], [580, 300]], [[624, 295], [652, 299], [638, 316], [608, 307]], [[660, 304], [692, 321], [682, 340], [650, 322]], [[704, 332], [722, 351], [714, 386], [692, 352]], [[731, 361], [750, 381], [724, 393]], [[757, 389], [774, 407], [746, 429], [729, 403]], [[781, 416], [796, 435], [755, 436]]];
  slab2(ctx, O.concat(In), { in: 80, out: 88, r: 5, bevel: 2, bevelIn: 1.5, holes: H, zone: "plate", kind: "plastic" }).forEach(function (m) { add(m); });
  /* front and bottom: bars and strips, so that the slots are real openings */
  var F = [[566, 280], [655, 293], [702, 319], [788, 411], [806, 440]], L = [0], i; for (i = 1; i < F.length; i++) L.push(L[i - 1] + Math.hypot(F[i][0] - F[i - 1][0], F[i][1] - F[i - 1][1]));
  var tot = L[L.length - 1]; function at(d, n) { for (var i = 1; i < L.length - 1 && L[i] < d; i++); var a = F[i - 1], b = F[i], l = L[i] - L[i - 1], t = (d - L[i - 1]) / l, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [lerp(a[0], b[0], t) - u[1] * (n || 0), lerp(a[1], b[1], t) + u[0] * (n || 0)]; }
  function strip(d0, d1, z0, z1, n, zone, th) { var S = [d0].concat(L.filter(function (v) { return v > d0 + 0.5 && v < d1 - 0.5; }), [d1]).map(function (d) { var p = at(d, n); return [[p[0], p[1], z0], [p[0], p[1], z1]]; }); add(ctx.loft(S, { open: true, thickness: th || 4, steps: 1, crease: 20, zone: zone || "plate", kind: "plastic", side: 1 })); }
  var a = L[2] + 14, m = (L[2] + L[3]) / 2, b = L[3] - 10, w = 6; strip(0, a, -80, 80); strip(m - 6, m + 6, -80, 80); strip(b, tot, -80, 80);
  [-80, -53, -26.5, 0, 26.5, 53, 80].forEach(function (z, i, Z) { var z0 = Math.max(-80, z - w), z1 = Math.min(80, z + w); strip(a, m - 6, z0, z1); strip(m + 6, b, z0, z1); });
  strip(a - 8, b + 8, -70, 70, 13, "inner", 3);
  SIDES.forEach(function (s) { [[574, 296], [800, 437]].forEach(function (p) { add(ctx.bolt([p[0], p[1], s * 88], [0, 0, s], 5, { head: "button", zone: "bolts" })); }); });
});
/* big square radiator-like controller */
add("controller", "square", function (ctx, add, p) {
  var c = [836.5, 576], lean = 0.062, R = [0, 0, -lean], cs = Math.cos(lean), sn = Math.sin(lean), W = 148, H = 250, n = lite(ctx) ? 17 : 29, i;
  function at(a, b, z) { b = b || 0; return [c[0] + a * cs + b * sn, c[1] - a * sn + b * cs, z || 0]; }
  add(ctx.box([17, H, W], { at: at(-13), rot: R, r: 1.5, zone: "case" }));
  SIDES.forEach(function (s) {
    add(ctx.box([28, H, 5], { at: at(8.5, 0, s * (W / 2 - 2.5)), rot: R, r: 1, zone: "case" }), ctx.box([28, 5, W], { at: at(8.5, s * (H / 2 - 2.5)), rot: R, r: 1, zone: "case" }));
    for (var j = 0; j < 7; j++) add(ctx.bolt(at(-13, -108 + j * 36, s * W / 2), [0, 0, s], 4, { head: "button", zone: "bolts" }));
    /* ears to the front beams: x of the beam, x of the box, y */
    [[803, 818, 668], [775, 805, 520]].forEach(function (e) { add(ctx.box([e[1] - e[0], 22, 26], { at: [(e[0] + e[1]) / 2, e[2], s * 79], rot: R, r: 2, zone: "bracket" })); });
  });
  for (i = 1; i < n - 1; i++) add(ctx.box([25, H - 9, 1.7], { at: at(7, 0, lerp(-W / 2 + 2.5, W / 2 - 2.5, i / (n - 1))), rot: R, r: 0.4, zone: "case" }));
  if (p.hood) add(ctx.box([6, 60, 92], { at: at(21, 0), rot: R, r: 2, zone: "ends" }));
  [80, 30, -20, -74].forEach(function (b, k) { add(ctx.box([12, k > 1 ? 26 : 20, 9], { at: at(-13, b, -W / 2 - 3.5), rot: R, r: 2, zone: "plugs", kind: "plastic" })); });
});
add("wiring", "looms2", function (ctx, add) {
  function run(P, d, zone) { add(ctx.tube(P, d, { spline: true, zone: zone, kind: "rubber", segs: 8 })); }
  ["phaseU", "phaseV", "phaseW"].forEach(function (z, k) { run([[812 + k * 7, 506, -82], [796 + k * 7, 462, -82 + k * 3], [768 + k * 5, 444 - k * 6, -66 + k * 4], [712, 424 - k * 10, -50 + k * 6], [664 - k * 3, 426 - k * 8, -44 + k * 10]], 8, z); });
  run([[832, 660, -82], [817, 600, -88], [806, 540, -86], [813, 508, -82]], 5, "signal"); run([[828, 612, -82], [815, 560, -86], [813, 526, -82]], 5, "signal");
  [["power", 22], ["ground", -22]].forEach(function (q) { run([[717, 833, q[1]], [755, 842, q[1]], [798, 836, q[1]], [828, 792, q[1] * 0.9], [834, 750, q[1] * 1.1], [828, 708, q[1] * 1.2]], 9, q[0]); });
  run([[832, 744, 40], [840, 810, 44], [858, 865, 42], [869, 910, 38], [867, 960, 36], [871, 1010, 34], [888, 1068, 18]], 8, "loom"); run([[840, 810, 48], [863, 878, 47], [871, 940, 46], [875, 1000, 60], [880, 1046, 96]], 5, "loom");
  run([[683, 813, -30], [643, 788, -34], [593, 774, -34], [533, 756, -32], [473, 741, -34], [413, 742, -40], [359, 755, -36], [323, 771, -32], [297, 776, -8]].slice(0, isLong(ctx) ? 5 : 9), 6, "loom");
  [[858, 865, 42, 9], [533, 756, -32, 7]].forEach(function (p) { add(ctx.sphere(p[3] + 3, { at: [p[0], p[1], p[2]], segs: 10, zone: "clips", kind: "plastic" })); });
});
/* long flap from the subframe down to the arm, behind the shock */
add("rearFender", "flap", function (ctx, add, p) {
  var S = [[415, 716, 46], [402, 690, 50], [366, 640, 54], [336, 594, 55], [313, 552, 54], [304, 526, 48]];
  add(ctx.loft(S.map(function (r) { var w = r[2]; return [[r[0] + 9, r[1] - 6, -w], [r[0] + 2, r[1] - 1, -w * 0.88], [r[0], r[1], -w * 0.5], [r[0], r[1], w * 0.5], [r[0] + 2, r[1] - 1, w * 0.88], [r[0] + 9, r[1] - 6, w]]; }), { open: true, thickness: 2.6, steps: 4, crease: 40, zone: "fender", kind: "plastic", side: 1 }));
  SIDES.forEach(function (s) {
    add(ctx.tube([[416, 712, s * 34], [434, 728, s * 34], [447, 732, s * 34]], 1, { rect: [3, 14, 0.8], up: [0, 0, 1], bend: 8, zone: "fender", kind: "plastic" }), ctx.box([16, 22, 16], { at: [307, 518, s * 40], rot: [0, 0, -0.4], r: 2, zone: "fender", kind: "plastic" }));
    add(ctx.bolt([406, 701, s * 36], [-0.85, 0.5, 0], 5, { head: "button", zone: "bolts" }));
  });
  if (p.long || p.flap) { var g = new T.Group(); put(g, "rearFender"); extraFender(ctx, function () { for (var i = 0; i < arguments.length; i++) if (arguments[i]) g.add(arguments[i]); }, p); add(g); }
});
add("chainGuard", "triangle", function (ctx, add) {
  var O = [[-38, 470, 3], [252, 494, 6], [263, 492, 4], [150, 432, 8], [128, 432, 10], [92, 452, 20]];
  add(slab(ctx, O, { in: 84, out: 89, r: 6, bevel: 1, zone: "guard", kind: "plastic" }));
  add(ctx.loft([[-34, 470.4], [100, 481.6], [250, 493.8]].map(function (p) { return [[p[0], p[1] - 2, 89], [p[0], p[1], 87], [p[0], p[1] + 0.4, 75], [p[0], p[1] - 6, 71]]; }), { open: true, thickness: 2.4, steps: 1, side: 1, zone: "guard", kind: "plastic" }));
  [[138, 441], [232, 484]].forEach(function (q) { add(ctx.bolt([q[0], q[1], 89], [0, 0, 1], 6, { head: "button", washer: true, zone: "bolts" })); });
  [[138, 431, 0], [232, 474, 0]].forEach(function (q) { add(ctx.box([16, 22, 6], { at: [q[0], q[1], 86.5], rot: [0, 0, 0.5], r: 1.5, zone: "guard", kind: "plastic" })); });
});
add("rearSprocket", "five", function (ctx, add, p) {
  add(BP.get("rearSprocket", "sprocket")(ctx, Object.assign({ teeth: 58, style: "arms", arms: 5 }, p)));
  /* five arms that fork toward the rim */
  var a = ctx.P.rearSprocket, z = 0, n = 5, H = [], i; var ly = BP.chainLayout ? BP.chainLayout(ctx.partParams, null, ctx.geo) : null; z = ly ? ly.A[2] : a[2];
  function pol(r, d) { return [a[0] + r * Math.cos(d), a[1] + r * Math.sin(d)]; }
  for (i = 0; i < n; i++) (function (t) {
    function P(r, d) { return pol(r, t + d * PI / 180); }
    H.push([P(62, 13), P(64, 36), P(62, 59), P(80, 65), P(103, 52), P(105, 36), P(103, 20), P(80, 7)]); H.push([P(84, 0), P(103, -10), P(105, 0), P(103, 10)]);
  })(i / n * 2 * PI);
  H.push(circle(a[0], a[1], 55.6, 56));
  add(slab(ctx, circle(a[0], a[1], 109.6, 72), { in: z - 3.8, out: z + 3.8, r: 4, bevel: 0.6, holes: H, zone: "sprocket", kind: "steel", crease: 25 }));
});
add("fork", "gold", function (ctx, add, p) { add(BP.get("fork", "usd")(ctx, Object.assign({ guards: "none", adjusters: true }, p))); });
add("numberPlate", "long", function (ctx, add) {
  var K = onFork(ctx), F = K.F, n = lite(ctx) ? 10 : 20;
  var FX = [[824, 1045], [830, 1044], [916, 1004], [965, 985], [973, 981]], EX = [[824, 1034], [849, 1012], [896, 990], [967, 966], [973, 966]], W = [[824, 40], [836, 52], [898, 95], [906, 95], [962, 76], [973, 63]];
  add(ctx.loft([824, 830, 836, 850, 866, 882, 898, 906, 920, 934, 948, 962, 973].map(function (y) { var L = [], w = tab(W, y), f = tab(FX, y), e0 = tab(EX, y); for (var i = 0; i <= n; i++) { var k = i / n * 2 - 1, a = Math.abs(k), e = a < 0.62 ? 0.12 * Math.pow(a / 0.62, 2) : lerp(0.12, 1, Math.pow((a - 0.62) / 0.38, 1.25)); L.push([lerp(f, e0, e), y, k * w]); } return L; }), { open: true, thickness: 3, steps: 1, zone: "plate", kind: "plastic", side: 1, crease: 24 }));
  SIDES.forEach(function (s) { [68, 124].forEach(function (h) {
    add(ctx.lathe([[F.R + 0.1, 0], [F.R + 2, 0.5], [F.R + 2, 10.5], [F.R + 0.1, 11]], { axis: K.u, at: K.p(F.off, h, s * F.half), closed: true, zone: "bands", kind: "rubber" }));
    var a = K.p(F.off + F.R - 2, h + 5.5, s * (F.half - 8)); add(ctx.cyl(a, [a[0] + 8, a[1] + 3, s * (F.half - 22)], 9, { zone: "bands", kind: "rubber" }));
  }); });
});
add("frontFender", "arch", function (ctx, add) {
  var K = onFork(ctx), F = K.F, Z = { zone: "fender", kind: "plastic" };
  /* x, top, bottom of the side, floor of the channel, half width */
  var S = [[1029, 798, 772, 792, 50], [1043, 803, 762, 791, 52], [1064, 809, 761, 792, 56], [1094, 815, 767, 797, 61], [1144, 820, 777, 803, 65], [1192, 823, 783, 807, 66], [1229, 821.5, 786, 808, 64], [1262, 817, 784, 805, 60], [1290, 808.5, 777, 800, 54], [1318, 797, 772, 791, 47], [1346, 784, 765, 780.5, 40], [1374, 768, 756, 766, 33], [1396, 755, 748, 754, 28], [1411, 746, 742, 745.6, 24]];
  add(ctx.loft(S.map(function (r) { var w = r[4], k = w / 66, x = r[0]; return [[x, r[2], -w], [x, lerp(r[2], r[1], 0.7), -w], [x, r[1], -w + 3 * k], [x, r[1], -w + 10 * k], [x, r[3], -w + 18 * k], [x, r[3], 0], [x, r[3], w - 18 * k], [x, r[1], w - 10 * k], [x, r[1], w - 3 * k], [x, lerp(r[2], r[1], 0.7), w], [x, r[2], w]]; }), Object.assign({ open: true, thickness: 3, steps: lite(ctx) ? 2 : 3, crease: 32, side: 1 }, Z)));
  SIDES.forEach(function (s) { [1085, 1120, 1155, 1190].forEach(function (x) { var w = tab(S.map(function (r) { return [r[0], r[4]]; }), x), y = tab(S.map(function (r) { return [r[0], r[1]]; }), x), b = tab(S.map(function (r) { return [r[0], r[2]]; }), x); add(ctx.box([4, (y - b) * 0.66, 2.4], { at: [x, lerp(b, y, 0.4), s * (w + 0.9)], rot: [0, 0, -0.35], r: 0.8, zone: "fender", kind: "plastic" })); }); });
  var h = F.lowTop - F.lowH; add(ctx.loft([[-20, 30], [-6, 46], [30, 50], [62, 50]].map(function (q) { return [K.p(q[0], h - 0.6, -q[1]), K.p(q[0], h - 0.6, q[1]), K.p(q[0], h - 5, q[1]), K.p(q[0], h - 5, -q[1])]; }), Object.assign({ steps: 1 }, Z)));
  SIDES.forEach(function (s) { [2, 44].forEach(function (f) { add(ctx.bolt(K.p(f, h - 5, s * 30), [-K.u[0], -K.u[1], 0], 6, { head: "button", zone: "hardware" })); }); });
  var Q = [[982, 757, 1004, 737, 40], [962, 754, 1000, 722, 45], [943, 733, 975, 704, 45], [914, 694, 942, 677, 37], [896, 664, 912, 654, 22], [884, 643.5, 889, 642, 4]].map(function (r) { var a = XF([r[0], r[1]]), b = XF([r[2], r[3]]); return [a[0], a[1], b[0], b[1], r[4]]; });
  add(ctx.loft(Q.map(function (r) { var w = r[4]; return [[r[2], r[3], -w], [lerp(r[2], r[0], 0.75), lerp(r[3], r[1], 0.75), -w * 0.96], [r[0], r[1], -w * 0.7], [r[0], r[1], 0], [r[0], r[1], w * 0.7], [lerp(r[2], r[0], 0.75), lerp(r[3], r[1], 0.75), w * 0.96], [r[2], r[3], w]]; }), Object.assign({ open: true, thickness: 3, steps: 3, crease: 34, side: 1 }, Z)));
});
/* small mode switch on the left bar, inboard of the lamp switch box */
add("mapSwitch", "pod", function (ctx, add) {
  var BL = window.BikeFront.barLine(ctx), q = BL.pos(BL.thr - 74), M = BL.F.M, o = q.p.clone().applyMatrix4(M), t = q.t.clone().transformDirection(M), r = BL.r; o.z = -o.z; t.z = -t.z;
  function P(a, u, f) { return [o.x + t.x * a + f, o.y + t.y * a + u, o.z + t.z * a]; }
  add(ctx.lathe([[r + 0.1, -8], [r + 4, -8], [r + 5, -7], [r + 5, 7], [r + 4, 8], [r + 0.1, 8]], { axis: [t.x, t.y, t.z], at: P(0, 0, 0), closed: true, zone: "pod", kind: "plastic" }));
  add(ctx.box([17, 16, 22], { at: P(0, r + 9, -4), rot: [0, 0, 0.5], r: 3, zone: "pod", kind: "plastic" }), ctx.box([5, 9, 13], { at: P(0, r + 15.5, -10), rot: [0, 0, 0.5], r: 1.5, zone: "button", kind: "plastic" }));
});
})();
