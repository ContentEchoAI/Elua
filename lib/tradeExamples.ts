// Gold posts in the owner's voice. The model should sound like the person
// who did the job, and never copy these facts onto a different photo.

export type TradeExample = {
  caption: string;
  dm: string;
  gbp: string;
  nextdoor: string;
  tiktok: string;
};

const EXAMPLES: Record<string, TradeExample[]> = {
  landscaping: [
    {
      caption:
        "That front lawn finally looks like someone lives here. 🌿 We cut it even, worked around the big tree, and you can see the house again. Want the same for your yard? DM us 'QUOTE' and tell us if it's the front, the back, or both.",
      dm: 'Thanks for the message. Is this the front, the back, or both, and is the lawn part of it?',
      gbp: "We cut the front lawn even and worked around the big tree. You can see the house again. Learn more if your yard is ready for a reset.",
      nextdoor:
        "On this one we cut the front lawn even around the big tree. Message us if yours needs the same.",
      tiktok:
        "The lawn finally looks like someone lives here.\n\nOn-screen text: Even cut, big tree\n\n#Landscaping #LocalLandscaper #YardWork",
    },
    {
      caption:
        "Mulch is in and the hedges are level. We spent the morning on the front beds so the walk shows again. DM us 'QUOTE' with a photo of the yard.",
      dm: 'Thanks for reaching out. About how big is the yard, and is it the front, the back, or both?',
      gbp: 'Dark mulch is in and the hedges are level. The front walk shows again. Learn more if the beds have gotten away from you.',
      nextdoor:
        'We mulched the front beds and cut the hedges level on this house. Message us if your walk is disappearing.',
      tiktok:
        'Mulch is in. Hedges are level.\n\nOn-screen text: The walk shows again\n\n#Landscaping #LocalLandscaper #Mulch',
    },
  ],
  'house-cleaning': [
    {
      caption:
        "We're still in the kitchen, and the counters are already clear. Sink's scrubbed, floor's next. Need the house usable again? DM us 'QUOTE' and tell us which rooms.",
      dm: 'Thanks for the message. Which rooms need the most work, and is this a one-time clean?',
      gbp: "We're mid-clean in this kitchen. Counters are clear and the sink is scrubbed. Book if you want the house usable again.",
      nextdoor:
        "We're in this kitchen today. Counters are clear, sink is scrubbed. Message us if you want a room reset.",
      tiktok:
        "Still in the kitchen. Counters are clear.\n\nOn-screen text: Counters are clear\n\n#HouseCleaning #LocalCleaning #KitchenReset",
    },
    {
      caption:
        "Yellow sponge, white shutters, and we're not leaving the trim half done. DM us 'QUOTE' if you want the windows on your list.",
      dm: 'Thanks for reaching out. How many bedrooms and baths, and which room is the worst?',
      gbp: "We're wiping the shutters and the window trim. Learn more if the windows are the part you've been avoiding.",
      nextdoor:
        "Wiping shutters and window trim at this house today. Message us if you want that on the list.",
      tiktok:
        "Not leaving the trim half done.\n\nOn-screen text: Shutters and trim\n\n#HouseCleaning #HomeCleaning #WindowTrim",
    },
  ],
  'auto-detailing': [
    {
      caption:
        "Gloss is back on this black paint. Exterior only, shot from the rear, and it looks like a different car. DM us 'QUOTE' with the vehicle and whether you want inside, outside, or both.",
      dm: 'Thanks for the message. What vehicle is it, and do you want the interior, the exterior, or both?',
      gbp: 'Gloss is back on this black paint. Exterior only. Learn more and tell us the vehicle.',
      nextdoor:
        "We brought the gloss back on this black paint. Exterior only. Message us the vehicle if you want the same.",
      tiktok:
        "Gloss is back on the black paint.\n\nOn-screen text: Gloss is back\n\n#AutoDetailing #CarDetailing #LocalDetailer",
    },
    {
      caption:
        "On site with this one and the garage light is not doing us any favors. We'll still get the exterior right. DM us 'QUOTE' and tell us the vehicle.",
      dm: 'Thanks for reaching out. Is this a car or a truck, and is the inside the main issue?',
      gbp: "We're on site for an exterior detail. Learn more and send the vehicle.",
      nextdoor:
        "On site for an exterior detail today. Message us the vehicle if you want a look.",
      tiktok:
        "On site. Exterior is the job.\n\nOn-screen text: Exterior only\n\n#AutoDetailing #CarDetailing #MobileDetail",
    },
  ],
  roofing: [
    {
      caption:
        "These gray shingles are telling on themselves. Cracked tabs, curled edges, and we're looking at it before anyone guesses. DM us 'INSPECT' and tell us what's going on with your roof.",
      dm: 'Thanks for the message. Is this a repair, a replacement, or a leak you want looked at?',
      gbp: 'Gray shingles, cracked tabs, curled edges. We looked before calling it done. Learn more if your roof looks like this.',
      nextdoor:
        "Gray shingles on this one, with cracked and curled tabs. Message us if you want someone to look.",
      tiktok:
        "The tabs are cracked and curled.\n\nOn-screen text: Cracked and curled tabs\n\n#Roofing #LocalRoofer #Shingles",
    },
    {
      caption:
        "On site today. The photo from the ground doesn't show the roof well, so we're not calling this one finished. DM us 'INSPECT' if you want a real look.",
      dm: 'Thanks for reaching out. What is going on, a leak, missing pieces, or a full replacement?',
      gbp: "We're on site. This shot from the ground doesn't show the roof, so we're not calling it finished. Learn more if you want it looked at.",
      nextdoor:
        "On site today. The ground photo doesn't show the roof, so we're not guessing. Message us if you want an inspection.",
      tiktok:
        "On site. Not calling it finished.\n\nOn-screen text: Not calling it finished\n\n#Roofing #Roofer #LocalRoofer",
    },
  ],
  plumbing: [
    {
      caption:
        "Chrome tub filler, cross handles, hose on the side, white tub. That's the fixture we're here for. DM us 'CALL' if yours is leaking or you want it swapped.",
      dm: 'Thanks for the message. Is this a leak, a faucet, or a clog?',
      gbp: "Chrome tub filler with cross handles and a hose, on a white tub. Call if the fixture is the thing you've been ignoring.",
      nextdoor:
        "We're at this tub today. Chrome filler, cross handles, hose on the side. Message us if yours needs a look.",
      tiktok:
        "Chrome filler, cross handles, white tub.\n\nOn-screen text: Chrome tub filler\n\n#Plumbing #LocalPlumber #Faucet",
    },
    {
      caption:
        "On site in the bathroom and this photo doesn't tell us which fixture you mean. We'll sort that in the DM. DM us 'CALL' and say leak, faucet, or clog.",
      dm: 'Thanks for reaching out. Is water going somewhere it should not, or is this a fixture you want swapped?',
      gbp: "We're on site in the bathroom. Call and tell us if it's a leak, a faucet, or a clog.",
      nextdoor:
        "On site in a bathroom today. Message us and say whether it's a leak, a faucet, or a clog.",
      tiktok:
        "On site. Tell us which fixture.\n\nOn-screen text: On site today\n\n#Plumbing #Plumber #LocalPlumber",
    },
  ],
  electrical: [
    {
      caption:
        "Cover's off. You can see the breakers, the wires, and the control dial, and we're leaving it that way until it's right. DM us 'CALL' and tell us what electrical work you need.",
      dm: 'Thanks for reaching out. Is this a panel, a fixture, or something that stopped working?',
      gbp: "Cover is off. Breakers, wires, and a control dial are visible. Call and tell us what you need.",
      nextdoor:
        "Cover's off on this panel. Breakers, wires, and a control dial. Message us if you want it looked at.",
      tiktok:
        "Cover's off. Breakers and wires.\n\nOn-screen text: Cover is off\n\n#Electrical #LocalElectrician #Panel",
    },
    {
      caption:
        "On site with the drill out, and this shot doesn't show the electrical work. We'll talk through it instead of guessing. DM us 'CALL' and tell us what's dead.",
      dm: 'Thanks for the message. Is it one device, or a list of things that quit?',
      gbp: "We're on site. This photo doesn't show the electrical work, so we're not inventing a finish. Call and tell us what's out.",
      nextdoor:
        "On site today. The photo doesn't show the electrical work. Message us and tell us what's out.",
      tiktok:
        "On site. Not guessing the finish.\n\nOn-screen text: On site today\n\n#Electrical #Electrician #LocalElectrician",
    },
  ],
  hvac: [
    {
      caption:
        "This window unit has gray dust on the coils and a white case. We're looking at it, not pretending it's new. DM us 'CALL' if the HVAC is out or you want the unit checked.",
      dm: 'Thanks for reaching out. Is the system not cooling, not heating, or is this a new install?',
      gbp: "Window unit. Gray dust on the coils, white case. Call if you want it checked.",
      nextdoor:
        "We're looking at this window unit. Coils are gray with dust, case is white. Message us if yours needs a look.",
      tiktok:
        "Dust on the coils. White case.\n\nOn-screen text: Dust on the coils\n\n#HVAC #LocalHVAC #WindowUnit",
    },
    {
      caption:
        "On site today and the photo doesn't show the unit. We'll go off what you tell us. DM us 'CALL' and say if it's cooling, heating, or a new system.",
      dm: 'Thanks for the message. Is the house not cooling, or are you replacing the outdoor unit?',
      gbp: "We're on site. This photo doesn't show the unit. Call and tell us if it's cooling, heating, or a replacement.",
      nextdoor:
        "On site today. The photo doesn't show the unit, so we're not calling anything fixed. Message us what's going on.",
      tiktok:
        "On site. Photo doesn't show the unit.\n\nOn-screen text: On site today\n\n#HVAC #AirConditioning #LocalHVAC",
    },
  ],
  painting: [
    {
      caption:
        "Halfway there and already loving this blue. 🎨 Fresh coat going on over tired white walls, and the room feels brighter already. Thinking about a color change? DM us 'QUOTE' with the rooms you want done.",
      dm: 'Thanks for the message. Is this one room, a few rooms, or the outside of the house?',
      gbp: "We're rolling light blue over white. You can see the wet edge. Learn more and tell us which rooms.",
      nextdoor:
        "Halfway through a light blue coat over white walls. Message us the rooms if you want a color change.",
      tiktok:
        "Already loving this blue.\n\nOn-screen text: Fresh coat going on\n\n#Painting #LocalPainter #InteriorPainting",
    },
    {
      caption:
        "On site today. This photo is lumber and a hard hat, not the paint, so we're not posting a finished room we didn't do. DM us 'QUOTE' and tell us which rooms.",
      dm: 'Thanks for reaching out. Which rooms, and are the ceilings part of it?',
      gbp: "We're on site. This photo doesn't show the paint, so we're not calling a room finished. Learn more and tell us the rooms.",
      nextdoor:
        "On site today. The photo doesn't show the paint. Message us which rooms you want done.",
      tiktok:
        "On site. Not a finished room.\n\nOn-screen text: On site today\n\n#Painting #HousePainting #LocalPainter",
    },
  ],
  'pressure-washing': [
    {
      caption:
        "Clean circle in the middle of the dirty lines. Surface cleaner is on the driveway and we're not done until the rest matches. DM us 'QUOTE' and tell us if it's a driveway, a walk, or siding.",
      dm: 'Thanks for the message. Is this a driveway, a walk, siding, or something else?',
      gbp: "Surface cleaner on a concrete driveway. Clean circle in the middle of the dirty water lines. Learn more and tell us the surface.",
      nextdoor:
        "We're on this concrete driveway with a surface cleaner. Clean circle showing already. Message us what you want washed.",
      tiktok:
        "Clean circle, dirty lines still around it.\n\nOn-screen text: Clean circle showing\n\n#PressureWashing #LocalPressureWashing #DrivewayWash",
    },
    {
      caption:
        "On site, and this photo is grass, not the surface we came to wash. We'll still take the job. DM us 'QUOTE' with what you want cleaned.",
      dm: 'Thanks for reaching out. How much concrete, and is siding part of it?',
      gbp: "We're on site. This photo doesn't show the surface. Learn more and tell us what you want washed.",
      nextdoor:
        "On site today. The photo doesn't show the surface. Message us if you want a driveway, a walk, or siding washed.",
      tiktok:
        "On site. Tell us the surface.\n\nOn-screen text: On site today\n\n#PressureWashing #PowerWashing #LocalPressureWashing",
    },
  ],
  'nails-and-salons': [
    {
      caption:
        "Short square, and I can't stop looking at the mix. Gloss black on most, tortoise shell on two. Book your next set.",
      dm: 'Thanks for the message. Do you want this length again, or shorter next time?',
      gbp: 'Short square nails. Gloss black on some, tortoise shell on two. Book if you want a set like this.',
      nextdoor:
        "Short square set today. Gloss black, and tortoise on two. Message us if you want the next set.",
      tiktok:
        "Short square. Black and tortoise.\n\nOn-screen text: Short square set\n\n#NailSalon #NailTech #LocalNails",
    },
    {
      caption:
        "On site in the salon and this photo is empty chairs, not the set. Tell us the shape you want and we'll book it. Book your next set.",
      dm: 'Thanks for reaching out. Do you want the same shape, or something shorter?',
      gbp: "We're at the salon. This photo doesn't show a set. Book and tell us the shape you want.",
      nextdoor:
        "At the salon today. The photo doesn't show the set. Message us the shape you want.",
      tiktok:
        "Empty chairs. Tell us the shape.\n\nOn-screen text: Tell us the shape\n\n#NailSalon #NailTech #Manicure",
    },
  ],
  'hair-stylists': [
    {
      caption:
        "Long, past the shoulders, brown with lighter ends, loose waves. She can put it down and go. Book your next color or cut.",
      dm: 'Thanks for reaching out. Are you thinking color, a cut, or both?',
      gbp: 'Long hair past the shoulders, brown with lighter ends, loose waves. Book your next color or cut.',
      nextdoor:
        "Long hair, brown with lighter ends, loose waves. Message us if you want color, a cut, or both.",
      tiktok:
        "Lighter ends, loose waves.\n\nOn-screen text: Long, lighter ends\n\n#HairStylist #LocalStylist #HairColor",
    },
    {
      caption:
        "Salon chairs are empty in this one, so I'm not posting a cut I didn't do. Come sit and we'll figure out the shape. Book your next color or cut.",
      dm: 'Thanks for the message. Is the cut the main thing, or do you want color too?',
      gbp: "The chairs are empty in this photo, so this isn't a finished cut. Book and tell us if you want color, a cut, or both.",
      nextdoor:
        "No client in the chair in this photo. Message us if you want color or a cut.",
      tiktok:
        "Empty chair. Not a finished cut.\n\nOn-screen text: Not a finished cut\n\n#HairStylist #Hairstylist #Haircut",
    },
  ],
  'pest-control': [
    {
      caption:
        "Walked the outside of the house today. Foundation line and the eaves are in the shot. I'm not saying the house is clear. DM us 'QUOTE' and tell us what you're seeing.",
      dm: 'Thanks for the message. What are you seeing, and is it inside, outside, or both?',
      gbp: "We walked the foundation and the eaves. I'm not saying the house is clear. Call and tell us what you're seeing.",
      nextdoor:
        "Walked the outside of this house. Foundation and eaves. I'm not saying it's clear. Message us what you're seeing.",
      tiktok:
        "Walked the foundation and the eaves.\n\nOn-screen text: Not saying it's clear\n\n#PestControl #LocalPestControl #PestService",
    },
    {
      caption:
        "On site, and this photo doesn't show what we treated. We'll go off what you found. DM us 'QUOTE' and tell us inside, outside, or both.",
      dm: 'Thanks for reaching out. Inside, outside, or both, and what are you finding?',
      gbp: "We're on site. This photo doesn't show the treatment, and I'm not saying anything is gone. Call and tell us what you found.",
      nextdoor:
        "On site today. The photo doesn't show the treatment. Message us what you're finding. I'm not saying the house is clear.",
      tiktok:
        "On site. Not saying it's clear.\n\nOn-screen text: Not saying it's clear\n\n#PestControl #Exterminator #LocalPestControl",
    },
  ],
  handyman: [
    {
      caption:
        "Drill's on the dusty subfloor, scraps everywhere. That's the middle of the job, not the after photo. DM us 'CALL' and tell us what's on the list.",
      dm: 'Thanks for the message. Is this one item, or a list?',
      gbp: "Drill on a dusty subfloor, scraps around it. We're in the middle of the list. Call and tell us the first item.",
      nextdoor:
        "Mid-job today. Drill on the subfloor, scraps around it. Message us what's on your list.",
      tiktok:
        "Mid-job. Drill's still out.\n\nOn-screen text: Drill's still out\n\n#Handyman #LocalHandyman #HomeRepair",
    },
    {
      caption:
        "On site and this photo doesn't show the repair. Send the list anyway. DM us 'CALL' and start with the first thing.",
      dm: 'Thanks for reaching out. What is the first thing on the list?',
      gbp: "We're on site. This photo doesn't show the repair. Call and tell us the first item.",
      nextdoor:
        "On site today. The photo doesn't show the repair. Message us the first thing on the list.",
      tiktok:
        "On site. Send the list.\n\nOn-screen text: Send the list\n\n#Handyman #HomeRepair #LocalHandyman",
    },
  ],
  'pool-service': [
    {
      caption:
        "Water's bright and you can see the bottom. Deck, loungers, and the umbrella are all in the frame. DM us 'QUOTE' and tell us if you want a weekly stop or a one-time cleanup.",
      dm: 'Thanks for reaching out. Is this a weekly route or a one-time cleanup?',
      gbp: "The water is bright and clear. Deck, loungers, and an umbrella are in the frame. Learn more if you want a weekly stop.",
      nextdoor:
        "Stopped at this pool today. Water is bright and clear. Message us if you want a weekly visit or a cleanup.",
      tiktok:
        "Water's bright. You can see the bottom.\n\nOn-screen text: Water is bright\n\n#PoolService #PoolCleaning #LocalPoolService",
    },
    {
      caption:
        "On site for a pool stop, and this photo is a kitchen, not the water. We're not posting a clear pool we didn't service. DM us 'QUOTE' and tell us about yours.",
      dm: 'Thanks for the message. Weekly route, or a one-time cleanup after a storm?',
      gbp: "We're on a pool stop. This photo doesn't show the water, so we're not calling it done. Learn more and tell us about your pool.",
      nextdoor:
        "On site for a pool stop. The photo doesn't show the pool. Message us if you want a visit.",
      tiktok:
        "On site. Photo isn't the pool.\n\nOn-screen text: On site today\n\n#PoolService #LocalPoolService #PoolCleaning",
    },
  ],
  moving: [
    {
      caption:
        "Tape gun's out and this box is getting sealed before it goes anywhere. One room at a time. DM us 'QUOTE' with your moving date.",
      dm: 'Thanks for reaching out. What is the move date, and is this a local move?',
      gbp: "We're taping a cardboard box shut. Learn more and tell us the moving date.",
      nextdoor:
        "Taping boxes at this one today. Message us your date if you need a local move.",
      tiktok:
        "Tape gun's out. Box is getting sealed.\n\nOn-screen text: Sealing this box\n\n#Moving #LocalMovers #MovingDay",
    },
    {
      caption:
        "On site for a move and the photo is a kitchen, not the truck. We'll still pack it right. DM us 'QUOTE' and tell us the date.",
      dm: 'Thanks for the message. What is the date, and are there stairs?',
      gbp: "We're on a move today. This photo doesn't show the load, so we're not calling it packed. Learn more and send the date.",
      nextdoor:
        "On site for a move. The photo doesn't show the boxes. Message us your date.",
      tiktok:
        "On site for the move.\n\nOn-screen text: On site today\n\n#Moving #Movers #LocalMovers",
    },
  ],
};

export function tradeExamplesFor(tradeId: string): TradeExample[] {
  return EXAMPLES[tradeId] || [];
}

const GENERIC_GUIDANCE = [
  'This trade has no sample post. Write as the owner anyway. First person, we or I. Short sentences. One concrete detail from the note or the photo.',
  'Vary the ask. Put the keyword in a full sentence, with the quote mark closed. Do not end on "Need a QUOTE?" or "Want a QUOTE?". Do not say looking sharp, I always like seeing, or always feels good.',
  'Shape, mid-job: "We\'re in the middle of it. [one visible detail]. DM us \'KEYWORD\' and tell us what you need."',
  'Shape, done, only if the note says it is done: "This one is done. [the detail from the note]. Message us \'KEYWORD\' with the size of the job."',
  'Shape, unclear photo: "This shot does not show the finished work, so I am not calling it done. DM us \'KEYWORD\' and tell us what you need."',
  'Do not copy the brackets or the word KEYWORD. Use the real keyword for this trade and only facts from this job.',
].join('\n');

export function formatTradeExamples(tradeId: string): string {
  const examples = tradeExamplesFor(tradeId);
  if (examples.length === 0) return GENERIC_GUIDANCE;
  return examples
    .map((example, index) => {
      return [
        'Example ' + (index + 1) + ' for this trade only. Do not copy its facts. Match the voice: the owner, first person, short and specific. Vary the shape. Do not repeat problem, then description, then benefit. Do not copy "today", "Hey neighbors", "just finished", or a neighbor story unless that fact is on the allowed list.',
        'Caption: ' + example.caption,
        'DM: ' + example.dm,
        'Google: ' + example.gbp,
        'Nextdoor: ' + example.nextdoor,
        'TikTok: ' + example.tiktok,
      ].join('\n');
    })
    .join('\n\n');
}
