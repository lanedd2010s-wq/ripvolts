/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-28. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["onyx-rcr-80v"]=window.BIKE_DATA["onyx-rcr-80v"]||{};
window.BIKE_DATA["onyx-rcr-80v"].info = {
 "year": [
  "RCR 80V"
 ],
 "yearNote": "The 72V RCR is an older bike. Some of its parts are different.",
 "volts": 80,
 "peakW": 18000,
 "peakNote": "Motorrad says 18 kW. New Atlas says 21 kW.",
 "topSpeedMph": {
  "value": 20,
  "source": "https://www.motorradonline.de/elektro/onyx-rcr-80v-e-moped-bis-zu-105-km-h-mit-pedalen/",
  "note": "As delivered: limited to 32 km/h (20 mph). Motorrad gives up to 105 km/h (65 mph) and New Atlas 75 mph for off-road settings. Check your local law before riding on the road."
 },
 "weightLb": 150,
 "weightNote": "About 150 lb, from the New Atlas test.",
 "seatIn": 33.9,
 "seatNote": "Measured in a picture. The older 72V RCR is listed at 33 in.",
 "wheelbaseIn": 45.7,
 "wheelbaseNote": "Not published. Measured in a picture, about 1 in either way.",
 "gearing": {
  "front": 38,
  "rear": 16,
  "chain": null,
  "links": null,
  "source": "https://www.motorradonline.de/elektro/onyx-rcr-80v-e-moped-bis-zu-105-km-h-mit-pedalen/",
  "confidence": "photo",
  "frontConfidence": "photo",
  "rearConfidence": "photo",
  "drive": "hub",
  "firstStage": {
   "type": "none",
   "ratio": null,
   "note": "The motor is in the rear wheel."
  },
  "rearSpeeds": 1,
  "note": "Teeth are sized from a picture. The motor is in the rear wheel, so sprockets change the pedals, not the motor speed."
 },
 "tireOD": {
  "rear_mm": 592,
  "confidence": "calculated",
  "size": "100/80-17",
  "note": ""
 },
 "byVersion": {},
 "service": [],
 "serviceNote": "No service schedule for the 80V was found.",
 "sources": [
  "https://www.motorradonline.de/elektro/onyx-rcr-80v-e-moped-bis-zu-105-km-h-mit-pedalen/",
  "https://newatlas.com/bicycles/onyx-rcr-80v-review/",
  "https://custom-ebike.com/pages/onyx-rcr-faq"
 ]
};
