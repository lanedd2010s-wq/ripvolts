/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-28.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["stark-varg-ex"]=window.BIKE_DATA["stark-varg-ex"]||{};
window.BIKE_DATA["stark-varg-ex"].info = {
 "year": [
  "Varg EX (2025 to 2026)"
 ],
 "volts": 360,
 "voltsNote": "Dangerous high voltage. Battery and motor work is for a Stark dealer.",
 "peakW": 59700,
 "peakNote": "80 hp. A 60 hp version makes 44,700 W.",
 "topSpeedMph": {
  "value": null,
  "source": "https://starkfuture.com/products/stark-varg-ex",
  "note": "Not published on the pages we read."
 },
 "weightLb": 264,
 "seatIn": 39.0,
 "wheelbaseIn": 58.6,
 "gearing": {
  "front": 12,
  "rear": 48,
  "chain": "520",
  "links": null,
  "source": "https://starkfuture.com/parts-and-accessories/spare-parts/varg/chain_sprockets/33_rear_sprocket",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "gears",
   "ratio": null,
   "note": "Gears inside the motor case. The ratio is not published on the pages we read."
  },
  "note": "Stark's store gives 12 and 48 as standard on the EX. The number of chain links is not published there."
 },
 "tireOD": {
  "rear_mm": 681,
  "confidence": "calculated",
  "size": "140/80-18",
  "note": ""
 },
 "service": [
  {
   "task": "General check",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "everyRide": true,
   "note": "Before every ride. From a guide by MotoSport, a parts shop, for the 2025 Varg EX. It is not Stark's own schedule, so check your manual first.",
   "source": "https://www.motosport.com/blog/hourly-service-intervals-for-2025-stark-varg-ex-dirt-bike",
   "forThisBike": true
  },
  {
   "task": "Check the chain, sprockets and drive parts",
   "everyHours": 5,
   "everyMiles": null,
   "everyMonths": null,
   "note": "From a guide by MotoSport, a parts shop, for the 2025 Varg EX. It is not Stark's own schedule, so check your manual first.",
   "source": "https://www.motosport.com/blog/hourly-service-intervals-for-2025-stark-varg-ex-dirt-bike",
   "forThisBike": true
  },
  {
   "task": "Check the brakes",
   "everyHours": 5,
   "everyMiles": null,
   "everyMonths": null,
   "note": "From a guide by MotoSport, a parts shop, for the 2025 Varg EX. It is not Stark's own schedule, so check your manual first.",
   "source": "https://www.motosport.com/blog/hourly-service-intervals-for-2025-stark-varg-ex-dirt-bike",
   "forThisBike": true
  },
  {
   "task": "Check the frame and suspension",
   "everyHours": 10,
   "everyMiles": null,
   "everyMonths": null,
   "note": "From a guide by MotoSport, a parts shop, for the 2025 Varg EX. It is not Stark's own schedule, so check your manual first.",
   "source": "https://www.motosport.com/blog/hourly-service-intervals-for-2025-stark-varg-ex-dirt-bike",
   "forThisBike": true
  },
  {
   "task": "Look over the battery, wiring and connectors",
   "everyHours": 10,
   "everyMiles": null,
   "everyMonths": null,
   "note": "Look only. High voltage work is for a Stark dealer. From a guide by MotoSport, a parts shop, for the 2025 Varg EX. It is not Stark's own schedule, so check your manual first.",
   "source": "https://www.motosport.com/blog/hourly-service-intervals-for-2025-stark-varg-ex-dirt-bike",
   "forThisBike": true
  },
  {
   "task": "Check the cooling system",
   "everyHours": 20,
   "everyMiles": null,
   "everyMonths": null,
   "note": "From a guide by MotoSport, a parts shop, for the 2025 Varg EX. It is not Stark's own schedule, so check your manual first.",
   "source": "https://www.motosport.com/blog/hourly-service-intervals-for-2025-stark-varg-ex-dirt-bike",
   "forThisBike": true
  }
 ],
 "serviceNote": "Stark's own schedule for the EX was not found on the pages we read.",
 "sources": [
  "https://starkfuture.com/products/stark-varg-ex",
  "https://www.cyclenews.com/2026/01/article/2025-stark-varg-ex-review/",
  "https://starkfuture.com/parts-and-accessories/spare-parts/varg/chain_sprockets/33_rear_sprocket",
  "https://www.motosport.com/blog/hourly-service-intervals-for-2025-stark-varg-ex-dirt-bike"
 ]
};
