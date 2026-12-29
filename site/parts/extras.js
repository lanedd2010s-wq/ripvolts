/* Small add-ons that have no home in the other part files. Millimetres, +X forward, +Y up, +Z rider's right. Load after parts/body.js.
   footLock lever: a fixed bar the left toe hooks under, like a gear lever that does not move. The shops show the part but not how it mounts,
     so it is kept plain and is bolted to the front edge of the left peg's bracket. Reads ctx.geo.points.pegPivotL (or pegL).
     params: reach (mm ahead of the peg, 136), lift (mm above it, 58), out (mm outward from the peg pivot to the outer face of its bracket plus 3, 15), toe (length of the toe bar, 62), dia (12)
     zones: arm, toe, bolts */
(function () {
  'use strict';
  var BP = window.BikeParts;
  function num(a, b) { return typeof a === 'number' && isFinite(a) ? a : b; }
  BP.add('footLock', 'lever', function (ctx, p) {
    var g = ctx.group(), P = ctx.geo.points, a = P.pegPivotL || [P.pegL[0], P.pegL[1] - 20, P.pegL[2] * 0.68], s = a[2] < 0 ? -1 : 1;
    var d = num(p.dia, 12), reach = num(p.reach, 136), lift = num(p.lift, 58), z = a[2] + s * num(p.out, 15), toe = num(p.toe, 62);
    var x0 = a[0] + num(p.dx, 47.5), y0 = a[1] + num(p.dy, 0), x1 = a[0] + reach, y1 = a[1] + lift;
    /* foot plate with two bolts */
    g.add(ctx.box([53, 26, 6], { at: [x0, y0, z], r: 3, zone: 'arm', kind: 'alloy' }));
    [-21, 16].forEach(function (o) { g.add(ctx.bolt([x0 + o, y0, z + s * 3], [0, 0, s], 6, { head: 'button', zone: 'bolts' })); });
    /* arm, bent up and out, with the toe bar across its end */
    g.add(ctx.tube([[x0 + 4, y0, z + s * 7], [x0 + 34, y0 + 4, z + s * 9], [x1 - 22, y1 - 20, z + s * 12], [x1, y1, z + s * 14]], d, { spline: true, step: 8, zone: 'arm', kind: 'alloy' }));
    g.add(ctx.cyl([x1, y1, z + s * 6], [x1, y1, z + s * (25 + toe)], d, { zone: 'arm', kind: 'alloy' }));
    g.add(ctx.cyl([x1, y1, z + s * 24], [x1, y1, z + s * (20 + toe)], d + 9, { zone: 'toe', kind: 'rubber' }));
    [24, 20 + toe].forEach(function (o) { g.add(ctx.cyl([x1, y1, z + s * (o - 2)], [x1, y1, z + s * (o + 2)], d + 12, { zone: 'toe', kind: 'rubber' })); });
    return g;
  });
})();
