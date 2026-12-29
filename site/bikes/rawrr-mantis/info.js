/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["rawrr-mantis"]=window.BIKE_DATA["rawrr-mantis"]||{};
window.BIKE_DATA["rawrr-mantis"].info = {
 "year": [
  "Older: VIN 7UVRXLAB9SL002508 and before",
  "Newer: VIN 7UVRXLAD7SL000001 and after"
 ],
 "yearNote": "Rawrr splits parts by VIN, the number on the frame.",
 "volts": 72,
 "peakW": 6500,
 "topSpeedMph": {
  "value": 50,
  "source": "https://www.riderawrr.com/mantis-x",
  "note": ""
 },
 "weightLb": 139,
 "seatIn": 34,
 "seatNote": "Rawrr says 34 in. Four shops say 32 in.",
 "wheelbaseIn": 49.8,
 "gearing": {
  "front": 13,
  "rear": 51,
  "chain": "420",
  "links": null,
  "source": "https://www.riderawrr.com/product/rawrr-mantis-x-rear-wheel-sprocket-assembly",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "gearbox",
   "ratio": null,
   "note": "Gearbox first, then chain. The ratio is not published."
  },
  "note": "For older bikes. Newer bikes use a 428 chain and other sprockets. Chain length is not published."
 },
 "tireOD": {
  "rear_mm": 612,
  "confidence": "calculated",
  "size": "90/100-17",
  "note": "Size from two shops, not from Rawrr."
 },
 "byVersion": {
  "Newer: VIN 7UVRXLAD7SL000001 and after": {
   "gearing": {
    "front": null,
    "rear": null,
    "chain": "428",
    "source": "https://www.riderawrr.com/product/mantis-x-motor-sprocket-second-version",
    "confidence": "unknown",
    "frontConfidence": "unknown",
    "rearConfidence": "unknown",
    "note": "Tooth counts are not published for newer bikes."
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
 "serviceNote": "Rawrr links owner's manuals from its support page. We did not read them.",
 "sources": [
  "https://www.riderawrr.com/mantis-x",
  "https://www.riderawrr.com/product/rawrr-mantis-x-rear-wheel-sprocket-assembly",
  "https://www.riderawrr.com/product/mantis-x-motor-sprocket",
  "https://media.gritshift.com/?p=1524"
 ]
};
