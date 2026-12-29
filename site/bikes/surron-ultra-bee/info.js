/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["surron-ultra-bee"]=window.BIKE_DATA["surron-ultra-bee"]||{};
window.BIKE_DATA["surron-ultra-bee"].info = {
 "year": [
  "Off-road, 19 inch rear",
  "Road version",
  "2025 HP"
 ],
 "yearNote": "Cycle News says the rear wheel went from 19 to 18 inches for 2024.",
 "volts": 74,
 "peakW": 12500,
 "topSpeedMph": {
  "value": 56,
  "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications",
  "note": "The dealer says 90 km/h."
 },
 "weightLb": 187,
 "seatIn": 35.8,
 "wheelbaseIn": 54.3,
 "gearing": {
  "front": 13,
  "rear": 47,
  "chain": "520",
  "links": 96,
  "source": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "belt",
   "ratio": null,
   "note": "Belt first, then chain. The belt ratio is not published."
  },
  "note": "The 47 is what a US parts shop calls stock. Sur-Ron's New Zealand dealer sells a factory rear sprocket with 46 teeth, a factory front with 13, and a factory chain with 96 links, for the X, R and HP. Count yours."
 },
 "tireOD": {
  "rear_mm": 645,
  "confidence": "calculated",
  "size": "90/90-19",
  "note": ""
 },
 "byVersion": {
  "Road version": {
   "weightLb": 205,
   "tireOD": {
    "rear_mm": 649,
    "confidence": "calculated",
    "size": "120/80-18",
    "note": ""
   }
  },
  "2025 HP": {
   "peakW": 21000,
   "topSpeedMph": {
    "value": 59,
    "source": "https://www.cyclenews.com/2025/06/article/2025-surron-ultra-bee-hp-review/",
    "note": "From the Cycle News test."
   },
   "weightLb": 195,
   "tireOD": {
    "rear_mm": 637,
    "confidence": "calculated",
    "size": "100/90-18",
    "note": ""
   }
  }
 },
 "service": [
  {
   "task": "Check the chain slack",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "note": "From Sur-Ron's Ultra Bee manual (2023). 10 to 25 mm up and down. No time is given.",
   "source": "https://cdn.shopify.com/s/files/1/0624/5335/0586/files/Ultra_Bee_Series_Electric_Motorcycles_Owner_s_Manua-V1.0-20230412.pdf",
   "forThisBike": true
  },
  {
   "task": "Check the charge on a stored battery",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 1,
   "whenStored": true,
   "note": "From Sur-Ron's Ultra Bee manual (2023). ",
   "source": "https://cdn.shopify.com/s/files/1/0624/5335/0586/files/Ultra_Bee_Series_Electric_Motorcycles_Owner_s_Manua-V1.0-20230412.pdf",
   "forThisBike": true
  },
  {
   "task": "Check the brake fluid level",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "note": "From Sur-Ron's Ultra Bee manual (2023). Use DOT 4 only. No time is given.",
   "source": "https://cdn.shopify.com/s/files/1/0624/5335/0586/files/Ultra_Bee_Series_Electric_Motorcycles_Owner_s_Manua-V1.0-20230412.pdf",
   "forThisBike": true
  },
  {
   "task": "Check the drive belt",
   "everyHours": null,
   "everyMiles": 311,
   "everyMonths": null,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. Every 500 km. If you ride off-road a lot, check it every ride.",
   "source": "https://sur-ron.co.nz/pages/ultra-bee-support",
   "forThisBike": false
  },
  {
   "task": "Replace the drive belt",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 12,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. Every year, or every 6 months if you ride off-road a lot.",
   "source": "https://sur-ron.co.nz/pages/ultra-bee-support",
   "forThisBike": false
  },
  {
   "task": "Check both brakes, the pads and the tires",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "everyRide": true,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. ",
   "source": "https://sur-ron.co.nz/pages/ultra-bee-support",
   "forThisBike": false
  },
  {
   "task": "Clean and oil the chain",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "everyRide": true,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. After each ride.",
   "source": "https://sur-ron.co.nz/pages/ultra-bee-support",
   "forThisBike": false
  },
  {
   "task": "Dealer checkup",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 6,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. At least every 6 months.",
   "source": "https://sur-ron.co.nz/pages/ultra-bee-support",
   "forThisBike": false
  },
  {
   "task": "Replace the tires",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 12,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. After one year, or when worn to the marker.",
   "source": "https://sur-ron.co.nz/pages/ultra-bee-support",
   "forThisBike": false
  },
  {
   "task": "Open and close the battery compartment",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 5,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. At least every 5 months.",
   "source": "https://sur-ron.co.nz/pages/ultra-bee-support",
   "forThisBike": false
  }
 ],
 "serviceNote": "The manual has a service table, but we could not read it. Check section 10.2 of your copy.",
 "sources": [
  "https://ampdbros.com.au/pages/surron-ultra-bee-specifications",
  "https://www.cyclenews.com/2025/06/article/2025-surron-ultra-bee-hp-review/",
  "https://cdn.shopify.com/s/files/1/0624/5335/0586/files/Ultra_Bee_Series_Electric_Motorcycles_Owner_s_Manua-V1.0-20230412.pdf",
  "https://sur-ron.co.nz/pages/ultra-bee-support",
  "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee",
  "https://sur-ron.co.nz/collections/chains-sprockets/ultra-bee-x-r-hp"
 ]
};
