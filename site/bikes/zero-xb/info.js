/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["zero-xb"]=window.BIKE_DATA["zero-xb"]||{};
window.BIKE_DATA["zero-xb"].info = {
 "year": [
  "2026"
 ],
 "volts": 74,
 "peakW": 7500,
 "topSpeedMph": {
  "value": 50,
  "source": "https://zeromotorcycles.com/model/zero-xb",
  "note": ""
 },
 "weightLb": 139,
 "seatIn": 32.7,
 "wheelbaseIn": 49,
 "wheelbaseNote": "From RevZilla's first ride. Zero's page does not list it.",
 "gearing": {
  "front": 14,
  "rear": 56,
  "chain": "420",
  "links": null,
  "source": "https://zeromotorcycles.com/model/zero-xb",
  "confidence": "guess",
  "frontConfidence": "guess",
  "rearConfidence": "photo",
  "drive": "mid",
  "firstStage": {
   "type": "belt",
   "ratio": 2.31,
   "note": "A worked-out number. GritShift's 13T and 30T chain kit says it keeps the stock ratio. Zero does not publish it."
  },
  "note": "Zero publishes the 420 chain, not the teeth. 56 rear teeth were counted from a picture. 14 front teeth is an estimate from the chain line. Count yours before you buy."
 },
 "tireOD": {
  "rear_mm": 618,
  "confidence": "photo",
  "size": null,
  "note": "19 in wheel. Zero does not publish the tire width, so this was measured on a picture."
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
 "serviceNote": "We did not find a Zero XB service schedule to read. Use the owner's manual from your dealer.",
 "sources": [
  "https://zeromotorcycles.com/model/zero-xb",
  "https://www.revzilla.com/common-tread/zero-xb-and-xe-first-ride-motorcycle-review",
  "https://gritshift.com/products/primary-chain-drive-conversion-kit-zero-xb",
  "https://media.gritshift.com/?p=1524"
 ]
};
