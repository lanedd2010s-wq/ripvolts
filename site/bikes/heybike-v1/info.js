/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-28.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["heybike-v1"]=window.BIKE_DATA["heybike-v1"]||{};
window.BIKE_DATA["heybike-v1"].info = {
 "year": [
  "V1",
  "Villain (same bike, older name)"
 ],
 "volts": 52,
 "peakW": 4160,
 "topSpeedMph": {
  "value": 45,
  "source": "https://sports.heybike.com/products/heybike-electric-dirt-bike",
  "note": "The maker says 45 mph. One tester measured 41."
 },
 "weightLb": 125,
 "seatIn": 29.5,
 "wheelbaseIn": 42.5,
 "gearing": {
  "front": null,
  "rear": 62,
  "chain": "420",
  "links": 114,
  "source": "https://sports.heybike.com/products/heybike-electric-dirt-bike",
  "confidence": "guess",
  "frontConfidence": "unknown",
  "rearConfidence": "guess",
  "drive": "mid",
  "firstStage": {
   "type": null,
   "ratio": null,
   "note": "Not published."
  },
  "note": "The chain is published: 420 with 114 links. Tooth counts are not. The rear 62 is a guess from its size in a photo, so count both of yours."
 },
 "tireOD": {
  "rear_mm": 457,
  "confidence": "approximate",
  "size": "12 x 3.0",
  "note": "It measures about 461 mm in the maker's picture."
 },
 "service": [
  {
   "task": "Check the chain tension often while it is new",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "note": "One tester had to tighten it twice in the first 100 miles.",
   "source": "https://techwriteredc.com/heybike-v1-villain-review/",
   "forThisBike": true
  },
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
 "serviceNote": "The maker's manual would not open as text for us, so check yours.",
 "sources": [
  "https://sports.heybike.com/products/heybike-electric-dirt-bike",
  "https://techwriteredc.com/heybike-v1-villain-review/",
  "https://electrek.co/2026/03/25/heybike-villain-review-4-2kw-pit-bike-hits-45mph-for-1400/"
 ]
};
