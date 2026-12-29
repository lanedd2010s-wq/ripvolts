/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["segway-xaber"]=window.BIKE_DATA["segway-xaber"]||{};
window.BIKE_DATA["segway-xaber"].info = {
 "year": [
  "2026"
 ],
 "volts": 72,
 "peakW": 21000,
 "topSpeedMph": {
  "value": 60,
  "source": "https://www.segway.la/cdn/shop/files/segway_edirt_bike_xaber300_user_manual.pdf",
  "note": "From the manual."
 },
 "weightLb": 187,
 "seatIn": 33.3,
 "wheelbaseIn": 51,
 "gearing": {
  "front": null,
  "rear": 44,
  "chain": "520",
  "links": null,
  "source": "https://www.cyclenews.com/2026/05/article/2026-segway-xaber-300-electric-dirt-bike",
  "confidence": "photo",
  "frontConfidence": "unknown",
  "rearConfidence": "photo",
  "drive": "mid",
  "firstStage": {
   "type": null,
   "ratio": null,
   "note": "Not published."
  },
  "note": "Tooth counts and chain length are not published. The 44 rear teeth were counted from a picture, so check yours. Cycle News says 520 chain."
 },
 "tireOD": {
  "rear_mm": 592,
  "confidence": "calculated",
  "size": "80/100-17",
  "note": ""
 },
 "service": [
  {
   "task": "Check the chain slack",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "note": "From Segway's Xaber 300 manual. 20 to 30 mm with the rear wheel off the ground. We could not match it to a time.",
   "source": "https://www.segway.la/cdn/shop/files/segway_edirt_bike_xaber300_user_manual.pdf",
   "forThisBike": true
  },
  {
   "task": "Check the tire pressure when cold",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "note": "From Segway's Xaber 300 manual. 120 to 150 kPa (17 to 22 psi). We could not match it to a time.",
   "source": "https://www.segway.la/cdn/shop/files/segway_edirt_bike_xaber300_user_manual.pdf",
   "forThisBike": true
  }
 ],
 "serviceNote": "The manual has checks at every ride, 62, 311, 1243, 3107 and 6214 miles (or 12 months), and 12427 miles (or 24 months). We could not read which job goes with which, so check your copy.",
 "sources": [
  "https://www.segway.la/cdn/shop/files/segway_edirt_bike_xaber300_user_manual.pdf",
  "https://www.segway.com/ebike/products/xaber-300.html"
 ]
};
