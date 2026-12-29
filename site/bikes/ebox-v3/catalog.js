/* Made by tools/make_bike_catalog.py from parts.json. Change the sources, not this file. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["ebox-v3"]=window.BIKE_DATA["ebox-v3"]||{};
window.BIKE_DATA["ebox-v3"].catalog = {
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
     "color": "#17181a",
     "finish": "gloss",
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
     "name": "Stock V3 double cradle frame",
     "brand": "Ebox",
     "family": "ebox-v3:cage",
     "params": {
      "gusset": 48
     },
     "fit": "stock",
     "price": "£150.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "190 mm wide. Wheelbase 980 mm. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "color": "#17181a",
     "finish": "gloss",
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
     "name": "Stock subframe",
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
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-v3-subframe",
     "name": "V3 subframe",
     "brand": "Ebox",
     "family": "loop",
     "params": {},
     "fit": "confirmed",
     "price": "£40.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-ebx-v3-subframe.html",
     "note": "Ebox names the V3 60, 60R and 72RS. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-ebx-v3-subframe.html"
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
     "color": "#17181a",
     "finish": "gloss",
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
     "family": "ebox-v3:leaf",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "color": "#c9c6c4",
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
      "coils": 6,
      "wire": 10
     },
     "fit": "stock",
     "price": "£40.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Progressive, 150 mm travel. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
    },
    {
     "id": "mount",
     "name": "Peg brackets",
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bare",
     "name": "Hinge pins and springs",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock foot pegs",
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
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-foot-peg-dropper-bar-190-mm",
     "name": "Foot peg dropper bar, 190 mm",
     "brand": "Ebox",
     "family": "fold",
     "params": {
      "type": "plat",
      "depth": 58,
      "rows": 3,
      "cols": 2,
      "pins": 6,
      "pinH": 5,
      "drop": 24
     },
     "fit": "confirmed",
     "price": "Price not listed",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-foot-peg-dropper-bars-3.html",
     "note": "Lowers your pegs. Ask if pegs are included. Pick the 190 mm size for the V3. The 72RS already has a lower bar.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-foot-peg-dropper-bars-3.html"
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
     "price": "£15.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "color": "#26282c",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Brackets",
     "color": "#17181a",
     "finish": "gloss",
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
     "family": "ebox-v3:pair",
     "params": {},
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "price": "£10.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "name": "Stock 60/100-14 dirt front tire",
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
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-60-100-14-dirt-tire",
     "name": "60/100-14 dirt tire",
     "brand": "Ebox",
     "family": "knobby",
     "params": {
      "pattern": "mx",
      "rimIn": 14,
      "width": 60
     },
     "fit": "confirmed",
     "price": "£30.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebx-14-upgraded-front-tyre.html",
     "note": "Ebox names the V3 60R and 72. Comes with a tube. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebx-14-upgraded-front-tyre.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "name": "Stock 80/100-12 dirt rear tire",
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
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-80-100-12-dirt-tire",
     "name": "80/100-12 dirt tire",
     "brand": "Ebox",
     "family": "knobby",
     "params": {
      "pattern": "mx",
      "rimIn": 12,
      "width": 80
     },
     "fit": "confirmed",
     "price": "£30.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebx-12-upgraded-rear-tyre.html",
     "note": "Ebox names the V3 60R and 72. Comes with a tube. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebx-12-upgraded-rear-tyre.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "4 bolts. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-180-mm-brake-disc-for-the-v3",
     "name": "180 mm brake disc for the V3",
     "brand": "Ebox",
     "family": "wave",
     "params": {
      "dia": 180
     },
     "fit": "confirmed",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebx-ebox-180mm-disc.html",
     "note": "One disc, fits front or rear. For the V3 only, not the V2. Have a mechanic check the brakes. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebx-ebox-180mm-disc.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "4 bolts. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-180-mm-brake-disc-for-the-v3",
     "name": "180 mm brake disc for the V3",
     "brand": "Ebox",
     "family": "wave",
     "params": {
      "dia": 180
     },
     "fit": "confirmed",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebx-ebox-180mm-disc.html",
     "note": "One disc, fits front or rear. For the V3 only, not the V2. Have a mechanic check the brakes. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebx-ebox-180mm-disc.html"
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
     "color": "#1b1c1e",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bracket",
     "name": "Bracket",
     "color": "#232426",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bolts",
     "name": "Bolts and pistons",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "pads",
     "name": "Pads",
     "color": "#3a3a3a",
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-front-brake-system",
     "name": "Front brake system",
     "brand": "Ebox",
     "family": "caliper",
     "params": {
      "big": true
     },
     "fit": "confirmed",
     "price": "£45.00",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://eboxelectric.co.uk/ebx-front-brake-system.html",
     "note": "Lever, hose and caliper for the V3. Have a mechanic check the brakes. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebx-front-brake-system.html"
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
     "color": "#1b1c1e",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bracket",
     "name": "Bracket",
     "color": "#232426",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bolts",
     "name": "Bolts and pistons",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "pads",
     "name": "Pads",
     "color": "#3a3a3a",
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-rear-brake-system",
     "name": "Rear brake system",
     "brand": "Ebox",
     "family": "caliper",
     "params": {
      "big": true
     },
     "fit": "confirmed",
     "price": "£45.00",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://eboxelectric.co.uk/ebx-rear-brake-system.html",
     "note": "Lever, hose, caliper and bracket for the V3. Have a mechanic check the brakes. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebx-rear-brake-system.html"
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
     "family": "ebox-v3:post",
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "For 219H chain. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "name": "Stock 10T front sprocket",
     "brand": "Ebox",
     "family": "sprocket",
     "params": {
      "teeth": 10
     },
     "fit": "stock",
     "price": "From £30.00",
     "priceFrom": true,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "For 219H chain. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-front-sprocket-10t",
     "name": "Front sprocket, 10T",
     "brand": "Ebox",
     "family": "sprocket",
     "params": {
      "teeth": 10
     },
     "fit": "confirmed",
     "price": "Price not listed",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-front-sprocket.html",
     "note": "Pick the EBX version for the V3. For 219H chain.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-front-sprocket.html"
    },
    {
     "id": "ebox-front-sprocket-11t",
     "name": "Front sprocket, 11T",
     "brand": "Ebox",
     "family": "sprocket",
     "params": {
      "teeth": 11
     },
     "fit": "confirmed",
     "price": "Price not listed",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-front-sprocket.html",
     "note": "Pick the EBX version for the V3. For 219H chain.",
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
     "color": "#b98f4a",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "inner",
     "name": "Inner plates",
     "color": "#a37d3e",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "rollers",
     "name": "Rollers, pins and clip",
     "color": "#8a6a36",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "gold",
     "name": "Outer plates (gold chains)",
     "color": "#b98f4a",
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "120 links. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "color": "#cfc6c4",
     "finish": "satin",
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
     "color": "#232528",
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
     "name": "Stock inverted fork",
     "brand": "Ebox",
     "family": "ebox-v3:usd",
     "params": {
      "guards": "none"
     },
     "fit": "stock",
     "price": "£160.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "150 mm travel. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "id": "crossbar",
     "name": "Crossbar and clamps",
     "color": "#c4c4cc",
     "finish": "raw",
     "powder": true
    },
    {
     "id": "pad",
     "name": "Bar pad",
     "color": "#2a2c30",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "middle",
     "name": "Pad middle",
     "color": "#565e60",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock handlebar",
     "brand": "Ebox",
     "family": "ebox-v3:braced",
     "params": {
      "crossbar": true
     },
     "fit": "stock",
     "price": "£23.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "72RS: 29.5 inches wide with a crossbar and pad. The 60R has a one-piece high bar without them. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "36 mm rise. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "brand": "Ebox",
     "family": "twist",
     "params": {},
     "fit": "stock",
     "price": "£35.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Full twist. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "name": "Stock color display",
     "brand": "Ebox",
     "family": "lcd",
     "params": {},
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Speed, 3 modes and fault codes. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-replacement-display",
     "name": "Replacement display",
     "brand": "Ebox",
     "family": "lcd",
     "params": {},
     "fit": "confirmed",
     "price": "£30.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebx-display-screen.html",
     "note": "Ebox names the V3 60, 60R and 72. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebx-display-screen.html"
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
     "name": "Stock ignition barrel and key",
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
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-replacement-key-switch",
     "name": "Replacement key switch",
     "brand": "Ebox",
     "family": "keyed",
     "params": {},
     "fit": "confirmed",
     "price": "£25.00",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://eboxelectric.co.uk/ebox-ebx-ignition-barrel-and-key.html",
     "note": "Comes with two keys. Ebox names the V3 60, 60R and 72. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-ebx-ignition-barrel-and-key.html"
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
     "id": "trim",
     "name": "Trim ring",
     "color": "#0f1012",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "mask",
     "name": "Mask",
     "color": "#17181a",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "lens",
     "name": "Lens",
     "color": "#dfeaf0",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "reflector",
     "name": "Reflector",
     "color": "#dfe3e8",
     "finish": "chrome",
     "powder": false
    },
    {
     "id": "lamp",
     "name": "Lamp",
     "color": "#fff6e6",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Bracket",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "battery",
     "name": "Battery pack",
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
     "name": "Stock LED headlight",
     "brand": "Ebox",
     "family": "bar",
     "params": {
      "w": 120,
      "h": 42,
      "leds": 5
     },
     "fit": "stock",
     "price": "£40.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "On the 72RS. The 60R comes without one. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-rs-headlight",
     "name": "RS headlight",
     "brand": "Ebox",
     "family": "baja",
     "params": {},
     "fit": "confirmed",
     "price": "£30.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebx-rs-headlight.html",
     "note": "Spare for the 72RS, or an add-on for the 60R. Comes with a bar switch and mounts. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebx-rs-headlight.html"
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
     "color": "#7f8388",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "outline",
     "name": "Thin outline",
     "color": "#2a2b2e",
     "finish": "satin",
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
     "family": "ebox-v3:step",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "color": "#363b3d",
     "finish": "satin",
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
     "family": "ebox-v3:droop",
     "params": {},
     "fit": "stock",
     "price": "£45.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "color": "#1b1c1f",
     "finish": "satin",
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
    },
    {
     "id": "phaseU",
     "name": "Phase lead U",
     "color": "#d9b21b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "phaseV",
     "name": "Phase lead V",
     "color": "#2f8f4a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "phaseW",
     "name": "Phase lead W",
     "color": "#2b62c4",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "leads",
     "name": "Cable glands",
     "color": "#141414",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock motor",
     "brand": "Ebox",
     "family": "ebox-v3:can",
     "params": {},
     "fit": "stock",
     "price": "£200.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "72RS: 6.3 kW peak. 60R: 5.2 kW peak. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-replacement-ebx-motor",
     "name": "Replacement EBX motor",
     "brand": "Ebox",
     "family": "stock",
     "params": {},
     "fit": "confirmed",
     "price": "Price not listed",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebx-motor.html",
     "note": "Choose 60R or 72RS. Voltage, plug and current must match your bike. A wrong match can start a fire.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebx-motor.html"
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
     "family": "ebox-v3:plate",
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
    },
    {
     "id": "handle",
     "name": "Carry handle",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "latch",
     "name": "Latch",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "plug",
     "name": "Discharge plug",
     "color": "#d9a21b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "gauge",
     "name": "Charge gauge",
     "color": "#1a3a2a",
     "finish": "gloss",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock battery",
     "brand": "Ebox",
     "family": "ebox-v3:block",
     "params": {},
     "fit": "stock",
     "price": "£410.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "72RS: 72 V 25 Ah. 60R: 60 V 26 Ah. Steel case. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-72rs-battery-72-v-25-ah",
     "name": "72RS battery, 72 V 25 Ah",
     "brand": "Ebox",
     "family": "stock",
     "params": {},
     "fit": "confirmed",
     "price": "£675.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebx-72-rs-battery.html",
     "note": "Only for the 72RS. Voltage, plug and current must match your bike. A wrong match can start a fire. Charge it only with the Ebox charger made for it. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebx-72-rs-battery.html"
    },
    {
     "id": "ebox-60r-battery-60-v-26-ah",
     "name": "60R battery, 60 V 26 Ah",
     "brand": "Ebox",
     "family": "stock",
     "params": {},
     "fit": "confirmed",
     "price": "£525.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebx-60r-26ah-battery.html",
     "note": "Only for the 60R. Voltage, plug and current must match your bike. A wrong match can start a fire. Charge it only with the Ebox charger made for it. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebx-60r-26ah-battery.html"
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
     "name": "Stock battery cover",
     "brand": "Ebox",
     "family": "ebox-v3:front",
     "params": {},
     "fit": "stock",
     "price": "£20.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "id": "cover",
     "name": "Silver cover",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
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
    },
    {
     "id": "ends",
     "name": "End plates",
     "color": "#8d9298",
     "finish": "raw",
     "powder": true
    },
    {
     "id": "bracket",
     "name": "Brackets",
     "color": "#1e1e1e",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "lugs",
     "name": "Copper terminals",
     "color": "#c77b3f",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock controller",
     "brand": "Ebox",
     "family": "ebox-v3:under",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "80 A.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-replacement-80-a-controller",
     "name": "Replacement 80 A controller",
     "brand": "Ebox",
     "family": "stock",
     "params": {},
     "fit": "confirmed",
     "price": "Price not listed",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/fardriver-controller-1.html",
     "note": "Choose 60R or 72RS. Voltage, plug and current must match your bike. A wrong match can start a fire.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/fardriver-controller-1.html"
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
     "color": "#d8571a",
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
     "family": "ebox-v3:loom",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "family": "ebox-v3:cap",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "color": "#26272a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "sides",
     "name": "Sides",
     "color": "#26272a",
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
     "family": "ebox-v3:dip",
     "params": {},
     "fit": "stock",
     "price": "£40.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "color": "#4b5254",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "accent",
     "name": "Accent",
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "groove",
     "name": "Grooves",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "lid",
     "name": "Lid",
     "color": "#1d1e21",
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
     "name": "Stock front side panels",
     "brand": "Ebox",
     "family": "ebox-v3:hook",
     "params": {},
     "fit": "stock",
     "price": "£45.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "color": "#4b5254",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "inset",
     "name": "Black stripe",
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "accent",
     "name": "Seat edge line",
     "color": "#1a1b1d",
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
     "brand": "Ebox",
     "family": "ebox-v3:wedge",
     "params": {},
     "fit": "stock",
     "price": "£45.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "stripe",
     "name": "Side stripe",
     "color": "#4b5254",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock tail",
     "brand": "Ebox",
     "family": "ebox-v3:blade",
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
     "family": "ebox-v3:flap",
     "params": {},
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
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
     "color": "#3f4546",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "mark2",
     "name": "Battery bars",
     "color": "#5b6365",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "base",
     "name": "Base layer",
     "color": "#f2f2f2",
     "finish": "gloss",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock graphics",
     "brand": "Ebox",
     "family": "ebox-v3:blocks",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72rs-black.html"
    },
    {
     "id": "ebox-72rs-graphics-kit",
     "name": "72RS graphics kit",
     "brand": "Ebox",
     "family": "kit",
     "params": {
      "colors": {
       "base": "#1e1e1e",
       "mark": "#4f5256",
       "mark2": "#f2f2f2"
      }
     },
     "fit": "confirmed",
     "price": "Price not listed",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-v3-72-graphics-kit.html",
     "note": "Stickers only. Colors are not listed on the page.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-v3-72-graphics-kit.html"
    },
    {
     "id": "ebox-60r-graphics-kit",
     "name": "60R graphics kit",
     "brand": "Ebox",
     "family": "kit",
     "params": {
      "colors": {
       "base": "#1e1e1e",
       "mark": "#4f5256",
       "mark2": "#f2f2f2"
      }
     },
     "fit": "confirmed",
     "price": "Price not listed",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-ebx-60r-graphics-kit-3.html",
     "note": "Stickers only. Colors are not listed on the page.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-ebx-60r-graphics-kit-3.html"
    }
   ]
  }
 },
 "pairs": []
};
