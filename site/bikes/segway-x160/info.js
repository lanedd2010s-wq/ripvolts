/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-28.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["segway-x160"]=window.BIKE_DATA["segway-x160"]||{};
window.BIKE_DATA["segway-x160"].info = {
 "year": [
  "All"
 ],
 "yearNote": "Discontinued. The Xaber 300 took its place.",
 "volts": 48,
 "peakW": 3000,
 "topSpeedMph": {
  "value": 31.1,
  "source": "https://www.segway.la/products/segway-dirt-ebike-x160",
  "note": "From the Los Angeles Segway shop."
 },
 "weightLb": 106,
 "seatIn": 29.9,
 "wheelbaseIn": 49.2,
 "gearing": {
  "front": null,
  "rear": 58,
  "chain": "420",
  "links": null,
  "source": "https://www.segway.la/products/segway-dirt-ebike-x160",
  "confidence": "guess",
  "frontConfidence": "unknown",
  "rearConfidence": "guess",
  "drive": "mid",
  "firstStage": {
   "type": "belt",
   "ratio": null,
   "note": "Belt first, then chain. The belt ratio is not published. It cancels out when you only change sprockets."
  },
  "note": "The rear count is worked out from the sprocket's size in the photo. Count yours before you buy. A 48 tooth one is also sold for this bike."
 },
 "tireOD": {
  "rear_mm": 572,
  "confidence": "calculated",
  "size": "70/100-17",
  "note": ""
 },
 "service": [],
 "serviceNote": "Segway made one manual for the X160 and X260. We could not open it, so ask a dealer for the service times.",
 "sources": [
  "https://www.segway.la/products/segway-dirt-ebike-x160",
  "https://www.motorradonline.de/elektro/segway-dirt-e-bike-x260-x160-offroad-elektro-bike-2020/",
  "https://www.aicmotorsports.com/collections/dirt-ebike-x260-160"
 ]
};
