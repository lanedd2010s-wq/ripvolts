/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["yozma-in10-pro"]=window.BIKE_DATA["yozma-in10-pro"]||{};
window.BIKE_DATA["yozma-in10-pro"].info = {
 "year": [],
 "yearNote": "Yozma does not name model years.",
 "volts": 60,
 "peakW": 5500,
 "topSpeedMph": {
  "value": 50,
  "source": "https://yozmasport.com/products/in-10-pro",
  "note": "Yozma's page gives 50 mph, but lists its fastest mode as about 47 mph."
 },
 "weightLb": 143,
 "seatIn": 30.7,
 "wheelbaseIn": 44.9,
 "gearing": {
  "front": null,
  "rear": 59,
  "chain": "420",
  "links": null,
  "source": "https://yozmasport.com/cdn/shop/files/DSC03024.jpg",
  "confidence": "photo",
  "frontConfidence": "unknown",
  "rearConfidence": "photo",
  "drive": "mid",
  "firstStage": {
   "type": null,
   "ratio": null,
   "note": "Not published."
  },
  "note": "Yozma does not publish tooth counts. 59 was counted in Yozma's photo, so count yours. Yozma's page gives two chain lengths: 124 links and 116 links."
 },
 "tireOD": {
  "rear_mm": 513,
  "confidence": "photo",
  "size": null,
  "note": "14 inch rear wheel. The tire size code is not published."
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
  "https://yozmasport.com/products/in-10-pro",
  "https://yozmasport.com/products/yozma-in10-pro-chains-for-dirt-bike",
  "https://media.gritshift.com/?p=1524"
 ]
};
