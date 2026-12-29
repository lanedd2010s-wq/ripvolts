/* Made by tools/make_bike_catalog.py from parts.json. Change the sources, not this file. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["ebox-v2"]=window.BIKE_DATA["ebox-v2"]||{};
window.BIKE_DATA["ebox-v2"].catalog = {
 "checked": "2026-12-22",
 "slots": {
  "frame": {
   "name": "Main frame",
   "system": "Frame",
   "optional": false,
   "zones": [
    {
     "id": "frame",
     "name": "Frame",
     "color": "#2b2a2f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bare",
     "name": "Bearing cups and bolts",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock double cradle frame",
     "brand": "Ebox",
     "family": "ebox-v2:cage",
     "params": {
      "gusset": 48
     },
     "fit": "stock",
     "price": "£150.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-frame.html",
     "note": "Powder coated steel. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-frame.html"
    }
   ]
  },
  "subframe": {
   "name": "Rear subframe",
   "system": "Frame",
   "optional": false,
   "zones": [
    {
     "id": "subframe",
     "name": "Subframe",
     "color": "#2b2a2f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "plugs",
     "name": "Plugs",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock removable subframe",
     "brand": "Ebox",
     "family": "tubes",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.com/catalog/product/view/id/465/s/ebox-2-0-v2-electric-pit-bike/"
    }
   ]
  },
  "swingarm": {
   "name": "Swingarm",
   "system": "Frame",
   "optional": false,
   "zones": [
    {
     "id": "arm",
     "name": "Swingarm",
     "color": "#2b2a2f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock swingarm",
     "brand": "Ebox",
     "family": "ebox-v2:leaf",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "The motor sits on it.",
     "kitId": null,
     "source": "https://eboxelectric.com/catalog/product/view/id/465/s/ebox-2-0-v2-electric-pit-bike/"
    }
   ]
  },
  "shock": {
   "name": "Rear shock",
   "system": "Frame",
   "optional": false,
   "zones": [
    {
     "id": "spring",
     "name": "Spring",
     "color": "#bdb8ae",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "body",
     "name": "Shock body",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "collar",
     "name": "Preload collars and knobs",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "shaft",
     "name": "Shaft",
     "color": "#c9cbcf",
     "finish": "chrome",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock single shock",
     "brand": "Ebox",
     "family": "coilover",
     "params": {
      "coils": 7,
      "wire": 9.5
     },
     "fit": "stock",
     "price": "£40.00",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://eboxelectric.co.uk/270mm-shock.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/270mm-shock.html"
    }
   ]
  },
  "pegs": {
   "name": "Foot pegs",
   "system": "Frame",
   "optional": true,
   "zones": [
    {
     "id": "body",
     "name": "Peg",
     "color": "#b7b5b8",
     "finish": "raw",
     "powder": true
    },
    {
     "id": "pins",
     "name": "Spikes and pins",
     "color": "#b7b5b8",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock stainless peg kit",
     "brand": "Ebox",
     "family": "fold",
     "params": {
      "type": "saw"
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-stainless-steel-foot-peg-kit.html"
    }
   ]
  },
  "kickstand": {
   "name": "Kickstand",
   "system": "Frame",
   "optional": true,
   "zones": [
    {
     "id": "stand",
     "name": "Stand",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock kickstand",
     "brand": "Ebox",
     "family": "side",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-side-stand-290mm.html"
    }
   ]
  },
  "chainGuard": {
   "name": "Chain guard",
   "system": "Frame",
   "optional": true,
   "zones": [
    {
     "id": "guard",
     "name": "Guards",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Brackets",
     "color": "#2b2a2f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock chain guard",
     "brand": "Ebox",
     "family": "ebox-v2:pair",
     "params": {},
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/box-chain-guard.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/box-chain-guard.html"
    }
   ]
  },
  "axleBlocks": {
   "name": "Axle blocks",
   "system": "Frame",
   "optional": false,
   "zones": [
    {
     "id": "block",
     "name": "Axle blocks",
     "color": "#cfd3d7",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "sleeve",
     "name": "Axle sleeves",
     "color": "#c7ccd1",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "bare",
     "name": "Adjuster bolts and marks",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock alloy chain adjuster",
     "brand": "Ebox",
     "family": "blocks",
     "params": {},
     "fit": "stock",
     "price": "£20.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-alloy-chain-adjuster.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-alloy-chain-adjuster.html"
    }
   ]
  },
  "fasteners": {
   "name": "Bolts",
   "system": "Frame",
   "optional": false,
   "zones": [
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#c7ccd1",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "washer",
     "name": "Washers",
     "color": "#a9aeb4",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "titanium",
     "name": "Titanium bolts",
     "color": "#a89f94",
     "finish": "metallic",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock bolts",
     "brand": "Ebox",
     "family": "set",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-motor-mounting-bolts.html"
    }
   ]
  },
  "frontTire": {
   "name": "Front tire",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "tread",
     "name": "Tread blocks",
     "color": "#19191a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "carcass",
     "name": "Sidewall",
     "color": "#161617",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "valve",
     "name": "Valve stem",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 14 x 2.27 inch front tire",
     "brand": "Ebox",
     "family": "knobby",
     "params": {
      "pattern": "mx"
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.com/catalog/product/view/id/465/s/ebox-2-0-v2-electric-pit-bike/"
    }
   ]
  },
  "frontRim": {
   "name": "Front rim",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "rim",
     "name": "Rim",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 14 inch front rim",
     "brand": "Ebox",
     "family": "dropCentre",
     "params": {},
     "fit": "stock",
     "price": "£75.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/front-wheel-14-uk.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/front-wheel-14-uk.html"
    }
   ]
  },
  "frontSpokes": {
   "name": "Front spokes",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "spokes",
     "name": "Spokes or wheel center",
     "color": "#c6cace",
     "finish": "raw",
     "powder": true
    },
    {
     "id": "nipples",
     "name": "Spoke nipples",
     "color": "#cfd3d7",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "groove",
     "name": "Arm groove",
     "color": "#0c0c0d",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "web",
     "name": "Solid wheel center",
     "color": "#16181b",
     "finish": "gloss",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front spokes",
     "brand": "Ebox",
     "family": "laced",
     "params": {},
     "fit": "stock",
     "price": "£75.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/front-wheel-14-uk.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/front-wheel-14-uk.html"
    }
   ]
  },
  "frontHub": {
   "name": "Front hub",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "hub",
     "name": "Hub",
     "color": "#c4c4cc",
     "finish": "raw",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front hub",
     "brand": "Ebox",
     "family": "hub",
     "params": {},
     "fit": "stock",
     "price": "£75.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/front-wheel-14-uk.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/front-wheel-14-uk.html"
    }
   ]
  },
  "frontAxle": {
   "name": "Front axle",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "axle",
     "name": "Axle",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "nut",
     "name": "Axle nuts",
     "color": "#c3c7cb",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "spacers",
     "name": "Spacers",
     "color": "#c9cdd1",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front axle",
     "brand": "Ebox",
     "family": "axle",
     "params": {},
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/front-wheel-axle.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/front-wheel-axle.html"
    }
   ]
  },
  "rearTire": {
   "name": "Rear tire",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "tread",
     "name": "Tread blocks",
     "color": "#19191a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "carcass",
     "name": "Sidewall",
     "color": "#161617",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "valve",
     "name": "Valve stem",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 12 x 3 inch rear tire",
     "brand": "Ebox",
     "family": "knobby",
     "params": {
      "pattern": "mx"
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.com/catalog/product/view/id/465/s/ebox-2-0-v2-electric-pit-bike/"
    }
   ]
  },
  "rearRim": {
   "name": "Rear rim",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "rim",
     "name": "Rim",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 12 inch rear rim",
     "brand": "Ebox",
     "family": "dropCentre",
     "params": {},
     "fit": "stock",
     "price": "£75.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/rear-wheel-12-uk.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/rear-wheel-12-uk.html"
    }
   ]
  },
  "rearSpokes": {
   "name": "Rear spokes",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "spokes",
     "name": "Spokes or wheel center",
     "color": "#c6cace",
     "finish": "raw",
     "powder": true
    },
    {
     "id": "nipples",
     "name": "Spoke nipples",
     "color": "#cfd3d7",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "groove",
     "name": "Arm groove",
     "color": "#0c0c0d",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "web",
     "name": "Solid wheel center",
     "color": "#16181b",
     "finish": "gloss",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock rear spokes",
     "brand": "Ebox",
     "family": "laced",
     "params": {},
     "fit": "stock",
     "price": "£75.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/rear-wheel-12-uk.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/rear-wheel-12-uk.html"
    }
   ]
  },
  "rearHub": {
   "name": "Rear hub",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "hub",
     "name": "Hub",
     "color": "#c4c4cc",
     "finish": "raw",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock rear hub",
     "brand": "Ebox",
     "family": "hub",
     "params": {},
     "fit": "stock",
     "price": "£75.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/rear-wheel-12-uk.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/rear-wheel-12-uk.html"
    }
   ]
  },
  "rearAxle": {
   "name": "Rear axle",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "axle",
     "name": "Axle",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "nut",
     "name": "Axle nuts",
     "color": "#c3c7cb",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "spacers",
     "name": "Spacers",
     "color": "#c9cdd1",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock rear axle",
     "brand": "Ebox",
     "family": "axle",
     "params": {},
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/rear-wheel-axle.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/rear-wheel-axle.html"
    }
   ]
  },
  "frontDisc": {
   "name": "Front brake disc",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "track",
     "name": "Disc",
     "color": "#c3c7cb",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "carrier",
     "name": "Center carrier (two-piece discs)",
     "color": "#1b1c1f",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Disc bolts",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 180 mm front disc",
     "brand": "Ebox",
     "family": "wave",
     "params": {
      "dia": 180
     },
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-180mm-disc.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-180mm-disc.html"
    }
   ]
  },
  "rearDisc": {
   "name": "Rear brake disc",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "track",
     "name": "Disc",
     "color": "#c3c7cb",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "carrier",
     "name": "Center carrier (two-piece discs)",
     "color": "#1b1c1f",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Disc bolts",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 180 mm rear disc",
     "brand": "Ebox",
     "family": "wave",
     "params": {
      "dia": 180
     },
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-180mm-disc.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-180mm-disc.html"
    }
   ]
  },
  "frontCaliper": {
   "name": "Front brake caliper",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "body",
     "name": "Caliper",
     "color": "#1d1e21",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bracket",
     "name": "Bracket",
     "color": "#26282b",
     "finish": "anodised",
     "powder": true
    },
    {
     "id": "bolts",
     "name": "Bolts and pistons",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "pads",
     "name": "Pads",
     "color": "#2a2624",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "seal",
     "name": "Bleeder cap",
     "color": "#111112",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front hydraulic brake",
     "brand": "Ebox",
     "family": "caliper",
     "params": {},
     "fit": "stock",
     "price": "£45.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-front-brake-system-uk.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-front-brake-system-uk.html"
    }
   ]
  },
  "rearCaliper": {
   "name": "Rear brake caliper",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "body",
     "name": "Caliper",
     "color": "#1d1e21",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bracket",
     "name": "Bracket",
     "color": "#26282b",
     "finish": "anodised",
     "powder": true
    },
    {
     "id": "bolts",
     "name": "Bolts and pistons",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "pads",
     "name": "Pads",
     "color": "#2a2624",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "seal",
     "name": "Bleeder cap",
     "color": "#111112",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock rear hydraulic brake",
     "brand": "Ebox",
     "family": "caliper",
     "params": {},
     "fit": "stock",
     "price": "£45.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/rear-brake-system-uk.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/rear-brake-system-uk.html"
    }
   ]
  },
  "brakeHoses": {
   "name": "Brake hoses",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "front",
     "name": "Front hose",
     "color": "#141415",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "rear",
     "name": "Rear hose",
     "color": "#141415",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "fittings",
     "name": "Fittings and clips",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock brake hoses",
     "brand": "Ebox",
     "family": "ebox-v2:post",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": null
    }
   ]
  },
  "rearSprocket": {
   "name": "Rear sprocket",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "sprocket",
     "name": "Sprocket",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 70T rear sprocket",
     "brand": "Ebox",
     "family": "sprocket",
     "params": {
      "teeth": 70,
      "arms": 6
     },
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-rear-sprocket-70t.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-rear-sprocket-70t.html"
    }
   ]
  },
  "driveSprocket": {
   "name": "Front sprocket",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "sprocket",
     "name": "Sprocket",
     "color": "#a9adb2",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "retainer",
     "name": "Shaft and nut",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 11T front sprocket",
     "brand": "Ebox",
     "family": "sprocket",
     "params": {
      "teeth": 11
     },
     "fit": "stock",
     "price": "From £30.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-front-sprocket.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-front-sprocket.html"
    }
   ]
  },
  "chain": {
   "name": "Chain",
   "system": "Wheels and drive",
   "optional": false,
   "zones": [
    {
     "id": "outer",
     "name": "Outer plates",
     "color": "#b4b8bd",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "gold",
     "name": "Outer plates (gold chains)",
     "color": "#c79a35",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "inner",
     "name": "Inner plates",
     "color": "#8f9398",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "rollers",
     "name": "Rollers, pins and clip",
     "color": "#c3c7cb",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 219H chain",
     "brand": "Ebox",
     "family": "roller",
     "params": {
      "std": 219
     },
     "fit": "stock",
     "price": "£18.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/chain.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/chain.html"
    }
   ]
  },
  "fork": {
   "name": "Fork",
   "system": "Front end",
   "optional": false,
   "zones": [
    {
     "id": "outer",
     "name": "Outer tubes",
     "color": "#c4c4cc",
     "finish": "raw",
     "powder": true
    },
    {
     "id": "stanchion",
     "name": "Inner tubes",
     "color": "#c4c4cc",
     "finish": "chrome",
     "powder": false
    },
    {
     "id": "lower",
     "name": "Axle clamps",
     "color": "#1b1c1e",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "guard",
     "name": "Fork guards",
     "color": "#01b2d6",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "capR",
     "name": "Right cap",
     "color": "#c4161c",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "capL",
     "name": "Left cap",
     "color": "#1f5fd0",
     "finish": "anodised",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 600 mm inverted fork",
     "brand": "Ebox",
     "family": "ebox-v2:usd",
     "params": {
      "guards": "none"
     },
     "fit": "stock",
     "price": "£160.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-v2-fork-600mm.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v2-fork-600mm.html"
    }
   ]
  },
  "tripleClamps": {
   "name": "Triple clamps",
   "system": "Front end",
   "optional": false,
   "zones": [
    {
     "id": "clamps",
     "name": "Clamps",
     "color": "#c4c4cc",
     "finish": "raw",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock triple clamps with steerer",
     "brand": "Ebox",
     "family": "cast",
     "params": {},
     "fit": "stock",
     "price": "£60.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-triple-clamps-with-steerer.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-triple-clamps-with-steerer.html"
    }
   ]
  },
  "handlebar": {
   "name": "Handlebar",
   "system": "Front end",
   "optional": false,
   "zones": [
    {
     "id": "bar",
     "name": "Handlebar",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "pad",
     "name": "Bar pad",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "middle",
     "name": "Pad middle",
     "color": "#01b2d6",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock alloy handlebar",
     "brand": "Ebox",
     "family": "ebox-v2:block",
     "params": {
      "crossbar": false
     },
     "fit": "stock",
     "price": "£23.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-handle-bar-alloy.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-handle-bar-alloy.html"
    }
   ]
  },
  "risers": {
   "name": "Bar risers",
   "system": "Front end",
   "optional": false,
   "zones": [
    {
     "id": "risers",
     "name": "Risers",
     "color": "#c4c4cc",
     "finish": "raw",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock bar mount",
     "brand": "Ebox",
     "family": "block",
     "params": {},
     "fit": "stock",
     "price": "£20.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-handle-bar-risers-uk.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-handle-bar-risers-uk.html"
    }
   ]
  },
  "grips": {
   "name": "Grips",
   "system": "Front end",
   "optional": false,
   "zones": [
    {
     "id": "grip",
     "name": "Grips",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "rings",
     "name": "Rings",
     "color": "#1b1c1f",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "hardware",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock grips",
     "brand": "Ebox",
     "family": "ribs",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.com/catalog/product/view/id/465/s/ebox-2-0-v2-electric-pit-bike/"
    }
   ]
  },
  "leverL": {
   "name": "Left lever",
   "system": "Front end",
   "optional": false,
   "zones": [
    {
     "id": "body",
     "name": "Lever body",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "lever",
     "name": "Lever blade",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "lid",
     "name": "Fluid cap",
     "color": "#232427",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "adjuster",
     "name": "Reach adjuster",
     "color": "#1b1c1f",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "seals",
     "name": "Rubber and seals",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "hardware",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock rear brake lever",
     "brand": "Ebox",
     "family": "hydraulic",
     "params": {},
     "fit": "stock",
     "price": "£30.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/rear-brake-lever.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/rear-brake-lever.html"
    }
   ]
  },
  "leverR": {
   "name": "Right lever",
   "system": "Front end",
   "optional": false,
   "zones": [
    {
     "id": "body",
     "name": "Lever body",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "lever",
     "name": "Lever blade",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "lid",
     "name": "Fluid cap",
     "color": "#232427",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "adjuster",
     "name": "Reach adjuster",
     "color": "#1b1c1f",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "seals",
     "name": "Rubber and seals",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "hardware",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front brake lever",
     "brand": "Ebox",
     "family": "hydraulic",
     "params": {},
     "fit": "stock",
     "price": "£30.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/front-brake-lever.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/front-brake-lever.html"
    }
   ]
  },
  "throttle": {
   "name": "Throttle",
   "system": "Front end",
   "optional": false,
   "zones": [
    {
     "id": "housing",
     "name": "Housing",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "sleeve",
     "name": "Throttle tube",
     "color": "#26282b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "paddle",
     "name": "Thumb paddle",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "button",
     "name": "Button",
     "color": "#c4161c",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "seals",
     "name": "Rubber and seals",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "hardware",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock throttle kit",
     "brand": "Ebox",
     "family": "twist",
     "params": {},
     "fit": "stock",
     "price": "£35.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/throttle-kit.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/throttle-kit.html"
    }
   ]
  },
  "display": {
   "name": "Display",
   "system": "Front end",
   "optional": false,
   "zones": [
    {
     "id": "case",
     "name": "Frame",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "screen",
     "name": "Window",
     "color": "#0a0e13",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "readout",
     "name": "Lights",
     "color": "#58d86a",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "button",
     "name": "End light",
     "color": "#e23a2e",
     "finish": "gloss",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock battery indicator",
     "brand": "Ebox",
     "family": "ebox-v2:window",
     "params": {},
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://eboxelectric.co.uk/ebox-60-v-battery-indicator-uk.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-60-v-battery-indicator-uk.html"
    }
   ]
  },
  "keySwitch": {
   "name": "Key switch",
   "system": "Front end",
   "optional": false,
   "zones": [
    {
     "id": "pod",
     "name": "Lock plate and switch box",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "button",
     "name": "Switch button",
     "color": "#c4161c",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "rocker",
     "name": "Lamp switch",
     "color": "#2b2d31",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "cover",
     "name": "Ignition cover",
     "color": "#dfe3e8",
     "finish": "chrome",
     "powder": false
    },
    {
     "id": "barrel",
     "name": "Lock barrel",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "key",
     "name": "Key blade",
     "color": "#c6cad0",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "keyHead",
     "name": "Key head",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "seals",
     "name": "Rubber and seals",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "hardware",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock key switch",
     "brand": "Ebox",
     "family": "keyed",
     "params": {
      "box": false,
      "plate": false,
      "tilt": 0
     },
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-ignition-barrel-and-key.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-ignition-barrel-and-key.html"
    }
   ]
  },
  "numberPlate": {
   "name": "Front number plate",
   "system": "Front end",
   "optional": true,
   "zones": [
    {
     "id": "plate",
     "name": "Number board",
     "color": "#01b2d6",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "outline",
     "name": "Thin outline",
     "color": "#45e0c8",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "piece",
     "name": "Step piece",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "stay",
     "name": "Mounts",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "hardware",
     "name": "Bolt",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front plate",
     "brand": "Ebox",
     "family": "ebox-v2:step",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.com/catalog/product/view/id/465/s/ebox-2-0-v2-electric-pit-bike/"
    }
   ]
  },
  "frontFender": {
   "name": "Front fender",
   "system": "Front end",
   "optional": false,
   "zones": [
    {
     "id": "fender",
     "name": "Fender",
     "color": "#01b2d6",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "under",
     "name": "Underside and tongue",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front fender",
     "brand": "Ebox",
     "family": "ebox-v2:droop",
     "params": {},
     "fit": "stock",
     "price": "£45.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-white-plastics-uk.html",
     "note": "Sold as one set of plastics in white or black. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-white-plastics-uk.html"
    }
   ]
  },
  "motor": {
   "name": "Motor",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "case",
     "name": "Case",
     "color": "#8c898a",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "caps",
     "name": "Mounts",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "sticker",
     "name": "Round sticker",
     "color": "#f2c012",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "shaft",
     "name": "Shaft",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 60 V 2000 W motor",
     "brand": "Ebox",
     "family": "ebox-v2:can",
     "params": {},
     "fit": "stock",
     "price": "£200.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-60v-motor-2000w.html",
     "note": "Voltage, plug and current must match your bike. A wrong match can start a fire. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-60v-motor-2000w.html"
    }
   ]
  },
  "motorCover": {
   "name": "Motor cover",
   "system": "Power",
   "optional": true,
   "zones": [
    {
     "id": "cover",
     "name": "Motor plate",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock motor cover",
     "brand": "Ebox",
     "family": "ebox-v2:plate",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": null
    }
   ]
  },
  "battery": {
   "name": "Battery",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "case",
     "name": "Case",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "ends",
     "name": "Raised ribs",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 60 V 18.2 Ah battery",
     "brand": "Ebox",
     "family": "ebox-v2:block",
     "params": {},
     "fit": "stock",
     "price": "£410.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/60-v-battery.html",
     "note": "Voltage, plug and current must match your bike. A wrong match can start a fire. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/60-v-battery.html"
    }
   ]
  },
  "batteryTray": {
   "name": "Battery cover and mount",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "cover",
     "name": "Front cover",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "latch",
     "name": "Latches",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "tray",
     "name": "Tray",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock battery box",
     "brand": "Ebox",
     "family": "ebox-v2:front",
     "params": {},
     "fit": "stock",
     "price": "£20.00",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://eboxelectric.co.uk/ebox-60v-battery-box.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-60v-battery-box.html"
    }
   ]
  },
  "controller": {
   "name": "Controller",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "case",
     "name": "Case",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Brackets",
     "color": "#2b2a2f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "plugs",
     "name": "Plugs",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 42 A controller",
     "brand": "Ebox",
     "family": "ebox-v2:box",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Voltage, plug and current must match your bike. A wrong match can start a fire.",
     "kitId": null,
     "source": "https://eboxelectric.com/catalog/product/view/id/465/s/ebox-2-0-v2-electric-pit-bike/"
    }
   ]
  },
  "wiring": {
   "name": "Wiring",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "power",
     "name": "Motor cables",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "loom",
     "name": "Main loom",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "ground",
     "name": "Battery lead",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "clips",
     "name": "Clips",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock wiring",
     "brand": "Ebox",
     "family": "ebox-v2:loom",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.com/catalog/product/view/id/465/s/ebox-2-0-v2-electric-pit-bike/"
    }
   ]
  },
  "chargePort": {
   "name": "Charge port",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "cap",
     "name": "Cap",
     "color": "#1f5fd0",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "housing",
     "name": "Collar",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock charge port",
     "brand": "Ebox",
     "family": "ebox-v2:cap",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "The bike comes with a 67.2 V charger.",
     "kitId": null,
     "source": "https://eboxelectric.com/catalog/product/view/id/465/s/ebox-2-0-v2-electric-pit-bike/"
    }
   ]
  },
  "seat": {
   "name": "Seat",
   "system": "Body",
   "optional": false,
   "zones": [
    {
     "id": "top",
     "name": "Top",
     "color": "#333438",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "sides",
     "name": "Sides",
     "color": "#333438",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "ribs",
     "name": "Ribs",
     "color": "#2a2b2f",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "pan",
     "name": "Pan",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock seat",
     "brand": "Ebox",
     "family": "ebox-v2:dip",
     "params": {},
     "fit": "stock",
     "price": "£40.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-dirtbike-seat-uk.html",
     "note": "Seat height 660 mm. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-dirtbike-seat-uk.html"
    }
   ]
  },
  "sideShrouds": {
   "name": "Front side panels",
   "system": "Body",
   "optional": false,
   "zones": [
    {
     "id": "panel",
     "name": "Shrouds",
     "color": "#01b2d6",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "accent",
     "name": "Accent",
     "color": "#45e0c8",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "groove",
     "name": "Grooves",
     "color": "#131316",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "lid",
     "name": "Lid",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front side panels",
     "brand": "Ebox",
     "family": "ebox-v2:hook",
     "params": {},
     "fit": "stock",
     "price": "£45.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-white-plastics-uk.html",
     "note": "Sold as one set of plastics in white or black. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-white-plastics-uk.html"
    }
   ]
  },
  "sidePanels": {
   "name": "Rear side panels",
   "system": "Body",
   "optional": false,
   "zones": [
    {
     "id": "side",
     "name": "Side panels",
     "color": "#01b2d6",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "inset",
     "name": "Black stripe",
     "color": "#131316",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "accent",
     "name": "Accent line",
     "color": "#45e0c8",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock rear side panels",
     "brand": "Ebox",
     "family": "ebox-v2:wedge",
     "params": {},
     "fit": "stock",
     "price": "£45.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-white-plastics-uk.html",
     "note": "Sold as one set of plastics in white or black. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-white-plastics-uk.html"
    }
   ]
  },
  "tail": {
   "name": "Tail",
   "system": "Body",
   "optional": false,
   "zones": [
    {
     "id": "tail",
     "name": "Tail",
     "color": "#18191b",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "stripe",
     "name": "Side stripe",
     "color": "#01b2d6",
     "finish": "gloss",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock tail",
     "brand": "Ebox",
     "family": "ebox-v2:blade",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": null
    }
   ]
  },
  "rearFender": {
   "name": "Rear fender",
   "system": "Body",
   "optional": false,
   "zones": [
    {
     "id": "fender",
     "name": "Mud flap",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock rear fender",
     "brand": "Ebox",
     "family": "ebox-v2:flap",
     "params": {},
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-black-rear-fender.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-black-rear-fender.html"
    }
   ]
  },
  "graphics": {
   "name": "Graphics",
   "system": "Body",
   "optional": true,
   "zones": [
    {
     "id": "mark",
     "name": "Battery blocks",
     "color": "#45e0c8",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "mark2",
     "name": "Battery bars",
     "color": "#01b2d6",
     "finish": "gloss",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock graphics",
     "brand": "Ebox",
     "family": "ebox-v2:blocks",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.com/catalog/product/view/id/465/s/ebox-2-0-v2-electric-pit-bike/"
    },
    {
     "id": "ebox-v2-graphics-orange",
     "name": "V2 graphics, orange",
     "brand": "Ebox",
     "family": "ebox-v2:blocks",
     "params": {
      "colors": {
       "mark": {
        "hex": "#ff5001",
        "finish": "gloss"
       },
       "mark2": {
        "hex": "#9a999c",
        "finish": "gloss"
       }
      }
     },
     "fit": "confirmed",
     "price": "£30.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-v2-graphics-orange.html",
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v2-graphics-orange.html"
    },
    {
     "id": "ebox-v2-graphics-black",
     "name": "V2 graphics, black",
     "brand": "Ebox",
     "family": "ebox-v2:blocks",
     "params": {
      "colors": {
       "mark": {
        "hex": "#8a5e20",
        "finish": "satin"
       },
       "mark2": {
        "hex": "#131316",
        "finish": "gloss"
       }
      }
     },
     "fit": "confirmed",
     "price": "£30.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-v2-graphics-black.html",
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v2-graphics-black.html"
    }
   ]
  }
 },
 "pairs": []
};
