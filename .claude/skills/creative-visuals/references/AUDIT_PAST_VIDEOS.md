# Audit — where a more creative picture would have been as clear (2026-12-16)

Method: 1-fps sheets of `out/christmas_v4_final.mp4` and `out/wisemen_final.mp4` (watched), the shot tables in
`docs/<video>/script.md` (Hell, Forgive, Unforgivable, Bury, Joseph) and the voice scripts. For each video: the line → what
we showed → the creative alternative (sketch) → device → why it is EQUALLY clear. These are ideas for re-cuts or the next
video of the same kind, not orders — the finished videos are fine; this is about lifting the ceiling.

Overall finding: the channel already does the hard ones well (Forgive's "you" debt scene, Hell's split fire, Bury's
time-lapse doorway and grey town, Wise men's myrrh-jar match cut). The weak spots are (1) **document fatigue** — several
lines in a row shown as the same calendar / book / page (Christmas ≈ 20 s of documents; Wise men's Irenaeus held ~5 s at a
desk), (2) **numbers and dates as text** instead of pictures, (3) **comparisons told, not placed side by side**, and
(4) **the link between two moments said but not SEEN** (a morph or match cut would show it).

## Christmas — "Was Christmas stolen from pagans?" (≈ 50 s)
| Line | We showed | Creative option (sketch) | Device |
|---|---|---|---|
| "Saturnalia. The sun god. December twenty-fifth." | Saturnalia revellers → Sol statue → calendar (3 separate cuts) | **The accusation as a line-up:** three "suspects" step up against a height chart — a reveller in a pilleus, the Sol statue on its plinth, a calendar page "25" — each lit on its word; the case file opens. A running metaphor for the whole video (the "case" is checked) | SplitCompare ×3 panels or a custom line-up; LayerTag `debated` on "the claim" |
| "So check the calendar." | calendar with 25 circled | the case-file's ALIBI page: the calendar slides in as Exhibit A, a magnifier sweeps (this keeps the case metaphor alive) | Callout "EXHIBIT A" |
| "Saturnalia ended on December twenty-third." | calendar, 17–23 coloured | **a span that stops:** the Saturnalia bar grows along a December ribbon and stops at the 23rd, a visible gap to the 25th | TimelineRibbon `spans` with `fmt` = day |
| "Its first clear record comes from the year 354." + "Christians had been counting long before that." | the Chronograph book, then a timeline | ONE to-scale ribbon for both lines: the sun-feast pin drops at 354, then the camera glides LEFT along time to 200 (Tertullian's pin) while the gap counts 154 | TimelineRibbon (view keys + gap) — built in CreativeKitTest |
| "Many believed the righteous die on the day their life began." | Moses on Nebo + tag | keep Moses (good example rung) + a **circle that closes**: his life drawn as a ring that starts and ends at the same point, "SAME DAY" where the ends meet | MorphShape (circle draws) |
| "Now count nine months on the calendar." | calendar pages flipping | a **pregnancy-free, honest** count: nine month-tiles light one by one along a ribbon from MAR 25 to DEC 25 (the ribbon IS the arithmetic) | TimelineRibbon `fmt` months + UnitGrid style lights |
| "It was the cross." | cross in rays | **match cut** from the circled 25 on the December page to the titulus/cross at the same screen position (Dec 25 points to Mar 25) | graphic match cut |
| "When we forget whose birthday it is." | gift box covers the nativity | (already creative — the example rung; keep) | — |
| Myth verdict | "FACT CHECK" stamp (frame 9) | use the Stamp ONCE, at the end of the evidence ("NOT STOLEN"), not on the first calendar | Stamp |

## Wise men (≈ 44 s)
| Line | We showed | Creative option | Device |
|---|---|---|---|
| "Matthew never says three. Or kings. Or stable." | the card picture, numbers crossed | **strike-and-replace on the card itself:** the 3 count-badges pop off, each crown strikes to a felt cap, the stable walls lift away to reveal the house walls — "three → ?", "kings → magi", "stable → house" in KineticWords under it | KineticWords strike + MorphSwap per object |
| "He calls them magi... men who studied the stars" | magi under stars | a **star-chart** over their heads (Babylonian-style clay tablet with dots) that one magus traces with a finger — the job shown, not just the name | Callout "STAR-WATCHERS" |
| "They walk into a house and see the child." | the house interior | **zoom-through**: the night sky's star → Bethlehem's roofs → one lit doorway → inside (Matt 2:11) | ZoomThrough — built in CreativeKitTest |
| "Herod's order... says time had passed." | edict + a "star seen → magi arrive" line | keep the line but **to scale with the child's age**: a ribbon 0 → 2 years with the toddler drawn at the end (a baby at the start) | TimelineRibbon `fmt` months |
| "Gold. Frankincense. Myrrh." | each gift close up | fine; add a **Callout** naming each in 1 word as it lights (kids/mute viewers) | Callout |
| "Around 180, a bishop named Irenaeus read the gifts like this." (held ~5 s at the desk) | Irenaeus writing | cut the desk hold to 1.5 s and show his reading as **three MorphSwaps**: gold → a crown (King), incense smoke → rises into a temple-sanctuary silhouette (God), myrrh jar → the tomb door (His grave) — tag IRENAEUS · c. AD 180 (witness, not Scripture) | MorphSwap ×3 + LayerTag `witness` |

## Hell — "Is hell everlasting fire?" (≈ 52 s)
| Line | We showed | Creative option | Device |
|---|---|---|---|
| "Matthew 25. Eleven verses apart." | codex page, counter 30 → 41 | (good) — add the **page→verse zoom** so the two verses are found on the page first | ZoomThrough (page → lines) |
| "Same Greek word." | word card αἰώνιον = αἰώνιον | **SplitCompare with "="** under one Greek word in the middle (built in CreativeKitTest), LayerTag `word` | SplitCompare + LayerTag |
| "And does it burn forever?" | hourglass that never empties | (good, rung 5) — make it read on mute with "∞" on the glass | — |
| "Hebrews says, 'Our God is a consuming fire.'" | papyrus page | let the river of fire from Daniel **become** the line of text on the page (graphic match: flowing light → flowing script) | match cut |
| "God divides them…" | the flame splits | (excellent) — this is the video's signature; keep |
| "Who was that fire prepared for?" / "Prepared for you." | two verse cards | **one word, two destinations**: the word PREPARED in the middle, an arrow of shadow to "THE DEVIL AND HIS ANGELS" and an arrow of light to "YOU" (Matt 25:41 / 25:34), equal size | SplitCompare `side` + Callout |

## Forgive — "Couldn't God just forgive?" (≈ 50 s)
| Line | We showed | Creative option | Device |
|---|---|---|---|
| "So you wipe his tablet clean." | spatula smooths the wax | make it the **identical-frame wipe** (same room, same angle, before/after) so the one change reads | SplitCompare `wipe` — built |
| "The debt moved off his tablet... onto you." | numbers rise and settle on your tablet | (excellent) — add a 2-panel split for 0.8 s: HIS TABLET: 0 · YOUR SILVER: −1 YEAR | SplitCompare |
| "Sixty million days of wages." | the heap + label | **UnitGrid**: 60 coins, EACH COIN = 1,000,000 DAYS (built), then the heap — the number becomes countable | UnitGrid |
| "Paul says sin pays one wage. Death." | tablet numbers to dust, tomb mouth | "DEATH." with weight (KineticWords `drop`) over the tomb mouth for 0.6 s | KineticWords |
| "The cross is what it costs to forgive." | the tablet nailed to the cross | the **MorphShape debt tablet → cross** (Col 2:14) as the payoff link, landing on "forgive" (built) | MorphShape |

## Unforgivable (≈ 48 s)
| Line | We showed | Creative option | Device |
|---|---|---|---|
| "One curse? One lie?" | troubled man in a pew | small thought-icons over his head (a curse, a lie) that the payoff later strikes ("Forgiven.") — a planted callback | KineticWords strike later |
| "Every sin can be forgiven… even words against Him." | ✓ FORGIVABLE card | a **UnitGrid of sins** all ticking ✓ one by one, ONE square left dark | UnitGrid custom icon |
| "They saw God's Spirit free a man... and called it the devil's." | the man celebrating; label swap | **SplitCompare** same frame: what happened (GOD'S WORK, light) / what they called it (THE DEVIL'S, the same picture in shadow) — the identical frame makes the lie visible | SplitCompare `wipe` |
| "Peter lied and cursed. Forgiven. Paul blasphemed. Forgiven." | courtyard → shore → Paul | stamp "FORGIVEN" lands twice (two KineticWords drops) on each scene | KineticWords `drop` |
| "Then you haven't." | believer looks up | (good) keep |

## Bury (≈ 47 s) — the model video for creative pictures
Already uses example funeral, sun-clock, split courtyard/shore, Greek word card, time-lapse doorway, grey town, colour
returning, POV loop. Small lifts: "That could take years" → a counting YEAR tag on the time-lapse (TimelineRibbon gap
style); "Me first. Then You." → KineticWords with ① and ② swapping places (the order card as type, not a prop).

## Moment (≈ 35 s)
| Line | Creative option | Device |
|---|---|---|
| "Not someday. Today." | KineticWords: SOMEDAY struck, TODAY drops in, LUKE 23:43 (built) | KineticWords |
| "away from the body... at home with the Lord." | a tent folded at dawn → a lit house door (2 Cor 5:1, 8 — Scripture's own pictures) | MorphSwap |
| "Three days later…" (owner fixed to THE THIRD DAY) | day tags I · II · III on a ribbon over the tomb | TimelineRibbon `fmt` days |
| "The body you leave behind is coming back." | seed → shoot (1 Cor 15:36–37), then the risen Christ at the open tomb (familiar payoff) | MorphShape + familiar picture |

## Joseph (≈ 35 s)
| Line | Creative option | Device |
|---|---|---|
| "never speaks. Not one sentence" | a UnitGrid of every person who speaks in the nativity stories (Mary, Zechariah, the angel, Simeon…) lit; Joseph's square stays dark | UnitGrid `person` |
| "he got up" ×3 | match-on-action: three different nights cut ON the rise, same screen position | match cut |
| "The name he gave the boy... Jesus." | the one word Joseph "says" as KineticWords (`grow`) — the payoff in type, over the familiar family picture | KineticWords |
