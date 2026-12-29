/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["talaria-sting-mx4"]=window.BIKE_DATA["talaria-sting-mx4"]||{};
window.BIKE_DATA["talaria-sting-mx4"].info = {
 "year": [
  "2023",
  "2024 on"
 ],
 "yearNote": "From 2024 the pegs, spokes, sprocket and rear disc guard are black, says Talaria Canada.",
 "volts": 60,
 "peakW": 8000,
 "topSpeedMph": {
  "value": 53,
  "source": "https://electriccyclerider.com/2023/04/02/2023-talaria-sting-r-mx4-first-look/",
  "note": "85 km/h off-road, from a seller review. In Canada it is sold limited to 20 mph."
 },
 "weightLb": 145,
 "seatIn": 33.1,
 "wheelbaseIn": 49.2,
 "gearing": {
  "front": null,
  "rear": 48,
  "chain": "420",
  "links": null,
  "source": "https://talariacanada.com/?p=1886",
  "confidence": "published",
  "frontConfidence": "unknown",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "gearbox",
   "ratio": null,
   "note": "Gearbox first, then chain. The published total ratio is 9.18 with 48 rear teeth or 8.35 with 44."
  },
  "totalRatio": 9.18,
  "rearOptions": [
   44,
   48
  ],
  "note": "Sold with 44 or 48 rear teeth, so count yours. The front count and chain length are not published. 420 comes from shops that sell chains for this bike."
 },
 "tireOD": {
  "rear_mm": 643,
  "confidence": "calculated",
  "size": "80/100-19",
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
 "serviceNote": "No MX4 manual was found. Talaria's manual for the 2021 Sting, an older bike, changes the gearbox oil after the first 300 km and then every 1000 km. Ask a dealer what the MX4 needs. https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Talaria_Sting_owners_Manual.pdf",
 "sources": [
  "https://talariacanada.com/?p=1886",
  "https://electriccyclerider.com/2023/04/02/2023-talaria-sting-r-mx4-first-look/",
  "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Talaria_Sting_owners_Manual.pdf",
  "https://media.gritshift.com/?p=1524"
 ]
};
