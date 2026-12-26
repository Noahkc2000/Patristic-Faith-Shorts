> **The December 2026 upgrades: skills, tools and the Ultra kits.** Verbatim from CLAUDE.md lines 9 to 656 as of 2026-12-24.
> Current unless `docs/RULES_CURRENT.md` or a later date says otherwise.
<!-- verbatim text starts on the next line -->
# ★ CONFLICTS RESOLVED (2026-12-09): `docs/RULES_CURRENT.md` lists, topic by topic, which rule WINS where this file still holds
#   older contradicting rules (captions, music, SFX, transitions, endings, proportions, samples, grain, safe zones…). Check it first.
# ★★ DIRECTOR'S EYE + OBJECT TRUTH (owner 2026-12-10, Christian channel, after the moment_v3_1 analysis
#   docs/assessment/2026-12-10_moment_v3_1_REVIEW.md): load `.claude/skills/shot-design/` (coverage per beat: two-shot + OTS both
#   ways for every conversation, inserts, LOW/HIGH angles by meaning, POV; staging in DEPTH never a row; angle+lens table with
#   `frameOn`/`overShoulder`/`camPath`; every move has a reason and lands on its word; CU eyes at y 30–38 % so faces stay out of
#   the caption band; coverage budget; CODE 2026-12-10, all opt-in: TRUE 3/4 heads `turnMode="threeQuarter"`, `<OtsShoulder>`,
#   hanging crucifixion `hang`/`hangStyle`/`hangHeave` + `perizoma`, darkness at noon `src/engine/DarkNoon.tsx`, `feetHidden`
#   on CharacterRig, `ReedPenHeld` + `HerodianLamp` in src/props/Period1st.tsx; QA comp `RigUpgradeTest`) and `.claude/skills/object-truth/` (an OBJECT CARD before building any object: silhouette,
#   parts + load path, real size, material/wear, how held/worn, physics, period traps, tells; fidelity L2+ / focal L3; reed pen
#   not quill, lamp flame at the nozzle, sagging crucified bodies, titulus visible, doors with thickness + pivots). Run
#   `python3 tools/qa_shots.py draft.mp4` on every draft. Copy-paste prompts: shot-design/references/PRO_PROMPTS.md (P1–P10).
# ★★ RETENTION SCRIPT (owner 2026-12-10, both channels: "write scripts … knowing ahead of time what would create very high
#   engagement and long watch time"): load `.claude/skills/retention-script/` for EVERY script — familiar story + hidden detail,
#   last line first, but/therefore chain, one picture per sentence, a refrain the viewer predicts, re-hook at 35–60 %, answer at
#   60–75 %, second turn, payoff = short last line, nothing ending-shaped before it; the script is written AS a shot table; score
#   it before recording with `python3 tools/qa_script.py <script.txt> --answer "…"` (≥ 85, no FAIL; it flags canon's early answer
#   and prayer's false ending). Research: docs/research/SCRIPT_RETENTION_RESEARCH.md. Log a prediction, then learn from the curve.
# ★★★ THE STORY LAYER: ONE BEAT SHEET PER VIDEO (owner 2026-12-22, Christian channel: "create or upgrade a dedicated storytelling
#   skill ... Do NOT overwrite or delete what is already working well; build on top of it and upgrade every weak spot"): load
#   `.claude/skills/christian-storytelling-master/` for EVERY script, rewrite, re-cut and beat map (/engage step 5a2; checklist
#   step A3S; the skill router names it). It binds instant-question, retention-script, swipe-stopper, scholar-script, shot-design,
#   face-acting and sound-design and replaces none of them. WHY (measured 2026-12-22 on the 25 narration files, 484 sentences):
#   the only automatic "and then" check counted those two words and fired on 0 of 25 scripts, while about 9 read as lists of
#   facts or witnesses; about 10 answered their question before the last line and 9 ended on a moral or a recap; about 12 never
#   gave anyone a want or a stake early; 12 % of sentences had 12 words or more; 12 script pages used 9 layouts, none marked the
#   link between beats or planned pauses beat by beat. So the story now has ONE fixed form, `docs/<video>/beats.md`:
#   THE SPINE (question, tension = gap | misread | stakes | turning, answer, who, want, stake, struggle, in_text, ours, holy,
#   ledger, loop) and BEATS of 2 to 8 s (9 to 13 in a 45 s video), four fields each: `[TIME / BEAT]` (link: HOOK on beat 1, then
#   BUT or THEREFORE with its reason, BECAUSE for the one rewind, AND = a fault; plants: STAKE / WANT / CLUE; pays: PROOF / STEP /
#   REVEAL / INSIGHT / MAIN; opens: / holds:; turn: yes) · `[VOICEOVER]` (11 words or fewer a sentence, Scripture's own words to
#   16; adds: = what only the voice gives: WHO WHEN WHERE NUMBER WHY THOUGHT QUOTE MEANING QUESTION UNSEEN; ECHO = it only repeats
#   the picture, free before 7 s and in the last beat, a warning anywhere else) · `[2D VISUAL & CHARACTER ACTING]` (frame0, shot,
#   seen, acting = each face and each pair of hands, contrast, text, holy) · `[SFX & PACING]` (pace: FAST / STEADY / HOLD, sound,
#   silence). THE SIX PILLARS: (1) a reverent hook by 3 s: true, fair, not bait, paid, plain; (2) a BUT or THEREFORE every 8 s at
#   most (12 s fails), never "and then"; (3) a want, a stake and a human struggle taken from the text, known by 8 s, holy
#   figures under the reverence guard, Orthodox in substance and never labelled; (4) voice and picture each give what the other
#   does not; (5) the pace squeezes in conflict and stretches before a reveal (a HOLD and a silence), a payoff every 15 s at most
#   (20 s fails), each opening or holding a question; (6) the answer is the LAST line: 10 words or fewer, said as what IS, never
#   what you SHOULD, no wrap-up, a loop into frame 0. CHECK: `python tools/qa_story.py <video>` (85 or more, no FAIL;
#   `--template <video>`, `--vo --out voiceover/scripts/<video>.txt`, `--say`; self-test `--self-test`, 139 checks). It reads the
#   word timings by itself once the voice is recorded and says where the plan and the recording differ. `tools/script_gate.py`
#   prints a `story` row; the hook audit ends with a `STORY:` line. Worked example: `docs/furnace/beats.md` (88 of 100; its three
#   honest warnings and how each would be written today are at the top of that file). Format and every allowed word:
#   references/BEAT_SHEET.md; stakes, struggles and the twelve-line theology guard: references/STAKES_AND_REVERENCE.md; the
#   diagnosis with numbers and quotes: references/DIAGNOSIS_2026-12-22.md. WHERE THE BRIEF MET OLDER RULES (skill section 8,
#   docs/RULES_CURRENT.md "Added 2026-12-22"): "foley hits" = the real sound of an action that is SEEN, never a deep hit; "rapid
#   pacing" = short sentences and quick cuts, the narrator is never sped up; "an Orthodox perspective" = the substance, never the
#   label; the TURN sits at 60 to 75 % and the answer is the last line. HONEST LIMITS (skill section 9): none of the six pillars
#   is proven on our six measured videos. Our strongest signal is three videos that each closed their question early. The tool
#   reads what the sheet SAYS: whether a link is true and whether a line is fair are judged by eye (eight tests, section 7,
#   done whatever the score: a list of facts with BUT typed before each line can pass). Checklist step A3S is DONE only when
#   the sheet PASSES; a video whose voice was recorded before this rule is not asked for a sheet.
# ★★ VARIATION ENGINE + YOUTUBE RULES (owner 2026-12-14, Christian channel: "avoid repetitive content … variation on the hooks,
#   camera angles, video structure, when certain hooks happen, how long … the initial attention grab" while engagement stays
#   as high or higher): load `.claude/skills/variation-engine/` when planning every video (/engage step 4d) and before every
#   upload. FIXED contracts (swipe-stop, no answer before ~8 s, clarity, honesty, hidden ending, brand voice/captions/look)
#   never vary; 15 SHAPE dimensions rotate (opener, hook length snap/standard/held/double, 13 structures with their answer
#   position, re-hook type + slot, camera grammar, edit rhythm, colour arc, through-line, viewer participation, payoff, loop,
#   narration, series, length): `python3 tools/plan_variation.py --type <t> --suggest --dur <s>` → `--check` (no FAIL) →
#   write to its TIMING MAP (hooks H0–H4) → `--add` to docs/variation_log.md. YouTube policy summary + PRE-UPLOAD CHECKLIST:
#   references/YOUTUBE_RULES.md; comments/shares/saves/rewatches/subs: references/ENGAGEMENT_SIGNALS.md. Analysis of the two
#   best videos: docs/assessment/2026-12-14_WINNERS_ANALYSIS.md; what to build/learn next: docs/research/TOP_TIER_ROADMAP.md.
# ★★ SCHOLAR SCRIPT — ACCURATE, CLEAR, ONE OF A KIND, SPONSOR-GRADE (owner 2026-12-14, Christian channel): load
#   `.claude/skills/scholar-script/` for every script (/engage step 5d). Truth > reverence > clarity > engagement. Research
#   brief → COMMON_TRAPS pass → CLAIM LEDGER `docs/<video>/claims.md` (source tier 1 Scripture … 5 unsourced; confidence
#   certain/strong/debated/tradition/inference/hypothetical; wording as strong as the evidence) checked by
#   `python3 tools/qa_claims.py <script> <ledger> --sources` (= 100, no FAIL; `--sources` = the pinned-comment list) →
#   FACT_ILLUSTRATION (layer labels so tradition never looks like Scripture, numbers with their basis, word cards) →
#   SIGNATURE_VOICE "one of a kind" test → SPONSOR_READY (fit test, "Includes paid promotion" box, never in the hook or the
#   last line). Worked examples: docs/forgive/claims.md, docs/joseph/claims.md.
# ★★ VIDEO PIPELINE MAP + SKILL ROUTER (owner 2026-12-10: "make sure all things within all the skills are being used when
#   needed in all my videos"): `docs/VIDEO_PIPELINE.md` = which skill / command / tool is used at which stage, per channel, with
#   the EVIDENCE each stage leaves. The UserPromptSubmit hook `.claude/hooks/skill_router.py` reads every owner message, finds
#   the channel + stage, and lists the skills to load — load them and say which; never skip a row that applies.
#   `qa_all.py --final` also checks the opener/engagement log rows. Stickman opener log: docs/opener_log_stickman.md.
# ★★ AUTO-QA — CHECK AND FIX ALONG THE WAY, WITHOUT BEING ASKED (owner 2026-12-10, BOTH channels: "can you make it where
#   you check and fix mistakes and make tweaks along the way? make that happen for me"). It runs BY ITSELF (hooks in
#   .claude/settings.json): (1) every Edit/Write of a src/*.ts(x) file → `.claude/hooks/code_check.py` (Math.random, linear
#   easing, unreachable / chicken-wing / folded-in hand targets, forbidden holy faces, mirrored Christ blessing, quills) — fix
#   at once; (2) every foreground `remotion render` or master script → `.claude/hooks/auto_qa.py` runs `tools/qa_all.py`
#   (QUICK for --frames segments: motion + frames + static/crossfade; FULL: + shots, retention, pose, lipsync; FINAL after
#   mastering: + audio + loudness) and hands back a TO-FIX list; background renders use `bash tools/render_qa.sh <Comp>
#   <out.mp4> [args]` so the check rides along. MY JOB: after each scene, look at its full-size key stills (frame-critic,
#   object-truth, animation-physics 06_CHECKLIST); fix every FAIL and every real WARN right away, re-render only the changed
#   frames, re-check; `python3 tools/qa_all.py final.mp4 --final --scenes <scenes.tsx>` before delivery. Never ask the owner
#   about a fix that follows an existing rule. With every delivery give him a short "Caught and fixed" list (what, where, how).
# ★★ MOTION LAB (owner 2026-12-10, BOTH channels: "enhance the physics, physical movements and proportions"): load
#   `.claude/skills/motion-lab/` for every key action, anything hanging/trailing, fast moves, and every draft. (1) ACT IT OUT:
#   the owner films himself on a phone → `python3 tools/ref_motion.py clip.mp4 --name <beat> --sheet …` (MediaPipe) →
#   `refAt()` in src/engine/RefMotion.ts drives the rig with real timing/arcs (ikLimited + reverence guard still win);
#   (2) SIMULATED secondary motion: `chainAt` (src/engine/VerletChain.ts) + `<HangingCenser>`/`<HangingLamp>`/
#   `<PrayerRopeHang>`/`<VerletRope>` (src/engine/MotionLab.tsx) — never a sine wobble on something hanging from a moving
#   hand; (3) `<SubframeBlur>` only on fast moves; (4) `python3 tools/qa_motion.py draft.mp4 --plot …` on EVERY draft
#   (camera pops, un-eased moves, jitter, one-frame snaps, frozen subjects, all-stops). Commands `/act-it-out`,
#   `/physics-audit`. QA comp `MotionLabTest`. All opt-in; old videos render unchanged.
# ★★ SCENE DETAIL — "CLEAN, ACCURATE, WITH SOME TEXTURE" (owner 2026-12-10, both channels): load `.claude/skills/scene-detail/SKILL.md`
#   before building/fixing ANY set, landscape, sky, tree, tomb or city: research the place + hour first, silhouette → big–medium–small,
#   mountains never pyramids (`MountainRange`), trees per place (olive/cypress/palm/fig/almond), skies with cloud form, fill empty
#   space only with what belongs, nothing blocks the action, one rope lashing per wrist on ALL crosses (Christ too — owner 2026-12-10).
# ★★ PRO CHANNEL UPGRADE (owner 2026-12-16, Christian channel: "a professional feel where people think I have over a couple
#   hundred thousand subscribers"): audit + roadmap `docs/assessment/2026-12-16_PRO_CHANNEL_AUDIT.md` (§3 = 8 rules for every
#   new video: no rows, every arm has a job, colour script per section, fill the bottom third, ≤ 2 text items + caption, one
#   spectacle beat, ≥ 3 non-literal pictures, key-light side + cast shadow). Six new opt-in kits + skills — load the matching
#   one when planning/building: `.claude/skills/creative-visuals/` (src/creative/, `CreativeKitTest`), `.claude/skills/pro-vfx/`
#   (src/fx/pro/, `ProVfxTest`), `.claude/skills/face-acting/` (src/engine/FacePerformance.tsx `performance=`, `FaceActingSheet`),
#   `animation-physics/references/08_MOTION_LIBRARY.md` (src/engine/MotionLibrary.ts + BodyActions.tsx `BodyActor`,
#   `MotionLibrarySheet`, `npx tsx tools/qa_motion_library.ts`), `.claude/skills/pro-look/` (src/engine/ProLook.tsx `<ProLook>`,
#   `ProLookCompare`), `.claude/skills/channel-growth/` (series, packaging, sound: src/engine/SoundKit.tsx, tools/make_sting.py,
#   music_carve.py, make_srt.py, qa_package.py). Owner summaries: docs/research/{CREATIVE_VISUALS,PRO_VFX,FACE_ACTING,
#   BODY_MOTION,PRO_LOOK,CHANNEL_GROWTH}.md. Defaults unchanged (old videos re-render pixel-identical; checked 2026-12-16).
# ★★ RETENTION MAX — THE 0–7 s STANDARD (owner 2026-12-16, Christian channel: "stayed to watch" as close to 80 % as truly
#   achievable; no source can promise it — floor 70 %, strong 75–80 %, 85 % rare). Our winner (Joseph 70.3 %) and losers
#   (Forgive 50 / 59.1 %) had the SAME first-second picture numbers; they differed in MEANING. So every Christian video meets
#   five meaning rules first: frame-0 subject = line-1 subject · a figure Christians already know, named by 1.5 s · the first
#   cut keeps that subject · a concrete, checkable hook inside a known story · the first PROOF on screen by ≤ 7 s (ledger,
#   verse card, crossed-out date — never set-up). Picture rules become floors (words on screen by 0.5 s, headline OR captions;
#   luma ≥ 55 / range ≥ 120; eye contact optional). Fill `docs/<video>/hook_plan.json` and score it on the SCRIPT and every
#   DRAFT: `python3 tools/hook_scorecard.py` (≥ 85; qa_all runs it via qa_first2s/qa_retention `--plan`). Playbook (second by
#   second, promise → paid, 7 s → end, Christian audience): `.claude/skills/swipe-stopper/references/PLAYBOOK_0_7S.md`;
#   SCORECARD.md; TESTING_PLAN.md (one change per video, log hook score + prediction in docs/opener_log.md); evidence
#   `docs/research/RETENTION_MAX_RESEARCH.md`. The [3-SECOND HOOK AUDIT] now covers 0–7 s (HOOK_MASTER_SKILL.md, end).
# ★★★ PRIORITY ONE: THE OPENING GATE (owner 2026-12-21, Christian channel: "aim for or exceed the goal of each intro being
#   engaging ... if it isn't very engaging it's because you haven't made it priority or a prioritized skill for each video").
#   The Goliath re-cut passed every hook check (score 100, gap gate, device) and was still weak to the eye. So, EVERY video:
#   (1) seconds 0 to 2.5 are built FIRST, before any other scene, and get the most design time; (2) THREE versions of the
#   first-second EVENT are drawn and compared, the first idea is built only if it wins; (3) `python tools/qa_opening.py
#   <video.mp4> --name <video>` must print OPENING GATE: PASS: it checks the event against the pixels (ONE thing at least 12 %
#   of the frame width that TRAVELS 15 % of the width or more by 1 s, or a FACE that changes because of something; whole in
#   frame; its resting place clear of YouTube's cover zones) and needs a by-eye verdict written after looking at the strip it
#   makes (`docs/<video>/hook_verdict.json`, empty file from `--template`): what happens, what moves, the face change, what is
#   unfinished at 1 s, what still moves from 1 to 2 s, the weakest thing left, and ONE word. Only VERY ENGAGING passes; GOOD
#   fails on purpose; a changed opening makes the verdict stale; (4) a video is NEVER delivered below that bar: redo the first
#   second without asking, and never tell the owner "it meets the rules" about an opening you would not call very engaging;
#   (5) the delivery message LEADS with the opening verdict and its weakest point. Not an event, ever: a zoom, a label, a
#   glint, a thing hanging still, a person standing. `qa_all.py` runs the gate (row "opening gate"); checklist step D0; the
#   skill router names it in every stage. Guide + the weak-versus-strong table: `.claude/skills/swipe-stopper/references/
#   OPENING_GATE.md`. Self-test `python tools/qa_opening.py --self-test` (19 checks). Worked example: `GoliathHookV4.tsx` H1.
#   HONEST LIMIT: this is a craft bar, not a proven law. On our six measured videos the SIZE of first-second movement did not
#   go with "stayed to watch" (Joseph 70.3 % was nearly still; Forgive 59.1 % moved the most). The gap and the meaning rules
#   are what the evidence supports; the gate makes sure the opening is seen, alive and judged hard. Log a prediction, then learn.
# ★★ THE SIX PROOFS: EVERY NEW CHRISTIAN VIDEO (owner 2026-12-21: "add the prompt ... into my christian channel skills and dont
#   make it for a specific video"; "what is missing that maybe a large channel would have over me?"). The two newest videos were
#   measured and three research passes run: of fifteen craft practices that studios name we already had fourteen in WRITING; they
#   were skipped because nothing MEASURED them, and the checks looked for WRONG things (an elbow in a body) and passed DULL ones
#   (hands that do nothing). So a draft now shows six things with a number or a picture, in one block for the delivery message:
#   `python tools/qa_six.py <mp4> --name <video> --comp <Comp>`: (1) THE OPENING IS AN EVENT (the opening gate's verdict + the
#   world-motion number from `tools/qa_event.py`, which is LOGGED, not a gate); (2) HANDS HAVE A JOB (`tools/qa_acting.py`: idle
#   hands over 40 % of screen time, or clasped at the waist in more than ONE shot, is a WARN; Cana v5 measured 62 % and 4);
#   (3) NOT A SCHOOL PHOTO (a third of the shots at most are one person, centred, front-on, level); (4) THE COLOUR CHANGES (the
#   colour script + `qa_hue.py --strict`: 3+ looks, no family over 60 %); (5) FEW WORDS AT ONCE (caption + 2 texts: `qa_text_size.py`);
#   (6) THE PEOPLE BELONG IN THE PLACE (every figure in the light plan, a floor shadow, a face that changes with the story).
#   Plan them at SCRIPT time: a "hands" and a "face" column in the shot table, the colour script, and A WANT AND A STAKE in one
#   line each (who wants what, what is lost if they fail, known by about 8 s: retention-script, checklist step A4W), plus ONE
#   hold-then-snap (a held beat that ends in a fast move; "something changes every 1.5 to 3 s" never meant a slow drift on
#   every shot). A proof not met is fixed or NAMED with its reason, never silent. The two new checks are WARN rows inside
#   `qa_all.py` ("event size", "acting share"); checklist steps A4W and E3S; owner's-eye checklist section 14; the prompt to
#   paste: docs/PROMPT_LIBRARY.md 5b. Standard: `.claude/skills/apostolic-shorts/references/SIX_PROOFS.md`. Self-tests:
#   `python tools/qa_event.py --self-test` (5), `python tools/qa_acting.py --self-test` (4).
#   HONEST LIMITS (docs/research/2026-12-21_GREAT_STORY_ANIMATION.md): none of the six is proven on our channel to raise "stayed
#   to watch". On our six measured videos neither a bigger first-second movement nor a question on screen from frame 0 went
#   with more viewers staying (Joseph 70.3 %: a close face whose eyes open; Forgive 59.1 %: the most movement and a yes/no
#   question). Each video's opening is now recorded beside its number (`opening` in docs/<video>/stats.json, shown in
#   docs/WHAT_HOLDS_OUR_VIEWERS.md section 1b; `qa_event.py --stats` writes it). YouTube does not publish how many seconds
#   "stayed to watch" covers, and its Shorts lead has said posting hour and frequency are NOT levers: never hold a video back
#   for an hour, and never quote "1 second" or "3 seconds" as a fact. STOP polishing finished videos: one change per upload.
# ★★ REAL HANDS: NO MORE WOODEN PUPPET HANDS (owner 2026-12-21, Christian channel: "fix all looks and realism of hands ... they
#   look like wooden puppet hands ... a recurring skill that we really need to work on and perfect", then "make this a skill and
#   new implementation for all people no more unrealistic hands"). Load `.claude/skills/real-hands/` whenever a hand is on screen
#   at 40 px or more. The true hand model was correct in shape but still read as carved: a black line across the wrist, black
#   lines between the fingers, one flat fill, fat fingers. The FLESH look fixes that (on a bare arm the hand and forearm are one
#   piece of skin, the lines between fingers are dark skin tone, each finger bone and the palm has a shadow side, knuckle
#   dimples and joint creases, a thinner outline, slimmer fingers) and it is ON for every figure drawn through
#   `<LampstandStyle>` (`LAMPSTAND_FLESH` in src/engine/Lampstand.tsx). A video with its own style object adds
#   `handLook: 'flesh', handStock: 1.16`; a video finished before this date is pinned with `<LampstandStyle hands="classic">`
#   (Cana, Daniel, the furnace, the Forgive proof clip) and renders as it was. Close-up hands drawn by hand use the same model:
#   `drawTrueHand(pose, {..., flesh: {down, wrist}})` (worked example: the brook hands in src/goliath/v3/BrookV3.tsx). Rules:
#   an arm NEVER shows through the thing it holds (draw body, arms, the thing, then the thumbs over its edge); something held
#   up to be seen is held by its sides or from behind; a resting hand is curled, never flat; the two hands never match; a limp
#   arm hangs straight down whatever the body does. On EVERY draft: full-size crops of every hand over 40 px (skill section 5).
#   The code check warns when a new video sets the true hands without the flesh look. Sheets: comps `FleshHandTest`,
#   `FleshHandTest2`, `FleshLimbTest`. ARMS AND LEGS TOO (owner, same day: "what ever you do never make body parts look mechanical
#   or like they are dummy or puppet legs and arms"; "make the same enhancements ... as you did with the arms"): a STANDING RULE
#   for every body part of every person. Never a ball or outlined circle at a joint (a joint is a bend in ONE limb), never a
#   limb of one width (calves and forearms swell and taper), never bars across a limb at even spacing, never a black line
#   where two parts of one body meet (wrist, ankle), never a dark oval for a foot, never a limb that ends in a cut or is not
#   drawn, never a body that falls as one stiff board. The flesh look now also draws bare LEGS as one SIMPLE leg that narrows
#   gently, with a soft shadow side and the same plain rounded shoe everyone wears, plus one strap (Person.tsx, the `short`
#   branch). KEEP IT SIMPLE AND THE SAME FAMILY ON EVERYONE (owner: "simple legs without too much attention to detail on calves
#   ... consistent with all people and to look natural"; "not exact same shoes but similar"): no added anatomy the rest of the
#   figure does not have. Skill real-hands section 6 has the table and the BODY WALK
#   (head to both feet, every shot with a body in an unusual position). HONEST LIMITS: the arm has a shadow side but still no
#   elbow or muscle form; the kneeling rig's thighs are plain blocks; robed figures' feet are still dark ovals.
# ★★ THE FIRST 2 SECONDS: GAP + EVENT + DEVICE (owner 2026-12-21, Christian channel: "early retention is the top priority";
#   Goliath v3 scored 100 on the hook scorecard and held about 60 %, average viewed about 105 % = a HOOK problem: frame 0 was a
#   LABEL over a man standing still). Every opening now also has (1) THE GAP: by 2.0 s a question is on screen (7 words or
#   fewer, from frame 0) or a gap word has been heard; `tools/hook_scorecard.py` gate G1 caps the score at 80 without it (plan
#   fields `question`, `gap_word`, `device`); (2) THE EVENT: by 1 s something is HAPPENING in the world and is not finished (a
#   thing in flight that stops, a hand entering, a face changing, the light of the place changing); a zoom, a label or a
#   glint is not an event; (3) THE DEVICE: one of 18 first-2-second devices, rotated like the opener family (`python
#   tools/pick_opener.py --type <t> --devices --family <f> [--holy]`; the Frame-0 cell of docs/opener_log.md starts with
#   `device <id> ·`; a plan with no device is `label-on-a-pose`); (4) the ten-question FRAME-0 CHECKLIST; (5) IN FRAME (owner
#   2026-12-21): the main subject, anything hitting it and anything meant to be seen are WHOLE inside the frame, clear of
#   poles, text and YouTube's cover zones, and easy to see in every shot. All of it: `.claude/skills/swipe-stopper/references/
#   FIRST_2_DEVICES.md`. The hook lab's five candidates come from four or more families and name their devices; with only two
#   numbers and no curve run `python tools/diagnose_retention.py --stayed <%> --dur <s> --avg-viewed <%>`. Worked example: the
#   Goliath re-cut `src/goliath/v3/GoliathHookV4.tsx` (comp `GoliathVideoV4`; `docs/goliath/hook_lab.md`).
# ★★ PRO ANIMATION UPGRADE (owner 2026-12-18, Christian channel: "move as smoothly, realistically as people in real life, in movies",
#   engaging camera work, "do we have all info … to accurately depict a video from the bible?"): `/pro-animation` =
#   docs/research/2026-12-18_UPGRADE/MASTER_PROMPT.md; map 00_MASTER_GUIDE.md; reports 01 body · 02 face · 03 physics · 04 camera ·
#   05 Bible accuracy. All opt-in (defaults pixel-identical, checked): `life={{poseBlend:'inertial'}}` (fixes the pose-blend pop),
#   src/engine/motion (gesturePlan, planWalk/walkAt, Balance, PoseGraph, crowdAt, reachCheck), src/engine/face (makeFaceLife,
#   26-emotion EmotionSpace, refineCues, backchannelCues), src/engine/secondary (makeWind, robeHem, footLock, heldProp, ContactSolver,
#   impactSpec), src/engine/camera (Lens, operate, shot/otsShot/HOLY, Moves, shake3) + `npx tsx tools/qa_continuity.ts shots.json`;
#   era first: src/lore/05–09 + eraPresets.ts + object-truth BIBLE_SCENE_ACCURACY_CHECKLIST.md. QA comps MotionUpgradeTest,
#   FaceUpgradeTest, SecondaryPhysicsTest, CameraUpgradeTest.
# ★★ MASTERY UPGRADE — "STEP INTO THE VIDEO" (owner 2026-12-18, Christian channel: viewers should "feel they stepped into my
#   video … immersed … by the neat realism of my animations in my signature look"; hands "too big … awkward"; "move how people
#   move"; faces; sound; camerawork "exceptionally above others"). Load `.claude/skills/channel-vision/` FIRST for every scene
#   (the vision + the IMMERSION PASS), then its six layers, all opt-in (defaults pixel-identical, checked): HANDS
#   animation-physics 09_HANDS_MASTERY.md (`handModel:'true'`, `handSize: 1.15` full-body / 1.0 close, `trueHand`) · ARMS +
#   MANNERISMS skill body-language (`arms:'real'`, Mannerisms.ts, Gesture `fluid`, BodyTiming.ts; CMU-mocap numbers) · FACES
#   face-acting FACE_ANATOMY_FACS.md + EYES_AND_SPEECH.md (AUFace.ts, continuous mouth, brow flash on stress) · PLACES skill
#   living-world (`planDensity()` — it can say QUIET; src/engine/world 2D + World3D adapter; PremiumWater) · SOUND skill
#   sound-design (`planSound()`, SoundScene, tools/qa_phone_mix.py; library index tools/sfx_index.py + sfx_find.py, raw files in
#   C:\Users\user\SFX_Library, never in OneDrive/git) · CAMERA shot-design CAMERA_DOCTRINE + CAMERA_LANGUAGE_CARD (a card per
#   video, CameraLanguage.ts checkCameraPlan, Rigs.ts jib/crane/wipe/rack/scale, tools/plan_camera.ts, tools/qa_eyetrace.py).
#   Research + sources: docs/research/MASTERY_2026-12/00–06. QA comps HandMasteryTest, ArmRealismTest, MannerismTest,
#   FaceMasterySheet, LivingWorldTest, SoundPlannerTest, CinematographyTest. Worked example: David vs Goliath v3.
# ★★ ONE SWITCH + OWNER'S EYE (Ultra Upgrade T03–T04, 2026-12-18, Christian channel): every NEW video draws its people through
#   `src/engine/Lampstand.tsx` — `<LampstandStyle close?>` + `<LampRig>` + `lampLook(look)` (+ `lampMannerisms`) — which turns
#   on all 14 approved rig switches in one place (list `LAMPSTAND_APPROVED`; waiting for the owner's yes `LAMPSTAND_PENDING`).
#   WHY: `roundShoulders` is a Person PROP; Christmas, Santa and Goliath wrote it on the LOOK, so it was silently off.
#   code_check warns when a new video folder skips the switch. QA comp `LampstandSwitchTest`. And on EVERY draft, after the
#   automatic checks pass, run `.claude/skills/frame-critic/references/OWNER_EYE_CHECKLIST.md` (every correction the owner has
#   ever given, most-repeated first). Baseline, benchmark and task status: docs/research/ULTRA_2026-12/ (PROGRESS.md first).
#   RIG AUDIT + GOLDEN FRAMES (Ultra T09/T32, 2026-12-18): on every Christian draft run the audit of the SOLVED rig —
#   `GL=angle node tools/probe_scene.mjs <Comp> --every 3` → `node tools/qa_rig.mjs out/qa/<Comp>_probe.json --evidence 8` (or
#   `qa_all.py … --comp <Comp>`): elbows inside the torso, chicken wings, crossed forearms, a prop / person / caption over a
#   face, hand-on-hip free arms, rows, twin poses, each with a boxed picture; fix every FAIL. After ANY edit to Person.tsx or
#   another shared rig/engine file: `GL=angle node tools/qa_golden.mjs` must print PASS (58 stills of finished videos).
#   Guide: frame-critic references/RIG_AUDIT.md. Known bad named poses it found: `staff` and `spear` fold the elbow inward.
#   NATURAL ARMS (Ultra T09, 2026-12-18): `armSolve="natural"` (Person prop, ON in LampRig) keeps elbows at the sides for
#   NAMED poses too, lets the free hand hang, stops a hand at the face edge, and never pops. QA comp `ArmSolverTest` (pages
#   0–2); pops: probe `--every 1` + `qa_rig.mjs --jumps`. Report: docs/research/ULTRA_2026-12/05_RIG_AUDIT.md §6.
#   BODIES THAT BEND (Ultra T06 part 1, 2026-12-18, opt-in, waiting for the owner's yes): `<LampRig stance="idle">` or
#   `stance={[{at, side}]}` / `spine={contrapposto(k, side)}` (src/engine/motion/Spine.ts, src/characters/SpineWarp.tsx):
#   weight on one leg, side bend, chest turn; holy figures capped. QA comp `SpineBendTest`. Limits: 06b_BODY_BEND_BUILD.md.
#   TRUE TURNAROUND (Ultra T05 part 1, 2026-12-18, stays OFF; since 2026-12-26 new videos use `turned=`, RULES_CURRENT "Added 2026-12-26 (stage 7)"): `yaw` (degrees; 0 front, 90 profile,
#   180 back, every angle between, no swap frame) + `bodyYaw` on LampRig/Person (src/characters/Turnaround.ts); acted turns
#   from `turnAt()` (src/engine/motion/Turn.ts: eyes, head, then body). QA comp `TurnaroundTest`. No walking near 90° yet;
#   limits: docs/research/ULTRA_2026-12/07b_TURNAROUND_BUILD.md §4.
#   FACES IN A CONVERSATION + STORY BEATS (Ultra T11, 2026-12-19, opt-in): every scene where two people talk or one face
#   carries a turning point uses `conversation(parties, turns, {until})` (src/engine/face/Conversation.ts → `<LampRig fl={C.id}>`:
#   speaker looks away at phrase starts, listener watches, nods and blinks in the pauses, mouths move on OWN words only) and
#   the 14 beats in src/engine/face/FaceBeats.ts (`beats: [['griefHeldBack', T.word + 0.1]]`; a REACTION lands ~0.2 s after
#   the END of the word that causes it; holy figures pass `holy`). Check: `npx tsx src/engine/face/qa_face.ts` (69 checks).
#   QA comp `FaceConversationTest`. `face.age` + `face.teeth` wait for the owner's yes. Guide: face-acting
#   references/STORY_BEATS_AND_CONVERSATION.md; build notes docs/research/ULTRA_2026-12/08_FACES_ROUND2.md.
#   A FULL CAST (Ultra T08, 2026-12-19, opt-in; the new hair, lashes and child bodies wait for the owner's yes): every person who
#   is NOT a named figure is cast with `castPerson({era, sex, age, cls, role, seed})` / `castCrowd(n, mix, seed, {avoid})` →
#   `<LampRig {...castRig(p)}>` (src/characters/Casting.ts): period dress by era, people, class and role, a face no one else has,
#   and a casting card (`p.card`) with A/B/C confidence. Children: `<LampRig age={8}>` + `childFace(look, age)`. Women and girls:
#   `hairStyle: 'womanLong' | 'braid' | 'bun'`. Named figures still come from src/lore/loreCast.tsx and follow their design sheet
#   (comp `DesignBible`, prop `who`: christ, theotokos, peter, paul, john, baptist, monk). Check: `npx tsx tools/qa_cast.ts`
#   (35 checks). Proof sheets: comp `CastSheet` (pages 0–6). Guide + what is still missing: docs/research/ULTRA_2026-12/12_FULL_CAST.md.
#   PROPORTIONS + ADULT FACE (Ultra T07, 2026-12-19, opt-in, waiting for the owner's PICK): the storybook figure is 2.44 heads
#   tall (reads young). `<LampstandStyle proportion="grown" | "adult" | "tall">` (2.8 / 3.2 / 3.7 heads, same standing height)
#   and `adultFace(look, {soft})` (smaller eyes, no blush, longer face, drawn nose, jaw shade) from src/characters/Proportions.ts.
#   Use NEITHER until the owner has picked from the sheet `ProportionTest`. Guide: docs/research/ULTRA_2026-12/11_PROPORTIONS_ADULT_FACE.md.
#   CLOTH THAT BEHAVES (Ultra T12, 2026-12-19, opt-in, waiting for the owner's yes): `<LampRig cloth>` (true | 'linen' |
#   'wool' | 'heavyWool' | 'sackcloth' | {wet, track, t0}) simulates the robe's skirt, the beard, the forward lock, mantle ends,
#   the veil's back edge and wide sleeves in the body's own frame (src/engine/secondary/Garments.ts; the drawn robe follows in
#   bands, src/characters/ClothWarp.tsx). The cloth reads HISTORY: travel as `motion={(t) => [x, y]}`, head moves from the face
#   plan, a turn as `cloth={{track: (t) => ({yaw})}}`; one `makeWind` per shot, `gustOnly(wind, from, to)` for a gust on a word.
#   Check: `npx tsx tools/qa_cloth.ts` (28 checks). QA comp `ClothTest`. Guide + limits: docs/research/ULTRA_2026-12/10_CLOTH_HAIR.md.
#   HANDS THAT HOLD (Ultra T10, 2026-12-19): every hand that holds, touches or meets something is placed with a PLAN from
#   `src/engine/hands/TwoHands.ts` (`shaftHold`, `prayerHands`, `claspedHands`, `foldedHands`, `handOnChest`, `jarHold`,
#   `scrollOpen`, `breadHands`, `cradle`, `handshake`, `leadByWrist`, `handOnShoulder`, `oneHand`; grips by object from
#   `Grips.ts` `gripFor`) → `<LampRig {...rigProps(plan)} hold={…}>`; say what the hand does (`aim` shaft direction,
#   `palm` [direction, toward camera], `point` finger direction), never guess `roll`/`flex`. Read `plan.notes`. The hand's
#   view follows the FOREARM (level forearm for an upright staff / a bowl, rising forearms for prayer); each hand reaches
#   only to the body's centre line. On every draft: `GL=angle node tools/qa_fingers.mjs <name> --every 45 <Comp>` (the
#   FINGER COUNTER: covered hands, mittens, a hand off its object; also inside `qa_all.py --comp`). `handDetail: 'auto'`
#   is ON in the switch (pass `viewZoom` = camera zoom). QA comp `HandJobsTest`. Guide: 09_HANDS_ROUND2.md §6–7.
#   WALKS THAT ARE PLANNED (Ultra T13, 2026-12-19, opt-in; the longer step waits for the owner's PICK): anyone who walks more than
#   two steps is given a JOURNEY, not a slide: `planRoute({t0, x0, legs: [{to, style, pause, backward, load, holy}], ground})` →
#   `routeAt(route, t)` → `<LampRig {...locoRig(f, {scale, groundY, front: true})}>` (src/engine/motion/Locomotion.ts). The
#   footprints are laid first, so planted feet never slide: a weight shift before the first step, short first and last steps,
#   a stop, a turn on the spot (1.7 s, four small steps, head first), backing away, `stairs` / `slope` / `roughGround`, moods and
#   ages (`MOOD_GAITS`: joyful, proud, angry, fearful, sad, humble, hurried, child4, child8, aged, withCane), loads (head jar, beam,
#   bucket, basket…), `followRoute` (leading someone; a child at the adult's speed with quicker steps), `crowdFlow` (a street).
#   Holy figures pass `holy` (upright; never angry / fearful / proud). A calm walk is 16–19 frames a step (the old "24-frame walk"
#   = 12 frames a step is a HURRIED walk). Lie down / get up / mount / dismount + real sit, kneel and lie times by age:
#   src/engine/motion/Transitions.tsx (`floorPlan`, `FloorActor`, `DonkeyRide`). On every draft with a walker: probe `--every 1`
#   over the walk, then `npx tsx tools/qa_walk.ts out/qa/<Comp>_probe.json` (foot slide in the finished PICTURE; also in
#   `qa_all.py --comp`); engine self-test `npx tsx tools/qa_locomotion.ts` (48 checks). QA comp `LocomotionTest` (pages 0–11).
#   Guide + limits: docs/research/ULTRA_2026-12/13b_LOCOMOTION_BUILD.md. Side and three-quarter walking: `turned: true` (stage 7, 2026-12-26).
#   HANDS THAT STAY ON THINGS (Ultra T15, 2026-12-19, opt-in): when a person touches a person or works a thing, the THING is
#   placed first and the hand is solved onto it: `<TouchScene touch={giveCup} t x groundY k looks holy>` (src/engine/contact/
#   TouchStage.tsx) with one of 16 interactions from src/engine/contact/Touch.ts (giveCup, giveJar, embrace, leadBlind, liftUp,
#   support, carryTwo, pushBlock, pullRope, pour, eatDrink, write, openDoor, rollStone, haulNet, row; each has approach,
#   contact, load transfer, release, with real timings). The feet move, the hips bend or the body leans when reach runs
#   out; arms never stretch. Each hand stays on its own side of the body; two people stand 380-440 units apart; a held
#   contact uses a face-only expression. Checks: `npx tsx tools/qa_contact.ts` (maths), then on the draft probe `--every 1`
#   to a file named `..._probe.json` and `npx tsx tools/qa_contact.ts <that file>` (gap and slip in the finished PICTURE).
#   QA comp `TouchTest` (pages 0-5). Guide + limits: docs/research/ULTRA_2026-12/15b_CONTACT_BUILD.md.
#   STORY POSES + ONE HERO MOMENT PER VIDEO (Ultra T14, 2026-12-19, opt-in): the big story actions come from the shelf, not
#   from scratch: `poseById('welcomeArms')` (38 poses, 27 with a holy version: src/engine/acting/StoryPoses.ts) drawn with
#   `<StoryScene pose t x groundY k look holy? hold>` (StoryStage.tsx) or fed to `BodyActor poseAdd` with `storyAt()`; the
#   extreme lands `poseHit(pose)` seconds after the start, so start it that long before the word. A pose marked `quiet`
#   (looking back, tearing a garment, hand over the mouth, eyes lifted, head bowed) is framed MCU or closer, never wide.
#   Every video picks ONE hero moment and plans it at SCRIPT time (it needs 2.5-5 s): write a `HeroPlan` and pass
#   `checkHero` (src/engine/acting/HeroMoment.ts: set-up 30-40 %, action, settle, a held result of 24+ frames; eyes lead the
#   head; a second person 6+ frames later and a different way; the camera ARRIVES 2-4 frames before the extreme and holds
#   20; the action's sound never early; `heroCamera`, `heroSound`). Checks: `npx tsx tools/qa_poses.ts` (+ `--hero`),
#   `python tools/qa_silhouette.py --render` (black shapes; add `--holy`). QA comps `StoryPoseSheet`, `HeroMomentTest`
#   (the wise men kneel, before/after). Guide + limits: docs/research/ULTRA_2026-12/14b_ACTING_BUILD.md.
#   PHYSICS THAT OBEYS THE WORLD (Ultra T16, 2026-12-19, opt-in): solid things that HIT each other are no longer moved by
#   hand-written curves. They are BAKED: a real physics engine runs once (`npx tsx tools/bake_physics.ts --all`), the result
#   is saved in src/engine/physics/baked/*.json and the video only plays it back (`bakeAt(bake, id, t)`, `bakeEvents`,
#   `bakeShake`, src/engine/physics/Bake.ts; scenes in scenes.ts: `jarDrop`, `tableFlip`, `stoneRoll`; breaking in Fracture.ts:
#   whole on one frame, broken on the next, cracks are never animated). Liquids are a formula (Fluids.tsx: `pourStream` falls
#   from where the lip WAS, narrows, lands a quarter second late; `BasinWater`). A net over the side: Net.ts + the touch
#   `haulOverSide`. A boat: `floatAt({t, boat, wind, seed, loads})` (Float.ts) with the SAME wind as its <PremiumWater>, given
#   to `<GalileeBoat motion>` (a small boat is quick: 1.1 s heave; a weight tips it, it swings once past and settles). The
#   THING moves first and the hands are solved onto it (PhysTouch.ts: `flipTable`, `rollStoneBaked`, `haulOverSide`, drawn
#   with `<TouchScene renderThings>`). Change a scene, bake again. Checks: `npx tsx tools/qa_physics.ts` (58 checks: fall
#   speed, pieces, energy, rolling without slipping, water level, net length, boat lean) and `bake_physics.ts --check`.
#   Fire, smoke, dust, sand and rain keep their existing recipes (which one for what: guide section 6). QA comp
#   `PhysicsTest` (pages 0-5). Guide + limits: docs/research/ULTRA_2026-12/16b_PHYSICS_BUILD.md.
#   ANIMALS THAT MOVE LIKE ANIMALS (Ultra T17, 2026-12-19, opt-in): every animal in a NEW scene comes from src/engine/animals,
#   never a sliding drawing. Four-legged (donkey, horse, ox, sheep, goat, camel, lion, dog; `sized`, `young`): the hoof
#   prints are laid first, `planQuad({spec: QUADS.donkey, t0, x0, legs: [{to, gait?, pause?}]})` -> `quadAt(route, t)` ->
#   `<QuadAnimal frame view={{x, groundY, k, yaw}} life tack />` (Quad.ts, QuadRig.tsx; each kind has its own real foot
#   order: a walk is four beats, hind foot first; a camel paces and never trots). Standing life: `idleAt` (ears, tail, graze,
#   cud, rested hind leg, bray). With people (AnimalLife.ts, AnimalTack.tsx): `leadQuad(personRoute, spec)` + `ropePath`
#   (led from the person's own planned walk), `<QuadRider>` (hips on the seat anchor, body 3 frames late), `yokePair` +
#   `<OxYoke>` (beam on the NECKS, the pair out of step), a flock behind its shepherd, `camelCouch` (kneel: front knees
#   first; rise: hind legs first, the rider leans back). Birds, fish, snakes (Creatures.ts, CreatureArt.tsx): `birdHop`
#   (perch to perch), `birdWalk` (doves WALK with a head-bob, never hop), `soarAt` (big birds circle on still wings),
#   `schoolAt` / `heapAt` (a school from above, the catch), `planCrawl` / `sidewindAt` / `threatAt` (a strike is never
#   shown). Period: no stirrups, no nailed shoes, no horse collar, a cloth not a saddle on a donkey, the shepherd in FRONT,
#   one hump, small horses, a white dove only for the Holy Spirit. Use the same `k` as the people so sizes are true.
#   Check: `npx tsx tools/qa_animals.ts` (482 checks). QA comps `AnimalSheet` (pages 0-7), `AnimalWalkTest`. Guide +
#   limits (no front view, riders need long robes, simple tack): docs/research/ULTRA_2026-12/17b_ANIMALS_BUILD.md.
#   NINE PLACES READY TO FILM IN (Ultra T18, 2026-12-19, opt-in): a NEW scene in one of these places starts from its hero
#   set, never from an empty file: `heroSet('nazarethHouse' | 'bethlehemCave' | 'upperRoom' | 'galileeShore' | 'synagogue' |
#   'cityStreet' | 'templeCourts' | 'golgotha' | 'gardenTomb')` -> `<HeroSetShot def angle hour t t0 characters />`
#   (src/engine/sets). Each place has FIVE saved angles of different sizes and heights (each with its reason, a gentle
#   move and the spot where the main person stands), the hours it can be filmed at, named floor spots, and an accuracy
#   card (`npx tsx tools/qa_sets.ts --card <id>`: facts A/B/C, traps, choices). Rules: anything a person stands BEHIND goes
#   in the set's `Front` piece; the frame is narrow, so keep the main person within about 14 degrees of the middle of the
#   view; indoor walls and beams cast no shadow; lamp light is painted on as `LightPool`s; one hour per shot. A new place is
#   built from the shared kit `src/engine/sets/Kit.tsx` (walls with openings and Herodian margins, rock with a cave mouth,
#   columns, lake water, a true-size boat, vessels, lamps, mats) and registered in `src/engine/sets/index.ts`. Check:
#   `npx tsx tools/qa_sets.ts` (nine sets PASS); five pictures of a place: `bash tools/render_set_sheet.sh <id>`. QA comp
#   `HeroSetSheet`. The research disagrees with some older notes (tomb stone: disc or plug; Last Supper: mats or couches):
#   guide section 6, owner to choose. Guide + limits: docs/research/ULTRA_2026-12/18b_HERO_SETS_BUILD.md.
#   A SHELF OF PERIOD OBJECTS (Ultra T19, 2026-12-19, opt-in): an everyday object in a NEW first-century scene comes from the
#   prop kit, never drawn from nothing and never sized by eye: 71 objects in 11 groups (jars, pots, lamps; baskets and sacks;
#   bread and the farm; spinning; writing; carpenter, fisherman, shepherd; money; the house; soldiers; worship and burial; night
#   and the road), each with an OBJECT CARD (real size in cm, how sure A/B/C, material, parts, how it is held, where it belongs,
#   the period traps: `npx tsx tools/qa_props.ts --card <id>`, `--list`) and ONE drawing at true size (src/props/kit). Three ways
#   to use one: on the ground `<KitProp id x groundY k />` (`k` = the SAME scale as the people; `lit`, `hang` on a wall peg,
#   `lean`); in a hand `<KitHeld id look t x y scale />` or `heldKit(id)` -> `<LampRig {...rigProps(h.plan)} hold={h.hold}>`
#   (the hand comes from the hand planner, the grip from the card; two-hand things are layered body, object, arms; read
#   `h.notes`); on a 3D floor `propChar3(id, [x, y, z])` in `characters`. FILL A ROOM with `scatterRoom(place, seed, room)` ->
#   `scatterChars(items)` (ten places: villageRoom, courtyard, upperRoom, shore, moneyChanger, synagogue, workshop, shepherdCamp,
#   guardPost, tomb): things in groups by job, against the walls, small things ON something, tools on pegs, no neat rows, the
#   doorway and the acting floor (`keep`) left clear, only lamps lit; it can give a SPARSE room, and each recipe lists what does
#   not belong. Rules: card first, then draw; size to the body and the hand, never the head; a small held thing is held out to
#   the side (150+ units), not in front of a mantle or a beard; a long thing held upright ends AT the ground; the shadow follows
#   the part that touches the ground; things that are put down lie down. Check: `npx tsx tools/qa_props.ts` (30,387 checks).
#   QA comp `PropKitSheet` (modes kit, held, room). Limits (flat drawings facing the camera, keep the camera tilt under about
#   25 degrees; big built things stay in the set kit; no open or broken versions): docs/research/ULTRA_2026-12/19b_PROPS_BUILD.md.
#   LANDSCAPES FROM WHERE, WHEN AND WHICH WAY (Ultra T20, 2026-12-19, opt-in): an outdoor view in a NEW scene is no longer put
#   together by eye. You say five things and the rest follows: `<LandscapeShot t spec={{land, seed, at | want, season, month,
#   sunHour, heading, air, wind, clouds, ...}} extra={(c) => [...]} />` (src/engine/nature/Landscape.tsx). WHERE = one of seven
#   regions as real height maps (`judeanHills`, `judeanDesert`, `galileeBasin`, `tabor`, `jordanValley`, `sinai`, `coastal`);
#   WHEN = season, month and sun hour (the sun's place, the light's colour, shadow length, which plants are in leaf or flower);
#   WHICH WAY = a compass heading; AIR = how far you can see (`clearWinter` 80 km ... `summerHaze` 15, `dust` 4, `rain` 3,
#   `moonNight`); WIND = the same presets as cloth and hair, now in metres a second (`windMs`). ONE sun, ONE air, ONE wind feed
#   the sky dome, stars and moon, six kinds of cloud, the land, the plants, the water and the weather, so nothing can disagree.
#   Stand your own things IN the land with `extra`: `c.spot(X, Z)` gives the picture place and the pixels per metre there;
#   `afloat: true` for a boat. Pieces: plants at true size by month (15 trees and shrubs, 10 ground plants, reeds, grain,
#   `REGION_PLANTS`, `NEVER_PLANT`); water sized by the wind (`lakeSea`: no white under 3.7 m/s, about a metre of sea at
#   18-20 m/s; far water mirrors the sky; the glitter path); weather that can only happen when it really can (rain under a
#   covered sky, mist in still air near sunrise, a mirage under a high sun); houses, a village, terrace walls on the real
#   contours, a threshing floor (Built.tsx). Rules: the land is smooth shaded forms and the detail is THINGS placed on it;
#   hills are never cones or mirror images; everything in metres; plants in groups with gaps, none in water or on the acting
#   floor (`keep`); a far village needs a long lens (`f: 2700`-`3300`); if a picture looks wrong, change the hour or the
#   heading, never the colours by eye. Check: `npx tsx tools/qa_nature.ts` (1,199 checks; `--say` explains every preset).
#   QA comps `NatureTest` (modes sky, land, plants, water, weather) and `LandscapeStills` (eight worked examples to copy).
#   Limits (one fixed camera, no travel through the land; smooth ground; plain houses; heavy pictures; the 3D pieces were not
#   built): docs/research/ULTRA_2026-12/20b_NATURE_BUILD.md section 8.
#   ONE LIGHT FOR THE SET AND EVERY FIGURE + A COLOUR SCRIPT (Ultra T21, 2026-12-19; the light plan was APPROVED by the owner 2026-12-20 ("Yes, use it"):
#   every NEW Christian video uses it, `tools/checklist.py` step D2L and code_check look for it, finished videos are not
#   changed; Pro Look's own shading still waits): until now every person carried the same private light (same brightness, same warm edge on the upper left) whatever
#   the place. A NEW scene makes ONE light plan per shot and wraps each person in it: `const plan = lightPlan({view, when |
#   from: {az, height, kind} | near: {kind: 'lamp', at: [right, up, away]}})` -> `const p = litPlace(plan, at)` ->
#   `<Lit plan at><LampRig x={p.x} y={p.y} scale={p.scale} /></Lit>` (src/engine/light: LightPlan.ts, LightKit.tsx). The plan
#   gives each figure its light side, shadow-side depth, rim, floor shadow and brightness from ten kinds of light (sun, lowSun,
#   overcast, dusk, moon, lamp, candle, torch, fire, window). In a 3D hero set: `lightPlan3({cam, key: preset.keyDir})` or
#   `lampPlans3({cam, lamps})` + `pickPlan(plans, at3(cam, pos))` + `keyDir: charKey3(...)` and `<Lit shadow={false} dim={0.45}>`
#   (LightPlan3.ts). Rules: do NOT also pass `light` / `rim` / `formLight` by hand (a hand value wins over the plan); a rim only
#   when the light is beside or behind the figure, never under overcast or dusk; a room has several lamps (they add up, the
#   nearest gives the light side); say `shade` for a person under an awning (the plan cannot see walls); moon and fire together:
#   each person takes the stronger one, nobody gets two light sides; figures are dimmed by brightness only, so skin never
#   changes colour; lamps fall by the half-stops rule (1 m 73 %, 2 m 53 %, 3 m 45 %) so far people still read on a phone; in
#   a set drawn evenly bright use `dim` 0.4-0.5 or far people look dirty, not dim. Lens and air: `<DepthLayer z lens>`,
#   `<AirLayer d air>`. COLOUR SCRIPT at SCRIPT time (ColourScript.ts): 3-5 acts from `ACT_KITS` with `act(id, from, to, kit,
#   {change})`, pass `checkColourScript` (no family over 60 %, warm at most 75 %, one cool or neutral act, neighbours differ, a
#   grade alone is refused: change the hour, place, weather, light or costume), save `scriptJson` as
#   docs/<video>/colour_script.json; then `python tools/qa_hue.py draft.mp4 --script <that file> --strict --barcode out.png`
#   (qa_all runs it when the file exists). Check: `npx tsx tools/qa_light.ts` (3,291 checks; `--say`, `--script`). QA comps
#   `LightTest` (pages 0-4), `LightShots` (three places, before and after). Limits (the sets' walls do not go dark away from a
#   lamp; simple floor shadow shape; gentle lens blur): docs/research/ULTRA_2026-12/21b_LIGHT_COLOUR_BUILD.md section 7.
#   CROWDS THAT ARE PEOPLE (Ultra T22, 2026-12-20, opt-in): background people in a 3D set are no longer placed one by one.
#   Describe the FLOOR once (`CrowdFloor`: `keep` = where the story's own people stand, `lanes` = ways to walk, `spots` =
#   stalls, talking groups, waiting, praying, working places, `areas` = open ground where the planner may find its own
#   places) and plan: `const plan = planCrowd({place, hour, shot, purpose, floor, cam, stories, seed, dur})` ->
#   `characters={[hero, ...crowdChars3(plan, t, cam)]}` (src/engine/world: Crowd.ts, Crowd3D.tsx, ready floors and cameras
#   for a market street, the Galilee shore and the Temple's outer court in CrowdFloors.ts). The planner takes HOW MANY from
#   `planDensity` (QUIET gives nobody), casts each person from the cast pack, and gives each their own business: selling,
#   buying, talking in turns, waiting, praying, working, or a planned walk (alone or with a companion, some carrying). Small
#   stories: `boatCrossing`, `childChasesGoat`, `drawsWater`, `ledAnimal`, `doves`. It guarantees: nobody in the main
#   person's space, in front of them or behind their head; nobody facing the lens; no piles of heads, rows or look-alikes;
#   nobody in step; walkers a body's width from standing people and never bigger than the main person; a standing body
#   never flips round and a head takes half a second to turn. Rules: film a crowd from ABOVE eye level (2.5 m or more);
#   lay the floor out from the PICTURE (`crowdUnproject`, comp prop `debug`), never by guessing metres; a lane ends out of
#   sight or turns back (`turnAtB`, `stay`); keep people clear of nearer 3D things (they are always drawn over the set); an
#   animal's way goes ACROSS the picture; read `plan.notes` (it says what was left out and why, it never squeezes people
#   in). Before any render: `checkCrowd(plan)` with no FAIL; self-test `npx tsx tools/qa_crowd.ts` (466 checks; `--say`).
#   QA comp `CrowdTest` (pages 0-3; `crowd: false` = the same shot empty). Limits (one camera per plan; front and back
#   views only; far people are simple figures; seated workers do not work the net; no 2D adapter; crowd people do not
#   read the light plan yet): docs/research/ULTRA_2026-12/22b_LIVING_WORLD_R2_BUILD.md section 6.
#   ONE CAMERA STANDARD + CAMERA CHECKS THAT RUN BY THEMSELVES (Ultra T23, 2026-12-20, opt-in): every NEW scene takes its
#   camera numbers from ONE file, `src/engine/camera/CameraStd.ts` (drawing helpers in `CameraStdKit.tsx`): ONE spring
#   (`camSpring` smooths a keyed path; `springMove(t, word - springLead(), A, B)` is a move that settles ON a word), ONE
#   shake (`camShake(cam, t, mood)`: locked, calm = the default, handheld, walk, boat, cart; `{hits}` for a real impact,
#   `{reverent: true}` for a holy subject; give its `.roll` to `<StdShot roll>`), EXACT framing (`frameExact(t, eyes, H,
#   faceY, yaw, elev, fov, screenX?)`: the old `frameOn` is only right for a level camera, about 20 px off at a 25 degree
#   tilt and 190 px at 60; `frameBoth` for two people), LENS blur (`lensDof(cam, {fStop, focusAt})`; `dofChars(chars, cam,
#   ...)` for people, `setBlur` on `HeroSetShot` for the set, `focusPull` for a pull), flat painted layers HELD IN THE WORLD
#   (`<Plane cam anchor pxPerM>`), blur on FAST moves (`moveBlur(camAt, t, cam.target)` -> `<StdShot blur>`; Remotion's own
#   motion-blur package is not used: it draws every frame several times and its camera version changes colours), LONG TAKES
#   (`longTake(t, stops)`: each stop has pos, look, the second it arrives, hold and what it SHOWS; `checkLongTake(stops,
#   {blocks})`), REVEALS (`doorReveal`, `panReveal`, `pullBackReveal`, proved with `revealCheck`) and `checkMoves` (every
#   move says WHY; never the same move twice in a row; never three fast moves in a row). `checkParallax(camAt, t0, t1,
#   near, far)` says whether a move shows depth (a zoom or a pan alone is flat; depth needs travel). Rules: this figure's
#   eyes are about 1.5 m up and its hair ends near 2.1 m; a close shot in the tall frame is only about 1.3 m wide, so an
#   over-the-shoulder camera stands 3 m back; two people more than about 25 degrees apart cannot share the frame; a camera
#   carried on foot travels at most 2.2 m/s, a crane 3.5, and a push on a holy figure 2.0 (`checkSpeed`; faster is a punch-in); people
#   are drawn OVER the 3D set, so a camera never looks at a person through a set piece, and a person is revealed by the
#   frame edge or by a flat layer; a far thing that a shot LANDS on is painted as a `Plane` (through a long lens the 3D
#   one looks hollow). CHECKS: the probe run now records the camera too; `npx tsx tools/shots_from_probe.ts
#   out/qa/<Comp>_probe.json` writes the shot table of ANY video built on the 3D set, and `python tools/qa_camera_plan.py
#   <video.mp4> --comp <Comp> --name <video>` runs continuity, the camera language card and eye trace on it (inside
#   `qa_all.py --comp` as the row "camera plan"; a table kept by hand in docs/<video>/shots*.json is used first and is
#   compared with the picture). Self-test: `npx tsx tools/qa_camera.ts`. Worked example to copy: comp `SixShotTest` (plan
#   `SixShotPlan.ts`: pull-back reveal, long take, leading a walker, spring push, swish pan to a reveal, crane up). Limits
#   (the probe's table does not know where people look; videos drawn only in 2D need a table by hand; one blur for the
#   whole set): docs/research/ULTRA_2026-12/23b_CAMERA_R2_BUILD.md section 7.
#   ANIMATIC FIRST, THEN BUILD (Ultra T24, 2026-12-20, a planning tool): NO scene code for a new video until its ANIMATIC has
#   been made, looked at, changed and written up. An animatic is the whole video in rough form (block figures the size of the
#   real figure, the real camera of every shot, the real captions, the words on screen, the voice when there is one), made in
#   about a minute. Write the shot list at script time as `docs/<video>/animatic.json` (copy `docs/bury/animatic.json`: cast,
#   places, and per shot `from` a phrase of the narration, `shows`, `feel`, `subject`, `size`, `angle`, `yaw`, `move`, `pov` /
#   `ots`, `actors` [x, z, facing], `text`, `beats`, `in` + `inNote`, `tags`, `intensity`, `device`), then:
#   `npx tsx tools/make_animatic.ts docs/<video>/animatic.json --render` (review + `out/animatic/<video>_<version>.mp4` + a
#   contact sheet; `--say` lists every cut; `--diff <older file>` records what changed; no voice yet = estimated timings at
#   157 words a minute). The review (FAIL stops it) covers the HOOK (headline, event near 1 s, first cut 2.0-2.8 s keeping
#   the subject, proof by 7 s, no answer before 8 s, answer at 60-75 %), CLARITY (every shot says what it shows; text is
#   readable, adds something and never repeats the caption; a named person is really inside the narrow frame; words off
#   faces), RHYTHM (nothing unchanged past 4 s, no cut inside a word, no metronome, pace follows intensity), COVERAGE (four
#   sizes, three angles, no jump cut, a two-shot and an over-the-shoulder for a conversation, the line between two people,
#   nobody between the camera and the face, no rows, no camera under the ground) and EVERY CUT (Murch: emotion, story,
#   rhythm, eye trace, screen direction, space). Then run the camera checks ON THE PLAN: `python tools/qa_camera_plan.py
#   --name <video>` (the tool writes docs/<video>/shots.json). Type the script's shot table in exactly as written first
#   (version 1 is the honest test of the script), raise `version` and keep the old file at every change, and write
#   docs/<video>/animatic_review.md. TRANSITIONS are planned here, not at build time: the hard cut on the beat is the
#   default; `action` (a movement carried over the cut), `match` (two things the script SAYS are linked: same place, size,
#   outline; 2 a video), `wipe` (a body or pillar crosses the lens: time or place moves on; never a holy figure as the
#   wiper), `morph` (this BECOMES that; 1), `zoomThrough` (a jump of scale through a real opening; 1), `whip`, `smash`,
#   `flash`, `loop` (last cut only); each says what it needs in `inNote`; fast ones never into or out of a close shot of a
#   holy figure; special ones at most 30 % of the cuts. Sizes for THIS big-headed figure (picture height): FS 3.8 m, MS 3.0,
#   MCU 2.3, CU 1.9 (closer cuts the head). Self-test: `npx tsx tools/qa_animatic.ts`. Worked example: Bury, four versions
#   (docs/bury/animatic_review.md). Limits (block figures do not act; flat floor; no colour, light or sound; the cut score
#   only finds bad cuts): docs/research/ULTRA_2026-12/24_ANIMATIC_BUILD.md section 6.
#   WORDS ON SCREEN: ONE STANDARD, ONE KIT, ONE CHECK (Ultra T25, 2026-12-20, opt-in): every word drawn in the picture of a NEW
#   video comes from `src/engine/words/WordsKit.tsx` (numbers in `WordsStd.ts`), never sized by eye. Sizes are CAP HEIGHTS in the
#   finished picture (a phone shows 1080 px as 65 mm): caption 60 px or more, headline 54, key word 60, verse text 34, label 30,
#   reference 26, note 22; text stays out of the top 8 %, the bottom 22 %, the right 15 % below mid-height and 44 px from the
#   sides. SCRIPTURE = `<VerseCard refText text words from to until y note? />`: ONE design in every video (a parchment page
#   square to the camera, the lamp mark, the reference in red capitals, the verse in real English from a public-domain
#   translation or the wording the script quotes); the words LIGHT as the narrator says them and the words he does not say stay
#   as quiet text; it pops in over 6 frames and leaves on a cut, never a fade; a verse over 230 letters is cut to whole
#   sentences with an ellipsis. ONE KEY WORD = `<KeyWord text at until? motion='slam'|'grow'|'stamp' strikeAt? />`, landing ON
#   the spoken word. CAPTIONS = `<LampCaptions tl keep? hide? quiet? />`: the locked band, and names of two or more words, verse
#   references, a number with its unit and the set phrases are found by themselves and never split (`autoKeep`); `hide` while a
#   card shows the same words, `quiet` (seconds) while a key word says them. DIAGRAMS = `Ledger`, `FamilyTree`, `Compare`,
#   `TimeLine`, `MapCallout`, `Label`: every label has its own `at`, and a label goes quiet once two newer ones have come, so
#   there are never more than two fresh things to read besides the caption. Rules: give `tl.at(phrase, after)` its `after`
#   (the same words earlier in the script are found first); a card or a ledger row is ONE thing to read; a text needs 0.4 s
#   plus 0.2 s a word on screen; quote the wording that is on the card or few words light. CHECK on every draft: the probe run
#   now records every kit text, then `python tools/qa_text_size.py out/qa/<Comp>_probe.json` (`--say` lists sizes in mm): SIZE,
#   SAFE, FACE (text on a face 0.2 s or more), TWO (more than two fresh things), TIME; it runs inside `qa_all.py --comp` as the
#   row "text size". Self-test: `npx tsx tools/qa_words.ts` (118 checks, every voiceover in src/data). QA comps `WordsKitSheet`
#   (pages 0-6; page 7 = planted faults the checker must fail) and `WordsMuteTest` (22 s understood with no sound). Limits (the
#   checker only sees kit text; contrast is not measured; older text pieces are not moved onto the kit; flat graphics, not held
#   in the 3D world): docs/research/ULTRA_2026-12/25_WORDS_BUILD.md section 7.
#   THE ONE SPECTACLE BEAT (Ultra T26, 2026-12-20, opt-in): a NEW video plans ONE moment people remember, at SCRIPT time, from
#   `src/fx/spectacle` (`SpectaclePlan.ts` the plan, timing and check; `Spectacle.tsx` the drawings). Write
#   `{kind, at: tl.at(word), why, holy?}` and pass `checkSpectacle([plan], {dur, hero, busy})`: ONE per video, a reason in the
#   script's own words, at most three effect layers at the peak, the result held 0.8 s or more and finished before the video
#   ends, a flash of at most 0.5 (0.35 with a holy figure); with a holy figure no shake and a slower turn, and a holy figure is
#   never the thing morphed, zoomed through or transformed. Every spectacle has ONE shape (`spectacleTimes(plan)` counts back
#   from the word): 2 calm seconds, a QUIET BEAT (the picture a little darker, the sound thinner), the TURN (slow in, slow out),
#   the PEAK on the word, the result HELD. Five recipes: `lightReveal` (`<LightReveal t times source>{scene}</LightReveal>`:
#   light arrives through a real OPENING, never at a head, and falls away from it; the core fills the opening so a doorway is
#   never a flat card), `transformation` (`<Transformation t times a b dir>`: the SAME camera, the change TRAVELS in a
#   direction that means something; never a crossfade), `scaleReveal` (`camera={scaleRevealCam(t, {t0: T.turn0, t1: T.peak,
#   detail, wide, keep, drift: 0.03})}`: a person, then the whole; distance grows by ratio, the aim slides by metres; one label,
#   on the small thing), `morph` and `zoomThrough` (the older `MorphShape` / `ZoomThrough`, timed by the plan; not yet proven
#   in a new shot). Rules: show a WITNESS whose face changes 0.2 s before the peak; the held result is never a frozen frame
#   (keep a slow camera move); sound from `spectacleSound(plan)`, never a deep hit; camera from `spectacleCamera(plan)`.
#   A hero set can be told a per-shot state with `<HeroSetShot opts>` (the tomb: `{stone: 'open' | 'shut', glow}`).
#   Self-test: `npx tsx tools/qa_spectacle.ts` (177 checks; `--say`). QA comp `SpectacleTest` (pages 0-2; `plain: true`).
#   When to use each and when never: pro-vfx skill section 3b. Limits (three of five recipes filmed; the pull-back is faster
#   than a real crane; the light does not shade people by side; no sound made; the check reads the plan, not the picture):
#   docs/research/ULTRA_2026-12/26_SPECTACLE_BUILD.md section 7.
#   THE SCRIPT ENGINE, ROUND TWO (Ultra T27, 2026-12-20, tools): a script that passes `qa_script.py` is still tested three more
#   ways before recording, and all of it is shown to the owner in ONE block (/engage step 5e). (1) COLD READER: write
#   `docs/<video>/intent.json` FIRST (`python tools/cold_reader.py template <script>`: the one message, the answer to the
#   opening question, the why of every step), give `cold_reader.py prompt <script>` and nothing else to a FRESH small
#   subagent (it hands its JSON back with its hand-back tool), save `docs/<video>/cold_read_<n>.json`, then `cold_reader.py
#   score <intent> <read> --say`. Fix every line where the reader was LOST; a new reader for every re-read; a fault two
#   readers share is real; never edit the intent to pass. The reader only HEARS, so it is stricter than a viewer.
#   (2) PICTURE BOARD: `python tools/picture_board.py check docs/<video>/animatic.json` (an animatic's shot list is the board:
#   `device` = the rung, `shows` = the picture; or `template` -> board.json): one picture a line, four rungs or more, three
#   or more not literal, a named person or thing in its picture, a proof by 7 s, no symbol standing in for a holy person.
#   (3) THE GATE: `python tools/script_gate.py <video> --answer "..."` prints THE FOUR AIMS with their evidence (structure,
#   claims, cold reader, pictures); a missing file prints NOT DONE. (4) When the owner sends a retention curve: `python
#   tools/script_curve.py src/data/<name>_words.json <curve.csv>` shows which SENTENCES lost more than the video's own
#   falling trend. From our two curves (24 sentences, a direction, not a law) `qa_script.py` gained S18 (a late line that
#   closes the opening question in its own words before the last line: Forgive lost twice the expected viewers there) and
#   S19 (a short line in the middle that only announces a story). Forgive now scores 84, Joseph 100. Rule for endings:
#   once the main question is answered, do not open a second question in the last 12 seconds. Self-test: `python
#   tools/qa_script_engine.py` (40 checks). Guide + limits: docs/research/ULTRA_2026-12/27_SCRIPT_ENGINE.md.
#   HOOK LAB: FIVE FIRST FRAMES, ONE PICK, ONE PREDICTION (Ultra T28, 2026-12-20, a planning tool): no opening is built from
#   the first idea. At script time write `docs/<video>/hook_lab.json` (`python tools/hook_lab.py --template <video>`): FIVE
#   first frames (who the eye lands on, the headline, why, and the hook-plan fields that differ), THREE thumbnails (3 words
#   at most, a word the title does not have, what in the picture PROVES the words), the titles, the phrases people type, and
#   the ONE change this video tests. `python tools/hook_lab.py <video>` ranks them (the hook scorecard's points, minus 4 for
#   each fault: light, where the eye is pulled, pull under YouTube's own buttons, the phone-size text test, a headline of
#   more than 7 words / with no word of line 1 / that only repeats line 1 / lying over a head, and anything seen `by_eye`),
#   writes the reason for the pick and a predicted "stayed to watch" band to `docs/<video>/hook_lab.md`; `--log` puts the
#   prediction in docs/opener_log.md BEFORE the video is made. Draw the five as rough frames with the animatic tool first
#   (`rough: true`), and give the lab the real first frames again when they exist. A candidate that needs another line 1
#   carries its own `script`; it is shown but never picked by the tool (the owner decides). Rules learned on Bury (the
#   planned opening came LAST of five): a point-of-view opening hides the person line 1 is about; a headline is not line 1
#   again; with a close head put the eyes near 36 % and the headline above the hair; two people in frame 0 stand almost in
#   line with the lens; an example the video later takes back is a bad first frame. Self-test: `python tools/qa_hook_lab.py`
#   (24 checks). Limits (the prediction rests on three videos; saliency is a rough stand-in for the eye; rough frames test
#   layout only): docs/research/ULTRA_2026-12/28_HOOK_LAB.md section 5.
#   THE ANALYTICS LOOP (Ultra T29, 2026-12-20, tools): when the owner sends a video's numbers they go into ONE file and
#   one sheet, never only into a note. `python tools/yt_stats.py manual <video> --title .. --name <words name> --uploaded ..
#   --stayed <%> --avg-viewed <%> --curve "t:%,..."` (or `--csv`; the optional `auth` + `fetch --id` path uses YouTube's own
#   Analytics service: the owner signs in himself in his own browser, the token stays outside the project, and that path is
#   NOT yet tested live) writes `docs/<video>/stats.json`, then `tools/retention_sheet.py` writes
#   `docs/<video>/retention_sheet.md` (every second: watching, change, what the video's own trend expects, what is SAID,
#   what is ON SCREEN, a mark; the verdict from diagnose_retention; the sentence table from script_curve) and rebuilds
#   `docs/WHAT_HOLDS_OUR_VIEWERS.md`. Then: make a strip of one real frame a second (`retention_sheet.py --strip`, render
#   with `--muted`), write `shots` into stats.json BY EYE from it (the script file's shot table is only the plan), read the
#   sheet beside the strip, and write ONE change for the next video into `next_change`. Put the real "stayed to watch"
#   beside the hook lab's prediction in docs/opener_log.md. THE READING ERROR: a curve read off a graph moves in steps
#   (0.3 to 0.7 points on ours); never call one second, or a sentence marked with a ?, a finding. A belief becomes a rule
#   after three videos agree (`docs/what_holds_rules.md`). First sheet (Forgive): every clear loss was a cut to a NEW place
#   with NEW people on a set-up line, or seconds that ran on after the answer and the payoff picture had landed. Guide +
#   limits: docs/research/ULTRA_2026-12/29_ANALYTICS_LOOP.md.
#   SOUND FROM THE PICTURE'S OWN DATA (Ultra T30, 2026-12-20, opt-in): in a NEW scene no action sound is typed in as a time.
#   `src/engine/sound/Foley.ts` reads the engines' own data: `stepsFromRoute(route)` (the moment each planned foot lands),
#   `hoofsFromQuad(quadRoute)`, `actionsFromTouch(touch, {t0, thing: 'clay' | 'wood' | 'stone' | 'rope' | 'metal' | 'scroll' |
#   'cloth' | 'door' | 'person' | 'bread'})` (the hand closing, the weight moving over, work, the set-down, the release),
#   `actionsFromBake(bake, {t0})` (every real hit, louder the harder it hit, and the break on its frame; coins have their own
#   sound), `actionsFromPour(flow, {...})` (water is heard when it LANDS), `actionsFromDoor(open, {...})`, `clothFromMotion(pos,
#   from, to)` (cloth at each start, stop and turn, never during an even walk). Merge with `foleyActions(sources, {hookEnd,
#   perMin, dur})` and give `.actions` to the scene's `planSound` input; read `.report` (what was dropped and why). Its rules:
#   nothing under the hook sentence but the voice, no deep thud ever, the same sound never twice in 0.12 s, at most four
#   action sounds a second, a sound is never EARLY, bread and skin are silent. New slots `water.pour`, `pottery.break`,
#   `door.wood`, `metal.coin`. The final gate now runs the phone speaker check (`qa_all.py --final`, row "phone mix", when the
#   stems exist), and that check FAILS on silent or missing world stems (write them with `sound_premix.py ... --stems <folder
#   of world.wav>/stems`; two mixes need two folders). A re-mix of an old video is judged with a blind test at equal loudness:
#   `python tools/ab_sound.py OLD NEW --out out/ab/<video>` (X and Y for the owner's phone, the answer in key.txt). Self-test:
#   `npx tsx tools/qa_foley.ts` (41 checks). Worked example: `src/engine/sound/foleySound.ts`. Limits (no finished video
#   rebuilt yet; nine slots with no recording; one generic cloth; nobody has LISTENED: the owner's ears decide):
#   docs/research/ULTRA_2026-12/30_SOUND_R2.md section 6.
#   HOW THE NARRATOR READS IT (Ultra T31, 2026-12-20, tools): a script is never sent to the voice as plain text with no plan.
#   (1) `python tools/voice_sheet.py voiceover/scripts/<name>.txt --name <video> [--pause-before "first words"] [--stress word
#   ...]` writes `docs/<video>/performance_sheet.md`: for every line its role, pace (quick hook, even set-up, slower turn and
#   quote, slow one-word beat and last line), the one or two stressed words, the ONE planned pause (before the last line
#   unless moved; written `...` in the text to send, `--tags` writes `[pause]`), the words to watch and the text to send.
#   Read the stress column and correct it with `--stress`: it is guessed by rule. (2) Record THREE takes or more, run
#   `tools/stt.py` on each, then `python tools/take_picker.py docs/<video>/performance_sheet.json --takes <take>_words.json
#   ... --audio <take>.mp3 ...` -> `docs/<video>/takes.md`: each line of each take scored from what was HEARD (RUSHED 1.30 x
#   the take's own pace, DRAGS, WORDS not heard or added, STALL inside a phrase, RUN-ON, the planned pause, DEAD AIR, GLITCH),
#   the base take, the lines to take from another take, the splice rules, and a LISTEN FIRST list (the quickest lines, flagged
#   or not). It fails when a line has no clean take: voice that line again. (3) Names: `voiceover/pronunciations.json`; only
#   entries marked proven (the owner has heard them) are sent as respellings; the rest are watch words. Pace is measured in
#   LETTERS a second inside the line (our voiceovers: 11.6); never time-stretch. Self-test: `python tools/qa_voice_tools.py`
#   (28 checks). Limits (the one rushed line the owner ever heard measured only 1.10 x, so the ear still decides; no script
#   recorded WITH a sheet yet; tone cannot be measured): docs/research/ULTRA_2026-12/31_NARRATOR.md section 7.
#   ONE CHECKLIST FROM IDEA TO UPLOAD (Ultra T33, 2026-12-20, tools): a video is walked through ONE list, `docs/BUILD_CHECKLIST.md`
#   (40 steps in 7 stages: idea and script, plan the picture, voice, build, check and finish, package, after the upload; each
#   step names the skill to load, the tool to run and the file it leaves). `python tools/checklist.py <video> --comp <Comp>`
#   looks for those files and prints DONE / MISSING / LOOK (only a person can judge) and the NEXT step; run it at the start of
#   every working session on a video, and `--upto plan --strict` before any scene code. To change a step, change the list
#   inside the tool and run `--write-md` (the page is written from the tool). The skill router now names the checklist and
#   the newer tools, and sends a message with numbers in it to the analytics loop (`python tools/qa_router.py`: 22 sample
#   messages). Which rule wins: `docs/RULES_CURRENT.md` (section "Added 2026-12-20", with the list of switches that are OFF
#   until the owner's yes). Prompts the owner can copy: `docs/PROMPT_LIBRARY.md`. A shorter CLAUDE.md is a PROPOSAL only
#   (`docs/proposals/CLAUDE_SHORT_PROPOSAL.md`); this file is not replaced until the owner says so. The golden check now
#   counts changed pixels (12 single pixels of rounding at most), so one pixel no longer fails it. The skill map, the
#   overlaps and the contradictions found: docs/research/ULTRA_2026-12/33_SKILLS_RULES.md.
#   THE CHANNEL PLAN (Ultra T35, 2026-12-20, a plan): `docs/research/ULTRA_2026-12/35_CHANNEL_PLAN.md` = the policy and money
#   numbers checked again (from 1 Feb 2027 NEW Partner Program applicants need 8,000 hours or 20 million Shorts views; Shorts ad
#   share needs 10 million Shorts views every 90 days; channels already in keep their place if the new terms are accepted by
#   31 Jan 2027), the series in order of effort, a twelve-month calendar with both Western and Eastern dates, the next four
#   videos with their series and dates, the path to long 16:9 videos (people and landscapes are ready; the 3D stage, words,
#   captions, hook rules and checks are fixed to the tall frame) and what is waiting for the owner. With every upload pack
#   use `docs/channel/UPLOAD_CHECKLIST.md` (the boxes the owner ticks: not made for kids, altered or synthetic = yes for the
#   AI score, paid promotion only when true) and `docs/channel/SOURCE_SHEET_STANDARD.md` (the pinned comment: one honest
#   question, then Scripture, ancient writer, modern book, with the ledger's own confidence word). Sponsor one-pager:
#   `docs/channel/SPONSOR_KIT.md` (numbers are blanks for the owner; never estimate them).
#   THE PROOF, PART 1 (Ultra T34, 2026-12-20): the twelve seconds of Forgive where most viewers left (16 to 28 s, the king
#   and the 10,000 talents) were rebuilt with the new tools as a proof clip; the published video is untouched. Reel:
#   `out/ultra/t34/forgive_king_before_after.mp4`; code `src/forgive/v11/KingRebuild.tsx` (comp `ForgiveKingRebuild`), its
#   numbers `npx tsx tools/qa_king_rebuild.ts`; one-page summary `docs/research/ULTRA_2026-12/34_PROOF.md`. A reel of any
#   two clips: `python tools/side_by_side.py OLD.mp4 NEW.mp4 OUT.mp4 --left .. --right ..`. Rules it added: (1) a WALL can be
#   the reveal (stand the person close in front of the big thing, then pull back); (2) something huge is filmed from LOW
#   down (coins seen from above are a floor); (3) a walk TOWARD the lens is framed from the knees up (this rig carries a
#   front walker's feet with the body; `qa_walk.ts` no longer counts feet outside the picture); (4) one person drawn by two
#   rigs in one shot (LampRig, then `StoryScene`): give both the same face plan (`StoryScene acting`, in pose time) and head
#   turn, end any glance before the hand-over, and put the hand-over on the first frame of a big movement; (5) when
#   `qa_motion.py` fails on a 3D shot with a big close figure or a slamming key word, read the camera path the probe
#   recorded (`cams` in the probe file) before changing anything. Part 2 (the next new video, Bury) waits for the owner:
#   the ending decision and the recording.
