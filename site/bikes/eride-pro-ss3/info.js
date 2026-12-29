/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["eride-pro-ss3"]=window.BIKE_DATA["eride-pro-ss3"]||{};
window.BIKE_DATA["eride-pro-ss3"].info = {
 "year": [
  "SS 3.0"
 ],
 "yearNote": "One seller calls it a 2025 bike. The older SS 2.0 is a different version with 55 rear teeth and a 72 V 40 Ah battery.",
 "volts": 72,
 "peakW": 16000,
 "peakNote": "Sellers say 16 kW. The owner's manual says 15.8 kW.",
 "topSpeedMph": {
  "value": 62,
  "source": "https://cdn.shopify.com/s/files/1/0781/7524/0406/files/SS-3.0-OWNERS-MANUAL-FINAL.pdf?v=1768450358",
  "note": "From the owner's manual. A seller says the same."
 },
 "weightLb": 167,
 "seatIn": 32.7,
 "seatNote": "The manual says 32.7 in. The support page says about 33 in.",
 "wheelbaseIn": 49.6,
 "gearing": {
  "front": 14,
  "rear": 58,
  "chain": "428",
  "links": 114,
  "source": "https://revrides.com/products/e-ride-pro-ss-3-0-electric-dirt-bike",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "belt",
   "ratio": null,
   "note": "Belt first, then chain. The belt ratio is not published. It cancels out when you only change sprockets."
  },
  "note": "Tooth counts and chain length are from a seller page, not the manual."
 },
 "tireOD": {
  "rear_mm": 610,
  "confidence": "approximate",
  "size": "3.0-18",
  "note": ""
 },
 "service": [
  {
   "task": "Check the drive belt tension",
   "everyHours": null,
   "everyMiles": 300,
   "everyMonths": 3,
   "note": "From E Ride Pro's SS 3.0 owner's manual. Every 300 miles or 3 months. It should not move more than 1/8 inch halfway between the pulleys.",
   "source": "https://cdn.shopify.com/s/files/1/0781/7524/0406/files/SS-3.0-OWNERS-MANUAL-FINAL.pdf?v=1768450358",
   "forThisBike": true
  },
  {
   "task": "Check that all bolts and screws are tight",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 1,
   "note": "From E Ride Pro's SS 3.0 owner's manual. ",
   "source": "https://cdn.shopify.com/s/files/1/0781/7524/0406/files/SS-3.0-OWNERS-MANUAL-FINAL.pdf?v=1768450358",
   "forThisBike": true
  },
  {
   "task": "Full service on the front fork",
   "everyHours": 10,
   "everyMiles": null,
   "everyMonths": null,
   "note": "From E Ride Pro's SS 3.0 owner's manual. Also wipe the fork clean after every ride.",
   "source": "https://cdn.shopify.com/s/files/1/0781/7524/0406/files/SS-3.0-OWNERS-MANUAL-FINAL.pdf?v=1768450358",
   "forThisBike": true
  },
  {
   "task": "Check the charge on a stored battery",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 2,
   "whenStored": true,
   "note": "From E Ride Pro's SS 3.0 owner's manual. Every 60 days, if you store the bike for more than 30 days.",
   "source": "https://cdn.shopify.com/s/files/1/0781/7524/0406/files/SS-3.0-OWNERS-MANUAL-FINAL.pdf?v=1768450358",
   "forThisBike": true
  }
 ],
 "serviceNote": "The manual gives no chain slack or tire pressure.",
 "sources": [
  "https://cdn.shopify.com/s/files/1/0781/7524/0406/files/SS-3.0-OWNERS-MANUAL-FINAL.pdf?v=1768450358",
  "https://revrides.com/products/e-ride-pro-ss-3-0-electric-dirt-bike",
  "https://www.eridepro.com/pages/support"
 ]
};
