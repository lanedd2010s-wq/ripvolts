/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["yozma-in10"]=window.BIKE_DATA["yozma-in10"]||{};
window.BIKE_DATA["yozma-in10"].info = {
 "year": [],
 "yearNote": "Yozma sells some parts as V1, V2 or V3 and does not say which years they match.",
 "volts": 48,
 "voltsNote": "The shop page says 48 V. The manual says 54 V. Read your battery label.",
 "peakW": 2600,
 "topSpeedMph": {
  "value": 40,
  "source": "https://prodirtbike.com/products/yozma-in-10-electric-dirt-bike",
  "note": "Seller figure: 28 to 40 mph depending on the riding mode."
 },
 "weightLb": 121,
 "seatIn": 28.3,
 "wheelbaseIn": 41.7,
 "gearing": {
  "front": 11,
  "rear": 60,
  "chain": "420",
  "links": 116,
  "source": "https://yozmasport.com/products/yozma-in-10-rear-sprocket",
  "confidence": "photo",
  "frontConfidence": "photo",
  "rearConfidence": "photo",
  "drive": "mid",
  "firstStage": {
   "type": null,
   "ratio": null,
   "note": "Not published."
  },
  "note": "60 is stamped on the sprocket in Yozma's own photo. The front 11 was counted in Yozma's photo of the V1 part. Other versions may differ, so count yours. Chain length is from the seller page."
 },
 "tireOD": {
  "rear_mm": 465,
  "confidence": "calculated",
  "size": "80/100-12",
  "note": "Yozma does not publish the size. Sellers list 80/100-12."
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
 "serviceNote": "Yozma's manual has a care section, but we could not read any service times from it.",
 "sources": [
  "https://cdn.shopify.com/s/files/1/0682/5646/5034/files/YOZMA_IN10_User_Manual_V2.pdf?v=1778057895",
  "https://prodirtbike.com/products/yozma-in-10-electric-dirt-bike",
  "https://yozmasport.com/products/yozma-in-10-rear-sprocket",
  "https://yozmasport.com/products/yozma-in-10-front-sprocket",
  "https://media.gritshift.com/?p=1524"
 ]
};
