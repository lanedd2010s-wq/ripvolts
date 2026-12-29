/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["rizzler"]=window.BIKE_DATA["rizzler"]||{};
window.BIKE_DATA["rizzler"].info = {
 "year": [
  "The Rizzler",
  "Rizzler Sport"
 ],
 "yearNote": "The main numbers are for the plain Rizzler.",
 "volts": 60,
 "peakW": 5000,
 "topSpeedMph": {
  "value": 50,
  "source": "https://electroandcompany.com/products/the-rizzler-bike",
  "note": "The maker says up to 50 mph."
 },
 "weightLb": 120,
 "seatIn": 27,
 "wheelbaseIn": null,
 "wheelbaseNote": "Not published. Our guess from a photo is about 41 in.",
 "gearing": {
  "front": null,
  "rear": 57,
  "chain": null,
  "links": null,
  "source": "https://www.gopowersports.com/_astro/1a8cd5826169600953ba863062fba3aa1f5325f6.BX0ScAy5_h6faB.webp",
  "confidence": "guess",
  "frontConfidence": "unknown",
  "rearConfidence": "guess",
  "drive": "mid",
  "firstStage": {
   "type": null,
   "ratio": null,
   "note": "Not published."
  },
  "note": "Nothing is published. The rear 57 is a guess from its size in a photo, so count yours. The chain looks like a small #35 type in photos."
 },
 "tireOD": {
  "rear_mm": 355,
  "confidence": "calculated",
  "size": "145/70-6",
  "note": "Read on the tire in a photo."
 },
 "byVersion": {
  "Rizzler Sport": {
   "volts": 72,
   "peakW": 8000,
   "weightLb": 130,
   "topSpeedMph": {
    "value": null,
    "source": null,
    "note": "Not checked for the Sport."
   },
   "gearing": {
    "front": null,
    "rear": null,
    "chain": null,
    "links": null,
    "source": null,
    "confidence": "unknown",
    "frontConfidence": "unknown",
    "rearConfidence": "unknown",
    "note": "Nothing is published for the Sport. Count yours."
   }
  }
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
 "serviceNote": "The maker links a user guide from its page. We found no service times on the page itself.",
 "sources": [
  "https://electroandcompany.com/products/the-rizzler-bike",
  "https://eboxelectric.co.uk/electro-co-etm-the-rizzler.html",
  "https://media.gritshift.com/?p=1524"
 ]
};
