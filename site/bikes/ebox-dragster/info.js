/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["ebox-dragster"]=window.BIKE_DATA["ebox-dragster"]||{};
window.BIKE_DATA["ebox-dragster"].info = {
 "year": [
  "V1",
  "Dragster 60"
 ],
 "yearNote": "The main numbers are for the V1.",
 "volts": 60,
 "peakW": 3600,
 "topSpeedMph": {
  "value": 34,
  "source": "https://beyondpev.com/products/ebox-dragster-electric-bike",
  "note": "Seller figure for the V1."
 },
 "weightLb": 114,
 "seatIn": 23,
 "wheelbaseIn": 34.7,
 "gearing": {
  "front": 11,
  "rear": 55,
  "chain": "219H",
  "links": null,
  "source": "https://beyondpev.com/products/ebox-dragster-electric-bike",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": null,
   "ratio": null,
   "note": "Not published."
  },
  "note": "V1: 11 and 55 teeth. Dragster 60: 10 and 55 teeth with a 108 link chain. The V1 chain length is not published."
 },
 "tireOD": {
  "rear_mm": 355,
  "confidence": "calculated",
  "size": "145/70-6",
  "note": ""
 },
 "byVersion": {
  "Dragster 60": {
   "volts": 60,
   "peakW": 3700,
   "topSpeedMph": {
    "value": 45,
    "source": "https://eboxelectric.co.uk/dragster-60-black.html",
    "note": "The maker's table says 45 mph. The text on the same page says up to 55 mph."
   },
   "weightLb": 94,
   "gearing": {
    "front": 10,
    "rear": 55,
    "chain": "219H",
    "links": 108,
    "source": "https://eboxelectric.co.uk/dragster-60-black.html",
    "confidence": "published",
    "note": "From the maker's page for the Dragster 60."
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
   "note": "General guide from GritShift, a parts shop. It was written for the Sur-Ron Light Bee, not this bike. This bike has no suspension, so skip that part.",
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
 "serviceNote": "Ebox links manuals from its page. No service times were on the pages we read.",
 "sources": [
  "https://beyondpev.com/products/ebox-dragster-electric-bike",
  "https://eboxelectric.co.uk/dragster-60-black.html",
  "https://media.gritshift.com/?p=1524"
 ]
};
