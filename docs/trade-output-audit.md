# Trade output audit

Real model runs. Production `https://www.eluaapp.com/api/generate` is the before. The preview for this branch is the after. Both calls used the same guest path the site already offers: no account, no cookie sent back, so each request is a new guest. The preview is behind Vercel Authentication, so those calls used a short-lived deployment share link. The production OpenAI key never had to be copied onto this machine.

Fifteen trades, two photos each. One photo matches a short owner note. The other is a weak or off photo with a vague note. Photos are Unsplash, Pexels, and Wikimedia Commons images, resized before upload. The model is `gpt-4.1-mini`. The trade writer temperature is 0.6. A hard caption can be retried up to three times. That is still the mini model. One photo post is a fraction of a cent at public mini rates ($0.40 / 1M input tokens, $1.60 / 1M output). Three tries is still cents, not a model upgrade.

A 5 means a local owner would post it unedited and it would beat a typical small-business page. These scores are harsh.

## Scores

Average of the clear photo and the weak photo.

| Trade | Before | After |
| --- | ---: | ---: |
| Landscaping | 2.5 | 4.0 |
| House cleaning | 2.5 | 3.5 |
| Auto detailing | 2.0 | 3.5 |
| Roofing | 2.0 | 4.0 |
| Plumbing | 2.0 | 3.5 |
| Electrical | 2.5 | 4.3 |
| HVAC | 2.0 | 4.3 |
| Painting | 3.0 | 4.0 |
| Pressure washing | 3.0 | 4.0 |
| Nail salons | 2.5 | 4.0 |
| Hair stylists | 2.5 | 3.8 |
| Pest control | 2.5 | 3.8 |
| Handyman | 2.0 | 3.8 |
| Pool service | 2.5 | 3.8 |
| Moving | 2.5 | 4.0 |

Not every trade is at 4.5. The clear photos that match the note (painting, pressure washing, nails, HVAC, electrical, moving) are in the mid 4s. The misses are:

- A weak or "not sure" photo still sometimes becomes a finished job. The kitchen photo was styled, the note said the cleaning was not clear, and the model wrote that the counters had been cleared.
- A finished lawn was given a "left too long" opener. Cracked shingles were described as needing a repair the note never booked.
- When the model fails the audit, the fallback is still a plain line. Honest, and not a post someone would be proud of.
- Several first lines are still a general "X can feel…" sentence instead of the thing in the frame.

## What production wrote

Production restated the note, then bolted on the call to action. It also invented work. The dark garage of show cars became "We detailed this car." The dusty window unit became "Replaced the window unit." The cracked shingles became "Replaced gray shingles." Weak photos picked up "Proud of how this job turned out." Hashtags ran to 9 or 10, including `#SupportLocal` and `#BeforeAndAfter`.

## What changed in the writer

- The first line has to be the visible problem or result, then the concrete work, then one generic reason a customer cares. No price, year count, guarantee, certification, review, or city.
- Per-trade examples for the 15 trades in this test live in `lib/tradeExamples.ts`.
- The audit rejects a caption that copies the note, a repair verb the note did not use (`replaced`, `installed`, `polished`, `cleaned`, `worked on`), a made-up before (`overgrown`, `dull`, `uneven`, `worn out`), and a weak photo that grows into a second job.
- A weak photo that says "not sure" is treated as weak. That fix is in this branch and was not in the scored preview run, which is why the kitchen clean still appears below.
- Instagram hashtags stay at 5. TikTok gets an on-screen line. Google has no hashtags and a Call, Book, or Learn more line. Nextdoor has no hashtags.

## Painting

Photo: a roller laying light blue over white, wet edge visible. Note: "Rolling a light blue wall. You can see the wet edge and the unpainted white below."

Before, production:

> Rolled a light blue wall. You can see the wet edge and the white below that’s not painted yet.
>
> DM QUOTE and tell me which rooms or which side of the house to paint.

After, preview:

> A plain white wall leaves the room feeling unfinished. Light blue paint is being rolled on to cover the white surface. A painted wall changes the room’s feel without extra hassle.
>
> DM QUOTE and tell me which rooms or which side of the house to paint.

DM: "Thanks for reaching out. How many walls or rooms are you thinking about painting?"

Clear score: before 3, after 4.5. The after line matches the roller and the unpainted white. It is not quite a 5. "Without extra hassle" is filler.

## Pressure washing

Photo: a surface cleaner on a driveway, clean circle in dirty water lines. Note: "Surface cleaner on a concrete driveway. Clean circle in the middle of the dirty water lines."

Before, production:

> Used a surface cleaner on this concrete driveway. You can see the clean circle in the middle of the dirty water lines.
>
> DM QUOTE and tell me what you want pressure washed.

After, preview:

> The dirty water lines show how much grime was on the driveway. The surface cleaner cleared a clean circle on the concrete. A clean driveway makes the whole yard look better and takes one thing off your mind.
>
> DM QUOTE and tell me what you want pressure washed.

DM: "Thanks for the message. How large is your driveway, and is it concrete or a different material?"

Clear score: before 3, after 4.5. This is the closest to a post an owner would leave up. The grime line is inferred from the water lines, which are in the photo.

## Moving

Photo: hands taping a cardboard box with a yellow tape gun. Note: "Taping a cardboard box shut with a yellow tape gun."

Before, production:

> We taped a cardboard box shut with a yellow tape gun.
>
> DM QUOTE and tell me your moving date.

After, preview:

> Boxes that aren’t sealed risk opening during the move. This cardboard box is taped shut with a yellow tape gun to keep it secure. Properly sealed boxes help keep your move organized and less stressful.
>
> DM QUOTE and tell me your moving date.

DM: "Thanks for reaching out. How many boxes do you need sealed, and is this part of a full move?"

Clear score: before 2.5, after 4.5. The tape gun and the box are in the photo. The first line is the customer problem, not the note read back.

## Still under the bar

House-cleaning weak, on the scored preview, invented a finished clean of a styled kitchen. Plumbing's weak bathroom photo became "new black fixtures" the note never claimed. Auto detailing's clear caption fell back to the note because the model said "shine," which the audit still treats as hype. Those three are why the table does not say 4.5.
