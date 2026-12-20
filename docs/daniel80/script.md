# "Daniel in the Lions' Den Was About Eighty" — script v6 (2026-12-20)

Idea 9 of the Top 50 (`docs/VIDEO_IDEAS_TOP50_2027.md`). Type: myth-check. Research: `docs/daniel80/research.md`.
Claims: `docs/daniel80/claims.md` (qa_claims 100/100). Narration: `voiceover/scripts/daniel80.txt`
(qa_script 96/100 PASS, 127 words). Voice: Marcus, eleven_v4, take a of three, pauses capped at 0.28 s inside measured
silence, no time-stretch: 45.6 s. The video ends 0.42 s after the last word, about 45.8 s.

**Message (one sentence):** *Daniel was not a young man in the lions' pit: he was about eighty, and he was there because he
prayed "as he did before."*

**Variation profile** (`plan_variation.py --check`, no FAIL): series myth-check · opener **myth-smash** · hook double ·
structure **time-jump** · re-hook reversal ("But Daniel went home…") at 40 % · camera mixed with a POV from the pit ·
rhythm pulse-hold · colour warm storybook → blue Babylon → lamp gold → dusk → cold pit → dawn gold · through-line the bar
of years (and the refrain "the lions") · participation predict ("count the years") · payoff **number** · loop match-cut
(the last frame is the storybook picture's own composition) · narration quoted (the king's call is lip-synced) · length mid.

## [3-SECOND HOOK AUDIT] (covers 0 to 7 s)
- **Family:** myth-smash (last two used: cold-open = Bury, planned; flash-forward = Goliath. Myth-smash has not opened any
  of the last six).
- **Line 1 (9 words):** "Most pictures of Daniel and the lions are wrong." Key word **"Daniel"** is heard at 0.9 s.
  Honest wording: *most*, not all (Briton Riviere painted him old in 1872).
- **Frame 0 (= the thumbnail):** the picture everyone knows, drawn as a page of a children's Bible: a rosy YOUNG Daniel
  kneeling among three friendly lions, bright and warm, the page tipping toward the lens. **Sound:** one paper page turn;
  the first word at 0.14 s; nothing else under the hook sentence but the voice.
- **On screen from frame 0:** HookHeadline "THE WRONG DANIEL?" ABOVE his head (y 8 to 16 %), so it never lies on the face.
  Word captions stay off until the first cut.
- **Frame 30 (1.0 s), an event:** a red question mark is stamped beside the young man (never on or round his head) and
  the page tips closer.
- **Frame 74 (2.47 s), the cut that escalates:** the SAME painted young face, close. Line 2 says what the picture
  shows ("They show a young man") and gives the viewer a job ("count the years"); a bar of years begins to draw.
- **MEANING (the five rules):** frame-0 subject = line-1 subject (the picture of Daniel and the lions) · a figure
  Christians already know, named at 0.9 s · the first cut keeps that subject · a concrete, checkable hook inside a known
  story · the first PROOF on screen at 6.0 s: the real fifteen-year-old at the Ishtar Gate with **DANIEL 1 · 605 BC**.
- **2 to 7 s:** three beats: the close face (2.5 s), the bar of years starts (4.9 s), the match cut to the real boy (6.0 s).
- **Promise / paid at:** "the pictures get Daniel's age wrong" is paid by the dates (605 BC at 6.0 s, 539 BC at 9.5 s,
  66 years at 39.7 s) and answered in the LAST line at 45.0 s ("about eighty"). Nothing is answered before 8 s.
- **Mute / thumbnail test:** PASS: one bright familiar picture, three words, a question mark.
- **HOOK SCORE:** `python tools/hook_scorecard.py --script voiceover/scripts/daniel80.txt --plan docs/daniel80/hook_plan.json`
  = **100/100**.

## The script as a shot table (times from the real voice)

| # | Time | Narration | Picture | On screen |
|---|---|---|---|---|
| 1 | 0.00 | Most pictures of Daniel and the lions are wrong. | The storybook page: a young Daniel among three lions. A red question mark lands beside him at 1.0 s | THE WRONG DANIEL? |
| 2 | 2.47 | They show a young man; count the years. | The same painted face, close. A bar of years begins under him | 605 BC (first mark) |
| 3 | 6.00 | He came to Babylon as a teenage prisoner. | MATCH CUT on the face: the real boy of about fifteen, wrists roped, under the blue Ishtar Gate | DANIEL 1 · 605 BC · ABOUT 15 |
| 4 | 8.83 | He was still there the night Babylon fell. | The same gate at night, torches, Persian soldiers marching in; a grey-haired man watches, seen from behind; the bar runs to 539 | 539 BC · BABYLON FALLS |
| 5 | 11.43 | His rivals wanted him gone, and knew he prayed. | Over a rival's shoulder: far down the hall the grey-haired man kneels at a bright window; the second rival points | DANIEL 6:4 |
| 6 | 14.93 | So they had the king ban prayer for thirty days. | Insert: the king's hand presses his seal ring into the clay on a written decree | NO PRAYER · 30 DAYS · KING DARIUS · DANIEL 6:9 |
| 7 | 18.33 | But Daniel went home, knelt at his open window, and prayed. | HERO MOMENT. His upper room, from behind: he walks to the open window, kneels, lifts his open hands | TOWARD JERUSALEM |
| 8 | 22.53 | "As he did before," the Bible says. | Close on the two lifted hands in the window light; the verse card, the spoken words lit | DANIEL 6:10 (verse card) |
| 9 | 25.03 | So the king, trapped by his own law, | King Darius, low and close, stricken, the sealed decree in his fist; the rivals wait behind | A LAW HE CANNOT CHANGE |
| 10 | 27.70 | threw him to the lions. | Dusk: two guards drag the stone over the dark mouth of the pit; the king presses his ring in the clay | (none) |
| 11 | 29.27 | At dawn he ran to the pit: | First light: the king runs to the sealed pit and drops to the stone | (none) |
| 12 | 31.20 | "Daniel! Did your God save you?" | POV from the bottom of the pit: the stone slides, a blade of light falls in, the king's face calls down (lip sync) | DANIEL 6:20 |
| 13 | 33.43 | Daniel called back, unhurt: God had shut the lions' mouths. | Past the old man's shoulder: three lions lie quiet in the shaft of light, mouths shut; his hand lifts toward the opening | DANIEL 6:22 |
| 14 | 37.67 | But he had come as a teenager, sixty-six years earlier. | The bar of years, whole: the boy at the gate at one end, the grey back in the pit at the other | 605 BC → 539 BC · 66 YEARS |
| 15 | 41.83 | In that pit, Daniel was not young: he was about eighty. | THE ONE SPECTACLE. The storybook picture's own composition, for real: the kneeling man turns his face into the dawn light, and it is an old man's face | ABOUT 80 |

Loop: a hard cut from shot 15 (old Daniel among three lions, same places in the frame) into frame 0 (the storybook boy).

## Clarity check (CLARITY_PASS)
- **One message, said plainly:** the last line: "In that pit, Daniel was not young: he was about eighty."
- **Every why is said:** why the pictures are wrong (line 2, "they show a young man") · why the rivals used prayer
  ("wanted him gone, and knew he prayed") · why he was thrown in ("trapped by his own law") · why he lived ("God had shut
  the lions' mouths") · how we know the age ("he had come as a teenager, sixty-six years earlier").
- **Every name tagged on screen:** KING DARIUS, DANIEL 1, DANIEL 6:4, 6:9, 6:10, 6:20, 6:22; the two dates.
- **No skipped step:** the count is shown twice: the bar running at "Babylon fell" and the full bar before the last line.

## The stranger test (cold reader)
Six fresh listeners, one hearing each, no picture (`docs/daniel80/cold_read_1.json` … `_6.json`). What each changed:
1. "with a habit" was not understood, and "Did your God save you?" was never answered → the answer line was added.
2. Got the message; lost at "Not a boy's voice." → that line was cut.
3. Ending "clear, satisfying"; did not know what the pictures get wrong → the pictures were named.
4. Message and hook answer both right; lost at "The lions are fine; the problem is Daniel" and "who is the king?" →
   line 2 rewritten; the king now bans the prayer and is "trapped by his own law".
5. Heard the point backwards (thought the pictures show an OLD man) → line 2 now says out loud "They show a young man".
6. Message and hook answer exactly right; no place where he would swipe away; "satisfying". Left asking how the 66 years
   were counted and who the king was: both are on screen (the bar of years; KING DARIUS).
The tool's own score stays low because the listener only hears; every question it left is answered by a picture or label.

## The four aims
1. **The viewer works it out:** "count the years" hands them the job; two dates and the bar let them do the sum before the
   narrator says the number.
2. **Entertained:** a famous story told as a small mystery with a trap, a sealed pit, a king running at dawn, and a face
   kept hidden until the last second.
3. **Educated clearly:** two dated verses, one verse card, one sum; "about eighty", never "exactly".
4. **The owner's perspective:** faithfulness as a lifelong habit of prayer, shown from Scripture alone, with no label.
