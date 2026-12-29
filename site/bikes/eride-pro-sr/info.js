/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["eride-pro-sr"]=window.BIKE_DATA["eride-pro-sr"]||{};
window.BIKE_DATA["eride-pro-sr"].info = {
 "year": [
  "19/18 wheels",
  "19/16 wheels, short seat",
  "19/16 wheels, long seat"
 ],
 "volts": 72,
 "peakW": 25000,
 "topSpeedMph": {
  "value": 70,
  "source": "https://beyondpev.com/products/e-ride-pro-sr",
  "note": "Seller figure for the 19/16 version."
 },
 "weightLb": 183,
 "weightNote": "For the 19/16 version.",
 "seatIn": 33.5,
 "seatNote": "The 19/16 seller page gives 32.7 in for both the short and the long seat. Other pages say about 33.5 in.",
 "wheelbaseIn": 49.6,
 "wheelbaseNote": "Two sellers say 1260 mm. One says 1280 mm.",
 "gearing": {
  "front": null,
  "rear": 58,
  "chain": "428",
  "links": 114,
  "source": "https://chargedcycleworks.com/products/e-ride-pro-oem-428-58t-sprocket-alu-cnc-with-5screws",
  "confidence": "published",
  "frontConfidence": "unknown",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "belt",
   "ratio": null,
   "note": "Belt first, then chain. The belt ratio is not published."
  },
  "note": "The front tooth count is not published. The SS 3.0 uses 14, so count yours."
 },
 "tireOD": {
  "rear_mm": 637,
  "confidence": "calculated",
  "size": "100/90-18",
  "note": ""
 },
 "byVersion": {
  "19/16 wheels, short seat": {
   "seatIn": 32.7,
   "tireOD": {
    "rear_mm": 586,
    "confidence": "calculated",
    "size": "90/100-16",
    "note": ""
   }
  },
  "19/16 wheels, long seat": {
   "seatIn": 32.7,
   "tireOD": {
    "rear_mm": 586,
    "confidence": "calculated",
    "size": "90/100-16",
    "note": ""
   }
  }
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
 "serviceNote": "E Ride Pro has an SR manual, but it would not open for us. The SS 3.0 manual checks the belt every 300 miles or 3 months, but that is for a different bike. Manuals: https://www.eridepro.com/pages/user-manual",
 "sources": [
  "https://beyondpev.com/products/e-ride-pro-sr",
  "https://chargedcycleworks.com/products/e-ride-pro-oem-428-58t-sprocket-alu-cnc-with-5screws",
  "https://www.eridepro.com/pages/user-manual",
  "https://media.gritshift.com/?p=1524"
 ]
};
