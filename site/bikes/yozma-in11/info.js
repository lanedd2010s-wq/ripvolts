/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-28.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["yozma-in11"]=window.BIKE_DATA["yozma-in11"]||{};
window.BIKE_DATA["yozma-in11"].info = {
 "year": [],
 "yearNote": "Yozma does not name model years.",
 "volts": 52,
 "peakW": 4800,
 "topSpeedMph": {
  "value": 45,
  "source": "https://yozmasport.com/products/in-11",
  "note": "Yozma's figure for Race mode."
 },
 "weightLb": 134.5,
 "seatIn": 29.5,
 "wheelbaseIn": 43.3,
 "gearing": {
  "front": null,
  "rear": 55,
  "chain": "420",
  "links": 116,
  "source": "https://yozmasport.com/products/in-11",
  "confidence": "unknown",
  "frontConfidence": "unknown",
  "rearConfidence": "guess",
  "drive": "mid",
  "firstStage": {
   "type": null,
   "ratio": null,
   "note": "Not published."
  },
  "note": "Yozma does not publish tooth counts. 55 is sized from the chain circle in Yozma's side picture, so count yours. Yozma lists a 420 chain with 116 links."
 },
 "tireOD": {
  "rear_mm": 484,
  "confidence": "photo",
  "size": null,
  "note": "12 inch rear wheel. The tire size code is not published."
 },
 "service": [
  {
   "task": "Quick check: tires, axle bolts, handlebar, brakes, battery level, throttle, spokes, chain, suspension",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "everyRide": true,
   "note": "General guide from GritShift, a parts shop. It was written for the Sur-Ron Light Bee, not this bike.",
   "source": "https://media.gritshift.com/?p=1524",
   "forThisBike": false
  },
  {
   "task": "Clean and oil the chain",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "note": "General guide from GritShift: every few rides, or every ride on sand. Written for the Sur-Ron Light Bee, not this bike.",
   "source": "https://media.gritshift.com/?p=1524",
   "forThisBike": false
  }
 ],
 "serviceNote": "No Yozma service schedule for this bike was found.",
 "sources": [
  "https://yozmasport.com/products/in-11",
  "https://electrek.co/2026/10/23/yozma-in-11-review-the-og-mini-e-moto-gets-updates-galore/",
  "https://media.gritshift.com/?p=1524"
 ]
};
