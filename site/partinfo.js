// Plain-language help for every part slot. Made to CONTRACT3.md. window.PART_INFO[slotId]
// Times are our own rough guesses unless the text names a seller. Inside notes describe a typical part, not an exact model.
// No tightening numbers on purpose: use the figure from your own bike's maker. Sources: research/partinfo_sources.md
window.PART_INFO = {
 "frame": {
  "name": "Main frame",
  "does": "It is the skeleton of the bike that every other part bolts to.",
  "whyChange": "People replace it after a crack or bad crash, or strip it to change the color.",
  "checkFirst": [
   "Look for cracks, bends and flaking paint near every weld. If you find a crack, stop riding.",
   "Ask: \"Is this for my exact model and year, and does it come with ownership papers?\"",
   "Write down the VIN before any paint work, and never cover or grind it.",
   "Do not drill, cut or weld the frame. Ask a qualified frame shop."
  ],
  "tools": [
   "Full socket and hex key set",
   "Torque wrench",
   "Bike lift or strong stand",
   "Service manual"
  ],
  "level": "shop",
  "time": "About 1 to 2 days at a shop (our guess)",
  "insideNote": "Hollow metal tubes or cast parts joined together, with bearing seats at the front and at the swingarm. Typical, not this exact model.",
  "terms": {
   "weld": "A joint made by melting metal together.",
   "VIN": "The number stamped on the frame that identifies your bike.",
   "headset": "The bearings that let the front end turn left and right.",
   "swingarm": "The hinged rear arm that holds the back wheel and moves up and down."
  }
 },
 "subframe": {
  "name": "Rear subframe",
  "does": "It is the back part of the frame that holds up the seat, tail and rear fender.",
  "whyChange": "People change it when it bends in a crash, or to carry a different seat or tail.",
  "checkFirst": [
   "Check if yours is bolted on or welded on. Only a bolted one can be swapped.",
   "Measure between the mounting holes, center to center, in mm. Measure the bolt size too.",
   "Ask: \"Does this fit the stock seat and rear fender on my year?\"",
   "Do not cut it shorter. It holds your weight."
  ],
  "tools": [
   "Hex keys",
   "Socket set",
   "Torque wrench"
  ],
  "level": "shop",
  "time": "About 1 to 2 hours at a shop (our guess)",
  "insideNote": "Metal tubes or cast arms with bolt holes at the front and seat mounts on top. Typical, not this exact model.",
  "terms": {
   "weld": "A joint made by melting metal together.",
   "torque": "How tight a bolt is, measured with a special wrench. Use the number from your bike's maker."
  }
 },
 "swingarm": {
  "name": "Swingarm",
  "does": "It holds the back wheel and swings up and down so the wheel can follow bumps.",
  "whyChange": "People change it when it is bent or cracked, or to fit a longer or stronger one.",
  "checkFirst": [
   "Measure the length from the pivot bolt center to the axle center, in mm.",
   "Measure the pivot width, the pivot bolt diameter and the gap where the wheel sits.",
   "Ask: \"Which shock, brake mount, axle and chain length does this swingarm need?\"",
   "A longer arm needs a longer chain and can need a longer rear brake hose."
  ],
  "tools": [
   "Socket set",
   "Torque wrench",
   "Bike lift",
   "Bearing press",
   "Grease"
  ],
  "level": "shop",
  "time": "About 2 to 4 hours at a shop (our guess)",
  "insideNote": "Hollow arms, pivot bearings, a pivot bolt, spacers and seals that keep dirt out. Typical, not this exact model.",
  "terms": {
   "pivot": "The bolt or bearing that a part swings on.",
   "bearing": "A ring of small balls or rollers that lets a part turn smoothly.",
   "axle": "The strong rod through the middle of a wheel that holds it to the bike.",
   "brake hose": "The tube that carries brake fluid from the lever to the caliper."
  }
 },
 "shock": {
  "name": "Rear shock",
  "does": "It is a spring with an oil-filled damper that soaks up bumps at the back wheel.",
  "whyChange": "People change it when it leaks, feels bouncy, or has the wrong spring for their weight.",
  "checkFirst": [
   "Measure eye to eye: the center of the top bolt hole to the center of the bottom one, in mm.",
   "Find the stroke. Then measure the width and bolt hole size at both ends.",
   "Ask: \"What rider weight is this spring for, and does it fit my year?\"",
   "Check that it clears the frame, battery and linkage through its whole movement."
  ],
  "tools": [
   "Socket set",
   "Torque wrench",
   "Bike lift",
   "Ruler or calipers"
  ],
  "level": "shop",
  "time": "About 1 to 2 hours at a shop (our guess)",
  "insideNote": "A coil or air spring, a sliding shaft, a piston, oil, seals and pressurized gas. Never open it at home. Typical, not this exact model.",
  "terms": {
   "eye to eye": "The distance between the centers of the two shock mounting holes, with the shock fully extended.",
   "stroke": "How far the shock shaft can slide in before it stops.",
   "spring rate": "How stiff a spring is. Heavier riders need a stiffer one.",
   "rebound": "How fast the suspension springs back out after a bump.",
   "compression": "How firmly the suspension resists being pushed in."
  }
 },
 "linkage": {
  "name": "Shock linkage",
  "does": "It joins the swingarm to the rear shock and sets how the back end moves over bumps.",
  "whyChange": "People change it to raise the back, fit a different shock, or replace worn bearings.",
  "checkFirst": [
   "Measure between the bolt holes, center to center, in mm. Measure each bolt diameter too.",
   "Ask: \"Does this work with my stock shock, or only with one certain shock?\"",
   "Ask: \"How much does it raise the seat?\" A higher back changes how the bike steers.",
   "Check that the kickstand, chain and tire still clear after the change."
  ],
  "tools": [
   "Socket set",
   "Torque wrench",
   "Bike lift",
   "Bearing press",
   "Grease"
  ],
  "level": "shop",
  "time": "About 1 to 3 hours at a shop (our guess)",
  "insideNote": "A metal arm or triangle with small bearings, sleeves and seals at each bolt. Typical, not this exact model.",
  "terms": {
   "bearing": "A ring of small balls or rollers that lets a part turn smoothly.",
   "swingarm": "The hinged rear arm that holds the back wheel and moves up and down.",
   "travel": "How far a wheel can move up and down on its suspension.",
   "pivot": "The bolt or bearing that a part swings on."
  }
 },
 "skidPlate": {
  "name": "Skid plate",
  "does": "It is a tough plate under the bike that protects the motor and frame from rocks and logs.",
  "whyChange": "People add one or upgrade it for rocky trails, or when the old one is cracked.",
  "checkFirst": [
   "Count the mounting holes and measure between them, center to center, in mm.",
   "Ask: \"Does this fit my year with the stock motor, and are the bolts included?\"",
   "Check that it leaves cooling gaps open and does not press on wires or hoses.",
   "Check that the kickstand, chain and suspension can still move freely."
  ],
  "tools": [
   "Hex keys",
   "Socket set",
   "Threadlocker"
  ],
  "level": "easy",
  "time": "About 20 to 40 min (our guess)",
  "insideNote": "One shaped plate of metal, plastic or carbon fiber, plus brackets and bolts. Typical, not this exact model.",
  "terms": {
   "ground clearance": "The space between the lowest part of the bike and the ground.",
   "hardware": "The bolts, nuts, washers and small brackets that hold a part on.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose."
  }
 },
 "pegs": {
  "name": "Foot pegs",
  "does": "They are the two small platforms you stand or rest your feet on.",
  "whyChange": "People fit wider pegs for more grip and comfort, or replace bent ones.",
  "checkFirst": [
   "Measure the pivot pin diameter and the width of the part that fits in the bracket, in mm.",
   "Ask: \"Do these fit my stock brackets, and are the pins and springs included?\"",
   "Left and right pegs are often different. Buy a pair marked for your bike.",
   "After fitting, fold each peg up. It must snap back down, and the pin must be locked in."
  ],
  "tools": [
   "Pliers",
   "Small hammer",
   "Punch",
   "Spring puller",
   "Grease"
  ],
  "level": "medium",
  "time": "About 30 min (our guess)",
  "insideNote": "A peg, a pivot pin, a return spring and a small cotter pin or clip. Typical, not this exact model.",
  "terms": {
   "pivot": "The bolt or bearing that a part swings on.",
   "cotter pin": "A small bent wire pin that stops another pin or nut from coming out."
  }
 },
 "kickstand": {
  "name": "Kickstand",
  "does": "It is the leg that holds the bike up when you park.",
  "whyChange": "People change it when it bends or sags, or when a taller or lower bike needs a new length.",
  "checkFirst": [
   "Measure from the pivot bolt center to the bottom of the foot, in mm.",
   "Measure the pivot bolt diameter, and note which side the stand is on.",
   "Ask: \"Does this fit my year at stock height, and is the spring included?\"",
   "It must stay up firmly when you ride. If your bike has a stand sensor, keep it connected."
  ],
  "tools": [
   "Socket set",
   "Hex keys",
   "Spring puller",
   "Safety glasses"
  ],
  "level": "medium",
  "time": "About 30 min (our guess)",
  "insideNote": "A leg, a pivot bolt, one or two return springs, and on some bikes a safety sensor. Typical, not this exact model.",
  "terms": {
   "pivot": "The bolt or bearing that a part swings on."
  }
 },
 "chainGuard": {
  "name": "Chain guard",
  "does": "It covers the chain so clothes, fingers and mud stay out.",
  "whyChange": "People change it when it cracks or rubs, or to match a new look.",
  "checkFirst": [
   "Count the mounting holes and measure between them, center to center, in mm.",
   "Ask: \"Does this clear my rear sprocket size?\" Tell them how many teeth yours has.",
   "Do not ride with no guard. A moving chain can pull in fingers, laces and pants.",
   "Turn the wheel by hand with the power off. The chain must not touch the guard."
  ],
  "tools": [
   "Hex keys",
   "Screwdriver",
   "Threadlocker"
  ],
  "level": "medium",
  "time": "About 20 min (our guess)",
  "insideNote": "One plastic or metal plate held by a few bolts. Typical, not this exact model.",
  "terms": {
   "sprocket": "A toothed wheel that the chain runs on.",
   "teeth": "The points around a sprocket. 11T means 11 teeth.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose.",
   "power off": "Bike switched off, charger unplugged, and the battery unplugged if your manual shows how."
  }
 },
 "axleBlocks": {
  "name": "Axle blocks and adjusters",
  "does": "They hold the rear axle in place and let you move the wheel back to tighten the chain.",
  "whyChange": "People change them when they are worn, bent or hard to line up.",
  "checkFirst": [
   "Measure the axle hole diameter in the block, in mm.",
   "Measure the slot in the swingarm: its height, and how far the block can slide.",
   "Ask: \"Do these fit my stock axle and swingarm, and are they sold as a pair?\"",
   "Both sides must be set the same, or the wheel will sit crooked."
  ],
  "tools": [
   "Large wrench or socket",
   "Torque wrench",
   "Ruler",
   "Bike stand"
  ],
  "level": "shop",
  "time": "About 30 to 60 min at a shop (our guess)",
  "insideNote": "Two metal blocks, adjuster bolts and lock nuts, one set on each side. Typical, not this exact model.",
  "terms": {
   "axle": "The strong rod through the middle of a wheel that holds it to the bike.",
   "slack": "How much the chain moves up and down by hand. Too tight or too loose is bad. Your manual gives the right amount.",
   "swingarm": "The hinged rear arm that holds the back wheel and moves up and down.",
   "torque": "How tight a bolt is, measured with a special wrench. Use the number from your bike's maker."
  }
 },
 "fasteners": {
  "name": "Bolts",
  "does": "They are the bolts and nuts that hold the bike together.",
  "whyChange": "People replace rusty or rounded bolts, or fit titanium ones to save weight and add color.",
  "checkFirst": [
   "Measure the thread width, the thread pitch and the length under the head, in mm.",
   "Ask: \"What strength grade are these, and exactly which holes are they for?\"",
   "Never use decorative bolts on brakes, axles, bars, forks or suspension.",
   "Replace one bolt at a time, so nothing comes loose or shifts."
  ],
  "tools": [
   "Hex keys",
   "Socket set",
   "Torque wrench",
   "Calipers",
   "Threadlocker"
  ],
  "level": "shop",
  "time": "About 1 to 2 hours for a full kit at a shop (our guess)",
  "insideNote": "Solid metal. Some have a dab of dried threadlocker or a locking nut. Typical, not this exact model.",
  "terms": {
   "thread pitch": "How far apart the grooves on a bolt are. M8 x 1.25 means 8 mm wide with 1.25 mm grooves.",
   "torque": "How tight a bolt is, measured with a special wrench. Use the number from your bike's maker.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose."
  }
 },
 "frameGuards": {
  "name": "Frame guards",
  "does": "They are covers on the sides of the frame that stop boot rub and scratches.",
  "whyChange": "People add them for grip and to keep the paint nice.",
  "checkFirst": [
   "Ask the seller: \"Does this fit my exact bike, year and version?\" Get the answer in writing.",
   "Ask how they attach: bolts, straps or sticky tape.",
   "Check that they do not cover cooling gaps, the charge port or the VIN.",
   "Clean and dry the frame first, so no grit gets trapped underneath."
  ],
  "tools": [
   "Hex keys",
   "Rubbing alcohol",
   "Clean cloth"
  ],
  "level": "easy",
  "time": "About 15 to 30 min (our guess)",
  "insideNote": "Two shaped plastic or rubber covers with straps, bolts or tape. Typical, not this exact model.",
  "terms": {
   "VIN": "The number stamped on the frame that identifies your bike.",
   "hardware": "The bolts, nuts, washers and small brackets that hold a part on."
  }
 },
 "swingarmGuard": {
  "name": "Swingarm guards",
  "does": "They are covers that protect the rear arm from rocks, boots and chain rub.",
  "whyChange": "People add them to stop deep scratches and dents.",
  "checkFirst": [
   "Ask the seller: \"Does this fit my exact bike, year and version?\" Get the answer in writing.",
   "Ask how they attach, and if they fit a stock or an aftermarket swingarm.",
   "Check that they clear the chain, tire, brake disc and brake hose.",
   "Push down on the seat a few times. Nothing should touch as the arm moves."
  ],
  "tools": [
   "Hex keys",
   "Clean cloth",
   "Threadlocker"
  ],
  "level": "easy",
  "time": "About 15 to 30 min (our guess)",
  "insideNote": "Two shaped plastic covers with bolts or straps. Typical, not this exact model.",
  "terms": {
   "swingarm": "The hinged rear arm that holds the back wheel and moves up and down.",
   "brake hose": "The tube that carries brake fluid from the lever to the caliper.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose."
  }
 },
 "footLock": {
  "name": "Foot lock",
  "does": "It is a bolt-on bracket with a peg that your foot can rest against for extra hold.",
  "whyChange": "People add one to help keep their balance and steady their foot.",
  "checkFirst": [
   "Ask: \"Which side is this for, which holes does it use, and are the screws included?\"",
   "Check that your boot slides out freely in every direction. You must be able to put a foot down.",
   "Check that it clears the chain, brake parts and kickstand.",
   "Check the screws again after your first ride."
  ],
  "tools": [
   "Hex keys",
   "Threadlocker"
  ],
  "level": "easy",
  "time": "About 5 min, says one seller",
  "insideNote": "A metal bracket, a small peg and mounting screws. Typical, not this exact model.",
  "terms": {
   "hardware": "The bolts, nuts, washers and small brackets that hold a part on.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose."
  }
 },
 "frontTire": {
  "name": "Front tire",
  "does": "It is the rubber that grips the ground and lets you steer.",
  "whyChange": "People change it when it is worn or cracked, or to swap between dirt and street riding.",
  "checkFirst": [
   "Copy the full size from the side of your front tire, such as 80/100-12. The last number must match your rim.",
   "Ask: \"Is this tube type, and what rim width does it need?\"",
   "Check for space at the sides and top. A bigger tire can rub the fork, swingarm or fender.",
   "Follow the arrow on the tire. It shows which way the wheel must roll."
  ],
  "tools": [
   "Tire levers",
   "Tire soap",
   "Pump and pressure gauge",
   "Axle wrench",
   "Torque wrench"
  ],
  "level": "shop",
  "time": "About 30 to 60 min at a shop (our guess)",
  "insideNote": "A rubber tread over fabric layers, with stiff wire edges and often a tube inside. Typical, not this exact model.",
  "terms": {
   "bead": "The stiff inner edge of a tire that locks onto the rim.",
   "knobby": "A tire with big rubber blocks for dirt.",
   "tube": "The rubber balloon inside some tires that holds the air.",
   "rim": "The metal hoop that the tire sits on.",
   "axle": "The strong rod through the middle of a wheel that holds it to the bike."
  }
 },
 "rearTire": {
  "name": "Rear tire",
  "does": "It is the rubber that puts the motor's power onto the ground.",
  "whyChange": "People change it when the tread is worn, or for more grip on dirt, sand or street.",
  "checkFirst": [
   "Copy the full size from the side of your rear tire, such as 80/100-12. The last number must match your rim.",
   "Ask: \"Is this tube type, and what rim width does it need?\"",
   "Check for space at the sides and top. A bigger tire can rub the fork, swingarm or fender.",
   "Follow the arrow on the tire. It shows which way the wheel must roll."
  ],
  "tools": [
   "Tire levers",
   "Tire soap",
   "Pump and pressure gauge",
   "Axle wrench",
   "Torque wrench"
  ],
  "level": "shop",
  "time": "About 45 to 90 min at a shop (our guess)",
  "insideNote": "A rubber tread over fabric layers, with stiff wire edges and often a tube inside. Typical, not this exact model.",
  "terms": {
   "bead": "The stiff inner edge of a tire that locks onto the rim.",
   "knobby": "A tire with big rubber blocks for dirt.",
   "tube": "The rubber balloon inside some tires that holds the air.",
   "rim": "The metal hoop that the tire sits on.",
   "axle": "The strong rod through the middle of a wheel that holds it to the bike."
  }
 },
 "frontRim": {
  "name": "Front rim",
  "does": "It is the metal hoop that holds the front tire.",
  "whyChange": "People change it when it is dented, or to fit a different wheel size such as supermoto.",
  "checkFirst": [
   "Read the size on the rim, such as 14 x 1.60. That is the diameter and width in inches.",
   "Count the spoke holes. They must match your hub.",
   "Ask: \"Is this the bare rim or a complete wheel?\" Many shops only sell complete wheels.",
   "A different size also needs a new tire, and must clear the fork, fender and brake."
  ],
  "tools": [
   "Spoke wrench",
   "Truing stand",
   "Tire levers",
   "Axle wrench",
   "Torque wrench"
  ],
  "level": "shop",
  "time": "About 2 to 3 hours at a shop (our guess)",
  "insideNote": "A hollow or folded metal hoop with spoke holes, and a rubber strip that protects the tube. Typical, not this exact model.",
  "terms": {
   "rim": "The metal hoop that the tire sits on.",
   "hub": "The middle of the wheel. The axle goes through it.",
   "truing": "Tightening spokes bit by bit so the wheel spins straight.",
   "supermoto": "A dirt bike with smaller, wider wheels and street tires.",
   "tube": "The rubber balloon inside some tires that holds the air."
  }
 },
 "rearRim": {
  "name": "Rear rim",
  "does": "It is the metal hoop that holds the rear tire.",
  "whyChange": "People change it when it is dented, or to fit a different wheel size such as supermoto.",
  "checkFirst": [
   "Read the size on the rim, such as 14 x 1.60. That is the diameter and width in inches.",
   "Count the spoke holes. They must match your hub.",
   "Ask: \"Is this the bare rim or a complete wheel?\" Many shops only sell complete wheels.",
   "A different size also needs a new tire, and changes the gearing and the speed on the screen."
  ],
  "tools": [
   "Spoke wrench",
   "Truing stand",
   "Tire levers",
   "Axle wrench",
   "Torque wrench"
  ],
  "level": "shop",
  "time": "About 2 to 3 hours at a shop (our guess)",
  "insideNote": "A hollow or folded metal hoop with spoke holes, and a rubber strip that protects the tube. Typical, not this exact model.",
  "terms": {
   "rim": "The metal hoop that the tire sits on.",
   "hub": "The middle of the wheel. The axle goes through it.",
   "truing": "Tightening spokes bit by bit so the wheel spins straight.",
   "supermoto": "A dirt bike with smaller, wider wheels and street tires.",
   "tube": "The rubber balloon inside some tires that holds the air."
  }
 },
 "frontSpokes": {
  "name": "Front spokes",
  "does": "They are the thin rods that hold the front rim in the center and keep it straight.",
  "whyChange": "People replace broken or rusty spokes, or change their color.",
  "checkFirst": [
   "Do the front wheel's spokes feel loose, bent or broken? Do not ride until a shop has checked it.",
   "Measure one removed spoke from the inside of the bend to the tip, in mm. Measure its thickness too.",
   "Ask: \"Are these for my exact hub and rim, and are the nipples included?\"",
   "Inner and outer spokes can be different lengths. Measure one of each."
  ],
  "tools": [
   "Spoke wrench",
   "Truing stand",
   "Calipers or ruler"
  ],
  "level": "shop",
  "time": "About 1 to 3 hours at a shop (our guess)",
  "insideNote": "Thin steel rods, each with a small threaded nut called a nipple. Some wheels are one solid piece instead. Typical, not this exact model.",
  "terms": {
   "rim": "The metal hoop that the tire sits on.",
   "hub": "The middle of the wheel. The axle goes through it.",
   "truing": "Tightening spokes bit by bit so the wheel spins straight."
  }
 },
 "rearSpokes": {
  "name": "Rear spokes",
  "does": "They are the thin rods that hold the rear rim in the center and carry the motor's pull.",
  "whyChange": "People replace broken or rusty spokes, or change their color.",
  "checkFirst": [
   "Do the rear wheel's spokes feel loose, bent or broken? Do not ride until a shop has checked it.",
   "Measure one removed spoke from the inside of the bend to the tip, in mm. Measure its thickness too.",
   "Ask: \"Are these for my exact hub and rim, and are the nipples included?\"",
   "Left, right, inner and outer spokes can be different lengths. Measure one of each."
  ],
  "tools": [
   "Spoke wrench",
   "Truing stand",
   "Calipers or ruler"
  ],
  "level": "shop",
  "time": "About 1 to 3 hours at a shop (our guess)",
  "insideNote": "Thin steel rods, each with a small threaded nut called a nipple. Some wheels are one solid piece instead. Typical, not this exact model.",
  "terms": {
   "rim": "The metal hoop that the tire sits on.",
   "hub": "The middle of the wheel. The axle goes through it.",
   "truing": "Tightening spokes bit by bit so the wheel spins straight."
  }
 },
 "frontHub": {
  "name": "Front hub",
  "does": "It is the center of the front wheel, and it spins on bearings around the axle.",
  "whyChange": "People change it when bearings wear out or the hub cracks, or to build a new wheel.",
  "checkFirst": [
   "Measure the axle diameter, and the full hub width between the fork legs with its spacers, in mm.",
   "Count the spoke holes. Then count the brake disc bolts and measure their bolt circle.",
   "Ask: \"Are the bearings, seals and spacers included?\"",
   "If the wheel rocks side to side or feels rough when it turns, have a shop check the bearings."
  ],
  "tools": [
   "Axle wrench",
   "Bearing puller",
   "Torque wrench",
   "Spoke wrench",
   "Truing stand"
  ],
  "level": "shop",
  "time": "About 1 to 3 hours at a shop (our guess)",
  "insideNote": "A metal shell with two bearings, a spacer tube between them, and dust seals. Typical, not this exact model.",
  "terms": {
   "hub": "The middle of the wheel. The axle goes through it.",
   "bearing": "A ring of small balls or rollers that lets a part turn smoothly.",
   "spacer": "A short tube that keeps the wheel centered on its axle.",
   "bolt circle": "The width of the circle that runs through the center of all the bolts. Also called BCD.",
   "axle": "The strong rod through the middle of a wheel that holds it to the bike."
  }
 },
 "rearHub": {
  "name": "Rear hub",
  "does": "It is the center of the rear wheel, and it holds the brake disc and rear sprocket.",
  "whyChange": "People change it when bearings wear out or the hub cracks, or to build a new wheel.",
  "checkFirst": [
   "Measure the axle diameter, and the full hub width inside the swingarm with its spacers, in mm.",
   "Count the disc bolts and the sprocket bolts. Measure the bolt circle for each.",
   "Ask: \"Are the bearings, seals and spacers included?\"",
   "On some bikes the motor is inside this hub. Then volts and plugs must match too."
  ],
  "tools": [
   "Axle wrench",
   "Bearing puller",
   "Torque wrench",
   "Spoke wrench",
   "Truing stand"
  ],
  "level": "shop",
  "time": "About 1 to 3 hours at a shop (our guess)",
  "insideNote": "A metal shell with bearings, a spacer tube and seals. On hub-motor bikes, magnets and copper coils. Typical, not this exact model.",
  "terms": {
   "hub": "The middle of the wheel. The axle goes through it.",
   "bearing": "A ring of small balls or rollers that lets a part turn smoothly.",
   "spacer": "A short tube that keeps the wheel centered on its axle.",
   "bolt circle": "The width of the circle that runs through the center of all the bolts. Also called BCD.",
   "volts": "Electrical push, written V. The battery, controller, motor and charger must all match."
  }
 },
 "frontAxle": {
  "name": "Front axle",
  "does": "It is the strong rod that holds the front wheel in the fork.",
  "whyChange": "People replace a bent, rusty or damaged one, or fit a lighter one.",
  "checkFirst": [
   "Tighten it to the maker's number with a torque wrench, and check it again after the first ride.",
   "Measure the diameter and the length under the head, in mm. Measure the threads too.",
   "Take a photo of every front axle spacer before you remove it. The order and side matter.",
   "Ask: \"What metal is this, is it load rated, and is the nut included?\"",
   "Never use a plain hardware store rod or bolt as an axle."
  ],
  "tools": [
   "Large socket or hex key",
   "Torque wrench",
   "Bike stand",
   "Grease"
  ],
  "level": "shop",
  "time": "About 30 to 60 min at a shop (our guess)",
  "insideNote": "A solid or hollow metal rod, with spacers and a nut or pinch bolts to lock it. Typical, not this exact model.",
  "terms": {
   "axle": "The strong rod through the middle of a wheel that holds it to the bike.",
   "spacer": "A short tube that keeps the wheel centered on its axle.",
   "thread pitch": "How far apart the grooves on a bolt are. M8 x 1.25 means 8 mm wide with 1.25 mm grooves.",
   "torque": "How tight a bolt is, measured with a special wrench. Use the number from your bike's maker."
  }
 },
 "rearAxle": {
  "name": "Rear axle",
  "does": "It is the strong rod that holds the rear wheel in the swingarm.",
  "whyChange": "People replace a bent, rusty or damaged one, or fit a lighter one.",
  "checkFirst": [
   "Tighten it to the maker's number with a torque wrench, and check it again after the first ride.",
   "Measure the diameter and the length under the head, in mm. Measure the threads too.",
   "Take a photo of every rear axle spacer before you remove it. The order and side matter.",
   "Ask: \"What metal is this, is it load rated, and is the nut included?\"",
   "Never use a plain hardware store rod or bolt as an axle."
  ],
  "tools": [
   "Large sockets",
   "Torque wrench",
   "Bike stand",
   "Grease"
  ],
  "level": "shop",
  "time": "About 30 to 60 min at a shop (our guess)",
  "insideNote": "A solid or hollow metal rod, with spacers, adjuster blocks and a large nut. Typical, not this exact model.",
  "terms": {
   "axle": "The strong rod through the middle of a wheel that holds it to the bike.",
   "spacer": "A short tube that keeps the wheel centered on its axle.",
   "swingarm": "The hinged rear arm that holds the back wheel and moves up and down.",
   "thread pitch": "How far apart the grooves on a bolt are. M8 x 1.25 means 8 mm wide with 1.25 mm grooves.",
   "torque": "How tight a bolt is, measured with a special wrench. Use the number from your bike's maker."
  }
 },
 "frontDisc": {
  "name": "Front brake disc",
  "does": "It is the metal disc that the front brake pads squeeze to stop the wheel.",
  "whyChange": "People change it when it is worn thin, bent or scored, or to fit a bigger one.",
  "checkFirst": [
   "A different size needs a caliper adapter made for it. Keep oil and grease off the disc and pads.",
   "Measure the outside diameter, the center hole and the thickness, in mm.",
   "Count the bolts and measure the bolt circle.",
   "Look for the thinnest allowed size marked on the disc, such as MIN TH. Below it, replace the disc.",
   "Ask: \"Does this fit my hub and caliper?\" Put new pads on with a new disc."
  ],
  "tools": [
   "Hex or Torx keys",
   "Torque wrench",
   "Calipers or micrometer",
   "Brake cleaner",
   "Threadlocker"
  ],
  "level": "shop",
  "time": "About 45 to 90 min at a shop (our guess)",
  "insideNote": "One steel ring with holes or slots. Some have a separate center held by small buttons. Typical, not this exact model.",
  "terms": {
   "rotor": "Another name for the brake disc.",
   "caliper": "The part that squeezes the pads onto the brake disc.",
   "pads": "The blocks that rub on the disc to slow the bike. They wear out.",
   "bolt circle": "The width of the circle that runs through the center of all the bolts. Also called BCD.",
   "wear limit": "The thinnest a part may get before it must be replaced."
  }
 },
 "rearDisc": {
  "name": "Rear brake disc",
  "does": "It is the metal disc that the rear brake pads squeeze to stop the wheel.",
  "whyChange": "People change it when it is worn thin, bent or scored.",
  "checkFirst": [
   "A different size needs a caliper adapter made for it. Keep oil and grease off the disc and pads.",
   "Measure the outside diameter, the center hole and the thickness, in mm.",
   "Count the bolts and measure the bolt circle.",
   "Look for the thinnest allowed size marked on the disc, such as MIN TH. Below it, replace the disc.",
   "Ask: \"Does this fit my hub and caliper?\" Put new pads on with a new disc."
  ],
  "tools": [
   "Hex or Torx keys",
   "Torque wrench",
   "Calipers or micrometer",
   "Brake cleaner",
   "Threadlocker"
  ],
  "level": "shop",
  "time": "About 45 to 90 min at a shop (our guess)",
  "insideNote": "One steel ring with holes or slots. Some have a separate center held by small buttons. Typical, not this exact model.",
  "terms": {
   "rotor": "Another name for the brake disc.",
   "caliper": "The part that squeezes the pads onto the brake disc.",
   "pads": "The blocks that rub on the disc to slow the bike. They wear out.",
   "bolt circle": "The width of the circle that runs through the center of all the bolts. Also called BCD.",
   "wear limit": "The thinnest a part may get before it must be replaced."
  }
 },
 "frontCaliper": {
  "name": "Front brake caliper",
  "does": "It squeezes the brake pads onto the front disc when you pull the front brake lever.",
  "whyChange": "People change it when it leaks or sticks, or for stronger brakes.",
  "checkFirst": [
   "If the lever feels soft or pulls to the grip, don't ride. Test the brakes slowly first.",
   "Measure between the two caliper mounting bolts, center to center, in mm.",
   "Measure your disc's diameter and thickness. The caliper must be made for both.",
   "Read the fluid type on the brake or in the manual: DOT 4 or mineral oil. Never mix them.",
   "Ask: \"Does it come with the hose, pads and lever, already bled?\""
  ],
  "tools": [
   "Hex keys",
   "Torque wrench",
   "Bleed kit",
   "Correct brake fluid",
   "Brake cleaner"
  ],
  "level": "shop",
  "time": "About 1 to 2 hours at a shop (our guess)",
  "insideNote": "A metal body, small pistons, rubber seals, two pads, a pin and a bleed screw. Typical, not this exact model.",
  "terms": {
   "caliper": "The part that squeezes the pads onto the brake disc.",
   "pads": "The blocks that rub on the disc to slow the bike. They wear out.",
   "rotor": "Another name for the brake disc.",
   "bleeding": "Pushing air bubbles out of the brake fluid. Air makes the lever feel soft.",
   "DOT 4": "A type of brake fluid. Never mix it with mineral oil.",
   "mineral oil": "A type of brake fluid used in some brakes. Never mix it with DOT fluid."
  }
 },
 "rearCaliper": {
  "name": "Rear brake caliper",
  "does": "It squeezes the brake pads onto the rear disc when you use the rear brake.",
  "whyChange": "People change it when it leaks or sticks, or for stronger brakes.",
  "checkFirst": [
   "If the lever feels soft or pulls to the grip, don't ride. Test the brakes slowly first.",
   "Measure between the two caliper mounting bolts, center to center, in mm.",
   "Measure your disc's diameter and thickness. The caliper must be made for both.",
   "Read the fluid type on the brake or in the manual: DOT 4 or mineral oil. Never mix them.",
   "Ask: \"Does it come with the hose, pads and lever, already bled?\""
  ],
  "tools": [
   "Hex keys",
   "Torque wrench",
   "Bleed kit",
   "Correct brake fluid",
   "Brake cleaner"
  ],
  "level": "shop",
  "time": "About 1 to 2 hours at a shop (our guess)",
  "insideNote": "A metal body, small pistons, rubber seals, two pads, a pin and a bleed screw. Typical, not this exact model.",
  "terms": {
   "caliper": "The part that squeezes the pads onto the brake disc.",
   "pads": "The blocks that rub on the disc to slow the bike. They wear out.",
   "rotor": "Another name for the brake disc.",
   "bleeding": "Pushing air bubbles out of the brake fluid. Air makes the lever feel soft.",
   "DOT 4": "A type of brake fluid. Never mix it with mineral oil.",
   "mineral oil": "A type of brake fluid used in some brakes. Never mix it with DOT fluid."
  }
 },
 "brakeHoses": {
  "name": "Brake hoses",
  "does": "They carry brake fluid from the levers to the brakes.",
  "whyChange": "People change them when they crack or leak, or when taller bars need longer ones.",
  "checkFirst": [
   "If the lever feels soft or pulls to the grip, don't ride. Test the brakes slowly first.",
   "Measure the length from end to end along the hose, in mm, with the bars straight.",
   "Take a photo of both ends. They may be banjo or screw-in fittings, and they must match.",
   "Ask: \"Is this for DOT 4 or mineral oil, and is it already filled?\"",
   "Turn the bars to both sides and move the suspension. The hose must never pull or rub."
  ],
  "tools": [
   "Wrenches",
   "Hose cutter",
   "Bleed kit",
   "Correct brake fluid",
   "Brake cleaner"
  ],
  "level": "shop",
  "time": "About 1 to 2 hours at a shop (our guess)",
  "insideNote": "An inner tube that holds the fluid, a strong woven layer, and a tough outer skin. Typical, not this exact model.",
  "terms": {
   "brake hose": "The tube that carries brake fluid from the lever to the caliper.",
   "banjo fitting": "A round hose end with a hollow bolt through it. Common on brake hoses.",
   "bleeding": "Pushing air bubbles out of the brake fluid. Air makes the lever feel soft.",
   "DOT 4": "A type of brake fluid. Never mix it with mineral oil.",
   "mineral oil": "A type of brake fluid used in some brakes. Never mix it with DOT fluid."
  }
 },
 "rearSprocket": {
  "name": "Rear sprocket",
  "does": "It is the big toothed ring on the back wheel that the chain pulls.",
  "whyChange": "More teeth give stronger pull and less top speed. Fewer teeth do the opposite. Worn ones get hooked.",
  "checkFirst": [
   "Count your teeth, and read the chain size on the chain, such as 420, 428 or 520.",
   "Count the bolts. Measure the bolt circle and the center hole, in mm.",
   "Ask: \"Does this fit my rear hub, and do I need a longer or shorter chain?\"",
   "Check that a bigger one clears the swingarm and chain guard."
  ],
  "tools": [
   "Axle wrench",
   "Hex keys or sockets",
   "Torque wrench",
   "Chain tool",
   "Threadlocker"
  ],
  "level": "shop",
  "time": "About 1 to 2 hours at a shop (our guess)",
  "insideNote": "One toothed metal ring with bolt holes. Nothing inside to open. Typical, not this exact model.",
  "terms": {
   "sprocket": "A toothed wheel that the chain runs on.",
   "teeth": "The points around a sprocket. 11T means 11 teeth.",
   "ratio": "Rear sprocket teeth divided by front sprocket teeth. A bigger number means more pull and less top speed.",
   "bolt circle": "The width of the circle that runs through the center of all the bolts. Also called BCD.",
   "center hole": "The big hole in the middle of a disc or sprocket. It must sit snugly on the hub."
  }
 },
 "driveSprocket": {
  "name": "Front sprocket",
  "does": "It is the small toothed wheel by the motor that pulls the chain.",
  "whyChange": "Fewer teeth give stronger pull and less top speed. More teeth do the opposite. Worn ones get sharp.",
  "checkFirst": [
   "Count your teeth, and read the chain size on the chain, such as 420, 428 or 520.",
   "Measure the shaft and center hole in mm, and count the splines or bolt holes.",
   "Ask: \"Does this fit my motor shaft, year and version?\"",
   "Check that a bigger one clears the cover, and that your chain is still long enough."
  ],
  "tools": [
   "Socket set",
   "Circlip pliers",
   "Torque wrench",
   "Chain tool"
  ],
  "level": "shop",
  "time": "About 30 to 90 min at a shop (our guess)",
  "insideNote": "One small toothed metal wheel, held on by a nut, bolts or a snap ring. Typical, not this exact model.",
  "terms": {
   "sprocket": "A toothed wheel that the chain runs on.",
   "teeth": "The points around a sprocket. 11T means 11 teeth.",
   "ratio": "Rear sprocket teeth divided by front sprocket teeth. A bigger number means more pull and less top speed.",
   "spline": "Small grooves on a shaft that lock a sprocket so it can't slip.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose."
  }
 },
 "chain": {
  "name": "Chain",
  "does": "It carries the motor's pull to the back wheel.",
  "whyChange": "People change it when it is stretched, rusty or stiff, or when new sprockets need another length.",
  "checkFirst": [
   "Read the size on the side plates, such as 420, 428 or 520. It must match both sprockets.",
   "Count every link, with the joining link included.",
   "Ask: \"Is a joining link included, and is it a clip or a rivet type?\"",
   "Look at the sprockets too. A new chain on worn sprockets wears out fast."
  ],
  "tools": [
   "Chain breaker",
   "Pliers",
   "Axle wrench",
   "Torque wrench",
   "Chain lube",
   "Ruler"
  ],
  "level": "shop",
  "time": "About 30 to 60 min at a shop (our guess)",
  "insideNote": "Steel plates, pins and rollers. Some have small rubber rings that keep grease inside. Typical, not this exact model.",
  "terms": {
   "pitch": "The distance from one chain pin to the next. The chain and both sprockets must share it.",
   "slack": "How much the chain moves up and down by hand. Too tight or too loose is bad. Your manual gives the right amount.",
   "master link": "The link that opens so the chain can be joined. Its closed clip end points the way the chain travels.",
   "sprocket": "A toothed wheel that the chain runs on."
  }
 },
 "chainGuide": {
  "name": "Chain guide",
  "does": "It keeps the chain lined up with the rear sprocket so it does not come off.",
  "whyChange": "People change it when it is worn through or bent, or for a tougher one.",
  "checkFirst": [
   "Measure between the mounting holes, center to center, in mm.",
   "Ask: \"Which chain size and what rear sprocket size does this fit?\"",
   "Check your chain size: 420, 428 or 520. The slot must be wide enough.",
   "With the power off, turn the wheel by hand. The chain must run freely with no jerks."
  ],
  "tools": [
   "Hex keys",
   "Socket set",
   "Threadlocker"
  ],
  "level": "medium",
  "time": "About 30 min (our guess)",
  "insideNote": "A bracket with plastic blocks or a small roller on a bearing. Typical, not this exact model.",
  "terms": {
   "sprocket": "A toothed wheel that the chain runs on.",
   "slack": "How much the chain moves up and down by hand. Too tight or too loose is bad. Your manual gives the right amount.",
   "teeth": "The points around a sprocket. 11T means 11 teeth.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose.",
   "power off": "Bike switched off, charger unplugged, and the battery unplugged if your manual shows how."
  }
 },
 "frontDiscGuard": {
  "name": "Front brake disc guard",
  "does": "It is a shield that protects the front brake disc from rocks and ruts.",
  "whyChange": "People add one because a bent disc can rub or weaken the brake.",
  "checkFirst": [
   "Ask the seller: \"Does this fit my exact bike, year and version?\" Get the answer in writing.",
   "Ask what it bolts to: the fork, the swingarm, the caliper mount or the axle.",
   "Ask: \"Does it fit my stock disc size?\" Measure your disc across, in mm.",
   "Spin the front wheel by hand. The guard must not touch the disc, caliper, hose or spokes."
  ],
  "tools": [
   "Hex keys",
   "Socket set",
   "Torque wrench",
   "Threadlocker"
  ],
  "level": "shop",
  "time": "About 30 min at a shop (our guess)",
  "insideNote": "A metal or plastic shield and a mounting bracket. Typical, not this exact model.",
  "terms": {
   "rotor": "Another name for the brake disc.",
   "caliper": "The part that squeezes the pads onto the brake disc.",
   "axle": "The strong rod through the middle of a wheel that holds it to the bike.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose."
  }
 },
 "rearDiscGuard": {
  "name": "Rear brake disc guard",
  "does": "It is a shield that protects the rear brake disc from rocks and logs.",
  "whyChange": "People add one, or replace a bent one, because a bent disc can rub or weaken the brake.",
  "checkFirst": [
   "Ask the seller: \"Does this fit my exact bike, year and version?\" Get the answer in writing.",
   "Ask what it bolts to: the fork, the swingarm, the caliper mount or the axle.",
   "Ask: \"Does it fit my stock disc size?\" Measure your disc across, in mm.",
   "Spin the rear wheel by hand. The guard must not touch the disc, caliper, hose or spokes."
  ],
  "tools": [
   "Hex keys",
   "Socket set",
   "Torque wrench",
   "Threadlocker"
  ],
  "level": "shop",
  "time": "About 30 min at a shop (our guess)",
  "insideNote": "A metal or plastic fin and a mounting bracket. Typical, not this exact model.",
  "terms": {
   "rotor": "Another name for the brake disc.",
   "caliper": "The part that squeezes the pads onto the brake disc.",
   "axle": "The strong rod through the middle of a wheel that holds it to the bike.",
   "swingarm": "The hinged rear arm that holds the back wheel and moves up and down.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose."
  }
 },
 "derailleur": {
  "name": "Rear derailleur",
  "does": "It moves the chain from one rear gear to another when you shift.",
  "whyChange": "People change it when it is bent, worn or shifts badly.",
  "checkFirst": [
   "Count the rear gears. The derailleur and shifter must both match that number.",
   "Count the teeth on your biggest rear gear. The derailleur must be able to reach it.",
   "Ask: \"Does this work with my shifter brand and number of speeds?\"",
   "Check that the hanger is straight. A bent one can push the derailleur into the spokes."
  ],
  "tools": [
   "Hex keys",
   "Screwdriver",
   "Cable cutters",
   "Chain tool"
  ],
  "level": "medium",
  "time": "About 45 to 60 min (our guess)",
  "insideNote": "A spring-loaded arm with two small wheels, two stop screws and a cable clamp. Typical, not this exact model.",
  "terms": {
   "derailleur hanger": "The small tab on the frame that holds the derailleur. It bends easily.",
   "cassette": "The stack of toothed rings on the back wheel.",
   "teeth": "The points around a sprocket. 11T means 11 teeth."
  }
 },
 "cranks": {
  "name": "Cranks",
  "does": "They are the two arms that join the pedals to the bike.",
  "whyChange": "People change them when they are bent or loose, or for a different length.",
  "checkFirst": [
   "Read the length on the back of the arm, such as 170 mm.",
   "Look at the middle hole. Is it square or round with grooves? The new one must match.",
   "Ask: \"Does this fit my bottom bracket, and is the front gear included?\"",
   "Check that the arms clear the frame when they turn."
  ],
  "tools": [
   "Crank puller",
   "Hex keys",
   "Torque wrench",
   "Pedal wrench",
   "Grease"
  ],
  "level": "shop",
  "time": "About 30 to 60 min at a shop (our guess)",
  "insideNote": "Two solid arms and a toothed ring, joined by a shaft that turns in bearings. Typical, not this exact model.",
  "terms": {
   "chainring": "The big toothed ring by the pedals.",
   "bearing": "A ring of small balls or rollers that lets a part turn smoothly.",
   "torque": "How tight a bolt is, measured with a special wrench. Use the number from your bike's maker."
  }
 },
 "pedals": {
  "name": "Pedals",
  "does": "They are what your feet push on to turn the cranks.",
  "whyChange": "People change them for more grip, or when they are bent or wobbly.",
  "checkFirst": [
   "Check the thread size: 9/16 inch or 1/2 inch. It must match your cranks.",
   "Look for the L and R marks. The left pedal goes on the left side only.",
   "The left pedal threads backward: turn it counterclockwise to tighten.",
   "Start the threads by hand. If a pedal feels stuck, stop, or you can ruin the crank."
  ],
  "tools": [
   "Pedal wrench or hex key",
   "Grease"
  ],
  "level": "medium",
  "time": "About 15 min (our guess)",
  "insideNote": "A shaft, small bearings or sleeves, and a flat body with grip pins. Typical, not this exact model.",
  "terms": {
   "bearing": "A ring of small balls or rollers that lets a part turn smoothly.",
   "thread pitch": "How far apart the grooves on a bolt are. M8 x 1.25 means 8 mm wide with 1.25 mm grooves."
  }
 },
 "fork": {
  "name": "Fork",
  "does": "It holds the front wheel, and its two legs slide to soak up bumps.",
  "whyChange": "People change it when it leaks or is bent, or for smoother and stronger suspension.",
  "checkFirst": [
   "Measure the tube diameter where the top clamp and the bottom clamp hold it, in mm.",
   "Measure the leg length, the axle hole diameter and the space between the legs, in mm.",
   "Ask: \"Will my stock clamps, wheel, axle and front brake fit this fork?\"",
   "Check the brake mount: measure between its two bolt holes, center to center."
  ],
  "tools": [
   "Torque wrench",
   "Socket set",
   "Hex keys",
   "Bike lift",
   "Fork oil and seal tools"
  ],
  "level": "shop",
  "time": "About 2 to 4 hours at a shop (our guess)",
  "insideNote": "Two sliding tubes, a spring or air chamber, damping parts, oil, bushings and seals. Typical, not this exact model.",
  "terms": {
   "travel": "How far a wheel can move up and down on its suspension.",
   "stanchion": "The smooth, shiny fork tube that slides. A scratch on it can cause oil leaks.",
   "triple clamps": "The two plates that hold the fork legs to the bike.",
   "rebound": "How fast the suspension springs back out after a bump.",
   "compression": "How firmly the suspension resists being pushed in."
  }
 },
 "tripleClamps": {
  "name": "Triple clamps",
  "does": "They are the two plates that hold the fork legs and handlebar to the bike.",
  "whyChange": "People change them after a crash, to fit a different fork, or for a stiffer front end.",
  "checkFirst": [
   "Measure the fork holes in the top and bottom plate, in mm. They are often different.",
   "Measure the fork spacing center to center, and the steering stem's diameter and length.",
   "Ask: \"What fork size and offset are these for, and is the stem included?\"",
   "Turn the bars fully both ways. The fork must not hit the frame or body panels."
  ],
  "tools": [
   "Torque wrench",
   "Socket set",
   "Steering nut wrench",
   "Bike lift",
   "Grease"
  ],
  "level": "shop",
  "time": "About 2 to 4 hours at a shop (our guess)",
  "insideNote": "Two metal plates, a steering stem, pinch bolts and the steering bearings. Typical, not this exact model.",
  "terms": {
   "triple clamps": "The two plates that hold the fork legs to the bike.",
   "stem": "The tube that goes through the front of the frame and lets the bars turn.",
   "offset": "How far one center line sits from another. On fork clamps, it is the stem to the fork legs.",
   "headset": "The bearings that let the front end turn left and right.",
   "full lock": "The bars turned all the way to one side."
  }
 },
 "handlebar": {
  "name": "Handlebar",
  "does": "It is the bar you hold to steer, with the levers and throttle on it.",
  "whyChange": "People change it when it is bent, or for a taller or stronger one.",
  "checkFirst": [
   "Measure the clamp diameter: 22 mm (7/8 in), 28.6 mm (1-1/8 in) or 31.8 mm are common.",
   "Measure the width, rise and sweep of your old bar.",
   "Ask: \"What is the clamp size in mm, and are the bar ends 22 mm for my grips?\"",
   "Taller or wider bars can pull wires and hoses tight. Turn the bars both ways to check."
  ],
  "tools": [
   "Hex keys",
   "Torque wrench",
   "Tape measure",
   "Grip cleaner"
  ],
  "level": "shop",
  "time": "About 1 hour at a shop (our guess)",
  "insideNote": "One hollow metal tube. Some have a crossbar or a foam pad. Typical, not this exact model.",
  "terms": {
   "clamp diameter": "How thick the bar is in the middle, where it is bolted down.",
   "rise": "How much higher the bar ends are than the middle.",
   "sweep": "How far the bar ends bend back toward you.",
   "full lock": "The bars turned all the way to one side.",
   "torque": "How tight a bolt is, measured with a special wrench. Use the number from your bike's maker."
  }
 },
 "risers": {
  "name": "Bar risers",
  "does": "They are the mounts that hold the handlebar and set how high it sits.",
  "whyChange": "People fit taller ones so standing up feels more comfortable.",
  "checkFirst": [
   "Measure the bar where it is clamped, in mm. 22, 28.6 and 31.8 mm need different mounts.",
   "Measure between the mounting bolts, center to center, and the bolt size.",
   "Ask: \"How much height does this add, and are longer bolts included?\"",
   "Check that brake hoses and wires still reach with the bars turned fully both ways."
  ],
  "tools": [
   "Hex keys",
   "Torque wrench",
   "Calipers"
  ],
  "level": "shop",
  "time": "About 30 to 60 min at a shop (our guess)",
  "insideNote": "Two lower blocks, two caps and strong bolts. Some use one wide piece. Typical, not this exact model.",
  "terms": {
   "clamp diameter": "How thick the bar is in the middle, where it is bolted down.",
   "full lock": "The bars turned all the way to one side.",
   "brake hose": "The tube that carries brake fluid from the lever to the caliper.",
   "torque": "How tight a bolt is, measured with a special wrench. Use the number from your bike's maker."
  }
 },
 "grips": {
  "name": "Grips",
  "does": "They are the rubber sleeves your hands hold.",
  "whyChange": "People change them when they are worn or slip, or for a softer feel or new color.",
  "checkFirst": [
   "Ask: \"Do these fit my throttle?\" The throttle side is usually wider inside than the left side.",
   "Measure the bar end. 22 mm (7/8 in) is common. Measure the old grip's length too.",
   "Choose glue-on or lock-on. Tell the seller which throttle you have.",
   "After fitting, twist and let go. The throttle must snap shut, and the grips must not slip."
  ],
  "tools": [
   "3 mm hex key for lock-on",
   "Grip glue for glue-on",
   "Rubbing alcohol",
   "Sharp blade"
  ],
  "level": "medium",
  "time": "About 30 to 45 min, plus drying time for glue (our guess)",
  "insideNote": "A rubber sleeve. Lock-on ones also have a hard plastic core and a clamp ring. Typical, not this exact model.",
  "terms": {
   "lock-on": "A grip held by a small clamp bolt instead of glue.",
   "waffle": "A raised square pattern on a grip for extra hold.",
   "clamp diameter": "How thick the bar is in the middle, where it is bolted down."
  }
 },
 "leverL": {
  "name": "Left lever",
  "does": "On most of these bikes, it works the rear brake. Test yours before you ride.",
  "whyChange": "People change it when it is bent or snapped, or to fit a folding or shorter one.",
  "checkFirst": [
   "Is it the lever blade only, or the whole brake with its pump and hose? Compare photos.",
   "Measure the left lever's pivot hole and its thickness at the pivot, in mm.",
   "Ask: \"Does this fit my brake brand, year and side?\" Some shops sell one lever, some a pair.",
   "The lever must swing back by itself, and must not touch the grip when pulled hard.",
   "If your old lever has a small wire, it may cut the motor or run the brake light. The new one needs it too."
  ],
  "tools": [
   "Hex keys",
   "Small wrench",
   "Screwdriver",
   "Grease"
  ],
  "level": "shop",
  "time": "About 20 to 40 min at a shop (our guess)",
  "insideNote": "A lever blade, a pivot bolt, a return spring and a push pin that presses the brake pump. Typical, not this exact model.",
  "terms": {
   "master cylinder": "The small pump at the lever that pushes brake fluid down the hose.",
   "pivot": "The bolt or bearing that a part swings on.",
   "free play": "The small movement before a lever or throttle starts to work.",
   "bleeding": "Pushing air bubbles out of the brake fluid. Air makes the lever feel soft."
  }
 },
 "leverR": {
  "name": "Right lever",
  "does": "On most of these bikes, it works the front brake. Test yours before you ride.",
  "whyChange": "People change it when it is bent or snapped, or to fit a folding or shorter one.",
  "checkFirst": [
   "Is it the lever blade only, or the whole brake with its pump and hose? Compare photos.",
   "Measure the right lever's pivot hole and its thickness at the pivot, in mm.",
   "Ask: \"Does this fit my brake brand, year and side?\" Some shops sell one lever, some a pair.",
   "The lever must swing back by itself, and must not touch the grip when pulled hard.",
   "If your old lever has a small wire, it may cut the motor or run the brake light. The new one needs it too."
  ],
  "tools": [
   "Hex keys",
   "Small wrench",
   "Screwdriver",
   "Grease"
  ],
  "level": "shop",
  "time": "About 20 to 40 min at a shop (our guess)",
  "insideNote": "A lever blade, a pivot bolt, a return spring and a push pin that presses the brake pump. Typical, not this exact model.",
  "terms": {
   "master cylinder": "The small pump at the lever that pushes brake fluid down the hose.",
   "pivot": "The bolt or bearing that a part swings on.",
   "free play": "The small movement before a lever or throttle starts to work.",
   "bleeding": "Pushing air bubbles out of the brake fluid. Air makes the lever feel soft."
  }
 },
 "throttle": {
  "name": "Throttle",
  "does": "It tells the controller how much power to send to the motor.",
  "whyChange": "People change it when it sticks or fails, or for a smoother feel.",
  "checkFirst": [
   "Compare photos of every plug. Ask: \"Are the connector and the pin order the same as stock?\"",
   "Ask: \"Does this work with my controller?\" A wrong signal can make the bike take off by itself.",
   "Measure the bar end. 22 mm (7/8 in) is common.",
   "Test with the back wheel off the ground. It must snap shut every time you let go."
  ],
  "tools": [
   "Hex keys",
   "Screwdriver",
   "Stand that lifts the back wheel"
  ],
  "level": "shop",
  "time": "About 30 to 60 min at a shop (our guess)",
  "insideNote": "A turning sleeve, a return spring, a magnet and a sensor with thin wires. Typical, not this exact model.",
  "terms": {
   "hall sensor": "A small sensor that tells the bike how far the motor or throttle has turned.",
   "controller": "The box that feeds battery power to the motor when you twist the throttle.",
   "connector": "The plug on the end of a wire. The shape and the pin order must both match.",
   "free play": "The small movement before a lever or throttle starts to work."
  }
 },
 "display": {
  "name": "Display",
  "does": "It is the screen that shows speed, battery level and ride mode.",
  "whyChange": "People change it when it is cracked or foggy, or for a clearer screen.",
  "checkFirst": [
   "Before you touch a plug, switch the bike off, take out the charger and unplug the battery if your manual shows how.",
   "Compare photos of every plug. Ask: \"Are the connector and the pin order the same as stock?\"",
   "Match the volts printed on your battery label. Ask: \"What voltage is this made for?\"",
   "Ask: \"Does this work with my controller version?\" Many displays only work with one system.",
   "If it also holds the key, the start button or the mode button, those must still work."
  ],
  "tools": [
   "Hex keys",
   "Small screwdriver",
   "Zip ties"
  ],
  "level": "medium",
  "time": "About 20 to 40 min (our guess)",
  "insideNote": "A screen, a small circuit board, buttons, a seal and one or more plugs. Typical, not this exact model.",
  "terms": {
   "connector": "The plug on the end of a wire. The shape and the pin order must both match.",
   "controller": "The box that feeds battery power to the motor when you twist the throttle.",
   "ride mode": "A power setting, such as Eco or Sport.",
   "volts": "Electrical push, written V. The battery, controller, motor and charger must all match.",
   "power off": "Bike switched off, charger unplugged, and the battery unplugged if your manual shows how."
  }
 },
 "keySwitch": {
  "name": "Key switch",
  "does": "It turns the bike on and off, and helps stop other people from using it.",
  "whyChange": "People change it when the key is lost or the lock is worn out.",
  "checkFirst": [
   "Compare photos of every plug. Ask: \"Are the connector and the pin order the same as stock?\"",
   "Measure the round hole it sits in, in mm, and how deep it can go.",
   "Ask: \"Is this the switch, or just a cover?\" and \"How many keys come with it?\"",
   "It must turn the bike fully off every time. A bad wire joint can cut power while you ride."
  ],
  "tools": [
   "Hex keys",
   "Pliers",
   "Small screwdriver"
  ],
  "level": "shop",
  "time": "About 30 to 60 min at a shop (our guess)",
  "insideNote": "A lock barrel, metal contacts and wires. Tap-key bikes have a small reader instead. Typical, not this exact model.",
  "terms": {
   "connector": "The plug on the end of a wire. The shape and the pin order must both match.",
   "harness": "A bundle of wires with plugs on the ends.",
   "power off": "Bike switched off, charger unplugged, and the battery unplugged if your manual shows how."
  }
 },
 "killSwitch": {
  "name": "Kill switch",
  "does": "It cuts the motor fast when you press it or when its cord pulls out.",
  "whyChange": "People change it when it breaks or stops working. Never ride with it missing or bypassed.",
  "checkFirst": [
   "Compare photos of every plug. Ask: \"Are the connector and the pin order the same as stock?\"",
   "Ask: \"Does this switch cut power when pressed, or when released?\" It must match yours.",
   "Check that the cord or button is easy to reach with your gloves on.",
   "Once fitted, test it with the back wheel off the ground. Then check it before each ride."
  ],
  "tools": [
   "Hex keys",
   "Small screwdriver",
   "Stand that lifts the back wheel"
  ],
  "level": "shop",
  "time": "About 30 min at a shop (our guess)",
  "insideNote": "A button or a magnet on a cord, a contact inside and two or more thin wires. Typical, not this exact model.",
  "terms": {
   "connector": "The plug on the end of a wire. The shape and the pin order must both match.",
   "harness": "A bundle of wires with plugs on the ends.",
   "controller": "The box that feeds battery power to the motor when you twist the throttle."
  }
 },
 "mapSwitch": {
  "name": "Mode switch",
  "does": "It is the button on the bar that changes the ride mode.",
  "whyChange": "People change it when it is cracked, stuck or stops working.",
  "checkFirst": [
   "Before you touch a plug, switch the bike off, take out the charger and unplug the battery if your manual shows how.",
   "Compare photos of every plug. Ask: \"Are the connector and the pin order the same as stock?\"",
   "Measure the bar where it clamps, in mm.",
   "Ask: \"Is this for my exact version?\" Some makers changed this part between versions.",
   "Keep it where your thumb reaches it without letting go of the bar."
  ],
  "tools": [
   "Hex keys",
   "Small screwdriver",
   "Zip ties"
  ],
  "level": "medium",
  "time": "About 20 to 30 min (our guess)",
  "insideNote": "Small buttons on a circuit board, inside a sealed plastic case with one wire. Typical, not this exact model.",
  "terms": {
   "ride mode": "A power setting, such as Eco or Sport.",
   "connector": "The plug on the end of a wire. The shape and the pin order must both match.",
   "power off": "Bike switched off, charger unplugged, and the battery unplugged if your manual shows how."
  }
 },
 "horn": {
  "name": "Horn",
  "does": "It makes a loud beep to warn people.",
  "whyChange": "People change it when it is weak or silent. Street rules often ask for a working horn.",
  "checkFirst": [
   "Read the label on the old part. Many bikes give lights and horns 12 V, not full battery volts. Match that number.",
   "Before you touch a plug, switch the bike off, take out the charger and unplug the battery if your manual shows how.",
   "Ask: \"How many volts and amps does this horn need?\"",
   "Compare the plug and the bracket hole with your old horn.",
   "Check that it does not touch the fork or hoses when you turn the bars."
  ],
  "tools": [
   "Hex keys",
   "Small wrench"
  ],
  "level": "medium",
  "time": "About 20 min (our guess)",
  "insideNote": "A thin metal disc that shakes when power flows through a small coil. Typical, not this exact model.",
  "terms": {
   "volts": "Electrical push, written V. The battery, controller, motor and charger must all match.",
   "amps": "How much electricity flows, written A. Too much makes wires and parts hot.",
   "connector": "The plug on the end of a wire. The shape and the pin order must both match.",
   "power off": "Bike switched off, charger unplugged, and the battery unplugged if your manual shows how."
  }
 },
 "shifter": {
  "name": "Gear shifter",
  "does": "It pulls a cable that moves the chain to another gear.",
  "whyChange": "People change it when clicks get weak, or when it breaks in a crash.",
  "checkFirst": [
   "Count your rear gears. The shifter must have the same number of speeds.",
   "Ask: \"Does this work with my derailleur brand?\"",
   "Measure the bar where it clamps, in mm. 22.2 mm is common on bicycles.",
   "A new cable is a good idea at the same time. Ask if one is included."
  ],
  "tools": [
   "Hex keys",
   "Cable cutters",
   "Screwdriver"
  ],
  "level": "medium",
  "time": "About 30 to 45 min (our guess)",
  "insideNote": "A thumb lever, a toothed click wheel, a spring and the end of the gear cable. Typical, not this exact model.",
  "terms": {
   "cassette": "The stack of toothed rings on the back wheel.",
   "derailleur hanger": "The small tab on the frame that holds the derailleur. It bends easily."
  }
 },
 "headlight": {
  "name": "Headlight",
  "does": "It lights the way ahead and helps others see you.",
  "whyChange": "People change it for a brighter beam, a new look, or after a crash.",
  "checkFirst": [
   "Read the label on the old part. Many bikes give lights and horns 12 V, not full battery volts. Match that number.",
   "Before you touch a plug, switch the bike off, take out the charger and unplug the battery if your manual shows how.",
   "Compare photos of every plug. Ask: \"Are the connector and the pin order the same as stock?\"",
   "Ask: \"How many amps does it use?\" Too many can overheat the wires.",
   "For road use, ask if it is street legal where you live. Many are for off-road only."
  ],
  "tools": [
   "Hex keys",
   "Screwdriver",
   "Zip ties"
  ],
  "level": "medium",
  "time": "About 30 to 60 min. If wires must be cut, use a shop (our guess)",
  "insideNote": "LED chips on a metal plate that sheds heat, a lens, a seal and a small power board. Typical, not this exact model.",
  "terms": {
   "volts": "Electrical push, written V. The battery, controller, motor and charger must all match.",
   "amps": "How much electricity flows, written A. Too much makes wires and parts hot.",
   "connector": "The plug on the end of a wire. The shape and the pin order must both match.",
   "power off": "Bike switched off, charger unplugged, and the battery unplugged if your manual shows how."
  }
 },
 "numberPlate": {
  "name": "Front number plate",
  "does": "It is the flat plastic plate at the front that shows your race number.",
  "whyChange": "People change it for a new look, or when it cracks.",
  "checkFirst": [
   "Measure between the mounting holes or straps, in mm.",
   "Ask: \"Does it fit my bars and clamps, and does it work with my headlight?\"",
   "Check that it does not press on hoses, wires or the key.",
   "Turn the bars fully both ways. Nothing should catch."
  ],
  "tools": [
   "Hex keys",
   "Screwdriver",
   "Zip ties"
  ],
  "level": "easy",
  "time": "About 10 to 20 min (our guess)",
  "insideNote": "One plastic sheet with holes or rubber straps. Typical, not this exact model.",
  "terms": {
   "full lock": "The bars turned all the way to one side.",
   "hardware": "The bolts, nuts, washers and small brackets that hold a part on."
  }
 },
 "frontFender": {
  "name": "Front fender",
  "does": "It stops mud and stones from flying up at you and the bike.",
  "whyChange": "People change it when it cracks, or for a new color or shape.",
  "checkFirst": [
   "Count the bolts and measure between them, center to center, in mm.",
   "Ask: \"Does this fit my fork and front tire size?\"",
   "Push the fork all the way down. The tire must not touch the fender.",
   "Use every bolt. A loose fender can grab the tire and stop the wheel."
  ],
  "tools": [
   "Hex keys",
   "Socket set",
   "Threadlocker"
  ],
  "level": "medium",
  "time": "About 15 to 30 min (our guess)",
  "insideNote": "One bendy plastic piece, with bolts and small metal sleeves. Typical, not this exact model.",
  "terms": {
   "travel": "How far a wheel can move up and down on its suspension.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose.",
   "hardware": "The bolts, nuts, washers and small brackets that hold a part on."
  }
 },
 "forkGuards": {
  "name": "Fork guards",
  "does": "They shield the smooth fork tubes from stones and mud.",
  "whyChange": "People change them when they crack, because a scratched fork tube can leak oil.",
  "checkFirst": [
   "Ask: \"Which fork brand and size are these for?\" Measure the tube diameter in mm.",
   "Check left and right. One side often holds the front brake hose.",
   "Check that the hose is clipped in and can't touch the tire or disc.",
   "Push the fork down a few times. The guards must not rub."
  ],
  "tools": [
   "Hex keys",
   "Threadlocker"
  ],
  "level": "medium",
  "time": "About 20 to 30 min (our guess)",
  "insideNote": "Two shaped plastic covers, bolts and a clip for the brake hose. Typical, not this exact model.",
  "terms": {
   "stanchion": "The smooth, shiny fork tube that slides. A scratch on it can cause oil leaks.",
   "brake hose": "The tube that carries brake fluid from the lever to the caliper.",
   "travel": "How far a wheel can move up and down on its suspension.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose."
  }
 },
 "handguards": {
  "name": "Handguards",
  "does": "They shield your hands and levers from branches, stones and wind.",
  "whyChange": "People add them for woods riding, or to save the levers in a fall.",
  "checkFirst": [
   "Measure the bar where they clamp, in mm. Ask if they need open bar ends.",
   "Read the bar maker's rules. Renthal bans guards with expanding end plugs on its Fatbar.",
   "Ask: \"Will these clear my levers, brake pump and throttle?\"",
   "Pull both levers and twist the throttle fully, with the bars turned both ways. Nothing may catch."
  ],
  "tools": [
   "Hex keys",
   "Screwdriver",
   "Sharp blade"
  ],
  "level": "medium",
  "time": "About 30 to 60 min (our guess)",
  "insideNote": "Plastic shields on brackets. Some wrap around a metal bar. Typical, not this exact model.",
  "terms": {
   "clamp diameter": "How thick the bar is in the middle, where it is bolted down.",
   "full lock": "The bars turned all the way to one side.",
   "hardware": "The bolts, nuts, washers and small brackets that hold a part on."
  }
 },
 "mirrors": {
  "name": "Mirrors",
  "does": "They let you see what is behind you.",
  "whyChange": "People add them for street riding. Many places require at least one.",
  "checkFirst": [
   "Measure the bar where the mirror clamps, in mm.",
   "If it screws in, measure the thread. Some mirrors use a backward thread.",
   "Ask: \"Are left and right the same, and are they street legal here?\"",
   "Check that you can still reach the levers, and that the bars turn fully."
  ],
  "tools": [
   "Hex keys",
   "Wrench"
  ],
  "level": "easy",
  "time": "About 10 to 20 min (our guess)",
  "insideNote": "A piece of mirror in a plastic shell, on an arm with a ball joint. Typical, not this exact model.",
  "terms": {
   "clamp diameter": "How thick the bar is in the middle, where it is bolted down.",
   "full lock": "The bars turned all the way to one side."
  }
 },
 "steeringDamper": {
  "name": "Steering damper",
  "does": "It slows quick bar movements so the front wheel shakes less.",
  "whyChange": "People add one for fast or rocky riding, where the bars can jerk side to side.",
  "checkFirst": [
   "Ask: \"Is the mount for my bike included, or sold separately?\"",
   "Tell the seller your bar clamp size in mm: 22, 28.6 or 31.8.",
   "Turn the bars fully both ways. The damper must never stop them early.",
   "Start on the softest setting. If the bars still shake, have the bike checked first."
  ],
  "tools": [
   "Hex keys",
   "Torque wrench",
   "Socket set"
  ],
  "level": "shop",
  "time": "About 1 to 2 hours at a shop (our guess)",
  "insideNote": "A sealed body with oil inside, a turning arm and a dial that changes how firm it feels. Typical, not this exact model.",
  "terms": {
   "damping": "Slowing a movement down with oil so it doesn't bounce or shake.",
   "full lock": "The bars turned all the way to one side.",
   "clamp diameter": "How thick the bar is in the middle, where it is bolted down.",
   "torque": "How tight a bolt is, measured with a special wrench. Use the number from your bike's maker."
  }
 },
 "motor": {
  "name": "Motor",
  "does": "It turns battery power into the push that moves the bike.",
  "whyChange": "People change it when it fails or overheats, or for one with more power.",
  "checkFirst": [
   "Match the volts printed on your battery label. Ask: \"What voltage is this made for?\"",
   "Measure between the mounting bolts, center to center, and the shaft diameter, in mm.",
   "Ask: \"Will this work with my exact controller and battery?\" and \"What setup does it need?\"",
   "More power strains the brakes, chain, battery and frame. Check what the bike maker allows."
  ],
  "tools": [
   "Socket set",
   "Torque wrench",
   "Insulated tools",
   "Multimeter",
   "Service manual"
  ],
  "level": "shop",
  "time": "About 2 to 5 hours at a shop (our guess)",
  "insideNote": "Copper coils, strong magnets, a turning shaft, bearings and small sensors. Typical, not this exact model.",
  "terms": {
   "volts": "Electrical push, written V. The battery, controller, motor and charger must all match.",
   "amps": "How much electricity flows, written A. Too much makes wires and parts hot.",
   "controller": "The box that feeds battery power to the motor when you twist the throttle.",
   "phase wires": "The three thick wires between the controller and the motor.",
   "hall sensor": "A small sensor that tells the bike how far the motor or throttle has turned."
  }
 },
 "motorCover": {
  "name": "Motor covers",
  "does": "They protect the motor, the front sprocket and your legs from dirt and moving parts.",
  "whyChange": "People change them when they crack, or for a metal one or a new color.",
  "checkFirst": [
   "Count the bolts and measure between them, center to center, in mm.",
   "Ask: \"Does this clear my front sprocket and chain?\" Tell them how many teeth yours has.",
   "If removing it would open the motor or let oil out, stop. That is a shop job.",
   "Do not block cooling fins or air gaps."
  ],
  "tools": [
   "Hex keys",
   "Socket set",
   "Threadlocker"
  ],
  "level": "medium",
  "time": "About 20 to 40 min (our guess)",
  "insideNote": "A shaped metal or plastic plate, bolts, and on some bikes a rubber seal. Typical, not this exact model.",
  "terms": {
   "sprocket": "A toothed wheel that the chain runs on.",
   "teeth": "The points around a sprocket. 11T means 11 teeth.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose.",
   "power off": "Bike switched off, charger unplugged, and the battery unplugged if your manual shows how."
  }
 },
 "primaryDrive": {
  "name": "Primary drive",
  "does": "It is the first step from the motor to the front sprocket: a belt, a chain or gears in a case.",
  "whyChange": "People service it when a belt frays or gears get noisy. Some swap a belt for a chain.",
  "checkFirst": [
   "Find out which type you have: belt, chain or gearbox. Your manual or a dealer can tell you.",
   "For a belt, ask: \"What is the width in mm, the tooth count and the part number?\"",
   "For a gearbox, ask: \"Which oil, and how much?\" Use only what your manual says.",
   "For a chain kit, ask: \"Are both sprockets included, and does my cover still fit?\""
  ],
  "tools": [
   "Socket set",
   "Torque wrench",
   "Circlip pliers",
   "Belt tension gauge",
   "Service manual"
  ],
  "level": "shop",
  "time": "About 1 to 3 hours at a shop (our guess)",
  "insideNote": "A small and a large pulley with a toothed belt, or gears in an oil-filled case. Typical, not this exact model.",
  "terms": {
   "belt tension": "How tight the drive belt is. The maker gives the right amount.",
   "sprocket": "A toothed wheel that the chain runs on.",
   "spline": "Small grooves on a shaft that lock a sprocket so it can't slip.",
   "bearing": "A ring of small balls or rollers that lets a part turn smoothly."
  }
 },
 "battery": {
  "name": "Battery",
  "does": "It stores the electricity that powers the whole bike.",
  "whyChange": "People change it when range drops or it is damaged, or for longer rides.",
  "checkFirst": [
   "A battery with different volts needs its own charger. Never use the old charger on it. It can start a fire.",
   "Match the volts on your old label. Then compare the size: length, width and height in mm.",
   "Ask: \"How many amps can it give safely, and is that enough for my controller?\"",
   "Ask: \"Does it have a BMS, a UL 2271 label and the right charger for it?\"",
   "If it is swollen, leaking, hot or smells odd, stop using it, move away and get expert help."
  ],
  "tools": [
   "Your owner's manual",
   "Insulated gloves for the shop",
   "Multimeter for the shop"
  ],
  "level": "shop",
  "time": "About 30 to 60 min at a shop (our guess)",
  "insideNote": "Many small lithium cells, a safety board (BMS), a fuse and thick wires. Never open it. Typical, not this exact model.",
  "terms": {
   "volts": "Electrical push, written V. The battery, controller, motor and charger must all match.",
   "amps": "How much electricity flows, written A. Too much makes wires and parts hot.",
   "amp-hours": "How much the battery holds, written Ah. More means longer rides.",
   "BMS": "The safety board inside a battery that guards the cells. Never remove or bypass it.",
   "connector": "The plug on the end of a wire. The shape and the pin order must both match."
  }
 },
 "batteryTray": {
  "name": "Battery tray and covers",
  "does": "They hold the battery still and keep water, mud and knocks away from it.",
  "whyChange": "People change them when they crack or rattle, or to fit an approved battery of another size.",
  "checkFirst": [
   "Measure your battery's length, width and height, and the space inside the tray, in mm.",
   "Ask: \"Is this the tray that holds the battery, or just a cover?\"",
   "The battery must not slide, rub or press on its wires. No bolt tip may point at it.",
   "Check that the lid, lock and seals still close all the way."
  ],
  "tools": [
   "Hex keys",
   "Socket set",
   "Threadlocker"
  ],
  "level": "shop",
  "time": "About 30 to 60 min at a shop (our guess)",
  "insideNote": "A metal or plastic tray, rubber pads, a strap or clamp, and outer covers. Typical, not this exact model.",
  "terms": {
   "connector": "The plug on the end of a wire. The shape and the pin order must both match.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose.",
   "power off": "Bike switched off, charger unplugged, and the battery unplugged if your manual shows how."
  }
 },
 "controller": {
  "name": "Controller",
  "does": "It is the brain that feeds battery power to the motor when you twist the throttle.",
  "whyChange": "People change it when it fails, or for smoother power and more settings.",
  "checkFirst": [
   "Match the volts printed on your battery label. Ask: \"What voltage is this made for?\"",
   "Ask: \"How many battery amps does it pull?\" It must not ask for more than your battery can give.",
   "Ask: \"Are the plugs and settings made for my motor, throttle and display?\"",
   "Measure the space and the mounting holes in mm. It needs air flow to stay cool."
  ],
  "tools": [
   "Hex keys",
   "Socket set",
   "Insulated tools",
   "Multimeter",
   "Maker's setup app"
  ],
  "level": "shop",
  "time": "About 1 to 3 hours at a shop (our guess)",
  "insideNote": "A circuit board with power switches, round capacitors, a small computer and a metal heat sink. Typical, not this exact model.",
  "terms": {
   "controller": "The box that feeds battery power to the motor when you twist the throttle.",
   "volts": "Electrical push, written V. The battery, controller, motor and charger must all match.",
   "amps": "How much electricity flows, written A. Too much makes wires and parts hot.",
   "BMS": "The safety board inside a battery that guards the cells. Never remove or bypass it.",
   "phase wires": "The three thick wires between the controller and the motor."
  }
 },
 "wiring": {
  "name": "Wiring",
  "does": "It is the set of wires that carries power and signals around the bike.",
  "whyChange": "People replace it when wires are cut, melted or rusty, or when a new part needs other plugs.",
  "checkFirst": [
   "Compare photos of every plug. Ask: \"Are the connector and the pin order the same as stock?\"",
   "Ask: \"What wire thickness is it, and how many amps can it carry?\"",
   "Never swap a fuse for a bigger one, and never bypass a fuse.",
   "A burning smell, a hot plug or melted plastic means stop riding and see a shop."
  ],
  "tools": [
   "Multimeter",
   "Crimp tool",
   "Heat shrink tube",
   "Insulated tools",
   "Zip ties"
  ],
  "level": "shop",
  "time": "About 1 to 4 hours at a shop (our guess)",
  "insideNote": "Copper strands in colored plastic, plugs with metal pins, a fuse and an outer sleeve. Typical, not this exact model.",
  "terms": {
   "harness": "A bundle of wires with plugs on the ends.",
   "connector": "The plug on the end of a wire. The shape and the pin order must both match.",
   "amps": "How much electricity flows, written A. Too much makes wires and parts hot.",
   "fuse": "A part that breaks the circuit on purpose when too much electricity flows.",
   "phase wires": "The three thick wires between the controller and the motor."
  }
 },
 "chargePort": {
  "name": "Charge port",
  "does": "It is the socket where you plug in the charger.",
  "whyChange": "People change it when it is loose, burnt or bent, or when the cap is lost.",
  "checkFirst": [
   "Compare photos of every plug. Ask: \"Are the connector and the pin order the same as stock?\"",
   "Ask: \"How many volts and amps is this socket made for?\" It must match your battery and charger.",
   "Only use the charger that came with the bike, or one the bike maker approves.",
   "Never charge through a wet, melted or wobbly port."
  ],
  "tools": [
   "Multimeter",
   "Hex keys",
   "Crimp tool",
   "Insulated tools"
  ],
  "level": "shop",
  "time": "About 30 to 60 min at a shop (our guess)",
  "insideNote": "Metal pins in a plastic body, a rubber cap, and wires that lead to the battery. Typical, not this exact model.",
  "terms": {
   "volts": "Electrical push, written V. The battery, controller, motor and charger must all match.",
   "amps": "How much electricity flows, written A. Too much makes wires and parts hot.",
   "connector": "The plug on the end of a wire. The shape and the pin order must both match.",
   "fuse": "A part that breaks the circuit on purpose when too much electricity flows."
  }
 },
 "coolingSystem": {
  "name": "Radiator and hoses",
  "does": "They move liquid around hot power parts and let air carry the heat away.",
  "whyChange": "People change them when they leak, clog or get bent in a crash.",
  "checkFirst": [
   "Find out from your manual which coolant to use and which part it cools.",
   "Measure each hose: its inside diameter and length, in mm.",
   "Ask: \"Does this fit my year, and are the clamps, cap and hoses included?\"",
   "Never open the cap or a hose while the bike is hot."
  ],
  "tools": [
   "Hose clamp pliers",
   "Drain pan",
   "Correct coolant",
   "Socket set"
  ],
  "level": "shop",
  "time": "About 1 to 3 hours at a shop (our guess)",
  "insideNote": "Thin metal tubes with fins, rubber hoses, clamps, a small tank and usually a pump. Typical, not this exact model.",
  "terms": {
   "coolant": "Liquid that carries heat away. Use the type your manual names.",
   "controller": "The box that feeds battery power to the motor when you twist the throttle."
  }
 },
 "seat": {
  "name": "Seat",
  "does": "It is the padded part you sit on.",
  "whyChange": "People change it for comfort or a new height, or to replace a torn cover.",
  "checkFirst": [
   "Is it a full seat or just a cover? Ask: \"What is included: base, foam and cover?\"",
   "Measure the length and width of your seat, and photograph the hooks underneath.",
   "Ask the seller: \"Does this fit my exact bike, year and version?\" Get the answer in writing.",
   "After fitting, pull up hard at the front and back. The seat must stay locked down."
  ],
  "tools": [
   "Hex keys",
   "Staple gun for covers",
   "Flat screwdriver"
  ],
  "level": "easy",
  "time": "About 5 min for a full seat, 1 to 2 hours for a cover (our guess)",
  "insideNote": "A hard base, a block of foam, a stretched cover and staples underneath. Typical, not this exact model.",
  "terms": {
   "foam": "The soft filling under the seat cover.",
   "hardware": "The bolts, nuts, washers and small brackets that hold a part on."
  }
 },
 "sideShrouds": {
  "name": "Front side panels",
  "does": "They are the plastic covers at the front sides, about where a gas tank would be.",
  "whyChange": "People change them when they crack, or for a new color.",
  "checkFirst": [
   "Ask the seller: \"Does this fit my exact bike, year and version?\" Get the answer in writing.",
   "Ask if you get left, right or both, and if the screws and clips are included.",
   "Take a photo of every screw. Long ones in the wrong hole can poke wires.",
   "Check that the bars turn fully and the panels don't pinch wires or block cooling."
  ],
  "tools": [
   "Hex keys",
   "Screwdriver",
   "Plastic trim tool"
  ],
  "level": "easy",
  "time": "About 20 to 40 min (our guess)",
  "insideNote": "Thin molded plastic with tabs, screw holes and rubber plugs. Typical, not this exact model.",
  "terms": {
   "fairing clip": "A push-in plastic pin that holds body panels on.",
   "full lock": "The bars turned all the way to one side."
  }
 },
 "sidePanels": {
  "name": "Rear side panels",
  "does": "They are the covers under the seat that hide wires and keep mud out.",
  "whyChange": "People change them when they crack, or for a new color.",
  "checkFirst": [
   "Ask the seller: \"Does this fit my exact bike, year and version?\" Get the answer in writing.",
   "Ask if you get left, right or both, and if the screws and clips are included.",
   "Check that no wire gets pinched behind the panel.",
   "Check that your leg, the shock and the chain don't touch the panel."
  ],
  "tools": [
   "Hex keys",
   "Screwdriver",
   "Plastic trim tool"
  ],
  "level": "easy",
  "time": "About 15 to 30 min (our guess)",
  "insideNote": "Thin molded plastic with tabs and screw holes. Typical, not this exact model.",
  "terms": {
   "fairing clip": "A push-in plastic pin that holds body panels on.",
   "hardware": "The bolts, nuts, washers and small brackets that hold a part on."
  }
 },
 "tankCover": {
  "name": "Tank cover",
  "does": "It is the top cover in front of the seat. On some bikes, the battery is under it.",
  "whyChange": "People change it when it cracks, or when the latch breaks.",
  "checkFirst": [
   "Ask the seller: \"Does this fit my exact bike, year and version?\" Get the answer in writing.",
   "Look at how yours closes: latch, lock, screws or rubber straps.",
   "Ask: \"Are the hinge, latch and rubber seal included?\"",
   "It must close flat and stay shut. Water must not get in around the battery."
  ],
  "tools": [
   "Hex keys",
   "Screwdriver"
  ],
  "level": "easy",
  "time": "About 10 to 20 min (our guess)",
  "insideNote": "A molded plastic lid, a latch or hinge, and a rubber seal. Typical, not this exact model.",
  "terms": {
   "hardware": "The bolts, nuts, washers and small brackets that hold a part on.",
   "fairing clip": "A push-in plastic pin that holds body panels on."
  }
 },
 "headCap": {
  "name": "Steering head cap",
  "does": "It is a small cover over the top of the steering that keeps dirt and water out.",
  "whyChange": "People replace it when it is lost or cracked, or for a new color.",
  "checkFirst": [
   "Measure across the hole or nut that it covers, in mm.",
   "Ask: \"Does it push on or bolt on?\"",
   "It is only a cover. If you must loosen a big steering nut, stop and see a shop.",
   "Check that wires and the key are free when the bars turn."
  ],
  "tools": [
   "Hex keys",
   "Clean cloth"
  ],
  "level": "easy",
  "time": "About 5 min (our guess)",
  "insideNote": "One small plastic or metal cap. Typical, not this exact model.",
  "terms": {
   "headset": "The bearings that let the front end turn left and right.",
   "stem": "The tube that goes through the front of the frame and lets the bars turn."
  }
 },
 "tail": {
  "name": "Tail",
  "does": "It is the plastic piece behind the seat that finishes the back of the bike.",
  "whyChange": "People change it when it cracks, or for a new color or shape.",
  "checkFirst": [
   "Ask the seller: \"Does this fit my exact bike, year and version?\" Get the answer in writing.",
   "Count the screws and measure between them, center to center, in mm.",
   "Check that the tail light, its wire and the rear fender still fit.",
   "Push down on the seat. The rear tire must not touch the tail."
  ],
  "tools": [
   "Hex keys",
   "Screwdriver",
   "Plastic trim tool"
  ],
  "level": "easy",
  "time": "About 15 to 30 min (our guess)",
  "insideNote": "One or two molded plastic pieces with tabs and screws. Typical, not this exact model.",
  "terms": {
   "fairing clip": "A push-in plastic pin that holds body panels on.",
   "travel": "How far a wheel can move up and down on its suspension."
  }
 },
 "rearFender": {
  "name": "Rear fender",
  "does": "It stops the back tire from throwing mud on you.",
  "whyChange": "People change it when it cracks, or for a longer or shorter one.",
  "checkFirst": [
   "Ask the seller: \"Does this fit my exact bike, year and version?\" Get the answer in writing.",
   "Count the bolts and measure between them, center to center, in mm.",
   "Push the back of the bike down hard. The tire must not touch the fender.",
   "Check that the tail light and license plate still have a mount if you ride on roads."
  ],
  "tools": [
   "Hex keys",
   "Socket set",
   "Threadlocker"
  ],
  "level": "easy",
  "time": "About 15 to 30 min (our guess)",
  "insideNote": "One bendy plastic piece, bolts, and sometimes a rubber flap. Typical, not this exact model.",
  "terms": {
   "travel": "How far a wheel can move up and down on its suspension.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose."
  }
 },
 "taillight": {
  "name": "Tail light",
  "does": "It shows people behind you where you are, and on some bikes it glows brighter when you brake.",
  "whyChange": "People change it when it stops working or breaks, or for a brighter one.",
  "checkFirst": [
   "Read the label on the old part. Many bikes give lights and horns 12 V, not full battery volts. Match that number.",
   "Before you touch a plug, switch the bike off, take out the charger and unplug the battery if your manual shows how.",
   "Compare photos of every plug. Ask: \"Are the connector and the pin order the same as stock?\"",
   "Ask: \"Does it have a brake light, and does my bike have the wire for it?\"",
   "Check both brake levers after fitting. For roads, ask if the light is street legal."
  ],
  "tools": [
   "Hex keys",
   "Small screwdriver",
   "Zip ties"
  ],
  "level": "medium",
  "time": "About 20 to 40 min. If wires must be cut, use a shop (our guess)",
  "insideNote": "Red LEDs on a small board, behind a sealed red lens, with two or more wires. Typical, not this exact model.",
  "terms": {
   "volts": "Electrical push, written V. The battery, controller, motor and charger must all match.",
   "connector": "The plug on the end of a wire. The shape and the pin order must both match.",
   "power off": "Bike switched off, charger unplugged, and the battery unplugged if your manual shows how."
  }
 },
 "graphics": {
  "name": "Graphics",
  "does": "They are the stickers that give the bike its colors and pattern.",
  "whyChange": "People change them for a new look, or to cover scratches.",
  "checkFirst": [
   "Ask: \"Is this kit cut for my model and year, and which panels does it cover?\"",
   "Ask: \"How thick is it, and does it have a laminate?\" Thicker lasts longer.",
   "Clean the plastic with rubbing alcohol. Stickers do not hold on wax or grease.",
   "Do not cover warning labels, the VIN, cooling gaps or lights."
  ],
  "tools": [
   "Rubbing alcohol",
   "Clean cloth",
   "Hair dryer",
   "Plastic card or squeegee",
   "Sharp blade"
  ],
  "level": "easy",
  "time": "About 1 to 3 hours for a full kit (our guess)",
  "insideNote": "A printed vinyl layer, a clear top layer and strong glue on the back. Typical, not this exact model.",
  "terms": {
   "laminate": "The clear, thick top layer that protects a sticker.",
   "VIN": "The number stamped on the frame that identifies your bike."
  }
 },
 "accessories": {
  "name": "Racks and bars",
  "does": "They are bolt-on extras such as a rack, a backrest, a tow bar or a wheelie bar.",
  "whyChange": "People add them to carry things or change what the bike can do.",
  "checkFirst": [
   "Ask the seller: \"Does this fit my exact bike, year and version?\" Get the answer in writing.",
   "Ask: \"How much weight can it hold, and which frame holes does it use?\"",
   "Check that it clears the tire, chain, brake and lights when the bike moves.",
   "Extra weight at the back makes the front lighter and changes steering and braking."
  ],
  "tools": [
   "Socket set",
   "Torque wrench",
   "Hex keys",
   "Threadlocker"
  ],
  "level": "shop",
  "time": "About 30 to 90 min at a shop (our guess)",
  "insideNote": "Metal tubes, brackets and bolts. A wheelie bar also has small wheels. Typical, not this exact model.",
  "terms": {
   "hardware": "The bolts, nuts, washers and small brackets that hold a part on.",
   "torque": "How tight a bolt is, measured with a special wrench. Use the number from your bike's maker.",
   "weld": "A joint made by melting metal together."
  }
 },
 "rearRack": {
  "name": "Rear rack",
  "does": "It is a small shelf behind the seat for carrying bags.",
  "whyChange": "People add one to carry tools, food or a small bag.",
  "checkFirst": [
   "Ask the seller: \"Does this fit my exact bike, year and version?\" Get the answer in writing.",
   "Ask: \"How many pounds can it hold, and are the bolts included?\"",
   "Check that it clears the seat, tail light and rear tire when you push the bike down.",
   "Keep loads light, low and tied down. Straps must never reach the wheel or chain."
  ],
  "tools": [
   "Hex keys",
   "Socket set",
   "Threadlocker"
  ],
  "level": "medium",
  "time": "About 30 to 45 min (our guess)",
  "insideNote": "A metal frame or plate with brackets and bolts. Typical, not this exact model.",
  "terms": {
   "hardware": "The bolts, nuts, washers and small brackets that hold a part on.",
   "travel": "How far a wheel can move up and down on its suspension.",
   "threadlocker": "A glue for bolt threads that stops them from shaking loose."
  }
 },
 "toolBag": {
  "name": "Tool bag",
  "does": "It is a small bag on the bike for tools, a tube or snacks.",
  "whyChange": "People change it when it tears, or for more space.",
  "checkFirst": [
   "Measure the space you have: length, height and width, in inches or mm.",
   "Ask: \"How does it strap on, and is it waterproof?\"",
   "Check that it does not touch the wheel, chain or your knees.",
   "Keep it off cooling fins, hot parts and wires."
  ],
  "tools": [
   "No tools for most bags"
  ],
  "level": "easy",
  "time": "About 5 min (our guess)",
  "insideNote": "A fabric pouch with a zipper and hook-and-loop straps. Typical, not this exact model.",
  "terms": {
   "tube": "The rubber balloon inside some tires that holds the air."
  }
 }
};
