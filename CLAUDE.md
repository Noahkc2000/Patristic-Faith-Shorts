## MANDATORY PRE-VIDEO EXECUTION RULE
Whenever I ask you to create, write, plan, edit, or render ANY video, Short, scene, or Remotion animation, you MUST FIRST read `HOOK_MASTER_SKILL.md` in full before writing any script or code. You are strictly required to output the `[3-SECOND HOOK AUDIT]` first and apply every rule from `HOOK_MASTER_SKILL.md` to frames 0–90 without me needing to remind you.

## MANDATORY STORY RULE (Christian channel, owner 2026-12-22)
Whenever I ask you to write, rewrite, plan or re-cut ANY Christian-channel script, story, beat map or shot table, you MUST load `.claude/skills/christian-storytelling-master/SKILL.md` and write the story as ONE BEAT SHEET, `docs/<video>/beats.md`: the spine (who, want, stake, struggle, the kind of tension, the answer), then every beat in four fields: `[TIME / BEAT]`, `[VOICEOVER]`, `[2D VISUAL & CHARACTER ACTING]`, `[SFX & PACING]`. It must pass `python tools/qa_story.py <video>` (85 or more, no FAIL) BEFORE any voiceover is recorded and BEFORE any scene code, and you show me THE STORY IN ONE BLOCK that the tool prints, with the `STORY:` line in the hook audit. This adds to the hook rule above and replaces no older skill.

## MANDATORY SCRIPT RULE (every channel, owner 2026-12-26)
Whenever I ask you to research, outline, write or revise ANY video script, you MUST FIRST load `.claude/skills/human-retention-scriptwriter/SKILL.md` and obey its nine sections as hard constraints, without me needing to remind you. Unless I write "FULL DRAFT", your first answer to a topic or to research bullets is ONLY the one-sentence ending payoff, three hooks under 12 words (paradox, high-stakes action, secret or mistake) and the BUT / THEREFORE skeleton with Chekhov's prop and the human mirror. The script itself is three lines a beat (`[VISUAL]`, `[SFX]`, `AUDIO`), counted at 155 spoken words a minute, shown only after the draft-and-destroy pass, with the word count, the runtime and the checklist under it. It must pass `python tools/qa_human_script.py <script>` (`RESULT: PASS`). This adds to the two rules above and replaces no older skill; where it is newer or stricter it wins (`docs/RULES_CURRENT.md`, "Added 2026-12-26: the script rule").

# Lampstand (Patristic / Apostolic Faith Animated): YouTube Shorts in Remotion

The owner is a beginner. Explain what you do in plain, short sentences.
This is the short file (in use since 2026-12-24, the owner's yes). The full text of every older rule is in `docs/rules/`, word
for word (tables in H and I). The whole old file is `docs/rules/CLAUDE_FULL_2026-12-24.md`: the undo, never a thing to load.

## A. Where the rules are, in this order

1. `docs/RULES_CURRENT.md`: which rule WINS, topic by topic. Read it before any video work. An older line anywhere loses.
2. `python tools/checklist.py <video> --comp <Comp>`: run it at the START of every working session on a video. It prints
   what is done, missing and next (the page: `docs/BUILD_CHECKLIST.md`). Before any scene code: `--upto plan --strict`.
   A skipped step is said out loud, with the reason.
3. The skills. Load every skill that fits the message and say which. The map: `docs/VIDEO_PIPELINE.md`.
4. A skill or guide wins on HOW to use its own tool.
5. A new correction from the owner goes at the end of `docs/rules/CORRECTIONS_LOG.md` AND in the skill it belongs to
   (video lessons: `.claude/skills/apostolic-shorts/LESSONS.md`). Not in this file. If it beats a row in
   RULES_CURRENT, change that row too.

On this PC type `python`, never `python3` (a dead stub here; older text says `python3`). The three hooks (skill list on every
message, code check on every scene edit, checks after every render) run with `python` here since 2026-12-24. If no skill list
appears on a video message, they are silent: choose the skills, check the scene code and run the checks yourself.

## B. The channels: never mix their rules

- **Christian channel, "Lampstand"** (the default). For EVERY Christian, never presented as Orthodox:
  `docs/CHANNEL_DIRECTION.md`. Load channel-vision FIRST, then apostolic-shorts and what fits.
- **Jobs** ("the other channel", "second channel", "fable channel", a job is named): jobs-channel, master-director,
  human-biomechanics-physics, wardrobe-and-environments, occupations-database, animation-commands. Only its rules.
- **Hard to Fathom** ("3D channel", "explainer channel", "Linchpin", "zack style"): zack-style-3d and viral-idea-hunter only.
- **Stickman**: paused. Only when the owner names it: stickman-videos + `docs/rules/STICKMAN_MASTER_SPEC.md`.

"The new channel" alone is unclear: decide from the chat. Share TOOLS, never rules or looks. A shared tool may gain
options; its default output never changes. A change the owner asks for on one video or channel stays there.

## C. What never bends (Christian channel)

- **Order of loyalties:** truth, reverence, clarity, then engagement. Honest hooks only.
- **The four aims:** the viewer works it out with us; is entertained; is taught clearly and precisely; through the
  owner's perspective (Orthodox in substance, never labelled).
- **Holy figures** (Christ, His mother, saints, angels) pass `holy`: the reverence guard beats every preset. Never goofy,
  toothy, grinning or mocked. No punch-in, whip, shake or tilted camera on them, no high angle looking down. God the
  Father is never drawn as a man: light from above, a hand from a cloud, or rays. Evil is shadow, never gore.
- **Skin never changes colour.** Light changes brightness only (hue within 5 degrees, saturation within 10 %).
- **Place, season, hour and people match the account.** Before scene code, a WHEN / WHERE / WHO block with verses goes in
  `docs/<video>/cards.md`. Everyone the text names or implies is there. What the text leaves open is our likeliest
  choice, and we say so. Skills object-truth and `src/lore/`. People are drawn at their age AT THE SCENE.
- **Clarity:** one message. The WHY of every event is said, every parallel is named, no bare "it". A stranger can say it
  back after one hearing. Every claim is in the ledger, worded no stronger than its evidence (scholar-script).
- **Hidden ending:** the answer is the LAST line. No wrap-up words, no fade, no held picture. The end runs into frame 0.
- **Sound:** the voice alone under the hook sentence. No deep thud, sub-bass hit, boom or riser, also where
  `HOOK_MASTER_SKILL.md` asks for one (RULES_CURRENT). What is seen is heard, never early. Never digital silence. Master -14 LUFS, true peak -1 dBTP or lower. The narrator is never sped up or
  stretched. Use only music and sounds we have clear rights to; if unsure of the source, ask.
- **Mouths:** only the person whose own words are heard moves the mouth. A frozen mouth on a quoted speaker is a fault too.
  The speaker stays in the picture while those words play; a cut-away returns within 2 seconds.
- **Look:** stylized toon 3D sets with 2D people, never photoreal. Hard cuts, no crossfades. Important things at y 20 to
  58 %, captions at y 62 to 72 %, nothing important in the bottom 22 % or under the buttons (Phone truth, below).
- **Old videos never change.** Everything new is opt-in. After ANY edit to a shared rig or engine file,
  `GL=angle node tools/qa_golden.mjs` must print PASS.

## 11. Orthodox visual rules
- No halo/nimbus on Christ ever; by default none on anyone. Christ identified by design: long centre-parted hair, full beard, dark red
  chiton, blue himation, serene face, light from behind/above, low angles, central placement. Radiant white/gold allowed at Resurrection.
- Anastasis: Christ on the broken gates laid in a cross, scattered locks/keys/nails/chains, Adam (white-haired) and Eve (red) pulled up
  BY THE WRISTS.
- Saints from their icons: St. Basil = FULL DARK HAIR, long dark pointed beard, thin face; St. John Chrysostom = balding, high
  forehead, short SPARSE beard, gaunt narrow face with hollow cheeks. Their silhouettes must be clearly different. Omophorion.
- **No ring, disc or circular glow centred on any holy figure's head** (it reads as a halo). Divine light = broad rays or a soft
  bloom from behind the whole figure.
- Every character gets a unique face; no shared templates.
- Orthodox churches: Byzantine/onion domes and a THREE-BAR cross; never Western steeples/chapels.
- Present-day Church scenes: modern parishioners, proper vestments, icons, candles, bells. Pascha: midnight procession, Paschal
  vestments, flame passed candle to candle, "Christ is risen!" → "Truly He is risen!"
- OT visuals follow the Septuagint (sea creatures may be an awe-inspiring ketos). NARRATION quotes the OT wording most viewers know;
  a Septuagint difference may be the topic, explained (2026-12-05, CHANNEL_DIRECTION.md §3).
- No slapstick on holy figures; light comedy on animals/props only, never in a solemn beat.
- Never depict graphic violence, violence against children, slavery imagery of people, or degrading imagery: show ideas symbolically.

## D. The path of a video (details: the checklist)

1. **Idea and script.** `/engage <idea>`. A famous story anyone gets in one second, with a hidden detail. Next videos:
   `docs/VIDEO_IDEAS_TOP50_2027.md` in order, then `docs/VIDEO_IDEAS_QUESTIONS_50.md` (change the data file in
   `docs/ideas/`, never the page). Claim ledger, shape log, beat sheet, `qa_script.py` 85 or more, cold reader, five
   first frames with a logged prediction (`hook_lab.py`), then `script_gate.py`. Length 45 to 60 s (the script rule at the
   top, since 2026-12-26; never padded: a smaller idea is told shorter and the owner is told).
2. **Plan the picture. No scene code yet.** The animatic, made, looked at, changed and written up
   (`make_animatic.ts`). A picture for every line, colour script, ONE hero moment, ONE spectacle.
3. **Voice.** Marcus `C9fbwSpEaejywLWx722Z`, model Eleven v4. The owner records; making voice through the API costs his
   credits, so ask first. Performance sheet, three takes, `take_picker.py`, cuts only inside silence. Hard names:
   `voiceover/pronunciations.json`.
4. **Build.** The opening first. People through the ONE switch. Start from the kits (F). After each scene look at
   full-size stills.
5. **Check and finish.** `bash tools/render_qa.sh`, the rig audit, `python tools/qa_all.py <mp4> --comp <Comp>`, the
   owner's-eye checklist, fresh eyes, master, `qa_all.py --final`. Check that the final file is whole.
6. **Package.** Thumbnail: 3 words at most, no Orthodox cross. Description: 1 or 2 sentences, one sources line, 3
   hashtags. `docs/channel/UPLOAD_CHECKLIST.md` for every upload, `docs/channel/SOURCE_SHEET_STANDARD.md` for the pinned
   comment. Fill the logs. The owner uploads.
7. **After the upload.** Numbers into `docs/<video>/stats.json` (`yt_stats.py`), then `retention_sheet.py`. ONE change goes
   to the next video. A belief becomes a rule after three videos agree. Never delete and re-upload a Short.

## E. The newest standards: every new Christian video

- **The instant question.** ONE honest question is on screen from frame 0, in 7 words or fewer, and the last line answers
  it. Guess by 4 s, crack by 7 s. Skill instant-question; `python tools/qa_question.py <video>` 85 or more.
- **The story layer.** One beat sheet, `docs/<video>/beats.md`. A want and a stake by 8 s, every beat tied by BUT or
  THEREFORE. Skill christian-storytelling-master; `python tools/qa_story.py <video>` 85 or more, before voice and code.
- **The opening gate: PRIORITY ONE.** Build seconds 0 to 2.5 first. Draw three versions of the first-second event. Only
  the honest verdict VERY ENGAGING passes, and nothing is delivered below it. The delivery message starts with the
  verdict and its weakest point. Skill swipe-stopper (OPENING_GATE); `python tools/qa_opening.py <mp4> --name <video>`.
- **The first 2 seconds: gap, event, device.** A question on screen or a gap word by 2 s. By 1 s something HAPPENS and is
  not finished (a zoom or a label is not an event). The device rotates. The subject and what hits it are whole in frame.
  Skill swipe-stopper (FIRST_2_DEVICES); `pick_opener.py --devices`, `hook_scorecard.py` 85 or more.
- **The six proofs.** The opening is an event; hands have a job; not a school photo; the colour changes; few words at
  once; people belong in the place. Skill apostolic-shorts (SIX_PROOFS); `python tools/qa_six.py`. Paste its block in the
  delivery. A proof not met is fixed or named.
- **Real hands, arms, legs and feet.** Never wooden, never puppet joints. The flesh look is on in the one switch. Look at
  every hand of 40 px or more at full size, and go down every body from head to both feet. Skill real-hands;
  `qa_fingers.mjs`.
- **Phone truth.** Tall iPhones cut about 50 px off each side, two icons cover the top right corner, a back arrow can sit at the top
  left, and the buttons reach further in than the old rule. Words between x 90 and 990; top words start at y 260 or lower; left of x 870 from y 640 down;
  nothing important below y 1490; a caption line 760 px wide at most; the caption band 62 to 72 % stays. Also read a 1-frame-a-second sheet of the WHOLE video: what
  holds each thing, can counted things be counted? Skill phone-screen (PHONE_CARD); `python tools/qa_phone.py <mp4> --probe
  ... --name <video>` on every draft; `python tools/phone_view.py <final.mp4> --upload` makes the file to upload.
- **Owner brief.** FIRST, whenever the owner asks for work. Every ask becomes a numbered line closed with proof he can see.
  Measure before choosing a cause. Look for the same fault elsewhere. Do not do more than he asked. Skill owner-brief;
  `python tools/asks.py new`, then `check` must print PASS, then `say`.
- **Fresh eyes.** Before ANY delivery, five reviewers who have seen nothing else look at the draft. Open the picture at
  full size before each verdict. Skill fresh-eyes; `python tools/review_pack.py build`, `merge`, then `check` must PASS.
- **Any time period.** `python tools/era_card.py find "<story or year>"`, then `show` and `traps` (18 cards, Abraham to
  today; every line A, B or C). Write `ERA: <id>` in `docs/<video>/cards.md`. `python tools/ref_board.py "<thing>" --era
  <id>` shows real objects: LOOK at it, a board can hold a wrong picture. Decide in the World Card's order: period, place
  and hour, light, camera, things. Skills object-truth, scene-detail (references/WORLD_CARD.md).
- **The people card.** On every draft with people, walk it from head to feet. `qa_rig.mjs` also warns BOARD-TILT,
  KNEEL-BOX, EMPTY-GRIP, BACK-VIEW: look first, some are false alarms; a hand that HANGS keeps its thumb toward the body.
  Skill animation-physics (references/PEOPLE_CARD.md).
- **Thumbnail lab.** `python tools/thumb_lab.py <final.mp4> --name <video>` watches the finished video and offers six
  moments with words. Choose by eye, draw the pick from scene code, then `--check` must print PASS. Skill thumbnail-lab.
- **Script and hook card.** One page with every number that wins: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`. A prediction
  before every build (`python tools/predict_log.py add`), `python tools/qa_firstcut.py` on every draft. Never promise a
  percent: the plain guess for any video is 57 to 70 % stayed to watch.
- **Clarity is scored.** A stranger understands the video the first time, and a number proves it: on the script before
  the voice, on the plan before scene code, on the draft before delivery. 85 or more, no hard gate, three strangers; the
  delivery says `CLARITY: 91/100. Weakest point: ...`. A clarity fix never flattens the video. Skill clarity-master;
  `python tools/qa_clarity.py script|plan|draft <video>`.
- **The camera is planned.** `python tools/camera_pick.py plan <video>` drafts the whole camera plan: what the viewer must
  SEE on each key word, the energy map, one named sequence or more. No reason for a move means HOLD. The fast camera goes
  on the witness, never on a holy figure. `python tools/qa_cine.py plan <video>` scores the plan (80 or more, no gate);
  `draft` measures the picture. Skill shot-design.

## F. The kits: never draw from nothing, never place by eye

The guide is the file in `docs/research/ULTRA_2026-12/` that starts with the number.

| For | Use | Guide |
|---|---|---|
| Every person | `LampstandStyle` (new videos: `people="2027"`) + `LampRig` + `lampLook` (`src/engine/Lampstand.tsx`) | 04 |
| Anyone who is not a named figure | `castPerson`, `castCrowd` (named: `src/lore/loreCast.tsx`) | 12 |
| A hand that holds or touches | a plan from `src/engine/hands/TwoHands.ts` | 09 |
| Touching a person, working a thing | `TouchScene` | 15b |
| Walking more than two steps | `planRoute`, `routeAt`, `locoRig` | 13b |
| The big story action | `poseById`; one `HeroPlan` a video | 14b |
| Faces in a conversation | `conversation()`, `FaceBeats` | 08 |
| Things that fall, break, roll, pour, float | `bakeAt`, `Fluids`, `floatAt` | 16b |
| Animals | `planQuad`, `QuadAnimal`, `Creatures` | 17b |
| The nine researched places | `heroSet` + `HeroSetShot`. A new place: built from `src/engine/sets/Kit.tsx`, registered in `sets/index.ts` | 18b |
| Everyday objects, true size | `KitProp`, `heldKit`, `scatterRoom` | 19b |
| Outdoor views | `LandscapeShot` | 20b |
| Light on every figure (ON since 2026-12-20) | one `lightPlan` a shot, each figure in `<Lit>`; no `light` / `rim` by hand | 21b |
| Background people | `planCrowd`, `checkCrowd`, `keepVisible` | 22b |
| Camera | `src/engine/camera/CameraStd.ts`; every move says why | 23b |
| Words, verse cards, captions | `src/engine/words/WordsKit.tsx` | 25 |
| The one spectacle | `src/fx/spectacle` | 26 |
| Action sounds | `Foley.ts` into `planSound` (`src/engine/sound`) | 30 |

**The people of 2027 (the owner's yes, 2026-12-25).** Every NEW Christian video draws its people inside
`<LampstandStyle people="2027">`: the grown body (2.8 heads) and grown face, the contact shade, joined shoulders, arms that
hang like a person's, eyes that show where they look, the formed limb and shoe, the full cast with children and women's
hair, age lines from 58. Unnamed people are drawn with `castRig2027`. Finished videos never say the word. The full rule:
skill apostolic-shorts, "The people of 2027"; the sheets he saw: `out/characters/stage1/sheets/`.

**Built but still OFF until the owner says yes or picks** (`LAMPSTAND_PENDING` in `Lampstand.tsx` is the true list):
the longer step and cloth simulation (`cloth`), both waiting for the movement stage · Pro Look shading · the FIRST turned views
(`yaw`) · the swaying stance, any stance on bare legs, `spine` by hand (a HELD `stance` on a robed main person is allowed
shot by shot) · teeth · lashes · the `adult` / `tall` proportions. Also OFF, in RULES_CURRENT: bodies on twos. A change of
LOOK needs a sample sheet and his yes. **Turned views are allowed in new videos since 2026-12-26 (the owner's yes):**
`turned=` on `LampRig`, at 0 to 38, 75 to 100 and 140 to 180 degrees, in a medium or wide shot, for a short time (skill
apostolic-shorts, "Turned views").

## G. Working with the owner

- Fix what a rule already covers without asking. Open every failing check: fix the video or fix the check, never just list
  it. Re-render only the changed frames. A passed check is not the end: look at the picture.
- Decide, do not ask. Ask only for: a yes to the script, the recording, a pick between finished looks, sign-in or money,
  the upload. Samples are waived for videos. Every delivery has a short "Caught and fixed" list.
- Keep camera angles he likes. New, varied people for every example. Work as if for a very large channel.
- Documents for him are online docs, never Word files. Never ask for a key in chat.
- AI backgrounds (Gemini) are NOT used. Do not ask him to turn on billing.
- Never commit sound libraries, keys or personal details. Raw sound files stay in `C:\Users\user\SFX_Library`, never in
  OneDrive or git.
- 1080x1920, 30 fps, Remotion 4. On this PC add `--gl=angle` (cloud: `swangle`). One render at a time. Scenes start from
  spoken phrases (`tl.at("...")`), never typed seconds. Never `Math.random()`, never linear motion for living or physical
  things. Two set pieces never share one height or plane. 400 rig units = 1 m.

# ★ NEW CLAUDE ACCOUNT / ENVIRONMENT (owner, 2026-12-05): owner steps in `docs/NEW_ACCOUNT_SETUP.md`; Claude's part = `/setup-account`
#   (.claude/commands/setup-account.md: access check, tools, FilmCow library, API keys via secure form, proof render, setup script).
#   SAVE TO main (owner, 2026-12-05): the owner works from two Claude accounts on this ONE repo. Every session commits and pushes
#   its finished work to `main` (pull --rebase first) so the other account sees it; if a session started on a `claude/...` branch,
#   merge it into main and push main. Never leave rules, lessons or video code only on a side branch.
#   UNVERIFIED-COMMIT WARNING (owner, 2026-12-07): commits the owner makes from his own GitHub account (e.g. 1be5a9c) are
#   flagged "Unverified" by a Stop hook. LEAVE THEM — never rewrite/re-sign the owner's commits or force-push main for it.
#   Same for the PC render session's unsigned STATUS commits (author "PC render session", 2026-12-08): leave them.

## H. When you are about to do X, read Y

| About to | Read |
|---|---|
| use a 2026-12 tool or kit and want its full rule | `docs/rules/UPGRADES_2026-12.md` |
| look up a channel, an account, an idea list, the 3D standard or this PC's Blender notes | `docs/rules/CHANNELS_AND_STANDARDS.md` |
| check a numbered section (1 to 13): acting, light and skin, audio | `docs/rules/ANIMATION_STANDARDS_V2.md` |
| check the voice block, respellings or period accuracy | `docs/rules/FORMAT_VOICE_STYLE.md` |
| draw a Church Father (list in section 3; ignore its halos) | `docs/rules/STYLE_BIBLE_OLD.md` (mostly superseded) |
| fix something he may have corrected before, or log a correction | `docs/rules/CORRECTIONS_LOG.md` (search it by word) |
| work in Blender, dress a bishop, monk or desert father, or think of AI images | `docs/rules/TOOLKIT_FORMAT_PERIOD_LOOK.md` |
| make a Stickman video | `docs/rules/STICKMAN_MASTER_SPEC.md` |

No skill named the guides below when this file was written. They are in `docs/research/ULTRA_2026-12/`.

| About to | Read |
|---|---|
| film in a house, cave, upper room, shore, synagogue, street, Temple, Golgotha, tomb | `18b_HERO_SETS_BUILD.md` |
| put an object on the ground, in a hand, or fill a room | `19b_PROPS_BUILD.md` |
| draw land, sky, trees, sea or weather | `20b_NATURE_BUILD.md` |
| light a shot or plan the colours | `21b_LIGHT_COLOUR_BUILD.md` |
| add background people | `22b_LIVING_WORLD_R2_BUILD.md` |
| set a camera, a reveal or an over-the-shoulder shot | `23b_CAMERA_R2_BUILD.md` |
| make or change an animatic | `24_ANIMATIC_BUILD.md` |
| put any word on screen | `25_WORDS_BUILD.md` |
| film something huge, or a walk toward the lens | `34_PROOF.md`, section 7 |
| change a skill, the checklist or the router | `33_SKILLS_RULES.md` |
| plan any new video (the 8 rules) | `docs/assessment/2026-12-16_PRO_CHANNEL_AUDIT.md`, section 3 |

## I. Old pointers: where "see CLAUDE.md ..." leads now

| Old words | Now |
|---|---|
| "section 11", "§11", Orthodox visual rules | this file, section 11 (also in `docs/rules/ANIMATION_STANDARDS_V2.md`) |
| "section 7", "§7" (light, skin), "§8" (colour), "§10" (audio), any other § | `docs/rules/ANIMATION_STANDARDS_V2.md` |
| "the Corrections log", "owner, <date>", "hood rules" | `docs/rules/CORRECTIONS_LOG.md` |
| "the end of CLAUDE.md", "MASTER STICKMAN SPEC" | `docs/rules/STICKMAN_MASTER_SPEC.md` |
| "3D STANDARD" (Blender 5.2 LTS), the Jobs routing, "AUTO-QA" | `docs/rules/CHANNELS_AND_STANDARDS.md`; AUTO-QA: `docs/rules/UPGRADES_2026-12.md` |
| "Voice", "Historical accuracy", "Corrections so far" | `docs/rules/FORMAT_VOICE_STYLE.md` |
| "Church Fathers list", "Style Bible" | `docs/rules/STYLE_BIBLE_OLD.md` |
| "BLENDER RENDERING RULES", "Signature look", "Shadow play" | `docs/rules/TOOLKIT_FORMAT_PERIOD_LOOK.md` |
