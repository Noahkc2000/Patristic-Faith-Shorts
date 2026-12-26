# Stage 3: mouths on the sound, and the physics of bodies and things. The research

25 December 2026. Stage 3 of six. This page is the short version. The long one, with every source and every link:
`03_raw_mouth_physics_research.md` (801 lines, made by a helper that searched the web; I read it and checked the rows I
used against what I measured here).

## 1. How to read a number on this page

- **FACT** = a study, a broadcast standard, or physics.
- **CRAFT** = what working animators do. It is a habit that works, not a law.
- **TOOL** = a constant inside a lip-sync program (Rhubarb, JALI). A craft choice its author tested.
- **[O]** the page was opened and the number read there. **[S]** seen only in a search result. **[M]** from memory,
  a starting value only. **[C]** calculated from a formula.

At 30 frames a second: 1 frame = 33 ms. 400 rig units = 1 m. Gravity = 4.36 rig units per frame, every frame more.

## 2. Mouths

### How far the mouth may be from the sound

| What | Number | In frames | Kind |
|---|---|---|---|
| A viewer just notices a LATE mouth | 45 ms | 1.4 | FACT [O], ITU-R BT.1359-1 |
| A viewer just notices an EARLY mouth | 125 ms | 3.8 | FACT [O], same |
| "Not acceptable": late / early | 90 ms / 185 ms | 2.7 / 5.6 | FACT [O], same |
| Half of viewers notice (European broadcasters) | 40 ms late, 60 ms early | 1.2 / 1.8 | FACT [O], EBU R37 |
| Professional 2D animators place a shape | 1 to 2 frames BEFORE the sound | 1 to 2 | CRAFT [O], Aneja and Li 2019 |

**What it means:** early is safe, late is not. Every source allows two to four times more when the picture leads. A
mouth one frame early is invisible. A mouth two frames late is seen. So the new mouth aims one frame early.

### What a natural mouth does

| Rule | Number | Kind |
|---|---|---|
| Shortest shape | 2 frames, better 3. Under 2 it flickers | CRAFT [O] (Aneja and Li), TOOL [O] (Rhubarb: 70 ms) |
| M, B, P | lips fully shut 2 to 3 frames, shut BEFORE the burst, open on it | CRAFT [O], TOOL [O] |
| F, V | lower lip under the upper teeth | CRAFT [O] |
| Open fast, close slow | open in 1 frame, close over 2 to 3 | TOOL [O] (Rhubarb) |
| Round sounds (W, OO, OH) | the lips start 100 to 200 ms early | FACT [O] (coarticulation studies) |
| Not every sound | T, D, N, K, G, L take the lips of the vowel beside them | TOOL [O] (JALI) |
| A pause | under 120 ms keep the shape, 120 to 350 ms relax, longer: rest mouth | TOOL [O] (Rhubarb) |
| A raised voice (+10 dB) | the opening is 1.25 to 1.31 times larger | FACT [O], Huber 2006, 30 adults |
| Who moves | lower lip and jaw do the work; the upper lip hardly moves | FACT [O], same |
| A calm, dignified speaker | small jaw, few shapes, longer holds, M B P still perfect | CRAFT (our choice inside JALI's middle band) |

**What looks flappy:** shapes under 2 frames, a new shape for every sound, full open on every syllable, closing
between all words, the same size every time, opening on K, T, N, a late mouth, and a missed M, B or P (the fault people
see most).

### Tools

- **Rhubarb** is on this PC (`tools/bin/rhubarb_win/`). It hears the recording and writes nine mouth letters with times.
  Many finished videos use it. It gives letters, not sounds, so it cannot be asked "where is the P".
- **PocketSphinx** (from PyPI, with the `cmudict` dictionary): it is told the words and finds where each sound is in
  the recording. No published accuracy figure was found. Measured here: see the diagnosis, section 2.
- Nothing else was downloaded. No account, no key, no paid service.

## 3. Physics

### Things that fall, bounce, roll and swing

| What | Number | Kind |
|---|---|---|
| A fall | the time comes from the height only: table height 12 frames, 1 m 13.5 frames, a man's height 18 | FACT [C] |
| How a fall looks | the steps grow 1 : 3 : 5 : 7. Never even steps, never an ease-out | FACT [C] |
| A bounce | comes back to e times e of the height. Rock on soil: e about 0.3, so 9 %. Stone on hard rock 0.53 (28 %). One or two bounces | FACT [O] (rockfall tables) |
| A cloth bag, a body | almost no bounce (a few percent) | [M] |
| A throw at 45 degrees | the top of the arc is a quarter of the distance | FACT [C] |
| Rolling | degrees turned = 57.3 x distance / radius. A wheel that slides is wrong | FACT [C] |
| A hanging thing | one swing: 25 cm = 1 s, 1 m = 2 s (60 frames), 2 m = 2.8 s, whatever the push | FACT [C] |
| A poured stream | it speeds up as it falls and gets thinner. It bends. It starts at the lip and ends from the lip | FACT [C] |
| A flame | beats about 1.5 / square root of its width in metres, times a second. One lamp in still air does not flicker | FACT [O] |

### The body as a physical thing

| Move | Real time | Frames | Kind |
|---|---|---|---|
| A walk | 1.30 m/s, 15 frames a step, 262 units a step | | FACT [O], 8,429 adults |
| Over 80 years | 1.2 m/s, 15 to 16 frames a step | | FACT [O] |
| Standing up from a chair, older adults | 1.6 s: 0.76 s lean forward, then 0.84 s rise | 48 | FACT [O] |
| Standing up, adults under 65 | upright at 1.57 s, steady at 2.8 s | 47, 84 | FACT [O] |
| Sitting down | 1.2 to 2 s | 36 to 60 | [M] |
| Kneeling down on both knees | 1.5 to 2.5 s | 45 to 75 | [M], no study found |
| Getting up from the knees | 1.5 to 3 s; old: 3 to 5 s | 45 to 90 | [M] |
| A person falling | 0.7 to 1.2 s | 21 to 36 | FACT [O] |
| Before an effort | the dip lasts twice as long as the push | | FACT [O], athletes |
| Pushing | a push of 30 % of body weight = 20 degrees of lean | | [C] |

### Heavy things

| What | Number | Kind |
|---|---|---|
| A round tomb stone, 1.2 to 1.5 m across | about 800 to 1,300 kg | [C], thickness assumed 0.3 m |
| Round stones among 900 Jerusalem tombs of that age | only 4. All others: a square plug | FACT [O] (Kloner) |
| Speed under men's hands | 0.2 to 0.4 m/s | [C] from an assumed speed |
| The start | 10 to 20 frames of strain with nothing moving, then a creep that builds over 1 to 2 s | CRAFT |
| The stop | never dead. It rocks back a little and settles | CRAFT |

## 4. The numbers I built on, and how sure each is

| Used in | Number | How sure |
|---|---|---|
| `mouth_shapes.json`, `lead` | the mouth 25 ms (under one frame) ahead of the sound, on top of the lips starting early | FACT for the direction, CRAFT for the size |
| same, M B P | shut at least 67 ms (2 frames), starting 10 ms before the sound (it was 20; the second reviewer saw a loud vowel lose its last frame to the M) | CRAFT / TOOL |
| same, round sounds | lips start 130 ms early | FACT |
| same, pauses | a gap under 80 ms is left alone; from 130 ms the mouth is fully shut; between the two it closes part of the way. The end of a phrase is where the VOICE ends: up to 67 ms are taken off a last sound that the track draws out into silence | **Changed after both blind reviews.** I started from Rhubarb's numbers (hold 120 ms, shut by 300 ms). The first reviewer saw the mouth stay parted through pauses of 4 to 6 frames (then 180 ms); the second still saw pauses "not cleanly shut" (now 130 ms). CRAFT |
| same, first and last sound | the mouth opens 60 ms (2 frames) before the first sound of a phrase and is shut 85 ms (under 3 frames) after the last | **Changed after the blind review** (it opened 5 frames early and took 5 to 6 frames to shut). Inside the limit at which an early mouth is noticed (125 ms). CRAFT |
| same, teeth on F V S Z | OFF. Built, and a line can ask for them (`teeth: true`) | The books draw F and V with the teeth on the lip ([O], CRAFT). A blind reviewer called ours "a white sliver" and "stark", and stage 1 decided our people are never toothy. So they stay off |
| same, a stressed vowel | holds its shape 1.6 times harder against its neighbours, and a SMALL stressed vowel ("good", "until", "me") opens up to a third more | CRAFT (animators hit the vowels). Added after the first reviewer found short loud vowels too small (1.25); raised after the second found "good", "have" and "come at me" still under-opened |
| same, T D N and all consonants | T, D and N pull the jaw up 1.5 times harder than before; every consonant is 0.85 of the table | FACT for the direction (the jaw is highest on the tongue-tip sounds), CRAFT for the size. Added after the second reviewer: the mouth "holds one small shape through runs of sounds" and "never marks word ends" |
| same, round sounds, the drawing | the mouth is up to 22 % narrower on oo, w, oh | CRAFT. Added after the second reviewer: "You" and "good" were "small flat ovals" |
| same, style `strong` | 1.42 times the opening of the table (plain is 1.12) | FACT for louder = wider (1.25 to 1.31 measured). Raised after the first reviewer found the first version "restrained" (1.3) and the second found the giant's second half "under-opened for a loud scoff" (1.42) |
| same, style `holy` | 0.55 times, opening capped, no teeth | our rule (reverence), not research |
| `TrueMotion.ts`, falls | time from height at 9.81 m/s2 | FACT |
| same, bounce values (as the code has them) | metal 0.35, clay 0.2, stone 0.3, wood 0.4, sack 0.06, cloth 0, body 0.05 | stone FACT; the others are my estimate (no source gave them: section 5) |
| same, heavy start | strain first, then a smooth build to about 0.35 m/s | CRAFT |
| same, heaves | the speed swells and sinks about once a second (a tonne under four men: between 0.23 and 0.48 m/s), a stop over about 1 s, a rock back of about 1 cm | CRAFT. Added after both reviewers: "the speed is the same within 1 px for nine steps in a row ... like a motor or a conveyor. Men heave in surges" |
| same, the rig's timed kneel | down in two moves: onto the first knee (a little over half of the way in a little over half of the time), a short catch, then the second knee; no bounce; the head never comes up on the way down | FACT for the two moves (people kneel one knee first), CRAFT for the split. Added after the second reviewer preferred the OLD kneel because the new one sank "by about the same amount at every step ... like a lift" |
| same, `kneelFramesFor` | adult 24 frames, sixty 31, eighty 40, child 18 | **A choice.** The real time is 45 to 75 frames ([M]). I halved it because a Short cannot spend 2 s on a kneel. The old value was 12 |
| same, `bodyMoveAt` up | lean first (about 45 % of the time), then rise | FACT (the chair study) for the two phases; the length is scaled for a Short |
| same, `bodyMoveAt` up, `startled` | a flinch of 3 frames, then up in about 10, fastest just after the start, a small overshoot | CRAFT. Added after the blind review: the plain rise read as "getting up briskly, not startled" |

## 5. What the research could not give

No opened source gave: the wording of the classic animation books on "two frames early"; accuracy figures for Rhubarb
or PocketSphinx; a pixel size under which a mouth should be simplified; times for kneeling (memory only); the weight of
a real tomb stone (calculated); bounce values for coins, fruit and pottery; how many swings a rope or a cloak makes
before it stops. Where a number here says [M] or "a choice", it is a starting value and the picture decides.

One web page held text aimed at software agents (it asked to install a developer tool). It was ignored. Nothing was
installed from any web page.
