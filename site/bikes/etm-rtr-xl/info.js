/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-28.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["etm-rtr-xl"]=window.BIKE_DATA["etm-rtr-xl"]||{};
window.BIKE_DATA["etm-rtr-xl"].info = {
 "year": [
  "RTR XL (2026)"
 ],
 "volts": 72,
 "peakW": 16000,
 "topSpeedMph": {
  "value": 65,
  "source": "https://rideemoto.com/products/etm%E2%84%A2-rtr-xl",
  "note": "The seller says 65 mph. Another shop also gives 50 mph off road."
 },
 "weightLb": 145,
 "seatIn": 31.9,
 "wheelbaseIn": 46.5,
 "gearing": {
  "front": null,
  "rear": 69,
  "chain": "420",
  "links": null,
  "source": "https://tbelectricmoto.com/products/etm-rtr-xl-72v-16kw-electric-pit-bike-big-wheel",
  "confidence": "guess",
  "frontConfidence": "unknown",
  "rearConfidence": "guess",
  "drive": "mid",
  "firstStage": {
   "type": null,
   "ratio": null,
   "note": "Not published."
  },
  "note": "Tooth counts are not published. The rear 69 is a guess from its size in a photo, so count both of yours."
 },
 "tireOD": {
  "rear_mm": 536,
  "confidence": "calculated",
  "size": "90/100-14",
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
 "serviceNote": "No maker service schedule was found.",
 "sources": [
  "https://tbelectricmoto.com/products/etm-rtr-xl-72v-16kw-electric-pit-bike-big-wheel",
  "https://revrides.com/products/etm-rtr-xl-electro-co-electric-pit-bike-for-adults",
  "https://rideemoto.com/products/etm%E2%84%A2-rtr-xl",
  "https://media.gritshift.com/?p=4402"
 ]
};
