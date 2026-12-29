/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["ebox-v2"]=window.BIKE_DATA["ebox-v2"]||{};
window.BIKE_DATA["ebox-v2"].info = {
 "year": [
  "V2"
 ],
 "volts": 60,
 "peakW": 2000,
 "topSpeedMph": {
  "value": 32,
  "source": "https://eboxelectric.com/catalog/product/view/id/465/s/ebox-2-0-v2-electric-pit-bike/",
  "note": "The maker says 52 km/h."
 },
 "weightLb": 99,
 "weightNote": "The maker says 45 kg. One US shop says 42.5 kg (94 lb).",
 "seatIn": 26,
 "wheelbaseIn": 37.2,
 "gearing": {
  "front": 11,
  "rear": 70,
  "chain": "219H",
  "links": null,
  "source": "https://eboxelectric.com/catalog/product/view/id/465/s/ebox-2-0-v2-electric-pit-bike/",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": null,
   "ratio": null,
   "note": "Not published."
  },
  "note": "The maker says 11 and 70 teeth. One US shop says 10 and 70. Chain length is not published."
 },
 "tireOD": {
  "rear_mm": 457,
  "confidence": "approximate",
  "size": "12 x 3",
  "note": ""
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
 "serviceNote": "Ebox links a manual from its page. No service times were on the pages we read.",
 "sources": [
  "https://eboxelectric.com/catalog/product/view/id/465/s/ebox-2-0-v2-electric-pit-bike/",
  "https://revrides.com/products/ebox-v2-2-0-pit-bike-by-stomp-brand-new",
  "https://media.gritshift.com/?p=1524"
 ]
};
