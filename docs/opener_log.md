# Opener log — which opener family each video used (swipe-stopper skill)

Add a row the day a video ships. Fill "Stayed %" (YouTube Studio → the Short → Engagement → "Stayed to watch") when the owner
sends numbers. `python3 tools/pick_opener.py --type <type>` reads this table: newest rows at the BOTTOM.

From 2026-12-10 also put the frame-0 numbers from `tools/qa_first2s.py` in the Frame-0 framing cell, e.g.
`… · luma 92 · headline ✔ · eyes ✔ · key word 0.6 s` — so we can see which first-second choices move "Stayed %".
When the numbers arrive, also run `python3 tools/diagnose_retention.py --stayed <%> --dur <s> --curve "…"` and note its
verdict (HOOK / COHERENCE / BLEED / CLIFF / END) next to Stayed % — the opener only gets the credit or blame for a HOOK verdict.
From 2026-12-16 (Christian channel, retention max) also put the 0–7 s HOOK SCORE and the one test + prediction in the
Frame-0 cell: `… · hook 92/100 (S1 ✔ S3 ✔ S5 3.1 s) · test: <one change> · predict: 70 %` (swipe-stopper
`references/TESTING_PLAN.md` §2; score with `tools/hook_scorecard.py`). Re-scored 2026-12-16: Joseph 100 · Forgive v10 75 ·
Forgive v7 65 · Christmas v4 62 (prediction ≤ 60 %).
Baseline measured 2026-12-10 on the old frames (no headline on 6 of 7): Canon luma 90 headline ✔(card) · Prayer 54 ✘ ·
War 63 ✘ · Trinity 156 (washed) ✘ · Moment 55 ✘ · Joseph 73 ✘ (eyes closed on frame 0).
From 2026-12-21 the Frame-0 cell STARTS with the first-2-second device: `device frozen-peak · …` (the library and the
rotation: swipe-stopper `references/FIRST_2_DEVICES.md`; `python3 tools/pick_opener.py --type <type> --devices`). Older rows
were tagged by eye on 2026-12-21; `label-on-a-pose` means no device was chosen.

| Date | Video | Family | Frame-0 framing | First sound | Stayed % |
|---|---|---|---|---|---|
| 2026-12-02 | One Letter (Nicaea) | mystery-object | ECU on one letter (iota) | – | – |
| 2026-12-03 | 1204 Sack | cold-open | crusader over shield, city burning | shield clank | – |
| 2026-12-04 | Manger | direct-you | cave wide → cosmic zoom | – | – |
| 2026-12-05 | Canon | myth-smash | Constantine sorting scrolls | – | 64.0 |
| 2026-12-06 | Prayer | shocking-claim | Christ praying under the moon | low swell | 63.3 |
| 2026-12-07 | Fig tree | shocking-claim | Christ reaching to the withering tree | – | – |
| 2026-12-08 | War | cold-open | Peter's sword stroke | sword clang | 64.5 |
| 2026-12-08 | Trinity | split-contradiction | Christ rising from the Jordan, sky splits | – | – |
| 2026-12-09 | Moment | overheard-line | CU dying criminal turning to Jesus ("Jesus, remember me.") | wind + low hit | – |
| 2026-12-10 | Joseph (never speaks) | cold-open | device eyes-snap · ECU Joseph's eyes snap open in the night, lamp flares ("The man who raised Jesus never speaks.") | breath + lamp flare | 70.3 (WORKING opening; 95 % still watching at 12 s) |
| 2026-12-11 | Forgive (couldn't God just forgive?) | direct-you | device pov-threat · POV: your hand holds his debt tablet, the debtor in front of you, eyes on you, empty palms up ("Couldn't God just forgive us? Try it yourself.") — v6 (2026-12-12): tablet lifted into the upper frame (was under the title), on "forgive" his eyes drop to it and back, push-in from frame 0, first cut = a real over-your-shoulder shot | low hit + lamp | 50 (v7) |
| 2026-12-12 | Forgive v8 re-cut (v7 measured 50 % stayed) | impossible-image / split-contradiction | device light-change · LOW shot of Jesus on the cross in bright late-morning light, eyes on you, the darkness rolling in at 0.8 s, under "COULDN'T GOD JUST FORGIVE US?" | wind gust | 59.1 (live v10; HOOK still the constraint, +9 vs v7; EARLY BUMP −16 at 4–6 s when the first cut left Jesus for a stranger) |
| 2026-12-14 | Unforgivable (the unforgivable sin) | overheard-line | device hand-enters · CU Jesus turning to you under "ONE SIN GOD WILL NEVER FORGIVE", finger raised for "one" at 0.86 s; first cut (2.17 s) stays on Jesus (low MCU) — test: the hook's subject stays on screen through the first cut | whoosh + cloth | – |
| 2026-12-15 | Hell (fire or darkness?) | impossible-image | device light-change · low MCU Jesus at dusk on the Mount of Olives, eyes on you, a wall of fire beyond the ridge beside Him under "JESUS CALLED HELL FIRE… AND DARKNESS"; the fire surges on "fire", the black night floods in on "darkness" while the flames keep burning; first cut (2.35 s) stays on Jesus | voice only (nothing under the hook line) | – |
| 2026-12-16 | Christmas (stolen from pagans?) | wrong-answer | device light-change · WS living room at night: a young man points at the Christmas tree, his sister doubts it, under "STOLEN FROM PAGANS?"; the tree lights switch on at 0.8 s and the cat swats a bauble; first cut (3.4 s measured) to the Saturnalia dinner · hook 62/100 (S1 ✘ stranger on frame 0 · S3 ✘ cut leaves for Rome · S5 first proof 9.1 s) · predict: ≤ 60 % | voice only (nothing under the hook line) | did poorly (owner 2026-12-16; numbers to come) |
| 2026-12-16 | Santa (Santa was a real man) | hidden-detail | device transform · CU Santa by the fire, eyes on you, under "SANTA WAS REAL?"; a gold light-sweep on "real" (1.0 s) turns him into the 4th-c. bishop, same face; first cut (2.4 s) to his tomb in Bari; the face rebuilt from his skull by 6 s · hook 100/100 · predict: 68–74 % (familiar face on frame 0 + December search) | voice only (hearth after the hook line) | – |
| 2026-12-17 | Goliath (the spot the armor missed) | flash-forward | device label-on-a-pose · low MCU Goliath in full bronze, eyes on you, under "GOLIATH: 125 LB OF BRONZE"; he plants his spear on "hundred" (1.0 s, dust + shake); SNAP cut (1.8 s) to the same giant's scale coat with 5,000 SHEKELS · 1 SAMUEL 17:5 (first proof 3.0 s); then one stone flies at him, freezes, rewinds · hook 100/100 · predict: 70–76 % | voice + bronze scales clinking | – |
| 2026-12-18 | Goliath v3 (rebuild of 2026-12-17, same voice) | flash-forward | device label-on-a-pose · 3D Valley of Elah: Goliath in full bronze from a boy's eye height (24 mm, looking up) under "GOLIATH: 125 LB OF BRONZE", the spear plants on "hundred" (1.1 s); SNAP cut (1.8 s) to the scale coat 5,000 SHEKELS · 1 SAMUEL 17:5 (first proof 3.0 s); one stone flies, freezes, rewinds · hook 100/100 · predict: 70–76 % | voice only under the hook sentence (world + score from 4.24 s) | 60 (measured 2026-12-21: about 60 % stayed, average viewed about 105 %; verdict HOOK. hook 100 on the old card, 80 under the gap gate G1) |
| 2026-12-20 | bury (hook lab bury: PLANNED, not made yet) | cold-open | the son close, facing us, one arm pointing back up the hill toward home, his face torn; Jesus a step behind his shoulder by the boat, looking at him | the narrator's first word at 0.15 s; under it only one soft  | PREDICTION 64-72 % (hook score 95; picked from 5: B; one change: who the eye lands on at frame 0: the person line 1 is about is NOT famous (the son), with ) |
| 2026-12-20 | daniel80 (hook lab daniel80: PLANNED, not made yet) | myth-smash | device page-and-finger · a children's Bible page, bright: a young Daniel kneeling among three friendly lions; the page tips toward us; a red question mark lands beside him at  | a paper page turn as the page swings in, then the narrator's | PREDICTION 67-75 % (hook score 100; picked from 5: A; one change: the first frame is a PICTURE OF A PICTURE (the storybook page everyone knows), not the rea) |
| 2026-12-20 | cana (hook lab cana: PLANNED, not made yet) | impossible-image | device transform · Jesus at the wedding behind a white stone jar; a servant pours from a dipper, the stream turning red in mid-air on 'miracle' | water lapping in a stone jar and one drip from the dipper, t | PREDICTION 67-75 % (hook score 100; picked from 5: A; one change: the question is on screen from frame 0 (THE INSTANT QUESTION, first video under it): HOW M) |
| 2026-12-21 | goliath hook 2 (re-cut of Goliath v3: only 0 to 6.65 s is new; built 2026-12-21, NOT uploaded yet; hook lab docs/goliath/hook_lab.md) | cold-open | device frozen-peak · Goliath close, alarm on his face, a sling stone already in the air and stopping dead beside his head; the whole question above it | the narrator's first word ("Goliath") at 0.0 s; nothing else | PREDICTION 65-73 % (hook score 96; picked from 5: A; one change: ONLY the opening (0 to 6.65 s): a QUESTION on screen from frame 0 over an event already ha) |
