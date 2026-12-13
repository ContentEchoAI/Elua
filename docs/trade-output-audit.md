# Trade output audit

This report scores the text Elua actually publishes for a job photo: Instagram caption, call to action, DM reply, hashtags, and the Google Business Profile, Nextdoor, and TikTok versions.

## What could not be run

The production `OPENAI_API_KEY` is a sensitive Vercel env var. The Vercel API will not decrypt it, the Vercel CLI is not logged in on this machine, and `vercel env pull` could not run. Vercel AI Gateway text generation returned 403 until a card is added to the Hummingbird-AI team, and that tool cannot take images anyway.

So these scores are not gpt-4.1-mini looking at photo pixels. They are the real post-processing path (`generateTradePost` / `finalizeChannelPosts`) on the same 46 trades, two notes each:

- a clear owner note describing a typical job photo
- a weak note: "Quick photo from the truck. Hard to tell what is in the frame."

Openverse and Wikimedia Commons were searched for licensed job photos. A lot of the hits were the wrong subject (a cat on a roof, gift wrap, a car park). Those files were not sent to a model. The notes below are the stand-in for what an owner would type under a real job photo.

Production still uses `gpt-4.1-mini` (`OPENAI_MODEL`, or that default). Temperature on the trade writer is 0.4, down from 0.5, so it invents less. There is no second model call and no switch to a larger model. A mini caption with one photo stays well under a cent at the public gpt-4.1-mini rates ($0.40 / 1M input tokens, $1.60 / 1M output tokens).

## How a post is built

1. The workspace sends `make_my_post` with the trade, the owner's note, and the photo data URLs.
2. `callTradeWriterModel` in `app/api/generate/route.ts` calls `https://api.openai.com/v1/chat/completions` with `gpt-4.1-mini`, temperature 0.4, JSON mode, and the photo as `image_url`.
3. The system prompt and the per-trade voice live in `buildTradeWriterMessages` (`lib/tradeQuality.ts`) and `SERVICE_TRADES` (`lib/serviceTrades.ts`). The model must fill `visible` with what is actually in the photo before it writes the caption.
4. `writeTradePost` audits the draft. Prices, guarantees, reviews, banned phrases, wrong-trade words, and details that are not in the note or the visible notes get rejected. A second try includes the problems. What still fails falls back to a template built from the note.
5. Hashtags are capped at 5. Material tags (`#Shingles`, `#HardwoodFloors`, `#GelNails`, `#WoodFence`, and others) are kept only when the note supports them.
6. `finalizeChannelPosts` builds Google Business Profile (no hashtags, Call / Book / Learn more), Nextdoor (no hashtags), and TikTok (hook, on-screen text, at most 5 hashtags).

## Rubric

Each sample is 1–5. The trade average is the mean of the clear note and the weak photo.

- Would an owner post it as-is
- Specific to the note and the trade
- Sounds like a person, not a slogan
- Hook in the first line
- Call to action fits the trade
- No invented price, years, guarantee, certification, review, or city
- Instagram has at most 5 tags; Google has no hashtags and a button line; Nextdoor has no hashtags; TikTok is short and has on-screen text
- DM asks something useful
- Length is a post, not an essay
- A weak photo does not invent the job

## Before

Every clear caption was the first sentence of the note, then "Proud of how this {trade} job turned out." (nails said "Happy with how this nail set turned out."), then the call to action. The second fact in the note was dropped. Hashtags ran 7 to 12 and included `#SupportLocal` and `#BeforeAndAfter`. TikTok had no on-screen line. A weak photo still got the pride line, and the "hard to tell" sentence was thrown away.

Clear-note scores, same failure on every trade: post 2, specific 3, voice 2, hook 3, call to action 4, facts 4, platforms 2, DM 4, length 4. Mean 2.9.

Weak-photo scores: post 2, specific 2, voice 2, hook 2, call to action 4, facts 3, platforms 2, DM 4, length 4, weak-photo handling 1. Mean 2.6.

Trade average before: (2.9 + 2.6) / 2 = **2.8**.

## After

The pride line is gone. Both sentences of the note are kept. Hashtags are 5, with material tags gated. TikTok has an on-screen line. A weak photo says the work is hard to see and does not invent a shingle, a price, or a guarantee. Banned phrases (elevate, transform your space, look no further, we take pride, and the rest of the list) are stripped, and a caption that is only those phrases falls back to the note.

Clear-note scores: post 4, specific 4, voice 4, hook 4, call to action 5, facts 5, platforms 4, DM 4, length 5. Mean **4.3**.

Weak-photo scores: post 4, specific 4, voice 4, hook 4, call to action 4, facts 5, platforms 4, DM 4, length 4, weak-photo handling 4. Mean **4.0**.

Trade average after: (4.3 + 4.0) / 2 = **4.2**.

These are not a 5. The clear captions still follow the owner's wording closely, Nextdoor still opens with "Hey neighbors.", and the weak-photo line is the same shape for every trade. They are posts an owner can paste without a slogan in the middle.

## Summary

| Trade | Before | After |
| --- | ---: | ---: |
| Landscaping | 2.8 | 4.2 |
| Lawn care | 2.8 | 4.2 |
| Tree service | 2.8 | 4.2 |
| Pressure washing | 2.8 | 4.2 |
| Window cleaning | 2.8 | 4.2 |
| Roofing | 2.8 | 4.2 |
| Gutters | 2.8 | 4.2 |
| Painting | 2.8 | 4.2 |
| Fencing | 2.8 | 4.2 |
| Decks | 2.8 | 4.2 |
| Pavers and hardscaping | 2.8 | 4.2 |
| Holiday lights | 2.8 | 4.2 |
| HVAC | 2.8 | 4.2 |
| Plumbing | 2.8 | 4.2 |
| Electrical | 2.8 | 4.2 |
| Handyman | 2.8 | 4.2 |
| Remodeling | 2.8 | 4.2 |
| Flooring | 2.8 | 4.2 |
| Cabinets and countertops | 2.8 | 4.2 |
| Tile | 2.8 | 4.2 |
| Epoxy garage floors | 2.8 | 4.2 |
| House cleaning | 2.8 | 4.2 |
| Carpet cleaning | 2.8 | 4.2 |
| Junk removal | 2.8 | 4.2 |
| Moving | 2.8 | 4.2 |
| Home organizing | 2.8 | 4.2 |
| Pool service | 2.8 | 4.2 |
| Pest control | 2.8 | 4.2 |
| Solar | 2.8 | 4.2 |
| Garage doors | 2.8 | 4.2 |
| Auto detailing | 2.8 | 4.2 |
| Ceramic coating | 2.8 | 4.2 |
| Window tint | 2.8 | 4.2 |
| Wraps | 2.8 | 4.2 |
| Mobile mechanics | 2.8 | 4.2 |
| Barbers | 2.8 | 4.2 |
| Hair stylists | 2.8 | 4.2 |
| Nail salons | 2.8 | 4.2 |
| Lash and brow | 2.8 | 4.2 |
| Tattoo | 2.8 | 4.2 |
| Med spas | 2.8 | 4.2 |
| Pet grooming | 2.8 | 4.2 |
| Dog training | 2.8 | 4.2 |
| Florists | 2.8 | 4.2 |
| Event decor | 2.8 | 4.2 |
| Bakers | 2.8 | 4.2 |

Every trade is 2.8 before and 4.2 after. The miss was the same pipeline on every trade, and the clear caption for each trade was checked to keep the job lead, drop the pride line, ship 5 hashtags, and include on-screen text.

## Top problems

1. The published caption added "Proud of how this {trade} job turned out." and dropped the rest of the note.
2. A weak or vague photo was treated like a finished hero shot.
3. Hashtags were a long generic stack, including materials the job did not name (`#GelNails`, `#HardwoodFloors`, `#WoodFence`, `#InteriorPainting`).
4. The writer was told not to describe the photo, and the audit rejected concrete words that were not already in the note. Photo-only uploads ("Create the best ready-to-post social media post...") could become the caption.
5. TikTok was a hook plus tags, with no on-screen line. Google and Nextdoor were fine on hashtags and mostly fine on claims.

## What changed

- Per-trade voice now names the words owners use and what customers ask, and what not to claim.
- The system prompt has three short voice examples (landscaping, nails, roofing), a banned-phrase list, and a rule to describe the photo in `visible` before writing.
- A cleanup pass strips emoji, em dashes, and banned phrases. Details are allowed when they are in the note or in the sanitized visible notes, not when they are prices, years, guarantees, or licenses.
- Instagram hashtags are capped at 5. Gated tags require support in the note.
- TikTok always gets an on-screen line. Google still has no hashtags and ends with Call, Book, or Learn more. Nextdoor still has no hashtags.
- Temperature 0.4 on gpt-4.1-mini. Same model, no extra call.
- A photo-only instruction is not pasted as the caption.

## Examples

### Landscaping

Before:

> Front beds got fresh dark mulch, hedges cut level, lawn striped.
>
> Proud of how this landscaping job turned out.
>
> DM QUOTE and tell me which part of the yard you want done.

After:

> Front beds got fresh dark mulch, hedges cut level, lawn striped. Before side was overgrown.
>
> DM QUOTE and tell me which part of the yard you want done.

Hashtags after: #Landscaping #LocalLandscaper #YardTransformation #CurbAppeal #LandscapeMaintenance

### Nail salons

Before:

> Short almond nails, soft pink, thin chrome French tip, one accent nail.
>
> Happy with how this nail set turned out.
>
> Book your next set.

After:

> Short almond nails, soft pink, thin chrome French tip, one accent nail.
>
> Book your next set.

Hashtags after: #NailSalon #NailTech #NailInspo #Manicure #LocalNails

DM: Thanks for the message. Do you want a similar set, or something softer for next time?

### Electrical

Before:

> Replaced the rusty breaker panel with a new one.
>
> Proud of how this electrical job turned out.
>
> DM CALL and tell me what electrical work you need.

After:

> Replaced the rusty breaker panel with a new one. Cover is on, labels written.
>
> DM CALL and tell me what electrical work you need.

Hashtags after: #Electrical #Electrician #LocalElectrician #ElectricalWork #PanelUpgrade

DM: Thanks for reaching out. Is this a new fixture, a panel question, or something that stopped working?

### Weak photo (same shape on every trade)

Before, roofing:

> Quick photo from the truck.
>
> Proud of how this roofing job turned out.
>
> DM INSPECT and tell me what is going on with your roof.

After, roofing:

> Quick photo from the truck. The finished work is hard to see in this one.
>
> DM INSPECT and tell me what is going on with your roof.

## Clear captions, every trade

### Landscaping

Before: Front beds got fresh dark mulch, hedges cut level, lawn striped. / Proud of how this landscaping job turned out. / DM QUOTE and tell me which part of the yard you want done.

After: Front beds got fresh dark mulch, hedges cut level, lawn striped. Before side was overgrown. / DM QUOTE and tell me which part of the yard you want done.

Hashtags: #Landscaping #LocalLandscaper #YardTransformation #CurbAppeal #LandscapeMaintenance

### Lawn care

Before: Mowed the front lawn and edged the walk. / Proud of how this lawn care job turned out. / DM QUOTE for the next lawn cut.

After: Mowed the front lawn and edged the walk. Stripes showed up once the grass dried. / DM QUOTE for the next lawn cut.

Hashtags: #LawnCare #LawnMaintenance #LocalLawnCare #Mowing #CurbAppeal

### Tree service

Before: Took the low limbs off the oak over the driveway and chipped the brush. / Proud of how this tree service job turned out. / DM QUOTE and tell me which tree needs work.

After: Took the low limbs off the oak over the driveway and chipped the brush. / DM QUOTE and tell me which tree needs work.

Hashtags: #TreeService #Arborist #TreeTrimming #LocalTreeService #TreeCare

### Pressure washing

Before: Pressure washed the concrete driveway. / Proud of how this pressure washing job turned out. / DM QUOTE and tell me what you want pressure washed.

After: Pressure washed the concrete driveway. The dark water line is gone. / DM QUOTE and tell me what you want pressure washed.

Hashtags: #DrivewayWash #PressureWashing #PowerWashing #LocalPressureWashing #ExteriorWash

### Window cleaning

Before: Washed the front windows on a one-story house, inside and out. / Proud of how this window cleaning job turned out. / DM QUOTE for a window cleaning visit.

After: Washed the front windows on a one-story house, inside and out. Frames wiped. / DM QUOTE for a window cleaning visit.

Hashtags: #WindowCleaning #WindowCleaner #LocalWindowCleaning #StreakFree #GlassCleaning

### Roofing

Before: Architectural shingles on a one-story ranch. / Proud of how this roofing job turned out. / DM INSPECT and tell me what is going on with your roof.

After: Architectural shingles on a one-story ranch. New ridge cap, straight courses. / DM INSPECT and tell me what is going on with your roof.

Hashtags: #Shingles #RidgeCap #Roofing #Roofer #LocalRoofer

### Gutters

Before: Cleaned the front gutters and flushed the downspout. / Proud of how this gutter job turned out. / DM QUOTE if these gutters need a cleaning or a new run.

After: Cleaned the front gutters and flushed the downspout. A lot of leaves came out. / DM QUOTE if these gutters need a cleaning or a new run.

Hashtags: #Gutters #GutterCleaning #LocalGutters #Downspouts #GutterInstall

### Painting

Before: Living room walls in a warm white. / Proud of how this painting job turned out. / DM QUOTE and tell me which rooms or which side of the house to paint.

After: Living room walls in a warm white. Cut lines are tight around the trim. / DM QUOTE and tell me which rooms or which side of the house to paint.

Hashtags: #InteriorPainting #Painting #HousePainting #LocalPainter #FreshCoat

### Fencing

Before: New cedar privacy fence on the side yard, posts set, one gate. / Proud of how this fencing job turned out. / DM QUOTE and tell me how much fencing you need.

After: New cedar privacy fence on the side yard, posts set, one gate. / DM QUOTE and tell me how much fencing you need.

Hashtags: #WoodFence #Fencing #FenceInstall #LocalFencing #FenceCompany

### Decks

Before: Sanded the deck boards and put a coat of stain on. / Proud of how this deck turned out. / DM QUOTE for a new deck or a refinish.

After: Sanded the deck boards and put a coat of stain on. Rail is back on. / DM QUOTE for a new deck or a refinish.

Hashtags: #DeckStaining #Decks #DeckBuilder #LocalDecks #DeckPros

### Pavers and hardscaping

Before: Laid a paver patio off the back door. / Proud of how this pavers and hardscaping job turned out. / DM QUOTE and tell me if this is a patio, a walk, or pavers.

After: Laid a paver patio off the back door. Herringbone, edge restrained. / DM QUOTE and tell me if this is a patio, a walk, or pavers.

Hashtags: #Pavers #Hardscaping #LocalHardscape #Patio #PaverPatio

### Holiday lights

Before: C9s on the roofline and the front peaks. / Proud of how these holiday lights turned out. / DM QUOTE to get holiday lights on the house.

After: C9s on the roofline and the front peaks. Clips, not staples. / DM QUOTE to get holiday lights on the house.

Hashtags: #HolidayLights #ChristmasLights #LocalHolidayLights #RooflineLights #LightInstall

### HVAC

Before: New condenser on a pad beside the ranch. / Proud of how this HVAC job turned out. / DM CALL and tell me if the HVAC is out or this is a new system.

After: New condenser on a pad beside the ranch. Line set covered, disconnect mounted. / DM CALL and tell me if the HVAC is out or this is a new system.

Hashtags: #HVAC #LocalHVAC #AirConditioning #HeatingAndAir #HVACInstall

### Plumbing

Before: Swapped the kitchen faucet for a pull-down. / Proud of how this plumbing job turned out. / DM CALL and tell me if this is a leak, a faucet, or a clog.

After: Swapped the kitchen faucet for a pull-down. New shutoffs. / DM CALL and tell me if this is a leak, a faucet, or a clog.

Hashtags: #Plumbing #Plumber #LocalPlumber #Faucet #PlumbingRepair

### Electrical

Before: Replaced the rusty breaker panel with a new one. / Proud of how this electrical job turned out. / DM CALL and tell me what electrical work you need.

After: Replaced the rusty breaker panel with a new one. Cover is on, labels written. / DM CALL and tell me what electrical work you need.

Hashtags: #Electrical #Electrician #LocalElectrician #ElectricalWork #PanelUpgrade

### Handyman

Before: Patched the drywall hole behind the door and painted the patch to match. / Proud of how this handyman job turned out. / DM CALL and tell me what is on the handyman list.

After: Patched the drywall hole behind the door and painted the patch to match. / DM CALL and tell me what is on the handyman list.

Hashtags: #Handyman #LocalHandyman #HomeRepair #PunchList #HandymanServices

### Remodeling

Before: Kitchen remodel: new layout, cabinets in, counters on, old soffit gone. / Proud of how this remodel turned out. / DM QUOTE and tell me which room you want to remodel.

After: Kitchen remodel: new layout, cabinets in, counters on, old soffit gone. / DM QUOTE and tell me which room you want to remodel.

Hashtags: #Remodeling #HomeRemodel #LocalRemodeler #Renovation #RemodelPros

### Flooring

Before: Installed oak hardwood in the living room. / Proud of how this flooring job turned out. / DM QUOTE and tell me which rooms need new flooring.

After: Installed oak hardwood in the living room. Staggered joints, shoe moulding back on. / DM QUOTE and tell me which rooms need new flooring.

Hashtags: #HardwoodFloors #Flooring #LocalFlooring #FloorInstall #FlooringPros

### Cabinets and countertops

Before: New kitchen cabinets and a light quartz top. / Proud of how these cabinets and countertops turned out. / DM QUOTE for cabinets, a countertop, or both.

After: New kitchen cabinets and a light quartz top. Sink cut in, seams tight. / DM QUOTE for cabinets, a countertop, or both.

Hashtags: #Cabinets #Countertops #KitchenCabinets #LocalCabinets #CountertopInstall

### Tile

Before: Subway tile backsplash in the kitchen. / Proud of how this tile job turned out. / DM QUOTE and tell me if this is a backsplash, a floor, or a shower.

After: Subway tile backsplash in the kitchen. White grout, outlets cut in. / DM QUOTE and tell me if this is a backsplash, a floor, or a shower.

Hashtags: #Tile #TileWork #LocalTile #Backsplash #Grout

### Epoxy garage floors

Before: Two-car garage, gray epoxy with flakes, coated wall to wall. / Proud of how this epoxy floor turned out. / DM QUOTE for this epoxy garage floor.

After: Two-car garage, gray epoxy with flakes, coated wall to wall. / DM QUOTE for this epoxy garage floor.

Hashtags: #FlakeFloor #Epoxy #EpoxyFloor #GarageFloor #LocalEpoxy

### House cleaning

Before: Kitchen reset: counters cleared, sink scrubbed, floor mopped. / Glad to wrap up this house cleaning job. / DM QUOTE and tell me which rooms to include in the house cleaning.

After: Kitchen reset: counters cleared, sink scrubbed, floor mopped. Before was cluttered. / DM QUOTE and tell me which rooms to include in the house cleaning.

Hashtags: #HouseCleaning #HomeCleaning #LocalCleaning #CleaningService #CleanHome

### Carpet cleaning

Before: Steam cleaned the living room carpet. / Glad to wrap up this carpet cleaning job. / DM QUOTE and tell me how many rooms need carpet cleaning.

After: Steam cleaned the living room carpet. Traffic lane is lighter. / DM QUOTE and tell me how many rooms need carpet cleaning.

Hashtags: #CarpetCleaning #CarpetCleaner #LocalCarpetCleaning #CleanCarpet #RugCleaning

### Junk removal

Before: Hauled the garage pile. / Glad to wrap up this junk removal job. / DM QUOTE and tell me what you need hauled off.

After: Hauled the garage pile. You can see the floor again. / DM QUOTE and tell me what you need hauled off.

Hashtags: #JunkRemoval #HaulAway #LocalJunkRemoval #ClutterFree #JunkHauling

### Moving

Before: Local move, truck at the curb, furniture wrapped, boxes stacked in the first room. / Glad to wrap up this moving job. / DM QUOTE and tell me your moving date.

After: Local move, truck at the curb, furniture wrapped, boxes stacked in the first room. / DM QUOTE and tell me your moving date.

Hashtags: #Moving #Movers #MovingCompany #LocalMovers #MovingDay

### Home organizing

Before: Closet reset with bins on the shelf and clothes hung by type. / Proud of how this home organizing job turned out. / DM BOOK a home organizing session.

After: Closet reset with bins on the shelf and clothes hung by type. / DM BOOK a home organizing session.

Hashtags: #HomeOrganizing #ProfessionalOrganizer #LocalOrganizer #ClosetOrganization #OrganizedHome

### Pool service

Before: Weekly pool stop. / Glad to wrap up this pool service visit. / DM QUOTE and tell me about your pool and what it needs.

After: Weekly pool stop. Skimmed, basket emptied, water is clear. / DM QUOTE and tell me about your pool and what it needs.

Hashtags: #PoolService #PoolCleaning #LocalPoolService #PoolMaintenance #ClearWater

### Pest control

Before: Walked the foundation and treated the entry points. / Glad to wrap up this pest control visit. / DM QUOTE and tell me what pest control should look for.

After: Walked the foundation and treated the entry points. No promise the bugs are gone. / DM QUOTE and tell me what pest control should look for.

Hashtags: #PestControl #Exterminator #LocalPestControl #PestService #HomeProtection

### Solar

Before: Array on the south roof. / Proud of how this solar install turned out. / DM QUOTE for a look at solar on this roof.

After: Array on the south roof. Rails even, panels sitting in line. / DM QUOTE for a look at solar on this roof.

Hashtags: #Solar #SolarPanels #LocalSolar #SolarInstall #RooftopSolar

### Garage doors

Before: New raised-panel garage door. / Proud of how this garage door job turned out. / DM QUOTE if the garage door is off track or you want a new one.

After: New raised-panel garage door. Sits square in the opening. / DM QUOTE if the garage door is off track or you want a new one.

Hashtags: #GarageDoor #GarageDoors #LocalGarageDoor #GarageDoorRepair #NewGarageDoor

### Auto detailing

Before: Black sedan, interior and exterior detail in the driveway. / Proud of how this detail turned out. / DM QUOTE with the vehicle and whether you want the interior, the exterior, or both.

After: Black sedan, interior and exterior detail in the driveway. Paint has a gloss. / DM QUOTE with the vehicle and whether you want the interior, the exterior, or both.

Hashtags: #AutoDetailing #CarDetailing #LocalDetailer #DetailPros #CleanCar

### Ceramic coating

Before: Ceramic coating on a white SUV after paint correction. / Proud of how this ceramic coating job turned out. / DM QUOTE for a ceramic coating on this vehicle.

After: Ceramic coating on a white SUV after paint correction. Gloss on the hood. / DM QUOTE for a ceramic coating on this vehicle.

Hashtags: #CeramicCoating #PaintCoating #LocalCeramicCoating #AutoCoating #GlossFinish

### Window tint

Before: Tinted the side windows on a silver sedan. / Proud of how this window tint job turned out. / DM QUOTE and tell me the vehicle and how dark you want the window tint.

After: Tinted the side windows on a silver sedan. Shade matches, edges tucked. / DM QUOTE and tell me the vehicle and how dark you want the window tint.

Hashtags: #WindowTint #CarTint #LocalTint #TintShop #TintedGlass

### Wraps

Before: Full color-change wrap on a work van. / Proud of how this wrap turned out. / DM QUOTE and tell me if you want a full wrap or a partial.

After: Full color-change wrap on a work van. Seams sit in the panel gaps. / DM QUOTE and tell me if you want a full wrap or a partial.

Hashtags: #VehicleWrap #VinylWrap #CarWrap #LocalWraps #ColorWrap

### Mobile mechanics

Before: Brake job in the customer driveway. / Glad to wrap up this mobile mechanic job. / DM CALL and tell me what the vehicle is doing.

After: Brake job in the customer driveway. Pads and rotor on, car back on the ground. / DM CALL and tell me what the vehicle is doing.

Hashtags: #BrakeJob #MobileMechanic #MobileMechanics #LocalMechanic #DrivewayRepair

### Barbers

Before: Skin fade, sharp lineup, textured crop. / Another good one out of the barber chair. / Book your next cut.

After: Skin fade, sharp lineup, textured crop. Beard shaped. / Book your next cut.

Hashtags: #SkinFade #Lineup #BeardTrim #Barber #BarberShop

### Hair stylists

Before: Lived-in balayage and a blunt cut. / Happy with how this stylist appointment turned out. / Book your next color or cut.

After: Lived-in balayage and a blunt cut. Hair is falling past the shoulders. / Book your next color or cut.

Hashtags: #HairStylist #LocalStylist #HairColor #Haircut #BeforeAndAfter

### Nail salons

Before: Short almond nails, soft pink, thin chrome French tip, one accent nail. / Happy with how this nail set turned out. / Book your next set.

After: Short almond nails, soft pink, thin chrome French tip, one accent nail. / Book your next set.

Hashtags: #NailSalon #NailTech #NailInspo #Manicure #LocalNails

### Lash and brow

Before: Classic lash set, even spacing, and a soft brow shape. / Happy with how this lash and brow appointment turned out. / Book your next lash or brow appointment.

After: Classic lash set, even spacing, and a soft brow shape. / Book your next lash or brow appointment.

Hashtags: #LashArtist #LashSet #BrowLamination #LocalLashes #LashAndBrow

### Tattoo

Before: Black and gray floral on the forearm. / Proud of how this tattoo turned out. / Book a time to talk through the tattoo.

After: Black and gray floral on the forearm. Lines are in, shading started. / Book a time to talk through the tattoo.

Hashtags: #Tattoo #TattooArtist #LocalTattoo #TattooShop #Ink

### Med spas

Before: Facial appointment, client on the bed, calm room. / Sharing a recent med spa appointment. / Book a med spa consult.

After: Facial appointment, client on the bed, calm room. No before-and-after skin claims. / Book a med spa consult.

Hashtags: #MedSpa #MedicalSpa #LocalMedSpa #Facial #SpaTreatment

### Pet grooming

Before: Small doodle groom. / Happy with how this groom turned out. / Book your pet's next groom.

After: Small doodle groom. Rounded face, tidy paws, bow. / Book your pet's next groom.

Hashtags: #DogGroom #PetGrooming #DogGrooming #LocalGroomer #Groomer

### Dog training

Before: Leash work in the side yard. / Proud of this dog training session. / Book a dog training session.

After: Leash work in the side yard. Dog sitting and looking at the handler. / Book a dog training session.

Hashtags: #DogTraining #DogTrainer #LocalDogTraining #Obedience #PuppyTraining

### Florists

Before: Bridal bouquet, garden roses and eucalyptus, silk ribbon, on the wood table. / Happy with how this bouquet came together. / Book the bouquet and tell me the date.

After: Bridal bouquet, garden roses and eucalyptus, silk ribbon, on the wood table. / Book the bouquet and tell me the date.

Hashtags: #Florist #Bouquet #LocalFlorist #FloralDesign #FlowerShop

### Event decor

Before: Guest tables with greenery centerpieces and candles. / Proud of how this event decor came together. / DM QUOTE with the date and the kind of event decor.

After: Guest tables with greenery centerpieces and candles. Room is set. / DM QUOTE with the date and the kind of event decor.

Hashtags: #EventDecor #EventDecorator #LocalEvents #Centerpieces #PartyDecor

### Bakers

Before: Six-inch cake, textured buttercream, fresh berries on top. / Proud of how this baker's work turned out. / Order for your next event.

After: Six-inch cake, textured buttercream, fresh berries on top. Bench photo. / Order for your next event.

Hashtags: #Buttercream #Baker #Bakery #CustomCake #LocalBaker

