/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["arctic-leopard-xe"]=window.BIKE_DATA["arctic-leopard-xe"]||{};
window.BIKE_DATA["arctic-leopard-xe"].info = {
 "year": [
  "XE Pro S Enduro"
 ],
 "yearNote": "Shown with the Enduro wheels, 21 inch front and 18 inch rear. The plain XE Pro S has a 19 inch front wheel.",
 "volts": 72,
 "peakW": 20000,
 "topSpeedMph": {
  "value": 62,
  "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501",
  "note": "The manual says 100 km/h."
 },
 "weightLb": 165,
 "seatIn": 34.3,
 "wheelbaseIn": 51.2,
 "gearing": {
  "front": 14,
  "rear": 48,
  "chain": "428",
  "links": null,
  "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501",
  "confidence": "published",
  "frontConfidence": "published",
  "rearConfidence": "published",
  "drive": "mid",
  "firstStage": {
   "type": "gearbox",
   "ratio": null,
   "note": "Gearbox first, then chain. The ratio is not published."
  },
  "note": "The manual prints 14:48. Chain length is not published."
 },
 "tireOD": {
  "rear_mm": 637,
  "confidence": "calculated",
  "size": "100/90-18",
  "note": "The Enduro size. The plain XE Pro S comes with 90/100-18 or 90/100-16."
 },
 "service": [
  {
   "task": "Check the brake pads",
   "everyHours": null,
   "everyMiles": 2485,
   "everyMonths": 6,
   "everyRide": true,
   "onceAtMiles": 621,
   "note": "From the maker's XE Pro S manual: first at 1000 km or 1 month, then at 4000, 8000 and 12000 km, or 6, 12 and 18 months. Also before every ride.",
   "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501",
   "forThisBike": true
  },
  {
   "task": "Check the tires and their pressure",
   "everyHours": null,
   "everyMiles": 2485,
   "everyMonths": 6,
   "everyRide": true,
   "onceAtMiles": 621,
   "note": "From the maker's XE Pro S manual: first at 1000 km or 1 month, then at 4000, 8000 and 12000 km, or 6, 12 and 18 months. Also before every ride. Off-road: 0.6 to 1.0 bar.",
   "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501",
   "forThisBike": true
  },
  {
   "task": "Check the fork and shock for leaks",
   "everyHours": null,
   "everyMiles": 2485,
   "everyMonths": 6,
   "everyRide": true,
   "onceAtMiles": 621,
   "note": "From the maker's XE Pro S manual: first at 1000 km or 1 month, then at 4000, 8000 and 12000 km, or 6, 12 and 18 months. Also before every ride.",
   "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501",
   "forThisBike": true
  },
  {
   "task": "Check the wiring for damage",
   "everyHours": null,
   "everyMiles": 2485,
   "everyMonths": 6,
   "everyRide": true,
   "onceAtMiles": 621,
   "note": "From the maker's XE Pro S manual: first at 1000 km or 1 month, then at 4000, 8000 and 12000 km, or 6, 12 and 18 months. Also before every ride.",
   "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501",
   "forThisBike": true
  },
  {
   "task": "Check that the throttle and handlebar turn freely",
   "everyHours": null,
   "everyMiles": 2485,
   "everyMonths": 6,
   "everyRide": true,
   "onceAtMiles": 621,
   "note": "From the maker's XE Pro S manual: first at 1000 km or 1 month, then at 4000, 8000 and 12000 km, or 6, 12 and 18 months. Also before every ride.",
   "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501",
   "forThisBike": true
  },
  {
   "task": "Check the chain slack",
   "everyHours": null,
   "everyMiles": 2485,
   "everyMonths": 6,
   "onceAtMiles": 621,
   "note": "From the maker's XE Pro S manual: first at 1000 km or 1 month, then at 4000, 8000 and 12000 km, or 6, 12 and 18 months. 25 mm. The marks in the table were hard to read, so check your copy.",
   "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501",
   "forThisBike": true
  },
  {
   "task": "Check the gearbox oil",
   "everyHours": null,
   "everyMiles": 2485,
   "everyMonths": 6,
   "onceAtMiles": 621,
   "note": "From the maker's XE Pro S manual: first at 1000 km or 1 month, then at 4000, 8000 and 12000 km, or 6, 12 and 18 months. It holds 60 ml. The marks in the table were hard to read, so check your copy.",
   "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501",
   "forThisBike": true
  },
  {
   "task": "Check the brake fluid level",
   "everyHours": null,
   "everyMiles": 2485,
   "everyMonths": 6,
   "onceAtMiles": 621,
   "note": "From the maker's XE Pro S manual: first at 1000 km or 1 month, then at 4000, 8000 and 12000 km, or 6, 12 and 18 months. The marks in the table were hard to read, so check your copy. Use DOT 4 only.",
   "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501",
   "forThisBike": true
  },
  {
   "task": "Check the brake hoses for damage",
   "everyHours": null,
   "everyMiles": 2485,
   "everyMonths": 6,
   "onceAtMiles": 621,
   "note": "From the maker's XE Pro S manual: first at 1000 km or 1 month, then at 4000, 8000 and 12000 km, or 6, 12 and 18 months. The marks in the table were hard to read, so check your copy.",
   "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501",
   "forThisBike": true
  }
 ],
 "serviceNote": "The manual also checks the motor and bolts three times in that period, but we could not read when.",
 "sources": [
  "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501",
  "https://gritshift.com/products/arctic-leopard-xe-pro-s"
 ],
 "sourceNote": "Weight, seat height and tires are from the shop page for the Enduro. The rest is from the maker's XE Pro S manual."
};
