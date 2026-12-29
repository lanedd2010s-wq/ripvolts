/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-28.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["surron-hyper-bee"]=window.BIKE_DATA["surron-hyper-bee"]||{};
window.BIKE_DATA["surron-hyper-bee"].info = {
 "year": [
  "2025",
  "2026"
 ],
 "yearNote": "The main numbers are for the 2025 bike on 14 and 12 inch wheels. Some 2026 pages say 58 V 22 Ah and 8 kW.",
 "volts": 50.4,
 "peakW": 5000,
 "topSpeedMph": {
  "value": 34,
  "source": "https://surron.com/pages/surron-hyper-bee-1",
  "note": "Sur-Ron says 55 km/h."
 },
 "weightLb": 86,
 "seatIn": 27,
 "seatNote": "Can be set from 26 to 27.8 in.",
 "wheelbaseIn": 40.7,
 "gearing": {
  "front": 12,
  "rear": 41,
  "chain": "420",
  "links": 94,
  "source": "https://surron.ca/collections/hyper-bee-parts/products/hyper-bee-drive-chain",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "gearbox",
   "ratio": null,
   "note": "Gearbox first, then chain. The gearbox ratio is not published."
  },
  "note": "From the Canadian and New Zealand Sur-Ron parts lists. A 37 tooth sprocket with a 92 link chain is also sold."
 },
 "tireOD": {
  "rear_mm": 445,
  "confidence": "calculated",
  "size": "70/100-12",
  "note": ""
 },
 "service": [],
 "serviceNote": "No service times were found. Ask a Sur-Ron dealer.",
 "sources": [
  "https://surron.com/pages/surron-hyper-bee-1",
  "https://www.cyclenews.com/2025/05/article/2025-surron-hyper-bee-review/",
  "https://sur-ron.co.nz/pages/surron-blueprint-hyper-bee-part-1",
  "https://surron.ca/collections/hyper-bee-parts"
 ]
};
