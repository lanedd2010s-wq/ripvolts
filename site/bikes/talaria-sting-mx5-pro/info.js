/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-28.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["talaria-sting-mx5-pro"]=window.BIKE_DATA["talaria-sting-mx5-pro"]||{};
window.BIKE_DATA["talaria-sting-mx5-pro"].info = {
 "year": [
  "2024 on"
 ],
 "yearNote": "Shown in August 2024. Shops also call it the Sting Pro or the Sting R MX5 Pro.",
 "volts": 72,
 "peakW": 13400,
 "topSpeedMph": {
  "value": 59,
  "source": "https://smartwheel.us/talaria-sting-mx5-pro-electric-dirt-bike-black/",
  "note": "About 95 km/h off-road, from a seller. It leaves the factory limited to 20 mph."
 },
 "weightLb": 165,
 "weightNote": "Talaria Canada says 74 kg. One seller says 76 kg.",
 "seatIn": 33.1,
 "wheelbaseIn": 49.2,
 "gearing": {
  "front": 13,
  "rear": 48,
  "chain": "428",
  "links": 108,
  "source": "https://talariacanada.com/talaria-sting-mx5-pro/",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "gearbox",
   "ratio": null,
   "note": "Gearbox first, then chain. The gearbox ratio is not published. It cancels out when you only change sprockets."
  },
  "note": "Rear teeth and chain are from Talaria Canada. The front count is from Warp 9, which calls 13 the factory size."
 },
 "tireOD": {
  "rear_mm": 643,
  "confidence": "calculated",
  "size": "80/100-19",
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
 "serviceNote": "No MX5 manual was found. Ask a dealer when to change the gearbox oil.",
 "sources": [
  "https://talariacanada.com/talaria-sting-mx5-pro/",
  "https://smartwheel.us/talaria-sting-mx5-pro-electric-dirt-bike-black/",
  "https://www.wellbots.com/products/talaria-mx5-pro-electric-dirt-bike",
  "https://warp9racing.com/products/talaria-mx5-front-sprocket",
  "https://media.gritshift.com/?p=1524"
 ]
};
