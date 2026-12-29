// Parts for the Yozma IN10 builder. Fit labels: stock, confirmed (a seller names the IN10), adapt, look.
window.BIKE_CATALOG = {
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
     "name": "Stock frame",
     "brand": "Yozma",
     "family": "cradle",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": "https://prodirtbike.com/products/yozma-in-10-electric-dirt-bike",
     "note": "High-carbon steel. Tube diameter, headset bearing size and head angle: not published. No replacement frame found for sale. Spars follow the pictures; tubes behind the plastics are a best guess.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "gusseted",
     "name": "Gusseted frame (preview)",
     "brand": null,
     "family": "cradle",
     "params": {
      "extraGussets": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only, nothing to buy. Shows how welded gusset plates would look. Do not weld a frame without a qualified fabricator.",
     "source": null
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
     "name": "End plugs",
     "color": "#151517",
     "finish": "matte",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock subframe",
     "brand": "Yozma",
     "family": "loop",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "not published. Separate or welded: not stated. Soleil sells a cosmetic subframe cover, listed for the Tuttio only. Hidden by the plastics in every picture: this shape is a guess.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "braced",
     "name": "Braced subframe (preview)",
     "brand": null,
     "family": "loop",
     "params": {
      "brace": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only, nothing to buy. Adds a diagonal on each side.",
     "source": null
    },
    {
     "id": "short",
     "name": "Shortened tail loop (preview)",
     "brand": null,
     "family": "loop",
     "params": {
      "cut": 70
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only, nothing to buy. 70 mm off the tail; the stock tail and seat would lose their rear support. Do not cut a subframe without a qualified fabricator.",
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
     "color": "#17181a",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "caps",
     "name": "Clip-on arm guards",
     "color": "#c4161c",
     "finish": "gloss",
     "powder": false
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
     "name": "Pivot bushes and clips",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock swingarm",
     "brand": "Yozma",
     "family": "box",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "not published: length, pivot bolt, dropout slot and axle size. Not found for sale. Shape drawn from product pictures, not from a drawing.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "coated",
     "name": "Powder-coated stock swingarm (preview)",
     "brand": null,
     "family": "box",
     "params": {
      "noCaps": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "No replacement swingarm found. A coater must remove bearings/bushes first and keep powder off pivot and axle faces; mechanic refits and torques. Shown with the clip-on guards off.",
     "source": "research/compat_wheels.json"
    },
    {
     "id": "extended",
     "name": "Extended swingarm (preview)",
     "brand": null,
     "family": "box",
     "params": {
      "ext": 45
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "None found for sale. Longer arm would alter chain, brake hose, shock load and handling; do not weld one without a qualified fabricator. Preview shows a 45 mm longer slot and tail; the wheel stays where it is.",
     "source": "research/compat_wheels.json"
    },
    {
     "id": "truss",
     "name": "Braced swingarm (preview)",
     "brand": null,
     "family": "box",
     "params": {
      "truss": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only, nothing to buy. Tubular brace over each arm. Do not weld a swingarm without a qualified fabricator.",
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
     "color": "#c4161c",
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
     "id": "shaft",
     "name": "Shaft",
     "color": "#dfe3e7",
     "finish": "chrome",
     "powder": false
    },
    {
     "id": "reservoir",
     "name": "Reservoir",
     "color": "#c79a3a",
     "finish": "anodised",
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
     "name": "Stock coil shock",
     "brand": "Yozma",
     "family": "coilover",
     "params": {},
     "fit": "stock",
     "price": 49.99,
     "url": "https://yozmasport.com/products/yozma-in-10-back-hydraulic-suspension",
     "note": "Maker replacement rear shock by its title. Length and options not read. SAFETY: suspension-critical. Have a mechanic fit it. Red or Black. Eye-to-eye, stroke and spring rate are not published. Drawn from pictures.",
     "source": "research/verified.json ; research/stock_parts.json",
     "stock": "not marked sold out in the list"
    },
    {
     "id": "dnm",
     "name": "Yozma Upgraded Rear Shock",
     "brand": "DNM",
     "family": "coilover",
     "params": {
      "adjust": true,
      "coils": 8,
      "wire": 9,
      "coilOD": 56,
      "shaft": 8,
      "preload": 6
     },
     "fit": "confirmed",
     "price": 119.0,
     "url": "https://www.rodrandd.com/products/yozma-upgraded-rear-shock-dnm",
     "note": "Names IN10; Pro listed separately. $119 (was $129). Length and spring rate not given. Copy is six weeks old: recheck stock. One of six reviews said it did not fit. Seller guide: direct bolt-on for the IN10, adjustable rebound and preload. The Pro takes a different DNM. Length, stroke and spring rate not published there; price not seen. Same title is also listed by EZE Ryders, Turner Motorbikes and thatrazorkidd.shop. Ask for the right spring for your weight. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it.",
     "source": "research/compat_front.json ; research/verified.json",
     "stock": "sold out",
     "verdict": "changed"
    },
    {
     "id": "cover-soleil",
     "name": "Shock cover (sleeve on the stock shock)",
     "brand": "Soleil Supplies (seller)",
     "family": "coilover",
     "params": {
      "sleeve": true
     },
     "fit": "confirmed",
     "price": "From $20",
     "url": "https://soleilsupplies.com/collections/all/products/warp-9-shock-cover",
     "note": "Fabric-style sleeve accessory; size not published. 'From' price. Not a shock.",
     "source": "research/stock_parts.json",
     "priceFrom": true
    },
    {
     "id": "cover-warp9",
     "name": "E-Moto Shock Cover (sleeve on the stock shock)",
     "brand": "Warp 9",
     "family": "coilover",
     "params": {
      "sleeve": true
     },
     "fit": "look",
     "price": 17.0,
     "url": "https://tbelectricmoto.com/products/warp-9-e-moto-shock-cover",
     "note": "A 4 mm neoprene sleeve, not a shock. In the shop's IN10 collection; the IN10 is not named. Sold in: black.",
     "source": "research/compat_front.json"
    },
    {
     "id": "rfloxa",
     "name": "RAB53RV Rear Shock",
     "brand": "Rfloxa",
     "family": "coilover",
     "params": {
      "res": "piggyback",
      "adjust": true,
      "wire": 9.5,
      "coils": 7,
      "coilOD": 57,
      "shaft": 8
     },
     "fit": "look",
     "price": 259.99,
     "url": "https://gritshift.com/collections/yozma-in10-parts/products/rfloxa-rab53rv-rear-shock",
     "note": "'Universal fit' in the shop's IN10 collection; no length read and no stock IN10 shock length is published. Do not order on looks. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it. The reservoir and shape shown are a guess.",
     "source": "research/compat_front.json"
    },
    {
     "id": "remote",
     "name": "Remote reservoir shock (preview)",
     "brand": null,
     "family": "coilover",
     "params": {
      "res": "remote",
      "adjust": true,
      "wire": 9,
      "coils": 8
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only, nothing to buy.",
     "source": null
    }
   ]
  },
  "skidPlate": {
   "name": "Motor guard / skid plate",
   "system": "Frame",
   "optional": true,
   "zones": [
    {
     "id": "plate",
     "name": "Guard",
     "color": "#2b2d30",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "vents",
     "name": "Vents",
     "color": "#0c0d0e",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "weld",
     "name": "Weld seams",
     "color": "#c9cdd2",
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
     "name": "Stock belly guard",
     "brand": "Yozma",
     "family": "guard",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Part of the stock lower covers. No matching spare was found for sale.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "alloy",
     "name": "Skid plate (preview shape)",
     "brand": "none",
     "family": "alloy",
     "params": {
      "th": 4
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "No skid plate naming the IN10 or a bike on its platform was found. Preview only, nothing to buy.",
     "source": "research/compat_front.json"
    },
    {
     "id": "alloySolid",
     "name": "Solid skid plate (preview)",
     "brand": null,
     "family": "alloy",
     "params": {
      "th": 5,
      "holes": 0
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only, nothing to buy. Undrilled version of the alloy plate.",
     "source": null
    },
    {
     "id": "none",
     "name": "No guard",
     "brand": null,
     "family": "none",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Motor and lower rails left open.",
     "source": null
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
     "name": "Stock folding pegs",
     "brand": "Yozma",
     "family": "fold",
     "params": {
      "type": "saw"
     },
     "fit": "stock",
     "price": 50.0,
     "url": "https://yozmasport.com/products/yozma-in-10-pedals",
     "note": "Genuine. Pivot pin, width and mount pattern not published. Retail box lists 1 right pedal to be fitted by the owner. Shape drawn from product pictures, not from a drawing. Sold as V1 or V2, so match yours first.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "ebss",
     "name": "Foot pegs, IN10",
     "brand": "eBike Super Shop (seller)",
     "family": "fold",
     "params": {
      "type": "saw"
     },
     "fit": "confirmed",
     "price": 75.0,
     "url": "https://ebikesupershop.com/products/emoto-pedals-yozma-in-10-foot-pegs",
     "note": "Size not published on the listing card; product page not opened. Listing names the IN10.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "exc-wide",
     "name": "Wide Pegs",
     "brand": "EXC Designs",
     "family": "fold",
     "params": {
      "type": "plat",
      "depth": 56,
      "rows": 3,
      "cols": 2,
      "pins": 5,
      "pinH": 4.5,
      "colors": {
       "body": {
        "hex": "#dfe3e8",
        "finish": "chrome"
       }
      }
     },
     "fit": "confirmed",
     "price": 59.99,
     "url": "https://excdesigns.us/collections/yozma-parts/products/tuttio-wide-pegs",
     "note": "Names IN10 and Pro. Price was $69.99 in our data, $59.99 in this copy (regular $65.99). Chrome or black. Recheck price. Names IN10, IN10 Pro, Tuttio Soleil 01, ETM RTR Sport, RTR Lite. Size not stated. Rider-weight part: use the supplied hardware and check it is tight. Sold in: chrome, black. Shape and size are approximate.",
     "source": "research/compat_front.json ; research/verified.json",
     "stock": "add-to-cart shown; stock not stated",
     "verdict": "changed"
    },
    {
     "id": "soleil-wide",
     "name": "Tuttio & Yozma Upgraded Wide Pegs",
     "brand": "Soleil Supplies",
     "family": "fold",
     "params": {
      "type": "plat",
      "depth": 60,
      "rows": 4,
      "cols": 2,
      "pins": 6,
      "pinH": 7,
      "spike": true,
      "square": true
     },
     "fit": "confirmed",
     "price": "From $70",
     "url": "https://soleilsupplies.com/products/tuttio-soleil-01-upgraded-pegs-v2",
     "note": "Listed for Tuttio Soleil 01, In 10, In 10 Pro. Price is 'from'; peg mounts are an option. Rider-weight part: use the supplied hardware and check it is tight. Sold in: black with silver spikes, black with blue spikes, chrome with silver spikes, chrome with blue spikes. Shape and size are approximate.",
     "source": "research/compat_front.json",
     "priceFrom": true
    },
    {
     "id": "soleil-drop",
     "name": "Yozma Drop Pegs",
     "brand": "Soleil Supplies",
     "family": "fold",
     "params": {
      "type": "plat",
      "depth": 50,
      "rows": 3,
      "cols": 1,
      "drop": 24,
      "pins": 5,
      "spike": true,
      "colors": {
       "body": {
        "hex": "#dfe3e8",
        "finish": "chrome"
       }
      }
     },
     "fit": "confirmed",
     "price": 45.0,
     "url": "https://soleilsupplies.com/products/yozma-drop-pegs",
     "note": "Listed for In 10 and In 10 Pro. The drop distance was not read; lower pegs reduce ground clearance. Rider-weight part: use the supplied hardware and check it is tight. Sold in: mirror chrome, gloss black. Shape and size are approximate. Drawn 24 mm lower as an example.",
     "source": "research/compat_front.json"
    },
    {
     "id": "felon",
     "name": "Titanium Pegs, Tuttio / Yozma / RTR",
     "brand": "Felon Supply",
     "family": "fold",
     "params": {
      "type": "plat",
      "depth": 58,
      "rows": 2,
      "cols": 2,
      "round": true,
      "pins": 6,
      "pinH": 5
     },
     "fit": "look",
     "price": 59.99,
     "url": "https://felonsupply.com/products/peak-tuttio-yozma-rtr-titanium-pegs",
     "note": "Names 'Yozma' but not the model, and was out of stock. Aluminum body with titanium pins, despite the name. Ask the seller about the IN10. Rider-weight part: use the supplied hardware and check it is tight. Shape and size are approximate.",
     "source": "research/compat_front.json",
     "stock": "out of stock"
    },
    {
     "id": "sdplates",
     "name": "Wide CNC E-Moto Foot Pegs",
     "brand": "SD Plates",
     "family": "fold",
     "params": {
      "type": "plat",
      "depth": 62,
      "rows": 3,
      "cols": 2,
      "skew": true,
      "pins": 7,
      "pinH": 5,
      "plat": 14
     },
     "fit": "look",
     "price": 63.45,
     "url": "https://sdplates.store/products/e-moto-foot-pegs",
     "note": "In the shop's IN10 collection, but the title names Sur-Ron, Talaria and E-Ride, not Yozma. Rider-weight part: use the supplied hardware and check it is tight. Shape and size are approximate.",
     "source": "research/compat_front.json"
    },
    {
     "id": "none",
     "name": "No pegs",
     "brand": null,
     "family": "none",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Part taken off.",
     "source": null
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
     "name": "Stock side stand (down)",
     "brand": "Yozma",
     "family": "side",
     "params": {},
     "fit": "stock",
     "price": 29.99,
     "url": "https://yozmasport.com/products/yozma-in-10-dirt-bike-kickstand",
     "note": "Maker part listed for the IN 10; Pro not mentioned. Versions V1 to V4 with no guide: compare the mount with the old stand before ordering. Shown down with the bike upright, so the foot hangs clear of the ground.",
     "source": "research/verified.json",
     "stock": "in stock"
    },
    {
     "id": "stock-up",
     "name": "Stock side stand (folded up)",
     "brand": "Yozma",
     "family": "side",
     "params": {
      "folded": true
     },
     "fit": "stock",
     "price": 29.99,
     "url": "https://yozmasport.com/products/yozma-in-10-dirt-bike-kickstand",
     "note": "Maker part listed for the IN 10; Pro not mentioned. Versions V1 to V4 with no guide: compare the mount with the old stand before ordering. Same stand, folded up for riding.",
     "source": "research/verified.json",
     "stock": "in stock"
    },
    {
     "id": "tuttio",
     "name": "Tuttio Kickstand",
     "brand": "Soleil Supplies",
     "family": "side",
     "params": {
      "dia": 20,
      "foot": 29
     },
     "fit": "look",
     "price": 22.0,
     "url": "https://soleilsupplies.com/products/tuttio-soleil-01-kickstand",
     "note": "Listed for the Tuttio Soleil 01 only. The same shop marks other parts as fitting both bikes and does not do so here. No kickstand naming the IN10 was found.",
     "source": "research/compat_front.json"
    },
    {
     "id": "none",
     "name": "No stand",
     "brand": null,
     "family": "none",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Part taken off.",
     "source": null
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
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Brackets",
     "color": "#1a1b1d",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "bare",
     "name": "Bolts",
     "color": "#b4b9be",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock chain guard plate",
     "brand": "Yozma",
     "family": "plate",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": "https://prodirtbike.com/products/yozma-in-10-electric-dirt-bike",
     "note": "Seller says some batches may include one. Size and mounting not published. No IN10-specific guard found for sale. Shape drawn from product pictures, not from a drawing.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "mp",
     "name": "IN-10 chain guard",
     "brand": "MP Customs",
     "family": "plate",
     "params": {
      "type": "hood",
      "len": 180,
      "high": 130
     },
     "fit": "confirmed",
     "price": 20.0,
     "url": "https://mpcustoms.us/products/yozma-in-10-chain-guard",
     "note": "Page also calls it a 'chain guide guard', so it may be the guide rather than an upper guard: check photos. Standard or Pro not stated. Sold in: black. Only the outside size is known; the shape is approximate.",
     "source": "research/compat_wheels.json",
     "stock": "sold out"
    },
    {
     "id": "xikoby",
     "name": "Chain guide guard, IN10 / Pro / EM5",
     "brand": "XIKOBY",
     "family": "plate",
     "params": {
      "type": "hood",
      "len": 150,
      "high": 110
     },
     "fit": "confirmed",
     "price": null,
     "url": "https://us.amazon.com/XIKOBY-Valtinsu-Replacement-Heybike-Electric/dp/B0HBBQ1BZD",
     "note": "Title names IN10. Check chain runs freely and the mount holes match. May be a guide rather than an upper guard. Shape not seen; approximate.",
     "source": "research/compat_wheels.json ; research/verified.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "none",
     "name": "No guard",
     "brand": null,
     "family": "none",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "The seller says only some batches include one. Keep hands and clothing clear of an open chain.",
     "source": "research/stock_parts.json"
    }
   ]
  },
  "axleBlocks": {
   "name": "Axle blocks and adjusters",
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
     "name": "Stock axle blocks",
     "brand": "Yozma",
     "family": "blocks",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "not published; type (snail or block) not stated, none found for sale Drawn from pictures: square silver block in an open slot.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "sleeve",
     "name": "IN 10 front & rear axle sleeve",
     "brand": "Yozma",
     "family": "blocks",
     "params": {
      "type": "sleeve"
     },
     "fit": "confirmed",
     "price": "$14.99",
     "url": "https://yozmasport.com/products/yozma-in-10-front-rear-axle-sleeve",
     "note": "Maker's spare, but these are sleeves/spacers, not chain adjuster blocks. Mechanic must check axle fit and torque. Shown at the rear only.",
     "source": "research/compat_wheels.json ; research/verified.json",
     "stock": "not marked sold out in the list",
     "verdict": "ok"
    },
    {
     "id": "anodised",
     "name": "Anodized adjuster blocks (preview)",
     "brand": null,
     "family": "blocks",
     "params": {
      "r": 9,
      "pocket": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "No aftermarket adjuster block naming the IN10 found; stock slot size is unpublished. Holds the rear axle, so a mechanic must check any substitute.",
     "source": "research/compat_wheels.json"
    },
    {
     "id": "snail",
     "name": "Snail cam adjusters (preview)",
     "brand": null,
     "family": "blocks",
     "params": {
      "type": "snail"
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only, nothing to buy. Holds the rear axle, so a mechanic must check any substitute.",
     "source": null
    }
   ]
  },
  "fasteners": {
   "name": "Frame bolts",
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
     "brand": "Yozma",
     "family": "set",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "not published: no bolt list or torque table found. Soleil's titanium bolt kits are listed for the Tuttio only. Bolt sizes shown are approximate.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "ti-rotor",
     "name": "Titanium Rotor Bolts for Yozma IN10",
     "brand": "TB Electric Moto (seller)",
     "family": "set",
     "params": {},
     "fit": "confirmed",
     "price": 23.99,
     "url": "https://tbelectricmoto.com/products/titanium-rotor-bolts-for-yozma-in10",
     "note": "Title names the IN10. Pack quantity not read. Brake part: fit with correct torque and threadlock. These hold the brake discs, which are drawn with the discs, so the frame bolts here do not change.",
     "source": "research/verified.json",
     "stock": "in stock"
    },
    {
     "id": "ti-kit",
     "name": "Yozma Titanium Bolt Kit",
     "brand": "SD Plates",
     "family": "set",
     "params": {
      "head": "flange",
      "drill": true,
      "zone": "titanium"
     },
     "fit": "look",
     "price": 134.99,
     "url": "https://sdplates.store/products/yozma-titanium-bolt-kit-1",
     "note": "Sold in a collection titled for the IN10 and IN10 Pro, but the item itself says only 'Yozma'. Ask which bolts and which model. Do not swap axle, brake, steering or suspension bolts without a mechanic. Sold in: raw titanium.",
     "source": "research/compat_front.json"
    },
    {
     "id": "ti-forkguard",
     "name": "E-Moto Titanium Fork Guard Bolts, set of 6",
     "brand": "SD Plates",
     "family": "set",
     "params": {},
     "fit": "look",
     "price": 31.14,
     "url": "https://sdplates.store/products/all-emoto-fork-guard-titanium-bolts-set-of-6",
     "note": "Says 'all E-Moto'; no model named. Check thread and length against a stock bolt. These hold the fork guards, so the frame bolts here do not change.",
     "source": "research/compat_front.json"
    },
    {
     "id": "socket",
     "name": "Socket head bolts (preview)",
     "brand": null,
     "family": "set",
     "params": {
      "head": "socket"
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only, nothing to buy.",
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
     "name": "Stock knobby tire",
     "brand": "Yozma",
     "family": "knobby",
     "params": {
      "pattern": "mx"
     },
     "fit": "stock",
     "price": 109.99,
     "url": "https://ebikesupershop.com/products/emoto-tire-yozma-in-10-front-tire",
     "note": "14-inch. Yozma does not publish the size code; sellers list 60/100-14 for the IN10. The link is a replacement tire.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yaorise-offroad",
     "name": "60/100-14 (2.50-14) off-road tire and tube",
     "brand": "YAORISE",
     "family": "knobby",
     "params": {
      "pattern": "trail",
      "knob": 9,
      "odNominal": 476,
      "width": 60,
      "rimIn": 14
     },
     "fit": "confirmed",
     "price": null,
     "url": "https://www.amazon.com/YAORISE-Off-Road-Electric-Accessories-Replacment/dp/B0H331ZGW4",
     "note": "The title names the IN10. Tread drawn as a general off-road pattern. Check the size on your old tire first.",
     "source": "research/compat_wheels.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "street-60-100-14",
     "name": "60/100-14 street tire and tube",
     "brand": null,
     "family": "street",
     "params": {
      "pattern": "semi",
      "odNominal": 476,
      "width": 60,
      "rimIn": 14
     },
     "fit": "confirmed",
     "price": null,
     "url": "https://www.amazon.com/100-14-Street-Tuttio-Off%E2%80%91Road-Motorcycle/dp/B0HHRR3ZD6",
     "note": "The title names the IN10. Keeps your 14-inch front wheel. Tread drawn as a general street pattern. Check the size on your old tire first.",
     "source": "research/compat_wheels.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "dirt-set",
     "name": "Dirt tire and tube set, 60/100-14 front and 80/100-12 rear",
     "brand": null,
     "family": "knobby",
     "params": {
      "pattern": "mx",
      "odNominal": 476,
      "width": 60,
      "rimIn": 14
     },
     "fit": "confirmed",
     "price": null,
     "url": "https://www.amazon.com/2-50-14-3-00-12-Tire-Inner-Tube/dp/B0F4783CZQ",
     "note": "Front and rear tires sold together. The title names the IN10. Check the size on your old tire first.",
     "source": "research/compat_wheels.json",
     "setId": "dirt-set",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "scorpion-mx32",
     "name": "Scorpion MX32 Mid Soft",
     "brand": "Pirelli",
     "family": "knobby",
     "params": {
      "pattern": "mx",
      "knob": 12
     },
     "fit": "look",
     "price": "From $66.07",
     "url": "https://gritshift.com/products/pirelli-scorpion-mx32-mid-soft-tire",
     "note": "Preview only. The shop groups it with IN10 parts, but we could not confirm it comes in 60/100-14. Ask before you buy.",
     "source": "research/compat_wheels.json",
     "priceFrom": true
    },
    {
     "id": "yozma-street-12",
     "name": "Yozma street tire set, 12/12 inch",
     "brand": "Yozma",
     "family": "street",
     "params": {
      "odNominal": 459,
      "width": 110,
      "rimIn": 12,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": 349.0,
     "url": "https://yozmasport.com/products/yozma-electric-dirt-bike-street-tire-set-front-rear",
     "note": "Front and rear, sold together for the IN10 and IN11. The front needs a 12-inch rim, and your stock front is 14. Ask Yozma whether rims are included. Exact size not published: drawn as 110/70-12.",
     "source": "research/stock_parts.json",
     "stock": "in stock",
     "setId": "yozma-street-12"
    },
    {
     "id": "mtn12",
     "name": "12-inch wide supermoto wheel set (tire)",
     "brand": "MTN Moto Works",
     "family": "street",
     "params": {
      "odNominal": 459,
      "width": 110,
      "rimIn": 12,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "$379.95 set",
     "url": "https://mtnmotoworks.com/products/mtn-12-inch-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 and IN11. Comes with 110/70-12 and 120/70-12 street tires, two 190 mm rotors and a 48T 420 sprocket, but no chain. Colors listed: black, silver, white, teal, purple. The seller says to check fork, fender, hub and caliper clearance. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "mtn12"
    },
    {
     "id": "cc14",
     "name": "14/14 supermoto wheel set (tire)",
     "brand": "CCMoto",
     "family": "street",
     "params": {
      "odNominal": 518,
      "width": 90,
      "rimIn": 14,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://ccmoto.co/products/14-14in-supermoto-wheel-set-chrome",
     "note": "Sold only as a complete front and rear set. Pick the Tuttio/Yozma IN10/Heybike option, not the Pro. Comes with 90/90-14 street tires, both rotors and a rear sprocket (sizes not stated). The rear wheel grows from 12 to 14 inches, so ride height and gearing change. Chrome or black. Email the seller to confirm your model year. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "cc14"
    },
    {
     "id": "eze12",
     "name": "12-inch IN10 supermoto wheel kit (tire)",
     "brand": "EZE Ryders",
     "family": "street",
     "params": {
      "odNominal": 459,
      "width": 110,
      "rimIn": 12,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "$170 per wheel",
     "url": "https://ezeryders.com/products/yozma-in10-front-supermoto-kit",
     "note": "Complete front wheel, sold on its own and made only for the IN10. It bolts on and reuses your rotor. Rim width, tire size, spokes and color are not stated. Tire drawn as 110/70-12. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "eze12-front"
    },
    {
     "id": "forged12",
     "name": "12-inch supermoto wheel set (tire)",
     "brand": "Forged Racing",
     "family": "street",
     "params": {
      "odNominal": 459,
      "width": 110,
      "rimIn": 12,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://forged-racing.com/products/tuttio-razor-heybike-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 but does not say standard or Pro. Comes with 110/70-12 and 120/70-12 tires, two 190 mm rotors, a 48T 420 sprocket and spacers, for 12 mm axles. Black only. Final sale; US shipping usually adds $50 to $65. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "in stock",
     "verdict": "ok",
     "setId": "forged12"
    },
    {
     "id": "exc12",
     "name": "12-inch supermoto wheel set (tire)",
     "brand": "EXC Designs",
     "family": "street",
     "params": {
      "odNominal": 459,
      "width": 110,
      "rimIn": 12,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "$299.99 set",
     "url": "https://excdesigns.us/collections/tuttio-parts/products/tuttio-yozma-in10-strike-rtr-12-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set for the standard IN10; the Pro needs a different one. Comes with tires, tubes, spacers and 12 mm bearings. Black or chrome. Rotors and sprocket are not included, so keep yours. The page contradicts itself on this, so ask the seller. Tire drawn as 110/70-12. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "add-to-cart shown; stock not stated",
     "verdict": "ok",
     "setId": "exc12"
    },
    {
     "id": "soleil-sm",
     "name": "Supermoto wheel set (tire)",
     "brand": "Soleil Supplies",
     "family": "street",
     "params": {
      "odNominal": 459,
      "width": 110,
      "rimIn": 12,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "From $350",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-supermoto-wheel-set",
     "note": "Listed for the IN10, IN10 Pro and Tuttio Soleil 01. Glossy black or mirror chrome. $50 flat shipping. The rim size is not shown, so ask which size you get and whether tires are included. Tire drawn as 110/70-12. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/stock_parts.json",
     "priceFrom": true,
     "setId": "soleil-sm"
    },
    {
     "id": "trail-look",
     "name": "Trail tread (preview)",
     "brand": null,
     "family": "knobby",
     "params": {
      "pattern": "trail",
      "knob": 8
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Closer, lower blocks in the stock size.",
     "source": null
    },
    {
     "id": "semi-look",
     "name": "Dual-purpose tread (preview)",
     "brand": null,
     "family": "street",
     "params": {
      "pattern": "semi"
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Low curved blocks in the stock size.",
     "source": null
    },
    {
     "id": "sand-look",
     "name": "Sand and mud tread (preview)",
     "brand": null,
     "family": "knobby",
     "params": {
      "pattern": "sand",
      "knob": 15
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Tall blocks set far apart in the stock size.",
     "source": null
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
     "name": "Stock spoked rim (sold as a complete wheel)",
     "brand": "Yozma",
     "family": "dropCentre",
     "params": {},
     "fit": "stock",
     "price": "From $249",
     "url": "https://yozmasport.com/products/yozma-in-10-front-and-rear-wheel",
     "note": "14-inch rim. The link is a genuine complete wheel, front or rear, not a bare rim. Rim width is not published.",
     "source": "research/stock_parts.json",
     "priceFrom": true,
     "stock": "sold out"
    },
    {
     "id": "mtn12",
     "name": "12-inch wide supermoto wheel set",
     "brand": "MTN Moto Works",
     "family": "dropCentre",
     "params": {
      "rimIn": 12,
      "rimWidthIn": 2.5
     },
     "fit": "confirmed",
     "price": "$379.95 set",
     "url": "https://mtnmotoworks.com/products/mtn-12-inch-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 and IN11. Comes with 110/70-12 and 120/70-12 street tires, two 190 mm rotors and a 48T 420 sprocket, but no chain. Colors listed: black, silver, white, teal, purple. The seller says to check fork, fender, hub and caliper clearance. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "mtn12"
    },
    {
     "id": "cc14",
     "name": "14/14 supermoto wheel set",
     "brand": "CCMoto",
     "family": "dropCentre",
     "params": {
      "rimIn": 14,
      "rimWidthIn": 1.85,
      "colors": {
       "rim": {
        "hex": "#dfe3e8",
        "finish": "chrome"
       }
      }
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://ccmoto.co/products/14-14in-supermoto-wheel-set-chrome",
     "note": "Sold only as a complete front and rear set. Pick the Tuttio/Yozma IN10/Heybike option, not the Pro. Comes with 90/90-14 street tires, both rotors and a rear sprocket (sizes not stated). The rear wheel grows from 12 to 14 inches, so ride height and gearing change. Chrome or black. Email the seller to confirm your model year. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "cc14"
    },
    {
     "id": "eze12",
     "name": "12-inch IN10 supermoto wheel kit",
     "brand": "EZE Ryders",
     "family": "dropCentre",
     "params": {
      "rimIn": 12,
      "rimWidthIn": 2.5
     },
     "fit": "confirmed",
     "price": "$170 per wheel",
     "url": "https://ezeryders.com/products/yozma-in10-front-supermoto-kit",
     "note": "Complete front wheel, sold on its own and made only for the IN10. It bolts on and reuses your rotor. Rim width, tire size, spokes and color are not stated. Rim drawn 2.5 inches wide. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "eze12-front"
    },
    {
     "id": "forged12",
     "name": "12-inch supermoto wheel set",
     "brand": "Forged Racing",
     "family": "dropCentre",
     "params": {
      "rimIn": 12,
      "rimWidthIn": 2.5
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://forged-racing.com/products/tuttio-razor-heybike-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 but does not say standard or Pro. Comes with 110/70-12 and 120/70-12 tires, two 190 mm rotors, a 48T 420 sprocket and spacers, for 12 mm axles. Black only. Final sale; US shipping usually adds $50 to $65. Rim drawn 2.5 inches wide. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "in stock",
     "verdict": "ok",
     "setId": "forged12"
    },
    {
     "id": "exc12",
     "name": "12-inch supermoto wheel set",
     "brand": "EXC Designs",
     "family": "dropCentre",
     "params": {
      "rimIn": 12,
      "rimWidthIn": 2.5
     },
     "fit": "confirmed",
     "price": "$299.99 set",
     "url": "https://excdesigns.us/collections/tuttio-parts/products/tuttio-yozma-in10-strike-rtr-12-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set for the standard IN10; the Pro needs a different one. Comes with tires, tubes, spacers and 12 mm bearings. Black or chrome. Rotors and sprocket are not included, so keep yours. The page contradicts itself on this, so ask the seller. Rim drawn 2.5 inches wide. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "add-to-cart shown; stock not stated",
     "verdict": "ok",
     "setId": "exc12"
    },
    {
     "id": "soleil-sm",
     "name": "Supermoto wheel set",
     "brand": "Soleil Supplies",
     "family": "dropCentre",
     "params": {
      "rimIn": 12,
      "rimWidthIn": 2.5
     },
     "fit": "confirmed",
     "price": "From $350",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-supermoto-wheel-set",
     "note": "Listed for the IN10, IN10 Pro and Tuttio Soleil 01. Glossy black or mirror chrome. $50 flat shipping. The rim size is not shown, so ask which size you get and whether tires are included. Rim drawn 2.5 inches wide. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/stock_parts.json",
     "priceFrom": true,
     "setId": "soleil-sm"
    },
    {
     "id": "stock-coloured",
     "name": "Stock rim in your color (preview)",
     "brand": null,
     "family": "dropCentre",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Pick any color. Coating a rim means taking the wheel apart, so a wheel builder must re-lace and true it.",
     "source": null
    },
    {
     "id": "machined-lip",
     "name": "Rim with machined lip (preview)",
     "brand": null,
     "family": "dropCentre",
     "params": {
      "machined": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Bright cut edge on each side.",
     "source": null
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
     "name": "Stock wire spokes",
     "brand": "Yozma",
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2
     },
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "32 spokes, counted in Yozma's photo of the front wheel. Gauge and length are not published.",
     "source": "research/sizes.json"
    },
    {
     "id": "mtn12",
     "name": "12-inch wide supermoto wheel set (solid wheel)",
     "brand": "MTN Moto Works",
     "family": "solid",
     "params": {},
     "fit": "confirmed",
     "price": "$379.95 set",
     "url": "https://mtnmotoworks.com/products/mtn-12-inch-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 and IN11. Comes with 110/70-12 and 120/70-12 street tires, two 190 mm rotors and a 48T 420 sprocket, but no chain. Colors listed: black, silver, white, teal, purple. The seller says to check fork, fender, hub and caliper clearance. The seller calls these solid wheels, so there are no wire spokes. The exact shape is not drawn from their photos. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "mtn12"
    },
    {
     "id": "cc14",
     "name": "14/14 supermoto wheel set (spokes)",
     "brand": "CCMoto",
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://ccmoto.co/products/14-14in-supermoto-wheel-set-chrome",
     "note": "Sold only as a complete front and rear set. Pick the Tuttio/Yozma IN10/Heybike option, not the Pro. Comes with 90/90-14 street tires, both rotors and a rear sprocket (sizes not stated). The rear wheel grows from 12 to 14 inches, so ride height and gearing change. Chrome or black. Email the seller to confirm your model year. Spoke style not stated: drawn with 32 wire spokes. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "cc14"
    },
    {
     "id": "eze12",
     "name": "12-inch IN10 supermoto wheel kit (spokes)",
     "brand": "EZE Ryders",
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2
     },
     "fit": "confirmed",
     "price": "$170 per wheel",
     "url": "https://ezeryders.com/products/yozma-in10-front-supermoto-kit",
     "note": "Complete front wheel, sold on its own and made only for the IN10. It bolts on and reuses your rotor. Rim width, tire size, spokes and color are not stated. Spoke style not stated: drawn with 32 wire spokes. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "eze12-front"
    },
    {
     "id": "forged12",
     "name": "12-inch supermoto wheel set (spokes)",
     "brand": "Forged Racing",
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://forged-racing.com/products/tuttio-razor-heybike-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 but does not say standard or Pro. Comes with 110/70-12 and 120/70-12 tires, two 190 mm rotors, a 48T 420 sprocket and spacers, for 12 mm axles. Black only. Final sale; US shipping usually adds $50 to $65. Spoke style not stated: drawn with 32 wire spokes. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "in stock",
     "verdict": "ok",
     "setId": "forged12"
    },
    {
     "id": "exc12",
     "name": "12-inch supermoto wheel set (spokes)",
     "brand": "EXC Designs",
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2
     },
     "fit": "confirmed",
     "price": "$299.99 set",
     "url": "https://excdesigns.us/collections/tuttio-parts/products/tuttio-yozma-in10-strike-rtr-12-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set for the standard IN10; the Pro needs a different one. Comes with tires, tubes, spacers and 12 mm bearings. Black or chrome. Rotors and sprocket are not included, so keep yours. The page contradicts itself on this, so ask the seller. Spoke style not stated: drawn with 32 wire spokes. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "add-to-cart shown; stock not stated",
     "verdict": "ok",
     "setId": "exc12"
    },
    {
     "id": "soleil-sm",
     "name": "Supermoto wheel set (spokes)",
     "brand": "Soleil Supplies",
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2
     },
     "fit": "confirmed",
     "price": "From $350",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-supermoto-wheel-set",
     "note": "Listed for the IN10, IN10 Pro and Tuttio Soleil 01. Glossy black or mirror chrome. $50 flat shipping. The rim size is not shown, so ask which size you get and whether tires are included. Spoke style not stated: drawn with 32 wire spokes. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/stock_parts.json",
     "priceFrom": true,
     "setId": "soleil-sm"
    },
    {
     "id": "coloured-spokes",
     "name": "Colored spokes or spoke covers (preview)",
     "brand": null,
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2,
      "dia": 5
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. No spoke set or cover naming the IN10 was found. New spokes need a wheel builder.",
     "source": null
    },
    {
     "id": "spokes-36",
     "name": "36 spokes (preview)",
     "brand": null,
     "family": "laced",
     "params": {
      "count": 36,
      "cross": 2
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Needs a 36-hole rim and hub.",
     "source": null
    },
    {
     "id": "cast-5",
     "name": "Five-arm cast wheel (preview)",
     "brand": null,
     "family": "cast5",
     "params": {
      "arms": 5
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. No cast wheel for the IN10 was found for sale. A real one would replace the whole wheel.",
     "source": null
    },
    {
     "id": "cast-twin",
     "name": "Split five-arm mag (preview)",
     "brand": null,
     "family": "castTwin",
     "params": {
      "arms": 5
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. No cast wheel for the IN10 was found for sale. A real one would replace the whole wheel.",
     "source": null
    },
    {
     "id": "cast-tri",
     "name": "Three-arm mag (preview)",
     "brand": null,
     "family": "castTri",
     "params": {
      "arms": 3
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. No cast wheel for the IN10 was found for sale. A real one would replace the whole wheel.",
     "source": null
    },
    {
     "id": "cast-mesh",
     "name": "Ten-arm cast wheel (preview)",
     "brand": null,
     "family": "castMesh",
     "params": {
      "arms": 10
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. No cast wheel for the IN10 was found for sale. A real one would replace the whole wheel.",
     "source": null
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
     "name": "Stock hub",
     "brand": "Yozma",
     "family": "hub",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Four rotor bolts, counted in Yozma's photo. Bearing size and hub width are not published. Not found for sale on its own.",
     "source": "research/sizes.json"
    },
    {
     "id": "mtn12",
     "name": "12-inch wide supermoto wheel set (hub)",
     "brand": "MTN Moto Works",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "$379.95 set",
     "url": "https://mtnmotoworks.com/products/mtn-12-inch-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 and IN11. Comes with 110/70-12 and 120/70-12 street tires, two 190 mm rotors and a 48T 420 sprocket, but no chain. Colors listed: black, silver, white, teal, purple. The seller says to check fork, fender, hub and caliper clearance. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "mtn12"
    },
    {
     "id": "cc14",
     "name": "14/14 supermoto wheel set (hub)",
     "brand": "CCMoto",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://ccmoto.co/products/14-14in-supermoto-wheel-set-chrome",
     "note": "Sold only as a complete front and rear set. Pick the Tuttio/Yozma IN10/Heybike option, not the Pro. Comes with 90/90-14 street tires, both rotors and a rear sprocket (sizes not stated). The rear wheel grows from 12 to 14 inches, so ride height and gearing change. Chrome or black. Email the seller to confirm your model year. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "cc14"
    },
    {
     "id": "eze12",
     "name": "12-inch IN10 supermoto wheel kit (hub)",
     "brand": "EZE Ryders",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "$170 per wheel",
     "url": "https://ezeryders.com/products/yozma-in10-front-supermoto-kit",
     "note": "Complete front wheel, sold on its own and made only for the IN10. It bolts on and reuses your rotor. Rim width, tire size, spokes and color are not stated. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "eze12-front"
    },
    {
     "id": "forged12",
     "name": "12-inch supermoto wheel set (hub)",
     "brand": "Forged Racing",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://forged-racing.com/products/tuttio-razor-heybike-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 but does not say standard or Pro. Comes with 110/70-12 and 120/70-12 tires, two 190 mm rotors, a 48T 420 sprocket and spacers, for 12 mm axles. Black only. Final sale; US shipping usually adds $50 to $65. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "in stock",
     "verdict": "ok",
     "setId": "forged12"
    },
    {
     "id": "exc12",
     "name": "12-inch supermoto wheel set (hub)",
     "brand": "EXC Designs",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "$299.99 set",
     "url": "https://excdesigns.us/collections/tuttio-parts/products/tuttio-yozma-in10-strike-rtr-12-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set for the standard IN10; the Pro needs a different one. Comes with tires, tubes, spacers and 12 mm bearings. Black or chrome. Rotors and sprocket are not included, so keep yours. The page contradicts itself on this, so ask the seller. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "add-to-cart shown; stock not stated",
     "verdict": "ok",
     "setId": "exc12"
    },
    {
     "id": "soleil-sm",
     "name": "Supermoto wheel set (hub)",
     "brand": "Soleil Supplies",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "From $350",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-supermoto-wheel-set",
     "note": "Listed for the IN10, IN10 Pro and Tuttio Soleil 01. Glossy black or mirror chrome. $50 flat shipping. The rim size is not shown, so ask which size you get and whether tires are included. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/stock_parts.json",
     "priceFrom": true,
     "setId": "soleil-sm"
    },
    {
     "id": "coloured-hub",
     "name": "Hub in your color (preview)",
     "brand": null,
     "family": "hub",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Pick any color. The wheel has to be taken apart to coat the hub.",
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
     "name": "Stock axle",
     "brand": "Yozma",
     "family": "axle",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Diameter and length are not published: measure yours. Drawn at 12 mm. The manual gives 40 to 50 N·m for the front axle nut.",
     "source": "research/sizes.json"
    },
    {
     "id": "hollow",
     "name": "Hollow axle (preview)",
     "brand": null,
     "family": "axle",
     "params": {
      "hollow": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. No front axle for the IN10 was found for sale. Never fit an axle that is not made for your bike.",
     "source": null
    },
    {
     "id": "coloured-spacers",
     "name": "Spacers and nuts in your color (preview)",
     "brand": null,
     "family": "axle",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Pick any color for the spacers and nuts.",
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
     "name": "Stock knobby tire",
     "brand": "Yozma",
     "family": "knobby",
     "params": {
      "pattern": "mx"
     },
     "fit": "stock",
     "price": 109.99,
     "url": "https://ebikesupershop.com/products/emoto-tire-yozma-in-10-rear-tire",
     "note": "12-inch. Yozma does not publish the size code; sellers list 80/100-12 for the IN10. The link is a replacement tire.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "dirt-set",
     "name": "Dirt tire and tube set, 60/100-14 front and 80/100-12 rear",
     "brand": null,
     "family": "knobby",
     "params": {
      "pattern": "mx",
      "odNominal": 465,
      "width": 80,
      "rimIn": 12
     },
     "fit": "confirmed",
     "price": null,
     "url": "https://www.amazon.com/2-50-14-3-00-12-Tire-Inner-Tube/dp/B0F4783CZQ",
     "note": "Front and rear tires sold together. The title names the IN10. Check the size on your old tire first.",
     "source": "research/compat_wheels.json",
     "setId": "dirt-set",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "outer-tube-set",
     "name": "Front and rear tire and tube set",
     "brand": null,
     "family": "knobby",
     "params": {
      "pattern": "trail",
      "knob": 10
     },
     "fit": "confirmed",
     "price": null,
     "url": "https://www.amazon.com/Replacement-Electric-Accessories-Maintenance-Compatible/dp/B0H6N6KXNF",
     "note": "The title names the IN10 but not the size. Make sure the listing says 80/100-12 for the rear.",
     "source": "research/compat_wheels.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "mx34",
     "name": "Geomax MX34, 80/100-12",
     "brand": "Dunlop",
     "family": "knobby",
     "params": {
      "pattern": "mx",
      "knob": 14,
      "odNominal": 465,
      "width": 80,
      "rimIn": 12
     },
     "fit": "adapt",
     "price": "$68.99",
     "url": "https://gritshift.com/products/dunlop-geomax-mx34-80-100-12-rear-tire",
     "note": "Same size as the rear tires sold for the IN10, but the tire itself does not name the bike. For the stock-size rear rim only, not supermoto wheels. Check the size on your old tire first.",
     "source": "research/verified.json",
     "stock": "only 1 left"
    },
    {
     "id": "mx14-sand",
     "name": "Geomax MX14 sand and mud",
     "brand": "Dunlop",
     "family": "knobby",
     "params": {
      "pattern": "sand",
      "knob": 16
     },
     "fit": "look",
     "price": "From $56.95",
     "url": "https://gritshift.com/products/dunlop-geomax-mx14-rear-tire",
     "note": "Preview only. The shop groups it with IN10 parts, but we could not confirm it comes in 80/100-12. Ask before you buy.",
     "source": "research/compat_wheels.json",
     "priceFrom": true
    },
    {
     "id": "yozma-street-12",
     "name": "Yozma street tire set, 12/12 inch",
     "brand": "Yozma",
     "family": "street",
     "params": {
      "odNominal": 473,
      "width": 120,
      "rimIn": 12,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": 349.0,
     "url": "https://yozmasport.com/products/yozma-electric-dirt-bike-street-tire-set-front-rear",
     "note": "Front and rear, sold together for the IN10 and IN11. The front half needs a 12-inch front rim. Ask Yozma whether rims are included. Exact size not published: drawn as 120/70-12. Drawn a little narrower than it is, to clear the chain.",
     "source": "research/stock_parts.json",
     "stock": "in stock",
     "setId": "yozma-street-12"
    },
    {
     "id": "mtn12",
     "name": "12-inch wide supermoto wheel set (tire)",
     "brand": "MTN Moto Works",
     "family": "street",
     "params": {
      "odNominal": 473,
      "width": 120,
      "rimIn": 12,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "$379.95 set",
     "url": "https://mtnmotoworks.com/products/mtn-12-inch-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 and IN11. Comes with 110/70-12 and 120/70-12 street tires, two 190 mm rotors and a 48T 420 sprocket, but no chain. Colors listed: black, silver, white, teal, purple. The seller says to check fork, fender, hub and caliper clearance. Drawn a little narrower than it is, to clear the chain. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "mtn12"
    },
    {
     "id": "cc14",
     "name": "14/14 supermoto wheel set (tire)",
     "brand": "CCMoto",
     "family": "street",
     "params": {
      "odNominal": 518,
      "width": 90,
      "rimIn": 14,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://ccmoto.co/products/14-14in-supermoto-wheel-set-chrome",
     "note": "Sold only as a complete front and rear set. Pick the Tuttio/Yozma IN10/Heybike option, not the Pro. Comes with 90/90-14 street tires, both rotors and a rear sprocket (sizes not stated). The rear wheel grows from 12 to 14 inches, so ride height and gearing change. Chrome or black. Email the seller to confirm your model year. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "cc14"
    },
    {
     "id": "eze12",
     "name": "12-inch IN10 supermoto wheel kit (tire)",
     "brand": "EZE Ryders",
     "family": "street",
     "params": {
      "odNominal": 473,
      "width": 120,
      "rimIn": 12,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "$170 per wheel",
     "url": "https://ezeryders.com/products/yozma-in10-rear-supermoto-kit",
     "note": "Complete rear wheel, sold on its own and made only for the IN10. It bolts on and reuses your rotor and rear sprocket. Rim width, tire size, spokes and color are not stated. Tire drawn as 120/70-12. Drawn a little narrower than it is, to clear the chain. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "eze12-rear"
    },
    {
     "id": "forged12",
     "name": "12-inch supermoto wheel set (tire)",
     "brand": "Forged Racing",
     "family": "street",
     "params": {
      "odNominal": 473,
      "width": 120,
      "rimIn": 12,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://forged-racing.com/products/tuttio-razor-heybike-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 but does not say standard or Pro. Comes with 110/70-12 and 120/70-12 tires, two 190 mm rotors, a 48T 420 sprocket and spacers, for 12 mm axles. Black only. Final sale; US shipping usually adds $50 to $65. Drawn a little narrower than it is, to clear the chain. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "in stock",
     "verdict": "ok",
     "setId": "forged12"
    },
    {
     "id": "exc12",
     "name": "12-inch supermoto wheel set (tire)",
     "brand": "EXC Designs",
     "family": "street",
     "params": {
      "odNominal": 473,
      "width": 120,
      "rimIn": 12,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "$299.99 set",
     "url": "https://excdesigns.us/collections/tuttio-parts/products/tuttio-yozma-in10-strike-rtr-12-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set for the standard IN10; the Pro needs a different one. Comes with tires, tubes, spacers and 12 mm bearings. Black or chrome. Rotors and sprocket are not included, so keep yours. The page contradicts itself on this, so ask the seller. Tire drawn as 120/70-12. Drawn a little narrower than it is, to clear the chain. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "add-to-cart shown; stock not stated",
     "verdict": "ok",
     "setId": "exc12"
    },
    {
     "id": "soleil-sm",
     "name": "Supermoto wheel set (tire)",
     "brand": "Soleil Supplies",
     "family": "street",
     "params": {
      "odNominal": 473,
      "width": 120,
      "rimIn": 12,
      "pattern": "street"
     },
     "fit": "confirmed",
     "price": "From $350",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-supermoto-wheel-set",
     "note": "Listed for the IN10, IN10 Pro and Tuttio Soleil 01. Glossy black or mirror chrome. $50 flat shipping. The rim size is not shown, so ask which size you get and whether tires are included. Tire drawn as 120/70-12. Drawn a little narrower than it is, to clear the chain. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/stock_parts.json",
     "priceFrom": true,
     "setId": "soleil-sm"
    },
    {
     "id": "trail-look",
     "name": "Trail tread (preview)",
     "brand": null,
     "family": "knobby",
     "params": {
      "pattern": "trail",
      "knob": 8
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Closer, lower blocks in the stock size.",
     "source": null
    },
    {
     "id": "semi-look",
     "name": "Dual-purpose tread (preview)",
     "brand": null,
     "family": "street",
     "params": {
      "pattern": "semi"
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Low curved blocks in the stock size.",
     "source": null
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
     "name": "Stock spoked rim (sold as a complete wheel)",
     "brand": "Yozma",
     "family": "dropCentre",
     "params": {},
     "fit": "stock",
     "price": "From $249",
     "url": "https://yozmasport.com/products/yozma-in-10-front-and-rear-wheel",
     "note": "12-inch rim. The link is a genuine complete wheel, front or rear, not a bare rim. Rim width is not published.",
     "source": "research/stock_parts.json",
     "priceFrom": true,
     "stock": "sold out"
    },
    {
     "id": "mtn12",
     "name": "12-inch wide supermoto wheel set",
     "brand": "MTN Moto Works",
     "family": "dropCentre",
     "params": {
      "rimIn": 12,
      "rimWidthIn": 3.0
     },
     "fit": "confirmed",
     "price": "$379.95 set",
     "url": "https://mtnmotoworks.com/products/mtn-12-inch-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 and IN11. Comes with 110/70-12 and 120/70-12 street tires, two 190 mm rotors and a 48T 420 sprocket, but no chain. Colors listed: black, silver, white, teal, purple. The seller says to check fork, fender, hub and caliper clearance. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "mtn12"
    },
    {
     "id": "cc14",
     "name": "14/14 supermoto wheel set",
     "brand": "CCMoto",
     "family": "dropCentre",
     "params": {
      "rimIn": 14,
      "rimWidthIn": 1.85,
      "colors": {
       "rim": {
        "hex": "#dfe3e8",
        "finish": "chrome"
       }
      }
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://ccmoto.co/products/14-14in-supermoto-wheel-set-chrome",
     "note": "Sold only as a complete front and rear set. Pick the Tuttio/Yozma IN10/Heybike option, not the Pro. Comes with 90/90-14 street tires, both rotors and a rear sprocket (sizes not stated). The rear wheel grows from 12 to 14 inches, so ride height and gearing change. Chrome or black. Email the seller to confirm your model year. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "cc14"
    },
    {
     "id": "eze12",
     "name": "12-inch IN10 supermoto wheel kit",
     "brand": "EZE Ryders",
     "family": "dropCentre",
     "params": {
      "rimIn": 12,
      "rimWidthIn": 3.0
     },
     "fit": "confirmed",
     "price": "$170 per wheel",
     "url": "https://ezeryders.com/products/yozma-in10-rear-supermoto-kit",
     "note": "Complete rear wheel, sold on its own and made only for the IN10. It bolts on and reuses your rotor and rear sprocket. Rim width, tire size, spokes and color are not stated. Rim drawn 3 inches wide. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "eze12-rear"
    },
    {
     "id": "forged12",
     "name": "12-inch supermoto wheel set",
     "brand": "Forged Racing",
     "family": "dropCentre",
     "params": {
      "rimIn": 12,
      "rimWidthIn": 3.0
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://forged-racing.com/products/tuttio-razor-heybike-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 but does not say standard or Pro. Comes with 110/70-12 and 120/70-12 tires, two 190 mm rotors, a 48T 420 sprocket and spacers, for 12 mm axles. Black only. Final sale; US shipping usually adds $50 to $65. Rim drawn 3 inches wide. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "in stock",
     "verdict": "ok",
     "setId": "forged12"
    },
    {
     "id": "exc12",
     "name": "12-inch supermoto wheel set",
     "brand": "EXC Designs",
     "family": "dropCentre",
     "params": {
      "rimIn": 12,
      "rimWidthIn": 3.0
     },
     "fit": "confirmed",
     "price": "$299.99 set",
     "url": "https://excdesigns.us/collections/tuttio-parts/products/tuttio-yozma-in10-strike-rtr-12-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set for the standard IN10; the Pro needs a different one. Comes with tires, tubes, spacers and 12 mm bearings. Black or chrome. Rotors and sprocket are not included, so keep yours. The page contradicts itself on this, so ask the seller. Rim drawn 3 inches wide. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "add-to-cart shown; stock not stated",
     "verdict": "ok",
     "setId": "exc12"
    },
    {
     "id": "soleil-sm",
     "name": "Supermoto wheel set",
     "brand": "Soleil Supplies",
     "family": "dropCentre",
     "params": {
      "rimIn": 12,
      "rimWidthIn": 3.0
     },
     "fit": "confirmed",
     "price": "From $350",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-supermoto-wheel-set",
     "note": "Listed for the IN10, IN10 Pro and Tuttio Soleil 01. Glossy black or mirror chrome. $50 flat shipping. The rim size is not shown, so ask which size you get and whether tires are included. Rim drawn 3 inches wide. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/stock_parts.json",
     "priceFrom": true,
     "setId": "soleil-sm"
    },
    {
     "id": "eze-turbo",
     "name": "Rear 'Turbo' supermoto kit",
     "brand": "EZE Ryders",
     "family": "dropCentre",
     "params": {
      "rimIn": 12,
      "rimWidthIn": 3.0
     },
     "fit": "confirmed",
     "price": null,
     "url": "https://ezeryders.com/products/yozma-in10-rear-turbo-supermoto-kit",
     "note": "Made for the IN10. What is in the kit, its size and its price are unknown to us: open the page before you order. Drawn as a 12-inch rim.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "stock-coloured",
     "name": "Stock rim in your color (preview)",
     "brand": null,
     "family": "dropCentre",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Pick any color. Coating a rim means taking the wheel apart, so a wheel builder must re-lace and true it.",
     "source": null
    },
    {
     "id": "machined-lip",
     "name": "Rim with machined lip (preview)",
     "brand": null,
     "family": "dropCentre",
     "params": {
      "machined": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Bright cut edge on each side.",
     "source": null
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
     "name": "Stock wire spokes",
     "brand": "Yozma",
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2
     },
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Drawn with 32 spokes to match the front wheel. The rear was not counted, so count yours. Gauge and length are not published.",
     "source": "research/sizes.json"
    },
    {
     "id": "mtn12",
     "name": "12-inch wide supermoto wheel set (solid wheel)",
     "brand": "MTN Moto Works",
     "family": "solid",
     "params": {},
     "fit": "confirmed",
     "price": "$379.95 set",
     "url": "https://mtnmotoworks.com/products/mtn-12-inch-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 and IN11. Comes with 110/70-12 and 120/70-12 street tires, two 190 mm rotors and a 48T 420 sprocket, but no chain. Colors listed: black, silver, white, teal, purple. The seller says to check fork, fender, hub and caliper clearance. The seller calls these solid wheels, so there are no wire spokes. The exact shape is not drawn from their photos. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "mtn12"
    },
    {
     "id": "cc14",
     "name": "14/14 supermoto wheel set (spokes)",
     "brand": "CCMoto",
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://ccmoto.co/products/14-14in-supermoto-wheel-set-chrome",
     "note": "Sold only as a complete front and rear set. Pick the Tuttio/Yozma IN10/Heybike option, not the Pro. Comes with 90/90-14 street tires, both rotors and a rear sprocket (sizes not stated). The rear wheel grows from 12 to 14 inches, so ride height and gearing change. Chrome or black. Email the seller to confirm your model year. Spoke style not stated: drawn with 32 wire spokes. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "cc14"
    },
    {
     "id": "eze12",
     "name": "12-inch IN10 supermoto wheel kit (spokes)",
     "brand": "EZE Ryders",
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2
     },
     "fit": "confirmed",
     "price": "$170 per wheel",
     "url": "https://ezeryders.com/products/yozma-in10-rear-supermoto-kit",
     "note": "Complete rear wheel, sold on its own and made only for the IN10. It bolts on and reuses your rotor and rear sprocket. Rim width, tire size, spokes and color are not stated. Spoke style not stated: drawn with 32 wire spokes. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "eze12-rear"
    },
    {
     "id": "forged12",
     "name": "12-inch supermoto wheel set (spokes)",
     "brand": "Forged Racing",
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://forged-racing.com/products/tuttio-razor-heybike-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 but does not say standard or Pro. Comes with 110/70-12 and 120/70-12 tires, two 190 mm rotors, a 48T 420 sprocket and spacers, for 12 mm axles. Black only. Final sale; US shipping usually adds $50 to $65. Spoke style not stated: drawn with 32 wire spokes. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "in stock",
     "verdict": "ok",
     "setId": "forged12"
    },
    {
     "id": "exc12",
     "name": "12-inch supermoto wheel set (spokes)",
     "brand": "EXC Designs",
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2
     },
     "fit": "confirmed",
     "price": "$299.99 set",
     "url": "https://excdesigns.us/collections/tuttio-parts/products/tuttio-yozma-in10-strike-rtr-12-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set for the standard IN10; the Pro needs a different one. Comes with tires, tubes, spacers and 12 mm bearings. Black or chrome. Rotors and sprocket are not included, so keep yours. The page contradicts itself on this, so ask the seller. Spoke style not stated: drawn with 32 wire spokes. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "add-to-cart shown; stock not stated",
     "verdict": "ok",
     "setId": "exc12"
    },
    {
     "id": "soleil-sm",
     "name": "Supermoto wheel set (spokes)",
     "brand": "Soleil Supplies",
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2
     },
     "fit": "confirmed",
     "price": "From $350",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-supermoto-wheel-set",
     "note": "Listed for the IN10, IN10 Pro and Tuttio Soleil 01. Glossy black or mirror chrome. $50 flat shipping. The rim size is not shown, so ask which size you get and whether tires are included. Spoke style not stated: drawn with 32 wire spokes. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/stock_parts.json",
     "priceFrom": true,
     "setId": "soleil-sm"
    },
    {
     "id": "coloured-spokes",
     "name": "Colored spokes or spoke covers (preview)",
     "brand": null,
     "family": "laced",
     "params": {
      "count": 32,
      "cross": 2,
      "dia": 5
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. No spoke set or cover naming the IN10 was found. New spokes need a wheel builder.",
     "source": null
    },
    {
     "id": "spokes-36",
     "name": "36 spokes (preview)",
     "brand": null,
     "family": "laced",
     "params": {
      "count": 36,
      "cross": 2
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Needs a 36-hole rim and hub.",
     "source": null
    },
    {
     "id": "cast-5",
     "name": "Five-arm cast wheel (preview)",
     "brand": null,
     "family": "cast5",
     "params": {
      "arms": 5
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. No cast wheel for the IN10 was found for sale. A real one would replace the whole wheel.",
     "source": null
    },
    {
     "id": "cast-twin",
     "name": "Split five-arm mag (preview)",
     "brand": null,
     "family": "castTwin",
     "params": {
      "arms": 5
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. No cast wheel for the IN10 was found for sale. A real one would replace the whole wheel.",
     "source": null
    },
    {
     "id": "cast-tri",
     "name": "Three-arm mag (preview)",
     "brand": null,
     "family": "castTri",
     "params": {
      "arms": 3
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. No cast wheel for the IN10 was found for sale. A real one would replace the whole wheel.",
     "source": null
    },
    {
     "id": "cast-mesh",
     "name": "Ten-arm cast wheel (preview)",
     "brand": null,
     "family": "castMesh",
     "params": {
      "arms": 10
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. No cast wheel for the IN10 was found for sale. A real one would replace the whole wheel.",
     "source": null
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
     "name": "Stock hub",
     "brand": "Yozma",
     "family": "hub",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Four rotor bolts, counted in Yozma's photo. Bearing size and hub width are not published. Not found for sale on its own.",
     "source": "research/sizes.json"
    },
    {
     "id": "mtn12",
     "name": "12-inch wide supermoto wheel set (hub)",
     "brand": "MTN Moto Works",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "$379.95 set",
     "url": "https://mtnmotoworks.com/products/mtn-12-inch-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 and IN11. Comes with 110/70-12 and 120/70-12 street tires, two 190 mm rotors and a 48T 420 sprocket, but no chain. Colors listed: black, silver, white, teal, purple. The seller says to check fork, fender, hub and caliper clearance. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "mtn12"
    },
    {
     "id": "cc14",
     "name": "14/14 supermoto wheel set (hub)",
     "brand": "CCMoto",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://ccmoto.co/products/14-14in-supermoto-wheel-set-chrome",
     "note": "Sold only as a complete front and rear set. Pick the Tuttio/Yozma IN10/Heybike option, not the Pro. Comes with 90/90-14 street tires, both rotors and a rear sprocket (sizes not stated). The rear wheel grows from 12 to 14 inches, so ride height and gearing change. Chrome or black. Email the seller to confirm your model year. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "cc14"
    },
    {
     "id": "eze12",
     "name": "12-inch IN10 supermoto wheel kit (hub)",
     "brand": "EZE Ryders",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "$170 per wheel",
     "url": "https://ezeryders.com/products/yozma-in10-rear-supermoto-kit",
     "note": "Complete rear wheel, sold on its own and made only for the IN10. It bolts on and reuses your rotor and rear sprocket. Rim width, tire size, spokes and color are not stated. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "eze12-rear"
    },
    {
     "id": "forged12",
     "name": "12-inch supermoto wheel set (hub)",
     "brand": "Forged Racing",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://forged-racing.com/products/tuttio-razor-heybike-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 but does not say standard or Pro. Comes with 110/70-12 and 120/70-12 tires, two 190 mm rotors, a 48T 420 sprocket and spacers, for 12 mm axles. Black only. Final sale; US shipping usually adds $50 to $65. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "in stock",
     "verdict": "ok",
     "setId": "forged12"
    },
    {
     "id": "exc12",
     "name": "12-inch supermoto wheel set (hub)",
     "brand": "EXC Designs",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "$299.99 set",
     "url": "https://excdesigns.us/collections/tuttio-parts/products/tuttio-yozma-in10-strike-rtr-12-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set for the standard IN10; the Pro needs a different one. Comes with tires, tubes, spacers and 12 mm bearings. Black or chrome. Rotors and sprocket are not included, so keep yours. The page contradicts itself on this, so ask the seller. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "add-to-cart shown; stock not stated",
     "verdict": "ok",
     "setId": "exc12"
    },
    {
     "id": "soleil-sm",
     "name": "Supermoto wheel set (hub)",
     "brand": "Soleil Supplies",
     "family": "hub",
     "params": {},
     "fit": "confirmed",
     "price": "From $350",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-supermoto-wheel-set",
     "note": "Listed for the IN10, IN10 Pro and Tuttio Soleil 01. Glossy black or mirror chrome. $50 flat shipping. The rim size is not shown, so ask which size you get and whether tires are included. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/stock_parts.json",
     "priceFrom": true,
     "setId": "soleil-sm"
    },
    {
     "id": "coloured-hub",
     "name": "Hub in your color (preview)",
     "brand": null,
     "family": "hub",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Pick any color. The wheel has to be taken apart to coat the hub.",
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
     "name": "Stock axle",
     "brand": "Yozma",
     "family": "axle",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Diameter and length are not published: measure yours. Drawn at 12 mm.",
     "source": "research/sizes.json"
    },
    {
     "id": "ti-axle",
     "name": "Titanium rear axle and nut",
     "brand": "Titanium Surron",
     "family": "axle",
     "params": {
      "titanium": true
     },
     "fit": "confirmed",
     "price": 89.99,
     "url": "https://gritshift.com/products/titanium-surron-rear-axle-and-nut-yozma-in10",
     "note": "The title names the IN10. Its size is not listed here, so match it to your old axle. Your wheel depends on it: have a mechanic fit and torque it.",
     "source": "research/verified.json",
     "stock": "in stock"
    },
    {
     "id": "hollow",
     "name": "Hollow axle (preview)",
     "brand": null,
     "family": "axle",
     "params": {
      "hollow": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. No hollow axle for the IN10 was found. Never fit an axle that is not made for your bike.",
     "source": null
    },
    {
     "id": "coloured-spacers",
     "name": "Spacers and nuts in your color (preview)",
     "brand": null,
     "family": "axle",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Pick any color for the spacers and nuts.",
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
     "name": "Stock 190 mm wave rotor",
     "brand": "E-Bike Super Shop (replacement)",
     "family": "wave",
     "params": {
      "dia": 190
     },
     "fit": "stock",
     "price": 79.0,
     "url": "https://ebikesupershop.com/products/emoto-brake-rotor-yozma-in-10-rotor-190mm",
     "note": "190 mm with four bolts. The linked replacement fits the standard IN10, front or rear. Bolt spacing and thickness are not published, so measure your old rotor. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "radmoto-oem",
     "name": "Replacement brake rotor, front or rear",
     "brand": "Heybike (via RadMoto USA)",
     "family": "wave",
     "params": {
      "dia": 190
     },
     "fit": "confirmed",
     "price": "$50",
     "url": "https://radmotousa.com/products/rear-brake-disc-for-yozma-in10-electric-dirt-bike-stainless-steel-brake-rotor-replacement-for-ebike-yozma-in-10",
     "note": "The seller names the IN10 and Heybike Villain. Stainless steel. Size and bolt pattern are not stated, so measure your old rotor. Drawn at 190 mm. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "sold out",
     "verdict": "ok"
    },
    {
     "id": "mtn12",
     "name": "12-inch wide supermoto wheel set (rotor)",
     "brand": "MTN Moto Works",
     "family": "wave",
     "params": {
      "dia": 190
     },
     "fit": "confirmed",
     "price": "$379.95 set",
     "url": "https://mtnmotoworks.com/products/mtn-12-inch-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 and IN11. Comes with 110/70-12 and 120/70-12 street tires, two 190 mm rotors and a 48T 420 sprocket, but no chain. Colors listed: black, silver, white, teal, purple. The seller says to check fork, fender, hub and caliper clearance. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "mtn12"
    },
    {
     "id": "cc14",
     "name": "14/14 supermoto wheel set (rotor)",
     "brand": "CCMoto",
     "family": "wave",
     "params": {
      "dia": 190
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://ccmoto.co/products/14-14in-supermoto-wheel-set-chrome",
     "note": "Sold only as a complete front and rear set. Pick the Tuttio/Yozma IN10/Heybike option, not the Pro. Comes with 90/90-14 street tires, both rotors and a rear sprocket (sizes not stated). The rear wheel grows from 12 to 14 inches, so ride height and gearing change. Chrome or black. Email the seller to confirm your model year. Rotor size not stated: drawn at 190 mm. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "cc14"
    },
    {
     "id": "forged12",
     "name": "12-inch supermoto wheel set (rotor)",
     "brand": "Forged Racing",
     "family": "wave",
     "params": {
      "dia": 190
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://forged-racing.com/products/tuttio-razor-heybike-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 but does not say standard or Pro. Comes with 110/70-12 and 120/70-12 tires, two 190 mm rotors, a 48T 420 sprocket and spacers, for 12 mm axles. Black only. Final sale; US shipping usually adds $50 to $65. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "in stock",
     "verdict": "ok",
     "setId": "forged12"
    },
    {
     "id": "floating-wave",
     "name": "Two-piece wave rotor (preview)",
     "brand": null,
     "family": "wave",
     "params": {
      "dia": 190,
      "floating": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. None was found for the IN10. Brakes keep you safe: have a mechanic fit and test this.",
     "source": null
    },
    {
     "id": "round",
     "name": "Round drilled rotor (preview)",
     "brand": null,
     "family": "round",
     "params": {
      "dia": 190,
      "floating": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. None was found for the IN10. Brakes keep you safe: have a mechanic fit and test this.",
     "source": null
    },
    {
     "id": "slotted",
     "name": "Slotted rotor (preview)",
     "brand": null,
     "family": "slotted",
     "params": {
      "dia": 190,
      "floating": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. None was found for the IN10. Brakes keep you safe: have a mechanic fit and test this.",
     "source": null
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
     "name": "Stock 190 mm wave rotor",
     "brand": "E-Bike Super Shop (replacement)",
     "family": "wave",
     "params": {
      "dia": 190
     },
     "fit": "stock",
     "price": 79.0,
     "url": "https://ebikesupershop.com/products/emoto-brake-rotor-yozma-in-10-rotor-190mm",
     "note": "190 mm with four bolts. The linked replacement fits the standard IN10, front or rear. Bolt spacing and thickness are not published, so measure your old rotor. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "radmoto-oem",
     "name": "Replacement brake rotor, front or rear",
     "brand": "Heybike (via RadMoto USA)",
     "family": "wave",
     "params": {
      "dia": 190
     },
     "fit": "confirmed",
     "price": "$50",
     "url": "https://radmotousa.com/products/rear-brake-disc-for-yozma-in10-electric-dirt-bike-stainless-steel-brake-rotor-replacement-for-ebike-yozma-in-10",
     "note": "The seller names the IN10 and Heybike Villain. Stainless steel. Size and bolt pattern are not stated, so measure your old rotor. Drawn at 190 mm. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "sold out",
     "verdict": "ok"
    },
    {
     "id": "mtn12",
     "name": "12-inch wide supermoto wheel set (rotor)",
     "brand": "MTN Moto Works",
     "family": "wave",
     "params": {
      "dia": 190
     },
     "fit": "confirmed",
     "price": "$379.95 set",
     "url": "https://mtnmotoworks.com/products/mtn-12-inch-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 and IN11. Comes with 110/70-12 and 120/70-12 street tires, two 190 mm rotors and a 48T 420 sprocket, but no chain. Colors listed: black, silver, white, teal, purple. The seller says to check fork, fender, hub and caliper clearance. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "mtn12"
    },
    {
     "id": "cc14",
     "name": "14/14 supermoto wheel set (rotor)",
     "brand": "CCMoto",
     "family": "wave",
     "params": {
      "dia": 190
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://ccmoto.co/products/14-14in-supermoto-wheel-set-chrome",
     "note": "Sold only as a complete front and rear set. Pick the Tuttio/Yozma IN10/Heybike option, not the Pro. Comes with 90/90-14 street tires, both rotors and a rear sprocket (sizes not stated). The rear wheel grows from 12 to 14 inches, so ride height and gearing change. Chrome or black. Email the seller to confirm your model year. Rotor size not stated: drawn at 190 mm. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "cc14"
    },
    {
     "id": "forged12",
     "name": "12-inch supermoto wheel set (rotor)",
     "brand": "Forged Racing",
     "family": "wave",
     "params": {
      "dia": 190
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://forged-racing.com/products/tuttio-razor-heybike-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 but does not say standard or Pro. Comes with 110/70-12 and 120/70-12 tires, two 190 mm rotors, a 48T 420 sprocket and spacers, for 12 mm axles. Black only. Final sale; US shipping usually adds $50 to $65. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "in stock",
     "verdict": "ok",
     "setId": "forged12"
    },
    {
     "id": "floating-wave",
     "name": "Two-piece wave rotor (preview)",
     "brand": null,
     "family": "wave",
     "params": {
      "dia": 190,
      "floating": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. None was found for the IN10. Brakes keep you safe: have a mechanic fit and test this.",
     "source": null
    },
    {
     "id": "round",
     "name": "Round drilled rotor (preview)",
     "brand": null,
     "family": "round",
     "params": {
      "dia": 190,
      "floating": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. None was found for the IN10. Brakes keep you safe: have a mechanic fit and test this.",
     "source": null
    },
    {
     "id": "slotted",
     "name": "Slotted rotor (preview)",
     "brand": null,
     "family": "slotted",
     "params": {
      "dia": 190,
      "floating": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. None was found for the IN10. Brakes keep you safe: have a mechanic fit and test this.",
     "source": null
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
     "color": "#b8161c",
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
     "name": "Stock front brake (sold as a complete assembly)",
     "brand": "E-Bike Super Shop (replacement)",
     "family": "caliper",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": "https://ebikesupershop.com/products/ebike-brake-yozma-in-10-front-disc-brake",
     "note": "Hydraulic. The linked part is titled as the IN10 front disc brake and is a whole assembly, not just a caliper. Ask the seller which wheel it fits and what is included. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yozma-brakes",
     "name": "IN 10 front and rear disc brakes",
     "brand": "Yozma",
     "family": "caliper",
     "params": {
      "colors": {
       "body": "#1d1e21"
      }
     },
     "fit": "confirmed",
     "price": "$69.99",
     "url": "https://yozmasport.com/products/yozma-in-10-front-rear-disc-brakes",
     "note": "Yozma's own spare. The listing does not say what is in the box or whether it covers one wheel or both, so ask first. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "not marked sold out in the list",
     "verdict": "ok",
     "setId": "yozma-disc-brakes"
    },
    {
     "id": "ebss-left-assembly",
     "name": "IN 10 left brake assembly",
     "brand": "E-Bike Super Shop",
     "family": "caliper",
     "params": {
      "colors": {
       "body": "#1d1e21"
      }
     },
     "fit": "confirmed",
     "price": 180.0,
     "url": "https://ebikesupershop.com/products/emoto-brake-assembly-yozma-in-10-left-brake-assembly",
     "note": "A complete hydraulic assembly. The IN10's front disc is on the left, but the seller does not confirm the end: ask the seller which wheel it fits. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "soleil-front-kit",
     "name": "Front brake kit, larger-bike style",
     "brand": "Soleil Supplies",
     "family": "caliper",
     "params": {
      "big": true,
      "colors": {
       "body": "#1d1e21"
      }
     },
     "fit": "confirmed",
     "price": "From $150",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-and-yozma-in-10-upgraded-ultra-bee-front-brake-kit",
     "note": "Listed for the IN10 and Tuttio Soleil 01. Glossy black or mirror chrome. Rotor size is not stated. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/stock_parts.json",
     "priceFrom": true,
     "stock": "sold out"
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
     "color": "#b8161c",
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
     "name": "Stock rear brake (sold as a complete assembly)",
     "brand": "E-Bike Super Shop (replacement)",
     "family": "caliper",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": "https://ebikesupershop.com/products/emoto-brake-yozma-in-10-rear-disc-brake-available-for-shipping",
     "note": "Hydraulic. The linked part is titled as the IN10 rear disc brake and is a whole assembly, not just a caliper. Ask the seller which wheel it fits and what is included. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yozma-brakes",
     "name": "IN 10 front and rear disc brakes",
     "brand": "Yozma",
     "family": "caliper",
     "params": {
      "colors": {
       "body": "#1d1e21"
      }
     },
     "fit": "confirmed",
     "price": "$69.99",
     "url": "https://yozmasport.com/products/yozma-in-10-front-rear-disc-brakes",
     "note": "Yozma's own spare. The listing does not say what is in the box or whether it covers one wheel or both, so ask first. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "not marked sold out in the list",
     "verdict": "ok",
     "setId": "yozma-disc-brakes"
    },
    {
     "id": "ebss-right-assembly",
     "name": "IN 10 right brake assembly",
     "brand": "E-Bike Super Shop",
     "family": "caliper",
     "params": {
      "colors": {
       "body": "#1d1e21"
      }
     },
     "fit": "confirmed",
     "price": 180.0,
     "url": "https://escondido.ebikesupershop.com/collections/ebike-brake-sets-in-store/products/emoto-brake-assembly-yozma-in-10-right-brake-assembly-in-store",
     "note": "A complete hydraulic assembly for the rear disc, which is on the right side. Store pickup listing. Confirm the wheel with the seller before you order. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "/home/claude/check/audit.json (seller page read 2026-12-22)",
     "stock": "sold out"
    },
    {
     "id": "forged-ub",
     "name": "Ultra Bee-style rear brake kit",
     "brand": "Forged Racing",
     "family": "caliper",
     "params": {
      "big": true,
      "colors": {
       "body": "#1d1e21"
      }
     },
     "fit": "confirmed",
     "price": "$249.99",
     "url": "https://forged-racing.com/products/yozma-tuttio-strike-ultra-bee-rear-brake-kit",
     "note": "For the standard IN10; the Pro needs a different kit. Larger motorcycle-style caliper with a black or silver mount, hose and master cylinder, already bled. Uses your stock rotor. DOT 4 fluid: never mix it with mineral-oil parts. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/compat_wheels.json",
     "setId": "forgedRearBrake"
    },
    {
     "id": "exc-ub",
     "name": "Ultra Bee-style rear brake kit",
     "brand": "EXC Designs",
     "family": "caliper",
     "params": {
      "big": true,
      "colors": {
       "body": "#1d1e21"
      }
     },
     "fit": "confirmed",
     "price": "From $199",
     "url": "https://excdesigns.us/collections/tuttio-parts/products/yozma-tuttio-strike-ultra-bee-brake-kit",
     "note": "The title names the IN10 and IN10 Pro, so choose the right option. Ask which rotor and brake fluid it uses. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/compat_wheels.json",
     "priceFrom": true,
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "hydraulic-assembly",
     "name": "Rear hydraulic disc brake assembly",
     "brand": null,
     "family": "caliper",
     "params": {
      "colors": {
       "body": "#1d1e21"
      }
     },
     "fit": "confirmed",
     "price": null,
     "url": "https://www.amazon.com/Assembly-Electric-Hydraulic-Replacement-Upgrades/dp/B0H6M46CKP",
     "note": "The title names the IN10. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/compat_wheels.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "soleil-rear-kit",
     "name": "Rear brake kit, larger-bike style",
     "brand": "Soleil Supplies",
     "family": "caliper",
     "params": {
      "big": true,
      "colors": {
       "body": {
        "hex": "#dfe3e8",
        "finish": "chrome"
       }
      }
     },
     "fit": "confirmed",
     "price": "From $200",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-upgraded-ultra-bee-rear-brake-kit",
     "note": "Listed for the IN10 and Tuttio Soleil 01. Mirror chrome or glossy black, with an optional rotor guard. Rotor size is not stated. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/stock_parts.json",
     "priceFrom": true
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
     "name": "Stock hydraulic hoses",
     "brand": "Yozma",
     "family": "hoses",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Pre-filled with fluid. Length and fittings are not published, and none was found sold on its own. The route shown is our drawing.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "forged-ub",
     "name": "Rear hose from the Ultra Bee-style brake kit",
     "brand": "Forged Racing",
     "family": "hoses",
     "params": {},
     "fit": "confirmed",
     "price": "$249.99",
     "url": "https://forged-racing.com/products/yozma-tuttio-strike-ultra-bee-rear-brake-kit",
     "note": "Comes only inside the rear brake kit, already bled. Check that the hose stays clear when the rear suspension moves. Brakes keep you safe: have a mechanic fit and test this.",
     "source": "research/compat_wheels.json",
     "setId": "forgedRearBrake"
    },
    {
     "id": "braided",
     "name": "Braided hoses in your color (preview)",
     "brand": null,
     "family": "hoses",
     "params": {
      "dia": 6.4,
      "kind": "steel"
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. No hose naming the IN10 was found. Brakes keep you safe: have a mechanic fit and test this.",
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
     "name": "Stock 60T rear sprocket",
     "brand": "Yozma",
     "family": "sprocket",
     "params": {
      "teeth": 60,
      "arms": 5
     },
     "fit": "stock",
     "price": "$34.99",
     "url": "https://yozmasport.com/products/yozma-in-10-rear-sprocket",
     "note": "60 teeth and four bolts, from Yozma's part photo (stamped 420-60T). It is sold as V1, V2 and V3, and other versions may differ: count your teeth and match your version.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "not marked sold out in the list",
     "verdict": "ok"
    },
    {
     "id": "forged-53",
     "name": "53T rear sprocket",
     "brand": "Forged Racing",
     "family": "sprocket",
     "params": {
      "teeth": 53,
      "style": "drilled"
     },
     "fit": "confirmed",
     "price": "$49.99",
     "url": "https://forged-racing.com/products/upgraded-high-speed-rear-wheel-sprocket-for-tuttio-yozma-53t",
     "note": "The seller names the IN10. Black, for 420 chain. Fewer teeth than stock: more top speed, less pull. By our estimate it needs about 112 links, so the stock 116-link chain may need shortening.",
     "source": "research/compat_wheels.json"
    },
    {
     "id": "warp9-55",
     "name": "7075 aluminum rear sprocket, 55T",
     "brand": "Warp 9 Racing",
     "family": "sprocket",
     "params": {
      "teeth": 55,
      "style": "arms",
      "arms": 6
     },
     "fit": "confirmed",
     "price": "$57.89",
     "url": "https://gritshift.com/products/warp-9-aluminum-rear-sprocket-yozma-in10",
     "note": "The seller names the IN10 and IN10 Pro. Black. More top speed, less pull. By our estimate it needs about 114 links, so the stock 116-link chain may need shortening.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "sold out",
     "verdict": "changed"
    },
    {
     "id": "warp9-62",
     "name": "7075 aluminum rear sprocket, 62T",
     "brand": "Warp 9 Racing",
     "family": "sprocket",
     "params": {
      "teeth": 62,
      "style": "arms",
      "arms": 6
     },
     "fit": "confirmed",
     "price": "$57.89",
     "url": "https://gritshift.com/products/warp-9-aluminum-rear-sprocket-yozma-in10",
     "note": "The seller names the IN10 and IN10 Pro. Black. A little more pull. The seller says 62T needs a longer chain. By our estimate about 118 links.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "sold out",
     "verdict": "changed"
    },
    {
     "id": "eze-65",
     "name": "65T rear sprocket",
     "brand": "EZE Ryders",
     "family": "sprocket",
     "params": {
      "teeth": 65,
      "arms": 6
     },
     "fit": "confirmed",
     "price": "$72",
     "url": "https://ezeryders.com/products/rear-sprocket-for-tuttio-and-yozma",
     "note": "For the standard IN10 only; the Pro hub has a different bolt pattern. More pull, lower top speed. About 120 links needed with the 11T front, so the stock 116-link chain is too short.",
     "source": "research/compat_wheels.json"
    },
    {
     "id": "ebay-420",
     "name": "60T rear sprocket, 420",
     "brand": null,
     "family": "sprocket",
     "params": {
      "teeth": 60,
      "style": "drilled"
     },
     "fit": "confirmed",
     "price": 38.01,
     "url": "https://www.ebay.com/itm/960147116620",
     "note": "The title names the IN10. Same tooth count as stock. eBay listing with no returns; the seller is away until January 13, 2027.",
     "source": "/home/claude/check/audit.json (seller page read 2026-12-22)",
     "stock": "seller away until January 13, 2027",
     "verdict": "ok"
    },
    {
     "id": "mtn12",
     "name": "12-inch wide supermoto wheel set (48T sprocket)",
     "brand": "MTN Moto Works",
     "family": "sprocket",
     "params": {
      "teeth": 48
     },
     "fit": "confirmed",
     "price": "$379.95 set",
     "url": "https://mtnmotoworks.com/products/mtn-12-inch-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 and IN11. Comes with 110/70-12 and 120/70-12 street tires, two 190 mm rotors and a 48T 420 sprocket, but no chain. Colors listed: black, silver, white, teal, purple. The seller says to check fork, fender, hub and caliper clearance. By our estimate it needs about 110 links, so the stock 116-link chain may need shortening. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "mtn12"
    },
    {
     "id": "forged12",
     "name": "12-inch supermoto wheel set (48T sprocket)",
     "brand": "Forged Racing",
     "family": "sprocket",
     "params": {
      "teeth": 48
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://forged-racing.com/products/tuttio-razor-heybike-supermoto-wheel-set",
     "note": "Sold only as a complete front and rear set. The seller names the IN10 but does not say standard or Pro. Comes with 110/70-12 and 120/70-12 tires, two 190 mm rotors, a 48T 420 sprocket and spacers, for 12 mm axles. Black only. Final sale; US shipping usually adds $50 to $65. By our estimate it needs about 110 links, so the stock 116-link chain may need shortening. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "in stock",
     "verdict": "ok",
     "setId": "forged12"
    },
    {
     "id": "cc14",
     "name": "14/14 supermoto wheel set (sprocket)",
     "brand": "CCMoto",
     "family": "sprocket",
     "params": {
      "teeth": 60,
      "colors": {
       "sprocket": {
        "hex": "#dfe3e8",
        "finish": "chrome"
       }
      }
     },
     "fit": "confirmed",
     "price": "$309.99 set",
     "url": "https://ccmoto.co/products/14-14in-supermoto-wheel-set-chrome",
     "note": "Sold only as a complete front and rear set. Pick the Tuttio/Yozma IN10/Heybike option, not the Pro. Comes with 90/90-14 street tires, both rotors and a rear sprocket (sizes not stated). The rear wheel grows from 12 to 14 inches, so ride height and gearing change. Chrome or black. Email the seller to confirm your model year. Tooth count not stated: drawn with 60. Have a mechanic check spacers, clearance and axle torque.",
     "source": "research/compat_wheels.json",
     "setId": "cc14"
    },
    {
     "id": "solid",
     "name": "Solid plate sprocket (preview)",
     "brand": null,
     "family": "sprocket",
     "params": {
      "teeth": 60,
      "style": "solid"
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Stock tooth count with no cut-outs.",
     "source": null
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
     "brand": "Yozma",
     "family": "sprocket",
     "params": {
      "teeth": 11
     },
     "fit": "stock",
     "price": 34.99,
     "url": "https://yozmasport.com/products/yozma-in-10-front-sprocket",
     "note": "11 teeth, counted in Yozma's photo of the V1 part. V2 is also sold and may differ, so count your teeth and match your version.",
     "source": "research/stock_parts.json + research/sizes.json",
     "stock": "in stock",
     "verdict": "ok"
    },
    {
     "id": "t10",
     "name": "10-tooth front sprocket (preview)",
     "brand": null,
     "family": "sprocket",
     "params": {
      "teeth": 10
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Fewer teeth: more pull, lower top speed. No 10T part for the IN10 was found.",
     "source": null
    },
    {
     "id": "t12",
     "name": "12-tooth front sprocket (preview)",
     "brand": null,
     "family": "sprocket",
     "params": {
      "teeth": 12
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. More teeth: more top speed, less pull. No 12T part for the IN10 was found.",
     "source": null
    },
    {
     "id": "t13",
     "name": "13-tooth front sprocket (preview)",
     "brand": null,
     "family": "sprocket",
     "params": {
      "teeth": 13
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. More teeth: more top speed, less pull. No 13T part for the IN10 was found. It would need about 118 chain links.",
     "source": null
    },
    {
     "id": "t14",
     "name": "14-tooth front sprocket (preview)",
     "brand": null,
     "family": "sprocket",
     "params": {
      "teeth": 14
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. More teeth: more top speed, less pull. No 14T part for the IN10 was found. It would need about 118 chain links.",
     "source": null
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
     "name": "Stock 420 chain, 116 links",
     "brand": "Yozma",
     "family": "roller",
     "params": {
      "std": 420
     },
     "fit": "stock",
     "price": "$29.99",
     "url": "https://yozmasport.com/products/yozma-in10-chains-for-dirt-bike",
     "note": "The published stock chain: 420 pitch, 116 links.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "not marked sold out in the list",
     "verdict": "ok"
    },
    {
     "id": "forged-gold",
     "name": "Gold heavy-duty 420 chain, 116 links",
     "brand": "Forged Racing",
     "family": "roller",
     "params": {
      "std": 420,
      "gold": true
     },
     "fit": "adapt",
     "price": "$34.99 (pre-order)",
     "url": "https://forged-racing.com/products/tuttio-soleil-01-yozma-gold-chain-upgrade-heavy-duty-420-e-bike-chain-116-links",
     "note": "Same pitch and length as the stock chain. The page names Yozma but not the IN10. One reviewer said it was too short, so check the length before you fit it.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "pre-order",
     "verdict": "changed"
    },
    {
     "id": "unbranded-420",
     "name": "420 chain for Yozma IN10",
     "brand": null,
     "family": "roller",
     "params": {
      "std": 420
     },
     "fit": "confirmed",
     "price": null,
     "url": "https://www.amazon.com/Chain-Compatible-Yozma-IN10-Electric/dp/B0H8TGXRJM",
     "note": "The title names the IN10. Check that it has at least 116 links.",
     "source": "research/compat_wheels.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "ek-420sh-gold",
     "name": "420 SH motocross chain, gold",
     "brand": "EK",
     "family": "roller",
     "params": {
      "std": 420,
      "gold": true
     },
     "fit": "adapt",
     "price": "$65-$72",
     "url": "https://gritshift.com/collections/yozma-in10-parts/products/ek-420-sh-motocross-chain",
     "note": "420 pitch like the stock chain, but it does not name the IN10. Get at least 116 links and check it clears the motor case and guide.",
     "source": "research/compat_wheels.json"
    },
    {
     "id": "firepower-130",
     "name": "420 standard chain, gold, 130 links",
     "brand": "Fire Power",
     "family": "roller",
     "params": {
      "std": 420,
      "gold": true
     },
     "fit": "adapt",
     "price": "$39.99",
     "url": "https://gritshift.com/products/fire-power-420-standard-gold-chain-130-link",
     "note": "420 pitch like the stock chain, but it does not name the IN10. It is longer than stock, so it must be cut to length. A good match for a bigger rear sprocket.",
     "source": "research/verified.json",
     "stock": "only 2 left"
    },
    {
     "id": "soleil-chain",
     "name": "Upgraded drive chain",
     "brand": "Soleil Supplies",
     "family": "roller",
     "params": {
      "std": 420,
      "gold": true
     },
     "fit": "confirmed",
     "price": "From $28",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-upgraded-chain",
     "note": "Listed for the IN10 and Tuttio Soleil 01. Gold or dark gray; shown in gold.",
     "source": "research/stock_parts.json",
     "priceFrom": true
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
     "name": "Guide or bracket",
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
     "name": "Stock tensioner roller",
     "brand": "Yozma",
     "family": "roller",
     "params": {},
     "fit": "stock",
     "price": "$19.99",
     "url": "https://yozmasport.com/products/yozma-in-10-tensioner-pulley",
     "note": "Yozma sells this roller as an IN10 spare. Its size and position are not published, so both are our estimate.",
     "source": "research/compat_wheels.json + research/verified.json",
     "stock": "not marked sold out in the list",
     "verdict": "ok"
    },
    {
     "id": "silutrcn",
     "name": "Plastic chain guide",
     "brand": "Silutrcn",
     "family": "guide",
     "params": {},
     "fit": "confirmed",
     "price": null,
     "url": "https://www.amazon.com/Silutrcn-Plastic-Chain-Guide-Electric/dp/B0GY4DTZLX",
     "note": "The title names the IN10 and IN10 Pro. Check that the mounting holes match and the chain runs freely.",
     "source": "research/compat_wheels.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "trkuecn",
     "name": "Chain guide",
     "brand": "TRKUECN",
     "family": "guide",
     "params": {
      "length": 84
     },
     "fit": "confirmed",
     "price": null,
     "url": "https://www.amazon.com/TRKUECN-Impact-Resistant-Prevents-Derailment-Soleil01/dp/B0H6Q77R3H",
     "note": "The title names the IN10, IN10 Pro, Soleil 01 and Villain. Check that the mounting holes match and the chain runs freely.",
     "source": "research/compat_wheels.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "ebay-blue",
     "name": "Chain guide, blue plastic",
     "brand": null,
     "family": "guide",
     "params": {
      "length": 104
     },
     "fit": "confirmed",
     "price": null,
     "url": "https://www.ebay.com/itm/366670359294",
     "note": "The title names the IN10. Set the guide color to blue to match. Check that the mounting holes match and the chain runs freely.",
     "source": "research/compat_wheels.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "none",
     "name": "No chain guide",
     "brand": null,
     "family": "none",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Shown without a guide.",
     "source": null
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
     "color": "#1b1c1f",
     "finish": "gloss",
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
     "color": "#c4161c",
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
     "color": "#c4161c",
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
     "name": "Stock fork",
     "brand": "Yozma",
     "family": "usd",
     "params": {
      "guards": "both"
     },
     "fit": "stock",
     "price": 89.99,
     "url": "https://yozmasport.com/products/yozma-in10-front-shock-tube-left-right",
     "note": "Sold as left or right, V1 or V2, so two legs likely cost twice this. Match your version before you buy.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "rord-adjustable",
     "name": "Adjustable Forks, IN10",
     "brand": "Ride or Die R&D (seller)",
     "family": "usd",
     "params": {
      "adjusters": true,
      "rings": true,
      "guards": "none"
     },
     "fit": "confirmed",
     "price": 185.0,
     "url": "https://www.rodrandd.com/products/adjustable-forks-yozma",
     "note": "Names IN10; Pro not mentioned. Black or gold, both $185. Sizes given as 39/42 mm. Sold out. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it. Sold in: black, gold.",
     "source": "research/compat_front.json ; research/verified.json",
     "stock": "sold out",
     "verdict": "changed"
    },
    {
     "id": "rord-usd",
     "name": "Inverted Replacement Forks, IN10",
     "brand": "Ride or Die R&D (seller)",
     "family": "usd",
     "params": {
      "guards": "both",
      "rings": true
     },
     "fit": "confirmed",
     "price": "$135",
     "url": "https://www.rodrandd.com/products/yozma-in10-replacement-forks",
     "note": "The page also shows a Sold out label, so confirm the color you want. Have a mechanic fit and check it.",
     "source": "research/compat_front.json",
     "verdict": "not checked",
     "stock": "red sold out; check other colors"
    },
    {
     "id": "creature-oem",
     "name": "Yozma IN10 Front Fork Set OEM",
     "brand": "Creature Racing (seller)",
     "family": "usd",
     "params": {
      "guards": "both"
     },
     "fit": "confirmed",
     "price": "$189.99",
     "url": "https://creatureracing.com/shop/products/yozma-in10-oem-front-fork-set",
     "note": "Named for the 2025 and 2026 IN10. Have a mechanic fit and check it.",
     "source": "research/compat_front.json",
     "verdict": "not checked",
     "stock": "backordered about 4 weeks"
    },
    {
     "id": "sd-guard-decals",
     "name": "Yozma IN10 Fork Guard Decals",
     "brand": "SD Plates",
     "family": "usd",
     "params": {
      "guards": "both",
      "decal": true
     },
     "fit": "confirmed",
     "price": 24.62,
     "url": "https://sdplates.store/products/yozma-in10-fork-guard-decals",
     "note": "Decals only: changes the look of the stock fork guards, not the fork. Named for the IN10.",
     "source": "research/compat_front.json"
    },
    {
     "id": "soleil-adjustable",
     "name": "Adjustable forks, left and right",
     "brand": "soleilsupplies (seller)",
     "family": "usd",
     "params": {
      "adjusters": true,
      "rings": true,
      "guards": "none"
     },
     "fit": "confirmed",
     "price": 200,
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-upgraded-adjustable-forks",
     "note": "SOLD OUT. Pair with hardware and spacers, 45 to 60 min fit. Black $200, jet/rainbow $220. No dimensions published; shop asks for a photo to confirm fit. Listed for: IN10, Tuttio Soleil 01. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it.",
     "source": "research/stock_parts.json",
     "stock": "sold out"
    },
    {
     "id": "conventional-look",
     "name": "Conventional fork (preview shape)",
     "brand": null,
     "family": "conventional",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Nothing for sale naming the IN10 was found in this shape. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it.",
     "source": null
    },
    {
     "id": "boots-look",
     "name": "Conventional fork with rubber boots (preview shape)",
     "brand": null,
     "family": "conventional",
     "params": {
      "boots": true
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Nothing for sale naming the IN10 was found in this shape. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it.",
     "source": null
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
     "brand": "Yozma",
     "family": "cast",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "not published: leg diameter, spacing, stem size. Soleil's chrome clamp set (sold out) is listed for the Tuttio only. Shape drawn from photos, not from a drawing.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "rord-clamp",
     "name": "Yozma IN10 Replacement Triple Clamp",
     "brand": "Ride or Die R&D (seller)",
     "family": "cast",
     "params": {},
     "fit": "confirmed",
     "price": null,
     "url": "https://www.rodrandd.com/products/yozma-in10-replacement-triple-clamp",
     "note": "Seller guide lists it for the IN10; none listed for the Pro. Product page not opened, price not seen. Check fork tube size and steering stem before ordering. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it.",
     "source": "research/compat_front.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "radmoto-clamp",
     "name": "Heybike Replacement Fork Triple Clamp, Villain / Yozma IN10, Upper or Lower",
     "brand": "Rad Moto USA (seller)",
     "family": "cast",
     "params": {},
     "fit": "confirmed",
     "price": null,
     "url": "https://radmotousa.com/products/heybike-replacement-front-fork-triple-clamps-triple-tree-brackets-set-of-2",
     "note": "Title names both the Villain and the IN10. The title says upper or lower while the link says set of 2, so check what is included. Seen as a search-result title only; page not opened. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it.",
     "source": "research/compat_front.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "billet-look",
     "name": "Machined clamps with pockets (preview shape)",
     "brand": null,
     "family": "billet",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Nothing for sale naming the IN10 was found in this shape. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it.",
     "source": null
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
     "name": "Stock handlebar",
     "brand": "Yozma",
     "family": "mx",
     "params": {
      "pad": "hex"
     },
     "fit": "stock",
     "price": 149.99,
     "url": "https://yozmasport.com/products/yozma-in-10-handlebar",
     "note": "Genuine. 720 mm wide. Clamp diameter, rise and sweep not published. Price suggests more than a bare bar; contents not checked. Price is for a genuine replacement. Shape drawn from photos, not from a drawing. Sold as V1 or V2. Match the mounting size before you order.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "exc-v2-286",
     "name": "V2 Handlebars 28.6mm",
     "brand": "EXC Designs",
     "family": "taper",
     "params": {
      "width": 803,
      "rise": 90,
      "clampDia": 28.6
     },
     "fit": "confirmed",
     "price": 72.99,
     "url": "https://excdesigns.us/collections/yozma-parts/products/v2-handlebars-28-6mm-yozma-in10-in10-pro-strike-shadow-heybike-valtinsu",
     "note": "Names IN10, IN10 Pro, Strike Shadow, HeyBike, Valtinsu. 'Plug and play' per seller, but reviews are mixed on length and one buyer said it did not fit. Chrome was on back order. Check cable and hose reach. The stock clamp size is not published by Yozma and sellers disagree (28.6 mm vs 22 mm bars both sold for the IN10): measure the bar at the clamp first. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it. Checked: Names IN10 and Pro. 28.6 mm clamp, 803 mm wide, 90 mm rise. Gloss black or chrome. One reviewer said it did not fit; seller disputes that. Sold in: gloss black, chrome.",
     "source": "research/compat_front.json ; research/verified.json",
     "stock": "gloss black: add-to-cart shown; chrome: out, due in 2 weeks",
     "verdict": "ok"
    },
    {
     "id": "ebay-22",
     "name": "E-bike Handlebar Replacement 7/8 in 22mm",
     "brand": "unbranded (eBay seller)",
     "family": "mx",
     "params": {
      "clampDia": 22,
      "dia": 22
     },
     "fit": "confirmed",
     "price": 57.42,
     "url": "https://www.ebay.com/itm/820307703194",
     "note": "Title names IN 10 and IN10 Pro; the listing also mentions the Villain. Width and rise not stated. The stock clamp size is not published by Yozma and sellers disagree (28.6 mm vs 22 mm bars both sold for the IN10): measure the bar at the clamp first. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it. Listing gives no width or rise: drawn at stock size. Sold in: black.",
     "source": "research/compat_front.json"
    },
    {
     "id": "silutrcn",
     "name": "Heavy Duty Aluminum Handlebar for IN10 / IN10 Pro / IN 11",
     "brand": "Silutrcn",
     "family": "mx",
     "params": {},
     "fit": "confirmed",
     "price": null,
     "url": "https://www.amazon.com/Silutrcn-Aluminum-Handlebar-Reinforced-aluminum/dp/B0H7WPDZZJ",
     "note": "Names the IN10. Sizes, colors and price not seen. Seen as a search-result title only; page not opened. The stock clamp size is not published by Yozma and sellers disagree (28.6 mm vs 22 mm bars both sold for the IN10): measure the bar at the clamp first. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it. Listing gives no width or rise: drawn at stock size.",
     "source": "research/compat_front.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "warp9-tapped",
     "name": "Tapped MX Handlebars, 1-1/8 in clamp",
     "brand": "Warp 9",
     "family": "taper",
     "params": {
      "clampDia": 28.6
     },
     "fit": "look",
     "price": 98.0,
     "url": "https://tbelectricmoto.com/products/warp-9-tapped-handlebar-1-1-8th",
     "note": "Sold in this shop's IN10 collection, but the item does not name the IN10. Bar mount not included. Could be re-labelled 'adapt' only once the bike is measured at 28.6 mm. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it. Listing gives no width or rise: drawn at stock size. Sold in: black, silver, red, blue, purple, magnesium, gold, green.",
     "source": "research/compat_front.json"
    },
    {
     "id": "exc-318",
     "name": "E-Moto Handlebars (31.8MM)",
     "brand": "EXC Designs",
     "family": "taper",
     "params": {
      "clampDia": 31.8
     },
     "fit": "look",
     "price": 64.99,
     "url": "https://excdesigns.us/collections/yozma-parts/products/e-moto-handlebars-31-8mm",
     "note": "No bike named. 31.8 mm bars need 31.8 mm clamps, and no 31.8 clamp for the IN10 was found. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it. Listing gives no width or rise: drawn at stock size. Sold in: gloss black, chrome.",
     "source": "research/compat_front.json"
    },
    {
     "id": "warp9-3in",
     "name": "3 in Rise Handlebars, 31.8mm Clamp",
     "brand": "Warp 9",
     "family": "taper",
     "params": {
      "clampDia": 31.8,
      "rise": 76
     },
     "fit": "look",
     "price": 86.99,
     "url": "https://gritshift.com/collections/yozma-in10-parts/products/warp-9-3-rise-handlebars",
     "note": "Shop calls it 'universal fit'; the IN10 is not named. Needs 31.8 mm clamps, none found for the IN10. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it. Listing gives no width: drawn at stock size.",
     "source": "research/compat_front.json"
    },
    {
     "id": "soleil-barpad",
     "name": "Bar pad",
     "brand": "soleilsupplies (seller)",
     "family": "mx",
     "params": {
      "pad": "box"
     },
     "fit": "confirmed",
     "price": 18,
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-upgraded-protaper-barpad",
     "note": "Accessory. Clamp size not published. Listed for: IN10, IN10 Pro, Tuttio Soleil 01.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "crossbar-look",
     "name": "Tall bar with crossbar and pad (preview shape)",
     "brand": null,
     "family": "mx",
     "params": {
      "rise": 85,
      "crossbar": true,
      "pad": true,
      "crossY": 0.72
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Nothing for sale naming the IN10 was found in this shape.",
     "source": null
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
     "name": "Stock bar risers",
     "brand": "Yozma",
     "family": "block",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "not published: bar clamp diameter (22.2 or 28.6 mm) must be measured Shape drawn from photos, not from a drawing.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "taller-preview",
     "name": "Taller bar riser (preview shape)",
     "brand": "none",
     "family": "bridge",
     "params": {
      "extra": 25
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "No riser or bar mount naming the IN10 was found, and the stock clamp size and bolt spacing are not published. Preview only, nothing to buy. SAFETY: steering/suspension-critical. Have a mechanic fit and torque it. Sold in: black, silver.",
     "source": "research/compat_front.json"
    },
    {
     "id": "ionra-318",
     "name": "31.8 mm direct stem bar mount",
     "brand": "Ionra",
     "family": "block",
     "params": {
      "extra": 14,
      "forward": 12,
      "clampDia": 31.8
     },
     "fit": "confirmed",
     "price": 46.99,
     "url": "https://ionra.shop/products/mini-moto-direct-stem-handlebar-mount",
     "note": "Names IN10, IN10 Pro and IN11. $46.99 (was $56.99; page shows \"$\" only). Takes 31.8 mm bars, so it does NOT suit the 28.6 mm EXC V2 bar. Whether stock bars fit is unknown: measure first. Rise not stated. SAFETY: steering-critical. Have a mechanic fit and torque it. Drawn height and angle are a guess. Evidence: page read.",
     "source": "research/verified.json",
     "stock": "in stock"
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
     "color": "#c4161c",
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
     "brand": "Yozma",
     "family": "ribs",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "not published; not found sold alone Shape drawn from photos, not from a drawing.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "odi-ruffian",
     "name": "Ruffian Half Waffle Grips",
     "brand": "ODI",
     "family": "halfWaffle",
     "params": {},
     "fit": "confirmed",
     "price": 25.0,
     "url": "https://excdesigns.us/collections/yozma-parts/products/odi-grips",
     "note": "Title names the Yozma IN10. Check the throttle-side tube size; let grip glue cure before riding. Checked: Names IN10; standard or Pro not stated. Slip-on, 120 mm. No color options listed; pictured black. Inner size not given. Sold in: black.",
     "source": "research/compat_front.json ; research/verified.json",
     "stock": "add-to-cart shown; stock not stated",
     "verdict": "ok"
    },
    {
     "id": "odi-half",
     "name": "Half Waffle Grips, color range",
     "brand": "ODI",
     "family": "halfWaffle",
     "params": {},
     "fit": "look",
     "price": 14.95,
     "url": "https://tbelectricmoto.com/products/odi-grips",
     "note": "Same ODI half-waffle style, and sold in this shop's IN10 collection, but this listing does not name the IN10. Ask the seller before ordering a color. Sold in: black, red, blue, purple, white, gray, orange, green, pink, yellow.",
     "source": "research/compat_front.json"
    },
    {
     "id": "odi-full",
     "name": "Full Waffle Grips",
     "brand": "ODI",
     "family": "fullWaffle",
     "params": {},
     "fit": "look",
     "price": 14.95,
     "url": "https://tbelectricmoto.com/products/odi-full-waffle-grips",
     "note": "In the shop's IN10 collection; the IN10 is not named on the item and no stock grip size is published. Sold in: black, red, blue, gray, white.",
     "source": "research/compat_front.json"
    },
    {
     "id": "odi-none",
     "name": "No Waffle Grips",
     "brand": "ODI",
     "family": "ribs",
     "params": {},
     "fit": "look",
     "price": 14.95,
     "url": "https://tbelectricmoto.com/products/odi-no-waffle-grips",
     "note": "In the shop's IN10 collection; the IN10 is not named on the item and no stock grip size is published. Sold in: black, red, blue, gray, white.",
     "source": "research/compat_front.json"
    },
    {
     "id": "protaper-pillow",
     "name": "Pillow Top Grips",
     "brand": "ProTaper",
     "family": "pillow",
     "params": {},
     "fit": "look",
     "price": 16.89,
     "url": "https://gritshift.com/collections/yozma-in10-parts/products/protaper-pillow-top-grips",
     "note": "Shop calls it 'universal fit'; the IN10 is not named.",
     "source": "research/compat_front.json"
    },
    {
     "id": "soleil-half",
     "name": "Half-waffle grips",
     "brand": "soleilsupplies (seller)",
     "family": "halfWaffle",
     "params": {},
     "fit": "confirmed",
     "price": "From $18",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-upgraded-grips",
     "note": "Bar-end diameter not published. 'From' price. Listed for: IN10, IN10 Pro, Tuttio Soleil 01.",
     "source": "research/stock_parts.json",
     "priceFrom": true
    },
    {
     "id": "lockon-look",
     "name": "Lock-on grips with rings (preview shape)",
     "brand": null,
     "family": "lockon",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Nothing for sale naming the IN10 was found in this shape.",
     "source": null
    }
   ]
  },
  "leverL": {
   "name": "Left lever (rear brake)",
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
     "color": "#c4161c",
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
     "name": "Stock left lever (rear brake)",
     "brand": "Yozma",
     "family": "hydraulic",
     "params": {},
     "fit": "stock",
     "price": 25.99,
     "url": "https://yozmasport.com/products/yozma-in-10-left-right-brake-levers",
     "note": "Maker part. You choose left or right and version V1, V2 or V3, so it is not a pair. The page does not explain the versions: match your old lever. Shape drawn from photos, not from a drawing.",
     "source": "research/stock_parts.json ; research/verified.json",
     "verdict": "changed",
     "stock": "in stock"
    },
    {
     "id": "yozma-lever",
     "name": "Yozma IN 10 Left & Right Brake Levers",
     "brand": "Yozma",
     "family": "hydraulic",
     "params": {},
     "fit": "confirmed",
     "price": 25.99,
     "url": "https://yozmasport.com/products/yozma-in-10-left-right-brake-levers",
     "note": "Names IN 10; Pro not mentioned. You choose Left or Right and V1, V2 or V3, so do NOT treat as a pair. Page does not explain the versions: match the old lever. SAFETY: brake part; check full lever travel and braking before riding.",
     "source": "research/compat_front.json ; price from research/stock_parts.json ; research/verified.json",
     "stock": "in stock",
     "verdict": "changed"
    },
    {
     "id": "soleil-folding",
     "name": "Upgraded Folding Brake Levers (pair)",
     "brand": "Soleil Supplies",
     "family": "folding",
     "params": {},
     "fit": "confirmed",
     "price": "From $40",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-upgraded-brake-levers",
     "note": "Page names the Tuttio Soleil 01 and Yozma In 10 (not the Pro). $40 gloss black, $45 mirror chrome. One pair fills both lever slots. SAFETY: brake part; check full lever travel and braking before riding. Sold in: gloss black, mirror chrome.",
     "source": "research/compat_front.json",
     "priceFrom": true
    },
    {
     "id": "eze-left",
     "name": "Yozma IN 10 Left Brake Lever",
     "brand": "EZE Ryders (seller)",
     "family": "hydraulic",
     "params": {},
     "fit": "confirmed",
     "price": 39.0,
     "url": "https://ezeryders.com/products/ebike-brake-lever-yozma-in-10-left-brake-lever",
     "note": "Single left lever named for the IN 10. Seen as a search-result title only; page not opened. SAFETY: brake part; check full lever travel and braking before riding. Price read later on the same listing: see source.",
     "source": "research/compat_front.json ; price from research/stock_parts.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "vxb-pair",
     "name": "Two Pack Aluminum Adjustable Brake Levers, Yozma IN10",
     "brand": "VXB (seller)",
     "family": "hydraulic",
     "params": {
      "adjuster": true,
      "length": 140
     },
     "fit": "confirmed",
     "price": "$59.99",
     "url": "https://vxb.com/products/yozma-in10-ebike-two-pack-aluminum-adjustable-brak",
     "note": "Price is for the pair. Check the lever mounting hole size first.",
     "source": "research/compat_front.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "tb-folding",
     "name": "CNC Folding Brake Lever Set",
     "brand": "TB Electric Moto (seller)",
     "family": "folding",
     "params": {},
     "fit": "confirmed",
     "price": 30.0,
     "url": "https://tbelectricmoto.com/products/yozma-in-10-upgraded-folding-brake-lever-set",
     "note": "Title says Yozma; the page address says yozma-in-10. Standard or Pro not read. Sold as a set. SAFETY: brake part; check full lever travel and braking before riding. Evidence: collection page read 2026-12-22; product page not opened.",
     "source": "research/verified.json",
     "stock": "in stock"
    }
   ]
  },
  "leverR": {
   "name": "Right lever (front brake)",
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
     "color": "#c4161c",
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
     "name": "Stock right lever (front brake)",
     "brand": "Yozma",
     "family": "hydraulic",
     "params": {},
     "fit": "stock",
     "price": 25.99,
     "url": "https://yozmasport.com/products/yozma-in-10-left-right-brake-levers",
     "note": "Maker part. You choose left or right and version V1, V2 or V3, so it is not a pair. The page does not explain the versions: match your old lever. Shape drawn from photos, not from a drawing.",
     "source": "research/stock_parts.json ; research/verified.json",
     "verdict": "changed",
     "stock": "in stock"
    },
    {
     "id": "yozma-lever",
     "name": "Yozma IN 10 Left & Right Brake Levers",
     "brand": "Yozma",
     "family": "hydraulic",
     "params": {},
     "fit": "confirmed",
     "price": 25.99,
     "url": "https://yozmasport.com/products/yozma-in-10-left-right-brake-levers",
     "note": "Names IN 10; Pro not mentioned. You choose Left or Right and V1, V2 or V3, so do NOT treat as a pair. Page does not explain the versions: match the old lever. SAFETY: brake part; check full lever travel and braking before riding.",
     "source": "research/compat_front.json ; price from research/stock_parts.json ; research/verified.json",
     "stock": "in stock",
     "verdict": "changed"
    },
    {
     "id": "soleil-folding",
     "name": "Upgraded Folding Brake Levers (pair)",
     "brand": "Soleil Supplies",
     "family": "folding",
     "params": {},
     "fit": "confirmed",
     "price": "From $40",
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-upgraded-brake-levers",
     "note": "Page names the Tuttio Soleil 01 and Yozma In 10 (not the Pro). $40 gloss black, $45 mirror chrome. One pair fills both lever slots. SAFETY: brake part; check full lever travel and braking before riding. Sold in: gloss black, mirror chrome.",
     "source": "research/compat_front.json",
     "priceFrom": true
    },
    {
     "id": "ebss-right",
     "name": "Yozma IN 10 Right Brake Lever",
     "brand": "eBike Super Shop (seller)",
     "family": "hydraulic",
     "params": {},
     "fit": "confirmed",
     "price": 39.0,
     "url": "https://ebikesupershop.com/products/emoto-brake-lever-yozma-in-10-right-brake-lever",
     "note": "Single right lever named for the IN 10. Shown out of stock in the copy read (October 2026). SAFETY: brake part; check full lever travel and braking before riding.",
     "source": "research/compat_front.json",
     "stock": "out of stock"
    },
    {
     "id": "vxb-pair",
     "name": "Two Pack Aluminum Adjustable Brake Levers, Yozma IN10",
     "brand": "VXB (seller)",
     "family": "hydraulic",
     "params": {
      "adjuster": true,
      "length": 140
     },
     "fit": "confirmed",
     "price": "$59.99",
     "url": "https://vxb.com/products/yozma-in10-ebike-two-pack-aluminum-adjustable-brak",
     "note": "Price is for the pair. Check the lever mounting hole size first.",
     "source": "research/compat_front.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "tb-folding",
     "name": "CNC Folding Brake Lever Set",
     "brand": "TB Electric Moto (seller)",
     "family": "folding",
     "params": {},
     "fit": "confirmed",
     "price": 30.0,
     "url": "https://tbelectricmoto.com/products/yozma-in-10-upgraded-folding-brake-lever-set",
     "note": "Title says Yozma; the page address says yozma-in-10. Standard or Pro not read. Sold as a set. SAFETY: brake part; check full lever travel and braking before riding. Evidence: collection page read 2026-12-22; product page not opened.",
     "source": "research/verified.json",
     "stock": "in stock"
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
     "brand": "Yozma",
     "family": "twist",
     "params": {},
     "fit": "stock",
     "price": 34.99,
     "url": "https://yozmasport.com/products/yozma-in-10-twist-throttle",
     "note": "Genuine twist type. Bar bore, plug and signal type not published. Price is for a genuine replacement. Shape drawn from photos, not from a drawing.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "hirschmann-dual-hall",
     "name": "Dual Hall Throttle Upgrade, shortened harness",
     "brand": "Hirschmann",
     "family": "twist",
     "params": {
      "button": false
     },
     "fit": "look",
     "price": 169.99,
     "url": "https://gritshift.com/collections/yozma-in10-parts/products/dual-hall-throttle-upgrade",
     "note": "Now $169.99 (regular $199.89). Badge says additional parts required. IN10 not named in the title, so keep look. SAFETY: a wrong throttle signal can cause runaway. Connector and voltage must match the controller; have an e-moto tech fit it. Sold in: black.",
     "source": "research/compat_front.json ; research/verified.json",
     "stock": "in stock",
     "verdict": "changed"
    },
    {
     "id": "ebmx-thumb",
     "name": "X-9000 Controller Thumb Throttle",
     "brand": "EBMX",
     "family": "thumb",
     "params": {},
     "fit": "look",
     "price": 33.0,
     "url": "https://gritshift.com/collections/yozma-in10-parts/products/ebmx-x-9000-controller-thumb-throttle",
     "note": "For the EBMX X-9000 controller, not the stock one; shop says it needs additional parts. SAFETY: a wrong throttle signal can cause runaway. Connector and voltage must match the controller; have an e-moto tech fit it. Sold in: black.",
     "source": "research/compat_front.json"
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
     "brand": "Yozma",
     "family": "lcd",
     "params": {},
     "fit": "stock",
     "price": 99.99,
     "url": "https://yozmasport.com/products/yozma-in-10-g518-display",
     "note": "Genuine. Model G518 LCD. Shows speed and battery; button picks 3 speed modes. Screen size and plug not published. Price is for a genuine replacement. Shape drawn from photos, not from a drawing.",
     "source": "research/stock_parts.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "yozma-g518",
     "name": "Yozma IN 10 G518 Display",
     "brand": "Yozma",
     "family": "lcd",
     "params": {},
     "fit": "confirmed",
     "price": 99.99,
     "url": "https://yozmasport.com/products/yozma-in-10-g518-display",
     "note": "Maker's own display for the IN 10. Listing title and link seen on Yozma's shop; price not shown. No aftermarket display naming the IN10 was found. Price read later on the same listing: see source. Sold in: black.",
     "source": "research/compat_front.json ; price from research/stock_parts.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "round-look",
     "name": "Round display (preview shape)",
     "brand": null,
     "family": "round",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Nothing for sale naming the IN10 was found in this shape.",
     "source": null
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
     "brand": "Yozma",
     "family": "keyed",
     "params": {},
     "fit": "stock",
     "price": 29.99,
     "url": "https://yozmasport.com/products/yozma-in-10-lock-set",
     "note": "Genuine. Key ignition ON/OFF; battery is also key-secured. Price is for a genuine replacement. Shape drawn from photos, not from a drawing.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "exc-cover",
     "name": "Yozma Upgraded Ignition Cover",
     "brand": "EXC Designs",
     "family": "keyed",
     "params": {
      "cover": true
     },
     "fit": "confirmed",
     "price": 38.99,
     "url": "https://excdesigns.us/collections/yozma-parts/products/yozma-in10-in10-pro-chrome-plated-ignition-cover",
     "note": "A cover around the key switch, not a new switch. Title says Yozma; the link names IN10 and IN10 Pro. Sold in: chrome.",
     "source": "research/compat_front.json"
    },
    {
     "id": "soleil-cover",
     "name": "Yozma Upgraded Ignition Cover",
     "brand": "Soleil Supplies",
     "family": "keyed",
     "params": {
      "cover": true
     },
     "fit": "confirmed",
     "price": "From $25",
     "url": "https://soleilsupplies.com/products/yozma-chrome-ignition-cover",
     "note": "A cover, not a switch. Listed for the Yozma In 10. Price is 'from'. Sold in: mirror chrome, gloss black.",
     "source": "research/compat_front.json",
     "priceFrom": true
    },
    {
     "id": "yozma-cover",
     "name": "Ignition switch cover",
     "brand": "yozmasport (seller)",
     "family": "keyed",
     "params": {
      "cover": true
     },
     "fit": "confirmed",
     "price": 29.99,
     "url": "https://yozmasport.com/products/yozma-in-10-ignition-switch-cover",
     "note": "Genuine part. Size not published on the listing card; product page not opened. Listed for: IN10.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "button-look",
     "name": "Start button in place of the key (preview shape)",
     "brand": null,
     "family": "button",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Nothing for sale naming the IN10 was found in this shape.",
     "source": null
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
     "name": "Stock headlight",
     "brand": "Yozma",
     "family": "box",
     "params": {},
     "fit": "stock",
     "price": 69.99,
     "url": "https://yozmasport.com/products/yozma-in-10-dual-beam-headlight",
     "note": "Genuine. Volts, watts, lumens and mount not published. Price is for a genuine replacement. Shape drawn from photos, not from a drawing.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "exc-baja",
     "name": "Yozma Baja Light",
     "brand": "EXC Designs",
     "family": "baja",
     "params": {},
     "fit": "confirmed",
     "price": 34.99,
     "url": "https://excdesigns.us/collections/yozma-parts/products/yozma-baja-light",
     "note": "Listed for IN10 and IN10 Pro. Checked: Names IN10 and Pro. Plug and play, no splicing. No options.",
     "source": "research/compat_front.json ; research/verified.json",
     "stock": "add-to-cart shown; stock not stated",
     "verdict": "ok"
    },
    {
     "id": "sd-baja",
     "name": "Plug-and-Play Baja-Style Headlight",
     "brand": "SD Plates",
     "family": "baja",
     "params": {},
     "fit": "confirmed",
     "price": 41.84,
     "url": "https://sdplates.store/products/yozma-in10-in10-pro-plug-and-play-baja",
     "note": "Names IN10 and IN10 Pro. The page shows two conflicting prices, $41.84 and $32.99.",
     "source": "research/compat_front.json"
    },
    {
     "id": "exc-baja-battery",
     "name": "Battery Powered Baja Light Kit",
     "brand": "EXC Designs",
     "family": "baja",
     "params": {
      "battery": true
     },
     "fit": "look",
     "price": 39.99,
     "url": "https://excdesigns.us/collections/yozma-parts/products/battery-powered-baja-kit",
     "note": "In the shop's Yozma collection but no bike is named. Runs from its own battery.",
     "source": "research/compat_front.json"
    },
    {
     "id": "rift-mask",
     "name": "Rift Headlight Mask",
     "brand": "Heavy Hitter",
     "family": "mask",
     "params": {},
     "fit": "look",
     "price": "From $34",
     "url": "https://gritshift.com/collections/yozma-in10-parts/products/heavy-hitter-rift-headlight-mask",
     "note": "$34 to $39. 'Universal fit' in the shop's IN10 collection; the IN10 is not named.",
     "source": "research/compat_front.json",
     "priceFrom": true
    },
    {
     "id": "yozma-dual-beam",
     "name": "Yozma IN 10 Dual-Beam Headlight",
     "brand": "Yozma",
     "family": "box",
     "params": {},
     "fit": "confirmed",
     "price": 69.99,
     "url": "https://yozmasport.com/products/yozma-in-10-dual-beam-headlight",
     "note": "Named for the IN 10. Plug and size not read. Evidence: maker shop list only (stored copy, 2026-12-22 03:57 UTC); product page not opened.",
     "source": "research/verified.json",
     "stock": "not marked sold out in the list"
    },
    {
     "id": "soleil-rechargeable",
     "name": "Rechargeable headlight",
     "brand": "soleilsupplies (seller)",
     "family": "baja",
     "params": {
      "battery": true
     },
     "fit": "confirmed",
     "price": 45,
     "url": "https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-rechargeable-headlight",
     "note": "Own battery. Output not published. Listed for: IN10, IN10 Pro, Tuttio Soleil 01.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "round-look",
     "name": "Single round headlight (preview shape)",
     "brand": null,
     "family": "round",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Nothing for sale naming the IN10 was found in this shape.",
     "source": null
    },
    {
     "id": "twin-look",
     "name": "Twin round headlight (preview shape)",
     "brand": null,
     "family": "dual",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Nothing for sale naming the IN10 was found in this shape.",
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
     "id": "stock",
     "name": "Stock front number plate",
     "brand": "Yozma",
     "family": "shield",
     "params": {
      "field": false
     },
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Fitted at the factory; no listing for the plate on its own was found. Shape drawn from photos, not from a drawing.",
     "source": "research/visual_notes.md"
    },
    {
     "id": "soleil-vented",
     "name": "Titanium Vented Motocutz Plate",
     "brand": "Soleil Supplies",
     "family": "vented",
     "params": {},
     "fit": "confirmed",
     "price": "From $30",
     "url": "https://soleilsupplies.com/products/glossy-motocutz-style-vented-number-plate",
     "note": "Listed for Tuttio Soleil 01, In 10 and In 10 Pro. Price is 'from'. May replace the headlight position; ask how it mounts. Sold in: white, mirror chrome, gloss black.",
     "source": "research/compat_front.json",
     "priceFrom": true
    },
    {
     "id": "soleil-gloss",
     "name": "Glossy Motocutz Plate",
     "brand": "Soleil Supplies",
     "family": "shield",
     "params": {
      "wide": true
     },
     "fit": "confirmed",
     "price": 25.0,
     "url": "https://soleilsupplies.com/products/glossy-motocutz-style-front-plate",
     "note": "Listed for Tuttio Soleil 01, In 10 and In 10 Pro.",
     "source": "research/compat_front.json"
    },
    {
     "id": "soleil-odi",
     "name": "Tuttio ODI-Style Front Plate",
     "brand": "Soleil Supplies",
     "family": "shield",
     "params": {},
     "fit": "confirmed",
     "price": 18.0,
     "url": "https://soleilsupplies.com/products/tuttio-soleil-01-odi-style-front-plate",
     "note": "Listed for Tuttio Soleil 01 and In 10.",
     "source": "research/compat_front.json"
    },
    {
     "id": "motocutz",
     "name": "Motocutz Front Number Plate",
     "brand": "Motocutz",
     "family": "shield",
     "params": {
      "wide": true
     },
     "fit": "look",
     "price": "From $35.95",
     "url": "https://tbelectricmoto.com/products/motocutz-front-number-plate",
     "note": "In the shop's IN10 collection; the IN10 is not named on the item. Price is 'from'. Sold in: black, white, gray, red.",
     "source": "research/compat_front.json",
     "priceFrom": true
    },
    {
     "id": "carbon-look",
     "name": "Carbon Fiber Effect Front Number Plate",
     "brand": "TB Electric Moto (seller)",
     "family": "shield",
     "params": {},
     "fit": "look",
     "price": 18.0,
     "url": "https://tbelectricmoto.com/products/carbon-fiber-effect-front-number-plate",
     "note": "In the shop's IN10 collection; the IN10 is not named on the item. Sold in: carbon look.",
     "source": "research/compat_front.json"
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
     "color": "#c4161c",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "wedge",
     "name": "Stick-on wedges",
     "color": "#17181a",
     "finish": "satin",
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
     "brand": "Yozma",
     "family": "mx",
     "params": {},
     "fit": "stock",
     "price": 29.99,
     "url": "https://yozmasport.com/products/yozma-in-10-front-fender",
     "note": "Genuine plastic. Red or Black. Mount pattern not published. Price is for a genuine replacement. Shape drawn from photos, not from a drawing.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "soleil-kit",
     "name": "Yozma Upgraded Fender Kit",
     "brand": "Soleil Supplies",
     "family": "mx",
     "params": {},
     "fit": "confirmed",
     "price": "From $60",
     "url": "https://soleilsupplies.com/products/yozma-upgraded-fender-kit",
     "note": "Listed for In 10 and In 10 Pro. Price is 'from'. Not verified whether the kit includes a front fender: ask first.",
     "source": "research/compat_front.json",
     "priceFrom": true,
     "kitId": "soleil-fender"
    },
    {
     "id": "yozma-plastics",
     "name": "IN10 DIY Colored Plastics Kit",
     "brand": "Yozma",
     "family": "mx",
     "params": {},
     "fit": "confirmed",
     "price": 199.99,
     "url": "https://yozmasport.com/products/yozma-in10-diy-colored-plastics-kit",
     "note": "Maker's plastics kit for the IN 10. The contents were not read: check that it includes the front fender and which colors are offered. Checked: Names IN 10; standard or Pro not stated. Red or yellow. Page does not list which panels are included, so the slots it fills are unconfirmed. Say whether you want red or yellow.",
     "source": "research/compat_front.json ; research/verified.json",
     "stock": "in stock",
     "verdict": "ok",
     "kitId": "yozma-plastics"
    },
    {
     "id": "yozma-fender",
     "name": "Yozma IN 10 Front Fender",
     "brand": "Yozma",
     "family": "mx",
     "params": {},
     "fit": "confirmed",
     "price": 29.99,
     "url": "https://yozmasport.com/products/yozma-in-10-front-fender",
     "note": "Maker replacement named for the IN 10. Colors not read. Evidence: maker shop list only (stored copy, 2026-12-22 03:57 UTC); product page not opened.",
     "source": "research/verified.json",
     "stock": "not marked sold out in the list"
    },
    {
     "id": "surron-shape",
     "name": "Surron-shape front fender",
     "brand": "soleilsupplies (seller)",
     "family": "beak",
     "params": {},
     "fit": "confirmed",
     "price": "From $30",
     "url": "https://soleilsupplies.com/collections/all/products/surron-front-fender",
     "note": "Glossy black or carbon look; adapter optional. 'From' price. Listed for: IN10, IN10 Pro, Tuttio Soleil 01. Needs the seller's metal fender adapter ($20, https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-metal-fender-adapter). Shape drawn is approximate.",
     "source": "research/stock_parts.json",
     "priceFrom": true
    },
    {
     "id": "talaria-shape",
     "name": "Talaria-shape front fender",
     "brand": "soleilsupplies (seller)",
     "family": "short",
     "params": {},
     "fit": "confirmed",
     "price": "From $35",
     "url": "https://soleilsupplies.com/collections/all/products/talaria-front-fender",
     "note": "Glossy black or carbon look; adapter optional. 'From' price. Listed for: IN10, IN10 Pro, Tuttio Soleil 01. Needs the seller's metal fender adapter ($20, https://soleilsupplies.com/collections/all/products/tuttio-soleil-01-metal-fender-adapter). Shape drawn is approximate.",
     "source": "research/stock_parts.json",
     "priceFrom": true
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
     "color": "#c4161c",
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
     "name": "None (as delivered)",
     "brand": "Yozma",
     "family": null,
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Not fitted at the factory.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yozma-universal",
     "name": "Yozma Universal Handguards",
     "brand": "Yozma",
     "family": "open",
     "params": {
      "length": 220,
      "height": 100
     },
     "fit": "adapt",
     "price": 29.99,
     "url": "https://yozmasport.com/products/yozma-universal-handguards-electric-dirt-bikes-black",
     "note": "Maker says it fits all Yozma electric dirt bikes; the IN10 is not listed by name. Bar size not stated. Check that levers and hoses clear. Sold in: red, red/black. Sold as fitting Yozma bikes. The IN10 isn't named, so check the bar size.",
     "source": "research/compat_front.json"
    },
    {
     "id": "warp9-kit",
     "name": "Handguard Kit",
     "brand": "Warp 9",
     "family": "wrap",
     "params": {},
     "fit": "look",
     "price": 44.99,
     "url": "https://gritshift.com/collections/yozma-in10-parts/products/warp-9-racing-handguard-kit-e-bike",
     "note": "'Universal fit' in the shop's IN10 collection; the IN10 is not named.",
     "source": "research/compat_front.json"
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
     "name": "None (as delivered)",
     "brand": "Yozma",
     "family": null,
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Not fitted at the factory.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "clamp-round",
     "name": "Clamp-on mirror (preview shape)",
     "brand": "none",
     "family": "round",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "No mirror naming the IN10 was found, and Yozma does not publish the grip-area bar size. Preview only, nothing to buy. Sold in: black.",
     "source": "research/compat_front.json"
    },
    {
     "id": "oblong-look",
     "name": "Clamp-on mirror, oblong (preview shape)",
     "brand": null,
     "family": "oblong",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Preview only. Nothing for sale naming the IN10 was found in this shape.",
     "source": null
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
     "name": "Finned case",
     "color": "#3b3b3b",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "caps",
     "name": "End caps and mounts",
     "color": "#8d9298",
     "finish": "raw",
     "powder": true
    },
    {
     "id": "bolts",
     "name": "Bolts",
     "color": "#b9bec4",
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
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "48 V brushless mid-drive, 2600 W peak claimed. Diameter, shaft and mounts are not published. Hidden on the real bike, so size and details are estimated. The shop says 48 V and the manual says 54 V, so read your battery label first.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yozma-motor",
     "name": "Yozma IN 10 Dirt Bike Motor",
     "brand": "Yozma",
     "family": "stock",
     "params": {
      "colors": {
       "case": "#3b3b3b"
      }
     },
     "fit": "confirmed",
     "price": 459,
     "url": "https://yozmasport.com/products/yozma-in-10-dirt-bike-motor",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit. Voltage, connector and current must all match the bike. A wrong match is a fire and injury risk. Ask the seller about voltage, plugs and bike version.",
     "source": "research/compat_power.json",
     "oem": true,
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "ebss-motor",
     "name": "Yozma IN 10 Motor (reseller)",
     "brand": "eBikeSuperShop",
     "family": "stock",
     "params": {
      "colors": {
       "case": "#3b3b3b"
      }
     },
     "fit": "confirmed",
     "price": 689,
     "url": "https://ebikesupershop.com/products/emoto-motor-yozma-in-10-motor-available-for-shipping",
     "note": "Product page opened: shown in stock, NON-RETURNABLE, buyer must verify model, year and configuration. No voltage, power or connector is given. Costs $230 more than Yozma's own listing. Voltage, connector and current must all match the bike. A wrong match is a fire and injury risk.",
     "source": "research/compat_power.json"
    }
   ]
  },
  "motorCover": {
   "name": "Motor covers",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "cover",
     "name": "Main cover",
     "color": "#4f4f4f",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "trim",
     "name": "Bezel, slats and vane",
     "color": "#2c2e31",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "vent",
     "name": "Vent pocket",
     "color": "#111111",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "guard",
     "name": "Front guard",
     "color": "#1e1e1e",
     "finish": "satin",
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
     "name": "Stock side covers",
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Pair of plastic side covers with a vented window, shaped from photos.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yozma-side-covers",
     "name": "Yozma IN 10 Motor Side Covers (Left & Right)",
     "brand": "Yozma",
     "family": "stock",
     "params": {
      "colors": {
       "cover": "#3b3b3b"
      }
     },
     "fit": "confirmed",
     "price": 29.99,
     "url": "https://yozmasport.com/products/yozma-in-10-motor-side-covers-left-right",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit.",
     "source": "research/compat_power.json",
     "oem": true,
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "yozma-protection",
     "name": "Yozma IN 10 Motor Protection Cover",
     "brand": "Yozma",
     "family": "guard",
     "params": {
      "colors": {
       "guard": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": 14.99,
     "url": "https://yozmasport.com/products/yozma-in10-motor-protection-cover",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit. How it differs from the side covers is not stated. Drawn shape is a guess.",
     "source": "research/compat_power.json",
     "oem": true,
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "soleil-metal",
     "name": "Yozma Metal Motor Cover",
     "brand": "Soleil Supplies",
     "family": "metal",
     "params": {
      "colors": {
       "cover": "#a5a8a6",
       "trim": "#a5a8a6"
      }
     },
     "fit": "confirmed",
     "price": 40,
     "url": "https://soleilsupplies.com/products/yozma-in-10-metal-motor-cover",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit. Names the Yozma In 10 only, not the Pro. Colors and surface pattern not read. Drawn pattern is a guess.",
     "source": "research/compat_power.json",
     "priceFrom": true,
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "forged-cnc",
     "name": "CNC Aluminum Motor Cover - Yozma IN10",
     "brand": "Forged Racing",
     "family": "metal",
     "params": {
      "colors": {
       "cover": "#8f959b",
       "trim": "#8f959b"
      }
     },
     "fit": "confirmed",
     "price": 41.89,
     "url": "https://gritshift.com/products/forged-racing-cnc-aluminum-motor-cover-yozma-in10",
     "note": "Title names the IN10. Has options that were not read. Drawn pattern and color are a guess.",
     "source": "research/verified.json",
     "stock": "in stock",
     "evidence": "collection page read 2026-12-22; product page not opened"
    }
   ]
  },
  "primaryDrive": {
   "name": "Motor output and sprocket carrier",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "housing",
     "name": "Bearing housing",
     "color": "#777c82",
     "finish": "raw",
     "powder": true
    },
    {
     "id": "carrier",
     "name": "Sprocket carrier",
     "color": "#a8adb3",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "shaft",
     "name": "Output shaft",
     "color": "#c9ccd0",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "seal",
     "name": "Shaft seal",
     "color": "#141414",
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
     "name": "Stock output drive",
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Not published: pages only say chain drive. Whether the motor has a gear reduction is unknown. Hidden on the real bike, so size and details are estimated.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "drilled-preview",
     "name": "Drilled carrier (preview)",
     "brand": null,
     "family": "drilled",
     "params": {
      "colors": {
       "carrier": "#c9342f"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Look preview only. No replacement output drive was found for the IN10.",
     "source": "Own design preview, nothing found for sale"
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
     "color": "#1e1e1e",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "ends",
     "name": "Lid and base",
     "color": "#26282b",
     "finish": "satin",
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
    },
    {
     "id": "bolts",
     "name": "Screws",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock battery",
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "48 V 23.4 Ah on the shop page, but the manual says 54 V. Read the label on your own pack before you buy a battery, charger or controller.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yozma-battery",
     "name": "Yozma IN 10 Battery",
     "brand": "Yozma",
     "family": "stock",
     "params": {
      "colors": {
       "case": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": 649,
     "url": "https://yozmasport.com/products/yozma-in-10-battery",
     "note": "Product page opened: in stock, regular price $749. The page does not state voltage, capacity, connector or battery protection. Yozma lists the bike itself with a 48V 23.4Ah pack. Voltage, connector and current must all match the bike. A wrong match is a fire and injury risk. Get those details in writing first. The shop says 48 V and the manual says 54 V, so match your own pack's label.",
     "source": "research/compat_power.json",
     "oem": true,
     "verdict": "ok",
     "stock": "not marked sold out in the list"
    }
   ]
  },
  "batteryTray": {
   "name": "Battery tray and covers",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "cover",
     "name": "Side and top covers",
     "color": "#4f4f4f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "tray",
     "name": "Tray",
     "color": "#1f2124",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "pads",
     "name": "Rubber pads",
     "color": "#111111",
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
     "name": "Stock tray and covers",
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Flat side covers are drawn from photos. The tray behind them is a guess and was not found for sale.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yozma-side-covers",
     "name": "Yozma IN 10 Battery Side Covers (Left & Right)",
     "brand": "Yozma",
     "family": "stock",
     "params": {
      "colors": {
       "cover": "#4f4f4f"
      }
     },
     "fit": "confirmed",
     "price": 29.99,
     "url": "https://yozmasport.com/products/yozma-in-10-battery-side-covers-left-right",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit. Covers, not the tray itself. No tray was found for sale.",
     "source": "research/compat_power.json",
     "partType": "cover",
     "oem": true,
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "yozma-upper-cover",
     "name": "Yozma IN 10 Upper Battery Cover",
     "brand": "Yozma",
     "family": "stock",
     "params": {
      "colors": {
       "cover": "#4f4f4f"
      }
     },
     "fit": "confirmed",
     "price": 29.99,
     "url": "https://yozmasport.com/products/yozma-in-10-upper-battery-cover",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit. Cover, not the tray itself.",
     "source": "research/compat_power.json",
     "partType": "cover",
     "oem": true,
     "verdict": "ok",
     "stock": "not marked sold out in the list"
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
     "name": "Finned body",
     "color": "#a7acb1",
     "finish": "raw",
     "powder": true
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
     "id": "cover",
     "name": "Splash cover",
     "color": "#1e1e1e",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "plugs",
     "name": "Plugs",
     "color": "#1a1a1a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "lugs",
     "name": "Copper terminals",
     "color": "#c77b3f",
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
     "name": "Stock controller",
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Silver finned aluminum block facing forward between the down tubes, as in photos. Amp limit and plugs are not published.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yozma-controller",
     "name": "Yozma IN 10 Electric Dirt Bike Controller",
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "confirmed",
     "price": 149.99,
     "url": "https://yozmasport.com/products/yozma-in-10-controller",
     "note": "Product page opened: in stock, choice of V1 or V2, but the page does not say how to tell them apart. Ask before ordering. Voltage, current and connectors are not stated. Voltage, connector and current must all match the bike. A wrong match is a fire and injury risk.",
     "source": "research/compat_power.json",
     "oem": true,
     "verdict": "ok",
     "stock": "not marked sold out in the list"
    },
    {
     "id": "ebss-controller",
     "name": "Yozma IN 10 Controller (reseller)",
     "brand": "eBikeSuperShop",
     "family": "stock",
     "params": {},
     "fit": "confirmed",
     "price": "$270",
     "url": "https://sandiego.ebikesupershop.com/products/emoto-controller-yozma-in-10-controller-available-for-shipping",
     "note": "The listing title names the IN 10. Page NOT opened: price, stock, version and return terms unknown. The same store's motor is non-returnable. Voltage, connector and current must all match the bike. A wrong match is a fire and injury risk. Can't be returned. The page gives no fit details beyond its title. Yozma lists its own at $149.99.",
     "source": "research/compat_power.json",
     "verdict": "not checked",
     "stock": "in stock"
    },
    {
     "id": "yozma-controller-cover",
     "name": "Yozma IN 10 Controller Cover",
     "brand": "Yozma",
     "family": "hood",
     "params": {
      "colors": {
       "cover": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": 19.99,
     "url": "https://yozmasport.com/products/yozma-in-10-controller-cover",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit. A cover only, used with the existing controller. Drawn shape is a guess.",
     "source": "research/compat_power.json",
     "partType": "cover",
     "oem": true,
     "verdict": "ok",
     "stock": "not marked sold out in the list"
    }
   ]
  },
  "wiring": {
   "name": "Wiring",
   "system": "Power",
   "optional": false,
   "zones": [
    {
     "id": "loom",
     "name": "Loom sleeve",
     "color": "#1e1e1e",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "power",
     "name": "Battery positive",
     "color": "#c8202a",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "ground",
     "name": "Battery negative",
     "color": "#141414",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "charge",
     "name": "Charge lead",
     "color": "#d9741b",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "signal",
     "name": "Sensor lead",
     "color": "#55595e",
     "finish": "satin",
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
     "id": "plugs",
     "name": "Plugs",
     "color": "#1a1a1a",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "tracer",
     "name": "Braid and seals",
     "color": "#3a3d41",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "clips",
     "name": "Clips and ties",
     "color": "#8e959c",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Clip bolts",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock wiring",
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Cable routes are a guess; no photo shows them. No full harness for the standard IN10 was found for sale.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yozma-power-cable",
     "name": "Yozma IN 10 Electric Dirt Bike Power Cable",
     "brand": "Yozma",
     "family": "power",
     "params": {
      "colors": {
       "ground": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": 39.99,
     "url": "https://yozmasport.com/products/yozma-in-10-power-cable",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit. Which cable it is (battery or motor) was not read. It is not a full wiring harness; none was found for the IN10. Voltage, connector and current must all match the bike. A wrong match is a fire and injury risk.",
     "source": "research/compat_power.json",
     "partType": "cable",
     "oem": true,
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "sleeve-preview",
     "name": "Colored cable sleeve preview",
     "brand": null,
     "family": "sleeved",
     "params": {
      "colors": {
       "loom": "#c4161c",
       "tracer": "#f2f2f2"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Color preview only. No matching product was checked.",
     "source": "research/compat_power.json"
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
     "powder": true
    },
    {
     "id": "housing",
     "name": "Socket",
     "color": "#777c82",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "cap",
     "name": "Rubber cap",
     "color": "#1e1e1e",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "pins",
     "name": "Pins",
     "color": "#c77b3f",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "nut",
     "name": "Lock nut",
     "color": "#a8adb3",
     "finish": "raw",
     "powder": false
    },
    {
     "id": "bolts",
     "name": "Screws",
     "color": "#b9bec4",
     "finish": "raw",
     "powder": false
    }
   ],
   "variants": [
    {
     "id": "stock",
     "name": "Stock charge port",
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "No replacement port found for sale. Yozma sells an IN 10 charger ($49.99) and an IN 10 \"Charging Station\" ($65), but the charger is external and the station page was not opened. The square plate on the right of the head is taken to be the port; that is a guess from its look.",
     "source": "research/compat_power.json"
    },
    {
     "id": "cap-open",
     "name": "Charge port with cap open (view)",
     "brand": null,
     "family": "open",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Same stock port with the cap hanging open, to show the socket.",
     "source": "Own design preview, nothing found for sale"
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
     "color": "#c4161c",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "sides",
     "name": "Sides",
     "color": "#c4161c",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "ribs",
     "name": "Ribs",
     "color": "#c4161c",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "shoulders",
     "name": "Shoulders",
     "color": "#c4161c",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "thread",
     "name": "Stitching",
     "color": "#8c1a20",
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
     "brand": "Yozma",
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "none",
       "ribCount": 0,
       "finish": "smooth",
       "top": "#c4161c",
       "sides": "#c4161c",
       "ribs": "#c4161c",
       "thread": "#8c1a20",
       "shoulders": "#c4161c"
      },
      "colors": {
       "top": "#c4161c",
       "sides": "#c4161c",
       "ribs": "#c4161c",
       "thread": "#8c1a20",
       "shoulders": "#c4161c"
      }
     },
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Smooth seat, drawn from the red bike's side photo. Newer photos show about 7 raised cross ribs. Sizes are photo estimates.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "guts-ecr-black",
     "name": "GUTS ribbed seat cover",
     "brand": "GUTS Racing (sold by ECR Parts)",
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "fin",
       "ribShape": "straight",
       "ribCount": 6,
       "ribSpacing": 50,
       "ribStart": 165,
       "ribHeight": 6,
       "ribWidth": 3,
       "finish": "gripper",
       "top": "#1e1e1e",
       "sides": "#1e1e1e",
       "ribs": "#1e1e1e",
       "thread": "#1e1e1e",
       "shoulders": "#1e1e1e"
      },
      "colors": {
       "top": "#1e1e1e",
       "sides": "#1e1e1e",
       "ribs": "#1e1e1e",
       "thread": "#1e1e1e",
       "shoulders": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": 79.99,
     "url": "https://parts.electriccyclerider.com/products/guts-racing-seat-cover-for-yozma",
     "note": "Cover only. It goes on your stock seat. Comes with black, white, gray, purple or red ribs, so pick the color on the shop page. The ribs drawn here are an estimate.",
     "source": "research/compat_power.json",
     "partType": "cover"
    },
    {
     "id": "guts-soleil-black",
     "name": "GUTS cover, black",
     "brand": "GUTS Racing (sold by Soleil Supplies)",
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "fin",
       "ribShape": "straight",
       "ribCount": 6,
       "ribSpacing": 50,
       "ribStart": 165,
       "ribHeight": 6,
       "ribWidth": 3,
       "finish": "gripper",
       "top": "#1e1e1e",
       "sides": "#1e1e1e",
       "ribs": "#1e1e1e",
       "thread": "#1e1e1e",
       "shoulders": "#1e1e1e"
      },
      "colors": {
       "top": "#1e1e1e",
       "sides": "#1e1e1e",
       "ribs": "#1e1e1e",
       "thread": "#1e1e1e",
       "shoulders": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": 90,
     "url": "https://soleilsupplies.com/products/yozma-in10-strike-shadow-guts-seat-cover",
     "note": "Cover only. Staples needed, not included. In stock when checked. Names IN10 and Strike Shadow. Rib count and spacing drawn here are an estimate.",
     "source": "research/compat_power.json",
     "partType": "cover"
    },
    {
     "id": "soleil-own",
     "name": "Soleil Supplies own-brand cover",
     "brand": "Soleil Supplies",
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "none",
       "ribCount": 0,
       "finish": "gripper",
       "top": "#1e1e1e",
       "sides": "#1e1e1e",
       "ribs": "#1e1e1e",
       "thread": "#1e1e1e",
       "shoulders": "#1e1e1e"
      },
      "colors": {
       "top": "#1e1e1e",
       "sides": "#1e1e1e",
       "ribs": "#1e1e1e",
       "thread": "#1e1e1e",
       "shoulders": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": 45,
     "url": "https://soleilsupplies.com/products/yozma-in-10-strike-shadow-seat-cover-soleil-supplies",
     "note": "Cover only. Staples needed, not included. White logo version checked in stock.",
     "source": "research/compat_power.json",
     "priceFrom": true,
     "partType": "cover"
    },
    {
     "id": "ts-readymade",
     "name": "Thrill Seekers cover (ready-made)",
     "brand": "Thrill Seekers (sold by Soleil Supplies)",
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "fin",
       "ribShape": "straight",
       "ribCount": 4,
       "ribSpacing": 60,
       "ribStart": 190,
       "ribHeight": 6,
       "ribWidth": 3,
       "finish": "gripper",
       "top": "#1e1e1e",
       "sides": "#1e1e1e",
       "ribs": "#1e1e1e",
       "thread": "#1e1e1e",
       "shoulders": "#1e1e1e"
      },
      "colors": {
       "top": "#1e1e1e",
       "sides": "#1e1e1e",
       "ribs": "#1e1e1e",
       "thread": "#1e1e1e",
       "shoulders": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": 90,
     "url": "https://soleilsupplies.com/products/yozma-in-10-strike-shadow-thrill-seeker-seat-cover",
     "note": "Cover only. Staples needed. White logo version was down to 3 left.",
     "source": "research/compat_power.json",
     "priceFrom": true,
     "partType": "cover"
    },
    {
     "id": "ts-custom",
     "name": "Thrill Seekers custom cover",
     "brand": "Thrill Seekers",
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "fin",
       "ribShape": "straight",
       "ribCount": 5,
       "ribSpacing": 50,
       "ribStart": 190,
       "ribHeight": 6,
       "ribWidth": 3,
       "finish": "gripper",
       "top": "#1e1e1e",
       "sides": "#1e1e1e",
       "ribs": "#1e1e1e",
       "thread": "#1e1e1e",
       "shoulders": "#1e1e1e"
      },
      "colors": {
       "top": "#1e1e1e",
       "sides": "#1e1e1e",
       "ribs": "#1e1e1e",
       "thread": "#1e1e1e",
       "shoulders": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": 80,
     "url": "https://thrillseekers.com/products/yozma-in-10",
     "note": "Cover only. Pick top, side, rib and one thread color in the maker's own customizer; finished designs seen at $90 to $145. Made in 5 to 7 weeks, no returns or cancellations. Shown in black; pick your own colors.",
     "source": "research/compat_power.json",
     "priceFrom": true,
     "partType": "cover"
    },
    {
     "id": "yozma-red-v1",
     "name": "Yozma IN 10 Replacement Seat, Red-V1",
     "brand": "Yozma",
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "none",
       "ribCount": 0,
       "finish": "smooth",
       "top": "#c4161c",
       "sides": "#c4161c",
       "ribs": "#c4161c",
       "thread": "#c4161c",
       "shoulders": "#c4161c"
      },
      "colors": {
       "top": "#c4161c",
       "sides": "#c4161c",
       "ribs": "#c4161c",
       "thread": "#c4161c",
       "shoulders": "#c4161c"
      }
     },
     "fit": "confirmed",
     "price": 99.99,
     "url": "https://yozmasport.com/products/yozma-in-10-replacement-seat",
     "note": "Complete seat. Names IN 10 only. Options Red-V1, Red-V2, Black. The product page says in stock; the earlier \"sold out\" came from a parts list. Compare seat shape and mounts before buying.",
     "source": "research/verified.json",
     "stock": "in stock (whole listing; not shown per color)",
     "oem": true,
     "verdict": "ok"
    },
    {
     "id": "yozma-red-v2",
     "name": "Yozma IN 10 Replacement Seat, Red-V2",
     "brand": "Yozma",
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "none",
       "ribCount": 0,
       "finish": "smooth",
       "top": "#c4161c",
       "sides": "#c4161c",
       "ribs": "#c4161c",
       "thread": "#c4161c",
       "shoulders": "#c4161c"
      },
      "colors": {
       "top": "#c4161c",
       "sides": "#c4161c",
       "ribs": "#c4161c",
       "thread": "#c4161c",
       "shoulders": "#c4161c"
      }
     },
     "fit": "confirmed",
     "price": 99.99,
     "url": "https://yozmasport.com/products/yozma-in-10-replacement-seat",
     "note": "Complete seat. Names IN 10 only. Options Red-V1, Red-V2, Black. The product page says in stock; the earlier \"sold out\" came from a parts list. Compare seat shape and mounts before buying.",
     "source": "research/verified.json",
     "stock": "in stock (whole listing; not shown per color)",
     "oem": true,
     "verdict": "ok"
    },
    {
     "id": "yozma-black",
     "name": "Yozma IN 10 Replacement Seat, Black",
     "brand": "Yozma",
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "none",
       "ribCount": 0,
       "finish": "smooth",
       "top": "#1e1e1e",
       "sides": "#1e1e1e",
       "ribs": "#1e1e1e",
       "thread": "#1e1e1e",
       "shoulders": "#1e1e1e"
      },
      "colors": {
       "top": "#1e1e1e",
       "sides": "#1e1e1e",
       "ribs": "#1e1e1e",
       "thread": "#1e1e1e",
       "shoulders": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": 99.99,
     "url": "https://yozmasport.com/products/yozma-in-10-replacement-seat",
     "note": "Complete seat. Names IN 10 only. Options Red-V1, Red-V2, Black. The product page says in stock; the earlier \"sold out\" came from a parts list. Compare seat shape and mounts before buying.",
     "source": "research/verified.json",
     "stock": "in stock (whole listing; not shown per color)",
     "oem": true,
     "verdict": "ok"
    },
    {
     "id": "design-hardpack",
     "name": "Hardpack",
     "brand": null,
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "fin",
       "ribShape": "straight",
       "ribCount": 6,
       "ribStart": 165,
       "ribSpacing": 50,
       "ribHeight": 6,
       "ribWidth": 3,
       "ribAngle": 0,
       "finish": "gripper",
       "step": 0,
       "lane": false,
       "top": "#1b1c1e",
       "sides": "#1b1c1e",
       "ribs": "#b9bdc1",
       "thread": "#b9bdc1",
       "shoulders": "#1b1c1e"
      },
      "colors": {
       "top": "#1b1c1e",
       "sides": "#1b1c1e",
       "ribs": "#b9bdc1",
       "thread": "#b9bdc1",
       "shoulders": "#1b1c1e"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Straight race gripper. Own design: a custom cover shop would have to make it.",
     "source": "build/spec.json"
    },
    {
     "id": "design-redline",
     "name": "Redline",
     "brand": null,
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "fin",
       "ribShape": "straight",
       "ribCount": 5,
       "ribStart": 190,
       "ribSpacing": 50,
       "ribHeight": 6,
       "ribWidth": 3,
       "ribAngle": 0,
       "finish": "gripper",
       "step": 0,
       "lane": false,
       "top": "#1b1c1e",
       "sides": "#d52c34",
       "ribs": "#ef3b3a",
       "thread": "#ef3b3a",
       "shoulders": "#1b1c1e"
      },
      "colors": {
       "top": "#1b1c1e",
       "sides": "#d52c34",
       "ribs": "#ef3b3a",
       "thread": "#ef3b3a",
       "shoulders": "#1b1c1e"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Red sides to match the red IN10. Own design: a custom cover shop would have to make it.",
     "source": "build/spec.json"
    },
    {
     "id": "design-slash",
     "name": "Slash",
     "brand": null,
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "strip",
       "ribShape": "slant",
       "ribCount": 7,
       "ribStart": 155,
       "ribSpacing": 45,
       "ribHeight": 6,
       "ribWidth": 14,
       "ribAngle": 15,
       "finish": "gripper",
       "step": 0,
       "lane": false,
       "top": "#4f5256",
       "sides": "#1b1c1e",
       "ribs": "#f2f2f0",
       "thread": "#f2f2f0",
       "shoulders": "#4f5256"
      },
      "colors": {
       "top": "#4f5256",
       "sides": "#1b1c1e",
       "ribs": "#f2f2f0",
       "thread": "#f2f2f0",
       "shoulders": "#4f5256"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Slanted bars that echo the IN10 hash marks. Own design: a custom cover shop would have to make it.",
     "source": "build/spec.json"
    },
    {
     "id": "design-washboard",
     "name": "Washboard",
     "brand": null,
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "fin",
       "ribShape": "straight",
       "ribCount": 13,
       "ribStart": 110,
       "ribSpacing": 30,
       "ribHeight": 4,
       "ribWidth": 3,
       "ribAngle": 0,
       "finish": "gripper",
       "step": 0,
       "lane": false,
       "top": "#1b1c1e",
       "sides": "#2b2d30",
       "ribs": "#1b1c1e",
       "thread": "#1b1c1e",
       "shoulders": "#1b1c1e"
      },
      "colors": {
       "top": "#1b1c1e",
       "sides": "#2b2d30",
       "ribs": "#1b1c1e",
       "thread": "#1b1c1e",
       "shoulders": "#1b1c1e"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Thirteen fine pleats, all black. Own design: a custom cover shop would have to make it.",
     "source": "build/spec.json"
    },
    {
     "id": "design-arrowhead",
     "name": "Arrowhead",
     "brand": null,
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "strip",
       "ribShape": "v",
       "ribCount": 5,
       "ribStart": 175,
       "ribSpacing": 50,
       "ribHeight": 3,
       "ribWidth": 16,
       "ribAngle": 35,
       "finish": "gripper",
       "step": 0,
       "lane": false,
       "top": "#1b1c1e",
       "sides": "#8a8f96",
       "ribs": "#7a3ff2",
       "thread": "#7a3ff2",
       "shoulders": "#1b1c1e"
      },
      "colors": {
       "top": "#1b1c1e",
       "sides": "#8a8f96",
       "ribs": "#7a3ff2",
       "thread": "#7a3ff2",
       "shoulders": "#1b1c1e"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "V bars pointing forward. Own design: a custom cover shop would have to make it.",
     "source": "build/spec.json"
    },
    {
     "id": "design-kickstep",
     "name": "Kickstep",
     "brand": null,
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "fin",
       "ribShape": "straight",
       "ribCount": 5,
       "ribStart": 150,
       "ribSpacing": 50,
       "ribHeight": 6,
       "ribWidth": 3,
       "ribAngle": 0,
       "finish": "gripper",
       "step": 20,
       "lane": false,
       "top": "#1b1c1e",
       "sides": "#f2f2f0",
       "ribs": "#1f6bff",
       "thread": "#1f6bff",
       "shoulders": "#1b1c1e"
      },
      "colors": {
       "top": "#1b1c1e",
       "sides": "#f2f2f0",
       "ribs": "#1f6bff",
       "thread": "#1f6bff",
       "shoulders": "#1b1c1e"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "20 mm rear step to hold you under power. Own design: a custom cover shop would have to make it.",
     "source": "build/spec.json"
    },
    {
     "id": "design-contour",
     "name": "Contour",
     "brand": null,
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "cord",
       "ribShape": "straight",
       "ribCount": 6,
       "ribStart": 165,
       "ribSpacing": 50,
       "ribHeight": 6,
       "ribWidth": 7,
       "ribAngle": 0,
       "finish": "gripper",
       "step": 0,
       "lane": false,
       "print": "contour",
       "printInk": "#5b4630",
       "top": "#c9a878",
       "sides": "#1b1c1e",
       "ribs": "#ff6a13",
       "thread": "#ff6a13",
       "shoulders": "#c9a878"
      },
      "colors": {
       "top": "#c9a878",
       "sides": "#1b1c1e",
       "ribs": "#ff6a13",
       "thread": "#ff6a13",
       "shoulders": "#c9a878"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Map-line print with gripper ribs over it. Own design: a custom cover shop would have to make it.",
     "source": "build/spec.json"
    },
    {
     "id": "design-lane",
     "name": "Lane",
     "brand": null,
     "family": "engine",
     "params": {
      "seatCfg": {
       "ribType": "fin",
       "ribShape": "straight",
       "ribCount": 6,
       "ribStart": 165,
       "ribSpacing": 50,
       "ribHeight": 6,
       "ribWidth": 3,
       "ribAngle": 0,
       "finish": "gripper",
       "step": 0,
       "lane": true,
       "shoulders": "#12a89d",
       "top": "#1b1c1e",
       "sides": "#1b1c1e",
       "ribs": "#c6f432",
       "thread": "#c6f432"
      },
      "colors": {
       "top": "#1b1c1e",
       "sides": "#1b1c1e",
       "ribs": "#c6f432",
       "thread": "#c6f432",
       "shoulders": "#12a89d"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Grippy ribbed center lane, colored shoulders. Own design: a custom cover shop would have to make it.",
     "source": "build/spec.json"
    }
   ]
  },
  "sideShrouds": {
   "name": "Front side panels and tank cover",
   "system": "Body",
   "optional": false,
   "zones": [
    {
     "id": "panel",
     "name": "Triangle panel",
     "color": "#c4161c",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "tank",
     "name": "Cover ahead of the seat",
     "color": "#4f4f4f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "downtube",
     "name": "Down tube covers",
     "color": "#4f4f4f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "trim",
     "name": "Inlays",
     "color": "#2c2e31",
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
     "name": "Stock side panels",
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Drawn from photos of the red bike. The factory logo is left off.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yozma-front-panels",
     "name": "Yozma IN 10 Front Side Panels (Left & Right)",
     "brand": "Yozma",
     "family": "stock",
     "params": {
      "colors": {
       "panel": "#c4161c"
      }
     },
     "fit": "confirmed",
     "price": 39.99,
     "url": "https://yozmasport.com/products/yozma-in10-front-side-panels-left-right",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit. Color choice not read.",
     "source": "research/compat_power.json",
     "oem": true,
     "verdict": "ok",
     "stock": "not marked sold out in the list"
    },
    {
     "id": "plastics-kit-red",
     "name": "Yozma IN 10 DIY Colored Plastics Kit",
     "brand": "Yozma",
     "family": "stock",
     "params": {
      "colors": {
       "panel": "#c4161c",
       "tank": "#c4161c",
       "downtube": "#c4161c"
      }
     },
     "fit": "confirmed",
     "price": 199.99,
     "url": "https://yozmasport.com/products/yozma-in10-diy-colored-plastics-kit",
     "note": "Red or yellow, one price for the whole kit. The shop does not list which panels are in it, so ask first.",
     "source": "research/compat_power.json",
     "kitId": "yozma-plastics",
     "oem": true,
     "verdict": "ok",
     "stock": "in stock"
    },
    {
     "id": "black-preview",
     "name": "All-black panels (preview)",
     "brand": null,
     "family": "stock",
     "params": {
      "colors": {
       "panel": "#1e1e1e",
       "tank": "#1e1e1e",
       "downtube": "#1e1e1e"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Color preview only.",
     "source": "Own design preview, nothing found for sale"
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
     "name": "Panel",
     "color": "#4f4f4f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "inset",
     "name": "Raised triangle",
     "color": "#5a5d61",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "trim",
     "name": "Louvres",
     "color": "#2c2e31",
     "finish": "matte",
     "powder": false
    },
    {
     "id": "lock",
     "name": "Key lock",
     "color": "#c9ccd0",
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
     "name": "Stock rear side panels",
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Drawn from photos. The key lock is on the right side only.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yozma-rear-left",
     "name": "Yozma IN 10 Rear Side Panel (Left)",
     "brand": "Yozma",
     "family": "stock",
     "params": {
      "colors": {
       "side": "#4f4f4f"
      }
     },
     "fit": "confirmed",
     "price": 39.99,
     "url": "https://yozmasport.com/products/yozma-in-10-rear-side-panel-left",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit. One side only; buy the right side too.",
     "source": "research/compat_power.json",
     "side": "left",
     "oem": true,
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "yozma-rear-right",
     "name": "Yozma IN 10 Rear Side Panel (Right)",
     "brand": "Yozma",
     "family": "stock",
     "params": {
      "colors": {
       "side": "#4f4f4f"
      }
     },
     "fit": "confirmed",
     "price": 39.99,
     "url": "https://yozmasport.com/products/yozma-in-10-rear-side-panel-right",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit. One side only; buy the left side too.",
     "source": "research/compat_power.json",
     "side": "right",
     "oem": true,
     "verdict": "ok",
     "stock": "not marked sold out in the list"
    },
    {
     "id": "plastics-kit-red",
     "name": "Yozma IN 10 DIY Colored Plastics Kit",
     "brand": "Yozma",
     "family": "stock",
     "params": {
      "colors": {
       "side": "#c4161c",
       "inset": "#c4161c"
      }
     },
     "fit": "confirmed",
     "price": 199.99,
     "url": "https://yozmasport.com/products/yozma-in10-diy-colored-plastics-kit",
     "note": "Red or yellow, one price for the whole kit. The shop does not list which panels are in it, so ask first.",
     "source": "research/compat_power.json",
     "kitId": "yozma-plastics",
     "oem": true,
     "verdict": "ok",
     "stock": "in stock"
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
     "color": "#4f4f4f",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "insert",
     "name": "Slot trim and spine",
     "color": "#2c2e31",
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
     "name": "Stock tail",
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Drawn from photos. No separate tail piece was found for sale.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "tail-colour",
     "name": "Stock tail in another color",
     "brand": null,
     "family": "stock",
     "params": {
      "colors": {
       "tail": "#c4161c"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Color preview only. No separate tail piece was found for sale. The Yozma plastics kit may or may not include it.",
     "source": "research/compat_power.json"
    }
   ]
  },
  "rearFender": {
   "name": "Rear fender and mudflap",
   "system": "Body",
   "optional": false,
   "zones": [
    {
     "id": "fender",
     "name": "Fender",
     "color": "#1e1e1e",
     "finish": "satin",
     "powder": false
    },
    {
     "id": "flap",
     "name": "Mudflap",
     "color": "#1e1e1e",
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
     "name": "Stock rear fender",
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "The flap between the shock and tire is drawn from photos. The liner under the tail is a guess.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yozma-fender",
     "name": "Yozma IN 10 Rear Fender",
     "brand": "Yozma",
     "family": "stock",
     "params": {
      "colors": {
       "fender": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": 29.99,
     "url": "https://yozmasport.com/products/yozma-in-10-rear-fender",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit.",
     "source": "research/compat_power.json",
     "oem": true,
     "verdict": "ok",
     "stock": "not marked sold out in the list"
    },
    {
     "id": "ebss-fender",
     "name": "Yozma IN 10 Rear Fender, black (reseller)",
     "brand": "eBikeSuperShop",
     "family": "stock",
     "params": {
      "colors": {
       "fender": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": null,
     "url": "https://ebikesupershop.com/products/emoto-fender-yozma-in-10-rear-fender-black-available-for-shipping",
     "note": "The listing title names the IN 10. Page not opened: price, stock and returns unknown.",
     "source": "research/compat_power.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "soleil-extended",
     "name": "Yozma Extended Rear Fender",
     "brand": "Soleil Supplies",
     "family": "extended",
     "params": {
      "colors": {
       "fender": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": 40,
     "url": "https://soleilsupplies.com/products/yozma-extended-rear-fender",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit. Names IN 10 and IN 10 Pro. Drawn length and shape are a guess.",
     "source": "research/compat_power.json",
     "verdict": "not checked",
     "stock": "unknown"
    },
    {
     "id": "soleil-kit",
     "name": "Yozma Upgraded Fender Kit",
     "brand": "Soleil Supplies",
     "family": "kit",
     "params": {
      "colors": {
       "fender": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": "From $60",
     "url": "https://soleilsupplies.com/products/yozma-upgraded-fender-kit",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit. Names IN 10 and IN 10 Pro. Kit contents not read; it may cover the front fender too. Drawn shape is a guess.",
     "source": "research/compat_power.json",
     "priceFrom": true,
     "kitId": "soleil-fender",
     "verdict": "not checked",
     "stock": "unknown"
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
     "id": "reflector",
     "name": "Side reflectors",
     "color": "#d9741b",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "bracket",
     "name": "Bracket",
     "color": "#26282b",
     "finish": "satin",
     "powder": true
    },
    {
     "id": "lead",
     "name": "Lead",
     "color": "#141414",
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
     "name": "Stock tail light",
     "brand": "Yozma",
     "family": "stock",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "A third-party manual mentions a rear brake light, but no photo of the standard IN10 shows one. Shape and position are a guess.",
     "source": "research/stock_parts.json"
    },
    {
     "id": "yozma-pro",
     "name": "Yozma IN 10 Pro Tail Light",
     "brand": "Yozma",
     "family": "pro",
     "params": {
      "colors": {
       "lens": "#b0101a",
       "housing": "#1e1e1e"
      }
     },
     "fit": "look",
     "price": 39.99,
     "url": "https://yozmasport.com/products/yozma-in-10-pro-tail-light",
     "note": "Made for the IN 10 PRO. No source says it fits the plain IN 10. Ask Yozma about the bracket, plug and voltage before buying. Drawn shape is a guess.",
     "source": "research/compat_power.json"
    },
    {
     "id": "none",
     "name": "No tail light",
     "brand": null,
     "family": "none",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "As the photos show it.",
     "source": "research/visual_notes.md"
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
     "name": "Main graphic",
     "color": "#c4161c",
     "finish": "gloss",
     "powder": false
    },
    {
     "id": "mark2",
     "name": "Second color",
     "color": "#f2f2f2",
     "finish": "gloss",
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
     "name": "Stock-style stripes",
     "brand": "Yozma",
     "family": "bars",
     "params": {},
     "fit": "stock",
     "price": null,
     "url": null,
     "note": "Slanted stripes on the tail and swingarm, after the stock layout, with no logo.",
     "source": "research/visual_notes.md"
    },
    {
     "id": "bars-own",
     "name": "Own-color slanted bars",
     "brand": null,
     "family": "bars",
     "params": {
      "on": [
       "tail",
       "shroud"
      ],
      "colors": {
       "mark": "#f2f2f2",
       "mark2": "#f2f2f2"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Design preview only. A local sticker or wrap shop could be asked to cut it.",
     "source": "research/compat_power.json"
    },
    {
     "id": "mxwraps-full",
     "name": "MXwraps Yozma Full Graphics Kit",
     "brand": "MXwraps",
     "family": "kit",
     "params": {
      "colors": {
       "base": "#f2f2f2",
       "mark": "#1e1e1e",
       "mark2": "#c4161c"
      }
     },
     "fit": "look",
     "price": 64.99,
     "url": "https://shop.com/products/10633858449702/yozma-full-graphics-kit",
     "note": "A real product shown in stock, but the page says only \"Yozma\", with no model or panel list. Ask whether it is cut for the IN 10. White, holographic or chrome base; gloss or sparkle top layer. Returns within 31 days, with exclusions. Preview shows a generic pattern, not this kit's artwork.",
     "source": "research/compat_power.json"
    },
    {
     "id": "tb-sakura-black",
     "name": "Sakura Decal Kit, Stealth Black",
     "brand": "TB Electric Moto (seller)",
     "family": "kit",
     "params": {
      "colors": {
       "base": "#1e1e1e",
       "mark": "#4f5256",
       "mark2": "#2c2e31"
      }
     },
     "fit": "confirmed",
     "price": 75.0,
     "url": "https://tbelectricmoto.com/products/yozma-in-10-sakura-decal-kit-stealth-black",
     "note": "Title names the Yozma IN-10. Price is \"from\". Preview shows a generic pattern, not this kit's artwork.",
     "source": "research/verified.json",
     "priceFrom": true,
     "stock": "in stock",
     "evidence": "collection page read 2026-12-22; product page not opened"
    },
    {
     "id": "tb-sakura-white",
     "name": "Sakura Decal Kit, White Number Panels",
     "brand": "TB Electric Moto (seller)",
     "family": "kit",
     "params": {
      "colors": {
       "base": "#f2f2f2",
       "mark": "#4f5256",
       "mark2": "#1e1e1e"
      }
     },
     "fit": "confirmed",
     "price": 75.0,
     "url": "https://tbelectricmoto.com/products/yozma-in-10-sakura-decal-kit-white-number-panels",
     "note": "Title names the Yozma IN-10. Price is \"from\". Preview shows a generic pattern, not this kit's artwork.",
     "source": "research/verified.json",
     "priceFrom": true,
     "stock": "in stock",
     "evidence": "collection page read 2026-12-22; product page not opened"
    },
    {
     "id": "yozma-plate-stickers",
     "name": "Yozma IN 10 License Plate Stickers",
     "brand": "Yozma",
     "family": "bars",
     "params": {},
     "fit": "confirmed",
     "price": 10,
     "url": "https://yozmasport.com/products/yozma-license-plate-stickers",
     "note": "Read in the store listing; product page not opened, so check price, stock and fit. Number plate stickers only, not a body graphics kit. The sticker itself is not drawn.",
     "source": "research/compat_power.json",
     "partType": "sticker",
     "oem": true,
     "verdict": "not checked",
     "stock": "sold out"
    },
    {
     "id": "shards",
     "name": "Shards",
     "brand": null,
     "family": "shards",
     "params": {
      "colors": {
       "mark": "#f2f2f2",
       "mark2": "#1e1e1e"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Own generated pattern. A sticker or wrap shop could be asked to cut it.",
     "source": "Own design preview, nothing found for sale"
    },
    {
     "id": "hex-fade",
     "name": "Hex fade",
     "brand": null,
     "family": "hex",
     "params": {
      "colors": {
       "mark": "#1e1e1e",
       "mark2": "#f2f2f2"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Own generated pattern. A sticker or wrap shop could be asked to cut it.",
     "source": "Own design preview, nothing found for sale"
    },
    {
     "id": "contour",
     "name": "Contour lines",
     "brand": null,
     "family": "topo",
     "params": {
      "colors": {
       "mark": "#f2f2f2"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Own generated pattern. A sticker or wrap shop could be asked to cut it.",
     "source": "Own design preview, nothing found for sale"
    },
    {
     "id": "camo",
     "name": "Camo",
     "brand": null,
     "family": "camo",
     "params": {
      "colors": {
       "mark": "#2c2e31",
       "mark2": "#8a8f96"
      }
     },
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Own generated pattern. A sticker or wrap shop could be asked to cut it.",
     "source": "Own design preview, nothing found for sale"
    },
    {
     "id": "none",
     "name": "No graphics",
     "brand": null,
     "family": "none",
     "params": {},
     "fit": "look",
     "price": null,
     "url": null,
     "note": "Plain panels.",
     "source": "Own design preview"
    }
   ]
  }
 },
 "pairs": [
  {
   "if": {
    "sideShrouds": "plastics-kit-red"
   },
   "needs": {
    "sidePanels": [
     "plastics-kit-red"
    ]
   },
   "why": "Sold as one kit at one price. The page does not list which panels are included, so ask first."
  },
  {
   "if": {
    "sidePanels": "plastics-kit-red"
   },
   "needs": {
    "sideShrouds": [
     "plastics-kit-red"
    ]
   },
   "why": "Sold as one kit at one price. The page does not list which panels are included, so ask first."
  },
  {
   "if": {
    "leverL": "tb-folding"
   },
   "needs": {
    "leverR": [
     "tb-folding"
    ]
   },
   "why": "Sold as a set."
  },
  {
   "if": {
    "leverR": "tb-folding"
   },
   "needs": {
    "leverL": [
     "tb-folding"
    ]
   },
   "why": "Sold as a set."
  },
  {
   "if": {
    "leverL": "soleil-folding"
   },
   "needs": {
    "leverR": [
     "soleil-folding"
    ]
   },
   "why": "Sold as a left and right pair."
  },
  {
   "if": {
    "leverR": "soleil-folding"
   },
   "needs": {
    "leverL": [
     "soleil-folding"
    ]
   },
   "why": "Sold as a left and right pair."
  },
  {
   "if": {
    "leverL": "vxb-pair"
   },
   "needs": {
    "leverR": [
     "vxb-pair"
    ]
   },
   "why": "Sold as a two pack."
  },
  {
   "if": {
    "leverR": "vxb-pair"
   },
   "needs": {
    "leverL": [
     "vxb-pair"
    ]
   },
   "why": "Sold as a two pack."
  },
  {
   "if": {
    "risers": "ionra-318"
   },
   "needs": {
    "handlebar": [
     "exc-318",
     "warp9-3in"
    ]
   },
   "why": "This mount only takes 31.8 mm bars."
  },
  {
   "if": {
    "handlebar": "exc-318"
   },
   "needs": {
    "risers": [
     "ionra-318"
    ]
   },
   "why": "31.8 mm bars need a 31.8 mm mount."
  },
  {
   "if": {
    "handlebar": "warp9-3in"
   },
   "needs": {
    "risers": [
     "ionra-318"
    ]
   },
   "why": "31.8 mm bars need a 31.8 mm mount."
  },
  {
   "if": {
    "frontTire": "mtn12"
   },
   "needs": {
    "frontRim": [
     "mtn12"
    ],
    "frontSpokes": [
     "mtn12"
    ],
    "frontHub": [
     "mtn12"
    ],
    "frontDisc": [
     "mtn12"
    ],
    "rearTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "rearRim": [
     "mtn12"
    ],
    "rearSpokes": [
     "mtn12"
    ],
    "rearHub": [
     "mtn12"
    ],
    "rearDisc": [
     "mtn12"
    ],
    "rearSprocket": [
     "mtn12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors and a 48T sprocket. No chain."
  },
  {
   "if": {
    "frontRim": "mtn12"
   },
   "needs": {
    "frontTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "frontSpokes": [
     "mtn12"
    ],
    "frontHub": [
     "mtn12"
    ],
    "frontDisc": [
     "mtn12"
    ],
    "rearTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "rearRim": [
     "mtn12"
    ],
    "rearSpokes": [
     "mtn12"
    ],
    "rearHub": [
     "mtn12"
    ],
    "rearDisc": [
     "mtn12"
    ],
    "rearSprocket": [
     "mtn12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors and a 48T sprocket. No chain."
  },
  {
   "if": {
    "frontSpokes": "mtn12"
   },
   "needs": {
    "frontTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "frontRim": [
     "mtn12"
    ],
    "frontHub": [
     "mtn12"
    ],
    "frontDisc": [
     "mtn12"
    ],
    "rearTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "rearRim": [
     "mtn12"
    ],
    "rearSpokes": [
     "mtn12"
    ],
    "rearHub": [
     "mtn12"
    ],
    "rearDisc": [
     "mtn12"
    ],
    "rearSprocket": [
     "mtn12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors and a 48T sprocket. No chain."
  },
  {
   "if": {
    "frontHub": "mtn12"
   },
   "needs": {
    "frontTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "frontRim": [
     "mtn12"
    ],
    "frontSpokes": [
     "mtn12"
    ],
    "frontDisc": [
     "mtn12"
    ],
    "rearTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "rearRim": [
     "mtn12"
    ],
    "rearSpokes": [
     "mtn12"
    ],
    "rearHub": [
     "mtn12"
    ],
    "rearDisc": [
     "mtn12"
    ],
    "rearSprocket": [
     "mtn12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors and a 48T sprocket. No chain."
  },
  {
   "if": {
    "frontDisc": "mtn12"
   },
   "needs": {
    "frontTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "frontRim": [
     "mtn12"
    ],
    "frontSpokes": [
     "mtn12"
    ],
    "frontHub": [
     "mtn12"
    ],
    "rearTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "rearRim": [
     "mtn12"
    ],
    "rearSpokes": [
     "mtn12"
    ],
    "rearHub": [
     "mtn12"
    ],
    "rearDisc": [
     "mtn12"
    ],
    "rearSprocket": [
     "mtn12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors and a 48T sprocket. No chain."
  },
  {
   "if": {
    "rearTire": "mtn12"
   },
   "needs": {
    "frontTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "frontRim": [
     "mtn12"
    ],
    "frontSpokes": [
     "mtn12"
    ],
    "frontHub": [
     "mtn12"
    ],
    "frontDisc": [
     "mtn12"
    ],
    "rearRim": [
     "mtn12"
    ],
    "rearSpokes": [
     "mtn12"
    ],
    "rearHub": [
     "mtn12"
    ],
    "rearDisc": [
     "mtn12"
    ],
    "rearSprocket": [
     "mtn12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors and a 48T sprocket. No chain."
  },
  {
   "if": {
    "rearRim": "mtn12"
   },
   "needs": {
    "frontTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "frontRim": [
     "mtn12"
    ],
    "frontSpokes": [
     "mtn12"
    ],
    "frontHub": [
     "mtn12"
    ],
    "frontDisc": [
     "mtn12"
    ],
    "rearTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "rearSpokes": [
     "mtn12"
    ],
    "rearHub": [
     "mtn12"
    ],
    "rearDisc": [
     "mtn12"
    ],
    "rearSprocket": [
     "mtn12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors and a 48T sprocket. No chain."
  },
  {
   "if": {
    "rearSpokes": "mtn12"
   },
   "needs": {
    "frontTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "frontRim": [
     "mtn12"
    ],
    "frontSpokes": [
     "mtn12"
    ],
    "frontHub": [
     "mtn12"
    ],
    "frontDisc": [
     "mtn12"
    ],
    "rearTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "rearRim": [
     "mtn12"
    ],
    "rearHub": [
     "mtn12"
    ],
    "rearDisc": [
     "mtn12"
    ],
    "rearSprocket": [
     "mtn12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors and a 48T sprocket. No chain."
  },
  {
   "if": {
    "rearHub": "mtn12"
   },
   "needs": {
    "frontTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "frontRim": [
     "mtn12"
    ],
    "frontSpokes": [
     "mtn12"
    ],
    "frontHub": [
     "mtn12"
    ],
    "frontDisc": [
     "mtn12"
    ],
    "rearTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "rearRim": [
     "mtn12"
    ],
    "rearSpokes": [
     "mtn12"
    ],
    "rearDisc": [
     "mtn12"
    ],
    "rearSprocket": [
     "mtn12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors and a 48T sprocket. No chain."
  },
  {
   "if": {
    "rearDisc": "mtn12"
   },
   "needs": {
    "frontTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "frontRim": [
     "mtn12"
    ],
    "frontSpokes": [
     "mtn12"
    ],
    "frontHub": [
     "mtn12"
    ],
    "frontDisc": [
     "mtn12"
    ],
    "rearTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "rearRim": [
     "mtn12"
    ],
    "rearSpokes": [
     "mtn12"
    ],
    "rearHub": [
     "mtn12"
    ],
    "rearSprocket": [
     "mtn12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors and a 48T sprocket. No chain."
  },
  {
   "if": {
    "rearSprocket": "mtn12"
   },
   "needs": {
    "frontTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "frontRim": [
     "mtn12"
    ],
    "frontSpokes": [
     "mtn12"
    ],
    "frontHub": [
     "mtn12"
    ],
    "frontDisc": [
     "mtn12"
    ],
    "rearTire": [
     "mtn12",
     "yozma-street-12"
    ],
    "rearRim": [
     "mtn12"
    ],
    "rearSpokes": [
     "mtn12"
    ],
    "rearHub": [
     "mtn12"
    ],
    "rearDisc": [
     "mtn12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors and a 48T sprocket. No chain."
  },
  {
   "if": {
    "frontTire": "cc14"
   },
   "needs": {
    "frontRim": [
     "cc14"
    ],
    "frontSpokes": [
     "cc14"
    ],
    "frontHub": [
     "cc14"
    ],
    "frontDisc": [
     "cc14"
    ],
    "rearTire": [
     "cc14"
    ],
    "rearRim": [
     "cc14"
    ],
    "rearSpokes": [
     "cc14"
    ],
    "rearHub": [
     "cc14"
    ],
    "rearDisc": [
     "cc14"
    ],
    "rearSprocket": [
     "cc14"
    ]
   },
   "why": "Sold as one set with tires, both rotors and a rear sprocket."
  },
  {
   "if": {
    "frontRim": "cc14"
   },
   "needs": {
    "frontTire": [
     "cc14"
    ],
    "frontSpokes": [
     "cc14"
    ],
    "frontHub": [
     "cc14"
    ],
    "frontDisc": [
     "cc14"
    ],
    "rearTire": [
     "cc14"
    ],
    "rearRim": [
     "cc14"
    ],
    "rearSpokes": [
     "cc14"
    ],
    "rearHub": [
     "cc14"
    ],
    "rearDisc": [
     "cc14"
    ],
    "rearSprocket": [
     "cc14"
    ]
   },
   "why": "Sold as one set with tires, both rotors and a rear sprocket."
  },
  {
   "if": {
    "frontSpokes": "cc14"
   },
   "needs": {
    "frontTire": [
     "cc14"
    ],
    "frontRim": [
     "cc14"
    ],
    "frontHub": [
     "cc14"
    ],
    "frontDisc": [
     "cc14"
    ],
    "rearTire": [
     "cc14"
    ],
    "rearRim": [
     "cc14"
    ],
    "rearSpokes": [
     "cc14"
    ],
    "rearHub": [
     "cc14"
    ],
    "rearDisc": [
     "cc14"
    ],
    "rearSprocket": [
     "cc14"
    ]
   },
   "why": "Sold as one set with tires, both rotors and a rear sprocket."
  },
  {
   "if": {
    "frontHub": "cc14"
   },
   "needs": {
    "frontTire": [
     "cc14"
    ],
    "frontRim": [
     "cc14"
    ],
    "frontSpokes": [
     "cc14"
    ],
    "frontDisc": [
     "cc14"
    ],
    "rearTire": [
     "cc14"
    ],
    "rearRim": [
     "cc14"
    ],
    "rearSpokes": [
     "cc14"
    ],
    "rearHub": [
     "cc14"
    ],
    "rearDisc": [
     "cc14"
    ],
    "rearSprocket": [
     "cc14"
    ]
   },
   "why": "Sold as one set with tires, both rotors and a rear sprocket."
  },
  {
   "if": {
    "frontDisc": "cc14"
   },
   "needs": {
    "frontTire": [
     "cc14"
    ],
    "frontRim": [
     "cc14"
    ],
    "frontSpokes": [
     "cc14"
    ],
    "frontHub": [
     "cc14"
    ],
    "rearTire": [
     "cc14"
    ],
    "rearRim": [
     "cc14"
    ],
    "rearSpokes": [
     "cc14"
    ],
    "rearHub": [
     "cc14"
    ],
    "rearDisc": [
     "cc14"
    ],
    "rearSprocket": [
     "cc14"
    ]
   },
   "why": "Sold as one set with tires, both rotors and a rear sprocket."
  },
  {
   "if": {
    "rearTire": "cc14"
   },
   "needs": {
    "frontTire": [
     "cc14"
    ],
    "frontRim": [
     "cc14"
    ],
    "frontSpokes": [
     "cc14"
    ],
    "frontHub": [
     "cc14"
    ],
    "frontDisc": [
     "cc14"
    ],
    "rearRim": [
     "cc14"
    ],
    "rearSpokes": [
     "cc14"
    ],
    "rearHub": [
     "cc14"
    ],
    "rearDisc": [
     "cc14"
    ],
    "rearSprocket": [
     "cc14"
    ]
   },
   "why": "Sold as one set with tires, both rotors and a rear sprocket."
  },
  {
   "if": {
    "rearRim": "cc14"
   },
   "needs": {
    "frontTire": [
     "cc14"
    ],
    "frontRim": [
     "cc14"
    ],
    "frontSpokes": [
     "cc14"
    ],
    "frontHub": [
     "cc14"
    ],
    "frontDisc": [
     "cc14"
    ],
    "rearTire": [
     "cc14"
    ],
    "rearSpokes": [
     "cc14"
    ],
    "rearHub": [
     "cc14"
    ],
    "rearDisc": [
     "cc14"
    ],
    "rearSprocket": [
     "cc14"
    ]
   },
   "why": "Sold as one set with tires, both rotors and a rear sprocket."
  },
  {
   "if": {
    "rearSpokes": "cc14"
   },
   "needs": {
    "frontTire": [
     "cc14"
    ],
    "frontRim": [
     "cc14"
    ],
    "frontSpokes": [
     "cc14"
    ],
    "frontHub": [
     "cc14"
    ],
    "frontDisc": [
     "cc14"
    ],
    "rearTire": [
     "cc14"
    ],
    "rearRim": [
     "cc14"
    ],
    "rearHub": [
     "cc14"
    ],
    "rearDisc": [
     "cc14"
    ],
    "rearSprocket": [
     "cc14"
    ]
   },
   "why": "Sold as one set with tires, both rotors and a rear sprocket."
  },
  {
   "if": {
    "rearHub": "cc14"
   },
   "needs": {
    "frontTire": [
     "cc14"
    ],
    "frontRim": [
     "cc14"
    ],
    "frontSpokes": [
     "cc14"
    ],
    "frontHub": [
     "cc14"
    ],
    "frontDisc": [
     "cc14"
    ],
    "rearTire": [
     "cc14"
    ],
    "rearRim": [
     "cc14"
    ],
    "rearSpokes": [
     "cc14"
    ],
    "rearDisc": [
     "cc14"
    ],
    "rearSprocket": [
     "cc14"
    ]
   },
   "why": "Sold as one set with tires, both rotors and a rear sprocket."
  },
  {
   "if": {
    "rearDisc": "cc14"
   },
   "needs": {
    "frontTire": [
     "cc14"
    ],
    "frontRim": [
     "cc14"
    ],
    "frontSpokes": [
     "cc14"
    ],
    "frontHub": [
     "cc14"
    ],
    "frontDisc": [
     "cc14"
    ],
    "rearTire": [
     "cc14"
    ],
    "rearRim": [
     "cc14"
    ],
    "rearSpokes": [
     "cc14"
    ],
    "rearHub": [
     "cc14"
    ],
    "rearSprocket": [
     "cc14"
    ]
   },
   "why": "Sold as one set with tires, both rotors and a rear sprocket."
  },
  {
   "if": {
    "rearSprocket": "cc14"
   },
   "needs": {
    "frontTire": [
     "cc14"
    ],
    "frontRim": [
     "cc14"
    ],
    "frontSpokes": [
     "cc14"
    ],
    "frontHub": [
     "cc14"
    ],
    "frontDisc": [
     "cc14"
    ],
    "rearTire": [
     "cc14"
    ],
    "rearRim": [
     "cc14"
    ],
    "rearSpokes": [
     "cc14"
    ],
    "rearHub": [
     "cc14"
    ],
    "rearDisc": [
     "cc14"
    ]
   },
   "why": "Sold as one set with tires, both rotors and a rear sprocket."
  },
  {
   "if": {
    "frontTire": "eze12"
   },
   "needs": {
    "frontRim": [
     "eze12"
    ],
    "frontSpokes": [
     "eze12"
    ],
    "frontHub": [
     "eze12"
    ]
   },
   "why": "Sold as a complete front wheel. Keep your rotor."
  },
  {
   "if": {
    "frontRim": "eze12"
   },
   "needs": {
    "frontTire": [
     "eze12",
     "yozma-street-12"
    ],
    "frontSpokes": [
     "eze12"
    ],
    "frontHub": [
     "eze12"
    ]
   },
   "why": "Sold as a complete front wheel. Keep your rotor."
  },
  {
   "if": {
    "frontSpokes": "eze12"
   },
   "needs": {
    "frontTire": [
     "eze12",
     "yozma-street-12"
    ],
    "frontRim": [
     "eze12"
    ],
    "frontHub": [
     "eze12"
    ]
   },
   "why": "Sold as a complete front wheel. Keep your rotor."
  },
  {
   "if": {
    "frontHub": "eze12"
   },
   "needs": {
    "frontTire": [
     "eze12",
     "yozma-street-12"
    ],
    "frontRim": [
     "eze12"
    ],
    "frontSpokes": [
     "eze12"
    ]
   },
   "why": "Sold as a complete front wheel. Keep your rotor."
  },
  {
   "if": {
    "rearTire": "eze12"
   },
   "needs": {
    "rearRim": [
     "eze12"
    ],
    "rearSpokes": [
     "eze12"
    ],
    "rearHub": [
     "eze12"
    ]
   },
   "why": "Sold as a complete rear wheel. Keep your rotor and sprocket."
  },
  {
   "if": {
    "rearRim": "eze12"
   },
   "needs": {
    "rearTire": [
     "eze12",
     "yozma-street-12"
    ],
    "rearSpokes": [
     "eze12"
    ],
    "rearHub": [
     "eze12"
    ]
   },
   "why": "Sold as a complete rear wheel. Keep your rotor and sprocket."
  },
  {
   "if": {
    "rearSpokes": "eze12"
   },
   "needs": {
    "rearTire": [
     "eze12",
     "yozma-street-12"
    ],
    "rearRim": [
     "eze12"
    ],
    "rearHub": [
     "eze12"
    ]
   },
   "why": "Sold as a complete rear wheel. Keep your rotor and sprocket."
  },
  {
   "if": {
    "rearHub": "eze12"
   },
   "needs": {
    "rearTire": [
     "eze12",
     "yozma-street-12"
    ],
    "rearRim": [
     "eze12"
    ],
    "rearSpokes": [
     "eze12"
    ]
   },
   "why": "Sold as a complete rear wheel. Keep your rotor and sprocket."
  },
  {
   "if": {
    "frontTire": "forged12"
   },
   "needs": {
    "frontRim": [
     "forged12"
    ],
    "frontSpokes": [
     "forged12"
    ],
    "frontHub": [
     "forged12"
    ],
    "frontDisc": [
     "forged12"
    ],
    "rearTire": [
     "forged12",
     "yozma-street-12"
    ],
    "rearRim": [
     "forged12"
    ],
    "rearSpokes": [
     "forged12"
    ],
    "rearHub": [
     "forged12"
    ],
    "rearDisc": [
     "forged12"
    ],
    "rearSprocket": [
     "forged12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors, a 48T sprocket and spacers."
  },
  {
   "if": {
    "frontRim": "forged12"
   },
   "needs": {
    "frontTire": [
     "forged12",
     "yozma-street-12"
    ],
    "frontSpokes": [
     "forged12"
    ],
    "frontHub": [
     "forged12"
    ],
    "frontDisc": [
     "forged12"
    ],
    "rearTire": [
     "forged12",
     "yozma-street-12"
    ],
    "rearRim": [
     "forged12"
    ],
    "rearSpokes": [
     "forged12"
    ],
    "rearHub": [
     "forged12"
    ],
    "rearDisc": [
     "forged12"
    ],
    "rearSprocket": [
     "forged12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors, a 48T sprocket and spacers."
  },
  {
   "if": {
    "frontSpokes": "forged12"
   },
   "needs": {
    "frontTire": [
     "forged12",
     "yozma-street-12"
    ],
    "frontRim": [
     "forged12"
    ],
    "frontHub": [
     "forged12"
    ],
    "frontDisc": [
     "forged12"
    ],
    "rearTire": [
     "forged12",
     "yozma-street-12"
    ],
    "rearRim": [
     "forged12"
    ],
    "rearSpokes": [
     "forged12"
    ],
    "rearHub": [
     "forged12"
    ],
    "rearDisc": [
     "forged12"
    ],
    "rearSprocket": [
     "forged12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors, a 48T sprocket and spacers."
  },
  {
   "if": {
    "frontHub": "forged12"
   },
   "needs": {
    "frontTire": [
     "forged12",
     "yozma-street-12"
    ],
    "frontRim": [
     "forged12"
    ],
    "frontSpokes": [
     "forged12"
    ],
    "frontDisc": [
     "forged12"
    ],
    "rearTire": [
     "forged12",
     "yozma-street-12"
    ],
    "rearRim": [
     "forged12"
    ],
    "rearSpokes": [
     "forged12"
    ],
    "rearHub": [
     "forged12"
    ],
    "rearDisc": [
     "forged12"
    ],
    "rearSprocket": [
     "forged12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors, a 48T sprocket and spacers."
  },
  {
   "if": {
    "frontDisc": "forged12"
   },
   "needs": {
    "frontTire": [
     "forged12",
     "yozma-street-12"
    ],
    "frontRim": [
     "forged12"
    ],
    "frontSpokes": [
     "forged12"
    ],
    "frontHub": [
     "forged12"
    ],
    "rearTire": [
     "forged12",
     "yozma-street-12"
    ],
    "rearRim": [
     "forged12"
    ],
    "rearSpokes": [
     "forged12"
    ],
    "rearHub": [
     "forged12"
    ],
    "rearDisc": [
     "forged12"
    ],
    "rearSprocket": [
     "forged12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors, a 48T sprocket and spacers."
  },
  {
   "if": {
    "rearTire": "forged12"
   },
   "needs": {
    "frontTire": [
     "forged12",
     "yozma-street-12"
    ],
    "frontRim": [
     "forged12"
    ],
    "frontSpokes": [
     "forged12"
    ],
    "frontHub": [
     "forged12"
    ],
    "frontDisc": [
     "forged12"
    ],
    "rearRim": [
     "forged12"
    ],
    "rearSpokes": [
     "forged12"
    ],
    "rearHub": [
     "forged12"
    ],
    "rearDisc": [
     "forged12"
    ],
    "rearSprocket": [
     "forged12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors, a 48T sprocket and spacers."
  },
  {
   "if": {
    "rearRim": "forged12"
   },
   "needs": {
    "frontTire": [
     "forged12",
     "yozma-street-12"
    ],
    "frontRim": [
     "forged12"
    ],
    "frontSpokes": [
     "forged12"
    ],
    "frontHub": [
     "forged12"
    ],
    "frontDisc": [
     "forged12"
    ],
    "rearTire": [
     "forged12",
     "yozma-street-12"
    ],
    "rearSpokes": [
     "forged12"
    ],
    "rearHub": [
     "forged12"
    ],
    "rearDisc": [
     "forged12"
    ],
    "rearSprocket": [
     "forged12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors, a 48T sprocket and spacers."
  },
  {
   "if": {
    "rearSpokes": "forged12"
   },
   "needs": {
    "frontTire": [
     "forged12",
     "yozma-street-12"
    ],
    "frontRim": [
     "forged12"
    ],
    "frontSpokes": [
     "forged12"
    ],
    "frontHub": [
     "forged12"
    ],
    "frontDisc": [
     "forged12"
    ],
    "rearTire": [
     "forged12",
     "yozma-street-12"
    ],
    "rearRim": [
     "forged12"
    ],
    "rearHub": [
     "forged12"
    ],
    "rearDisc": [
     "forged12"
    ],
    "rearSprocket": [
     "forged12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors, a 48T sprocket and spacers."
  },
  {
   "if": {
    "rearHub": "forged12"
   },
   "needs": {
    "frontTire": [
     "forged12",
     "yozma-street-12"
    ],
    "frontRim": [
     "forged12"
    ],
    "frontSpokes": [
     "forged12"
    ],
    "frontHub": [
     "forged12"
    ],
    "frontDisc": [
     "forged12"
    ],
    "rearTire": [
     "forged12",
     "yozma-street-12"
    ],
    "rearRim": [
     "forged12"
    ],
    "rearSpokes": [
     "forged12"
    ],
    "rearDisc": [
     "forged12"
    ],
    "rearSprocket": [
     "forged12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors, a 48T sprocket and spacers."
  },
  {
   "if": {
    "rearDisc": "forged12"
   },
   "needs": {
    "frontTire": [
     "forged12",
     "yozma-street-12"
    ],
    "frontRim": [
     "forged12"
    ],
    "frontSpokes": [
     "forged12"
    ],
    "frontHub": [
     "forged12"
    ],
    "frontDisc": [
     "forged12"
    ],
    "rearTire": [
     "forged12",
     "yozma-street-12"
    ],
    "rearRim": [
     "forged12"
    ],
    "rearSpokes": [
     "forged12"
    ],
    "rearHub": [
     "forged12"
    ],
    "rearSprocket": [
     "forged12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors, a 48T sprocket and spacers."
  },
  {
   "if": {
    "rearSprocket": "forged12"
   },
   "needs": {
    "frontTire": [
     "forged12",
     "yozma-street-12"
    ],
    "frontRim": [
     "forged12"
    ],
    "frontSpokes": [
     "forged12"
    ],
    "frontHub": [
     "forged12"
    ],
    "frontDisc": [
     "forged12"
    ],
    "rearTire": [
     "forged12",
     "yozma-street-12"
    ],
    "rearRim": [
     "forged12"
    ],
    "rearSpokes": [
     "forged12"
    ],
    "rearHub": [
     "forged12"
    ],
    "rearDisc": [
     "forged12"
    ]
   },
   "why": "Sold as one set with tires, both 190 mm rotors, a 48T sprocket and spacers."
  },
  {
   "if": {
    "frontTire": "exc12"
   },
   "needs": {
    "frontRim": [
     "exc12"
    ],
    "frontSpokes": [
     "exc12"
    ],
    "frontHub": [
     "exc12"
    ],
    "rearTire": [
     "exc12",
     "yozma-street-12"
    ],
    "rearRim": [
     "exc12"
    ],
    "rearSpokes": [
     "exc12"
    ],
    "rearHub": [
     "exc12"
    ]
   },
   "why": "Sold as one set with tires. Keep your rotors and sprocket."
  },
  {
   "if": {
    "frontRim": "exc12"
   },
   "needs": {
    "frontTire": [
     "exc12",
     "yozma-street-12"
    ],
    "frontSpokes": [
     "exc12"
    ],
    "frontHub": [
     "exc12"
    ],
    "rearTire": [
     "exc12",
     "yozma-street-12"
    ],
    "rearRim": [
     "exc12"
    ],
    "rearSpokes": [
     "exc12"
    ],
    "rearHub": [
     "exc12"
    ]
   },
   "why": "Sold as one set with tires. Keep your rotors and sprocket."
  },
  {
   "if": {
    "frontSpokes": "exc12"
   },
   "needs": {
    "frontTire": [
     "exc12",
     "yozma-street-12"
    ],
    "frontRim": [
     "exc12"
    ],
    "frontHub": [
     "exc12"
    ],
    "rearTire": [
     "exc12",
     "yozma-street-12"
    ],
    "rearRim": [
     "exc12"
    ],
    "rearSpokes": [
     "exc12"
    ],
    "rearHub": [
     "exc12"
    ]
   },
   "why": "Sold as one set with tires. Keep your rotors and sprocket."
  },
  {
   "if": {
    "frontHub": "exc12"
   },
   "needs": {
    "frontTire": [
     "exc12",
     "yozma-street-12"
    ],
    "frontRim": [
     "exc12"
    ],
    "frontSpokes": [
     "exc12"
    ],
    "rearTire": [
     "exc12",
     "yozma-street-12"
    ],
    "rearRim": [
     "exc12"
    ],
    "rearSpokes": [
     "exc12"
    ],
    "rearHub": [
     "exc12"
    ]
   },
   "why": "Sold as one set with tires. Keep your rotors and sprocket."
  },
  {
   "if": {
    "rearTire": "exc12"
   },
   "needs": {
    "frontTire": [
     "exc12",
     "yozma-street-12"
    ],
    "frontRim": [
     "exc12"
    ],
    "frontSpokes": [
     "exc12"
    ],
    "frontHub": [
     "exc12"
    ],
    "rearRim": [
     "exc12"
    ],
    "rearSpokes": [
     "exc12"
    ],
    "rearHub": [
     "exc12"
    ]
   },
   "why": "Sold as one set with tires. Keep your rotors and sprocket."
  },
  {
   "if": {
    "rearRim": "exc12"
   },
   "needs": {
    "frontTire": [
     "exc12",
     "yozma-street-12"
    ],
    "frontRim": [
     "exc12"
    ],
    "frontSpokes": [
     "exc12"
    ],
    "frontHub": [
     "exc12"
    ],
    "rearTire": [
     "exc12",
     "yozma-street-12"
    ],
    "rearSpokes": [
     "exc12"
    ],
    "rearHub": [
     "exc12"
    ]
   },
   "why": "Sold as one set with tires. Keep your rotors and sprocket."
  },
  {
   "if": {
    "rearSpokes": "exc12"
   },
   "needs": {
    "frontTire": [
     "exc12",
     "yozma-street-12"
    ],
    "frontRim": [
     "exc12"
    ],
    "frontSpokes": [
     "exc12"
    ],
    "frontHub": [
     "exc12"
    ],
    "rearTire": [
     "exc12",
     "yozma-street-12"
    ],
    "rearRim": [
     "exc12"
    ],
    "rearHub": [
     "exc12"
    ]
   },
   "why": "Sold as one set with tires. Keep your rotors and sprocket."
  },
  {
   "if": {
    "rearHub": "exc12"
   },
   "needs": {
    "frontTire": [
     "exc12",
     "yozma-street-12"
    ],
    "frontRim": [
     "exc12"
    ],
    "frontSpokes": [
     "exc12"
    ],
    "frontHub": [
     "exc12"
    ],
    "rearTire": [
     "exc12",
     "yozma-street-12"
    ],
    "rearRim": [
     "exc12"
    ],
    "rearSpokes": [
     "exc12"
    ]
   },
   "why": "Sold as one set with tires. Keep your rotors and sprocket."
  },
  {
   "if": {
    "frontTire": "soleil-sm"
   },
   "needs": {
    "frontRim": [
     "soleil-sm"
    ],
    "frontSpokes": [
     "soleil-sm"
    ],
    "frontHub": [
     "soleil-sm"
    ],
    "rearTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "rearRim": [
     "soleil-sm"
    ],
    "rearSpokes": [
     "soleil-sm"
    ],
    "rearHub": [
     "soleil-sm"
    ]
   },
   "why": "Sold as one wheel set."
  },
  {
   "if": {
    "frontRim": "soleil-sm"
   },
   "needs": {
    "frontTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "frontSpokes": [
     "soleil-sm"
    ],
    "frontHub": [
     "soleil-sm"
    ],
    "rearTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "rearRim": [
     "soleil-sm"
    ],
    "rearSpokes": [
     "soleil-sm"
    ],
    "rearHub": [
     "soleil-sm"
    ]
   },
   "why": "Sold as one wheel set."
  },
  {
   "if": {
    "frontSpokes": "soleil-sm"
   },
   "needs": {
    "frontTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "frontRim": [
     "soleil-sm"
    ],
    "frontHub": [
     "soleil-sm"
    ],
    "rearTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "rearRim": [
     "soleil-sm"
    ],
    "rearSpokes": [
     "soleil-sm"
    ],
    "rearHub": [
     "soleil-sm"
    ]
   },
   "why": "Sold as one wheel set."
  },
  {
   "if": {
    "frontHub": "soleil-sm"
   },
   "needs": {
    "frontTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "frontRim": [
     "soleil-sm"
    ],
    "frontSpokes": [
     "soleil-sm"
    ],
    "rearTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "rearRim": [
     "soleil-sm"
    ],
    "rearSpokes": [
     "soleil-sm"
    ],
    "rearHub": [
     "soleil-sm"
    ]
   },
   "why": "Sold as one wheel set."
  },
  {
   "if": {
    "rearTire": "soleil-sm"
   },
   "needs": {
    "frontTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "frontRim": [
     "soleil-sm"
    ],
    "frontSpokes": [
     "soleil-sm"
    ],
    "frontHub": [
     "soleil-sm"
    ],
    "rearRim": [
     "soleil-sm"
    ],
    "rearSpokes": [
     "soleil-sm"
    ],
    "rearHub": [
     "soleil-sm"
    ]
   },
   "why": "Sold as one wheel set."
  },
  {
   "if": {
    "rearRim": "soleil-sm"
   },
   "needs": {
    "frontTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "frontRim": [
     "soleil-sm"
    ],
    "frontSpokes": [
     "soleil-sm"
    ],
    "frontHub": [
     "soleil-sm"
    ],
    "rearTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "rearSpokes": [
     "soleil-sm"
    ],
    "rearHub": [
     "soleil-sm"
    ]
   },
   "why": "Sold as one wheel set."
  },
  {
   "if": {
    "rearSpokes": "soleil-sm"
   },
   "needs": {
    "frontTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "frontRim": [
     "soleil-sm"
    ],
    "frontSpokes": [
     "soleil-sm"
    ],
    "frontHub": [
     "soleil-sm"
    ],
    "rearTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "rearRim": [
     "soleil-sm"
    ],
    "rearHub": [
     "soleil-sm"
    ]
   },
   "why": "Sold as one wheel set."
  },
  {
   "if": {
    "rearHub": "soleil-sm"
   },
   "needs": {
    "frontTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "frontRim": [
     "soleil-sm"
    ],
    "frontSpokes": [
     "soleil-sm"
    ],
    "frontHub": [
     "soleil-sm"
    ],
    "rearTire": [
     "soleil-sm",
     "yozma-street-12"
    ],
    "rearRim": [
     "soleil-sm"
    ],
    "rearSpokes": [
     "soleil-sm"
    ]
   },
   "why": "Sold as one wheel set."
  },
  {
   "if": {
    "frontTire": "stock"
   },
   "needs": {
    "frontRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 14-inch rim."
  },
  {
   "if": {
    "frontTire": "yaorise-offroad"
   },
   "needs": {
    "frontRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 14-inch rim."
  },
  {
   "if": {
    "frontTire": "street-60-100-14"
   },
   "needs": {
    "frontRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 14-inch rim."
  },
  {
   "if": {
    "frontTire": "dirt-set"
   },
   "needs": {
    "frontRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 14-inch rim."
  },
  {
   "if": {
    "frontTire": "scorpion-mx32"
   },
   "needs": {
    "frontRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 14-inch rim."
  },
  {
   "if": {
    "frontTire": "trail-look"
   },
   "needs": {
    "frontRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 14-inch rim."
  },
  {
   "if": {
    "frontTire": "semi-look"
   },
   "needs": {
    "frontRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 14-inch rim."
  },
  {
   "if": {
    "frontTire": "sand-look"
   },
   "needs": {
    "frontRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 14-inch rim."
  },
  {
   "if": {
    "frontTire": "yozma-street-12"
   },
   "needs": {
    "frontRim": [
     "mtn12",
     "eze12",
     "forged12",
     "exc12",
     "soleil-sm"
    ],
    "rearTire": [
     "yozma-street-12"
    ]
   },
   "why": "Front and rear are sold together, and both need 12-inch rims. Ask Yozma whether rims are included."
  },
  {
   "if": {
    "frontRim": "stock"
   },
   "needs": {
    "frontTire": [
     "stock",
     "yaorise-offroad",
     "street-60-100-14",
     "dirt-set",
     "scorpion-mx32",
     "trail-look",
     "semi-look",
     "sand-look"
    ]
   },
   "why": "This 14-inch rim needs a 14-inch tire."
  },
  {
   "if": {
    "frontRim": "stock-coloured"
   },
   "needs": {
    "frontTire": [
     "stock",
     "yaorise-offroad",
     "street-60-100-14",
     "dirt-set",
     "scorpion-mx32",
     "trail-look",
     "semi-look",
     "sand-look"
    ]
   },
   "why": "This 14-inch rim needs a 14-inch tire."
  },
  {
   "if": {
    "frontRim": "machined-lip"
   },
   "needs": {
    "frontTire": [
     "stock",
     "yaorise-offroad",
     "street-60-100-14",
     "dirt-set",
     "scorpion-mx32",
     "trail-look",
     "semi-look",
     "sand-look"
    ]
   },
   "why": "This 14-inch rim needs a 14-inch tire."
  },
  {
   "if": {
    "frontTire": "dirt-set"
   },
   "needs": {
    "rearTire": [
     "dirt-set"
    ]
   },
   "why": "Front and rear tires are sold together."
  },
  {
   "if": {
    "rearTire": "stock"
   },
   "needs": {
    "rearRim": [
     "stock",
     "stock-coloured",
     "machined-lip",
     "eze-turbo"
    ]
   },
   "why": "This tire is for the stock-size 12-inch rim."
  },
  {
   "if": {
    "rearTire": "dirt-set"
   },
   "needs": {
    "rearRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 12-inch rim."
  },
  {
   "if": {
    "rearTire": "outer-tube-set"
   },
   "needs": {
    "rearRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 12-inch rim."
  },
  {
   "if": {
    "rearTire": "mx34"
   },
   "needs": {
    "rearRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 12-inch rim."
  },
  {
   "if": {
    "rearTire": "mx14-sand"
   },
   "needs": {
    "rearRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 12-inch rim."
  },
  {
   "if": {
    "rearTire": "trail-look"
   },
   "needs": {
    "rearRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 12-inch rim."
  },
  {
   "if": {
    "rearTire": "semi-look"
   },
   "needs": {
    "rearRim": [
     "stock",
     "stock-coloured",
     "machined-lip"
    ]
   },
   "why": "This tire is for the stock-size 12-inch rim."
  },
  {
   "if": {
    "rearTire": "yozma-street-12"
   },
   "needs": {
    "rearRim": [
     "stock",
     "stock-coloured",
     "machined-lip",
     "mtn12",
     "eze12",
     "forged12",
     "exc12",
     "soleil-sm",
     "eze-turbo"
    ],
    "frontTire": [
     "yozma-street-12"
    ]
   },
   "why": "Front and rear are sold together, and both need 12-inch rims. Ask Yozma whether rims are included."
  },
  {
   "if": {
    "rearRim": "stock"
   },
   "needs": {
    "rearTire": [
     "stock",
     "dirt-set",
     "outer-tube-set",
     "mx34",
     "mx14-sand",
     "trail-look",
     "semi-look",
     "yozma-street-12"
    ]
   },
   "why": "This 12-inch rim needs a 12-inch tire."
  },
  {
   "if": {
    "rearRim": "stock-coloured"
   },
   "needs": {
    "rearTire": [
     "stock",
     "dirt-set",
     "outer-tube-set",
     "mx34",
     "mx14-sand",
     "trail-look",
     "semi-look",
     "yozma-street-12"
    ]
   },
   "why": "This 12-inch rim needs a 12-inch tire."
  },
  {
   "if": {
    "rearRim": "machined-lip"
   },
   "needs": {
    "rearTire": [
     "stock",
     "dirt-set",
     "outer-tube-set",
     "mx34",
     "mx14-sand",
     "trail-look",
     "semi-look",
     "yozma-street-12"
    ]
   },
   "why": "This 12-inch rim needs a 12-inch tire."
  },
  {
   "if": {
    "rearTire": "dirt-set"
   },
   "needs": {
    "frontTire": [
     "dirt-set"
    ]
   },
   "why": "Front and rear tires are sold together."
  },
  {
   "if": {
    "rearCaliper": "forged-ub"
   },
   "needs": {
    "brakeHoses": [
     "forged-ub"
    ]
   },
   "why": "The kit comes with its own hose and master cylinder, already bled with DOT 4. Never mix it with mineral-oil parts."
  },
  {
   "if": {
    "brakeHoses": "forged-ub"
   },
   "needs": {
    "rearCaliper": [
     "forged-ub"
    ]
   },
   "why": "This hose is sold only inside the rear brake kit."
  },
  {
   "if": {
    "rearSprocket": "warp9-62"
   },
   "needs": {
    "chain": [
     "firepower-130"
    ]
   },
   "why": "62 teeth needs about 118 links and the stock chain has 116. Cut the 130-link chain to length."
  },
  {
   "if": {
    "rearSprocket": "eze-65"
   },
   "needs": {
    "chain": [
     "firepower-130"
    ]
   },
   "why": "65 teeth needs about 120 links and the stock chain has 116. Cut the 130-link chain to length."
  },
  {
   "if": {
    "driveSprocket": "t13"
   },
   "needs": {
    "chain": [
     "firepower-130"
    ]
   },
   "why": "13 teeth in front needs about 118 links and the stock chain has 116."
  },
  {
   "if": {
    "driveSprocket": "t14"
   },
   "needs": {
    "chain": [
     "firepower-130"
    ]
   },
   "why": "14 teeth in front needs about 118 links and the stock chain has 116."
  }
 ]
};
