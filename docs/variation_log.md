# Variation log — how each Christian-channel video was BUILT (variation-engine skill)

`python3 tools/plan_variation.py --type <t> --suggest` reads this table (newest rows at the BOTTOM) and plans the next
video so it is clearly different from the last few, while the fixed contracts stay the same. Add a row the day a video
ships (`--add "date=…,video=…,type=…,opener=…,…"`), and fill `stayed` / `avg_viewed` when the owner sends Studio numbers.
Option names: `python3 tools/plan_variation.py --list`. A `–` means "not recorded" (the rows before 2026-12-14 were filled
in afterwards from the scripts and logs; only the fields we were sure of).

| date | video | type | series | opener | hook_len | structure | rehook | rehook_slot | camera | rhythm | colour | through_line | participation | payoff | loop | narration | length | dur | stayed | avg_viewed | note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-04 | Manger (who ran the universe?) | question | hidden-detail | direct-you | standard | zoom-out | – | – | traveling | steady | – | counter | none | image-reveal | match-cut | narrator | short | 28.1 | – | – | backfilled |
| 2026-12-05 | Canon (who chose the books?) | myth | myth-check | myth-smash | standard | myth-bust | – | – | inserts | steady | – | object | none | last-word | whip | narrator | long | 49.8 | 64.0 | – | backfilled; hook answered at 3.9 s cost ~30 pts |
| 2026-12-06 | Prayer (God said no to Jesus) | interpretation | hard-question | shocking-claim | standard | parallel-cut | – | – | observer | steady | – | – | none | last-word | whip | quoted | long | 51.6 | 63.3 | – | backfilled; −23 pts end drop (payoff one line late) |
| 2026-12-07 | Fig tree | mystery | bible-mystery | shocking-claim | standard | mystery-box | – | – | traveling | steady | – | object | none | image-reveal | whip | narrator | long | 53.1 | – | – | backfilled |
| 2026-12-08 | War (can a Christian fight?) | debate | both-sides | cold-open | standard | both-witnesses | – | – | observer | steady | – | object | none | verse | whip | narrator | long | 53.2 | 64.5 | – | backfilled; dense middle |
| 2026-12-08 | Trinity (in one scene) | interpretation | bible-mystery | split-contradiction | standard | clue-trail | – | – | traveling | steady | – | counter | count | last-word | whip | narrator | long | 51.8 | – | – | backfilled |
| 2026-12-09 | Moment (the moment you die) | question | hard-question | overheard-line | standard | mystery-box | – | – | observer | steady | noon-dark-gold | – | none | last-word | whip | quoted | mid | 40.9 | – | – | backfilled; same thief CU ×5 |
| 2026-12-10 | Joseph never says a word | story | hidden-detail | cold-open | standard | refrain-pattern | one-more | late | observer | steady | – | refrain | predict | last-word | whip | narrator | mid | 41.2 | 70.3 | 87.5 | measured 2026-12-14 (3.5 days, 24.7K views): curve 167 % → 95 % at 12 s → 69 % end, flat last 40 % |
| 2026-12-11 | Forgive (couldn't God just forgive?) | question | hard-question | direct-you | standard | thought-exp | – | – | pov | steady | – | object | try-it | last-word | whip | second-person | long | 49.0 | 59.1 | 77 | live upload = v10 (cross on frame 0 + Marcus; v7 was 50): 145 % → 89 % at 12 s → 52 % end; dip 4–6 s, knee 16–20 s, bleed last 40 % |
| 2026-12-14 | Unforgivable (the unforgivable sin) | question | misquoted | overheard-line | standard | wrong-answer-ladder | one-more | late | god-view | steady | warm-cold-gold | gaze | none | last-word | whip | quoted | long | 55.0 | – | – | built before the variation check; repeats standard hook / steady rhythm / last-word / whip — the NEXT video must change those |
| 2026-12-15 | Hell (fire or darkness?) | question | hidden-detail | impossible-image | double | clue-trail | visual-reveal | early | handheld-close | breath-burst | cold-warm | refrain | predict | callback-flip | sentence-run | quoted | mid | 47.9 | – | – | – |
| 2026-12-16 | Christmas (stolen from pagans?) | myth | myth | wrong-answer | standard | ledger-count | one-more | early | god-view | breath-burst | day-sunset | count-along | count-along | verse | whip | quoted | long | 47.9 | – | – | viewer counts the 9 months with an on-screen counter; personality touch = the family cat (hook + asleep in a gift box) |
| 2026-12-16 | Innkeeper (no innkeeper in Luke) | story | hidden-detail | hidden-detail | snap | myth-bust | visual-reveal | mid | observer | accelerate | night-dawn | object | spot-it | callback-flip | sentence-run | second-person | mid | – | – | – | – |
