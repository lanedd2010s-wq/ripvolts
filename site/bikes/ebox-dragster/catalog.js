/* Made by tools/make_bike_catalog.py from parts.json. Change the sources, not this file. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["ebox-dragster"]=window.BIKE_DATA["ebox-dragster"]||{};
window.BIKE_DATA["ebox-dragster"].catalog = {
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
     "finish": "satin",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock rigid tube frame",
     "brand": "Ebox",
     "family": "ebox-dragster:loop",
     "params": {},
     "fit": "stock",
     "price": "£150.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-ebx-frame.html",
     "note": "A stiff frame with no rear suspension. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-ebx-frame.html"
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
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": true
    },
    {
     "id": "pins",
     "name": "Spikes and pins",
     "color": "#d5d9dd",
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
     "name": "Stock steel foot pegs",
     "brand": "Ebox",
     "family": "fold",
     "params": {
      "type": "saw",
      "depth": 62
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-steel-foot-pegs.html"
    },
    {
     "id": "megalith-foot-pegs",
     "name": "Megalith foot pegs",
     "brand": "Megalith",
     "family": "fold",
     "params": {
      "type": "plat",
      "depth": 58,
      "rows": 3,
      "cols": 2,
      "pins": 6,
      "pinH": 5
     },
     "fit": "confirmed",
     "price": "From £60.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/megalith-foot-peg.html",
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/megalith-foot-peg.html"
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
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "spring",
     "name": "Spring",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "bare",
     "name": "Spring pins",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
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
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-kickstand.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-kickstand.html"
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
     "name": "Guard",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bracket",
     "name": "Brackets",
     "color": "#17181a",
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
     "family": "ebox-dragster:bolt",
     "params": {},
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-chain-guard.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-chain-guard.html"
    }
   ]
  },
  "axleBlocks": {
   "name": "Axle blocks",
   "system": "Frame",
   "optional": false,
   "zones": [
    {
     "id": "plate",
     "name": "Axle plates",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "block",
     "name": "Blocks",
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
     "name": "Stock axle blocks",
     "brand": "Ebox",
     "family": "ebox-dragster:plates",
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
     "brand": "Ebox",
     "family": "ebox-dragster:street",
     "params": {
      "pattern": "street"
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-60-black.html"
    },
    {
     "id": "ebox-off-road-tire",
     "name": "Off-road tire",
     "brand": "Ebox",
     "family": "ebox-dragster:knobby",
     "params": {
      "pattern": "mx",
      "rimIn": 6,
      "width": 145
     },
     "fit": "confirmed",
     "price": "£40.00",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://eboxelectric.co.uk/dragster-tyres.html",
     "note": "Knobby tire from Ebox for the same wheels. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-tyres.html"
    },
    {
     "id": "dragster-road-wheels",
     "name": "Road wheel set",
     "brand": "Ebox",
     "family": "ebox-dragster:street",
     "params": {
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "£160.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-road-wheel-set-1.html",
     "note": "Both wheels with road tires. The shop is in the UK and the price is in British pounds.",
     "kitId": "dragster-road-wheels",
     "source": "https://eboxelectric.co.uk/dragster-road-wheel-set-1.html"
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
    },
    {
     "id": "lip",
     "name": "Machined lip",
     "color": "#d5d9de",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "holes",
     "name": "Spoke holes",
     "color": "#050505",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 6 inch front rim",
     "brand": "Ebox",
     "family": "dish",
     "params": {},
     "fit": "stock",
     "price": "£75.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-front-wheel.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-front-wheel.html"
    },
    {
     "id": "dragster-road-wheels",
     "name": "Road wheel set",
     "brand": "Ebox",
     "family": "dish",
     "params": {},
     "fit": "confirmed",
     "price": "£160.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-road-wheel-set-1.html",
     "note": "Both wheels with road tires. The shop is in the UK and the price is in British pounds.",
     "kitId": "dragster-road-wheels",
     "source": "https://eboxelectric.co.uk/dragster-road-wheel-set-1.html"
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
     "brand": "Ebox",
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
    },
    {
     "id": "dragster-road-wheels",
     "name": "Road wheel set",
     "brand": "Ebox",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "£160.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-road-wheel-set-1.html",
     "note": "Both wheels with road tires. The shop is in the UK and the price is in British pounds.",
     "kitId": "dragster-road-wheels",
     "source": "https://eboxelectric.co.uk/dragster-road-wheel-set-1.html"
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
     "url": "https://eboxelectric.co.uk/dragster-axle-front.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-axle-front.html"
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
     "brand": "Ebox",
     "family": "ebox-dragster:street",
     "params": {
      "pattern": "street"
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-60-black.html"
    },
    {
     "id": "ebox-off-road-tire",
     "name": "Off-road tire",
     "brand": "Ebox",
     "family": "ebox-dragster:knobby",
     "params": {
      "pattern": "mx",
      "rimIn": 6,
      "width": 145
     },
     "fit": "confirmed",
     "price": "£40.00",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://eboxelectric.co.uk/dragster-tyres.html",
     "note": "Knobby tire from Ebox for the same wheels. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-tyres.html"
    },
    {
     "id": "dragster-road-wheels",
     "name": "Road wheel set",
     "brand": "Ebox",
     "family": "ebox-dragster:street",
     "params": {
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "£160.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-road-wheel-set-1.html",
     "note": "Both wheels with road tires. The shop is in the UK and the price is in British pounds.",
     "kitId": "dragster-road-wheels",
     "source": "https://eboxelectric.co.uk/dragster-road-wheel-set-1.html"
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
    },
    {
     "id": "lip",
     "name": "Machined lip",
     "color": "#d5d9de",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "holes",
     "name": "Spoke holes",
     "color": "#050505",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 6 inch rear rim",
     "brand": "Ebox",
     "family": "dish",
     "params": {},
     "fit": "stock",
     "price": "£75.00",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://eboxelectric.co.uk/dragster-rear-wheel.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-rear-wheel.html"
    },
    {
     "id": "dragster-road-wheels",
     "name": "Road wheel set",
     "brand": "Ebox",
     "family": "dish",
     "params": {},
     "fit": "confirmed",
     "price": "£160.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-road-wheel-set-1.html",
     "note": "Both wheels with road tires. The shop is in the UK and the price is in British pounds.",
     "kitId": "dragster-road-wheels",
     "source": "https://eboxelectric.co.uk/dragster-road-wheel-set-1.html"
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
     "brand": "Ebox",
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
    },
    {
     "id": "dragster-road-wheels",
     "name": "Road wheel set",
     "brand": "Ebox",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "£160.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-road-wheel-set-1.html",
     "note": "Both wheels with road tires. The shop is in the UK and the price is in British pounds.",
     "kitId": "dragster-road-wheels",
     "source": "https://eboxelectric.co.uk/dragster-road-wheel-set-1.html"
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
     "url": "https://eboxelectric.co.uk/dragster-axle-rear-uk.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-axle-rear-uk.html"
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
     "color": "#b9bcc0",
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
     "name": "Stock 160 mm front disc",
     "brand": "eMOTO / Ebox",
     "family": "wave",
     "params": {
      "dia": 160
     },
     "fit": "stock",
     "price": 35,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://ebikesupershop.com/collections/ebox-parts/products/ebox-dragster-rotor-160mm-6-bolt-pattern-disc-brake-rotor-front-or-rear-stomp-ebox-dragster",
     "note": "Price is for one disc.",
     "kitId": null,
     "source": "https://ebikesupershop.com/collections/ebox-parts/products/ebox-dragster-rotor-160mm-6-bolt-pattern-disc-brake-rotor-front-or-rear-stomp-ebox-dragster"
    },
    {
     "id": "dragster-rs-suspension",
     "name": "Dragster RS suspension kit",
     "brand": "Ebox",
     "family": "wave",
     "params": {
      "dia": 180
     },
     "fit": "confirmed",
     "price": "£249.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-suspension-upgrade-kit-uk.html",
     "note": "Swaps the solid fork for one with springs. Fork, triple clamps, 35 mm risers, fork guards, axle, headlight bracket and a 180 mm brake disc are included. Have a mechanic fit it. The shop is in the UK and the price is in British pounds.",
     "kitId": "dragster-rs-suspension",
     "source": "https://eboxelectric.co.uk/dragster-suspension-upgrade-kit-uk.html"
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
     "color": "#b9bcc0",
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
     "name": "Stock 160 mm rear disc",
     "brand": "eMOTO / Ebox",
     "family": "wave",
     "params": {
      "dia": 160
     },
     "fit": "stock",
     "price": 35,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://ebikesupershop.com/collections/ebox-parts/products/ebox-dragster-rotor-160mm-6-bolt-pattern-disc-brake-rotor-front-or-rear-stomp-ebox-dragster",
     "note": "Price is for one disc.",
     "kitId": null,
     "source": "https://ebikesupershop.com/collections/ebox-parts/products/ebox-dragster-rotor-160mm-6-bolt-pattern-disc-brake-rotor-front-or-rear-stomp-ebox-dragster"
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
     "name": "Stock front brake system",
     "brand": "Ebox",
     "family": "caliper",
     "params": {},
     "fit": "stock",
     "price": "£45.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-front-brake-system-uk.html",
     "note": "Hydraulic disc brake. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-front-brake-system-uk.html"
    },
    {
     "id": "megalith-brakes",
     "name": "Megalith performance brake kit",
     "brand": "Megalith",
     "family": "caliper",
     "params": {
      "big": true
     },
     "fit": "confirmed",
     "price": "From £169.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/megalith-performance-brake-kit.html",
     "note": "Ask the shop what is in the kit. The shop is in the UK and the price is in British pounds.",
     "kitId": "megalith-brakes",
     "source": "https://eboxelectric.co.uk/megalith-performance-brake-kit.html"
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
     "name": "Stock rear brake system",
     "brand": "Ebox",
     "family": "caliper",
     "params": {},
     "fit": "stock",
     "price": "£45.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/rear-brake-system-uk.html",
     "note": "Hydraulic disc brake. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/rear-brake-system-uk.html"
    },
    {
     "id": "megalith-brakes",
     "name": "Megalith performance brake kit",
     "brand": "Megalith",
     "family": "caliper",
     "params": {
      "big": true
     },
     "fit": "confirmed",
     "price": "From £169.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/megalith-performance-brake-kit.html",
     "note": "Ask the shop what is in the kit. The shop is in the UK and the price is in British pounds.",
     "kitId": "megalith-brakes",
     "source": "https://eboxelectric.co.uk/megalith-performance-brake-kit.html"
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
     "family": "ebox-dragster:loop",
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
     "color": "#c3c7cb",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Sprocket bolts",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 55T rear sprocket",
     "brand": "Ebox",
     "family": "sprocket",
     "params": {
      "teeth": 55
     },
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-rear-sprocket-55t.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-rear-sprocket-55t.html"
    },
    {
     "id": "megalith-rear-sprocket-bronze",
     "name": "Megalith rear sprocket, bronze",
     "brand": "Megalith",
     "family": "sprocket",
     "params": {
      "style": "arms",
      "arms": 6,
      "colors": {
       "sprocket": {
        "hex": "#7d5a34",
        "finish": "satin"
       }
      }
     },
     "fit": "confirmed",
     "price": "From £55.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-megalith-sprocket-bronze.html",
     "note": "Ask the shop how many teeth it has. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-megalith-sprocket-bronze.html"
    },
    {
     "id": "megalith-rear-sprocket-black",
     "name": "Megalith rear sprocket, black",
     "brand": "Megalith",
     "family": "sprocket",
     "params": {
      "style": "arms",
      "arms": 6,
      "colors": {
       "sprocket": {
        "hex": "#17181a",
        "finish": "satin"
       }
      }
     },
     "fit": "confirmed",
     "price": "From £55.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-megalith-sprocket-black.html",
     "note": "Ask the shop how many teeth it has. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-megalith-sprocket-black.html"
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
     "note": "The first Dragster has 11 teeth and the Dragster 60 has 10. The shop is in the UK and the price is in British pounds.",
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
     "price": "£17.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-chain.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-chain.html"
    },
    {
     "id": "ebox-dragster-upgrade-chain",
     "name": "Dragster upgrade chain",
     "brand": "Ebox",
     "family": "roller",
     "params": {
      "std": 219
     },
     "fit": "confirmed",
     "price": "£65.00",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://eboxelectric.co.uk/ebox-upgrade-chain-123.html",
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-upgrade-chain-123.html"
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
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "stanchion",
     "name": "Inner tubes",
     "color": "#d5d9de",
     "finish": "chrome",
     "powder": false
    },
    {
     "id": "lower",
     "name": "Axle clamps",
     "color": "#26282b",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "guard",
     "name": "Fork guards",
     "color": "#1b1c1f",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "guardInsert",
     "name": "Guard insert",
     "color": "#17181b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "caps",
     "name": "Top caps",
     "color": "#1b1c1f",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "adjusters",
     "name": "Adjusters",
     "color": "#1b1c1f",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "decal",
     "name": "Guard decal",
     "color": "#e8e8e8",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "boots",
     "name": "Rubber boots",
     "color": "#17181a",
     "finish": "matte",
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
     "name": "Stock rigid fork",
     "brand": "Ebox",
     "family": "rigid",
     "params": {
      "cap": 36
     },
     "fit": "stock",
     "price": "£40.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-forks.html",
     "note": "A solid steel fork with no springs. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-forks.html"
    },
    {
     "id": "dragster-rs-suspension",
     "name": "Dragster RS suspension kit",
     "brand": "Ebox",
     "family": "usd",
     "params": {
      "adjusters": true,
      "rings": true,
      "guards": "both",
      "outerDia": 36,
      "stanchionDia": 28,
      "colors": {
       "outer": {
        "hex": "#7d5a34",
        "finish": "anodised"
       },
       "stanchion": {
        "hex": "#17181a",
        "finish": "satin"
       },
       "guard": {
        "hex": "#17181a",
        "finish": "satin"
       }
      }
     },
     "fit": "confirmed",
     "price": "£249.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-suspension-upgrade-kit-uk.html",
     "note": "Swaps the solid fork for one with springs. Fork, triple clamps, 35 mm risers, fork guards, axle, headlight bracket and a 180 mm brake disc are included. Have a mechanic fit it. The shop is in the UK and the price is in British pounds.",
     "kitId": "dragster-rs-suspension",
     "source": "https://eboxelectric.co.uk/dragster-suspension-upgrade-kit-uk.html"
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
     "name": "Stock clamps",
     "brand": "Ebox",
     "family": "flat",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-60-black.html"
    },
    {
     "id": "dragster-rs-suspension",
     "name": "Dragster RS suspension kit",
     "brand": "Ebox",
     "family": "billet",
     "params": {},
     "fit": "confirmed",
     "price": "£249.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-suspension-upgrade-kit-uk.html",
     "note": "Swaps the solid fork for one with springs. Fork, triple clamps, 35 mm risers, fork guards, axle, headlight bracket and a 180 mm brake disc are included. Have a mechanic fit it. The shop is in the UK and the price is in British pounds.",
     "kitId": "dragster-rs-suspension",
     "source": "https://eboxelectric.co.uk/dragster-suspension-upgrade-kit-uk.html"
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
     "name": "Crossbar",
     "color": "#17181b",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "pad",
     "name": "Bar pad",
     "color": "#4a4d52",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "padStrap",
     "name": "Pad straps",
     "color": "#101113",
     "finish": "matte",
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
     "name": "Stock steel handlebar",
     "brand": "Ebox",
     "family": "mx",
     "params": {
      "crossbar": true
     },
     "fit": "stock",
     "price": 61,
     "priceFrom": false,
     "stock": null,
     "url": "https://sandiego.ebikesupershop.com/products/emoto-handlebars-stomp-ebox-dragster-bars-stock",
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://sandiego.ebikesupershop.com/products/emoto-handlebars-stomp-ebox-dragster-bars-stock"
    },
    {
     "id": "megalith-bars",
     "name": "Megalith bars",
     "brand": "Megalith",
     "family": "mx",
     "params": {
      "crossbar": true
     },
     "fit": "confirmed",
     "price": "£59.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/megatlith-pitspeed-7075-handle-bar.html",
     "note": "Strong aluminum bar. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/megatlith-pitspeed-7075-handle-bar.html"
    },
    {
     "id": "megalith-bars-purple",
     "name": "Megalith bars, purple",
     "brand": "Megalith",
     "family": "mx",
     "params": {
      "colors": {
       "bar": {
        "hex": "#5b1b8f",
        "finish": "gloss"
       }
      }
     },
     "fit": "confirmed",
     "price": "£59.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/megatlith-pitspeed-7075-handlebar-purple-blue.html",
     "note": "Strong aluminum bar. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/megatlith-pitspeed-7075-handlebar-purple-blue.html"
    },
    {
     "id": "ebox-crookback-cruiser-bars",
     "name": "Crookback cruiser bars",
     "brand": "Ebox",
     "family": "mx",
     "params": {
      "crossbar": false,
      "width": 780,
      "rise": 160,
      "pullIn": 70,
      "pull": 100
     },
     "fit": "confirmed",
     "price": "£19.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/crookback-cruiser-bars.html",
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/crookback-cruiser-bars.html"
    },
    {
     "id": "for-bars",
     "name": "For+ bars",
     "brand": "For+",
     "family": "mx",
     "params": {},
     "fit": "confirmed",
     "price": "£79.00",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://eboxelectric.co.uk/for-plus-handle-bar.html",
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/for-plus-handle-bar.html"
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
     "name": "Stock cast risers",
     "brand": "Ebox",
     "family": "block",
     "params": {},
     "fit": "stock",
     "price": "£20.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-bar-riser.html",
     "note": "Cast alloy. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-bar-riser.html"
    },
    {
     "id": "dragster-rs-suspension",
     "name": "Dragster RS suspension kit",
     "brand": "Ebox",
     "family": "block",
     "params": {
      "clampDia": 22.2,
      "extra": 0
     },
     "fit": "confirmed",
     "price": "£249.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-suspension-upgrade-kit-uk.html",
     "note": "Swaps the solid fork for one with springs. Fork, triple clamps, 35 mm risers, fork guards, axle, headlight bracket and a 180 mm brake disc are included. Have a mechanic fit it. The shop is in the UK and the price is in British pounds.",
     "kitId": "dragster-rs-suspension",
     "source": "https://eboxelectric.co.uk/dragster-suspension-upgrade-kit-uk.html"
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
     "family": "fullWaffle",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-60-black.html"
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
     "note": "Rear brake is on the left lever. The shop is in the UK and the price is in British pounds.",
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
     "note": "Front brake is on the right lever. The shop is in the UK and the price is in British pounds.",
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
     "name": "Stock twist throttle kit",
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
     "name": "Stock TFT display",
     "brand": "Ebox",
     "family": "lcd",
     "params": {
      "w": 46
     },
     "fit": "stock",
     "price": "£30.00",
     "priceFrom": false,
     "stock": null,
     "url": "https://eboxelectric.co.uk/ebx-display-screen.html",
     "note": "This one is for the Dragster 60. The shop is in the UK and the price is in British pounds.",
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
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebx-rs-headlight.html"
    },
    {
     "id": "ebox-dawn-headlight",
     "name": "Dawn headlight",
     "brand": "Ebox",
     "family": "baja",
     "params": {},
     "fit": "confirmed",
     "price": "£60.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dawn-headlight.html",
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dawn-headlight.html"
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
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "field",
     "name": "Number board",
     "color": "#f2f2f0",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "hardware",
     "name": "Bolts",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front plate",
     "brand": "Ebox",
     "family": "ebox-dragster:shield",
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
     "id": "ebox-number-plate-set",
     "name": "Number plate set",
     "brand": "Ebox",
     "family": "ebox-dragster:board",
     "params": {},
     "fit": "confirmed",
     "price": "£20.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-numberboard-set.html",
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-numberboard-set.html"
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
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "caps",
     "name": "End caps",
     "color": "#17181a",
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
     "name": "Stock 60 V motor",
     "brand": "Ebox",
     "family": "ebox-dragster:can",
     "params": {},
     "fit": "stock",
     "price": "£200.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-60v-motor-2000w.html",
     "note": "3.6 kW for short bursts. The Dragster 60 has a different one. The shop is in the UK and the price is in British pounds.",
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
     "id": "mount",
     "name": "Motor mount",
     "color": "#17181a",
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
     "brand": "Ebox",
     "family": "ebox-dragster:cradle",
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
     "id": "lid",
     "name": "Lid",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "groove",
     "name": "Ribbed channel",
     "color": "#0f1011",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "handle",
     "name": "Handle",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "knob",
     "name": "Knob",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "ring",
     "name": "Knob ring",
     "color": "#1f6fd0",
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
     "family": "ebox-dragster:slab",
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
     "id": "tray",
     "name": "Battery foot",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "pads",
     "name": "Rubber pads",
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
     "name": "Stock battery cover and mount",
     "brand": "Ebox",
     "family": "ebox-dragster:gusset",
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
     "name": "Box",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "cover",
     "name": "Lid",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Clips",
     "color": "#17181a",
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
     "name": "Stock controller",
     "brand": "Ebox",
     "family": "ebox-dragster:box",
     "params": {},
     "fit": "stock",
     "price": "From £100.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/fardriver-controller-1.html",
     "note": "This one is for the Dragster 60. The first Dragster has a smaller one. Voltage, plug and current must match your bike. A wrong match can start a fire. The shop is in the UK and the price is in British pounds.",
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
     "name": "Motor cable",
     "color": "#e2560f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "loom",
     "name": "Loom",
     "color": "#17181a",
     "finish": "matte",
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
     "family": "ebox-dragster:loom",
     "params": {},
     "fit": "stock",
     "price": "£15.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/ebox-ebx-harness.html",
     "note": "This one is for the Dragster 60. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/ebox-ebx-harness.html"
    }
   ]
  },
  "chargePort": {
   "name": "Charge port",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "housing",
     "name": "Outlet",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "cap",
     "name": "Rubber cap",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "pins",
     "name": "Sockets",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock USB port",
     "brand": "Ebox",
     "family": "ebox-dragster:usb",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-usb-charger-port.html"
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
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "sides",
     "name": "Sides",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "thread",
     "name": "Stitching",
     "color": "#2a2b2e",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "pan",
     "name": "Base",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock Dragster 60 seat",
     "brand": "Ebox",
     "family": "ebox-dragster:bench",
     "params": {},
     "fit": "stock",
     "price": "£40.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-ebx-60-seat.html",
     "note": "Comes on the bike. The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-ebx-60-seat.html"
    },
    {
     "id": "ebox-dragster-rs-wedge-seat",
     "name": "Dragster RS wedge seat",
     "brand": "Ebox",
     "family": "ebox-dragster:wedge",
     "params": {},
     "fit": "confirmed",
     "price": "From £70.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-rs-wedge-seat.html",
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-rs-wedge-seat.html"
    }
   ]
  },
  "sidePanels": {
   "name": "Rear side panels",
   "system": "Body",
   "optional": false,
   "zones": [
    {
     "id": "plate",
     "name": "Boards",
     "color": "#17181a",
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
     "name": "Stock rear side panels",
     "brand": "Ebox",
     "family": "ebox-dragster:boards",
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
  "accessories": {
   "name": "Racks and bars",
   "system": "Body",
   "optional": true,
   "zones": [
    {
     "id": "bar",
     "name": "Bars",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "pad",
     "name": "Back pad",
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
     "id": "ball",
     "name": "Tow ball",
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "wheel",
     "name": "Wheels",
     "color": "#17181a",
     "finish": "matte",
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
     "id": "ebox-sissy-bar-and-rack",
     "name": "Sissy bar and rack",
     "brand": "Ebox",
     "family": "ebox-dragster:sissy",
     "params": {},
     "fit": "confirmed",
     "price": "£70.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-sissy-bar.html",
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-sissy-bar.html"
    },
    {
     "id": "ebox-carry-rack",
     "name": "Carry rack",
     "brand": "Ebox",
     "family": "ebox-dragster:rack",
     "params": {},
     "fit": "confirmed",
     "price": "£80.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-carry-rack.html",
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-carry-rack.html"
    },
    {
     "id": "ebox-tow-hitch-bar",
     "name": "Tow hitch bar",
     "brand": "Ebox",
     "family": "ebox-dragster:tow",
     "params": {},
     "fit": "confirmed",
     "price": "£50.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-tow-bar.html",
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-tow-bar.html"
    },
    {
     "id": "ebox-wheelie-bar",
     "name": "Wheelie bar",
     "brand": "Ebox",
     "family": "ebox-dragster:wheelie",
     "params": {},
     "fit": "confirmed",
     "price": "£50.00",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://eboxelectric.co.uk/dragster-wheelie-bar-uk.html",
     "note": "The shop is in the UK and the price is in British pounds.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-wheelie-bar-uk.html"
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
     "name": "Bands",
     "color": "#c4161c",
     "finish": "gloss",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock graphics",
     "brand": "Ebox",
     "family": "ebox-dragster:bands",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://eboxelectric.co.uk/dragster-60-black.html"
    }
   ]
  }
 },
 "pairs": [
  {
   "if": {
    "frontRim": "dragster-road-wheels"
   },
   "needs": {
    "frontTire": [
     "dragster-road-wheels"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontTire": "dragster-road-wheels"
   },
   "needs": {
    "frontRim": [
     "dragster-road-wheels"
    ]
   },
   "why": "These tires come fitted to their own wheels."
  },
  {
   "if": {
    "rearRim": "dragster-road-wheels"
   },
   "needs": {
    "rearTire": [
     "dragster-road-wheels"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearTire": "dragster-road-wheels"
   },
   "needs": {
    "rearRim": [
     "dragster-road-wheels"
    ]
   },
   "why": "These tires come fitted to their own wheels."
  },
  {
   "if": {
    "frontTire": "dragster-road-wheels"
   },
   "needs": {
    "frontHub": [
     "dragster-road-wheels"
    ],
    "rearRim": [
     "dragster-road-wheels"
    ],
    "rearHub": [
     "dragster-road-wheels"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontRim": "dragster-road-wheels"
   },
   "needs": {
    "frontHub": [
     "dragster-road-wheels"
    ],
    "rearRim": [
     "dragster-road-wheels"
    ],
    "rearHub": [
     "dragster-road-wheels"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontHub": "dragster-road-wheels"
   },
   "needs": {
    "frontRim": [
     "dragster-road-wheels"
    ],
    "rearRim": [
     "dragster-road-wheels"
    ],
    "rearHub": [
     "dragster-road-wheels"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearTire": "dragster-road-wheels"
   },
   "needs": {
    "frontRim": [
     "dragster-road-wheels"
    ],
    "frontHub": [
     "dragster-road-wheels"
    ],
    "rearHub": [
     "dragster-road-wheels"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearRim": "dragster-road-wheels"
   },
   "needs": {
    "frontRim": [
     "dragster-road-wheels"
    ],
    "frontHub": [
     "dragster-road-wheels"
    ],
    "rearHub": [
     "dragster-road-wheels"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearHub": "dragster-road-wheels"
   },
   "needs": {
    "frontRim": [
     "dragster-road-wheels"
    ],
    "frontHub": [
     "dragster-road-wheels"
    ],
    "rearRim": [
     "dragster-road-wheels"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontDisc": "dragster-rs-suspension"
   },
   "needs": {
    "fork": [
     "dragster-rs-suspension"
    ],
    "tripleClamps": [
     "dragster-rs-suspension"
    ],
    "risers": [
     "dragster-rs-suspension"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "fork": "dragster-rs-suspension"
   },
   "needs": {
    "frontDisc": [
     "dragster-rs-suspension"
    ],
    "tripleClamps": [
     "dragster-rs-suspension"
    ],
    "risers": [
     "dragster-rs-suspension"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "tripleClamps": "dragster-rs-suspension"
   },
   "needs": {
    "frontDisc": [
     "dragster-rs-suspension"
    ],
    "fork": [
     "dragster-rs-suspension"
    ],
    "risers": [
     "dragster-rs-suspension"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "risers": "dragster-rs-suspension"
   },
   "needs": {
    "frontDisc": [
     "dragster-rs-suspension"
    ],
    "fork": [
     "dragster-rs-suspension"
    ],
    "tripleClamps": [
     "dragster-rs-suspension"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontCaliper": "megalith-brakes"
   },
   "needs": {
    "rearCaliper": [
     "megalith-brakes"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearCaliper": "megalith-brakes"
   },
   "needs": {
    "frontCaliper": [
     "megalith-brakes"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "risers": "dragster-rs-suspension"
   },
   "needs": {
    "handlebar": []
   },
   "why": "This mount only takes 22.2 mm handlebars. There is no match on this list, so buy one separately."
  }
 ]
};
