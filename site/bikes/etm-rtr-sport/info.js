/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["etm-rtr-sport"]=window.BIKE_DATA["etm-rtr-sport"]||{};
window.BIKE_DATA["etm-rtr-sport"].info = {
 "year": [
  "RTR Sport (2026)"
 ],
 "volts": 72,
 "peakW": 8000,
 "topSpeedMph": {
  "value": 55,
  "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/",
  "note": "The seller says 55+ mph."
 },
 "weightLb": 130,
 "seatIn": 29.9,
 "wheelbaseIn": 44.5,
 "gearing": {
  "front": 8,
  "rear": 51,
  "chain": "420",
  "links": null,
  "source": "https://electroandcompany.com/collections/etm-rtr-drive/products/sprocket-8t-420-rtr-sport",
  "confidence": "guess",
  "frontConfidence": "published",
  "rearConfidence": "guess",
  "drive": "mid",
  "firstStage": {
   "type": null,
   "ratio": null,
   "note": "Not published."
  },
  "note": "The 8 is the maker's part for the RTR Sport. The rear 51 is a guess from its size in a photo, so count yours. Chain length is not published."
 },
 "tireOD": {
  "rear_mm": 465,
  "confidence": "calculated",
  "size": "80/100-12",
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
  "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/",
  "https://electroandcompany.com/collections/etm-rtr-drive/products/sprocket-8t-420-rtr-sport",
  "https://media.gritshift.com/?p=1524"
 ]
};
