/* Made by tools/make_bike_catalog.py from parts.json. Change the sources, not this file. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["arctic-leopard-xe"]=window.BIKE_DATA["arctic-leopard-xe"]||{};
window.BIKE_DATA["arctic-leopard-xe"].catalog = {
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
     "color": "#1f2022",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "rails",
     "name": "Seat rails",
     "color": "#17181a",
     "finish": "matte",
     "powder": true
    },
    {
     "id": "web",
     "name": "Inner walls",
     "color": "#141517",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bare",
     "name": "Bare metal",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock frame",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:cast",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Aluminum alloy, says the manual.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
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
     "color": "#1b1c1e",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "armLine",
     "name": "Pressed line",
     "color": "#232427",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "slider",
     "name": "Chain slider",
     "color": "#151517",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bare",
     "name": "Bare metal",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock swingarm",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:forged",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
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
     "color": "#cf2a24",
     "finish": "gloss",
     "powder": true
    },
    {
     "id": "body",
     "name": "Body",
     "color": "#1a1b1d",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "reservoir",
     "name": "Reservoir",
     "color": "#1a1b1d",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "collar",
     "name": "Spring seats",
     "color": "#2a2c2f",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "adjuster",
     "name": "Adjusters",
     "color": "#2438c8",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "shaft",
     "name": "Shaft",
     "color": "#dfe3e7",
     "finish": "chrome",
     "powder": false
    },
    {
     "id": "bump",
     "name": "Bump stop",
     "color": "#151517",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bare",
     "name": "Bare metal",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "sleeve",
     "name": "Shock sleeve",
     "color": "#151517",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock KKE rear shock",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:piggy",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Adjustable three ways.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "sirris-r38-rear-shock",
     "name": "R38 rear shock",
     "brand": "Sirris",
     "family": "coilover",
     "params": {
      "adjust": true,
      "coils": 8,
      "wire": 9
     },
     "fit": "confirmed",
     "price": 899,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/r38-2sc-arctic-leopard-xe-pro-s-enduro-r",
     "note": "Needs the TMB linkage made for it, sold separately. It does not work with the stock linkage.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/r38-2sc-arctic-leopard-xe-pro-s-enduro-r"
    }
   ]
  },
  "linkage": {
   "name": "Shock linkage",
   "system": "Frame",
   "optional": false,
   "zones": [
    {
     "id": "link",
     "name": "Rocker and links",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bare",
     "name": "Bare metal",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#c7ccd1",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock shock linkage",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:rocker",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "The manual calls the rear suspension multi-link.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "tmb-linkage-for-the-sirris-r38-shock",
     "name": "TMB linkage for the Sirris R38 shock",
     "brand": "TMB",
     "family": "arctic-leopard-xe:rocker",
     "params": {
      "colors": {
       "link": {
        "hex": "#17181a",
        "finish": "anodised"
       }
      },
      "billet": true
     },
     "fit": "confirmed",
     "price": 125,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/tmb-linkage-for-sirris-r38-arctic-leopard-xe-pro-s-enduro-r",
     "note": "Only works with the Sirris R38 shock, not the stock shock.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/tmb-linkage-for-sirris-r38-arctic-leopard-xe-pro-s-enduro-r"
    },
    {
     "id": "heavy-hitter-billet-racing-triangle",
     "name": "Heavy Hitter billet racing triangle",
     "brand": "Heavy Hitter",
     "family": "arctic-leopard-xe:rocker",
     "params": {
      "colors": {
       "link": {
        "hex": "#17181a",
        "finish": "anodised"
       }
      },
      "billet": true
     },
     "fit": "confirmed",
     "price": 176.89,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://gritshift.com/products/heavy-hitter-arctic-xe-pro-billet-racing-triangle",
     "note": "Replaces the stock triangle.",
     "kitId": null,
     "source": "https://gritshift.com/products/heavy-hitter-arctic-xe-pro-billet-racing-triangle"
    }
   ]
  },
  "skidPlate": {
   "name": "Skid plate",
   "system": "Frame",
   "optional": true,
   "zones": [
    {
     "id": "plate",
     "name": "Belly guard",
     "color": "#17181a",
     "finish": "matte",
     "powder": true
    },
    {
     "id": "skid",
     "name": "Skid",
     "color": "#26282b",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "vents",
     "name": "Vents",
     "color": "#0c0d0e",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock belly guard",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:belly",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
    },
    {
     "id": "tmb-heavy-duty-bash-plate",
     "name": "TMB heavy duty bash plate",
     "brand": "TMB",
     "family": "arctic-leopard-xe:belly",
     "params": {
      "wide": 5,
      "th": 5,
      "skid": true
     },
     "fit": "confirmed",
     "price": 200,
     "priceFrom": false,
     "stock": null,
     "url": "https://chargedcycleworks.com/products/tmb-heavy-duty-bash-plate-arctic-leopard-xe-pro-s",
     "note": "Steel with a plastic skid under it.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/tmb-heavy-duty-bash-plate-arctic-leopard-xe-pro-s"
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
     "name": "Pegs",
     "color": "#8b9095",
     "finish": "raw",
     "powder": true
    },
    {
     "id": "mount",
     "name": "Mounts",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bare",
     "name": "Bare metal",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock foot pegs",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:saw",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "tmb-adjustable-foot-peg-mounts",
     "name": "TMB adjustable foot peg mounts",
     "brand": "TMB",
     "family": "arctic-leopard-xe:saw",
     "params": {},
     "fit": "confirmed",
     "price": 255,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/tmb-adjustable-footpeg-mounts-arctic-leopard-xe-pro-vetra",
     "note": "Mounts only, you keep your pegs. Moves them up to 40 mm down or 6 mm up.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/tmb-adjustable-footpeg-mounts-arctic-leopard-xe-pro-vetra"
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
     "name": "Kickstand",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bare",
     "name": "Spring and bolt",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock kickstand",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:folded",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "On the left.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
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
     "name": "Chain guard",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock chain guard",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:blade",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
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
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "marks",
     "name": "Marks",
     "color": "#8f949a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bare",
     "name": "Bare metal",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock axle blocks",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:cheeks",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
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
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:set",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
    },
    {
     "id": "heavy-hitter-linkage-and-shock-bolt-kit",
     "name": "Heavy Hitter linkage and shock bolt kit",
     "brand": "Heavy Hitter",
     "family": "set",
     "params": {
      "head": "socket"
     },
     "fit": "confirmed",
     "price": 59.99,
     "priceFrom": false,
     "stock": null,
     "url": "https://gritshift.com/products/heavy-hitter-arctic-xe-pro-linkage-triangle-shock-bolt-upgrade-kit-300m",
     "note": "Five bolts and five nuts.",
     "kitId": null,
     "source": "https://gritshift.com/products/heavy-hitter-arctic-xe-pro-linkage-triangle-shock-bolt-upgrade-kit-300m"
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
     "name": "Stock 80/100-21 front tire",
     "brand": "Arctic Leopard",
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
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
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
     "finish": "gloss",
     "powder": true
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
     "name": "Stock 21 inch front rim",
     "brand": "Arctic Leopard",
     "family": "dropCentre",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Straight-pull hub.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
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
     "name": "Spokes",
     "color": "#1d1e20",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "nipples",
     "name": "Nipples",
     "color": "#1d1e20",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "groove",
     "name": "Groove",
     "color": "#0c0c0d",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front spokes",
     "brand": "Arctic Leopard",
     "family": "laced",
     "params": {
      "count": 36
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Straight-pull hub.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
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
     "brand": "Arctic Leopard",
     "family": "hub",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Straight-pull hub.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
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
     "brand": "Arctic Leopard",
     "family": "axle",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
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
     "name": "Stock 100/90-18 rear tire",
     "brand": "Arctic Leopard",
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
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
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
     "finish": "gloss",
     "powder": true
    },
    {
     "id": "holes",
     "name": "Spoke holes",
     "color": "#050505",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "lip",
     "name": "Machined lip",
     "color": "#d5d9de",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 18 inch rear rim",
     "brand": "Arctic Leopard",
     "family": "dropCentre",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Straight-pull hub.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
    },
    {
     "id": "tb-16-rear",
     "name": "Factory 16 inch rear wheel",
     "brand": "Arctic Leopard",
     "family": "dropCentre",
     "params": {
      "rimIn": 16
     },
     "fit": "confirmed",
     "price": 280,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://tbelectricmoto.com/products/16in-wheel-upgrade-for-vetra-and-arctic-leopard-xe",
     "note": "Wheel only, with a black or red hub. Needs a 16 in tire.",
     "kitId": "tb-16-rear",
     "source": "https://tbelectricmoto.com/products/16in-wheel-upgrade-for-vetra-and-arctic-leopard-xe"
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
     "name": "Spokes",
     "color": "#1d1e20",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "nipples",
     "name": "Nipples",
     "color": "#1d1e20",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "groove",
     "name": "Groove",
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
     "brand": "Arctic Leopard",
     "family": "laced",
     "params": {
      "count": 36
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Straight-pull hub.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
    },
    {
     "id": "tb-16-rear",
     "name": "Factory 16 inch rear wheel",
     "brand": "Arctic Leopard",
     "family": "laced",
     "params": {},
     "fit": "confirmed",
     "price": 280,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://tbelectricmoto.com/products/16in-wheel-upgrade-for-vetra-and-arctic-leopard-xe",
     "note": "Wheel only, with a black or red hub. Needs a 16 in tire.",
     "kitId": "tb-16-rear",
     "source": "https://tbelectricmoto.com/products/16in-wheel-upgrade-for-vetra-and-arctic-leopard-xe"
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
     "brand": "Arctic Leopard",
     "family": "hub",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Straight-pull hub.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
    },
    {
     "id": "tb-16-rear",
     "name": "Factory 16 inch rear wheel",
     "brand": "Arctic Leopard",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": 280,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://tbelectricmoto.com/products/16in-wheel-upgrade-for-vetra-and-arctic-leopard-xe",
     "note": "Wheel only, with a black or red hub. Needs a 16 in tire.",
     "kitId": "tb-16-rear",
     "source": "https://tbelectricmoto.com/products/16in-wheel-upgrade-for-vetra-and-arctic-leopard-xe"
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
     "brand": "Arctic Leopard",
     "family": "axle",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "heavy-hitter-rear-axle-bolt",
     "name": "Heavy Hitter rear axle bolt",
     "brand": "Heavy Hitter",
     "family": "axle",
     "params": {},
     "fit": "confirmed",
     "price": 69.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://gritshift.com/products/heavy-hitter-arctic-xe-pro-rear-axle-bolt-300m",
     "note": "15 mm, same length as stock, with nut.",
     "kitId": null,
     "source": "https://gritshift.com/products/heavy-hitter-arctic-xe-pro-rear-axle-bolt-300m"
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
     "color": "#cdd0d3",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 220 mm front disc",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:triangles",
     "params": {
      "dia": 220
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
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
     "color": "#cdd0d3",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "carrier",
     "name": "Center carrier (two-piece discs)",
     "color": "#1b1c1f",
     "finish": "anodised",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 220 mm rear disc",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:triangles",
     "params": {
      "dia": 220
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "heavy-hitter-220-mm-rear-disc",
     "name": "Heavy Hitter 220 mm rear disc",
     "brand": "Heavy Hitter",
     "family": "wave",
     "params": {
      "dia": 220
     },
     "fit": "confirmed",
     "price": 46.89,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://gritshift.com/products/heavy-hitter-220mm-rear-brake-rotor",
     "note": "3 mm thick.",
     "kitId": null,
     "source": "https://gritshift.com/products/heavy-hitter-220mm-rear-brake-rotor"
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
     "name": "Stock 4-piston front caliper",
     "brand": "Arctic Leopard",
     "family": "caliper",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "formula-eb9",
     "name": "EB9 brake set",
     "brand": "Formula",
     "family": "caliper",
     "params": {
      "big": true
     },
     "fit": "confirmed",
     "price": 779,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/formula-eb9",
     "note": "Full front and rear set. Pick the 90 mm version for this bike.",
     "kitId": "formula-eb9",
     "source": "https://chargedcycleworks.com/products/formula-eb9"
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
     "name": "Stock 4-piston rear caliper",
     "brand": "Arctic Leopard",
     "family": "caliper",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "formula-eb9",
     "name": "EB9 brake set",
     "brand": "Formula",
     "family": "caliper",
     "params": {
      "big": true
     },
     "fit": "confirmed",
     "price": 779,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/formula-eb9",
     "note": "Full front and rear set. Pick the 90 mm version for this bike.",
     "kitId": "formula-eb9",
     "source": "https://chargedcycleworks.com/products/formula-eb9"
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
     "brand": "Arctic Leopard",
     "family": "hoses",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "formula-eb9",
     "name": "EB9 brake set",
     "brand": "Formula",
     "family": "hoses",
     "params": {},
     "fit": "confirmed",
     "price": 779,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/formula-eb9",
     "note": "Full front and rear set. Pick the 90 mm version for this bike.",
     "kitId": "formula-eb9",
     "source": "https://chargedcycleworks.com/products/formula-eb9"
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
     "name": "Rear sprocket",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 48T rear sprocket",
     "brand": "Arctic Leopard",
     "family": "sprocket",
     "params": {
      "teeth": 48,
      "style": "arms",
      "arms": 6
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "ride-ion-fuzion-sprocket-44t",
     "name": "Fuzion sprocket, 44T",
     "brand": "Ride ION",
     "family": "sprocket",
     "params": {
      "teeth": 44,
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
     "price": "From $46.80",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/ride-ion-fuzion-sprocket-for-e-ride-pro-3-0-sr-arctic-leopard-xr-pro",
     "note": "For 428 chain. Check chain length and tension after fitting.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/ride-ion-fuzion-sprocket-for-e-ride-pro-3-0-sr-arctic-leopard-xr-pro"
    },
    {
     "id": "ride-ion-fuzion-sprocket-48t",
     "name": "Fuzion sprocket, 48T",
     "brand": "Ride ION",
     "family": "sprocket",
     "params": {
      "teeth": 48,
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
     "price": "From $46.80",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/ride-ion-fuzion-sprocket-for-e-ride-pro-3-0-sr-arctic-leopard-xr-pro",
     "note": "For 428 chain. Check chain length and tension after fitting.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/ride-ion-fuzion-sprocket-for-e-ride-pro-3-0-sr-arctic-leopard-xr-pro"
    },
    {
     "id": "ride-ion-fuzion-sprocket-50t",
     "name": "Fuzion sprocket, 50T",
     "brand": "Ride ION",
     "family": "sprocket",
     "params": {
      "teeth": 50,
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
     "price": "From $46.80",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/ride-ion-fuzion-sprocket-for-e-ride-pro-3-0-sr-arctic-leopard-xr-pro",
     "note": "For 428 chain. Check chain length and tension after fitting.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/ride-ion-fuzion-sprocket-for-e-ride-pro-3-0-sr-arctic-leopard-xr-pro"
    },
    {
     "id": "ride-ion-fuzion-sprocket-52t",
     "name": "Fuzion sprocket, 52T",
     "brand": "Ride ION",
     "family": "sprocket",
     "params": {
      "teeth": 52,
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
     "price": "From $46.80",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/ride-ion-fuzion-sprocket-for-e-ride-pro-3-0-sr-arctic-leopard-xr-pro",
     "note": "For 428 chain. Check chain length and tension after fitting.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/ride-ion-fuzion-sprocket-for-e-ride-pro-3-0-sr-arctic-leopard-xr-pro"
    },
    {
     "id": "ride-ion-fuzion-sprocket-54t",
     "name": "Fuzion sprocket, 54T",
     "brand": "Ride ION",
     "family": "sprocket",
     "params": {
      "teeth": 54,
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
     "price": "From $46.80",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/ride-ion-fuzion-sprocket-for-e-ride-pro-3-0-sr-arctic-leopard-xr-pro",
     "note": "For 428 chain. Check chain length and tension after fitting. You will likely need a longer chain.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/ride-ion-fuzion-sprocket-for-e-ride-pro-3-0-sr-arctic-leopard-xr-pro"
    },
    {
     "id": "ride-ion-fuzion-sprocket-58t",
     "name": "Fuzion sprocket, 58T",
     "brand": "Ride ION",
     "family": "sprocket",
     "params": {
      "teeth": 58,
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
     "price": "From $46.80",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/ride-ion-fuzion-sprocket-for-e-ride-pro-3-0-sr-arctic-leopard-xr-pro",
     "note": "For 428 chain. Check chain length and tension after fitting. You will likely need a longer chain.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/ride-ion-fuzion-sprocket-for-e-ride-pro-3-0-sr-arctic-leopard-xr-pro"
    },
    {
     "id": "heavy-hitter-428-sprocket-48t",
     "name": "Heavy Hitter 428 sprocket, 48T",
     "brand": "Heavy Hitter",
     "family": "sprocket",
     "params": {
      "teeth": 48,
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
     "price": "From $42.99",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://gritshift.com/products/heavy-hitter-428-sprocket",
     "note": "For 428 chain. Needs the M8 bolt kit. Check chain length and tension after fitting.",
     "kitId": null,
     "source": "https://gritshift.com/products/heavy-hitter-428-sprocket"
    },
    {
     "id": "heavy-hitter-428-sprocket-50t",
     "name": "Heavy Hitter 428 sprocket, 50T",
     "brand": "Heavy Hitter",
     "family": "sprocket",
     "params": {
      "teeth": 50,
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
     "price": "From $42.99",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://gritshift.com/products/heavy-hitter-428-sprocket",
     "note": "For 428 chain. Needs the M8 bolt kit. Check chain length and tension after fitting.",
     "kitId": null,
     "source": "https://gritshift.com/products/heavy-hitter-428-sprocket"
    },
    {
     "id": "heavy-hitter-428-sprocket-52t",
     "name": "Heavy Hitter 428 sprocket, 52T",
     "brand": "Heavy Hitter",
     "family": "sprocket",
     "params": {
      "teeth": 52,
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
     "price": "From $42.99",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://gritshift.com/products/heavy-hitter-428-sprocket",
     "note": "For 428 chain. Needs the M8 bolt kit. Check chain length and tension after fitting.",
     "kitId": null,
     "source": "https://gritshift.com/products/heavy-hitter-428-sprocket"
    },
    {
     "id": "heavy-hitter-428-sprocket-54t",
     "name": "Heavy Hitter 428 sprocket, 54T",
     "brand": "Heavy Hitter",
     "family": "sprocket",
     "params": {
      "teeth": 54,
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
     "price": "From $42.99",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://gritshift.com/products/heavy-hitter-428-sprocket",
     "note": "For 428 chain. Needs the M8 bolt kit. Check chain length and tension after fitting. You will likely need a longer chain.",
     "kitId": null,
     "source": "https://gritshift.com/products/heavy-hitter-428-sprocket"
    },
    {
     "id": "heavy-hitter-428-sprocket-56t",
     "name": "Heavy Hitter 428 sprocket, 56T",
     "brand": "Heavy Hitter",
     "family": "sprocket",
     "params": {
      "teeth": 56,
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
     "price": "From $42.99",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://gritshift.com/products/heavy-hitter-428-sprocket",
     "note": "For 428 chain. Needs the M8 bolt kit. Check chain length and tension after fitting. You will likely need a longer chain.",
     "kitId": null,
     "source": "https://gritshift.com/products/heavy-hitter-428-sprocket"
    },
    {
     "id": "heavy-hitter-428-sprocket-58t",
     "name": "Heavy Hitter 428 sprocket, 58T",
     "brand": "Heavy Hitter",
     "family": "sprocket",
     "params": {
      "teeth": 58,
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
     "price": "From $42.99",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://gritshift.com/products/heavy-hitter-428-sprocket",
     "note": "For 428 chain. Needs the M8 bolt kit. Check chain length and tension after fitting. You will likely need a longer chain.",
     "kitId": null,
     "source": "https://gritshift.com/products/heavy-hitter-428-sprocket"
    },
    {
     "id": "heavy-hitter-428-sprocket-60t",
     "name": "Heavy Hitter 428 sprocket, 60T",
     "brand": "Heavy Hitter",
     "family": "sprocket",
     "params": {
      "teeth": 60,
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
     "price": "From $42.99",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://gritshift.com/products/heavy-hitter-428-sprocket",
     "note": "For 428 chain. Needs the M8 bolt kit. Check chain length and tension after fitting. You will likely need a longer chain.",
     "kitId": null,
     "source": "https://gritshift.com/products/heavy-hitter-428-sprocket"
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
     "name": "Stock 14T front sprocket",
     "brand": "Arctic Leopard",
     "family": "sprocket",
     "params": {
      "teeth": 14
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "The manual prints 14:48.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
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
     "color": "#c9b26a",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "inner",
     "name": "Inner plates",
     "color": "#b39d58",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "rollers",
     "name": "Rollers",
     "color": "#b7a873",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock RK 428 chain",
     "brand": "Arctic Leopard",
     "family": "roller",
     "params": {
      "std": 428
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    }
   ]
  },
  "chainGuide": {
   "name": "Chain guide",
   "system": "Wheels and drive",
   "optional": true,
   "zones": [
    {
     "id": "guide",
     "name": "Chain guide",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock chain guide",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:block",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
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
     "name": "Upper tubes",
     "color": "#c98f35",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "stanchion",
     "name": "Lower legs",
     "color": "#8b8048",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "lower",
     "name": "Axle feet",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "guard",
     "name": "Fork guards",
     "color": "#17181a",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "guardInsert",
     "name": "Guard stripe",
     "color": "#b4b8bd",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "caps",
     "name": "Caps",
     "color": "#c98f35",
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
     "id": "seals",
     "name": "Seals",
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
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock KKE upside-down fork",
     "brand": "Arctic Leopard",
     "family": "usd",
     "params": {
      "guards": "both"
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "37 mm tubes.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "sirris-f43",
     "name": "F43 CMX Tune fork with drop clamp",
     "brand": "Sirris",
     "family": "usd",
     "params": {
      "adjusters": true,
      "rings": true,
      "guards": "none",
      "colors": {
       "outer": {
        "hex": "#17181a",
        "finish": "satin"
       }
      }
     },
     "fit": "confirmed",
     "price": 2350,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/f43-cmx-tune-tool-free-lsc-220-mm-travel-arctic-leopard-xe-pro-s",
     "note": "Includes clamps, wheel spacers and a bracket for the 220 mm disc. Early bikes may also need a direct-mount stem.",
     "kitId": "sirris-f43",
     "source": "https://chargedcycleworks.com/products/f43-cmx-tune-tool-free-lsc-220-mm-travel-arctic-leopard-xe-pro-s"
    },
    {
     "id": "rfloxa-hawk36-maxs-fork-black",
     "name": "Hawk36 MaxS fork, black",
     "brand": "RFloXa",
     "family": "usd",
     "params": {
      "adjusters": true,
      "rings": true,
      "guards": "none",
      "colors": {
       "outer": {
        "hex": "#17181a",
        "finish": "satin"
       }
      }
     },
     "fit": "confirmed",
     "price": 999,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://electrixmotoco.com/products/rfloxa-hawk36-maxs-black-front-fork-for-arctic-leopard-xe-pro-s",
     "note": "37 mm tubes. The upper bearing is not included. Pick the spring for your weight.",
     "kitId": null,
     "source": "https://electrixmotoco.com/products/rfloxa-hawk36-maxs-black-front-fork-for-arctic-leopard-xe-pro-s"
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
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "stem",
     "name": "Stem",
     "color": "#aeb3b9",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "seals",
     "name": "Seals",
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
     "brand": "Arctic Leopard",
     "family": "cast",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Forged aluminum.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "sirris-f43",
     "name": "F43 CMX Tune fork with drop clamp",
     "brand": "Sirris",
     "family": "billet",
     "params": {},
     "fit": "confirmed",
     "price": 2350,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/f43-cmx-tune-tool-free-lsc-220-mm-travel-arctic-leopard-xe-pro-s",
     "note": "Includes clamps, wheel spacers and a bracket for the 220 mm disc. Early bikes may also need a direct-mount stem.",
     "kitId": "sirris-f43",
     "source": "https://chargedcycleworks.com/products/f43-cmx-tune-tool-free-lsc-220-mm-travel-arctic-leopard-xe-pro-s"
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
     "id": "seals",
     "name": "Seals",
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
     "name": "Stock handlebar",
     "brand": "Arctic Leopard",
     "family": "taper",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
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
     "name": "Caps",
     "color": "#1b1c1f",
     "finish": "satin",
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
     "name": "Stock bar mount",
     "brand": "Arctic Leopard",
     "family": "block",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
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
     "brand": "Arctic Leopard",
     "family": "ribs",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "odi-ruffian-half-waffle-grips",
     "name": "Ruffian half-waffle grips",
     "brand": "ODI",
     "family": "halfWaffle",
     "params": {},
     "fit": "confirmed",
     "price": 14.95,
     "priceFrom": false,
     "stock": null,
     "url": "https://warp9racing.com/products/odi-ruffian-half-waffle-slip-on-grips",
     "note": "Warp 9 lists it for the XE Pro S. It slides on any standard 7/8 inch grip end, so it is the same for every version of this bike.",
     "kitId": null,
     "source": "https://warp9racing.com/products/odi-ruffian-half-waffle-slip-on-grips"
    },
    {
     "id": "odi-lock-on-half-waffle-grips",
     "name": "Lock-on half-waffle grips",
     "brand": "ODI",
     "family": "lockon",
     "params": {},
     "fit": "confirmed",
     "price": 22.95,
     "priceFrom": false,
     "stock": null,
     "url": "https://warp9racing.com/products/odi-universal-lock-on-half-waffle-grips-graphite",
     "note": "Warp 9 lists it for the XE Pro S. It clamps on any standard 7/8 inch grip end, so it is the same for every version of this bike.",
     "kitId": null,
     "source": "https://warp9racing.com/products/odi-universal-lock-on-half-waffle-grips-graphite"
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
     "brand": "Arctic Leopard",
     "family": "hydraulic",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Both brakes are worked from the handlebar.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "formula-eb9",
     "name": "EB9 brake set",
     "brand": "Formula",
     "family": "hydraulic",
     "params": {},
     "fit": "confirmed",
     "price": 779,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/formula-eb9",
     "note": "Full front and rear set. Pick the 90 mm version for this bike.",
     "kitId": "formula-eb9",
     "source": "https://chargedcycleworks.com/products/formula-eb9"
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
     "brand": "Arctic Leopard",
     "family": "hydraulic",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Both brakes are worked from the handlebar.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "formula-eb9",
     "name": "EB9 brake set",
     "brand": "Formula",
     "family": "hydraulic",
     "params": {},
     "fit": "confirmed",
     "price": 779,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/formula-eb9",
     "note": "Full front and rear set. Pick the 90 mm version for this bike.",
     "kitId": "formula-eb9",
     "source": "https://chargedcycleworks.com/products/formula-eb9"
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
     "brand": "Arctic Leopard",
     "family": "twist",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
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
     "name": "Stock display",
     "brand": "Arctic Leopard",
     "family": "lcd",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Color screen with a tap-key reader.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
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
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Bracket",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "lens",
     "name": "Lens",
     "color": "#c9d6dd",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "reflector",
     "name": "Reflectors",
     "color": "#cfd3d7",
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
     "brand": "Arctic Leopard",
     "family": "bar",
     "params": {
      "leds": 4,
      "w": 150,
      "h": 42
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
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
     "name": "Number plate",
     "color": "#28292b",
     "finish": "satin",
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
     "name": "Stock number plate",
     "brand": "Arctic Leopard",
     "family": "shield",
     "params": {
      "field": false
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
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
     "name": "Front fender",
     "color": "#18191b",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "spacers",
     "name": "Spacers",
     "color": "#a9adb3",
     "finish": "raw",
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
     "name": "Stock front fender",
     "brand": "Arctic Leopard",
     "family": "mx",
     "params": {
      "wedges": false
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    }
   ]
  },
  "handguards": {
   "name": "Handguards",
   "system": "Front end",
   "optional": true,
   "zones": [
    {
     "id": "guard",
     "name": "Shield",
     "color": "#1b1c1f",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "insert",
     "name": "Insert",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "mount",
     "name": "Mount",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bar",
     "name": "Alloy bar",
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
     "id": "warp-9-universal-handguards",
     "name": "Universal handguards",
     "brand": "Warp 9",
     "family": "open",
     "params": {},
     "fit": "confirmed",
     "price": 45,
     "priceFrom": false,
     "stock": null,
     "url": "https://warp9racing.com/products/e-moto-handguards",
     "note": "Warp 9 lists it for the XE Pro S. It clamps to the handlebar, so it is the same for every version of this bike.",
     "kitId": null,
     "source": "https://warp9racing.com/products/e-moto-handguards"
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
     "name": "Motor",
     "color": "#26282b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "seals",
     "name": "Seals",
     "color": "#151517",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock motor and gearbox",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:drum",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "20 kW for short bursts. Voltage, plug and current must match your bike. A wrong match can start a fire.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    }
   ]
  },
  "motorCover": {
   "name": "Motor cover",
   "system": "Power",
   "optional": true,
   "zones": [
    {
     "id": "cap",
     "name": "Motor cover",
     "color": "#1c1d1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "pocket",
     "name": "Pockets",
     "color": "#0d0e0f",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#c7ccd1",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock motor cover",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:pockets",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
    }
   ]
  },
  "primaryDrive": {
   "name": "Primary drive (motor to front sprocket)",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "shaft",
     "name": "Shaft",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "seal",
     "name": "Seal",
     "color": "#151517",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock drive shaft",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:shaft",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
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
     "name": "Battery case",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "rails",
     "name": "Rails",
     "color": "#26272a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "field",
     "name": "Side fields",
     "color": "#2f3138",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "slash",
     "name": "Red slash",
     "color": "#d8392b",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "lines",
     "name": "Fine lines",
     "color": "#7f838a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "handle",
     "name": "Handle",
     "color": "#151517",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "plug",
     "name": "Plug",
     "color": "#26282b",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 72 V 55 Ah battery",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:slab",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Voltage, plug and current must match your bike. A wrong match can start a fire.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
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
     "name": "Heat sink",
     "color": "#1f2023",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "lines",
     "name": "Raised lines",
     "color": "#c3c7cb",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "ends",
     "name": "Case",
     "color": "#1a1b1d",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Brackets",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "plugs",
     "name": "Plugs",
     "color": "#151517",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock controller",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:chevrons",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Voltage, plug and current must match your bike. A wrong match can start a fire.",
     "kitId": null,
     "source": "https://electriccyclerider.com/?p=20252"
    }
   ]
  },
  "wiring": {
   "name": "Wiring",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "phaseU",
     "name": "Motor lead 1",
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "phaseV",
     "name": "Motor lead 2",
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "phaseW",
     "name": "Motor lead 3",
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "phase",
     "name": "Motor leads",
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "power",
     "name": "Battery lead",
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "ground",
     "name": "Ground lead",
     "color": "#141414",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "signal",
     "name": "Signal wire",
     "color": "#3a3d41",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "charge",
     "name": "Charge lead",
     "color": "#26282b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "loom",
     "name": "Wire harness",
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "plugs",
     "name": "Plugs",
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "clips",
     "name": "Clips",
     "color": "#26282b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "tracer",
     "name": "Marker",
     "color": "#26282b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock wiring",
     "brand": "Arctic Leopard",
     "family": "auto",
     "params": {
      "side": -1,
      "tail": false,
      "keep": [
       "phase",
       "power",
       "loom"
      ]
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    }
   ]
  },
  "chargePort": {
   "name": "Charge port",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "port",
     "name": "Socket",
     "color": "#26282b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "plate",
     "name": "Mount",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "cap",
     "name": "Cap",
     "color": "#151517",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock charge port",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:capped",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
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
     "color": "#242527",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "sides",
     "name": "Sides",
     "color": "#202123",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "thread",
     "name": "Stitching",
     "color": "#2a2c2f",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "pan",
     "name": "Seat pan",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock seat",
     "brand": "Arctic Leopard",
     "family": "outline",
     "params": {
      "style": "flat",
      "seam": "none",
      "ribType": "none"
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "The seat is 870 mm (34.3 in) high.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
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
     "name": "Cover",
     "color": "#27282b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "net",
     "name": "Net",
     "color": "#0f1012",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "trim",
     "name": "Plugs and vents",
     "color": "#0c0d0e",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front side covers",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:tankCover",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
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
     "name": "Side covers",
     "color": "#18191b",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "trim",
     "name": "Under tray",
     "color": "#141517",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock rear side covers",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:wing",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://gritshift.com/products/arctic-leopard-xe-pro-s"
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
     "name": "Rear fender",
     "color": "#18191b",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock rear fender",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:blade",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://cdn.shopify.com/s/files/1/0511/3964/1496/files/Arctic_leopard_PRO_S_Manual.pdf?v=1790931501"
    },
    {
     "id": "arctic-leopard-factory-rear-fender",
     "name": "Factory rear fender",
     "brand": "Arctic Leopard",
     "family": "arctic-leopard-xe:blade",
     "params": {},
     "fit": "confirmed",
     "price": 54.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://gritshift.com/products/oem-rear-fender",
     "note": "Two versions, with or without side plastics. Pick the one that matches your bike.",
     "kitId": null,
     "source": "https://gritshift.com/products/oem-rear-fender"
    }
   ]
  }
 },
 "pairs": [
  {
   "if": {
    "rearRim": "tb-16-rear"
   },
   "needs": {
    "rearTire": []
   },
   "why": "This wheel needs a 16 inch tire. There is no match on this list, so buy one separately."
  },
  {
   "if": {
    "rearRim": "tb-16-rear"
   },
   "needs": {
    "rearSpokes": [
     "tb-16-rear"
    ],
    "rearHub": [
     "tb-16-rear"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearSpokes": "tb-16-rear"
   },
   "needs": {
    "rearRim": [
     "tb-16-rear"
    ],
    "rearHub": [
     "tb-16-rear"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearHub": "tb-16-rear"
   },
   "needs": {
    "rearRim": [
     "tb-16-rear"
    ],
    "rearSpokes": [
     "tb-16-rear"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontCaliper": "formula-eb9"
   },
   "needs": {
    "rearCaliper": [
     "formula-eb9"
    ],
    "brakeHoses": [
     "formula-eb9"
    ],
    "leverL": [
     "formula-eb9"
    ],
    "leverR": [
     "formula-eb9"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearCaliper": "formula-eb9"
   },
   "needs": {
    "frontCaliper": [
     "formula-eb9"
    ],
    "brakeHoses": [
     "formula-eb9"
    ],
    "leverL": [
     "formula-eb9"
    ],
    "leverR": [
     "formula-eb9"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "brakeHoses": "formula-eb9"
   },
   "needs": {
    "frontCaliper": [
     "formula-eb9"
    ],
    "rearCaliper": [
     "formula-eb9"
    ],
    "leverL": [
     "formula-eb9"
    ],
    "leverR": [
     "formula-eb9"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "leverL": "formula-eb9"
   },
   "needs": {
    "frontCaliper": [
     "formula-eb9"
    ],
    "rearCaliper": [
     "formula-eb9"
    ],
    "brakeHoses": [
     "formula-eb9"
    ],
    "leverR": [
     "formula-eb9"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "leverR": "formula-eb9"
   },
   "needs": {
    "frontCaliper": [
     "formula-eb9"
    ],
    "rearCaliper": [
     "formula-eb9"
    ],
    "brakeHoses": [
     "formula-eb9"
    ],
    "leverL": [
     "formula-eb9"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "fork": "sirris-f43"
   },
   "needs": {
    "tripleClamps": [
     "sirris-f43"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "tripleClamps": "sirris-f43"
   },
   "needs": {
    "fork": [
     "sirris-f43"
    ]
   },
   "why": "Sold as one set."
  }
 ]
};
