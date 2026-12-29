/* ============================================================================
   core.js  -  BikeParts registry, ctx helpers, BikeCore viewer   (three r128)
   ============================================================================
   REGISTRY
     BikeParts.add(slotId, familyId, build)      build(ctx, params) -> THREE.Group
     BikeParts.preview(slotId, familyId, params) -> THREE.Group, no viewer needed (for tests)
     BikeParts.triangles(object3d)               -> triangle count, instances included
     BikeParts.deps.mySlot = ["otherSlot",...]   rebuild mySlot when one of those changes. Not needed
                                                 if you read them with ctx.partParams / paramsOf.
                                                 BikeParts.wheelDeps works the same way.

   COORDINATES: bike mm. +X forward, +Y up, +Z rider's right. Model in place.

   CTX (everything returns something you must group.add(), points are [x,y,z] or Vector3)
     ctx.geo            BIKE_GEO with defaults filled in. ctx.P = ctx.geo.points, ctx.S = ctx.geo.sizes
     ctx.slot, ctx.params, ctx.catalog
     ctx.light          true on phones. ctx.segScale (= ctx.detail) = share of round segments: 1 full, 0.55, 0.45. The shape
                        makers below follow it, and every finished mesh is thinned out to about 0.6 mm anyway.
     ctx.partParams(slotId) {family, params, none} of the variant now selected in any slot
     ctx.paramsOf(slotId)   its params object only, or null for "none"
     ctx.head           {origin:Vector3, dir:Vector3 (unit, pointing up the steerer)}
     ctx.mat(zone,kind) shared material. kind: powder steel alloy rubber plastic vinyl glass copper
                        black, plus lamp (glows) screen (dark glossy). Never set its colour yourself;
                        colour and finish come from the zone. Call it as often as you like (cached).
     ctx.matOf(slot,zone,kind)  the same for a zone of another slot
     ctx.mesh(geometry, zone, kind, {at,rot})    Mesh with userData.zone set. rot = [rx,ry,rz] radians
     ctx.group(...children)

   All mesh makers below take opts.zone (default: first zone of the slot) and opts.kind
   (default "powder"), also opts.at [x,y,z] and opts.rot [rx,ry,rz] radians.
     ctx.tube(pts, dia, {bend, segs, spline, caps, wall, rect:[w,h,r], up:[..], closed, step})
         Smooth tube along points. bend = centreline radius at each corner (default 2*dia, limited to
         fit). spline:true = curve through the points (hoses, wires). dia: number, [start,end] or
         f(t 0..1). wall = open hollow ends. rect = box section w (along up) x h with corner radius r.
     ctx.cyl(a, b, dia, {segs})                  cylinder between two points; dia may be [a,b]
     ctx.box([lx,ly,lz], {r, at, rot})           rounded box, centred on at
     ctx.sphere(dia, {at, segs})
     ctx.lathe(profile, {axis, at, segs, arc, start, crease, closed})
         profile [[radius, height],...] spun about axis ("x" "y" "z" or vector; default "z", the axle).
         height runs along +axis from at. closed:true joins last to first (rim, tyre sections).
         Closed ones face outwards whichever way they are listed; for an open one, height must rise
         along the outer face (start at the bottom centre, go out, up, and back in to the axis).
     ctx.plate(outline, depth, {holes, bevel, at, rot, z, curve, smooth})
         outline [[x,y],...] or THREE.Shape, extruded along +Z, centred on z (default 0).
         holes: [{at:[x,y], r}, or [[x,y],...]]. smooth:true rounds the outline through its points.
     ctx.panel(outline, {z, side, thickness, crown, crownW, edge, zAt:f(x,y,d), smooth, holes})
         Curved body panel from a side view outline. z = outermost face, side +1 right / -1 left.
         crown = how far the edge turns in (mm) over crownW mm. zAt overrides (d = mm to the edge).
     ctx.loft(sections, {thickness, open, caps, steps, ringSteps, segs, crease, side})
         sections: rings of points, equal counts (or segs to resample). Skinned smoothly in order.
         closed ring by default. thickness = wall (mm) with open ends; none = solid with caps.
         open:true = open profiles (fenders, trays): needs thickness; the points are the outer face.
         steps = extra smoothing between sections (default 4, 1 = none), ringSteps same around the ring.
     ctx.bolt(pos, dir, size, {head, len, washer, nut, zone, kind})
         size = thread mm (8 = M8). dir points out of the head. pos is the face it sits on.
         head: "hex" "button" "socket" "flange". Default zone "bolts", kind "steel". Instanced for you.
     ctx.weld(pos, dir, dia, {r, normal})        rippled bead round a tube of dia running along dir,
         cut by the plane with this normal (default dir) so slanted joints get an oval bead.
     ctx.instances(geometry, matrices, {zone, kind})   InstancedMesh from Matrix4[] (spokes, links, knobs)
     ctx.matrix(pos, dirOrQuat, scale, up)             Matrix4 with local +Y turned to dir
     ctx.mirrorZ(object)     copy mirrored to the other side (add both)
     ctx.rng()               0..1 seeded by slot and family; ctx.rng.range(a,b), ctx.rng.pick(array)
     ctx.geoOf.*             tube lathe plate panel loft box weld bolt: same arguments, bare geometry

   MOTION. Wheels, discs and sprockets spin and front slots steer on their own. Exceptions go on a
   DIRECT child of your group:
     child.userData.steer    = true|false              e.g. the front hose inside brakeHoses
     child.userData.spinAxis = {point:[x,y,z], ratio}  ratio = turns per rear wheel turn (0 = still)
     child.userData.spin     = "front"|"rear"|"drive"|false   shorthand for the same thing
     child.userData.onSpin   = (travelMm, obj) => {}   e.g. chain links; travel along the chain
   spinAxis or spin on the group itself applies to every child without its own.
   Hoses and cables from the bars to the frame bend with the steering by themselves in brakeHoses and wiring; for another
   slot set group.userData.flex = true, and false on a mesh or group that must not.
   Plain meshes that share a material are merged per slot after build (userData.noMerge = true stops
   that). Own materials (canvas texture) are allowed and are kept as they are. userData.keepWhole =
   true on an object keeps its whole subtree untouched.

   VIEWER = BikeCore.create(container, state, {geo, catalog, quality, view, accent, exposure, label, onProgress(done,total)})
     geo and catalog: this bike's. Left out, window.BIKE_GEO and window.BIKE_CATALOG are used.
     The contract's methods, plus: ready (promise), views, selected(), settle() (finish all motion and
     draw now, for tests), screenPoint(slot) {x,y}, onSpinStop (set a function), failed (text when
     there is no WebGL). view/focus take a second argument true for no animation.
     setBike({geo, catalog, state}) -> promise, done when all of the new bike is on. The old bike is freed first.
         Selection, explode, steer, x-ray, isolate and wheel spin go back to rest; the camera view name stays.
         Two calls in a row: the last one wins and both promises end. viewer.ready is the newest promise.
         Slots missing from the catalog are not drawn. An unknown variant id, or one that fails, shows the stock part.
     progress(cb): cb(0..1), at once and as parts go on; returns an unsubscribe function.
     quality("auto"|"light"|"full"); quality() -> {setting, active, level, dpr}. Auto is light on phones, tablets and
         weak or software graphics (headless test browsers too: pass quality:"full" to judge full parts), and steps
         down when moving frames stay slow.
     thumb(w, h, {background, view, quality}) -> JPEG data URL of the stock bike, whatever is on it now.
     onPick(cb): cb(slotId|null, {slot, zone, point:[bike mm]}|null); returns an unsubscribe function.
     steer(deg): + is a left turn, limit 42. snapshot(w,h): transparent PNG; {background:"#fff"} JPEG (light: 2048 at most).
     breakdown(slotId|null): opens one part into the pieces of BikeInside (true), or just isolates it (false). null closes it.
     breakdownInfo() -> {title, label, warning} of the open part: show label and warning beside it.
     breakdownAmount(0..1): how far apart, 0.7 at first and kept. pieces() -> [{id, name, does, order, screen:[x,y] CSS px,
         shown}] follow the camera, so read them every frame while labels are up. onPick hits also carry piece: id.
     Still picture: a moment after the last movement the view is averaged from 24 (light: 12) frames with soft shadows and smooth
         edges. Off on software graphics unless {fine:true} in create. settle({fine:true}), snapshot(w,h,{fine}), thumb(w,h,{fine})
         draw it at once.
     room("studio"|"dark"|"garage"|"golden"|"none"): the place round the bike, light and mirror picture included; room() -> the one in use; opts.room
         in create, "studio" when left out. "none" is see-through, as before. BikeCore.rooms -> [{id, name}]. snapshot and thumb leave the room out
         (snapshot(w,h,{room:true}) keeps it).
     showroom(true|false, {room:"dark", view:"hero", turn:true, steer:0}): the bike alone with all its parts, a slow turn until it is touched
         (onSpinStop is called then). It puts back the room, view, x-ray and so on when switched off. showroom() -> true|false. Hide the page's own buttons.
     photo({w, h, transparent, angle, tilt, room, type, quality, pad}) -> Promise<Blob>, longest side 2560 at most. angle: a view name, degrees round the bike
         (0 right side, 90 front, 180 left, 270 back) or nothing for the picture on screen. JPEG, or PNG when transparent. One at a time.
     The named views keep the bike clear of buttons, links and headings that lie over the picture; opts.avoid = a selector for others, or false.
     Finishes besides the contract's: brushed, cast, carbon, forged. A part whose name says carbon wears the weave until it is painted. chrome works on every kind of part.
     stats().memory: bytes on the graphics card {geometry, textures, targets, screen, largest (texture side)}.
     state.seatCfg (optional): seat from SeatEngine.buildSeatGroup; colour edits go through its set().
     BikeParts.wheelRadii(partParams, geo) -> {front, rear}: the bike is dropped and pitched so both tyres
     touch the ground; an end without a tyre keeps its height.
     Touch: one finger turns, two fingers zoom and pan, a swipe outside the picture scrolls the page. Drawing stops while
     the tab is hidden. If the browser drops the graphics the picture comes back, on a new canvas if need be (viewer.canvas).
   ============================================================================ */
(function () {
"use strict";
var W = window;

/* ---------- geometry defaults (used only where geometry.js lacks a key) ---------- */
var GEO_DEFAULT = {
  points: { rearAxle:[0,241,0], frontAxle:[1060,241,0], headTop:[846,740,0], headBottom:[892,620,0], swingPivot:[345,300,0],
    motorCentre:[420,300,0], driveSprocket:[420,300,-70], rearSprocket:[0,241,-70], shockTop:[330,520,0], shockBottom:[250,310,0],
    pegL:[380,270,-150], pegR:[380,270,150], kickstandPivot:[350,240,-90], seatNose:[600,690,0], seatTail:[60,720,0],
    barClamp:[830,790,0], forkLowerClamp:[900,600,0], controllerCentre:[330,600,0], batteryCentre:[560,500,0], tailTip:[-120,740,0],
    frontFenderCentre:[1010,560,0], headlightCentre:[960,700,0], displayCentre:[850,820,0] },
  sizes: { rakeDeg:21, forkTubeDia:41, forkSpacing:180, frontTireOD:482, frontTireW:70, rearTireOD:482, rearTireW:80, frontRimIn:14,
    rearRimIn:12, discFront:190, discRear:180, barWidth:730, frameTube:32, motorDia:180, motorW:130, batteryBox:[300,200,150],
    controllerBox:[180,60,100], chainPitch:12.7, driveTeeth:12, drivenTeeth:48, headTubeLen:120 },
  frameTubes: [], swingarmTubes: [], bodyPanels: [], confidence: {}
};
function getGeo(g) {
  g = g || W.BIKE_GEO || {}; var out = {}, k, D = GEO_DEFAULT.points, P = g.points || {}, d = {};
  for (k in g) out[k] = g[k];
  // points the file lacks are stretched to this bike's wheelbase and steering head height
  var x0 = P.rearAxle ? P.rearAxle[0] : 0, sx = P.rearAxle && P.frontAxle ? (P.frontAxle[0] - x0) / D.frontAxle[0] : 1, sy = P.headTop ? P.headTop[1] / D.headTop[1] : 1;
  for (k in D) d[k] = [x0 + D[k][0] * sx, D[k][1] * sy, D[k][2]];
  out.points = Object.assign(d, P);
  out.sizes = Object.assign({}, GEO_DEFAULT.sizes, g.sizes || {});
  ["frameTubes", "swingarmTubes", "bodyPanels"].forEach(function (n) { out[n] = g[n] || []; });
  out.confidence = g.confidence || {};
  return out;
}

/* ---------- quality levels ----------
   0 full, 1 light (phones, tablets, weak graphics), 2 lighter still. seg = share of the round segments,
   tol = mm a corner may move when a part is thinned out, cap = triangles for the whole bike. */
var LEVEL = [{ seg: 1, tol: 0, cap: 0, dpr: 2, shadow: 2048, contact: 512, tex: 4096, shot: 4096, fine: 24 }, { seg: 0.55, tol: 0.6, cap: 150000, dpr: 1.5, shadow: 1024, contact: 384, tex: 1024, shot: 2560, fine: 16 }, { seg: 0.45, tol: 1.1, cap: 110000, dpr: 1, shadow: 512, contact: 256, tex: 1024, shot: 2048, fine: 0 }];
var SEG = 1;                                   // set while a part is being built
function segCut(n, lo) { return SEG === 1 || n <= lo ? n : Math.max(lo, Math.round(n * SEG)); }

/* ---------- small maths ---------- */
function V(p) { return p && p.isVector3 ? p.clone() : new THREE.Vector3(p[0], p[1], p[2] || 0); }
function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function makeRng(seed) {
  var a = hashStr(String(seed)) || 1;
  var f = function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.range = function (lo, hi) { return lo + (hi - lo) * f(); };
  f.pick = function (arr) { return arr[Math.floor(f() * arr.length)]; };
  return f;
}
function axisVec(a) {
  if (a === "x") return new THREE.Vector3(1, 0, 0);
  if (a === "y") return new THREE.Vector3(0, 1, 0);
  if (!a || a === "z") return new THREE.Vector3(0, 0, 1);
  return V(a).normalize();
}
function catmull(a, b, c, d, t) {
  var t2 = t * t, t3 = t2 * t, r = [0, 0, 0];
  for (var i = 0; i < 3; i++) r[i] = 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t2 + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t3);
  return r;
}
function arr3(p) { return p.isVector3 ? [p.x, p.y, p.z] : [p[0], p[1], p[2] || 0]; }
function smoothList(pts, steps, closed) {
  if (steps <= 1 || pts.length < 3) return pts;
  var n = pts.length, out = [], last = closed ? n : n - 1;
  function at(i) { return closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]; }
  for (var i = 0; i < last; i++) for (var s = 0; s < steps; s++) out.push(catmull(at(i - 1), at(i), at(i + 1), at(i + 2), s / steps));
  if (!closed) out.push(pts[n - 1]);
  return out;
}
function resampleRing(pts, segs, closed) {
  var n = pts.length, acc = [0], i, m = closed ? n : n - 1;
  for (i = 0; i < m; i++) { var a = pts[i], b = pts[(i + 1) % n]; acc.push(acc[i] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
  var L = acc[m], out = [], k = 0, cnt = closed ? segs : segs - 1;
  for (i = 0; i < segs; i++) {
    var d = L * i / cnt; while (k < m - 1 && acc[k + 1] < d) k++;
    var f = (d - acc[k]) / Math.max(1e-9, acc[k + 1] - acc[k]), p = pts[k], q = pts[(k + 1) % n];
    out.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f]);
  }
  return out;
}

/* ---------- triangle soup -> indexed geometry with creased normals ---------- */
function soupGeo(P, creaseDeg) {
  var nT = P.length / 9, cosC = Math.cos((creaseDeg == null ? 38 : creaseDeg) * Math.PI / 180);
  var FN = new Float32Array(nT * 3), AR = new Float32Array(nT * 3), map = new Map(), id = new Int32Array(nT * 3), lists = [], t, c, i;
  for (t = 0; t < nT; t++) {
    var o = t * 9, ux = P[o + 3] - P[o], uy = P[o + 4] - P[o + 1], uz = P[o + 5] - P[o + 2], vx = P[o + 6] - P[o], vy = P[o + 7] - P[o + 1], vz = P[o + 8] - P[o + 2];
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz);
    if (l > 1e-9) { FN[t * 3] = nx / l; FN[t * 3 + 1] = ny / l; FN[t * 3 + 2] = nz / l; }
    for (c = 0; c < 3; c++) {
      var q = o + c * 3, key = ((Math.round(P[q] * 20) + 65536) * 131072 + (Math.round(P[q + 1] * 20) + 65536)) * 131072 + (Math.round(P[q + 2] * 20) + 65536);
      i = map.get(key); if (i === undefined) { i = lists.length; map.set(key, i); lists.push([]); }
      id[t * 3 + c] = i;
      if (l > 1e-9) {
        var a = o + ((c + 1) % 3) * 3, b = o + ((c + 2) % 3) * 3;
        var ax = P[a] - P[q], ay = P[a + 1] - P[q + 1], az = P[a + 2] - P[q + 2], bx = P[b] - P[q], by = P[b + 1] - P[q + 1], bz = P[b + 2] - P[q + 2];
        var d = (ax * bx + ay * by + az * bz) / Math.max(1e-12, Math.hypot(ax, ay, az) * Math.hypot(bx, by, bz));
        AR[t * 3 + c] = Math.acos(Math.max(-1, Math.min(1, d))) * (l + 0.02);
        lists[i].push(t * 3 + c);
      }
    }
  }
  var pos = [], nor = [], idx = [], made = new Array(lists.length);
  for (t = 0; t < nT; t++) {
    if (!FN[t * 3] && !FN[t * 3 + 1] && !FN[t * 3 + 2]) continue;
    for (c = 0; c < 3; c++) {
      i = id[t * 3 + c]; var L = lists[i], sx = 0, sy = 0, sz = 0;
      for (var j = 0; j < L.length; j++) {
        var f = (L[j] / 3) | 0;
        if (FN[f * 3] * FN[t * 3] + FN[f * 3 + 1] * FN[t * 3 + 1] + FN[f * 3 + 2] * FN[t * 3 + 2] >= cosC) { var w = AR[L[j]]; sx += FN[f * 3] * w; sy += FN[f * 3 + 1] * w; sz += FN[f * 3 + 2] * w; }
      }
      var sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
      var M = made[i] || (made[i] = []), hit = -1;
      for (j = 0; j < M.length; j++) { var v = M[j]; if (nor[v * 3] * sx + nor[v * 3 + 1] * sy + nor[v * 3 + 2] * sz > 0.9995) { hit = v; break; } }
      if (hit < 0) { hit = pos.length / 3; var s = t * 9 + c * 3; pos.push(P[s], P[s + 1], P[s + 2]); nor.push(sx, sy, sz); M.push(hit); }
      idx.push(hit);
    }
  }
  return rawGeo(pos, nor, idx);
}
function rawGeo(pos, nor, idx) {
  var g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nor), 3));
  g.setIndex(new THREE.BufferAttribute(pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
  return g;
}
function tri(S, a, b, c, flip) { if (flip) { var t = b; b = c; c = t; } S.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
function quad(S, a, b, c, d, flip) { tri(S, a, b, c, flip); tri(S, a, c, d, flip); }

/* ---------- tube path: fillet the corners ---------- */
function filletPath(pts, bend, step) {
  var P = pts.map(V), out = [P[0].clone()], n = P.length;
  for (var i = 1; i < n - 1; i++) {
    var a = P[i - 1].clone().sub(P[i]), b = P[i + 1].clone().sub(P[i]), la = a.length(), lb = b.length();
    if (la < 1e-6 || lb < 1e-6) continue;
    a.divideScalar(la); b.divideScalar(lb);
    var ang = Math.PI - Math.acos(Math.max(-1, Math.min(1, a.dot(b))));
    if (ang < 0.02 || ang > 3.1) { out.push(P[i].clone()); continue; }
    var room = Math.min(la * (i === 1 ? 0.98 : 0.49), lb * (i === n - 2 ? 0.98 : 0.49));
    var t = Math.min(bend * Math.tan(ang / 2), room), r = t / Math.tan(ang / 2);
    var bis = a.clone().add(b).normalize(), cen = P[i].clone().addScaledVector(bis, r / Math.cos(ang / 2));
    var s = P[i].clone().addScaledVector(a, t).sub(cen), ax = new THREE.Vector3().crossVectors(a, b).normalize().negate();
    var k = Math.max(2, Math.ceil(ang / (step || 0.16)));
    for (var j = 0; j <= k; j++) out.push(s.clone().applyAxisAngle(ax, ang * j / k).add(cen));
  }
  out.push(P[n - 1].clone());
  return out.filter(function (p, i) { return i === 0 || p.distanceTo(out[i - 1]) > 0.01; });
}
function sectionRect(w, h, r) {
  r = Math.min(r || 1, w / 2 - 0.01, h / 2 - 0.01); var o = [], c = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (var q = 0; q < 4; q++) for (var j = 0; j <= 4; j++) { var a = (q + j / 4) * Math.PI / 2; o.push([c[q][0] * (w / 2 - r) + Math.cos(a) * r, c[q][1] * (h / 2 - r) + Math.sin(a) * r, Math.cos(a), Math.sin(a)]); }
  return o;
}
function tubeGeo(pts, dia, o) {
  o = o || {};
  var d0 = typeof dia === "number" ? dia : Array.isArray(dia) ? Math.max(dia[0], dia[1]) : dia(0.5), path;
  if (o.spline) {
    var cv = new THREE.CatmullRomCurve3(pts.map(V), !!o.closed, "centripetal");
    var len = cv.getLength(); path = cv.getSpacedPoints(Math.min(160, Math.max(6, Math.round(len / Math.max(6, (o.step || d0 * 1.2))))));
    if (o.closed) path.pop();
  } else path = filletPath(pts, o.bend == null ? d0 * 2 : o.bend, o.stepAngle);
  var n = path.length, i, j, T = [], acc = [0], pos = [], nor = [], idx = [];
  for (i = 1; i < n; i++) acc.push(acc[i - 1] + path[i].distanceTo(path[i - 1]));
  for (i = 0; i < n; i++) {
    var p0 = o.closed ? path[(i - 1 + n) % n] : path[Math.max(0, i - 1)], p1 = o.closed ? path[(i + 1) % n] : path[Math.min(n - 1, i + 1)];
    T.push(p1.clone().sub(p0).normalize());
  }
  var up = o.up ? V(o.up) : (Math.abs(T[0].y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0));
  var U = up.sub(T[0].clone().multiplyScalar(up.dot(T[0]))).normalize(), q = new THREE.Quaternion();
  var segs = segCut(o.segs || Math.max(8, Math.min(24, Math.round(8 + d0 * 0.28))), 8);
  var sec = [];
  if (o.rect) sec = sectionRect(o.rect[0], o.rect[1], o.rect[2] == null ? 4 : o.rect[2]);
  else for (j = 0; j < segs; j++) { var a = j / segs * Math.PI * 2; sec.push([Math.cos(a), Math.sin(a), Math.cos(a), Math.sin(a)]); }
  var m = sec.length, total = acc[n - 1] || 1, rings = [];
  function rad(t) { return o.rect ? 1 : (typeof dia === "number" ? dia : Array.isArray(dia) ? dia[0] + (dia[1] - dia[0]) * t : dia(t)) / 2; }
  for (i = 0; i < n; i++) {
    if (i) { q.setFromUnitVectors(T[i - 1], T[i]); U.applyQuaternion(q); U.sub(T[i].clone().multiplyScalar(U.dot(T[i]))).normalize(); }
    var B = new THREE.Vector3().crossVectors(T[i], U), r = rad(acc[i] / total);
    rings.push({ p: path[i], u: U.clone(), b: B, t: T[i], r: r });
  }
  function ring(R, k, dir) {
    var s = pos.length / 3;
    for (var j = 0; j < m; j++) { var c = sec[j]; for (var x = 0; x < 3; x++) pos.push(R.p.getComponent(x) + (R.u.getComponent(x) * c[0] + R.b.getComponent(x) * c[1]) * R.r * k); for (x = 0; x < 3; x++) nor.push((R.u.getComponent(x) * c[2] + R.b.getComponent(x) * c[3]) * dir); }
    return s;
  }
  function skin(a, b, flip) { for (var j = 0; j < m; j++) { var k = (j + 1) % m; if (flip) idx.push(a + j, b + j, a + k, a + k, b + j, b + k); else idx.push(a + j, a + k, b + j, a + k, b + k, b + j); } }
  function flat(s, R, sg) { for (var k = s * 3; k < pos.length; k += 3) { nor[k] = R.t.x * sg; nor[k + 1] = R.t.y * sg; nor[k + 2] = R.t.z * sg; } }
  var st = rings.map(function (R) { return ring(R, 1, 1); });
  for (i = 0; i < n - 1; i++) skin(st[i], st[i + 1]);
  if (o.closed) skin(st[n - 1], st[0]);
  else if (o.wall) {
    var ki = function (R) { return Math.max(0.1, 1 - o.wall / (o.rect ? Math.min(o.rect[0], o.rect[1]) / 2 : R.r)); };
    var inn = rings.map(function (R) { return ring(R, ki(R), -1); });
    for (i = 0; i < n - 1; i++) skin(inn[i], inn[i + 1], true);
    [0, n - 1].forEach(function (e) { var s = pos.length / 3, R = rings[e]; ring(R, 1, 1); ring(R, ki(R), 1); flat(s, R, e ? 1 : -1); skin(s, s + m, !e); });
  } else if (o.caps !== false) {
    [0, n - 1].forEach(function (e) {
      var R = rings[e], sg = e ? 1 : -1, s = pos.length / 3; ring(R, 1, 1); flat(s, R, sg);
      var c = pos.length / 3; pos.push(R.p.x, R.p.y, R.p.z); nor.push(R.t.x * sg, R.t.y * sg, R.t.z * sg);
      for (var j = 0; j < m; j++) { var j2 = (j + 1) % m; if (e) idx.push(c, s + j, s + j2); else idx.push(c, s + j2, s + j); }
    });
  }
  return rawGeo(pos, nor, idx);
}

/* ---------- lathe with sharp edges kept ---------- */
function latheGeo(profile, o) {
  o = o || {};
  var pr = profile.map(function (p) { return [p[0], p[1]]; }), n = pr.length, segs = segCut(o.segs || Math.max(16, Math.min(72, Math.round(14 + Math.max.apply(null, pr.map(function (p) { return p[0]; })) * 0.24))), 10);
  var arc = o.arc || Math.PI * 2, start = o.start || 0, cr = Math.cos((o.crease == null ? 32 : o.crease) * Math.PI / 180), i, j;
  if (o.closed) { var A = 0; for (i = 0; i < n; i++) { var a = pr[i], b = pr[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } if (A < 0) pr.reverse(); pr.push(pr[0].slice()); n++; }
  var N = [];
  for (i = 0; i < n - 1; i++) { var dr = pr[i + 1][0] - pr[i][0], dh = pr[i + 1][1] - pr[i][1], l = Math.hypot(dr, dh) || 1; N.push([dh / l, -dr / l]); }
  function vn(i, side) {
    var sN = N.length, me = side ? i : i - 1, ot = side ? i - 1 : i;
    if (o.closed) { me = (me + sN) % sN; ot = (ot + sN) % sN; }
    if (ot < 0 || ot >= sN) return N[me];
    var a = N[me], b = N[ot]; if (a[0] * b[0] + a[1] * b[1] < cr) return a;
    var x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l];
  }
  var pos = [], nor = [], idx = [], cnt = segs + 1;
  function ring(p, nn) { for (var j = 0; j < cnt; j++) { var t = start + arc * j / segs, c = Math.cos(t), s = Math.sin(t); pos.push(p[0] * c, p[0] * s, p[1]); nor.push(nn[0] * c, nn[0] * s, nn[1]); } }
  for (i = 0; i < n - 1; i++) {
    if (Math.hypot(pr[i + 1][0] - pr[i][0], pr[i + 1][1] - pr[i][1]) < 1e-6) continue;
    var s0 = pos.length / 3; ring(pr[i], vn(i, 1)); ring(pr[i + 1], vn(i + 1, 0));
    for (j = 0; j < segs; j++) { var p = s0 + j, q = s0 + cnt + j; if (pr[i][0] > 1e-6) idx.push(p, p + 1, q + 1); if (pr[i + 1][0] > 1e-6) idx.push(p, q + 1, q); }
  }
  var g = rawGeo(pos, nor, idx), ax = axisVec(o.axis);
  if (ax.z < 0.99999) g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), ax)));
  return g;
}

/* ---------- plate, rounded box, curved panel ---------- */
function toPts2(outline, smooth) {
  var p = outline.map(function (q) { return [q[0] != null ? q[0] : q.x, q[1] != null ? q[1] : q.y, 0]; });
  if (p.length > 2) { var f = p[0], l = p[p.length - 1]; if (Math.hypot(f[0] - l[0], f[1] - l[1]) < 1e-6) p.pop(); }
  return smooth ? smoothList(p, smooth === true ? 5 : smooth, true) : p;
}
function toShape(outline, o) {
  var sh = outline.isShape ? outline : new THREE.Shape(toPts2(outline, o.smooth).map(function (p) { return new THREE.Vector2(p[0], p[1]); }));
  (o.holes || []).forEach(function (h) {
    var ph;
    if (Array.isArray(h)) ph = new THREE.Path(h.map(function (p) { return new THREE.Vector2(p[0], p[1]); }));
    else { ph = new THREE.Path(); ph.absarc(h.at[0], h.at[1], h.r, 0, Math.PI * 2, true); }
    sh.holes.push(ph);
  });
  return sh;
}
function plateGeo(outline, depth, o) {
  o = o || {};
  var bv = o.bevel == null ? Math.min(0.8, depth * 0.2) : o.bevel, sh = toShape(outline, o);
  var g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.01, depth - bv * 2), bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: bv > 2.5 ? 3 : 1, curveSegments: segCut(o.curve || 12, 5) });
  g.translate(0, 0, -depth / 2 + bv + (o.z || 0));
  var s = soupGeo((g.index ? g.toNonIndexed() : g).attributes.position.array, o.crease || (bv > 0 ? 52 : 40)); g.dispose(); return s;
}
function boxGeo(s, r) {
  if (r && typeof r === "object") r = r.r;
  r = Math.min(r == null ? Math.min(3, Math.min(s[0], s[1], s[2]) * 0.15) : r, Math.min(s[0], s[1], s[2]) / 2 - 0.001);
  if (r <= 0.05) return new THREE.BoxGeometry(s[0], s[1], s[2]);
  var k = r > 12 ? 3 : r > 3 ? 2 : 1, N = 2 * k + 1, g = new THREE.BoxGeometry(2, 2, 2, N, N, N), p = g.attributes.position, n = g.attributes.normal, h = [s[0] / 2 - r, s[1] / 2 - r, s[2] / 2 - r], v = new THREE.Vector3();
  for (var i = 0; i < p.count; i++) {
    var c = [p.getX(i), p.getY(i), p.getZ(i)], base = [0, 0, 0], d = [0, 0, 0];
    for (var a = 0; a < 3; a++) { var t = Math.round((c[a] + 1) / 2 * N); if (t <= k) { base[a] = -h[a]; d[a] = -Math.tan((k - t) / k * Math.PI / 4); } else { base[a] = h[a]; d[a] = Math.tan((t - k - 1) / k * Math.PI / 4); } }
    v.set(d[0], d[1], d[2]).normalize(); p.setXYZ(i, base[0] + v.x * r, base[1] + v.y * r, base[2] + v.z * r); n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
function resampleKeep(r, maxL) { var o = [], n = r.length; for (var i = 0; i < n; i++) { var a = r[i], b = r[(i + 1) % n], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / maxL)); for (var j = 0; j < k; j++) o.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k, 0]); } return o; }
function panelGeo(outline, o) {
  o = o || {};
  var side = o.side || 1, th = o.thickness || 2.5, z0 = o.z || 0, crown = o.crown || 0, cw = o.crownW || 40, edge = (o.edge || 18) / SEG, i, pass;
  var R = resampleKeep(toPts2(outline, o.smooth), edge);
  var holes = (o.holes || []).map(function (h) { if (Array.isArray(h)) return h.map(function (p) { return [p[0], p[1], 0]; }); var a = []; for (var i = 0; i < 18; i++) a.push([h.at[0] + Math.cos(-i / 18 * 6.28318) * h.r, h.at[1] + Math.sin(-i / 18 * 6.28318) * h.r, 0]); return a; });
  var v2 = function (l) { return l.map(function (p) { return new THREE.Vector2(p[0], p[1]); }); };
  if (THREE.ShapeUtils.isClockWise(v2(R))) R.reverse();
  holes.forEach(function (h) { if (!THREE.ShapeUtils.isClockWise(v2(h))) h.reverse(); });
  // triangulate the corners only, then hand every in-between point of a straight edge to the one triangle on that edge:
  // the triangulator drops points on a straight line, which used to leave slits between face and rim
  var pts = R.slice(), F, run = {}, from = 0; holes.forEach(function (h) { pts = pts.concat(h); });
  (function () {
    var ids = [], polys = [R].concat(holes).map(function (l) {
      var n = l.length, keep = [], i; for (i = 0; i < n; i++) { var a = l[(i + n - 1) % n], p = l[i], b = l[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 1e-6 || Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / L > 0.004) keep.push(i); }
      if (keep.length < 3) { keep = []; for (i = 0; i < n; i++) keep.push(i); }
      keep.forEach(function (k, q) { var e = keep[(q + 1) % keep.length], m = []; for (var t = (k + 1) % n; t !== e; t = (t + 1) % n) m.push(from + t); if (m.length) { run[(from + k) + "_" + (from + e)] = m; run[(from + e) + "_" + (from + k)] = m.slice().reverse(); } ids.push(from + k); });
      from += n; return keep.map(function (k) { return l[k]; });
    });
    F = THREE.ShapeUtils.triangulateShape(v2(polys[0]), polys.slice(1).map(v2)).map(function (f) { return [ids[f[0]], ids[f[1]], ids[f[2]]]; });
    for (var q = 0; q < F.length; q++) for (var e = 0; e < 3; e++) { var a = F[q][e], b = F[q][(e + 1) % 3], c = F[q][(e + 2) % 3], m = run[a + "_" + b]; if (m) { F[q] = [a, m[0], c]; for (var g = 0; g < m.length; g++) F.push([m[g], g + 1 < m.length ? m[g + 1] : b, c]); e = -1; } }
  })();
  var bCount = pts.length, loops = [R.length].concat(holes.map(function (h) { return h.length; }));
  function isEdge(a, b) { if (a >= bCount || b >= bCount) return false; for (var s = 0, q = 0; q < loops.length; q++) { if (a >= s && a < s + loops[q] && b >= s && b < s + loops[q]) { var d = Math.abs(a - b); return d === 1 || d === loops[q] - 1; } s += loops[q]; } return false; }
  for (pass = 0; pass < 7; pass++) {
    var mids = new Map(), nf = [], any = false;
    var mid = function (a, b) {
      var A = pts[a], B = pts[b]; if (Math.hypot(A[0] - B[0], A[1] - B[1]) < edge * 1.5 || isEdge(a, b)) return -1;
      var k = a < b ? a * 1e6 + b : b * 1e6 + a, m = mids.get(k);
      if (m === undefined) { m = pts.length; pts.push([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 0]); mids.set(k, m); any = true; } return m;
    };
    F.forEach(function (f) {
      var a = f[0], b = f[1], c = f[2], x = mid(a, b), y = mid(b, c), z = mid(c, a), k = (x >= 0) + (y >= 0) + (z >= 0), t;
      if (!k) nf.push(f); else if (k === 3) nf.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]);
      else { while (!(k === 1 ? x >= 0 : z < 0)) { t = a; a = b; b = c; c = t; t = x; x = y; y = z; z = t; } if (k === 1) nf.push([a, x, c], [x, b, c]); else nf.push([a, x, y], [x, b, y], [a, y, c]); }
    });
    F = nf; if (!any) break;
  }
  function dist(p) { var m = 1e9, L = R.length; for (var i = 0; i < L; i++) { var a = R[i], b = R[(i + 1) % L], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t)); } return m; }
  var nb = pts.map(function () { return []; }); F.forEach(function (f) { for (var i = 0; i < 3; i++) nb[f[i]].push(f[(i + 1) % 3], f[(i + 2) % 3]); });
  for (pass = 0; pass < 6; pass++) for (i = bCount; i < pts.length; i++) { var sx = 0, sy = 0, N = nb[i]; if (!N.length) continue; for (var j = 0; j < N.length; j++) { sx += pts[N[j]][0]; sy += pts[N[j]][1]; } pts[i][0] = sx / N.length; pts[i][1] = sy / N.length; }
  var front = [], back = [], S = [], Zs = pts.map(function (p) { var d = dist(p), u = Math.min(1, d / cw); return o.zAt ? o.zAt(p[0], p[1], d) : z0 - side * crown * (1 - Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)))); });
  if (!o.zAt) for (pass = 0; pass < 10; pass++) for (i = bCount; i < pts.length; i++) { var nz = nb[i], az = 0; if (!nz.length) continue; for (var jz = 0; jz < nz.length; jz++) az += Zs[nz[jz]]; Zs[i] = Zs[i] * 0.4 + 0.6 * az / nz.length; }   // no creases down the middle
  pts.forEach(function (p, i) {
    var z = Zs[i];
    front.push([p[0], p[1], z]); back.push([p[0], p[1], z - side * th]);
  });
  F.forEach(function (f) { tri(S, front[f[0]], front[f[1]], front[f[2]], side < 0); tri(S, back[f[0]], back[f[1]], back[f[2]], side > 0); });
  var s = 0; [R].concat(holes).forEach(function (l) { for (var i = 0; i < l.length; i++) { var a = s + i, b = s + (i + 1) % l.length; quad(S, front[a], back[a], back[b], front[b], side < 0); } s += l.length; });
  return soupGeo(S, o.crease || 45);
}

/* ---------- loft ---------- */
function loftGeo(sections, o) {
  o = o || {};
  var closed = !o.open, G = sections.map(function (s) { return s.map(arr3); }), len = G[0].length, i, j;
  var uneven = G.some(function (s) { return s.length !== len; });
  if (o.ringSteps > 1 && !uneven) G = G.map(function (s) { return smoothList(s, o.ringSteps, closed); });
  if (o.segs || uneven) { var kk = o.segs || Math.max.apply(null, G.map(function (s) { return s.length; })); G = G.map(function (s) { return resampleRing(s, kk, closed); }); }
  var steps = o.steps || (G.length > 2 ? 4 : 1);
  if (steps > 1 && G.length > 2) {
    var cols = G[0].map(function (_, j) { return smoothList(G.map(function (s) { return s[j]; }), steps, false); });
    G = cols[0].map(function (_, i) { return cols.map(function (c) { return c[i]; }); });
  }
  var n = G.length, m = G[0].length, mm = closed ? m : m - 1, S = [], vote = 0;
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function mean(s) { var c = [0, 0, 0]; s.forEach(function (p) { c[0] += p[0] / m; c[1] += p[1] / m; c[2] += p[2] / m; }); return c; }
  var cen = G.map(mean);
  var N = G.map(function (s, i) {
    return s.map(function (p, j) {
      var jp = closed ? (j + 1) % m : Math.min(m - 1, j + 1), jm = closed ? (j - 1 + m) % m : Math.max(0, j - 1);
      var c = cross(sub(s[jp], s[jm]), sub(G[Math.min(n - 1, i + 1)][j], G[Math.max(0, i - 1)][j])), l = Math.hypot(c[0], c[1], c[2]) || 1;
      c = [c[0] / l, c[1] / l, c[2] / l]; vote += dot(c, sub(p, cen[i])); return c;
    });
  });
  var sg = (vote >= 0 ? 1 : -1) * (o.side || 1), th = o.thickness || 0, flip = sg < 0;
  function skin(A, fl) { for (var i = 0; i < n - 1; i++) for (var j = 0; j < mm; j++) { var k = (j + 1) % m; quad(S, A[i][j], A[i][k], A[i + 1][k], A[i + 1][j], fl); } }
  skin(G, flip);
  function face(a, b, c, d, away) { var nn = cross(sub(b, a), sub(c, a)); if (Math.hypot(nn[0], nn[1], nn[2]) < 1e-9) nn = cross(sub(c, a), sub(d, a)); quad(S, a, b, c, d, dot(nn, away) < 0); }
  if (th) {
    var I = G.map(function (s, i) { return s.map(function (p, j) { var q = N[i][j]; return [p[0] - q[0] * sg * th, p[1] - q[1] * sg * th, p[2] - q[2] * sg * th]; }); });
    skin(I, !flip);
    [[0, 1], [n - 1, n - 2]].forEach(function (e) { for (j = 0; j < mm; j++) { var k = (j + 1) % m; face(G[e[0]][j], G[e[0]][k], I[e[0]][k], I[e[0]][j], sub(G[e[0]][j], G[e[1]][j])); } });
    if (!closed) [[0, 1], [m - 1, m - 2]].forEach(function (e) { for (i = 0; i < n - 1; i++) face(G[i][e[0]], G[i + 1][e[0]], I[i + 1][e[0]], I[i][e[0]], sub(G[i][e[0]], G[i][e[1]])); });
  } else if (closed && o.caps !== false) {
    [[0, 1], [n - 1, n - 2]].forEach(function (e) {
      var c = mean(G[e[0]]), aw = sub(c, mean(G[e[1]]));
      for (j = 0; j < m; j++) { var a = G[e[0]][j], b = G[e[0]][(j + 1) % m]; tri(S, c, a, b, dot(cross(sub(a, c), sub(b, c)), aw) < 0); }
    });
  }
  return soupGeo(S, o.crease);
}

/* ---------- weld bead ---------- */
function weldGeo(pos, dir, dia, o) {
  o = o || {};
  var D = V(dir).normalize(), N = o.normal ? V(o.normal).normalize() : D.clone(), c = V(pos), r = o.r || Math.max(1.6, Math.min(3.2, dia * 0.07));
  var a = Math.abs(D.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0), U = a.sub(D.clone().multiplyScalar(a.dot(D))).normalize(), B = new THREE.Vector3().crossVectors(D, U);
  var dn = D.dot(N); if (Math.abs(dn) < 0.3) dn = dn < 0 ? -0.3 : 0.3;
  var beads = segCut(Math.max(8, Math.min(26, Math.round(Math.PI * dia / 6))), 8), m = beads * 3, k = segCut(6, 4), P = [], i, j, pp = [], idx = [];
  for (i = 0; i < m; i++) { var t = i / m * Math.PI * 2, e = U.clone().multiplyScalar(Math.cos(t)).addScaledVector(B, Math.sin(t)); var q = e.clone().multiplyScalar(dia / 2); q.addScaledVector(D, -q.dot(N) / dn); P.push({ p: q.add(c), e: e, r: r * (0.86 + 0.2 * Math.abs(Math.sin(i / m * beads * Math.PI))) }); }
  for (i = 0; i < m; i++) for (j = 0; j < k; j++) { var g = j / k * Math.PI * 2, v = P[i].p.clone().addScaledVector(P[i].e, Math.cos(g) * P[i].r * 0.8).addScaledVector(D, Math.sin(g) * P[i].r * 1.25); pp.push(v.x, v.y, v.z); }
  for (i = 0; i < m; i++) for (j = 0; j < k; j++) { var i2 = (i + 1) % m, j2 = (j + 1) % k, A = i * k + j, C = i2 * k + j, E = i2 * k + j2, F = i * k + j2; idx.push(A, C, E, A, E, F); }
  var geo = rawGeo(pp, new Array(pp.length).fill(0), idx); geo.computeVertexNormals(); return geo;
}

/* ---------- unit bolt heads (thread dia 1, seat at y=0, head up +Y) ---------- */
var BOLT_CACHE = {};
function boltGeo(head) {
  var ck = head + (SEG < 1 ? "-l" : ""), lite = SEG < 1; if (BOLT_CACHE[ck]) return BOLT_CACHE[ck];
  var S = [], i, g;
  function cir(r, y, n) { var a = []; for (var i = 0; i < n; i++) a.push([Math.cos(i / n * Math.PI * 2) * r, y, Math.sin(i / n * Math.PI * 2) * r]); return a; }
  function hexRing(r, y) { return cir(r, y, 6); }
  function stack(rings, cap) { for (var q = 0; q < rings.length - 1; q++) for (var i = 0, n = rings[q].length; i < n; i++) { var k = (i + 1) % n; quad(S, rings[q][i], rings[q + 1][i], rings[q + 1][k], rings[q][k]); } if (cap) { var R = rings[rings.length - 1], y = R[0][1]; for (i = 0; i < R.length; i++) tri(S, [0, y, 0], R[(i + 1) % R.length], R[i]); } }
  if (head === "nut") {
    stack([hexRing(0.94, 0), hexRing(0.94, 0.74), hexRing(0.82, 0.84)], true); stack([cir(0.46, 0.8, lite ? 6 : 10), cir(0.46, 1.15, lite ? 6 : 10), cir(0.4, 1.22, lite ? 6 : 10)], true);
  } else if (head === "flange") {
    stack([cir(1.12, 0, lite ? 9 : 16), cir(1.12, 0.14, lite ? 9 : 16), cir(0.96, 0.26, lite ? 9 : 16)], true); stack([hexRing(0.88, 0.2), hexRing(0.88, 0.76), hexRing(0.77, 0.84)], true);
  } else if (head === "button" || head === "socket") {
    var n = lite ? 6 : 18, prof = head === "socket" ? [[0.75, 0], [0.75, 0.9], [0.68, 1], [0.46, 1]] : [[0.95, 0], [0.95, 0.08], [0.88, 0.26], [0.72, 0.42], [0.5, 0.52]];
    var top = prof[prof.length - 1], sock = [];
    for (i = 0; i < n; i++) { var a = i / n * Math.PI * 2, s = (a % (Math.PI / 3)) - Math.PI / 6, r = 0.36 / Math.cos(s); sock.push([Math.cos(a) * r, top[1], Math.sin(a) * r]); }
    stack(prof.map(function (p) { return cir(p[0], p[1], n); }).concat([sock, sock.map(function (p) { return [p[0], top[1] - 0.34, p[2]]; })]), true);
  } else stack([hexRing(0.94, 0), hexRing(0.94, 0.56), hexRing(0.82, 0.66)], true);
  g = soupGeo(S.map(function (x) { return x * 100; }), 30); g.scale(0.01, 0.01, 0.01); g.userData.keep = true;
  return (BOLT_CACHE[ck] = g);
}
function washerGeo() { var k = SEG < 1 ? "washer-l" : "washer", g = BOLT_CACHE[k]; if (!g) { g = BOLT_CACHE[k] = latheGeo([[1.12, 0], [1.12, 0.16], [0.4, 0.16]], { segs: 18, axis: "y" }); g.userData.keep = true; } return g; }
function shankGeo() { var k = SEG < 1 ? "shank-l" : "shank", g = BOLT_CACHE[k]; if (!g) { g = BOLT_CACHE[k] = tubeGeo([[0, -1, 0], [0, 0, 0]], 1, { segs: 10 }); g.userData.keep = true; } return g; }

/* ---------- light mode: fewer triangles, same shape ----------
   Edge collapse onto existing corners (quadric error), so normals, uvs and colours stay exactly as authored.
   tol = how far the surface may move, in the geometry's own units. target = stop at this many. */
function simplifyGeo(g, tol, target) {
  var A = g.attributes.position, nV = A.count, src = g.index ? g.index.array : null, nC = src ? src.length : nV, nT = (nC / 3) | 0, i, j, k, t, c;
  if (nT < 12 || !A.array || A.isInterleavedBufferAttribute || g.morphAttributes.position || (g.drawRange.count !== Infinity && g.drawRange.count < nC)) return g;
  var P = A.array, q = 50 / Math.max(tol, 1e-6), size = 1; while (size < nV * 2) size <<= 1;
  var hash = new Int32Array(size).fill(-1), W = new Int32Array(nV), X = new Float64Array(nV * 3), nW = 0;     // weld by place
  for (i = 0; i < nV; i++) {
    var x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = Math.round(x * q), b = Math.round(y * q), d = Math.round(z * q);
    var h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(d, 83492791)) & (size - 1);
    for (;;) { k = hash[h]; if (k < 0) { hash[h] = nW; X[nW * 3] = x; X[nW * 3 + 1] = y; X[nW * 3 + 2] = z; W[i] = nW++; break; } if (Math.round(X[k * 3] * q) === a && Math.round(X[k * 3 + 1] * q) === b && Math.round(X[k * 3 + 2] * q) === d) { W[i] = k; break; } h = (h + 1) & (size - 1); }
  }
  var T = new Int32Array(nT * 3), O = new Int32Array(nT * 3), F = new Float64Array(nT * 3), n = 0, Q = new Float64Array(nW * 10), nn = [0, 0, 0];
  function normal(v0, v1, v2) {
    v0 *= 3; v1 *= 3; v2 *= 3; var ax = X[v1] - X[v0], ay = X[v1 + 1] - X[v0 + 1], az = X[v1 + 2] - X[v0 + 2], bx = X[v2] - X[v0], by = X[v2 + 1] - X[v0 + 1], bz = X[v2 + 2] - X[v0 + 2];
    var nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.sqrt(nx * nx + ny * ny + nz * nz); if (l < 1e-12) return 0; nn[0] = nx / l; nn[1] = ny / l; nn[2] = nz / l; return l;
  }
  function plane(v, x, y, z, w) { v *= 10; Q[v] += x * x; Q[v + 1] += x * y; Q[v + 2] += x * z; Q[v + 3] += x * w; Q[v + 4] += y * y; Q[v + 5] += y * z; Q[v + 6] += y * w; Q[v + 7] += z * z; Q[v + 8] += z * w; Q[v + 9] += w * w; }
  function cost(a, b) {                                  // both corners moved to b
    var x = X[b * 3], y = X[b * 3 + 1], z = X[b * 3 + 2]; a *= 10; b *= 10; function s(i) { return Q[a + i] + Q[b + i]; }
    return s(0) * x * x + 2 * s(1) * x * y + 2 * s(2) * x * z + 2 * s(3) * x + s(4) * y * y + 2 * s(5) * y * z + 2 * s(6) * y + s(7) * z * z + 2 * s(8) * z + s(9);
  }
  for (t = 0; t < nT; t++) {
    var o0 = src ? src[t * 3] : t * 3, o1 = src ? src[t * 3 + 1] : t * 3 + 1, o2 = src ? src[t * 3 + 2] : t * 3 + 2, w0 = W[o0], w1 = W[o1], w2 = W[o2];
    if (w0 === w1 || w1 === w2 || w0 === w2 || !normal(w0, w1, w2)) continue;
    j = n * 3; T[j] = w0; T[j + 1] = w1; T[j + 2] = w2; O[j] = o0; O[j + 1] = o1; O[j + 2] = o2; F[j] = nn[0]; F[j + 1] = nn[1]; F[j + 2] = nn[2]; n++;
    var pd = -(nn[0] * X[w0 * 3] + nn[1] * X[w0 * 3 + 1] + nn[2] * X[w0 * 3 + 2]); plane(w0, nn[0], nn[1], nn[2], pd); plane(w1, nn[0], nn[1], nn[2], pd); plane(w2, nn[0], nn[1], nn[2], pd);
  }
  var start = new Int32Array(nW + 1), ref = new Int32Array(n * 3), stamp = new Int32Array(nW), cnt = new Uint8Array(nW), seen = 0, dirty = new Uint8Array(nW), full = n;
  function link() { start.fill(0); for (i = 0; i < n * 3; i++) start[T[i] + 1]++; for (i = 0; i < nW; i++) start[i + 1] += start[i]; for (i = n * 3 - 1; i >= 0; i--) { var v = T[i]; ref[--start[v + 1]] = i; } for (i = 0; i < nW; i++) start[i] = start[i + 1]; start[nW] = n * 3; }
  // after the loop above start[v+1] holds the first slot of v, so shift down by one
  link();
  for (var v = 0; v < nW; v++) {                          // open and shared edges are held in place by a plane at right angles
    seen++; for (k = start[v]; k < start[v + 1]; k++) { c = ref[k]; t = (c / 3 | 0) * 3; for (j = 0; j < 3; j++) { var u = T[t + j]; if (u !== v) { if (stamp[u] !== seen) { stamp[u] = seen; cnt[u] = 0; } if (cnt[u] < 9) cnt[u]++; } } }
    for (k = start[v]; k < start[v + 1]; k++) { c = ref[k]; t = (c / 3 | 0) * 3; for (j = 0; j < 3; j++) { u = T[t + j]; if (u > v && cnt[u] !== 2) {
      var ex = X[u * 3] - X[v * 3], ey = X[u * 3 + 1] - X[v * 3 + 1], ez = X[u * 3 + 2] - X[v * 3 + 2], mx = ey * F[t + 2] - ez * F[t + 1], my = ez * F[t] - ex * F[t + 2], mz = ex * F[t + 1] - ey * F[t], ml = Math.sqrt(mx * mx + my * my + mz * mz) || 1; mx /= ml; my /= ml; mz /= ml;
      var md = -(mx * X[v * 3] + my * X[v * 3 + 1] + mz * X[v * 3 + 2]); plane(v, mx, my, mz, md); plane(u, mx, my, mz, md); } } }
  }
  function away(u, a, b, c) {                             // squared distance from corner u to the triangle a b c
    u *= 3; a *= 3; b *= 3; c *= 3; var px = X[u] - X[a], py = X[u + 1] - X[a + 1], pz = X[u + 2] - X[a + 2], e0x = X[b] - X[a], e0y = X[b + 1] - X[a + 1], e0z = X[b + 2] - X[a + 2], e1x = X[c] - X[a], e1y = X[c + 1] - X[a + 1], e1z = X[c + 2] - X[a + 2];
    var d00 = e0x * e0x + e0y * e0y + e0z * e0z, d01 = e0x * e1x + e0y * e1y + e0z * e1z, d11 = e1x * e1x + e1y * e1y + e1z * e1z, p0 = px * e0x + py * e0y + pz * e0z, p1 = px * e1x + py * e1y + pz * e1z, D = d00 * d11 - d01 * d01;
    var s = D > 0 ? (d11 * p0 - d01 * p1) / D : 0, r = D > 0 ? (d00 * p1 - d01 * p0) / D : 0;
    if (s < 0 || r < 0 || s + r > 1) {                    // nearest edge
      var s1 = Math.max(0, Math.min(1, p0 / d00)), r1 = Math.max(0, Math.min(1, p1 / d11)), dd = d00 + d11 - 2 * d01, m = Math.max(0, Math.min(1, dd ? (d00 - d01 - p0 + p1) / dd : 0)), best = 1e18, S3 = [s1, 0, 1 - m], R3 = [0, r1, m];
      for (var q = 0; q < 3; q++) { var x = px - S3[q] * e0x - R3[q] * e1x, y = py - S3[q] * e0y - R3[q] * e1y, z = pz - S3[q] * e0z - R3[q] * e1z; best = Math.min(best, x * x + y * y + z * z); } return best;
    }
    var X0 = px - s * e0x - r * e1x, Y0 = py - s * e0y - r * e1y, Z0 = pz - s * e0z - r * e1z; return X0 * X0 + Y0 * Y0 + Z0 * Z0;
  }
  var gap = 0;
  function canMove(u, v) {                                // u goes to v: stays near the surface, no flipped, folded or needle faces
    var shared = 0, k, c, t, a, b, near = 1e18, room = tol * Math.sqrt(reach) - Math.max(drift[u], 0); if (room <= 0) return false;
    for (k = start[u]; k < start[u + 1]; k++) {
      c = ref[k]; t = (c / 3 | 0) * 3; a = T[t + (c - t + 1) % 3]; b = T[t + (c - t + 2) % 3]; if (a === v || b === v) { shared++; continue; }
      var l = normal(v, a, b); if (!l || nn[0] * F[t] + nn[1] * F[t + 1] + nn[2] * F[t + 2] < 0.5) return false;
      var e1 = Math.hypot(X[a * 3] - X[v * 3], X[a * 3 + 1] - X[v * 3 + 1], X[a * 3 + 2] - X[v * 3 + 2]), e2 = Math.hypot(X[b * 3] - X[v * 3], X[b * 3 + 1] - X[v * 3 + 1], X[b * 3 + 2] - X[v * 3 + 2]); if (l < 0.002 * e1 * e2) return false;
      if (near > 0) near = Math.min(near, away(u, v, a, b));
    }
    gap = near > 1e17 ? 0 : Math.sqrt(near); if (gap > room) return false;
    seen++; for (k = start[u]; k < start[u + 1]; k++) { c = ref[k]; t = (c / 3 | 0) * 3; for (a = 0; a < 3; a++) stamp[T[t + a]] = seen; }
    var both = 0; seen++; for (k = start[v]; k < start[v + 1]; k++) { c = ref[k]; t = (c / 3 | 0) * 3; for (a = 0; a < 3; a++) { b = T[t + a]; if (b !== v && b !== u && stamp[b] === seen - 1) { stamp[b] = seen; both++; } } }
    return both <= shared;                                // otherwise two sheets would be pinched together
  }
  var STEPS = [0.0004, 0.004, 0.02, 0.06, 0.13, 0.25, 0.4, 0.6, 0.8, 1, 1, 1, 1, 1, 1, 1], tt = tol * tol * 16, drift = new Float32Array(nW), reach = 1;
  for (var pass = 0; pass < STEPS.length && n > (target || 0); pass++) {
    reach = STEPS[pass]; var lim = reach * tt, gone = 0, stop = n - (target || 0); if (pass) link(); dirty.fill(0);
    for (i = 0; i < n * 3 && gone < stop; i++) {
      t = (i / 3 | 0) * 3; var p0 = T[i], p1 = T[t + (i - t + 1) % 3]; if (p0 === p1 || dirty[p0] || dirty[p1]) continue;
      var ca = cost(p0, p1), cb = cost(p1, p0), from = ca <= cb ? p0 : p1, to = ca <= cb ? p1 : p0, best = Math.min(ca, cb), other = Math.max(ca, cb);
      if (best > lim) continue;
      if (!canMove(from, to)) { if (other > lim || !canMove(to, from)) continue; k = from; from = to; to = k; }
      for (k = start[from]; k < start[from + 1]; k++) { c = ref[k]; t = (c / 3 | 0) * 3; for (j = 0; j < 3; j++) dirty[T[t + j]] = 1; }
      for (k = start[to]; k < start[to + 1]; k++) { c = ref[k]; t = (c / 3 | 0) * 3; for (j = 0; j < 3; j++) dirty[T[t + j]] = 1; }
      for (k = start[from]; k < start[from + 1]; k++) { c = ref[k]; t = (c / 3 | 0) * 3; if (T[t] === to || T[t + 1] === to || T[t + 2] === to) gone++; T[c] = to; }
      drift[to] = Math.max(drift[to], drift[from] + gap); for (k = 0; k < 10; k++) Q[to * 10 + k] += Q[from * 10 + k];
    }
    for (i = j = 0; i < n; i++) {
      t = i * 3; if (T[t] === T[t + 1] || T[t + 1] === T[t + 2] || T[t] === T[t + 2]) continue;
      if (normal(T[t], T[t + 1], T[t + 2])) { F[j] = nn[0]; F[j + 1] = nn[1]; F[j + 2] = nn[2]; } else { F[j] = F[t]; F[j + 1] = F[t + 1]; F[j + 2] = F[t + 2]; }
      T[j] = T[t]; T[j + 1] = T[t + 1]; T[j + 2] = T[t + 2]; O[j] = O[t]; O[j + 1] = O[t + 1]; O[j + 2] = O[t + 2]; j += 3;
    }
    n = j / 3; if (lim >= tt && gone < n * 0.01) break;
  }
  if (n > full * 0.93) return g;
  // each corner takes the original vertex at its new place whose normal fits best
  var vs = new Int32Array(nW + 1), vl = new Int32Array(nV), N = g.attributes.normal && g.attributes.normal.array, map = new Int32Array(nV).fill(-1), used = 0, order = [], idx = new Uint32Array(n * 3);
  for (i = 0; i < nV; i++) vs[W[i] + 1]++; for (i = 0; i < nW; i++) vs[i + 1] += vs[i]; for (i = nV - 1; i >= 0; i--) vl[--vs[W[i] + 1]] = i; for (i = 0; i < nW; i++) vs[i] = vs[i + 1]; vs[nW] = nV;
  var own = [];                                          // corners no authored normal fits any more get their face's
  for (i = 0; i < n * 3; i++) {
    var o = O[i], w = T[i], pick = -1, f = (i / 3 | 0) * 3, ax = 0, ay = 0, az = 0, bd = -9;
    if (N) { ax = N[o * 3]; ay = N[o * 3 + 1]; az = N[o * 3 + 2]; var turn = ax * F[f] + ay * F[f + 1] + az * F[f + 2]; if (turn < 0.8) { ax = F[f]; ay = F[f + 1]; az = F[f + 2]; } else if (W[o] === w) pick = o; } else if (W[o] === w) pick = o;
    if (pick < 0) { for (k = vs[w]; k < vs[w + 1]; k++) { c = vl[k]; var s = N ? ax * N[c * 3] + ay * N[c * 3 + 1] + az * N[c * 3 + 2] : 0; if (s > bd) { bd = s; pick = c; } }
      if (N && N[pick * 3] * F[f] + N[pick * 3 + 1] * F[f + 1] + N[pick * 3 + 2] * F[f + 2] < 0.75) { own.push(order.length, f); order.push(pick); idx[i] = used++; continue; } }
    if (map[pick] < 0) { map[pick] = used++; order.push(pick); } idx[i] = map[pick];
  }
  var out = new THREE.BufferGeometry(); out.userData = Object.assign({}, g.userData);
  for (var name in g.attributes) { var at = g.attributes[name], is = at.itemSize, arr = new at.array.constructor(used * is); for (i = 0; i < used; i++) for (k = 0; k < is; k++) arr[i * is + k] = at.array[order[i] * is + k]; out.setAttribute(name, new THREE.BufferAttribute(arr, is, at.normalized)); }
  for (i = 0; i < own.length; i += 2) for (k = 0; k < 3; k++) out.attributes.normal.array[own[i] * 3 + k] = F[own[i + 1] + k];
  out.setIndex(new THREE.BufferAttribute(used > 65535 ? idx : new Uint16Array(idx), 1)); return out;
}
/* thins the geometry of one mesh in place, once per level. done: Map old -> new for shared geometries */
function drawnScale(o, base) {                  // largest stretch of this mesh's own geometry, instances included
  var I = new THREE.Matrix4(), k = 0, i, w; o.updateWorldMatrix(true, false); w = o.matrixWorld.getMaxScaleOnAxis() / (base || 1); if (!o.isInstancedMesh) return w || 1;
  for (i = 0; i < o.count; i += Math.max(1, o.count >> 5)) { o.getMatrixAt(i, I); k = Math.max(k, I.getMaxScaleOnAxis()); } return (k * w) || 1;
}
function thinMesh(o, tol, done, target, base) {
  var g = o.geometry; if (!g || !g.attributes.position || g.userData.keep || Array.isArray(o.material) || (g.userData.thinTo >= tol && !target)) return;
  var n = done.get(g); if (!n) {
    if (!g.boundingBox) g.computeBoundingBox(); var fit = Math.min(tol / drawnScale(o, base), g.boundingBox.getSize(new THREE.Vector3()).length() * 0.05);   // a small shape that is stretched keeps its form
    n = fit > 0 ? simplifyGeo(g, fit, target) : g; if (n !== g) { n.clearGroups(); g.dispose(); } n.userData.thinTo = tol; done.set(g, n);
  }
  if (n !== g) o.geometry = n;
}
function thinAll(root, tol, base) { var done = new Map(); root.traverse(function (o) { if (o.isMesh) thinMesh(o, tol * (o.isInstancedMesh && o.count > 40 ? 2.4 : 1), done, 0, base); }); }

/* ---------- ctx ---------- */
function makeCtx(slot, family, params, env) {
  var geo = env.geo || getGeo(), cat = slotOfCat(env.catalog, slot), lv = env.level || 0;
  var firstZone = cat && cat.zones && cat.zones[0] ? cat.zones[0].id : "main";
  var hb = V(geo.points.headBottom), ht = V(geo.points.headTop), markers = [];
  function place(m, o) { if (o && o.at) m.position.copy(V(o.at)); if (o && o.rot) m.rotation.set(o.rot[0], o.rot[1], o.rot[2]); return m; }
  function mesh(g, zone, kind, o) { zone = zone || firstZone; var m = new THREE.Mesh(g, ctx.mat(zone, kind || "powder")); m.userData.zone = zone; return place(m, o); }
  function mk(g, o) { return mesh(g, o && o.zone, o && o.kind, o); }
  function mtx(pos, dir, scale, up) {
    var q = new THREE.Quaternion(), s = scale == null ? new THREE.Vector3(1, 1, 1) : typeof scale === "number" ? new THREE.Vector3(scale, scale, scale) : V(scale);
    if (dir && dir.isQuaternion) q.copy(dir);
    else if (dir) {
      var y = V(dir).normalize();
      if (up) { var x = V(up); x.sub(y.clone().multiplyScalar(x.dot(y))).normalize(); q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y))); }
      else q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), y);
    }
    return new THREE.Matrix4().compose(V(pos), q, s);
  }
  var ctx = {
    slot: slot, family: family, params: params || {}, geo: geo, catalog: env.catalog || W.BIKE_CATALOG, light: lv > 0, quality: lv ? "light" : "full", level: lv, detail: LEVEL[lv].seg, segScale: LEVEL[lv].seg, P: geo.points, S: geo.sizes, markers: markers,
    head: { origin: hb, dir: ht.clone().sub(hb).normalize() },
    partParams: function (id) { var r = env.other(id), none = !r || r.family === "none" || r.id === "none"; return { id: r && r.id, family: r ? r.family : "none", params: (r && r.params) || {}, none: none }; },
    paramsOf: function (id) { var r = ctx.partParams(id); return r.none ? null : r.params; },
    mat: function (zone, kind) { return env.bank.get(slot, zone || firstZone, kind || "powder"); },
    matOf: function (id, zone, kind) { return env.bank.get(id, zone, kind || "powder"); },
    mesh: mesh,
    group: function () { var g = new THREE.Group(); for (var i = 0; i < arguments.length; i++) if (arguments[i]) g.add(arguments[i]); return g; },
    tube: function (p, d, o) { return mk(tubeGeo(p, d, o), o); },
    cyl: function (a, b, d, o) { return mk(tubeGeo([a, b], d, o), o); },
    box: function (s, o) { return mk(boxGeo(s, o && o.r), o); },
    sphere: function (d, o) { var n = segCut((o && o.segs) || 18, 8); return mk(new THREE.SphereGeometry(d / 2, n, Math.max(8, n * 0.6 | 0)), o); },
    lathe: function (p, o) { return mk(latheGeo(p, o), o); },
    plate: function (p, d, o) { return mk(plateGeo(p, d, o), o); },
    panel: function (p, o) { return mk(panelGeo(p, o), o); },
    loft: function (s, o) { return mk(loftGeo(s, o), o); },
    weld: function (p, d, dia, o) { return mk(weldGeo(p, d, dia, o), o); },
    bolt: function (pos, dir, size, o) {
      o = o || {}; var m = new THREE.Object3D(), zone = o.zone || "bolts";
      mtx(pos, dir || [0, 1, 0]).decompose(m.position, m.quaternion, m.scale);
      m.userData.zone = zone; m.userData.bolt = { size: size || 6, head: o.nut ? "nut" : o.head || "hex", len: o.len || 0, washer: !!o.washer, zone: zone, kind: o.kind || "steel" };
      markers.push(m); return m;
    },
    instances: function (g, mats, o) {
      o = o || {}; var zone = o.zone || firstZone, m = new THREE.InstancedMesh(g, ctx.mat(zone, o.kind || "steel"), mats.length);
      mats.forEach(function (x, i) { m.setMatrixAt(i, x); }); m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; m.userData.zone = zone; return place(m, o);
    },
    matrix: mtx,
    mirrorZ: function (obj) { var g = new THREE.Group(); g.scale.z = -1; g.add(obj.clone(true)); g.userData = Object.assign({}, obj.userData); delete g.userData.bolt; return g; },
    rng: makeRng(slot + "/" + family),
    geoOf: { tube: tubeGeo, lathe: latheGeo, plate: plateGeo, panel: panelGeo, loft: loftGeo, box: boxGeo, weld: weldGeo, bolt: boltGeo, soup: soupGeo }
  };
  ctx.cut = env.cut || null; ctx.other = ctx.partParams; ctx.firstZone = firstZone; ctx.twin = env.bank.twin || function (m) { return m; };
  return ctx;
}

/* ---------- registry ---------- */
var REG = {}, listeners = [];
function countTris(o) {
  var n = 0; o.traverse(function (m) { if (m.isMesh && m.geometry) { var g = m.geometry, c = (g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) / 3; n += c * (m.isInstancedMesh ? m.count : 1); } });
  return Math.round(n);
}
var BikeParts = W.BikeParts = {
  deps: {}, wheelDeps: {},
  add: function (slot, family, build) { (REG[slot] = REG[slot] || {})[family] = build; listeners.forEach(function (f) { f(slot, family); }); return BikeParts; },
  get: function (slot, family) { return REG[slot] && REG[slot][family]; },
  slots: function () { return Object.keys(REG); },
  families: function (slot) { return Object.keys(REG[slot] || {}); },
  triangles: countTris,
  makeCtx: makeCtx,
  preview: function (slot, family, params) {
    var bank = MaterialBank(function () { return null; }), c = makeCtx(slot, family, params, { bank: bank, other: function (id) { return resolveVariant(id, null); } });
    return finalise(REG[slot][family](c, params || {}), c, slot);
  }
};
function slotOfCat(catalog, slot) { var c = catalog || W.BIKE_CATALOG; return (c && c.slots && c.slots[slot]) || null; }
/* an id the catalog does not list gives the stock part, so an old saved build or another bike's build still draws */
function resolveVariant(slot, vid, catalog) {
  var cat = slotOfCat(catalog, slot), vs = (cat && cat.variants) || [];
  if (vid === "none") return { id: "none", family: "none", params: {} };
  var v = vs.filter(function (x) { return x.id === vid; })[0], lost = !!vid && !v;
  if (!v) v = vs.filter(function (x) { return x.fit === "stock"; })[0] || vs.filter(function (x) { return x.id === "stock"; })[0] || (cat && cat.optional ? { id: "none" } : vs[0]);
  if (!v) { var fams = Object.keys(REG[slot] || {}); return vid || !fams.length ? { id: vid || "none", family: vid || "none", params: {}, missing: !!vid } : { id: fams[0], family: fams[0], params: {} }; }
  return { id: v.id, family: v.id === "none" || !v.family ? "none" : v.family, params: v.params || {}, variant: v, replaced: lost ? vid : undefined };
}

//@@SECTION2  ================================ ENGINE ================================
/* ---------- finishes ---------- */
var KIND = {                                   // look when the zone has no colour of its own
  powder: { hex: "#1b1c1f", finish: "gloss" }, steel: { hex: "#b4b8bd", finish: "raw" }, alloy: { hex: "#a9adb3", finish: "raw" },
  rubber: { hex: "#17181a", finish: "matte" }, plastic: { hex: "#1c1d20", finish: "satin" }, vinyl: { hex: "#1d1e21", finish: "matte" },
  glass: { hex: "#c9d6dd", finish: "gloss" }, copper: { hex: "#b8703f", finish: "raw" }, black: { hex: "#151618", finish: "satin" },
  lamp: { hex: "#fff6e6", finish: "gloss" }, screen: { hex: "#0a0e13", finish: "gloss" }
};
var FINISH = {   // metalness, roughness, clearcoat, its roughness, reflection strength, flake, wrinkle, candy
  gloss:    { m: 0,    r: 0.45, c: 1,    cr: 0.03,  e: 1 },
  satin:    { m: 0,    r: 0.38, c: 0,    cr: 0,     e: 1 },
  matte:    { m: 0,    r: 0.66, c: 0,    cr: 0,     e: 0.9 },
  metallic: { m: 0.20, r: 0.40, c: 1,    cr: 0.02,  e: 1.0, flake: 0.07, spark: .9, tint: .93 },
  candy:    { m: 0.30, r: 0.27, c: 1,    cr: 0.015, e: 1.6, flake: 0.09, candy: 1, spark: .45, tint: .9 },
  wrinkle:  { m: 0,    r: 0.56, c: 0,    cr: 0,     e: 1, wrinkle: 1 },
  chrome:   { m: 1,    r: 0.02, c: 0,    cr: 0,     e: 1.12 },
  anodised: { m: 0.46, r: 0.27, c: 0,    cr: 0,     e: 1.9, flake: 0.02 },
  raw:      { m: 1,    r: 0.33, c: 0,    cr: 0,     e: 1.05, flake: 0.012 },
  brushed:  { m: 1,    r: 0.30, c: 0,    cr: 0,     e: 1.1 },
  cast:     { m: 0.85, r: 0.50, c: 0,    cr: 0,     e: 1.05, flake: 0.05 },
  carbon:   { m: 0.62, r: 0.34, c: 1,    cr: 0.01,  e: 1.5 },
  forged:   { m: 0.62, r: 0.36, c: 1,    cr: 0.01,  e: 1.3 }
};
FINISH.anodized = FINISH.anodised;
/* what a surface was made with, where the zone's finish alone does not say it: [slot, zone, look] */
var SURFACE = [
  [/^display$/, /^screen$/, "panel"], [/^display$/, /readout|dial/, "lit"], [/^display$/, /bezel/, "bezel"],
  [/Disc$/, /track|disc|rotor/i, "disc"], [/Tire$/, /carcass|tread/, "tire"], [/^(fork|shock)$/, /stanchion|shaft|rod|outer/i, "tube"], [/Spokes$/, /spokes/, "wire"],
  [/^(motor|motorCover|primaryDrive|frontHub|rearHub|frontCaliper|rearCaliper|controller)$/, /./, "cast"]
];
function surfaceOf(slot, zone) { for (var i = 0; i < SURFACE.length; i++) if (SURFACE[i][0].test(slot) && SURFACE[i][1].test(zone)) return SURFACE[i][2]; return ""; }
var FRAG_PARS = [
  "varying vec3 vBikeP; uniform vec3 uGlow; uniform vec2 uAxle; uniform float uGhost, uRim, uFlake, uWrinkle, uSocket, uGrain, uForge, uLit; uniform vec2 uSpark;",
  "#ifdef BIKE_BOLT\nvarying vec3 vBolt;\n#endif",
  "vec3 bH3(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }",
  "float bVn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);",
  " return mix(mix(mix(bH3(i).x, bH3(i+vec3(1,0,0)).x, f.x), mix(bH3(i+vec3(0,1,0)).x, bH3(i+vec3(1,1,0)).x, f.x), f.y),",
  "  mix(mix(bH3(i+vec3(0,0,1)).x, bH3(i+vec3(1,0,1)).x, f.x), mix(bH3(i+vec3(0,1,1)).x, bH3(i+vec3(1,1,1)).x, f.x), f.y), f.z); }"
].join("\n");
var FRAG_MAIN = [
  "#include <normal_fragment_maps>",
  "float bPx = max(length(dFdx(vBikeP)), length(dFdy(vBikeP)));",      // mm covered by one pixel
  "vec3 bSx = dFdx(-vViewPosition), bSy = dFdy(-vViewPosition), bR1 = cross(bSy, normal), bR2 = cross(normal, bSx); float bDt = dot(bSx, bR1); bDt = abs(bDt) < 1e-14 ? 1e-14 : bDt;",
  "#ifdef BIKE_FLAKE",                                                   // speckle never finer than a pixel, so it does not crawl
  " { float l = log2(max(.22, bPx * 1.5) / .22), l0 = floor(l);",
  "   float fk = uFlake * mix(1., .10, smoothstep(.6, 3.6, l));",
  "   vec3 a = bH3(floor(vBikeP / (.22 * exp2(l0))) + 11.) - .5, b = bH3(floor(vBikeP / (.44 * exp2(l0))) + 11.) - .5;",
  "   normal = normalize(normal + mix(a, b, l - l0) * fk * 1.7); }",
  "#endif",
  "#ifdef BIKE_SPARK",
  " { vec3 V0 = normalize(vViewPosition), H = normalize(V0 + (viewMatrix * vec4(bUnturn(uKeyD), 0.)).xyz); float l = log2(max(.18, bPx * 1.05) / .18), l0 = floor(l), fl = l - l0, ndh = max(dot(geometryNormal, H), 0.), far = 1. - smoothstep(.4, 2.1, l);",
  "   float lit = 0., grit = 0.; for (int i = 0; i < 2; i++) { vec3 r = bH3(floor(vBikeP / (.18 * exp2(l0 + float(i)))) + 3.); float k = i == 0 ? 1. - fl : fl; grit += (r.y - .5) * k; lit += smoothstep(1. - .05 * pow(ndh, 6.) - .004, 1., r.x) * (.3 + .7 * r.z) * k; }",
  "   float fn = clamp(dot(geometryNormal, V0), 0., 1.); vec3 body = max(diffuseColor.rgb, vec3(0.)); diffuseColor.rgb = body * mix(.34, 1.18, smoothstep(.10, .96, fn)) * (1. + grit * .34 * uSpark.x * far); float pk = max(max(body.r, body.g), max(body.b, .02)); vec3 tint = mix(vec3(1.), pow(body / pk, vec3(.75)), uSpark.y); bStrand += (lit * uSpark.x * far * far * .30 + pow(ndh, 9.) * uSpark.x * (.15 + .12 * grit)) * tint * mix(.35, 1., pk * 1.6); }",
  "#endif",
  "#ifdef BIKE_WRINKLE",
  " { float s = BIKE_WRINKLE, seen = 1. - smoothstep(.30, .95, bPx / s); vec3 q = vBikeP / s;",
  "   if (seen > .01) {",
  "#ifdef BIKE_LITE",
  "   float h = abs(bVn(q) * 2. - 1.);",
  "#else",
  "   float h = abs(bVn(q) * 2. - 1.) * .7 + abs(bVn(q * 2.03 + 5.) * 2. - 1.) * .3;",
  "#endif",
  "   h *= s * .00042 * uWrinkle * seen; normal = normalize(abs(bDt) * normal - sign(bDt) * (dFdx(h) * bR1 + dFdy(h) * bR2)); }",
  "   roughnessFactor = min(1., roughnessFactor + (1. - seen) * uWrinkle * .22); }",
  "#endif",
  "float bNV = clamp(dot(geometryNormal, normalize(vViewPosition)), 0., 1.);",
  "#ifdef BIKE_CANDY",
  " { vec3 cc = max(diffuseColor.rgb, vec3(0.)); diffuseColor.rgb = mix(pow(cc, vec3(1.35)) * .85, cc * 1.35, bNV); }",
  "#endif",
  "#ifdef BIKE_CARBON",                                                  // tows 2.5 mm wide, over two and under two, measured on the part and laid from the side it faces most
  " { vec3 an = abs(inverseTransformDirection(geometryNormal, viewMatrix)); vec2 q = (an.z > an.y && an.z > an.x ? vBikeP.xy : an.y > an.x ? vBikeP.xz : vBikeP.zy) / 2.5; float f = bPx / 2.5, warp, bow = 0.;",
  "   if (uForge > .5) { warp = smoothstep(.47, .53, bVn(vBikeP / 7.) * .7 + bVn(vBikeP / 3. + 9.) * .3); warp = mix(warp, .5, .55 + .45 * smoothstep(.6, 2.5, f)); }",
  "   else { vec2 c = floor(q), g = q - c - .5; float cell = step(1.5, mod(c.x + c.y, 4.)), wave = .5 - .5 * sin((q.x + q.y) * 1.5707963); warp = mix(cell, smoothstep(.2, .8, wave), smoothstep(.35, .7, f)); warp = mix(warp, .5, smoothstep(.75, 1.7, f)); bow = (cell > .5 ? g.y : g.x) * (1. - smoothstep(.2, .55, f)); }",
  "   vec3 ga = dFdx(q.x) * bR1 + dFdy(q.x) * bR2, gb = dFdx(q.y) * bR1 + dFdy(q.y) * bR2; ga = normalize(ga / bDt + vec3(1e-7)); gb = normalize(gb / bDt + vec3(1e-7));",
  "   vec3 L1 = normalize(normalize(vViewPosition) + (viewMatrix * vec4(bUnturn(uKeyD), 0.)).xyz); float s1 = dot(ga, L1), s2 = dot(gb, L1); s1 = pow(max(1. - s1 * s1, 0.), 7.); s2 = pow(max(1. - s2 * s2, 0.), 7.);",
  "   float sheen = mix(s2, s1, warp); normal = normalize(normal + (warp > .5 ? gb : ga) * bow * .55); diffuseColor.rgb = diffuseColor.rgb * (.35 + 1.0 * sheen) + vec3(.010,.0102,.0106) * mix(.3, 1.9, sheen * .6 + .4 * warp) * (1. - 1.1 * bow * bow); bStrand = vec3(.055,.056,.058) * sheen * (1. - 2. * bow * bow); }",
  "#endif",
  "#if defined(BIKE_BRUSH) || defined(BIKE_DISC)",                       // machine marks: the mirror picture is smeared across them
  " { ",
  "#ifdef BIKE_DISC",
  "#ifdef BIKE_LITE",
  "   float g = length(vBikeP.xy - uAxle), k = .5;",
  "#else",
  "   float g = length(vBikeP.xy - uAxle), k = bVn(vec3(g * 2.3, 3., 7.)) * .6 + bVn(vec3(g * .55, atan(vBikeP.y - uAxle.y, vBikeP.x - uAxle.x) * 2., 7.)) * .4;",
  "#endif",
  "   vec3 rd = (dFdx(g) * bR1 + dFdy(g) * bR2) / bDt; float rl = length(rd); if (rl > 1e-4 && abs(dot(normalize(rd), normal)) < .9) { rd /= rl; bGrain = normalize(cross(normal, rd)); bGrainK = .72 * smoothstep(100., 700., rl); normal = normalize(normal + rd * (k - .5) * .22 / (1. + bPx * bPx * 2.)); }",
  "   roughnessFactor += (k - .5) * .12;",
  "#else",
  "   float g = vBikeP.x; vec3 rd = (dFdx(g) * bR1 + dFdy(g) * bR2) / bDt; float rl = length(rd); ",
  "   if (rl > 1e-4) { bGrain = rd / rl; bGrainK = uGrain * smoothstep(300., 900., rl); }",
  "#ifndef BIKE_LITE",
  "   vec3 q = vBikeP * vec3(.03, 1.7, 1.7); float k = bVn(q); normal = normalize(normal + (vec3(k, bVn(q + 31.), bVn(q + 67.)) - .5) * .13 / (1. + bPx * bPx * 5.)); roughnessFactor += (k - .5) * .10 / (1. + bPx * bPx);",
  "#endif",
  "#endif",
  " }",
  "#endif",
  "#ifdef BIKE_TIRE",                                                    // moulded rings on the sidewall, scuffed high spots
  " { float g = length(vBikeP.xy - uAxle), wall = smoothstep(.45, .85, abs(inverseTransformDirection(geometryNormal, viewMatrix).z)), h = (smoothstep(.3, .5, abs(fract(g / 6.5) - .5)) * .5 + bVn(vBikeP * .8) * .22) * .0009 / (1. + bPx * bPx * .12);",
  "   normal = normalize(abs(bDt) * normal - sign(bDt) * wall * (dFdx(h) * bR1 + dFdy(h) * bR2)); float n = bVn(vBikeP * .07) * .6 + bVn(vBikeP * .31) * .4; diffuseColor.rgb *= .78 + .5 * n; roughnessFactor = clamp(roughnessFactor + (n - .5) * .22 - wall * .10, .3, 1.); }",
  "#endif",
  "#ifdef BIKE_BOLT",                                                    // the head darkens into the part it sits on and into its own socket
  " bSeat = mix(.30, 1., smoothstep(-.02, .34, vBolt.y)) * mix(1., .22, (1. - smoothstep(.30, .42, length(vBolt.xz))) * uSocket);",
  "#endif",
  "#ifndef FLAT_SHADED",                                                 // outer edges catch a little light, inner corners lose some
  " { vec3 bN = normalize(vNormal); float cx = dot(dFdx(bN), bSx) / max(dot(bSx, bSx), 1e-12), cy = dot(dFdy(bN), bSy) / max(dot(bSy, bSy), 1e-12), hi = max(cx, cy), lo = min(cx, cy);",
  "   if (!gl_FrontFacing) { hi = 0.; lo = 0.; } bEdge = smoothstep(120., 700., hi) * (1. - smoothstep(900., 5000., hi)); bCave = smoothstep(-40., -420., lo); }",
  "#endif",
  "totalEmissiveRadiance += uGlow * (.35 + .65 * (1. - bNV)) + vec3(.80,.88,1.) * uRim * pow(1. - bNV, 3.5);",
  "diffuseColor.a = mix(diffuseColor.a, .035 + .42 * pow(1. - bNV, 2.2), uGhost);"
].join("\n");
/* The light, worked out in one place for every material on the bike. Color comes from a big key box over the viewer's left
   shoulder, a weak fill and the room, scaled so a panel turned to the viewer keeps its hex; the painted room (envMap) is what gets
   mirrored. The room turns with the camera like a studio around a turntable (uTurn), except outdoors. bVis is the shadow map: from
   above in a moving picture; in a still one every averaged frame has its own light (uDome 1 sky, 2 key box). uVox is a coarse block
   copy of the bike: it darkens gaps between parts and puts neighbouring parts, not the lamps, into the reflections. */
var LIGHT = { uDome: { value: 0 }, uSpecK: { value: 1 }, uTurn: { value: null }, uAmbU: { value: null }, uAmbS: { value: null }, uAmbD: { value: null }, uKeyC: { value: null }, uKeyD: { value: null }, uFillC: { value: null }, uFillD: { value: null },
  uVox: { value: null }, uVoxO: { value: null }, uVoxS: { value: null }, uVoxK: { value: 0 }, uRootI: { value: null }, uMid: { value: null }, uSky: { value: 0 }, uDisc: { value: 1 }, uSunC: { value: null }, uSunD: { value: null }, uCap: { value: 0 } };
var LIGHT_DECL = [
  "uniform float uDome, uSpecK, uVoxK; uniform vec2 uTurn; uniform vec3 uAmbU, uAmbS, uAmbD, uKeyC, uKeyD, uFillC, uFillD, uVoxO, uVoxS; uniform vec3 uMid; uniform float uSky, uDisc; uniform vec3 uSunC, uSunD; uniform float uCap; vec3 bStrand = vec3(0.); float bVis = 1., bNL = 1., bEdge = 0., bCave = 0., bAO = 1., bSeat = 1., bGrainK = 0.; vec3 bGrain = vec3(1., 0., 0.); varying vec3 vRest;",
  "vec3 bTurn(vec3 w) { return vec3(w.x * uTurn.x - w.z * uTurn.y, w.y, w.x * uTurn.y + w.z * uTurn.x); }",
  "vec3 bUnturn(vec3 f) { return vec3(f.x * uTurn.x + f.z * uTurn.y, f.y, -f.x * uTurn.y + f.z * uTurn.x); }",
  // where a mirror ray lands in a room of finite size: a flat panel sweeps across lamps and drapes instead of showing one flat tone
  "vec3 bNear(vec3 r) { return normalize(r + (vRest - uMid) * .00085); }",
  "#ifdef BIKE_CHROME",                                                  // what polished metal sees: pale floor, a black horizon, a lit wall fading up, two roof boxes, drapes and strip lamps between
  "vec3 bRoomSharp(vec3 d) {",
  "  float h = d.y, a = atan(d.x, d.z), w = .010 + length(fwidth(d)) * .8, e = min(w, .25);",
  "  vec3 lo = mix(vec3(.62,.615,.60), vec3(.075,.077,.082), smoothstep(-.03, -.62, h)), up = mix(vec3(1.05,1.06,1.08), vec3(.13,.135,.15), smoothstep(.02, .50, h)); up = mix(up, vec3(.045,.047,.052), smoothstep(.45, .72, h));",
  "  float dr = 0., st = 0.; for (int i = 0; i < 5; i++) { float c = -2.45 + float(i) * 1.22, x = abs(a - c); x = min(x, 6.2831853 - x); dr = max(dr, 1. - smoothstep(.20 - e, .20 + e, x)); x = abs(a - c - .42); x = min(x, 6.2831853 - x); st = max(st, 1. - smoothstep(.055 - e * .5, .055 + e, x)); }",
  "  up *= mix(1., .10, dr); lo *= mix(1., .42, dr * smoothstep(-.7, -.05, h)); up += vec3(2.3,2.3,2.25) * st * smoothstep(.03, .12, h) * (1. - smoothstep(.62, .74, h));",
  "  vec3 c = mix(lo, up, smoothstep(-.012 - e * .5, .012 + e * .5, h)); c *= mix(.05, 1., smoothstep(.018, .05 + e, abs(h + .012)));",
  "  if (h > .3) { vec2 q = d.xz / h; float b = (1. - smoothstep(.17 - w, .19 + w, abs(q.y - .34))) * (1. - smoothstep(1.4, 1.6, abs(q.x))) + .8 * (1. - smoothstep(.07 - w, .09 + w, abs(q.y + .30))) * (1. - smoothstep(1.4, 1.6, abs(q.x))); c += vec3(2.7,2.68,2.6) * b * smoothstep(.45, .7, h) * mix(.35, 1., smoothstep(1.5, -.9, q.x)); }",
  "  return c; }",
  "#endif",
  "#ifdef BIKE_VOX",
  "uniform highp sampler3D uVox;",
  "float bVox(vec3 p, float l) { vec3 q = (p - uVoxO) / uVoxS; return all(greaterThan(q, vec3(0.))) && all(lessThan(q, vec3(1.))) ? textureLod(uVox, q, l).r : 0.; }",
  "#endif"
].join("\n");
var LIGHT_PARS = [
  "float bikeShade(vec3 w) {",                                           // how open this spot is, 0..1
  "#ifdef BIKE_VOX",
  "  float c = BIKE_VOX; vec3 p = vRest + w * c * .35;",
  "#ifdef BIKE_LITE",
  "  float a = bVox(p + w * c * 1.5, .5), b = bVox(p + w * c * 4., 1.9), o = (1. - .55 * a) * (1. - .95 * b);",
  "#else",
  "  float a = bVox(p + w * c * 1.2, .2), b = bVox(p + w * c * 3., 1.4), d = bVox(p + w * c * 7., 2.5), o = (1. - .50 * a) * (1. - .75 * b) * (1. - .75 * d);",
  "#endif",
  "  o *= mix(.55, 1., smoothstep(-40., 260., p.y + w.y * 120.)); return mix(1., o, uVoxK);",
  "#else",
  "  return 1.;",
  "#endif",
  "}",
  "float bikeMirror(vec3 r, vec3 w) {",                                          // share of a reflection that gets past the neighbouring parts
  "#ifdef BIKE_VOX",
  "  float c = BIKE_VOX; vec3 p = vRest + w * c * 1.7;",
  "#ifdef BIKE_LITE",
  "  float o = 1. - .9 * smoothstep(.05, .55, bVox(p + r * c * 5., 1.5));",
  "#else",
  "  float o = (1. - .85 * smoothstep(.06, .6, bVox(p + r * c * 3.6, 1.25))) * (1. - .8 * smoothstep(.05, .5, bVox(p + r * c * 8., 1.8))) * (1. - .7 * smoothstep(.05, .5, bVox(p + r * c * 17., 2.8)));",
  "#endif",
  "  return mix(1., o, uVoxK);",
  "#else",
  "  return mix(.45, 1., mix(.93, bVis, smoothstep(.10, .40, bNL)));",
  "#endif",
  "}",
  /* Bright strong colors only (red, blue, yellow plastics): more light than a color needs to show its hex makes the film curve bleach it, red goes
     coral. In the places the light on them stops at uCap (1 = shows the hex) and falls off sooner in the shade. Grays, chrome and dark paints keep theirs. */
  "float bHold(vec3 e, vec3 c) { if (uCap <= 0.) return 1.; float hi = max(max(c.r, c.g), c.b), lo = max(min(min(c.r, c.g), c.b), 0.), w = smoothstep(.45, .85, (hi - lo) / max(hi, .001)) * smoothstep(.13, .34, hi); float x = max(dot(e, vec3(.4, .45, .15)), .001) / uCap, y = x < 1. ? pow(x, 1.3) : 1. + .06 * (1. - exp((1. - x) * 2.)); return mix(1., y / x, w); }",
  "vec3 bikeLight(vec3 n) {",
  "  vec3 w = inverseTransformDirection(n, viewMatrix), f = bTurn(w); bAO = bikeShade(w);",
  "  vec3 amb = mix(mix(uAmbS, uAmbU, smoothstep(0., 1., f.y)), uAmbD, smoothstep(0., 1., -f.y)) + uFillC * clamp(dot(f, uFillD) * .7 + .3, 0., 1.);",
  "  vec3 key = uKeyC * pow(clamp((dot(f, uKeyD) + .45) / 1.45, 0., 1.), 1.25);",
  "  bool back2 = uSunC.r > 0.; vec3 sun = uSunC * pow(clamp(dot(f, uSunD) * .85 + .15, 0., 1.), 1.5) * mix(.5, .3 + .7 * bVis, smoothstep(.06, .34, bNL));",
  "  float ao = bAO * (1. - .45 * bCave), back = .5 * ao;",
  "  if (back2 && uDome > 1.5) return amb * ao * .5 + 2. * key * mix(ao, 1., .5) * .92 + 2. * sun * mix(ao, 1., .5);",       // a low sun behind the bike and a bounce card in front: the sun's shadow must not cut into the front light
  "  if (back2 && uDome < .5) return amb * ao + key * mix(ao, 1., .4) + sun * mix(ao, 1., .5);",
  "  if (uDome > 1.5) return amb * ao * .5 + 2. * key * mix(back, bVis, smoothstep(.0, .22, bNL)) * mix(ao, 1., .55);",
  "  if (uDome > .5) return amb * ao * (.5 + (4. * max(bNL, 0.) * bVis + .25) / (1.25 + w.y));",
  "  float o = mix(.93, bVis, smoothstep(.10, .40, bNL)); return amb * ao * mix(.72, 1., o) + key * mix(ao, 1., .4) * mix(.42, 1., o); }",
  "void main() {"
].join("\n");
var LIGHT_BEGIN, LIGHT_MAPS, LIGHT_END, ENV_PARS, PHYS;
function relight(sh, r) {
  var C = THREE.ShaderChunk;
  if (!LIGHT_BEGIN) {
    var b = C.lights_fragment_begin, i = b.indexOf("#if ( NUM_DIR_LIGHTS > 0 )"), j = b.indexOf("#if ( NUM_RECT_AREA_LIGHTS"), d = b.slice(i, j);
    d = d.replace(/directLight\.color \*= all\([^;]*?\? (getShadow\([^;]*\)) : 1\.0;/, "bVis = receiveShadow ? $1 : 1.0;").replace("RE_Direct( directLight, geometry, material, reflectedLight );", "bNL = dot( geometry.normal, directLight.direction );");
    LIGHT_BEGIN = b.slice(0, i) + d + b.slice(j); LIGHT_MAPS = C.lights_fragment_maps.replace("clearcoatRadiance += ", "if (material.clearcoat > .0) clearcoatRadiance += ").replace("iblIrradiance += getLightProbeIndirectIrradiance( geometry, maxMipLevel );", "vec3 bE = bikeLight( geometry.normal ); iblIrradiance += PI * bE * bHold( bE, material.diffuseColor );");
    ENV_PARS = C.envmap_physical_pars_fragment.replace("vec3 reflectVec = reflect( -viewDir, normal );", "vec3 bn = normal; if (bGrainK > 0.) { vec3 at = cross(bGrain, viewDir); bn = normalize(mix(normal, cross(at, bGrain), bGrainK)); } vec3 reflectVec = reflect( -viewDir, bn );")
      .replace("reflectVec = inverseTransformDirection( reflectVec, viewMatrix );", "reflectVec = bTurn( bNear( inverseTransformDirection( reflectVec, viewMatrix ) ) );")
      .replace("return envMapColor.rgb * envMapIntensity;", "vec3 bR = envMapColor.rgb;\n#ifdef BIKE_CHROME\n bR = mix(bR, bRoomSharp(reflectVec), clamp(.78 - .48 * uSky, 0., 1.));\n#endif\n#ifndef BIKE_METAL\n bR = max(bR - vec3(.055), vec3(0.));\n#endif\n return bR * envMapIntensity;");
    PHYS = C.lights_physical_fragment.replace("material.specularRoughness += geometryRoughness;", "material.specularRoughness += min(geometryRoughness, .5) * .7;\n#ifdef BIKE_CHROME\n material.specularRoughness = min(material.specularRoughness, .16);\n#endif").replace("material.clearcoatRoughness += geometryRoughness;", "material.clearcoatRoughness += min(geometryRoughness, .5) * .7;");
    LIGHT_END = "#include <lights_fragment_end>\n vec3 bW = inverseTransformDirection( reflect( -geometry.viewDir, geometry.normal ), viewMatrix ); vec3 bN2 = inverseTransformDirection( geometry.normal, viewMatrix ); float bG = 1. - saturate( dot( geometry.normal, geometry.viewDir ) );\n" +
      "reflectedLight.indirectDiffuse *= bSeat; reflectedLight.indirectSpecular *= uSpecK * bikeMirror( bW, bN2 ) * mix(bAO, 1., .45) * (1. - .5 * bCave) * bSeat * (1. + .55 * bEdge) * (1. - .93 * (1. - .7 * metalnessFactor) * smoothstep(.30, .70, bG) * smoothstep(.55, .97, bN2.y));\n reflectedLight.indirectSpecular += bStrand * uKeyC * mix(.35, 1., bAO);\n#ifdef BIKE_DISC\n { vec3 V = geometry.viewDir, K1 = normalize(V + (viewMatrix * vec4(bUnturn(uKeyD), 0.)).xyz), K2 = normalize(V + (viewMatrix * vec4(bUnturn(normalize(vec3(.75,.35,.62))), 0.)).xyz); float a1 = dot(bGrain, K1), a2 = dot(bGrain, K2), on = step(.01, bGrainK); a1 = pow(max(1. - a1 * a1, 0.), 26.); a2 = pow(max(1. - a2 * a2, 0.), 40.);\n reflectedLight.indirectSpecular += material.specularColor * uKeyC * uDisc * (.27 + on * (1.05 * a1 + .60 * a2)) * mix(.4, 1., bAO) * mix(.6, 1., bVis); }\n#elif defined(BIKE_METAL) && !defined(BIKE_CHROME) && !defined(BIKE_CARBON)\n if (roughnessFactor > .22) { vec3 f = bTurn(bN2); reflectedLight.indirectSpecular += material.specularColor * metalnessFactor * uKeyC * (.08 + .13 * smoothstep(.15, .95, dot(f, normalize(uKeyD + vec3(.25,-.1,.35))))) * bAO * bSeat; }\n#endif\n#ifdef BIKE_GLASS\n diffuseColor.a = clamp( diffuseColor.a + dot( reflectedLight.indirectSpecular, vec3(.22) ), 0., .92 );\n#endif";
  }
  for (var k in LIGHT) sh.uniforms[k] = LIGHT[k];
  sh.vertexShader = "varying vec3 vRest; uniform mat4 uRootI;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vRest = (uRootI * modelMatrix * vec4(transformed, 1.)).xyz;");
  sh.fragmentShader = (r && r.capabilities.isWebGL2 ? "#define BIKE_VOX " + VOX.toFixed(1) + "\n" : "") + LIGHT_DECL + "\n" + sh.fragmentShader.replace("#include <envmap_physical_pars_fragment>", ENV_PARS).replace("#include <lights_physical_fragment>", PHYS).replace("void main() {", LIGHT_PARS).replace("#include <lights_fragment_begin>", LIGHT_BEGIN).replace("#include <lights_fragment_maps>", LIGHT_MAPS).replace("#include <lights_fragment_end>", LIGHT_END);
}
var VOX = 13;                                   // mm, side of one block
function adopt(m) {                             // a part's own material (seat, screens) gets the same light
  if (!m || !m.isMeshStandardMaterial || m.userData.bike || m.userData.lit) return; m.userData.lit = true; var was = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
  m.onBeforeCompile = function (sh, r) { if (was) was.call(m, sh, r); relight(sh, r); }; var tag = key ? key() : ""; m.customProgramCacheKey = function () { return tag + "|lit"; }; m.needsUpdate = true;
}
function adoptAll(g) { g.traverse(function (o) { if (o.isMesh) [].concat(o.material).forEach(adopt); }); }
function patchShader(sh, r) {
  relight(sh, r); var u = this.userData.u; for (var k in u) sh.uniforms[k] = u[k];
  sh.vertexShader = "varying vec3 vBikeP;\n#ifdef BIKE_BOLT\nvarying vec3 vBolt;\n#endif\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vBikeP = position;\n#ifdef USE_INSTANCING\n vBikeP = (instanceMatrix * vec4(position, 1.)).xyz;\n#endif\n#ifdef BIKE_BOLT\n vBolt = position;\n#endif").replace("vRest = (uRootI * modelMatrix * vec4(transformed, 1.)).xyz;", "vRest = vBikeP;");
  sh.fragmentShader = FRAG_PARS + "\n" + sh.fragmentShader.replace("#include <normal_fragment_maps>", FRAG_MAIN);
}
function newMaterial() {
  var m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide });
  m.userData.bike = true; m.extensions = { derivatives: true };
  m.userData.u = { uGlow: { value: new THREE.Color(0, 0, 0) }, uGhost: { value: 0 }, uRim: { value: 0 }, uFlake: { value: 0 }, uWrinkle: { value: 0 }, uAxle: { value: new THREE.Vector2() }, uSocket: { value: 0 }, uGrain: { value: 0 }, uForge: { value: 0 }, uLit: { value: 0 }, uSpark: { value: new THREE.Vector2(0, .7) } };
  m.onBeforeCompile = patchShader; m.customProgramCacheKey = function () { return "bike3"; };
  return m;
}
// ACES tone mapping greys out strong colours, so the picked colour goes through its inverse first and a
// lit panel shows the hex that was chosen. LIT = light times exposure on a panel in this studio (measured).
var LIT = 1.07, ACES_IN = null, ACES_OUT;
function trueColour(c, lo, hi) {
  if (!ACES_IN) { ACES_IN = new THREE.Matrix3().set(0.59719, 0.35458, 0.04823, 0.076, 0.90834, 0.01566, 0.0284, 0.13383, 0.83777).invert(); ACES_OUT = new THREE.Matrix3().set(1.60475, -0.53108, -0.07367, -0.10208, 1.10813, -0.00605, -0.00327, -0.07276, 1.07602).invert(); }
  function f(y) { y = Math.max(0, Math.min(0.96, y)); var A = 1 - 0.983729 * y, B = 0.0245786 - 0.432951 * y, C = -(0.000090537 + 0.238081 * y); return (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A); }
  var v = new THREE.Vector3(Math.min(c.r, 0.9), Math.min(c.g, 0.9), Math.min(c.b, 0.9)).applyMatrix3(ACES_OUT); v.set(f(v.x), f(v.y), f(v.z)).applyMatrix3(ACES_IN).multiplyScalar(0.6 / LIT);
  function k(x) { return Math.max(lo, Math.min(hi, x)); } c.setRGB(k(v.x), k(v.y), k(v.z)); return c;
}
function applyFinish(m, hex, finish, kind, surf, axle) {
  var K = KIND[kind] || KIND.powder, f = FINISH[finish] || FINISH[K.finish], u = m.userData.u, c = new THREE.Color(), lite = m.defines.BIKE_LITE !== undefined, bare = !finish || finish === "raw";
  try { c.set(hex || K.hex); } catch (e) { c.set(K.hex); }
  c.convertSRGBToLinear();
  var metal = f.m, rough = f.r, coat = f.c, cr = f.cr, wr = f.wrinkle ? 0.8 : 0, wa = 0.42, flake = f.flake || 0, opacity = 1, lum = 0, floor = metal > 0.5 ? 0.03 : 0.0012, brush = 0, bolt = m.userData.bolt, e = f.e;
  if (kind === "rubber") { metal = 0; coat = 0; rough = finish === "gloss" ? 0.42 : finish === "satin" ? 0.52 : 0.68; flake = 0; if (!wr && !lite) { wr = 0.6; wa = 0.22; } }
  if (kind === "vinyl") { metal = 0; coat = 0; rough = finish === "gloss" ? 0.34 : finish === "satin" ? 0.46 : 0.60; if (!wr) { wr = 0.9; wa = 0.45; } }
  if (finish === "brushed" || ((kind === "alloy" || kind === "steel") && bare && !bolt && surf !== "cast" && surf !== "wire")) brush = finish === "brushed" ? 0.78 : 0.55;
  if (surf === "cast" && bare && metal > 0.5) { rough = 0.46; flake = 0.05; }                                                          // blasted castings
  if (surf === "tube" && metal > 0.5) { rough = finish === "chrome" ? 0.02 : 0.16; flake = 0; brush = 0; }                              // hard anodised or chromed fork legs are polished
  if (surf === "disc" && metal > 0.5 && finish !== "chrome") { c.lerp(new THREE.Color(0.68, 0.685, 0.69), 0.45); }
  if (surf === "wire" && metal > 0.5) { rough = 0.24; flake = 0; c.multiplyScalar(0.72); }
  if (bolt && metal > 0.5 && bare) { rough = 0.30; flake = 0; c.multiplyScalar(0.50); }                                                 // zinc plate, duller than polished parts
  if (kind === "powder" && finish === "satin" && !lite) { wr = 1.9; wa = 0.045; }                                                          // the faint orange peel of baked powder
  if (kind === "powder" && finish === "gloss" && !lite) { wr = 3.2; wa = 0.022; }
  if (kind === "plastic" && !wr && !lite && finish !== "gloss") { wr = 0.6; wa = finish === "matte" ? 0.26 : 0.16; }                      // moulded grain
  if (kind === "plastic" && finish === "gloss") { coat = 0.8; cr = 0.05; }
  if (kind === "copper" && bare) { rough = 0.28; }
  if (kind === "glass") { metal = 0; rough = 0.06; coat = 1; cr = 0.01; opacity = 0.12; wr = flake = 0; }
  if (kind === "screen") { metal = 0; rough = 0.16; coat = 1; cr = 0.02; }
  if (surf === "panel") { coat = 0.25; cr = 0.12; e = 0.35; } if (surf === "bezel") { coat = 0.35; cr = 0.14; e = 0.5; } if (surf === "lit") { coat = 0; e = 0.2; }     // a display is read, not mirrored
  if (finish === "carbon" || finish === "forged") { wr = flake = brush = 0; metal = 0.62; } u.uForge.value = finish === "forged" ? 1 : 0;
  if (metal < 0.5) { trueColour(c, -0.12, 1); if (kind !== "lamp" && kind !== "glass" && surf !== "lit") c.addScalar(-0.009); }            // what the sheen on top adds back else if (!bare && finish !== "chrome" && kind !== "copper") trueColour(c, 0, 1);
  if (lite && flake < 0.06) flake = 0;
  lum = c.r * 0.21 + c.g * 0.72 + c.b * 0.07;
  if (lum < floor) { var add = floor - lum; c.r += add; c.g += add; c.b += add * 1.08; }       // pure black still catches light
  m.color.copy(c); m.metalness = metal; m.reflectivity = coat > 0.5 && metal < 0.5 && kind !== "glass" && kind !== "screen" ? 0.2 : finish === "matte" ? 0.40 : 0.5; m.roughness = rough; m.clearcoatRoughness = cr; m.envMapIntensity = e;
  if (kind === "lamp") { m.emissive.copy(c); m.emissiveIntensity = 0.85; } else if (surf === "lit") { m.emissive.copy(c); m.emissiveIntensity = 0.55; } else m.emissive.setRGB(0, 0, 0);
  u.uFlake.value = flake; u.uWrinkle.value = wa; u.uRim.value = 0; if (axle) u.uAxle.value.set(axle[0], axle[1]);
  var spark = flake > 0 && f.spark && kind !== "rubber" && kind !== "vinyl" ? f.spark : 0; u.uSpark.value.set(spark, f.tint || .7);
  var d = m.defines, disc = surf === "disc" && metal > 0.5 && finish !== "chrome", sig = [coat > 0, flake > 0, wr, !!f.candy, brush > 0, disc, surf === "tire" && !lite, finish === "carbon" || finish === "forged", kind === "glass", bolt > 0, spark > 0, metal > 0.5, finish === "chrome" && metal > 0.5].join();
  m.clearcoat = coat; m.userData.opacity = opacity;
  if (m.userData.sig !== sig) {
    m.userData.sig = sig; ["FLAKE", "WRINKLE", "CANDY", "BRUSH", "DISC", "TIRE", "CARBON", "GLASS", "BOLT", "METAL", "CHROME", "SPARK"].forEach(function (k) { delete d["BIKE_" + k]; });
    if (disc) d.BIKE_DISC = ""; else if (brush) d.BIKE_BRUSH = ""; if (surf === "tire" && !lite) d.BIKE_TIRE = ""; if (finish === "carbon" || finish === "forged") d.BIKE_CARBON = ""; if (metal > 0.5) d.BIKE_METAL = ""; if (finish === "chrome" && metal > 0.5) d.BIKE_CHROME = ""; if (kind === "glass") d.BIKE_GLASS = ""; if (bolt) d.BIKE_BOLT = ""; if (spark) d.BIKE_SPARK = ""; u.uSocket.value = bolt === 1 ? 1 : 0; u.uGrain.value = brush;
    if (flake) d.BIKE_FLAKE = ""; if (wr) d.BIKE_WRINKLE = wr.toFixed(2); if (f.candy) d.BIKE_CANDY = ""; m.needsUpdate = true;
  }
  setGhost(m, m.userData.ghost || 0);
}
function setGhost(m, g) {
  if (m.userData.bike) { m.userData.ghost = g; m.userData.u.uGhost.value = g; m.opacity = m.userData.opacity == null ? 1 : m.userData.opacity; m.transparent = g > 0 || m.opacity < 1; m.depthWrite = !m.transparent; return; }
  if (!m.userData.orig) m.userData.orig = { o: m.opacity, t: m.transparent, d: m.depthWrite };
  var O = m.userData.orig; m.opacity = g ? O.o * 0.14 : O.o; m.transparent = g ? true : O.t; m.depthWrite = g ? false : O.d;
}
/* ---------- fine control: state.fine = {bolts: paint|null, bits: {"slot.zone" or "slot.zone@L": paint}, stripes: {...}|null}
   paint = {hex, finish} or {match: "slot.zone"}. It lies on top of state.colors, so a build saved without it looks as before.
   Order: one bit, then all bolts, then state.colors, then the part's and the bike's own color. ---------- */
var BOLT_NAME = /\b(bolts?|nuts?|screws?|washers?)\b/i, NOT_BOLT = /bolt-on|guards?\b/i, BOLT_ID = /^(bolts|hardware|washer|titanium|big|nut|nuts|retainer)$/;
var CHROME = { hex: "#d9dbde", finish: "chrome" };
function isBoltZone(cat, slot, zone) {
  var c = slotOfCat(cat, slot), z = c && (c.zones || []).filter(function (x) { return x.id === zone; })[0], n = (z && z.name) || "";
  return BOLT_ID.test(zone) || (/Axle$/.test(slot) && zone === "axle") || (BOLT_NAME.test(n) && !NOT_BOLT.test(n));
}
function isHex(h) { return typeof h === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(h.trim()); }
function cleanPaint(c) {
  if (typeof c === "string") c = { hex: c }; if (!c || typeof c !== "object") return null; var f = typeof c.finish === "string" && FINISH[c.finish] ? c.finish : null, o;
  if (typeof c.match === "string" && /^\w+\.\w+$/.test(c.match)) o = { match: c.match }; else if (isHex(c.hex)) o = { hex: c.hex.trim().toLowerCase() }; else return null; if (f) o.finish = f; return o;
}
function within(v, a, b, d) { v = +v; return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; }
var STRIPE = { count: [0, 12], width: [4, 40], spacing: [16, 90], start: [30, 320], height: [1, 10] };
function cleanStripes(q) {
  if (!q || typeof q !== "object") return null; var o = {}, k; for (k in STRIPE) if (q[k] !== undefined && q[k] !== null && q[k] !== "" && isFinite(+q[k])) o[k] = within(q[k], STRIPE[k][0], STRIPE[k][1]);
  if (o.count !== undefined) o.count = Math.round(o.count); if (/^(fin|strip|cord)$/.test(q.type)) o.type = q.type; if (/^(straight|slant|v|wave)$/.test(q.shape)) o.shape = q.shape;
  if (q.color) { var c = cleanPaint(q.color); if (c) o.color = c; } if (Array.isArray(q.colors)) { o.colors = q.colors.slice(0, 12).map(cleanPaint); if (!o.colors.some(Boolean)) delete o.colors; } return Object.keys(o).length ? o : null;
}
/* anything a page, a link or an old save hands over -> a safe copy, or null when nothing is left */
function cleanFine(f) {
  if (!f || typeof f !== "object") return null; var o = {}, b = cleanPaint(f.bolts), t = cleanStripes(f.stripes), bits = {}, n = 0;
  if (f.bits && typeof f.bits === "object") Object.keys(f.bits).forEach(function (k) { var c = n < 400 && /^[A-Za-z]\w*\.[A-Za-z]\w*(@[LR]|@b-?\d{1,4}_-?\d{1,4}_-?\d{1,4})?$/.test(k) && cleanPaint(f.bits[k]); if (c) { bits[k] = c; n++; } });
  if (b) o.bolts = b; if (n) o.bits = bits; if (t) o.stripes = t; return b || n || t ? o : null;
}
/* every piece of a bike that can have its own color */
var SOLO = /^(graphics|seat|chain|wiring|display|frontTire|rearTire|frontRim|rearRim|frontSpokes|rearSpokes|frontHub|rearHub|frontDisc|rearDisc|frontCaliper|rearCaliper|leverL|leverR|throttle|kickstand|rearSprocket|driveSprocket|chainGuide|chainGuard|shock|keySwitch|brakeHoses|motor|controller|chargePort|primaryDrive)$/;
var GROUPS = {                                 // word: [slots, zones, name]. An empty zone test means the slot's main zone
  rims: [/^(front|rear)Rim$/, /^rim$/, "Rims"], lips: [/^(front|rear)Rim$/, /^lip$/, "Rim lips"], spokes: [/^(front|rear)Spokes$/, /^(spokes|web)$/, "Spokes"], nipples: [/^(front|rear)Spokes$/, /^nipples$/, "Spoke nipples"], hubs: [/^(front|rear)Hub$/, /^(hub|carrier)$/, "Hubs"],
  calipers: [/^(front|rear)Caliper$/, /^body$/, "Calipers"], discs: [/^(front|rear)Disc$/, /^track$/, "Brake discs"], levers: [/^lever[LR]$/, /^lever$/, "Lever blades"], leverBodies: [/^lever[LR]$/, /^body$/, "Lever bodies"], clamps: [/^(tripleClamps|risers)$/, /^(clamps|risers|caps)$/, "Clamps and risers"],
  springs: [/^(shock|kickstand)$/, /^spring$/, "Springs"], spring: [/^shock$/, /^spring$/, "Shock spring"], pegs: [/^pegs$/, /^body$/, "Foot pegs"], grips: [/^grips$/, /^grip$/, "Grips"], sprockets: [/^(rear|drive)Sprocket$/, /^sprocket$/, "Sprockets"], chain: [/^chain$/, /^(outer|gold)$/, "Chain"], axles: [/^(front|rear)Axle$/, /^(axle|nut)$/, "Axles"], forkTubes: [/^fork$/, /^outer$/, "Fork tubes"], forkCaps: [/^fork$/, /^caps?/, "Fork caps"],
  frame: [/^(frame|subframe|swingarm)$/, /^(frame|subframe|arm)$/, "Frame and swingarm"]
};
function mainPaint(cat) { var c = (cat && cat.slots) || {}, L = ["frame", "swingarm", "sideShrouds"], i, z; for (i = 0; i < L.length; i++) { z = c[L[i]] && c[L[i]].zones && c[L[i]].zones[0]; if (z) return L[i] + "." + z.id; } for (i in c) if (c[i].zones && c[i].zones[0]) return i + "." + c[i].zones[0].id; return null; }
function bitName(cat, slot, z, side) {
  var n = slotOfCat(cat, slot).name || slot, q = z.name || z.id, a = n.toLowerCase(), b = q.toLowerCase(); return (a.indexOf(b) >= 0 ? n : n + ": " + b) + (side ? (side === "L" ? ", left" : ", right") : "");
}
/* which bits a word or a list of words means: "bolts" "bolts:frontRim" "rims" "rims:front" "grips:left" "frontRim.lip" "grips.grip@L" "frontRim" */
function bitsOf(cat, target) {
  var out = [], C = (cat && cat.slots) || {}; [].concat(target || []).forEach(function (t) {
    t = String(t); var m = /^(\w+)\.(\w+)(@[LR]|@b[-\d_]+)?$/.exec(t), a = t.split(":"), w = a[0], q = (a[1] || "").toLowerCase(), end = q === "front" || q === "rear" ? q : "", side = q === "left" ? "@L" : q === "right" ? "@R" : "", G = GROUPS[w];
    if (m) { if (C[m[1]]) out.push(t); return; }
    Object.keys(C).forEach(function (s) {
      if (end && s.indexOf(end) !== 0) return; if (w === "bolts" && a[1] && !end && !side && s !== a[1]) return; if (w !== "bolts" && (G && !(w === s && !G[0].test(s)) ? !G[0].test(s) : w !== s)) return;
      if (side && /^lever[LR]$/.test(s)) { if (s.slice(-1) !== side.slice(-1)) return; } (C[s].zones || []).forEach(function (z) { if (w === "bolts" ? isBoltZone(cat, s, z.id) : G && G[0].test(s) ? G[1].test(z.id) : true) out.push(s + "." + z.id + (/^lever[LR]$/.test(s) ? "" : side)); });
    });
  }); return out.filter(function (x, i) { return out.indexOf(x) === i; });
}
function boltAt(k) { var m = /@b(-?\d+)_(-?\d+)_(-?\d+)$/.exec(k); return m ? [+m[1], +m[2], +m[3]] : null; }      // one single bolt is known by where it sits on the bike, in mm
/* paint bits of a saved build and hand back a new `fine` for it. paint null = back to how it was. Changes nothing itself. */
function paintFine(fine, cat, target, paint) {
  var f = cleanFine(fine) || {}, c = paint === null || paint === undefined ? null : cleanPaint(paint), t = [].concat(target); if (paint && !c) return cleanFine(f);
  f.bits = f.bits || {}; t.forEach(function (w) {
    if (w === "bolts") { if (c) f.bolts = c; else delete f.bolts; Object.keys(f.bits).forEach(function (k) { var m = k.split("@")[0].split("."); if (isBoltZone(cat, m[0], m[1])) delete f.bits[k]; }); return; }
    bitsOf(cat, w).forEach(function (k) { if (k.indexOf("@b") < 0) { var b0 = k.split("@")[0], e0 = k.slice(b0.length); Object.keys(f.bits).forEach(function (q) { if (q.indexOf(b0 + "@") !== 0) return; var one = boltAt(q); if (!e0 || (one && Math.abs(one[2]) > 4 && (one[2] > 0 ? "@R" : "@L") === e0)) delete f.bits[q]; }); } if (c) f.bits[k] = c; else delete f.bits[k]; });
  }); return cleanFine(f);
}
function rgbOf(h) { h = h.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) || 0; }); }
function toHex(a) { return "#" + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
function labOf(a) { var l = a.map(function (v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }), f = function (t) { return t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; }, x = f((l[0] * .4124 + l[1] * .3576 + l[2] * .1805) / .95047), y = f(l[0] * .2126 + l[1] * .7152 + l[2] * .0722), z = f((l[0] * .0193 + l[1] * .1192 + l[2] * .9505) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; }
function labDist(a, b) { var p = labOf(a), q = labOf(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
/* metallics and chromes to offer beside the plain colors. Screen colors by eye, not a maker's sample. */
var PAINTS = [["cherry", "Metallic cherry red", "#74061a", "metallic"], ["candyRed", "Candy red", "#c40d1a", "candy"], ["burntOrange", "Metallic burnt orange", "#b8470f", "metallic"], ["copper", "Metallic copper", "#a4562c", "metallic"], ["gold", "Metallic gold", "#b08a35", "metallic"], ["lime", "Metallic lime", "#6f9d1c", "metallic"], ["forest", "Metallic forest green", "#0f4a2c", "metallic"], ["teal", "Metallic teal", "#0b6a70", "metallic"], ["deepBlue", "Metallic deep blue", "#0f2f86", "metallic"], ["candyBlue", "Candy blue", "#0b4fd0", "candy"], ["violet", "Metallic violet", "#4a1c86", "metallic"], ["candyPink", "Candy pink", "#d81f78", "candy"], ["gunmetal", "Metallic gunmetal", "#3b3f45", "metallic"], ["graphite", "Metallic black", "#15161a", "metallic"], ["silver", "Metallic silver", "#a7abb0", "metallic"], ["pearl", "Metallic white", "#e2e1dc", "metallic"], ["chrome", "Chrome", "#d9dbde", "chrome"], ["blackChrome", "Black chrome", "#4a4d53", "chrome"], ["goldChrome", "Gold chrome", "#d8ac52", "chrome"], ["redChrome", "Red chrome", "#c02030", "chrome"]].map(function (a) { return { id: a[0], name: a[1], hex: a[2], finish: a[3] }; });
/* lookup(slot, zone) -> {hex, finish} or null. Instanced meshes get a twin so programs do not flip-flop. */
function MaterialBank(lookup, lite, axleOf) {
  var all = {}, bySlot = {};
  function paint(e) { var z = lookup(e.slot, e.zone, e.mat.userData.bolt > 0) || {}, K = KIND[e.kind] || KIND.powder; applyFinish(e.mat, z.hex || K.hex, z.finish || K.finish, e.kind, surfaceOf(e.slot, e.zone.split("@")[0]), axleOf && axleOf(e.slot)); }
  function get(slot, zone, kind, inst) {        // inst: "|i" spokes, links, knobs; "|b" bolt heads
    var key = slot + "|" + zone + "|" + kind + (inst || ""), e = all[key];
    if (!e) { e = all[key] = { slot: slot, zone: zone, kind: kind, mat: newMaterial() }; if (lite) e.mat.defines.BIKE_LITE = ""; e.mat.userData.bolt = inst === "|b" ? 1 : inst === "|h" ? 2 : 0; e.mat.name = key; e.mat.userData.e = e; (bySlot[slot] = bySlot[slot] || []).push(e); paint(e); }
    return e.mat;
  }
  return {
    get: get, twin: function (m, how) { var e = m.userData.e; return e ? get(e.slot, e.zone, e.kind, how || "|i") : m; },
    paint: function (slot) { (bySlot[slot] || []).forEach(paint); }, slot: function (s) { return (bySlot[s] || []).map(function (e) { return e.mat; }); },
    dispose: function () { for (var k in all) all[k].mat.dispose(); }
  };
}

/* ---------- slot tables ---------- */
var SYS = {
  frame: "frame subframe swingarm shock skidPlate pegs kickstand chainGuard axleBlocks fasteners",
  wheels: "frontTire frontRim frontSpokes frontHub frontAxle rearTire rearRim rearSpokes rearHub rearAxle frontDisc rearDisc frontCaliper rearCaliper brakeHoses rearSprocket driveSprocket chain chainGuide",
  front: "fork tripleClamps handlebar risers grips leverL leverR throttle display keySwitch headlight numberPlate frontFender handguards mirrors",
  power: "motor motorCover primaryDrive battery batteryTray controller wiring chargePort",
  body: "seat sideShrouds sidePanels tail rearFender taillight graphics"
};
var SLOTS = [], FRONT = SYS.front.split(" "), STEER = {}, SPIN = {};
Object.keys(SYS).forEach(function (k) { SYS[k] = SYS[k].split(" "); SLOTS = SLOTS.concat(SYS[k]); });
FRONT.concat("frontTire frontRim frontSpokes frontHub frontAxle frontDisc frontCaliper".split(" ")).forEach(function (s) { STEER[s] = true; });
"frontTire frontRim frontSpokes frontHub frontDisc".split(" ").forEach(function (s) { SPIN[s] = "front"; });
"rearTire rearRim rearSpokes rearHub rearDisc rearSprocket".split(" ").forEach(function (s) { SPIN[s] = "rear"; });
SPIN.driveSprocket = "drive";
var FRONT_DRIVERS = { handlebar: 1, risers: 1, tripleClamps: 1, fork: 1 };
// [x, y, z, split]: mm moved at full explode; split pushes left and right halves apart
var EXPLODE = {
  frame: [0, 0, 0], subframe: [-150, 150, 0], swingarm: [-170, -70, 0], shock: [-90, -10, 0], skidPlate: [80, -420, 0], pegs: [0, -110, 0, 200], kickstand: [-60, -230, -200], chainGuard: [-150, 40, -330], axleBlocks: [-330, -40, 0, 190], fasteners: [0, 0, 0, 170],
  frontTire: [520, -40, 230], frontRim: [520, -40, 110], frontSpokes: [520, -40, 20], frontHub: [520, -40, -60], frontAxle: [520, -40, 420], frontDisc: [520, -40, -220], frontCaliper: [460, 0, -330],
  rearTire: [-520, -40, 230], rearRim: [-520, -40, 110], rearSpokes: [-520, -40, 20], rearHub: [-520, -40, -60], rearAxle: [-520, -40, 520], rearDisc: [-520, -40, 330], rearCaliper: [-460, 0, 430], rearSprocket: [-520, -40, -220],
  brakeHoses: [220, 260, 240], driveSprocket: [40, -270, -460], chain: [-190, -160, -330], chainGuide: [-230, -290, -260],
  fork: [330, 20, 0], tripleClamps: [210, 200, 0], risers: [150, 320, 0], handlebar: [130, 440, 0], grips: [130, 440, 0, 160], leverL: [240, 450, -70], leverR: [240, 450, 70], throttle: [130, 440, 330], display: [40, 590, 0], keySwitch: [-60, 500, 0], headlight: [440, 330, 0], numberPlate: [580, 260, 0], frontFender: [560, 190, 0], handguards: [360, 430, 0, 170], mirrors: [60, 620, 0, 160],
  motor: [40, -270, 0], motorCover: [40, -270, -170], primaryDrive: [40, -270, -330], battery: [40, 300, 0], batteryTray: [40, 170, 0], controller: [-60, 360, 0], wiring: [-20, 230, 190], chargePort: [40, 120, 330],
  seat: [-40, 520, 0], sideShrouds: [60, 60, 0, 330], sidePanels: [-20, 0, 0, 270], tail: [-240, 290, 0], rearFender: [-420, 140, 0], taillight: [-420, 330, 0], graphics: [60, 60, 0, 400]
};
var XRAY_SHELL = {}; "frame subframe swingarm skidPlate chainGuard seat sideShrouds sidePanels tail rearFender frontFender graphics motorCover batteryTray numberPlate headlight fork frontTire rearTire handguards".split(" ").forEach(function (s) { XRAY_SHELL[s] = 1; });
var ANCHOR = { frontTire: "frontAxle", frontRim: "frontAxle", frontSpokes: "frontAxle", frontHub: "frontAxle", frontAxle: "frontAxle", frontDisc: "frontAxle", frontCaliper: "frontAxle", rearTire: "rearAxle", rearRim: "rearAxle", rearSpokes: "rearAxle", rearHub: "rearAxle", rearAxle: "rearAxle", rearDisc: "rearAxle", rearCaliper: "rearAxle", axleBlocks: "rearAxle",
  rearSprocket: "rearSprocket", driveSprocket: "driveSprocket", chain: "driveSprocket", chainGuide: "rearSprocket", chainGuard: "driveSprocket", brakeHoses: "headBottom", swingarm: "swingPivot", shock: "shockTop", pegs: "pegR", kickstand: "kickstandPivot", skidPlate: "motorCentre", subframe: "seatTail", fork: "forkLowerClamp", tripleClamps: "forkLowerClamp",
  handlebar: "barClamp", risers: "barClamp", grips: "barClamp", leverL: "barClamp", leverR: "barClamp", throttle: "barClamp", mirrors: "barClamp", handguards: "barClamp", keySwitch: "barClamp", display: "displayCentre", headlight: "headlightCentre", numberPlate: "headlightCentre", frontFender: "frontFenderCentre", motor: "motorCentre", motorCover: "motorCentre", primaryDrive: "motorCentre",
  battery: "batteryCentre", batteryTray: "batteryCentre", controller: "controllerCentre", wiring: "controllerCentre", chargePort: "batteryCentre", seat: "seatNose", tail: "tailTip", rearFender: "tailTip", taillight: "tailTip", sideShrouds: "batteryCentre", sidePanels: "batteryCentre", graphics: "batteryCentre", frame: "batteryCentre", fasteners: "batteryCentre" };

/* slots a bike adds in its own catalog move with their system */
var SYS_WORDS = [["front", /front|cockpit|steer/i], ["wheels", /wheel|brake|drive/i], ["power", /power|motor|electr|battery/i], ["body", /body|plastic|seat/i], ["frame", /frame|chassis/i]];
var EXTRA = { front: [320, 300, 0, 120], wheels: [-200, -300, 0, 160], power: [20, 330, 0, 140], body: [-40, 260, 0, 260], frame: [0, -260, 0, 160] };
function systemOf(slot, cat) {
  for (var k in SYS) if (SYS[k].indexOf(slot) >= 0) return k; var c = slotOfCat(cat, slot), n = (c && c.system) || "";
  for (var i = 0; i < SYS_WORDS.length; i++) if (SYS_WORDS[i][1].test(n)) return SYS_WORDS[i][0]; return "";
}
function explodeOf(slot, cat) { return EXPLODE[slot] || EXTRA[systemOf(slot, cat)] || [0, 200, 0]; }
function steers(slot, cat) { return !!STEER[slot] || (SLOTS.indexOf(slot) < 0 && systemOf(slot, cat) === "front"); }

/* slots with hoses and cables that run from the turning bars to the fixed frame: each point turns by its share.
   A builder can set userData.flex = true or false on a group; hoses fixed to the fork still use userData.steer = true. */
var FLEX = { brakeHoses: 1, wiring: 1 };
function step01(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
function flexOf(mesh, P) {
  var g = mesh.geometry, p = g.attributes.position, n = g.attributes.normal, hb = V(P.headBottom), ht = V(P.headTop), d = ht.clone().sub(hb).normalize(), fx = d.y, fy = -d.x, W8 = new Float32Array(p.count), any = false, axle = P.frontAxle, r = axle[1] * 0.95;
  for (var i = 0; i < p.count; i++) {
    var x = p.getX(i) - ht.x, y = p.getY(i) - ht.y, z = p.getZ(i), u = x * d.x + y * d.y, f = x * fx + y * fy, w = step01(-25, 60, u) * step01(-250, -130, f - Math.abs(z) * 0.25);
    if (Math.hypot(p.getX(i) - axle[0], p.getY(i) - axle[1]) < r) w = 1; if (w > 0.002) any = true; W8[i] = w;
  }
  return any ? { mesh: mesh, p: p.array.slice(), n: n && n.array.slice(), w: W8 } : null;
}
function bend(F, hb, ax, a) {                   // Rodrigues turn of every point by its own share of the angle
  var p = F.mesh.geometry.attributes.position, n = F.mesh.geometry.attributes.normal, A = p.array, B = n && n.array, kx = ax.x, ky = ax.y, kz = ax.z;
  for (var i = 0; i < F.w.length; i++) {
    var w = F.w[i]; if (!w) continue; var t = a * w, c = Math.cos(t), s = Math.sin(t), j = i * 3;
    for (var q = 0; q < (n ? 2 : 1); q++) { var S = q ? F.n : F.p, D = q ? B : A, x = S[j] - (q ? 0 : hb.x), y = S[j + 1] - (q ? 0 : hb.y), z = S[j + 2] - (q ? 0 : hb.z), k = (kx * x + ky * y + kz * z) * (1 - c); D[j] = x * c + (ky * z - kz * y) * s + kx * k + (q ? 0 : hb.x); D[j + 1] = y * c + (kz * x - kx * z) * s + ky * k + (q ? 0 : hb.y); D[j + 2] = z * c + (kx * y - ky * x) * s + kz * k + (q ? 0 : hb.z); }
  }
  p.needsUpdate = true; if (n) n.needsUpdate = true; F.mesh.geometry.boundingSphere = F.mesh.geometry.boundingBox = null;
}

/* ---------- finalise: flatten, bucket by motion and side, merge, instance the bolts ---------- */
function teeth(slot, dflt, ctx) { var p = ctx.paramsOf(slot) || {}; return p.teeth || p.t || dflt; }
function finalise(raw, ctx, slot) {
  if (!raw || !raw.isObject3D) throw new Error("builder returned no Group");
  ctx.markers.forEach(function (m) { if (!m.parent) raw.add(m); });
  raw.updateMatrixWorld(true);
  var out = new THREE.Group(), P = ctx.P, S = ctx.S, B = {}, split = explodeOf(slot, ctx.catalog)[3], hooks = [], tol = LEVEL[ctx.level || 0].tol, thinned = new Map();
  out.userData = Object.assign({}, raw.userData); out.userData.hooks = hooks; out.userData.pivots = [];
  function flag(o, k) { for (; o; o = o.parent) if (o.userData && o.userData[k] !== undefined) return o.userData[k]; }
  function spinOf(o) {
    for (; o; o = o.parent) { var u = o.userData || {}; if (u.spinAxis !== undefined) return u.spinAxis && u.spinAxis.ratio !== 0 ? u.spinAxis : null; if (u.spin !== undefined) return named(u.spin); }
    return named(SPIN[slot]);
  }
  function named(n) {
    if (n === "front") return { point: P.frontAxle, ratio: S.rearTireOD / S.frontTireOD }; if (n === "rear" || n === true) return { point: P.rearAxle, ratio: 1 };
    if (n === "drive") return { point: P.driveSprocket, ratio: teeth("rearSprocket", S.drivenTeeth, ctx) / teeth("driveSprocket", S.driveTeeth, ctx) }; return null;
  }
  function bucket(o, z) {
    var st = flag(o, "steer"); if (st === undefined) st = steers(slot, ctx.catalog); var sp = spinOf(o), side = !split ? 0 : z > 12 ? 1 : z < -12 ? -1 : 0;
    var k = [st ? 1 : 0, sp ? arr3(sp.point).join() + "@" + (sp.ratio == null ? 1 : sp.ratio) : "", side].join("|");
    if (ctx.fixed) { st = false; sp = null; side = 0; k = "0"; }                // a piece of a breakdown keeps still
    if (B[k]) return B[k];
    var a = new THREE.Group(), top = a, inner; a.userData.side = side; out.add(a);
    if (st) { var h = new THREE.Group(); h.position.copy(ctx.head.origin); a.add(h); inner = new THREE.Group(); inner.position.copy(ctx.head.origin).negate(); h.add(inner); h.userData.pivotNode = true; out.userData.pivots.push({ steer: true, node: h }); a = inner; }
    if (sp) { var s = new THREE.Group(), c = V(sp.point); s.position.copy(c); a.add(s); inner = new THREE.Group(); inner.position.copy(c).negate(); s.add(inner); s.userData.pivotNode = true; out.userData.pivots.push({ spin: sp.ratio == null ? 1 : sp.ratio, node: s }); a = inner; }
    return (B[k] = { st: st, root: top, into: a, merge: {}, bolts: {} });
  }
  var meshes = [], bolts = [], keepWhole = [], cut = ctx.cut || null, cutZones = cut && cut.sides, dead = [];
  function sideOf(zone, z) { return cutZones && cutZones[zone] && Math.abs(z) > 4 ? (z > 0 ? "@R" : "@L") : ""; }
  /* single bolts with their own paint. Those that share a paint share a mesh */
  function oneOf(zone, at) { var L = cut && cut.ones && cut.ones[zone.split("@")[0]], i = L ? nearest(L, at, 6) : -1; return i < 0 ? "" : L[i].tag; }
  function pieces(o) {                          // a mesh whose left and right (or rim and lip) have their own color comes apart along that line
    var mt = o.material, e = !Array.isArray(mt) && mt.userData.e, zone = flag(o, "zone") || ctx.firstZone, lip = cut && cut.lip && zone === "rim"; if (!e || !(lip || (cutZones && cutZones[zone]))) return null;
    var ax = P[/^front/.test(slot) ? "frontAxle" : "rearAxle"], far = 0, L = cutTris(o, function (x, y, z) { return lip ? (Math.hypot(x - ax[0], y - ax[1]) > lipR ? "lip" : "rim") : zone + sideOf(zone, z); });
    return Object.keys(L).map(function (k) { var m = new THREE.Mesh(L[k], ctx.mat(k, e.kind)); m.matrixAutoUpdate = false; m.matrixWorld.copy(o.matrixWorld); m.parent = null; m.userData = Object.assign({}, inherit(o), { zone: k }); return m; });
  }
  function inherit(o) { var u = {}; ["steer", "spinAxis", "spin", "noMerge"].forEach(function (k) { var v = flag(o, k); if (v !== undefined) u[k] = v; }); return u; }
  var lipR = 0; if (cut && cut.lip) { var ax0 = P[/^front/.test(slot) ? "frontAxle" : "rearAxle"], v0 = new THREE.Vector3(); raw.traverse(function (o) { if (!o.isMesh || o.isInstancedMesh) return; if (o.userData.zone === "lip") cut.lip = false; if (o.userData.zone !== "rim") return; var a = o.geometry.attributes.position; for (var i = 0; i < a.count; i += 3) { v0.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); lipR = Math.max(lipR, Math.hypot(v0.x - ax0[0], v0.y - ax0[1])); } }); lipR -= 14.5; }
  (function walk(o) {
    if (o.visible === false) return;
    if (o.userData.bolt) { bolts.push(o); return; }
    if (o.userData.onSpin || o.userData.keepWhole || o.isSprite || o.isLine || o.isLight) { keepWhole.push(o); return; }
    if (o.isMesh) { var ps = cut && !o.isInstancedMesh ? pieces(o) : null; if (ps) { ps.forEach(function (m) { meshes.push(m); }); dead.push(o); } else meshes.push(o); }
    o.children.forEach(walk);
  })(raw);
  var box = new THREE.Box3(), v = new THREE.Vector3(), nm = new THREE.Matrix3(), I = new THREE.Matrix4();
  function bake(o, into) { var mw = o.matrixWorld.clone(); o.matrixAutoUpdate = false; o.matrix.copy(mw); into.add(o); }
  keepWhole.forEach(function (o) { objBox(o, box.makeEmpty(), true); var b = bucket(o, box.isEmpty() ? 0 : box.getCenter(v).z); bake(o, b.into); if (o.userData.onSpin) hooks.push(o); });
  if (tol) keepWhole.forEach(function (o) { o.traverse(function (m) { if (m.isMesh) thinMesh(m, tol * (m.isInstancedMesh && m.count > 40 ? 2.4 : 1), thinned); }); });
  meshes.forEach(function (o) {
    if (tol && o.isInstancedMesh) thinMesh(o, tol * (o.count > 40 ? 2.4 : 1), thinned);
    var zone = flag(o, "zone") || ctx.firstZone, mat = o.material, b;
    if (o.isInstancedMesh) {
      if (mat.userData && mat.userData.e) mat = ctx.twin(mat);
      var parts = { 0: [] }, i;
      for (i = 0; i < o.count; i++) { o.getMatrixAt(i, I); I.premultiply(o.matrixWorld); var z = I.elements[14], k = !split ? 0 : z > 12 ? 1 : z < -12 ? -1 : 0; (parts[k] = parts[k] || []).push(I.clone()); }
      Object.keys(parts).forEach(function (k) {
        var L = parts[k]; if (!L.length) return;
        if (cut && ((cutZones && cutZones[zone]) || (cut.ones && cut.ones[zone]))) {          // spikes, nuts and the like: one lot per side, and per single one that was painted
          var Q = {}, mid = middle(o.geometry); L.forEach(function (x) { var t = oneOf(zone, v.copy(mid).applyMatrix4(x).toArray()) || zone + sideOf(zone, x.elements[14]); (Q[t] = Q[t] || []).push(x); });
          Object.keys(Q).forEach(function (t) { lot(Q[t], t, t === zone ? mat : ctx.twin(ctx.mat(t, o.material.userData.e ? o.material.userData.e.kind : "steel"), "|i")); }); return;
        }
        lot(L, zone, mat); function lot(L, zone, mat) {
        ["p", "n"].forEach(function (sg) {                    // mirrored instances need their own mesh with flipped faces
          var M = L.filter(function (x) { return (x.determinant() < 0) === (sg === "n"); }); if (!M.length) return;
          var im = new THREE.InstancedMesh(o.geometry, mat, M.length); if (sg === "n") { im.scale.z = -1; }
          M.forEach(function (x, i) { if (sg === "n") x.premultiply(I.makeScale(1, 1, -1)); im.setMatrixAt(i, x); });
          im.frustumCulled = false; im.userData.zone = zone; bucket(o, +k * 100).into.add(im);
        }); }
      });
      return;
    }
    if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    b = bucket(o, box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getCenter(v).z);
    if (Array.isArray(mat) || !mat.userData.bike || mat.map || o.userData.noMerge || o.geometry.attributes.color || o.geometry.morphAttributes.position) {
      while (o.children.length) o.remove(o.children[0]); o.userData.zone = zone; if (tol) thinMesh(o, tol, thinned); bake(o, b.into); return;
    }
    var key = mat.uuid + zone; (b.merge[key] = b.merge[key] || { mat: mat, zone: zone, list: [] }).list.push(o);
  });
  bolts.forEach(function (o) {
    var e = o.matrixWorld.elements, d = o.userData.bolt, b = bucket(o, e[14]), pos = [e[12], e[13], e[14]], dir = new THREE.Vector3(e[4], e[5], e[6]).normalize();
    var st = oneOf(d.zone, pos) || (sideOf(d.zone, e[14]) && d.zone + sideOf(d.zone, e[14])), at0 = pos; if (st) d = Object.assign({}, d, { zone: st });
    function put(name, g, m) { var k = name + "|" + d.zone + "|" + d.kind; var B0 = b.bolts[k] = b.bolts[k] || { g: g, d: d, m: [], at: [] }; B0.m.push(m); B0.at.push(at0); }
    if (d.washer) { put("washer", washerGeo(), ctx.matrix(pos, dir, d.size)); pos = [pos[0] + dir.x * d.size * 0.16, pos[1] + dir.y * d.size * 0.16, pos[2] + dir.z * d.size * 0.16]; }
    var sink = d.washer || d.head === "nut" ? 0 : d.head === "hex" ? 0.16 : 0.24, hk = d.size * (d.head === "nut" ? 1 : 0.92);          // heads sit in the part, not on it
    put(d.head, boltGeo(d.head), ctx.matrix([pos[0] - dir.x * d.size * sink, pos[1] - dir.y * d.size * sink, pos[2] - dir.z * d.size * sink], dir, hk)); if (d.len) put("shank", shankGeo(), ctx.matrix(pos, dir, [d.size, d.len, d.size]));
  });
  Object.keys(B).forEach(function (k) {
    var b = B[k];
    Object.keys(b.merge).forEach(function (mk) {
      var L = b.merge[mk], nv = 0, ni = 0, m;
      L.list.forEach(function (o) { var g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
      var pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), vo = 0, io = 0;
      L.list.forEach(function (o) {
        var g = o.geometry, p = g.attributes.position, n = g.attributes.normal, M = o.matrixWorld, neg = M.determinant() < 0, i, c = g.index ? g.index.count : p.count; nm.getNormalMatrix(M);
        for (i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); pos[(vo + i) * 3] = v.x; pos[(vo + i) * 3 + 1] = v.y; pos[(vo + i) * 3 + 2] = v.z; v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nor[(vo + i) * 3] = v.x; nor[(vo + i) * 3 + 1] = v.y; nor[(vo + i) * 3 + 2] = v.z; }
        for (i = 0; i < c; i++) { var q = neg ? i - i % 3 + (2 - i % 3) : i; idx[io + i] = vo + (g.index ? g.index.getX(q) : q); }
        vo += p.count; io += c; if (!g.userData.keep) g.dispose();
      });
      var G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.BufferAttribute(pos, 3)); G.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); G.setIndex(new THREE.BufferAttribute(idx, 1));
      var M1 = [[G, L.mat, L.zone]], ones = cut && cut.ones && cut.ones[L.zone.split("@")[0]]; if (ones && L.mat.userData.e) {
        var BI = boltsIn(G), tagOf = {}; ones.forEach(function (x) { var i = nearest(BI.list, x.at, 6); if (i >= 0) tagOf[i] = x.tag; });
        if (Object.keys(tagOf).length) { m = new THREE.Mesh(G); m.updateMatrixWorld(); var P2 = cutTris(m, function (x, y, z, t) { return tagOf[BI.of(t)] || "-"; }); G.dispose(); M1 = Object.keys(P2).map(function (t) { return t === "-" ? [P2[t], L.mat, L.zone] : [P2[t], ctx.mat(t, L.mat.userData.e.kind), t]; }); }
        delete G.userData.boltsIn;
      }
      M1.forEach(function (x) { m = new THREE.Mesh(x[0], x[1]); if (tol) thinMesh(m, tol, thinned); m.userData.zone = x[2]; b.into.add(m); });
    });
    Object.keys(b.bolts).forEach(function (bk) {
      var L = b.bolts[bk], im = new THREE.InstancedMesh(L.g, ctx.twin(ctx.mat(L.d.zone, L.d.kind), /^(button|socket)/.test(bk) ? "|b" : /^shank/.test(bk) ? "|i" : "|h"), L.m.length); L.m.forEach(function (x, i) { im.setMatrixAt(i, x); });
      im.frustumCulled = false; im.userData.zone = L.d.zone; im.userData.at = L.at; b.into.add(im);
    });
  });
  if (!ctx.fixed && (raw.userData.flex || (FLEX[slot] && raw.userData.flex !== false))) Object.keys(B).forEach(function (k) {
    if (B[k].st) return; B[k].root.traverse(function (o) { if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.position || o.userData.flex === false) return; var F = flexOf(o, P); if (F) { o.frustumCulled = false; (out.userData.bends = out.userData.bends || []).push(F); } });
  });
  dead.forEach(function (o) { if (!o.geometry.userData.keep) o.geometry.dispose(); });
  adoptAll(out);
  out.traverse(function (o) { if (o.isMesh) { var M = o.material, t = !Array.isArray(M) && M.transparent; o.castShadow = !t; o.receiveShadow = !t; } });
  return out;
}
function middle(g) { if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox.getCenter(new THREE.Vector3()); }
/* a mesh cut into new geometries by a word per triangle, worked out from its middle in bike mm */
function cutTris(o, wordOf) {
  var g = o.geometry, p = g.attributes.position, n = g.attributes.normal, ix = g.index, M = o.matrixWorld, c = ix ? ix.count : p.count, a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), B = {}, out = {}; if (!n) { g.computeVertexNormals(); n = g.attributes.normal; }
  for (var i = 0; i < c; i += 3) {
    var I = [0, 1, 2].map(function (k) { return ix ? ix.getX(i + k) : i + k; }); a.fromBufferAttribute(p, I[0]).applyMatrix4(M); b.fromBufferAttribute(p, I[1]).applyMatrix4(M); d.fromBufferAttribute(p, I[2]).applyMatrix4(M);
    var w = wordOf((a.x + b.x + d.x) / 3, (a.y + b.y + d.y) / 3, (a.z + b.z + d.z) / 3, i / 3), t = B[w] || (B[w] = { m: new Map(), p: [], n: [], i: [] });
    I.forEach(function (v) { var j = t.m.get(v); if (j === undefined) { j = t.p.length / 3; t.m.set(v, j); t.p.push(p.getX(v), p.getY(v), p.getZ(v)); t.n.push(n.getX(v), n.getY(v), n.getZ(v)); } t.i.push(j); });
  }
  for (w in B) { t = B[w]; out[w] = rawGeo(new Float32Array(t.p), new Float32Array(t.n), t.i); } return out;
}
/* the single bolts in a mesh that holds many: joined-up triangles, and a head, its washer and its socket count as one */
function boltsIn(g) {
  if (g.userData.boltsIn) return g.userData.boltsIn; var p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, id = new Map(), up = [], T = new Int32Array(n / 3 | 0), C = [], S = {}, i, k;
  function root(a) { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }
  for (i = 0; i + 2 < n; i += 3) { var c = [0, 1, 2].map(function (k) { var v = ix ? ix.getX(i + k) : i + k, key = Math.round(p.getX(v) * 4) + "," + Math.round(p.getY(v) * 4) + "," + Math.round(p.getZ(v) * 4), q = id.get(key); if (q === undefined) { q = up.length; up.push(q); id.set(key, q); } return q; }); up[root(c[1])] = root(c[0]); up[root(c[2])] = root(c[0]); T[i / 3] = c[0]; }
  for (i = 0; i < T.length; i++) { var r = root(T[i]), s = S[r]; if (!s) { s = S[r] = { b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], to: null }; C.push(s); } T[i] = r; for (k = 0; k < 3; k++) { var v = ix ? ix.getX(i * 3 + k) : i * 3 + k, a = [p.getX(v), p.getY(v), p.getZ(v)]; for (var j = 0; j < 3; j++) { if (a[j] < s.b[j]) s.b[j] = a[j]; if (a[j] > s.b[j + 3]) s.b[j + 3] = a[j]; } } }
  function size(s) { var b = s.b; s.c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2]; s.r = Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / 2; return s; }
  C.forEach(size); C.sort(function (a, b) { return b.r - a.r; }); var L = []; C.forEach(function (s) { var h = C.length < 900 && L.filter(function (o) { return s.r > o.r0 / 4.5 && Math.hypot(s.c[0] - o.c0[0], s.c[1] - o.c0[1], s.c[2] - o.c0[2]) < o.r0 * 0.9; })[0]; if (h) { for (var j = 0; j < 3; j++) { h.b[j] = Math.min(h.b[j], s.b[j]); h.b[j + 3] = Math.max(h.b[j + 3], s.b[j + 3]); } size(h); s.to = h; } else { s.c0 = s.c; s.r0 = s.r; s.to = s; L.push(s); } });
  return (g.userData.boltsIn = { list: L.map(function (s) { return { at: s.c, r: s.r }; }), of: function (tri) { var s = S[T[tri]]; return s ? L.indexOf(s.to) : -1; } });
}
function nearest(list, at, most) { var b = -1, m = most; list.forEach(function (x, i) { var a = Array.isArray(x) ? x : x.at, d = Math.hypot(a[0] - at[0], a[1] - at[1], a[2] - at[2]); if (d < m) { m = d; b = i; } }); return b; }
/* box that understands instances (r128's does not). local: use matrixWorld as it stands */
function objBox(root, box, local) {
  var b = new THREE.Box3(), I = new THREE.Matrix4(), c = new THREE.Box3(); if (!local) root.updateWorldMatrix(true, true);
  root.traverseVisible(function (o) {
    if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox); if (b.isEmpty()) return;
    if (o.isInstancedMesh) for (var i = 0; i < o.count; i++) { o.getMatrixAt(i, I); I.premultiply(o.matrixWorld); box.union(c.copy(b).applyMatrix4(I)); } else box.union(b.applyMatrix4(o.matrixWorld));
  });
  return box;
}
function disposeGroup(g) {
  g.traverse(function (o) {
    if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); if (o.isInstancedMesh && o.dispose) o.dispose();
    (Array.isArray(o.material) ? o.material : o.material ? [o.material] : []).forEach(function (m) { if (!m.userData.bike) { if (m.map && !(m.map.userData && m.map.userData.shared)) m.map.dispose(); m.dispose(); } });
  });
}
/* ---------- studio environment, contact shadow, outline ---------- */
/* Rooms. Each is painted twice from the same words: as what the bike mirrors (HDR, softboxes included) and as the backdrop.
   amb/key/fill: the light bikeLight() uses. sun: light that does not turn with the camera and throws a shadow on the ground. */
var ROOMS = {
  studio: { id: "studio", name: "Light studio", n: 0, ambU: [.33, .335, .345], ambS: [.20, .20, .205], ambD: [.15, .148, .145], key: [.78, .78, .772], keyDir: [-.42, .74, .62], fill: [.40, .403, .41], fillDir: [.85, .15, .5], shade: 0.72, mirror: 0.07, env: 1 },
  dark: { id: "dark", name: "Dark studio", n: 1, ambU: [.25, .26, .28], ambS: [.13, .133, .14], ambD: [.055, .055, .06], key: [.90, .895, .88], keyDir: [-.45, .74, .60], fill: [.10, .11, .13], fillDir: [.9, .1, .35], shade: 0.9, mirror: 0.42, env: 1.05 },
  garage: { id: "garage", name: "Garage", n: 2, ambU: [.36, .355, .34], ambS: [.20, .195, .185], ambD: [.12, .115, .105], key: [.76, .755, .735], keyDir: [-.30, .82, .55], fill: [.14, .16, .20], fillDir: [.9, .2, .3], shade: 0.85, mirror: 0.10, env: 1 },
  golden: { id: "golden", name: "Golden hour", n: 3, ambU: [.36, .38, .45], ambS: [.34, .33, .345], ambD: [.22, .17, .12], key: [1.02, .84, .60], keyDir: [-.60, .50, .62], fill: [.12, .115, .12], fillDir: [.8, .3, .5], shade: 0.40, mirror: 0, env: .85, fixed: true, sun: true },
  /* Places rendered for this app (rooms/<id>_*.jpg: a ring picture from 18 degrees down to 24 up, the ground from above, light for the mirrors).
     They load when picked; until then, and if they can't load, the base room is shown. wall: radius in m, or the half sizes of a room. */
  sunset: { id: "sunset", name: "Florida sunset", n: 4, base: "golden", ambU: [.46, .42, .45], ambS: [.46, .38, .35], ambD: [.27, .19, .13], key: [1.12, .90, .64], keyDir: [-.45, .55, .65], fill: [.13, .10, .10], fillDir: [.8, .25, .4], yaw: -44, sunC: [1.05, .56, .24], sunDir: [.18, .40, -.90], shade: 0.55, mirror: 0, env: .95, cap: 0.8, fixed: true, sun: true, shadow: [.13, .065, .045], dark: 0.55, sharp: 1.25, wall: 6.2, grain: [150, .20], glow: [1.06, .97, .84] },
  night: { id: "night", name: "Night street", n: 4, base: "dark", ambU: [.25, .24, .28], ambS: [.27, .22, .21], ambD: [.10, .092, .105], key: [1.0, .91, .78], keyDir: [-.30, .80, .52], fill: [.13, .10, .15], fillDir: [.9, .1, .35], shade: 0.92, mirror: 0.75, env: 1.15, cap: 0.74, fixed: true, sharp: 1.0, wall: 9.4, grain: [260, .34], wet: 1, look: 1, glow: [1, 1, 1] },
  shop: { id: "shop", name: "Neon garage", n: 4, base: "garage", ambU: [.29, .275, .275], ambS: [.20, .165, .165], ambD: [.095, .080, .082], key: [.84, .80, .74], keyDir: [-.22, .84, .52], fill: [.17, .08, .08], fillDir: [-.85, .15, -.2], shade: 0.88, mirror: 0.26, env: 1.1, cap: 0.8, fixed: true, sharp: .6, box: [5.8, 3.7, 4.8], grain: [220, .10], look: 1, glow: [1, 1, 1] },
  track: { id: "track", name: "Dirt track", n: 4, base: "golden", ambU: [.40, .43, .50], ambS: [.33, .325, .33], ambD: [.17, .13, .10], key: [.98, .93, .83], keyDir: [.30, .70, .66], fill: [.10, .10, .11], fillDir: [-.8, .3, .4], sunC: [.45, .40, .32], sunDir: [.62, .62, .30], shade: 0.45, mirror: 0, env: .95, cap: 0.92, fixed: true, sun: true, shadow: [.055, .035, .030], dark: 0.62, sharp: 1.25, wall: 7, grain: [120, .30], look: 1, glow: [1, 1, 1] }
};
var ROOM_DIR = (function () { try { var c = document.currentScript && document.currentScript.src; return c && !/^(data|blob):/.test(c) ? c.replace(/[^\/]*$/, "") + "rooms/" : "rooms/"; } catch (e) { return "rooms/"; } })();
var ROOM_PICS = {};                            // decoded pictures, shared by every viewer on the page
function roomPics(R) {                         // -> promise of {ring, ground, sky, wet}, null when they can't be had
  if (!R || !R.wall && !R.box) return Promise.resolve(null); if (ROOM_PICS[R.id]) return ROOM_PICS[R.id];
  function one(n) { return new Promise(function (ok, no) { var i = new Image(), t = setTimeout(function () { no(new Error("slow")); }, 25000); i.decoding = "async"; i.onload = function () { clearTimeout(t); ok(i); }; i.onerror = function () { clearTimeout(t); no(new Error("missing " + n)); }; i.src = (W.BikeCore && W.BikeCore.roomPath || ROOM_DIR) + R.id + "_" + n + ".jpg"; }); }
  var P = ROOM_PICS[R.id] = Promise.all([one("ring"), one("ground"), one("sky"), R.wet ? one("wet") : null]).then(function (L) { return { ring: L[0], ground: L[1], sky: L[2], wet: L[3] }; }).catch(function () { delete ROOM_PICS[R.id]; return null; }); return P;
}
var ROOM_NOISE = "float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }\nfloat vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }\nfloat fb(vec2 p){ return vn(p)*.5 + vn(p*2.03+7.)*.25 + vn(p*4.1+3.)*.15 + vn(p*8.3+1.)*.1; }\nfloat trees(float a){ return .012 + .020 * vn(vec2(a * 5., 1.)) + .016 * vn(vec2(a * 17., 5.)) + .007 * vn(vec2(a * 60., 9.)); }\n";
var ENV_FRAG = ROOM_NOISE + [
  "varying vec3 p;\n#if ROOM == 4\nuniform sampler2D sky; uniform vec3 glow; uniform vec2 yaw;\n#endif",
  "float box(vec3 d, vec3 c, vec3 up, vec2 s, float soft){ c = normalize(c); float k = dot(d, c); if (k <= .02) return 0.; vec3 r = normalize(cross(up, c)), u = cross(c, r); vec2 q = abs(vec2(dot(d, r), dot(d, u)) / k) / s; return (1. - smoothstep(1. - soft, 1., q.x)) * (1. - smoothstep(1. - soft, 1., q.y)); }",
  "float grad(vec3 d, vec3 a, float lo, float hi){ return smoothstep(lo, hi, dot(d, normalize(a))); }",
  "void main(){ vec3 d = normalize(p), c; float h = d.y; vec3 Y = vec3(0.,1.,0.), Z = vec3(0.,0.,1.);",
  // light studio: pale cove below the horizon, black drapes above it, one roof box, tall boxes left and right, thin rim strips behind
  "\n#if ROOM == 0\n { c = mix(vec3(.13,.132,.138), vec3(.026,.028,.033), smoothstep(.02, .34, h)); c = mix(c, vec3(.215,.213,.208), smoothstep(-.02, -.09, h)); c = mix(c, vec3(.075,.074,.072), smoothstep(-.12, -.70, h)); c *= mix(1., .12, exp(-pow((h + .005) / .035, 2.)));",
  "  c += vec3(4.6,4.55,4.4) * box(d, vec3(-.12,1.,.34), Z, vec2(1.25,.34), .12) * mix(.55, 1., smoothstep(-.6, .5, -d.x));",
  "  c += vec3(3.6,3.5,3.3) * box(d, vec3(-1.,.42,.52), Y, vec2(.42,.62), .10) * mix(.30, 1., smoothstep(.05, .75, h)); c += vec3(2.6,2.75,3.) * box(d, vec3(1.,.40,.16), Y, vec2(.16,.62), .14);",
  "  c += vec3(4.6,4.7,4.9) * box(d, vec3(-.62,.45,-1.), Y, vec2(.13,.75), .2) + vec3(4.4,4.3,4.1) * box(d, vec3(.66,.45,-1.), Y, vec2(.13,.75), .2); c += vec3(.34) * box(d, vec3(.30,.30,1.), Y, vec2(.55,.30), .9); }",
  "\n#elif ROOM == 1\n { c = mix(vec3(.032,.034,.040), vec3(.012,.013,.016), smoothstep(0., .4, h)); c = mix(c, vec3(.075,.077,.083), smoothstep(-.01, -.12, h)); c = mix(c, vec3(.03), smoothstep(-.2, -.9, h)); c *= mix(1., .1, exp(-pow((h + .003) / .03, 2.)));",
  "  c += vec3(5.8,5.7,5.5) * box(d, vec3(-.10,1.,.30), Z, vec2(1.35,.24), .10) * mix(.45, 1., smoothstep(-.7, .5, -d.x));",
  "  c += vec3(4.3,4.2,4.) * box(d, vec3(-1.,.40,.50), Y, vec2(.34,.66), .08) * mix(.18, 1., smoothstep(.0, .75, h)); c += vec3(2.9,3.2,3.7) * box(d, vec3(1.,.36,.10), Y, vec2(.11,.70), .14);",
  "  c += vec3(7.,7.2,7.6) * box(d, vec3(-.58,.40,-1.), Y, vec2(.11,.85), .2) + vec3(6.6,6.5,6.2) * box(d, vec3(.62,.40,-1.), Y, vec2(.11,.85), .2); }",
  "\n#elif ROOM == 2\n { c = mix(vec3(.27,.262,.25), vec3(.15,.147,.14), smoothstep(-.02, .5, h)) * (.85 + .3 * fb(d.xy * 4. + d.z * 3.)); c = mix(c, vec3(.30,.288,.27), smoothstep(-.01, -.08, h)); c = mix(c, vec3(.13,.125,.118), smoothstep(-.2, -.9, h)); c *= mix(1., .18, exp(-pow((h + .01) / .03, 2.)));",
  "  for (int i = 0; i < 3; i++) { float x = float(i) - 1.; c += vec3(9.,8.8,8.2) * box(d, vec3(x * .75, 1., .18), Z, vec2(.055, .75), .25); } c += vec3(2.4,2.9,3.6) * box(d, vec3(1.,.16,.20), Y, vec2(.40,.34), .08); c += vec3(1.5,1.45,1.35) * box(d, vec3(-1.,.35,.65), Y, vec2(.45,.35), .5); }",
  "\n#elif ROOM == 4\n { vec3 v = vec3(d.x * yaw.x - d.z * yaw.y, d.y, d.z * yaw.x + d.x * yaw.y), q = texture2D(sky, vec2(.5 + atan(v.x, -v.z) * .15915494, .5 + asin(clamp(d.y, -1., 1.)) * .31830989)).rgb; c = 24. * q * q * q * glow; }",
  "\n#else\n { float s = dot(d, normalize(vec3(-.60,.34,.62))); c = mix(vec3(1.30,.86,.52), vec3(.50,.60,.74), smoothstep(.0, .28, h)); c = mix(c, vec3(.17,.29,.56), smoothstep(.2, .95, h)); c = mix(c, vec3(.60,.56,.58), .55 * smoothstep(.2, -.9, s) * smoothstep(.5, .0, h)); float cl = fb(d.xz * 2.2 + vec2(3., h * 9.)); c += vec3(.55,.42,.32) * smoothstep(.52, .78, cl) * smoothstep(.03, .2, h) * smoothstep(.8, .3, h);",
  "  c += vec3(1.5,.95,.45) * pow(max(s, 0.), 10.) + vec3(46.,34.,20.) * smoothstep(.988, .994, s); c = mix(c, vec3(.16,.115,.085), smoothstep(.028, .012, h)); c = mix(c, mix(vec3(.52,.36,.22), vec3(.25,.17,.105), smoothstep(-.05, -.7, h)), smoothstep(.0, -.03, h)); }",
  "\n#endif\n gl_FragColor = vec4(c, 1.); }"
].join("\n");
function yawOf(R) { var a = (R.yaw || 0) * Math.PI / 180; return new THREE.Vector2(Math.cos(a), Math.sin(a)); }
function paintRoom(renderer, room, sky) {
  var s = new THREE.Scene(), g = new THREE.SphereGeometry(20, 48, 32), m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, defines: { ROOM: room.n }, uniforms: { sky: { value: sky || null }, glow: { value: new THREE.Vector3().fromArray(room.glow || [1, 1, 1]) }, yaw: { value: yawOf(room) } },
    vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }", fragmentShader: ENV_FRAG.replace("gl_FragColor = vec4(c, 1.); }", "gl_FragColor = vec4(c, 1.);\n#include <encodings_fragment>\n }") });
  s.add(new THREE.Mesh(g, m)); var pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, 0, 0.1, 60); pm.dispose(); g.dispose(); m.dispose(); return rt;
}
var ROOM_FRAG = ROOM_NOISE + [
  "varying vec2 vUv; uniform vec3 e, c0; uniform mat4 iv; uniform float sz, mk; uniform sampler2D mir; uniform vec2 px;\n#if ROOM == 4\nuniform sampler2D ring, grd, sky, wet; uniform vec4 prox; uniform vec3 surf; uniform vec2 yaw;\n#endif",
  "float joint(float x, float w){ x = abs(fract(x) - .5) * 2.; return smoothstep(1. - w, 1., x); }",
  "\n#if ROOM == 4\n vec3 film(vec3 a){ float g = dot(a, vec3(.21,.72,.07)); a = max(vec3(g) + (a - g) * 1.05, vec3(0.)) * .72; a = clamp((a * (2.51 * a + .03)) / (a * (2.43 * a + .59) + .14), 0., 1.); return mix(a * 12.92, 1.055 * pow(max(a, vec3(1e-5)), vec3(.4166667)) - .055, step(.0031308, a)); }",
  " vec3 around(vec3 v){ v = normalize(v); v.xz = vec2(v.x * yaw.x - v.z * yaw.y, v.z * yaw.x + v.x * yaw.y); float el = asin(clamp(v.y, -1., 1.)), u = .5 + atan(v.x, -v.z) * .15915494, y = (el + .31415927) / .73303829; vec3 a = texture2D(ring, vec2(u, clamp(y, .002, .998))).rgb; if (y > .9) { vec3 q = texture2D(sky, vec2(u, .5 + el * .31830989)).rgb; a = mix(a, film(24. * q * q * q), smoothstep(.9, .998, y)); } return a; }",
  " vec3 onWall(vec3 o, vec3 d, vec3 m){ float t;",                         // where the ray leaves the place: a ring of trees or houses, or the four walls and the ceiling
  "  if (prox.x > 0.) { vec2 e = o.xz - m.xz; float a = dot(d.xz, d.xz), b = dot(e, d.xz), c = dot(e, e) - prox.x * prox.x; t = (-b + sqrt(max(b * b - a * c, 0.))) / max(a, 1e-5); } else { vec3 lo = vec3(m.x, 0., m.z) - vec3(prox.y, 0., prox.w), hi = vec3(m.x, 0., m.z) + vec3(prox.y, prox.z, prox.w), k = max((lo - o) / d, (hi - o) / d); t = min(k.x, min(k.y, k.z)); }",
  "  return o + d * t - vec3(m.x, 1., m.z); }\n#endif",
  "vec3 room(vec3 o, vec3 d, vec2 q, out float gl){ gl = 0.; vec3 c; float t = d.y < -1e-4 ? -o.y / d.y : 1e5; vec3 P = o + d * t; float r = length(P.xz - c0.xz) / sz; if (o.y < 0.) { t = 1e5; r = 1e5; }",
  " vec3 toB = normalize(c0 - o); float halo = max(dot(d, toB), 0.);",
  "\n#if ROOM < 2\n { bool dk = ROOM == 1; vec3 wall = dk ? mix(vec3(.040,.042,.048), vec3(.235,.243,.260), pow(halo, 7.)) : mix(vec3(.60,.605,.61), vec3(.80,.80,.795), pow(halo, 5.)); if (!dk) wall *= mix(1., .90, smoothstep(.1, .8, d.y));",
  "  vec3 fl = dk ? mix(vec3(.235,.241,.254), vec3(.068,.070,.077), smoothstep(.35, 3.2, r)) : mix(vec3(.875,.872,.865), vec3(.735,.735,.735), smoothstep(.5, 4.2, r)); float k = smoothstep(1.5, dk ? 5.5 : 7., r); c = mix(fl, wall, k); gl = 1. - smoothstep(1.2, 4., r); }",
  "\n#elif ROOM == 2\n { vec3 b0 = c0 + vec3(-6.5, 0., -5.2) - vec3(0., c0.y, 0.), b1 = c0 + vec3(6.5, 0., 5.2) + vec3(0., 3.7 - c0.y, 0.), a = (b0 - o) / d, b = (b1 - o) / d, m = max(a, b); float tf = min(m.x, min(m.y, m.z)); vec3 H = o + d * tf; float far = tf;",
  "  if (o.y > 0. && H.y < .01) { float f = fb(H.xz * 1.3), g = fb(H.xz * 6. + 9.), sp = vn(H.xz * 60.) * vn(H.xz * 23.); c = vec3(.500,.490,.470) * (.80 + .26 * f + .12 * g) - .05 * sp; float jt = max(joint(H.x / 3. + .32, .006), joint(H.z / 3. + .20, .006)); c *= 1. - .42 * jt; c *= mix(1.13, .60, smoothstep(.4, 5.5, r)); c += .05 * smoothstep(.55, .75, f); gl = (.5 + .9 * smoothstep(.45, .7, f)) * (1. - smoothstep(2., 5., r)); }",
  "  else if (H.y > 3.69) c = vec3(.15) ; else { bool side = m.x < m.z; vec2 u = side ? H.zy : H.xy; float f = fb(u * 1.1 + 3.); c = vec3(.440,.432,.418) * (.82 + .30 * f); vec2 g = u / vec2(1.6, 1.23); float w = .012 + far * .0012; c *= 1. - .30 * max(joint(g.x, w), joint(g.y, w)); vec2 hq = (fract(g + .5) - .5) * vec2(1.6, 1.23); hq = abs(hq) - vec2(.45, .33); c *= 1. - .35 * (1. - smoothstep(.018, .040, length(hq))); c *= mix(.62, 1.12, smoothstep(.0, 3.4, H.y)) * mix(.75, 1.05, pow(halo, 3.)); c *= .62 + .38 * smoothstep(0., .22, H.y);",
  "   if (side && H.x > c0.x) { vec2 dq = (H.zy - vec2(c0.z - .6, 1.35)) / vec2(1.7, 1.35); float dr = 1. - smoothstep(.985, 1., max(abs(dq.x), abs(dq.y))); c = mix(c, vec3(.80,.85,.90) * (.86 + .14 * dq.y) * (1. - .20 * joint(H.y / .54, .03)), dr); } } }",
  "\n#elif ROOM == 4\n { vec3 w = onWall(o, d, c0), hit = P - vec3(c0.x, 1., c0.z); bool fl = t < 1e4 && (prox.x > 0. ? length(hit.xz) < prox.x : abs(hit.x) < prox.y && abs(hit.z) < prox.w); c = around(o.y < 0. ? d : fl ? hit : w);",
  "  if (fl) { float R0 = length(hit.xz), wd = length(fwidth(P.xz)); vec2 u = vec2(hit.x * yaw.x - hit.z * yaw.y, -hit.z * yaw.x - hit.x * yaw.y) / 9. + .5; float in1 = 1. - smoothstep(3.15, 4.2, R0); vec3 g = texture2D(grd, u).rgb; g *= 1. + surf.y * ((vn(P.xz * surf.x) - .5) + (vn(P.xz * surf.x * .37 + 9.) - .5) * .8) * (1. - smoothstep(.5, 2.2, wd * surf.x)); float ww = 0.;",
  "   if (surf.z > 0.) { ww = texture2D(wet, u).r; float rip = (vn(P.xz * 7.) - .5) * .012; vec3 rr = normalize(reflect(d, normalize(vec3(rip, 1., rip)))), rf = vec3(0.); for (int i = 0; i < 5; i++) { float f = float(i) - 2.; rf += around(onWall(P + vec3(0., .002, 0.), normalize(rr + vec3(0., f * .022, 0.)), c0)); } rf /= 5.; float F = .04 + .96 * pow(1. - clamp(-d.y, 0., 1.), 5.); g += rf * rf * mix(.10, 1., ww) * (.14 + F) * 1.15; }",
  "   gl = in1 * (surf.z > 0. ? mix(.22, 1., ww) : .55 + .5 * vn(P.xz * 1.1)); c = mix(c, g, in1); } }",
  "\n#else\n { float s = dot(d, normalize(vec3(-.60,.34,.62))), y = max(d.y, 0.), a = atan(d.x, d.z); c = mix(vec3(.985,.800,.585), vec3(.900,.745,.655), smoothstep(0., .10, y)); c = mix(c, vec3(.640,.640,.690), smoothstep(.05, .34, y)); c = mix(c, vec3(.330,.410,.545), smoothstep(.28, .95, y)); c += vec3(.30,.19,.07) * pow(max(s, 0.), 6.) * (1. - .6 * smoothstep(.1, .7, y));",
  "  float cl = smoothstep(.50, .78, fb(d.xz * vec2(2.1, 2.1) + vec2(4., y * 11.))); c = mix(c, vec3(1.0,.84,.70), .30 * cl * smoothstep(.02, .08, y) * smoothstep(.5, .15, y)); float t1 = .010 + .014 * vn(d.xz * 3.) + .007 * vn(d.xz * 11. + 5.); c = mix(c, vec3(.725,.600,.500), .75 * smoothstep(t1 + .010, t1 - .006, d.y));",
  "  if (t < 1e4) { vec2 u = P.xz; float w = length(fwidth(u)), f1 = fb(u * .33 + 3.), f2 = fb(u * 1.7 + 11.), g1 = mix(fb(u * 13.), .5, smoothstep(.02, .10, w)), g2 = mix(h2(floor(u * 420.)), .5, smoothstep(.0014, .0060, w)); vec3 sd = mix(vec3(.630,.510,.385), vec3(.715,.590,.455), f1 * .6 + f2 * .4) * (.86 + .28 * g1) * (.93 + .14 * g2);",
  "   float rut = 0.; for (int i = 0; i < 2; i++) { float z = u.y + 1.55 + float(i) * 1.05 + .10 * sin(u.x * .55 + float(i)); rut = max(rut, (1. - smoothstep(.04, .13, abs(z))) * (.55 + .45 * mix(smoothstep(.35, .65, fract(u.x * 9. + abs(z) * 5.)), .5, smoothstep(.02, .06, w)))); } sd *= 1. - .13 * rut * smoothstep(.25, .55, f2 + .2);",
  "   vec2 pc = floor(u * 16.); vec2 pf = fract(u * 16.) - .5 - (vec2(h2(pc), h2(pc + 7.)) - .5) * .6; float pr = .05 + .13 * h2(pc + 3.), ps = step(.90, h2(pc + 21.)) * (1. - smoothstep(.006, .025, w)); float pd = length(pf); sd = mix(sd, vec3(.55,.46,.37) * (.75 + .55 * smoothstep(pr, -pr, dot(pf, vec2(.7,-.7)))), ps * (1. - smoothstep(pr * .8, pr, pd))); sd *= 1. - .28 * ps * (1. - smoothstep(0., pr, length(pf - vec2(.10,-.10)))) * step(pr, pd);",
  "   float gr = smoothstep(.54, .72, fb(u * .55 + 30.)) * smoothstep(2.2, 4.2, r), bl = mix(vn(vec2(u.x * 60. + u.y * 9., u.y * 14.)), .5, smoothstep(.012, .05, w)); sd = mix(sd, mix(vec3(.37,.345,.20), vec3(.63,.565,.34), bl), gr * (.45 + .4 * bl)); sd *= mix(1.05, .90, smoothstep(.6, 4., r)); c = mix(sd, vec3(.805,.660,.520), 1. - exp(-max(t - 4., 0.) * .055)); } }",
  "\n#endif\n return c; }",
  "void main(){ vec4 a = iv * vec4(vUv * 2. - 1., 1., 1.); vec3 d = normalize(a.xyz / a.w - e); float gl; vec3 c = room(e, d, vUv, gl);",
  " if (mk > 0. && d.y < 0.) { vec2 u = vec2(1. - vUv.x, vUv.y); vec4 m = vec4(0.); float w = 0.; for (int i = -3; i <= 3; i++) { float f = float(i), k = exp(-f * f * .16); m += texture2D(mir, u + vec2(0., f * px.y * 8.), 2.2) * k; w += k; } m /= w; float fr = mk * gl * mix(1.35, .55, clamp(-d.y * 1.6, 0., 1.)); c = mix(c, m.rgb / max(m.a, .001), m.a * fr); }",
  " c *= 1. - .10 * dot(vUv - .5, vUv - .5); gl_FragColor = vec4(c + (h2(gl_FragCoord.xy) - .5) / 190., 1.); }"
].join("\n");
var FSQ_V = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";
var POS_V = "varying float vD;\n#include <common>\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\n vD = gl_Position.z / gl_Position.w * .5 + .5; }";

/* phones, tablets and weak graphics start light; the rest is found out by timing frames */
var WEAK_GPU = /swiftshader|llvmpipe|software|basic render|mali-[4t]|adreno \(tm\) [2-5]\d\d|videocore|tegra|gma |\bhd graphics/i;
function deviceLevel(renderer) {
  var n = W.navigator || {}, coarse = W.matchMedia && W.matchMedia("(pointer: coarse)").matches, name = "";
  if (coarse || /Android|iPhone|iPad|iPod|Mobi/i.test(n.userAgent || "") || (/Mac/.test(n.platform || "") && n.maxTouchPoints > 1)) return 1;
  if (n.deviceMemory && n.deviceMemory < 4) return 1;
  try { var gl = renderer.getContext(), x = gl.getExtension("WEBGL_debug_renderer_info"); name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch (e) {}
  return WEAK_GPU.test(name) ? 1 : 0;
}
var SMALL_TEX = typeof WeakMap === "function" ? new WeakMap() : null;
function smallTex(t, max) {                    // canvas pictures wider than the level allows are redrawn smaller, once
  var im = t && t.isTexture && t.image; if (!im || !SMALL_TEX || !(Math.max(im.width, im.height) > max) || !(im.getContext || im.tagName)) return t;
  var c = SMALL_TEX.get(t); if (c) return c;
  var k = max / Math.max(im.width, im.height), cv = document.createElement("canvas"); cv.width = Math.max(1, im.width * k | 0); cv.height = Math.max(1, im.height * k | 0); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
  c = new THREE.CanvasTexture(cv); ["flipY", "wrapS", "wrapT", "encoding", "minFilter", "magFilter"].forEach(function (p) { c[p] = t[p]; }); c.anisotropy = Math.min(4, t.anisotropy); c.repeat.copy(t.repeat); c.offset.copy(t.offset); c.userData = { shared: true }; SMALL_TEX.set(t, c); return c;
}
function eachTexture(m, f) { for (var k in m) { var v = m[k]; if (v && v.isTexture) { var r = f(v); if (r && r !== v) m[k] = r; } } var u = m.userData && m.userData.u; for (k in u) { v = u[k] && u[k].value; if (v && v.isTexture) { r = f(v); if (r && r !== v) u[k].value = r; } } }
/* the parts that make the first picture, biggest first; the rest follow a moment later */
var BIG = "frame rearTire frontTire swingarm fork seat sideShrouds battery motor sidePanels tail frontFender rearFender handlebar rearRim frontRim headlight numberPlate tripleClamps subframe mirrors handguards".split(" ");

function create(container, state, opts) {
  opts = opts || {}; state = clean(state);
  var coarse = W.matchMedia && W.matchMedia("(pointer: coarse)").matches, still = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* the bike on show: its own geometry and catalog, or the page's globals when none were given */
  var bike = { geo: opts.geo || null, catalog: opts.catalog || null }, GEO, CAT, geoRef, dim = { wb: 1.06, cx: 0.5, s: 1 }, headDir = new THREE.Vector3(0, 1, 0);
  function readBike() { var g = bike.geo || W.BIKE_GEO, moved = g !== geoRef; geoRef = g; GEO = getGeo(g); CAT = bike.catalog || W.BIKE_CATALOG || null; return moved; }
  function scoped(fn) {                        // part files may still read the globals: for the length of one call they are this bike's
    if (!bike.geo && !bike.catalog) return fn(); var g = W.BIKE_GEO, c = W.BIKE_CATALOG; W.BIKE_GEO = GEO; if (bike.catalog) W.BIKE_CATALOG = bike.catalog;
    try { return fn(); } finally { W.BIKE_GEO = g; W.BIKE_CATALOG = c; }
  }
  var stage = document.createElement("div"), canvas, renderer, DPR = 1, curDpr = 1, mode = "auto", level = 0, autoLevel = 0, want = 0, hidden = !!document.hidden, ctxLost = false;
  function makeRenderer() {
    var c = document.createElement("canvas"), r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, powerPreference: "high-performance" });
    c.style.cssText = "display:block;width:100%;height:100%"; c.setAttribute("aria-hidden", "true");
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = opts.exposure || 1.22;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.setClearColor(0, 0); r.info.autoReset = false;
    c.addEventListener("webglcontextlost", lost); c.addEventListener("webglcontextrestored", back); canvas = c; renderer = r;
  }
  function soft() { try { var gl = renderer.getContext(), x = gl.getExtension("WEBGL_debug_renderer_info"); return /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER))); } catch (e) { return false; } }
  function fineSet() { fine.can = canFine() && opts.fine !== false; fine.ok = fine.can && (opts.fine === true || !soft()); }
  try { makeRenderer(); } catch (e) { return deadViewer(container, "This browser could not start 3D graphics (WebGL). Turn on hardware acceleration or try another browser."); }
  // the stage takes the touches, so the canvas under it can be replaced if the browser drops it. A swipe that starts elsewhere scrolls the page.
  stage.style.cssText = "display:block;position:relative;width:100%;height:100%;touch-action:none;outline:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent"; stage.tabIndex = 0;
  stage.setAttribute("role", "img"); stage.setAttribute("aria-label", opts.label || "3D model of the bike. Drag or use the arrow keys to turn it, plus and minus to zoom, Escape to clear the selection.");
  if (getComputedStyle(container).position === "static") container.style.position = "relative";
  stage.appendChild(canvas); container.appendChild(stage);

  var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1.5, 0.05, 40), lift = new THREE.Group(), root = new THREE.Group();
  root.scale.setScalar(0.001); lift.add(root); scene.add(lift);
  /* a rendered place is stood in for by its base room until its pictures are here */
  var pics = null, picsOf = "", roomWait = Promise.resolve(false);
  function stand(R) { return R && R.n === 4 && picsOf !== R.id ? Object.assign({}, ROOMS[R.base], { id: R.id, name: R.name, waits: true }) : R; }
  var room = opts.room === "none" ? null : stand(ROOMS[opts.room] || ROOMS.studio), envRT = paintRoom(renderer, room || ROOMS.studio); scene.environment = envRT.texture;
  function dropPics() { if (!pics) return; for (var k in pics) if (pics[k]) pics[k].dispose(); pics = null; picsOf = ""; }
  function picTex(im, max, mip) {
    if (!im) return null; var t, k = Math.min(1, max / Math.max(im.width, im.height)), g2 = renderer.capabilities.isWebGL2; if (k < 1) { var c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); im = c; }
    t = new THREE.Texture(im); t.format = THREE.RGBFormat; t.generateMipmaps = !!mip && g2; t.minFilter = mip && g2 ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.wrapS = THREE.ClampToEdgeWrapping; t.anisotropy = mip ? Math.min(level ? 4 : 8, renderer.capabilities.getMaxAnisotropy()) : 1; t.needsUpdate = true; return t;
  }
  function fetchRoom(id) {
    var R = ROOMS[id]; if (!R || R.n !== 4 || picsOf === id) return Promise.resolve(picsOf === id && !!id); return roomPics(R).then(function (P) {
      if (dead || !P) return false; if (picsOf === id) return true; if (!room || room.id !== id) return false; dropPics(); var most = Math.min(4096, renderer.capabilities.maxTextureSize || 4096); pics = { ring: picTex(P.ring, most), ground: picTex(P.ground, level ? 1024 : 1536, true), sky: picTex(P.sky, 512), wet: picTex(P.wet, 512, true) }; picsOf = id;
      room = null; useRoom(R); return true;
    });
  }
  var key = new THREE.DirectionalLight(0xffffff, 1);
  key.castShadow = true; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.004; key.shadow.radius = 3;
  scene.add(key, key.target);

  /* ground: soft shadow drawn from straight below, so it always stays under the bike */
  var CS = { w: 2.6, d: 2.0, cx: 0.5 }, rtA = new THREE.WebGLRenderTarget(512, 296), rtB = new THREE.WebGLRenderTarget(512, 296, { depthBuffer: false });
  var csCam = new THREE.OrthographicCamera(-CS.w / 2, CS.w / 2, CS.d / 2, -CS.d / 2, 0, 1.32); csCam.up.set(0, 0, 1);
  var csMat = new THREE.ShaderMaterial({ vertexShader: POS_V, fragmentShader: "varying float vD; void main(){ gl_FragColor = vec4(0.,0.,0., max(max(pow(max(0., 1. - vD * 2.6), 2.4) * .8, pow(max(0., 1. - vD * 15.), 1.4)), .15 * (1. - vD * .6))); }", side: THREE.DoubleSide, blending: THREE.NoBlending });
  var qScene = new THREE.Scene(), qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quadMesh.frustumCulled = false; qScene.add(quadMesh);
  var blurMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: FSQ_V, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    fragmentShader: "varying vec2 vUv; uniform sampler2D t; uniform vec2 d; void main(){ float s=0., w=0.; for(int i=-6;i<=6;i++){ float f=float(i), g=exp(-f*f/14.); s+=texture2D(t, vUv+d*f).a*g; w+=g; } gl_FragColor=vec4(0.,0.,0.,s/w); }" });
  var groundMat = new THREE.ShaderMaterial({ uniforms: { t: { value: rtA.texture }, k: { value: 0.72 }, g: { value: null }, m: { value: 0 }, a: { value: new THREE.Vector3(0.5, 2.6, 1.5) } }, transparent: true, depthWrite: false,
    vertexShader: "varying vec2 q; uniform vec3 a; void main(){ vec4 w = modelMatrix * vec4(position,1.); q = vec2((w.x - a.x) / a.y + .5, w.z / a.z + .5); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "varying vec2 q; uniform sampler2D t, g; uniform float k, m; void main(){ vec2 e = smoothstep(vec2(0.), vec2(.16), q) * smoothstep(vec2(0.), vec2(.16), 1. - q); float a = texture2D(t, q).a * .9, b = m > 0. ? max(pow(texture2D(g, q).a, 1.45) * 1.3, a * .95) : 0.; gl_FragColor = vec4(.012,.012,.016, min(.94, mix(a, b, m) * k / .72) * e.x * e.y); }" });
  var ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), groundMat); ground.rotation.x = -Math.PI / 2; ground.renderOrder = -2;
  scene.add(ground);
  var roomMat = new THREE.ShaderMaterial({ uniforms: { e: { value: new THREE.Vector3() }, c0: { value: new THREE.Vector3() }, iv: { value: new THREE.Matrix4() }, sz: { value: 1 }, mk: { value: 0 }, mir: { value: null }, px: { value: new THREE.Vector2(0.001, 0.001) }, ring: { value: null }, grd: { value: null }, sky: { value: null }, wet: { value: null }, prox: { value: new THREE.Vector4() }, surf: { value: new THREE.Vector3() }, yaw: { value: new THREE.Vector2(1, 0) } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }", fragmentShader: ROOM_FRAG, defines: { ROOM: 0 }, depthTest: false, depthWrite: false, toneMapped: false, extensions: { derivatives: true } });
  var wall = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), roomMat); wall.frustumCulled = false; wall.renderOrder = -9; wall.visible = false; scene.add(wall);
  /* the sun's shadow on the ground: sharp where a part stands on it, softer the higher the part */
  var sunMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, m: { value: new THREE.Matrix4() }, k: { value: 0.60 }, c: { value: new THREE.Vector3(0.10, 0.055, 0.045) } }, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: "varying vec4 c0; varying vec3 w0; uniform mat4 m; void main(){ vec4 w = modelMatrix * vec4(position, 1.); w0 = w.xyz; c0 = m * w; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "#include <packing>\nvarying vec4 c0; varying vec3 w0; uniform sampler2D t; uniform float k; uniform vec3 c; float dp(vec2 u){ return unpackRGBAToDepth(texture2D(t, u)); } void main(){ vec3 q = c0.xyz / c0.w; if (q.x < .01 || q.x > .99 || q.y < .01 || q.y > .99) discard; float z = q.z - .0012, an = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832, b = 0., n = 0.; for (int i = 0; i < 9; i++) { float f = float(i), r = sqrt((f + .5) / 9.) * .012, a = f * 2.39996 + an; float d = dp(q.xy + vec2(cos(a), sin(a)) * r); if (d < z) { b += d; n += 1.; } } if (n < .5) discard; float rad = clamp((z - b / n) * .055, .0009, .013), s = 0.; for (int i = 0; i < 20; i++) { float f = float(i), r = sqrt((f + .5) / 20.) * rad, a = f * 2.39996 + an; s += step(dp(q.xy + vec2(cos(a), sin(a)) * r), z); } vec2 eb = min(q.xy, 1. - q.xy); gl_FragColor = vec4(c, k * s / 20. * smoothstep(.012, .07, min(eb.x, eb.y))); }" }), sunPlane = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), sunMat); sunPlane.rotation.x = -Math.PI / 2; sunPlane.visible = false; sunPlane.renderOrder = -3; scene.add(sunPlane);
  var mirRT = null, mirCam = new THREE.PerspectiveCamera(), mirWant = false, noRoom = false, clearView = false;
  /* everything the shaders read that belongs to this viewer: two viewers can share a page */
  var turnV = new THREE.Vector2(1, 0), midV = new THREE.Vector3(), rootI = new THREE.Matrix4(), lightV = {}; ["uAmbU", "uAmbS", "uAmbD", "uKeyC", "uKeyD", "uFillC", "uFillD", "uSunC", "uSunD"].forEach(function (k) { lightV[k] = new THREE.Vector3(); });
  function lightRoom() { var R = room || ROOMS.studio; lightV.uAmbU.fromArray(R.ambU); lightV.uAmbS.fromArray(R.ambS); lightV.uAmbD.fromArray(R.ambD); lightV.uKeyC.fromArray(R.key); lightV.uKeyD.fromArray(R.keyDir).normalize(); lightV.uFillC.fromArray(R.fill); lightV.uFillD.fromArray(R.fillDir).normalize(); lightV.uSunC.fromArray(R.sunC || [0, 0, 0]); lightV.uSunD.fromArray(R.sunDir || R.keyDir).normalize(); sunMat.uniforms.c.value.fromArray(R.shadow || [0.10, 0.055, 0.045]); sunMat.uniforms.k.value = R.dark || 0.60; }
  function setLight() {
    var R = room || ROOMS.studio, x = camera.position.x - controls.target.x, z = camera.position.z - controls.target.z, l = Math.hypot(x, z); if (R.fixed) turnV.set(1, 0); else if (l > 1e-4) turnV.set(z / l, x / l);
    for (var k in lightV) LIGHT[k].value = lightV[k]; LIGHT.uTurn.value = turnV; LIGHT.uSpecK.value = R.env; LIGHT.uCap.value = R.n === 4 ? R.cap || 1 : 0; LIGHT.uSky.value = R.n === 3 ? 1 : R.n === 4 ? R.sharp : 0; LIGHT.uDisc.value = R.n === 0 ? 0.42 : R.n === 3 || R.sun ? 0.6 : 1; LIGHT.uMid.value = midV.set(dim.cx * 1000, 520 * dim.s, 0); LIGHT.uVox.value = vox.tex; LIGHT.uVoxO.value = vox.o; LIGHT.uVoxS.value = vox.s; LIGHT.uVoxK.value = vox.tex && !inside ? Math.max(0, 1 - exp * 5) : 0; root.updateWorldMatrix(true, false); LIGHT.uRootI.value = rootI.copy(root.matrixWorld).invert();
    wall.visible = !!room && !noRoom && !clearView; sunPlane.visible = !!room && !noRoom && !!room.sun && ground.visible && exp < 0.35 && !!key.shadow.map; if (sunPlane.visible) { sunMat.uniforms.t.value = key.shadow.map.texture; sunMat.uniforms.m.value = key.shadow.matrix; }
    if (wall.visible) { var u = roomMat.uniforms; camera.updateMatrixWorld(); u.e.value.copy(camera.position); u.c0.value.set(dim.cx, 0.5 * dim.s, 0); u.iv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); if (roomMat.defines.ROOM !== room.n) { roomMat.defines.ROOM = room.n; roomMat.needsUpdate = true; } u.sz.value = dim.s; if (room.n === 4 && pics) { u.ring.value = pics.ring; u.grd.value = pics.ground; u.sky.value = pics.sky; u.wet.value = pics.wet; u.yaw.value.copy(yawOf(room)); u.prox.value.set(room.wall || 0, room.box ? room.box[0] : 0, room.box ? room.box[1] : 0, room.box ? room.box[2] : 0); u.surf.value.set(room.grain[0], room.grain[1], room.wet || 0); } }
  }
  function hideRoom() { var v = [wall.visible, sunPlane.visible]; wall.visible = sunPlane.visible = false; return v; }
  function showRoom(v) { wall.visible = v[0]; sunPlane.visible = v[1]; }
  function mirror() {                           // the bike seen in a polished floor, half size
    var on = wall.visible && room.mirror > 0 && ground.visible && camera.position.y > 0.02 && (level === 0 || mirWant); roomMat.uniforms.mk.value = on ? room.mirror : 0; if (!on) return;
    var w = Math.max(2, canvas.width >> 1), h = Math.max(2, canvas.height >> 1); if (!mirRT) { mirRT = new THREE.WebGLRenderTarget(w, h, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, stencilBuffer: true }); mirRT.texture.encoding = renderer.outputEncoding; } else if (mirRT.width !== w || mirRT.height !== h) mirRT.setSize(w, h);
    var f = new THREE.Vector3(), u = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion), v = hideRoom(), gv = ground.visible; camera.getWorldDirection(f); mirCam.position.set(camera.position.x, -camera.position.y, camera.position.z); mirCam.up.set(u.x, -u.y, u.z); mirCam.lookAt(mirCam.position.x + f.x, mirCam.position.y - f.y, mirCam.position.z + f.z); mirCam.updateMatrixWorld(); mirCam.projectionMatrix.copy(camera.projectionMatrix); mirCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    ground.visible = false; renderer.setRenderTarget(mirRT); renderer.clear(); renderer.render(scene, mirCam); renderer.setRenderTarget(null); ground.visible = gv; showRoom(v); roomMat.uniforms.mir.value = mirRT.texture; roomMat.uniforms.px.value.set(1 / w, 1 / h);
  }
  /* coarse block copy of the bike at rest, for gaps between parts and for what shiny parts see of each other */
  var vox = { tex: null, o: new THREE.Vector3(), s: new THREE.Vector3(1, 1, 1), dirty: true, t: 0, ms: 0 };
  function restMatrix(o, slotG) { var M = new THREE.Matrix4(), T = new THREE.Matrix4(); for (; o && o !== slotG; o = o.parent) { if (o.parent === slotG && slotG.userData.pivots) break; if (o.userData.pivotNode) T.makeTranslation(o.position.x, o.position.y, o.position.z); else { if (o.matrixAutoUpdate) o.updateMatrix(); T.copy(o.matrix); } M.premultiply(T); } return M; }
  function buildVox() {
    vox.dirty = false; clearTimeout(vox.t); vox.t = 0; if (!renderer.capabilities.isWebGL2 || inside || !THREE.DataTexture3D) return; var t0 = performance.now();
    var P = GEO.points, c = VOX, o = [P.rearAxle[0] - 430, -10, -480], n = [Math.ceil((P.frontAxle[0] - P.rearAxle[0] + 860) / c), Math.ceil(1300 * Math.max(1, dim.s) / c), Math.ceil(960 / c)], nx = n[0], nxy = nx * n[1], A = new Float32Array(nxy * n[2]), I = new THREE.Matrix4(), N = new THREE.Matrix4(), v = new THREE.Vector3(), k = 1 / c;
    function put(p, ix, count) {
      for (var i = 0; i < count; i += 3) {
        var a = (ix ? ix[i] : i) * 3, b = (ix ? ix[i + 1] : i + 1) * 3, d = (ix ? ix[i + 2] : i + 2) * 3, ax = p[a], ay = p[a + 1], az = p[a + 2], ux = p[b] - ax, uy = p[b + 1] - ay, uz = p[b + 2] - az, wx = p[d] - ax, wy = p[d + 1] - ay, wz = p[d + 2] - az;
        var cx = uy * wz - uz * wy, cy = uz * wx - ux * wz, cz = ux * wy - uy * wx, ar = Math.sqrt(cx * cx + cy * cy + cz * cz) * 0.5 * k * k; if (!(ar > 0)) continue; var m = Math.min(400, Math.ceil(ar * 2.5)), add = ar / m;
        for (var j = 0; j < m; j++) { var r = (0.5 + j * 0.7548776662) % 1, q = (0.5 + j * 0.5698402910) % 1; if (r + q > 1) { r = 1 - r; q = 1 - q; } if (m === 1) r = q = 0.333; var X = (ax + ux * r + wx * q - o[0]) * k | 0, Y = (ay + uy * r + wy * q - o[1]) * k | 0, Z = (az + uz * r + wz * q - o[2]) * k | 0; if (X >= 0 && Y >= 0 && Z >= 0 && X < nx && Y < n[1] && Z < n[2]) A[X + Y * nx + Z * nxy] += add; }
      }
    }
    for (var s in live) { var g = live[s]; if (!g.visible || g.userData.placeholder) continue; g.traverse(function (m) {
      if (!m.isMesh || !m.geometry.attributes.position || (m.isInstancedMesh && m.geometry.userData.keep) || (m.material && m.material.transparent && !m.material.userData.ghost)) return; var G = m.geometry, p = G.attributes.position.array, ix = G.index && G.index.array, cnt = ix ? ix.length : p.length / 3, M = restMatrix(m, g), T = null;
      for (var i = 0, L = m.isInstancedMesh ? m.count : 1; i < L; i++) { N.copy(M); if (m.isInstancedMesh) { m.getMatrixAt(i, I); N.multiply(I); } var e = N.elements, plain = e[0] === 1 && e[5] === 1 && e[10] === 1 && !e[12] && !e[13] && !e[14] && !e[1] && !e[2] && !e[4]; if (plain) put(p, ix, cnt); else { T = T || new Float32Array(p.length); for (var j = 0; j < p.length; j += 3) { v.set(p[j], p[j + 1], p[j + 2]).applyMatrix4(N); T[j] = v.x; T[j + 1] = v.y; T[j + 2] = v.z; } put(T, ix, cnt); } }
    }); }
    var B = new Uint8Array(A.length); for (var i = 0; i < A.length; i++) if (A[i]) B[i] = Math.min(255, A[i] * 235);
    if (vox.tex) vox.tex.dispose(); var t = vox.tex = new THREE.DataTexture3D(B, nx, n[1], n[2]); t.format = THREE.RedFormat; t.type = THREE.UnsignedByteType; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true;
    vox.o.fromArray(o); vox.s.set(nx * c, n[1] * c, n[2] * c); vox.ms = Math.round(performance.now() - t0);
  }
  function voxSoon() { vox.dirty = true; if (!vox.t) vox.t = setTimeout(function () { vox.t = 0; if (dead || ctxLost || hidden) return; if (interacting || tw || exp !== expTo) return voxSoon(); buildVox(); invalidate(); }, 140); }
  /* everything that depends on how long and tall this bike is */
  function measure() {
    var P = GEO.points, r = P.rearAxle[0] / 1000, f = P.frontAxle[0] / 1000; dim.wb = Math.max(0.4, f - r); dim.s = dim.wb / 1.06; dim.r = r; dim.f = f; dim.cx = (r + f) / 2 - 0.03; headDir.copy(V(P.headTop)).sub(V(P.headBottom)).normalize();
    CS.w = dim.wb + 1.9; CS.cx = dim.cx; csCam.left = -CS.w / 2; csCam.right = CS.w / 2; csCam.position.set(CS.cx, 0, 0); csCam.lookAt(CS.cx, 1, 0); csCam.updateProjectionMatrix(); csCam.updateMatrixWorld();
    groundMat.uniforms.a.value.set(CS.cx, CS.w, CS.d); ground.position.set(CS.cx, 0.0005, 0); ground.scale.set(CS.w, CS.d, 1);
    keyLight(); geomDirty = true;
  }
  function applyLevel() {
    var L = LEVEL[level]; DPR = curDpr = Math.min(L.dpr, W.devicePixelRatio || 1); resized = true; geomDirty = true;
    if (key.shadow.mapSize.x !== L.shadow) { key.shadow.mapSize.set(L.shadow, L.shadow); if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null; } }
    dropFine(); rtA.setSize(L.contact, Math.round(L.contact * 0.68)); rtB.setSize(L.contact, Math.round(L.contact * 0.68));
  }
  function drawContact() {
    var gv = ground.visible, en = scene.environment, rv = hideRoom(); ground.visible = false; scene.overrideMaterial = csMat;
    renderer.setRenderTarget(rtA); renderer.clear(); renderer.render(scene, csCam); scene.overrideMaterial = null;
    quadMesh.material = blurMat;
    [0.9, 1.8, 2.8].forEach(function (r) { blurMat.uniforms.t.value = rtA.texture; blurMat.uniforms.d.value.set(r / 512, 0); renderer.setRenderTarget(rtB); renderer.render(qScene, qCam); blurMat.uniforms.t.value = rtB.texture; blurMat.uniforms.d.value.set(0, r / 296); renderer.setRenderTarget(rtA); renderer.render(qScene, qCam); });
    renderer.setRenderTarget(null); ground.visible = gv; scene.environment = en; showRoom(rv);
  }
  /* ---------- still picture: many frames with the light moved over the dome and the camera by parts of a pixel, averaged ---------- */
  var fine = { ok: false, n: -1, N: 0, k: 0, baked: false, held: false, a: null, b: null, g: null, gs: null, slow: 0 }, liveKey = false;
  var addMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, w: { value: 1 } }, vertexShader: FSQ_V, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, fragmentShader: "varying vec2 vUv; uniform sampler2D t; uniform float w; void main(){ gl_FragColor = texture2D(t, vUv) * w; }" });
  var overMat = addMat.clone(); overMat.blendDst = overMat.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
  var bakeMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, m: { value: new THREE.Matrix4() }, a: groundMat.uniforms.a, w: { value: 1 }, px: { value: 1 / 1024 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: "varying vec4 c; uniform mat4 m; uniform vec3 a; void main(){ c = m * vec4(a.x + (uv.x - .5) * a.y, .002, (uv.y - .5) * a.z, 1.); gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: "#include <packing>\nvarying vec4 c; uniform sampler2D t; uniform float w, px; float s(vec2 o){ vec2 u = c.xy + o * px; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 0.; return 1. - step(c.z - .0006, unpackRGBAToDepth(texture2D(t, u))); } void main(){ float v = 0.; for (int i = 0; i < 9; i++) { float f = float(i); v += s(vec2(mod(f, 3.) - 1., floor(f / 3.) - 1.) * 2.2); } gl_FragColor = vec4(0., 0., 0., v / 9. * w); }" });
  function shadowCam(R) { var c = key.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.near = 0.4; c.far = 6.4; c.updateProjectionMatrix(); }
  function reach() { return Math.hypot(dim.wb / 2 + 0.42, 0.66 * Math.max(1, dim.s)) * (1 + 0.9 * exp); }
  function toWorld(f, v) { return v.set(f.x * turnV.x + f.z * turnV.y, f.y, -f.x * turnV.y + f.z * turnV.x); }
  function aim(d, y) { key.target.position.set(dim.cx, y, 0); key.position.set(dim.cx + d.x * 3.2, y + d.y * 3.2, d.z * 3.2); shadowCam(reach()); renderer.shadowMap.needsUpdate = true; }
  function keyLight() {
    var y = 0.55 * Math.max(1, dim.s) + lift.position.y, v = new THREE.Vector3(); if (room && room.sun) v.fromArray(room.sunDir || room.keyDir); else v.set(0.42, 3.1, (camera.position.z < 0 ? -1 : 1) * 0.95); aim(v.normalize(), y); LIGHT.uDome.value = 0; liveKey = true; key.userData.side = camera.position.z < 0 ? -1 : 1;
  }
  function domeLight(i, N) {                    // every other frame the open sky, the ones between a wide key box over the viewer's left shoulder
    var y = 0.55 * Math.max(1, dim.s) + lift.position.y, M = Math.ceil(N / 2), j = i >> 1, h = (j + 0.5) / (i & 1 ? Math.max(1, N >> 1) : M), f = j * 2.399963 + 0.7, v = new THREE.Vector3(), r; liveKey = false;
    if (i & 1) { var D = room && room.sunDir ? lightV.uSunD : lightV.uKeyD, U = new THREE.Vector3(0, 1, 0).cross(D).normalize(), W2 = new THREE.Vector3().crossVectors(D, U), k = room && room.sun ? 0.05 : 0.42; r = Math.sqrt(h) * k; v.copy(D).addScaledVector(U, Math.cos(f) * r).addScaledVector(W2, Math.sin(f) * r).normalize(); toWorld(v.clone(), v); LIGHT.uDome.value = 2; aim(v, y); return 0; }
    r = Math.sqrt(1 - h * h); v.set(Math.cos(f) * r, h, Math.sin(f) * r); aim(v, y); LIGHT.uDome.value = 1; return h;
  }
  function quad(mat, to, clear) { quadMesh.material = mat; renderer.setRenderTarget(to); var ac = renderer.autoClear; renderer.autoClear = !!clear; renderer.render(qScene, qCam); renderer.autoClear = ac; }
  function dropFine() { [fine.a, fine.b, fine.g, fine.gs].forEach(function (r) { if (r) r.dispose(); }); fine.a = fine.b = fine.g = fine.gs = null; fine.n = -1; fine.held = fine.baked = false; groundMat.uniforms.m.value = 0; }
  function canFine() { var x = renderer.extensions; return !!(renderer.capabilities.isWebGL2 && (x.has("EXT_color_buffer_float") || x.has("EXT_color_buffer_half_float"))); }
  function halton(i, b) { var f = 1, r = 0; i++; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
  function fineStart(N) {                       // stencilBuffer asks for 24 bits of depth: with 16 the two faces of a thin panel show through each other from 4 m away
    var w = canvas.width, h = canvas.height, half = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter };
    if (!fine.a) { fine.a = new THREE.WebGLRenderTarget(w, h, { stencilBuffer: true }); fine.a.texture.encoding = renderer.outputEncoding; fine.b = new THREE.WebGLRenderTarget(w, h, half); } else if (fine.a.width !== w || fine.a.height !== h) { fine.a.setSize(w, h); fine.b.setSize(w, h); }
    if (!fine.g) { fine.g = new THREE.WebGLRenderTarget(rtA.width, rtA.height, half); fine.gs = new THREE.WebGLRenderTarget(rtA.width, rtA.height, { depthBuffer: false }); }
    fine.n = 0; fine.N = N; fine.k = 0; fine.held = false; renderer.setRenderTarget(fine.b); renderer.clear(); if (!fine.baked) { renderer.setRenderTarget(fine.g); renderer.clear(); } renderer.setRenderTarget(null);
  }
  function fineStep() {                         // one of the averaged frames
    var i = fine.n, N = fine.N, w = canvas.width, h = canvas.height, gv = ground.visible, hgt; setLight(); hgt = domeLight(i, N); var rv = hideRoom(); ground.visible = false;
    camera.setViewOffset(w, h, halton(i, 2) - 0.5, halton(i, 3) - 0.5, w, h); renderer.setRenderTarget(fine.a); renderer.clear(); renderer.render(scene, camera); camera.clearViewOffset(); ground.visible = gv; showRoom(rv);
    addMat.uniforms.t.value = fine.a.texture; addMat.uniforms.w.value = 1 / N; quad(addMat, fine.b);
    if (!fine.baked && key.shadow.map && !(i & 1)) { bakeMat.uniforms.t.value = key.shadow.map.texture; bakeMat.uniforms.m.value.copy(key.shadow.matrix); bakeMat.uniforms.w.value = 3 * hgt * hgt / Math.ceil(N / 2); bakeMat.uniforms.px.value = 1 / key.shadow.mapSize.x; quad(bakeMat, fine.g); }
    if (++fine.n >= N) {
      if (!fine.baked) { [1.2, 2.4, 3.6, 2.2].forEach(function (r, i) { var q = r * fine.g.width / 512; blurMat.uniforms.t.value = i ? fine.gs.texture : fine.g.texture; blurMat.uniforms.d.value.set(q / fine.g.width, 0); quad(blurMat, rtB, true); blurMat.uniforms.t.value = rtB.texture; blurMat.uniforms.d.value.set(0, q / fine.g.height); quad(blurMat, fine.gs, true); }); groundMat.uniforms.g.value = fine.gs.texture; fine.baked = true; fine.fresh = true; }
      fine.held = true; keyLight();
    }
    renderer.setRenderTarget(null);
  }
  function fineShow(k) {                        // k 0..1 from the moving picture to the still one
    if (fine.fresh) groundMat.uniforms.m.value = k; if (k >= 1) fine.fresh = false;
    if (k < 1 || renderer.shadowMap.needsUpdate) draw(false, false, true); if (k >= 1) { var v = lift.visible; lift.visible = false; renderer.setRenderTarget(null); renderer.render(scene, camera); lift.visible = v; }
    overMat.uniforms.t.value = fine.b.texture; overMat.uniforms.w.value = k; quad(overMat, null); outlined();
  }
  function fineNow() { if (!fine.can) return false; draw(false, true); fineStart(opts.fineFrames || LEVEL[level].fine || 12); while (fine.n < fine.N) fineStep(); fineShow(1); return true; }

  /* selection outline: slot mask to a texture, then its edge drawn over the picture */
  var maskRT = null, maskMat = new THREE.ShaderMaterial({ vertexShader: POS_V, fragmentShader: "varying float vD; void main(){ gl_FragColor = vec4(1.); }", side: THREE.DoubleSide });
  var edgeMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, px: { value: new THREE.Vector2() }, c: { value: new THREE.Color(opts.accent || "#ff7a1a") }, k: { value: 1 } }, vertexShader: FSQ_V, transparent: true, depthTest: false, depthWrite: false,
    fragmentShader: "varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform vec3 c; uniform float k; void main(){ float m = texture2D(t, vUv).a, s = 0.; for(int i=0;i<16;i++){ float a = float(i) * .3926991; vec2 o = vec2(cos(a), sin(a)); s += texture2D(t, vUv + o * px).a + texture2D(t, vUv + o * px * .55).a; } s /= 32.; float e = smoothstep(.02, .3, s) * (1. - m); gl_FragColor = vec4(c, max(e * .95, m * .045) * k); }" });

  /* ---------- model state ---------- */
  var bank = null, oldBanks = [];
  function newBank() { if (bank) oldBanks.push(bank); bank = MaterialBank(zoneLook, level > 0, axleOf); if (viewer._) viewer._.bank = bank; }   // the old one goes once its programs have been reused
  function axleOf(slot) { return /^front/.test(slot) ? GEO.points.frontAxle : GEO.points.rearAxle; }
  /* parts sold as carbon wear the weave, unless their owner has painted them. The color a page hands over for an unpainted zone is the catalog's own. */
  var CARBON = /carbon(?![\s-]*(belt|steel))/i, SHELL = /^(plate|cover|coverTop|panel|fender|field|guard|front|shell|slots|flap|trim|wedge)$/, UNDER = /^(flap|trim|wedge|slots)$/;
  function weaveOf(slot, zone) {
    if (slot === "tankCover" && CAT.slots.tankCover.zones.some(function (z) { return z.id === "marble"; })) return /^(cover|marble|flake)$/.test(zone) ? "forged" : null; if (slot === "subframe" && zone === "front") { var v0 = chosen(slot).variant; return v0 && /carbon at the front/i.test(v0.note || "") ? "carbon" : null; }
    var v = chosen(slot).variant; if (!v || !CARBON.test(v.name || "") || !SHELL.test(zone)) return null; var pc = v.params && v.params.colors; return UNDER.test(zone) && !(pc && pc[zone] && slot !== "motorCover") ? null : "carbon";
  }
  /* a curved test panel in the light studio, looked at from the usual side: the middle tones are "the color" of a paint */
  var rig = null, shownMemo = {};
  function shownPaint(hex, finish, kind) {
    kind = kind || (finish === "matte" ? "vinyl" : "powder"); var id = hex + finish + kind; if (shownMemo[id]) return shownMemo[id]; if (ctxLost) return hex; var N = 32;
    if (!rig) {
      rig = { s: new THREE.Scene(), c: new THREE.PerspectiveCamera(28, 1, 0.1, 10), rt: new THREE.WebGLRenderTarget(N, N), px: new Uint8Array(N * N * 4), env: paintRoom(renderer, ROOMS.studio), m: {} }; rig.rt.texture.encoding = renderer.outputEncoding;
      var g = new THREE.SphereGeometry(300, 24, 24, Math.PI * 0.30, Math.PI * 0.40, Math.PI * 0.28, Math.PI * 0.36); rig.mesh = new THREE.Mesh(g); rig.mesh.scale.setScalar(0.001); rig.s.add(rig.mesh); rig.s.environment = rig.env.texture; var L = new THREE.DirectionalLight(0xffffff, 1); L.position.set(-.42, .74, .62); rig.s.add(L); rig.c.position.set(0, 0.10, 1.0); rig.c.lookAt(0, 0.02, 0.3); rig.c.updateMatrixWorld();
    }
    var m = rig.m[kind] || (rig.m[kind] = newMaterial()); applyFinish(m, hex, finish, kind, ""); rig.mesh.material = m;
    var keep = {}, R = ROOMS.studio, k, v = function (a) { return new THREE.Vector3().fromArray(a); }; for (k in LIGHT) keep[k] = LIGHT[k].value;
    LIGHT.uDome.value = 0; LIGHT.uSpecK.value = 1; LIGHT.uTurn.value = new THREE.Vector2(1, 0); LIGHT.uAmbU.value = v(R.ambU); LIGHT.uAmbS.value = v(R.ambS); LIGHT.uAmbD.value = v(R.ambD); LIGHT.uKeyC.value = v(R.key); LIGHT.uKeyD.value = v(R.keyDir).normalize(); LIGHT.uFillC.value = v(R.fill); LIGHT.uFillD.value = v(R.fillDir).normalize(); LIGHT.uVoxK.value = 0; LIGHT.uVox.value = vox.tex || blankVox(); LIGHT.uVoxO.value = vox.o; LIGHT.uVoxS.value = vox.s; LIGHT.uRootI.value = new THREE.Matrix4().makeScale(1000, 1000, 1000); LIGHT.uMid.value = new THREE.Vector3(); LIGHT.uSky.value = 0; LIGHT.uDisc.value = .42; LIGHT.uCap.value = 0; LIGHT.uSunC.value = new THREE.Vector3(); LIGHT.uSunD.value = new THREE.Vector3(0, 1, 0);
    var su = renderer.shadowMap.needsUpdate, out = hex; try { renderer.setRenderTarget(rig.rt); renderer.clear(); renderer.render(rig.s, rig.c); renderer.readRenderTargetPixels(rig.rt, 0, 0, N, N, rig.px);
      var L2 = []; for (var i = 0; i < N * N; i++) if (rig.px[i * 4 + 3] > 250) { var a = [rig.px[i * 4], rig.px[i * 4 + 1], rig.px[i * 4 + 2]]; a.l = a[0] * .3 + a[1] * .59 + a[2] * .11; L2.push(a); } L2.sort(function (a, b) { return a.l - b.l; }); L2 = L2.slice(L2.length * .3 | 0, Math.ceil(L2.length * .8));
      if (L2.length) { var q = [0, 0, 0]; L2.forEach(function (a) { q[0] += a[0]; q[1] += a[1]; q[2] += a[2]; }); out = toHex(q.map(function (x) { return x / L2.length; })); }
    } finally { renderer.setRenderTarget(null); renderer.shadowMap.needsUpdate = su; for (k in keep) LIGHT[k].value = keep[k]; } return (shownMemo[id] = out);
  }
  function blankVox() { if (!rig.v && THREE.DataTexture3D && renderer.capabilities.isWebGL2) { rig.v = new THREE.DataTexture3D(new Uint8Array(1), 1, 1, 1); rig.v.format = THREE.RedFormat; rig.v.type = THREE.UnsignedByteType; rig.v.unpackAlignment = 1; rig.v.needsUpdate = true; } return rig.v || null; }
  function dropRig() { if (!rig) return; rig.env.dispose(); rig.rt.dispose(); rig.mesh.geometry.dispose(); for (var k in rig.m) rig.m[k].dispose(); if (rig.v) rig.v.dispose(); rig = null; }
  /* the paint whose look on the bike comes closest to a color */
  function matchPaint(hex, finish, kind) {
    var T = rgbOf(hex), x = T.slice(), best = null, memo = shownMemo; for (var i = 0; i < 9; i++) {
      var h = toHex(x), got = shownPaint(h, finish, kind), g = rgbOf(got), d = labDist(T, g); if (!best || d < best.off) best = { hex: h, finish: finish, shows: got, off: d }; if (d < .8) break;
      for (var k = 0; k < 3; k++) x[k] = Math.max(0, Math.min(255, x[k] + (T[k] - g[k]) * (i < 5 ? .95 : .5)));
    } best.off = Math.round(best.off * 10) / 10; best.close = best.off < 2.5 ? "match" : best.off < 6 ? "close" : "nearest"; return best;
  }
  var matched = {};
  function realPaint(c, slot, zone) {            // {match: "slot.zone"} -> the color that paint shows in the light, for this surface
    if (!c || !c.match) return c; var r = c.match.split("."), q = zoneLook(r[0], r[1], false, true); if (!q || !q.hex) return { hex: "#808080", finish: c.finish };
    var key = q.hex + q.finish + (c.finish || "") + (slot === "seat"); if (!matched[key]) { var sh = shownPaint(q.hex, q.finish || "gloss"), soft = slot === "seat", fin = c.finish || (soft ? "matte" : q.finish || "gloss"); matched[key] = soft ? matchPaint(sh, fin, "vinyl").hex : c.finish && c.finish !== q.finish ? matchPaint(sh, fin).hex : q.hex; } return { hex: matched[key], finish: c.finish || (slot === "seat" ? "matte" : q.finish || "gloss") };
  }
  function zoneLook(slot, zone, bolt, plain) {
    var fine0 = state.fine; if (fine0) {
      var cutAt = zone.indexOf("@"), base0 = cutAt < 0 ? zone : zone.slice(0, cutAt), q0 = fine0.stripes, hit = null;
      if (slot === "seat" && base0 === "ribs" && q0) { hit = cutAt > 0 && q0.colors ? q0.colors[+zone.slice(cutAt + 1)] || null : null; hit = hit || q0.color || null; }
      if (!hit && fine0.bits) hit = fine0.bits[slot + "." + zone] || fine0.bits[slot + "." + base0] || null; if (!hit && fine0.bolts && (bolt || isBoltZone(CAT, slot, base0))) hit = fine0.bolts;
      if (hit && !(plain && hit.match)) { hit = realPaint(hit, slot, zone); if (hit.finish) return { hex: hit.hex, finish: hit.finish }; var under = lookOf(slot, base0); return { hex: hit.hex, finish: under && under.finish }; } zone = base0;
    } else if (zone.indexOf("@") > 0) zone = zone.split("@")[0]; return lookOf(slot, zone);
  }
  function lookOf(slot, zone) {
    var cat = slotOfCat(CAT, slot), z = cat && (cat.zones || []).filter(function (x) { return x.id === zone; })[0], mine = state.colors[slot] && state.colors[slot][zone];
    if (typeof mine === "string") mine = { hex: mine };
    var vp = CAT && CAT.slots ? chosen(slot).params.colors : null, own = vp && vp[zone], hex0 = (own && own.hex) || (z && (z.color || z.hex)), wv = z ? weaveOf(slot, zone) : null;
    if (wv && (!mine || (mine.hex || "").toLowerCase() === (hex0 || "").toLowerCase())) return { hex: "#26282c", finish: wv };
    if (!z && !mine) return null; if (!mine && own) return { hex: own.hex, finish: own.finish || z.finish };
    return { hex: (mine && (mine.hex || mine.color)) || (z && (z.color || z.hex)), finish: (mine && mine.finish) || (z && z.finish) };
  }
  var live = {}, sigs = {}, errors = {}, queue = [], reads = {}, colSig = {}, buildMs = 0, sel = null, iso = null, xr = false, exp = 0, expTo = 0, steer = 0, steerTo = 0, travel = 0, spinning = false, turning = false, dead = false;
  var pickCbs = [], readyRes, first = true, shown = false, lastDir = null, touched = false, seatSig = "", gen = 0, progCbs = [], prog = 0;
  var viewer = {}; viewer.ready = new Promise(function (r) { readyRes = r; });
  function report(p) { prog = p; progCbs.forEach(function (f) { try { f(p); } catch (e) { if (W.console) console.warn(e); } }); }
  function clean(s) { s = s || {}; return { parts: Object.assign({}, s.parts), colors: JSON.parse(JSON.stringify(s.colors || {})), hidden: (s.hidden || []).slice(), seatCfg: s.seatCfg ? JSON.parse(JSON.stringify(s.seatCfg)) : null, fine: cleanFine(s.fine) }; }
  /* which zones of a part come apart into left and right, and whether the rim's lip has its own color */
  function cutsOf(slot) {
    var b = state.fine && state.fine.bits, sides = null, lip = false, ones = null, tags = {}; if (!b) return null; Object.keys(b).forEach(function (k) { var m = /^(\w+)\.(\w+)(@[LR])?$/.exec(k); if (!m || m[1] !== slot) return; if (m[3]) (sides = sides || {})[m[2]] = 1; if (m[2] === "lip" && /Rim$/.test(slot)) lip = true; });
    Object.keys(b).sort().forEach(function (k) { var at = boltAt(k), m = at && k.split("@")[0].split("."); if (!at || m[0] !== slot) return; var g = m[1] + JSON.stringify(b[k]), t = tags[g] || (tags[g] = k.slice(slot.length + 1)); ones = ones || {}; (ones[m[1]] = ones[m[1]] || []).push({ at: at, tag: t }); });
    return sides || lip || ones ? { sides: sides, lip: lip, ones: ones } : null;
  }
  function stripeCfg() {                       // the seat's stripes in the words of the seat builders, spread evenly when no spacing is given
    var q = state.fine && state.fine.stripes; if (!q || !(q.count !== undefined || q.width || q.spacing || q.start || q.height || q.type || q.shape)) return null;
    var r = chosen("seat"), p = Object.assign({}, r.params, r.params.seatCfg, state.seatCfg), b = (GEO.bodyPanels || []).filter(function (x) { return x.slot === "seat"; })[0], xs = b && b.sidePts ? b.sidePts.map(function (v) { return v[0]; }) : null, len = xs ? Math.max.apply(null, xs) - Math.min.apply(null, xs) : Math.abs(GEO.points.seatNose[0] - GEO.points.seatTail[0]), IN = Math.abs(len - 578) < 12;
    var n = q.count === undefined ? (p.ribType === "none" ? 0 : p.ribCount || 6) : q.count, end = 42, sp = q.spacing || (q.count === undefined && p.ribSpacing) || 0, st = q.start || 0, room;
    if (!st) st = sp && n > 1 ? Math.max(60, Math.min(len * 0.28, (len - end - sp * (n - 1)) * 0.62)) : n > 6 ? len * 0.16 : len * 0.24; room = len - end - st; if (!sp) sp = n > 1 ? Math.min(66, room / (n - 1)) : 50; if (n > 1 && sp * (n - 1) > room) sp = Math.max(16, room / (n - 1));
    var c = { ribType: n ? q.type || (p.ribType && p.ribType !== "none" ? p.ribType : "strip") : "none", ribShape: q.shape || p.ribShape || "straight", ribCount: n, ribSpacing: Math.floor(sp * 10) / 10, ribStart: Math.round(st), ribWidth: Math.min(q.width || p.ribWidth || 12, sp - 4), ribHeight: q.height || p.ribHeight || 4 }; return c;
  }
  function allSlots() { var L = SLOTS.slice(), c = (CAT && CAT.slots) || {}; Object.keys(c).concat(BikeParts.slots()).forEach(function (s) { if (L.indexOf(s) < 0) L.push(s); }); return L; }
  function chosen(slot) { return CAT && CAT.slots && !CAT.slots[slot] ? { id: "none", family: "none", params: {} } : woven(resolveVariant(slot, state.parts[slot], CAT)); }
  function woven(r) { if (r.params && r.params.weave) r.params = Object.assign({}, r.params, { weave: false }); return r; }     // the blocks some parts laid for a weave: the finish does that now
  function known(slot) { return CAT && CAT.slots ? !!CAT.slots[slot] : !!REG[slot]; }     // a slot the catalog leaves out is not on this bike
  function ctxFor(slot, r, seen) { return makeCtx(slot, r.family, r.params, { bank: bank, geo: GEO, catalog: CAT, level: level, cut: cutsOf(slot), other: function (id) { if (seen) seen[id] = 1; return chosen(id); } }); }

  function placeholder(slot) {
    var p = GEO.points[ANCHOR[slot] || "batteryCentre"], g = new THREE.Group(), m = new THREE.Mesh(boxGeo([46, 46, 46], 6), new THREE.MeshStandardMaterial({ color: 0x8b9096, roughness: 0.7, transparent: true, opacity: 0.55 }));
    m.position.set(p[0], p[1], p[2]); m.userData.zone = "placeholder"; m.userData.noMerge = true; g.add(m); return g;
  }
  var seatLive = null;                          // the seat engine's own group, recoloured through its set()
  function seatTone(g) {                        // its own correction is for its own studio; rescale to this one
    var k = 1.74 / LIT, plain = g.userData.plainTone; g.traverse(function (o) { if (!o.isMesh || o.userData.zone === "pan" || o.userData.zone === "foam") return; [].concat(o.material).forEach(function (m) { if (!m.color) return; var u = m.userData; if (u.toned && m.color.equals(u.toned)) return; if (plain) trueColour(m.color, -0.12, 1); else m.color.multiplyScalar(k); u.toned = m.color.clone(); }); });
  }
  function seatFromEngine(cfg, ctx) {
    var E = W.SeatEngine, make = E.buildSeatGroup, out = new THREE.Group(), g = null, B;
    E.buildSeatGroup = function (c) { return (g = make.call(E, c, { aces: true })); };
    try { B = W.BikeBody && W.BikeBody.seatGroup ? W.BikeBody.seatGroup(cfg, ctx.geo) : E.buildSeatGroup(cfg); } finally { E.buildSeatGroup = make; }
    if (!B || !B.isObject3D) throw new Error("SeatEngine returned no group");
    if (!g) { B.userData.keepWhole = B.userData.plainTone = true; seatLive = B; seatTone(B); out.add(B); return out; }      // a bike with its own seat outline
    if (B === g && !g.userData.bikeCoords) { g.rotation.y = Math.PI; g.position.set(ctx.P.seatNose[0], ctx.P.seatNose[1], 0); }   // nose at origin, runs back along +x
    B.userData.keepWhole = true; seatLive = g; seatTone(g); out.add(B); return out;
  }
  function hasRibs(raw) { var y = false; raw.traverse(function (o) { if (o.isMesh && o.userData.zone === "ribs" && o.geometry.attributes.position && o.geometry.attributes.position.count) y = true; }); return y; }
  function zoneCfg() { var c = {}; ["top", "sides", "ribs", "thread", "shoulders"].forEach(function (z) { var q = zoneLook("seat", z); if (q && q.hex) c[z] = q.hex; }); return c; }
  function seatPaint(cfg) { var b = state.fine && state.fine.bits, o = cfg; if (b) ["top", "sides", "ribs", "thread", "shoulders"].forEach(function (z) { if (b["seat." + z]) { if (o === cfg) o = Object.assign({}, cfg); o[z] = zoneLook("seat", z).hex; } }); return o; }
  /* every stripe its own mesh and its own color: joined-up triangles, front to back */
  function stripes(raw, ctx) {
    var L = []; raw.updateMatrixWorld(true); raw.traverse(function (o) { if (o.isMesh && !o.isInstancedMesh && o.visible && o.userData.zone === "ribs" && o.geometry.attributes.position && o.geometry.attributes.position.count) L.push(o); });
    L.forEach(function (o) {
      var g = o.geometry, p = g.attributes.position, ix = g.index, R = g.drawRange, n = Math.min(ix ? ix.count : p.count, R.count === Infinity ? 1e9 : R.start + R.count), id = new Map(), up = [], v = new THREE.Vector3(), T = [], i, k;
      function root(a) { while (up[a] !== a) a = up[a] = up[up[a]]; return a; } for (i = R.start || 0; i < n; i += 3) { var c = []; for (k = 0; k < 3; k++) { v.fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(o.matrixWorld); var key = Math.round(v.x * 4) + "," + Math.round(v.y * 4) + "," + Math.round(v.z * 4), q = id.get(key); if (q === undefined) { q = up.length; up.push(q); id.set(key, q); } c.push(q); } up[root(c[1])] = root(c[0]); up[root(c[2])] = root(c[0]); T.push(c[0]); }
      var S = {}, t = 0; cutWalk(function (x) { var r = root(T[t++]), s = S[r] || (S[r] = { x: 0, n: 0, r: r }); s.x += x; s.n++; }); function cutWalk(f) { for (var i = R.start || 0; i < n; i += 3) { v.set(0, 0, 0); var a = new THREE.Vector3(); for (var k = 0; k < 3; k++) v.add(a.fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(o.matrixWorld)); f(v.x / 3); } }
      var A = Object.keys(S).map(function (k) { var s = S[k]; s.x /= s.n; return s; }).sort(function (a, b) { return b.x - a.x; }), no = -1, last = 1e9; A.forEach(function (s) { if (last - s.x > 9) no++; last = Math.min(last, s.x); s.no = no; });
      var out = cutTris(o, function (x, y, z, i) { var c = T[i - (R.start || 0) / 3]; return c === undefined ? "x" : "ribs@" + S[root(c)].no; }); Object.keys(out).forEach(function (k) { if (k === "x") return out[k].dispose(); var m = new THREE.Mesh(out[k], ctx.mat(k, "vinyl")); m.name = "ribs"; m.userData.zone = "ribs"; m.userData.stripe = +k.split("@")[1]; m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); m.renderOrder = o.renderOrder; o.parent.add(m); }); o.visible = false; o.userData.hiddenRibs = true;
    });
  }
  function capTextures(g) { var max = LEVEL[level].tex; if (level) g.traverse(function (o) { if (o.isMesh) [].concat(o.material).forEach(function (m) { if (!m.userData.bike) eachTexture(m, function (t) { return smallTex(t, max); }); }); }); }
  function make(slot, r) {                     // one part, ready to add; tries this family only
    var ctx = ctxFor(slot, r, reads[slot]), fn = BikeParts.get(slot, r.family), raw, g;
    SEG = LEVEL[level].seg; var st = slot === "seat" ? stripeCfg() : null, useCfg = state.seatCfg; if (st) { if (useCfg) useCfg = Object.assign({}, useCfg, st); else { r = Object.assign({}, r, { params: Object.assign({}, r.params, st, r.params.seatCfg ? { seatCfg: Object.assign({}, r.params.seatCfg, st) } : null) }); } }
    try {
      return scoped(function () {
        if (slot === "seat" && W.SeatEngine && W.SeatEngine.buildSeatGroup && (useCfg || r.params.seatCfg || r.family === "seatEngine")) {
          try { raw = seatFromEngine(seatPaint(useCfg || r.params.seatCfg || r.params), ctx); } catch (e) { if (!fn) throw e; errors[slot] = "SeatEngine: " + e.message; }
        }
        if (!raw) { if (!fn) throw new Error(r.missing ? "unknown variant " + r.id : "no part family " + r.family); raw = fn(ctx, r.params); if (st && st.ribCount && W.SeatEngine && !hasRibs(raw)) { disposeGroup(raw); raw = seatFromEngine(seatPaint(Object.assign({}, zoneCfg(), st)), ctx); } }
        if (slot === "seat" && state.fine && state.fine.stripes) stripes(raw, ctx); g = finalise(raw, ctx, slot); capTextures(g); return g;
      });
    } finally { SEG = 1; }
  }
  function drop(slot, g, seat) {               // frees a part's geometry, own materials and textures
    root.remove(g); if (g.userData.disposeExtra) try { g.userData.disposeExtra(); } catch (e) {} if (seat) try { seat.userData.dispose(); } catch (e) {} disposeGroup(g);
  }
  function buildSlot(slot) {
    var t0 = performance.now(), r = chosen(slot), old = live[slot], g = null, seatOld = slot === "seat" ? seatLive : null; if (slot === "seat") seatLive = null; reads[slot] = {}; delete errors[slot];
    if (r.family !== "none") {
      try { g = make(slot, r); } catch (e) {
        errors[slot] = (r.family + ": " + (e && e.message || e)); if (W.console) console.warn("[bike] " + slot + " " + errors[slot]);
        var st = resolveVariant(slot, null, CAT);              // a part that fails is shown as the stock one
        if (st.family !== "none" && (st.family !== r.family || st.id !== r.id)) try { g = make(slot, st); g.userData.fallback = true; } catch (e1) { g = null; }
        if (!g) try { g = finalise(placeholder(slot), ctxFor(slot, { family: "placeholder", params: {} }), slot); g.userData.placeholder = true; } catch (e2) { g = null; }
      }
    }
    if (old) { drop(slot, old, seatOld); delete live[slot]; }
    if (g) { g.name = slot; g.userData.slot = slot; live[slot] = g; root.add(g); pose(slot); looks(slot); }
    buildMs += performance.now() - t0; geomDirty = true; if (inside && inside.slot === slot) inside.stale = true;
  }
  function shapeOf(t) { return (t || "").replace(/"#[0-9a-fA-F]{3,8}"/g, '""'); }   // the same seat apart from its colours
  function outdated(L, force, next) {           // slots whose part is not the chosen one, and those that were shaped to fit it
    var changed = {}, dirty = {};
    L.forEach(function (s) {
      if (!known(s)) return; var r = chosen(s), sg = r.id + "|" + r.family + "|" + JSON.stringify(r.params) + "|" + (BikeParts.get(s, r.family) ? 1 : 0) + (state.fine ? JSON.stringify(cutsOf(s)) : "null") + (s === "seat" ? !!state.seatCfg + "" + !!(W.SeatEngine && W.SeatEngine.buildSeatGroup) + JSON.stringify(stripeCfg()) + !!(state.fine && state.fine.stripes) : "");
      if (sigs[s] !== sg || force) { next[s] = sg; changed[s] = dirty[s] = 1; }
    });
    var frontMove = Object.keys(changed).some(function (s) { return FRONT_DRIVERS[s]; });
    L.forEach(function (s) {
      if (dirty[s] || !known(s)) return; var d = Object.keys(reads[s] || {}).concat((BikeParts.deps || {})[s] || [], (BikeParts.wheelDeps || {})[s] || []);
      if (d.some(function (x) { return changed[x]; }) || (frontMove && (FRONT.indexOf(s) >= 0 || s === "brakeHoses" || (SLOTS.indexOf(s) < 0 && steers(s, CAT))))) dirty[s] = 1;
    });
    return dirty;
  }
  function refresh(force) {
    if (readBike()) { force = force || !first; measure(); }
    var L = allSlots(), dirty = outdated(L, force, sigs);
    var sc = JSON.stringify(state.seatCfg), fs = state.fine ? JSON.stringify([state.fine, state.colors.frame]) : ""; if (state.fine && state.fine.bits) sc += JSON.stringify(["top", "sides", "ribs", "thread", "shoulders"].map(function (z) { return state.fine.bits["seat." + z] || 0; }));
    if (sc !== seatSig) { var shape = shapeOf(sc) === shapeOf(seatSig); seatSig = sc; if (state.seatCfg && !dirty.seat && known("seat")) { if (shape && seatLive && seatLive.userData.set) { try { seatLive.userData.set(seatPaint(Object.assign({}, state.seatCfg, stripeCfg()))); seatTone(seatLive); if (level) { thinAll(live.seat, LEVEL[level].tol, 0.001); capTextures(live.seat); } looks("seat"); setSelLayers(); geomDirty = true; } catch (e) { dirty.seat = 1; } } else dirty.seat = 1; } }
    queue = queue.concat(Object.keys(dirty).filter(function (s) { return queue.indexOf(s) < 0; }));
    L.forEach(function (s) { var c = JSON.stringify(state.colors[s] || null) + chosen(s).id + fs; if (colSig[s] !== c) { colSig[s] = c; bank.paint(s); looks(s); } });
    if (queue.length && !first && queue.length <= 6) flush(); else if (queue.length) { if (!first && shown) holding = performance.now() + 2500; pump(); }     // a whole build at once: the old picture stays until all of the new parts are on else if (first) done();
    applyVisible(); invalidate();
  }
  var pumping = false, total = 0, holding = 0, settleCbs = [];
  function pump() {
    if (pumping) return; pumping = true; total = queue.length; var mine = gen, done0 = 0;
    if (!shown) queue.sort(function (a, b) { function k(s) { var i = BIG.indexOf(s); return i < 0 ? 99 : i; } return k(a) - k(b); });
    (function step() {
      if (dead || mine !== gen || !pumping) return; if (hidden) { pumping = false; return; }          // goes on when the tab is back
      var t = performance.now(); while (queue.length && performance.now() - t < (shown ? 14 : 26)) { buildSlot(queue.shift()); done0++; }
      total = done0 + queue.length; if (opts.onProgress) opts.onProgress(done0, total); if (queue.length) report(done0 / total);
      if (!shown && queue.length && !queue.some(function (s) { return BIG.indexOf(s) >= 0; })) firstPicture();
      if (queue.length) setTimeout(step, shown ? 8 : 0); else { pumping = false; done(); }
    })();
  }
  function flush() { while (queue.length) buildSlot(queue.shift()); pumping = false; done(); }
  function firstPicture() { shown = true; applyVisible(); setSelLayers(); ride_(); if (lastDir && !touched) fit(true); geomDirty = true; invalidate(); }
  function done() {
    holding = 0; if (settleCbs.length) { var S0 = settleCbs; settleCbs = []; setTimeout(function () { S0.forEach(function (f) { f(viewer); }); }, 60); }
    if (inside && inside.stale) { if (!openInside(inside.slot, inside.a)) dropInside(); } if (level) trim(); applyVisible(); setSelLayers(); ride_(); oldBanks.forEach(function (b) { b.dispose(); }); oldBanks = [];
    if (first) { first = false; shown = true; if (lastDir && !touched) fit(true); readyRes(viewer); }
    geomDirty = true; voxSoon(); report(1); invalidate();
  }
  function trim() {                            // light: the whole bike stays under the level's triangle count
    var cap = LEVEL[level].cap, L = [], n = 0, s; for (s in live) n += countTris(live[s]); if (!cap || n <= cap) return;
    var k = cap / n * 0.97, tol = LEVEL[level].tol * 3.5, seen = new Map(); for (s in live) live[s].traverse(function (o) { if (o.isMesh && o.geometry.index && o.geometry.index.count > 180) thinMesh(o, tol, seen, Math.floor(o.geometry.index.count / 3 * k), 0.001); });
  }
  /* ---------- breakdown: one part opened up into its pieces (shapes come from BikeInside) ---------- */
  var inside = null, openTo = 0.7;
  function dropInside() { if (!inside) return; root.remove(inside.group); disposeGroup(inside.group); inside = null; geomDirty = true; }
  function openInside(slot, at) {
    var BI = W.BikeInside, r = chosen(slot), ctx = ctxFor(slot, r), raw = null; if (!BI || r.family === "none") return false; dropInside(); SEG = LEVEL[level].seg;
    try { raw = scoped(function () { return BI.has(slot, ctx) ? BI.build(slot, ctx) : null; }); } catch (e) { errors["inside " + slot] = e.message; if (W.console) console.warn("[bike] inside " + slot + ": " + e.message); }
    if (!raw || !raw.isObject3D) { SEG = 1; return false; }
    var G = new THREE.Group(), list = [], kids = raw.children.slice(), loose = new THREE.Group(); G.userData.slot = slot;
    raw.updateMatrixWorld(true); ctx.markers.forEach(function (m) { if (!m.parent) loose.add(m); }); if (loose.children.length) kids.push(loose);
    kids.forEach(function (k, i) {
      var p = k.userData.piece || {}, c = Object.assign(Object.create(ctx), { markers: [], fixed: true }), w = new THREE.Group(), g; w.add(k);
      try { g = finalise(w, c, slot); } catch (e) { errors["inside " + slot] = e.message; return; } capTextures(g); G.add(g);
      var b = objBox(g, new THREE.Box3()), d = V(p.dir || [0, 1, 0]); if (d.lengthSq() < 1e-9) d.set(0, 1, 0);
      if (k.userData.piece) { g.userData.piece = p.id; list.push({ id: p.id, name: p.name, does: p.does, order: p.order == null ? i : p.order, dir: d.normalize(), dist: +p.dist || 0, node: g, c: b.isEmpty() ? new THREE.Vector3() : b.getCenter(new THREE.Vector3()) }); }
    });
    SEG = 1; if (!list.length) { disposeGroup(G); return false; }
    list.sort(function (a, b) { return a.order - b.order; }); inside = { slot: slot, group: G, pieces: list, a: at, to: openTo, info: raw.userData.inside || null }; root.add(G); posePieces(); geomDirty = true; return true;
  }
  function posePieces() { inside.pieces.forEach(function (p) { p.node.position.copy(p.dir).multiplyScalar(p.dist * inside.a); }); geomDirty = true; }
  function partOf(s) { return s === "@inside" ? inside && inside.group : live[s]; }
  function looks(slot) {                       // x-ray state per slot
    var ghost = xr ? (sel ? slot !== sel : isShell(slot)) : false; bank.slot(slot).forEach(function (m) { setGhost(m, ghost ? 1 : 0); });
    if (live[slot]) live[slot].traverse(function (o) { if (!o.isMesh) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { if (!m.userData.bike) setGhost(m, ghost ? 1 : 0); }); o.castShadow = !(o.material.transparent && !ghost); });
  }
  function isShell(slot) { return !!XRAY_SHELL[slot] || (SLOTS.indexOf(slot) < 0 && systemOf(slot, CAT) === "body"); }
  function visible(slot) { if (inside) return false; return iso ? slot === iso : state.hidden.indexOf(slot) < 0; }
  function applyVisible() { for (var s in live) { var v = visible(s); if (live[s].visible !== v) { live[s].visible = v; geomDirty = true; if (!first) voxSoon(); } } }
  function pose(slot) {
    var g = live[slot]; if (!g) return; var e = explodeOf(slot, CAT), k = exp * dim.s, ax = headDir, a = steer * Math.PI / 180, ang = travel;
    g.children.forEach(function (c) { c.position.set(e[0] * k, e[1] * k, (e[2] + (e[3] || 0) * (c.userData.side || 0)) * k); });
    g.userData.pivots.forEach(function (p) { if (p.steer) p.node.quaternion.setFromAxisAngle(ax, a); else p.node.rotation.z = -ang * p.spin; });
    if (g.userData.bends && g.userData.bent !== a) { g.userData.bent = a; if (a || g.userData.wasBent) { g.userData.wasBent = true; g.userData.bends.forEach(function (F) { bend(F, V(GEO.points.headBottom), ax, a); }); } }
    if (g.userData.hooks.length && lastHook[slot] !== ang) { lastHook[slot] = ang; var S = GEO.sizes, t = (chosen("rearSprocket").params || {}).teeth || S.drivenTeeth, mm = ang * t * S.chainPitch / (2 * Math.PI); scoped(function () { g.userData.hooks.forEach(function (o) { try { o.userData.onSpin(mm, o); } catch (e) { errors[slot] = "onSpin: " + e.message; o.userData.onSpin = function () {}; } }); }); }
  }
  var lastHook = {};
  function poseAll(which) { for (var s in live) if (!which || which(live[s])) pose(s); lift.position.y = 0.46 * exp * dim.s; }

  /* ride height: both tyres touch y=0; an end without a tyre keeps the height it had */
  var ride = { f: 0, r: 0 };
  function ride_() {
    var G = GEO.points, R = null, fr = G.frontAxle, rr = G.rearAxle;
    try { if (BikeParts.wheelRadii) R = scoped(function () { return BikeParts.wheelRadii(function (id) { var c = chosen(id), none = c.family === "none"; return { id: c.id, family: c.family, params: c.params || {}, none: none }; }, GEO); }); } catch (e) { errors.rideHeight = e.message; }
    function on(s) { return chosen(s).family !== "none" && known(s) && R; }
    if (on("frontTire") && R.front > 50) ride.f = R.front; if (on("rearTire") && R.rear > 50) ride.r = R.rear;
    var f = ride.f || (ride.r ? ride.r + fr[1] - rr[1] : fr[1]), b = ride.r || rr[1], dx = fr[0] - rr[0], dy = fr[1] - rr[1];
    var th = Math.asin(Math.max(-0.3, Math.min(0.3, (f - b) / Math.hypot(dx, dy)))) - Math.atan2(dy, dx), ty = b - rr[0] * Math.sin(th) - rr[1] * Math.cos(th);
    if (Math.abs(th - root.rotation.z) > 1e-6 || Math.abs(ty / 1000 - root.position.y) > 1e-6) { root.rotation.z = th; root.position.y = ty / 1000; geomDirty = true; }
  }

  /* ---------- camera ---------- */
  var controls = THREE.OrbitControls ? new THREE.OrbitControls(camera, stage) : { target: new THREE.Vector3(0.5, 0.5, 0), update: function () { camera.lookAt(this.target); return false; }, dispose: function () {}, addEventListener: function () {} };
  controls.enableDamping = true; controls.dampingFactor = 0.085; controls.rotateSpeed = coarse ? 0.75 : 0.85; controls.zoomSpeed = 0.9; controls.panSpeed = 0.8; controls.screenSpacePanning = true;
  controls.minDistance = 0.22; controls.maxDistance = 14; controls.minPolarAngle = 0.03; controls.maxPolarAngle = 2.05; controls.target.set(0.5, 0.5, 0);
  camera.position.set(3, 1.5, 3); var tw = null, interacting = false;
  controls.addEventListener("start", function () { interacting = true; tw = null; if (turning) { turning = false; if (viewer.onSpinStop) viewer.onSpinStop(); } invalidate(); });
  controls.addEventListener("end", function () { interacting = false; touched = true; invalidate(); });
  controls.addEventListener("change", function () { invalidate(); });
  var VIEWS = { three: [0.80, 0.34, 0.72], hero: [0.72, 0.17, 0.80], heroLeft: [0.72, 0.17, -0.80], threeLeft: [0.80, 0.34, -0.72], threeRear: [-0.82, 0.36, 0.70], right: [0, 0.05, 1], left: [0, 0.05, -1], front: [1, 0.08, 0.001], rear: [-1, 0.10, 0.001], top: [0, 1, 0.032], low: [0.7, -0.10, 0.75], under: [0.25, -0.75, 0.6], cockpit: [-0.87, 0.49, 0] }, VSLOTS = { cockpit: ["handlebar", "grips", "display", "leverL", "leverR", "mirrors", "frontFender"] }, lastName = "three";
  VIEWS.side = VIEWS.right; VIEWS.back = VIEWS.rear; VIEWS["three-quarter"] = VIEWS.three; VIEWS.rider = VIEWS.cockpit; VSLOTS.rider = VSLOTS.cockpit;
  function bounds(slots) {
    var b = new THREE.Box3(); lift.updateMatrixWorld(true); (slots || (inside ? ["@inside"] : Object.keys(live))).forEach(function (s) { var g = partOf(s); if (g && g.visible && !g.userData.placeholder) objBox(g, b); });
    if (b.isEmpty()) b.set(new THREE.Vector3(dim.r - 0.25, 0, -0.35), new THREE.Vector3(dim.f + 0.24, 1.05 * dim.s, 0.35)); return b;
  }
  function samples(slots) {                     // a few dozen real points per mesh give a tight fit
    var L = [], v = new THREE.Vector3(), I = new THREE.Matrix4(); lift.updateMatrixWorld(true);
    (slots || (inside ? ["@inside"] : Object.keys(live))).forEach(function (s) {
      var part = partOf(s); if (!part || !part.visible || part.userData.placeholder) return;
      part.traverseVisible(function (o) {
        if (!o.isMesh || !o.geometry.attributes.position) return; var p = o.geometry.attributes.position, i, st;
        if (o.isInstancedMesh) { st = Math.max(1, o.count / 48 | 0); for (i = 0; i < o.count; i += st) { o.getMatrixAt(i, I); L.push(v.setFromMatrixPosition(I).applyMatrix4(o.matrixWorld).clone()); } if (o.count < 4) o.count && [0, p.count >> 1].forEach(function (k) { L.push(v.fromBufferAttribute(p, k).applyMatrix4(I).applyMatrix4(o.matrixWorld).clone()); }); }
        else { st = Math.max(1, p.count / 90 | 0); for (i = 0; i < p.count; i += st) L.push(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).clone()); }
      });
    });
    if (inside && !slots) inside.pieces.forEach(function (p) { var b = objBox(p.node, new THREE.Box3()); if (!b.isEmpty()) for (var i = 0; i < 8; i++) L.push(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); });
    if (!L.length) { var b = bounds(slots); L.push(b.min.clone(), b.max.clone()); } return L;
  }
  function frame(b, dir, pad, slots, avoid) {  // exact perspective fit: solves the four frustum planes. avoid: rectangles (shares of the picture) the bike must not lie under
    var c = b.getCenter(new THREE.Vector3()), f = V(dir).normalize(), up = Math.abs(f.y) > 0.99999 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), cf = c.dot(f);
    var r = new THREE.Vector3().crossVectors(up, f).normalize(), u = new THREE.Vector3().crossVectors(f, r), t0 = Math.tan(camera.fov * Math.PI / 360), ty = t0 / (pad || 1.13), tx = ty * camera.aspect;
    var Q = samples(slots).map(function (q) { return [q.dot(r), q.dot(u), q.dot(f)]; });
    function solve(l, t, rt, bt) {              // l t rt bt: shares of the half picture kept free on each side
      var A = [tx * (1 - rt), tx * (1 - l), ty * (1 - t), ty * (1 - bt)], M = [-1e9, -1e9, -1e9, -1e9]; Q.forEach(function (q) { M[0] = Math.max(M[0], q[0] + A[0] * q[2]); M[1] = Math.max(M[1], A[1] * q[2] - q[0]); M[2] = Math.max(M[2], q[1] + A[2] * q[2]); M[3] = Math.max(M[3], A[3] * q[2] - q[1]); });
      var pf = Math.max((M[0] + M[1]) / (A[0] + A[1]), (M[2] + M[3]) / (A[2] + A[3])); pf = Math.min(cf + 13.5, Math.max(cf + 0.32, pf));
      return { pf: pf, x: (M[0] - A[0] * pf - M[1] + A[1] * pf) / 2, y: (M[2] - A[2] * pf - M[3] + A[3] * pf) / 2 };
    }
    var best = solve(0, 0, 0, 0);
    if (avoid && avoid.length) {
      var P2 = Q.length > 900 ? Q.filter(function (q, i) { return i % Math.ceil(Q.length / 900) === 0; }) : Q, hits = function (s) {
        return P2.some(function (q) { var d = s.pf - q[2], x = 0.5 + (q[0] - s.x) / (d * t0 * camera.aspect) / 2, y = 0.5 - (q[1] - s.y) / (d * t0) / 2; return avoid.some(function (a) { return x > a[0] && x < a[2] && y > a[1] && y < a[3]; }); }); };
      if (hits(best)) {
        var E = [[0], [0], [0], [0]], add = function (k, v) { v = Math.max(0, v * 2); if (v > 0.01 && v < 0.75 && !E[k].some(function (e) { return Math.abs(e - v) < 0.03; })) E[k].push(v); }, pick = null;
        avoid.forEach(function (a) { if (a[0] < 0.5) add(0, a[2]); if (a[1] < 0.5) add(1, a[3]); if (a[2] > 0.5) add(2, 1 - a[0]); if (a[3] > 0.5) add(3, 1 - a[1]); }); [0.12, 0.25].forEach(function (v) { for (var k = 0; k < 4; k++) add(k, v / 2); });
        E.forEach(function (e) { e.sort(function (x, y) { return x - y; }); e.length = Math.min(e.length, 6); });
        E[0].forEach(function (l) { E[1].forEach(function (t) { E[2].forEach(function (rt) { E[3].forEach(function (bt) { if (l + rt > 1.2 || t + bt > 1.2) return; var most = Math.min(1, 1 - (l + rt) / 2, 1 - (t + bt) / 2); if (pick && (best.pf - cf) / most * 0.55 > pick.pf - cf) return; var s = solve(l, t, rt, bt); if ((!pick || s.pf < pick.pf) && !hits(s)) pick = s; }); }); }); });
        if (pick && (pick.pf - cf) < (best.pf - cf) * 1.75) best = pick;
      }
    }
    var p = f.clone().multiplyScalar(best.pf).addScaledVector(r, best.x).addScaledVector(u, best.y);
    return { p: p, t: p.clone().addScaledVector(f, cf - best.pf) };
  }
  function overlays() {                         // buttons and headings of the page that lie over the picture
    if (opts.avoid === false) return []; var S = stage.getBoundingClientRect(), L = [], D = document; if (S.width < 60 || S.height < 60) return L;
    D.querySelectorAll(typeof opts.avoid === "string" ? opts.avoid : "button,a,h1,h2,#hint,#tagName,[data-avoid]").forEach(function (e) {
      if (stage.contains(e) || e.closest("dialog,[role=dialog],[aria-hidden=true]")) return; var q = e.getBoundingClientRect(); if (q.width < 8 || q.height < 8 || q.right <= S.left || q.left >= S.right || q.bottom <= S.top || q.top >= S.bottom) return;
      var c = getComputedStyle(e); if (c.visibility === "hidden" || c.opacity === "0" || q.width * q.height > S.width * S.height * 0.2) return; var g = 8;
      L.push([(q.left - g - S.left) / S.width, (q.top - g - S.top) / S.height, (q.right + g - S.left) / S.width, (q.bottom + g - S.top) / S.height]);
    }); return L.slice(0, 24);
  }
  function go(to, instant) {
    if (instant || still) { tw = null; camera.position.copy(to.p); controls.target.copy(to.t); controls.update(); invalidate(); return; }
    var off = camera.position.clone().sub(controls.target), a = new THREE.Spherical().setFromVector3(off), b = new THREE.Spherical().setFromVector3(to.p.clone().sub(to.t)), dt = b.theta - a.theta;
    if (dt > Math.PI) b.theta -= 2 * Math.PI; if (dt < -Math.PI) b.theta += 2 * Math.PI;
    tw = { t0: performance.now(), d: 720, a: a, b: b, ta: controls.target.clone(), tb: to.t }; invalidate();
  }
  function shot() {                            // the named view, refitted to what is on screen now
    var av = overlays(); if (inside) return frame(bounds(), lastDir, 1.12, null, av); var L = VSLOTS[lastName] && !exp && !iso ? VSLOTS[lastName].filter(function (s) { return live[s] && live[s].visible; }) : null; if (L && !L.length) L = null;
    var f = frame(bounds(L), lastDir, L ? 1.12 : 0, L, av); if (VSLOTS[lastName]) f.p.z = f.t.z = 0; return f;
  }
  function fit(instant) { go(shot(), instant); }

  /* ---------- drawing ---------- */
  var dirty = true, raf = 0, geomDirty = true, lastT = 0, ema = 12, frames = 0, flash = 0, resized = true, lastMs = 0, moving = false, shadeSkip = 0;
  function invalidate() { dirty = true; if (!raf && !dead && !hidden && !ctxLost && !busy) raf = requestAnimationFrame(tick); }
  function size() {
    var w = Math.max(2, container.clientWidth), h = Math.max(2, container.clientHeight); renderer.setPixelRatio(curDpr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    var W2 = canvas.width, H2 = canvas.height; if (maskRT) maskRT.setSize(W2, H2); edgeMat.uniforms.px.value.set(2.6 * curDpr / W2, 2.6 * curDpr / H2); resized = false;
  }
  function draw(outline, all, keep) {               // shadows wait while parts still arrive, and on light every third frame of a movement is enough
    renderer.info.reset(); var wait = !all && ((first && shadeSkip < 0) || (level && moving && exp !== expTo | steer !== steerTo && ++shadeSkip % 3));
    setLight(); if (!liveKey || (!(room && room.sun) && (camera.position.z < 0 ? -1 : 1) !== key.userData.side && Math.abs(camera.position.z) > 0.15)) keyLight();
    if (geomDirty && !wait) { fine.baked = fine.fresh = false; groundMat.uniforms.m.value = 0; keyLight(); if (first) shadeSkip = -1; else shadeSkip = 0; geomDirty = false; ground.visible = exp < 0.35 && !inside && !iso; groundMat.uniforms.k.value = (room && !noRoom ? room.shade : 0.72) * Math.max(0, 1 - exp * 3); if (ground.visible) drawContact(); renderer.shadowMap.needsUpdate = true; setLight(); }
    if (!wait) mirror(); renderer.setRenderTarget(null); renderer.render(scene, camera); frames++;
    if (!keep) { fine.n = -1; fine.held = false; } if (outline) outlined();
  }
  function outlined() {
    if (sel && live[sel] && live[sel].visible) {
      if (!maskRT) maskRT = new THREE.WebGLRenderTarget(canvas.width, canvas.height);
      var g = ground.visible, rv = hideRoom(); ground.visible = false; scene.overrideMaterial = maskMat; camera.layers.set(1);
      renderer.setRenderTarget(maskRT); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null); camera.layers.set(0); scene.overrideMaterial = null; ground.visible = g; showRoom(rv);
      edgeMat.uniforms.t.value = maskRT.texture; quadMesh.material = edgeMat; renderer.autoClear = false; renderer.render(qScene, qCam); renderer.autoClear = true;
    }
  }
  function tick(now) {
    raf = 0; if (dead || hidden || ctxLost || busy) return; var dt = Math.max(0, Math.min(0.05, (now - lastT) / 1000 || 0.016)), more = false; var gap = now - lastT; lastT = now;
    if (tw) {
      var k = Math.max(0, Math.min(1, (performance.now() - tw.t0) / tw.d)), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, L = function (a, b) { return a + (b - a) * e; };
      controls.target.lerpVectors(tw.ta, tw.tb, e); camera.position.setFromSpherical(new THREE.Spherical(L(tw.a.radius, tw.b.radius), L(tw.a.phi, tw.b.phi), L(tw.a.theta, tw.b.theta))).add(controls.target); dirty = true; if (k >= 1) tw = null; more = true;
    }
    if (exp !== expTo) { exp = still || Math.abs(expTo - exp) < 0.004 ? expTo : exp + (expTo - exp) * Math.min(1, dt * 11); poseAll(); geomDirty = dirty = true; more = true; if (!touched && lastDir && !tw) { var f = shot(); camera.position.copy(f.p); controls.target.copy(f.t); } }
    if (steer !== steerTo) { steer = still || Math.abs(steerTo - steer) < 0.05 ? steerTo : steer + (steerTo - steer) * Math.min(1, dt * 14); poseAll(); geomDirty = dirty = true; more = true; }
    if (inside && inside.a !== inside.to) { inside.a = still || Math.abs(inside.to - inside.a) < 0.004 ? inside.to : inside.a + (inside.to - inside.a) * Math.min(1, dt * 11); posePieces(); dirty = more = true; if (!touched && !tw) { var fi = shot(); camera.position.copy(fi.p); controls.target.copy(fi.t); } }
    if (spinning) { travel += dt * 2.6; poseAll(function (g) { return g.userData.hooks.length || g.userData.pivots.length; }); dirty = more = true; }
    if (turning && !interacting) { var o = camera.position.clone().sub(controls.target); if (show && show.slow) { show.sway += dt; var sp = new THREE.Spherical().setFromVector3(o); sp.theta += dt * 0.16; if (!tw) sp.phi += Math.cos(show.sway * 0.23) * dt * 0.022; o.setFromSpherical(sp); } else o.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.32); camera.position.copy(controls.target).add(o); dirty = more = true; }
    if (flash > 0) { flash = Math.max(0, flash - dt * 2.2); glow(sel, flash); dirty = true; more = more || flash > 0; }
    var t = controls.target; t.set(Math.max(dim.r - 1.2, Math.min(dim.f + 1.15, t.x)), Math.max(-0.1, Math.min(2.3, t.y)), Math.max(-1, Math.min(1, t.z)));
    if (controls.update()) { dirty = true; more = true; }
    // slow machine: fewer pixels while moving, sharp again at rest; still slow at the lowest: a lighter level (auto only)
    var act = tw || interacting || spinning || turning || exp !== expTo;
    if (more || interacting) {
      if (moving && !queue.length) { ema = ema * 0.85 + Math.min(gap, 400) * 0.15; if (ema > 42 && frames > 8 && act) { var low = Math.max(0.7, DPR * 0.5); if (curDpr > low + 0.01) { curDpr = Math.max(low, curDpr * 0.75); resized = true; ema = 22; } else if (mode === "auto" && level < 2 && ema > 48) want = level + 1; } }
      moving = true;
    } else {
      moving = false; ema = Math.min(ema, 22);
      if (curDpr !== DPR || want > level) { clearTimeout(sharpT); sharpT = setTimeout(function () { if (dead || interacting || tw || spinning || turning) return; if (want > level && mode === "auto") { autoLevel = want; setLevel(want); } curDpr = DPR; resized = true; invalidate(); }, 180); }
    }
    if (resized) { size(); dirty = true; }
    if (dirty && shown && !(holding && performance.now() < holding)) { holding = 0; dirty = false; var t1 = performance.now(); draw(true); lastMs = performance.now() - t1; clearTimeout(fineT); if (!more && !queue.length && !first) fineT = setTimeout(fineGo, 160); }
    else if (fine.n >= 0 && !more) {
      if (fine.n > 1 && gap > 90 && ++fine.slow > 4) { fine.ok = false; fine.n = -1; invalidate(); return; }          // too heavy here: the plain picture stays
      if (fine.n < fine.N) fineStep(); else { fine.k = Math.min(1, fine.k + 0.1); fineShow(fine.k); if (fine.k >= 1) fine.n = -1; } if (fine.n >= 0) again();
    }
    if (more) invalidate(); else if (geomDirty && shown && !first) invalidate();
  }
  var fineT = 0;
  function again() { if (!raf && !dead && !hidden && !ctxLost) raf = requestAnimationFrame(tick); }
  function fineGo() { if (dead || hidden || ctxLost || dirty || raf || !fine.ok || fine.held || !LEVEL[level].fine || spinning || turning || tw || queue.length || first) return; lastT = performance.now(); fineStart(LEVEL[level].fine); again(); }
  function setLevel(n) {
    if (n === level) return; var down = level > 0 && n > level; level = n; applyLevel();
    if (down && !first) { var L = Object.keys(live); (function next() { if (dead || level !== n) return; var s = L.shift(); if (s) { if (live[s]) thinAll(live[s], LEVEL[n].tol, 0.001); setTimeout(next, 0); } else { trim(); geomDirty = true; invalidate(); } })(); return; }
    newBank(); refresh(true);
  }
  var sharpT = 0;
  function glow(slot, k) { if (slot) { var c = edgeMat.uniforms.c.value; bank.slot(slot).forEach(function (m) { m.userData.u.uGlow.value.setRGB(c.r * c.r * k * 0.7, c.g * c.g * k * 0.7, c.b * c.b * k * 0.7); }); } }
  function setSelLayers() { for (var s in live) live[s].traverse(function (o) { if (s === sel) o.layers.enable(1); else o.layers.disable(1); }); }

  /* ---------- picking ---------- */
  var ray = new THREE.Raycaster(), down = null, fingers = 0; ray.layers.set(0);
  function hitAt(x, y) {
    var first1 = null, near1 = 0, r = stage.getBoundingClientRect(), v = new THREE.Vector2(), L = [], s; for (s in live) if (live[s].visible) L.push(live[s]); if (inside) L.push(inside.group);
    lift.updateMatrixWorld(true); var R = [[0, 0]], q = coarse ? 9 : 5; for (var i = 0; i < 6; i++) R.push([Math.cos(i * 1.047) * q, Math.sin(i * 1.047) * q]);
    for (i = 0; i < R.length; i++) {
      v.set((x + R[i][0] - r.left) / r.width * 2 - 1, -((y + R[i][1] - r.top) / r.height) * 2 + 1); ray.setFromCamera(v, camera);
      var H = ray.intersectObjects(L, true), h = null;
      for (var j = 0; j < H.length && !h; j++) { var id = slotOf(H[j].object); if (xr && !iso && (sel ? id !== sel : isShell(id)) && j < H.length - 1) continue; h = { slot: id, zone: H[j].object.userData.zone || null, point: root.worldToLocal(H[j].point.clone()).toArray() }; if (h.zone) { h.zone = h.zone.split("@")[0]; h.bit = id + "." + h.zone; h.side = SOLO.test(id) || Math.abs(h.point[2]) < 5 ? null : h.point[2] > 0 ? "R" : "L"; h.bolt = !!H[j].object.material.userData.bolt || isBoltZone(CAT, id, h.zone); var me = H[j].object.material.userData.e, sn = me && id === "seat" ? /^ribs@(\d+)$/.exec(me.zone) : null; if (sn) h.stripe = +sn[1]; if (h.bolt && !inside) { var at1 = whereBolt(H[j]); if (at1) { h.one = oneId(id, h.zone, at1); h.oneAt = at1; } } } if (inside) h.piece = pieceOf(H[j].object); }
      if (h && !i) { first1 = h; if (h.bolt || !coarse || inside) return h; } else if (h && first1 && h.bolt && h.oneAt) { var d1 = Math.hypot(h.point[0] - first1.point[0], h.point[1] - first1.point[1], h.point[2] - first1.point[2]) + Math.hypot(h.point[0] - h.oneAt[0], h.point[1] - h.oneAt[1]) * .01; if (d1 < 40 && (!first1.near || d1 < near1)) { first1.near = h; near1 = d1; } } else if (h && !first1) return h;     // a finger is wider than a bolt: the hit says which bolt lies next to it
    }
    return first1;
  }
  /* the middle of the bolt under a hit, with the bike at rest: wheels, steering and the exploded view don't matter */
  function whereBolt(q) {
    var o = q.object, M = restMatrix(o, live[slotOf(o)]), v = new THREE.Vector3(), I = new THREE.Matrix4(), u = o.userData; if (!o.isMesh) return null;
    if (o.isInstancedMesh) { if (u.at && u.at[q.instanceId]) return u.at[q.instanceId].slice(); o.getMatrixAt(q.instanceId, I); return v.copy(middle(o.geometry)).applyMatrix4(I).applyMatrix4(M).toArray(); }
    if (q.faceIndex == null) return null; var B = boltsIn(o.geometry), b = B.list[B.of(q.faceIndex)]; return b ? v.fromArray(b.at).applyMatrix4(M).toArray() : null;
  }
  function oneId(slot, zone, at) {               // a bolt that already has its own paint keeps its name
    var b = (state.fine && state.fine.bits) || {}, K = Object.keys(b).filter(function (k) { return boltAt(k) && k.indexOf(slot + "." + zone + "@") === 0; }), i = nearest(K.map(boltAt), at, 6); return i >= 0 ? K[i] : slot + "." + zone + "@b" + at.map(function (n) { return Math.round(n) || 0; }).join("_");
  }
  /* every single bolt of a part, front to back: [{id, slot, zone, at, name, hex, finish, changed}] */
  function boltList(slot) {
    var L = [], g = live[slot], C = slotOfCat(CAT, slot), b = (state.fine && state.fine.bits) || {}; if (!g || !C) return L; g.traverse(function (o) {
      if (!o.isMesh || !o.userData.zone) return; var z = String(o.userData.zone).split("@")[0]; if (!(o.material.userData.bolt || isBoltZone(CAT, slot, z))) return; var M = restMatrix(o, g), v = new THREE.Vector3(), I = new THREE.Matrix4(), n = o.isInstancedMesh ? o.count : 0;
      function put(at) { if (nearest(L.filter(function (x) { return x.zone === z; }), at, 6) < 0) L.push({ zone: z, at: at }); }
      for (var i = 0; i < n; i++) { if (o.userData.at) put(o.userData.at[i].slice()); else { o.getMatrixAt(i, I); put(v.copy(middle(o.geometry)).applyMatrix4(I).applyMatrix4(M).toArray()); } } if (!n && !o.isInstancedMesh) boltsIn(o.geometry).list.forEach(function (x) { put(v.fromArray(x.at).applyMatrix4(M).toArray()); });
    });
    L.sort(function (a, c) { return c.at[0] - a.at[0] || c.at[1] - a.at[1]; }); var cnt = {}, seen1 = {}; L.forEach(function (x) { cnt[x.zone] = (cnt[x.zone] || 0) + 1; }); return L.map(function (x) { var i = seen1[x.zone] = (seen1[x.zone] || 0) + 1, zn = ((C.zones || []).filter(function (q) { return q.id === x.zone; })[0] || {}).name || "Bolts", id = slot + "." + x.zone + "@b" + x.at.map(function (n) { return Math.round(n) || 0; }).join("_"), own = Object.keys(b).filter(function (k) { var a = boltAt(k); return a && k.indexOf(slot + "." + x.zone + "@") === 0 && nearest([x.at], a, 6) === 0; })[0], q = zoneLook(slot, (own || id).slice(slot.length + 1), true) || {}; return { id: own || id, slot: slot, zone: x.zone, at: x.at, name: (C.name || slot) + ": " + zn.toLowerCase() + ", " + i + " of " + cnt[x.zone], hex: q.hex || "#808080", finish: q.finish || "raw", changed: !!own }; });
  }
  function pieceOf(o) { for (; o; o = o.parent) if (o.userData.piece) return typeof o.userData.piece === "string" ? o.userData.piece : o.userData.piece.id; return null; }
  function slotOf(o) { for (; o; o = o.parent) if (o.userData.slot) return o.userData.slot; return null; }
  function pd(e) { fingers++; down = fingers === 1 && e.button === 0 ? { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId } : null; }
  function pm(e) { if (down && e.pointerId === down.id && Math.hypot(e.clientX - down.x, e.clientY - down.y) > (e.pointerType === "mouse" ? 5 : 10)) down = null; }
  function pu(e) {
    fingers = Math.max(0, fingers - 1); var d = down; if (!d || d.id !== e.pointerId) return; down = null; if (performance.now() - d.t > 700) return;
    var h = hitAt(d.x, d.y); pickCbs.forEach(function (f) { f(h ? h.slot : null, h); });
  }
  function pc() { fingers = Math.max(0, fingers - 1); down = null; }
  stage.addEventListener("pointerdown", pd); W.addEventListener("pointermove", pm); W.addEventListener("pointerup", pu); W.addEventListener("pointercancel", pc);
  function kd(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; var o = camera.position.clone().sub(controls.target), s = new THREE.Spherical().setFromVector3(o), hit = true, a = 0.12;
    if (e.key === "ArrowLeft") s.theta -= a; else if (e.key === "ArrowRight") s.theta += a; else if (e.key === "ArrowUp") s.phi -= a; else if (e.key === "ArrowDown") s.phi += a;
    else if (e.key === "+" || e.key === "=") s.radius *= 0.88; else if (e.key === "-" || e.key === "_") s.radius /= 0.88; else if (e.key === "0" || e.key === "Home") { viewer.view("three"); e.preventDefault(); return; }
    else if (e.key === "Escape") { pickCbs.forEach(function (f) { f(null, null); }); return; } else hit = false;
    if (!hit) return; e.preventDefault(); tw = null; touched = true; s.phi = Math.max(controls.minPolarAngle || 0.03, Math.min(controls.maxPolarAngle || 2, s.phi)); s.radius = Math.max(0.22, Math.min(14, s.radius)); camera.position.setFromSpherical(s).add(controls.target); invalidate();
  }
  stage.addEventListener("keydown", kd);
  function noZoom(e) { e.preventDefault(); } function cancelled() { interacting = false; fingers = 0; down = null; invalidate(); }
  stage.addEventListener("gesturestart", noZoom); stage.addEventListener("touchcancel", cancelled);   // older iPhones zoom the whole page on a pinch
  /* the browser may take the graphics away (phone asleep, memory short). It gives them back, or we start a new canvas. */
  var losses = 0, reviveT = 0, tries = 0;
  function lost(e) { if (dead || e.target !== canvas) return; e.preventDefault(); ctxLost = true; losses++; if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null; } [envRT, rtA, rtB, maskRT, mirRT, vox.tex].forEach(function (r) { if (r) r.dispose(); }); dropRig(); dropFine(); cancelAnimationFrame(raf); raf = 0; if (W.console) console.warn("[bike] graphics context lost"); clearTimeout(reviveT); reviveT = setTimeout(revive, 1500); }
  function back(e) { if (dead || !ctxLost || (e && e.target !== canvas)) return; clearTimeout(reviveT); restored(); }
  function restored() {                         // geometry and textures upload again by themselves; what was drawn on the card is made anew
    ctxLost = false; tries = 0; envRT = paintRoom(renderer, room || ROOMS.studio, pics && room && room.n === 4 ? pics.sky : null); if (pics) for (var pk in pics) if (pics[pk]) pics[pk].needsUpdate = true; if (vox.tex) vox.tex.needsUpdate = true; scene.environment = envRT.texture;
    if (mode === "auto" && losses > 1 && level < 2) { autoLevel = want = level + 1; setLevel(want); }
    resized = true; geomDirty = true; lastT = performance.now(); if (queue.length) pump(); invalidate();
  }
  function revive() {
    if (dead || !ctxLost || hidden) return; var oldC = canvas, oldR = renderer;
    try { makeRenderer(); } catch (e) { canvas = oldC; renderer = oldR; if (++tries < 5) reviveT = setTimeout(revive, 1500 * tries); return; }
    try { oldR.dispose(); } catch (e) {} stage.replaceChild(canvas, oldC); viewer.canvas = canvas; viewer._.renderer = renderer; fineSet(); restored(); try { oldC.dispatchEvent(new Event("webglcontextrestored")); } catch (e) {}   // for a page that watches the old one
  }
  function onHide() {
    hidden = !!document.hidden; if (hidden) { cancelAnimationFrame(raf); raf = 0; interacting = false; fingers = 0; down = null; moving = false; fine.n = -1; return; }
    lastT = performance.now(); if (queue.length) pump(); if (ctxLost) { clearTimeout(reviveT); reviveT = setTimeout(revive, 900); } invalidate();
  }
  document.addEventListener("visibilitychange", onHide);
  function onSize() { resized = true; if (!touched && lastDir && shown) { size(); fit(true); } invalidate(); }
  var ro = W.ResizeObserver ? new ResizeObserver(onSize) : null; if (ro) ro.observe(container); else W.addEventListener("resize", onSize);
  function late() { clearTimeout(lateT); lateT = setTimeout(function () { if (!dead) refresh(); }, 30); } var lateT = 0; listeners.push(late);

  /* ---------- public ---------- */
  viewer.set = function (s) { state = clean(Object.assign({}, state, s)); refresh(); return viewer; };
  /* ---- fine control. All of it lives in state.fine: keep viewer.fine() with the build and hand it back in set(). ---- */
  viewer.fine = function () { return cleanFine(state.fine); };
  viewer.bits = function (target) {             // every piece with its own color, what it looks like now and whether it was changed
    var C = (CAT && CAT.slots) || {}, L = [], f = state.fine || {}, only = target === undefined ? null : bitsOf(CAT, target); Object.keys(C).forEach(function (s) {
      if (chosen(s).family === "none" || !live[s]) return; var drawn = {}, two = {}; live[s].traverse(function (o) { if (!o.isMesh || !o.userData.zone) return; var z = String(o.userData.zone).split("@")[0]; drawn[z] = 1; if (SOLO.test(s) || two[z] === 3) return; two[z] = (two[z] || 0) | sidesIn(o); });
      (C[s].zones || []).forEach(function (z) {
        var lip = z.id === "lip" && drawn.rim; if (!drawn[z.id] && !lip) return; [""].concat(two[z.id] === 3 ? ["@L", "@R"] : []).forEach(function (e) {
          var id = s + "." + z.id + e; if (only && only.indexOf(id) < 0 && !(e && only.indexOf(s + "." + z.id) >= 0)) return; var q = lip && !drawn.lip && !(f.bits && f.bits[id]) ? zoneLook(s, "rim") : zoneLook(s, z.id + e), g = Object.keys(GROUPS).filter(function (k) { return GROUPS[k][0].test(s) && GROUPS[k][1].test(z.id); });
          L.push({ id: id, slot: s, zone: z.id, side: e ? e.slice(1) : null, name: bitName(CAT, s, z, e ? e.slice(1) : null), bolts: isBoltZone(CAT, s, z.id), groups: g, hex: (q && q.hex) || "#808080", finish: (q && q.finish) || "gloss", changed: !!(f.bits && f.bits[id]) || !!(f.bolts && isBoltZone(CAT, s, z.id)) });
        });
      });
    }); return L;
  };
  function sidesIn(o) {                         // 1 left, 2 right, 3 both
    var r = 0, i, I = new THREE.Matrix4(), v = new THREE.Vector3(), u = o.userData; if (u.sides !== undefined) return u.sides; var M = restMatrix(o, live[slotOf(o)]), p = o.geometry.attributes.position; if (!p) return 0;
    if (o.isInstancedMesh) for (i = 0; i < o.count; i++) { o.getMatrixAt(i, I); v.setFromMatrixPosition(I).applyMatrix4(M); if (Math.abs(v.z) > 4) r |= v.z < 0 ? 1 : 2; } else for (i = 0; i < p.count; i += Math.max(1, p.count / 400 | 0)) { v.fromBufferAttribute(p, i).applyMatrix4(M); if (Math.abs(v.z) > 4) r |= v.z < 0 ? 1 : 2; } return (u.sides = r);
  }
  viewer.boltsOf = function (slot) { if (queue.length) flush(); return boltList(slot); };
  viewer.paint = function (target, paint) { var f = paintFine(state.fine, CAT, target, paint); state = clean(Object.assign({}, state, { fine: f })); refresh(); return viewer.fine(); };
  viewer.stripes = function (o) {               // no argument: what is on the seat now. An object changes only what it names; null takes your own stripes off again
    if (o === undefined) {
      var q = (state.fine && state.fine.stripes) || {}, c = stripeCfg(), r = chosen("seat"), p = Object.assign({}, r.params, r.params.seatCfg, state.seatCfg, c), n = p.ribType === "none" ? 0 : p.ribCount || 0, L = []; for (var i = 0; i < n; i++) { var z = zoneLook("seat", "ribs@" + i); L.push((z && z.hex) || "#808080"); }
      return { count: n, width: p.ribWidth || 5, spacing: p.ribSpacing || 50, start: p.ribStart || null, height: p.ribHeight || 5, type: p.ribType || "none", shape: p.ribShape || "straight", colors: L, matched: !!(q.color && q.color.match), max: STRIPE.count[1] };
    }
    var f = cleanFine(state.fine) || {}; if (o === null) delete f.stripes; else { var m = Object.assign({}, f.stripes); Object.keys(o).forEach(function (k) { if (o[k] === undefined) return; if (o[k] === null || (k === "colors" && !Array.isArray(o[k]))) delete m[k]; else m[k] = k === "color" ? paintArg(o[k]) : k === "colors" ? o[k].map(function (c) { return c && paintArg(c); }) : o[k]; }); if (o.color && !o.colors) delete m.colors; f.stripes = m; }
    state = clean(Object.assign({}, state, { fine: cleanFine(f) })); refresh(); return viewer.fine();
  };
  function paintArg(c) { return c === "match" || (c && c.match === true) ? { match: mainPaint(CAT) } : c; }
  viewer.matchColor = function (hex, o) {        // {finish, kind:"powder"|"vinyl"|"plastic"}; finish "any" tries them all
    o = o || {}; if (!isHex(hex)) return null; if (hex.length === 4) hex = toHex(rgbOf(hex)); var kind = o.kind, F = o.finish === "any" ? ["gloss", "satin", "matte", "metallic", "candy"] : [FINISH[o.finish] ? o.finish : "gloss"];
    return F.map(function (f) { return matchPaint(hex.toLowerCase(), f, kind); }).sort(function (a, b) { return a.off - b.off; })[0];
  };
  viewer.shownColor = function (paint, kind) { var c = cleanPaint(paint); return c ? shownPaint(c.match ? realPaint(c, "", "").hex : c.hex, c.finish || "gloss", kind) : null; };
  viewer.select = function (slot) { if (slot === sel) return viewer; glow(sel, 0); sel = slot && live[slot] ? slot : null; setSelLayers(); if (xr) allSlots().forEach(looks); flash = sel && !still ? 1 : 0; invalidate(); return viewer; };
  viewer.selected = function () { return sel; };
  viewer.onPick = function (cb) { pickCbs.push(cb); return function () { pickCbs = pickCbs.filter(function (f) { return f !== cb; }); }; };
  viewer.view = function (name, instant) { lastName = VIEWS[name] ? name : "three"; lastDir = VIEWS[lastName]; touched = false; if (resized) size(); if (shown) fit(instant); return viewer; };
  viewer.views = Object.keys(VIEWS);
  viewer.focus = function (slot, instant) {
    if (!live[slot] || !live[slot].visible) return viewer; if (resized) size(); var b = bounds([slot]), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), d = camera.position.clone().sub(controls.target).normalize();
    if (Math.abs(c.z) > 0.03 && c.z * d.z < 0) d.z *= -1; if (Math.abs(d.z) < 0.25) d.z = c.z < -0.03 ? -0.6 : 0.6; d.y = Math.max(0.12, Math.min(0.8, d.y)); var m = Math.max(0, 0.11 - Math.max(s.x, s.y, s.z) / 2); b.expandByScalar(m); touched = true; go(frame(b, d, 1.45, [slot]), instant); return viewer;
  };
  viewer.explode = function (v) { expTo = Math.max(0, Math.min(1, +v || 0)); invalidate(); return viewer; };
  viewer.xray = function (b) { xr = !!b; allSlots().forEach(looks); invalidate(); return viewer; };
  viewer.spin = function (b) { turning = !!b; lastT = performance.now(); invalidate(); return viewer; };
  viewer.isolate = function (slot) { iso = slot && live[slot] ? slot : null; applyVisible(); if (iso) viewer.focus(iso); invalidate(); return viewer; };
  viewer.breakdown = function (slot) {          // one part alone, opened up. true when it has pieces, false when only the outside can be shown
    if (!slot) { if (inside) { var back = inside.iso, cam = inside.cam; dropInside(); iso = back; applyVisible(); lastName = cam.name; lastDir = VIEWS[lastName]; touched = false; fit(); } else if (iso) viewer.isolate(null); invalidate(); return false; }
    if (!live[slot] && !known(slot)) return false; if (queue.length) flush(); var was = inside ? { iso: inside.iso, cam: inside.cam } : { iso: iso, cam: { name: lastName } };
    var side = live[slot] ? bounds([slot]).getCenter(new THREE.Vector3()).z < -0.03 ? -1 : 1 : 1; if (!openInside(slot, 0)) { dropInside(); iso = was.iso; applyVisible(); viewer.isolate(slot); return false; }
    glow(sel, 0); sel = null; inside.iso = was.iso; inside.cam = was.cam; applyVisible(); setSelLayers(); lastDir = [0.72, 0.42, 0.74 * side]; touched = false; if (resized) size(); var a = inside.a; inside.a = inside.to; posePieces(); var f = shot(); inside.a = a; posePieces(); go(f); invalidate(); return true;
  };
  viewer.breakdownInfo = function () { return inside ? inside.info : null; };          // {title, label, warning}: show label and warning with the view
  viewer.breakdownAmount = function (v) { openTo = Math.max(0, Math.min(1, +v || 0)); if (inside) { inside.to = openTo; invalidate(); } return viewer; };
  viewer.pieces = function () {                 // screen = CSS pixels from the picture's top left corner
    if (!inside) return []; var r = stage.getBoundingClientRect(); lift.updateMatrixWorld(true); camera.updateMatrixWorld();
    return inside.pieces.map(function (p) { var v = p.c.clone().addScaledVector(p.dir, p.dist * inside.a).applyMatrix4(root.matrixWorld).project(camera); return { id: p.id, name: p.name, does: p.does, order: p.order, screen: [Math.round((v.x + 1) / 2 * r.width), Math.round((1 - v.y) / 2 * r.height)], shown: v.z < 1 && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 }; });
  };
  viewer.steer = function (deg) { steerTo = Math.max(-42, Math.min(42, +deg || 0)); invalidate(); return viewer; };
  viewer.wheelSpin = function (b) { spinning = !!b; lastT = performance.now(); invalidate(); return viewer; };
  viewer.screenPoint = function (slot) { if (!live[slot]) return null; var p = bounds([slot]).getCenter(new THREE.Vector3()).project(camera), r = stage.getBoundingClientRect(); return { x: (p.x + 1) / 2 * r.width, y: (1 - p.y) / 2 * r.height, front: p.z < 1 }; };
  viewer.settled = function () { return new Promise(function (ok) { if (!queue.length && !first) requestAnimationFrame(function () { ok(viewer); }); else settleCbs.push(ok); }); };   // done when every chosen part is on the bike
  viewer.settle = function (o) { if (queue.length) { flush(); } if (first) done(); if (tw) { camera.position.setFromSpherical(tw.b).add(tw.tb); controls.target.copy(tw.tb); tw = null; } exp = expTo; steer = steerTo; flash = 0; glow(sel, 0); poseAll(); geomDirty = true; if (resized) size(); if (inside) { inside.a = inside.to; posePieces(); } controls.update(); if (vox.dirty) buildVox(); if (!(o && o.fine && fineNow())) draw(true, true); return viewer; };
  viewer.snapshot = function (w, h, o) {      // o.background "#fff" gives a JPEG; none gives a transparent PNG
    o = o || {}; if (queue.length) flush(); var most = LEVEL[level].shot; w = w || 1600; h = h || 1000; if (Math.max(w, h) > most) { var k0 = most / Math.max(w, h); w = Math.round(w * k0); h = Math.round(h * k0); } var asp = camera.aspect, fov = camera.fov, url;
    renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w / h; if (camera.aspect < asp) camera.fov = Math.atan(Math.tan(fov * Math.PI / 360) * asp / camera.aspect) * 360 / Math.PI; camera.updateProjectionMatrix();
    var sel0 = sel; glow(sel, 0); sel = null; noRoom = !o.room; geomDirty = true; if (vox.dirty) buildVox(); if (!((o.fine === undefined ? fine.ok : o.fine) && fineNow())) draw(false, true); sel = sel0; noRoom = false; geomDirty = true;
    if (o.background) { var c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d"); x.fillStyle = o.background; x.fillRect(0, 0, w, h); x.drawImage(canvas, 0, 0); url = c.toDataURL("image/jpeg", 0.92); } else url = canvas.toDataURL("image/png");
    camera.fov = fov; size(); draw(true); invalidate(); return url;
  };
  viewer.room = function (id) {                 // "studio" | "dark" | "garage" | "golden" | "none" (see-through); no argument: the one in use
    if (id === undefined) return room ? room.id : "none"; var R = id === "none" ? null : ROOMS[id] || ROOMS.studio; if (R === room || (R && room && R.id === room.id && room.waits)) return viewer; useRoom(R); if (picsOf && (!room || room.id !== picsOf)) dropPics(); roomWait = R && R.n === 4 ? fetchRoom(R.id) : Promise.resolve(false); return viewer;
  };
  /* true: the picture is see-through round the bike, but keeps the room's light, mirror picture and shadow on the ground, for a page with its own backdrop picture */
  viewer.seeThrough = function (on) { if (on === undefined) return clearView; clearView = !!on; geomDirty = true; fine.held = false; fine.n = -1; invalidate(); return viewer; };
  viewer.roomReady = function () { return roomWait.then(function () { return !room || !room.waits; }); };   // true once the rendered place is on show, false when its pictures could not load
  /* the bike alone: nothing selected, taken apart or hidden, a slow turn until it is touched. The page hides its own buttons. */
  function useRoom(R) {
    var old = room || ROOMS.studio, was = room; room = stand(R); if (((room || ROOMS.studio) !== old || !was) && !ctxLost) { var e = envRT; envRT = paintRoom(renderer, room || ROOMS.studio, pics && room && room.n === 4 ? pics.sky : null); scene.environment = envRT.texture; e.dispose(); }
    lightRoom(); liveKey = false; geomDirty = true; fine.held = false; fine.n = -1; invalidate();
  }
  var show = null;
  viewer.showroom = function (on, o) {
    if (on === undefined) return !!show; o = o || {}; if (!!on === !!show) return viewer;
    if (on) { show = { room: viewer.room(), exp: expTo, xr: xr, iso: iso, view: lastName, steer: steerTo, wheels: spinning, sway: 0 }; if (inside) viewer.breakdown(null); viewer.select(null); if (xr) viewer.xray(false); if (iso) { iso = null; applyVisible(); } viewer.explode(0); viewer.steer(o.steer == null ? 0 : o.steer); spinning = false; viewer.room(o.room || "dark"); mirWant = true; show.fill = 1.04; viewer.view(o.view || "hero"); turning = !still && o.turn !== false; show.slow = true; }
    else { var k = show; show = null; turning = false; mirWant = false; viewer.room(k.room); viewer.explode(k.exp); viewer.steer(k.steer); if (k.xr) viewer.xray(true); if (k.wheels) viewer.wheelSpin(true); viewer.view(k.view); if (k.iso) viewer.isolate(k.iso); }
    lastT = performance.now(); invalidate(); return viewer;
  };
  /* a clean picture as a file. o: {w, h (2560 at most), transparent, angle: a view name, degrees round the bike, or nothing for what is on screen,
     room, type "image/png"|"image/jpeg", quality}. The work is cut up so the page stays alive. */
  var photoT = 0, busy = false, asked = false, photoBack = null;
  viewer.photo = function (o) {
    o = o || {}; if (asked) return Promise.reject(new Error("A picture is already being made.")); if (ctxLost || dead) return Promise.reject(new Error("The 3D picture is not ready."));
    var most = Math.min(2560, renderer.capabilities.maxTextureSize || 2560), w = Math.round(o.w || 1920), h = Math.round(o.h || 1080), k0 = Math.min(1, most / Math.max(w, h)); w = Math.max(16, Math.round(w * k0)); h = Math.max(16, Math.round(h * k0)); asked = true; function free(x) { asked = false; return x; }
    return viewer.ready.then(function () { var id = o.room || viewer.room(), R = ROOMS[id]; if (!R || R.n !== 4 || picsOf === id) return; asked = true; if (id !== viewer.room()) { photoBack = viewer.room(); viewer.room(id); } return roomWait; }).then(function () { return new Promise(function (ok, no) {
      if (queue.length) flush(); viewer.settle(); var keep = { p: camera.position.clone(), t: controls.target.clone(), asp: camera.aspect, fov: camera.fov, sel: sel, room: photoBack || viewer.room(), mir: mirWant }; photoBack = null; busy = true; cancelAnimationFrame(raf); raf = 0; clearTimeout(fineT);
      function restore() { busy = false; noRoom = false; mirWant = keep.mir; sel = keep.sel; if (viewer.room() !== keep.room) viewer.room(keep.room); camera.fov = keep.fov; camera.position.copy(keep.p); controls.target.copy(keep.t); camera.lookAt(keep.t); dropFine(); geomDirty = true; if (dead || ctxLost) return; size(); setSelLayers(); draw(true, true); invalidate(); }
      function save() {
        var c = document.createElement("canvas"), x, type = o.type || (o.transparent ? "image/png" : "image/jpeg"); c.width = w; c.height = h; x = c.getContext("2d"); if (!o.transparent && !room) { x.fillStyle = o.background || "#e9e8e5"; x.fillRect(0, 0, w, h); } x.drawImage(canvas, 0, 0, w, h); restore();
        if (c.toBlob) c.toBlob(function (b) { b ? ok(b) : no(new Error("The picture could not be saved.")); }, type, o.quality || 0.93); else { var u = c.toDataURL(type, o.quality || 0.93).split(","), s = atob(u[1]), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); ok(new Blob([a], { type: type })); }
      }
      try {
        if (o.room && o.room !== viewer.room()) viewer.room(o.room); mirWant = true; noRoom = !!o.transparent; glow(sel, 0); sel = null; renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w / h;
        if (o.angle == null) { if (camera.aspect < keep.asp) camera.fov = Math.atan(Math.tan(keep.fov * Math.PI / 360) * keep.asp / camera.aspect) * 360 / Math.PI; camera.updateProjectionMatrix(); }
        else { camera.updateProjectionMatrix(); var a = +o.angle * Math.PI / 180, dir = typeof o.angle === "string" && VIEWS[o.angle] ? VIEWS[o.angle] : isFinite(a) ? [Math.sin(a), o.tilt == null ? 0.22 : Math.tan(o.tilt * Math.PI / 180), Math.cos(a)] : VIEWS.three, f = frame(bounds(), dir, o.pad || 1.14); camera.position.copy(f.p); controls.target.copy(f.t); camera.lookAt(f.t); }
        camera.updateMatrixWorld(); liveKey = false; geomDirty = true; draw(false, true);
        if (!fine.can || o.fine === false || (soft() && !o.fine)) return save();
        fineStart(Math.max(16, LEVEL[level].fine || 16));
      } catch (e) { restore(); return no(e); }
      (function step() {
        if (dead || ctxLost) { busy = false; noRoom = false; return no(new Error("The phone took the graphics back. Try again.")); }
        try { var t = performance.now(); while (fine.n < fine.N && performance.now() - t < 40) fineStep(); if (fine.n < fine.N) { photoT = setTimeout(step, 0); return; } fineShow(1); } catch (e) { restore(); return no(e); }
        save();
      })();
    }); }).then(free, function (e) { free(); if (photoBack) { viewer.room(photoBack); photoBack = null; } throw e; });
  };
  viewer.quality = function (q) {               // "auto" | "light" | "full"; no argument: what is in use
    if (q === undefined) return { setting: mode, level: level, active: level ? "light" : "full", dpr: DPR };
    mode = q === "light" || q === "full" ? q : "auto"; setLevel(want = mode === "full" ? 0 : mode === "light" ? 1 : autoLevel); invalidate(); return viewer;
  };
  viewer.progress = function (cb) { progCbs.push(cb); cb(prog); return function () { progCbs = progCbs.filter(function (f) { return f !== cb; }); }; };
  viewer.setBike = function (b) {               // {geo, catalog, state} -> promise, done when every part of the new bike is on
    b = b || {}; gen++; queue = []; pumping = false; clearTimeout(lateT); readyRes(viewer); glow(sel, 0); sel = iso = tw = null; exp = expTo = steer = steerTo = travel = flash = 0; spinning = xr = false; lift.position.y = root.position.y = root.rotation.z = 0;
    dropInside(); for (var s in live) { drop(s, live[s], s === "seat" ? seatLive : null); delete live[s]; } seatLive = null; if (renderer.renderLists) renderer.renderLists.dispose();
    sigs = {}; reads = {}; colSig = {}; errors = {}; lastHook = {}; ride = { f: 0, r: 0 }; seatSig = ""; buildMs = 0; shadeSkip = 0; first = true; shown = touched = false;
    bike = { geo: b.geo || null, catalog: b.catalog || null }; state = clean(b.state); viewer.ready = new Promise(function (r) { readyRes = r; }); var p = viewer.ready;
    if (vox.tex) { vox.tex.dispose(); vox.tex = null; } vox.dirty = true; newBank(); report(0); if (!ctxLost) { renderer.setRenderTarget(null); renderer.clear(); } readBike(); measure(); refresh(); return p;
  };
  viewer.thumb = function (w, h, o) {           // JPEG of this bike as it left the factory, whatever is on it now
    o = o || {}; if (queue.length) flush(); w = Math.min(1024, w || 480); h = Math.min(1024, h || 320); var mine = state, aside = {}, seat0 = seatLive, k = { exp: exp, steer: steer, sel: sel, iso: iso, xr: xr, p: camera.position.clone(), t: controls.target.clone(), asp: camera.aspect, errors: Object.assign({}, errors), reads: Object.assign({}, reads), ride: { f: ride.f, r: ride.r }, tw: tw };
    var in0 = inside, rm0 = viewer.room(); if (rm0 !== "studio" && rm0 !== "none") viewer.room("studio"); if (in0) { root.remove(in0.group); inside = null; } glow(sel, 0); state = clean({}); var D = outdated(allSlots(), false, {}), s, url; if (mine.seatCfg && known("seat")) D.seat = 1;
    sel = iso = null; exp = steer = 0; xr = false; if (D.seat) seatLive = null;
    try {
      for (s in D) { if (live[s]) { aside[s] = live[s]; root.remove(live[s]); delete live[s]; } buildSlot(s); }
      allSlots().forEach(function (x) { bank.paint(x); looks(x); }); poseAll(); applyVisible(); ride_(); lift.updateMatrixWorld(true);
      var kk = Math.min(2, 2048 / Math.max(w, h)), W2 = Math.round(w * kk), H2 = Math.round(h * kk), c = document.createElement("canvas"), x = c.getContext("2d"); c.width = w; c.height = h;
      renderer.setPixelRatio(1); renderer.setSize(W2, H2, false); camera.aspect = w / h; camera.updateProjectionMatrix(); var f = frame(bounds(), VIEWS[o.view] || VIEWS.three, 1.06); camera.position.copy(f.p); camera.lookAt(f.t); camera.updateMatrixWorld(); controls.target.copy(f.t); noRoom = true; geomDirty = true; buildVox(); if (!((o.fine === undefined ? fine.ok : o.fine) && fineNow())) draw(false, true);
      x.fillStyle = o.background || "#ffffff"; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = "high"; x.drawImage(canvas, 0, 0, w, h); url = c.toDataURL("image/jpeg", o.quality || 0.86);
    } finally {
      noRoom = false; vox.dirty = true; if (viewer.room() !== rm0) viewer.room(rm0);
      for (s in D) { if (live[s]) { drop(s, live[s], s === "seat" ? seatLive : null); delete live[s]; } if (aside[s]) { live[s] = aside[s]; root.add(aside[s]); } }
      state = mine; seatLive = seat0; exp = k.exp; steer = k.steer; sel = k.sel; iso = k.iso; xr = k.xr; errors = k.errors; reads = k.reads; ride = k.ride; allSlots().forEach(function (x) { bank.paint(x); looks(x); });
      if (in0) { inside = in0; root.add(in0.group); } poseAll(); applyVisible(); setSelLayers(); ride_(); camera.position.copy(k.p); controls.target.copy(k.t); size(); controls.update(); geomDirty = true; if (shown) { buildVox(); draw(true, true); } invalidate();
    }
    return url;
  };
  function memory() {                          // bytes on the graphics card, worked out from what is in use
    var G = new Set(), T = new Set(), g = 0, t = 0, big = 0; scene.traverse(function (o) { if (!o.isMesh) return; if (!G.has(o.geometry)) { G.add(o.geometry); for (var a in o.geometry.attributes) g += o.geometry.attributes[a].array.byteLength; if (o.geometry.index) g += o.geometry.index.array.byteLength; } if (o.isInstancedMesh) g += o.instanceMatrix.array.byteLength; [].concat(o.material).forEach(function (m) { eachTexture(m, function (x) { if (x !== envRT.texture && x !== rtA.texture) T.add(x); }); }); });
    T.forEach(function (x) { var im = x.image || {}, w = im.width || 0, h = im.height || 0; big = Math.max(big, w, h); t += w * h * 4 * (x.generateMipmaps ? 4 / 3 : 1); });
    var rt = function (r, b) { return r ? r.width * r.height * b : 0; }, own = rt(rtA, 8) + rt(rtB, 4) + rt(maskRT, 8) + rt(fine.a, 8) + rt(fine.b, 8) + rt(fine.g, 8) + rt(fine.gs, 4) + rt(key.shadow.map, 8) + rt(envRT, 4) + rt(mirRT, 11) + (vox.tex ? vox.tex.image.data.length * 1.15 : 0); return { geometry: g, textures: t, targets: own, largest: big, screen: canvas.width * canvas.height * 4 * 9 };
  }
  viewer.stats = function () {
    var tr = 0, per = {}, ph = []; for (var s in live) { per[s] = countTris(live[s]); tr += per[s]; if (live[s].userData.placeholder) ph.push(s); }
    return { triangles: tr, perSlot: per, built: Object.keys(live).length, pending: queue.length, placeholders: ph, errors: Object.assign({}, errors), missing: allSlots().filter(function (s) { return !known(s); }), drawCalls: renderer.info.render.calls, ride: { pitchDeg: Math.round(root.rotation.z * 1800 / Math.PI) / 10, dropMm: Math.round(root.position.y * 1000), front: ride.f, rear: ride.r }, programs: renderer.info.programs.length, geometries: renderer.info.memory.geometries, frames: frames, lastFrameMs: Math.round(lastMs * 10) / 10, textures: renderer.info.memory.textures, memory: memory(), voxMs: vox.ms, room: viewer.room(), quality: viewer.quality(), lost: losses, buildMs: Math.round(buildMs), dpr: curDpr };
  };
  viewer.dispose = function () { dropPics(); dropRig();
    dead = true; cancelAnimationFrame(raf); clearTimeout(sharpT); clearTimeout(lateT); if (ro) ro.disconnect(); else W.removeEventListener("resize", onSize); listeners.splice(listeners.indexOf(late), 1);
    W.removeEventListener("pointermove", pm); W.removeEventListener("pointerup", pu); W.removeEventListener("pointercancel", pc); document.removeEventListener("visibilitychange", onHide); clearTimeout(reviveT); controls.dispose(); dropInside(); for (var s in live) drop(s, live[s], s === "seat" ? seatLive : null); oldBanks.concat(bank).forEach(function (b) { b.dispose(); }); for (var bk in BOLT_CACHE) BOLT_CACHE[bk].dispose(); if (key.shadow.map) key.shadow.map.dispose();
    clearTimeout(fineT); clearTimeout(vox.t); clearTimeout(photoT); dropFine(); [rtA, rtB, maskRT, mirRT, vox.tex, wall.geometry, roomMat, sunPlane.geometry, sunMat, envRT, addMat, overMat, bakeMat, csMat, blurMat, groundMat, maskMat, edgeMat, ground.geometry, quadMesh.geometry].forEach(function (x) { if (x && x.dispose) x.dispose(); }); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} if (stage.parentNode) stage.parentNode.removeChild(stage);   // phones allow only a few contexts
  };
  viewer.canvas = canvas; viewer._ = { scene: scene, camera: camera, controls: controls, live: live, renderer: renderer, bank: bank };
  fineSet(); autoLevel = want = deviceLevel(renderer); mode = opts.quality === "light" || opts.quality === "full" ? opts.quality : "auto"; level = mode === "full" ? 0 : mode === "light" ? 1 : autoLevel;
  lightRoom(); readBike(); applyLevel(); measure(); newBank(); size(); viewer.view(opts.view || "three", true); refresh();
  return viewer;
}
function deadViewer(container, msg) {
  var d = document.createElement("div"); d.textContent = msg; d.setAttribute("role", "alert"); d.style.cssText = "display:grid;place-items:center;height:100%;padding:24px;text-align:center"; container.appendChild(d);
  var v = { failed: msg, views: [], ready: Promise.resolve() }; "set select onPick view focus explode xray spin isolate steer wheelSpin room showroom settle selected screenPoint quality progress breakdownAmount".split(" ").forEach(function (k) { v[k] = function () { return v; }; });
  v.selected = v.screenPoint = function () { return null; }; v.snapshot = v.thumb = function () { return ""; }; v.photo = function () { return Promise.reject(new Error(msg)); }; v.breakdown = function () { return false; }; v.pieces = function () { return []; }; v.breakdownInfo = function () { return null; }; v.setBike = function () { return Promise.resolve(v); }; v.seeThrough = function () { return v; }; v.fine = v.paint = v.stripes = v.matchColor = v.shownColor = function () { return null; }; v.bits = v.boltsOf = function () { return []; }; v.roomReady = function () { return Promise.resolve(false); }; v.settled = function () { return Promise.resolve(v); }; v.stats = function () { return { triangles: 0, errors: { webgl: msg }, placeholders: [], missing: [] }; }; v.dispose = function () { if (d.parentNode) d.parentNode.removeChild(d); }; return v;
}
W.BikeCore = { create: create, paints: PAINTS, chrome: CHROME, groups: Object.keys(GROUPS).map(function (k) { return { id: k, name: GROUPS[k][2] }; }), cleanFine: cleanFine, paintFine: paintFine, bitsOf: bitsOf, isBolt: isBoltZone,  rooms: Object.keys(ROOMS).map(function (k) { return { id: k, name: ROOMS[k].name }; }), slots: SLOTS, systems: SYS, finishes: Object.keys(FINISH).filter(function (f) { return f !== "anodized" && f !== "forged"; }), views: ["three", "hero", "heroLeft", "threeLeft", "threeRear", "right", "left", "front", "rear", "top", "low", "under", "cockpit"] };
})();
