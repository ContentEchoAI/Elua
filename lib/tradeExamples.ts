// Gold-standard posts for the selected trade. The model should match the
// shape (hook, visible work, why a customer cares, then a plain CTA) and
// never copy the facts onto a different photo.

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
        'The front walk had disappeared under the beds. Dark mulch is in, the hedges are cut level, and the lawn is striped. That is the difference between a house that looks let go and one you are fine pulling up to.',
      dm: 'Thanks for the message. Is this the front, the back, or both, and is the lawn part of it?',
      gbp: 'The front beds had grown over the walk. Dark mulch, level hedges, and a striped lawn. Learn more if your front yard is getting away from you.',
      nextdoor:
        'The front beds on this house had swallowed the walk. Mulch is in, hedges are level, and the lawn is striped. Send a message if your front yard is heading the same way.',
      tiktok:
        'The walk had disappeared.\n\nOn-screen text: The walk was gone\n\n#Landscaping #LocalLandscaper #Mulch',
    },
    {
      caption:
        'You could not see the bed edges from the curb. They are cut back now, with fresh mulch and a clean mow line. It reads as a finished yard instead of a weekend that never happened.',
      dm: 'Thanks for reaching out. About how big is the yard, and is it the front, the back, or both?',
      gbp: 'Bed edges were gone from the curb. They are cut back, mulched, and the mow line is clean. Learn more if you want the front to look finished.',
      nextdoor:
        'This front yard had lost its bed edges. They are cut and mulched now. Message me if yours is in the same spot.',
      tiktok:
        'You could not see the bed edges.\n\nOn-screen text: The edges were gone\n\n#Landscaping #LocalLandscaper #YardWork',
    },
  ],
  'house-cleaning': [
    {
      caption:
        'The kitchen counters were buried. They are clear, the sink is scrubbed, and the floor is mopped. You can actually cook in there tonight.',
      dm: 'Thanks for the message. Which rooms need the most work, and is this a one-time clean?',
      gbp: 'Kitchen counters were buried. They are clear, the sink is scrubbed, and the floor is mopped. Book if you want the kitchen usable again.',
      nextdoor:
        'This kitchen had stuff on every counter. Counters are clear, sink is scrubbed, floor is mopped. Send a message if you want a room reset like that.',
      tiktok:
        'The counters were buried.\n\nOn-screen text: Counters were buried\n\n#HouseCleaning #LocalCleaning #KitchenReset',
    },
    {
      caption:
        'Before, the sink and the stove were the same job. Now the counters are wiped, the sink is empty, and the floor is done. It is a kitchen again, not a landing pad.',
      dm: 'Thanks for reaching out. How many bedrooms and baths, and which room is the worst?',
      gbp: 'The sink and the stove were both piled up. Counters are wiped and the floor is done. Learn more if the kitchen has gotten away from you.',
      nextdoor:
        'This kitchen had no clear counter. It is wiped down and the floor is mopped. Message me if you want the same reset.',
      tiktok:
        'No clear counter left.\n\nOn-screen text: No counter left\n\n#HouseCleaning #HomeCleaning #KitchenClean',
    },
  ],
  'auto-detailing': [
    {
      caption:
        'The black paint looked chalky in the driveway. Interior is reset and the paint has a gloss again. It looks like the car you meant to be driving.',
      dm: 'Thanks for the message. What vehicle is it, and do you want the interior, the exterior, or both?',
      gbp: 'Black paint had gone chalky. Interior reset and the gloss is back. Learn more if your car needs the same.',
      nextdoor:
        'This black sedan was chalky in the driveway. Interior is reset and the paint has a gloss. Send a message with the vehicle if you want the same.',
      tiktok:
        'The paint had gone chalky.\n\nOn-screen text: Paint had gone chalky\n\n#AutoDetailing #CarDetailing #LocalDetailer',
    },
    {
      caption:
        'The seats had a weekend in them. They are vacuumed, the console is wiped, and the paint is washed. It is a nicer drive home.',
      dm: 'Thanks for reaching out. Is this a car or a truck, and is the inside the main issue?',
      gbp: 'Seats had a weekend in them. Vacuumed, console wiped, paint washed. Learn more if the inside is the problem.',
      nextdoor:
        'This car had a weekend sitting in the seats. They are cleaned and the outside is washed. Message me the vehicle if you want it done.',
      tiktok:
        'The seats had a weekend in them.\n\nOn-screen text: Weekend still in the seats\n\n#AutoDetailing #CarDetailing #InteriorDetail',
    },
  ],
  roofing: [
    {
      caption:
        'The ridge on this ranch was the tired part. New ridge cap, straight courses, architectural shingles. From the driveway it finally looks like one roof.',
      dm: 'Thanks for the message. Is this a repair, a replacement, or a leak you want looked at?',
      gbp: 'The ridge on this ranch was worn out. New ridge cap and straight courses of architectural shingles. Learn more if your roof is the thing you keep looking at.',
      nextdoor:
        'This ranch had a tired ridge. New cap and straight shingle courses. Send a message if you want someone to look at yours.',
      tiktok:
        'The ridge was the tired part.\n\nOn-screen text: The ridge was tired\n\n#Roofing #LocalRoofer #Shingles',
    },
    {
      caption:
        'You could see the uneven courses from the street. They are straight now, with a new ridge. It is the part of the house people notice before the front door.',
      dm: 'Thanks for reaching out. What is going on, a leak, missing pieces, or a full replacement?',
      gbp: 'Uneven courses were visible from the street. They are straight, with a new ridge. Learn more if the roof is what you see first.',
      nextdoor:
        'The courses on this roof were uneven from the street. They are straight now. Message me if you want yours looked at.',
      tiktok:
        'You could see it from the street.\n\nOn-screen text: Uneven from the street\n\n#Roofing #Roofer #LocalRoofer',
    },
  ],
  plumbing: [
    {
      caption:
        'The old kitchen faucet had a drip you could hear. Pull-down is in, shutoffs are new, and the cabinet is dry. You can stand at the sink without thinking about it.',
      dm: 'Thanks for the message. Is this a leak, a faucet, or a clog?',
      gbp: 'The kitchen faucet dripped. New pull-down, new shutoffs, dry cabinet. Call if the sink is the thing you keep ignoring.',
      nextdoor:
        'This kitchen faucet dripped enough to hear. New pull-down is in and the cabinet is dry. Send a message if yours is doing the same.',
      tiktok:
        'You could hear the drip.\n\nOn-screen text: You could hear the drip\n\n#Plumbing #LocalPlumber #Faucet',
    },
    {
      caption:
        'The shutoff under the sink was stuck and the supply line was stained. Both are new, and the cabinet floor is dry. That is the part you do not want to find on a Saturday.',
      dm: 'Thanks for reaching out. Is water going somewhere it should not, or is this a fixture you want swapped?',
      gbp: 'Stuck shutoff and a stained supply line under the sink. Both are new and the cabinet is dry. Call if you have been avoiding that cabinet.',
      nextdoor:
        'Under this sink the shutoff was stuck. It is new and the cabinet is dry. Message me if you have been putting off looking under yours.',
      tiktok:
        'The shutoff was stuck.\n\nOn-screen text: Shutoff was stuck\n\n#Plumbing #Plumber #LocalPlumber',
    },
  ],
  electrical: [
    {
      caption:
        'The old panel cover was rusty and the breakers were a guess. New panel is in, the cover is on, and the labels are written. You can find the right breaker without a flashlight.',
      dm: 'Thanks for reaching out. Is this a panel, a fixture, or something that stopped working?',
      gbp: 'Rusty panel, unlabeled breakers. New panel, cover on, labels written. Call if you cannot tell which breaker is which.',
      nextdoor:
        'This panel cover was rusty and nothing was labeled. New panel is in and the labels are written. Send a message if yours looks like the before.',
      tiktok:
        'Nothing was labeled.\n\nOn-screen text: Nothing was labeled\n\n#Electrical #LocalElectrician #PanelUpgrade',
    },
    {
      caption:
        'The switch plate was cracked and the box was open. Plate is on and the device sits flush. Small thing, until you walk past it every day.',
      dm: 'Thanks for the message. Is it one device, or a list of things that quit?',
      gbp: 'Cracked plate, open box. The device sits flush now. Call if you have a switch or an outlet you have been avoiding.',
      nextdoor:
        'This switch plate was cracked and the box was open. It is closed up now. Message me if you have one like it.',
      tiktok:
        'The box was sitting open.\n\nOn-screen text: The box was open\n\n#Electrical #Electrician #LocalElectrician',
    },
  ],
  hvac: [
    {
      caption:
        'The old condenser was sitting crooked beside the house. New one is on a pad, the line set is covered, and the disconnect is mounted. It looks like it belongs there.',
      dm: 'Thanks for reaching out. Is the system not cooling, not heating, or is this a new install?',
      gbp: 'The condenser was crooked beside the house. New unit on a pad, line set covered, disconnect mounted. Call if the outdoor unit is the thing you keep looking at.',
      nextdoor:
        'This condenser was leaning beside the house. New one is on a pad with the line set covered. Send a message if yours is struggling or looks done.',
      tiktok:
        'It was sitting crooked.\n\nOn-screen text: Sitting crooked\n\n#HVAC #LocalHVAC #CoolingInstall',
    },
    {
      caption:
        'The line set was bare and the pad had sunk. Both are corrected on this cooling install. The outdoor unit is no longer the messy part of the side yard.',
      dm: 'Thanks for the message. Is the house not cooling, or are you replacing the outdoor unit?',
      gbp: 'Bare line set and a sunk pad. Covered line set and a level pad on this cooling install. Call if the outdoor unit needs a look.',
      nextdoor:
        'The line set on this house was bare and the pad had sunk. It is covered and level now. Message me if your outdoor unit looks rough.',
      tiktok:
        'The pad had sunk.\n\nOn-screen text: The pad had sunk\n\n#HVAC #AirConditioning #LocalHVAC',
    },
  ],
  painting: [
    {
      caption:
        'The living room walls had scuffs at switch height. Warm white is on, and the cut lines are tight around the trim. The room looks calm instead of tired.',
      dm: 'Thanks for the message. Is this one room, a few rooms, or the outside of the house?',
      gbp: 'Scuffs at switch height in the living room. Warm white is on, with tight cut lines at the trim. Learn more if the walls are what date the room.',
      nextdoor:
        'This living room had scuffs all along the switches. Warm white, tight lines at the trim. Send a message if a room in your house looks the same.',
      tiktok:
        'Scuffs at switch height.\n\nOn-screen text: Scuffs at the switches\n\n#Painting #LocalPainter #InteriorPainting',
    },
    {
      caption:
        'The trim and the wall were the same dingy color. The wall is a clean warm white and the cut line is sharp. It is the fastest way a room starts to look cared for.',
      dm: 'Thanks for reaching out. Which rooms, and are the ceilings part of it?',
      gbp: 'Trim and wall had gone the same dingy color. Warm white wall, sharp cut line. Learn more if a room needs a fresh coat.',
      nextdoor:
        'The wall and the trim in this room had gone the same color. Wall is warm white and the line at the trim is sharp. Message me if you want a room done.',
      tiktok:
        'Wall and trim were the same color.\n\nOn-screen text: Same dingy color\n\n#Painting #HousePainting #LocalPainter',
    },
  ],
  'pressure-washing': [
    {
      caption:
        'The driveway had a dark water line you could see from the street. It is gone, and the concrete reads even. That line is what makes a house look older than it is.',
      dm: 'Thanks for the message. Is this a driveway, a walk, siding, or something else?',
      gbp: 'A dark water line showed from the street. The concrete driveway is even now. Learn more if the driveway is the first thing people see.',
      nextdoor:
        'This driveway had a dark line you could see from the street. It is washed off. Send a message if yours has the same line.',
      tiktok:
        'You could see the line from the street.\n\nOn-screen text: The line showed from the street\n\n#PressureWashing #LocalPressureWashing #DrivewayWash',
    },
    {
      caption:
        'The front walk was darker than the steps. Both are washed and the concrete matches. Small thing, until you look at the front of the house.',
      dm: 'Thanks for reaching out. How much concrete, and is siding part of it?',
      gbp: 'The walk was darker than the steps. Both are washed and they match. Learn more if the front concrete looks stained.',
      nextdoor:
        'The walk and the steps did not match. They are both washed now. Message me if your front walk looks tired.',
      tiktok:
        'The walk was darker than the steps.\n\nOn-screen text: Walk darker than the steps\n\n#PressureWashing #PowerWashing #LocalPressureWashing',
    },
  ],
  'nails-and-salons': [
    {
      caption:
        'Short almond, soft pink, thin chrome tip. One accent nail carries a few gold flecks. It is the kind of set you can wear to work and still notice when you reach for your keys.',
      dm: 'Thanks for the message. Do you want this length again, or shorter next time?',
      gbp: 'Short almond nails in soft pink with a thin chrome tip and one gold-fleck accent. Book if you want a set you can actually wear.',
      nextdoor:
        'Short almond set, soft pink, thin chrome tip, one accent nail with gold flecks. Send a message if you want something you can wear every day.',
      tiktok:
        'Short almond, soft pink, chrome tip.\n\nOn-screen text: Short almond, chrome tip\n\n#NailSalon #NailTech #LocalNails',
    },
    {
      caption:
        'The last set had grown out at the cuticle. This one is a clean short square in a milky pink. It looks done, not halfway through the month.',
      dm: 'Thanks for reaching out. Do you want the same shape, or something shorter?',
      gbp: 'Grown-out cuticle, now a short square in milky pink. Book if you want the set to look finished again.',
      nextdoor:
        'This set had grown out at the cuticle. It is a short square in milky pink now. Message me if you want a set that looks finished.',
      tiktok:
        'Grown out at the cuticle.\n\nOn-screen text: Grown out at the cuticle\n\n#NailSalon #NailTech #Manicure',
    },
  ],
  'hair-stylists': [
    {
      caption:
        'The ends were a different color than the roots she actually lives with. Lived-in balayage, blunt cut, hair falling past the shoulders. It looks like her hair, just finished.',
      dm: 'Thanks for reaching out. Are you thinking color, a cut, or both?',
      gbp: 'Ends did not match the roots. Lived-in balayage and a blunt cut, past the shoulders. Book if you want color that looks like it belongs on you.',
      nextdoor:
        'The ends on this one did not match the roots. Balayage and a blunt cut, past the shoulders. Send a message if you want color or a cut.',
      tiktok:
        'The ends did not match the roots.\n\nOn-screen text: Ends did not match\n\n#HairStylist #LocalStylist #HairColor',
    },
    {
      caption:
        'Too much hair around the face, and the length had no shape. The cut is blunt and the color is soft. She can put it down and leave.',
      dm: 'Thanks for the message. Is the cut the main thing, or do you want color too?',
      gbp: 'No shape at the length, too much hair at the face. Blunt cut, soft color. Book if you want a haircut you do not have to fight.',
      nextdoor:
        'This cut had no shape and too much hair at the face. It is blunt now, with a soft color. Message me if you want a cut or color.',
      tiktok:
        'No shape at the length.\n\nOn-screen text: No shape at the length\n\n#HairStylist #Hairstylist #Haircut',
    },
  ],
  'pest-control': [
    {
      caption:
        'They were seeing them along the back door. I walked the foundation and treated the entry points. That is the outside path. I am not saying the house is clear.',
      dm: 'Thanks for the message. What are you seeing, and is it inside, outside, or both?',
      gbp: 'Activity along the back door. Foundation walk and entry points treated. Call if you are seeing the same thing and want it checked.',
      nextdoor:
        'This house was seeing pests along the back door. I treated the entry points along the foundation. Send a message and tell me what you are seeing. I am not saying the house is clear.',
      tiktok:
        'Along the back door.\n\nOn-screen text: Along the back door\n\n#PestControl #LocalPestControl #PestService',
    },
    {
      caption:
        'The eaves and the foundation line were the spots to treat. That is where they travel. I am not saying the house is clear.',
      dm: 'Thanks for reaching out. Inside, outside, or both, and what are you finding?',
      gbp: 'Treated the eaves and the foundation line, where pests travel. Call and tell me what you are seeing.',
      nextdoor:
        'Treated the eaves and the foundation on this one. That is the path they use. Message me what you are seeing. I am not saying they are gone.',
      tiktok:
        'The foundation line was the path.\n\nOn-screen text: Foundation was the path\n\n#PestControl #Exterminator #LocalPestControl',
    },
  ],
  handyman: [
    {
      caption:
        'There was a hole in the drywall right where the door handle hits. Patched and painted to the wall. You stop seeing it every time you walk in.',
      dm: 'Thanks for the message. Is this one item, or a list?',
      gbp: 'Drywall hole where the door handle hits. Patched and painted to the wall. Call if you have a punch list sitting there.',
      nextdoor:
        'The door handle had punched a hole in this wall. It is patched and painted. Send a message if you have one repair or a whole list.',
      tiktok:
        'The handle had punched a hole.\n\nOn-screen text: Handle punched a hole\n\n#Handyman #LocalHandyman #HomeRepair',
    },
    {
      caption:
        'The loose hinge had the door dragging. It is tight and the door swings clear. One of those fixes you feel every time you close it.',
      dm: 'Thanks for reaching out. What is the first thing on the list?',
      gbp: 'Loose hinge, door was dragging. Hinge is tight and the door swings clear. Call if you have a door or a punch-list item.',
      nextdoor:
        'This door was dragging on a loose hinge. It swings clear now. Message me if you have a small repair that has been waiting.',
      tiktok:
        'The door was dragging.\n\nOn-screen text: The door was dragging\n\n#Handyman #HomeRepair #LocalHandyman',
    },
  ],
  'pool-service': [
    {
      caption:
        'The water had gone dull and the basket was packed. Skimmed, basket emptied, water is clear. It looks like a pool you would get in.',
      dm: 'Thanks for reaching out. Is this a weekly route or a one-time cleanup?',
      gbp: 'Dull water and a packed basket. Skimmed, basket emptied, water is clear. Learn more if the pool does not look swimmable.',
      nextdoor:
        'This pool had gone dull and the basket was full. It is skimmed and the water is clear. Send a message if yours needs a visit or a weekly stop.',
      tiktok:
        'The water had gone dull.\n\nOn-screen text: Water had gone dull\n\n#PoolService #PoolCleaning #LocalPoolService',
    },
    {
      caption:
        'Leaves were sitting on the steps. They are out, the basket is empty, and the water is clear enough to see the floor. That is the whole point of having the pool.',
      dm: 'Thanks for the message. Weekly route, or a one-time cleanup after a storm?',
      gbp: 'Leaves on the steps. They are out, the basket is empty, and you can see the floor. Learn more if the pool needs a cleanup.',
      nextdoor:
        'Leaves were on the steps of this pool. Basket is empty and you can see the floor. Message me if you want a cleanup or a weekly stop.',
      tiktok:
        'Leaves on the steps.\n\nOn-screen text: Leaves on the steps\n\n#PoolService #LocalPoolService #PoolCleaning',
    },
  ],
  moving: [
    {
      caption:
        'The truck is at the curb and the first room is wrapped. Boxes are stacked, furniture is padded. Moving day is less chaotic when the truck is already loaded in order.',
      dm: 'Thanks for reaching out. What is the move date, and is this a local move?',
      gbp: 'Truck at the curb, first room wrapped, boxes stacked. Learn more if you have a move date and want it loaded in order.',
      nextdoor:
        'Truck is at the curb and the furniture is wrapped. Boxes are stacked in the first room. Send a message with your date if you need a local move.',
      tiktok:
        'Truck is at the curb.\n\nOn-screen text: Truck at the curb\n\n#Moving #LocalMovers #MovingDay',
    },
    {
      caption:
        'The couch was the piece everyone dreads. It is wrapped and it is on the truck, not stuck in the stairwell. That is the part of moving day that usually goes wrong.',
      dm: 'Thanks for the message. What is the date, and are there stairs?',
      gbp: 'The couch is wrapped and on the truck, not stuck in the stairwell. Learn more if you have a move date.',
      nextdoor:
        'The couch on this move is wrapped and on the truck. Send a message with your date if you need movers.',
      tiktok:
        'The couch was the hard piece.\n\nOn-screen text: The couch was the hard one\n\n#Moving #Movers #LocalMovers',
    },
  ],
};

export function tradeExamplesFor(tradeId: string): TradeExample[] {
  return EXAMPLES[tradeId] || [];
}

export function formatTradeExamples(tradeId: string): string {
  const examples = tradeExamplesFor(tradeId);
  if (examples.length === 0) return '';
  return examples
    .map((example, index) => {
      return [
        'Example ' + (index + 1) + ' for this trade only. Do not copy its facts. Copy the shape: a first line about the problem or the result you can see, then the concrete work, then one plain sentence about why a customer cares, with no price and no guarantee.',
        'Caption: ' + example.caption,
        'DM: ' + example.dm,
        'Google: ' + example.gbp,
        'Nextdoor: ' + example.nextdoor,
        'TikTok: ' + example.tiktok,
      ].join('\n');
    })
    .join('\n\n');
}
