/* Made by tools/make_bike_catalog.py from parts.json. Change the sources, not this file. */
window.BIKE_DATA=window.BIKE_DATA||{};window.BIKE_DATA["surron-ultra-bee"]=window.BIKE_DATA["surron-ultra-bee"]||{};
window.BIKE_DATA["surron-ultra-bee"].catalog = {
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
     "color": "#8A7663",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bracket",
     "name": "Peg and stand brackets",
     "color": "#1a1b1d",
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
     "name": "Stock forged aluminum frame",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:dloop",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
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
     "finish": "satin",
     "powder": true
    },
    {
     "id": "plugs",
     "name": "Rubber pads",
     "color": "#151517",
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
     "name": "Stock subframe",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:angular",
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
  "swingarm": {
   "name": "Swingarm",
   "system": "Frame",
   "optional": false,
   "zones": [
    {
     "id": "arm",
     "name": "Swingarm",
     "color": "#8A7663",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "slider",
     "name": "Chain pad",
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
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:straight",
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
  "shock": {
   "name": "Rear shock",
   "system": "Frame",
   "optional": false,
   "zones": [
    {
     "id": "spring",
     "name": "Spring",
     "color": "#cfcfcc",
     "finish": "gloss",
     "powder": true
    },
    {
     "id": "body",
     "name": "Shock body",
     "color": "#1a1b1d",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "collar",
     "name": "Preload collars and knobs",
     "color": "#2a2c2f",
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
     "id": "shaft",
     "name": "Shaft",
     "color": "#dfe3e7",
     "finish": "chrome",
     "powder": false
    },
    {
     "id": "sleeve",
     "name": "Shock sleeve",
     "color": "#151517",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bare",
     "name": "Eyelet bushes",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock KKE rear shock",
     "brand": "KKE",
     "family": "coilover",
     "params": {
      "adjust": true,
      "coils": 7,
      "wire": 10,
      "coilOD": 68
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
    },
    {
     "id": "ext-rea-mx-rear-shock",
     "name": "EXT REA MX rear shock",
     "brand": "EXT",
     "family": "coilover",
     "params": {
      "adjust": true,
      "coils": 8,
      "wire": 9,
      "res": "piggyback"
     },
     "fit": "confirmed",
     "price": 695,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/ext-rea-mx-shock-for-surron-ultra-bee",
     "note": "Have a mechanic fit it.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/ext-rea-mx-shock-for-surron-ultra-bee"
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
     "name": "Linkage",
     "color": "#1a1b1d",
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
     "id": "accent",
     "name": "Spacers and link",
     "color": "#b9bcc0",
     "finish": "anodised",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock shock linkage",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:rocker",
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
     "id": "warp-9-linkage-triangle",
     "name": "Warp 9 linkage triangle",
     "brand": "Warp 9",
     "family": "surron-ultra-bee:rocker",
     "params": {
      "billet": true,
      "colors": {
       "link": {
        "hex": "#b9bcc0",
        "finish": "anodised"
       }
      }
     },
     "fit": "confirmed",
     "price": 120,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-triangle",
     "note": "Have a mechanic fit it.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-triangle"
    },
    {
     "id": "gritshift-heavy-hitter-triangle",
     "name": "GritShift Heavy Hitter triangle",
     "brand": "GritShift",
     "family": "surron-ultra-bee:rocker",
     "params": {
      "billet": true,
      "solid": true,
      "colors": {
       "link": {
        "hex": "#2a2c2f",
        "finish": "anodised"
       }
      }
     },
     "fit": "confirmed",
     "price": 99.89,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/heavy-hitter-triangle-for-surron-ultra-bee",
     "note": "Have a mechanic fit it.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/heavy-hitter-triangle-for-surron-ultra-bee"
    },
    {
     "id": "gritshift-heavy-hitter-linkage",
     "name": "GritShift Heavy Hitter linkage",
     "brand": "GritShift",
     "family": "surron-ultra-bee:rocker",
     "params": {
      "billet": true,
      "lift": true,
      "colors": {
       "link": {
        "hex": "#2a2c2f",
        "finish": "anodised"
       },
       "accent": {
        "hex": "#2a2c2f",
        "finish": "anodised"
       }
      }
     },
     "fit": "confirmed",
     "price": 129.89,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://parts.electriccyclerider.com/products/heavy-hitter-ultra-bee-linkage",
     "note": "Have a mechanic fit it.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/heavy-hitter-ultra-bee-linkage"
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
     "name": "Belly plate",
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "insert",
     "name": "Side insert",
     "color": "#232427",
     "finish": "satin",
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
     "color": "#c7ccd1",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock skid plate",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:boat",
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
     "id": "sxs-skid-plate",
     "name": "SXS skid plate",
     "brand": "SXS",
     "family": "surron-ultra-bee:boat",
     "params": {
      "th": 7,
      "wide": 5,
      "colors": {
       "plate": {
        "hex": "#17181a",
        "finish": "matte"
       }
      }
     },
     "fit": "confirmed",
     "price": 135,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/sxs-skid-plate-for-surron-ultra-bee",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/sxs-skid-plate-for-surron-ultra-bee"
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
     "color": "#1a1b1d",
     "finish": "satin",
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
     "name": "Stock foot pegs",
     "brand": "Sur-Ron",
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
     "source": null
    },
    {
     "id": "kke-billet-foot-pegs",
     "name": "KKE billet foot pegs",
     "brand": "KKE",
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
     "price": 59.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/kke-billet-pegs-for-surron-ultra-bee",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/kke-billet-pegs-for-surron-ultra-bee"
    },
    {
     "id": "warp-9-foot-pegs",
     "name": "Warp 9 foot pegs",
     "brand": "Warp 9",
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
     "price": 131,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-ultra-bee-foot-pegs",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-ultra-bee-foot-pegs"
    },
    {
     "id": "warp-9-adjustable-foot-peg-mount",
     "name": "Warp 9 adjustable foot peg mount",
     "brand": "Warp 9",
     "family": "fold",
     "params": {
      "type": "saw"
     },
     "fit": "confirmed",
     "price": 186,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/ultra-bee-adjustable-foot-peg-mount",
     "note": "Moves your pegs. Ask if pegs are included.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/ultra-bee-adjustable-foot-peg-mount"
    },
    {
     "id": "1-inch-foot-peg-drop-kit",
     "name": "1 inch foot peg drop kit",
     "brand": null,
     "family": "fold",
     "params": {
      "type": "saw",
      "drop": 24
     },
     "fit": "confirmed",
     "price": 120,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/ultra-bee-1-foot-peg-drop-lowering-kit",
     "note": "Lowers your pegs. Ask if pegs are included.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/ultra-bee-1-foot-peg-drop-lowering-kit"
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
     "brand": "Sur-Ron",
     "family": "side",
     "params": {},
     "fit": "stock",
     "price": "CA$76.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-kickstand",
     "note": "Comes on the bike. Price is in Canadian dollars.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-kickstand"
    },
    {
     "id": "warp-9-adjustable-length-kickstand",
     "name": "Warp 9 adjustable length kickstand",
     "brand": "Warp 9",
     "family": "side",
     "params": {
      "dia": 20,
      "foot": 29
     },
     "fit": "confirmed",
     "price": 105,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-adjustable-length-kickstand",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-adjustable-length-kickstand"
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
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": true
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
     "name": "Stock chain guard",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:plate",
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
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:square",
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
     "id": "warp-9-axle-blocks",
     "name": "Warp 9 axle blocks",
     "brand": "Warp 9",
     "family": "surron-ultra-bee:square",
     "params": {
      "pocket": true
     },
     "fit": "confirmed",
     "price": 53,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-axle-block-for-surron-ultra-bee",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-axle-block-for-surron-ultra-bee"
    },
    {
     "id": "ub-ebmx-axle",
     "name": "EBMX competition axle and axle blocks",
     "brand": "EBMX",
     "family": "surron-ultra-bee:square",
     "params": {
      "pocket": true,
      "colors": {
       "block": {
        "hex": "#17181a",
        "finish": "anodised"
       }
      }
     },
     "fit": "confirmed",
     "price": 148.75,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/ebmx-competition-axle-axle-blocks-for-surron-ultra-bee",
     "note": "One price for the axle and both blocks. Have a mechanic fit it.",
     "kitId": "ub-ebmx-axle",
     "source": "https://chargedcycleworks.com/products/ebmx-competition-axle-axle-blocks-for-surron-ultra-bee"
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
     "id": "hollow",
     "name": "Pivot bolt hole",
     "color": "#0b0c0d",
     "finish": "matte",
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
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:set",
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
     "id": "warp-9-titanium-chassis-bolt-kit",
     "name": "Warp 9 titanium chassis bolt kit",
     "brand": "Warp 9",
     "family": "surron-ultra-bee:set",
     "params": {
      "head": "flange",
      "zone": "titanium"
     },
     "fit": "confirmed",
     "price": 399,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-titanium-chassis-bolt-kit",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-titanium-chassis-bolt-kit"
    },
    {
     "id": "warp-9-titanium-sprocket-bolts",
     "name": "Titanium sprocket bolts",
     "brand": "Warp 9",
     "family": "set",
     "params": {
      "head": "flange",
      "zone": "titanium"
     },
     "fit": "confirmed",
     "price": 49,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/titanium-sprocket-bolts-for-surron-ultra-bee",
     "note": "Sprocket bolts only.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/titanium-sprocket-bolts-for-surron-ultra-bee"
    },
    {
     "id": "warp-9-titanium-brake-disc-bolts",
     "name": "Titanium brake disc bolts",
     "brand": "Warp 9",
     "family": "set",
     "params": {
      "head": "flange",
      "zone": "titanium"
     },
     "fit": "confirmed",
     "price": 31,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/titanium-rotor-bolts-for-surron-ultra-bee",
     "note": "Brake disc bolts only.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/titanium-rotor-bolts-for-surron-ultra-bee"
    }
   ]
  },
  "frameGuards": {
   "name": "Frame guards",
   "system": "Frame",
   "optional": true,
   "zones": [
    {
     "id": "guard",
     "name": "Frame guards",
     "color": "#151517",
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
     "id": "rtech-grip-frame-protector",
     "name": "RTech grip frame protector",
     "brand": "RTech",
     "family": "surron-ultra-bee:grip",
     "params": {},
     "fit": "confirmed",
     "price": 59.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/zap-technix-rtech-grip-frame-protector",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/zap-technix-rtech-grip-frame-protector"
    }
   ]
  },
  "swingarmGuard": {
   "name": "Swingarm guards",
   "system": "Frame",
   "optional": true,
   "zones": [
    {
     "id": "guard",
     "name": "Swingarm guards",
     "color": "#17181a",
     "finish": "satin",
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
     "id": "rtech-swingarm-protectors",
     "name": "RTech swingarm protectors",
     "brand": "RTech",
     "family": "surron-ultra-bee:cover",
     "params": {},
     "fit": "confirmed",
     "price": 59.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/swingarm-protectors-for-surron-ultra-bee",
     "note": "",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/swingarm-protectors-for-surron-ultra-bee"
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
     "name": "Stock 80/100-19 front tire",
     "brand": "CST",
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
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
    },
    {
     "id": "ub-kke-21-18-tires",
     "name": "KKE 21/18 wheels with tires",
     "brand": "KKE",
     "family": "knobby",
     "params": {
      "pattern": "mx",
      "rimIn": 21,
      "odNominal": 693
     },
     "fit": "confirmed",
     "price": "From $979.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee",
     "note": "21 inch front and 18 inch rear, with tires.",
     "kitId": "ub-kke-21-18-tires",
     "source": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee"
    },
    {
     "id": "ub-warp9-sm17",
     "name": "Warp 9 17 inch supermoto wheel set",
     "brand": "Warp 9",
     "family": "street",
     "params": {
      "pattern": "street",
      "rimIn": 17,
      "width": 110,
      "odNominal": 585
     },
     "fit": "confirmed",
     "price": "From $1,483.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee",
     "note": "Tires, brake discs, a 44-tooth sprocket and a caliper adapter are included. Painted rims cost $1,583.",
     "kitId": "ub-warp9-sm17",
     "source": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee"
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
     "color": "#16181b",
     "finish": "gloss",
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
     "name": "Stock 19 inch front rim",
     "brand": "Sur-Ron",
     "family": "dropCentre",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
    },
    {
     "id": "ub-kke-21-18",
     "name": "KKE 21/18 wheel set",
     "brand": "KKE",
     "family": "dropCentre",
     "params": {
      "rimIn": 21,
      "rimWidthIn": 1.6
     },
     "fit": "confirmed",
     "price": "From $599.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/kke-wheels-for-surron-ultra-bee",
     "note": "Your stock brake disc and sprocket bolt on. The seller says traction control can't be used with these wheels.",
     "kitId": "ub-kke-21-18",
     "source": "https://parts.electriccyclerider.com/products/kke-wheels-for-surron-ultra-bee"
    },
    {
     "id": "ub-kke-21-18-tires",
     "name": "KKE 21/18 wheels with tires",
     "brand": "KKE",
     "family": "dropCentre",
     "params": {
      "rimIn": 21
     },
     "fit": "confirmed",
     "price": "From $979.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee",
     "note": "21 inch front and 18 inch rear, with tires.",
     "kitId": "ub-kke-21-18-tires",
     "source": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee"
    },
    {
     "id": "ub-warp9-custom",
     "name": "Warp 9 custom wheels",
     "brand": "Warp 9",
     "family": "dropCentre",
     "params": {},
     "fit": "confirmed",
     "price": "From $482.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee",
     "note": "The price is for one wheel. A full set costs more. Made to order, up to 7 weeks. Comes with a 240 mm brake disc and a sprocket. Ask the shop for the sizes.",
     "kitId": "ub-warp9-custom",
     "source": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee"
    },
    {
     "id": "ub-warp9-sm17",
     "name": "Warp 9 17 inch supermoto wheel set",
     "brand": "Warp 9",
     "family": "dropCentre",
     "params": {
      "rimIn": 17,
      "rimWidthIn": 3.5,
      "colors": {
       "rim": {
        "hex": "#17181a",
        "finish": "satin"
       }
      }
     },
     "fit": "confirmed",
     "price": "From $1,483.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee",
     "note": "Tires, brake discs, a 44-tooth sprocket and a caliper adapter are included. Painted rims cost $1,583.",
     "kitId": "ub-warp9-sm17",
     "source": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee"
    },
    {
     "id": "ub-oem-sm",
     "name": "Ultra Bee supermoto wheel kit",
     "brand": "Sur-Ron",
     "family": "dropCentre",
     "params": {},
     "fit": "confirmed",
     "price": "CA$1,159.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-supermoto-wheel-kit",
     "note": "Ask the shop for the sizes and what is included. Price is in Canadian dollars.",
     "kitId": "ub-oem-sm",
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-supermoto-wheel-kit"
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
     "brand": "Sur-Ron",
     "family": "laced",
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
     "id": "ub-kke-21-18",
     "name": "KKE 21/18 wheel set",
     "brand": "KKE",
     "family": "laced",
     "params": {},
     "fit": "confirmed",
     "price": "From $599.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/kke-wheels-for-surron-ultra-bee",
     "note": "Your stock brake disc and sprocket bolt on. The seller says traction control can't be used with these wheels.",
     "kitId": "ub-kke-21-18",
     "source": "https://parts.electriccyclerider.com/products/kke-wheels-for-surron-ultra-bee"
    },
    {
     "id": "ub-kke-21-18-tires",
     "name": "KKE 21/18 wheels with tires",
     "brand": "KKE",
     "family": "laced",
     "params": {},
     "fit": "confirmed",
     "price": "From $979.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee",
     "note": "21 inch front and 18 inch rear, with tires.",
     "kitId": "ub-kke-21-18-tires",
     "source": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee"
    },
    {
     "id": "ub-warp9-custom",
     "name": "Warp 9 custom wheels",
     "brand": "Warp 9",
     "family": "laced",
     "params": {},
     "fit": "confirmed",
     "price": "From $482.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee",
     "note": "The price is for one wheel. A full set costs more. Made to order, up to 7 weeks. Comes with a 240 mm brake disc and a sprocket. Ask the shop for the sizes.",
     "kitId": "ub-warp9-custom",
     "source": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee"
    },
    {
     "id": "ub-warp9-sm17",
     "name": "Warp 9 17 inch supermoto wheel set",
     "brand": "Warp 9",
     "family": "laced",
     "params": {},
     "fit": "confirmed",
     "price": "From $1,483.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee",
     "note": "Tires, brake discs, a 44-tooth sprocket and a caliper adapter are included. Painted rims cost $1,583.",
     "kitId": "ub-warp9-sm17",
     "source": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee"
    },
    {
     "id": "ub-oem-sm",
     "name": "Ultra Bee supermoto wheel kit",
     "brand": "Sur-Ron",
     "family": "laced",
     "params": {},
     "fit": "confirmed",
     "price": "CA$1,159.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-supermoto-wheel-kit",
     "note": "Ask the shop for the sizes and what is included. Price is in Canadian dollars.",
     "kitId": "ub-oem-sm",
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-supermoto-wheel-kit"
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
     "brand": "Sur-Ron",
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
     "id": "ub-kke-21-18",
     "name": "KKE 21/18 wheel set",
     "brand": "KKE",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "From $599.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/kke-wheels-for-surron-ultra-bee",
     "note": "Your stock brake disc and sprocket bolt on. The seller says traction control can't be used with these wheels.",
     "kitId": "ub-kke-21-18",
     "source": "https://parts.electriccyclerider.com/products/kke-wheels-for-surron-ultra-bee"
    },
    {
     "id": "ub-kke-21-18-tires",
     "name": "KKE 21/18 wheels with tires",
     "brand": "KKE",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "From $979.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee",
     "note": "21 inch front and 18 inch rear, with tires.",
     "kitId": "ub-kke-21-18-tires",
     "source": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee"
    },
    {
     "id": "ub-warp9-custom",
     "name": "Warp 9 custom wheels",
     "brand": "Warp 9",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "From $482.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee",
     "note": "The price is for one wheel. A full set costs more. Made to order, up to 7 weeks. Comes with a 240 mm brake disc and a sprocket. Ask the shop for the sizes.",
     "kitId": "ub-warp9-custom",
     "source": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee"
    },
    {
     "id": "ub-warp9-sm17",
     "name": "Warp 9 17 inch supermoto wheel set",
     "brand": "Warp 9",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "From $1,483.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee",
     "note": "Tires, brake discs, a 44-tooth sprocket and a caliper adapter are included. Painted rims cost $1,583.",
     "kitId": "ub-warp9-sm17",
     "source": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee"
    },
    {
     "id": "ub-oem-sm",
     "name": "Ultra Bee supermoto wheel kit",
     "brand": "Sur-Ron",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "CA$1,159.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-supermoto-wheel-kit",
     "note": "Ask the shop for the sizes and what is included. Price is in Canadian dollars.",
     "kitId": "ub-oem-sm",
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-supermoto-wheel-kit"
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
     "brand": "Sur-Ron",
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
    },
    {
     "id": "warp-9-titanium-front-axle",
     "name": "Warp 9 titanium front axle",
     "brand": "Warp 9",
     "family": "axle",
     "params": {
      "titanium": true,
      "colors": {
       "axle": {
        "hex": "#a89f94",
        "finish": "metallic"
       }
      }
     },
     "fit": "confirmed",
     "price": 219,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://parts.electriccyclerider.com/products/surron-ultra-bee-titanium-front-axle",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/surron-ultra-bee-titanium-front-axle"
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
     "name": "Stock 90/90-19 rear tire",
     "brand": "CST",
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
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
    },
    {
     "id": "sur-ron-100-90-18-off-road-rear-tire",
     "name": "100/90-18 off-road rear tire",
     "brand": "Sur-Ron",
     "family": "knobby",
     "params": {
      "pattern": "mx",
      "rimIn": 18,
      "width": 100
     },
     "fit": "confirmed",
     "price": "CA$138.99",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://surron.ca/collections/storm-bee-parts/products/storm-bee-front-21-cst-off-road-tire-copy",
     "note": "Price is in Canadian dollars.",
     "kitId": null,
     "source": "https://surron.ca/collections/storm-bee-parts/products/storm-bee-front-21-cst-off-road-tire-copy"
    },
    {
     "id": "ub-kke-21-18-tires",
     "name": "KKE 21/18 wheels with tires",
     "brand": "KKE",
     "family": "knobby",
     "params": {
      "pattern": "mx",
      "rimIn": 18
     },
     "fit": "confirmed",
     "price": "From $979.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee",
     "note": "21 inch front and 18 inch rear, with tires.",
     "kitId": "ub-kke-21-18-tires",
     "source": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee"
    },
    {
     "id": "ub-warp9-sm17",
     "name": "Warp 9 17 inch supermoto wheel set",
     "brand": "Warp 9",
     "family": "street",
     "params": {
      "pattern": "street",
      "rimIn": 17,
      "width": 150,
      "odNominal": 612
     },
     "fit": "confirmed",
     "price": "From $1,483.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee",
     "note": "Tires, brake discs, a 44-tooth sprocket and a caliper adapter are included. Painted rims cost $1,583.",
     "kitId": "ub-warp9-sm17",
     "source": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee"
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
     "color": "#16181b",
     "finish": "gloss",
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
     "name": "Stock 19 inch rear rim",
     "brand": "Sur-Ron",
     "family": "dropCentre",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "The road version has an 18 inch rear wheel.",
     "kitId": null,
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
    },
    {
     "id": "ub-kke-21-18",
     "name": "KKE 21/18 wheel set",
     "brand": "KKE",
     "family": "dropCentre",
     "params": {
      "rimIn": 18,
      "rimWidthIn": 2.15
     },
     "fit": "confirmed",
     "price": "From $599.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/kke-wheels-for-surron-ultra-bee",
     "note": "Your stock brake disc and sprocket bolt on. The seller says traction control can't be used with these wheels.",
     "kitId": "ub-kke-21-18",
     "source": "https://parts.electriccyclerider.com/products/kke-wheels-for-surron-ultra-bee"
    },
    {
     "id": "ub-kke-21-18-tires",
     "name": "KKE 21/18 wheels with tires",
     "brand": "KKE",
     "family": "dropCentre",
     "params": {
      "rimIn": 18
     },
     "fit": "confirmed",
     "price": "From $979.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee",
     "note": "21 inch front and 18 inch rear, with tires.",
     "kitId": "ub-kke-21-18-tires",
     "source": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee"
    },
    {
     "id": "ub-warp9-custom",
     "name": "Warp 9 custom wheels",
     "brand": "Warp 9",
     "family": "dropCentre",
     "params": {},
     "fit": "confirmed",
     "price": "From $482.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee",
     "note": "The price is for one wheel. A full set costs more. Made to order, up to 7 weeks. Comes with a 240 mm brake disc and a sprocket. Ask the shop for the sizes.",
     "kitId": "ub-warp9-custom",
     "source": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee"
    },
    {
     "id": "ub-warp9-sm17",
     "name": "Warp 9 17 inch supermoto wheel set",
     "brand": "Warp 9",
     "family": "dropCentre",
     "params": {
      "rimIn": 17,
      "rimWidthIn": 4.25,
      "colors": {
       "rim": {
        "hex": "#17181a",
        "finish": "satin"
       }
      }
     },
     "fit": "confirmed",
     "price": "From $1,483.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee",
     "note": "Tires, brake discs, a 44-tooth sprocket and a caliper adapter are included. Painted rims cost $1,583.",
     "kitId": "ub-warp9-sm17",
     "source": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee"
    },
    {
     "id": "ub-oem-sm",
     "name": "Ultra Bee supermoto wheel kit",
     "brand": "Sur-Ron",
     "family": "dropCentre",
     "params": {},
     "fit": "confirmed",
     "price": "CA$1,159.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-supermoto-wheel-kit",
     "note": "Ask the shop for the sizes and what is included. Price is in Canadian dollars.",
     "kitId": "ub-oem-sm",
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-supermoto-wheel-kit"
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
     "brand": "Sur-Ron",
     "family": "laced",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-rear-wheel-spoke"
    },
    {
     "id": "ub-kke-21-18",
     "name": "KKE 21/18 wheel set",
     "brand": "KKE",
     "family": "laced",
     "params": {},
     "fit": "confirmed",
     "price": "From $599.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/kke-wheels-for-surron-ultra-bee",
     "note": "Your stock brake disc and sprocket bolt on. The seller says traction control can't be used with these wheels.",
     "kitId": "ub-kke-21-18",
     "source": "https://parts.electriccyclerider.com/products/kke-wheels-for-surron-ultra-bee"
    },
    {
     "id": "ub-kke-21-18-tires",
     "name": "KKE 21/18 wheels with tires",
     "brand": "KKE",
     "family": "laced",
     "params": {},
     "fit": "confirmed",
     "price": "From $979.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee",
     "note": "21 inch front and 18 inch rear, with tires.",
     "kitId": "ub-kke-21-18-tires",
     "source": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee"
    },
    {
     "id": "ub-warp9-custom",
     "name": "Warp 9 custom wheels",
     "brand": "Warp 9",
     "family": "laced",
     "params": {},
     "fit": "confirmed",
     "price": "From $482.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee",
     "note": "The price is for one wheel. A full set costs more. Made to order, up to 7 weeks. Comes with a 240 mm brake disc and a sprocket. Ask the shop for the sizes.",
     "kitId": "ub-warp9-custom",
     "source": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee"
    },
    {
     "id": "ub-warp9-sm17",
     "name": "Warp 9 17 inch supermoto wheel set",
     "brand": "Warp 9",
     "family": "laced",
     "params": {},
     "fit": "confirmed",
     "price": "From $1,483.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee",
     "note": "Tires, brake discs, a 44-tooth sprocket and a caliper adapter are included. Painted rims cost $1,583.",
     "kitId": "ub-warp9-sm17",
     "source": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee"
    },
    {
     "id": "ub-oem-sm",
     "name": "Ultra Bee supermoto wheel kit",
     "brand": "Sur-Ron",
     "family": "laced",
     "params": {},
     "fit": "confirmed",
     "price": "CA$1,159.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-supermoto-wheel-kit",
     "note": "Ask the shop for the sizes and what is included. Price is in Canadian dollars.",
     "kitId": "ub-oem-sm",
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-supermoto-wheel-kit"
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
     "brand": "Sur-Ron",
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
     "id": "ub-kke-21-18",
     "name": "KKE 21/18 wheel set",
     "brand": "KKE",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "From $599.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/kke-wheels-for-surron-ultra-bee",
     "note": "Your stock brake disc and sprocket bolt on. The seller says traction control can't be used with these wheels.",
     "kitId": "ub-kke-21-18",
     "source": "https://parts.electriccyclerider.com/products/kke-wheels-for-surron-ultra-bee"
    },
    {
     "id": "ub-kke-21-18-tires",
     "name": "KKE 21/18 wheels with tires",
     "brand": "KKE",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "From $979.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee",
     "note": "21 inch front and 18 inch rear, with tires.",
     "kitId": "ub-kke-21-18-tires",
     "source": "https://chargedcycleworks.com/products/18-21-wheel-and-tire-combo-for-ultra-bee"
    },
    {
     "id": "ub-warp9-custom",
     "name": "Warp 9 custom wheels",
     "brand": "Warp 9",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "From $482.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee",
     "note": "The price is for one wheel. A full set costs more. Made to order, up to 7 weeks. Comes with a 240 mm brake disc and a sprocket. Ask the shop for the sizes.",
     "kitId": "ub-warp9-custom",
     "source": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee"
    },
    {
     "id": "ub-warp9-sm17",
     "name": "Warp 9 17 inch supermoto wheel set",
     "brand": "Warp 9",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "From $1,483.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee",
     "note": "Tires, brake discs, a 44-tooth sprocket and a caliper adapter are included. Painted rims cost $1,583.",
     "kitId": "ub-warp9-sm17",
     "source": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee"
    },
    {
     "id": "ub-oem-sm",
     "name": "Ultra Bee supermoto wheel kit",
     "brand": "Sur-Ron",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "CA$1,159.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-supermoto-wheel-kit",
     "note": "Ask the shop for the sizes and what is included. Price is in Canadian dollars.",
     "kitId": "ub-oem-sm",
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-supermoto-wheel-kit"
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
     "brand": "Sur-Ron",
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
    },
    {
     "id": "ub-ebmx-axle",
     "name": "EBMX competition axle and axle blocks",
     "brand": "EBMX",
     "family": "axle",
     "params": {},
     "fit": "confirmed",
     "price": 148.75,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/ebmx-competition-axle-axle-blocks-for-surron-ultra-bee",
     "note": "One price for the axle and both blocks. Have a mechanic fit it.",
     "kitId": "ub-ebmx-axle",
     "source": "https://chargedcycleworks.com/products/ebmx-competition-axle-axle-blocks-for-surron-ultra-bee"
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
     "name": "Stock 240 mm front disc",
     "brand": "Sur-Ron",
     "family": "wave",
     "params": {
      "dia": 240
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
    },
    {
     "id": "ub-warp9-custom",
     "name": "Warp 9 custom wheels",
     "brand": "Warp 9",
     "family": "wave",
     "params": {
      "dia": 240
     },
     "fit": "confirmed",
     "price": "From $482.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee",
     "note": "The price is for one wheel. A full set costs more. Made to order, up to 7 weeks. Comes with a 240 mm brake disc and a sprocket. Ask the shop for the sizes.",
     "kitId": "ub-warp9-custom",
     "source": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee"
    },
    {
     "id": "ub-warp9-sm17",
     "name": "Warp 9 17 inch supermoto wheel set",
     "brand": "Warp 9",
     "family": "wave",
     "params": {
      "dia": 260
     },
     "fit": "confirmed",
     "price": "From $1,483.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee",
     "note": "Tires, brake discs, a 44-tooth sprocket and a caliper adapter are included. Painted rims cost $1,583.",
     "kitId": "ub-warp9-sm17",
     "source": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee"
    },
    {
     "id": "warp-9-brake-disc",
     "name": "Warp 9 brake disc",
     "brand": "Warp 9",
     "family": "wave",
     "params": {},
     "fit": "confirmed",
     "price": "From $69.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/surron-ultra-bee-brake-rotor",
     "note": "Price is for one disc. Ask the shop for the size.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/surron-ultra-bee-brake-rotor"
    },
    {
     "id": "warp-9-260-mm-brake-disc",
     "name": "Warp 9 260 mm brake disc",
     "brand": "Warp 9",
     "family": "wave",
     "params": {
      "dia": 260
     },
     "fit": "confirmed",
     "price": "From $42.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-oversized-260mm-rotor-upgrade-front-only",
     "note": "The bigger disc needs a caliper adapter. Pick the option that includes it.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-oversized-260mm-rotor-upgrade-front-only"
    },
    {
     "id": "warp-9-300-mm-brake-disc-and-bracket",
     "name": "Warp 9 300 mm brake disc and bracket",
     "brand": "Warp 9",
     "family": "wave",
     "params": {
      "dia": 300
     },
     "fit": "confirmed",
     "price": "From $50.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-supermoto-300mm-rotor-and-caliper-bracket",
     "note": "Made for 17 inch supermoto wheels.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-supermoto-300mm-rotor-and-caliper-bracket"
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
     "name": "Stock 240 mm rear disc",
     "brand": "Sur-Ron",
     "family": "wave",
     "params": {
      "dia": 240
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
    },
    {
     "id": "ub-warp9-custom",
     "name": "Warp 9 custom wheels",
     "brand": "Warp 9",
     "family": "wave",
     "params": {
      "dia": 240
     },
     "fit": "confirmed",
     "price": "From $482.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee",
     "note": "The price is for one wheel. A full set costs more. Made to order, up to 7 weeks. Comes with a 240 mm brake disc and a sprocket. Ask the shop for the sizes.",
     "kitId": "ub-warp9-custom",
     "source": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee"
    },
    {
     "id": "ub-warp9-sm17",
     "name": "Warp 9 17 inch supermoto wheel set",
     "brand": "Warp 9",
     "family": "wave",
     "params": {
      "dia": 240
     },
     "fit": "confirmed",
     "price": "From $1,483.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee",
     "note": "Tires, brake discs, a 44-tooth sprocket and a caliper adapter are included. Painted rims cost $1,583.",
     "kitId": "ub-warp9-sm17",
     "source": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee"
    },
    {
     "id": "warp-9-brake-disc",
     "name": "Warp 9 brake disc",
     "brand": "Warp 9",
     "family": "wave",
     "params": {},
     "fit": "confirmed",
     "price": "From $69.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/surron-ultra-bee-brake-rotor",
     "note": "Price is for one disc. Ask the shop for the size.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/surron-ultra-bee-brake-rotor"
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
     "color": "#8C7355",
     "finish": "anodised",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock front brake",
     "brand": "Sur-Ron",
     "family": "caliper",
     "params": {
      "big": true
     },
     "fit": "stock",
     "price": 229.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/surron-ultra-bee-complete-oem-front-brake-kit",
     "note": "4-piston brake. The price is for a complete front brake.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/surron-ultra-bee-complete-oem-front-brake-kit"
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
     "color": "#8C7355",
     "finish": "anodised",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock rear brake",
     "brand": "Sur-Ron",
     "family": "caliper",
     "params": {
      "big": true
     },
     "fit": "stock",
     "price": 229.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/surron-ultra-bee-complete-oem-rear-brake-kit",
     "note": "4-piston brake. The price is for a complete rear brake.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/surron-ultra-bee-complete-oem-rear-brake-kit"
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
     "brand": "Sur-Ron",
     "family": "hoses",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-rear-brake-line"
    }
   ]
  },
  "frontDiscGuard": {
   "name": "Front brake disc guard",
   "system": "Wheels and drive",
   "optional": true,
   "zones": [
    {
     "id": "guard",
     "name": "Disc guard",
     "color": "#b9bcc0",
     "finish": "anodised",
     "powder": true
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
     "id": "kke-aluminum-front-disc-guard",
     "name": "KKE aluminum front disc guard",
     "brand": "KKE",
     "family": "surron-ultra-bee:band",
     "params": {},
     "fit": "confirmed",
     "price": 79.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/kke-aluminum-front-brake-disc-guard-for-surron-ultra-bee",
     "note": "For 2023 to 2025 bikes.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/kke-aluminum-front-brake-disc-guard-for-surron-ultra-bee"
    }
   ]
  },
  "rearDiscGuard": {
   "name": "Rear brake disc guard",
   "system": "Wheels and drive",
   "optional": true,
   "zones": [
    {
     "id": "guard",
     "name": "Disc guard",
     "color": "#b9bcc0",
     "finish": "anodised",
     "powder": true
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
     "id": "kke-aluminum-rear-disc-guard",
     "name": "KKE aluminum rear disc guard",
     "brand": "KKE",
     "family": "surron-ultra-bee:band",
     "params": {},
     "fit": "confirmed",
     "price": 79.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/kke-aluminum-rear-brake-disk-guard-for-surron-ultra-bee",
     "note": "For 2023 to 2025 bikes.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/kke-aluminum-rear-brake-disk-guard-for-surron-ultra-bee"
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
     "name": "Stock rear sprocket",
     "brand": "Sur-Ron",
     "family": "sprocket",
     "params": {
      "teeth": 47,
      "style": "arms",
      "arms": 6
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "46 or 47 teeth, so count yours.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee"
    },
    {
     "id": "ub-warp9-custom",
     "name": "Warp 9 custom wheels",
     "brand": "Warp 9",
     "family": "sprocket",
     "params": {
      "style": "arms",
      "arms": 6
     },
     "fit": "confirmed",
     "price": "From $482.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee",
     "note": "The price is for one wheel. A full set costs more. Made to order, up to 7 weeks. Comes with a 240 mm brake disc and a sprocket. Ask the shop for the sizes.",
     "kitId": "ub-warp9-custom",
     "source": "https://parts.electriccyclerider.com/products/warp-9-wheel-surron-ultra-bee"
    },
    {
     "id": "ub-warp9-sm17",
     "name": "Warp 9 17 inch supermoto wheel set",
     "brand": "Warp 9",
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
     "price": "From $1,483.00",
     "priceFrom": true,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee",
     "note": "Tires, brake discs, a 44-tooth sprocket and a caliper adapter are included. Painted rims cost $1,583.",
     "kitId": "ub-warp9-sm17",
     "source": "https://chargedcycleworks.com/products/17-supermoto-wheelset-for-surron-ultra-bee"
    },
    {
     "id": "warp-9-40t-rear-sprocket",
     "name": "Warp 9 40T rear sprocket",
     "brand": "Warp 9",
     "family": "sprocket",
     "params": {
      "teeth": 40,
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
     "price": 65,
     "priceFrom": false,
     "stock": null,
     "url": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee",
     "note": "You will likely need to shorten the chain.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee"
    },
    {
     "id": "warp-9-44t-rear-sprocket",
     "name": "Warp 9 44T rear sprocket",
     "brand": "Warp 9",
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
     "price": 65,
     "priceFrom": false,
     "stock": null,
     "url": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee"
    },
    {
     "id": "warp-9-50t-rear-sprocket",
     "name": "Warp 9 50T rear sprocket",
     "brand": "Warp 9",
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
     "price": 65,
     "priceFrom": false,
     "stock": null,
     "url": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee"
    },
    {
     "id": "warp-9-52t-rear-sprocket",
     "name": "Warp 9 52T rear sprocket",
     "brand": "Warp 9",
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
     "price": 68,
     "priceFrom": false,
     "stock": null,
     "url": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee",
     "note": "You will likely need a longer chain.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee"
    },
    {
     "id": "warp-9-54t-rear-sprocket",
     "name": "Warp 9 54T rear sprocket",
     "brand": "Warp 9",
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
     "price": 71,
     "priceFrom": false,
     "stock": null,
     "url": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee",
     "note": "You will likely need a longer chain.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee"
    },
    {
     "id": "warp-9-56t-rear-sprocket",
     "name": "Warp 9 56T rear sprocket",
     "brand": "Warp 9",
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
     "price": 79,
     "priceFrom": false,
     "stock": null,
     "url": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee",
     "note": "You will likely need a longer chain.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee"
    },
    {
     "id": "warp-9-58t-rear-sprocket",
     "name": "Warp 9 58T rear sprocket",
     "brand": "Warp 9",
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
     "price": 79,
     "priceFrom": false,
     "stock": null,
     "url": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee",
     "note": "You will likely need a longer chain.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee"
    },
    {
     "id": "warp-9-60t-rear-sprocket",
     "name": "Warp 9 60T rear sprocket",
     "brand": "Warp 9",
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
     "price": 79,
     "priceFrom": false,
     "stock": null,
     "url": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee",
     "note": "You will likely need a longer chain.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-rear-sprocket-for-ultra-bee"
    },
    {
     "id": "kke-50t-aluminum-rear-sprocket",
     "name": "KKE 50T aluminum rear sprocket",
     "brand": "KKE",
     "family": "sprocket",
     "params": {
      "teeth": 50,
      "style": "arms",
      "arms": 6
     },
     "fit": "confirmed",
     "price": 79.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/kke-rear-50t-aluminum-sprocket-for-surron-ultra-bee-electric-bike-collective",
     "note": "",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/kke-rear-50t-aluminum-sprocket-for-surron-ultra-bee-electric-bike-collective"
    },
    {
     "id": "kke-53t-aluminum-rear-sprocket",
     "name": "KKE 53T aluminum rear sprocket",
     "brand": "KKE",
     "family": "sprocket",
     "params": {
      "teeth": 53,
      "style": "arms",
      "arms": 6
     },
     "fit": "confirmed",
     "price": 79.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/kke-rear-53t-aluminum-sprocket-for-surron-ultra-bee-electric-bike-collective",
     "note": "You will likely need a longer chain.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/kke-rear-53t-aluminum-sprocket-for-surron-ultra-bee-electric-bike-collective"
    },
    {
     "id": "edirtybike-dirtybike-steel-rear-sprocket",
     "name": "DirtyBike steel rear sprocket",
     "brand": "eDirtyBike",
     "family": "sprocket",
     "params": {
      "style": "arms",
      "arms": 6
     },
     "fit": "confirmed",
     "price": "From $46.00",
     "priceFrom": true,
     "stock": null,
     "url": "https://parts.electriccyclerider.com/products/dirtybike-steel-rear-sprocket-for-surron-ultra-bee",
     "note": "Pick your tooth count on the shop page.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/dirtybike-steel-rear-sprocket-for-surron-ultra-bee"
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
     "name": "Stock 13T front sprocket",
     "brand": "Sur-Ron",
     "family": "sprocket",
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
     "id": "warp-9-front-sprocket",
     "name": "Warp 9 front sprocket",
     "brand": "Warp 9",
     "family": "sprocket",
     "params": {},
     "fit": "confirmed",
     "price": "From $22.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-jackshaft-sprocket",
     "note": "Pick your tooth count on the shop page.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-jackshaft-sprocket"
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
     "color": "#8f9398",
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
     "name": "Stock 520 chain, 96 links",
     "brand": "Sur-Ron",
     "family": "roller",
     "params": {
      "std": 520
     },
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
     "id": "ek-520-m3-chain",
     "name": "EK 520 M3 chain",
     "brand": "EK",
     "family": "roller",
     "params": {
      "std": 520
     },
     "fit": "confirmed",
     "price": 113.79,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/surron-ultra-bee-chain",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/surron-ultra-bee-chain"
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
     "name": "Guide",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "block",
     "name": "Wear block",
     "color": "#0f0f10",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "roller",
     "name": "Roller",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bdc2",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock chain guide",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:vee",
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
     "id": "rtech-oversize-chain-guide",
     "name": "RTech oversize chain guide",
     "brand": "RTech",
     "family": "surron-ultra-bee:vee",
     "params": {
      "big": true
     },
     "fit": "confirmed",
     "price": 43,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/rtech-oversize-chain-guide-surron-ultra-bee",
     "note": "",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/rtech-oversize-chain-guide-surron-ultra-bee"
    },
    {
     "id": "ebmx-competition-chain-guide",
     "name": "EBMX competition chain guide",
     "brand": "EBMX",
     "family": "surron-ultra-bee:vee",
     "params": {
      "big": true,
      "metal": true,
      "colors": {
       "guide": {
        "hex": "#2a2c2f",
        "finish": "anodised"
       }
      }
     },
     "fit": "confirmed",
     "price": 99,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://parts.electriccyclerider.com/products/ebmx-competition-chain-guide-for-ultra-bee",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/ebmx-competition-chain-guide-for-ultra-bee"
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
     "color": "#B8862F",
     "finish": "anodised",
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
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "guard",
     "name": "Fork guards",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "guardInsert",
     "name": "Guard insert",
     "color": "#1f2023",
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
     "color": "#c4161c",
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
     "name": "Stock KKE inverted fork",
     "brand": "KKE",
     "family": "usd",
     "params": {
      "guards": "both"
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
    },
    {
     "id": "ecr-complete-factory-tuned-fork",
     "name": "ECR complete factory-tuned fork",
     "brand": "ECR / KKE",
     "family": "usd",
     "params": {
      "adjusters": true,
      "rings": true,
      "guards": "none"
     },
     "fit": "confirmed",
     "price": 1399,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/ecr-factory-fork-for-surron-ultra-bee",
     "note": "A tuned version of the stock fork.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/ecr-factory-fork-for-surron-ultra-bee"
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
     "color": "#b9bcc0",
     "finish": "raw",
     "powder": true
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock triple clamps",
     "brand": "Sur-Ron",
     "family": "cast",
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
  "steeringDamper": {
   "name": "Steering damper",
   "system": "Front end",
   "optional": true,
   "zones": [
    {
     "id": "damper",
     "name": "Damper",
     "color": "#1b1c1f",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "knob",
     "name": "Knob and pin",
     "color": "#b9bcc0",
     "finish": "anodised",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Mount",
     "color": "#2a2c2f",
     "finish": "anodised",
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
     "id": "kke-steering-damper",
     "name": "KKE steering damper",
     "brand": "KKE",
     "family": "surron-ultra-bee:stab",
     "params": {},
     "fit": "confirmed",
     "price": 240,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/kke-ultra-bee-steering-stabilizer",
     "note": "Calms the handlebar on rough ground. Have a mechanic fit it.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/kke-ultra-bee-steering-stabilizer"
    },
    {
     "id": "warp-9-steering-damper-mount",
     "name": "Steering damper mount",
     "brand": "Warp 9",
     "family": "surron-ultra-bee:stab",
     "params": {
      "mount": true
     },
     "fit": "confirmed",
     "price": 65,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-stabilizer-mount-with-frame-post",
     "note": "Mount only. The damper is sold separately. Have a mechanic fit it.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-stabilizer-mount-with-frame-post"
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
     "color": "#17181b",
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
     "name": "Stock aluminum handlebar",
     "brand": "Sur-Ron",
     "family": "taper",
     "params": {
      "width": 800
     },
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
    },
    {
     "id": "warp-9-tapped-handlebar-cr-high-bend",
     "name": "Warp 9 tapped handlebar, CR High bend",
     "brand": "Warp 9",
     "family": "taper",
     "params": {
      "clampDia": 28.6,
      "width": 790,
      "rise": 71,
      "colors": {
       "bar": {
        "hex": "#17181a",
        "finish": "satin"
       }
      }
     },
     "fit": "confirmed",
     "price": 98,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-tapped-handlebars",
     "note": "28.6 mm where it is clamped. Bar ends and bolts are included.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-tapped-handlebars"
    },
    {
     "id": "warp-9-tapped-handlebar-ktm-sx-bend",
     "name": "Warp 9 tapped handlebar, KTM SX bend",
     "brand": "Warp 9",
     "family": "taper",
     "params": {
      "clampDia": 28.6,
      "width": 808,
      "rise": 70,
      "colors": {
       "bar": {
        "hex": "#17181a",
        "finish": "satin"
       }
      }
     },
     "fit": "confirmed",
     "price": 98,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-tapped-handlebars",
     "note": "28.6 mm where it is clamped. Bar ends and bolts are included.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-tapped-handlebars"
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
     "brand": "Sur-Ron",
     "family": "block",
     "params": {},
     "fit": "stock",
     "price": "CA$42.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-handlebar-riser",
     "note": "Comes on the bike. Price is in Canadian dollars.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-handlebar-riser"
    },
    {
     "id": "tusk-handlebar-risers",
     "name": "Tusk handlebar risers",
     "brand": "Tusk",
     "family": "block",
     "params": {
      "extra": 20
     },
     "fit": "confirmed",
     "price": 22.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/tusk-handlebar-risers-for-surron-ultra-bee",
     "note": "Ask the shop how high they lift the bar.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/tusk-handlebar-risers-for-surron-ultra-bee"
    },
    {
     "id": "warp-9-flex-bar-mount-v2",
     "name": "Warp 9 flex bar mount V2",
     "brand": "Warp 9",
     "family": "block",
     "params": {
      "extra": 20
     },
     "fit": "confirmed",
     "price": 131,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-flex-bar-mount-for-surron-ultra-bee",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-flex-bar-mount-for-surron-ultra-bee"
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
     "finish": "satin",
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
     "brand": "Sur-Ron",
     "family": "ribs",
     "params": {},
     "fit": "stock",
     "price": 38.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/complete-replacement-grip-set-for-surron-ultra-bee",
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/complete-replacement-grip-set-for-surron-ultra-bee"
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
     "brand": "Sur-Ron",
     "family": "hydraulic",
     "params": {},
     "fit": "stock",
     "price": 79.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/brake-lever-set-for-surron-ultra-bee",
     "note": "Sold as a front and rear pair.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/brake-lever-set-for-surron-ultra-bee"
    },
    {
     "id": "ub-kke-levers",
     "name": "KKE aluminum brake levers",
     "brand": "KKE",
     "family": "hydraulic",
     "params": {},
     "fit": "confirmed",
     "price": 49.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/kke-aluminum-brake-levers-for-surron-ultra-bee",
     "note": "Sold as a front and rear pair.",
     "kitId": "ub-kke-levers",
     "source": "https://parts.electriccyclerider.com/products/kke-aluminum-brake-levers-for-surron-ultra-bee"
    },
    {
     "id": "ub-warp9-levers",
     "name": "Warp 9 brake levers",
     "brand": "Warp 9",
     "family": "hydraulic",
     "params": {},
     "fit": "confirmed",
     "price": 46,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-brake-levers-for-surron-ultra-bee",
     "note": "Ask if you get one lever or two.",
     "kitId": "ub-warp9-levers",
     "source": "https://parts.electriccyclerider.com/products/warp-9-brake-levers-for-surron-ultra-bee"
    },
    {
     "id": "ub-dirtybike-levers",
     "name": "DirtyBike folding brake lever set",
     "brand": "DirtyBike",
     "family": "folding",
     "params": {},
     "fit": "confirmed",
     "price": 63,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://parts.electriccyclerider.com/products/dirtybike-folding-brake-lever-set-for-surron-ultra-bee",
     "note": "Sold as a front and rear pair.",
     "kitId": "ub-dirtybike-levers",
     "source": "https://parts.electriccyclerider.com/products/dirtybike-folding-brake-lever-set-for-surron-ultra-bee"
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
     "brand": "Sur-Ron",
     "family": "hydraulic",
     "params": {},
     "fit": "stock",
     "price": 79.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/brake-lever-set-for-surron-ultra-bee",
     "note": "Sold as a front and rear pair.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/brake-lever-set-for-surron-ultra-bee"
    },
    {
     "id": "ub-kke-levers",
     "name": "KKE aluminum brake levers",
     "brand": "KKE",
     "family": "hydraulic",
     "params": {},
     "fit": "confirmed",
     "price": 49.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/kke-aluminum-brake-levers-for-surron-ultra-bee",
     "note": "Sold as a front and rear pair.",
     "kitId": "ub-kke-levers",
     "source": "https://parts.electriccyclerider.com/products/kke-aluminum-brake-levers-for-surron-ultra-bee"
    },
    {
     "id": "ub-warp9-levers",
     "name": "Warp 9 brake levers",
     "brand": "Warp 9",
     "family": "hydraulic",
     "params": {},
     "fit": "confirmed",
     "price": 46,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-brake-levers-for-surron-ultra-bee",
     "note": "Ask if you get one lever or two.",
     "kitId": "ub-warp9-levers",
     "source": "https://parts.electriccyclerider.com/products/warp-9-brake-levers-for-surron-ultra-bee"
    },
    {
     "id": "ub-dirtybike-levers",
     "name": "DirtyBike folding brake lever set",
     "brand": "DirtyBike",
     "family": "folding",
     "params": {},
     "fit": "confirmed",
     "price": 63,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://parts.electriccyclerider.com/products/dirtybike-folding-brake-lever-set-for-surron-ultra-bee",
     "note": "Sold as a front and rear pair.",
     "kitId": "ub-dirtybike-levers",
     "source": "https://parts.electriccyclerider.com/products/dirtybike-folding-brake-lever-set-for-surron-ultra-bee"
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
     "brand": "Sur-Ron",
     "family": "twist",
     "params": {},
     "fit": "stock",
     "price": "From $69.00",
     "priceFrom": true,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/ultra-bee-oem-throttle",
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/ultra-bee-oem-throttle"
    },
    {
     "id": "warp-9-throttle-tube",
     "name": "Warp 9 throttle tube",
     "brand": "Warp 9",
     "family": "twist",
     "params": {},
     "fit": "confirmed",
     "price": 36,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-throttle-tube",
     "note": "Tube only. Your stock throttle sensor stays.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-throttle-tube"
    },
    {
     "id": "dirtybike-aluminum-throttle-tube",
     "name": "DirtyBike aluminum throttle tube",
     "brand": "DirtyBike",
     "family": "twist",
     "params": {},
     "fit": "confirmed",
     "price": 29.99,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://parts.electriccyclerider.com/products/dirtybike-ultra-bee-aluminum-throttle-tube",
     "note": "Tube only. Your stock throttle sensor stays.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/dirtybike-ultra-bee-aluminum-throttle-tube"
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
     "name": "Dash",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "bezel",
     "name": "Screen frame",
     "color": "#0f1012",
     "finish": "gloss",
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
     "name": "Numbers",
     "color": "#dff3ff",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "icons",
     "name": "Icons",
     "color": "#3a4852",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "mount",
     "name": "Mount",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock display",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:dash",
     "params": {},
     "fit": "stock",
     "price": "CA$239.99",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-dashboard-display",
     "note": "Comes on the bike. Price is in Canadian dollars.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-dashboard-display"
    },
    {
     "id": "ub-ebmx-x9000",
     "name": "X-9000 V3 controller kit",
     "brand": "EBMX",
     "family": "surron-ultra-bee:dash",
     "params": {
      "small": true
     },
     "fit": "confirmed",
     "price": 1345,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/x-9000-controller",
     "note": "Comes with its own cables and a small screen. Voltage, plug and current must match your bike. A wrong match can start a fire.",
     "kitId": "ub-ebmx-x9000",
     "source": "https://parts.electriccyclerider.com/products/x-9000-controller"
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
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:dash",
     "params": {},
     "fit": "stock",
     "price": "CA$76.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/key-switch-set",
     "note": "Comes on the bike. Price is in Canadian dollars.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/key-switch-set"
    }
   ]
  },
  "headlight": {
   "name": "Headlight",
   "system": "Front end",
   "optional": true,
   "zones": [
    {
     "id": "visor",
     "name": "Visor",
     "color": "#141516",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "housing",
     "name": "Lamp body",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "mask",
     "name": "Lamp background",
     "color": "#0c0d0e",
     "finish": "matte",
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
     "name": "Reflectors",
     "color": "#dfe3e8",
     "finish": "chrome",
     "powder": false
    },
    {
     "id": "lamp",
     "name": "Light",
     "color": "#fff6e6",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Bracket",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock headlight",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:shield",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-head-light-shroud"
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
     "name": "Plate",
     "color": "#3a3c40",
     "finish": "satin",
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
     "id": "charged-cycle-works-number-plate-adapter",
     "name": "Number plate adapter",
     "brand": "Charged Cycle Works",
     "family": "surron-ultra-bee:small",
     "params": {},
     "fit": "confirmed",
     "price": 25,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/65cc-number-plate-adapter-for-surron-ultra-bee",
     "note": "Lets you mount a 65cc-size plate. The plate is sold separately.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/65cc-number-plate-adapter-for-surron-ultra-bee"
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
     "color": "#141516",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Mount",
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
     "name": "Stock front fender",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:beak",
     "params": {},
     "fit": "stock",
     "price": "CA$67.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-front-fender",
     "note": "Comes on the bike. Price is in Canadian dollars.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-front-fender"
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
     "name": "Shell",
     "color": "#141516",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "insert",
     "name": "Ribbed base",
     "color": "#1b1c1f",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "mount",
     "name": "Mount",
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
     "name": "Stock handguards",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:shell",
     "params": {},
     "fit": "stock",
     "price": "CA$27.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-handguard-left",
     "note": "Price is for one side. Some bikes come without them. Price is in Canadian dollars.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-handguard-left"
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
     "name": "Motor body",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "caps",
     "name": "End plates",
     "color": "#2a2c2f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "shaft",
     "name": "Shaft",
     "color": "#c9ccd0",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Cable glands and bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock motor",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:ringfin",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
    },
    {
     "id": "ebmx-xub-80-motor",
     "name": "EBMX XUB-80 motor",
     "brand": "EBMX",
     "family": "surron-ultra-bee:ringfin",
     "params": {
      "fins": 12,
      "colors": {
       "case": {
        "hex": "#2b2d30",
        "finish": "anodised"
       },
       "caps": {
        "hex": "#17181a",
        "finish": "anodised"
       }
      }
     },
     "fit": "confirmed",
     "price": 1300,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://parts.electriccyclerider.com/products/ebmx-xub-80-surron-ultra-bee-motor-pre-order",
     "note": "Voltage, plug and current must match your bike. A wrong match can start a fire.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/ebmx-xub-80-surron-ultra-bee-motor-pre-order"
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
     "name": "Left cap",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "ring",
     "name": "Ring",
     "color": "#D7F23A",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "coverR",
     "name": "Right cap",
     "color": "#b9bcc0",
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
     "name": "Stock motor cover",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:cring",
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
  "primaryDrive": {
   "name": "Primary drive (motor to front sprocket)",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "belt",
     "name": "Belt or chain",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "carrier",
     "name": "Big pulley",
     "color": "#8d9298",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "shaft",
     "name": "Shaft and small pulley",
     "color": "#c9ccd0",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "seal",
     "name": "Seals",
     "color": "#141414",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "cover",
     "name": "Belt cover",
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock belt primary drive",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:belt",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "A belt from the motor, then a chain to the wheel.",
     "kitId": null,
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
    },
    {
     "id": "gates-gt4-primary-belt",
     "name": "Gates GT4 primary belt",
     "brand": "Gates",
     "family": "surron-ultra-bee:belt",
     "params": {
      "colors": {
       "belt": {
        "hex": "#1d2a4a",
        "finish": "matte"
       }
      }
     },
     "fit": "confirmed",
     "price": 49,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/gates-gt4-primary-belt-for-surron-ultra-bee",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/gates-gt4-primary-belt-for-surron-ultra-bee"
    },
    {
     "id": "warp-9-chain-drive-conversion-kit",
     "name": "Warp 9 chain drive conversion kit",
     "brand": "Warp 9",
     "family": "surron-ultra-bee:belt",
     "params": {
      "kind": "chain",
      "colors": {
       "belt": {
        "hex": "#b4b8bd",
        "finish": "raw"
       },
       "carrier": {
        "hex": "#b9bcc0",
        "finish": "raw"
       }
      }
     },
     "fit": "confirmed",
     "price": 119,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-chain-drive-conversion-kit",
     "note": "Swaps the belt for a chain.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-chain-drive-conversion-kit"
    },
    {
     "id": "gritshift-heavy-hitter-520-primary-chain-convers",
     "name": "GritShift Heavy Hitter 520 primary chain conversion",
     "brand": "GritShift",
     "family": "surron-ultra-bee:belt",
     "params": {
      "kind": "chain",
      "colors": {
       "belt": {
        "hex": "#c39a3b",
        "finish": "anodised"
       },
       "carrier": {
        "hex": "#2a2c2f",
        "finish": "anodised"
       }
      }
     },
     "fit": "confirmed",
     "price": 119.89,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/heavy-hitter-520-primary-chain-conversion",
     "note": "Swaps the belt for a chain.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/heavy-hitter-520-primary-chain-conversion"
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
     "id": "ends",
     "name": "Front plug block",
     "color": "#26282b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "handle",
     "name": "Handle",
     "color": "#111213",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "plug",
     "name": "Round plug",
     "color": "#26282b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "gauge",
     "name": "Gauge",
     "color": "#1a3a2a",
     "finish": "gloss",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock 74V 55Ah battery",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:ribbed",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "You can lift it out of the bike.",
     "kitId": null,
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
    },
    {
     "id": "dhs-72v-65ah-battery",
     "name": "DHS 72V 65Ah battery",
     "brand": "DHS",
     "family": "surron-ultra-bee:ribbed",
     "params": {
      "taller": 10,
      "colors": {
       "case": {
        "hex": "#232527",
        "finish": "satin"
       }
      }
     },
     "fit": "confirmed",
     "price": 2299,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/72v-65ah-battery-for-surron-ultra-bee",
     "note": "Voltage, plug and current must match your bike. A wrong match can start a fire.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/72v-65ah-battery-for-surron-ultra-bee"
    },
    {
     "id": "dhs-72v-65ah-race-battery-rs50-cells",
     "name": "DHS 72V 65Ah race battery (RS50 cells)",
     "brand": "DHS",
     "family": "surron-ultra-bee:ribbed",
     "params": {
      "taller": 10,
      "colors": {
       "case": {
        "hex": "#2a2c2f",
        "finish": "satin"
       },
       "plug": {
        "hex": "#c4161c",
        "finish": "satin"
       }
      }
     },
     "fit": "confirmed",
     "price": 2599,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/dhs-72v-65ah-rs50-61kw-battery-for-surron-ultra-bee",
     "note": "Voltage, plug and current must match your bike. A wrong match can start a fire.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/dhs-72v-65ah-rs50-61kw-battery-for-surron-ultra-bee"
    }
   ]
  },
  "batteryTray": {
   "name": "Battery cover and mount",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "brace",
     "name": "Side brace",
     "color": "#5F6772",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "cover",
     "name": "Lid and box",
     "color": "#1a1b1d",
     "finish": "satin",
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
     "name": "Stock battery cover and mount",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:brace",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://surron.ca/collections/all-parts-1/products/ultra-bee-front-battery-support-plate"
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
     "name": "Finned case",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "plugs",
     "name": "Plugs",
     "color": "#111213",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "lugs",
     "name": "Studs",
     "color": "#c77b3f",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Mounts",
     "color": "#1e1f22",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "cover",
     "name": "Front badge plate",
     "color": "#26282b",
     "finish": "satin",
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
     "name": "Stock controller",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:tall",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://ampdbros.com.au/pages/surron-ultra-bee-specifications"
    },
    {
     "id": "ub-ebmx-x9000",
     "name": "X-9000 V3 controller kit",
     "brand": "EBMX",
     "family": "surron-ultra-bee:tall",
     "params": {
      "fins": 15,
      "badge": true,
      "colors": {
       "case": {
        "hex": "#17181a",
        "finish": "anodised"
       }
      }
     },
     "fit": "confirmed",
     "price": 1345,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/x-9000-controller",
     "note": "Comes with its own cables and a small screen. Voltage, plug and current must match your bike. A wrong match can start a fire.",
     "kitId": "ub-ebmx-x9000",
     "source": "https://parts.electriccyclerider.com/products/x-9000-controller"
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
     "color": "#e06a12",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "lead",
     "name": "Battery lead, plus",
     "color": "#c8202a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "ground",
     "name": "Battery lead, minus",
     "color": "#141414",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "loom",
     "name": "Loom",
     "color": "#1e1e1e",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "clips",
     "name": "Clips",
     "color": "#2a2c2f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "box",
     "name": "Horn and small box",
     "color": "#17181a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "sign",
     "name": "Warning triangle",
     "color": "#f2c012",
     "finish": "gloss",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock wiring",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:loom",
     "params": {},
     "fit": "stock",
     "price": "CA$219.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-main-wire-harness",
     "note": "Comes on the bike. Price is in Canadian dollars.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-main-wire-harness"
    },
    {
     "id": "ebmx-x-9000-race-harness-v2",
     "name": "EBMX X-9000 race harness V2",
     "brand": "EBMX",
     "family": "surron-ultra-bee:loom",
     "params": {
      "sleeve": true,
      "colors": {
       "loom": {
        "hex": "#2a2c2f",
        "finish": "satin"
       }
      }
     },
     "fit": "confirmed",
     "price": 100,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/x-9000-controller-race-harness-for-ultra-bee",
     "note": "It only works with the EBMX X-9000 controller.",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/x-9000-controller-race-harness-for-ultra-bee"
    }
   ]
  },
  "chargePort": {
   "name": "Charge port",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "plate",
     "name": "Plate",
     "color": "#26282b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "cap",
     "name": "Cap",
     "color": "#141414",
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
     "name": "Stock charge port",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:neck",
     "params": {},
     "fit": "stock",
     "price": null,
     "priceFrom": false,
     "stock": null,
     "url": null,
     "note": "Comes on the bike.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/storm-bee-charge-port-cap"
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
     "name": "Seat top",
     "color": "#1C1C1E",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "sides",
     "name": "Seat sides",
     "color": "#1C1C1E",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "thread",
     "name": "Seams and grooves",
     "color": "#111113",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "ribs",
     "name": "Gripper ribs",
     "color": "#26262a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "pan",
     "name": "Seat base",
     "color": "#17181a",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock seat",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:flat",
     "params": {},
     "fit": "stock",
     "price": "CA$134.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-seat-assembly",
     "note": "For 2023 and 2024 bikes. The 2025 seat is a different part. Price is in Canadian dollars.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-seat-assembly"
    },
    {
     "id": "sur-ron-lowered-seat-1-inch-lower",
     "name": "Lowered seat, 1 inch lower",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:flat",
     "params": {
      "lower": 25
     },
     "fit": "confirmed",
     "price": "CA$139.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-lowered-seat-1-lower",
     "note": "For 2023 and 2024 bikes. Price is in Canadian dollars.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-lowered-seat-1-lower"
    },
    {
     "id": "guts-seat-cover",
     "name": "GUTS seat cover",
     "brand": "GUTS Racing",
     "family": "surron-ultra-bee:flat",
     "params": {
      "ribs": 9
     },
     "fit": "confirmed",
     "price": 79.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/guts-seat-cover-for-surron-ultra-bee",
     "note": "Cover only. It goes on your stock seat.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/guts-seat-cover-for-surron-ultra-bee"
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
     "name": "Side panels",
     "color": "#141516",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "facet",
     "name": "Diamond facet",
     "color": "#1b1c1f",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "trim",
     "name": "Black trim",
     "color": "#1b1c1f",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "lid",
     "name": "Lid behind the neck",
     "color": "#4a4f56",
     "finish": "satin",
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
     "name": "Stock plastics",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:pointed",
     "params": {},
     "fit": "stock",
     "price": 139.99,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://parts.electriccyclerider.com/products/surron-ultra-bee-oem-plastics-kit",
     "note": "Sold as one full plastics kit.",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/surron-ultra-bee-oem-plastics-kit"
    },
    {
     "id": "ub-rtech-factory",
     "name": "RTech factory plastic kit",
     "brand": "RTech",
     "family": "surron-ultra-bee:pointed",
     "params": {
      "colors": {
       "panel": {
        "hex": "#ecedee",
        "finish": "gloss"
       },
       "facet": {
        "hex": "#ecedee",
        "finish": "gloss"
       }
      }
     },
     "fit": "confirmed",
     "price": 189,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/zap-technix-rtech-factory-plastic-kit",
     "note": "Full plastics kit.",
     "kitId": "ub-rtech-factory",
     "source": "https://parts.electriccyclerider.com/products/zap-technix-rtech-factory-plastic-kit"
    },
    {
     "id": "ub-rtech-color",
     "name": "RTech colored plastics kit",
     "brand": "RTech",
     "family": "surron-ultra-bee:pointed",
     "params": {
      "colors": {
       "panel": {
        "hex": "#c4161c",
        "finish": "gloss"
       },
       "facet": {
        "hex": "#c4161c",
        "finish": "gloss"
       }
      }
     },
     "fit": "confirmed",
     "price": 162.99,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://chargedcycleworks.com/products/colored-plastics-for-surron-ultra-bee",
     "note": "Full plastics kit.",
     "kitId": "ub-rtech-color",
     "source": "https://chargedcycleworks.com/products/colored-plastics-for-surron-ultra-bee"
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
     "name": "Rear side panels",
     "color": "#141516",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "trim",
     "name": "Black trim",
     "color": "#1b1c1f",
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
     "name": "Stock rear side panels",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:strip",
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
  "tail": {
   "name": "Tail",
   "system": "Body",
   "optional": false,
   "zones": [
    {
     "id": "tail",
     "name": "Tail",
     "color": "#141516",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "insert",
     "name": "Underside pad",
     "color": "#2c2e31",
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
     "name": "Stock tail",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:flat",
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
     "name": "Inner fender",
     "color": "#1b1c1f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "flap",
     "name": "Mud flap",
     "color": "#161718",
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
     "name": "Stock rear fender",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:inner",
     "params": {},
     "fit": "stock",
     "price": "CA$44.99",
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-rear-fender",
     "note": "Comes on the bike. Price is in Canadian dollars.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-rear-fender"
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
     "color": "#b0101a",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "housing",
     "name": "Housing",
     "color": "#1e1e1e",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "leds",
     "name": "LEDs",
     "color": "#ff5a4a",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Bracket",
     "color": "#26282b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "lead",
     "name": "Cable",
     "color": "#141414",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock tail light",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:small",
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
     "id": "project-9-brake-light",
     "name": "Project 9 brake light",
     "brand": "Project 9",
     "family": "surron-ultra-bee:small",
     "params": {
      "wide": true
     },
     "fit": "confirmed",
     "price": 99.95,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/project-9-surron-ultra-bee-brake-light",
     "note": "",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/project-9-surron-ultra-bee-brake-light"
    }
   ]
  },
  "rearRack": {
   "name": "Rear rack",
   "system": "Body",
   "optional": true,
   "zones": [
    {
     "id": "rack",
     "name": "Rack",
     "color": "#17181a",
     "finish": "satin",
     "powder": true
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
     "id": "warp-9-rear-rack",
     "name": "Warp 9 rear rack",
     "brand": "Warp 9",
     "family": "surron-ultra-bee:rack",
     "params": {
      "style": "tube"
     },
     "fit": "confirmed",
     "price": 127,
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-rear-rack",
     "note": "",
     "kitId": null,
     "source": "https://parts.electriccyclerider.com/products/warp-9-surron-ultra-bee-rear-rack"
    },
    {
     "id": "ebmx-cargo-rack",
     "name": "EBMX cargo rack",
     "brand": "EBMX",
     "family": "surron-ultra-bee:rack",
     "params": {
      "style": "plate"
     },
     "fit": "confirmed",
     "price": 85,
     "priceFrom": false,
     "stock": "Sold out",
     "url": "https://chargedcycleworks.com/products/ebmx-cargo-rack-for-surron-ultra-bee",
     "note": "",
     "kitId": null,
     "source": "https://chargedcycleworks.com/products/ebmx-cargo-rack-for-surron-ultra-bee"
    },
    {
     "id": "sur-ron-rear-luggage-rack",
     "name": "Rear luggage rack",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:rack",
     "params": {
      "style": "wide"
     },
     "fit": "confirmed",
     "price": "CA$179.99",
     "priceFrom": false,
     "stock": "In stock",
     "url": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-rear-luggage-rack",
     "note": "Price is in Canadian dollars.",
     "kitId": null,
     "source": "https://surron.ca/collections/ultra-bee-parts-1/products/ultra-bee-rear-luggage-rack"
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
     "name": "Main stripe",
     "color": "#C79A4B",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "mark2",
     "name": "Thin line",
     "color": "#f2f2f2",
     "finish": "gloss",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock graphics",
     "brand": "Sur-Ron",
     "family": "surron-ultra-bee:stripes",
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
 "pairs": [
  {
   "if": {
    "frontRim": "ub-kke-21-18"
   },
   "needs": {
    "frontTire": []
   },
   "why": "This wheel needs a 21 inch tire. There is no match on this list, so buy one separately."
  },
  {
   "if": {
    "frontRim": "ub-kke-21-18-tires"
   },
   "needs": {
    "frontTire": [
     "ub-kke-21-18-tires"
    ]
   },
   "why": "This wheel needs a 21 inch tire."
  },
  {
   "if": {
    "frontRim": "ub-warp9-sm17"
   },
   "needs": {
    "frontTire": [
     "ub-warp9-sm17"
    ]
   },
   "why": "This wheel needs a 17 inch tire."
  },
  {
   "if": {
    "frontTire": "ub-kke-21-18-tires"
   },
   "needs": {
    "frontRim": [
     "ub-kke-21-18-tires"
    ]
   },
   "why": "These tires come fitted to their own wheels."
  },
  {
   "if": {
    "frontTire": "ub-warp9-sm17"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-sm17"
    ]
   },
   "why": "These tires come fitted to their own wheels."
  },
  {
   "if": {
    "rearRim": "ub-kke-21-18"
   },
   "needs": {
    "rearTire": [
     "stock",
     "sur-ron-100-90-18-off-road-rear-tire"
    ]
   },
   "why": "This wheel needs an 18 inch tire."
  },
  {
   "if": {
    "rearRim": "ub-kke-21-18-tires"
   },
   "needs": {
    "rearTire": [
     "ub-kke-21-18-tires",
     "stock",
     "sur-ron-100-90-18-off-road-rear-tire"
    ]
   },
   "why": "This wheel needs an 18 inch tire."
  },
  {
   "if": {
    "rearRim": "ub-warp9-sm17"
   },
   "needs": {
    "rearTire": [
     "ub-warp9-sm17"
    ]
   },
   "why": "This wheel needs a 17 inch tire."
  },
  {
   "if": {
    "rearTire": "sur-ron-100-90-18-off-road-rear-tire"
   },
   "needs": {
    "rearRim": [
     "stock",
     "ub-kke-21-18",
     "ub-kke-21-18-tires",
     "ub-warp9-custom",
     "ub-oem-sm"
    ]
   },
   "why": "This tire needs an 18 inch wheel."
  },
  {
   "if": {
    "rearTire": "ub-kke-21-18-tires"
   },
   "needs": {
    "rearRim": [
     "ub-kke-21-18-tires"
    ]
   },
   "why": "These tires come fitted to their own wheels."
  },
  {
   "if": {
    "rearTire": "ub-warp9-sm17"
   },
   "needs": {
    "rearRim": [
     "ub-warp9-sm17"
    ]
   },
   "why": "These tires come fitted to their own wheels."
  },
  {
   "if": {
    "axleBlocks": "ub-ebmx-axle"
   },
   "needs": {
    "rearAxle": [
     "ub-ebmx-axle"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearAxle": "ub-ebmx-axle"
   },
   "needs": {
    "axleBlocks": [
     "ub-ebmx-axle"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontTire": "ub-kke-21-18-tires"
   },
   "needs": {
    "frontSpokes": [
     "ub-kke-21-18-tires"
    ],
    "frontHub": [
     "ub-kke-21-18-tires"
    ],
    "rearRim": [
     "ub-kke-21-18-tires"
    ],
    "rearSpokes": [
     "ub-kke-21-18-tires"
    ],
    "rearHub": [
     "ub-kke-21-18-tires"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontRim": "ub-kke-21-18-tires"
   },
   "needs": {
    "frontSpokes": [
     "ub-kke-21-18-tires"
    ],
    "frontHub": [
     "ub-kke-21-18-tires"
    ],
    "rearRim": [
     "ub-kke-21-18-tires"
    ],
    "rearSpokes": [
     "ub-kke-21-18-tires"
    ],
    "rearHub": [
     "ub-kke-21-18-tires"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontSpokes": "ub-kke-21-18-tires"
   },
   "needs": {
    "frontRim": [
     "ub-kke-21-18-tires"
    ],
    "frontHub": [
     "ub-kke-21-18-tires"
    ],
    "rearRim": [
     "ub-kke-21-18-tires"
    ],
    "rearSpokes": [
     "ub-kke-21-18-tires"
    ],
    "rearHub": [
     "ub-kke-21-18-tires"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontHub": "ub-kke-21-18-tires"
   },
   "needs": {
    "frontRim": [
     "ub-kke-21-18-tires"
    ],
    "frontSpokes": [
     "ub-kke-21-18-tires"
    ],
    "rearRim": [
     "ub-kke-21-18-tires"
    ],
    "rearSpokes": [
     "ub-kke-21-18-tires"
    ],
    "rearHub": [
     "ub-kke-21-18-tires"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearTire": "ub-kke-21-18-tires"
   },
   "needs": {
    "frontRim": [
     "ub-kke-21-18-tires"
    ],
    "frontSpokes": [
     "ub-kke-21-18-tires"
    ],
    "frontHub": [
     "ub-kke-21-18-tires"
    ],
    "rearSpokes": [
     "ub-kke-21-18-tires"
    ],
    "rearHub": [
     "ub-kke-21-18-tires"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearRim": "ub-kke-21-18-tires"
   },
   "needs": {
    "frontRim": [
     "ub-kke-21-18-tires"
    ],
    "frontSpokes": [
     "ub-kke-21-18-tires"
    ],
    "frontHub": [
     "ub-kke-21-18-tires"
    ],
    "rearSpokes": [
     "ub-kke-21-18-tires"
    ],
    "rearHub": [
     "ub-kke-21-18-tires"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearSpokes": "ub-kke-21-18-tires"
   },
   "needs": {
    "frontRim": [
     "ub-kke-21-18-tires"
    ],
    "frontSpokes": [
     "ub-kke-21-18-tires"
    ],
    "frontHub": [
     "ub-kke-21-18-tires"
    ],
    "rearRim": [
     "ub-kke-21-18-tires"
    ],
    "rearHub": [
     "ub-kke-21-18-tires"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearHub": "ub-kke-21-18-tires"
   },
   "needs": {
    "frontRim": [
     "ub-kke-21-18-tires"
    ],
    "frontSpokes": [
     "ub-kke-21-18-tires"
    ],
    "frontHub": [
     "ub-kke-21-18-tires"
    ],
    "rearRim": [
     "ub-kke-21-18-tires"
    ],
    "rearSpokes": [
     "ub-kke-21-18-tires"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontTire": "ub-warp9-sm17"
   },
   "needs": {
    "frontSpokes": [
     "ub-warp9-sm17"
    ],
    "frontHub": [
     "ub-warp9-sm17"
    ],
    "rearRim": [
     "ub-warp9-sm17"
    ],
    "rearSpokes": [
     "ub-warp9-sm17"
    ],
    "rearHub": [
     "ub-warp9-sm17"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontRim": "ub-warp9-sm17"
   },
   "needs": {
    "frontSpokes": [
     "ub-warp9-sm17"
    ],
    "frontHub": [
     "ub-warp9-sm17"
    ],
    "rearRim": [
     "ub-warp9-sm17"
    ],
    "rearSpokes": [
     "ub-warp9-sm17"
    ],
    "rearHub": [
     "ub-warp9-sm17"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontSpokes": "ub-warp9-sm17"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-sm17"
    ],
    "frontHub": [
     "ub-warp9-sm17"
    ],
    "rearRim": [
     "ub-warp9-sm17"
    ],
    "rearSpokes": [
     "ub-warp9-sm17"
    ],
    "rearHub": [
     "ub-warp9-sm17"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontHub": "ub-warp9-sm17"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-sm17"
    ],
    "frontSpokes": [
     "ub-warp9-sm17"
    ],
    "rearRim": [
     "ub-warp9-sm17"
    ],
    "rearSpokes": [
     "ub-warp9-sm17"
    ],
    "rearHub": [
     "ub-warp9-sm17"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearTire": "ub-warp9-sm17"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-sm17"
    ],
    "frontSpokes": [
     "ub-warp9-sm17"
    ],
    "frontHub": [
     "ub-warp9-sm17"
    ],
    "rearSpokes": [
     "ub-warp9-sm17"
    ],
    "rearHub": [
     "ub-warp9-sm17"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearRim": "ub-warp9-sm17"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-sm17"
    ],
    "frontSpokes": [
     "ub-warp9-sm17"
    ],
    "frontHub": [
     "ub-warp9-sm17"
    ],
    "rearSpokes": [
     "ub-warp9-sm17"
    ],
    "rearHub": [
     "ub-warp9-sm17"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearSpokes": "ub-warp9-sm17"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-sm17"
    ],
    "frontSpokes": [
     "ub-warp9-sm17"
    ],
    "frontHub": [
     "ub-warp9-sm17"
    ],
    "rearRim": [
     "ub-warp9-sm17"
    ],
    "rearHub": [
     "ub-warp9-sm17"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearHub": "ub-warp9-sm17"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-sm17"
    ],
    "frontSpokes": [
     "ub-warp9-sm17"
    ],
    "frontHub": [
     "ub-warp9-sm17"
    ],
    "rearRim": [
     "ub-warp9-sm17"
    ],
    "rearSpokes": [
     "ub-warp9-sm17"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontDisc": "ub-warp9-sm17"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-sm17"
    ],
    "frontSpokes": [
     "ub-warp9-sm17"
    ],
    "frontHub": [
     "ub-warp9-sm17"
    ],
    "rearRim": [
     "ub-warp9-sm17"
    ],
    "rearSpokes": [
     "ub-warp9-sm17"
    ],
    "rearHub": [
     "ub-warp9-sm17"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearDisc": "ub-warp9-sm17"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-sm17"
    ],
    "frontSpokes": [
     "ub-warp9-sm17"
    ],
    "frontHub": [
     "ub-warp9-sm17"
    ],
    "rearRim": [
     "ub-warp9-sm17"
    ],
    "rearSpokes": [
     "ub-warp9-sm17"
    ],
    "rearHub": [
     "ub-warp9-sm17"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearSprocket": "ub-warp9-sm17"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-sm17"
    ],
    "frontSpokes": [
     "ub-warp9-sm17"
    ],
    "frontHub": [
     "ub-warp9-sm17"
    ],
    "rearRim": [
     "ub-warp9-sm17"
    ],
    "rearSpokes": [
     "ub-warp9-sm17"
    ],
    "rearHub": [
     "ub-warp9-sm17"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontRim": "ub-kke-21-18"
   },
   "needs": {
    "frontSpokes": [
     "ub-kke-21-18"
    ],
    "frontHub": [
     "ub-kke-21-18"
    ],
    "rearRim": [
     "ub-kke-21-18"
    ],
    "rearSpokes": [
     "ub-kke-21-18"
    ],
    "rearHub": [
     "ub-kke-21-18"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontSpokes": "ub-kke-21-18"
   },
   "needs": {
    "frontRim": [
     "ub-kke-21-18"
    ],
    "frontHub": [
     "ub-kke-21-18"
    ],
    "rearRim": [
     "ub-kke-21-18"
    ],
    "rearSpokes": [
     "ub-kke-21-18"
    ],
    "rearHub": [
     "ub-kke-21-18"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontHub": "ub-kke-21-18"
   },
   "needs": {
    "frontRim": [
     "ub-kke-21-18"
    ],
    "frontSpokes": [
     "ub-kke-21-18"
    ],
    "rearRim": [
     "ub-kke-21-18"
    ],
    "rearSpokes": [
     "ub-kke-21-18"
    ],
    "rearHub": [
     "ub-kke-21-18"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearRim": "ub-kke-21-18"
   },
   "needs": {
    "frontRim": [
     "ub-kke-21-18"
    ],
    "frontSpokes": [
     "ub-kke-21-18"
    ],
    "frontHub": [
     "ub-kke-21-18"
    ],
    "rearSpokes": [
     "ub-kke-21-18"
    ],
    "rearHub": [
     "ub-kke-21-18"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearSpokes": "ub-kke-21-18"
   },
   "needs": {
    "frontRim": [
     "ub-kke-21-18"
    ],
    "frontSpokes": [
     "ub-kke-21-18"
    ],
    "frontHub": [
     "ub-kke-21-18"
    ],
    "rearRim": [
     "ub-kke-21-18"
    ],
    "rearHub": [
     "ub-kke-21-18"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearHub": "ub-kke-21-18"
   },
   "needs": {
    "frontRim": [
     "ub-kke-21-18"
    ],
    "frontSpokes": [
     "ub-kke-21-18"
    ],
    "frontHub": [
     "ub-kke-21-18"
    ],
    "rearRim": [
     "ub-kke-21-18"
    ],
    "rearSpokes": [
     "ub-kke-21-18"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontRim": "ub-warp9-custom"
   },
   "needs": {
    "frontSpokes": [
     "ub-warp9-custom"
    ],
    "frontHub": [
     "ub-warp9-custom"
    ],
    "rearRim": [
     "ub-warp9-custom"
    ],
    "rearSpokes": [
     "ub-warp9-custom"
    ],
    "rearHub": [
     "ub-warp9-custom"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontSpokes": "ub-warp9-custom"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-custom"
    ],
    "frontHub": [
     "ub-warp9-custom"
    ],
    "rearRim": [
     "ub-warp9-custom"
    ],
    "rearSpokes": [
     "ub-warp9-custom"
    ],
    "rearHub": [
     "ub-warp9-custom"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontHub": "ub-warp9-custom"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-custom"
    ],
    "frontSpokes": [
     "ub-warp9-custom"
    ],
    "rearRim": [
     "ub-warp9-custom"
    ],
    "rearSpokes": [
     "ub-warp9-custom"
    ],
    "rearHub": [
     "ub-warp9-custom"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearRim": "ub-warp9-custom"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-custom"
    ],
    "frontSpokes": [
     "ub-warp9-custom"
    ],
    "frontHub": [
     "ub-warp9-custom"
    ],
    "rearSpokes": [
     "ub-warp9-custom"
    ],
    "rearHub": [
     "ub-warp9-custom"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearSpokes": "ub-warp9-custom"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-custom"
    ],
    "frontSpokes": [
     "ub-warp9-custom"
    ],
    "frontHub": [
     "ub-warp9-custom"
    ],
    "rearRim": [
     "ub-warp9-custom"
    ],
    "rearHub": [
     "ub-warp9-custom"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearHub": "ub-warp9-custom"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-custom"
    ],
    "frontSpokes": [
     "ub-warp9-custom"
    ],
    "frontHub": [
     "ub-warp9-custom"
    ],
    "rearRim": [
     "ub-warp9-custom"
    ],
    "rearSpokes": [
     "ub-warp9-custom"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontDisc": "ub-warp9-custom"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-custom"
    ],
    "frontSpokes": [
     "ub-warp9-custom"
    ],
    "frontHub": [
     "ub-warp9-custom"
    ],
    "rearRim": [
     "ub-warp9-custom"
    ],
    "rearSpokes": [
     "ub-warp9-custom"
    ],
    "rearHub": [
     "ub-warp9-custom"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearDisc": "ub-warp9-custom"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-custom"
    ],
    "frontSpokes": [
     "ub-warp9-custom"
    ],
    "frontHub": [
     "ub-warp9-custom"
    ],
    "rearRim": [
     "ub-warp9-custom"
    ],
    "rearSpokes": [
     "ub-warp9-custom"
    ],
    "rearHub": [
     "ub-warp9-custom"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearSprocket": "ub-warp9-custom"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-custom"
    ],
    "frontSpokes": [
     "ub-warp9-custom"
    ],
    "frontHub": [
     "ub-warp9-custom"
    ],
    "rearRim": [
     "ub-warp9-custom"
    ],
    "rearSpokes": [
     "ub-warp9-custom"
    ],
    "rearHub": [
     "ub-warp9-custom"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontRim": "ub-oem-sm"
   },
   "needs": {
    "frontSpokes": [
     "ub-oem-sm"
    ],
    "frontHub": [
     "ub-oem-sm"
    ],
    "rearRim": [
     "ub-oem-sm"
    ],
    "rearSpokes": [
     "ub-oem-sm"
    ],
    "rearHub": [
     "ub-oem-sm"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontSpokes": "ub-oem-sm"
   },
   "needs": {
    "frontRim": [
     "ub-oem-sm"
    ],
    "frontHub": [
     "ub-oem-sm"
    ],
    "rearRim": [
     "ub-oem-sm"
    ],
    "rearSpokes": [
     "ub-oem-sm"
    ],
    "rearHub": [
     "ub-oem-sm"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "frontHub": "ub-oem-sm"
   },
   "needs": {
    "frontRim": [
     "ub-oem-sm"
    ],
    "frontSpokes": [
     "ub-oem-sm"
    ],
    "rearRim": [
     "ub-oem-sm"
    ],
    "rearSpokes": [
     "ub-oem-sm"
    ],
    "rearHub": [
     "ub-oem-sm"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearRim": "ub-oem-sm"
   },
   "needs": {
    "frontRim": [
     "ub-oem-sm"
    ],
    "frontSpokes": [
     "ub-oem-sm"
    ],
    "frontHub": [
     "ub-oem-sm"
    ],
    "rearSpokes": [
     "ub-oem-sm"
    ],
    "rearHub": [
     "ub-oem-sm"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearSpokes": "ub-oem-sm"
   },
   "needs": {
    "frontRim": [
     "ub-oem-sm"
    ],
    "frontSpokes": [
     "ub-oem-sm"
    ],
    "frontHub": [
     "ub-oem-sm"
    ],
    "rearRim": [
     "ub-oem-sm"
    ],
    "rearHub": [
     "ub-oem-sm"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "rearHub": "ub-oem-sm"
   },
   "needs": {
    "frontRim": [
     "ub-oem-sm"
    ],
    "frontSpokes": [
     "ub-oem-sm"
    ],
    "frontHub": [
     "ub-oem-sm"
    ],
    "rearRim": [
     "ub-oem-sm"
    ],
    "rearSpokes": [
     "ub-oem-sm"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "leverL": "ub-kke-levers"
   },
   "needs": {
    "leverR": [
     "ub-kke-levers"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "leverR": "ub-kke-levers"
   },
   "needs": {
    "leverL": [
     "ub-kke-levers"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "leverL": "ub-warp9-levers"
   },
   "needs": {
    "leverR": [
     "ub-warp9-levers"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "leverR": "ub-warp9-levers"
   },
   "needs": {
    "leverL": [
     "ub-warp9-levers"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "leverL": "ub-dirtybike-levers"
   },
   "needs": {
    "leverR": [
     "ub-dirtybike-levers"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "leverR": "ub-dirtybike-levers"
   },
   "needs": {
    "leverL": [
     "ub-dirtybike-levers"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "display": "ub-ebmx-x9000"
   },
   "needs": {
    "controller": [
     "ub-ebmx-x9000"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "controller": "ub-ebmx-x9000"
   },
   "needs": {
    "display": [
     "ub-ebmx-x9000"
    ]
   },
   "why": "Sold as one set."
  },
  {
   "if": {
    "wiring": "ebmx-x-9000-race-harness-v2"
   },
   "needs": {
    "controller": [
     "ub-ebmx-x9000"
    ]
   },
   "why": "These cables only work with the EBMX X-9000 controller."
  },
  {
   "if": {
    "frontDisc": "warp-9-300-mm-brake-disc-and-bracket"
   },
   "needs": {
    "frontRim": [
     "ub-warp9-sm17"
    ]
   },
   "why": "This disc is made for the 17 inch supermoto wheels."
  }
 ]
};
