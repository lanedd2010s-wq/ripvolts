/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["tuttio-soleil-01"]=window.BIKE_DATA["tuttio-soleil-01"]||{};
window.BIKE_DATA["tuttio-soleil-01"].info = {
 "year": [
  "Soleil 01",
  "GB",
  "LO",
  "SE",
  "BF",
  "Pro",
  "GB Pro",
  "Plus"
 ],
 "yearNote": "Tuttio names versions, not years. The Plus has bigger wheels, so these numbers do not fit it.",
 "volts": 48,
 "voltsNote": "54.6 V when full.",
 "peakW": 3000,
 "peakNote": "Tuttio's page also shows 2000 W in one place.",
 "topSpeedMph": {
  "value": 40,
  "source": "https://tuttiosport.com/collections/electric-motorcycles/products/tuttio-soleil01-electric-bike",
  "note": "The maker says up to 40 mph."
 },
 "weightLb": null,
 "weightNote": "Not published for the plain Soleil 01. The SE is 105 lb.",
 "seatIn": 29.5,
 "wheelbaseIn": 40.9,
 "gearing": {
  "front": null,
  "rear": 59,
  "chain": "420",
  "links": 116,
  "source": "https://tuttiosport.com/products/tuttio-soleil01-se-electric-dirt-bike",
  "confidence": "photo",
  "frontConfidence": "unknown",
  "rearConfidence": "photo",
  "drive": "mid",
  "firstStage": {
   "type": null,
   "ratio": null,
   "note": "Not published."
  },
  "note": "Tuttio does not publish tooth counts. 59 was counted on a picture, so count yours. The chain is from the SE page."
 },
 "tireOD": {
  "rear_mm": 465,
  "confidence": "calculated",
  "size": "80/100-12",
  "note": ""
 },
 "byVersion": {
  "SE": {
   "weightLb": 105
  },
  "Plus": {
   "volts": null,
   "peakW": null,
   "topSpeedMph": {
    "value": null,
    "source": null,
    "note": "Not checked for the Plus."
   },
   "weightLb": null,
   "seatIn": null,
   "wheelbaseIn": null,
   "gearing": {
    "front": null,
    "rear": null,
    "chain": null,
    "links": null,
    "source": null,
    "confidence": "unknown",
    "frontConfidence": "unknown",
    "rearConfidence": "unknown",
    "note": "Not checked for the Plus. Count yours."
   },
   "tireOD": {
    "rear_mm": null,
    "confidence": "unknown",
    "size": null,
    "note": "The Plus has bigger wheels. Read the size on your tire."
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
 "serviceNote": "No Tuttio service schedule was found.",
 "sources": [
  "https://tuttiosport.com/collections/electric-motorcycles/products/tuttio-soleil01-electric-bike",
  "https://tuttiosport.com/products/tuttio-soleil01-se-electric-dirt-bike",
  "https://media.gritshift.com/?p=1524"
 ]
};
