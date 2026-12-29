/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["surron-light-bee"]=window.BIKE_DATA["surron-light-bee"]||{};
window.BIKE_DATA["surron-light-bee"].info = {
 "year": [
  "2025 and earlier",
  "2026"
 ],
 "yearNote": "The main numbers are for 2025 and earlier.",
 "volts": 60,
 "peakW": 6000,
 "topSpeedMph": {
  "value": 47,
  "source": "https://cdn.shopify.com/s/files/1/0540/6644/6508/files/light_beeX_Owner_s_Menual.pdf",
  "note": "The manual says 75 km/h."
 },
 "weightLb": 123,
 "weightNote": "56 kg ready to ride, from the manual. One dealer says 50 kg.",
 "seatIn": 32.7,
 "wheelbaseIn": 49.4,
 "gearing": {
  "front": 14,
  "rear": 48,
  "chain": "420",
  "links": 106,
  "source": "https://surron.ca/collections/light-bee-parts/products/sprocket-48t",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "belt",
   "ratio": null,
   "note": "Belt first, then chain. The published total ratio is 7.6, so the belt is about 2.2 to 1 (worked out)."
  },
  "totalRatio": 7.6,
  "note": "A 58 tooth factory sprocket was also sold, with a 112 link chain. Tooth counts are from a Canadian Sur-Ron parts shop. The chain is in the manual."
 },
 "tireOD": {
  "rear_mm": 623,
  "confidence": "calculated",
  "size": "70/100-19",
  "note": ""
 },
 "byVersion": {
  "2026": {
   "volts": 72,
   "peakW": 10000,
   "topSpeedMph": {
    "value": 50,
    "source": "https://sur-ron.co.nz/pages/light-bee-x-my26",
    "note": "Sur-Ron New Zealand says 80 km/h."
   },
   "weightLb": 130,
   "gearing": {
    "front": 15,
    "rear": 55,
    "links": 110,
    "totalRatio": null,
    "source": "https://surron.ca/collections/light-bee-parts/products/light-bee-2-light-bee-sprocket-55t",
    "firstStage": {
     "type": "belt",
     "ratio": null,
     "note": "Belt first, then chain. The belt ratio is not published for 2026."
    },
    "note": "From a Canadian Sur-Ron parts shop."
   },
   "tireOD": {
    "rear_mm": 610,
    "confidence": "approximate",
    "size": "3.00-18",
    "note": ""
   }
  }
 },
 "service": [
  {
   "task": "First check of a new bike",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "onceAtMiles": 12,
   "note": "From Sur-Ron's Light Bee X manual. Once, after the first 10 to 30 km (6 to 19 miles).",
   "source": "https://cdn.shopify.com/s/files/1/0540/6644/6508/files/light_beeX_Owner_s_Menual.pdf",
   "forThisBike": true
  },
  {
   "task": "Check the chain slack",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "note": "From Sur-Ron's Light Bee X manual. 10 to 20 mm up and down. No time is given. The New Zealand page also says 15 to 30 mm.",
   "source": "https://cdn.shopify.com/s/files/1/0540/6644/6508/files/light_beeX_Owner_s_Menual.pdf",
   "forThisBike": true
  },
  {
   "task": "Check that the spokes are tight",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "note": "From Sur-Ron's Light Bee X manual. 1.5 to 2.5 N·m. No time is given.",
   "source": "https://cdn.shopify.com/s/files/1/0540/6644/6508/files/light_beeX_Owner_s_Menual.pdf",
   "forThisBike": true
  },
  {
   "task": "Check the drive belt",
   "everyHours": null,
   "everyMiles": 311,
   "everyMonths": null,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. Every 500 km. If you ride off-road a lot, check it every ride.",
   "source": "https://sur-ron.co.nz/pages/light-bee-support",
   "forThisBike": false
  },
  {
   "task": "Replace the drive belt",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 12,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. Every year, or every 6 months if you ride off-road a lot.",
   "source": "https://sur-ron.co.nz/pages/light-bee-support",
   "forThisBike": false
  },
  {
   "task": "Test the brakes and look over the tires",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "everyRide": true,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. ",
   "source": "https://sur-ron.co.nz/pages/light-bee-support",
   "forThisBike": false
  },
  {
   "task": "Clean and oil the chain",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "everyRide": true,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. After each ride.",
   "source": "https://sur-ron.co.nz/pages/light-bee-support",
   "forThisBike": false
  },
  {
   "task": "Dealer checkup",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 6,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. At least every 6 months.",
   "source": "https://sur-ron.co.nz/pages/light-bee-support",
   "forThisBike": false
  },
  {
   "task": "Replace the tires",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 12,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. After one year, or when the tread is under 2 mm.",
   "source": "https://sur-ron.co.nz/pages/light-bee-support",
   "forThisBike": false
  },
  {
   "task": "Check the charge on a stored battery",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 1,
   "whenStored": true,
   "note": "From the Sur-Ron New Zealand support page for this bike. That is a dealer page, not the factory manual. Store it at 60 to 80% and charge if under 30%. The older manual says to store it full.",
   "source": "https://sur-ron.co.nz/pages/light-bee-support",
   "forThisBike": false
  }
 ],
 "serviceNote": "Brake fluid changed: the New Zealand page says the 2024 3C uses DOT fluid and older bikes use mineral oil. Never mix them.",
 "sources": [
  "https://cdn.shopify.com/s/files/1/0540/6644/6508/files/light_beeX_Owner_s_Menual.pdf",
  "https://sur-ron.co.nz/pages/light-bee-support",
  "https://ampdbros.com.au/pages/surron-light-bee-x-technical-specifications",
  "https://sur-ron.co.nz/pages/light-bee-x-my26",
  "https://surron.ca/collections/light-bee-parts/products/sprocket-48t",
  "https://surron.ca/collections/light-bee-parts/products/light-bee-14t-secondary-drive-sprocket",
  "https://surron.ca/collections/light-bee-parts/products/420-o-ring-chain-106-links",
  "https://surron.ca/collections/light-bee-parts/products/sprocket-58t",
  "https://surron.ca/collections/light-bee-parts/products/light-bee-15t-secondary-drive-sprocket-2026-model-year",
  "https://surron.ca/collections/light-bee-parts/products/light-bee-2-light-bee-420-o-ring-chain-110-links-2026"
 ]
};
