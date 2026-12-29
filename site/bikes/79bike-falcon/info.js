/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["79bike-falcon"]=window.BIKE_DATA["79bike-falcon"]||{};
window.BIKE_DATA["79bike-falcon"].info = {
 "year": [],
 "yearNote": "No model years were found.",
 "volts": 72,
 "peakW": 10000,
 "topSpeedMph": {
  "value": 56,
  "source": "https://beyondpev.com/products/79bike-falcon-pro",
  "note": "Two sellers say 56 mph for the off-road version."
 },
 "weightLb": 130,
 "seatIn": 32.7,
 "seatNote": "One seller says 33 in.",
 "wheelbaseIn": 49.6,
 "wheelbaseNote": "One seller says 49.2 in and one says 63 in. Our photo measurements fit 49.6 in.",
 "gearing": {
  "front": null,
  "rear": 46,
  "chain": "420",
  "links": 106,
  "source": "https://www.citygrounds.com/products/79bike-falcon-pro-electric-dirt-bike",
  "confidence": "guess",
  "frontConfidence": "unknown",
  "rearConfidence": "guess",
  "drive": "mid",
  "firstStage": {
   "type": "belt",
   "ratio": null,
   "note": "Belt first, then chain. The belt ratio is not published."
  },
  "note": "Tooth counts are not published. The rear 46 is a guess from its size in a photo, so count yours. The 420 chain with 106 links is from a seller page."
 },
 "tireOD": {
  "rear_mm": 623,
  "confidence": "calculated",
  "size": "70/100-19",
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
 "serviceNote": "No 79Bike service schedule was found.",
 "sources": [
  "https://beyondpev.com/products/79bike-falcon-pro",
  "https://www.wellbots.com/products/79bike-falcon-pro-electric-dirt-bike",
  "https://www.bikes4sale.com/details/79bike/falcon/falcon-pro/",
  "https://www.citygrounds.com/products/79bike-falcon-pro-electric-dirt-bike",
  "https://media.gritshift.com/?p=1524"
 ]
};
