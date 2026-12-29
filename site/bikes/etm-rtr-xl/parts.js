/* Electro & Co ETM RTR XL: shapes only this bike has. Millimetres, bike axes, +z is the rider's right.
   The frame is the RTR Sport's, so the shapes are listed in that bike's position (BASE) and then turned and lifted onto the longer arm, longer fork and bigger wheels.
   Outlines and tubes come from geometry.js; widths across the bike and hidden parts are estimates.
   Families: frame loop | subframe rails | swingarm elbow | axleBlocks open | fasteners set | motor canSwing | battery window |
   controller finned | wiring overBattery | brakeHoses overSpar | sideShrouds point | sidePanels leg | tail blade | rearFender flap | graphics lines */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["etm-rtr-xl"] = window.BIKE_DATA["etm-rtr-xl"] || {};
(function () {
"use strict";
var ID = "etm-rtr-xl:", PI = Math.PI, SIDES = [1, -1];
var BASE = {"points":{"rearAxle":[-39.1,209.5,0],"frontAxle":[1130,232,0],"headTop":[800,835,0],"headBottom":[862,692,0],"swingPivot":[401,350,0],"motorCentre":[322,315,-9],"driveSprocket":[322,315,50],"rearSprocket":[-39.1,209.5,50],"shockTop":[425,625,0],"shockBottom":[236,416,0],"kickstandPivot":[419,311,-95],"kickstandFoot":[190,365,-130],"seatNose":[671.4,772.9,0],"seatTail":[94.8,735.7,0],"barClamp":[815,915,0],"forkUpperClamp":[829,865,0],"forkLowerClamp":[921,689,0],"controllerCentre":[757,510,0],"batteryCentre":[580,450,0],"tailTip":[-181.6,767.5,0],"frontFenderCentre":[1090,695,0],"headlightCentre":[900,830,0],"chargePort":[588,642,0],"frontCaliper":[1023,211,-55],"rearCaliper":[55,290,-45],"pivotBoltR":[401,350,95],"pivotBoltL":[401,350,-95],"shroudBoltR":[751,550,113],"shroudBoltL":[751,550,-113],"batteryBoltR":[614,325,84],"batteryBoltL":[614,325,-84],"rearAxleBoltR":[1,223,107],"rearAxleBoltL":[1,223,-107],"frontAxleBoltR":[1130,232,105],"frontAxleBoltL":[1130,232,-105]},"sizes":{"wheelbase":1130,"seatHeight":760,"frontRimIn":14,"rearRimIn":12,"frontTireW":60,"rearTireW":80,"forkTubeDia":48,"chainPitch":12.7,"chainSize":"420","rakeDeg":23.4,"forkSpacing":176,"forkStanchionDia":36,"frontTireOD":478,"rearTireOD":445,"frontRimOuterDia":383,"frontRimInnerDia":335,"rearRimOuterDia":332,"rearRimInnerDia":280,"frontSpokes":36,"rearSpokes":36,"discFront":190,"discRear":190,"barWidth":836,"gripDia":34,"gripLen":115,"frameTube":32,"motorDia":138,"batteryBox":[250,300,150],"controllerBox":[45,150,96],"frontAxleHalfLen":105,"rearAxleHalfLen":107,"seatLen":628,"seatMaxDrop":33,"seatHeightPhoto":768,"seatDipPhoto":752,"groundClearancePhoto":285,"bodyWidthMax":236,"sparOuterZ":92,"drivenTeeth":51,"swingarmHeight":95,"shockCoilOD":62,"shockCoils":7,"barHeightPhoto":1005,"forkOuterLen":450,"forkOuterBottomY":465,"trail":65,"steerToForkOffset":38,"axleLead":15,"barDia":28.6,"discFrontZ":-50,"discRearZ":-50,"motorW":92,"seatWidth":150,"seatWidthNose":100,"frontFenderWidth":130,"shockLen":285,"chainLinks":116,"driveTeeth":8,"displayBox":[85,18,50],"barPadBox":[90,40,200],"headTubeLen":156,"axleBlock":[40,38,14],"barHeight":1005,"forkTopY":880,"frameSparWidth":32,"seatWidthLowerEdge":150},"frameTubes":[{"name":"headTube","dia":50,"pts":[[800,835,0],[862,692,0]]},{"name":"rearPost","dia":32,"pts":[[449,627,62],[448,594,68],[436,527,76],[425,460,78],[424,413,78],[436,384,78]]},{"name":"lowerRail","dia":32,"pts":[[436,384,78],[470,365,78],[546,333,78],[603,312,78],[632,312,78],[655,332,78],[689,382,78],[710,422,78],[721,479,76],[735,546,72]]},{"name":"downTube","dia":32,"pts":[[735,546,72],[762,622,66],[817,699,40],[848,724,20]]},{"name":"upperSpar","dia":32,"pts":[[429,465,78],[479,527,78],[545,605,74],[602,651,66],[699,719,48],[803,798,20]]},{"name":"crossPlate","dia":25,"pts":[[455,338,-72],[455,338,72]]},{"name":"crossLower","dia":25,"pts":[[617,312,-72],[617,312,72]]},{"name":"crossShock","dia":25,"pts":[[456,632,-58],[456,632,58]]},{"name":"seatRail","dia":22,"pts":[[449,627,62],[520,648,63],[602,651,66]]}],"subframeTubes":[{"name":"subLower","dia":20,"pts":[[398,457,69],[354,512,69],[294,550,64],[205,640,58],[150,707,53]]},{"name":"subUpper","dia":20,"pts":[[430,632,72],[312,660,62],[165,704,54],[84,721,42]]},{"name":"subCross","dia":16,"pts":[[262,582,-61],[262,582,61]]}],"swingarmTubes":[{"name":"arm","dia":95,"pts":[[394,347,67],[315,335,84],[257,333,90],[150,284,92],[7,225.5,92],[-59,199.5,92]]},{"name":"bridge","dia":34,"pts":[[246,372,-76],[246,372,76]]}],"bodyPanels":[{"name":"swingarmSide","sidePts":[[402,381],[266,388],[209,360],[1,244.6],[-63,221.6],[-57,186.6],[20,211.6],[228,278],[275,293],[388,332]],"zInner":80,"zOuter":106},{"name":"pivotPlate","sidePts":[[387,424],[371,353],[378,329],[400,317],[414,299],[437,289],[452,272],[466,280],[482,304],[542,308],[565,334],[452,375],[425,433]],"zInner":88,"zOuter":95},{"name":"tail","sidePts":[[-181.6,767.5],[-98.8,761.4],[-38.9,755.2],[21.1,748.0],[79.1,739.7],[111.2,733.7],[130.1,701.8],[100.7,694.4],[81.2,684.4],[41.0,702.9],[-19.5,727.8],[-80.0,742.1],[-161.0,758.2]],"zInner":0,"zOuter":60},{"name":"sidePanel","sidePts":[[104.8,724.8],[306.5,692.1],[492.6,663.5],[492.8,592.6],[401.1,608.3],[367.2,611.3],[347.4,591.8],[377.9,510.7],[368.5,500.9],[331.3,509.3],[92.7,677.1]],"zInner":62,"zOuter":97},{"name":"shroud","sidePts":[[494.7,663.4],[649.4,734.9],[694.1,751.3],[742.8,742.0],[787.5,720.7],[872.1,693.9],[898.0,691.0],[912.0,685.0],[868.5,657.9],[815.9,621.8],[781.1,565.4],[751.5,505.8],[741.5,499.9],[733.0,505.2],[701.5,563.4],[710.7,631.2],[703.0,639.6],[615.0,620.6],[494.0,592.5]],"zInner":70,"zOuter":141},{"name":"batteryCover","sidePts":[[436,489],[565,613],[698,640],[719,565],[725,489],[719,450],[689,398],[641,321],[612,315],[440,379],[429,412]],"zInner":0,"zOuter":78},{"name":"batteryWindow","sidePts":[[461.5,415.5],[460.9,437.5],[480.0,469.6],[530.8,532.3],[560.4,569.6],[605.8,588.1],[702.2,627.3],[702.7,612.0],[663.9,563.0],[608.8,484.9],[568.7,414.8],[535.0,388.9],[516.2,378.8],[477.7,384.4]],"zInner":78,"zOuter":82},{"name":"rearMudflap","sidePts":[[230,550],[252,530],[230,480],[218,420],[200,380],[190,370],[192,420],[205,500],[225,535]],"zInner":-45,"zOuter":45}]};
var TURN = { body: [-0.029147, 431, 433], arm: [0.058622, 431, 433] };
var MOVE = { frame: "body", subframe: "body", swingarm: "arm", axleBlocks: "arm", motor: "arm", battery: "body", controller: "body", sideShrouds: "body", sidePanels: "body", tail: "body", rearFender: "body", graphics: "body", fasteners: "body", wiring: "body" };
function mat(n) { var m = TURN[n]; return new THREE.Matrix4().makeTranslation(m[1], m[2], 0).multiply(new THREE.Matrix4().makeRotationZ(m[0])).multiply(new THREE.Matrix4().makeTranslation(-401, -350, 0)); }
function real(n, p) { var v = new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(mat(n)); return [v.x, v.y, v.z]; }
function inBase(ctx) { var c = Object.create(ctx), hb = BASE.points.headBottom, ht = BASE.points.headTop; [["geo", BASE], ["P", BASE.points], ["S", BASE.sizes], ["head", { origin: new THREE.Vector3(hb[0], hb[1], 0), dir: new THREE.Vector3(ht[0] - hb[0], ht[1] - hb[1], 0).normalize() }]].forEach(function (q) { Object.defineProperty(c, q[0], { value: q[1] }); }); return c; }
function add(slot, name, fn) {
  var n = MOVE[slot]; window.BikeParts.add(slot, ID + name, !n ? fn : function (ctx, p) { var g = fn(inBase(ctx), p), X = mat(n); g.children.forEach(function (o) { o.updateMatrix(); o.applyMatrix4(X); }); return g; });
}
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function ease(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
/* straight-line table [[x, y], ...] in rising x */
function tab(T, x) { if (x <= T[0][0]) return T[0][1]; for (var i = 1; i < T.length; i++) if (x <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; }
/* the same table without corners */
function soft(T, x, w) { w = w || 18; var s = 0, k; for (k = -2; k <= 2; k++) s += tab(T, x + k * w / 2) * [1, 2, 3, 2, 1][k + 2]; return s / 9; }
function sd(p, s) { return [p[0], p[1], p[2] * s]; }
function sds(pts, s) { return pts.map(function (p) { return sd(p, s); }); }
/* corner cutting: rounds an outline but keeps points marked with a third value */
function round(p, n) {
  for (n = n === undefined ? 2 : n; n > 0; n--) {
    var o = [], N = p.length, i; for (i = 0; i < N; i++) {
      var a = p[i], b = p[(i + 1) % N], c = p[(i + N - 1) % N];
      if (a[2]) o.push(a); else o.push([lerp(a[0], c[0], 0.25), lerp(a[1], c[1], 0.25)], [lerp(a[0], b[0], 0.25), lerp(a[1], b[1], 0.25)]);
    } p = o;
  }
  return p.filter(function (q, i) { var r = p[(i + 1) % p.length]; return Math.hypot(q[0] - r[0], q[1] - r[1]) > 0.4; }).map(function (q) { return [q[0], q[1]]; });
}
function centre(p) { var x = 0, y = 0; p.forEach(function (q) { x += q[0]; y += q[1]; }); return [x / p.length, y / p.length]; }
function area(p) { var a = 0, i, j = p.length - 1; for (i = 0; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a / 2; }
function resample(p, step) { var o = [], i, k; for (i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (k = 0; k < n; k++) o.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); } return o; }
/* outline moved inwards by d */
function inset(p, d) {
  var s = area(p) > 0 ? 1 : -1, N = p.length; return p.map(function (q, i) {
    var a = p[(i + N - 1) % N], b = p[(i + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [q[0] - dy / l * d * s, q[1] + dx / l * d * s];
  });
}
function near(path, x, y) {
  var r = { d: 1e9 }, i; for (i = 1; i < path.length; i++) {
    var a = path[i - 1], b = path[i], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), px = a[0] + dx * t, py = a[1] + dy * t, d = Math.hypot(x - px, y - py);
    if (d < r.d) { var l = Math.hypot(dx, dy) || 1; r = { d: d, x: px, y: py, z: lerp(a[2], b[2], t), tx: dx / l, ty: dy / l }; }
  } return r;
}
/* outline held clear of tubes: anything closer than radius + gap, or past the tube, is pushed back towards the middle */
function clear(p, tubes, gap) {
  var c = centre(p); p = resample(p, 11);
  for (var k = 0; k < 2; k++) p = p.map(function (q) {
    tubes.forEach(function (t) {
      var n = near(t.pts, q[0], q[1]), nx = -n.ty, ny = n.tx, need = t.dia / 2 + gap; if (!n.tx && !n.ty) { nx = c[0] - n.x; ny = c[1] - n.y; var l = Math.hypot(nx, ny); nx /= l; ny /= l; }
      if ((c[0] - n.x) * nx + (c[1] - n.y) * ny < 0) { nx = -nx; ny = -ny; }
      if (n.d > 45) return; var h = (q[0] - n.x) * nx + (q[1] - n.y) * ny, u = (q[0] - n.x) * n.tx + (q[1] - n.y) * n.ty; if (Math.abs(u) < 1 && h < need) q = [n.x + nx * need, n.y + ny * need];
    }); return q;
  });
  return p.filter(function (q, i) { var r = p[(i + 1) % p.length]; return Math.hypot(q[0] - r[0], q[1] - r[1]) > 1.5; });
}
/* evens out an outline: each point moves towards its neighbours */
function relax(p, n) { p = resample(p, 9); for (; n > 0; n--) p = p.map(function (q, i) { var a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length]; return [(a[0] + b[0] + 2 * q[0]) / 4, (a[1] + b[1] + 2 * q[1]) / 4]; }); return p; }
function edge(p, x, y) { return near(p.concat([p[0]]), x, y).d; }
/* polygon cut by a convex polygon */
function clip(sub, con) {
  if (area(con) < 0) con = con.slice().reverse(); con.forEach(function (a, i) {
    var b = con[(i + 1) % con.length], I = sub, f = function (q) { return (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); }; sub = [];
    I.forEach(function (q, j) { var r = I[(j + I.length - 1) % I.length], fq = f(q), fr = f(r); if (fq >= 0 !== fr >= 0) { var t = fr / (fr - fq); sub.push([lerp(r[0], q[0], t), lerp(r[1], q[1], t)]); } if (fq >= 0) sub.push(q); });
  }); return sub;
}
function tubeOf(ctx, list, n) { return (ctx.geo[list] || []).filter(function (t) { return t.name === n; })[0]; }
function panelOf(ctx, n) { return ctx.geo.bodyPanels.filter(function (t) { return t.name === n; })[0]; }
function pts2(p) { return p.map(function (q) { return [q[0], q[1]]; }); }
/* plate lying in the side view, between depths z0 and z1 on one side */
function slab(ctx, p, s, z0, z1, zone, kind, o) { return ctx.plate(p, Math.abs(z1 - z0), Object.assign({ z: s * (z0 + z1) / 2, zone: zone, kind: kind }, o)); }
function boss(ctx, x, y, s, z0, z1, d, zone, kind) { return ctx.cyl([x, y, s * z0], [x, y, s * z1], d, { zone: zone, kind: kind, segs: 18 }); }

/* ================= frame ================= */
add("frame", "loop", function (ctx) {
  var g = new THREE.Group(), F = "frame", H = ctx.head, P = ctx.P, S = ctx.S, L = S.headTubeLen, r = 25, A = function (o) { return g.add(o); };
  var post = tubeOf(ctx, "frameTubes", "rearPost").pts, low = tubeOf(ctx, "frameTubes", "lowerRail").pts, down = tubeOf(ctx, "frameTubes", "downTube").pts, spar = tubeOf(ctx, "frameTubes", "upperSpar"), rail = tubeOf(ctx, "frameTubes", "seatRail");
  A(ctx.lathe([[r - 7, 0], [r + 3, 0], [r + 3, 13], [r, 17], [r, L - 17], [r + 3, L - 13], [r + 3, L], [r - 7, L]], { axis: H.dir, at: P.headBottom, zone: F, closed: true, segs: 36 }));
  [[-5, 0], [L, L + 5]].forEach(function (q) { A(ctx.lathe([[r - 8, q[0]], [r + 1.5, q[0]], [r + 1.5, q[1]], [r - 8, q[1]]], { axis: H.dir, at: P.headBottom, zone: "bare", kind: "steel", closed: true, segs: 32 })); });
  var loop = post.concat(low.slice(1), down.slice(1)), hp = function (u) { return [P.headBottom[0] + H.dir.x * u, P.headBottom[1] + H.dir.y * u, 0]; };
  SIDES.forEach(function (s) {
    /* one long tube: rear post, lower rail, front tube. A second runs from the post up to the head */
    A(ctx.tube(sds(loop, s), 32, { spline: true, step: 13, zone: F, segs: 18 }));
    A(ctx.tube(sds(spar.pts, s), 32, { spline: true, step: 16, zone: F, segs: 18 }));
    A(ctx.tube(sds(rail.pts, s), rail.dia, { bend: 60, zone: F, segs: 14 }));
    var a = spar.pts, n = a.length, e = a[n - 1], f = a[n - 2], q = down[down.length - 1], w = down[down.length - 2];
    var d1 = [e[0] - f[0], e[1] - f[1], (e[2] - f[2]) * s], d2 = [q[0] - w[0], q[1] - w[1], (q[2] - w[2]) * s];
    A(ctx.weld([e[0] - 20, e[1] - 16, s * (e[2] + 5)], d1, 32, { normal: [0.55, 0.1, s], zone: F })); A(ctx.weld([q[0] - 13, q[1] - 10, s * (q[2] + 7)], d2, 32, { normal: [0.6, 0.1, s], zone: F }));
    var c = a[0], c2 = a[1]; A(ctx.weld([c[0] + 11, c[1] + 14, s * c[2]], [c2[0] - c[0], c2[1] - c[1], 0], 32, { normal: [1, 0.12, 0], zone: F }));
    var j = rail.pts[2], j0 = rail.pts[1]; A(ctx.weld([j[0] - 19, j[1] - 1, s * (j[2] - 0.6)], [j[0] - j0[0], j[1] - j0[1], 0], 22, { normal: [0.8, 0.75, 0], zone: F })); A(ctx.weld([post[0][0] + 16, post[0][1] + 4, s * 62], [1, 0.28, 0], 22, { zone: F }));
    A(ctx.sphere(32, { at: [post[0][0], post[0][1], s * post[0][2]], zone: F, segs: 16 }));
    /* pivot plate, welded to the outside of the tubes, with bosses for the big bolts and the peg bracket */
    var pv = P.swingPivot, pp = panelOf(ctx, "pivotPlate"), PL = pp.sidePts.map(function (z) { return [z[0], z[1]]; });
    A(slab(ctx, round(PL, 1), s, pp.zInner, pp.zOuter, F, "powder", { bevel: 1.2, holes: [{ at: [pv[0], pv[1]], r: 9 }] }));
    [[pv[0], pv[1], 34], [470, 338, 26], [535, 322, 26]].forEach(function (z) { A(ctx.lathe([[8, 0], [z[2] / 2, 0], [z[2] / 2 - 1.5, 3.5], [8, 3.5]], { axis: [0, 0, s], at: [z[0], z[1], s * pp.zOuter], zone: F, closed: true, segs: 26 })); });
    [[[432, 420], [452, 376]], [[470, 369], [548, 341]]].forEach(function (z) { A(ctx.tube([[z[0][0], z[0][1], s * 95], [z[1][0], z[1][1], s * 95]], 5, { zone: F, segs: 8 })); });
    /* plate that closes the corner between spar and front tube at the head */
    A(slab(ctx, round([[792, 787], [736, 742], [778, 662], [812, 698], [846, 726]], 1), s, 25, 29, F, "powder", { holes: [{ at: [788, 726], r: 11 }] }));
    /* battery ear on the lower rail, shroud ears, seat ears */
    A(slab(ctx, round([[592, 318], [636, 318], [626, 350], [602, 350]], 1), s, 80, 84, F, "powder"));
    A(slab(ctx, round([[722, 566], [722, 528], [764.9, 542.4], [764.9, 566.4]], 1), s, 84, 89, F, "powder")); A(boss(ctx, 752.9, 554.4, s, 88, shroudZ(752.9, 554.4) - 3.4, 15, F));
    var u = near(spar.pts, 697.4, 704.3), b1 = [697.4, 704.3], b3 = [526.8, 636.8]; A(slab(ctx, round([[u.x - 12, u.y - 4], [u.x + 14, u.y + 14], [b1[0] + 10, b1[1] + 10], [b1[0] - 12, b1[1] + 6]], 1), s, u.z - 2, u.z + 3, F, "powder")); A(boss(ctx, b1[0], b1[1], s, u.z, shroudZ(b1[0], b1[1]) - 3.4, 12, F)); A(boss(ctx, b3[0], b3[1], s, 60, shroudZ(b3[0], b3[1]) - 3.4, 12, F));
    A(slab(ctx, round([[497, 646], [523, 650], [520, 676], [502, 674]], 1), s, 60, 65, F, "powder"));
    /* rear shock mount hanging off its cross tube */
    var st = P.shockTop, cs = [456, 632]; A(slab(ctx, [[st[0] - 15, st[1] - 9], [st[0] - 9, st[1] - 15], [st[0] + 8, st[1] - 15], [cs[0] + 12, cs[1] - 12], [cs[0] + 15, cs[1] + 6], [cs[0] + 4, cs[1] + 15], [st[0] - 6, st[1] + 15], [st[0] - 15, st[1] + 8]], s, 17, 23, F, "powder", { holes: [{ at: [st[0], st[1]], r: 5.2 }] }));
    A(ctx.weld([cs[0], cs[1], s * 24], [0, 0, 1], 25, { zone: F }));
    /* controller straps from the front tubes */
    [[728, 470], [750, 580]].forEach(function (z) { var t = near(loop, z[0], z[1]); A(slab(ctx, [[t.x - 9, t.y - 9], [t.x + 16, t.y - 9], [t.x + 16, t.y + 9], [t.x - 9, t.y + 9]], s, 50, t.z - 8, F, "powder", { bevel: 1 })); });
  });
  ["crossPlate", "crossLower", "crossShock"].forEach(function (n) {
    var t = tubeOf(ctx, "frameTubes", n), a = t.pts[0], z = Math.abs(a[2]); A(ctx.cyl(a, t.pts[1], t.dia, { zone: F, segs: 18 }));
    SIDES.forEach(function (s) { A(ctx.weld([a[0], a[1], s * (z - 9)], [0, 0, 1], t.dia, { zone: F })); });
  });
  [[655, 688]].forEach(function (q) { var t = near(spar.pts, q[0], q[1]); A(ctx.cyl([t.x, t.y, -t.z + 8], [t.x, t.y, t.z - 8], 22, { zone: F, segs: 16 })); });
  void hp; return g;
});

/* ================= subframe ================= */
add("subframe", "rails", function (ctx) {
  var g = new THREE.Group(), F = "subframe", U = tubeOf(ctx, "subframeTubes", "subUpper"), W = tubeOf(ctx, "subframeTubes", "subLower"), C = tubeOf(ctx, "subframeTubes", "subCross"), A = function (o) { g.add(o); };
  SIDES.forEach(function (s) {
    A(ctx.tube(sds(U.pts, s), U.dia, { bend: 120, zone: F, segs: 14 })); A(ctx.tube(sds(W.pts, s), W.dia, { bend: 90, zone: F, segs: 14 }));
    var a = W.pts[3], b = W.pts[4]; A(ctx.weld([b[0] + 6, b[1] - 7, s * b[2]], [b[0] - a[0], b[1] - a[1], 0], 20, { normal: [-0.3, 1, 0], zone: F }));
    /* bolt-on lugs */
    A(slab(ctx, round([[420, 620], [460, 613], [464, 638], [424, 645]], 1), s, 78.5, 83.5, F, "powder")); A(slab(ctx, round([[388, 442], [434, 446], [436, 474], [396, 474]], 1), s, 56, 61.5, F, "powder"));
    [[330, 666], [180, 710]].forEach(function (q) { var t = near(U.pts, q[0], q[1]); A(slab(ctx, round([[t.x - 12, t.y + 5], [t.x + 12, t.y + 5], [t.x + 9, t.y + 24], [t.x - 9, t.y + 24]], 1), s, t.z - 2, t.z + 2, F, "powder", { holes: [{ at: [t.x, t.y + 15], r: 3.4 }] })); });
    A(ctx.weld([C.pts[0][0], C.pts[0][1], s * 51], [0, 0, 1], C.dia, { zone: F, r: 1.8 })); A(ctx.cyl([84, 721, s * 42], [80, 722.3, s * 41.4], 18, { zone: "plugs", kind: "rubber", segs: 14 }));
  });
  A(ctx.cyl(C.pts[0], C.pts[1], C.dia, { zone: F, segs: 14 })); [[300, 663], [98, 723]].forEach(function (q) { var t = near(U.pts, q[0], q[1]); A(ctx.cyl([t.x, t.y, -t.z], [t.x, t.y, t.z], 16, { zone: F, segs: 14 })); });
  return g;
});

/* ================= swingarm: flat-sided, deepest in the middle ================= */
var ARMZ = [[-63, 92], [46, 92], [150, 92], [257, 88], [315, 85], [371, 69], [402, 67]];
function armZ(x) { return soft(ARMZ, x, 24); }
var TD = (function () { var l = Math.hypot(66, 26); return { t: [-66 / l, -26 / l], h: [-26 / l, 66 / l] }; })();      // backwards along the arm end, and up from it
function tp(P, t, h) { return [P.rearAxle[0] + TD.t[0] * t + TD.h[0] * h, P.rearAxle[1] + TD.t[1] * t + TD.h[1] * h]; }
add("swingarm", "elbow", function (ctx) {
  var g = new THREE.Group(), F = "arm", P = ctx.P, pv = P.swingPivot, A = function (o) { g.add(o); }, q = pts2(panelOf(ctx, "swingarmSide").sidePts);
  var top = q.slice(0, 5).reverse(), bot = q.slice(5), yT = function (x) { return soft(top, x, 22); }, yB = function (x) { return soft(bot, x, 22); };
  var br = tubeOf(ctx, "swingarmTubes", "bridge"), bz = Math.abs(br.pts[0][2]), b0 = br.pts[0];
  SIDES.forEach(function (s) {
    var xs = [398, 384, 362, 338, 312, 290, 268, 246, 222, 196, 166, 134, 102, 74, 44, 14], secs = xs.map(function (x) {
      var a = yT(x), b = yB(x), z = armZ(x), m = lerp(b, a, 0.52), w = 11.5; if (x > 380) { var k = (x - 380) / 18; a = lerp(a, pv[1] + 24, k); b = lerp(b, pv[1] - 22, k); m = (a + b) / 2; }
      return [[a, 5], [a - 1.6, 9], [a - 5, w], [m + 3, w + 2.7], [m, w + 3.2], [m - 3, w + 2.7], [b + 5, w], [b + 1.6, 9], [b, 5], [b, -7], [b + 1.6, -10.5], [b + 5, -12], [a - 5, -12], [a - 1.6, -10.5], [a, -7]].map(function (c) { return [x, c[0], s * (z + c[1])]; });
    });
    A(ctx.loft(secs, { zone: F, kind: "powder", steps: 2, crease: 28 }));
    /* round nose and bush at the pivot */
    A(ctx.lathe([[10, -12], [22, -12], [24, -10], [24, 9], [22, 11.5], [10, 11.5]], { axis: [0, 0, s], at: [pv[0], pv[1], s * armZ(pv[0])], zone: F, closed: true, segs: 34 }));
    A(ctx.lathe([[8.2, 11.4], [14, 11.4], [14, 20], [8.2, 20]], { axis: [0, 0, s], at: [pv[0], pv[1], s * armZ(pv[0])], zone: "bare", kind: "steel", closed: true, segs: 26 }));
    /* open slot at the axle */
    var o = [], k; [[-60, 19], [30, 18]].forEach(function (z) { o.push(tp(P, z[0], z[1])); }); o.push(tp(P, 36, 13), tp(P, 36, 9)); o.push(tp(P, -8, 9)); for (k = 1; k < 8; k++) { var a = PI / 2 + k / 8 * PI; o.push(tp(P, -8 + 9 * Math.cos(a), 9 * Math.sin(a))); } o.push(tp(P, -8, -9), tp(P, 36, -9), tp(P, 36, -13), tp(P, 30, -18), tp(P, -60, -20));
    A(slab(ctx, o, s, 80, 104, F, "powder", { bevel: 2 }));
    var w0 = tp(P, -50, 20), w1 = tp(P, -50, -21); A(ctx.tube([[w0[0], w0[1] - 2, s * 104.3], [w1[0], w1[1] + 2, s * 104.3]], 4.4, { zone: F, segs: 8 }));
    /* lower shock ears on the bridge, corner webs, motor hangers */
    var sb = P.shockBottom; A(slab(ctx, [[sb[0] - 14, sb[1] + 6], [sb[0] - 6, sb[1] + 14], [sb[0] + 6, sb[1] + 14], [sb[0] + 14, sb[1] + 6], [b0[0] + 16, b0[1] + 4], [b0[0] + 10, b0[1] - 10], [b0[0] - 12, b0[1] - 8], [b0[0] - 16, b0[1] + 6]], s, 17, 23, F, "powder", { holes: [{ at: [sb[0], sb[1]], r: 5.2 }] }));
    A(ctx.weld([b0[0], b0[1], s * 24], [0, 0, 1], br.dia, { zone: F })); A(ctx.weld([b0[0], b0[1], s * (armZ(b0[0]) - 13)], [0, 0, 1], br.dia, { zone: F })); A(ctx.weld([pv[0], pv[1], s * (armZ(pv[0]) - 13)], [0, 0, 1], 32, { zone: F }));
    [[300, 361], [350, 354]].forEach(function (z) { A(boss(ctx, z[0], z[1], s, s > 0 ? 35.5 : 54, armZ(z[0]) - 11, 17, F)); });
  });
  A(ctx.cyl([b0[0], b0[1], -bz], [b0[0], b0[1], bz], br.dia, { zone: F, segs: 24 })); A(ctx.cyl([pv[0], pv[1], -58], [pv[0], pv[1], 58], 32, { zone: F, segs: 24 }));
  /* rubber rub strip under the upper chain run */
  A(ctx.box([64, 5, 13], { at: [262, 352, 63], rot: [0, 0, 0.03], zone: "slider", kind: "rubber", r: 2 }));
  return g;
});

add("axleBlocks", "open", function (ctx) {
  var g = new THREE.Group(), P = ctx.P, S = ctx.S.axleBlock || [40, 38, 14], F = "block", A = function (o) { g.add(o); }, ang = Math.atan2(TD.t[1], TD.t[0]);
  var rect = function (t0, t1, h) { return [tp(P, t0, h), tp(P, t1, h), tp(P, t1, -h), tp(P, t0, -h)]; }, ax = [P.rearAxle[0], P.rearAxle[1]];
  SIDES.forEach(function (s) {
    A(slab(ctx, rect(-S[0] / 2, S[0] / 2, S[1] / 2 - 1), s, 104.2, 108.4, F, "alloy", { holes: [{ at: ax, r: 6.6 }], bevel: 1 })); A(slab(ctx, rect(-15, 15, 8.4), s, 81, 104.4, F, "alloy", { holes: [{ at: ax, r: 6.6 }], bevel: 0.6 }));
    /* end cap across the slot, pull bolt and lock nut */
    var c = tp(P, 38.4, 0); A(ctx.box([4.4, 34, 25], { at: [c[0], c[1], s * 92], rot: [0, 0, ang], zone: F, kind: "alloy", r: 1.4 }));
    var a = tp(P, 14, 0), b = tp(P, 54, 0); A(ctx.cyl([a[0], a[1], s * 92], [b[0], b[1], s * 92], 7.6, { zone: "bare", kind: "steel", segs: 12 })); var n = tp(P, 40.6, 0), e = tp(P, 53, 0);
    A(ctx.bolt([n[0], n[1], s * 92], [TD.t[0], TD.t[1], 0], 8, { nut: true, zone: "bare" })); A(ctx.bolt([e[0], e[1], s * 92], [TD.t[0], TD.t[1], 0], 7, { zone: "bare" }));
    [-1, 0, 1, 2].forEach(function (k) { var m = tp(P, -S[0] / 2 - 6 - k * 5 - 5, 0); A(ctx.box([0.8, k % 2 ? 8 : 12, 0.8], { at: [m[0], m[1], s * 104.1], rot: [0, 0, ang], zone: "marks", kind: "black", r: 0 })); });
  });
  return g;
});

/* ================= bolts you can see ================= */
add("fasteners", "set", function (ctx) {
  var g = new THREE.Group(), P = ctx.P, pv = P.swingPivot, A = function (o) { g.add(o); };
  SIDES.forEach(function (s) {
    var d = [0, 0, s], put = function (x, y, z, m, o) { A(ctx.bolt([x, y, s * z], d, m, Object.assign({ washer: true }, o))); };
    put(pv[0], pv[1], 98.6, 16, s > 0 ? {} : { nut: true }); put(470, 338, 98.6, 12, { head: "flange", washer: false }); put(535, 322, 98.6, 12, { head: "flange", washer: false });
    put(614, 338, 84, 8, { head: "flange", washer: false }); put(446, 628, 83.5, 8, { head: "flange", washer: false }); put(420, 460, 94, 8, { head: "button" });
    put(P.shockTop[0], P.shockTop[1], 23, 10, s < 0 ? { nut: true } : {}); put(230.8, 401.3, 23, 10, s < 0 ? { nut: true } : {});
    [[299.4, 352.1], [349.8, 349.5]].forEach(function (q) { put(q[0], q[1], armZ(q[0]) + 11.6, 8, { head: "socket" }); });
  });
  A(ctx.cyl([pv[0], pv[1], -98], [pv[0], pv[1], 98], 15.6, { zone: "bolts", kind: "steel", segs: 18 }));
  ["shockTop", "shockBottom"].forEach(function (n) { var q = n === "shockTop" ? P[n] : [230.8, 401.3]; A(ctx.cyl([q[0], q[1], -23], [q[0], q[1], 23], 10, { zone: "bolts", kind: "steel", segs: 14 })); });
  return g;
});

/* ================= motor: finned can carried by the swingarm ================= */
add("motor", "canSwing", function (ctx) {
  var g = new THREE.Group(), c = ctx.P.motorCentre, R = ctx.S.motorDia / 2, w = ctx.S.motorW / 2, A = function (o) { g.add(o); }, N = 44, o = [], i, z = c[2];
  for (i = 0; i < N; i++) [[-0.5, R - 8], [-0.27, R - 8], [-0.2, R], [0.2, R], [0.27, R - 8]].forEach(function (q) { var a = (i + q[0]) / N * PI * 2; o.push([c[0] + Math.cos(a) * q[1], c[1] + Math.sin(a) * q[1]]); });
  A(ctx.plate(o, 2 * w - 20, { z: z, zone: "case", kind: "alloy", bevel: 1, crease: 30 }));
  [1, -1].forEach(function (s) {
    var f = z + s * (w - 10);
    A(ctx.lathe(s > 0 ? [[0, 0], [R - 2, 0], [R - 2, 6], [R - 6, 9], [R - 20, 10], [26, 10], [24, 7.5], [0, 7.5]] : [[0, 0], [R - 2, 0], [R - 2, 6], [R - 6, 9], [R - 16, 10], [R - 20, 7.5], [30, 7.5], [27, 10], [0, 10]], { axis: [0, 0, s], at: [c[0], c[1], f], zone: "caps", kind: "alloy", segs: 56 }));
    for (i = 0; i < 8; i++) { var a = (i + 0.5) / 8 * PI * 2; A(ctx.bolt([c[0] + Math.cos(a) * (R - 10), c[1] + Math.sin(a) * (R - 10), f + s * 8.4], [0, 0, s], 4, { head: "button" })); }
    if (s < 0) for (i = 0; i < 10; i++) { a = i / 10 * PI * 2; A(ctx.box([14, 3, 2.6], { at: [c[0] + Math.cos(a) * 39, c[1] + Math.sin(a) * 39, f - 8.4], rot: [0, 0, a], zone: "caps", kind: "alloy", r: 0.8 })); }
  });
  /* shaft out to the front sprocket */
  A(ctx.cyl([c[0], c[1], z + w - 6], [c[0], c[1], 44], 11, { zone: "shaft", kind: "steel", segs: 16 }));
  /* cable outlet low at the front, left */
  var b = [c[0] + 50, c[1] + 52, -30]; A(ctx.box([26, 20, 34], { at: [b[0] - 7, b[1] - 7, b[2]], rot: [0, 0, PI / 4], zone: "caps", kind: "alloy", r: 4 }));
  return g;
});

/* ================= battery: flat covers with a rounded window and four slanted bars ================= */
function loopTubes(ctx) { return ["rearPost", "lowerRail", "downTube", "upperSpar", "crossLower", "crossPlate"].map(function (n) { return tubeOf(ctx, "frameTubes", n); }); }
add("battery", "window", function (ctx) {
  var g = new THREE.Group(), A = function (o) { g.add(o); }, base = pts2(panelOf(ctx, "batteryCover").sidePts), T = loopTubes(ctx), all = round(clear(base, T, 4), 1);
  A(ctx.plate(inset(all, 5), 118, { zone: "case", kind: "plastic", bevel: 3 }));
  var win = relax(clear(round(pts2(panelOf(ctx, "batteryWindow").sidePts), 1), T, 9), 14), wo = inset(win, -1.5), wi = inset(win, 3.5), dir = [0.977, 0.212], gl = [[531.4, 386.0], [699.4, 426.3]];
  SIDES.forEach(function (s) {
    A(slab(ctx, all, s, 58, 77, "cover", "plastic", { bevel: 5, crease: 50 }));
    A(slab(ctx, inset(all, 4), s, 53, 58.2, "case", "plastic", { bevel: 0.5 }));                       // shadow gap behind the lid
    A(slab(ctx, wo, s, 76.5, 82.5, "window", "plastic", { holes: [wi], bevel: 1.6 })); A(slab(ctx, inset(win, 5), s, 76.6, 77.8, "recess", "plastic", { bevel: 0 }));
    var c = [584.1, 509.0], inn = inset(win, 4.5), k; for (k = 0; k < 4; k++) {
      var u = (k - 1.5) * 39.5, ox = c[0] + dir[1] * u, oy = c[1] - dir[0] * u, h = 15.5, con = [[-1, -300], [1, -300], [1, 300], [-1, 300]].map(function (q) { return [ox + dir[1] * q[0] * h + dir[0] * q[1], oy - dir[0] * q[0] * h + dir[1] * q[1]]; }), bar = clip(inn, con);
      if (bar.length > 2 && Math.abs(area(bar)) > 60) A(slab(ctx, bar, s, 77.4, 81.6, "bars", "powder", { bevel: 1 }));
    }
    A(slab(ctx, [[gl[0][0], gl[0][1]], [gl[1][0], gl[1][1] - 5], [gl[1][0], gl[1][1] + 5]], s, 76.8, 77.8, "accent", "plastic", { bevel: 0 }));
    [[454, 440], [560, 600], [690, 610], [704, 500], [646, 356]].forEach(function (q) { var p = [q[0], q[1]], m = centre(all), n; for (n = 0; n < 12; n++) { var e = 1e9; all.forEach(function (r) { e = Math.min(e, Math.hypot(r[0] - p[0], r[1] - p[1])); }); if (e > 12) break; p = [lerp(p[0], m[0], 0.04), lerp(p[1], m[1], 0.04)]; } A(ctx.bolt([p[0], p[1], s * 77], [0, 0, s], 5, { head: "button" })); });
    A(boss(ctx, 614, 338, s, 74, 79.8, 16, "cover", "plastic"));
  });
  var topY = function (x) { var y = 0; inset(all, 5).forEach(function (q, i, L) { var e = L[(i + 1) % L.length]; if ((q[0] - x) * (e[0] - x) <= 0 && q[0] !== e[0]) y = Math.max(y, lerp(q[1], e[1], (x - q[0]) / (e[0] - q[0]))); }); return y; };
  /* foot for the charge port, power plug, carry handle across the top */
  var cp = ctx.P.chargePort, y0 = topY(cp[0]); [-24, 24].forEach(function (z) { A(ctx.box([12, cp[1] - y0 + 2, 6], { at: [cp[0], (cp[1] + y0) / 2 - 2, z], zone: "case", kind: "plastic", r: 1.5 })); });
  A(ctx.box([22, 16, 34], { at: [672, topY(672) + 5, 18], rot: [0, 0, 0.2], zone: "handle", kind: "plastic", r: 3 }));
  var t = near(all.concat([all[0]]).map(function (q) { return [q[0], q[1], 0]; }), 640, 640); A(ctx.tube([[t.x, t.y - 6, -42], [t.x, t.y + 12, -36], [t.x, t.y + 12, 36], [t.x, t.y - 6, 42]], 9, { bend: 14, zone: "handle", kind: "rubber", segs: 10 }));
  return g;
});

/* ================= controller: finned block facing forward between the front tubes ================= */
add("controller", "finned", function (ctx) {
  var g = new THREE.Group(), I = new THREE.Group(), c = ctx.P.controllerCentre, B = ctx.S.controllerBox, H = B[1], W = B[2], i, n = 13, A = function (o) { I.add(o); };
  A(ctx.box([20, H, W], { at: [-8, 0, 0], zone: "case", kind: "alloy", r: 3 })); for (i = 0; i < n; i++) A(ctx.box([24, H - (i % (n - 1) ? 8 : 0), 2.8], { at: [12, 0, lerp(-W / 2 + 2, W / 2 - 2, i / (n - 1))], zone: "case", kind: "alloy", r: 0.9 }));
  A(ctx.box([4, H + 12, W - 16], { at: [-20, 0, 0], zone: "bracket", kind: "powder", r: 1.2 }));
  [H / 2].forEach(function (q) { [-32, -22, -12, 11, 25, 39].forEach(function (z) { A(ctx.box([13, 13, 9], { at: [-8, q + 6, z], zone: "plugs", kind: "plastic", r: 1.6 })); }); });
  [1, -1].forEach(function (s) { [1, -1].forEach(function (v) { A(ctx.bolt([-8, v * (H / 2 - 22), s * (W / 2)], [0, 0, s], 6, { head: "button", washer: true })); }); });
  I.position.set(c[0], c[1] + 6, 0); I.rotation.z = -0.09; g.add(I); return g;
});

/* ================= wiring: over the battery, behind the head ================= */
add("wiring", "overBattery", function (ctx) {
  var g = new THREE.Group(), run = function (p, d, zone) { g.add(ctx.tube(p, d, { spline: true, step: 12, zone: zone, kind: "rubber", segs: 9 })); }, c = ctx.P.controllerCentre, x = c[0] - 1, y = c[1] + 6 + ctx.S.controllerBox[1] / 2 + 11;
  [-32, -22, -12].forEach(function (z, i) { run([[371, 366, z], [386, 380, z], [408, 408, z], [424, 455, z], [446, 512, z], [500, 583, z], [575, 634, z], [650, 660, z], [715, 662, z], [x - 4, y + 22, z], [x, y - 3, z]], 7.6, "phase" + "UVW"[i]); });
  run([[371, 366, -40], [386, 381, -40], [409, 409, -40], [425, 456, -40], [447, 513, -40], [500, 584, -40], [575, 634, -40], [650, 655, -40], [715, 652, -38], [x - 10, y + 6, -34]], 4.6, "signal");
  [[11, "power"], [25, "ground"]].forEach(function (q) { run([[672, 638, q[0]], [677, 656, q[0]], [700, 668, q[0]], [738, 656, q[0]], [x, y + 14, q[0]], [x, y - 3, q[0]]], 7.6, q[1]); });
  run([[x, y - 3, 39], [x, y + 16, 37], [752, 660, 22], [736, 705, 9], [726, 750, 6], [724, 790, -10], [742, 830, -24], [756, 868, -26], [782, 896, -24], [811, 911, -24]], 8.6, "loom");
  var q = ctx.P.chargePort; run([[q[0] + 2, q[1] - 14, 0], [q[0] + 18, q[1] - 6, 4], [636, 640, 8], [664, 642, 8]], 5.4, "charge");
  [[424, 455, 0.3], [575, 634, 1.05]].forEach(function (w) { g.add(ctx.box([11, 6, 38], { at: [w[0], w[1], -23.5], rot: [0, 0, Math.PI / 2 - w[2]], zone: "clips", kind: "plastic", r: 2 })); });
  return g;
});

/* rear brake hose with this frame's own route; the front hose is the shared one */
add("brakeHoses", "overSpar", function (ctx, p) {
  var h = window.BikeParts.get("brakeHoses", "hoses")(ctx, p || {}), g = new THREE.Group(), u = h.userData, d = (p && p.dia) || 5.4, kind = (p && p.kind) || "rubber", F = h.children.filter(function (c) { return c.userData.steer; })[0]; if (F) g.add(F);
  if (!u.hosePath || !u.hosePath.rear) return h;
  var R = u.hosePath.rear.map(function (q) { return q.isVector3 ? [q.x, q.y, q.z] : q; }), s = R[0], bj = u.banjo.rear;
  var way = [s, [s[0] + 1, s[1] - 1, s[2] + 26], [798, 936, -112], [784, 890, -80], [768, 842, -62], [752, 806, -53], [716, 770, -48], [650, 714, -48], [602, 688, -48], [545, 656, -46], [500, 618, -47], [455, 594, -48], [426, 556, -48], [404, 500, -48], [390, 440, -49], [372, 402, -58], [330, 396, -76], [262, 396, -88], [205, 368, -91], [140, 326, -90], [84, 308, -80], [46, 320, bj[2] - 1], [bj[0] + 4, bj[1] + 2, bj[2]]];
  var put = function (q) { return q[0] > 392 ? real("body", q) : real("arm", [q[0] - (q[0] < 160 ? 39 * (160 - q[0]) / 160 : 0), q[1] - (q[0] < 160 ? 12 * (160 - q[0]) / 160 : 0), q[2]]); };
  way = way.map(function (q, i) { return i < 2 || i === way.length - 1 ? q : put(q); });
  g.add(ctx.tube(way, d, { spline: true, step: 10, zone: "rear", kind: kind, segs: 9 }));
  g.add(ctx.cyl(s, way[1], d + 3, { zone: "fittings", kind: "steel", segs: 12 })); g.add(ctx.cyl([bj[0] - 4, bj[1], bj[2] + 3], [bj[0] + 4, bj[1] + 2, bj[2]], 12, { zone: "fittings", kind: "steel", segs: 14 }));
  [[716, 770, -48], [545, 656, -46], [404, 500, -48], [262, 396, -88], [140, 326, -90]].map(put).forEach(function (c) { g.add(ctx.sphere(d + 3.6, { at: c, zone: "fittings", kind: "black", segs: 12 })); });
  return g;
});

/* ================= white plastics ================= */
function edgeRoll(d, w, h) { var u = clamp(d / w, 0, 1); return h * (1 - Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)))); }
var SHROUD_Z = [[482, 99], [560, 106], [700, 113], [750, 119], [800, 135], [850, 141], [918, 141]], CREASE = [[480, 640], [610, 672], [705, 690], [760, 672], [840, 676], [918, 684]];
function shroudZ(x, y) { var c = soft(CREASE, x, 40), k = y - c, lean = k > 0 ? 0.24 * k : -0.05 * k; return soft(SHROUD_Z, x, 40) - Math.min(lean, 14) * (1 - ease(770, 850, x) * 0.8); }
function shroudPts(ctx) {
  var keep = { 0: 1, 11: 1, 18: 1 }; return round(panelOf(ctx, "shroud").sidePts.map(function (q, i) { return keep[i] ? [q[0], q[1], 1] : [q[0], q[1]]; }), 2);
}
add("sideShrouds", "point", function (ctx) {
  var g = new THREE.Group(), A = function (o) { g.add(o); }, p = shroudPts(ctx), raw = panelOf(ctx, "shroud").sidePts;
  SIDES.forEach(function (s) {
    A(ctx.panel(p, { side: s, thickness: 2.8, edge: 14, zone: "panel", kind: "plastic", zAt: function (x, y, d) { return s * (shroudZ(x, y) - edgeRoll(d, 26, 6)); } }));
    /* the top edge turns in over the frame */
    var secs = [], x, top = raw.slice(0, 5); for (x = 498; x <= 784; x += 19) {
      var y = tab(top, x), z = shroudZ(x, y) - 6, w = 26 * ease(620, 700, x) * (1 - 0.85 * ease(735, 790, x)) + 3;
      secs.push([[x, y - 5, s * (z + 1.2)], [x, y + 1, s * (z - 1)], [x, y + 4.5, s * (z - 6 - w * 0.12)], [x, y + 5, s * (z - 8 - w * 0.5)], [x, y + 2, s * (z - 8 - w)]]);
    }
    A(ctx.loft(secs, { open: true, thickness: 2.4, steps: 1, zone: "panel", kind: "plastic" }));
    [[752.9, 554.4], [697.4, 704.3], [526.8, 636.8]].forEach(function (q) { var z = shroudZ(q[0], q[1]); A(ctx.lathe([[3.5, -3], [10, -3], [9, 1.6], [3.5, 1.6]], { axis: [0, 0, s], at: [q[0], q[1], s * z], zone: "trim", kind: "plastic", closed: true, segs: 22 })); A(ctx.bolt([q[0], q[1], s * (z + 1.6)], [0, 0, s], 6, { head: "button" })); });
  });
  return g;
});

var SIDE_Z = [[78, 63], [130, 67], [200, 75], [330, 91], [400, 95], [486, 98]];
function sideZ(x, y) { var c = tab([[78, 716], [317, 668], [486, 636]], x), k = y - c; return soft(SIDE_Z, x, 40) - (k > 0 ? Math.min(0.2 * k, 4) : Math.min(-0.04 * k, 6)); }
function sidePts(ctx) { return round(panelOf(ctx, "sidePanel").sidePts.map(function (q, i) { return i === 0 || i === 2 || i === 3 || i === 10 ? [q[0], q[1], 1] : [q[0], q[1]]; }), 2); }
add("sidePanels", "leg", function (ctx) {
  var g = new THREE.Group(), p = sidePts(ctx);
  SIDES.forEach(function (s) {
    g.add(ctx.panel(p, { side: s, thickness: 2.6, edge: 15, zone: "side", kind: "plastic", zAt: function (x, y, d) { return s * (sideZ(x, y) - edgeRoll(d, 24, 5)); } }));
    [[318.7, 526.1], [422.1, 641.7], [127.1, 688.1]].forEach(function (q) { var z = sideZ(q[0], q[1]); g.add(ctx.lathe([[3, -3], [9, -3], [8, 1.4], [3, 1.4]], { axis: [0, 0, s], at: [q[0], q[1], s * z], zone: "trim", kind: "plastic", closed: true, segs: 20 })); g.add(ctx.bolt([q[0], q[1], s * (z + 1.4)], [0, 0, s], 6, { head: "button" })); });
    /* stand-offs back to the subframe */
    [[318.7, 526.1, 72], [127.1, 688.1, 58], [422.1, 641.7, 70]].forEach(function (q) { g.add(boss(ctx, q[0], q[1], s, q[2], sideZ(q[0], q[1]) - 2.8, 12, "trim", "plastic")); });
  });
  return g;
});

add("tail", "blade", function (ctx) {
  var g = new THREE.Group(), top = [[-181.6,767.5],[-98.8,761.4],[-38.9,755.2],[21.1,748.0],[79.1,739.7],[111.2,733.7]], bot = [[-161.0,758.2],[-80.0,742.1],[-19.5,727.8],[41.0,702.9],[81.2,684.4],[100.7,694.4],[130.1,701.8]], x0 = top[0][0], W = [[x0, 9], [x0 + 12, 19], [x0 + 38, 30], [x0 + 90, 42], [0, 53], [60, 59], [112, 61]];
  var xs = [x0 + 1, x0 + 6, x0 + 16, x0 + 34, x0 + 62, x0 + 98, -48, -14, 18, 44, 62, 78, 96], F = [-1, -0.985, -0.94, -0.8, -0.55, -0.28, 0, 0.28, 0.55, 0.8, 0.94, 0.985, 1];
  g.add(ctx.loft(xs.map(function (x) {
    var a = soft(top, x, 8), b = Math.min(tab(bot, x), a - 2.5), w = tab(W, x), rib = 2.4 * ease(x0 + 12, x0 + 80, x);
    return F.map(function (f) { var u = Math.abs(f), y = u > 0.93 ? lerp(a - 7, b, (u - 0.93) / 0.07) : a - 7 * Math.pow(u / 0.93, 3) + (u < 0.2 ? rib : 0) - (u > 0.5 && u < 0.6 ? 0 : 0); return [x, Math.max(y, b), f * w]; });
  }), { open: true, thickness: 2.6, steps: 2, zone: "tail", kind: "plastic", crease: 30 }));
  /* under-tray that the tail bolts to */
  g.add(ctx.plate([[20, -40], [62, -42], [62, 42], [20, 40], [-40, 26], [-40, -26]], 4, { zone: "insert", kind: "plastic", at: [0, 748, 0], rot: [PI / 2, -0.2, 0] }));
  SIDES.forEach(function (s) { [[62, 716], [20, 730]].forEach(function (q) { g.add(ctx.bolt([q[0], q[1], s * (tab(W, q[0]) - 0.2)], [0, 0, s], 6, { head: "button", washer: true })); }); });
  return g;
});

function shift(L) { return L.map(function (q, i) { return [q[0] + (i < 2 ? 8 + 8 * i : i < 4 ? 20 : 14), q[1] + Math.max(0, i - 4) * 9]; }); }
add("rearFender", "flap", function (ctx) {
  var g = new THREE.Group(), mid = shift([[262, 594], [252, 576], [241, 546], [226, 512], [215, 470], [205, 424], [197, 388], [192, 366]]), hw = [40, 44, 46, 46, 45, 44, 41, 34], F = [-1, -0.92, -0.6, -0.3, 0, 0.3, 0.6, 0.92, 1];
  g.add(ctx.loft(mid.map(function (m, i) { return F.map(function (f) { var u = Math.abs(f); return [m[0] - 3 + 7 * u * u - (u > 0.95 ? 5 : 0) + (u === 0.3 ? -2 : 0), m[1], f * hw[i]]; }); }), { open: true, thickness: 3, steps: 3, zone: "flap", kind: "plastic" }));
  SIDES.forEach(function (s) { var C = ctx.geo.subframeTubes ? tubeOf(ctx, "subframeTubes", "subCross").pts[0] : [262, 582]; g.add(ctx.box([16, 20, 18], { at: [C[0] - 7, C[1] - 1, s * 26], rot: [0, 0, -0.35], zone: "flap", kind: "plastic", r: 3 })); g.add(ctx.bolt([C[0] - 14, C[1] + 2, s * 26], [-1, 0.36, 0], 6, { head: "button", washer: true })); });
  return g;
});

/* ================= plain grey fields and thin blue lines on the white panels. No words, no logos ================= */
add("graphics", "lines", function (ctx) {
  var g = new THREE.Group(), sh = !ctx.partParams("sideShrouds").none, sp = !ctx.partParams("sidePanels").none;
  function skin(p, zf, zone, s, lift) { g.add(ctx.panel(p, { side: s, thickness: 0.5, edge: 13, zone: zone, kind: "plastic", zAt: function (x, y) { return s * (zf(x, y) + (lift || 1.3)); } })); }
  function line(c, w) { var a = c.map(function (q, i) { var u = c[Math.max(0, i - 1)], v = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]), k = w / 2 * (i === 0 || i === c.length - 1 ? 0.25 : 1); return [[q[0] - (v[1] - u[1]) / l * k, q[1] + (v[0] - u[0]) / l * k], [q[0] + (v[1] - u[1]) / l * k, q[1] - (v[0] - u[0]) / l * k]]; }); return a.map(function (q) { return q[0]; }).concat(a.map(function (q) { return q[1]; }).reverse()); }
  function curve(c) { return new THREE.CatmullRomCurve3(c.map(function (q) { return new THREE.Vector3(q[0], q[1], 0); }), false, "centripetal").getPoints(c.length * 5).map(function (v) { return [v.x, v.y]; }); }
  var P1 = shroudPts(ctx), P2 = sidePts(ctx), sz = function (x, y) { return shroudZ(x, y) - edgeRoll(edge(P1, x, y), 26, 6); }, pz = function (x, y) { return sideZ(x, y) - edgeRoll(edge(P2, x, y), 24, 5); };
  SIDES.forEach(function (s) {
    if (sh) {
      skin([[528.9, 684.2], [603.3, 707.9], [670.4, 727.7], [704.5, 717.5], [791.4, 699.3], [865.0, 684.6], [829.8, 668.5], [754.9, 660.7], [713.3, 672.7], [696.1, 681.5], [613.6, 677.3], [552.7, 673.6]], sz, "field", s); skin([[543.4, 666.9], [613.6, 675.6], [693.4, 680.7], [717.1, 672.0], [693.8, 667.6], [613.9, 666.2]], sz, "line", s, 1.7);
    }
    if (sp) {
      skin([[144.8, 687.2], [197.7, 672.5], [243.7, 634.7], [310.6, 566.9], [363.9, 506.4], [354.4, 504.3], [326.2, 522.5], [282.3, 555.6], [223.4, 609.3], [180.3, 650.0]], pz, "dark", s); skin([[177.4, 648.0], [223.4, 609.3], [282.3, 555.6], [309.7, 531.6], [304.1, 526.7], [274.8, 549.7], [216.1, 599.5], [174.8, 642.2]], pz, "line", s, 1.7); skin([[239.1, 647.4], [290.9, 632.8], [354.3, 610.8], [349.2, 589.8], [367.7, 542.7], [356.1, 548.1], [311.3, 584.8]], pz, "field", s); skin([[243.9, 694.0], [318.3, 683.8], [380.4, 673.2], [423.5, 662.1], [383.6, 660.0], [318.6, 674.3]], pz, "dark", s);
    }
  });
  return g;
});

/* ================= silver guide plate over the front sprocket, below the arm (right) ================= */
add("chainGuide", "plate", function (ctx) {
  var g = new THREE.Group(), o = [[278.1, 346.7], [291.6, 362.1], [343.6, 381.4], [411.1, 402.6], [424.5, 393.9], [420.7, 374.6], [408.2, 359.2], [395.7, 341.9], [374.5, 331.3], [351.3, 335.1], [342.7, 346.7], [334.0, 359.2], [310.9, 353.4], [297.4, 340.9], [283.9, 339.0]], b = [[395.7, 377.5], [298.4, 358.3]];
  g.add(ctx.plate(o, 4, { z: 66, zone: "guide", kind: "alloy", bevel: 1.2, smooth: true, holes: [{ at: [364.8, 351.5], r: 9 }, { at: [384.1, 349.6], r: 6 }] }));
  g.add(ctx.plate(o, 3, { z: 34, zone: "guide", kind: "alloy", bevel: 1, smooth: true }));
  b.forEach(function (q) { g.add(ctx.cyl([q[0], q[1], 33], [q[0], q[1], 68], 13, { zone: "guide", kind: "alloy", segs: 16 })); g.add(ctx.bolt([q[0], q[1], 68], [0, 0, 1], 8, { head: "flange" })); });
  return g;
});

/* ================= front fender: the shared moulding with a dark gray top laid on it; edge and nose stay white ================= */
add("frontFender", "twoTone", function (ctx, p) {
  var g = window.BikeParts.get("frontFender", "mx")(ctx, Object.assign({}, p, { wedges: false })), R = new THREE.Raycaster(), M = [], nx = ctx.light ? 14 : 34, nz = ctx.light ? 7 : 13, x0 = 984, x1 = 1262, i, j;
  g.updateMatrixWorld(true); g.traverse(function (m) { if (m.isMesh && m.userData.zone === "fender") M.push(m); });
  var S = M.map(function (m) { var c = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); c.matrixAutoUpdate = false; c.matrixWorld.copy(m.matrixWorld); return c; });
  function hit(x, z) { R.set(new THREE.Vector3(x, 1000, z), new THREE.Vector3(0, -1, 0)); var h = R.intersectObjects(S, false)[0]; return h ? h.point.y : null; }
  function half(x) { var a = 5, b = 90, k; for (k = 0; k < 9; k++) { var m = (a + b) / 2; if (hit(x, m) === null) b = m; else a = m; } return a; }
  if (!S.length) return g;
  var P = []; for (i = 0; i <= nx; i++) { var u = i / nx, x = lerp(x0, x1, u), w = half(x) * lerp(0.9, 0.66, u) * (1 - ease(0.8, 1, u) * 0.7), r = []; for (j = 0; j <= nz; j++) { var z = lerp(-w, w, j / nz), y = hit(x, z); r.push([x, y === null ? (r.length ? r[r.length - 1][1] : 760) : y + 1, z]); } P.push(r); }
  var pos = [], idx = []; P.forEach(function (r) { r.forEach(function (q) { pos.push(q[0], q[1], q[2]); }); });
  for (i = 0; i < nx; i++) for (j = 0; j < nz; j++) { var a = i * (nz + 1) + j, b = a + nz + 1; idx.push(a, a + 1, b + 1, a, b + 1, b); }
  var G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); g.add(ctx.mesh(G, "top", "plastic")); return g;
});
})();
