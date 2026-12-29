/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   gearing.confidence: guess = tooth counts sized from photos. tireOD.confidence: photo = measured. forThisBike false = a general guide. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["ventus-one-plus"]=window.BIKE_DATA["ventus-one-plus"]||{};
window.BIKE_DATA["ventus-one-plus"].info = {
 "year": ["2026 (32 kW)", "2025 (28 kW)"],
 "yearNote": "Shops list 32 kW peak for 2026 and 28 kW for 2025. A black front hub matches the 2026 bike and a red hub the 2025 bike.",
 "volts": 72,
 "peakW": 32000,
 "topSpeedMph": { "value": 80, "source": "https://chargedcycleworks.com/products/2025-ventus-one-28kw-electric-motorcycle", "note": "The shop's claim. Another shop says 81 mph." },
 "weightLb": 165,
 "weightNote": "Other shops say 152 lb.",
 "seatIn": 32.7,
 "seatNote": "Shops list 830 mm, or 32.6 in.",
 "wheelbaseIn": 49.2,
 "gearing": {
  "front": 14, "rear": 48, "chain": "420", "links": null,
  "source": "https://ebikesupershop.com/products/heavy-hitter-420-billet-aluminum-super-sprocket",
  "confidence": "guess", "frontConfidence": "guess", "rearConfidence": "guess",
  "drive": "mid",
  "firstStage": { "type": "belt", "ratio": null, "note": "Carbon belt first, then chain. The ratio is not published." },
  "note": "Tooth counts and chain length are not published. 14 and 48 are sized from photos, so count yours. The link sells 420 sprockets for this bike."
 },
 "tireOD": { "rear_mm": 588, "confidence": "photo", "size": null, "note": "Measured in photos, where the rear wheel looks like a 16 in. Shops say 18 in, as 3.0-18 or 3.5-18. Measure your own tire." },
 "byVersion": { "2025 (28 kW)": { "peakW": 28000 } },
 "service": [
  { "task": "Quick check: tires, axle bolts, handlebar, brakes, battery level, throttle, spokes, chain, suspension", "everyHours": null, "everyMiles": null, "everyMonths": null, "everyRide": true, "note": "General guide from GritShift, a parts shop. It was written for the Sur-Ron Light Bee, not this bike.", "source": "https://media.gritshift.com/?p=1524", "forThisBike": false },
  { "task": "Clean and oil the chain", "everyHours": null, "everyMiles": null, "everyMonths": null, "note": "General guide from GritShift: every few rides, or every ride on sand. Written for the Sur-Ron Light Bee, not this bike.", "source": "https://media.gritshift.com/?p=1524", "forThisBike": false }
 ],
 "serviceNote": "We found no Ventus service schedule.",
 "sources": ["https://chargedcycleworks.com/products/2025-ventus-one-28kw-electric-motorcycle", "https://ezmx.us/products/ventus-one-plus-bike", "https://www.freshlycharged.com/products/572/ventus-one-plus-v1", "https://media.gritshift.com/?p=1524"]
};
