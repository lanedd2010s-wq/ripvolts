/* Facts for the garage, gear calculator and fit checks. null = not published. Made to CONTRACT3.md, checked 2026-12-23.
   Extra fields: byVersion holds the numbers that differ for that year entry. In service, everyRide, whenStored, onceAtMiles and onceAtHours
   mark jobs that are not on a repeating timer. tireOD.confidence: calculated = exact from a metric size, approximate = from an inch size, photo = measured.
   gearing.confidence is the weaker of the tooth counts given (a null count is not published): published, photo (counted), guess (sized from a photo), unknown. forThisBike false = a general guide or a dealer page; the note names it. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["ridstar-q20"]=window.BIKE_DATA["ridstar-q20"]||{};
window.BIKE_DATA["ridstar-q20"].info = {
 "year": [
  "Q20 Lite",
  "Q20 1500W"
 ],
 "yearNote": "The main numbers are for the Q20 1500W. The Q20 Pro has two motors and is a different bike.",
 "volts": 48,
 "peakW": null,
 "peakNote": "The maker says 1500 W but does not say if that is the peak.",
 "topSpeedMph": {
  "value": 28,
  "source": "https://ridstar.com/products/ridstar-q20-1500w-fat-tire-ebike",
  "note": "The maker's spec list says 28 mph. The same page also says 30 to 33 mph."
 },
 "weightLb": 66,
 "weightNote": "Another listing says 34 kg (75 lb).",
 "seatIn": 35.8,
 "seatNote": "To the raised tail of the seat.",
 "wheelbaseIn": 44.9,
 "gearing": {
  "front": 48,
  "rear": null,
  "chain": null,
  "links": null,
  "source": "https://ridstar.eu/wp-content/uploads/2023/09/q20-matmenys.jpg",
  "confidence": "photo",
  "frontConfidence": "photo",
  "rearConfidence": "unknown",
  "drive": "hub",
  "firstStage": {
   "type": "none",
   "ratio": null,
   "note": "The motor is in the rear wheel."
  },
  "rearSpeeds": 7,
  "note": "Pedal bike gears: one chainring, about 48 teeth counted in a picture, and 7 gears in back with no tooth counts published. The maker's title says mid drive, but the pictures show the motor in the rear wheel. So sprockets change the pedals, not the motor speed."
 },
 "tireOD": {
  "rear_mm": 584,
  "confidence": "published",
  "size": "20 x 4.0",
  "note": ""
 },
 "byVersion": {
  "Q20 Lite": {
   "topSpeedMph": {
    "value": 25,
    "source": "https://ridstar.com/products/ridstar-q20-1500w-fat-tire-ebike",
    "note": "From the maker's comparison table."
   }
  }
 },
 "service": [],
 "serviceNote": "No service schedule for this bike was found. A bike shop can service the pedals, gears and brakes.",
 "sources": [
  "https://ridstar.com/products/ridstar-q20-1500w-fat-tire-ebike",
  "https://ridstar.eu/wp-content/uploads/2023/09/q20-matmenys.jpg"
 ]
};
