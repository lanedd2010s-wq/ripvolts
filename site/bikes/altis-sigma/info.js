/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["altis-sigma"]=window.BIKE_DATA["altis-sigma"]||{};
window.BIKE_DATA["altis-sigma"].info = {
 "year": [
  "2027 MX (35 Ah)",
  "2027 MX Long Range (40 Ah)"
 ],
 "yearNote": "Altis's page lists 2027. Earlier Sigma bikes were sold too.",
 "volts": 98,
 "peakW": 25000,
 "topSpeedMph": {
  "value": 65,
  "source": "https://altispowersports.com/products/altis-sigma",
  "note": "The maker says up to 65 mph, depending on setup."
 },
 "weightLb": null,
 "weightNote": "Not published on the pages we read.",
 "seatIn": 35,
 "wheelbaseIn": 51.2,
 "gearing": {
  "front": 13,
  "rear": 44,
  "chain": "520H",
  "links": null,
  "source": "https://altispowersports.com/products/altis-sigma",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "gearbox",
   "ratio": null,
   "note": "The motor and gearbox are one unit. The ratio is not published."
  },
  "note": "A parts shop (Charged Cycle Works) says the stock front sprocket has 13 teeth. Altis only says 44-tooth sprocket, and we take that as the rear. Altis says 520H chain, but one shop sells a 428 chain for the Sigma. Check yours. Chain length is not published."
 },
 "tireOD": {
  "rear_mm": 586,
  "confidence": "calculated",
  "size": "90/100-16",
  "note": "The standard Sigma has an 18 inch rear wheel."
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
 "serviceNote": "Altis has a 78 page manual. We could not read its service pages.",
 "sources": [
  "https://altispowersports.com/products/altis-sigma",
  "https://chargedcycleworks.com/products/warp9-front-sprocket-altis-sigma",
  "https://revrides.com/products/altis-sigma-428-oem-and-did-chains",
  "https://manuals.plus/m/f43f7c4c085f5da26d62c256ad4f45b0f4a08b08b4065605d652b54d2166c60f",
  "https://media.gritshift.com/?p=1524"
 ]
};
