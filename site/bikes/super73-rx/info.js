/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-28. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["super73-rx"]=window.BIKE_DATA["super73-rx"]||{};
window.BIKE_DATA["super73-rx"].info = {
 "year": [
  "R Brooklyn SE",
  "RX"
 ],
 "yearNote": "The R Brooklyn SE is the R-Series bike sold today. It uses the same frame as the older RX.",
 "volts": 48,
 "peakW": 2000,
 "peakNote": "From a dealer page for the RX. SUPER73 lists 750 W nominal for the R Brooklyn SE. A tester measured the RX at 1200 W peak.",
 "topSpeedMph": {
  "value": 20,
  "source": "https://www.locally.com/product/1299138/super73-rx",
  "note": "Class 2 mode on the RX. The same dealer page says 30+ mph in its off-road mode."
 },
 "weightLb": 83,
 "weightNote": "R Brooklyn SE. The RX weighs about 82 lb.",
 "seatIn": 32,
 "seatNote": "From the maker.",
 "wheelbaseIn": 47,
 "wheelbaseNote": "Measured from the maker's side photo. A tester measured 46 inches on a 2021 RX.",
 "gearing": {
  "front": 36,
  "rear": 16,
  "chain": null,
  "links": null,
  "source": "https://electricbikereview.com/?p=147448",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "hub",
  "firstStage": {
   "type": "none",
   "ratio": null,
   "note": "The motor is in the rear wheel."
  },
  "rearSpeeds": 1,
  "note": "Single speed: 36 teeth in front, 16 in back, from a test of the RX. The motor turns the wheel by itself, so sprockets change the pedals, not the motor speed."
 },
 "tireOD": {
  "rear_mm": 582,
  "confidence": "photo",
  "size": "20 x 5",
  "note": "4.5 inch wide in front."
 },
 "byVersion": {
  "RX": {
   "weightLb": 81.7,
   "wheelbaseIn": 46
  }
 },
 "service": [],
 "serviceNote": "No service schedule was found. A bike shop can service the pedals, chain and brakes.",
 "sources": [
  "https://super73.com/pages/compare-bikes",
  "https://electricbikereview.com/?p=147448",
  "https://www.locally.com/product/1299138/super73-rx"
 ]
};
