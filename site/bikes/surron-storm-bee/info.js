/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["surron-storm-bee"]=window.BIKE_DATA["surron-storm-bee"]||{};
window.BIKE_DATA["surron-storm-bee"].info = {
 "year": [
  "Off-road (F)"
 ],
 "volts": 104,
 "voltsNote": "The dealer says 104 V. The owner's manual calls it a 96 V system. Read your battery label before you buy a battery or charger.",
 "peakW": 22500,
 "topSpeedMph": {
  "value": 68,
  "source": "https://sur-ron.co.nz/products/surron-storm-bee-f-1",
  "note": "The dealer says 110 km/h."
 },
 "weightLb": 280,
 "weightNote": "127 kg ready to ride. Dry weight is 95 kg (209 lb).",
 "seatIn": 37,
 "wheelbaseIn": 56.3,
 "gearing": {
  "front": 13,
  "rear": 52,
  "chain": "520",
  "links": 114,
  "source": "https://surron.ca/collections/storm-bee-parts/products/storm-bee-sprocket-52t",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "gearbox",
   "ratio": null,
   "note": "Gearbox first, then chain. The ratio is not published."
  },
  "note": "The spare chain is sold as 520. The bike page of the same shop says 530. Check yours."
 },
 "tireOD": {
  "rear_mm": 637,
  "confidence": "calculated",
  "size": "100/90-18",
  "note": ""
 },
 "service": [
  {
   "task": "Dealer checkup",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 6,
   "note": "From Sur-Ron's Storm Bee manual. At least every 6 months, however far you ride.",
   "source": "https://cdn.shopify.com/s/files/1/0540/6644/6508/files/English_Storm_Bee_Series_Electric_Motorcycles_Owner_s_Manual.pdf",
   "forThisBike": true
  },
  {
   "task": "Check the chain slack",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "note": "From Sur-Ron's Storm Bee manual. 35 to 45 mm. No time is given that we could read.",
   "source": "https://cdn.shopify.com/s/files/1/0540/6644/6508/files/English_Storm_Bee_Series_Electric_Motorcycles_Owner_s_Manual.pdf",
   "forThisBike": true
  },
  {
   "task": "Change the gearbox oil after long storage",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 4,
   "whenStored": true,
   "note": "From Sur-Ron's Storm Bee manual. If the bike was stored for more than 4 months. 10W-40, about 300 ml.",
   "source": "https://cdn.shopify.com/s/files/1/0540/6644/6508/files/English_Storm_Bee_Series_Electric_Motorcycles_Owner_s_Manual.pdf",
   "forThisBike": true
  },
  {
   "task": "Test both brakes, and check the pads and tires",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "everyRide": true,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. ",
   "source": "https://sur-ron.co.nz/pages/storm-bee-support",
   "forThisBike": false
  },
  {
   "task": "Clean and oil the chain",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "everyRide": true,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. After each ride.",
   "source": "https://sur-ron.co.nz/pages/storm-bee-support",
   "forThisBike": false
  },
  {
   "task": "Replace the tires",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 12,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. After one year, or when the tread is under 2 mm.",
   "source": "https://sur-ron.co.nz/pages/storm-bee-support",
   "forThisBike": false
  },
  {
   "task": "Check the charge on a stored battery",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 1,
   "whenStored": true,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. Store it at 60 to 80%.",
   "source": "https://sur-ron.co.nz/pages/storm-bee-support",
   "forThisBike": false
  }
 ],
 "serviceNote": "The manual has a table for gearbox oil, brake fluid and coolant, but we could not match its jobs to its times. Check your copy.",
 "sources": [
  "https://sur-ron.co.nz/products/surron-storm-bee-f-1",
  "https://cdn.shopify.com/s/files/1/0540/6644/6508/files/English_Storm_Bee_Series_Electric_Motorcycles_Owner_s_Manual.pdf",
  "https://sur-ron.co.nz/pages/storm-bee-support",
  "https://surron.ca/collections/storm-bee-parts/products/storm-bee-sprocket-52t",
  "https://surron.ca/collections/storm-bee-parts/products/storm-bee-13t-output-sprocket",
  "https://surron.ca/collections/storm-bee-parts/products/storm-bee-520-chain-114-links",
  "https://surron.ca/pages/storm-bee"
 ]
};
