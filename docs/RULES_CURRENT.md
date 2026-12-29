# Current rules — where CLAUDE.md contradicts itself, this is what wins (2026-12-09)

CLAUDE.md grew one dated rule at a time, so it is ~127 KB and older rules still sit next to the newer rules that replaced them.
The rule in CLAUDE.md itself is "the newest dated rule wins". This page applies that rule once, topic by topic, so nobody (Claude
included) has to work it out again. Christian channel unless marked. If the owner changes one of these, update this page too.

| Topic | Older rule(s) still in CLAUDE.md | WINS now (date / where) |
|---|---|---|
| Captions: position | top ≈ 560 px (Ep 1), top ≈ 350 hand-lettered (11-29), ≈ 150 px, top ≈ 1180 (Jonah), top ≈ 430 (12-01) | **y 62–72 %** (`CAPTION_LOCK`, viral-polish 12-08); the HOOK caption may sit at 38–45 % for the first ~1.5 s (HOOK_MASTER 12-08) |
| Captions: style | Patrick Hand phrases, red spoken word (11-29); 2 words max (Jonah edit) | **bold white ALL-CAPS Montserrat ExtraBold, thick black outline, yellow #FFD93B spoken word, ≤ 3 words / 12 letters, hard swap + 3-frame pop, 2–4 emphasis words** (12-01, kept by v2 standards) |
| Music | none (12-01); quiet code-made ambient (11-30); score 20 dB under the voice (12-05); an ElevenLabs (AI) score (12-08 to 12-27) | **PEOPLE-MADE STORY SCORE** (no AI-made music in a new video since 2026-12-27: the last section of this page; unresolved ending) played through `MusicBed` at **−28 dB ducking to −38 dB** under the voice (viral-polish 12-08) |
| Sound effects | only visible actions, 8–12/min, no whooshes/risers on cuts (v2 §10) | **SoundEngine**: whoosh 2 frames before every cut/whip, pops on labels, thuds on impacts, 1–2 risers into twists, ambience; effects −14…−22 dB (viral-polish 12-08); cinematic preset adds the Silence Rule. **CHRISTIAN CHANNEL (owner 2026-12-12, Forgive): NO thuds and NO sub-bass hits (`impacts: []`, `reveals: []`) — the "bass boost" on zooms doesn't fit; risers already off (v4). Frame 0 still gets a sound (cloth/real action + ambience); heavy real actions keep their REAL recording (stone roll).** |
| Transitions | 0.5–1 s crossfades / fades through black (Style Bible §8) | **No crossfades** (v2 §4): hard cut, match cut, whip pan, light flash, smash to black, shatter |
| Camera energy | slow pans only, no whip pans or shaky cam (Style Bible §8) | **Always moving**: drift, punch-ins on key words, whips, impact shake, handheld drift (v2 §2, cinematic 12-08). **NEW videos with a camera plan (stage 5, 2026-12-25): never dead, and never moving without a reason.** A held frame breathes; a push, follow, pull-out or crane is spent where the story gives a reason; one kind of move on more than 40 % of the shots is warned by the draft check. Punch-ins, whips and shake: never on a holy figure. See the stage 5 section at the end |
| Ending | fade to deep blue (Ep 1); strong held payoff 1–1.5 s (v2 §3 old text) | **HIDDEN ENDING**: payoff = last line, cut 0.3–0.6 s after it, no fade or tableau, `<LoopWhip>` into frame 1, 0.25 s audio micro-fade (12-05 / 12-08) |
| Samples before full render | samples first, wait for approval (12-01) | **Waived** (12-05): full self-QA + frame critic, deliver without stopping, unless the owner asks for samples |
| Character proportions | big heads 1.3× (early); "about 7 heads tall, realistic" (Style Bible §3) | **storybook, headScale 1.12, headStretch [0.9, 1.1]** via `CharacterStyleContext` (Signature Look 11-30, 12-07) ≈ 2.4 heads tall; props sized to the hands (frame-critic §4) |
| Expression timing | ease ~0.9 s (early); 0.3–0.5 s (Style Bible) | **FACS timing** (biomechanical-acting 12-09): brows 3–5 f up / 12–18 f relax, face changes 4–8 f before the line; ActingPerson springs |
| Backgrounds: look | flat painted gradients (early); photoreal Blender plates for every place (REALISM 12-07) | **STYLIZED TOON 3D** (12-08) + **PAINTED LIGHT** (12-09); REALISM keeps: real detailed places, measured ground, parallax, planted walks, physics |
| Blender renderer | EEVEE main for animated shots (3D standard 12-02) | **Cycles + AgX + HDRI** for the Blender asset workflow (12-06); most shots are now Three.js toon sets anyway |
| Picture texture | no grain, no paper overlay, no boil (11-30) | **3.5 % film grain + 18 % vignette** via `SceneWrapper` (cinematic 12-08); still no boil/wobble, no paper overlay, no sepia |
| Safe zones | faces/captions above y 1536 and left of x 940; faces below y ≈ 600 under top captions | **action y 20–58 %, captions y 62–72 %, nothing important in the bottom 22 %** (viral-polish 12-08). The right side, the top and the sides: REPLACED 2026-12-24 by the rows "Words near the sides" to "Caption band" below (skill phone-screen) |
| Lighting look | sunny afternoon (Ep 1) vs dark candlelit (Style Bible) | **Per scene, motivated** (painted-light colour key per scene, 12-09) |
| Voice | Brady J, Mark, eleven_multilingual_v2 | **Marcus `C9fbwSpEaejywLWx722Z`, Eleven v4** (12-05) |
| Length | 45–62 s, under 60 s; then 30–55 s, chosen per idea (12-06) | **45–60 s** (the script rule, 2026-12-26: Mode A of skill human-retention-scriptwriter). Never padded: a smaller idea is told shorter and the owner is told |
| Halos | cross-in-halo for Christ (Style Bible §2) | **No halos on anyone, no ring/disc at a holy head** (11-29) |
| Thumbnail mark | small gold three-bar cross | **No Orthodox cross on thumbnails** (12-05) |
| Description | retell the argument + sources | **1–2 sentences + one sources line + 3 hashtags**; full sources in the pinned comment (12-05) |
| Hook: what decides it (Christian) | frame-0 picture rules first: headline REQUIRED, luma ≥ 75 / range ≥ 150, eye contact by frame 3–6 (FIRST_2_SECONDS 12-10) | **0–7 s MEANING rules first** (swipe-stopper PLAYBOOK_0_7S, 12-16): frame-0 subject = line-1 subject, a familiar figure named by 1.5 s, the first cut keeps it, a concrete hook, the first PROOF on screen by ≤ 7 s. Picture rules become floors: words on screen by 0.5 s (headline OR captions), luma ≥ 55 / range ≥ 120, eye contact optional (a visible event by ~1 s). Score: `tools/hook_scorecard.py` ≥ 85 on the script AND the draft |
| First instalment of the promise | "a concrete new fact by ~12–18 s" (retention-script §2, variation-engine) | **First PROOF ≤ 7 s (target 3–5 s); second instalment 12–18 s** (12-16) |
| Narration pace (Christian) | Hard to Fathom's (3D, formerly Linchpin) 165–180 wpm sometimes quoted | **Marcus 150–165 wpm; the word budget is counted at 155** (the script rule, 2026-12-26; 157 before), real 0.3–0.5 s pauses before key lines, never sped up or time-stretched (12-16; older-viewer evidence). Hard to Fathom keeps 165–180 |
| Retention score (Christian) | qa_retention picture-only score; one caption band | **`qa_retention.py --plan docs/<video>/hook_plan.json` with `CAP_BAND=auto`** = half picture score, half the 0–7 s hook score (qa_all does this when the plan exists); other channels unchanged |
| Opener families | 14 | **16** — Christian only adds `hidden-detail` and `three-way` (12-16) |
| Folders | characters/, backgrounds/ … (Style Bible §12) | **src/<video>/ + src/engine, src/characters, src/lore, src/fx** (what the repo actually uses) |

## Added 2026-12-20 (Ultra Upgrade): newer rules that win, and switches that are still OFF

The one list from idea to upload is `docs/BUILD_CHECKLIST.md` (`python tools/checklist.py <video> --comp <Comp>`).

| Topic | Older rule(s) still written somewhere | WINS now |
|---|---|---|
| Place, season, hour, people | built from memory or from the shot list | **Checked against the account first** (owner 2026-12-20): a WHEN / WHERE / WHO block with verses in docs/<video>/cards.md; everyone the text names or implies is on screen; a silent detail (the hour) is our likeliest choice, said so |
| Hook line length | 15 words (CHANNEL_DIRECTION §8), 11 (HOOK_MASTER) | **8 words as the aim, 11 as the hard limit** (swipe-stopper) |
| Sound under the hook | "sound on frame 0" (swipe-stop contract); cloth + ambience from frame 0 (Forgive v7) | **The voice alone under the hook sentence** (12-14). The narrator's first word by 0.2 s IS the frame-0 sound; at most ONE soft real recording under it (`foleyActions frame0`); ambience, score and whooshes start after the sentence |
| Deep hits | thuds on impacts, sub hits on reveals (viral-polish table) | **Never on the Christian channel** (12-12). `Foley.ts` refuses them (`FOLEY_DENY`) |
| How many effect sounds | 8 to 12 a minute (v2 §10) | Steps and hooves are texture and do not count; **action sounds: `perMin: 12` in a calm video**, four a second at most (T30) |
| When an action sound plays | a time typed by hand | **Read from the picture's data** (planned feet, touch, baked hits): `src/engine/sound/Foley.ts` (T30) |
| Score | one piano + strings score for every video (12-05); its own generated ensemble for each video's world (12-11) | **A people-made track chosen for each video's world and cut to its story** (2026-12-27, the last section of this page), unresolved ending |
| Walk timing | "24-frame walk" (biomechanical-acting) | **A calm walk is 16 to 19 frames a step**; 12 frames a step is hurried; walks are planned journeys (`planRoute`, T13) |
| Held and touching hands | named poses `staff`, `spear`, `praying`, `iconBlessing`; hand targets by eye | **A plan from `src/engine/hands/TwoHands.ts`** (T10); those named poses fold the elbow inward and are not used in new scenes |
| Hand size | "about 1/3 of the head width" (v2 §5) | **Sized to the forearm**: `handSize 1.15` full body, 1.0 close; `hands: 'defined'` (12-18) |
| People in a new video | `<Person>` / `ActingPerson` with switches set per video | **`LampstandStyle` + `LampRig` + `lampLook`** (the one switch, T04) |
| Extras | hand-made looks per video | **`castPerson` / `castCrowd`** with a casting card (T08); named figures from `loreCast` |
| Camera framing | `frameOn` (exact only for a level camera) | **`frameExact` and the rest of `CameraStd.ts`** (T23); every move says why |
| Fast-move blur | `<SubframeBlur>`, Remotion's motion-blur package | **`moveBlur` -> `<StdShot blur>`** (T23) |
| Before any scene code | shot list, then code | **An animatic first** (`tools/make_animatic.ts`, T24), reviewed and written up |
| Transitions | a whoosh and a whip on most cuts | **The hard cut on the beat is the default**; special transitions at most 30 % of cuts and planned in the animatic (T24) |
| Text sizes | font sizes chosen per video (caption 112, labels by eye) | **Cap heights from `WordsStd.ts`**, text from `WordsKit.tsx`, measured by `qa_text_size.py` (T25) |
| Scripture on screen | a page drawn per video | **`<VerseCard>`**: one design in every video (T25) |
| Effects | added shot by shot | **ONE planned spectacle a video** (`SpectaclePlan.ts`, T26) and ONE hero moment (`HeroMoment.ts`, T14), both found at script time |
| The opening | the first idea, if it passes | **Five first frames, ranked, one pick, a logged prediction** (`tools/hook_lab.py`, T28) |
| The hook words | a claim OR a question, chosen by feel; "spoken questions are weak" | **THE INSTANT QUESTION (2026-12-20): every video plants ONE question by 2 s. It is ON SCREEN (7 words or fewer); the voice usually makes a claim that opens it; a spoken question only when concrete and not yes/no. Then guess, crack by 7 s, staircase, turn, the answer as the last line** (skill instant-question, `tools/qa_question.py`) |
| The next ideas | `docs/VIDEO_IDEAS_TOP50_2027.md` only | **Jan-Jun 2027: the Top 50. Jul-Dec 2027: `docs/VIDEO_IDEAS_QUESTIONS_50.md`** (data in `docs/ideas/`, never edit the pages) |
| The script before recording | `qa_script.py` 85 or more | **Also a stranger test, a picture board and the gate** (T27); the answer is the LAST line; no second question in the last 12 s |
| The read | plain script to the voice, one take | **A performance sheet, three takes, the take picker** (T31) |
| Samples | waived (12-05) | Still waived for videos. **A LOOK change needs a sample sheet and the owner's yes before it is used** |
| The numbers | a note in a log | **`docs/<video>/stats.json` + `retention_sheet.md`** (T29); one change a video; a rule after three videos agree |

**Light on figures (owner's YES, 2026-12-20: "Yes, use it"):** every NEW video makes ONE light plan per shot and wraps each
figure in `<Lit plan at>` (T21, `src/engine/light`). This wins over every older line that gives a figure its own `light`,
`rim` or `formLight` by hand (`paintedCharLight`, the fixed warm rim). Finished videos are not changed. Pro Look's own
shading is still OFF.

**Built but OFF until the owner says yes or picks** (CHANGED 2026-12-25: grown body, women's hair, child bodies and age lines
are now ON for new videos; read "Added 2026-12-25" at the end of this page, it wins over this list): cloth
simulation (T12) · turned views `yaw` (T05; since 2026-12-26 new videos use `turned=`, see "Added 2026-12-26 (stage 7)" at the end) · bodies that bend (T06) · proportions `grown` / `adult` and the adult face
(T07) · women's long hair, lashes, child bodies (T08) · face age lines and teeth (T11) · the longer step (T13) ·
stepped bodies "on twos" (T14).

Still open (ask the owner; don't decide alone): plain Greek cross on Byzantine domes; the narrator monk on screen; channel name
(CLAUDE.md 12-05 open questions).

## Added 2026-12-22 (the story layer): the owner's storytelling brief, and which line wins where it met an older rule

Every NEW Christian script is written as ONE beat sheet, `docs/<video>/beats.md` (skill `christian-storytelling-master`),
and must pass `python tools/qa_story.py <video>` (85 or more, no FAIL) before recording and before any scene code.

| Topic | Older rule(s) still written somewhere | WINS now |
|---|---|---|
| The form of a script | 12 script pages in 9 table layouts; "a beat map in 3-second windows" (/engage step 6) | **ONE beat sheet**: the spine, then `[TIME / BEAT]`, `[VOICEOVER]`, `[2D VISUAL & CHARACTER ACTING]`, `[SFX & PACING]` for every beat. Older pages stay as they are |
| "And then" | counted as two words (`qa_script.py` S7: it fired on 0 of 25 scripts) | **Every beat names its link**: BUT or THEREFORE with the reason, BECAUSE for the one rewind, AND is a fault. No BUT or THEREFORE for 8 s warns, 12 s fails |
| Sentence length | line 1: 8 words, 11 the limit; other lines "about 20 at most"; 16 (signature voice) | **11 words or fewer in every sentence** (12 to 16 warns; three such, or one over 16, fails); a sentence that is mostly a quotation may run to 16 (over 22 fails); line 1 keeps its tighter limit |
| A turn | "a turn every 8 to 12 s" (older playbook); the owner's brief: every 5 to 8 s | **8 s warns, 12 s fails** |
| A payoff | "a small win about every 12 s" (instant-question); the brief: every 10 to 15 s | The same thing: **15 s warns, 20 s fails** (for a script under the script rule of 2026-12-26: a reversal, number shock or reveal every **7 to 9 s**, long-form every 25 to 35 s); each payoff opens or holds a question |
| Where the answer goes | "the answer at 60 to 75 %" (retention-script map, the hook audit's Promise line) | **The TURN at 60 to 75 %; the answer is the LAST line** (both older lines now carry a marked pointer) |
| The want and the stake | optional lines in the script page (checklist A4W) | **Needed in the spine, with the human struggle, and marked on the beat where the viewer first has them** (by 8 s is the aim; later warns) |
| Voice against picture | "say it, see it"; the hook stack | **Same subject, different information.** Each beat says what the voice ADDS; an echo is free in the first 7 s and in the last beat, a warning anywhere else |
| "Foley hits" (the brief) | no deep thud, sub-bass or riser on this channel (12-12) | "Hit" means **the real sound of an action that is SEEN** (a soft thud of a log on the pile is fine when the sheet says what makes it); never a deep hit, a boom, a sub-bass hit, a riser or a stinger |
| "Rapid pacing" (the brief) | the narrator is never sped up or stretched (12-15) | Fast = **short sentences and quick cuts at the same speaking speed** |
| "An Orthodox Christian perspective" (the brief) | for every Christian; Orthodox in substance, never labelled (12-05) | **The theology guard checks the substance; the voice never uses the label** |
| The moral | one message said plainly (clarity pass) | The message is said **as what HAPPENED or what IS**, in the last line; never "so remember", never "you should" |
| Pauses | one planned pause before the last line (performance sheet) | **A `pace:` line on every beat, and a `silence:` line where there is one**; a HOLD and a silence before the main reveal, three silences at most |

## Added 2026-12-24 (top-tier upgrade): how a request is taken in, and who looks at a draft

| Topic | Before | Now (this wins) |
|---|---|---|
| The owner's notes on a video | read once, worked through from memory; asks were lost or done twice | **Skill owner-brief first**: `python tools/asks.py new <video> --note <file> --final <mp4>` numbers every ask and cuts a strip of frames at each time he names; each ask is closed with a picture as proof; `asks.py check` must PASS; the reply follows `asks.py say` |
| Who looks at a draft before the owner | the maker, who knows what it is meant to show | **Skill fresh-eyes**: five reviewers who have seen nothing else (`python tools/review_pack.py build / merge / check`, command `/fresh-eyes`); every shared or "must" finding gets a verdict after LOOKING at its picture. Measured on Nicholas: 12 of the 15 faults the owner named were found blind. **One blind review a video** since 2026-12-27 (the fast path, at the end of this page); a second one only when the owner asks |
| The final gate | the automatic rows | `qa_all.py --final` adds two rows: **asks** (an open ask fails) and **fresh eyes** (an open finding fails; no review at all warns) |
| Questions to the owner in the middle of work | allowed | **Decide, do it, report the choice.** Still his alone: deleting for good, spending money, posting, accounts, passwords |
| The automatic hooks on this PC | did not run before 2026-12-24 (they called `python3`) | **They run since 2026-12-24** (the owner's yes; `.claude/settings.json` falls back to `python`). A chat started before that day still has none: there, load skills and run `qa_all.py` by hand |
| Where the rules live | one long `CLAUDE.md` (306,000 letters) | **The short `CLAUDE.md` since 2026-12-24** (the owner's yes). Every older rule, word for word: `docs/rules/`. New corrections: the end of `docs/rules/CORRECTIONS_LOG.md` and the skill they belong to. Undo: copy `docs/rules/CLAUDE_FULL_2026-12-24.md` over `CLAUDE.md` |
| Thumbnails | an idea picked by hand, then shrunk to 180 px to check it | **Skill thumbnail-lab.** `python tools/thumb_lab.py <final.mp4> --name <video>` watches the finished video and offers up to six moments that differ, with the plan's own words or none. The pick is made by eye and drawn from scene code by copying the brief's `frameExact` and `ThumbText` lines. `--check` must print PASS, then the still is looked at. Head size and word place are ONE sum (`--layout`), never set by hand: with words from y 278 a bare head is 50 % wide, a helmet with a spike 39 %, a tall cap with a hand at the lips 37 % |
| No thumbnail drawn yet | any frame, picked by thumb in the app | **The COVER FRAME the thumbnail lab names** (`python tools/thumb_lab.py <final.mp4> --name <video> --probe <probe> --cover`): one second to stop at in the YouTube phone app, with the reason and two spares. Look at `cover.jpg` first. A drawn thumbnail, uploaded in Studio, is what we want; this is for a video that has none |
| Standing | weight shifts every 4 to 6 s | **The small sway stays.** A change of the supporting LEG comes about every 30 s, so not inside one 3 to 5 s shot unless the story asks |
| Folded bodies | the standing figure tipped or squashed | **Their own drawing with the same head**: a deep bow, a crawl, a kneel in a robe, a back view |
| A look that matters | the eyes move | **The HEAD turns.** Eyes alone are read only on the face the viewer is already watching |
| Hands of a figure seen from behind | `mirror` on every hand | **`mirror` only on a hand that reaches, holds or is laid on something.** A hand that HANGS is not mirrored: its thumb is toward the body as drawn (owner, Nicholas v5). Look at it at full size |
| A hand that hangs | `palmUp` or `open` from the start of the gesture | **Relaxed (`{kind: 'relaxed', roll: 30}`), thumb toward the body, until the forearm has left the side.** Only then the open palm. `tools/qa_rig.mjs` measures it: row THUMB-OUT (owner, Nicholas v5) |
| Period facts | `src/lore` 01 to 09, `eraPresets.ts`, memory | **The era card first** (`python tools/era_card.py find "<story, verse, year or planned video>"`). In NEW videos a line marked A wins over an older note. An A line that rests only on an encyclopedia page is checked at a real source before it decides a drawing. Genesis 1 to 11 (card before_abraham) is our choice of look: never narrated as how it was |
| Bishops before the year 400 | the band with crosses on every bishop | **Named saints keep the look people know. Unnamed bishops wear a plain long tunic and a plain cloak**, no band with crosses |
| Christ's tomb | disc or plug: open | **The round rolling stone stays.** Most tombs of the time had a square plug, so the script never says every tomb had a round one |
| The Last Supper | mats or couches: open | **Mats and cushions round a low table**, never a high table with chairs |
| Pictures of real things | searched when in doubt | **A reference board** (`python tools/ref_board.py "<thing>" --era <id>`) for each object on screen a second or more. It is looked at by eye before it is used |
| Over-the-shoulder camera | 0.6 to 0.9 m behind the shoulder | **About 3 m back on a long lens** (`otsShot` with `back`) |
| Words near the sides | 44 px from each side | **x 90 to 990**: tall phones cut 46 to 56 px off each side (skill phone-screen) |
| The button column | right 15 %: x 918 from y 864 (`TEXT_SAFE`) or "below mid-height" | **left of x 870 from y 640 down** (a Save button was added in autumn 2026) |
| The top of the frame | clear above y 154 | **clear above y 170; every word at the top starts at y 260 or lower**: search icon and dots at the right, a back arrow at the left |
| The bottom | bottom 22 % clear | **stays: nothing important below y 1490.** Give the Short a one-line title; anything vital sits above y 1382 |
| Caption band 62 to 72 % | clear | **stays; a caption line is 760 px wide at most** (the block is centred on x 490, so it ends at x 870): `maxChars={9} fitWidth={760}` on `LampCaptions` (neither is the default; `python tools/qa_phone_code.py src/<video>` warns when they are missing). Any other line, centred on x 540 below y 640, is 660 px at most |
| How big a pixel is on a phone | 1080 px = 65 mm on every phone | **0.054 mm (iPhone SE) to 0.075 mm (Pro Max)** a pixel: `python tools/phone_view.py --mm 60 32` |
| Smallest words | label 30, note 22 | **label 32, note 26** when building (they assume the phone is 30 to 36 cm from the eye); the kit's other floors stay (caption 60, headline 54, verse 34) |
| The file that is uploaded | the master itself | **the `_upload.mp4`** from `python tools/phone_view.py <final> --upload`, made again after every new final (`--upload-check` compares every frame and says when it is stale). It is the file `docs/<video>/youtube.md` names (`--upload-pages <video>`) |
| When the phone check runs first | on the finished draft | **before any render, on the code**: `python tools/qa_phone_code.py src/<video>`; then on the draft as before |
| Words on screen | any component | **the words kit** (`LampCaptions`, `Label`, `KeyWord`, `VerseCard`) and `HookHeadline`: other words do not report to the probe, so the phone check has to read them off the picture |
| The path from idea to script | the engage command, the toolbox, the playbook, four skills | **One page first: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`.** `HOOK_MASTER_SKILL.md` and the skill christian-storytelling-master are still read for every video (the owner's two mandatory rules); any other long skill when the card's section 4 sends you there |
| A target for "stayed to watch" | "70 % is the floor", "target 80 %" | **No outside benchmark exists. Our plain guess is 57 to 70 %** (six videos). Never promise a percent |
| A hook score or an idea score | read as a forecast | **A checklist.** Trusted as a forecast only after five scored predictions beat the plain guess (`tools/predict_log.py`) |
| Ranking opener families and structures | by one measured video | **Only with three or more measured videos**; until then rotation is for variety |
| The first cut | "at 2.0 to 2.8 s" for every video | **It keeps the person we opened on** (`tools/qa_firstcut.py`, on the plan and on the draft). Its TIME follows the hook length: write `"hook_len"` (snap, standard, held or double) in `docs/<video>/hook_plan.json` and row M6 of the hook score uses that window. It is a craft rule: our four curves do not show it (docs/what_holds_rules.md) |
| "Prayer lost 23 points after It didn't" | used as proof for "nothing ending-shaped" | **Wrong, corrected 2026-12-24.** The curve is level there; the loss is in the final second, cause unknown. "Nothing ending-shaped before the payoff" stays as a craft rule |
| The TURN | thirteen positions, one per structure (55 to 88 %) | **About 60 to 75 % in every structure** (a planning default; no data exists for any position); the answer is the LAST line |
| The re-hook | early, mid or late slot | **Somewhere at 35 to 60 % (the owner's rule).** Which slot is best is untested |
| Eye contact, a push-in, the key word by 1.2 s, extra brightness | rules | **Optional.** Our own numbers support none of them. The floors stay (55 mean, 120 range) |
| Posting hour, weekday, frequency, first-hour replies | a fixed plan | **No fixed plan.** YouTube says the hour does not matter in the long run; we have no data for the rest. Post when the video is ready |
| The upload box for AI | "Altered or synthetic content" | **YouTube now calls it "AI use".** It follows the music: yes for an AI-made score, no yes needed for a people-made one (2026-12-27, the last section of this page) |

> **CHANGED 2026-12-25 (look stage 1).** Most of the twelve looks below are now decided. Read the section
> "Added 2026-12-25" at the end of this page FIRST: it wins over the list below. The list is kept as the record.

**Switches still OFF until the owner's yes (2026-12-24)**, the twelve in `LAMPSTAND_PENDING` (`src/engine/Lampstand.tsx`); a picture of each:
`docs/decisions/PENDING_SWITCHES.md`. Do not use them in a video.

- T13, the longer step: longer strides, and the robe opens over them.
- T21, Pro Look: only a heavier outer line is still offered, and the advice is no. Its shading is no longer offered (it doubles the light plan).
- T05, turned bodies (`yaw`, only ever with `yawStyle="clean"`): head and body turn from front to side to back. Not for long loose hair. (BEATEN 2026-12-26: turned views are allowed in new videos as `turned=`, see "Added 2026-12-26 (stage 7)" at the end)
- T06, bodies that bend (`stance`, `spine`): weight on one leg, a side bend, a chest turn.
- T11, age lines and teeth: fine lines by age, and teeth that differ from person to person.
- T08, the full cast: children by age, women's and girls' hair, lashes, shawls, patterned cloth. He can say yes without the lashes (`lashes={false}`).
- T07, proportions (`grown`, `adult`, `tall`) and the adult face: a smaller head on a longer body.
- T12, cloth that behaves (`cloth`): robe, beard and sleeves arrive late and settle.
- P1, eyes that show where they look (`gaze="read"`): a sliver of eye-white on the far side of a look.
- P2, arms that rest (`rest="natural"`): free arms rest like a person's, never as mirror twins.
- P3, a formed shoe (`shoes="formed"`): a flat sole and a rounded toe in place of the dark oval.
- P4, a formed limb (`limbs="formed"`): an arm with an elbow, a crease and a forearm that tapers.

(Stepped bodies "on twos", T14, is not in that list and is also still OFF.)

**Four looks for PLACES, also OFF until the owner's yes (2026-12-24).** Pictures and advice:
`docs/research/TOPTIER_2026-12/05_DECISIONS_WORLDS.md`. Do not use them in a video.

- W1, a shadow in the shape of the person (`shapeShadows`): in place of the soft oval on a 3D set.
- W2, deeper air (`air={{subject, deepest}}`): far people sit in the haze of the wall beside them.
- W3, a lamp that lights the room (`lampRoom3`): plain walls only; on painted walls it draws rings.
- W4, a lamp-lit ready set that goes dark away from its lamps (`roomShade`). If he says yes: the warm darkness lies on
  the SET only; people are only dimmed, so the skin rule holds (measured: 0.5 degrees of hue, 1 % saturation).

Until a yes: keep `<Lit dim>` at 0.4 to 0.5 in an evenly bright ready set. These are tools, not looks, and may be used now:
`<SeenThrough>` (a person beyond a door or window), `planCrowd({era})` for later periods, `docs/<video>/cuts.txt`.

**Decided without asking on 2026-12-24 (the owner can overrule):**

- Bishops before the year 400: named saints keep their known look; unnamed bishops are plain, with no band of crosses.
- Christ's tomb keeps its round rolling stone.
- The Last Supper is on mats and cushions round a low table.
- In NEW videos a line marked A on an era card wins over an older note.
- The older thumbnails that fail the new title-cover row (the manger ones) are not remade unless he asks.
- A script: show him the story in one block, then go on with the planning. Nothing is voiced until he records it himself.
- Which idea list comes first: the Top 50 (January to June 2027), then the Questions 50. The growth list fills the days before January.
- Which upload checklist: `docs/channel/UPLOAD_CHECKLIST.md` (written for him); the one in variation-engine holds the policy detail.
- Blender: lens opening f/2.8 to 8 (wider only for a face close-up); 64 samples for tests, 128 to 256 for finals.
- The casting helper is used for grown-up extras now. CHANGED 2026-12-25: children and women's long hair are ON with `people="2027"`; lashes stay off.
- The icon card that introduced each saint is retired unless he asks for it: no later rule uses it and it stops the story.
- The crucifixion is drawn in colour (his rules of 2026-12-10 and 2026-12-12), never as a silhouette except in a far view.

**Still his own open questions (nothing changes until he answers):** a plain Greek cross or the three-bar cross on old church
domes; whether the Red Sea crossing in any new video is at night and dawn (the account) or in sunshine (Episode 1 stays as it is).
The reviewer's advice on each: `docs/proposals/short_claude/gap_fixes/REVIEW.md`, last table.

## Added 2026-12-25 (look stage 1): the people of 2027, and which of the twelve looks are now ON

The owner: "do whatever else you need without my permission i trust you are making the right enhancements and decisions".
So the looks of the PEOPLE were decided. This section wins over "Switches still OFF until the owner's yes (2026-12-24)" above.
One reason for each, and the undo: `docs/decisions/PENDING_SWITCHES.md` (top). Proof sheets: comp `LookStage1Sheet`,
pictures in `out/characters/stage1/sheets/`. Report: `docs/research/CHARACTERS_2026-12/01_LOOK_REPORT.md`.

| Topic | Before | **Now (wins)** |
|---|---|---|
| How a NEW Christian video draws its people | `<LampstandStyle>` | **`<LampstandStyle people="2027">`** (bundle `LAMPSTAND_PEOPLE_2027`, list `LAMPSTAND_2027`; checklist step D1L). Finished videos do not say the word and do not change |
| T07 proportions | off, waiting for a pick | **"grown" (2.8 heads) is ON** through the word. Never "adult" or "tall" |
| The adult face `adultFace(look)` | off | **Not used.** The grown face (`face: 'grown'`, `grownFace`) took its place and comes with the word. Never both |
| P1 gaze, P4 limb | off | **ON** through the word |
| P2 rest | off | **ON in its calm form** (`rest: 'calm'`): free arms hang, never as mirror twins. `rest={{attitude: 'gather' | 'sling'}}` only on purpose, on ONE person of a group (a hand at the belt read as stomach ache) |
| P3 shoe | off | **ON where the legs show** (`shoes: 'legs'`). Under a long robe the soft toe of today stays |
| New: the contact shade, joined shoulders | did not exist | **ON** through the word. The joined shoulder is for a front view and one cloth: from behind, on a bare arm, on armour, on a bishop's vestments, beside a mantle of another colour, and on an arm that lies over a beard, the shoulder keeps its line |
| T08 the full cast | off | **ON, without lashes.** Unnamed people: `castPerson` / `castCrowd`, drawn with **`castRig2027(p)`**, not `castRig`. A ready-made crowd (`planCrowd` + `crowdChars3`) gets the grown body when the word stands on a `<LampstandStyle>` round the WHOLE shot, but its men still share today's one fringe (`Crowd3D.tsx` calls `castRig`). A child (`age`) keeps the storybook head |
| T11 age lines / teeth | off | **Age lines ON** from about 58 years (`look.face.age`). **Teeth stay OFF** |
| A named man's hair and beard | one fringe, one beard outline | Give each named man of a new video a **`hairLine`** and a **`beardCut`** on his look. `hairLine: 'part'` only for later periods and today. Holy figures keep their icon hair and beard |
| T06 stance | off | **Per shot only:** a HELD stance (`stance={[{at: 0, side}]}`) for a ROBED main person who stands still. Never on bare legs, never the swaying "idle" |
| T05 turned bodies | off | **Still OFF.** Try on one new video first, always `yawStyle="clean"`, 12 to 30 degrees (BEATEN 2026-12-26: turned views are allowed in new videos as `turned=`, see "Added 2026-12-26 (stage 7)" at the end) |
| T21 Pro Look | off | **Still OFF** (declined: our line is already heavy) |
| T13 the longer step, T12 cloth | off | **DECIDED by life stage 2 (next section):** the step is 172 on the grown body, per walk; cloth only in a shot where the cloth is the subject |

Framing: the grown figure stands as tall as before, but its head is about 13 % smaller and the body under it about 9 %
longer (the eyes sit a little higher, the shoulders are now wider than the head). Frame every shot of a new video for it;
a camera copied from a finished video will sit differently.

## Added 2026-12-25 (life stage 2): how alive the people are

The owner asked how lively his people are and how much better they should be, and said: "do whatever else you need
without my permission". Measured first (`tools/qa_life.py`, nine finished videos): a person on screen did not move at
all for 25 % to 72 % of the time; every video had a person frozen for 1.3 to 4 s. This section wins over older lines.
Reasons and undo: `docs/decisions/PENDING_SWITCHES.md` (top). Proof clips: comp `LifeStage2Clip`, files in
`out/characters/stage2/clips/`. Report: `docs/research/CHARACTERS_2026-12/02_LIFE_REPORT.md`.

| Topic | Before | **Now (wins)** |
|---|---|---|
| A person the scene gave no life | the old floor: one breath tempo and one blink timer for all; the newest videos switched even that off by hand | **Own life, ON through the word** (`people="2027"` -> `life: 'own'`): own breath, own blinks, weight on one leg and a shift now and then. Quiet layer only. The dead or a statue: `alive={false}`. Someone who lies, sleeps, sits or is carried in a turned group: `alive="breath"`. Every person needs a `seed`. A `BodyActor` has no own life |
| Switching blinks, darts or weight off by hand (`life={{blink: 0}}`) to make room for typed acting | done in the three newest videos | **Not on a new video.** Type the acting; the life fits round it |
| How the people of a shot are brought to life | typed cue by cue; between cues nothing | **ONE life plan a shot** for every shot with people: `shotLife({...})` -> `<LampRig alive={L.id}>` (`src/engine/life`). Personality card for each person, listeners who answer one after another, talking hands, looks, nods. One person alone: `soloLife` |
| Christ and the saints in a life plan | - | `holy: true`. The plan's guard comes last: open eyes near the middle (a named prayer, grief or awe may lower the lids), the head carries the look slowly, whole soft blinks, no startle, no fidget, no teeth, one slow held gesture a sentence. What the scene types straight on the figure is not guarded: check it by eye |
| A person nearer the camera | - | Give them `seenAt` at the looker's eye height. Lower on the screen is not lower in the world |
| The mouth rule | scene's duty | Also guarded in the plan: nothing it adds opens the mouth of a person without a `turn` |
| A walking bare leg | one straight piece from a fixed point under the hem | **A knee, ON through the word** (`legs: 'jointed'`): thigh, knee, shin, a shoe that rolls. Standing, kneeling, sitting unchanged. Not on a kilt |
| T13 the longer step | off | **172 rig units (0.43 m) on the grown body**, per walk: `planRoute(..., {maxStep: LAMP_STEP_2027})`. 150 shuffles on the longer leg; 186 over-reaches on bare legs |
| T12 cloth | off | **Per shot, only where the cloth is the subject** (wind, a run, a fall). Not through the word: in a calm walk nobody sees it on a phone. Never `feet` in the cloth track (the skirt buckles; open fault) |
| From behind | both arms hang as twins | One elbow bent, one hand at the side, thumbs toward the body: comes with `rest: 'calm'`. A head turn from behind (`yaw`) stays OFF: it does not draw cleanly (2026-12-26: with `turned="away"` and `turnedHead=` it is built, and nobody has looked at it yet; see stage 7 at the end) |
| The crowd kit | `castRig`, one shared fringe | Draws the people of 2027 when the word stands round the shot (planned heights kept) |
| Hand habits | all in the pool | `touchChin`, `smoothRobe`, `handsBehindBack` are OUT until redrawn (elbow flips, stumps) |
| Checking a draft | - | **Checklist step E2L:** probe at every frame, then `python tools/qa_life.py`. It warns (DEAD, LOW, TOO BUSY); the picture decides. DONE in the checklist = it was run, not that it was good. Too busy is a fault too |
| Bodies "on twos" (T14) | off | Still OFF |

What this stage did NOT solve, so nobody claims it: the chest does not turn with the head, the back does not bend,
robes do not swing, hands hold one shape, the face has a small range. Those are drawing work on the rig.

## Added 2026-12-25 (stage 3): mouths on the sound, and true motion

Measured first (`docs/research/CHARACTERS_2026-12/03_MOUTH_PHYSICS_DIAGNOSIS.md`). Reasons and what stays off:
`docs/decisions/PENDING_SWITCHES.md` ("Added by stage 3"). Proof clips: comps `MouthClip` and `PhysicsClip`, files in
`out/characters/stage3/clips/`. Report: `docs/research/CHARACTERS_2026-12/03_MOUTH_PHYSICS_REPORT.md`.
Finished videos keep what they have.

| Topic | Before | **Now (wins)** |
|---|---|---|
| The mouth of a person whose own words are heard | the three newest videos: open and shut in the middle of each caption word (`visemeAt(t, from, to)`); older ones: Rhubarb cues swapped drawing by drawing | **Made from the SOUNDS of the recording, per line:** `python tools/mouth_track.py <voice> <words.json> --out src/data/<video>_phones.json`, then `makePhonemeMouth(phones, {from, to})` -> `<LampRig says={...}>`. Never a mouth from caption word times in a new video. A Rhubarb cue file made for THIS recording is still allowed |
| The line of a mouth | from caption times | `from` / `to` hold the WHOLE quote, first sound to last. A caption word can begin long before its sound |
| A re-cut voice | the old cue file kept | **Make the mouth track again** for the new file |
| Teeth in a talking mouth | the old round mouth shows a tooth bar | **None.** The new mouth draws no teeth. `teeth: true` exists and waits for the owner's yes |
| A holy speaker | a softer word-flap | The small calm mouth when the figure has `holy`, whatever the line asks: lips that part, no teeth, no grin, never wide or round. The reverence guard still wins |
| A quote heard while its speaker is in the picture | sometimes a still mouth | The mouth moves, unless it is covered (a finger on the lips). The check lists these as LOOK rows |
| Checking mouths | by eye | **Checklist step E2M** wherever `says=` is used: the every-frame probe, then `python tools/qa_mouth.py`, then LOOK at the strip. Say in the delivery that frames were looked at and nobody listened |
| A fall, a throw, a push, a pour | a typed time (`land = 0.16`), one ease curve for every force | **The time comes from the height and the weight:** `dropAt`, `tossAt`, `heavyAt`, `jetAt` in `src/engine/physics/TrueMotion.ts`, with a `<PhysMark>` on the thing. A thing in the air turns about its own middle and lies where it lands |
| A person who sits, kneels or gets up by a scene's own numbers | the whole figure shifted on an ease curve, any age | `bodyMoveAt` (lean first, slower with age; `startled: true` when he springs up) |
| The rig's own kneel (`pose="kneel"`) | 12 frames for everyone | **Still 12 frames; the slower one is PER SHOT:** `kneelFrames={kneelFramesFor(age)}` (24 for an adult, 31 at sixty, 40 at eighty, 18 for a child; two moves, no bounce). It does NOT come with the word: not clearly better, and the robe shows a stretched figure for about eight frames. Look at those frames before using it, or cut in when the person is already down |
| `walkSpeed` | 0.8, 1.2 typed as if metres | Rig units a second (400 = 1 m). Better: `planRoute` |
| Checking motion | - | **Checklist step E2X** for every `people="2027"` video: `python tools/qa_truemotion.py <every-frame probe>`. FAIL is looked at on the picture before it is believed |

What this stage did NOT solve, so nobody claims it: the slower kneel has two moves but only a small lean, no
hand to the ground and a robe that changes its drawing on the first frame; a body rises as one piece; big flames sway and do not rise; a stream has no splash; robes do not swing in a run or a
fall. Those are drawing work.

## Added 2026-12-25 (stage 4): the picture bank, many ways to show one line

Measured first (`docs/research/CHARACTERS_2026-12/04_PICTURES_DIAGNOSIS.md`): in 17 finished videos, 413 lines, the
main picture is "the whole person doing it" 39 % of the time and five ways of showing carry 61.5 % of all lines. Research
and limits: `04_PICTURES_RESEARCH.md`. Proof sheets: `out/characters/stage4/sheets/`. Report: `04_PICTURES_REPORT.md`
(same folder as the diagnosis). Everything here is OPT-IN and is planning help: it draws nothing and changes no video.
Finished videos keep what they have.

| Topic | Before | **Now (wins)** |
|---|---|---|
| Choosing the picture for a line | from the head, with the picture ladder (`tools/picture_board.py`) as the check afterwards | **Ask the bank first:** `python tools/picture_pick.py for "<the line>" --video <video>`. It prints the literal picture first, then options of different kinds and devices. Bank: `docs/ideas/picture_bank/` (831 entries, about 815 to 820 different pictures: 419 actions, 288 meanings, 68 views, 38 time and comparison, 18 humour) |
| Writing the choice down | nowhere | One line inside the beat's `[2D VISUAL & CHARACTER ACTING]` field: `PIC: <bank id>` or `PIC: literal`. A light beat also gets `TONE: light` and `- holy: none`. Then `python tools/picture_pick.py check docs/<video>/beats.md`: **checklist step B2P**, asked only where a beat sheet has PIC lines; an older video shows "not used" |
| The literal picture | sometimes felt like the weak choice | **Still first and often right.** The creativity budget does not change (`creative-visuals/references/CREATIVITY_BUDGET.md`: 35 to 50 % literal). The bank widens the other half; it is not a reason to be clever on every line |
| A meaning (sin, grace, faith) | an invented likeness | **Scripture's own picture first, with its verse** (all 288 meaning pictures carry a verse; 252 of them are taken from the passage itself). The verses were written and reviewed from memory: check the verse before it goes on screen (scholar-script) |
| Humour | rare, by feel | Only bank entries of the class "light", only on ordinary people, animals and props. **Shown only when somebody has said BOTH that the beat is light and that nobody holy is in it** (`--tone light --ordinary`; in a beat `TONE: light` and `- holy: none`). A listed holy name or sad word wins over both. A bare "he" or "she" counts as holy until then. The guards are word lists, not understanding: the person who writes `holy: none` answers for it |
| Holy figures in a bank picture | - | Only entries of the class "fine with holy figures" (479). The tool picks by words; the person who builds the shot is still answerable for section 11 |
| A view (over a shoulder, through a doorway, from inside, cut open) | eye level in 84 % of lines | 68 still views in the bank. They are IDEAS for a still frame: camera moves belong to the camera rules. The rig cannot be drawn from straight above or below: those views are new drawings |
| Is an indirect picture understood? | the one-second test, by the maker | **Still the one-second test, by a person who has not read the script** (creative-visuals section 4). The tool cannot see a picture. In the proof (AI viewers, no time limit) 8 of 18 drawn options carried the point of the line, 8 half of it, 2 none; the others say so in their risk line ("TESTED 2026-12-25") |
| The same device video after video | nothing kept count | `python tools/picture_pick.py log <video>` after the plan is fixed writes the video's devices into `docs/ideas/picture_bank/channel_log.json`; `for --first` then does not offer the device the last video opened with |

What this stage did NOT solve, so nobody claims it: the tool matches words and does not understand a line (on our own
413 lines it finds a subject for 85 %, measured on the same lines it was tuned on); no video has been made with the bank
yet, so nobody knows whether viewers stay longer; an indirect picture can cost clarity; many bank pictures need a new
drawing or a pose the rig does not have (an arm across the chest, a hand above the head).

## Added 2026-12-25 (stage 5): the camera: when to move, and one call for each move

Measured first (`docs/research/CHARACTERS_2026-12/05_CAMERA_DIAGNOSIS.md`): in 21 finished videos, 422 shots, the camera
pushes in on 72 % of the shots, makes the same move twice in a row in 226 of 401 pairs, follows a walker in 7 shots, and
381 moves have no reason written anywhere; 147 camera functions were built and 14 are called. Research and limits:
`05_CAMERA_RESEARCH.md`. Moving proof: `out/characters/stage5/clips/`. Report: `05_CAMERA_REPORT.md` (same folder as
the diagnosis). Everything here is OPT-IN, per shot, for NEW videos: new files beside the old ones. Finished videos keep
what they have, and no old function returns anything new.

| Topic | Before | **Now (wins)** |
|---|---|---|
| Choosing the camera for a beat | by feel; the push-in as the habit | **Ask the WHEN table first:** `python tools/camera_pick.py for "<the beat>" [--walks]`. It prints a first choice and one alternative out of 22 story situations (`docs/ideas/camera_when.json`): size, angle, lens, move, length, the reason, what NOT to do, and the recipe that builds it. It matches words: say the situation with `--as <situation>` when it guesses wrong |
| Writing the choice down | `shots.json` (size and move), no reason | One row a shot in `docs/<video>/camera_plan.json` (`python tools/camera_pick.py check --template`), with `why` in the story's own words. `python tools/camera_pick.py check <video>`: **checklist step B3W**, asked only where the plan file exists; an older video shows "not used" |
| Building a move | `frameExact`, `camPath` and friends by hand, placed by eye | **One call a move** on top of `CameraStd.ts`: `src/engine/camera/Recipes.ts` (`followWalker` behind, lead or beside; `pullOut`, `pushIn`, `panWith`, `tiltUp`, `craneUp`, `arcSmall`, `rackBetween`, `enterByDoor`, `lockOff`). Each returns the camera AND its `MoveNote` with the why, and checks itself: `r.check({walls, blocks})` (speed, the person whole in the safe part, the lens through no wall, the camera at rest on the word) |
| "Always moving" (the row "Camera energy" above) | drift, punch-ins, whips everywhere | Not withdrawn. A HELD frame in the table keeps its calm breath, so the picture is never dead. What changes for a video with a camera plan: the bigger moves (push, follow, pull out, crane) are spent where the story gives a reason. The table's first choice is a held frame in 15 of 22 situations; the finished videos push in on 72 % of shots. DECIDED 2026-12-25 under the owner's go-ahead (the reviewer and the coordinator agree): a NEW video with a camera plan pushes in less. It is a habit to break, not a proven gain: the table is planning help with no viewer number behind any row. To take it back: build the video without `docs/<video>/camera_plan.json` (steps B3W and E2C then print "not used"), or tell Claude "keep pushing in" |
| Following a walker | 7 shots in 21 videos, each built by hand | `followWalker`: behind = where is he going (the table's first choice for a walk), lead = what does he feel, beside = only when the wall he passes is the point. The walker keeps planted feet (`planRoute`, `locoRig`, `routePlace3`); a 2027 person walks under 1 m/s, so six seconds are 4 to 5 m. From behind, keep a lit doorway BESIDE his head, never round it: it reads as a halo. When the walk ENDS at a door in the same shot, a held frame from inside the doorway (the row "someone enters") was the one camera a fresh viewer kept |
| Holy figures | the reverence rules, kept by the person who builds the shot | The same rules, now ALSO checked by the tools: no punch-in, whip, shake, tilted frame, high angle, crane up, or arc over 15 degrees; 2.0 m/s at most; a move takes 1.2 s or more. A holy NAME anywhere in the row (beat, why, id, subject) cannot be switched off. **A beat that says only he, she, a man, a boy or a title is held as holy, and a row that says nothing about who is there gets no forbidden camera either**, until it says `"holy": "none"` (`--ordinary` in `for`). THE GAP THAT STAYS: `"holy": "none"` written about a holy person whose name stands nowhere passes; whoever writes it answers for it. In scene code the recipes refuse the same things, but only when somebody runs `r.check()` |
| Checking the draft | `qa_shots.py`, `qa_camera.py` (sizes, variety) | Also **checklist step E2C**, only where a camera plan exists: `npx tsx tools/qa_camera_draft.ts --video <video> --comp <Comp> --probe out/qa/life/<Comp>_probe.json --out out/qa/camera/<video>_camera.json`. FAILS a move with no reason, a holy shot that is fast, punched, whipped, shaken or looked down on, a person who was whole and is cut by the edge during a move, a planted foot that slides under a following camera, a plan that does not pass on paper. WARNS on a person who comes in over the edge for 0.4 s or more, on too many stills, on one move carrying the video. It cannot see a tilted camera and does not judge whether the move helps: look at the clip |
| The 68 view pictures of the picture bank | an idea for a still frame | Each has a move, a lens and a reason: `python tools/camera_pick.py view <id>`; `python tools/picture_pick.py for ...` prints it as a `CAMERA` line under a view (`docs/ideas/picture_bank/_view_camera.json`) |
| Shot sizes in metres | CU 1.9, MCU 2.3, MS 3.0, FS 3.8 m of picture height (shot-design) | **Those numbers were made for the older big-headed figure.** On a 2027 person (2.8 heads) 2.3 m shows the whole person. Measured on the stage 5 stills: about 1.35 m = down to the belt, 1.65 m = down to the thighs with the hands in, 2.2 m = the whole person with the feet at the bottom edge, 3.0 to 3.4 m = the whole person inside the safe part. **DECIDED 2026-12-25 for new videos (2027 people): CU 1.35 (head to belt), MCU 1.65 (head to thighs), MS 2.2 (whole, feet at the bottom edge), FS 3.0 to 3.4 (whole inside the safe part), times `heightK`.** The table and the recipes say both. The old numbers stay for old videos |

What this stage did NOT solve, so nobody claims it: strictly marked, ONE of the seven proof clips is a clean pass (the lead from in
front); in the others the camera does its work and the person looks plainly wrong somewhere. The people are flat cards and every one
of nine fresh viewers (seven clips) said so. A follow from the SIDE shows the rig's weak view (a front-view mouth on a side face, a ball shoulder,
one arm): the camera passed, the person did not. Free turned views (`yaw`) stay OFF, so no camera can go round a person
more than about 15 degrees (BEATEN 2026-12-26 for a person drawn with `turned=`: see stage 7 at the end). From behind the arms hardly swing and the hair does not match the front. A pull-out that
turns brings the person in over the edge of the picture for about half a second. The picker matches words. No row of
the table has a viewer number, and no video has been made with it yet. The fresh viewers were AI viewers who read every
5th frame with no time limit and no sound. The check cannot see a tilted camera. `ShotPresets.ts` (`HOLY.crossFar`,
`reverenceIssues`) still allows a high angle on a holy figure, which CLAUDE.md C forbids: it is used by finished videos
and was not touched; the new tools refuse it.

## Added 2026-12-25 (stage 6): backgrounds, objects and every shot

Measured first (`docs/research/CHARACTERS_2026-12/06_WORLD_DIAGNOSIS.md`): every shot of the ten finished videos that
have a final mp4 was looked at by eye, 224 shots: 3 GOOD, 102 FINE, 104 WEAK, 15 BAD. The faults that repeat: a bare
background (97 shots), words on the thing the line is about (85), flat people (80, not this stage), wrong physics (76),
a held thing that cannot be seen (49), a floor that flashes (13, eleven of them in one video). Research and limits:
`06_WORLD_RESEARCH.md`. The list for the owner: `06_FINISHED_VIDEOS_LIST.md` (nothing on it was repaired). Proof
pictures: `out/characters/stage6/sheets/`, clips: `out/characters/stage6/clips/`. Report: `06_WORLD_REPORT.md` (same
folder as the diagnosis). Everything here is OPT-IN for NEW videos: new files, new options, new kit cards. Finished
videos keep what they have, and no old piece draws anything new.

| Topic | Before | **Now (wins)** |
|---|---|---|
| Two surfaces in one place | "two set pieces never share one height or plane", kept by the builder | The same rule with a number: **2 cm apart** (`APART` in `src/engine/sets/KitWorld.tsx`). A ground under a paving goes down by `APART`, a mat or a pool of light on a floor goes up by it. Proven on a copy of the Furnace plain: 14 flashes in two seconds as it is, none with 2 cm. (The Synagogue set also has two floors at one height, but of one colour: three test clips do not flash, so its option `floorApart` is not needed.) `tools/qa_world.py` reports a floor that flashes (through `tools/qa_flicker.py`) |
| Water that pours | a strip between two points, there at once; the level never moves | `pourAt` + `fillAt` (`src/engine/physics/WorldMotion.ts`) drawn with `PourArt`, `SplashArt`, `LiquidTop` (`src/engine/world/WorldFx.tsx`): the stream leaves the lip, falls in a curve, lands in a ring, the level rises by litres over area. **The lip is measured on a full-size still**: a held thing is drawn at the place the hand was solved to, not at the planned point (the proof shot was 14 units off and a fresh viewer wrote "The water does not touch the jug: it starts in the air") |
| Fire | shapes that sway in place | `fireTongues` + `RisingFire`: born at the foot, rises, thins, breaks off; `SmokeArt` with soft puffs. A lamp or candle: `lampFlameAt` + `LampFlame` (2D) or `FlamePoint` (3D): nearly still, pointed. No `Math.random()`. Where the fire's foot is seen, say `fuel="logs"` on `<RisingFire>` (charred logs and coals): without it a fresh viewer wrote "a flat cut-out, sliced off straight at the floor, with no fuel". The mouth behind it still needs depth |
| A thing set down, a thing that hangs | one speed and a dead stop; a hung thing that never moves | `setDownAt` (slows at the end, the shadow closes, a round foot rocks once) and `swingAt` (the period comes from the cord's length) with `ContactShade` and `Hang` |
| A lamp in a wall niche | Kit `LampNiche`: a flat card on the wall, not a recess | For NEW shots, LIT only: `nicheOpening(...)` in the wall's `openings` + `<DeepNiche glow={0.4} s={1.75} />` (a real recess, a dark lamp against its own light, a pointed flame). Both fresh viewers saw a lamp in a glowing wall niche; the second still wrote "The lamp is a vague brown lump" and "The niche could be mistaken for a window". **Unlit it failed** ("The window looks broken"): do not use it unlit |
| Light from a window on a floor | a round white spot | `<LightPatch />` (KitWorld): the window's shape, soft at the rim, with the bar of the frame. The one fresh viewer who saw it wrote "a patch of window light" (the older round spot had been read as "a patch of moonlight" too: not proven better, only truer in shape) |
| Period headwear and arms | `head: 'crown'` (a ring of points) on the kings of Babylon and Persia in the finished videos; Roman kit cards only | New `Look.head` values: `'babylonCap'` (Neo-Babylonian king), `'persianCrown'` (a band of stepped battlements), `'featherBand'` (the ribbed Philistine headdress). **Use now: `persianCrown`. The other two wait for the owner's look:** the cap still hints at a wizard's hat and the headdress was called "a broom head or a cupcake case" by a fresh viewer, also after both were drawn again from photos of the reliefs. New kit cards: `roundShield`, `bronzeCap`, `drinkingBowl` (`PROP_CARDS_WORLD` in `src/props/kit/PropCards.ts`; the 71 old cards and their sheet are unchanged). Grades: `06_verify.md`, section 4 (the three head shapes A, every size C). `python tools/qa_world.py era --src src/<video> --era <id>` knows thirteen traps by name |
| A small thing in a hand | a cup beside the cheek, a jug the size of a thumb | True size, on a plan from the kit (`heldKit`), whole, against a plain ground, above the caption band. The bowl on an open palm was named by both fresh viewers ("a small clay bowl of dark red liquid", "a small clay cup of dark red drink"), and both wrote that it "looks ready to tip": a hand that closes round a bowl does not exist yet |
| Blending into the ground, a busy ground behind a head | by eye | `src/engine/world/ClearGround.ts`: `standsOut`, `groundFor` (a value step of 0.18), `quietZone`, `keepQuiet`, `dressNear`. Numbers only (`npx tsx src/engine/world/qa_clearground.ts`); **no proof picture uses it** |
| Checking a draft's backgrounds and objects | `qa_frames.py` (blur, contrast), `qa_flicker.py` | Also **checklist step E2W** for new videos: `python tools/qa_world.py check <draft.mp4> --video <video> --probe out/qa/life/<Comp>_probe.json --json out/qa/world/<video>_world.json`. Six checks: EMPTY, DARK, STANDOUT, ZONE, FLICKER, ERA. A finished video prints REPORT ONLY. Step D3W names the new pieces |

What this stage did NOT solve, so nobody claims it. **No proof picture passed the fresh eyes: 0 of 6 in the first look and
0 of 6 after one repair; three seen again after the checker's repairs: 0 of 3.** A fresh AI viewer who saw old and new side by side, unnamed, found the new shot
clearer in 3 of 6 and the better picture in 3 of 6: the pieces do not make a shot better by themselves. Every viewer named the subject (in the second look all six also said what happens); every viewer also named 5 to 8 faults. About
half of them are the flat people (an ear on the cheek, no neck, arms that look stuck on, post legs). The other half are
this stage's own: the sealed stone of the den is a "stone lid" but also a "table, drum or cake"; the lamp in its
niche is small; a shield hides the hand that holds it; the shade edge of the light kit is stepped also with `edge` on.
The check is weak: against the 224 marked shots it catches 23 of 97 empty ones, 5 of 12 muddy, 2 of 7 where a person
blends in, 4 of 21 in a forbidden zone, 9 of 13 that flicker, and it has a line on 39 of the 105 good shots too
(`python tools/qa_world.py measure`). It cannot see a thing that floats (only `qa_truemotion.py` can, for a marked
thing), a wrong shape with a right name, or a shadow that reads as a second person. A set piece that stands NEARER than
a person still cannot hide him (`Front` is all or nothing). The fresh viewers were AI viewers who saw one still each.

**DECIDED 2026-12-26 under the owner's go-ahead (the independent reviewer and the coordinator's own eye agree), for NEW
videos only.** USE: water that pours (`pourAt`, `fillAt`), the big fire (`RisingFire`, with `fuel="logs"` where its foot
is seen), a thing set down (`setDownAt`), a thing that hangs (`swingAt`), `head: 'persianCrown'` for a king of Persia,
and 2 cm between two surfaces (`APART`). Trusted checks: FLICKER and ERA; the other four only remind. AVAILABLE, not
proven as a picture: smoke, the lamp flame, `DeepNiche` (lit only), `LightPatch`, the three kit cards, `ClearGround.ts`.
**OFF until the owner has seen them:** `'babylonCap'`, `'featherBand'` (sheet `out/characters/stage6/sheets/G_new_pieces.png`),
and the soft shade edge (`edge` on `<Lit>`). Not needed: the Synagogue option `floorApart`. To take any of it back:
do not call the piece; a video without `out/qa/world/<video>_world.json` shows steps D3W and E2W as "not used".
Checked by: `docs/research/CHARACTERS_2026-12/06_verify.md` (golden PASS, 0 changed, after the last edit under `src/`).

## Added 2026-12-26 (stage 7): turned views

The owner's word, 2026-12-26: "for this you have my yes to build or use turned views". Measured first
(`docs/research/CHARACTERS_2026-12/07_TURN_DIAGNOSIS.md`): seven different people of 2027 at seven angles with the turned
view as it was (`yaw` with `yawStyle="clean"`): the body was the front drawing pressed narrow, the hair was cut by a
straight line, a beard was a box, the feet stayed side by side. Research: `07_TURN_RESEARCH.md`. Sheets:
`out/characters/stage7/sheets/`. Clips: `out/characters/stage7/clips/`. Report: `07_TURN_REPORT.md` (same folder as the
diagnosis). Everything here is OPT-IN, person by person, for NEW videos inside `<LampstandStyle people="2027">`. A person
without the new word draws exactly as before, and finished videos never get it (golden, run again by the independent reviewer after the last edit under `src/`: `RESULT: PASS — 103 identical (3 within rounding noise), 0 changed, 2 skipped, 11.7 min`).

| Topic | Before | **Now (wins)** |
|---|---|---|
| A person seen from the side, at three quarters or from behind | Built as `yaw` with `yawStyle="clean"`, switched OFF. "Try on one new video first, 12 to 30 degrees" | **Allowed in NEW videos**, with ONE word on `<LampRig>`: **`turned="right"`** or `turned={30}`. Words: `front` 0, `threeQuarterRight` 34, `right` 90, `awayRight` 138, `away` 180, and the same to the left (a minus sign). It is a NEW drawing, the solid turn: a body with a side and a back, arms that hang, feet that point the way the body faces (`src/characters/SolidTurn.ts`, `SolidBody.tsx`). The FIRST turned body (`yaw=`, `bodyYaw=`) stays OFF and is not used in a video. Never `turned` together with `flip`, `back`, `turn`, `yaw` or `bodyYaw` on one person |
| Which angles | 12 to 30 degrees | **USE, in a medium or wide shot and for a short time:** 0 to 38 degrees, 75 to 100 (the side; with a veil or a head cloth only to about 95), 140 to 180 (from behind). Do not REST at 9 to 14 or at 152 to 158: an arm is half-way round the body there. **WEAK, pass through and never hold:** 40 to 70 (one eye is left, the far edge of a veil, of hair or of a full beard is ragged) and 105 to 135 (a strip of cheek with no eye, a long beard is a narrow strip). **A braid:** only 0 to 38 and 115 to 180. **A bald man with white hair:** not first seen from behind, the hair can read as a mask. **Christ** is held at 0 to 30 or from behind; His profile only for a short look. A turned person is for a medium or wide shot and a short time: a close, long look at a main person stays at the front |
| Two people who talk | Both bodies square to the lens, only the heads turn | One `turned={34}`, the other `turned={-34}`. Not more than 38. Keep `turnedHead` out or within 4 degrees of the body |
| The head alone | `turn` / `lookX` (a head turn and a small body shift) | `turnedHead=` on a person who has `turned=` (within 75 degrees of the body). The older way stays for a person without `turned=` |
| A walker | Filmed from in front or from behind. "From the side only when the wall he passes is the point, and short" (stage 5) | He may be filmed from the side and from three quarters behind. He faces the way he goes by himself: `locoRig(f, {..., turned: true})`; with a camera that follows: `followWalker({..., turned: true})` and `recipe.turnedAt(t)`; the angle of anybody in a 3D set: `turnedFor(cam, place, wayHeFaces)` |
| A camera arc round a person | 15 degrees at most round our flat people | Still 15 for a person drawn WITHOUT `turned=`. A person with `turned=` can be seen from any side, so the arc is limited by the weak ranges, not by 15. Round a holy figure: still 15 degrees at most, as before |
| A head that turns on a person seen from behind | OFF (an ear floats in the hair) | With the FIRST turned view: still OFF. With `turned="away"` and `turnedHead=`: built; it drew without damage in the few stills the reviewer looked at, and no fresh viewer has judged it. LOOK before a video uses it |
| Which clothes can turn | - | Robes, tunics, mantles, veils, head cloths, the himation. **NOT YET:** modern clothes, armour, a kilt, a bishop's or priest's vestments, a chlamys, a sheepskin, an imperial robe, a loincloth (`solidCan` in `SolidBody.tsx` says no: they keep the first, narrow turned body, which is not good). Stage those people facing the lens or with their backs to it |
| A thing in the hand, a gesture | - | A staff or a cup in ONE hand works at three quarters (a cup arm can read as a stump: look). A thing held in TWO hands does not follow the turn. Praying, pointing and raised arms do not read from the side. Never `armsBehind=` with `turned=` (the old stump arms are drawn). The rig prints a warning in the render log for the mixes it does not allow and for clothes it cannot turn |
| Checks | - | `npx tsx src/characters/qa_turn.ts` (17 checks on the drawing's own numbers: mirror, no jump, eyes and ears, thumbs, feet, the hair on the back, a head whose small life never flickers an eye). `python tools/qa_turn_frames.py <clip without cuts>` names a frame where the drawing jumps (10 frames or more; it also names a fast honest move, so look at the frame). The rig audit warns **WALK-WAY** when a turned body moves against the way it faces. No new checklist row: no check here can judge a picture, so LOOK (the people card, "A turned person") |
| Holy figures | The reverence rules | Unchanged. Christ is known at every angle by His design (long centre-parted hair, full beard, dark red chiton, blue himation). No halo, no ring. A turn of a holy figure has a reason and takes its time |

Older lines on this page that this section beats: "T05, turned bodies (`yaw`, only ever with `yawStyle="clean"`)" in the
list of built looks; "turned views `yaw` (T05)" in "Built but OFF"; the row "T05 turned bodies | off | Still OFF"; "A head
turn from behind (`yaw`) stays OFF"; and stage 5's "Free turned views (`yaw`) stay OFF, so no camera can go round a
person more than about 15 degrees".

What this stage did NOT solve, so nobody claims it. **The flat look is better, not solved.** The last word is the
independent review (`docs/research/CHARACTERS_2026-12/07_verify.md`): fresh AI viewers picked the new drawing over the
first turned body in 9 of 9 unnamed pairs, three of them narrowly, and read the direction right in 20 of 20 single
stills (ten before the last small repairs, ten of the final drawing). But 0 of 20 single stills was free of a named
fault. The shoulder, the sleeve or the arm was named in 18 of 20 ("the sleeve comes out of a flap like a puppet's arm",
"the arm looks pinned on"): 10 of 10, then 8 of 10. The words doll or puppet fell in 8 of 20: 6 of 10, then 2 of 10 (both
times about the legs). The two rounds did not show the same ten pictures, so the drop proves little.
The owner's rule says no body part may look like that. So a turned person is for a medium or wide shot and a short time;
a close, long look at a main person stays at the front.
Still weak or missing: 40 to 70 and 105 to 135 degrees; a mantle over a shoulder can read as a stiff flap and a lifted far arm
shows its shoulder on the chest; long hair seen from the side shows a step where it leaves the skull; a braid between about 40 and
115 degrees (missing, a stub or a thread); there is no neck, so a head still sits on the shoulders; a head of short hair is
one smooth round; the tassel of a robe hangs free (as in the front drawing); the clothes in the NOT YET row; a thing held in
two hands; the small weight shift of a standing person while turned; a turn-round on a route in depth; the order eyes,
head, chest, feet of a real turn. The fresh viewers were AI viewers who saw one still each. No real video has been built
with a turned person yet: the first one will show what sheets cannot.

**DECIDED 2026-12-26 (stage 7), under the owner's yes to turned views, for NEW videos only.** USE: two people who talk,
each turned 34 degrees toward the other, hands low; a walker seen from the side; a walk away; a camera that goes beside
a walker or straight behind him (`followWalker({turned: true})`); `turnedFor`. AVAILABLE, and looked at every time: a
person who stands turned, `turnedHead`, the camera three quarters behind a walker, Christ at 0 to 30 degrees and from
behind (His profile for a short look only). **OFF until the owner has seen a picture of it that he likes:** a thing held
in one hand by a turned person, `turned="away"` together with `turnedHead=`, and a bald man with white hair first seen
from behind. Always a medium or wide shot and a short time: a close, long look at a main person stays at the front. To
take all of it back: leave `turned` out; nothing else depends on it. `CLAUDE.md`, section F, says the same since
2026-12-26 (the owner's own yes to that edit: "Yes, update CLAUDE.md").

## Added 2026-12-26: the script rule (skill human-retention-scriptwriter)

The owner's word, 2026-12-26: "Create a comprehensive, master-level scriptwriting skill file ... and update `CLAUDE.md` so
you automatically load and strictly enforce this skill whenever I ask you to research, outline, write, or revise any
video script. Encode every rule below as an unbreakable hard constraint." His nine sections stand word for word in
`.claude/skills/human-retention-scriptwriter/SKILL.md` (proof: `python docs/script_skill/verbatim_check.py` prints
PASS). The checker: `python tools/qa_human_script.py <script>` must print `RESULT: PASS`. It loads for EVERY channel.

| Topic | Before | **Now (wins)** |
|---|---|---|
| The first answer to a topic or to research bullets | A pitch, a brief or a whole script | **ONLY** the one-sentence ending payoff, three hooks under 12 words (paradox, high-stakes action, secret or mistake) and the BUT / THEREFORE skeleton with Chekhov's prop and the human mirror. The full script after he picks a hook or writes "FULL DRAFT". One `TRUTH FLAG:` line is allowed when the topic rests on something false |
| The script on the page | The beat sheet in four fields | Three lines a beat for the owner: `[VISUAL: ...]`, `[SFX: ...]`, `AUDIO: ...`. The four-field sheet `docs/<video>/beats.md` is made FROM it for the story check, with the line `script rule: human` |
| Sentence length | Every sentence under 12 words, two longer ones at most (`qa_story.py` F3) | Sentence lengths swing: momentum sentences of 12 to 16 words in turn with punchlines of 1 to 5; never three of similar length in a row; nothing over 16. `qa_story.py` allows it when the sheet says `script rule: human` |
| A small payoff | Every 10 to 15 s | A reversal, a number shock or a reveal every 7 to 9 s in a Short, every 25 to 35 s in long-form |
| The word budget | 157 words a minute | 155 spoken words a minute; 45 to 50 s = 115 to 130 words; 60 s = 145 to 155 words. Tags and delivery cues are not counted |
| Length of a Short | 30 to 55 s, chosen per idea | 45 to 60 s. Never padded |
| The words | The clarity and voice rules of the older skills | Also: the banned AI words in any form (one exception: the names "Old Testament" and "New Testament"), contractions always, no passive verb, no emotion label, no "and then", no sign-off. Scripture and named sources keep their own wording inside quotation marks |
| What a script shows before the owner sees it | The script | Only Draft 2 (Draft 1 is audited and cut by 15 percent first), then the exact spoken word count, the runtime and the checklist. The `[3-SECOND HOOK AUDIT]` block still stands above it |
| Silence | One drop before the reveal is advised | `[SFX: HARD SILENCE]` at least once, right before the biggest twist. In the mix the room's own quiet stays: never digital zero |
| Humour | "No slapstick on holy figures; light comedy on animals/props only" | Unchanged, and now with a switch: `[TONE: LIVELY]` / `[TONE: WITTY]` turn it on, `[TONE: REVERENT]`, martyrdoms, sacred mysteries, deep tragedy and Scripture of judgment or suffering lock it out. The narration stays deadpan; the joke is in the `[VISUAL]` line. A holy figure is never the joke |

What did NOT change, and holds the edge where a new rule meets it (skill section 12): truth first (every spoken number,
name, quote and deed is in the claim ledger; a legend is told as a legend); the reverence guard; no riser, boom, deep
thud or sub-bass hit on the Christian channel (the `[SFX]` line picks a foley sound or HARD SILENCE); the narrator is
never sped up or stretched; the answer is the last line and the end runs into line 1. On the Jobs, Hard to Fathom and
Stickman channels the skill loads and its writing rules apply; that channel's own speaking rate, length and word count
stay until the owner says the new budgets replace them there.
Honest size: no script has been written under this rule yet. The checker reads 18 kinds of fault; open loops, subtext,
the reset clock, the mood swings and the loop are read by eye and aloud.

## Added 2026-12-27: the fast path (the owner's yes: "yes write that into the rules")

Why: the sin video took about 19.5 hours from his recording to draft 5 (100 s, 41 shots, unclothed people who needed
hand-drawn covers and arms, two blind reviews, five full renders). He asked how a video can be done and rendered in 5 to
8 hours. This is the standing way of working for every NEW Christian Short. 5 to 8 hours from the recording to the
delivered draft is the AIM, never a promise.

| Topic | Before | Now |
|---|---|---|
| Size of a video | whatever the script came to (sin: 100 s, 41 shots) | **45 to 60 s and about 18 to 24 shots.** A longer video only when the owner asks for it, and he is told FIRST about how many hours it adds (roughly: twice the length, twice the time) |
| Choosing the idea | by the idea lists alone | At the idea step say what the idea costs to BUILD. Fast: clothed people in one of the researched places (house, cave, upper room, shore, synagogue, street, Temple, Golgotha, tomb). Slow: unclothed or hand-drawn bodies, a new place, a new creature. A slow idea is still allowed; the owner is told before the script |
| Looking before the first full render | the first full draft was the first look | Every shot's STILL is looked at from head to feet (people card, real hands) before the first full render, so body faults are fixed before a render is spent on them |
| How many blind reviews | one on every draft that goes to him (sin had two) | **ONE blind review a video** (skill fresh-eyes), on the first full draft. Then one fix round on every "must" and every shared finding, then delivery, with what is left open named in the message. A second blind review only when the owner asks. Truth and reverence faults are never left open |
| Renders during fixes | a full render for every draft | Only the changed shots are rendered again as clips and checked as clips (`qa_flicker.py`, `qa_motion.py`); the whole video is rendered once more only for the file that is delivered. The full check chain runs on that file |
| The owner's notes | several messages | All notes for a draft in ONE message where he can; the PC stays on, and no other video renders at the same time |
| Learning the real hours | not written down | The hours from recording to delivery go in the "State of the files" part of `docs/<video>/youtube.md`, so the aim can be checked against what happened |

What does NOT change: section C of `CLAUDE.md`, the opening gate (only VERY ENGAGING is delivered), a failing check is
fixed and never just listed, the six proofs, the phone check, `qa_all.py --final`.
Honest size: measured on ONE video. The 5 to 8 hours is a plain guess (6 to 9 hours for a 50 s video in a known place
with clothed people); no video has been built on this path yet. The first one will show what the real number is.

## Added 2026-12-27: people-made music (the owner: "i dont want all of my video to say made with ai on the screen ... lets change this and find an equally if not better way")

Why: YouTube lists "AI generated music" as something to disclose, and for it "a label in the video player may also
appear" (Help 14328491, read 2026-12-27). Every score from 2026-12-05 to the sin video was made with ElevenLabs Music.
From now on a NEW Christian video carries music that people wrote and played, and we fit it to the story ourselves.

| Topic | Before | Now |
|---|---|---|
| Where the music comes from | ElevenLabs Music (AI) | **Music written and played by people, with rights that are clear for a monetised channel.** No AI music tool for a new video: not `make_score_plan.py --compose`, `make_score.py` or `make_music.py`, and not a library's own AI "adapt" or "generate" tool |
| The sources, in this order | none | 1. A paid library that says in its own words that its music is human-made and that gives stems (**the owner's pick, 2026-12-27: Epidemic Sound**, Creator plan; used from the day he has subscribed, he makes the account and pays; the channel is safelisted there BEFORE the upload; its AI "Adapt" tool is never used). 2. Scott Buckley, CC BY 4.0, free. 3. YouTube Audio Library, free, never claimed (his sign-in; "human-made" is not stated there, so each track's artist is looked up). NOT used: Pixabay ("AI content is welcome"), a track with no named artist, a track marked AI |
| How it is fitted to the story | one generated phrase per act | We cut and layer it: a cut on a beat at each story turn, layers (stems or the track's alternate mixes) brought in and out, the last phrase ends on the last word and stays unresolved, the voice pocket is carved (`music_carve.py`), the levels of the Music row stay. Cutting and mixing people's recordings is editing, not AI music |
| Not generic | a prompt for each video's world | One track chosen for each video's world (lightly suspenseful, distinctive; memory "music: intriguing, not generic"). The same track is not used twice within ten videos |
| The credit | none | Where the licence asks for one, the credit line stands in the description, word for word from the source's own page, BEFORE the upload. A Short over one minute with a copyright claim is blocked (Help 15424877): no credit, no upload |
| The record | none | `docs/<video>/music.md`: track, artist, page address, licence, the day it was downloaded, the credit line. It is the proof if a claim comes |
| The upload box for AI | yes for the score | It follows the music. A people-made score needs no yes for the music. The narrator voice is not named either way on YouTube's list (read 2026-12-27); if YouTube names it, this row changes. A video with an AI-made score still needs the yes |

What does NOT change: finished videos keep their music; the sound rules of section C of `CLAUDE.md`; the mix levels.
Honest size: no video has been scored this way yet. Whether a cut track fits a story as well as a generated one is not
known until the first one is heard. "Human-made" is each library's own claim; we cannot prove it.

## Added 2026-12-27: the length follows the kind of video, and plain words (the owner)

His words: "i feel like a minute and a half really helps to get the point across and lets you have more time to explain
things clearly rather than rushing which can confuse viewers" and "dont add to many sayings or try to be fancy in your
wording that would risk confusing people ... you have an audience of any age and intelligence ... consider making
scripts this long or even longer in the future it all depends on the type of video, its topic and what you think."

| Topic | Before | Now |
|---|---|---|
| Length of a Short | 45 to 60 s for every new video (the script rule of 12-26, the fast path of 12-27) | **The kind of video decides.** A STORY video (a famous story with a hidden detail): 45 to 60 s. An ARGUMENT video (a hard question, a doctrine, a "why"): 75 to 90 s, longer when the topic truly needs it. Never padded, never rushed. The length and its reason are said to him with the script |
| Words a minute | 155 | 155, unchanged. A longer script is counted the same way (`LENGTH:` in the script header; the checker warns that it is past 60 s, and that warning is expected) |
| Wording | the script skill's rules | **Plain first.** One idea a sentence. No stacked sayings, no clever turns that need a second hearing. A big word only when it is the exact word, and then the picture or the next sentence makes it clear. A viewer of any age follows it in one hearing |
| The fast path's hours | 5 to 8 hours as the aim | For a 45 to 60 s video. A 75 to 90 s video is about one and a half times the work: he is told the plain guess with the script |

Honest size: all six measured videos ran 45 to 55 s. Nothing of ours shows yet how a 90 s Short holds; the sin video
(100 s) and the faith video (about 89 s) are the first two. A longer Short over one minute is blocked by any copyright
claim, so its music and pictures must have clear rights.

## Added 2026-12-27: words the viewer is meant to read are in plain English (the owner)

His words: "for all videos ... if you are including a text that shows text for the viewer to read make sure its in English
or easy to read compared to being in older style writing or another language. you can include cursive just make sure it
is able to be read from the viewer if that is the goal".

| Topic | Before | Now |
|---|---|---|
| Text the viewer must READ | any script the object really had | **Plain English, in letters anyone reads at once.** Cursive is allowed only when it is truly easy to read at phone size |
| A real old page, a foreign word, an old script shown as PROOF | shown as it is | It may be shown, because it is the proof, but it is never the thing to read: the plain English of the key words stands beside it, large, at the same moment (the 1522 page: "ALONE THROUGH FAITH"), and the old words get only the ring of light |
| A word a person WRITES on screen | in the person's own language | The viewer reads it in English, large; the original word may sit small beside it as the proof |
| Texture text (a page in the background that nobody needs to read) | free | free, as long as it cannot be mistaken for something to read |

## Added 2026-12-28: clarity is scored (the owner's brief `docs/prompts/CLARITY_AND_CAMERA_UPGRADE_2026-12-28.md`)

Why: our own record holds 318 moments where someone could not follow a video (`docs/research/CLARITY_2027/00_AUDIT.md`).
Four in ten were picture faults, five in six could have been found before any scene code, and nothing checked the plan.
The older hand check never failed a script, and one stranger was asked too late. So clarity now has a number, three
strangers and three fixed moments. Skill: clarity-master. Tool: `python tools/qa_clarity.py`.

| Topic | Before | Now |
|---|---|---|
| How clarity is judged | The writer's own read (`CLARITY_PASS.md`, eight questions) and one cold reader | **A score out of 100** from `tools/qa_clarity.py`: counted rules plus three strangers (a twelve-year-old, an adult who never opened a Bible, a churchgoer). Pass = 85 or more and no hard gate. 92 or more = CLEAR TO ANYONE. With no strangers it is PROVISIONAL and never a pass. The hand check stays as the writer's first read; it is not proof |
| When | The script, then the finished draft | **Three times:** the SCRIPT before the voice is recorded (checklist A5C), the PLAN before any scene code (B2C), the DRAFT before the owner sees it (E4C) |
| What is written first | `docs/<video>/intent.json` | **The meaning sheet** `docs/<video>/clarity.json` (the message, every step with its WHY, names, hard words, comparisons, five questions with right answers, the lines to keep), and for the plan `docs/<video>/clarity_plan.json` (what each line SAYS beside what its picture SHOWS). Written before any stranger reads |
| The cold reader (checklist A5) | One stranger hears the script once | For a NEW video the three listening strangers of the clarity script check ARE the cold read: A5 is met by either. `tools/cold_reader.py` stays for older videos and for a quick single read |
| A stranger's answer | Believed | Counts only with an ANCHOR: the words of the script that told them, or the id of the picture. A language model already knows the Bible |
| A comparison (analogy, metaphor) | Free, if it was true | **The comparison card** (skill clarity-master, `references/COMPARISONS.md`): one point, from the viewer's world, the link said aloud, both sides in one frame, where it stops, and still true if the limit is forgotten. One worked-out comparison a Short. The NEVER list for God, Christ, the Spirit and the Cross is binding |
| A picture against its line | Found by reviewers, late | A hard gate. Strictest on the answer line and the turn: their picture shows THAT sentence |
| How a clarity miss is fixed | Whatever came to mind | **The repair ladder**, smallest first: order, picture, label, one word, one short line, cut a side idea, change the comparison, add seconds. A beat that confused twice is fixed in the WORDS |
| What a clarity fix may cost | Not checked | **The quality guard** under every score: the script rule, the story check, the claim ledger, the instant question, the length, the answer as the last line and the named signature lines must all still pass. A clear, flat video is a failure too |
| The fast path (2026-12-27) | ONE blind review; other steps as before | Unchanged, with one addition: the script and plan clarity checks are **never skipped** on the fast path. They cost minutes and save renders |
| The delivery message | The opening verdict, the six proofs | Also ONE line: `CLARITY: 91/100. Weakest point: ...` (`--say` prints it). Every scored video gets a row in `docs/clarity_log.md` (`--log`) |
| Finished videos | | They do not change and are not asked for a score. `tools/qa_all.py` warns, never fails, where a video has no meaning sheet |

Honest size: the strangers are language models reading text and stills; no real twelve-year-old has been asked. The
weights are a starting set. Checked against our own history (`docs/research/CLARITY_2027/03_CALIBRATION.md`): six of seven
unclear scripts scored below their fixed version, and the same script read twice moved three points at most, so **a gap of
three points or fewer means nothing**. A line where EVERY stranger was lost is a hard gate; when it is the only gate, a
second trio reads it and the gate stands at four of six. Nothing ties the score to viewers staying: only uploads can show that.

## Added 2026-12-28: the camera is planned for every new video (the owner's brief `docs/prompts/CLARITY_AND_CAMERA_UPGRADE_2026-12-28.md`)

Measured first (`docs/research/CAMERA_2027/00_AUDIT.md`): in the six newest videos the camera stands or creeps 75 % of
the time; the faith video has two real moves in 31 shots and no close shot of a face. The tools existed. They were
"opt-in" in every text, the checklist never asked for them, and the planner needed one call a shot. Of the owner's seven
dislikes on record, four were about not SEEING or not UNDERSTANDING something. None was "boring". So the camera is now
planned for understanding first, and for energy second. Skill: shot-design (`references/SEQUENCES.md`,
`DYNAMIC_WITH_REVERENCE.md`, `CAMERA_FOR_UNDERSTANDING.md`).

| Topic | Before | Now |
|---|---|---|
| The camera plan `docs/<video>/camera_plan.json` | Opt-in, "where used"; no finished video has one | **For every NEW video** (checklist B3W is a real step for every video that has a clarity sheet). One command drafts it: `python tools/camera_pick.py plan <video>` reads `beats.md` and writes one row a shot: size, height, lens, move, the story energy, the camera energy, the thing to SEE on each key word, one named sequence or more |
| A move with no reason | The skill said "slow drift only"; the doctrine said "hold" | **HOLD.** A drift with no reason is a move with no reason. It also hides the one shot that matters |
| A reason | 12 letters or more | In the STORY'S own words. A reason copied from the table, the planner or a sequence (`why_from`) earns half in the camera score until it is rewritten |
| What the camera is FOR | A feeling for each move | **Understanding first**: for every line, the thing the viewer must SEE is named (`key`), it is in the frame when its word is said, and the camera is at rest on it. Compared things are framed alike. Four things at most in one look. After three flat shots (pages, hands), a face |
| Designed runs of shots | None | **A sequence in every new video**: twelve named patterns of three to five shots, each with its own check (`docs/ideas/CAMERA_SEQUENCES.md`, data `docs/ideas/camera_sequences.json`, scene code `src/engine/camera/Sequences.ts`). Never the same one in two videos running (`docs/camera_log.md`) |
| Energy | The camera language card, used once | **An energy map**: a story number 0 to 10 for every beat, the camera's number beside it. One peak. A quiet shot beside the peak. The answer is held. A gap of 4 or more needs a note |
| Energy with a holy figure | The forbidden list | The same list, and how to be strong inside it: the fast camera goes on the WITNESS, the world moves, the cut gets faster, the light changes. Camera energy stops at 5 of 10 with a holy figure in frame. A move lasts 1.2 s or more, 2.0 m/s at most, a push of 1.2 m, an arc of 15 degrees, level or up to 12 degrees low |
| Camera heights | Not planned (5 of 145 shots looked up) | Three heights or more in a video with eight real shots or more |
| How camera work is judged | By eye | **The camera score out of 100 is a score of the PLAN**: `python tools/qa_cine.py plan <video>` (checklist B3S). On the draft, `python tools/qa_cine.py draft <video> --mp4 ...` (E2S) MEASURES the picture (cuts, real camera moves, faces, heights) and names every planned move that was never made; with no plan beside it, it gives measurements and no verdict. Purpose 20, a clear frame 20, variety 15, depth 15, energy fits the story 15, rhythm 10, a designed sequence 5. Hard gates: a forbidden camera on a holy figure, phone truth, a crossed line, a lens through a wall. **Movement alone earns nothing.** 80 or more is PASS; under 80 is WEAK and is fixed or explained |
| The fast path (2026-12-27) | Said nothing about the camera | The camera plan and its score are kept on the fast path. They cost minutes |
| The delivery message | The CLARITY line | Also ONE line: `CAMERA: 84/100. Weakest point: ...` (`qa_cine.py --say`) |
| Finished videos | | They do not change and are not asked for a plan. Everything here is for new videos |

Honest size: the camera score is our own judgement in numbers. Checked against 26 finished videos and the owner's likes
and dislikes (`docs/research/CAMERA_2027/02_SCORE_CHECK.md`): a measurement of the picture can say which video stands
still more, and it CANNOT tell a shot he disliked from its mended version, because his dislikes are about what is in view,
sharp and understood. That is the job of the clarity score and of the eye. Nothing ties the camera score to viewers staying. The planner
works from WORDS and has seen no picture: its plan is a first draft that a person corrects.

## Added 2026-12-28: never under 85, and the hand gate (the owner: "not allowing yourself to make a video settling on a score of less than 85 of 100"; "i dont want to see any hand drawn wrong ever")

The faith video was handed back at clarity 79. It could not go higher because the unclear part was in the recorded words,
and its script had never been heard by strangers before the recording. The same evening he asked that no hand ever
comes out wrong again. Two gates follow. Both are for every video from now on, on every channel that uses the tools.

| Topic | Before | Now |
|---|---|---|
| A clarity score under 85 | Reported with its reason; the video could still be delivered ("79, no wall left") | **Never delivered, and never given to him to record.** Under 85 is a job: change the words or the pictures and score again with NEW strangers |
| The aim | 85 passes | **About 90.** The script goes to him only at 88 or more with no wall (three strangers swing about 3 points; this margin is Claude's reading, the 85 and the 90 are his) |
| When the words are fixed | After the build, by labels on the picture | **Before the voice.** Rounds of three listening strangers on the script until it passes. On faith: 85 with a wall, 91 with a wall, 94, 90 (`docs/faith2/clarity/`) |
| A finished draft under 85 | Delivered with the number | The lines that lose people are given to him to re-record at once, or the pictures are rebuilt. The bar is never lowered |
| The opening | GOOD was reported | As before, and said again: only VERY ENGAGING is delivered (`tools/qa_opening.py`) |
| Hands | The people card and the fresh-eyes "bodies" reviewer looked at a sample (three moments a shot, ten crops a shot at most) | **The hand gate, checklist E2H:** `python tools/hand_gate.py build <mp4> --probe ... --name <video>` cuts out EVERY hand of 40 px or more at every change of pose; two blind reviewers answer seven questions on each; the maker looks at every sheet and marks each hand; `check` must print PASS. Built again after any re-render |
| A hand drawn by hand (insert, POV) | Looked at when someone remembered | Put into the gate with `add`, so it has a line like every other hand |
| Saying "the hands are fine" | By eye | Only with the PASS line |

Honest size: the clarity score is three language models playing strangers; it has not been tied to viewers staying. The
hand gate was tried once, on the faith video (115 hands found); the reviewers are a model looking at stills, so a
one-frame pop is still the job of `qa_rig.mjs --jumps` and `qa_fingers.mjs`. A clarity fix never flattens the video.
