/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["talaria-komodo"]=window.BIKE_DATA["talaria-komodo"]||{};
window.BIKE_DATA["talaria-komodo"].info = {
 "year": [
  "2025 on"
 ],
 "yearNote": "Released October 2025, says Talaria Canada.",
 "volts": 97.2,
 "voltsNote": "Also written as 96 V.",
 "peakW": 32000,
 "topSpeedMph": {
  "value": 65,
  "source": "https://electrek.co/2025/12/31/talaria-komodo-launched-as-new-65-mph-electric-dirt-bike/",
  "note": "Talaria's claim of 105 km/h, reported by Electrek. In Canada it is sold limited to 20 mph."
 },
 "weightLb": 216,
 "seatIn": 35.8,
 "wheelbaseIn": 54.3,
 "gearing": {
  "front": null,
  "rear": 50,
  "chain": "520",
  "links": null,
  "source": "https://talariacanada.com/talaria-komodo/",
  "confidence": "published",
  "frontConfidence": "unknown",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "gearbox",
   "ratio": null,
   "note": "Gearbox first, then chain. The ratio is not published."
  },
  "frontOptions": [
   14,
   15
  ],
  "rearOptions": [
   50,
   53
  ],
  "note": "Talaria Canada lists two setups: 14 or 15 teeth in front, 50 or 53 in back. Count yours. 50 is used here because it matches our photo."
 },
 "tireOD": {
  "rear_mm": 637,
  "confidence": "calculated",
  "size": "90/100-18",
  "note": "110/90-18 is also listed. That is about 655 mm."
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
  "https://talariacanada.com/talaria-komodo/",
  "https://ridethewind.ca/collections/talaria/products.json",
  "https://electrek.co/2025/12/31/talaria-komodo-launched-as-new-65-mph-electric-dirt-bike/",
  "https://media.gritshift.com/?p=1524"
 ]
};
