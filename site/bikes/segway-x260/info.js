/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-28.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["segway-x260"]=window.BIKE_DATA["segway-x260"]||{};
window.BIKE_DATA["segway-x260"].info = {
 "year": [
  "All"
 ],
 "yearNote": "Discontinued. The Xaber 300 took its place.",
 "volts": 60,
 "peakW": 5000,
 "topSpeedMph": {
  "value": 46.6,
  "source": "https://www.segway.la/products/segway-dirt-ebike-x260",
  "note": "From the Los Angeles Segway shop."
 },
 "weightLb": 121,
 "weightNote": "121.3 lb with the battery, 97 lb without it.",
 "seatIn": 31.9,
 "wheelbaseIn": 49.8,
 "gearing": {
  "front": null,
  "rear": 48,
  "chain": "420",
  "links": null,
  "source": "https://www.aicmotorsports.com/collections/dirt-ebike-x260-160/products/ca-00-0004-48",
  "confidence": "published",
  "frontConfidence": "unknown",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "belt",
   "ratio": null,
   "note": "Belt first, then chain. The belt ratio is not published. It cancels out when you only change sprockets."
  },
  "note": "A shop sells the 48 tooth sprocket for this bike, and it matches the size in the photo. GritShift lists 420 sprockets for it. The front count and chain length are not published, so count yours."
 },
 "tireOD": {
  "rear_mm": 618,
  "confidence": "photo",
  "size": null,
  "note": "The front wheel is published as 19 inch. The rear one looks the same size in the photo."
 },
 "service": [],
 "serviceNote": "Segway made one manual for the X160 and X260. We could not open it, so ask a dealer for the service times.",
 "sources": [
  "https://www.segway.la/products/segway-dirt-ebike-x260",
  "https://www.motorradonline.de/elektro/segway-dirt-e-bike-x260-x160-offroad-elektro-bike-2020/",
  "https://www.aicmotorsports.com/collections/dirt-ebike-x260-160",
  "https://gritshift.com/collections/segway-x260-parts-accessories/products/heavy-hitter-420-sprocket"
 ]
};
