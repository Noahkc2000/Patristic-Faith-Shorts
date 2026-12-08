# Stickman videos — lessons learned (newest at the bottom; add every owner correction with its date)

## 2026-12-06 — building the skill and the first sample
- The owner's rule: study the reference channels, but **never copy their characters' faces**. Our "Doodle Folk" design
  (skin-tone heads, white eyes with pupils + lids, brows, nose, ears, mittens, coloured shoes) is the house style.
- Rubber-hose arms bow outward like "( )" if the hand target is too close to the shoulder: idle hand targets must be almost
  a full arm-length below the shoulder (`[±16, 171]`), raised hands must go OUT to the side (`[±112, −132]`), never
  straight up over the head (they cross the face).
- A hair puff/bun must overlap the head top; a gap makes it read as a floating ball.
- A full beard needs a skin opening around the mouth, or the mouth disappears on dark beards.
- Pale brows (white/grey) vanish on light skin → automatic ink edge.
- For sheets/close-ups, place heads with `stickMetrics(look).headY`, never by eye (kids are shorter).
- Blender plates: the first preview had an empty ceiling area and the world colour showing above the walls → always build
  a ceiling and a 3 m wall; aim the wide camera slightly down so the top third is wall + clock + lamp, not ceiling.
- `world_to_camera_view` returns the frame centre for every point until `bpy.context.view_layer.update()` runs after
  setting the camera — always update before computing anchors.
- Holdout foreground pass gives exact occlusion (a chair post in front of the table edge correctly cuts the table).
- Narration never moves a character's mouth (the reference does the same); only quoted dialogue gets visemes.
- SEATED BEHIND A TABLE: rubber-hose arms reaching a table top that sits at chest height bow out into chicken wings or a
  "( )" shape, and hands on the front edge look like they hang over it. Default = hands resting in the LAP behind the
  table (arms hang straight down, the table top hides the forearms); raise the seat (`sit` ≈ 0.56 m) so the table meets
  the belly. Hands go ON the table only for a real action (pick up the phone, slide a paper) — then lean the body forward
  and check the arm shape at full size.
- A phone/prop on the table sits clear of the head silhouette (≥ 40 px gap); text on it ≥ 40 px at 1080 wide.
- Plates: Cycles at 64 samples on the cloud CPU ≈ 5.5 min per background and ≈ 30 s–1 min per holdout foreground pass.
- Disk: every `remotion render/still` leaves a 1–2.6 GB `/tmp/remotion-webpack-bundle-*`; delete them after renders
  (`rm -rf /tmp/remotion-webpack-bundle-*`) or the disk fills up.
- Sample audio: `tools/qa_audio.py` expects the Christian channel's stems; for Stickman finals measure with
  `ffmpeg -i final.mp4 -af ebur128=peak=true -f null -` (target −14 LUFS, peak ≤ −1.5 dB).

## 2026-12-06 — script style
- The owner gave the storytelling brief: 100 % true stories told like a thriller / dark comedy, a 3-second pattern
  interrupt, a change every 2–4 s, kinetic text for mute viewers, a loop ending and an honest comment question (never
  "like and subscribe"), and nothing copied from any creator. It lives in `.claude/skills/original-shorts-storyteller/`.

## 2026-12-06 — channel branding ("Told by Noah")
- FACES: the owner found the lifted lower eyelids (`proud`, `happy`) funny but also "up to no good". For the host and any
  friendly moment use the new faces with NO lifted lower lids: `warm` (default friendly), `storyteller` (brows up,
  "listen to this"), `beam` (open grin), `content` (calm, cosy). Keep `proud`/`smug` for characters who ARE smug.
- 3D CHAIR + 2D CHARACTER: render the chair in Blender (CC0 Poly Haven model, `blender_scripts/stickman_noah_chair.py`) as a
  bg plate + a near-armrest fg plate (holdout planes at the arm's inner face and behind the sitter's back) + a JSON of
  projected anchors (hips, knees, feet, armrest top, px per metre). Stack: bg → `<Stick layer="body" noLegs>` → legs drawn
  to the projected knee/foot points → props in the lap → fg plate → `<Stick layer="arms">`. Scale: 1 rig unit ≈ 3.1 mm.
- Poly Haven needs `api.polyhaven.com` + `dl.polyhaven.org` in the environment's allowed hosts (added 2026-12-06).
  Downloads go to the git-ignored `assets/models/` and `assets/hdris/`.
- Banner tagline: "True stories that sound made up." (true: every story is real and fact-checked; it says what the channel
  is and makes people curious). Plain flat warm background (`TBNBannerFlat`), no border.
- HOLDING A BOOK (owner: "the arms need to be holding the book more realistically… just a tad"): an arm never cuts across
  the open pages. Book on the lap: the arm hangs relaxed down the side of the torso and the hand wraps the book's OUTER edge
  (fingers behind, thumb on the page) — draw that arm BEFORE the book (`<Stick layer="arms" armSides={[side]}
  handOff={[side]} elbows={{…}}>`), then the book, then the hand (`Mitten` shape `hold`) over the edge. Book held up with
  the cover to the viewer: hands wrap the lower side edges; a big book hides the arms, as in real life. Keep props real
  size (an open hardcover ≈ 45 cm ≈ 145 rig units wide) — an oversized book is what forces arms to reach across it.
  New rig options: `armSides` (draw only these arms), `handOff` (skip a mitten), `elbows` (place the elbow yourself; the
  forearm may then look shorter, as when it points toward the camera).
- A raised mug ("cheers") goes out to the SIDE at shoulder height, clear of the face (elbow down and out, forearm up).
- SVG `<image>` is NOT waited for by Remotion: one still rendered without its chair. Preload + decode the images with
  `delayRender`/`continueRender` first (`usePlates` in `src/stickman/BrandV3.tsx`), or use Remotion's `<Img>`.

## 2026-12-06 — video 021 "The bat bomb" (first full Stickman video, owner's own PVC voice)
- Owner brief: "make everything super clean and double check for small slip ups in the animations". What the audit caught:
  - ARMS: short reaches make the IK arm bow out into "( )" (President holding a letter at the chest, the tech and the
    Navy officer holding a clipboard, Fieser's free hand). Fix = hands REST ON a surface far enough out (desk/bench top,
    ≈ 120 units from the body centre), or ONE hand carries a prop hanging at the side; hand-overs happen at HIP height
    (tech [118, −196] → Navy reaches down), never at the chest.
  - LABELS that point at something in the world (NAPALM can) are drawn INSIDE the camera, and the end of every camera
    move is checked so the thing and its label stay in frame (the lab camera cropped the can at x < 100).
  - The Clock's date must follow the story (DEC 1941 → 1942 at the memo, not still "DEC 1941" in the 1942 lab).
  - WHIP entrances: never slide the whole picture 1080 px (black shows at the edge); slide ~70 px under a 1.15× overscan
    and let the blur sell the speed (`whipIn`).
  - A soft orange on blue fades to mud: a highlight keeps full opacity and shrinks instead of fading.
- RETENTION: qa_retention measures coarse light/dark blocks, so a zoom on thin line art (the blueprint) does not count as
  a change; real viewers also need an event. Fixes used: the hook steps in on three stressed words ("under", "carrying",
  "bomb"; first change by ~1.1 s), the tiny firebomb flares orange on "firebombs", and the blueprint PAGE PEELS from the
  corner to sheet 2 on "drop" (`clipHalf` + `reflectOver` in BatsVideo.tsx: reusable page-turn). Score 76 → 89.
  R7 "captions missing" at the blurred rewind / white-on-blueprint captions is a detector miss — check the sheet by eye.
- AUDIO: `tools/sfx_stick_bats.py` (every effect = a visible action; true silence drop with only faint room tone;
  Clock tick every 0.5 s) → voice 2:1 + de-ess, effects +4 dB, HPF 130, side-chain ducked under the voice → +12.4 dB into
  a 0.78 limiter = −14.1 LUFS, peak −4.5 dB. fx.wav is built from library sounds: git-ignored, rebuild with the script.
- Sets stay clean 2D vector (no CC0 3D model fitted the base/lab/fridge, and one style reads better than mixed).

## "The navy surgeon who never went to medical school" (2026-12-07, owner's PVC voice, 55.9 s)
- Owner brief: "try your hardest… double check all of the small details so nothing is out of place… no stops."
  What the two still audits + the 2 fps contact sheet caught (and the fix):
  - PAPERS HELD IN FRONT OF THE BODY (newspaper): the IK arms bow round the paper. Draw the full Stick with `handOff`,
    then the paper, then `GripHands` (mittens on the paper's edges) so the arms sit BEHIND the sheet.
  - CAPTIONS (y ≈ 1200–1300 on screen) cover more than main faces: a stretcher patient's face, a mother's chin, the
    sailors carrying stretchers. Work out the world y of every face/prop for each camera key
    (`screenY = (wy − cy)·z + 960`) and move the people or the set, not just the camera (the camera clamp
    `cy ≤ 1920 − 960/z` often stops it). Stretcher teams walk at the BACK of the deck so the stretcher is above the band.
  - White captions over a pale grey hull are hard to read (and qa_retention R7 misses them): raise the set so the
    caption lands on a dark ground (sea, floor).
  - HUD vs scenery: the Clock card (top-left, screen x < 312, y < 396) must not cut a poster's title; scale/move the
    poster per shot (`RecruitOffice posterX/posterS/windowX`).
  - TOP-DOWN PROPS must read at phone size: an ink bottle seen from above looked like a camera icon / a frying pan →
    use an object with a clear silhouette (a fountain pen).
  - Map labels near the edge get cut by the camera's final framing (CHINA, ASIA): check the LAST camera key.
  - Characters standing in a doorway at the frame edge: keep the whole body in frame (move the camera, not the door).
  - TRUTH: no invented headline or masthead on a newspaper prop — generic "NEWS" + unreadable bars; a real caption
    line only when it is sourced ("SURG.-LT. JOSEPH CYR").
- AUDIO: `tools/sfx_stick_surgeon.py` (ventilation hum on board / soft air on land as room tone, lamp click on frame 3,
  sea + wind on deck, tooth = fudge pop, bullet = cup on metal tray, true silence drop) → `tools/master_stick.sh`
  (the reusable master: voice apad so the picture's 0.4 s tail is never cut by `-shortest`; two-pass gain to −14 LUFS).
  Result −14.0 LUFS, peak −1.6 dB. Retention 89/100; R2 frame-1 contrast 0.18 (pale sick bay) — a darker room at
  frame 1 would lift it next time.

## 2026-12-07 — Realistic Blender rooms (owner: "use Blender as much as makes sense… crisp, realistic, real-life background… using references")
- Background sets are now REALISTIC and DETAILED (supersedes "stylised, no photoreal scans"): CC0 Poly Haven scans for every
  real object, modelled architecture/joinery only, textured surfaces, 15–25 small details per room. Rules + gotchas: SETS.md §2.
- Start every room from 6–8 real reference photos; compare the preview with them before finals.
- Review loop that found real problems: black models (glTF vertex-colour bug), a style clash (turquoise antique table with a
  Victorian sofa), a pink washed-out rug (sheen), blotchy walls (raw plaster scan), mirror floor (scan roughness 0.1), a window
  frame floating mid-room (baked location), panelling texture reading as tiny tiles (build raised panels instead), blown-out
  white desk (too-strong sun), black frosted door glass (unlit hall). Always render all camera angles as previews and look.

## 2026-12-07 — Who writes the script (owner: "i just wanted the prompt or the video idea then you make the script … going forward")
- Write a script ONLY when the owner explicitly says to make a script for one particular idea (owner, 2026-12-07: "only
  when i tell you to make a script for a particular video idea"). Never write scripts in advance or in batches; when he
  asks for ideas, give ideas (title + one-line hook) only.
- The owner gives the IDEA or a short prompt (a story, a person, an event, or "something about X"). When he asks for the
  script, Claude writes the full script from it with `original-shorts-storyteller` (fact-check, hook options, script table, clean voice text) and shows it
  for OK before the owner records. Don't ask the owner for a finished script.
- `scripts_library/` (001–040) = an idea bank of already-written, fact-checked DRAFTS — not finished videos (only 021 bats
  and 028 surgeon are made). When the owner picks a number, re-check the draft and polish it; when he brings his own idea,
  write it fresh (check INDEX.md first so a story is never repeated). When listing ideas, show title + one-line hook, not
  the whole narration, unless he asks for the full text.

## 2026-12-07 — Idea lists (owner: "do you have this as a skill to make me video ideas a certain way?")
- The idea-list method now lives in `original-shorts-storyteller` §3b: title + one hook line only, check INDEX.md for
  repeats, 2 ideas per category, the §3 story test, skip legends, mark "(serious beat)", end with a top 3, and log the
  list in INDEX.md "Idea lists" (💡). First list: 041–060.

## 2026-12-07 — Deep idea research (owner: "scour the internet… niche… not used by big creators… learn as you go")
- New method `original-shorts-storyteller/IDEA_RESEARCH.md` (used-up vs fresh source wells, saturation check, engagement
  score, popular-retelling trap) + learning log `IDEA_FEEDBACK.md` (owner reactions + upload numbers → "Current rules").
- The web-search tool can't see YouTube; saturation is judged by proxies (films, listicles, curiosity sites) + the
  owner's 10-second Shorts search before a script.
- List 2 = 061–100 in INDEX.md with Fresh labels and watch-outs.

## 2026-12-07 — 044 The War Over One Pig (made with no stops; owner: "work extremely hard… double checks on small details")
- Clock = an ARMS COUNTER card (OVER: 1 PIG · MEN · WARSHIPS · SHOTS) that only climbs, then the final count = frame 1
  (Clock-wrap loop). Rows that don't exist yet stay hidden (SHOTS appears on "One shot"); zero turns gold at the end.
- Slip-ups caught in the still audit (check these every video):
  · Marchers who start off-frame ("march = 1220 − k·150") are never seen in a 1.4 s shot — put a crowd ON screen from the
    first frame and let it move; add a smaller second file further back to sell a number like 64.
  · Toasting cups placed by eye floated at head height — compute the hand target from the shoulder (≈ 55·s out,
    332·s up from the feet) and keep props at chest height within ~150·s reach; they must actually touch on the clink.
  · A plate's floor anchor can sit on the edge of furniture (the parlour `byWindow` anchor is on the tea table's back
    edge) — look at the anchor on the plate and stand the character on clear floor, scaled to the new depth.
  · A pointing arm must point AT the thing (Douglas pointed at a chair, not the ship in the window) → new `pointUpL` pose.
  · Big labels (a year box, line labels, camp labels) pile up on maps after the camera punches in: check every map
    frame at the END zoom; hide labels the line doesn't need, keep 30 px inside the frame edges.
  · A raised "1872" label clipped the Kaiser's helmet spike — leave ~40 px between labels and hat tops.
- Rig additions: hats `kepi` / `tophat` / `slouch` / `pickelhaube` / `shako` (head-local, brim ≈ y −60); pose `pointUpL`.
- Sounds the libraries lack are made once with ElevenLabs (`tools/make_stick_pig_sfx.py` → assets/sfx/pig, git-ignored):
  pig grunt/snort (never a squeal), one muzzle-loader shot, cannon wheels, tin-cup clink, quill, ship creak, coins on a pan.
- Score A/B: ElevenLabs Music ignores "stop for one second" and may leave a 15 s hole of silence — always scan a score's
  RMS every 0.5 s before using it; pick a continuous one and let `SCORE_MUTE` make the silence drop. `make_stick_score.py`
  now takes `--after` (custom colour after the twist, e.g. a comic release) and `--first` (keep earlier variants).
- Blender: an interrupted batch resumes with `--skip-existing` (set kit), and `--only` now takes a comma list.
- QA notes (044): `qa_audio.py` only reads the Christian pipeline's stems — for Stickman measure with ebur128 +
  silencedetect + a drop-window RMS (drop −45 dB = quiet, not dead air). `qa_retention.py` R7 (mute test) misses the
  Stickman captions (thin outline): it reported 63 % while every flagged second had a caption on screen — check flagged
  times by eye; `CAP_BAND=1300,1500` points the band at our caption row. Final: video QA PASS, −14.1 LUFS, peak −1.7 dB.
- Render speed: the full 1672-frame render took 3 min 20 s with Blender paused (`kill -STOP` / `kill -CONT` the Blender pid).

## 2026-12-07 — SOUND RULE (owner, after 044 pig: "i dont like the music or the background noise … those sounds you added to
## my newest video"; "you can do the sound effects. those were good … still use all sounds we downloaded the other day")
- NO MUSIC / NO SCORE on Stickman videos (the A/B score test is over: the owner did not like it). Don't run make_stick_score.
- Sound effects stay, but only from the DOWNLOADED libraries (FilmCow `public/sfx_lib/filmcow`, the private pro pack
  `public/sfx_lib/pro`) — the way the bats and surgeon videos were made. Don't add ElevenLabs-generated effects or the
  generated signature pack (stamp/receipt/whip/tick/grade) unless the owner asks; use library stand-ins (stamp → 'punch
  soft thud', receipt → 'paper picked up', grade → 'ding', whip → 'swoosh').
- No constant background beds (sea/wind/meadow/crowd walla) under the whole video like in 044; keep any ambience very low
  and only where the picture shows its source. When unsure, ask before the full mix.

## 2026-12-07 — Rick's-Clips pacing + world physics (owner)
- Owner wants Rick's Clips' pacing, clarity and literal story-to-picture link on every video → RETENTION_SPEC_RICKS.md
  (built: snap springs, skeptical/confused faces, holdScroll/recoil poses, real walk stride + arm swing, CameraRig,
  DepthStage, shadows, sea, terrain, beat timeline + QA + one-beat re-render).
- Owner: "every prompt, if the physics aren't already learned for a thing that moves, analyse it and learn it" →
  WORLD_PHYSICS.md §0 LEARN-IT protocol. Speed + shadows are priorities.
- Learned on the engine demo: (1) an off-screen shadow must be CLIPPED to surfaces — it landed on the sky as purple
  blobs; (2) a blurred dark leaf "frame" drawn as one curved shape read as a scythe → draw leaves as leaves; (3) the
  caption band (1190–1382) sat on faces when characters stood with feet at ~1500 → faces must be above ~1150
  (feet ~1700+, camera centred low, punches aimed AT the face); (4) a Blender plate's foreground desk covered a
  character placed at the 'front' anchor — check what the fg plate covers before placing people.

## 2026-12-07 — 023 "The Captain Outside His Own Plane" (CaptainVideo) — what the self-audit caught
- A body lying ON a surface (the captain on the roof) must sit ABOVE the surface line, or the "inside" clip eats it: lift
  the hip onto the frame and rotate the body to the surface's slope; slide the set so the face lands mid-frame.
- Front-view cockpit = the nose skin with window HOLES over the interior (Front in captain/scenes/Cockpit.tsx): the captain
  (LEFT seat) is on the VIEWER'S RIGHT. Anything that goes "out" of a window just moves up behind the skin.
- Reaching hands that grip something in FRONT of the reacher (a belt on legs nearer the camera) must be drawn AFTER that
  thing, or the grip disappears. Never fake it with stray sleeve bars — draw only the fists over the belt.
- An arm whose target is above the head crosses the face: move the target or the person (gripping at chest height).
- When faces fill the top half, DECISION stamps go BELOW the caption band (y ≈ 1462), never over a face or a name label.
- The Clock must match the picture: the altimeter can't read 6,000 ft while the wheels are still near the runway — keep
  it low through the lift-off beat and time-lapse the climb in the NEXT beat.
- Receipts never carry quotation marks unless the exact words are documented ("by their own accounts" ≠ a quote).
- Planes on runways: tracking camera, marks stream past at ground speed (k px/m × m/s), rotate about the main gear, keep
  the jet above the caption band (lift the whole set, zoom ~1.15).
- No jet in the libraries: the pro "Extreme Winds" recording low-passed (~700 Hz) reads as engines; un-filtered it is the gale.
- [2026-12-07] QA TOOL FIX (023): `tools/qa_retention.py` R7 (mute captions) ignored `CAP_BAND` and always read rows 380–800,
  so Stickman captions (y ≈ 1290) looked "missing". Now it reads the band you give it — Stickman: `CAP_BAND=1190,1382`.
  R5 does not see a cut that stays on the same set (b10 → b11 runway): give such a beat a NEW framing on its first frame
  (023 b11: hard cut to a tight low frame on the nose wheel, pull out as the jet climbs).

## 2026-12-07 — 023 captain v3: the owner's frame-by-frame review (all fixed) → PRE_RENDER_CHECKLIST.md
- Owner: "i know you can do these things first try … double check and create a rule around this so there are less mess
  ups" → `references/PRE_RENDER_CHECKLIST.md` (mandatory before every full render).
- PILOTS LOOK LIKE REAL PILOTS: headsets in the cockpit (rig `hat: 'headset'`), 4/3 epaulette stripes; caps only outside.
- COCKPIT GAUGES are real instruments (Gauges.tsx: ASI, attitude, altimeter, VSI, HSI, engine column, annunciators, gear
  lever) — never blank circles. A POV over the shoulders shows them.
- A MAN HALF OUT OF A WINDOW: no legs outside (they stayed inside, knees caught); arms trail aft BEHIND his head (draw the
  rig's arms layer first) — otherwise he reads as "standing in the window with his arms up". Wind pins him flat.
- "HIS KNEES WERE CAUGHT" = show the KNEE joint hooked on the controls in a side insert at the rig's real leg length, with
  a pointer + label. Don't stretch legs; don't show a shin and call it a knee.
- CREW HOLDING HIS BELT: every fist target checked numerically for reach; fists drawn over the belt after his body.
- Tried (owner asked to try): a side cutaway of the cockpit with his head out of the top. Three versions — the crew's
  heads covered everything / his arm crossed his face / the slot looked cramped and tangled at the rig's head size.
  Kept the clearer front view (his head and torso out above the frame, the crew's white-knuckle fists on his belt) and
  said so. Judgement calls are allowed, with the reason.
- HOSPITAL CASTS: drawn by the rig along the forearm bone (`cast`/`bandage` on Stick) on the correct side — he faces us,
  so HIS right arm = viewer's LEFT. No headset/tie in bed (hospital gown look `PATIENT`). Hands + cast above the captions.
- BOLTS: real A211 parts — countersunk head + cross recess + plain shank + thread (`Bolt`, `BoltHead` in Aircraft.tsx);
  the stores room is a real room (block wall, caged tubes, racking with bins, STORES sign, extinguisher, aisle line); the
  carousel drawers carry the real part numbers (A211-7D / 8C / 8D); an insert shows the old bolt beside a new one from the
  8C drawer, "≈" — they looked the same by eye.
- A SIDE-WINDOW pose (head hanging upside down by the DV window) read as a muddy blob at phone size → kept the folded-
  over-the-roof pose (also where he was for most of the 20 min) and the same pose in every exterior shot.
- RUNWAYS: the grass moves at the plane's ground speed (GrassField `scroll/refY/horizon/speed`: per-row parallax + motion
  blur), real airport buildings (curved-roof hangars, glazed terminal, jet bridges + parked jets, tower, turning radar,
  fuel tanks, cargo shed, light masts, windsock blowing aft, fence) and patchwork countryside with hedgerows and a farm.
- LANDING WITH HIM OUTSIDE: wide (mains touch + smoke + shake) → cut to a close tracking shot of the nose at 0.8× so nose,
  captain and runway fit: nose wheel comes down ~0.67 s later with a puff of smoke and a jolt through his limp body.
- A pane being fitted is BEHIND the mechanic standing outside the nose — draw it first, his hands over it.

## 023 captain v3.1 (owner review, 2026-12-07)
- **GROUND DIRECTION (owner: "taking off looks backwards"):** a vehicle facing LEFT moves left, so the ground, grass and
  runway marks slide RIGHT (toward its tail). In code: `px = -pos * K` and every ground element is drawn at
  `x = start - px * depth`. Before rendering, check the sign (distance only grows, so marks must move toward the tail)
  and look at two frames 3 frames apart on a slow part of the roll, where the marks are still sharp. Blurred, repeating
  grass can't be judged by eye or by correlation.
- **REAL-LOOKING PARTS (owner: the screws "almost don't look recognizable"):** a bolt close-up needs the real shape:
  countersunk head with a cross recess, a metal gradient, a helical THREAD with dark roots and lit crests, a chamfered tip,
  drawn to scale (`BigBolt` in src/stickman/captain/scenes/Bolts.tsx). Plain rectangles read as nothing.
- **INSERTS KEEP THE OUTFIT (owner: the knee close-up had stick legs):** a close-up of a body part keeps the rig's
  proportions but dresses them: uniform trousers (taper, creases, folds behind the knee, hem), socks, polished shoes,
  belt and buckle over the top of the trousers (`KneeInsert` in Cockpit.tsx).
- **A NEW SHOT NEEDS A NEW LOOK:** two shots in a row on the same blueprint-blue background read as one 4.5 s shot (qa
  R5 flagged it). The macro got its own dark inspection-mat background, so the cut reads.
- Labels must clear the receipt slip (top-right, y ≤ ≈ 340) and the decision tally (left, y ≈ 420–460). A camera push
  moves labels sideways, so check the LAST frame of the push, not the first.

## Script scoring (owner, 2026-12-08)
- The owner wants every script proof-read and SCORED before recording, like the video's retention score after rendering:
  `tools/qa_script.py` (automatic) + `original-shorts-storyteller/references/SCRIPT_SCORECARD.md` (Clarity, Hook,
  Engagement, Sustained attention, 25 each; ship ≥ 90).
- First use, The Horse That Could Count: v1 judged 88. The cold-listener pass found four spots a first-time listener
  trips on: no confirmation that 11 was right ("Correct."), "even a circus manager" with no reason ("to spot the
  tricks"), "nobody knows the answer" without saying how ("Two men each whisper Hans a number. Neither knows the
  total."), and "Even Pfungst can't stop" (stop what? → "Even Pfungst does it. And he knows the secret."). Added the
  deadpan grade "Reasonable." after the experts' wrong verdict. The automatic check then caught my own fix making the
  date-question sentence too long (18 words, 3 commas) → split it. Final judged 95.

## Cinematography standard (owner, 2026-12-08)
- The owner's MASTER CINEMATOGRAPHY spec is now `references/CINEMATOGRAPHY.md`, **Mode A (high-energy) by default**.
- Engine additions are opt-in so finished videos re-render unchanged: `CameraRig cine` (±1.5 px drift), moves `impact`
  (±10 px / 4 f + 2 f flash), `still`, `roll` (Dutch, auto overscan), `through`, whip `blur`/`axis`; helpers `Vignette`,
  `rackFocus`, `popScale`; `checkBeats` warns on a 3rd fast camera move in a row.
- Open question for the owner: SNAP pose spring mass 0.6 vs the spec's 0.8–1.2 (kept SNAP for poses for now).

## 2026-12-08 — "The Horse That Could Count" (Clever Hans) v1
- Owner (mid-build): "study many samples of animals before deciding the animation; hands holding things, gestures and the
  way people stand and move must be correct the FIRST time." Applied: horse foreleg = the carpus is a hinge that folds
  BACKWARD (cannon tucks back under the forearm on the lift, never kicks forward); the tapping leg is the near fore.
- Every held prop goes through `hold` (magnifier = `HeldGlass`, carrot) — no prop floating beside a hand.
- Walk travel speed = `noSkateSpeed(walk, stride, scale)` so feet never skate.
- Self-QA catch: a lone sleeve-tube with a tiny pointing mitten in an insert reads as a floating object → cut it; an
  insert can carry the beat with the chalk marks alone. Never drop a whole animal into an insert without ground under it.
- No horse/hoof recordings in either library: hoof tap = dirt footstep (thud) + quiet low-passed "wood hitting ground"
  (hard edge). Crowd walla only while the rope crowd is on screen. Tap times exported by tools/stick_horse_times.ts so
  picture, counter and sound share one source.
- Clock type: brass tally counter (taps). Loop type: handover (faces ↔ the experts' faces). Fork: "Is a horse that reads
  faces smarter or dumber than one that counts?"

## 2026-12-08 — Horse v1 review (owner: "very obvious mistakes that you should be catching the first time")
- **Held tools are GRIPPED, never floated beside the hand.** A handle passes THROUGH the fist, perpendicular to the forearm
  (±20° wrist tilt), business end on the upper side. Rig option: `holdGrip={{r: tilt}}` + `handShape={{r: 'hold'}}` and draw
  the prop with its grip point at (0, 0) and the head toward −y (`glassGrip()` in src/stickman/horse/scenes/common.tsx).
  Size it to the person (magnifier lens ≈ 0.6 of the head radius). Check every held prop in a full-size CROP before rendering.
- **Markers sit ON their target.** A highlight circle is CENTRED on the face/object (x, y = head centre from
  `stickMetrics().headY` × scale, moved with any lean/lift), and its arrow is AIMED AT that centre with the head stopping at
  the circle (`LiftMark` / `AimArrow` in horse/Props.tsx). Never an arrow floating beside a head pointing at nothing.
- **Explain the mechanism step by step on screen** (cause → effect): LEANS IN → HEAD UP (circle + arrow) → HE SEES IT
  (dotted sight-line from the animal's eye to the face) → STOP. One short label per step, on the word.
- Faces never under the caption band (y 1190–1382): move the camera/people, re-check after every camera change.
- A newspaper/photo of a character shows THE SAME character (the real rig, grayscale), not a stick-line doodle.
- Repeated hits (hoof taps): quiet (≈ −26 dB pre-master) and each clip cut short (≤ 0.16 s + fade) so the sound ends on the
  last visible hit.
- Staging: a reaching hand must not pass BEHIND another character — put the person who acts in front.
- (2026-12-08, owner) Animation physics master class for BOTH channels: `.claude/skills/animation-physics/` — load it before
  any character animation; holding/carrying (file 04) is the owner's top concern ("Claude gets this wrong so often").

## 2026-12-08 — Hook Master (owner rule, both channels)
- Before ANY video work read `HOOK_MASTER_SKILL.md` (repo root) and show the [3-SECOND HOOK AUDIT] first: hook line (≤ 11 words), frame 0 motion + sound, frame 30 change, frame 65 cut. The rule sits at the very top of CLAUDE.md.
