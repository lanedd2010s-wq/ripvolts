/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-28.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["eride-pro-s"]=window.BIKE_DATA["eride-pro-s"]||{};
window.BIKE_DATA["eride-pro-s"].info = {
 "year": [
  "2023 on"
 ],
 "yearNote": "This is the bike with 17 inch wheels. A 16 inch fat tire version is also sold.",
 "volts": 72,
 "peakW": 8000,
 "peakNote": "Most sellers say 8 kW. Older pages say 6 kW.",
 "topSpeedMph": {
  "value": 50,
  "source": "https://gritshift.com/products/e-ride-pro-s",
  "note": "Off-road mode, from sellers. City mode is limited to 20 mph."
 },
 "weightLb": 128,
 "seatIn": 32.7,
 "seatNote": "The manual says 830 mm. GritShift says 31.2 in.",
 "wheelbaseIn": 49.6,
 "gearing": {
  "front": null,
  "rear": 55,
  "chain": "420",
  "links": null,
  "source": "https://chargedcycleworks.com/products/17-oem-takeoff-for-e-ride-pro-s",
  "confidence": "published",
  "frontConfidence": "unknown",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "belt",
   "ratio": null,
   "note": "Belt first, then chain. The belt ratio is not published. It cancels out when you only change sprockets."
  },
  "note": "The rear count is from a seller of factory wheels for this bike. The front count and chain length are not published, so count yours."
 },
 "tireOD": {
  "rear_mm": 572,
  "confidence": "calculated",
  "size": "70/100-17",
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
 "serviceNote": "The Pro S and SS owner's manual has the maker's service list: https://cdn.shopify.com/s/files/1/0093/1672/8892/files/Manual-Final-SSS.pdf",
 "sources": [
  "https://cdn.shopify.com/s/files/1/0093/1672/8892/files/Manual-Final-SSS.pdf",
  "https://gritshift.com/products/e-ride-pro-s",
  "https://chargedcycleworks.com/products/17-oem-takeoff-for-e-ride-pro-s",
  "https://chargedcycleworks.com/products/e-ride-oem-55t-sprocket",
  "https://smartwheel.us/e-ride-pro-s-16-17-electric-dirt-bike/",
  "https://media.gritshift.com/?p=1524"
 ]
};
