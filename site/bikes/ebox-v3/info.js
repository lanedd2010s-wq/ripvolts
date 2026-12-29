/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-28.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["ebox-v3"]=window.BIKE_DATA["ebox-v3"]||{};
window.BIKE_DATA["ebox-v3"].info = {
 "year": [
  "V2"
 ],
 "volts": 72,
 "peakW": 6300,
 "topSpeedMph": {
  "value": 55,
  "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
  "note": "Ebox's figure for the 72RS. The 60R is listed at 53 mph."
 },
 "weightLb": 112,
 "seatIn": 25.6,
 "wheelbaseIn": 38.6,
 "gearing": {
  "front": 10,
  "rear": 70,
  "chain": "219H",
  "links": 120,
  "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": null,
   "ratio": null,
   "note": "Not published."
  },
  "note": ""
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
 "serviceNote": "Ebox links a manual from its page. No service times were on the pages we read.",
 "sources": [
  "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
  "https://ebikesupershop.com/products/emoto-stomp-ebox-v3-60-r",
  "https://www.gopowersports.com/ebox-v3-60r-electric-pit-bike/",
  "https://media.gritshift.com/?p=1524"
 ],
 "yearNote": "Two versions: 60R and 72RS. Same frame and size.",
 "voltsNote": "72RS: 72 V. 60R: 60 V."
};
