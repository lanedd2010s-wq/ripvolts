/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["stark-varg"]=window.BIKE_DATA["stark-varg"]||{};
window.BIKE_DATA["stark-varg"].info = {
 "year": [
  "First Varg MX",
  "MX 1.2"
 ],
 "yearNote": "The main numbers are for the MX 1.2, except top speed.",
 "volts": 420,
 "voltsNote": "Dangerous high voltage. Battery and motor work is for a Stark dealer.",
 "peakW": 59700,
 "peakNote": "80 hp. A 60 hp version makes 44,700 W.",
 "topSpeedMph": {
  "value": 68,
  "source": "https://s3-stark-prod-public.s3.eu-west-1.amazonaws.com/manuals/varg_owners_manual.pdf",
  "note": "110 km/h, from the first Varg manual. Stark's MX 1.2 page gives no top speed."
 },
 "weightLb": 260,
 "seatIn": 37.8,
 "wheelbaseIn": 58.5,
 "gearing": {
  "front": 14,
  "rear": 47,
  "chain": "520",
  "links": 114,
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
  "note": "14 and 47 is Stark's standard MX gearing. The 114 link chain is from Stark's store, which does not name the model."
 },
 "tireOD": {
  "rear_mm": 681,
  "confidence": "calculated",
  "size": "110/90-19",
  "note": "The 18 inch setup uses 140/80-18, about 681 mm too."
 },
 "service": [
  {
   "task": "First gear oil change",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "onceAtHours": 5,
   "note": "From Stark's manual for the first Varg (60 and 80 hp). The MX 1.2 manual would not open for us, so check yours. Once, at 5 hours.",
   "source": "https://s3-stark-prod-public.s3.eu-west-1.amazonaws.com/manuals/varg_owners_manual.pdf",
   "forThisBike": true
  },
  {
   "task": "Change the fork oil",
   "everyHours": 15,
   "everyMiles": null,
   "everyMonths": 12,
   "note": "From Stark's manual for the first Varg (60 and 80 hp). The MX 1.2 manual would not open for us, so check yours. 15 hours or 12 months, whichever comes first. Workshop job.",
   "source": "https://s3-stark-prod-public.s3.eu-west-1.amazonaws.com/manuals/varg_owners_manual.pdf",
   "forThisBike": true
  },
  {
   "task": "Service the fork",
   "everyHours": 40,
   "everyMiles": null,
   "everyMonths": 12,
   "note": "From Stark's manual for the first Varg (60 and 80 hp). The MX 1.2 manual would not open for us, so check yours. 40 hours or 12 months, whichever comes first. Workshop job.",
   "source": "https://s3-stark-prod-public.s3.eu-west-1.amazonaws.com/manuals/varg_owners_manual.pdf",
   "forThisBike": true
  },
  {
   "task": "Service the rear shock",
   "everyHours": 40,
   "everyMiles": null,
   "everyMonths": 12,
   "note": "From Stark's manual for the first Varg (60 and 80 hp). The MX 1.2 manual would not open for us, so check yours. 40 hours or 12 months. The table was hard to read and it may be 80 hours, so check your copy. Workshop job.",
   "source": "https://s3-stark-prod-public.s3.eu-west-1.amazonaws.com/manuals/varg_owners_manual.pdf",
   "forThisBike": true
  },
  {
   "task": "Change the gear oil and have the motor gears and bearings checked",
   "everyHours": 80,
   "everyMiles": null,
   "everyMonths": 12,
   "note": "From Stark's manual for the first Varg (60 and 80 hp). The MX 1.2 manual would not open for us, so check yours. 80 hours or 12 months, whichever comes first. Workshop job.",
   "source": "https://s3-stark-prod-public.s3.eu-west-1.amazonaws.com/manuals/varg_owners_manual.pdf",
   "forThisBike": true
  },
  {
   "task": "Change the brake fluid",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": 12,
   "note": "From Stark's manual for the first Varg (60 and 80 hp). The MX 1.2 manual would not open for us, so check yours. ",
   "source": "https://s3-stark-prod-public.s3.eu-west-1.amazonaws.com/manuals/varg_owners_manual.pdf",
   "forThisBike": true
  },
  {
   "task": "Check the brakes, bolts, tires, chain, wiring and leaks, and grease the chain",
   "everyHours": null,
   "everyMiles": null,
   "everyMonths": null,
   "everyRide": true,
   "note": "From Stark's manual for the first Varg (60 and 80 hp). The MX 1.2 manual would not open for us, so check yours. Before and after every ride. Chain slack is 25 to 32 mm.",
   "source": "https://s3-stark-prod-public.s3.eu-west-1.amazonaws.com/manuals/varg_owners_manual.pdf",
   "forThisBike": true
  }
 ],
 "serviceNote": "The manual also lists coolant and linkage bearings, but we found no time for them.",
 "sources": [
  "https://starkfuture.com/products/stark-varg",
  "https://s3-stark-prod-public.s3.eu-west-1.amazonaws.com/manuals/varg_owners_manual.pdf",
  "https://starkfuture.com/parts-and-accessories/spare-parts/varg/chain_sprockets/33_rear_sprocket",
  "https://starkfuture.com/parts-and-accessories/product/front-sprocket-ex-mx-sm"
 ]
};
