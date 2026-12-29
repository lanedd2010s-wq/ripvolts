/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["talaria-xxx"]=window.BIKE_DATA["talaria-xxx"]||{};
window.BIKE_DATA["talaria-xxx"].info = {
 "year": [
  "XXX",
  "X3 Pro"
 ],
 "yearNote": "The main numbers are for the XXX.",
 "volts": 60,
 "peakW": 6500,
 "peakNote": "One seller page gives both 5500 W and 6500 W.",
 "topSpeedMph": {
  "value": 47,
  "source": "https://www.citygrounds.com/products/talaria-xxx-electric-bike",
  "note": "Seller figure (75 km/h). In Canada it is sold limited to 20 mph."
 },
 "weightLb": 130,
 "weightNote": "59 kg with the 40 Ah battery. The same page also says 110 lb with a smaller battery.",
 "seatIn": 31.9,
 "seatNote": "The same page also says 805 mm (31.7 in).",
 "wheelbaseIn": 48.6,
 "gearing": {
  "front": null,
  "rear": 48,
  "chain": "420",
  "links": null,
  "source": "https://www.citygrounds.com/products/talaria-xxx-electric-bike",
  "confidence": "published",
  "frontConfidence": "unknown",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "belt",
   "ratio": null,
   "note": "Belt first, then chain. The published total ratio is 6.85 with 48 rear teeth."
  },
  "totalRatio": 6.85,
  "note": "The front tooth count and chain length are not published. 420 comes from shops that sell chains for this bike."
 },
 "tireOD": {
  "rear_mm": 572,
  "confidence": "calculated",
  "size": "70/100-17",
  "note": "Size read on a photo. One seller lists 70/90-17 for the road version."
 },
 "byVersion": {
  "X3 Pro": {
   "topSpeedMph": {
    "value": null,
    "source": "https://ridethewind.ca/collections/talaria/products.json",
    "note": "Only the limited speed for Canada (20 mph) is published."
   },
   "weightLb": 125,
   "seatIn": 31.7,
   "wheelbaseIn": 49.4,
   "gearing": {
    "totalRatio": null,
    "rear": null,
    "rearConfidence": "unknown",
    "chain": null,
    "confidence": "unknown",
    "source": "https://ridethewind.ca/collections/talaria/products.json",
    "firstStage": {
     "type": "belt",
     "ratio": null,
     "note": "Belt first, then chain."
    },
    "note": "Tooth counts are not published for the X3 Pro."
   },
   "tireOD": {
    "rear_mm": 576,
    "confidence": "calculated",
    "size": "90/80-17",
    "note": ""
   }
  }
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
 "serviceNote": "No Talaria manual for this bike was found.",
 "sources": [
  "https://www.citygrounds.com/products/talaria-xxx-electric-bike",
  "https://ridethewind.ca/collections/talaria/products.json",
  "https://media.gritshift.com/?p=1524"
 ]
};
