/* The IN10 keeps its files at the top level (catalog.js, geometry.js). This hands them over in the shape every other bike uses.
   notes: model = what the parts list covers, volt = shown beside battery and motor parts, versions = shown on parts sold as V1, V2... */
window.BIKE_DATA = window.BIKE_DATA || {};
window.BIKE_DATA["yozma-in10"] = Object.assign(window.BIKE_DATA["yozma-in10"] || {}, {
  geo: window.BIKE_GEO,
  catalog: window.BIKE_CATALOG,
  notes: {
    model: "Parts are for the standard IN10, not the Pro.",
    volt: "Sources disagree on this bike's voltage: the shop says 48 V, the manual says 54 V. Read your battery label first.",
    versions: "Yozma sells some parts as V1, V2 or V3 without saying what changed. Match yours before you buy."
  }
});
