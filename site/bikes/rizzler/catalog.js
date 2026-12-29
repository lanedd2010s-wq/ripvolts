/* Made by tools/make_bike_catalog.py from parts.json. Change the sources, not this file. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["rizzler"]=window.BIKE_DATA["rizzler"]||{};
window.BIKE_DATA["rizzler"].catalog = {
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
     "color": "#242426",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bare",
     "name": "Bearing cups",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock tubular steel frame",
     "brand": "Electro & Co",
     "family": "rizzler:loop",
     "params": {
      "gusset": false
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "color": "#242426",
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
     "brand": "Electro & Co",
     "family": "tubes",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "color": "#242426",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "caps",
     "name": "Pivot caps",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock rigid swingarm",
     "brand": "Electro & Co",
     "family": "rizzler:loop",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "color": "#17181a",
     "finish": "gloss",
     "powder": true
    },
    {
     "id": "body",
     "name": "Shock body",
     "color": "#1c1c1e",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "collar",
     "name": "Preload collars and knobs",
     "color": "#d2491e",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "reservoir",
     "name": "Reservoir",
     "color": "#1c1c1e",
     "finish": "anodised",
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
     "name": "Stock adjustable shock",
     "brand": "Electro & Co",
     "family": "coilover",
     "params": {
      "coils": 7,
      "res": "piggyback",
      "resLen": 62
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "color": "#b4b2af",
     "finish": "raw",
     "powder": true
    },
    {
     "id": "pins",
     "name": "Spikes and pins",
     "color": "#b4b2af",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock adjustable pegs",
     "brand": "Electro & Co",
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
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "brand": "Electro & Co",
     "family": "side",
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
     "name": "Stock MX axle blocks",
     "brand": "Electro & Co",
     "family": "blocks",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "brand": "Electro & Co",
     "family": "set",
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
     "name": "Stock 145/70-6 front tire",
     "brand": "Electro & Co",
     "family": "street",
     "params": {
      "pattern": "street"
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Shops disagree on the wheel size, so read it on your tire.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "name": "Wheel",
     "color": "#1b1c1e",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "nuts",
     "name": "Wheel nuts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 6 inch front rim",
     "brand": "Electro & Co",
     "family": "rizzler:pressed",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bearing",
     "name": "Bearings",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "seal",
     "name": "Bearing seals",
     "color": "#111112",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front hub",
     "brand": "Electro & Co",
     "family": "hub",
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
     "brand": "Electro & Co",
     "family": "axle",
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
     "name": "Stock 145/70-6 rear tire",
     "brand": "Electro & Co",
     "family": "street",
     "params": {
      "pattern": "street"
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Shops disagree on the wheel size, so read it on your tire.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "name": "Wheel",
     "color": "#1b1c1e",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "nuts",
     "name": "Wheel nuts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 6 inch rear rim",
     "brand": "Electro & Co",
     "family": "rizzler:pressed",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bearing",
     "name": "Bearings",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "seal",
     "name": "Bearing seals",
     "color": "#111112",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "carrier",
     "name": "Sprocket carrier",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock rear hub",
     "brand": "Electro & Co",
     "family": "hub",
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
     "brand": "Electro & Co",
     "family": "axle",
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
     "name": "Stock front disc",
     "brand": "Electro & Co",
     "family": "wave",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "name": "Stock rear disc",
     "brand": "Electro & Co",
     "family": "wave",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "name": "Stock front caliper",
     "brand": "Electro & Co",
     "family": "caliper",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "name": "Stock rear caliper",
     "brand": "Electro & Co",
     "family": "caliper",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "brand": "Electro & Co",
     "family": "rizzler:loop",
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
     "color": "#1b1c1e",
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
     "name": "Stock rear sprocket",
     "brand": "Electro & Co",
     "family": "rizzler:truss",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "name": "Stock front sprocket",
     "brand": "Electro & Co",
     "family": "sprocket",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "color": "#4a4b4e",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "inner",
     "name": "Inner plates",
     "color": "#3e3f42",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "rollers",
     "name": "Rollers, pins and clip",
     "color": "#6b6d71",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock chain",
     "brand": "Electro & Co",
     "family": "roller",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "color": "#1b1c1e",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "stanchion",
     "name": "Inner tubes",
     "color": "#c9cbcf",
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
     "color": "#1c1c1e",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "ring",
     "name": "Seal rings",
     "color": "#c39a3b",
     "finish": "anodised",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock inverted hydraulic fork",
     "brand": "Electro & Co",
     "family": "rizzler:usd",
     "params": {
      "guards": "none"
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "color": "#1d1e21",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "stem",
     "name": "Stem and nut",
     "color": "#aeb3b9",
     "finish": "raw",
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
     "name": "Stock triple clamps",
     "brand": "Electro & Co",
     "family": "cast",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "color": "#1b1c1e",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "crossbar",
     "name": "Crossbar",
     "color": "#1b1c1e",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "pad",
     "name": "Bar pad",
     "color": "#111113",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "padStrap",
     "name": "Pad straps",
     "color": "#1f2023",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock handlebar",
     "brand": "Electro & Co",
     "family": "rizzler:pad",
     "params": {
      "crossbar": true
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "caps",
     "name": "Bar caps",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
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
     "name": "Stock bar mount",
     "brand": "Electro & Co",
     "family": "block",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "brand": "Electro & Co",
     "family": "fullWaffle",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
    },
    {
     "id": "scott-radial-half-waffle-grips",
     "name": "SCOTT Radial half waffle grips",
     "brand": "SCOTT",
     "family": "halfWaffle",
     "params": {},
     "fit": "confirmed",
     "price": "From $10.00",
     "priceFrom": true,
     "stock": null,
     "url": "https://revrides.com/products/scott-radial-half-waffle-grip-for-e-moto-e-bikes-and-more-copy",
     "note": "The shop lists it for the Rizzler. Gray, black or orange.",
     "kitId": null,
     "source": "https://revrides.com/products/scott-radial-half-waffle-grip-for-e-moto-e-bikes-and-more-copy"
    },
    {
     "id": "scott-radial-full-waffle-grips",
     "name": "SCOTT Radial full waffle grips",
     "brand": "SCOTT",
     "family": "fullWaffle",
     "params": {},
     "fit": "confirmed",
     "price": "From $10.00",
     "priceFrom": true,
     "stock": null,
     "url": "https://revrides.com/products/scott-radial-full-waffle-grip-for-e-moto-e-bikes-and-more",
     "note": "The shop lists it for the Rizzler. Red, gray, black, blue or orange.",
     "kitId": null,
     "source": "https://revrides.com/products/scott-radial-full-waffle-grip-for-e-moto-e-bikes-and-more"
    },
    {
     "id": "scott-mellow-grips-with-donuts",
     "name": "SCOTT Mellow grips with donuts",
     "brand": "SCOTT",
     "family": "ribs",
     "params": {},
     "fit": "confirmed",
     "price": 13,
     "priceFrom": false,
     "stock": null,
     "url": "https://revrides.com/products/scott-mellow-donut-grip-for-e-moto-e-bikes-and-more",
     "note": "The shop lists it for the Rizzler. Eight color mixes. The 3D bike shows a simple pattern.",
     "kitId": null,
     "source": "https://revrides.com/products/scott-mellow-donut-grip-for-e-moto-e-bikes-and-more"
    },
    {
     "id": "scott-deuce-grips-with-donuts",
     "name": "SCOTT Deuce grips with donuts",
     "brand": "SCOTT",
     "family": "ribs",
     "params": {},
     "fit": "confirmed",
     "price": 13,
     "priceFrom": false,
     "stock": null,
     "url": "https://revrides.com/products/scott-duece-donut-grip-for-e-moto-e-bikes-and-more",
     "note": "The shop lists it for the Rizzler. Seven color mixes. The 3D bike shows a simple pattern.",
     "kitId": null,
     "source": "https://revrides.com/products/scott-duece-donut-grip-for-e-moto-e-bikes-and-more"
    },
    {
     "id": "scott-sx-ii-grips-with-donuts",
     "name": "SCOTT SX II grips with donuts",
     "brand": "SCOTT",
     "family": "fullWaffle",
     "params": {},
     "fit": "confirmed",
     "price": 13,
     "priceFrom": false,
     "stock": null,
     "url": "https://revrides.com/products/scott-sx-ii-donut-grip-for-e-moto-e-bikes-and-more",
     "note": "The shop lists it for the Rizzler. Diamond pattern, six color mixes.",
     "kitId": null,
     "source": "https://revrides.com/products/scott-sx-ii-donut-grip-for-e-moto-e-bikes-and-more"
    },
    {
     "id": "mika-metals-50-50-waffle-grips",
     "name": "Mika Metals 50/50 waffle grips",
     "brand": "Mika Metals",
     "family": "halfWaffle",
     "params": {},
     "fit": "confirmed",
     "price": 13.95,
     "priceFrom": false,
     "stock": null,
     "url": "https://revrides.com/products/50-50-waffle-mika-metals-grip-for-e-moto-e-bikes-and-more",
     "note": "The shop lists it for the Rizzler. Pink, blue, red or orange.",
     "kitId": null,
     "source": "https://revrides.com/products/50-50-waffle-mika-metals-grip-for-e-moto-e-bikes-and-more"
    },
    {
     "id": "vortex-medium-grips",
     "name": "Vortex medium grips",
     "brand": "Vortex",
     "family": "fullWaffle",
     "params": {},
     "fit": "confirmed",
     "price": 17.95,
     "priceFrom": false,
     "stock": null,
     "url": "https://revrides.com/products/vortex-medium-compound-grip-for-e-moto-e-bikes-and-more",
     "note": "The shop lists it for the Rizzler. Small pyramid pattern. Pink, black or gray.",
     "kitId": null,
     "source": "https://revrides.com/products/vortex-medium-compound-grip-for-e-moto-e-bikes-and-more"
    },
    {
     "id": "motocutz-half-waffle-bolt-on-grips",
     "name": "Motocutz half waffle bolt-on grips",
     "brand": "Motocutz",
     "family": "lockon",
     "params": {},
     "fit": "confirmed",
     "price": 24.95,
     "priceFrom": false,
     "stock": null,
     "url": "https://revrides.com/products/universal-half-waffle-single-side-bolt-on-grips-black",
     "note": "The shop lists it for the Rizzler. Black. Measure your handlebar and throttle tube first. The gray pair has its own page in the same shop.",
     "kitId": null,
     "source": "https://revrides.com/products/universal-half-waffle-single-side-bolt-on-grips-black"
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
     "name": "Stock left lever",
     "brand": "Electro & Co",
     "family": "hydraulic",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "name": "Stock right lever",
     "brand": "Electro & Co",
     "family": "hydraulic",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "name": "Stock throttle",
     "brand": "Electro & Co",
     "family": "twist",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "name": "Case",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bezel",
     "name": "Bezel",
     "color": "#0f1012",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "mount",
     "name": "Mount",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "screen",
     "name": "Screen",
     "color": "#0a0e13",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "readout",
     "name": "Readout",
     "color": "#dff3ff",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "icons",
     "name": "Dim icons",
     "color": "#3a4852",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "buttons",
     "name": "Buttons",
     "color": "#2b2d31",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "button",
     "name": "Mode button",
     "color": "#c4161c",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "seals",
     "name": "Rubber and seals",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock LCD display",
     "brand": "Electro & Co",
     "family": "lcd",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "brand": "Electro & Co",
     "family": "keyed",
     "params": {
      "box": false,
      "plate": false,
      "tilt": 0
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
    }
   ]
  },
  "headlight": {
   "name": "Headlight",
   "system": "Front end",
   "optional": true,
   "zones": [
    {
     "id": "housing",
     "name": "Housing",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bracket",
     "name": "Bracket",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock headlight",
     "brand": "Electro & Co",
     "family": "bar",
     "params": {
      "h": 46,
      "leds": 6
     },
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
  "numberPlate": {
   "name": "Front number plate",
   "system": "Front end",
   "optional": true,
   "zones": [
    {
     "id": "plate",
     "name": "Shield",
     "color": "#1c1c1e",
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
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "field",
     "name": "Number field",
     "color": "#424549",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "louvres",
     "name": "Louvres",
     "color": "#101113",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front plate",
     "brand": "Electro & Co",
     "family": "rizzler:shield",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": null
    },
    {
     "id": "motocutz-og-front-number-plate",
     "name": "Motocutz OG front number plate",
     "brand": "Motocutz",
     "family": "shield",
     "params": {},
     "fit": "confirmed",
     "price": 35.95,
     "priceFrom": false,
     "stock": null,
     "url": "https://revrides.com/products/og-motocutz-front-number-plate-black",
     "note": "The shop lists it for the Rizzler. Black. Check that it clears your brake hose and headlight before you order.",
     "kitId": null,
     "source": "https://revrides.com/products/og-motocutz-front-number-plate-black"
    },
    {
     "id": "motocutz-vented-front-number-plate",
     "name": "Motocutz vented front number plate",
     "brand": "Motocutz",
     "family": "vented",
     "params": {},
     "fit": "confirmed",
     "price": 69.95,
     "priceFrom": false,
     "stock": null,
     "url": "https://revrides.com/products/motocutz-vented-front-number-plate",
     "note": "The shop lists it for the Rizzler. Check that it clears your brake hose and headlight before you order.",
     "kitId": null,
     "source": "https://revrides.com/products/motocutz-vented-front-number-plate"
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
     "color": "#1c1c1e",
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
     "name": "Stock front fender",
     "brand": "Electro & Co",
     "family": "rizzler:bill",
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
  "mirrors": {
   "name": "Mirrors",
   "system": "Front end",
   "optional": true,
   "zones": [
    {
     "id": "shell",
     "name": "Shell",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "glass",
     "name": "Mirror",
     "color": "#dfe6ec",
     "finish": "chrome",
     "powder": false
    },
    {
     "id": "arm",
     "name": "Arm",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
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
     "id": "none",
     "name": "None",
     "brand": null,
     "family": null,
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "The stock bike is shown without one.",
     "kitId": null,
     "source": null
    },
    {
     "id": "rockbros-handlebar-mirror",
     "name": "ROCKBROS handlebar mirror",
     "brand": "ROCKBROS",
     "family": "round",
     "params": {},
     "fit": "confirmed",
     "price": "From $24.99",
     "priceFrom": true,
     "stock": null,
     "url": "https://revrides.com/products/anti-glare-bike-handlebar-mirror",
     "note": "The shop lists it for the Rizzler. Clamps on bars from 21 to 31.8 mm thick. Sold for the left, the right or both sides.",
     "kitId": null,
     "source": "https://revrides.com/products/anti-glare-bike-handlebar-mirror"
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
     "color": "#1b1c1e",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "caps",
     "name": "End caps",
     "color": "#1b1c1e",
     "finish": "satin",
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
     "id": "leads",
     "name": "Cable glands",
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
     "name": "Stock E&C motor",
     "brand": "Electro & Co",
     "family": "rizzler:can",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "5 kW for short bursts.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "name": "Motor plates",
     "color": "#242426",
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
     "name": "Stock motor cover",
     "brand": "Electro & Co",
     "family": "rizzler:plates",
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
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "ends",
     "name": "Side plates",
     "color": "#1f1f21",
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
     "name": "Stock 60 V 26 Ah battery",
     "brand": "Electro & Co",
     "family": "rizzler:block",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Voltage, plug and current must match your bike. A wrong match can start a fire.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "name": "Battery covers",
     "color": "#2a282b",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "stripe",
     "name": "Stripe",
     "color": "#4a484d",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "groove",
     "name": "Grooves",
     "color": "#0f0f10",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "nose",
     "name": "Front box and rear case",
     "color": "#1c1c1e",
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
     "name": "Stock battery cover and mount",
     "brand": "Electro & Co",
     "family": "rizzler:covers",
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
  "controller": {
   "name": "Controller",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "case",
     "name": "Case",
     "color": "#1b1c1e",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Brackets",
     "color": "#242426",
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
     "name": "Stock controller",
     "brand": "Electro & Co",
     "family": "rizzler:fins",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Voltage, plug and current must match your bike. A wrong match can start a fire.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "color": "#d9541e",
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
     "id": "signal",
     "name": "Tail light lead",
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
     "brand": "Electro & Co",
     "family": "rizzler:leads",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "name": "Rubber plug",
     "color": "#121213",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "housing",
     "name": "Socket",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock charge port",
     "brand": "Electro & Co",
     "family": "rizzler:plug",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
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
     "color": "#19191b",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "sides",
     "name": "Sides",
     "color": "#19191b",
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
     "name": "Stock foam seat with quick release",
     "brand": "Electro & Co",
     "family": "rizzler:bench",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "It comes off fast and has storage under it.",
     "kitId": null,
     "source": "https://www.gopowersports.com/electro-co-etm-rtr-sport-electric-pit-bike/"
    }
   ]
  },
  "sideShrouds": {
   "name": "Front side panels",
   "system": "Body",
   "optional": false,
   "zones": [
    {
     "id": "tank",
     "name": "Lid",
     "color": "#1c1c1e",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "panel",
     "name": "Upper side panels",
     "color": "#1c1c1e",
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
     "brand": "Electro & Co",
     "family": "rizzler:lid",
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
  "sidePanels": {
   "name": "Rear side panels",
   "system": "Body",
   "optional": false,
   "zones": [
    {
     "id": "side",
     "name": "Seat box",
     "color": "#1c1c1e",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "inset",
     "name": "Side faces",
     "color": "#202022",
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
     "name": "Stock rear side panels",
     "brand": "Electro & Co",
     "family": "rizzler:box",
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
     "name": "Fender",
     "color": "#1c1c1e",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "flap",
     "name": "Inner guard",
     "color": "#1c1c1e",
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
     "brand": "Electro & Co",
     "family": "rizzler:blade",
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
  "taillight": {
   "name": "Tail light",
   "system": "Body",
   "optional": true,
   "zones": [
    {
     "id": "lens",
     "name": "Lens",
     "color": "#c8141a",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "leds",
     "name": "Lights",
     "color": "#ff5a50",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "housing",
     "name": "Housing",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Bracket",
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
     "name": "Stock tail light",
     "brand": "Electro & Co",
     "family": "rizzler:block",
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
  }
 },
 "pairs": []
};
