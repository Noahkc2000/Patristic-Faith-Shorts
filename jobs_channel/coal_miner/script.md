# Coal miner — "Paid for the coal" (Jobs channel, ~53 s)
Score: `python3 tools/qa_script.py jobs_channel/coal_miner/script.txt --jobs --answer "paid for the coal"` → 96/100 PASS.
Story shape: the mix (one real workday, ends on a true surprising fact). Loop: last frame (cart on the scale) whips back to frame 0 (the cage dropping).

| # | Line | Picture | Commands |
|---|---|---|---|
| 1 | Every morning, he dropped into the dark. | frame 0: the iron cage plunging down the shaft, one tiny lamp flame, his face lit from below; HOOK text | /cam-pov-hazard, cage rattle |
| 2 | South Wales, 1890. A coal miner. | the cage lands, he steps out into a stooped tunnel; place/date label | /walk-heavy |
| 3 | The tunnel was so low he couldn't stand. So he crawled to the coal. | side view, roof timbers inches above his back, crawl | /crawl-tight |
| 4 | He lay on his side and chipped under the coal with a pick. No room to swing it. | lying on his side, short pick strokes, chips fly; macro on the pick | /swing-heavy-tool (short, low) + /cam-macro-hands |
| 5 | His only light was a tiny lamp. But that lamp wasn't just a light. | ECU of the safety lamp in the dark | /cam-dolly-tension |
| 6 | If the flame grew a blue tip, it meant gas. One spark, and the mine could explode. | the flame grows a pale blue cap; he freezes, eyes on it (danger implied, no explosion shown) | /flinch-hazard (small) |
| 7 | So all day, he watched that little flame. | back to work, lamp in the foreground, his eyes flick to it | /shift-progression 0.4 |
| 8 | He shovelled the coal into a heavy cart and pushed it along the rails. | shovel into the cart, then body near horizontal pushing it | /haul-load push |
| 9 | Black dust got into his clothes. His skin. His lungs. | three quick close-ups: sleeve → face → he coughs | /shift-progression 1, coughingFit |
| 10 | Up top, they weighed his cart. Too much stone in it? The whole cart didn't count. | surface, the cart on the scale, a man knocks it off the tally (chalk line struck through) | — |
| 11 | Because he wasn't paid for the hours in the dark... | his black face, white eyes, in the evening light; one held beat | — |
| 12 | He was paid for the coal. | a single lump of coal in his palm → whip to frame 0 | /cam-whip-cut |

## ElevenLabs version (paste this)
Every morning, he dropped into the dark.
South Wales, eighteen-ninety. A coal miner.
The tunnel was so low he couldn't stand. So he crawled to the coal.
He lay on his side and chipped under the coal with a pick. No room to swing it.
His only light was a tiny lamp. But that lamp wasn't just a light.
If the flame grew a blue tip, it meant gas. One spark, and the mine could explode.
So all day, he watched that little flame.
He shovelled the coal into a heavy cart and pushed it along the rails.
Black dust got into his clothes. His skin. His lungs.
Up top, they weighed his cart. Too much stone in it? The whole cart didn't count.
Because he wasn't paid for the hours in the dark...
He was paid for the coal.

## Facts (sources to list in sources.md before upload)
- Hand-got coal in low seams: hewers undercut ("holed") the coal lying on their side; seams often under 1 m.
- Safety (flame) lamps: firedamp (methane) makes a pale blue "cap" above the flame — the standard gas test.
- Hewers were paid by the weight of coal sent up (piece rate), not by the hour; trams/tubs with too much stone or dirt
  could be "stopped"/confiscated and not paid.
- Coal dust → "black lung" (pneumoconiosis). Shown as a cough only (all ages).
