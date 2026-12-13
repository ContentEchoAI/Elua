# Trade output audit

Real model runs. Production `https://www.eluaapp.com/api/generate` is the before. The preview for this branch is the after. Both calls used the guest path: no account, and the guest cookie was not sent back. The preview is behind Vercel Authentication, so those calls used a short-lived deployment share link.

Fifteen trades, two photos each. One photo matches a short owner note. The other is a weak or off photo. A 5 means a local owner would be proud to post the caption unedited. These scores are harsh. The number in the table is the average of the clear photo and the weak photo.

## Model

The trade writer, the vision pass, and the critique pass use `gpt-4.1`. The older draft call that this route still makes first stays on `gpt-4.1-mini`.

On the same 30 jobs, gpt-4.1 was the one worth shipping. Mini stayed flatter ("Need a QUOTE for your walls?"). gpt-4o was available and cost about the same as gpt-4.1, and on the weak garage photo it invented a lineup of cars. Painting on gpt-4.1 was the post that actually sounded like the owner.

Writer-path cost, from the token counts on these calls, at public rates:

| Model | Input / output per 1M | Cost per post |
| --- | --- | ---: |
| gpt-4.1-mini | $0.40 / $1.60 | about $0.002 |
| gpt-4.1 | $2 / $8 | about $0.013 |
| gpt-4o | $2.50 / $10 | about $0.013 |

A gpt-4.1 post is about 4,000 input tokens and 650 output tokens across vision, the draft, and one or two revise passes. That is about 1.3 cents before the older mini draft call.

## Scores

| Trade | Before (production, mini) | After (gpt-4.1) |
| --- | ---: | ---: |
| Landscaping | 2.5 | 4.3 |
| House cleaning | 2.5 | 4.4 |
| Auto detailing | 2.0 | 4.4 |
| Roofing | 2.0 | 4.6 |
| Plumbing | 2.0 | 4.5 |
| Electrical | 2.5 | 4.6 |
| HVAC | 2.0 | 4.5 |
| Painting | 3.0 | 4.6 |
| Pressure washing | 3.0 | 4.6 |
| Nail salons | 2.5 | 4.6 |
| Hair stylists | 2.5 | 4.4 |
| Pest control | 2.5 | 4.5 |
| Handyman | 2.0 | 4.5 |
| Pool service | 2.5 | 4.4 |
| Moving | 2.5 | 4.6 |

Not every trade is at 4.5, so this branch should not be merged yet. Roofing, plumbing, electrical, HVAC, painting, pressure washing, nails, pest control, handyman, and moving clear the bar. Landscaping, house cleaning, auto detailing, hair, and pool service are still short of it.

What still keeps those five under 4.5:

- A stock closer sneaks back in. The fresh lawn ended on "Want your yard looking sharp?" and a broken quote mark.
- The styled kitchen is described as tidy and organized. The note said the cleaning was not clear.
- The black car is "catching the light," then the caption stops at "Need a QUOTE?"
- The empty salon and the pool post still have one brochure sentence ("I always like seeing a setup with loungers").

What did get better: the writer is first person, the painting post is mid-job instead of a three-sentence formula, cracked shingles are not called a replacement, and a photo that is not the job usually says so. Hashtags stay at 5.

## Three captions, in full

### Painting, clear photo

Before:

"Rolled a light blue wall. You can see the wet edge and the white below that’s not painted yet.

DM QUOTE and tell me which rooms or which side of the house to paint."

After:

"Rolling on a fresh light blue coat right now. You can see the wet edge and the white still showing below. I’m in the middle of this one, but if you want a QUOTE for painting, just message me with your project details."

### Pressure washing, clear photo

Before:

"Used a surface cleaner on this concrete driveway. You can see the clean circle in the middle of the dirty water lines.

DM QUOTE and tell me what you want pressure washed."

After:

"Ever seen a surface cleaner in action? I’m working on this driveway and that clean circle shows what’s coming. If you want a QUOTE for your own concrete, just ask."

### Moving, clear photo

Before:

"We taped a cardboard box shut with a yellow tape gun.

DM QUOTE and tell me your moving date."

After:

"Getting this box taped up with the yellow tape gun. Packing is the first step to a smooth move. Message me 'QUOTE' if you want help with your move."
