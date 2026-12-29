/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["rfn-ares"]=window.BIKE_DATA["rfn-ares"]||{};
window.BIKE_DATA["rfn-ares"].info = {
 "year": [
  "Rally Pro",
  "Rally DLX",
  "MK3 / MK4"
 ],
 "yearNote": "The main numbers are for the Rally Pro (2024). The MK3 and MK4 have a new swingarm.",
 "volts": 74,
 "peakW": 12500,
 "topSpeedMph": {
  "value": 46,
  "source": "https://www.360powersports.com/apollo-rfn-ares-rally-pro-electric-dirt-bike-74v-2480wh-lg-premium-21700-lithium-cells",
  "note": "The seller says 46 mph in one place and 65 km/h (40 mph) in another."
 },
 "weightLb": 149,
 "weightNote": "The same page also says 154 lb ready to ride.",
 "seatIn": 33.9,
 "wheelbaseIn": 52.4,
 "gearing": {
  "front": 13,
  "rear": 58,
  "chain": "420",
  "links": null,
  "source": "https://www.360powersports.com/apollo-rfn-ares-rally-pro-electric-dirt-bike-74v-2480wh-lg-premium-21700-lithium-cells",
  "confidence": "guess",
  "frontConfidence": "guess",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": null,
   "ratio": null,
   "note": "Not published."
  },
  "note": "The seller's page disagrees with itself: 13 and 58 teeth in one place, 11 and 58 in two others. So the front 13 is a guess. Count yours. Chain length is not published."
 },
 "tireOD": {
  "rear_mm": 637,
  "confidence": "calculated",
  "size": "90/100-18",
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
 "serviceNote": "No RFN service schedule was found.",
 "sources": [
  "https://www.360powersports.com/apollo-rfn-ares-rally-pro-electric-dirt-bike-74v-2480wh-lg-premium-21700-lithium-cells",
  "https://media.gritshift.com/?p=1524"
 ]
};
