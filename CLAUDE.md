## MANDATORY PRE-VIDEO EXECUTION RULE
Whenever I ask you to create, write, plan, edit, or render ANY video, Short, scene, or Remotion animation, you MUST FIRST read `HOOK_MASTER_SKILL.md` in full before writing any script or code. You are strictly required to output the `[3-SECOND HOOK AUDIT]` first and apply every rule from `HOOK_MASTER_SKILL.md` to frames 0–90 without me needing to remind you.

## MANDATORY STORY RULE (Christian channel, owner 2026-12-22)
Whenever I ask you to write, rewrite, plan or re-cut ANY Christian-channel script, story, beat map or shot table, you MUST load `.claude/skills/christian-storytelling-master/SKILL.md` and write the story as ONE BEAT SHEET, `docs/<video>/beats.md`: the spine (who, want, stake, struggle, the kind of tension, the answer), then every beat in four fields: `[TIME / BEAT]`, `[VOICEOVER]`, `[2D VISUAL & CHARACTER ACTING]`, `[SFX & PACING]`. It must pass `python tools/qa_story.py <video>` (85 or more, no FAIL) BEFORE any voiceover is recorded and BEFORE any scene code, and you show me THE STORY IN ONE BLOCK that the tool prints, with the `STORY:` line in the hook audit. This adds to the hook rule above and replaces no older skill.

# Patristic Faith Animated — YouTube Shorts (Remotion)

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
#   TRUE TURNAROUND (Ultra T05 part 1, 2026-12-18, opt-in, waiting for the owner's yes): `yaw` (degrees; 0 front, 90 profile,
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
#   Guide + limits: docs/research/ULTRA_2026-12/13b_LOCOMOTION_BUILD.md. Side and three-quarter walking needs the yes for `yaw`.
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
# ★ FRAME CRITIC (2026-12-09, both channels): `.claude/skills/frame-critic/` — full-size 12-point shot review + measured rig
#   proportions (400 rig units = 1 m; size props to the HANDS, never the head) + `python3 tools/qa_frames.py final.mp4` on every
#   draft. Nature kit v2 (opt-in): `src/engine/NatureKit.tsx` (CanopyTree, FlowerMeadow, LimestoneCliff, FarRange).
#   Full assessment: docs/assessment/2026-12-09_ASSESSMENT.md.

Stories of the saints and Church Fathers, arguments for God, and the Orthodox Christian faith.
The owner is a beginner: explain what you're doing in plain, simple sentences.


# ★ SKILL: `.claude/skills/apostolic-shorts/` — the organised working method for every video (workflow, acting/gesture/
# head-angle/background references from the owner, reference-name → rig tables, and LESSONS.md from every video so far).
# Load it for any new video or fix. Add every new owner correction there (LESSONS.md) as well as to the Corrections log below.

# ★★ SECOND CHANNEL — "JOBS CHANNEL" (owner, 2026-12-12; it REPLACES the paused Stickman channel, owner 2026-12-13): animated twist-fable Shorts for all ages (one blind spot → twist →
#   a mirror to work/home/friends → callback line that loops). When the owner says "Jobs channel" / "the fable channel" /
#   "the new channel" / "third channel" → load `.claude/skills/jobs-channel/` and follow ONLY its rules (it lists exactly which
#   shared TOOLS and craft lessons it borrows from this channel; Christian and Stickman RULES do not apply). Files:
#   jobs_channel/ (research, logs, ideas), src/jobs/ (code, own rig), public/jobs/ (media, git-ignored). Top priority there:
#   CRISP believable motion (references/CRISP_MOTION.md) and the channel's OWN character designs (never the reference look).
#   TOPIC (owner 2026-12-12, "the historic jobs one"): historic + modern OCCUPATIONS — "what it was actually like to work as X".
#   ROUTING: when the owner pastes a Jobs script, names a job, or says "Animate a scene about [Occupation]" (no Bible/Christian
#   context) → (1) load jobs-channel + `master-director` + `human-biomechanics-physics` + `wardrobe-and-environments`;
#   (2) look the job up in `occupations-database` (4 attributes, Commands line, period traps, all-ages note); (3) map EVERY
#   beat to commands with `python3 tools/jobs_beatmap.py <script.txt> --job "<Job>"` + `animation-commands` (code:
#   src/jobs/engine/commands.ts, presets.ts, WorkProps.tsx; triggers /walk-heavy … /shift-progression) BEFORE any scene code.
#   These five skills are JOBS ONLY — never use them for the Christian or Stickman channels.
# ★★ THIRD CHANNEL — "3D EXPLAINER CHANNEL" = "HARD TO FATHOM" (renamed from "LINCHPIN" 2026-12-17: owner "hard to fathom is taking
#   over the name linchpin and will use all of linchpins skills and everything else"; angle = something hard to believe, opened up in
#   3D until it makes sense; brand: projects/_brand/HARD_TO_FATHOM_BRAND_BRIEF.md; named Linchpin 2026-12-15; owner: "this channel is the 3d animation channel, not
#   christian videos or the odd jobs one" — "3D video channel" / "3D animation channel" / "Hard to Fathom" / "Linchpin" ALWAYS mean this one, and its
#   skills stay SEPARATE: zack-style-3d + viral-idea-hunter only; the router remembers it for the rest of a chat) (owner 2026-12-14, docs "New channel code" + "New channel prompt skill"): tactile
#   3D "hidden mechanism" Shorts (clean studio 3D, glossy semi-real people, glass/metal cutaways, whip-zoom hooks, word-by-word
#   captions, HUD callouts, punchy sound, 32–45 s). When the owner says "3D channel" / "3D video channel" / "3D animation channel" / "Hard to Fathom" / "Linchpin" / "explainer channel" / "zack style" /
#   "cutaway" / names a projects/<video> → load `.claude/skills/zack-style-3d/` (ideas: `.claude/skills/viral-idea-hunter/` +
#   `/viral-idea-hunter`) and follow ONLY its rules (Christian, Jobs, Stickman rules OFF). Code: blender_engine/ (Blender 5.2
#   engine: studio, shaders, cutaways, CC0 humans, camera, render.py), remotion_studio/src/ (X3dVideo), tools/x3d_*.py|sh,
#   tools/idea_hunter/; work in projects/<video>/. Copy the genre's CRAFT, never Zack D. Films' characters/branding/videos.
#   "New channel" alone is ambiguous now (Jobs 2026-12-12 vs 3D 2026-12-14) — decide from the conversation.
# ★ STICKMAN CHANNEL = PAUSED (owner 2026-12-13: "replace the stickman so it would be 2 channels"). The owner now runs TWO
#   channels: Christian + Jobs. Stickman files, skills and code are KEPT (not deleted) and its shared tools stay; only use
#   the Stickman rules below if the owner explicitly asks for a Stickman video. "The other channel" now means the Jobs channel.
# ★★ (PAUSED) TWO CHANNELS (owner, 2026-12-06): this repo also makes videos for the owner's SECOND channel, "STICKMAN VIDEOS"
#   (narrated twist-story Shorts, 2D "Doodle Folk" stick characters in Blender 3D rooms). When the owner says "Stickman
#   videos" / "stickman" / "the other channel" → load `.claude/skills/stickman-videos/` and follow ONLY its rules (the
#   Christian-channel rules below — reverence, Orthodox visuals, CHANNEL_DIRECTION, Marcus, story score, Person rig — do NOT
#   apply there). Its code lives in src/stickman/, blender_scripts/stickman_*, public/stickman/. Default = the Christian channel.
#   STICKMAN SCRIPTS use `.claude/skills/original-shorts-storyteller/` ("Calm Voice, Loud Picture": true stories, the Clock,
#   numbered Decisions, Receipts, the Fork question, loop ending) — Stickman channel ONLY, never for Christian videos.
#   ★★ STICKMAN PACING + PHYSICS (owner, 2026-12-07, "Rick's Clips" retention spec — WINS over older Stickman pacing):
#   `.claude/skills/stickman-videos/references/RETENTION_SPEC_RICKS.md` (zero dead air: gaps >0.7 s → 0.25 s; 1.8–2.5 s beats,
#   18–25 cuts per 45–60 s, nothing static >3 s; an action ON every key word; SNAP spring poses m 0.6/k 180/c 14; 3 depth
#   layers; camera always moving; captions y 62–72 %; modular beat timeline src/stickman/<video>/timeline.ts + scenes/),
#   `WORLD_PHYSICS.md` (LEARN-IT protocol for any unknown moving thing; speed, shadows, water, ships, planes, sky, ground,
#   scale) and `PEOPLE_AND_DRESS.md` (who wears what, by job and era). Engine code: src/stickman/engine/.
#   STICKMAN CAMERA (owner, 2026-12-08): `.claude/skills/stickman-videos/references/CINEMATOGRAPHY.md` — MODE A high-energy by
#   default (rule of three framings, angles by emotion, Dutch only for unease, parallax + rack focus, impact shake+flash,
#   match cuts/whips/scale-throughs, J-cuts, micro-stillness before punchlines, ≤ 2 fast moves in a row); `<CameraRig cine>`.
#   STICKMAN ANIMATION STANDARD (owner, 2026-12-07): the "MASTER REMOTION 2D STICKMAN ANIMATION & ENGAGEMENT SPECIFICATION"
#   at the END of this file + the rig build spec `.claude/skills/stickman-videos/references/RIG_ENGINE_SPEC.md`.
#   ★ SHARED BACKGROUND TOOLS (owner, 2026-12-07): both channels use `src/fx/` (Sky, Water, Weather, Architecture, noise) —
#   share TOOLS, never RULES or LOOK. A shared tool may gain NEW options but its DEFAULT output never changes (add a setting
#   instead), so no video on either channel changes when re-rendered. When the owner changes a background rule or setting he
#   names the video(s) or channel: apply it ONLY there (log it in that channel's LESSONS.md); never carry it across on your own.
# ★ NEW CLAUDE ACCOUNT / ENVIRONMENT (owner, 2026-12-05): owner steps in `docs/NEW_ACCOUNT_SETUP.md`; Claude's part = `/setup-account`
#   (.claude/commands/setup-account.md: access check, tools, FilmCow library, API keys via secure form, proof render, setup script).
#   SAVE TO main (owner, 2026-12-05): the owner works from two Claude accounts on this ONE repo. Every session commits and pushes
#   its finished work to `main` (pull --rebase first) so the other account sees it; if a session started on a `claude/...` branch,
#   merge it into main and push main. Never leave rules, lessons or video code only on a side branch.
#   UNVERIFIED-COMMIT WARNING (owner, 2026-12-07): commits the owner makes from his own GitHub account (e.g. 1be5a9c) are
#   flagged "Unverified" by a Stop hook. LEAVE THEM — never rewrite/re-sign the owner's commits or force-push main for it.
#   Same for the PC render session's unsigned STATUS commits (author "PC render session", 2026-12-08): leave them.

# ★★ CHANNEL DIRECTION — "FOR EVERY CHRISTIAN" (owner, 2026-12-05) — THE NEW NORMAL, read `docs/CHANNEL_DIRECTION.md` before
#   EVERY idea/script/title/thumbnail. The channel is for ALL Christians (Protestant, Catholic, Orthodox) and never presents itself
#   as Orthodox: no topics about the Orthodox Church/liturgy/Orthodox audience; no "in the Orthodox Church we…"; "in the 300s, a
#   bishop named Arius…" wording; Scripture on screen in every video; Church Fathers as witnesses, not the answer to everything;
#   controversial, denominational and political questions WANTED, answered from Scripture + early history (Orthodox in substance,
#   never labelled), fair to every side. HIDDEN ENDINGS (crucial): payoff = last line, no wrap-up words/recap/fade/held tableau,
#   unresolved score, loop into frame 1 (§5 there). Church/bishops shown on screen stay Orthodox (owner's choice). Idea bank:
#   `docs/VIDEO_IDEAS.md` (50 ideas). This WINS over older rules below where they conflict.
#   RETENTION ENGINE (§8 there, owner stressed it): sound+motion+first word ≤0.3 s, hook stack (picture = line 1 = on-screen text,
#   readable on mute by ~1 s), line 1 ≤15 words; no dead air (`tools/tighten_vo.py`), `tools/qa_pacing.py` on every VO; fix
#   each known drop-off point; one honest comment question per video (pinned comment); quality pace, NEVER brainrot.
# ★★ ANIMATION PHYSICS MASTER CLASS (owner, 2026-12-08) — BOTH channels (Christian + Stickman + long-form): load the skill
#   `.claude/skills/animation-physics/` before animating ANY person, animal or held object. Body mechanics + joint limits, every
#   facial expression with its body/breath/skin companions, walk/run/jump/sit/kneel/fall/get up, ★ HOLDING AND CARRYING (its own
#   file 04 — read it every time a hand touches anything: contact, wrap, layering, grip per object, weight, hand-overs),
#   stretching/workouts, riding, weapons, dancing, praying, eating, and the pre-render physics audit (06_CHECKLIST.md).
#   Channel skills still decide LOOK and RULES (reverence, Doodle Folk, SNAP springs); this skill decides PHYSICS.
# ★★ BIOMECHANICAL ACTING (owner, 2026-12-09) — BOTH channels: load `.claude/skills/biomechanical-acting/SKILL.md` and ENFORCE it on
#   EVERY character animation (with animation-physics). FACS face timing (brows 3–5 f up / 12–18 f relax, grief/skeptic brow
#   asymmetry, brow–lid coupling, blinks shut 2–3 f / open 4–6 f, blink on head turns > 20°, saccade snaps + 25–60 f holds, jaw
#   pivots from the TMJ, face changes 4–8 f before a line), pelvis-first weight shifts with spine counter-tilt, staggered joint
#   chains (shoulder 0 → upper arm +2 → forearm +4 → wrist +6), arcs, anticipation 10–15 % / overshoot 5–8 % / settle 6–10 f,
#   contrapposto idle, 24-f walk / 16-f run, sit/kneel hinge, flinch and fall. Never Easing.linear on limbs or faces. The
#   reverence guard and the rig arm limits (ikLimited) still win.
# ★★ SWIPE-STOPPER — EVERY OPENING, BOTH CHANNELS (owner, 2026-12-09, after real numbers: ~64 % stayed, 1 in 3 swiped in the
#   first second): load `.claude/skills/swipe-stopper/SKILL.md` when planning any video. ONE fixed contract (motion + sound on
#   frame 0, words on screen by frame 6, one bright subject, first word ≤ 0.2 s, line 1 ≤ 8 words, change at 1 s, cut at 2–2.8 s,
#   line 2 escalates, honest) + 14 ROTATING opener families so no two videos open the same way: `python3 tools/pick_opener.py
#   --type <story|myth|…>` (never the last 2 families; ≤ 2 of the last 6; prefers families that measured ≥ 70 % stayed); log
#   every video in `docs/opener_log.md` and fill "Stayed %" when the owner sends numbers. The hook audit names the family.
# ★★ PAINTED LIGHT — BACKGROUND LIGHTING + TEXTURES (owner, 2026-12-09: "not hyper realism but more to them, like top 2D-person
#   + 3D-background channels"): load `.claude/skills/painted-light/SKILL.md` before building or fixing ANY background, set, sky,
#   landscape or lighting (sources: its references/SOURCES.md). Value structure (3–4 masses, squint test, focal contrast ≥ 35),
#   Klaus's 5 passes (key, bounce, ambient, occlusion, rim), warm light / cool COLOURED shadows on sets (characters stay skin-hue
#   safe), 3-band coloured toon ramp + warm terminator, colour-by-distance fog (Firewatch), brush texture that lives in the light
#   with detail densest at the focal point, ink thinning with distance, motivated story light, characters lit INTO the set (rim =
#   key colour, bounce, contact shadow, light wrap), one living light element per shot, bloom only on the top 5 %. Layer stack
#   L0–L6, scene recipes, QA checklist. Adds to STYLIZED TOON 3D (never photoreal); new looks are opt-in, defaults unchanged.
#   KIT (built 2026-12-09, skill §3): colour-key line per scene first · `paintedRig`/`PaintedWorld`/`PaintedSky` presets dawn noon
#   golden night lamp temple storm grove · `kind="painted" tex="stone|plaster|mud|wood|sand|grass|rock|roof|brick"` on set pieces ·
#   Blender-baked hero props `tools/blender_bake.py` → `<GLTFProp>` (public/props/) · `CharacterRig light formLight bounce lightWrap`
#   (`paintedCharLight`) · squint test `python3 tools/qa_values.py` on key stills · QA comp `PaintedLightTest`.
# ★★ CINEMATIC ANIMATION & POLISH (owner, 2026-12-08) — Christian channel, EVERY new scene: rules in the skill
#   `.claude/skills/apostolic-shorts/SKILL.md` → "## Cinematic Animation & Polish Standards". Build every shot with the BASE
#   components: `<SceneWrapper>` (src/engine/SceneWrapper.tsx — handheld drift, 3.5 % grain, 18 % vignette, scene rim light,
#   optional grade revelation/covenant/exile/trial/grief, particles dust/embers/incense, rack focus, blurred foreground,
#   <WhipCut>) and `<CharacterRig>` (src/engine/CharacterRig.tsx — ActingPerson + contact shadow, rim light, 3.5 s breath,
#   emotion-shaped blinks, eye darts ≤ 1.5 s, weight shifts 4–6 s, robe/beard follow-through, anticipation + overshoot on
#   every pose change; all ON by default). Sound: `<SoundEngine preset="cinematic">` (swishes/whips −14, cloth −20, surface
#   footsteps, sub-bass reveal −10, beds −28, the Silence Rule 0.55 s before pivotal lines + room tone so it is never digital
#   silence); music via a −20 dB copy + `<MusicBed fileDb={-20}>` (Remotion rounds volumes to ~1/97). QA comp `CinematicTest`.
# ★★ VIRAL POLISH — EVERY VIDEO, BOTH CHANNELS (owner, 2026-12-08): load `.claude/skills/viral-polish/` when planning,
#   building, mixing or QA-ing ANY video. (1) SOUND: `src/engine/SoundEngine.tsx` — a whoosh 2 frames before every cut /
#   whip-pan, a pop when a label/icon appears (not every caption swap), a deep thud on heavy impacts, a riser ending on each
#   major twist (1–2 per video), looping ambience; effects −14…−22 dB; `MusicBed` −28 dB ducking to −38 dB under the voice,
#   swelling in pauses ≥ 0.3 s. Sounds in public/sfx/ (git-ignored; list public/sfx/NEEDED_SOUNDS.txt; build with
#   `python3 tools/prep_sfx_polish.py`); master with `bash tools/master_polish.sh` (the render's own audio is the mix).
#   (2) HIERARCHY: backgrounds/stone/maps ≤ 40 % saturation (`muted`), the active character's clothes, focal prop and
#   gold/crimson highlights 80–100 % (`vivid`, never skin), `<FocusVignette/>` on every scene — squint test on key stills.
#   (3) SAFE ZONES: characters + focal action y 20–58 %, bold 1–3 word captions y 62–72 % (`CAPTION_LOCK`, heavy outline +
#   shadow), nothing important in the bottom 22 % or right 15 % (`src/engine/ViewerFocus.tsx`, `<SafeZoneGuide/>` for QA).
#   (4) LOOP: the last 30 frames ease back to the frame-1 pose and the last 9 frames whip-pan into the exact frame 1
#   (`src/engine/LoopBack.tsx` `<LoopWhip>`; never a dissolve). QA comp `PolishTest`.
#   This WINS over the older Christian-channel rules on these points: "no whooshes/risers on cuts", "effects only for visible
#   actions, 8–12/min", "score 20 dB under the voice", captions at the top (≈ 430 px) and faces below y ≈ 600.
# ★ MOTION + REALISTIC SETS (owner, 2026-12-07): read `.claude/skills/apostolic-shorts/references/MOTION_PHYSICS_AND_REALISTIC_SETS.md`
#   before any character action or set: movement/physics cycles, face+body expressions, contact shadows, rim light, CameraRig,
#   PropPop and realistic Blender period sets — taken from the Stickman skill, adapted to reverence; character looks UNCHANGED.
# ★ VISUAL & HISTORICAL KNOWLEDGE BASE (owner, 2026-12-07): `src/lore/` (start at src/lore/README.md) — read the matching file
#   BEFORE any biblical/early-Church character, set, landscape or scene: 01 people & attire (period dress by class, the High
#   Priest per Exodus 28, Roman auxiliaries vs legionaries, icon identifiers), 02 architecture (basalt Capernaum vs limestone
#   Judea, flat mud roofs, Herodian margins, the Temple court by court, catacombs, basilicas), 03 landscapes & plants (NEVER
#   prickly pear/agave/maize/eucalyptus/pine forests; narrow muddy Jordan), 04 staging for 25 iconic scenes (reclining Last
#   Supper, Passover full moon at Gethsemane, Damascus at noon on foot, flames above heads at Pentecost). Colours:
#   src/lore/historicalPalettes.ts. Light + shadows: src/components/environment/AtmosphericLighting.tsx (ONE <LightRig> per
#   scene; contact + cast shadow under every figure; hue-neutral shadows). Holy figures keep their icon/cast looks; no halos.
# ★★ FACIAL ACTING + PHYSICS ENGINE (owner, 2026-12-07) — PERMANENT for every Christian-channel scene (not the Stickman channel):
#   1. FACES: every human / angelic / historical figure is drawn with `<ActingPerson>` from `src/engine/FacialActingController.tsx`
#      (= the same `<Person>` rig and looks, driven by springs mass 0.5 / stiffness 220 / damping 16 — brows, lids, pupils, mouth,
#      head tilt/nod/recoil, body lean/rise/slump/bounce/shiver/breathing, plus tears, glistening eyes, sweat, flush, furrows,
#      under-eye shadow, nostril flare). Presets: awe · conviction · shock · skepticism · grief · righteousAnger · fear · joy ·
#      confusion · exhaustion · humility · contempt (any rig Expression name also works). Cues are keyed to WORDS:
#      `acting={[[-1,'neutral'], [T.dead,'shock'], [T.roots + 0.4,'grief']]}`. Match the face AND head/body to every emotional beat.
#      `holy` on Christ, the Theotokos, saints and angels = REVERENCE GUARD (wins over every preset): righteousAnger → holy zeal
#      (level lowered brows, firm closed mouth), contempt → stern, fear → concern, joy → warm, skepticism/confusion → curious;
#      never a snarl, smirk, laugh, terror or inner brows below level. QA sheet: composition `EngineTest`.
#   2. SITUATIONAL REACTION RULE: whenever the narration describes an event, threat, miracle or revelation, the witnesses react —
#      a 4-frame ANTICIPATION micro-pose (dip/squash, half-blink, head draws in; shock = 3-frame squash) ending exactly on the
#      spoken word, then the matching face + head recoil ON the word (the controller does both automatically from the cue time;
#      `REACTION_FOR` maps miracle→awe, threat→fear, revelation/betrayal/heresy→shock, sin/death→grief, etc.). Listeners react too.
#   3. PHYSICS: every physical motion uses `src/engine/PhysicsEngine.ts` (pure, seeded, frame-accurate — never Math.random(),
#      never linear CSS/interpolate motion for physical objects): `fall` (½gt², terminal velocity) + `impactSquash` (0.72/1.28 over
#      3 frames, spring back) + `impactBurst` (debris/dust) · `bounce` with `RESTITUTION` (stone/metal 0.2, wood/scroll 0.45,
#      rubber 0.8) · `gerstner`/`seaPath`/`seaHeight` + `SEA_PRESETS` + `buoyancy` (heave AND pitch from bow/stern slope) + `splash`
#      · `flight` (bank ∝ curvature), `projectile` (arrows nose-first), `wingFlap` (fast downstroke lifts, slow upstroke dips),
#      `wind` (travelling gusts), `clothWave` (robes, banners, sand — base-to-tip), `swayBend` (olive trees, grass) · `walkCycle`
#      (2× hip bob, arm–leg opposition, heel→toe roll, speed lean), `quadrupedGait` (walk 4-beat, trot diagonal, canter 3-beat,
#      gallop + spine flex), `heavyMove` (tablets, crosses, temple blocks: slow start, no lift, zero-bounce thud) ·
#      `thermalParticles` (incense, candle smoke, burning bush, embers, dust), `flameFlicker`.
#   4. IMPACT SHAKE: every major physical impact (footfall of something heavy, a wave crashing, gates shattering, a table or block
#      landing, a scroll snapping open) gets a camera micro-shake of 3–6 px decaying over 5 frames (`impactShake` / `shakeAt`, or
#      `Cam`'s `shake` list with the same numbers).
# ★★ FLUID PHYSICS & ORGANIC MOVEMENT (owner, 2026-12-08) — ADDITIVE upgrade for every current and future 2D character/object
#   (skill SKILL.md "## Fluid Physics & Organic Movement Upgrade"; code `src/utils/organicPhysics.ts` + `src/utils/OrganicFigure.tsx`):
#   no linear interpolate for organic motion (springs; anticipation → snap → overshoot → settle), a 2–4 frame follow-through
#   cascade pelvis → torso → head → arms/hair/cloth, velocity squash/stretch about the feet (NEVER on holy figures), zero frozen
#   frames (micro-idle + seeded blinks incl. on head turns), soft 2-bone IK for legs/props/new rigs (rig arms keep ikLimited),
#   weight shift before each step, lean with acceleration, arcs not straight lines, prop coupling (compression, micro-hops).
# ★★ STYLIZED TOON 3D ENVIRONMENTS — NO PHOTOREALISM (owner, 2026-12-08: "stylized, crisp-edged 3D environments (similar to
#   Rick's Clips — NOT hyper-realistic Blender renders)"). Christian channel (characters = FacialActingController); the Stickman
#   channel only if the owner says so. WINS over the REALISM STANDARD's photoreal parts (Blender plates for every place, scan
#   textures, Cycles grade) — its other parts stay: real detailed places, measured ground, parallax, planted walks, physics.
#   Code: `src/engine/Stylized3DEnvironment.tsx` (demo + QA: composition `Stylized3DDemo`, src/engine/Stylized3DDemo.tsx).
#   Packages (pinned for React 18 / Remotion 4.0.547): @remotion/three, three 0.169, @types/three, @react-three/fiber 8,
#   @react-three/drei 9.
#   1. STYLIZED TOON / MATTE 3D: build rooms, architecture, landscapes, pillars, furniture and cityscapes as clean stylized
#      Three.js geometry (InkBox, InkCylinder, Column, Arch, Steps, Hills, or your own meshes) — never flat 2D backdrops or
#      photoreal textures. Materials: MeshToonMaterial (crisp 3-band gradient) or smooth MeshStandardMaterial roughness 0.85,
#      metalness 0.05 (`SurfaceMat kind="toon"|"matte"`) — clean, soft, cohesive, never noisy.
#   2. CRISP INK EDGES ON EVERY 3D OBJECT: `<Edges threshold={15} color="#181512" />` on every building, arch, column, prop and
#      terrain piece (`<Ink/>`; lineWidth 5 px at 1080x1920 — drei's default 1 px is too thin to read). Edges only draws hard
#      corners, so CURVED pieces (column shafts, domes, rocks) also get an inverted-hull silhouette (built into InkCylinder;
#      `HULL_W` 0.024 m). Check every new prop at full size: corners AND silhouettes outlined.
#   3. LIGHT + DEPTH: ONE warm directional key light with soft shadows covering ~20–25% of the frame (keep roofs/slabs from
#      shading the whole set), a subtle hemisphere fill, and distance fog `<fog attach="fog" args={['#1a1715', 12, 35]} />`
#      (`LightRig3D`; default for interiors and night). Daylight exteriors: same 12–35 m distances with the fog/background set to
#      the sky haze colour so the horizon is never a black void (Stylized3DDemo uses '#D8C4A2').
#   4. 2D CHARACTERS IN 3D SPACE: ActingPerson rigs stand on the 3D floor via `characters=[{id, pos:[x,0,z], render}]`: each is
#      projected through the SAME camera (size from a 1.75 m person at that spot), sorted by depth, with a contact + cast floor
#      shadow drawn on the 3D floor in perspective; `foreground` pieces render in a second canvas OVER them (a pillar passing
#      the lens). The camera is a pure function of time (`camAt` keys with eased moves, `orbit`) so it can orbit, push in and
#      cut between angles. Characters never stand inside a 3D object; check feet on the floor and occlusion order.
#   RENDER: WebGL needs `--gl=angle` (owner PC, GPU) or `--gl=swangle` (cloud container, software — slower).
# ★★ REALISM STANDARD (owner, 2026-12-07, fig tree v2 review) — `.claude/skills/apostolic-shorts/references/REALISM_STANDARD.md`:
#   every shot is a REAL detailed place (Blender plate, never an empty/flat/box background); characters on measured ground
#   (anchors + groundScale); moving camera = depth-slice PARALLAX (near grass streams past, far hills crawl); planted walk at a
#   real speed, no rocking; anything that tips/falls/crashes = Bullet rigid bodies in the plate's camera, kept IN FRAME, the 2D
#   hands following the simulated object; holy righteous anger visibly angry; Christ's hair even on both sides; scan textures,
#   DOF, haze, per-shot grade; varied trees from many seeds; research references before modelling.
#   HIGH-INTRIGUE IDEA STANDARDS (owner, 2026-12-08, permanent): every Christian idea/pitch/title follows the "High-Intrigue &
#   Universal Christian Discovery Standards" at the end of `.claude/skills/apostolic-shorts/SKILL.md` (no denominational labels,
#   Fathers sparingly as ancient witnesses, no generic summaries, a "wait, what?" hook, universal wrestling, a visual anchor).
#   Ideas 51–130 made with them: `docs/VIDEO_IDEAS_HIGH_INTRIGUE.md`.
#   Ideas 131–224 (big questions, verses quoted wrong, both-sides debates, Bible mysteries, strange stories, early Church,
#   angels/end times + a top-12 for views): `docs/VIDEO_IDEAS_131_224.md` (2026-12-09).
#   ★★ THE INSTANT QUESTION (owner 2026-12-20: "a starting question that is instantly asked when someone watches the first 2 seconds …
#   solidify a very creative and good way of keeping people watching"): load `.claude/skills/instant-question/` FIRST for every idea, hook
#   and script. The angle: a thing the viewer already knows + ONE honest question about it they never thought to ask and cannot answer in
#   their head + an answer that is really in the text or the record. The question is ON SCREEN from frame 0 (7 words or fewer); the voice
#   usually makes a CLAIM that opens it (forms: claim / spoken / character / you; a spoken question only when concrete, never a bare
#   yes/no, never twice running). Eleven DOORS questions come from (kid, missing, motive, count, word, really, dilemma, clash, life,
#   proof, notice) rotate. Then the HOLD, six fixed moves: ASK 0-2 s, GUESS 2-4 s (say the answer most people would give), CRACK by 7 s
#   (the proof breaks the guess), STAIRCASE (two small questions answered on the way, a small win about every 12 s), TURN 60-75 %,
#   SNAP (the last line answers the question on screen). Told beside the viewer ("you", "we", plain talk, say what we do not know, end
#   on wonder). Plan `docs/<video>/question.json` (`python tools/qa_question.py --template <video>`), check `python tools/qa_question.py
#   <video> --add` (85 or more, no FAIL; log `docs/question_log.md`; self-test `--self-test`, 22 checks); /engage step 4e; checklist step
#   A1Q; one QUESTION line in the hook audit. No label, no Greek, no church word in the first two seconds. Evidence and limits (no study
#   tests this on Shorts; it becomes a fixed rule when three of our videos agree): docs/research/2026-12-20_INSTANT_QUESTION.md.
#   ★ THE SECOND WORKING LIST (2026-12-20): `docs/VIDEO_IDEAS_QUESTIONS_50.md` = 50 question-led ideas for July to December 2027 (Tue and
#   Fri, 29 Jun to 17 Dec; 14 tied to a date), each with the question on screen, line 1, the guess, the stairs, the last line, its SHAPE
#   and a prompt; a QUESTION MASTER PROMPT; a bench of 14; four for Easter 2028; four that need the owner's yes. Data
#   `docs/ideas/question50_data.py`; `python docs/ideas/make_question50.py` checks rotation AND every question (no FAIL) and rewrites the page.
#   ★ THE WORKING LIST (2026-12-20, owner asked for 50 curated ideas with prompts and deliberate variety): `docs/VIDEO_IDEAS_TOP50_2027.md`
#   = 50 ideas for January to June 2027 (two a week), each with line 1, the turn, the last line, its SHAPE and a prompt to paste; a MASTER
#   PROMPT; a bench of 12 swaps; the owner's own ideas marked. Data `docs/ideas/top50_data.py`; `python docs/ideas/make_top50.py` checks the
#   rotation (opener, structure, series, subject area, hook length, ending, length: no FAIL) and rewrites the page. Take the next video from
#   THIS list, in order; change the data file, never the page. The owner's online copy is a Claude doc (he wants online docs, not Word files).
# ★ CHANNEL OVERVIEW: `docs/CHANNEL_OVERVIEW.md` — who the channel is for, videos so far, what the owner liked.

# ★ ENGAGEMENT (owner, 2026-12-03): for EVERY NEW VIDEO idea, run `/engage <idea>` (or follow it by hand): read
#   `.claude/skills/apostolic-shorts/references/ENGAGEMENT_TOOLBOX.md` (menu of methods + evidence) and ENGAGEMENT_PLAYBOOK.md
#   (process), CHOOSE the hooks/structure/visual devices that fit THIS script (don't make every video the same — check
#   docs/engagement_log.md), explain each choice, and get the owner's OK before any shot list or code. Honest hooks only;
#   reverence rules still win.

# ★★ CLARITY PASS — THE MESSAGE MUST LAND (owner, 2026-12-08: "make sense and are clearly understood by the audience … probably
#   the most important because people need to get the message"): every Christian-channel script passes
#   `.claude/skills/apostolic-shorts/references/CLARITY_PASS.md` before recording and again on the draft — one message said
#   plainly, the WHY of every event shown, every parallel named, every name tagged, no skipped step. Clarity ranks with honesty
#   and reverence, above engagement. Show the owner a "Clarity check" block with every script.
# ★★ WHAT EVERY SCRIPT AND VIDEO IS FOR (owner, 2026-12-08: "I want the viewer to have the question figured out for themselves and
#   honestly be entertained by the video and educated in a very clear, precise and helpful way through my particular
#   perspective"): (1) the viewer WORKS IT OUT WITH US: lead step by step with evidence and fair questions so by the last line
#   the answer feels like their own discovery, not a lecture (then the one plain message line confirms it); (2) ENTERTAINED:
#   a real story, vivid picture, a twist worth staying for; (3) EDUCATED clearly, precisely, helpfully: true sourced facts,
#   one idea, every why given, something they can use; (4) through the OWNER'S PERSPECTIVE: Orthodox in substance, never
#   labelled (CHANNEL_DIRECTION.md). Check every script against all four and say how it meets each when showing it.
# ★ HOOKS + RETENTION SCORECARD + FX KIT (2026-12-06, owner asked for proven retention and richer visuals):
#   HOOKS: `.claude/skills/apostolic-shorts/references/HOOKS.md` (hook-stack timing, banned openers, 5 hook tests, frame-1
#   recipes, worked hooks). Evidence with confidence levels: `docs/research/RETENTION_RESEARCH.md`. MEASURE every final with
#   `python3 tools/qa_retention.py final.mp4 src/data/<name>_words.json` (9 checks, ≥ 85/100, no FAIL). After upload, log
#   viewed-vs-swiped (≥ 70 %), average % viewed (≥ 70 %), engaged views and the biggest retention drop (CHANNEL_DIRECTION §8F).
#   FX KIT `src/fx` (guide `docs/FX_KIT.md`, research `docs/research/VISUAL_RESEARCH.md`): time-of-day skies, clouds, fractal
#   ridges + haze, rain/splashes/puddles/wet pillars, lightning, fog/smoke/embers, light shafts, bloom, Fresnel water,
#   Herodian/Roman stone, columns, arches, roof tiles. Test comps FXStorm/FXDawn/FXInterior/FXCity. Use it before hand-drawing.

# ★★ 3D STANDARD (owner, 2026-12-02): BEFORE ANY 3D WORK (Blender set, prop, material, light, camera, 3D render) READ IN FULL
#   `BLENDER_PRO_PIPELINE.md` (repo root; copy in the skill's references/). It is the permanent standard and WINS over every
#   other file on 3D. Also read INTERIORS_AND_3D.md, NATURE_MOTION.md and ACTING_AND_ENVIRONMENTS.md for the scene.
#   Character style: 2D rig characters inside 3D sets (option A). A full-3D character test on one script is planned — not built yet.
#   Blender LTS PINNED: **Blender 5.2 LTS** (5.2.5; supported to July 2028). Owner PC: setup/install_blender.ps1 (portable,
#   %LOCALAPPDATA%\Programs\Blender Foundation\Blender 5.2). Cloud: `pip install --break-system-packages bpy==5.2.5`
#   (Cycles needs `addon_utils.enable('cycles')` — pro_tools does it). Library: blender/library/, scripts: blender/scripts/.
#   MACHINE (Part 0.1, 2026-12-02, setup/machine_report.txt): Win 11, i7-8750H 6c/12t, 16 GB RAM, GTX 1050 Ti Max-Q 4 GB VRAM
#   (+ Intel UHD 630), 117 GB free on C:. Project folder is inside OneDrive: keep blender/renders/ out of sync if it fills up.
#   RENDERER: weak GPU (4 GB, no RT cores) → **EEVEE is the main renderer for animated shots**; **Cycles for stills, backgrounds
#   rendered once behind a static camera (Part 8), hero close-ups and the lookdev benchmark** (GPU via CUDA/OptiX when the scene
#   fits in 4 GB, else CPU 12 threads). Update the NVIDIA driver (installed one is from 2023-03) before GPU renders.
#   Cloud workspace = CPU only, 2 cores: fine for building/previews; 4K finals are slow there (~1 h+ per frame).
#   BlenderMCP = "MCP for Blender" (github.com/ahujasid/blender-mcp, package `mcp-for-blender`; old `blender-mcp` still works).
#   ✅ WORKING 2026-12-02 in cloud chats via the Claude DESKTOP EXTENSION `setup/mcp-for-blender-1.0.2.mcpb` (Settings →
#   Extensions → Advanced settings → Install extension). Tools appear as mcp__remote-devices__MCP_for_Blender__* (look,
#   get_scene_info, execute_blender_code, search_assets/import_asset for Poly Haven). Owner's Claude is the MICROSOFT STORE app:
#   it ignores %APPDATA%\Claude\claude_desktop_config.json (its real file is LocalAppData\Packages\Claude_*\LocalCache\Roaming\
#   Claude\...) and only loads local tools as Extensions; the launcher must RELAY stdin/stdout (inherited stdin closed at once).
#   Debug log: setup/mcp_debug/launcher.log. In Blender press N → "MCP for Blender" tab → Connect. Telemetry OFF.
#   `look` mode=viewport can return a blank image if Blender is behind other windows — use mode=angles/camera instead.
#   Owner currently has Blender 5.3.0 installed (not the pinned 5.2 LTS) — recommend adding 5.2 LTS side by side.
#   Shader cost switches (master_materials.py): AFA_AO_SAMPLES (6), AFA_BEVEL_SAMPLES (4), AFA_EDGE_NORMAL (0 = off).
#   LIBRARY BUILT 2026-12-02: materials/master_materials.blend (44 presets on 23 masters), lighting/<10 rigs>.blend,
#   cameras/camera_rigs.blend, props/<category>/*.blend, sets/lookdev_benchmark.blend. Rebuild: build_library.py.
#   LOOKDEV BENCHMARK 2026-12-02 rendered at 4K (docs/lookdev/2026-12-02/REVIEW.md) — ✅ APPROVED by the owner 2026-12-05.
#   It is now the reference look for 3D sets; the church nave may be built (still follow BLENDER_PRO_PIPELINE.md).

# ★ BEFORE building ANY interior, building, solid 3D object, water or wind scene, READ IN FULL (owner, 2026-12-02):
#   `.claude/skills/apostolic-shorts/references/pack2/INTERIORS_AND_3D.md` (rooms/buildings in real 3D coordinates through ONE
#   camera; Blender Path A or engine/camera.py Path B; sizes; 3-tone shading, contact shadows, thickness; church/cell/upper room/
#   tomb layouts) and `.../pack2/NATURE_MOTION.md` (sums of deep-water waves, Gerstner storms, perspective water, reflections,
#   spring-damper floaters; traveling gusts, spring sway, base-to-tip hierarchy, cloth/hair/flame/smoke). Study the matching
#   sheet/clip in `.../pack2/assets/reference/` first, then use the modules: `engine/water.py`, `engine/wind.py`,
#   `engine/camera.py`, `blender/` (sets + toon/outline render + camera JSON). Never fake perspective by eye.

# ★ ANIMATION STANDARDS v2 — owner, 2026-12-01. READ FIRST. These WIN over every older rule below where they conflict.
Channel name in the owner's new standards: "Apostolic Faith Animated". Default: Shorts 1080x1920, 30 fps, LENGTH 30–55 s CHOSEN PER IDEA (owner 2026-12-06; CHANNEL_DIRECTION.md §9), ElevenLabs VO.
Captions: keep the Jonah v5 bold style (owner: "as of now make that the way you do captions") — see the 2026-12-01 caption rule
in the Corrections log — with v2 changes: NO opacity fades (hard swap + pop 0.9→1.0 over 3 frames), never split a name or set
phrase, 2–4 emphasis words per video, never on faces, safe zone (not in bottom ~22%, right ~15%, top ~8%), match the VO exactly.

## 1. Workflow
1. Word timings first (tools/stt.py). Every cut, punch-in, gesture, caption and SFX is keyed to a word time.
2. Shot list before code: `shotlist.yaml` (id, start/end word, framing EWS/WS/MS/MCU/CU/ECU/insert, angle eye/low/high/overhead/
   dutch/POV/OTS, camera move + easing, characters + expression + action, background layers, transition in/out, SFX).
3. Use shared systems; build a missing module once and reuse it.
4. Draft render → 2 fps contact sheet + full-res key stills → self-QA (section 12) → fix → final.
5. Master audio last: −14 LUFS integrated, true peak ≤ −1 dBTP (two-pass loudnorm), print the measurement.
6. Name renders `<topic>_v<N>.mp4`; keep previous versions.

## 2. Camera
- One reusable virtual camera: keyframed x, y, zoom, rotation (+ optional foreground blur).
- Easing on every move, never linear: easeInOutCubic normal, easeOutExpo punch-ins, easeInOutSine drifts.
- Never fully static: every shot drifts (2–4% zoom or 20–40 px pan).
- Punch-ins on key words: 8–15% zoom over 6–10 frames landing on the stressed word.
- Shake helper (amplitude, frequency, decay), 6–15 frames, for impacts/revelations.
- Motion blur on moves faster than ~40 px/frame. Parallax 3–5 layers (≈0.2/0.5/1.0/1.4); foreground elements sometimes pass the lens.

## 3. Shot grammar and pacing
- Something visibly changes every 1.5–3 s; no shot unchanged > 4 s (wide → medium → close → insert → wide).
- Angle by meaning: low = power/authority (Christ, saints teaching, triumph); high/overhead = smallness/vulnerability; dutch 5–12° =
  chaos; POV = immersion; OTS = listening/teaching; CU/ECU = emotion and key details.
- At least 3 angle types and 4 framing sizes per video. Rule of thirds by default; symmetry only for iconic shots.
- The speaker stays on screen while their words play; cut-aways return within 2 s; never pan a speaker out mid-quote.
- Hook (first 1.5 s): the most striking image, motion + sound on frame 1; frame 1 works as the feed thumbnail. Never a calm wide opener.
- Big action: anticipation → impact (shake + flash or smash to black + SFX) → 4–8 frames slow-mo → reaction.
- Ending (UPDATED 2026-12-05 — HIDDEN ENDING, docs/CHANNEL_DIRECTION.md §5): the payoff is the LAST line; cut 0.3–0.6 s after it
  with the camera still moving; no held tableau, no fade, no wrap-up words; loop into frame 1. Never dead air.
- Callbacks use a new angle/framing; never reuse an identical shot.

## 4. Transitions — plain crossfades are BANNED (except deliberate dream/memory)
Hard cut on the beat (default) · match cut · vertical dive/rise · whip pan with motion blur (8–10 frames) · light flash (2–4 frames
white/gold) · smash to black (4–8 frames + hit) · shatter / page dive / iris wipe (sparingly).

## 5. Character rig and acting
- ARMS (rebuilt 2026-12-01, `src/characters/Person.tsx`): 2-bone IK with a pole vector so elbows point DOWN and back, never up or
  out. Joint limits (`ikLimited`): shoulder ≤ 60° sideways except tagged big gestures (`BIG_POSES`: orans, outstretch, armsUp, cross,
  reach, tambourine, baptize, chop); elbow bends 0–145°, never backward. Rest pose (`idle`): upper arms 5–15° from the torso, elbows
  bent 10–25°, hands near the thighs. Arms are tapered soft curves with a rounded elbow and a cuff (bell cuff for wide sleeves).
  **No chicken-wing arms** (upper arm out at shoulder height with the forearm hanging down).
- HAND LIBRARY (`HANDS`, `<Hand>`): 4 fingers + thumb in poses relaxed / open / point / fist / grip / pinch / bless (Orthodox) /
  pray / cup; each pose picks a default (`handShape` overrides). Hands are drawn about 1/3 of the head width, rotate with the forearm.
- PROPS are held, never floating: pass them with `hold={{l, r}}` — they are parented to the hand and drawn over the palm, under the
  wrapping fingers (grip layering). Books at the chest, lamps by the handle with the elbow down. (`extra` is legacy; don't use it.)
- Faces: every man gets a unique `face` on his Look (eyeGap, eyeScale, eyeShape round/almond/deep, brow, nose dot/long/hook/button,
  stache full/droop/thin, age lines, hollow cheeks). No shared face templates.
- Jointed parts with pivots; never tilt a whole character as one sprite for actions like falling or being thrown.
- Idle life always on: breathing (torso 1.0→1.015 on 3–4 s), blinks every 2.5–5 s (occasional double), ±2° head bob, weight shifts,
  hair/beard/robe follow-through.
- Anticipation, overshoot and settle; squash/stretch only on non-holy cartoon elements; secondary motion.
- Mouths move with the VO whenever a character's own words are spoken or quoted (a frozen mouth on a quoted speaker is a bug).
  LIP SYNC: Rhubarb Lip Sync (`tools/lipsync.sh voice.mp3 script.txt src/data/<name>_mouth.json`) → `viseme` prop (A–H, X).
  ONLY the speaking character's mouth moves: narrator lines → the monk (when on screen); a quote → only the person quoted, only
  during the quote; everyone else closed. Never use the generic `talking` flapping.
- Beat gestures peak on stressed syllables (open palm on questions, down-beat on emphatic words, a small nod on statements, a brow
  raise on "So…" questions), about one every 1.5–3 s for the speaking character, then a recovery back to rest.
- Eyes: characters look at what matters (`lookX/lookY`; `pitch` = look up/down with the head following the eyes); eye darts and
  occasional double blinks are built in. The narrator looks down at his book on calm lines and up into camera on hook/punch lines.
- Gestures with intent, held ≥ 0.5 s. Distinct silhouettes: no two main characters share a face/hair/beard template.
- Background characters act too. Eyes look at what they react to; eyes dart before the head turns.

## 6. Expressions (blend over 4–6 frames; change when the narration's emotion changes)
neutral · worried · afraid · praying · sorrow · relieved · serene authority (Christ default) · compassion · joy · stern.
Christ is never goofy, toothy or grinning; same for the Theotokos and saints. (Rig names: peaceful, concern, awe, solemn, gentle,
relief, surprised, smile — map to these; good characters' inner brows never drop below level.)

## 7. Backgrounds, depth, lighting
No empty voids or flat backdrops; 3–5 parallax layers; ambient motion everywhere; atmospheric perspective; ONE motivated light
source per scene with rim light from it; no unexplained light shapes; vignette (stronger in dark scenes).
SKIN-HUE PROTECTION: scene light must never change a character's skin colour. Darkness overlays are hue-neutral black (`Shade`),
warm glows are drawn BEHIND characters (`Glow`); light changes brightness only (hue within ±5°, saturation within ±10%).

## 8. Color script
Plan the arc per video. Default: sin/danger cold blue-grey → death/depths deep red/brown/near-black → divine intervention darkness
with growing gold → resurrection/resolution warm gold, white, dawn, bloom.

## 9. Captions — see the caption note at the top of this section.

## 10. Audio
**SFX LIBRARY (2026-12-03): run `bash tools/get_sfx_library.sh` first (+ `bash tools/get_sfx_pro.sh` for the PRIVATE Sonniss pro library: horses, crowds, bells, fire, weather, sea, animals, ambiences — attach Noahkc2000/afa-sfx-private first; never commit those files) (3,816 real FilmCow recordings → public/sfx_lib/, not committed); pick sounds via docs/SFX_LIBRARY.md (channel picks table + gaps: horses, crowds, bells, fire, thunder, wind, sea). Prefer these real recordings over code-generated sounds.** **MUSIC: STORY SCORE — THE NEW STANDARD (owner 2026-12-05, testing it "for a while"; supersedes "no music by default"): every new video gets a soft piano + strings cinematic score COMPOSED TO ITS VOICEOVER with ElevenLabs Music — curious hook → building → a soft swell on the key line → tender resolution (owner picked "number 2" of the manger music test; reference: afa-sfx-private/music/manger_score_piano_strings_30s.mp3). `python3 tools/make_score.py NAME --peak "key line" --mood wonder|tension|sorrow|triumph|peace` → pick a variant → `python3 tools/add_score.py premix.wav voice.mp3 score.mp3 out.wav --prefix NAME` (score 20 dB under the voice, ducked 4 dB more under speech, HPF 150 Hz, LPF 8 kHz, 1.5 s fades) → master → `SCORE=1 python3 tools/qa_audio.py final.mp4 NAME`. Effects rules stay the same. Music is chosen for ENGAGEMENT, not an Orthodox-only sound (broad Christian audience, docs/CHANNEL_OVERVIEW.md). Keep the chosen score in afa-sfx-private/music/.** Continuous room tone/ambience matched to each space
under the whole video, crossfaded 300–500 ms at scene changes — never digital silence. Sound effects only for VISIBLE actions,
about 8–12 per minute, 10–14 dB under the VO, high-passed at 120–150 Hz, gentle above ~9 kHz, ducked a further 4–6 dB under speech,
10–30 ms fades on every clip, one shared reverb per space. No generic hits/booms/risers/whooshes on cuts. VO: light 2:1 compression,
mild de-ess. Audio runs to the last frame with a 0.25 s micro-fade (HIDDEN ENDING 2026-12-05; was a ~1.5 s fade). −14 LUFS, TP ≤ −1 dBTP. Pipeline: `tools/sfx_<name>.py` →
`tools/mix_moral2.py` (level rules) → `tools/master_moral2.sh` (master + `tools/qa_audio.py`).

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

## 12. QA checklist (every draft) — run the automated checks on EVERY render:
`python3 tools/qa_retention.py final.mp4 <words.json>` (hook, cadence, mute captions, hidden ending, loop; ≥ 85) ·
`python3 tools/qa_audio.py final.mp4` (silence / effects vs voice / <120 Hz / sustained tones / LUFS+TP) ·
`npx tsx tools/qa_pose.ts <scenes.tsx>` + the `PoseSheet` still (shoulder >60°, elbows up, floating props) ·
`python3 tools/qa_lipsync.py <scenes.tsx>` (who moves their mouth per shot) · `python3 tools/qa_video.py draft.mp4` (static shots
> 4 s, crossfades) · `python3 tools/qa_captions.py <Comp> <frames>` (faces under captions) · 2 fps contact sheet + full-res stills.
2 fps sheet: nothing unchanged > 4 s, ≥3 angles, ≥4 framings · striking moving hook, held payoff end with sound · no crossfade
double exposures, no ghost captions · speakers visible with moving mouths · everyone blinks/breathes, no rigid sprite tilts ·
distinct faces, Christ identifiable without a halo · captions in safe zone, off faces, exact to VO · continuity matches narration ·
section 11 passes · −14 LUFS ±1, TP ≤ −1, no dead air.

## 13. Lessons learned (Jonah v5 review by the owner)
Don't: calm distant opener · crossfades (muddy doubles, ghost text) · rigid cutouts (no blinks/breathing, frozen mouths, whole-sprite
throw) · Jonah and Christ sharing a face template · mostly centred eye-level shots; an 11 s near-static Resurrection shot · big beat
without anticipation/shake/slow-mo/impact; a grinning mascot creature in a dramatic moment · panning Christ out during His quote ·
showing the empty shroud before the narration reaches the resurrection · Christ on an empty beige void · Western chapel; modern
parishioners in 1st-century robes · identical reused callback shot · ending on an empty set with ~1 s silence · audio at −24.6 LUFS.
Keep: clean consistent vector art and colour storytelling · the x-ray cutaway · lightning, bubbles, small details (crab, seaweed) ·
word-highlight captions · theologically precise script choices.

From moral_argument v1_1 (owner's frame-by-frame review): music/pads/an 82 Hz drone under the voice, a final chord louder than the
voice and cut off at the last frame · four holes of digital silence · a sound on nearly every cut, several effects above the voice,
a sub-bass boom · chicken-wing arms, tube arms, blob/circle hands, props floating near hands · the generic mouth flapping (Christ's
mouth moving on narrator lines) · bald St. Basil; Basil and Chrysostom with the same face; one face template for every man · a ring
behind Christ's head · skin colour changing between shots; Basil's cuffs changing colour · an unreadable hook (beige blob + floating
match) · the same monk framing three times · empty board for ~2 s · DNA ghosted over the animals; wolf and deer merged into one blob
· caption on a face in the triptych · shatter ending in a crossfade · green-oval continents · tiny crown fists · a 1.5 s white
page-dive washout · static shots of 3.5–5 s · the light returning as a grey disc and Basil appearing as a ghost · a frozen person
staring ahead instead of looking up · a 1 s white washout after Christ · a floating lamp and a fade to black with a leftover glow.

## Format
- Vertical 1080×1920, 30 fps. Remotion 4 project in `src/`. Compositions: `Episode1`, `CharacterSheet`.
- Preview: `npm run studio` · Render: `npx remotion render Episode1 out/episode1.mp4`
- Stills for review: `node tools/stills.mjs Episode1 out/stills_X 100,200 0.5` (use a NEW folder each time)
- Frame numbers for phrases: `node tools/key_frames.mjs "crash down@0.5"`

## Voice (ElevenLabs)
- Voice ID: `C9fbwSpEaejywLWx722Z` = **Marcus – Classic Audiobook Narrator** (owner pick 2026-12-05, saved in the owner's ElevenLabs account as "Marcus - AFA Narrator"; default in `voiceover/make_voiceover.py`). Model: **eleven_v4** (owner uses v4; "..." pauses work). Old voices retired: `eVbXsk380msCd98VvvmQ` (Brady J), Mark – Natural Conversations (owner's UI voice before; too common).
- Pronunciations (sent as respellings; captions keep the real spelling):
  - "Nyssa" = NISS-uh (sent as "Nissa")
  - "Cyril" = SEER-ul (sent as "Seerul")
- The API key is injected by the cloud network proxy; `.env` holds only a placeholder. The key needs the
  **Text to Speech** permission.

## "Make the voiceover"
1. Save the script to `voiceover/scripts/<episode>.txt` (only the narration text).
2. `python3 voiceover/make_voiceover.py voiceover/scripts/<episode>.txt --name <episode>`
3. `python3 tools/sync_voiceover.py <episode>` → copies MP3 to `public/audio/` and timings to `src/data/`.
4. Before a real voiceover exists: `python3 tools/estimate_timings.py voiceover/scripts/<episode>.txt <episode>`
   writes estimated timings so the video can be built; scenes re-time automatically when the real one is synced.
- Scenes start from phrases in the timings (`tl.at("You know the story")`), never from hard-coded seconds.

## Style rules
- **Characters**: one shared base body (`src/characters/Person.tsx`) for everyone. Big round heads (head scaled 1.3×),
  thick ink outlines (#1B1611), very expressive eyes; the eyebrows + eyelids do most of the acting; simple mouths;
  flat colours with ONE soft shadow tone; period clothing. Characters blink, breathe and gesture.
  Mouths move ONLY while the voiceover is speaking (`talking={tl.speaking(t)}`).
- The other channel's thumbnails are inspiration for the general style only — never copy their characters.
- **Backgrounds**: soft painted look — gentle gradients, blurred cloud blobs, paper grain + light vignette
  (`PaperAndVignette` over every frame).
- **Palette**: gold #C9A227, deep blue #1F3A93, red #9E2B22, ink #1B1611, parchment #EFE3C8 (+ caption gold #E6C65C).
- **Fonts**: Cinzel for titles and name cards; EB Garamond (italic) for quotes; Montserrat ExtraBold for captions.
- **Motion**: calm and warm. Slow camera pans/zooms, 0.5 s crossfades between scenes, no bouncy tech animation.
  Something on screen changes every 2–4 s.
- **Safe zones**: faces, captions and important things above y=1536 (bottom 20%) and left of x≈940.

## Captions (src/components/Captions.tsx)
- 1–3 words at a time, never full sentences. ALL CAPS Montserrat ExtraBold, ~92 px.
- Spoken word in gold #E6C65C, others off-white. Thick dark outline + small shadow.
- Upper-middle, about a third of the way down (top ≈ 560 px).
- Quick "pop" entrance: scale in over 3–4 frames. Nothing slow, bouncy or spinning.
- Emphasis words (bigger + fully gold) only once or twice per video (Ep1: the PHARAOH'S ARMY / DROWNS AGAIN title, CRASH).
- "St." stays with the next word ("ST. PAUL"). Hide captions while a quote is shown on screen.

## Historical accuracy
- Old Testament: New Kingdom Egyptian chariots (light car, 6-spoke wheels, plumed horses), soldiers in linen kilts,
  broad collars, black bob or white headcloth. Israelites in simple robes with head coverings.
- 4th-century Fathers: bare-headed bishops (no mitre) in phelonion (polystavrion) + white omophorion with crosses;
  stone churches with ROUND arches, octagonal sunken fonts, scrolls and codices, clay oil lamps.
- No Gothic cathedrals, no medieval Western monks, nothing modern. NO halos on anyone — not on saints, not on Christ (owner request 2026-11-29).

## Reusable pieces
- Characters: `src/characters/cast.tsx` — MONK (narrator: long grey beard, black klobuk + veil, black riassa,
  wide sleeves, prayer rope), GREGORY, CYRIL, BISHOP, PAUL, ISRAELITE_*, EGYPTIAN, EGYPTIAN_2, EMPEROR, NEOPHYTE.
  Expressions: neutral, smile, surprised, serious, thinking, sad, angry, fear, awe.
  Poses: talking, pointing, scroll, writing, praying, book, carry, staff, reins, armsUp, baptize, blessing, tambourine…
- Props: `src/props/Nature.tsx` (Sky, Cloud, LightRays, SeaBands, WaterWall, GiantWave, SeaBed),
  `src/props/Chariot.tsx` (SideChariot, FrontChariot), `src/props/Objects.tsx` (Scroll, Codex, Lamp, Baptistery, Font).
- Sounds are generated by code: `python3 tools/make_assets.py` (waves, crash, rumble, sink, ripple + paper texture).

## Corrections so far
- Heads were too small → scaled 1.3×. "Serious" softened (it read as angry). Two soldiers in one chariot need
  different looks and spacing. Big titles must fit inside x 30–970.
- Expressions must change subtly and gradually, like a real person: use `expressions={[[time, 'smile'], …]}`
  (each change eases in over ~0.9 s) and `poses={[[time, 'pointing'], …]}` (arms ease over ~0.6 s). No instant switches.
- No tongues / open shouting mouths. Pursuing soldiers use the `determined` expression (firm, closed mouth).
- Clouds lighter: soft dawn tones (Exodus 14: crossing by night, sea returned at daybreak).
- Show supporting elements (e.g. the army in Gregory's scene) only while they're being talked about, then remove them.
- Underwater: the part of a person below the surface is drawn faint and blue-tinted under a water layer.
- Still to do: match the monk to the owner's avatar/banner once those images are uploaded.
- **The flood only hits the Egyptian army.** The Israelites are never flooded or covered: the surging water, sheets and
  waterline stay at the far end behind them (front y ≤ ~1055), and the Israelites are drawn in front of it.
- Daylight look: sunny afternoon (DAY_SKY, sun disc, white clouds, turquoise sea with glitter) — set by the owner.
- Water recipe (researched): depth gradient (hazy far → deep near), several wave rhythms summed, foam only at crests as
  thinning clumps, lit face + shadowed trough per wave, sun glitter. See `src/props/Sea.tsx` and `src/props/Flood.tsx`.
- Voice changed by the owner to `eVbXsk380msCd98VvvmQ` (the earlier voice `zfc8CJQpe8Kqyl0vvCzo` is retired).
- Gregory: no smiling on "they don't come back up" — keep him calm and solemn (owner request).
- Smiles are slight (lower eyelids barely lifted). When the Egyptians are wiped out, people show RELIEF (soft raised brows, relaxed eyes), not a smile. The video fades to deep blue over its last ~1 s (EndFade in Episode1.tsx).


# Patristic Faith Animated — Style Bible

This file describes how every animation for the channel should look and move. Follow it by default unless I say otherwise in a request. When I correct you on something, add the fix as a new rule in the "Corrections log" at the bottom so it never happens again.

The channel covers Bible stories, lives of the Church Fathers, arguments for God, and Orthodox perspectives. The tone is reverent, warm, and contemplative: a storyteller by lamplight, not a cartoon.

> **UNRESOLVED — where this Style Bible differs from the earlier rules above.** Ask the owner which one wins before applying either:
> - Character proportions: earlier rules = big round cartoon heads (head scaled 1.3×); Style Bible = about 7 heads tall, realistic.
> - ~~Captions~~ RESOLVED 2026-11-29: the owner chose captions like the reference screenshots — hand-lettered phrase captions (see "Captions" below).
> - Audio: earlier (owner request for Episode 1) = voice only, no sound effects; Style Bible = soft sacred/ambient music kept below the voice.
> - Look and lighting: earlier (owner request for Episode 1) = sunny afternoon, light clouds; Style Bible = dark candlelit palette with one warm light and a vignette.
> - Expression changes: earlier = ease in over about 0.9 s; Style Bible = about 0.3–0.5 s.
> - Folders: earlier = `src/characters`, `src/props`, `src/scenes`; Style Bible = `characters/`, `backgrounds/`, `props/`, `audio/`, `scenes/`, `renders/`.
> - ~~Workflow~~ RESOLVED 2026-12-01: the owner wants SAMPLES BEFORE every full video (see Corrections log).

## 1. Overall look

* Style: soft 2D illustration with gentle shading, inspired by Byzantine icons but warmer and more alive. Not flat corporate vector art, and not anime.
* Mood: quiet, candlelit, timeless. Calm is the default.
* Palette (use these unless a scene needs something else):
   * Deep brown / near-black backgrounds: `#1E140C`, `#2B1D12`
   * Lamplight amber: `#E8A54B`, `#F2C46D`
   * Icon gold (halos, highlights, borders): `#C9A227`, `#E0BE4A`
   * Robe colors: deep red `#7A1F1F`, deep blue `#1F3A5F`, black `#141414`, cream `#E9DFC8`
   * Skin: warm olive and tan tones (Mediterranean and Middle Eastern people), never gray or pale pink
* Lighting: one warm main light (a lamp, candle, or window). Keep the light coming from the same direction for the whole scene, and put shadows on the opposite side.
* Add a soft vignette (darker edges) to most scenes.

## 2. Reverence rules (always follow)

* Christ, the Theotokos (the Virgin Mary), and the saints are never shown in a silly, slapstick, or mocking way. No exaggerated cartoon reactions on holy figures.
* ~~Christ's halo has a cross drawn inside it. Saints' halos are plain gold circles.~~ SUPERSEDED 2026-11-29: NO halos on anyone (owner request). Ordinary people have no halo either.
* Do not depict God the Father as an old man. In Orthodox tradition, show His presence with light from above, a hand from a cloud, or rays.
* The Holy Spirit can be shown as a dove or as tongues of flame, as in Scripture.
* Demons and evil are shown through shadow, darkness, or shapes, never as gory or frightening imagery.

## 3. Characters

General

* Proportions: about 7 heads tall (realistic, not chibi). Children are about 5 heads tall.
* Hands: 5 fingers, drawn simply. Keep hands relaxed. Never use claw shapes.
* Clothing fits the period: 1st–5th century Roman, Byzantine, or Middle Eastern dress. Tunics, robes, cloaks, sandals. No buttons, zippers, or modern fabrics.
* Once a character is designed, they look the same in every scene and episode: same face shape, beard, robe color, and halo. Keep each design in `characters/` and reuse it. Do not redraw a character from scratch.

Recurring figures (follow traditional icon features)

* Jesus Christ: dark hair to the shoulders, beard, red or purple inner robe with a blue outer robe, no halo (owner request).
* The Theotokos: deep red or maroon veil over a blue dress, three small stars on the veil (forehead and shoulders).
* St. Basil the Great: tall and thin, long dark pointed beard, bishop's vestments.
* St. Gregory the Theologian: older, balding, full white bushy beard.
* St. John Chrysostom: high forehead, balding, short dark-to-gray beard, thin face.
* St. Athanasius: older, white beard, bishop's vestments.
* St. Nicholas: bald on top, short rounded white beard, kind face.
* Bishops: wear the omophorion (a white band with black crosses over the shoulders).
* Monks: black habit, hood up or down. The storyteller monk (from the channel banner) wears a black hood and sits by an oil lamp.
* Church Fathers (all built on the St. Gregory design: vestments (no halo), a beard that fits the saint; robe colours vary per saint — see `src/characters/cast.tsx` and the `FathersSheet` composition):
   * St. Gregory of Nyssa — grey beard, white phelonion, blue inner robe.
   * St. Cyril of Jerusalem — darker beard, white phelonion.
   * St. Basil the Great — tall and thin (draw narrower), long dark pointed beard, deep blue robe, cream phelonion.
   * St. Gregory the Theologian — older, balding, full white bushy beard, deep red robe, cream phelonion.
   * St. John Chrysostom — high forehead, balding, short dark-grey beard, black robe, blue phelonion.
   * St. Athanasius — older, white beard, blue robe, cream phelonion.
   * St. Nicholas — bald on top, short rounded white beard, deep red robe.
   * St. Anthony the Great (monk) — black habit and hood, long white beard, prayer rope.
   * St. Ephrem the Syrian (monk-deacon) — dark habit, thin grey beard, prayer rope.
* Add new characters here as I approve them: [name — description].

## 4. Faces and expressions

* Default expression: calm, peaceful, slight softness around the eyes. Not a big smile.
* Expression set (reuse these, don't invent new ones each time):
   * Peaceful: relaxed brows, mouth closed or slightly open.
   * Joyful: soft smile, cheeks raised a little, eyes slightly narrowed.
   * Grieving: inner brows raised, eyes down, mouth turned down slightly.
   * Stern / warning: brows lowered and level, mouth firm, no snarl.
   * Wonder / awe: brows raised, eyes wide, mouth slightly open, often looking upward.
   * Prayerful: eyes closed or looking down, face relaxed.
* Change expressions gradually over about 0.3–0.5 seconds. Never snap instantly from one to another.
* Blinking: every 3–5 seconds at random intervals. Each blink lasts about 0.15 seconds. Two characters never blink in sync.
* Eyes lead: when a character turns to look at something, the eyes move first, then the head follows a few frames later.
* Lip sync: the mouth moves only while that character is speaking. Use a small set of mouth shapes (closed, slightly open, open, O-shape, wide). Close the mouth fully during pauses.

## 5. Gestures and mannerisms

* Movement is slow and dignified. Holy figures never make rushed, jerky, or flailing moves.
* Idle motion: a character standing or sitting is never frozen. Add slow breathing (the chest and shoulders rise slightly on about a 3–4 second cycle) and very small sways.
* Common gestures:
   * Blessing: right hand raised, fingers forming the traditional blessing shape.
   * Teaching: one hand open, palm slightly up, moving gently with the speech.
   * Prayer: hands together at the chest, or arms raised slightly with palms up (orans).
   * Holding a book or scroll: held against the chest or open in front.
* Use basic animation principles: a small anticipation before a big move, ease-in and ease-out on all motion (no constant-speed movement), and robes and hair that keep moving a moment after the body stops (follow-through).
* Walking: slow and steady, with a subtle robe sway.

## 6. Backgrounds and settings

* Build backgrounds in layers (far, middle, near) and move them at slightly different speeds when the camera moves to create depth.
* Common settings:
   * Monastery cell: stone walls, a small arched window, a wooden desk, an oil lamp, a shelf of codices.
   * Church interior: arches, hanging lamps, icons on the walls, gold accents, incense haze.
   * Desert: warm sand, rocky hills, a pale sky, heat haze.
   * Ancient city (Rome, Constantinople, Alexandria, Jerusalem): stone columns, domes, tiled roofs, market stalls.
   * Galilee / Holy Land: hills, olive trees, fishing boats, the sea.
* No anachronisms: no glass bottles, modern lamps, clocks, paper sheets, eyeglasses, or printed books in early scenes.
* Add gentle ambient motion: flickering lamp flames, drifting dust in light beams, slow-moving clouds, incense smoke.

## 7. Objects and props

* Objects rest on surfaces with a soft contact shadow underneath. Nothing floats unless the story calls for it (a miracle, a vision).
* Keep sizes realistic compared to people: an oil lamp fits in a palm, a codex is about the size of a modern hardcover book, a scroll is about forearm length.
* Common props: clay oil lamps (small flame at the spout), codices (bound books with leather or wood covers), scrolls, wooden crosses, icons, censers with smoke, prayer ropes, bread and wine, fishing nets, shepherd's staffs.
* Lamp and candle flames always flicker slightly and cast warm light on nearby faces and surfaces.
* Light objects nearest the light source most brightly, matching the scene's main light direction.

## 8. Camera, scenes, and timing

* Camera moves are slow: gentle push-ins, slow pans, soft parallax. No fast whip pans or shaky cam.
* Transitions: crossfades or fades through black by default (about 0.5–1 second). No flashy wipes or spins.
* Hold each shot for at least 3 seconds unless the narration moves faster.
* Animation should follow the narration: when the voiceover names a person or object, show it at that moment.
* Leave a short beat (about 0.5 seconds) after important lines before cutting.

## 9. Formats

Shorts (current focus — AI voiceover)

* 1080×1920 (9:16), 30 fps.
* Hook in the first 2 seconds: a striking image or question on screen right away.
* Keep important visuals and text out of the bottom 20% and the right edge, where YouTube's buttons and captions cover the screen.
* Length: under 60 seconds unless I say otherwise.

Long-form (later — my own voice)

* 1920×1080 (16:9), 30 fps.
* Same style rules. Slower pacing is fine.

## 10. Text and captions

* Title and caption font: a clean, classic serif (such as Cinzel for titles and EB Garamond or Lora for captions). [Change once I pick fonts.]
* Caption color: cream (`#E9DFC8`) with a soft dark shadow for readability.
* Show Scripture references as small text (for example, "John 1:1").
* Keep on-screen text short: a few words at a time.

## 11. Audio

* Sync all animation to the voiceover file timing.
* Background music: soft, sacred, or ambient (chant-like or strings), kept well below the voice.
* Use only music and sound effects I have rights to use (royalty-free or licensed). Ask me if you're unsure of the source.

## 12. How to work with me

* Before building a full video, give me a short scene list (shot by shot, matching the script) for approval.
* Render one still frame of a new character or setting for my approval before animating it.
* Reuse existing characters, backgrounds, and props from the project folders before making new ones.
* Keep files organized: `characters/`, `backgrounds/`, `props/`, `audio/`, `scenes/`, `renders/`.
* When I correct something, fix it and add the rule to the Corrections log below.

## Corrections log

Add a new line each time I correct something, with the date:

* [2026-11-29] Captions are hand-lettered phrases like the owner's reference screenshots (Bible Fix style): a short phrase (about 3–7 words, 2–3 lines) at a time, dark ink #1B1611 with a cream outline, Patrick Hand ~100 px, the spoken word in red #9E2B22, key lines/emphasis in red Permanent Marker capitals, upper part of the screen (top ≈ 350 px), quick 3-frame pop. Name cards sit above the captions (y ≈ 250).
* [2026-11-29] Add the St. Gregory design (halo, vestments, fitting beard) to many Church Fathers; colours may differ per saint but the beard and robe must suit each saint.
* [2026-11-29] Overall look moves toward the reference videos: warm paper tint, hand-drawn line wobble ("boil", ~10 fps) over the scenes, hand-lettered text. Painterly AI-art quality needs AI images; the code route gives a simpler, consistent version.
* [2026-11-29] Never draw halos on anyone's head (saints, Christ, anyone). `SHOW_HALOS` is false in `src/characters/Person.tsx`.
* [2026-11-30] Facial expressions must match the moment — never sinister or "plotting". For good/holy characters the INNER ends of the eyebrows must never drop below level (that reads as scheming/angry). Do NOT use `serious`, `angry`, `determined` or `fear` on them; use:
  `peaceful` (calm default), `solemn` (reverent seriousness), `concern` (worried but trusting — inner brows RISE), `awe` (wonder), `smile` (slight), `relief`.
  Don't smile during solemn or judgment moments (e.g. the door shutting before the flood). Avoid the `praying` pose in wide shots (reads as folded/crossed arms); arms at the sides (`idle`) instead.
  Before rendering, crop full-size close-ups of every face at each expression change and check them against what is happening in the story.
* [2026-11-30] Staging: characters never block the action (e.g. Noah stands beside the ramp, not in front of it); people never walk through each other; important animals/props are large enough to read; no symbolic action that looks odd (e.g. a spear stabbing an empty cross).
* [2026-11-30] Eyes: the owner compared five eye styles (`EyeOptions` composition) and chose to KEEP the current `storybook` eyes (glossy dark ovals with a highlight). Don't switch eye styles unless asked; `iris`, `lidded`, `soft` and `almond` stay available as options.
* [2026-11-30] No borders: the manuscript-page frame at the start/end was removed (the video opens full-screen), and Living Icon cards have no red/black frame lines (gold mosaic, green ground and red name only).
* [2026-11-30] "And the door is Christ": show Christ by Himself in soft light (not standing in front of a church door).
* [2026-11-30] Saints on icon cards: moderate, adult smile (`gentle` expression), adult head proportions (headScale 1.0), lighter cheek blush on bearded men — never "kiddish".
* [2026-12-01] People walking AWAY from the camera (e.g. toward a church) must be drawn from behind (`back` prop on `Person`: no face, hair or head covering over the back of the head, veil over the back) and get smaller as they go. Never move a front-facing character upward — it reads as walking backwards.
* [2026-12-01] SAMPLES FIRST: before rendering any full video, send the owner samples and WAIT for approval:
  (1) still frames of every changed moment (and every scene for a new video), and (2) a short sample clip of the changed moment(s),
  rendered with `npx remotion render <Comp> out/sample.mp4 --frames=START-END` and finished with `tools/finish_video.sh`.
  Only render the full video after the owner says it looks good.
* [2026-12-01] Back views must be realistic: a mantle/headcloth is ONE piece of cloth that sits on the crown, follows the round of the head, narrows onto the shoulders and falls straight down the back with soft folds (never a flat box flaring out around the head); it covers the shoulders and upper arms (drawn over the arms, hands show below); a headcloth shows its cord around the back of the head. Bare heads show ears and a natural hairline that tapers behind the ears and curves at the nape (never a bowl/helmet).
* [2026-12-01] Front views of mantles/headcloths match the back views: the cloth sits on the crown, frames the face (forehead and cheeks, inner edge in shadow), falls down both sides of the head onto the shoulders (drawn over the upper arms), and behind the head follows the head/shoulder shape — never a flat panel flaring out. Mantle ends hang a little way down the chest; headcloths show a two-turn cord. Sample sheet: `HoodSample` composition.
* [2026-12-01] Owner asked for "the most popular caption style" for clip-based videos (Jonah): bold white ALL-CAPS Montserrat ExtraBold, thick black outline, spoken word in yellow #FFD93B, max 2 words / 12 characters per caption, size ~98, placed just below the middle (top ≈ 1180). Use `Captions` with `options={{maxWords: 2, maxChars: 12}} top={1180} size={98} highlight="#FFD93B" base="#FFFFFF"` (see `src/JonahEdit.tsx`).
* [2026-12-01] REAL-WORLD LOGIC CHECK before every render (owner: "these are no-brainer mistakes"): animals/fish move in the direction they face (a leaping fish travels nose-first: nose up leaving the water, nose down entering, splash at both ends); things fall downward and land; lightning stays in the sky behind objects; costumes fit the person (no imperial insignia on Christ: He wears a red chiton with a blue HIMATION draped over the left shoulder, `himation` on the Look); tombs of Christ's time are cut into rock hillsides; people face what they look at or walk toward. Use camera zooms to show small important details (e.g. zoom into Jonah inside the fish).
* [2026-12-01] Boats float IN the water: half or more of the hull sits below the surface (use `Ship`'s `water` prop, which tints the submerged hull). Ships match the period: for Jonah, a Phoenician round merchant ship (curved stern post with goose head, steering oar, wicker rail, square sail with brails, amphorae). Short hair must end above the ears with ears showing; beards start on the cheeks (no dark "boxes" down the sides of the face).
* [2026-12-01] Action beats are shown in full, step by step (e.g. Jonah goes completely under, pops his head up, then the whale breaches nose-first and swallows him). Light comic touches are welcome in happy moments (whale wink and spout, seaweed on Jonah's head, a crab walking sideways) but never on holy figures.
* [2026-12-01] Water edges are ONE smooth solid line that rides the waves (never dashed lines). The owner liked the storm sea with the half-submerged boat.
* [2026-12-01] No checkered/mosaic pattern fills for large backgrounds (they read as pixelated). Icon scenes use a smooth gold gradient sky, soft light rays, faint sparkles and terraced icon mountains on both sides.
* [2026-12-01] Use camera moves to make videos more gripping (owner approved): a sharp vector camera `Shot` (keys `[time, centreX, centreY, zoom]`, eases smoothly, never shows past the edges; see `src/jonah/JonahScenes.tsx`). Recipes: push in on a face at a dramatic beat; follow the action (dive, catch, splash) then pull back wide; zoom in on small important details (a leaping fish, chains snapping); tilt-up reveals (start tight on the ground/gates, rise to the main figure); start close on a face and pull back to reveal a place; slow push into a doorway on the closing line.
* [2026-12-01] Captions for code-drawn Shorts (owner: "do it how you'd have it for best engagement"): bold white ALL-CAPS Montserrat ExtraBold, thick black outline, spoken word yellow #FFD93B, max 3 words / 12 letters, size 112 with auto-shrink so letters are never cut off, upper third (top ≈ 430: below YouTube's top bar, above faces). One or two emphasis words (Jonah: SWALLOWED, RISEN). Use `Captions` with `options={{maxWords: 3, maxChars: 12, emphasis: [...]}} top={430} size={112} highlight="#FFD93B" base="#FFFFFF"` (see `src/jonah/JonahCode.tsx`). Camera zooms must keep faces below y ≈ 600 and nothing white (clouds) behind the captions; check a frame every 0.5 s before rendering.
* [2026-12-01] SIGNATURE THUMBNAIL FORMAT (owner wants one consistent, non-clickbait style for every video): dark background with ONE warm light source lighting ONE big face (the storyteller monk by his lamp, a saint, or Christ), eyes to the viewer; an honest question/claim in bold Montserrat ExtraBold caps with thick black outline: lead-in words white, the KEY word huge in caption yellow #FFD93B; (cross mark REMOVED 2026-12-05 — no Orthodox cross on thumbnails); no arrows, red circles, shock faces or fake promises. Template: `src/moral/MoralThumb.tsx` (composition `MoralThumb`).
* [2026-12-01] (SUPERSEDED 2026-12-05 by the STORY SCORE rule below) NO MUSIC BED by default (owner: the music made it "too intense / too loud"): voice + quiet sound effects only. Master with `BEDVOL=0 FXVOL=0.4 tools/master_short.sh <render> <final> <voice> tools/sfx_<name>.py <name>` (still -14 LUFS, TP <= -1). Only add music if the owner asks for it on a specific video.
* [2026-12-01] Storybook faces add a slight built-in smile to every mouth (even `solemn`). For Christ on the cross, the dead, or any moment where a smile would be wrong, use the `repose` expression (short level mouth). Check every holy face at full size for unintended smiles before rendering, in the video AND the thumbnail.
* [2026-12-01] An "I don't know" SHRUG (owner's reference images) = elbows out to the sides in a V, forearms angled up and out, hands wide at chest height with PALMS UP, shoulders raised, unsure face (`shrug` pose + `concern`) — never arms raised high overhead or flapping.
* [2026-12-01] Held books never have a hand through the cover: a book held in one hand RESTS ON THE PALM (icon style), the fingers wrap over its bottom front edge, and a strip of page edge shows its thickness (`GospelHeld` in `src/moral/MoralV2Scenes.tsx`). Check every held prop at full size. Don't add arm gestures a moment doesn't need (someone looking up into the light keeps his arms relaxed). Frozen frames of a character (e.g. the shatter triptych) must show a natural rest pose, not a mid-gesture frame. Landscapes: layered clouds, snow-capped peaks with lit/shadow faces, atmospheric haze, darker mid ridges.
* [2026-12-01] VOICE GLITCHES: check every sentence's speaking speed (letters per second from the word timings) against the whole VO; a sentence much faster than the rest (moral v4: 20 vs 12 letters/s) sounds rushed and glitchy. Fix by re-generating ONLY that sentence with ElevenLabs (same voice + model, `previous_text`/`next_text` for natural flow, a few seeds), check the transcript with tools/stt.py, splice it into the silences around the original so nothing else moves, update the word timings and re-run Rhubarb. Keep the original as `voice_v1_original.mp3`.
* [2026-12-01] SHATTER transitions flow straight into the next shot: shards burst outward fast and fall away, the NEXT shot shows through the gaps (never black behind the shards), and every shard has left the frame before the cut.
* [2026-12-01] Backgrounds need PERSONALITY, not empty voids (owner request): give every space small living details that fit it — a night city gets a moon, stars, drifting clouds, windows switching on/off, a blinking antenna lamp, a far plane; a crypt gets stone courses, wall niches (small icon, stacked codices), a cobweb, flagstones, an incense thread; a study gets shelves of scrolls and codices with dust in the light. Reusable pieces: `src/moral/MoralBackgrounds.tsx` (`NightCityLife`, `CryptDetails`, `ScrollLibrary`). A "darkness" beat is never pure black: keep a fading ember and a curl of smoke.
* [2026-12-02] HANDS IN CLOSE-UPS must belong to someone: never draw floating fists. For an overhead insert (hands on a book/table), show the person leaning over from the top of frame (head/hat, shoulders, beard tip) with sleeves of natural length from the shoulders (`Sleeve`), open hands resting flat (`open`), `grip` only while actually holding an edge. Books close properly: the left leaf swings over the spine (`OverheadCodex`). Hand size about 1/3 of a page width.
* [2026-12-02] POINTING at a place: the `pointing` pose with the index finger aimed at the target (e.g. the church door), the character looks at it first, then turns back to the viewer on the key word while still pointing; anything carried goes in the OTHER hand, hanging naturally by its handle (`ClayLampHeld`). The prayer rope is only drawn when the left hand is free. Churches at the end: `ByzantineChurch` (stone-and-brick facade, starred blue dome on a windowed drum, three-bar cross, bell gable with a swinging bell, glowing windows, door lantern, lit steps) with cypresses and a lit village behind.
* [2026-12-02] ARM LENGTH in close-ups (owner: the long arms "don't look accurate or proportional"): show only what a real person would see — for hands on a book, use a POV insert (the reader's own forearms coming in from the BOTTOM of frame), with about 1.5–2 hand-lengths of forearm visible, never long tubes reaching across the frame. Page turns: the hand pinches the bottom-outer corner, carries the page just past the spine and lets go (the page falls the rest of the way with a slight curl, text on both sides), then the hand returns to rest; the other hand holds the book open. A soft page-turn sound on each turn.
* [2026-12-02] ABSTRACT IDEAS NEED A VISIBLE COMPARISON (owner: the plumb line read as "an arrow"): don't rely on a symbol viewers may not know. Show the idea happening — e.g. "measuring evil against Someone" = a crooked, leaning, cracked wall appears on "evil", the straight plumb line drops from the light beside its foot on "measuring", the gap between them glows red, then the person looks up to the light on "Someone".
* [2026-12-02] REACTIONS MATCH THE WEIGHT OF THE MOMENT: a realization about God, sin or conscience is sober and thoughtful, never joyous — worried (`concern`) → "hmm" (`thinking`, mouth closed) → quiet wonder looking up (`wonder`: raised brows, open eyes, closed level mouth). No open-mouthed surprise or smiles in these beats.
* [2026-12-02] CHRIST'S EYES must not sparkle (owner: "sometimes Christ's are literally sparkling and it gives a strange vibe"): his storybook eyes use a softer, smaller highlight and no second sparkle dot (`face.shine: 0.3` on `CHRIST` in cast.tsx; other characters keep the default). Keep it on every Christ look (CHRIST_CROSS, CHRIST_RISEN inherit it).
* [2026-12-02] PERIOD DRESS: `crowdLook()` is MODERN clothing (hoodies, trousers) — use it only for present-day church scenes; ancient crowds use the ISRAELITE_* / period looks.
* [2026-12-03] WATER AND BOATS ALWAYS REALISTIC (owner: the 0:14 harbour "looks more cartoonish than the water animations we talked about"): every sea/harbour/river uses the nature engine (perspective Sea, glitter, spring-floating boats IN the water, foam line) — `engine/demos/alexandria_harbor.py` is the model; never flat 2D waves.
* [2026-12-03] NO BORDERS/BOXES (owner: "there's a border around it"): no dark scrim box behind captions, no boxed title or name cards — outlined lettering with a soft shadow instead. Never show the same name as both a caption and a card.
* [2026-12-03] CHRIST'S ARMS AND FACE (owner): (1) blessing as in the icons — `pose="iconBlessing"` with the Gospel in the OTHER hand `hold={{r: <GospelHeld/>}}` (the figure's right hand blesses; the old `blessing` pose was mirrored and left His right arm bent across His body). Never leave a holding-pose hand empty (an "invisible book"). Resting arms hang relaxed (≈[±92, −245]), never bent at the hip. (2) Christ barely smiles: `face.smile: 0.25` (scales every mouth upturn incl. the storybook built-in smile) and a slightly longer face `face.long: 1.06`. (3) His EYES are the same as everyone's (owner 2026-12-03 — supersedes the 2026-12-02 "softer shine" rule; no `shine`, no `almond`). (4) A raised arm must never be hidden under a headcloth/mantle: bare-headed looks for characters who reach up.
* [2026-12-03] TEACHING DIAGRAMS MUST BE CLEAR AT PHONE SIZE (owner: the Arius "glorious" beat was confusing; apply the clearer version to EVERY scene about Christ's nature): a title naming whose view it is (ARIUS TAUGHT: / NICAEA: / "SIMILAR" MEANS:), big labels on BOTH sides of the dividing line (GOD · UNCREATED / CREATION · MADE), the key figure in its OWN empty slot (never on top of other figures), one visible action per spoken word (drop on "created", pedestal + rays on "glorious", bump against the barrier on "not God"), and one verdict label (✕ NOT GOD / ✓ FULLY GOD / ✕ NOT QUITE GOD). Keep camera zoom ≤ 1.1 so edge labels are never cut. `LineDiagram` in src/iota/IotaScenes.tsx is the model.
* [2026-12-03] LONG BEARDS FALL IN FRONT OF RESTING ARMS — IN EVERY VIDEO, not just thumbnails (owner: "remember this for later videos … so nothing looks unrealistic"). It is now AUTOMATIC in `<Person>` (`src/characters/Person.tsx`): an arm resting or held out to the side goes BEHIND the beard (the beard is redrawn below the chin over its sleeve); an arm whose hand is raised in front of the chest (blessing hand near the body, Gospel/book at the chest, praying) stays ON TOP. Don't turn it off (`beardOverArms={false}`) without a reason. General rule behind it: before every render, check WHAT IS IN FRONT OF WHAT like in real life (beards over chests and resting sleeves, hands over held props' backs, mantles over shoulders, feet on the floor, people behind foreground objects). QA sheet: composition `BeardLayerTest`.
* [2026-12-03] SACK1204 v3 REVIEW (owner) — apply to every video:
  (1) TEXTURES: flat fills read as cheap. Use the texture library (`tools/make_textures.py` → `public/textures/tile_*.png`; `src/components/Tex.tsx`: `TexPath`/`TexRect` + `FormShade`) for marble, brick, ashlar, flagstone, plaster, roof tiles, wood, grass, dirt, gold mosaic, mail, cloth, grime and cracks, then shade for form. Animals use the realistic `Equine` (4-beat walk, planted hooves, muscle lines) in `src/sack/SackSets.tsx`.
  (2) SOLEMN SPEAKERS (patriarchs, popes apologising): NO `warm` expression (its lifted lower lids look creepy); use `solemn` (no lower-lid lift) with `face.smile` ≈ 0.2, and very few expression/pose changes (idle → one explain gesture → idle).
  (3) HOOK = SHOW THE SUBJECT BEFORE THE TWIST: on "the greatest Christian city" show the city in glory for about a second (Hagia Sophia, column, aqueduct, walls) with a place stamp, set it on fire on "looted", then tilt down to the army; don't hold on a single prop (the shield) for more than ~1.4 s.
  (4) FRAME WIDE ENOUGH FOR THE ACTION TO READ: zoom out so tools, animals and whole actions are visible; punch in only on the key word. Check the camera clamp (max centre y = 1920 − 960/z) — a punch target near the bottom of the world gets clamped onto a face; move the subject up instead.
  (5) TOOL ACTIONS ARE TWO-HANDED AND LAND ON THEIR TARGET: an axe/war hammer is held by both hands on the haft (`AxeHeld` in hold, upper hand = the other hand), raise (anticipation) → fast strike with blur → impact exactly on the object (flash, shake, chips) → recoil. Work out the strike pose so the head lands on the object top within arm reach (~190 rig units from the shoulder). Breakage happens in steps: crack → split → halves fall to the floor → pieces scatter → dust.
  (6) SHOW STATES, NOT JUST ACTIONS: "stripped it bare" = the full wall (icons in silver, plates, lamps) being prised/carried away, then a hard cut to the SAME wall bare (pale marks, empty hooks, dust).
  (7) TIME JUMPS NEED A CLEAR DEVICE: a year counter (1204 → 2001, "797 YEARS LATER") over the same place ageing (dust, cobweb, sweeping sunbeam), not an unexplained new room.
  (8) BURNING CITIES must read at phone size: red sky, fire glows and flame tongues along the whole skyline, soft blurred smoke columns (never hard ellipse blobs), embers; frame the city, not empty sea (`engine/demos/sack_fleet.py burn`).
  (9) WINDOW VIEWS get real detail (sky, hills, city blocks, landmarks — `AthensView`), and endings get detailed buildings and grass (textured lawn + swaying blades + flowers + path).
  (10) SOURCES: when the network blocks a source site, verify with web search results from other sites and give the owner the original links; tell them the domains can be added to the environment's allowed hosts.
* [2026-12-03] HOOK FRAME 1 (owner approved the sack1204 v4 opening: "that is perfect"): frame 1 shows the WHOLE paradox/stakes in one image — a character's face looking straight at the viewer + the key symbol + the place (crusader over his red-cross shield, Hagia Sophia burning behind with its cross still on the dome); the main subject is a dark, crisp shape against a bright background (strong value contrast, no glow wash); a VISIBLE action with its sound on frame 1 (shield snaps up + clank, embers, smoke), a punch-in within ~0.7–1 s, and the first frame works as the thumbnail. Shields seen from the FRONT never show a hand (they're held by straps on the back) — `KiteShieldPro` in src/sack/SackScenes3.tsx (painted wood, chipped cross, gouges, iron rim, rivets, curved shading). Make the opening match the ending for a loop.
* To save the owner's usage: for small changes, re-render ONLY the changed frame ranges (`npx remotion render <Comp> out/seg.mp4 --frames=A-B`) and splice them into the previous render with ffmpeg trim+concat (check the frame count matches), then re-master.
* [2026-12-04] SOUND EFFECTS LIBRARY (owner: "use the FilmCow sound library"): recorded effects come from the FilmCow Royalty Free SFX Library (free, commercial use OK, no credit needed; licence notes in LICENSES.md / docs/SFX_LIBRARY.md). NEVER commit the raw sound files (public repo). Trim only the clips a video uses into `public/sfx_lib/<video>/` (git-ignored) with a `tools/prep_sfx_<video>.sh` script (see `tools/prep_sfx_manger.sh`), load them with `load()` in `tools/sfx_<name>.py` (see `tools/sfx_manger.py`), keep the same filtering/level rules, and synthesise only what the library lacks (it has no animals or quills). Useful finds: `ambience - swamp` (night insects), `ambience - dripping water 2` (caves), `fiber bundle moved` (hay/straw), `clothes ruffle`/`clothing movement` (cloth), `paper handled`, `ding 2` (soft bell glint), soft `clicky button`s. The full pack re-downloads free from filmcow.itch.io/filmcow-sfx.
* [2026-12-04] ZOOM-THROUGH SHOTS (cave → Earth → space) must never ghost: the closer level is drawn as a SOLID patch whose mask shrinks with it (a little window at its spot on the wider level), never a big half-transparent veil over the next level (qa_video flags it as a crossfade).
* [2026-12-04] MANGER v1 REVIEW (owner): (1) DISTANT BUILDINGS STAND ON THE GROUND: a village is built on its OWN hill with one ground terrace per house row drawn in front of that row's bases (never boxes floating above a ridge or standing on "stilts"), and gets period detail (1st-century Judea: flat roofs with parapets, beam ends, small high windows, low arched doors, an outside stair, an upper room, olive trees/cypress, an oven smoke curl; no domes or towers) — `Village` in src/manger/MangerSets.tsx. (2) ANIMALS' NECKS/BODIES CONTINUE OUT OF FRAME or behind scenery — never end in a visible cut edge (check the left/right edges of every shot). (3) NO SHAPES THAT COULD READ AS INAPPROPRIATE: a hand holding a finger must show context — the WHOLE adult hand (sleeve, knuckles, folded fingers, thumb, the nail at the tip), the baby's face in the shot, the baby's hand coming out of the swaddling and gripping near the fingertip; never a lone horizontal finger in a small fist with a bare forearm. Check every close-up of hands/props for accidental shapes at phone size before rendering.
* [2026-12-04] REALISTIC HANDS IN CLOSE-UPS (owner: Mary's hand "looked like a wooden hand"): no dark ink lines inside a hand (no tendon lines, knuckle arcs, heavy creases) — form comes from ONE soft blurred shadow tone + a soft highlight; at most faint creases in a skin shadow tone. Size hands to the person (a young woman: slender finger, narrow wrist, fingertip-to-wrist ≈ 1.4x a newborn's head); folded fingers show as gentle bumps on the outline, not separate sausages; a small almond nail. Babies' fingers are tiny and soft. Model: `FingerGrip` in src/manger/MangerScenes.tsx.
* [2026-12-04] THUMBNAILS — THE STANDARD (owner: "an engaging thumbnail which I want every time I ask for a thumbnail"): every thumbnail follows `.claude/skills/apostolic-shorts/references/THUMBNAILS.md` and uses `src/components/ThumbKit.tsx` (model: `src/manger/MangerThumb.tsx`): the video's paradox/stakes in ONE image, ONE big warm-lit face looking at the viewer (readable at 180 px wide), a dark background with strong contrast, an honest 2-line question that ADDS to the title (white lead-in + huge yellow key word, top third), no cross mark (2026-12-05); check at feed size and the face at full size before sending.
* [2026-12-04] THUMBNAIL TEXT (owner: "do big channels use text… we could do better"): research — Shorts thumbnails don't show in the swipe feed (frame 1 does; the custom thumbnail shows in channel grid/search/subscriptions); big channels use 0–3 words. So: AT MOST 3 WORDS, ideally a 2-word paradox the PICTURE proves, and the picture must intrigue with the words covered. Model now `src/manger/MangerThumb2.tsx` ("NEWBORN. / ALMIGHTY?" over the baby's tiny raised hand under a galaxy). Details in THUMBNAILS.md §0.
* [2026-12-05] THUMBNAIL v3/v4 (owner): (1) MAKE THE HOLY FIGURE RECOGNISABLE — zoom out enough to show what identifies them (the Christ Child lying IN a carved stone manger with hay, the ox and donkey beside Him), not a close-up of an anonymous baby. (2) BODY PARTS SIZED TO THE PERSON — a newborn's hand is about 0.45 of His head height and the forearm about 0.5: short, chubby, a soft wrist roll, broad palm, short tapering fingers splayed a little when reaching, the arm coming free of the swaddling near the chest. Never adult-length limbs on a baby. Model: `RaisedHand` in src/manger/MangerThumb2.tsx.
* [2026-12-05] STORY SCORE — THE NEW STANDARD (owner 2026-12-05, testing it "for a while"; supersedes "no music by default"): every new video gets a soft piano + strings cinematic score COMPOSED TO ITS VOICEOVER with ElevenLabs Music — curious hook → building → a soft swell on the key line → tender resolution (owner picked "number 2" of the manger music test; reference: afa-sfx-private/music/manger_score_piano_strings_30s.mp3). `python3 tools/make_score.py NAME --peak "key line" --mood wonder|tension|sorrow|triumph|peace` → pick a variant → `python3 tools/add_score.py premix.wav voice.mp3 score.mp3 out.wav --prefix NAME` (score 20 dB under the voice, ducked 4 dB more under speech, HPF 150 Hz, LPF 8 kHz, 1.5 s fades) → master → `SCORE=1 python3 tools/qa_audio.py final.mp4 NAME`. Effects rules stay the same. Music is chosen for ENGAGEMENT, not an Orthodox-only sound (broad Christian audience, docs/CHANNEL_OVERVIEW.md). Keep the chosen score in afa-sfx-private/music/.
* [2026-12-05] NARRATOR VOICE = MARCUS FOR ALL VIDEOS FROM NOW ON (owner wanted a more unique storytelling voice than Mark – Natural Conversations, the library's most-cloned voice): `C9fbwSpEaejywLWx722Z` "Marcus – Classic Audiobook Narrator" on **Eleven v4**, saved to the owner's account as "Marcus - AFA Narrator". Owner did NOT like Jon (Warm & Grounded Storyteller). For a voice nobody else has later: Voice Design (API key now has Voice Generation + Voices Write) — several descriptions, audition over the story score.
* [2026-12-05] NEW DIRECTION "FOR EVERY CHRISTIAN" + HIDDEN ENDINGS (owner: "this is the new normal"): see docs/CHANNEL_DIRECTION.md (wording table, topic mix, political guardrails, hidden-ending checklist) and docs/VIDEO_IDEAS.md. Tools changed to match: make_score.py composes an UNRESOLVED last section by default (`--ending resolve` = old tender resolution); add_score.py `--end-fade 0.25 --start-fade 0.3`; mix_moral2.py `END_FADE=0.25`. Open questions for the owner (don't change until he decides): three-bar cross channel mark → plain cross; the narrator monk on screen; plain Greek cross on Byzantine domes; channel name.
* [2026-12-05] RETENTION ENGINE (owner: "I'm really stressing it" — hooks, retention, pacing, mute viewing, comments, rewatches, not brainrot): docs/CHANNEL_DIRECTION.md §8. New tools: `tools/qa_pacing.py` (first word, hook length, dead air, pace, context dumps, wrap-up words, end timing) and `tools/tighten_vo.py` (shortens pauses > 0.40 s, keeps chosen dramatic pauses, shifts word timings exactly; re-run Rhubarb after).
* [2026-12-05] LENGTH PER IDEA (owner: "I want this to be what you do going forward"): every /engage includes a length examination — beats needed → the shortest 30–55 s length (range changed from 30–60 to 30–55 s on 2026-12-06) that delivers the payoff credibly, explained to the owner (CHANNEL_DIRECTION.md §9). The owner records the ElevenLabs audio from the plain script (words and punctuation only) and sends it back.
* [2026-12-05] SAMPLES WAIVED (owner, canon video: "i dont need samples just follow what you know with precision, be meticulous and put alot of effort into each video … render this one now with no stops"): build, run the FULL self-QA (stills sheet, full-size crops, qa_pacing/qa_pose/qa_lipsync/qa_video/qa_captions/qa_audio, 2 fps contact sheet), fix, re-render only changed ranges, and deliver the final without stopping for approval. Supersedes the 2026-12-01 samples-first rule unless the owner asks for samples again.
* [2026-12-05] WRITING AT A DESK — ARMS REST ON THE DESK (owner, canon v1: Justin's and Athanasius's arms "are falling through the table and bent kinda weird"): never draw the writer behind a thin desk strip and paste hand circles on top. Use the layered desk: room → `<Person layer="body">` (no arms) → a DEEP desk top (back edge just under the chest, front edge lower, wood texture; `DeskTop` in src/canon/CanonScenes.tsx) → paper/inkpot/lamp ON the surface → `<Person layer="arms">` (whole arms drawn over the desk). Hand targets `deskHands()` ≈ l [−75, −290], r [70, −288] (elbows bend outward 40–55° for every build; check new targets with ikLimited): forearms lie on the desk, elbows out and down, the writing hand on the sheet, the other hand flat holding the paper. Keep place labels off the arms (they moved up to just under the captions).
* [2026-12-05] ESTABLISHING SHOTS OF A PLACE NEED REAL DETAIL (owner, canon v1 Nicaea: "too simple… more effort on the detail to give the scene more feel"): flat colour bands are not enough. Build the place: 3+ hill ranges with lit/shaded faces and haze (farthest palest), a perspective lake/sea (gradient, broken wave patches spaced by distance, cat's-paw patches, a sun-glitter column, reflections, boats floating IN the water with sails, wakes and bobbing), the city's real features (Nicaea: walls of stone with BRICK BANDS, a tower every ~110 px, a double-towered gate, a grid of tiled roofs with gardens, the palace hall, smoke curls), and a textured foreground (grass texture + swaying blades in gusts, wildflowers, olives, cypresses, rocks, a dry-stone wall, a rutted road to the gate). Keep the sun and bright clouds out from behind labels/captions. Model: `src/canon/NicaeaScene.tsx`.
* [2026-12-05] THUMBNAILS WITHOUT ORTHODOX CROSSES (owner: "i want to make all thumbnails without orthodox crosses now"): no three-bar/Orthodox cross on ANY thumbnail — this replaces the "small gold three-bar cross top-left" in the 2026-12-01 signature-thumbnail and 2026-12-04 thumbnail rules. `ThumbFrame` (src/components/ThumbKit.tsx) now draws no mark; `mark` adds a plain gold cross only if the owner asks. Also learned on canon thumb v2: never yellow key words over a yellow/gold wall — push the background into shadow and light only the face and the key prop; keep reactions mild (`curious`), never an open-mouthed shock face. Model: `src/canon/CanonThumb2.tsx`.
* [2026-12-05] CROWDS, READERS AND EMPERORS (owner, canon v2: voting bishops' arms "bending the wrong way", the back row "floating", the reader's hands "two hands attached to each other"; Constantine left to my judgement): (1) A SEATED/STANDING CROWD is built in TIERS like a real hall — draw the BACK row first, then a stone step in front of their feet, then the FRONT row, then a rail/balustrade over the front row's legs (never a back row hovering above the front row's heads or drawn over it); back row a little smaller. (2) A show of hands uses REACHABLE raise arcs (hand goes up and slightly out along an arc, elbow stays down; check with ikLimited) and relaxed rest arms (≈[±92, −225]), with a small per-person delay so it ripples. (3) A reader holds an OPEN scroll by BOTH rollers, hands a scroll-width apart (`OpenScrollHeld`), never two fists touching. (4) An emperor gets real imperial regalia (`imperial: true` on the Look: pearl diadem with hanging pendilia, jewelled fibula with pendants, gold-bordered chlamys with a tablion), and a held prop never crosses the face like a phone — hold a scroll upright beside the head. Model: CouncilHall / HouseChurch / S1 in src/canon/CanonScenes.tsx.
* [2026-12-05] SHORT DESCRIPTIONS (owner: "should it be short and easy to read, not an entire 2-3 paragraphs on a short?"): a Short's description is 1–2 plain sentences (the myth/question and the answer), then ONE line of sources (verse + Father + work), then 3 hashtags (#Shorts first). No long retelling. The detailed sources go in the pinned comment. Model: docs/canon/youtube.md "Description".
* [2026-12-06] THUMBNAIL REVIEW (owner: "make sure there aren't anything wrong with their arms or anything cutting through another object"): before sending ANY thumbnail check at full size: (1) BOTH arms visible and doing something natural — a resting hand lies ON a table that has a visible top surface (never hangs over the front edge), the table low enough that the upper arm hangs down (no chicken wing); (2) symbols say exactly the point — a red ✕ over a word negates THAT word (✕ on a BIBLE chest reads 'not the Bible'), so use it only on the thing that is false; (3) never blow a background up until it blurs — draw it at its own detail and fill empty walls (mosaic, stars, borders, a throne); (4) props fully inside the frame and resting on a surface; (5) no stray half-hidden marks peeking out from behind the text. Model: src/canon/CanonThumbA2.tsx.
* [2026-12-06] BANNER REVIEW (owner asked for the same deep check as the thumbnail): writers' two hands must never cross or stack — the free hand rests flat on the paper on its own side, the writing hand on the other, both on one sheet wide enough for them; a reader holding a scroll keeps the elbows down (hands at chest height, not shoulder height); ink pots are real pots (neck, wet ink) on the WRITING-hand side; tuck an arm in if a vestment cross peeks out in the gap beside it; no big blurred bokeh blobs on walls (they read as smudges); fill empty plaster with a painted frieze and stone courses. Model: src/brand/Banner2.tsx.
* [2026-12-06] LENGTH RANGE 30–55 s (owner: "all videos can be adjusted according to the length you think between 30-55 seconds long. it has to aim anywhere in that range"): every video's length is chosen per idea inside 30–55 s (≈ 75–135 spoken words with Marcus); never over 55 s. Replaces the 30–60 s range.
* [2026-12-06] PRAYER ARMS + CHRIST'S LOOK (owner, prayer v1: arms "crossed… puppy dog like", Christ "wimpy… a little kid", "his hair is like a box"; "double check all arm positions"): (1) NEVER clasp hands under the chin / in front of the face on the 2D rig — the forearms cross into an X and read as folded arms or begging paws. Prayer = kneel BEHIND a surface (rock, chest, rail) with the clasped hands RESTING ON its top: `Kneeling part="body"` → the surface → `Kneeling part="arms"` (src/prayer/PrayerProps.tsx; `clasp(top)` + l 'fist' / r 'grip' in PrayerScenes.tsx). Elbows hang at the sides (shoulder 12–20°, elbows ~95 units below the shoulder). (2) Christ's anguish is EARNEST and STRONG — the `anguish` expression (near-level knit brows + a faint crease, slightly heavy lids, firm mouth); never `sad`/`concern`/`worried` (raised inner brows read as helpless). (3) Christ's look is now: `hairStyle: 'nazarene'` (long centre-parted, waved hair falling behind the shoulders, front curtains framing the face), `beard: 'full'` (moderate, soft cleft), face `blush: 0` (no rosy kid cheeks), `long: 1.06`, `brow: 1.15`, `lids: 0.04`, `eyeScale: 0.94` (src/characters/cast.tsx). (4) ARM AUDIT on every render: check every explicit `hands` target with `ikLimited` (shoulder angle, elbow bend, elbow below shoulder, hand reaches) — qa_pose only checks NAMED poses — plus full-size stills of every shot with arms; standing rest hands ≈ [±104, −218] relaxed (14° / 14°); held/clasped/gripping hands always land ON something (rock top, crossbeam, a wrist reached DOWNWARD).
* [2026-12-06] CHRIST'S HAIR v2 (owner: the back hair was "too wide… pony tails"; picked sample A): as in the icons (Sinai Pantocrator) the hair lies CLOSE to the head (back mass ≤ ~12 units outside the head), tucks in BEHIND the jaw/beard (nothing hangs down beside the beard), and ONE lock falls forward over His LEFT shoulder (viewer's right), drawn over the arm and flowing out of the front curtain with no outline across its top — `hairVariant: 'icon'` on CHRIST ('behind' and 'both' exist). Show the owner hair/face samples (sheet + real video frames) before re-rendering when asked.
* [2026-12-07] CHARACTER STYLE WRAPPER + 1st-CENTURY CAST (owner: the lore test "built the characters off an old look… why the big eyes?"): `<Person>`'s bare default is the RETIRED big-eyed 'classic' face — EVERY scene/test/sheet must render people inside `CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}` (or `<LoreStyle>` from src/lore/loreCast.tsx). Holy figures come from the FINISHED videos' looks (canon Peter, prayer Paul, God-video Theotokos/John, cast.tsx Christ) — never older cast.tsx entries. `src/lore/loreCast.tsx` holds them plus researched period people (Pharisee with long tassels + small tefillin, scribe, Sadducee, Caiaphas in his own clothes at the trial, High Priest per Exodus 28, priest, Levite, Essene in white, Zealot, Herodian, Samaritan, fisherman, Galilean woman, auxiliary, centurion, Pilate); new optional rig fields: `tassels`, `tasselLen`, `tefillin`, `gammadia`, `priest`, `head: 'turban'`, `tzitz`, `short`, `armor: 'mail'`, `phalerae`, `helm: 'roman'|'romanCrest'`. Research: src/lore/01 §3.6. Pharisees are shown as serious, devout men — never villain faces.
* [2026-12-07] FACIAL ACTING + PHYSICS ENGINE (owner): every new Christian-channel scene uses `ActingPerson` (src/engine/FacialActingController.tsx) for all people/angels with word-keyed emotion cues + the Situational Reaction Rule (4-frame anticipation, reaction on the exact word), and `src/engine/PhysicsEngine.ts` for gravity, bounce, waves/buoyancy, wind/cloth, flight, walking/animal gaits, heavy objects and fire/smoke — never linear motion for physical things; impacts get a 3–6 px camera shake over 5 frames. Holy figures always pass `holy` (reverence guard). Full rule: the ★★ block at the top.
* [2026-12-07] FIG TREE v2 REVIEW (owner: "always make the background accurate … detailed and filled in", "physics of the camera moving past objects", "make walking realistic", "make temples look good … no more cartoon animations for objects", "fix Jesus's hair", "he's not flipping tables, objects are falling through each other"): follow `.claude/skills/apostolic-shorts/references/REALISM_STANDARD.md` — Blender plates for every place, measured ground, depth-slice parallax, planted walk, rigid-body sims in the plate camera (staged so the action is seen and stays in frame), holy righteousAnger with hands on the object, even centre-parted hair (`hairVariant: 'even'`), textures + grade, varied trees, research first.
* [2026-12-08] FIG TREE v2 BUILD LESSONS (details in the skill LESSONS.md, round 5): call `haze_all()` after creating any new Blender material (sim colours must match the plate); a holy figure flipping an object keeps both hands on it until it passes its balance point, then shoves; skipped sim frames map to frame 1 (`Seq hold`); at most 2 cloud Blender jobs (OOM) and `--resume` on long plate jobs; heavy Cycles sequences render on the owner's PC (docs/pc_render/STATUS.md, frames via the private repo).
* [2026-12-08] FIG TREE v3 (owner): leaves attached to the tree on spurs/petioles, never floating around it (every tree plate); a marketplace looks like a marketplace (12–16 people, stalls, animals, reactions); scripture pages squared to camera, large and inside the safe band, never cut off; Christ's hands start flat on the table top, lower to the edge, then flip; spring = a little warm sunlight from the left; no coin clank; same score as the prayer video when asked. Details: skill LESSONS.md (fig v3).
* [2026-12-08] SAY THE WHY (owner, fig v3: "we don't get a reason why we see the Temple burnt or why the fig tree along with the Temple died"): every event or judgment the video shows needs its cause SAID in the script, and every parallel needs one plain line naming it ("The tree was a warning."). Before recording, check each on-screen event: could a first-time viewer say why it happened? Show links with a match cut. Details: skill LESSONS.md (fig v4).
* [2026-12-08] THE FOUR AIMS (owner): every script/video lets the viewer figure the question out for themselves (led step by step by evidence, not lectured), entertains, educates clearly/precisely/helpfully, and carries the owner's perspective (Orthodox in substance, unlabelled). War script lesson: give the WHY of the key event (why Jesus stopped Peter: Matt 26:53), use few voices (≤ 2 sources besides Scripture), and make the payoff support the message, not argue against it.
* [2026-12-08] WAR v2 (owner): staff gripped with a level forearm and the shaft through the fist; POV hands drawn as one forearm+hand silhouette (no wrist gap, `PovHand`); elbows never bend inward toward the stomach/chest — move held-prop hand targets out and check every explicit target with ikLimited; sheathing hand below the elbow; spear butt never crosses the face; a hand on the ear sits ON the ear. Details: skill LESSONS.md (war v2).
* [2026-12-08] STYLIZED TOON 3D (owner): environments are crisp-edged, matte/cel-shaded Three.js sets (src/engine/Stylized3DEnvironment.tsx) with ink Edges on every piece, one warm key light + hemisphere fill + distance fog, and the 2D ActingPerson characters standing on the 3D floor with floor shadows — not photoreal Blender plates. Full rule: the ★★ STYLIZED TOON 3D block at the top.
* [2026-12-08] VIRAL POLISH (owner): every video on both channels gets the foley engine (whoosh before cuts/whips, pops on labels/icons, thuds on impacts, risers into twists, ambience, music ducking −28→−38 dB), muted backgrounds + vivid focal colours + focus vignette, the safe-zone lock (action y 20–58 %, captions y 62–72 %) and a whip-pan loop back into frame 1. Full rule: the ★★ VIRAL POLISH block at the top and `.claude/skills/viral-polish/SKILL.md`.
* [2026-12-08] CINEMATIC POLISH (owner): every new Christian-channel scene uses `<SceneWrapper>` + `<CharacterRig>` (handheld drift, grain, vignette, grade, particles, rack focus, rim light, contact shadows, breathing, blinks, eye darts, weight shifts, follow-through, anticipation/overshoot) and `SoundEngine preset="cinematic"` (cloth, footsteps, swishes −14, sub hit −10, beds −28, Silence Rule). Full rule: the ★★ CINEMATIC block at the top and the apostolic-shorts SKILL.md section.
* [2026-12-08] HOOK MASTER (owner, both channels): read `HOOK_MASTER_SKILL.md` before any video work and show the [3-SECOND HOOK AUDIT] first — line 1 ≤ 11 words, action + sound + punch-in on frame 0, a change at 1.0 s, a cut/whip at 2.0–2.8 s, hook caption at 38–45 % (then back to 62–72 %), no greetings/titles/fades/resting poses. Reverence guard and honest hooks still apply.
* [2026-12-09] TRINITY v3 REVIEW (owner: "render a more accurate looking dove", "make the desert sand and landscape texture and background a lot better … smoothness and accuracy", "make the tops of the plants attached to the body of the plants", the hands at 0:42/0:44 "flipped upside down … you can see the top of his hands", "make his body realistically in the water", "try harder on the tree texture, the plants, mountains, desert, dirt, grass"): (1) doves are drawn as real rock doves (one-piece wings with notched primaries, scalloped secondaries, fan tail, side eyes, short beak + cere; no smiling arcs); (2) 3D landscapes use smooth finely gridded terrain with vertex-colour variety + soft grain, real far ranges in haze (src/trinity/TrinityNature.tsx); organic meshes get mergeVertices before normals (no facets); (3) plant heads, plumes and leaves grow ON their stalks, trees have foliage on the branches, no tree behind a holy figure's head; (4) offering/teaching hands are PALM UP (`palmUp` hand), elbows down, the two hands doing different things, beats on stressed words; (5) people in murky water: only a faint fading hint below the surface (mask + tint), never visible legs or a tinted box. Details: skill LESSONS.md (Trinity v3).
* [2026-12-09] MOMENT v1 REVIEW (owner: Paul's arms at 0:18 "aren't bent correctly", the tomb entrance "is flickering", "make sure all arms are correctly positioned … animations are connected"): (1) a writer seen from the front keeps the upper arms hanging by his sides and the forearms forward on the desk (hands ≈ l [−76, −232] / r [66, −236], camera ~20° above eye level), never elbows out in a V; (2) holding a staff/cross upright: hand r [172, −308] with the elbow straight down (the `staff` pose folds the elbow inward); audit every explicit hand target with ikLimited; (3) no coplanar 3D faces — stacked details ≥ 2 cm apart (z-fighting flickers); (4) a figure leaving a low doorway appears inside a soft light bloom, never a ghost fade or a clipped headless body; light inside a tomb is a soft glow, not a flat card; (5) cliffs get irregular boulders on top, faint stains only. Details: skill LESSONS.md (Moment v1).
* [2026-12-09] ASSESSMENT (owner asked for a hard, long review of the videos and skills): the main weak spots are the 3D NATURE
  (sphere-lump "broccoli" trees, mushroom-like flowers, box cliffs, pyramid mountains), DULL/SOFT shots (flat mid-value tomb walls,
  a bloom washing out the reveal) and PROPORTIONS (props sized to the oversized heads — the quill was 1.2 m). New: the frame-critic
  skill + `tools/qa_frames.py` (run on every draft), NatureKit v2 (opt-in), `face.hollowSoft` (soft cheek shade instead of a
  scar-like line), `QuillHeld s` (true size ≈ 0.27), docs/RULES_CURRENT.md. Report: docs/assessment/2026-12-09_ASSESSMENT.md.
* [2026-12-10] MOMENT v3 REVIEW (owner: "make the area, sky around Jesus … more detailed", "fix the tears", "show their wrist tied with a rope to represent the nails", "ropes are one on each arm", "make the mountain less like a triangle", "better animated trees", "fix Jesus's hands at the gate", "make the tomb actually look like the tomb … in the mountain, no walls", "clean and accurate with some texture"): (1) the crucifixion sky = MIDDAY going dark (Luke 23:44–45), storm-cloud rows with form, no stars/moon/halo-sun, no dust particles over it; (2) the thief's request is an earnest `plea` (no tears); (3) ONE rope lashing per wrist on all three crosses (replacement for nails, historically supported); (4) mountains = `MountainRange`, never low-poly cones; (5) trees = CanopyTree mix + DatePalm by water, never in front of doors/faces; (6) Christ at the gate RECEIVES the man (one palm-up hand rising toward him, the other relaxed), never stiff spread arms or fists; (7) tombs cut into a rock hillside with a hewn facade, a low dark doorway and the stone in a cut slot — no built walls; (8) Jerusalem from Golgotha: Herod's towers, palace, Gennath gate, varied houses, the Temple, the Mount of Olives; an olive grove and field walls between. New skill: `.claude/skills/scene-detail/`.
* [2026-12-10] MOMENT v3.1 ANALYSIS (owner: "analyze my video … what's lacking compared to top notch videos … accurate structures, shapes, angles, the way the camera pans … depth, structural accuracy, accurate lighting and objects physics … the common sense to know exactly how that object is supposed to look in general and on the person"): the video was filmed like a school photo (eye level, frontal, centred; the thief and Christ never framed together; the promise in a flat CU with the caption on His mouth; the same thief CU ×5; no inserts, no OTS, no low/high angles, no foreground parallax), and objects missed common-sense truths (feather quill in Paul's hand, the lamp flame in the middle of the lamp, a modern desk, T-pose crucified bodies, a diaper-like loincloth, the titulus hidden behind Christ's head, a coin-like rolling stone, doors with no thickness, a disc behind the dead thief's head, the risen Christ fading in like a ghost, "3 DAYS LATER" instead of "THE THIRD DAY"). New: skills `shot-design` + `object-truth`, `tools/qa_shots.py`, camera helpers `camPath`/`frameOn`/`overShoulder`. Full report: docs/assessment/2026-12-10_moment_v3_1_REVIEW.md.
* [2026-12-10] RIG + LIGHT UPGRADES from the moment v3.1 analysis (owner: "build those along with anything else … necessary and crucial"): every new Christian-channel scene uses (1) `turnMode="threeQuarter"` for any turned head (conversations, listeners, reactions — no more two people both facing the lens); (2) `hang={1}` on crucified figures (`hangStyle="icon"` for Christ, `hangHeave={false}` once dead) with `perizoma: true` on the Look, ropes re-placed at the new wrists; (3) `darkNoonPreset` + `DarkeningSky breakAt` for the darkness at noon (backlit + rim, never a grey filter); (4) `feetHidden` on CharacterRig when furniture hides the feet and on every `layer="arms"` half; (5) `ReedPenHeld` (never a quill) and `HerodianLamp`/`LampGlow` (flame at the nozzle, soft glow); (6) `<OtsShoulder>` with `overShoulder()` for OTS coverage. Defaults unchanged (old videos render pixel-identical; checked). QA comp `RigUpgradeTest`.
* [2026-12-10] MOTION LAB (owner: "what can you add … to enhance the accuracy … physics, physical movements, proportions … what top channels likely have claude code doing"): new skill `.claude/skills/motion-lab/` — video reference from the owner's phone (`tools/ref_motion.py` → `RefMotion.ts`), simulated chains/ropes/censers/lamps (`VerletChain.ts`, `MotionLab.tsx`), sub-frame motion blur, and the measured motion check `tools/qa_motion.py` on every draft (it found a real one-frame 17 px camera jump in moment v3.1 at 14.23 s). Commands `/act-it-out`, `/physics-audit`.
* [2026-12-10] AUTO-QA (owner: "check and fix mistakes and make tweaks along the way … make that happen for me"): Claude checks and fixes WITHOUT being asked — code_check hook on every scene edit, auto_qa hook / tools/render_qa.sh on every render (tools/qa_all.py), full-size stills after each scene, fix → re-render the changed frames → re-check, qa_all --final before delivery, and a short "Caught and fixed" list with each video instead of questions. Full rule: the ★★ AUTO-QA block at the top.
* [2026-12-10] SKILLS USED EVERY TIME (owner: "make sure all things within all the skills are being used when needed"): audit found all 13 skills load and all 57 named tools exist and run; the missing Stickman opener log was created. New: docs/VIDEO_PIPELINE.md (stage map per channel) + the skill_router hook on every message + a logging gate in qa_all --final.
* [2026-12-10] RETENTION SCRIPT (owner: scripts that are known AHEAD of time to hold viewers; study it in depth): researched (curiosity gap, narrative transportation, concreteness, but/therefore; Zeigarnik found weak) → skill retention-script + tools/qa_script.py (calibrated on 4 real voiceovers, 157 wpm; catches canon's early answer and prayer's false ending). First script: Joseph (docs/joseph/script.md, 100/100).
* [2026-12-10] JOSEPH v2 REVIEW (owner: walking backwards at 0:21, "fix Mary's hands", "is that an angel telling him? … illustrate that way more clearly", pillars "past the bottom of the screen … supposed to stop and have a base", the planing hands "jumbled and not holding the tool right", Joseph sleeping outside, "make the maps more illustrative and detailed like a real map", the empty temple background, "people with torches … better than floating torches", "make sure Mary is realistically holding Jesus in her arms"): new skills `.claude/skills/staging-logic/` (facing = travel direction, people where they really are, the named messenger shown, bases on everything, fill the frame, audit reused components), `.claude/skills/tool-handling/` (+ references/TOOL_CARDS.md: hands computed FROM the tool, sized to the rig's hands, low benches k ≈ 0.66, body sways with the stroke, cradle hold, lead rope, girth strap, torch) and `.claude/skills/illustrated-maps/` (+ src/engine/IllustratedMap.tsx). Details: apostolic-shorts LESSONS.md (Joseph v2).
* [2026-12-10] FIRST 2 SECONDS (owner: "stayed to watch" stuck at 55–65 % — "find everything to add and everything to avoid for the first 2 seconds"): the opener family changed every video but the number didn't, because every frame 0 shared the same faults (no hook words on screen, dark or washed frame, calm centred resting face, eyes closed, key word after 1.5 s). Now: frame 0 = the thumbnail (one close bright subject, eyes open, peak emotion already happening), the WHOLE hook on screen from frame 0 as `<HookHeadline>` (src/engine/HookHeadline.tsx; word captions off until the cut), eye contact by frame 3–6, camera pushing in, key word heard by ~1.0–1.2 s, a sound hit on frame 0. ADD/AVOID lists: `.claude/skills/swipe-stopper/references/FIRST_2_SECONDS.md`; evidence: docs/research/FIRST_2_SECONDS_RESEARCH.md; check: `tools/qa_first2s.py` (also inside qa_all). Demo: JosephVideoV3.
* [2026-12-11] READ THE NUMBERS BEFORE FIXING (research pass 3, owner: "do what you need to do for hours"): when the owner sends a Short's numbers, run `python3 tools/diagnose_retention.py --stayed <%> --dur <s> --curve "t:%,…"` (or `retention_from_recording.py … --stayed <%>`) — it separates a HOOK problem (change only frame 0) from a COHERENCE problem (the hook promised more than 3–15 s paid: never make the hook stronger then), a slow bleed, a mid-clip cliff and an end drop. One change per video, a rule changes after 3 videos agree, never delete and re-upload a Short. HOOK audit adds a "Promise / paid at" line; frame-0 faces keep the mouth closed or a small "o". Evidence: docs/research/FIRST_2_SECONDS_RESEARCH.md Part G.
* [2026-12-11] SUSTAINABLE CHANNEL (research pass 4, owner: avoid repetitive/spam flags, be unique every time, make a living): no hidden "effort bonus" — effort pays through viewed-vs-swiped, watch time, rewatches, satisfaction surveys, shares and comments. YouTube judges the WHOLE channel for "inauthentic / mass-produced" content: every video a distinct storyline (checklist in docs/research/SUSTAINABLE_CHANNEL_PLAN.md §4; Stickman also logs outcome type + era). Tick "AI use / altered or synthetic" on uploads with the ElevenLabs score (AI music must be disclosed; animation and the owner's own voice clone need not). Shorts ads ≈ $0.03–0.07 / 1,000 views and from 2027-02-01 only for ≥ 10M Shorts views / 90 days → a living needs long-form + Patreon/memberships + sponsors + products. Plan + sources: docs/research/SUSTAINABLE_CHANNEL_PLAN.md.
* [2026-12-11] LOOK, TOOLS AND VOICE (research pass 5, owner asked about 2.5D planes, Blender, R3F, characters, learning, his own voice): the signature look = simple bevelled stone/arch/hill shapes + ONE warm low key with rim light + colour fog + big soft painted textures + a camera that trucks/dollies through real depth (one camera = true parallax); flat painted planes only for FAR layers (sky, ranges, skylines); Blender = the workshop for baked glTF props/pieces, not a shot renderer; the characters are now the weakest link (body 3/4 turn, thicker shaded arms, robes lit into the set). Test comp `SignatureLookTest`; animal cards object-truth/references/ANIMAL_CARDS.md; narrator chain `tools/voice_polish.sh` (opt-in); owner's PVC voice A/B samples out/voice_ab/. Plan + sources: docs/research/LOOK_TOOLS_VOICE_PLAN.md.
* [2026-12-11] FORGIVE v1 REVIEW (owner: arms "bent the wrong way again", "the mustache looks like the face … hard to differentiate", "research beards … side angles", period hair, fitting expressions): (1) every explicit hand target is checked with `npx tsx tools/qa_arm_targets.ts` (ELBOW-IN-TORSO / ELBOW-FLARED) and at full size, and scenes with explicit `hands` use the opt-in `elbowsAtSides` (elbows pinned at the body's sides, forearm foreshortened toward the camera — never folded onto the stomach or flared like wings; QA comp `ArmSideTest`); (2) every bearded man uses the opt-in CLEAN facial hair `withCleanBeard(look)` / `face.clean` (moustache above the upper lip joining the beard at the corners, lips and chin visible, the mouth drawn on top as tapered lips, parted lips never a shocked O, the beard's chin following a 3/4 turn; QA comp `FaceHairTest`); (3) 1st-century men: short-to-medium hair + beards (holy figures keep their icon looks); (4) listeners are attentive (`curious`, closed mouth), and every mouth is checked at full size so nobody seems to talk on narration lines. Defaults unchanged (old videos pixel-identical; checked). Details: skill LESSONS.md (Forgive v1 → v2). Owner approved ("this all looks good so far"); the standard lives in `.claude/skills/animation-physics/references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md`.
* [2026-12-11] EYES ON HEAD TURNS (owner: "make the characters eyes sizes look realistic when a character rotates their head"): the old rig shrank the NEAR eye on a turn (backwards). Physically each eye is seen at cos(turn ± 30°): the FAR eye (the side the nose points to) narrows hard (~40 % at a full 3/4), the near eye stays full, eye height never changes, the far brow shortens too. Opt-in `CharacterStyleContext` `eyeTurn: 'physical'` (passed through by Stylized3DEnvironment + OtsShoulder); use it on every new Christian-channel video. Defaults unchanged (pixel-identical, checked). QA comp `EyeTurnTest`. Same switch removes the old 3/4 "second nose" (a pointed bump on the cheek line past turn 0.62 while the real nose stayed inside the face; owner: "two noses … needs to be reworked"): a 3/4 edge shows the cheekbone only — the nose breaks the outline only in a true profile. Details: animation-physics references/07 §2b.
* [2026-12-11] FORGIVE v5 (owner: non-mainstream music, "make it say debt", "fix the faces … hair is cut off", silver palace, "is the scene at 0:44 fitting?", "Peter … brown hair", clothing, camera): (1) every video gets its OWN small ensemble score written for its world (`make_score.py --prompt-file docs/<video>/score_prompt.txt --length <video + 7 s>`; never the stock piano + strings unless asked); (2) key props read their meaning on mute in ENGLISH (DEBT, not Greek letters) — object-truth §4c; (3) real people are cast at their age AT THE SCENE, not their icon of old age (Peter in the Gospels = dark hair, `PETER_GOSPEL`) — object-truth §4b; (4) no set line, seam or round shape on a head, every person in a group fully visible (stage in depth, camera ~1.9 m) — staging-logic §4b; (5) every on-screen event SHOWS the line's meaning (0:44 = the empty tomb bench and folded grave cloths, "DEATH: BROKEN"). Details: skill LESSONS.md (Forgive v5).
* [2026-12-12] FORGIVE v6 — LOOK PAST THE NUMBERS (owner: "is the opening engaging enough?", "did you follow the rules … so you don't automatically in every video?"): the automatic checks passed an opening that had a key prop under YouTube's title, a 1-second "change" nobody could see, a first cut that went wider instead of closer, an over-the-shoulder shot whose shoulder was off-screen, and lines ("in silver", "his hands are empty") whose pictures didn't show them. Every draft now gets (1) `tools/qa_ui_zone.py` (reads the words on screen; flags any in the bottom 22 % / right 15 %; runs inside qa_all FULL/FINAL) and (2) a by-eye pass on the first 8 s: where is the key prop, is the 1 s beat an ACTION that proves the line, does the first cut ESCALATE, is every named noun visible. Small named objects get a crisp 2D insert. Details: skill LESSONS.md (Forgive v6).
* [2026-12-12] FORGIVE v7 (owner: the 0:43 empty bench with grave cloths — "I don't get how this is relevant or what this is"; and "the bass boost thing … as the camera zooms … not fitting for the type of video this is"): (1) a theological point gets the picture EVERYONE already knows, not a clever detail only students recognise — "death's power broken" = the risen Christ standing in front of the open, lit tomb (stone rolled aside, light behind Him, a hand offered toward the viewer on "us"), not an empty bench + folded cloths; test every symbol: would a first-time viewer say what it is in one second at phone size? (2) Christian channel: NO deep thuds and NO sub-bass hits on punch-ins or reveals (`impacts: []`, `reveals: []` in SoundEngine cues); keep real recordings of visible actions (stone rolling, wax scrape, cloth), whooshes on cuts, pops on labels, ambience; frame 0 still has a sound (cloth + ambience). Details: skill LESSONS.md (Forgive v7).
* [2026-12-12] FORGIVE v8 (owner: v7 only 50 % stayed vs swiped, yet viewers watched ~36 of 48 s): frame 0 must show the FAMILIAR figure or object the hook question is about, in the picture that makes the question bite, readable on mute ("Couldn't God just forgive us?" → Jesus on the cross in bright late-morning light, eyes on you, framed wide enough that the crossbeam reads), never a stranger in a dim room; the 1-second change is an event in the world (the darkness rolling in), not just a zoom; no sun disc beside a holy head after a punch-in (`GolView skySun`) and no dust over a crucifixion sky (`noDust`); the frame-0 sound matches the new picture. Details: skill LESSONS.md (Forgive v8).
* [2026-12-12] FORGIVE v9 (owner: "look it over again and highly analyze"): after the checks pass, watch a 1-fps sheet of the WHOLE video and full-size frames of every weak second. Found and fixed: tiny flat props with an ink hull read as black spectacles (coins, leaves, petals get no hull); a before/after must be the IDENTICAL frame so the one change reads; the predicted drop-off second gets a steady move from the shot's first frame; a tracking camera aims at the walker's own path so he never leaves the frame. Details: skill LESSONS.md (Forgive v9).
* [2026-12-13] STICKMAN PAUSED, JOBS = SECOND CHANNEL (owner: "replace the stickman so it would be 2 channels"): the owner runs two channels, Christian + Jobs. Stickman skills/code/media stay in the repo unchanged (paused, not deleted); "the other channel" / "second channel" now route to the Jobs channel; Stickman rules only when the owner names Stickman.
* [2026-12-14] UNFORGIVABLE v2 (owner: "named" barely audible, teachers must look like Pharisees "with extreme accuracy", "make the message … way clear", the troubled churchgoer smiled, the freed man should look set free, "i dont want the boxes as representations of hair ever"): (1) nothing but the voice under the hook sentence — ambience, music and whooshes start after it; (2) every character's hair uses the opt-in `hairReal: true` (src/characters/RealHair.tsx), never box hair; (3) Pharisees/scribes: head covering, tefillin, long tassels (Matt 23:5), long robes (Mark 12:38), scroll, tagged FROM JERUSALEM (Mark 3:22), serious not villainous; (4) name the sin on screen and show WHY (the cause pictured, then the plain verdict line); (5) troubled people never smile (`face.smile: 0`, `autoPose={false}`); (6) freed/healed people celebrate with both arms up, in frame; (7) no trunks behind heads. Details: skill LESSONS.md (Unforgivable v1 → v2).
* [2026-12-14] UNFORGIVABLE v3 (owner: "what were the men certain of? … unclear", celebrating hands wrong, Peter's hands at 0:42, "make the bringing of the man to Jesus … realistic", "make shoulders … more round than boxy", "arms and shoulders coming off the body in the right area … not too inward by the chest"): (1) every line says WHAT it means (no bare "it"/"they were certain" — "certain Jesus was evil"); (2) every explicit hand: palm or back of hand? cheering / stop / warming / commanding = `palmOut`, offering = `palmUp`, never crossing in front of the face (animation-physics 07 §1b); (3) `roundShoulders` on every character (joints at the torso edge ±94, rounded deltoid, opt-in); (4) a hand on someone's shoulder goes below the beard line (y ≈ −330); (5) the blind are LED (hand on the leader's shoulder, slow eased walk); healings show Jesus' raised hand and the shadow leaving. QA comp `UnfShoulderHandTest`.
* [2026-12-14] UNFORGIVABLE v4 — CLARITY (owner: "does this video make sense and all tie back together … I need this clearly understood"): read the script as a stranger and list the question each line raises; answer every one in plain words — the obvious follow-up ("words against Jesus are forgiven, so why not this?" → "It's not one bad word."), every setup question tied back by its own words ("One curse? One lie?" → "Peter lied and cursed. Forgiven."), and the comfort SAID, not implied ("Afraid you've done it? Then you haven't." + JOHN 6:37 on screen). No vague attributions on a Short ("Early Christians explained") — sources go in the pinned comment. Details: skill LESSONS.md (Unforgivable v3 → v4).
* [2026-12-15] CREATIVE PICTURES + CAST EVERY VAGUE PERSON (owner, bury script: "examples can work better than always having the script be illustrated by the literal thing"; "if a Pharisee is in the script under a more vague term you still need to find out what that is and make it very accurately depicted"): (1) every line's picture is chosen from the ladder in `.claude/skills/shot-design/references/VISUAL_STORYTELLING.md` (literal, evidence, example, comparison, time made visible, visual metaphor, symbol; ≥ 4 rungs per video; one-second test; fill the frame only with what belongs there); (2) every person on screen, including vague and implied ones ("a scribe", "another of the disciples", "the crowd", "the Jews", soldiers, mourners), gets a casting card from `.claude/skills/object-truth/references/CASTING_PROTOCOL.md` + src/lore/01 (new §3.7 funerals and mourning) before any character code.
* [2026-12-15] HELL v2 (owner: show the Matthew verses and the gap, a finished Temple building, a real river of fire with no "carriage", Hebrews read in ENGLISH, flames rising across the bottom with an orange tint on "consuming fire", Basil in his own city, the man on the dark side facing the candle with his face in shadow, fire and darkness together, a real ground under the fire with the demons kept and spookier): (1) Scripture pages are real English text with the spoken words lit as they are said, and a gap between verses is shown (pull back + a counting bracket); (2) every background is a finished, recognisable place (Temple Mount from the Mount of Olives; Caesarea under Mt Argaeus; the basilica apse); (3) visions keep only what the text names — anything that reads as another object (wheels → a carriage) is cut; (4) fire is drawn AFTER the Wrap so the vignette doesn't turn it olive; (5) a light split shows on faces (both face the light, the dark side's face in shadow), never by turning someone away; (6) fire and darkness are drawn TOGETHER (black first, dull flames inside it, edge to edge); (7) fire stands on real ground (scorched cracked basalt, glowing fissures, rocks), spooky through shadows, smoke and ash, never gore. Details: skill LESSONS.md (Hell v1 → v2).
* [2026-12-15] HELL v3 — CLARITY + PACING (owner: "check the pacing, speed of the words … the clarity of the message … our goal really is making it clear for viewers"): (1) every question the hook asks gets its answer SAID in a plain line, with a picture that proves it (Hell: "Whatever 'eternal' means for the life... it means for the punishment." + two equal timelines); (2) NEVER time-stretch the narrator's voice (owner, v3.1: the slowed lines "sound like in a garage") — a rushed line is fixed by re-voicing that one sentence or left as recorded; new lines are spliced into a natural pause with the recording's own room tone; (3) links the narration only implies go on screen in 3–5 words (THE FIRE COMES FROM GOD, FIRE WITH NO LIGHT); (4) a re-cut voice keeps the old shots via a scene clock (src/hell/hellTimes.ts sceneClock). Details: skill LESSONS.md (Hell v2 → v3).
* [2026-12-15] HELL v3.2 — STRONG LAST SHOT (owner: "is the ending weak with christ sitting there … what is the best decision", then "render that part really well … hands and everything"): keep a payoff line that answers the hook and fix a weak ending in the PICTURE — one action that lands on the last line (Jesus rises on "That", a palm-up offering hand arrives on "you") with the hook's image behind it for the loop. Offering hand = level forearm at chest height, `palmUp`, never fingers-up at the shoulder (reads as a wave); a figure rising behind a rock keeps its clip at a fixed world height. Details: skill LESSONS.md (Hell v3.1 → v3.2).
* [2026-12-15] HELL v3.4 (owner: Basil's church "has 2 windows showing 2 different times of day", "make sure the inside of the church looks somewhat clear or realistic", the dish at 0:39 "on a skinny stand … not just floating", "make the devils and angels in the fire part better", "make sure the age of daniel is correct and the way he's depicted"): (1) one hour per room — every window and sky-coloured surface agrees (no starry blue mosaic beside a daylight window), and an interior shows its real parts (apse, altar, windows, arcade) so it reads in one second; (2) a held/raised object shows its support clearly (lampstand: stem ≥ 22 px, knops, tripod feet on the floor, contact shadow); (3) demons are crisp black winged silhouettes rim-lit by the fire (icon style), never blurred blobs, never gore; (4) cast people at their age AT THE SCENE and show where Scripture puts them (Daniel ~68, short grey hair and beard, in bed at night). Details: skill LESSONS.md (Hell v3.3 → v3.4).
* [2026-12-16] HEADWEAR AND ACCESSORIES AS IN REAL LIFE (owner, wise men v1: "if a crown or a hat is on someones head the side of their head wont show … because its on their head around the head not sitting on the forehead … do cross examinations on things … you arent sure of … find images or references"): every crown/cap/helmet/band WRAPS the skull (band on an ellipse round the head, as wide as head + hair, far side behind the head) and is drawn INSIDE the rig (`Look.head: 'crown' | 'phrygian'`, `headLift`) so it turns and tilts with the head — never an overlay perched on the hair. Hinged/held things obey their mechanism (lids stay on their hinge, hands wrap carried jars, pens slanted in a pinch). Anything hard or uncertain gets a reference check (period art + drawing guides) and a QA sheet before use. Details: object-truth §4; QA comp `WmHeadTest`.
* [2026-12-16] CHRISTMAS v3 (owner: "slight gaps and skips or glitches … the transition to when he says saturnalia is too quick", "dates in the books … should be english", "make the sun god look a bit better", "arms … writing and everything accurately moving physically", the dad's face "expressionless"): (1) voice edits cut ONLY inside measured silence with `tools/voice_edit_clean.py`, keep the pause after the hook line, re-voice rushed lines, two-pass linear loudness, never cut a shot mid-word — `.claude/skills/viral-polish/references/VOICE_EDITING.md`; (2) every document on screen is readable English with the original small underneath; (3) nothing moves without a hand (no self-writing pens, no floating boxes); (4) pagan statues from their real iconography with real proportions; (5) the first face matches the hook claim (confident, mouth closed). Details: skill LESSONS.md (Christmas v1 → v3).
* [2026-12-16] CHRISTMAS v4 — 10/10 CLARITY (owner: "add the lines and make it 10/10"): the step viewers would find strangest gets its WHY in one spoken line AND an example picture (Moses died on his birthday → the righteous die on the day their life began → so He was conceived on 25 March); new lines fit under 55 s by re-voicing them together with their neighbour and splicing in place; stacked labels never cover a head. Details: skill LESSONS.md (Christmas v3 → v4).
* [2026-12-16] RETENTION MAX (owner: "stayed to watch" as close to 80 % as truly achievable, frames 0–60 first, then 2–7 s, then the end): our measured videos showed the first-second PICTURE didn't separate Joseph (70.3 %) from Forgive (50 / 59.1 %) — the MEANING did. Every Christian video now passes the 0–7 s playbook (frame-0 subject = line-1 subject, a familiar figure kept through the first cut, a concrete hook, the first proof on screen by ≤ 7 s) and scores ≥ 85 on `tools/hook_scorecard.py` before animating and on the draft; the old picture-only checks ranked Forgive above Joseph and were fixed (qa_retention `--plan` + `CAP_BAND=auto`). One change per video, logged with a prediction. Details: the ★★ RETENTION MAX block at the top.
* [2026-12-17] 3D CHANNEL RENAMED "HARD TO FATHOM" (owner: "hard to fathom is taking over the name linchpin and will use all of linchpins skills and everything else"): same skills (zack-style-3d + viral-idea-hunter), same topics and 120 ideas (docs/3d_channel/HARD_TO_FATHOM_VIDEO_IDEAS.md); the angle is now "something hard to believe → open it up in 3D → the hidden reason that makes it make sense" (one small part is one way in, no longer the rule). "Linchpin" still routes to this channel; the private audio folder keeps the old name afa-sfx-private/linchpin/. Logo = a symbol (fathom line + sounding weight), never the initials HTF. Brand: projects/_brand/HARD_TO_FATHOM_BRAND_BRIEF.md.
* [2026-12-17] SANTA v1 REVIEW (owner: harbour houses/water/boats, skull shape, reindeer + harness + flight, the father's arms, night window, the gold throw, the ending houses): (1) towns = real houses (front + sunlit side face, LOW-pitch tile roofs, shuttered windows, doors, balconies, stairs, terraces with retaining walls on a hillside — nothing floating) — `src/santa/SantaMyra.tsx`; water = perspective wave rows + a glitter path + reflections + foam at the quay, stylised, never photoreal; boats = carvel hull, stem/stern posts, wale, eye, steering oar, furled sail, sitting IN the water; (2) a skull is drawn from its real front-view anatomy (vault, temples over the cheek arches, squarish orbits, pear-shaped nasal opening, teeth on an arch, ramus + angle + chin); (3) flying reindeer: real reindeer shape, flying-gallop legs, traces that start and end ON the collars and the sleigh, the team rising and falling on one slow wave (lead first, nose-up while climbing); (4) hands over the face = explicit `elbows` (opt-in Person prop, both bones foreshortened toward the camera), never crossed forearms; (5) a window seen from outside at night is dark like the room inside; (6) a throw = hold → wind-up → swing fastest at release → follow-through toward the target, the object leaving the hand on a true gravity arc and passing THROUGH the opening (clipped, shrinking into the room), then landing inside with a thud, a small hop, spill and dust; people nearby flinch slightly on the landing; (7) night-town glow = lit panes + tight soft halos + light pooled on the ground, never big discs. Details: skill LESSONS.md (Santa v1 → v2).
* [2026-12-18] PRO ANIMATION UPGRADE (owner: characters moving like real people in films, correct faces and physics, engaging camera, Bible accuracy): every new Christian-channel scene follows `/pro-animation` (docs/research/2026-12-18_UPGRADE/MASTER_PROMPT.md): era card first, shots.json + qa_continuity, `life.poseBlend:'inertial'` on every keyed pose (the old blend jumped from the previous KEY, 98 px in one frame), gestures on stressed words, distance-matched walks, makeFaceLife on every face MCU or closer, one wind per shot, props with weight. `overShoulder`: flip `side` for the reverse shot (same side crosses the line). Remaining rig milestones (robe-stride hem, continuous mouth, turnaround views) and missing Bible assets: 00_MASTER_GUIDE.md §4.
* [2026-12-18] GOLIATH v2 + PHYSICS AUDIT (owner: "make sure all physics fit an appealing realistic physical movement in real life people … research and look these things up"): (1) walking arms swing ≈ 25° in total — feed walkers with `personWalk(rigGait(style), {load})` (motion/Gait.ts), never the rig's stiff ±5° default; a hand that carries swings less but still rides the step; a staff moves with the opposite foot; walkers move at a constant walkSpeed × scale px/s (no eased slides); (2) a knock-out has no stunned sway — head snap, near free-fall onto the knees, a gravity topple from the knees, landing on the word; (3) short tunics kneel with opt-in `kneelLegs` (+ `kneelTip` to fall from the knees), never the long robe pool. Details: skill LESSONS.md (Goliath v2).
* [2026-12-18] NO MITTEN HANDS (owner: "make sure you are highly precise going forward and dont let hands on characters look like mits"): every new Christian-channel video sets `hands: 'defined'` in its CharacterStyleContext (fingers separated by thin lines, the thumb its own digit, a grip's fingers crossing OVER the shaft and stacked down it, never four bands along it); count the fingers on every hand ≥ 40 px at full size on every draft. Details: animation-physics 07 §1c; QA comp `HandDefinitionTest`.
* [2026-12-18] MASTERY UPGRADE (owner: "step into the video", hands too big/awkward, "move how people move", faces, sound, camera): every new Christian-channel scene runs the channel-vision IMMERSION PASS and turns on the six opt-in layers (true hands, real arms + mannerisms, AU faces, living world, world sound, camera language card). Hands sized to the forearm (~0.95×, handSize 1.15 at full-body framing), never to the head; the right AMOUNT of background life per place/hour/mood/shot (planDensity can say QUIET); what is seen is heard; every camera move has a reason. Full rule: the ★★ MASTERY block at the top.
* [2026-12-18] ONE SWITCH (Ultra T04): approved rig upgrades were being forgotten because they are switched on in four places (round shoulders were silently off in Christmas, Santa and Goliath). Every new Christian video uses `LampstandStyle` + `LampRig` + `lampLook` from src/engine/Lampstand.tsx; a newly approved upgrade is added THERE. Finished videos are not changed. Every draft also gets the owner's-eye checklist (frame-critic references/OWNER_EYE_CHECKLIST.md).
* [2026-12-18] RIG AUDIT (Ultra T09/T32): the old checks read numbers typed in scene files, so mannerisms, named poses and anything painted over a face went unseen (the `staff` pose folded elbows on 133 figure-shots of Goliath v3.3 with no warning). Every Christian draft now gets `probe_scene.mjs` + `qa_rig.mjs`, and every shared rig/engine edit gets `qa_golden.mjs`. Look at each evidence picture before fixing; a WARN can be right for the story.
* [2026-12-19] CLOTH THAT BEHAVES (Ultra T12, opt-in, waiting for the owner's yes): robes leaned like boards and the old cloth sims trailed 15–20° at a steady walk. `<LampRig cloth>` now simulates skirt, beard, locks, mantle ends, veil edge and wide sleeves in the body's own frame (late at the start, past the body at the stop, at rest in about 2 s; fabrics; wet). The cloth reads HISTORY: give movement as functions of time (`motion`, face plan, `cloth.track`). Details: docs/research/ULTRA_2026-12/10_CLOTH_HAIR.md.
* [2026-12-19] HANDS THAT HOLD (Ultra T10): hand views were being guessed with roll/flex numbers and a held prop cut through the wrist. Every hand that holds or touches something now comes from a plan in src/engine/hands/TwoHands.ts, and every Christian draft gets the finger counter (`tools/qa_fingers.mjs`). Learned: the hand's view follows the forearm; keep a held hand 60–90 units from the elbow; each hand reaches only to the centre line (no holding one's own wrist); a taken wrist needs a RISING forearm; a coin sticks out past the fingertips; a staff held in front ends below the chin; a blessing hand stays clear of long hair. Details: docs/research/ULTRA_2026-12/09_HANDS_ROUND2.md.
* [2026-12-19] A FULL CAST (Ultra T08): extras were hand-made per video, so men shared faces and there were no children and few women. Everyone who is not a named figure now comes from the casting helper (src/characters/Casting.ts) with a casting card; children are drawn with `age`; named figures follow their design sheet (comp `DesignBible`). Learned: a figure on a still sheet needs `life={{blink: 0}}` or it may be caught mid-blink; a headband must end at the head's edge; long pointed beards only on older men; two groups in one scene are cast with `avoid` so nobody matches across groups. Details: docs/research/ULTRA_2026-12/12_FULL_CAST.md.
* [2026-12-19] WALKS THAT ARE PLANNED (Ultra T13, opt-in): walks were eased slides over a fixed stride, so feet skated at every start, stop and turn, and there were no stairs, loads, backing away or lying down. A walk is now a planned journey with the footprints laid first (src/engine/motion/Locomotion.ts), and every draft with a walker gets the picture check `tools/qa_walk.ts`. Learned: the maths can say zero slide while the PICTURE slides (a child drawn at 0.6 size, a turned figure whose bare legs were squeezed) — always measure the finished picture; two people walking together share ONE speed and differ in rhythm; a body does not lean like a plank (only the first 3° tip the whole body, the rest is head and upper back); size an animal to the rider's BODY, never the big head; a headcloth or a bald-sided hair ring still draws badly in a turned view. Details: docs/research/ULTRA_2026-12/13b_LOCOMOTION_BUILD.md.
* [2026-12-19] HANDS THAT STAY ON THINGS (Ultra T15, opt-in): hands were placed by eye, so they drifted off a cup, a shoulder or a rope when the body breathed or stepped. Contact is now planned (src/engine/contact/Touch.ts) and measured in the finished picture (`tools/qa_contact.ts`). Learned: the far hand reaches only to the body's centre line; a hand point right on the centre line makes the arm jump; a big acting slump (`exhaustion`) eats the reach; a supporting hand hidden under the arm it holds reads as no hand; a pushing palm that passes every number can still sit on the man's own chest in the picture, so look at it; name probe files `..._probe.json` or the rig audit overwrites them. Details: docs/research/ULTRA_2026-12/15b_CONTACT_BUILD.md.
* [2026-12-19] STORY POSES + A HERO MOMENT (Ultra T14, opt-in): every video invented its big actions again and played its key moment at the same level as everything else. There is now a shelf of 38 story poses (each a wind-up, an extreme and a hold, with a holy version) checked as black shapes, and a recipe with a check for one hero moment per video. Learned: this figure is a big head on a column, so only arms and things held WELL CLEAR of the body read in black; raised hands go wide (165+ units from the centre); some poses can only be read from the face and must be framed close (`quiet`); two hands mirror each other unless one is moved on purpose; a kneel seen from the front only looks short; follow the ORDER in the text (the Magi fall down first, then open the gifts); the hero nearest the subject with clear floor in front, the second person later and a different way; face names that the rig does not have crash the render (the self-test checks them). Details: docs/research/ULTRA_2026-12/14b_ACTING_BUILD.md.
* [2026-12-19] PHYSICS THAT OBEYS THE WORLD (Ultra T16, opt-in): falling, tipping, breaking and rolling were hand-written curves, so things slid through each other, bounced like rubber or stopped as if on a string. Solid things that hit each other are now baked once with a real physics engine and played back; liquids, a hanging net and a floating boat have their own maths; the hands are solved onto the moving thing. Learned: a many-sided shape cannot roll (use a true circle); stops and seats are low ramps, never blocks; small things need depth lanes or they pile into a wall; a broken thing is swapped for its pieces on the contact frame and each piece is outlined once; hands push with a force that ends, they do not carry; a heave is fastest as it leaves the hands, so the body needs follow-through; thin the dust or it hides the object; a pour needs the jar's mouth in view; the motion check found a one-frame sideways jump on every step of the planned walks (fixed). Details: docs/research/ULTRA_2026-12/16b_PHYSICS_BUILD.md.
* [2026-12-19] ANIMALS THAT MOVE LIKE ANIMALS (Ultra T17, opt-in): animals were drawings that slid with swinging legs, all with one walk, and nothing could ride, lead or yoke them except by eye. An animal's hoof prints are now laid first and each kind has its own real foot order; riders, ropes and yokes hang on anchor points that move with the body; birds, fish and snakes have their own maths. Learned: an animal's back anchors must follow the real back or a rider floats when it kneels; a short neck cannot reach the ground unless it swings from low on the shoulder; small animals jog to keep up with a man; two oxen in step look like one ox copied (start the second on the other hind foot) and must be turned a little toward the camera or one hides the other; a yoke bow on the shoulder reads as a horseshoe (pegs down the neck and a cord under the throat); a lion's mane is a ruff down the chest, not a sun round the face; a dove's real wing beat cannot be shown at 30 frames a second; a fish seen from the side shows almost no swimming wave (show a school from above); a strike is never animated. Details: docs/research/ULTRA_2026-12/17b_ANIMALS_BUILD.md.
* [2026-12-19] NINE PLACES READY TO FILM IN (Ultra T18, opt-in): every video built its places from nothing and filmed them at eye level, straight on. Nine researched places now come with five saved camera angles each, the hours they can be filmed at, floor spots and an accuracy card (src/engine/sets). Learned: the 2D people are always drawn over the 3D set, so anything a person stands behind must be drawn again in front; the tall frame is only about 32 degrees wide, so a person a little to the side is off screen; a low camera that looks up cuts people at the knees; indoor beams and walls must not cast shadows; lamp light has to be painted on; a warm edge on bumpy cave rock makes orange blotches; far hills must span the whole view; a very large place (the Temple) needs its own shadow centre and view distance for every angle; long porches get real columns only near the camera. Details: docs/research/ULTRA_2026-12/18b_HERO_SETS_BUILD.md.
* [2026-12-19] A SHELF OF PERIOD OBJECTS (Ultra T19, opt-in): every video drew its own jar, lamp or basket, at a different size each time, with hands pasted on by eye and rooms filled one object at a time. There is now a kit of 71 researched objects, each with a card and one true-size drawing, usable on the ground, in a hand and on a 3D floor, and a rule that fills a room the way a real room is filled (src/props/kit). Learned: three objects drawn from memory were wrong by a third or more, so the card comes first; a small thing held in front of the chest vanishes behind a mantle or a beard; a staff, spear or oar gripped too high goes through the ground; a shadow as wide as the whole drawing makes the object look like a cut-out on a dark plate; a spindle, mirror, sword or torch cannot stand on its end and scales cannot stand by themselves; cups and flasks are gripped low so the rim shows above the fingers; a room of evenly spread objects looks like a shop window (group by job, keep to the walls, stack and lean things, leave the middle clear). Details: docs/research/ULTRA_2026-12/19b_PROPS_BUILD.md.
* [2026-12-19] LANDSCAPES FROM WHERE, WHEN AND WHICH WAY (Ultra T20, opt-in): skies, hills, trees and water were put together by eye, so the sun, the shadows, the haze, the waves and the swaying trees could all disagree. A landscape is now worked out from five plain facts (the region, the season and hour, the compass heading, the air, the wind) in src/engine/nature, and checked by `tools/qa_nature.ts`. Learned: fine texture painted on far land flickers into bars and blocks, so the land is smooth and the detail is things placed on it; clouds need a flat base and several rounded tops or they read as fingers or plates; trees need a leaf mass at every limb end or they read as umbrella skeletons; foam is a ragged band along a crest, never a white disc; marks on water that run away from the camera read as scratches; a level camera shows 3-30 m of bare ground unless small plants are laid thicker there; a village 500 m away needs a long lens; things that float must be drawn after the water; a lake storm is about a metre of sea, not mountains; a three-figure colour code breaks the colour mixer. Details: docs/research/ULTRA_2026-12/20b_NATURE_BUILD.md.
* [2026-12-19] ONE LIGHT + A COLOUR SCRIPT (Ultra T21, opt-in, waiting for the owner's yes): every person carried the same private light whatever the place, and whole videos sat in one warm colour (the Christmas video measures 71 % orange-brown). A shot now has one light plan that every figure reads (src/engine/light), and a video has a colour script that is checked as numbers before building and measured on the draft (`tools/qa_light.ts`, `tools/qa_hue.py --script --strict`). Learned: a figure's brightness must agree with the wall behind it (dimming a person in an evenly bright room reads as darker skin, not distance); one lamp cannot light a room, so lamps add up; the plan cannot see walls, so shade is said by hand; a back-lit figure is drawn darker and the rim does the work; a near light's place is measured from the camera, not the figure; dusk has no rim; a filter alone cannot make a colour arc. Details: docs/research/ULTRA_2026-12/21b_LIGHT_COLOUR_BUILD.md.
* [2026-12-20] CROWDS THAT ARE PEOPLE (Ultra T22, opt-in): 3D sets had no background people at all, and hand-placed groups stood in rows, shared a walk or looked at the camera. A crowd is now planned from the floor of the place (src/engine/world/Crowd.ts) and checked as numbers (`tools/qa_crowd.ts`). Learned: in the tall frame, places at different depths stack into a pile of heads, so standing places are tested as boxes in the PICTURE; a low camera squeezes the floor into one band (film crowds from 2.5 m up); a walker who leaves past the camera grows bigger than the main person; a standing buyer flipped between front and back view in one frame when his look target changed (a body keeps its facing, the head eases over half a second); a walker brushing past a standing person swaps drawing order in one frame (keep a body's width); a sack on the shoulder covered a face; a woman drawn beyond a well's kerb looked as if she stood in it; a story behind the main person's head is invisible; a child's jog with a short step was slower than a goat's walk; a still at one moment hides what happens four seconds later, so the check walks every frame. Details: docs/research/ULTRA_2026-12/22b_LIVING_WORLD_R2_BUILD.md.
* [2026-12-20] ONE CAMERA STANDARD (Ultra T23, opt-in): the camera checks were never run because each needed a shot table written by hand, and every scene chose its own spring, shake, blur and framing numbers. The probe run now records the camera, a tool writes the shot table, and the master check runs continuity, the camera card and eye trace by itself; new scenes take their camera from `src/engine/camera/CameraStd.ts`. Learned: the old `frameOn` is only exact for a level camera; this figure's eyes are 1.5 m up, not at a real person's height; a close shot in the tall frame is 1.3 m wide, so an over-the-shoulder camera needs 3 m; two people more than about 25 degrees apart cannot share the frame; a person cannot be revealed from behind a 3D set piece (people are drawn over the set); a far boat through a long lens looked like a wire drawing (paint it as a flat layer held in the world); a zoom or pan alone shows no depth; a foreground thing only passes the lens when it is almost in line with it; the walking figure covers only about 0.7 m a second, so a camera that leads it travels little. Details: docs/research/ULTRA_2026-12/23b_CAMERA_R2_BUILD.md.
* [2026-12-20] ANIMATIC FIRST (Ultra T24): shots were only judged after hours of drawing. Every new video now gets an animatic (the whole video as block figures through the real camera, with the real captions) before any scene code, and it is reviewed, changed and written up. Learned on the first one (Bury): a shot table that reads well can fail once it has real times (a 6.3 s shot with nothing changing; four pictures in 1.8 s); a camera on the line between two people has the other head in the way; the tall frame is about 24 degrees wide, so three people must stand close or the shot is wide; a close-up of this figure is 1.9 m of picture height; an over-the-shoulder shot is a long lens from 3 m back; a low angle from far away puts the camera under the ground; a wide high shot looks down on a holy figure; words on screen that repeat the caption are a second copy on a face; six of the faults were seen by eye on the render and each became a check. Details: docs/research/ULTRA_2026-12/24_ANIMATIC_BUILD.md.
* [2026-12-20] WORDS ON SCREEN (Ultra T25): every video sized and placed its own words by eye, a caption could cut a name in half, and nothing measured whether text could be read on a phone. Words now come from one kit (src/engine/words) and the finished picture is measured (`tools/qa_text_size.py`). Learned: measure the height of the capitals in the finished picture, not the font size in the code; measure a word at rest, not while it slams in; a key word and the caption must not say the same word at once; a verse often has an early "in" or "the" that also appears in the quoted part, so the lit words must be matched as one run; only "the" and "of" sit inside a name; sentence openers and He / His / You are not names; a phrase that also appears earlier in the script lands on the wrong word unless `after` is given; labels that only just pass the floor look weak. Details: docs/research/ULTRA_2026-12/25_WORDS_BUILD.md.
* [2026-12-20] THE ONE SPECTACLE BEAT (Ultra T26, opt-in): effects were added shot by shot at one strength, so no moment stood out. A video now plans one spectacle at script time with a fixed shape and a small budget (src/fx/spectacle). Learned: light must come through a real opening (the first render shone through the closed stone); a flat lift of the whole frame turns a night sky to grey fog; a lit doorway drawn evenly reads as a card; a held result with a fixed camera is a frozen frame (all three first clips failed the motion check for it); a pull-back whose aim slides evenly in time swings wildly while the camera is still near; a size label on the wrong building is a false claim; the witness's face is what tells the viewer how to feel. Details: docs/research/ULTRA_2026-12/26_SPECTACLE_BUILD.md.
* [2026-12-20] THE SCRIPT ENGINE, ROUND TWO (Ultra T27): the script checker had never been tested against our own viewers, and nobody who did not already know the answer ever heard a script before it was recorded. Now every sentence can be lined up with the real retention curve (tools/script_curve.py), a stranger hears the script once and says it back (tools/cold_reader.py), every line gets a picture from more than one rung (tools/picture_board.py), and one block shows the four aims with their evidence (tools/script_gate.py). Learned: sentence length and picture words explained none of the losses on our two curves; what cost viewers was answering the opening question before the last line and a line that only announces a story over a new place; a turn with new information holds (three early findings from Joseph's curve were withdrawn: they were smaller than the steps the graph was read in). On the Bury script the stranger was lost at "Me first. Then You." (who is speaking?) and in the last 12 seconds, where a second question opens after the first is answered. Details: docs/research/ULTRA_2026-12/27_SCRIPT_ENGINE.md.
* [2026-12-20] HOOK LAB (Ultra T28): every video had one opening idea, the first one, and it was built if it passed. Now five first frames are written, drawn rough, ranked and the pick's reason and a prediction are logged before building (tools/hook_lab.py). On the first run (Bury) the planned point-of-view opening came last of five: the son that line 1 is about was never seen, and the headline only repeated line 1 and lay across a face. Learned: write five; the headline uses the words the picture needs; a close head and a headline want the same place, so plan both; two people in frame 0 must stand almost in line with the lens; a thumbnail's words are as strong as the evidence (a question mark where the claim is only likely). Details: docs/research/ULTRA_2026-12/28_HOOK_LAB.md.
* [2026-12-20] THE ANALYTICS LOOP (Ultra T29): a video's real numbers lived in notes, and nobody could see the curve beside the video. Each measured video now has a numbers file, a per-second sheet (what was said and what was on screen beside the curve) and the channel has one summary page (tools/yt_stats.py, tools/retention_sheet.py). Learned: the first sheet 'found' losses every five seconds in Joseph, which was the graph being read in steps of 0.7 points, not the viewers, so marks now need three seconds and two steps, and three findings from task 27 were withdrawn; the script file's shot table can be versions out of date, so what was on screen is written from a strip of real frames; on Forgive every clear loss was a cut to a new place with new people on a set-up line, or seconds that ran on after the answer and the payoff picture had landed. The one change taken to the next video: the answer is the last line. Details: docs/research/ULTRA_2026-12/29_ANALYTICS_LOOP.md.
* [2026-12-20] SOUND FROM THE PICTURE'S OWN DATA (Ultra T30, opt-in): steps came from a rhythm, not from the feet, and every other action sound was a time typed by hand or left out. Sounds are now read from the planned walk, the planned touch and the baked physics (src/engine/sound/Foley.ts), and the phone speaker check is in the final gate. Learned: the phone check printed PASS at 101 dB because the world files had never been written, so a check that finds no world sound now fails; read the unit before setting a threshold (the bake's hit speed is metres a second); a jar's 34 contacts are one event to the ear; the sound is the smaller thing's material; louder always sounds better, so two mixes are compared at equal loudness and blind. Nobody has listened to the result yet. Details: docs/research/ULTRA_2026-12/30_SOUND_R2.md.
* [2026-12-20] HOW THE NARRATOR READS IT (Ultra T31): scripts went to the voice with no plan and one take was used. Each script now gets a performance sheet (tools/voice_sheet.py), several takes are scored line by line from what was heard (tools/take_picker.py), and hard names live in one list (voiceover/pronunciations.json). Learned: measure pace in letters a second inside the line; a word's timing often includes the quiet after it, so the first run called every sentence end a drop-out; measure pauses in the sound, not between timings; speech-to-text writes Saint as St.; the one rushed sentence the owner ever heard (Moral v4) was only 1.10 times its take's pace, so the quickest lines are always listed for listening and the ear decides. On six real Goliath takes the best take was clean on every line. Details: docs/research/ULTRA_2026-12/31_NARRATOR.md.
* [2026-12-20] ONE CHECKLIST (Ultra T33): the newest tools were built but nothing made a chat use them: the skill router named none of them, and a dry run on the next planned video found four planning steps nobody had done (the shape log, the hook plan file, the colour script, the hero moment and spectacle). There is now one checklist that reads a video's own files (tools/checklist.py) and the router points at it. Learned: a tool nobody is sent to does not exist; a list that is only a page is not followed, so the list is a tool that prints what is missing; old lines in skills that contradict a newer rule get a marked pointer, not a silent edit. Details: docs/research/ULTRA_2026-12/33_SKILLS_RULES.md.
* [2026-12-20] THE CHANNEL PLAN (Ultra T35): the calendar, the series order, the next four videos and the road to long videos are in one page (docs/research/ULTRA_2026-12/35_CHANNEL_PLAN.md). Learned: the monetisation numbers change on 1 Feb 2027 and must be read in Studio, not from memory; Shorts will not pay a small channel, so the first long video (Holy Week) is planned now; most of the engine is fixed to the tall frame and needs three or four sessions before a wide video; a sponsor page never contains a number the owner has not read off Studio himself.
* [2026-12-20] THE PROOF, PART 1 (Ultra T34): Forgive's weakest twelve seconds were rebuilt beside the published ones (7 shots became 4; the servant's face instead of his back; one pull-back that shows the heap; he falls to his knees on "million"). Learned: a high wide shot made the mountain of silver a floor of coins (film huge things from low down); the named king was out of the picture for seven seconds until his shoulder was put in the corner; a front walker's planted feet drift, so frame such a walk from the knees up; handing a man from the walking rig to the kneeling rig jumped until both had the same face plan and head turn; the motion check called a slamming word and a big close figure "camera jumps" while the recorded camera path had none. Nobody has watched it: only an upload can say whether it holds viewers. Details: docs/research/ULTRA_2026-12/34_PROOF.md.
* [2026-12-20] THE LIGHT PLAN IS ON (owner: "Yes, use it"): every new Christian video makes one light plan per shot and wraps each figure in `<Lit plan at>` (src/engine/light); never also give a figure `light` / `rim` / `formLight` by hand. The checklist (step D2L) and the code check look for it. Finished videos are not changed. Still OFF until a yes or a pick: Pro Look shading, cloth, turned bodies, bodies that bend, proportions and the adult face, women's hair / lashes / child bodies, age lines and teeth, the longer step, bodies on twos.
* [2026-12-20] THE INSTANT QUESTION (owner: a question that lands in the first 2 seconds, 50 question ideas for newcomers, and a firm way of keeping people watching): we had rules for the first frame, the script and the shape, but none for the QUESTION itself. Every new Christian video now plants one question by 2 s (on screen; the voice usually claims), names the viewer's guess, cracks it by 7 s, pays two small answers on the way and gives the answer as the last line (skill instant-question, tools/qa_question.py). Learned: a yes/no question is answered in the viewer's head and loses them unless neither easy answer is right; a question about something unknown pulls nobody; the biggest searches are the most basic questions; "open with a question" must not mean a narrator asking one every time (four forms rotate, a spoken one never twice running); the evidence for all of it is indirect, so only three of our own uploads can make it a fixed rule. Details: docs/research/2026-12-20_INSTANT_QUESTION.md.
* [2026-12-20] PLACE, TIME AND PEOPLE MATCH THE ACCOUNT (owner, Cana build: "make sure the setting place and time of day is accurate to the actual account if its not then change it and always keep these things in consideration and do them every video … as well as all people"): before any scene code write a WHEN / WHERE / WHO block in docs/<video>/cards.md, each with its verse or source: the place, the season (Cana: shortly before Passover, John 2:13 = late winter), the hour (where the text is silent, the likeliest choice, said to be ours), the weather, and EVERY person the text names or implies (Cana: "his disciples were also invited", John 2:2). Check every shot against it on the stills and fix any mismatch without asking.
* [2026-12-20] CANA v5: THE PHONE CHECK (owner: "how are these videos going to do on youtube short screen? ... are there any shots cut off ... do any edits ... to any of the hands, movements or small hairline mistakes"): the checks had passed a draft whose pictures still had faults only the eye finds. On EVERY draft, after the automatic checks: (1) make the 1-fps sheet WITH YouTube's cover zones drawn on (top 8 %, bottom 22 %, the right 15 % below mid-height) and read every frame; (2) for every held or used thing ask "what holds it, and where does the liquid come from?" (a dipper hangs from the fist by its handle, a stream needs a visible source, a jug stands ON the table, a skin is emptied neck-down); (3) a thing the script COUNTS must be countable in the picture (six separate jars, not one lump: use kit drawings on the 3D floor); (4) a crowd in a high wide shot is a pile of heads in the tall frame: show the THING the line is about instead; (5) a line that says something flows, falls or grows is never shown by a colour tint: draw the thing doing it; (6) holy figures speak with parted lips only (never teeth, never a round open mouth); (7) people in one shot stand on ONE floor at sizes that agree, with plain wall behind every head; (8) round timbers need 16+ sides or they read as bolts (`NazarethYard beamSeg`); (9) a kit prop on a 3D floor or under a camera move takes `exact` (`KitProp` rounds its scale to one decimal place by default, so a jar jumped in size for one frame); (10) when `qa_motion` names a one-frame snap, LOOK at those frames before calling it a false alarm; (11) on Windows run the checks with `PYTHONUTF8=1`. Details: skill LESSONS.md (Cana v4 → v5).
* [2026-12-21] GOLIATH HOOK 2: A LABEL IS NOT A HOOK (owner: about 40 % swiped away, average viewed about 105 %; "treat early retention as the top priority"; "make sure everything as well as objects hitting him and other views of things that are the main subject or meant to be seen are completely in frame and can be seen easily"): the published opening passed every check (score 100) and was still a caption over a standing giant; the first word that opened a gap came at 6 s. Now: (1) a question on screen from frame 0, or a gap word heard by 2 s, or the hook score is capped at 80 (gate G1); (2) the 1-second beat is an EVENT in the world caught unfinished, never a zoom, a label or a glint; (3) the first-2-second DEVICE is chosen from a library of 18 and rotated (`pick_opener.py --devices`); (4) the main subject and whatever acts on it are whole in frame, clear of poles, words and YouTube's cover zones. Learned on the build: a key object must be whole inside the frame on the shot's FIRST frame; a rig preset can half-shut the eyes ('fear') and the rig blinks unless `life={{blink: 0}}`: look at every face still of the first second; a hanging object reads against sky, not against bronze or skin; labels go on the armour, never across the face, and end left of x 918 below mid-height; a flight path reads side-on, not from behind the thrower; an eye-direction change is invisible on this rig at these sizes, so a face CHANGE (and a flinch) is the event, not a glance. A re-cut is uploaded as a NEW video; the first one is never deleted. Details: swipe-stopper `references/FIRST_2_DEVICES.md`; skill LESSONS.md (Goliath hook 2).
* [2026-12-21] GOLIATH RE-CUT 2: PEOPLE ON TENTS, HANDS ON ARMOR, NO HIT WITHOUT A LEAD-UP (owner: "people are in the middle of the tents as well as on top of the tents", "davids arm ... facing the right way, no glitching, and grabbing things properly", "the taking off and or putting on their armor with their hands ... looks realistic", the knock-out "just feels it goes straight to that"; "make new and or additional skills if necessary to fix these mistakes for next time"): (1) 2D people are painted OVER the 3D set, so background people are filtered against the set's solid pieces (`keepVisible`, src/engine/world/Occluders.ts, asked from the shot's first, middle and last camera; self-test `npx tsx tools/qa_occluders.ts`); if that empties the place, two or three people are placed by hand in checked open ground; nothing tall behind the main person's head; a close camp floor has grass clumps and stones (staging-logic section 4c); (2) never `pose="staff"` / `pose="spear"` (the code check warns): explicit hand, elbow at the side, the tip on the ground; a bundle hangs by its knot from a straight arm; (3) putting on, taking off, handing over: the fingers are SEEN on the thing for the whole action and the helper's arms never hide behind the other person (TOOL_CARDS "HELMET", "BUNDLE", "STAFF"); (4) CAUSE BEFORE EFFECT: every hit, shot, throw or fall is led up to by the doer getting ready and the thing leaving the hand, cut into the narration that is already there, in measured silences, the voice never moved (shot-design section 1b); (5) the main subject is never cut by the frame edge to make room for what he throws: make the figure smaller. Three new rows in the owner's-eye checklist. Details: skill LESSONS.md (Goliath re-cut 2).
* [2026-12-21] COSTUME CONTINUITY + WHO IS WHO (owner, Goliath re-cut 2: "why does david not have armor then all of a sudden have armor that he is taking off?", "is goliath sauls son? i dont get the story"): (1) what a person wears or holds never changes off screen: write a costume line per person per shot; a change is SEEN (whose hands, where it goes) or SAID, or it is not made; with no time to show a thing going on and coming off, tell the beat with the one object you can show completely (David keeps his tunic, only the helmet goes on and off); (2) when the voice gives no reason, the picture does (the king's helmet is too big); (3) every named person and group gets ONE label saying whose side they are on, the first time they appear, in words that add to the caption (ISRAEL'S ARMY, ISRAEL'S KING, HE'LL FIGHT GOLIATH); friend and enemy must not share a drawing; a famous story is NOT known to everyone, so the SCRIPT names the sides in one plain clause. On every draft follow each person through a 1-fps sheet. staging-logic section 7; two new rows in the owner's-eye checklist; LESSONS (Goliath re-cut 2, third pass).
* [2026-12-21] THE OPENING IS PRIORITY ONE (owner: "aim for or exceed the goal of each intro being engaging ... you haven't made it priority"): the Goliath re-cut scored 100 and I still had to call its opening "better, not very engaging". Now the first second is built first, three versions of the event are compared, and `tools/qa_opening.py` must pass (pixels + a by-eye verdict; only VERY ENGAGING passes). Learned on the rebuild: (1) the thing that moves is BIG and near the lens on frame 0 and crosses a third of the frame, never already where it ends; (2) a face must CHANGE because of it (scorn, then alarm), so do not start on the reaction; (3) it stays unfinished and keeps moving after it stops; (4) nothing stands between it and what it acts on: put it on the side away from a spear or staff, and leave out far people behind it (asked from fixed moments so nobody pops); (5) a check that finds "motion" by itself is fooled by 2D people over a 3D set, so the tool checks a claim (two boxes) against the pixels; (6) fill the quiet quarter second after the event (light on the helmet, then the count). Skill: swipe-stopper references/OPENING_GATE.md.
* [2026-12-21] THE SIX PROOFS (owner: "what is missing that maybe a large channel would have over me?", "add the prompt ... into my christian channel skills"): we had the craft rules in writing and skipped them, and the checks found wrong things but passed dull ones. Every new video now shows six proofs in one block (`tools/qa_six.py`): the opening is an event, hands have a job, not a school photo, the colour changes, few words at once, the people belong in the place; scripts name a want and a stake. Learned: measure before you tell the owner what his problem is (on his six videos a bigger first-second movement did NOT hold more viewers, and posting hour is not a lever for Shorts); a check for dullness needs a share of screen time, not a list of faults; 2D people slide against a 3D set under any camera move, so "what moved" must take several sliding layers out first. Details: skill LESSONS.md (The six proofs); docs/research/2026-12-21_GREAT_STORY_ANIMATION.md.
* [2026-12-21] KIT FROM THE VERSES, AND NOTHING VANISHES AT A CUT (owner, Goliath: "is goliath accurately portrayed? ... make sure everything is consistent"): Goliath had worn a Roman strap apron (the scale coat was built on the Roman mail shirt) and had no javelin on his back (1 Sam 17:6) and no sword (17:45, 51); David's staff and bundle were gone one cut after he walked in with them. Now: (1) for every figure whose kit the text lists, write the list with its verses and tick each item on a STILL; (2) a costume built from another era's rig part is checked piece by piece (belt, apron, sleeves); (3) what a person carries in one shot is held, worn or lying in sight in the next. Opt-in Look fields `apron: 'tassels'`, `backJavelin`, `hipSword`. Details: skill LESSONS.md (Goliath gear pass); docs/goliath/v3_notes.md.
* [2026-12-21] ONE LINE, ONE ACTION, AND CHANGE THE WORDS WHEN A BEAT KEEPS CONFUSING (owner, Goliath: "he walks up with no helmet then takes a helmet off after that which doesnt make sense"; the third time that beat confused him): (1) a three-second line may ask the picture for ONE action; "put it on, took it off" asked for two, so the words were changed to "King Saul gave him his own armor. David wouldn't wear it." (an offer and a raised palm); (2) a sentence is replaced by voicing it with its neighbours, splicing only the new words into the old slot inside measured silence, level matched, every other word time kept, never stretched; the re-cut gets its own voice, words, times (`tlR`, `TR`) and claim ledger, the published comp is untouched; (3) voice the words the owner was told; (4) a costume fault fixed on one figure is looked for on every figure built from the same rig part (Saul wore the Roman strap apron that was taken off Goliath: `apron: 'none'` = the belt alone). Details: skill LESSONS.md (Goliath: the armor is turned down).
* [2026-12-21] REAL HANDS, ARMS BEHIND WHAT THEY HOLD, A FALL YOU CAN SEE (owner, Goliath re-cut: Saul's "arms are showing through" the helmet, "unblur and make it alot more clear the grass and sky" at the brook, hands "look like wooden puppet hands ... a recurring skill", "anything else you would edit ... about goliaths fall then go ahead", "is all clothing on people accurate?", then "make this a skill and new implementation for all people no more unrealistic hands"): (1) hands get the FLESH look on every person from the one switch (skill real-hands): no line across a bare wrist, skin-tone lines between fingers, a shadow side on every finger bone, slimmer fingers; full-size crops of every hand on every draft; (2) an arm never shows through the thing it holds up: body, arms, the thing, then thumbs over its edge, the hands on its SIDES; (3) a far background that the shot looks at is drawn SHARP (sky with clouds, ridge, tents, trees); a blur filter on the far bank read as a smear, and blur is only for a thing nearer than the subject or a true focus pull; (4) a fall is filmed near and low enough that the fallen body is whole and big in the frame, with a shadow under the knees and then under the body, limp arms that hang to where down is and flop on landing, dust thrown out low BESIDE the body (crisp flat puffs, never a blur over it), and the helmet kept on when a bare dark head would read as a ball; (5) armor is checked against the DATE, not only the verse: ring mail did not exist about 1000 BC, so Saul's coat (1 Sam 17:38, the same Hebrew word as Goliath's) is scale; (6) a whole body lying down is as long as the figure is tall: check it fits the narrow frame before choosing the lens; (7) THE WHOLE BODY, EVERY TIME (owner, same day: "are the feet of goliath realistic when falling ... you need to think more when editing my videos"): the rebuilt fall had NO lower legs and NO feet, because the kneeling rig hides them and nobody asked. Before a body in an unusual position (fallen, lying, kneeling, carried, seated, from behind) is called done, go down it part by part, head to both FEET: drawn? attached? resting on what? what does it do when the body lands? A part the rig leaves out in that pose is drawn by the shot (`kneelCaps={false}` + its own legs); a knee is a bend in one leg, never a ball joint; feet flick up once when a kneeling body lands on its chest. Details: skill LESSONS.md (Goliath re-cut 3: hands, the helmet, the fall).
* [2026-12-21] THE DOUBLE CHECK: A FAILING CHECK IS LOOKED AT, NEVER LEFT (owner, Goliath: "saul is gripping helmet unrealistic or weird. find anything that looks wrong by doing a double check on the whole video ... even if its a multitude of things and or tiny fixes", "also fix whats failing"): I had delivered with the rig audit, the walk check and the motion check failing and only listed them. Each row was a real fault once looked at. Now: (1) a bowl-shaped thing (helmet, pot, basket) is carried with the jar hold from the hand planner (`jarHold` + `rigProps`), LOW in front of the belt, with explicit `elbows` so the arms hang straight beside it; a thing as wide as the chest cannot be raised to the chest without the arms crossing it, so it is offered by carrying it ACROSS and leaning, not by lifting; (2) never the `staff` / `spear` named poses: every standing spearman takes `armSolve="natural"` (they folded the elbow 50 to 60 units into the chest on 133 figure-shots); (3) in an over-the-shoulder shot the named person's FACE is never behind the near head or the near spear: stand the camera farther back and to the side and check the first and last frame; three faces in depth do not fit the narrow frame, two do; (4) an arm flung out on the far ground is drawn UP from a low camera and reads as a wave: a fallen body's far arm lies along the body; (5) an open palm held beside the head reads as a wave: give the hand the line's meaning ("The battle is the Lord's" = one finger up), and A POINTING HAND MUST BE THE INDEX FINGER BEYOND DOUBT (owner, same day: "make sure the pointer finger looks like a pointer not the middle finger ... it could be taken wrong way"): the first view had folded fingers on BOTH sides of the raised finger; show the BACK of the hand with the index at the outer edge and the three knuckles all on one side (`trueHand {kind: 'point', point: -88, palm: [180, -85]}`), and look at it at full size; (6) no blink while a light effect crosses the eyes; (7) a walker who stops keeps his stride and slows his STEP CLOCK; shrinking the stride under a planted foot drags that foot (9 px a frame); (8) a close-up arm from the viewer's side shows a hand and a half of forearm, comes in from the SIDE edge, and has no line where the forearm's end meets the hand; (9) a caption whose words are said is cleared at the cut (`clearAt` in the caption options) so the last words about one place never hang over the next; (10) a counting label rolls over three frames, never swaps in one; (11) tell the motion check the planned shakes and freezes (`--shake`, `--freeze`) and LOOK at every frame it still names; when a check is wrong (the walk check counted a travelling camera as a slide) fix the CHECK so it measures the right thing and still catches the real fault. And: the second and third seconds of an opening need life too (the stone keeps turning, the eyes follow it, the head keeps drawing back). Details: skill LESSONS.md (Goliath: the double check).
* [2026-12-21] THE FURNACE DOUBLE CHECK: WHOSE HAIR, WHOSE CLOTHES (owner: "make all adjustments and enhancements you can find ... make it clear on whose hair and clothes they are checking for burns and match it with someone unless the character wasn't shown yet"): (1) an insert of a body part (a lock of hair, a hem, a hand) STARTS ON THE FACE of the person it belongs to, and the one who checks or touches is a person already shown, in the same clothes, seen arriving before he acts (the three officials who stood by the king); (2) a drawing that runs off the frame (flames, rays) never sits inside a person's `<Lit>` wrapper (it floods the frame with one colour): give it its own `raw` entry; nobody stands at or behind the fire's back plane (he is not drawn); (3) a far landmark that a shot looks at is DRAWN flat and placed in the world, never built from 3D boxes, and its label stands beside it; (4) when a background is made lighter (white-hot fire: fire option `white`), re-check every light thing on it (the figure of light got a deeper amber heart behind it and a deeper gold outline); (5) close figures take `<Lit edge={2}>` (opt-in `formEdge`: the cel-shade edge is softened; without it a close shadow edge is a staircase), and a shadow in a shot ABOUT damage is checked: could it be taken for the damage (the hem's shade read as a scorch mark)? (6) a helper never stands exactly behind the person he handles (his helmet becomes that person's hat): half a body to the side, face in view; a two-handed tool seen from behind shows both hands; (7) faces stay out of the right 15 % below mid-height (YouTube's buttons): lower the camera's aim; (8) a rebuilt shot gets its sound cues re-timed to the new action; (9) the checks were wrong in six places and were fixed, each proved on the old numbers: the finger counter now knows the flesh look's skin-tone finger lines and warns (not fails) for a RESTING hand behind a caption or a person; a counter that rolls in place is one text; a face covered while its owner is falling or leaving, or by a person falling PAST it, is a pass; the motion check reads the recorded camera and the kit texts (`qa_motion.py --probe`, passed by `qa_all.py --comp`; a jump = a step that stands above both its neighbours); (10) no fast camera move on a holy figure even to show whose clothes they are (the 16-frame tilt became a one-second eased jib); captions are cleared at every cut (`LampCaptions clearAt`, opt-in); five heads do not fit side by side in a doorway: a face is either seen or hidden, never a sliver; (11) render bundles copy the whole `public` folder (3.7 GB each): delete each when its render is done and never run two bundling tools at once (the disk filled and two tools died). Details: skill LESSONS.md (The furnace: the double check).
* [2026-12-22] AN IDOL LOOKS LIKE AN IDOL, NOT LIKE A MAN (owner, the furnace: "can the idol or the other peoples god look different? it almost looks like a regular man with beard"): a statue of a false god is drawn with the marks THAT people gave their gods, read off their own art, so nobody takes it for a portrait: for Babylon the horned crown (pairs of bull's horns up a tall feathered cap), wide inlaid staring eyes, a robe of star discs, the rod and ring at the chest, the god's own emblem (Marduk's spade-headed staff). Write on the object card which marks are certain, which are our choice, and never NAME the god in voice or text when Scripture does not (Daniel 3 never says what the image showed). A horn rises all the way to its point (the first try arched down again and read as scallops of hair). Model: `GoldImage` in src/furnace/FurnaceShotsA.tsx.
* [2026-12-22] THE STORY LAYER (owner: a dedicated storytelling skill; diagnose first, keep what works, upgrade every weak spot): scripts were written in nine different layouts and no check could tell a story from a list (the "and then" check fired on 0 of 25 scripts; about 9 read as lists when read by hand). Every new Christian script is now ONE beat sheet (`docs/<video>/beats.md`, skill christian-storytelling-master) that passes `tools/qa_story.py` before recording and before scene code. Learned on the worked example (the furnace, 88 of 100): (1) the want came at 10 s: show it inside the first 8 s, in the picture if not in the voice; (2) a word the picture already shows is cut from the voice (the statue IS gold); (3) a line that only says what the picture shows ("he jumped up") gives its beat to the picture and a silence; (4) a check for dullness needs a field that must be filled in (the link, what the voice adds), never a word to search for; (5) when the owner's brief meets an older rule, say which wins and why (docs/RULES_CURRENT.md), never drop either silently; (6) a new check is attacked by a second reader before it is trusted: 72 trick sheets found 15 kinds of fault that the checker's own self-test had passed (a note that ran on to a second line was read as narration, "grinned" slipped past the reverence words, one quoted word excused any long sentence), and each became a self-test; (7) a worked example is checked against the BUILT video, not the plan (the sheet said no words on the last beat; the video shows THE ROPES); (8) a word list must know WHO the words are about, and must not forbid what Scripture says (Peter "was afraid": fear on a saint needs its verse, on Christ it fails). Details: skill LESSONS.md (The story layer).
* [2026-12-22] NICHOLAS BUILD ("Why Santa only comes at night", built start to finish in one run; rules the checks and the 1-fps sheet left): (1) join picture and master BY NAME (`ffmpeg -map 0:v:0 -map 1:a:0`): the draft's own voice-only track was picked and the "final" had no score or effects; read the loudness row first; (2) a room read by moonlight gets blue-grey WALLS and a strong blue tint: blue light over sand plaster is grey-brown and the night acts measured warm; look at a still before the full render; (3) every kneeling robed figure in a new video takes `kneelSoft` on `<BodyActor>` (a drawn rounded lap; without it he stands behind a box); (4) falling at someone's feet is filmed from the side, a body's length apart, both whole in frame, plain wall behind both heads, the bow 20 degrees past the library's at most; (5) a high wide shot puts a small person under the caption and YouTube's title strip: aim the camera lower, or raise it and widen the lens indoors, so the person, the window and the landing place are all above the captions; (6) a verse card is about 500 px tall: centre it at y 372 or lower and take it off on a word before the last line; (7) a match cut between two faces lands ON the name; a line that counts ("night after night") gets one framing per count, each creeping in, never one locked shot; a refrain is filmed from a new side; (8) a small guess or note is a `Label` with its own strike line (`KeyWord` has a floor size); captions `maxChars={11}`; a label starts at the cut so it has its reading time; (9) a sliver of a person at the frame edge is brought fully in or taken out; which way a pan moves the picture depends on which way the camera faces, so render a still after every re-aim; (10) hands get a job on the word (a hand on the chest ON "promise", hands lifting when the bag lands, an eye rub), a resting hand is declared `relaxed`, a look is shown with head `turn` / `pitch` / `tilt` (pupils alone are invisible), a hand at the face needs explicit `elbows`; (11) a sob is a small slow shake (2 degrees at 11 radians a second), never 4 at 24 (a one-frame snap); (12) sounds that land ON a word are turned down until the phone check clears; pick a score take by measuring it, the music service ignores the asked length; (13) checks corrected and proved on older videos: the finger counter accepts skin dimmed by the light plan, the caption rule no longer glues "It's Nicholas" as a name, the sound script writes its effect list for the audio check; a colour plan that was wrong about the story is corrected, never the story bent to the plan. Opt-in: `kneelSoft`, head `santaCap`, `add_score.py --fast`. Details: skill LESSONS.md (Nicholas: the build).
* [2026-12-22] NICHOLAS v2 (owner's frame notes: the bag "not holding ... correctly", crying hands "flipped", arms "glitching through ... the window frame", the bow "a bit boxed", "smooth out the lines on the legs", "make it with shoes if he has shoes like make it consistent in all videos i make. ask yourself if everything is consistent", "keep the angle of the scene of the 3 daughters sleeping the same ... minimal enhancements"): (1) a body that FOLDS (a bow, a prostration, a crawl) and legs in a close shot are their own SIDE-VIEW drawing, never the front rig tipped over: a back that rounds, hands that reach the ground first, one smooth leg from hip to ankle, a foot that turns about its toes or heel (models `src/nicholas/NicholasBow.tsx`, `NicholasRun.tsx`; check on a pose sheet first); (2) SHOES are decided from the context and the period, written on the person's card, and ONE colour (`look.feet`) feeds every drawing of that person in every video; (3) when the owner likes an angle, keep the camera and change only what is drawn in it; (4) measure a thing on a still before choosing its frame, and know where a wall's window, door, sill and lintel end (a long lens makes the wall a flat drawing behind every head); wall dressing that reads as a fault comes out; (5) a house door opens INWARD and the same way in every shot, and the light in a doorway is the light of the room we just saw (one constant for the night); (6) two shots of the same size from the same side are a jump cut; over a shoulder BOTH eyes of the far face are clear; (7) a small heavy bag sits IN two cupped palms, drawn after the hands; arms on a sill need the shoulders well above it; crying hands show their BACKS, fingers up; an eye is wiped with the back of a loose fist; (8) a shape the owner cannot name comes out; a toy is drawn as its kind (a teddy bear has ears, arms, legs, a muzzle); small flat things on a floor are DRAWN flat through the camera, never built from boxes; (9) when a check names a frame, look at THAT frame at full size and read the rig's recorded numbers BEFORE choosing a cause (a hand given only by `point` has two equal answers and flips: give `flex` and `dev` too); a thing that swings on a nod starts from rest. Checks corrected: the motion check excuses a key word while it settles, the acting check does not count hands that hold a thing, `qa_all.py` passes `SCORE=1` when the video has a score. Details: skill LESSONS.md (Nicholas v2).
* [2026-12-23] NICHOLAS v3 (owner: "his thumb on right hand is on the right it should be on the left", the daughters "more realistically lying on the floor", "make then end of the pathway ... complete ... figure that out for me", "make the floor not flashing", the beard from behind "two strands of hair not a filled in beard", the hood "glitch", "a better grab with his hand"): (1) a figure drawn from BEHIND takes `trueHand={{l | r: {mirror: true}}}` on every hand in view (the rig draws front-view hands, so the thumb was on the wrong side): check the thumb side on every back view, and look for the same fault on every other figure drawn that way; (2) a hand that takes hold of a person uses the hand library's `hug` shape, placed by its PALM (closed on an arm `{...HAND_SHAPES.hug, grip: 0.6, flex: 12}`, laid on a shoulder `grip: 1.5`), never a fist placed by its wrist; (3) a bearded man seen from behind takes the look field `beardRear: 'full'`; (4) a hood that comes off falls back and DOWN behind the head, drawn before the figure: nothing ever rises above a holy head; a shadow that belongs to a face is clipped to that face and lifts over three frames or more; (5) people asleep on the floor need floor beyond their heads and a shadow under them (heads at the foot of a wall read as propped up); when asked to double check a direction, check it and say what the real cause was; (6) a street has an END at both ends: decide what it leads to (a house across the lane with an arched passage, a garden wall with a gate), say it is our choice when the source names no place, then look at every shot that sees it (no strong bar or bright shape at head height beside a holy head); (7) thin lines far from a moving camera flicker: thin them out with distance (`Lane calmFrom`). All new rig options are opt-in; the golden check passed. Details: skill LESSONS.md (Nicholas v3); docs/nicholas/v3_notes.md.
* [2026-12-23] NICHOLAS v4: A FLASHING FLOOR IS TWO FLOORS IN ONE PLACE (owner: "whenever they are outside the floor seems to be flashing or flickering light ... make it not flashing but by keeping the same floor"): the lane's sand ground and its stone paving both had their top at height 0, so the renderer showed one on some frames and the other on the rest (the whole floor jumped about 14 levels for ONE frame, about one frame in four, in every outdoor shot). In v3 I had blamed the thin paving lines: a wrong cause, chosen before measuring. Now: (1) two set pieces never share a height or a plane: a `Ground` under a `Paving` (or any floor laid on another) goes 2 cm lower (`<Ground y={-0.02}>`); check every pair when a set is built, kit pieces each put their top at 0 by default; (2) when the owner says something flashes or flickers, MEASURE a patch's brightness frame by frame before choosing a cause (55 55 69 55 shows a one-frame flash at once; a still never does); (3) when two looks alternate, keep the one that was on screen most, so the fix does not change what the owner liked (the night paving took the ground's tone and texture; the joints kept their colour, which the kit mixes in linear light); (4) `python tools/qa_flicker.py <video.mp4> --sheet out.jpg` on every draft (self-test `--self-test`, 8 checks; a row "flicker" in `qa_all.py`; three or more one-frame flashes over 6 % of the picture in a shot is a FAIL; it fails Nicholas v3 on seven shots and passes v4); a WARN is looked at (a quick body dip is a movement, not a flash); (5) a rig that swaps one drawing for another (the kneeling lap for the standing robe) morphs the first toward the second before the swap (`KneelLap k` in src/engine/BodyActions.tsx, used only with `kneelSoft`). Details: skill LESSONS.md (Nicholas v4); docs/nicholas/v4_notes.md.
* [2026-12-23] NICHOLAS v5: BEHIND THE SILL, AND THE SAME MAN FROM EVERY SIDE (owner: "make Nicholas and his body actually look like he's inside behind the window ... the window sill coming across his body is covering his body", the father's hand "his thumb should be facing his body", "double check the shot from behind the father of his beard and make sure it's the correct shape", "tell me what your thoughts are on the father's looks ... when he bows down"): (1) a person seen through a window or a door is clipped to BOTH ends of the opening, the wall's outer face AND its inner face (two nested `ClipQuad`s at z 0 and z minus the wall's thickness; `NICK_WALL`, `LOW_WALL` in src/nicholas/NicholasWorld.tsx): clipped to the outer edge alone, the body is painted over the sill's top and front; look for it in every shot that sees that opening and on every other person at a window; (2) when the true cut hides more of the person than the owner liked, move the OPENING (a sill 10 cm lower), never the camera he approved, and re-check every other shot that sees that wall; (3) a second drawing of a person (a side view for a bow, a back view) is checked against his FRONT view feature by feature before it is used: where the hair ends, where the beard STARTS (at the ears) and how wide it is, the moustache's tone, the ears, the clothes; check it in the pose's extreme too (a head turned down shows the jaw as its biggest shape, and a bare jaw read as a bald man with no beard); a beard from behind leaves the ear and follows the jaw to the collar (`REAR_BEARD` in src/characters/Person.tsx, only with `beardRear: 'full'`), never a round tuft hanging below the head; (4) a hand that hangs or is half out shows its BACK or its thumb edge with the thumb toward the body (`trueHand {kind: 'relaxed', roll: 30}`); an open palm turned to the viewer on a hanging arm reads as a stiff, turned-out arm: a palm toward the viewer is a gesture and needs a raised forearm; (5) when the owner asks what I think of a look, compare it with the reference drawing side by side, say plainly whether it differs and why, and change only what makes it differ. Details: skill LESSONS.md (Nicholas v5); docs/nicholas/v5_notes.md.
* [YYYY-MM-DD] [the rule]


# TOOLKIT THAT WORKED WELL (owner: "remember these changes for future videos", 2026-12-01)
Reuse these in every new video (all in `src/jonah/` unless noted):
- `Shot` camera (vector zoom/pan with eased keys) — push-ins, follow-the-action, detail zooms, tilt-up reveals.
- `Ship` (`JonahProps.tsx`): period merchant ship with a `water` prop that sinks half the hull under a tinted water layer.
- `GreatFish`: whale with `mouth` (opens wide), `rot` (point the nose along its path), `wink`, `spout` (blowhole), `tailSpeed`.
  Leaps follow a curved path and the body turns to face the direction of travel (`leapAt` in J2).
- `ChainAlong`, `ChainBit`, `Anchor`: realistic iron chains (alternating ring and edge-on links) that can snap and swing down.
- `Amphora` (clay jars), `WaveFront` (front sea surface, slightly see-through so things under water show faintly), splash helper.
- Hades/cave recipe (J4): far + near rock layers moving at different speeds, rim light on the edges facing the light,
  stalactites under jutting rock, drifting mist bands, rising embers + falling ash, a dull red glow from below.
- Life details: fish schools swimming the way they face, crabs walking sideways, starfish, gulls, wildflowers, small boats.
- Short hair (`hairStyle: 'short'`): natural hairline with ears showing; beard sideburns start on the cheeks.
- Step-by-step action beats, a light joke in happy moments (never on holy figures), and a full-size frame audit before rendering.

# STANDARD PRODUCTION FORMAT (use this for every new short)

1. **Script** — 6 short paragraphs, one idea each (about 10 s each), calm and credible, with sources. Owner approves the script.
2. **Voiceover** — owner records it in ElevenLabs (voice Marcus `C9fbwSpEaejywLWx722Z`, model Eleven v4) and uploads the MP3.
3. **Word timings** — `python3 tools/stt.py voice.mp3 src/data/NAME_words.json` (exact time of every word).
4. **Scene list** — one scene per paragraph; each scene's key image is placed on its words with `tl.at("phrase")`.
5. **Visuals** — either (a) the owner's AI clips (Google Flow etc.), cut to the paragraphs with small speed changes, or
   (b) scenes drawn in code (`src/ark/` is the model). Mix both when useful.
6. **Captions** — `PhraseCaptions` (hand-lettered phrases, top of screen, above faces).
7. **Check stills** at full size before the long render: look for haze, ripples, overlaps, captions over faces.
8. **Render** — `npx remotion render <Comp> out/x.mp4 --concurrency=4` (run in the background).
9. **Finish** — `tools/finish_video.sh out/x.mp4 final.mp4` (quiet music that ducks under the voice, high-quality encode,
   completeness check). NEVER send a video until this prints "OK ... is complete".
10. **YouTube** — title, description with references, 3–5 hashtags, pinned comment with sources.

## Picture-quality rules (owner complaint 2026-11-30: "hazy, ripples like water")
- NO wobble/"boil" displacement filter, NO paper-texture overlay, NO sepia/saturation tint, NO sky glow gradients.
  Lines must be crisp and straight. Only a very light edge vignette is allowed (`SoftVignette` in `src/ark/ArkCode.tsx`).
- Frames render at JPEG quality 95 (`remotion.config.ts`); final encode at CRF 18.
- Owner likes the cartoon animals and the animation style; keep them.
- Quiet ambient music (code-generated, `tools/make_music.py`) under the voice is approved; voice must stay clearly on top.
- Captions: never cover faces; hand-lettered phrases at top (≈150 px), size 92, max ~26 characters / 5 words per phrase.


# PERIOD ACCURACY NOTES (researched 2026-11-30; sources are general overviews, so verify before publishing)
- **Bishops (4th c.):** linen tunic base; the paenula/phelonion cloak; the omophorion is the earliest distinctive bishop's
  vestment (Eastern bishops, 4th c.). I found NO reliable date for the polystavrion (crossed-pattern phelonion) — it is an
  icon convention, probably later. Use `BISHOP_HIST` (plain phelonion) for historical scenes, `BISHOP_ICON` for icon style.
- **Everyday dress (Late Roman East):** the tunic is the main garment of nearly everyone; clavi (stripes) on tunics; pallium/
  paenula cloaks; women wear long tunics with a mantle (palla) — my search found nothing specific on women's head coverings.
- **Old Testament people:** evidence is scarce (textiles rarely survive). Wool, linen and goat hair; cloak pins; dress close to
  neighbouring Canaanite/Egyptian art. Keep Israelites simple: undyed/earthy wool tunic, striped mantle, rope belt, headcloth.
- **Beards:** Church Fathers praised beards as manly; Apostolic Constitutions (late 4th c.) forbids shaving. Constantine is
  often said to be clean-shaven (popular sources, uncertain). Christ was often beardless in the earliest art, bearded later.
  I found nothing specific on Basil's or Gregory's beards — follow icon convention (see Church Fathers list).
- **Desert Fathers (Egypt):** sleeveless/short linen tunic, sheepskin melote on one shoulder, hood, belt, staff.
- **Rig controls added** (`src/characters/Person.tsx`): `faceStyle` (classic | dots | storybook | almond), `headScale`,
  `headStretch`, `turn` (face toward a side), beard styles (trimmed/short/medium/long/pointed/forked) with strands and
  highlights, thumbs on hands, an elbow-reach limit so arms cannot fold into zigzags.
- **Known limits:** `turn` only slides the face features (not a true 3/4 view). Some poses (carry, armsUp, tambourine) still
  bring a hand across the face/beard — avoid those on bearded characters or check the frame. Preview sheets: compositions
  `HeadShapes`, `BeardSheet`, `CostumeSheet`, `PoseTest`, `TurnTest`, `FaceStyles`.
- **Direction rule:** a character walking or pointing toward something faces it (`flip`), looks at what they speak to
  (`lookX`), and arms only reach toward the front or sides — never behind the back or through the body.


# SIGNATURE LOOK (owner approved 2026-11-30: "go with your recommendation")
- **Characters:** Storybook faces, smaller oval heads (`CharacterStyleContext` value `{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}`),
  visible necks, soft robe folds, `build` for body type (thin St. Basil ≈ 0.88, round St. Nicholas ≈ 1.1). Context-matched expressions (see corrections).
- **Lamplight (C):** indoor scenes are lit by real light sources (`Lamplit` in `src/ark/Signature.tsx`): lamps, windows, glowing doors.
- **Living Icon cards (B):** each saint or Father is introduced on a full-screen icon card (`IconCard`): gold mosaic, red frame,
  green ground, name in red Cinzel, and the source (e.g. "1 Peter 3:20–21") under the name. About 2–3 s, then the scene.
- **Illuminated Page (E):** every short opens inside a manuscript page (`ManuscriptFrame`: "PATRISTIC FAITH ANIMATED" at top,
  gold initial + title at the bottom), zooms into the picture by the second line, and pulls back out on the last line.
- **Shadow play (F):** for dramatic moments (the cross, judgment, martyrdom): dark silhouettes against a warm sky.
- Next ideas, not built yet: the monk narrator at his lamp as host; a hidden recurring lamb for kids.
- **Scenery kit** (`src/props/Scenery.tsx`): `Hills` (parallax layers via `dx`), `PalmTree`, `OliveTree`, `Rock`, `Bush` (sways),
  `Birds`, `SandRipples`, `RainSplashes`, `DustMotes`, `StoneCracks`, `WoodGrain`. Background pieces use thinner outlines (4)
  than characters (~8). Every scene should have depth layers and some ambient life.
- **Rig motion:** characters cast a soft ground shadow, shift their weight and tilt their heads slightly when standing (different
  per `seed`), robe hems and beards trail the body (follow-through), and `turn` gives a stronger 3/4 look (far eye smaller).
- **Scale:** the ark is huge (Genesis 6:15, ~300 cubits): it towers over Noah and the animals.


# IMAGE GENERATION (Google Gemini API) — set up 2026-12-01
- The owner's Google AI Studio key is saved as a network secret on the Default cloud environment for
  `generativelanguage.googleapis.com` (sent as `Authorization: Bearer`). Use Google's OpenAI-compatible endpoint:
  `POST https://generativelanguage.googleapis.com/v1beta/openai/chat/completions` with header `Authorization: Bearer proxy-injected`
  (the proxy replaces it). Image models available: gemini-3.1-flash-image, gemini-3-pro-image, gemini-2.5-flash-image.
  The generated image comes back as `data:image/...;base64,...` in the response.
- STATUS (owner decision 2026-12-05): NOT USING AI BACKGROUNDS FOR NOW. Enabling Gemini billing needs a $30 non-refundable
  prepay (credits expire after 1 year); the owner chose BLENDER 3D SETS instead (lookdev benchmark approved the same day).
  Don't ask the owner to enable billing again unless they bring it up. Huge landscapes/skies: Blender + code-drawn skies/
  nature engine. If the owner later says "billing is on": pay only "Prepay – AI Studio", never the Cloud "Postpay" box.
- Plan: AI backgrounds (rich lighting/texture like the reference channels) + the owner's consistent code characters,
  captions, timing and music on top in Remotion. Keep one fixed style prompt for all backgrounds so they match.


# ★★ BLENDER RENDERING RULES — MANDATORY (owner, 2026-12-06). For this asset-library workflow these WIN over the older
#   "EEVEE is the main renderer" note in the 3D STANDARD section above. Folders: models → ./assets/models/, HDRIs →
#   ./assets/hdris/, sound → ./assets/sfx/ (git-ignored, never committed), scripts → ./blender_scripts/, renders for Remotion → ./public/.
- RENDER: always `scene.render.engine = 'CYCLES'`, `scene.cycles.device = 'GPU'` (enable the CUDA/OptiX devices in
  preferences; if no GPU exists — e.g. the cloud workspace — fall back to CPU and SAY SO), denoising on
  (`scene.cycles.use_denoising = True`, denoiser `OPENIMAGEDENOISE`), colour management `view_transform = 'AgX'`,
  `look = 'AgX - Medium High Contrast'`. Samples: 64 for previews/tests, 128–256 for finals.
- LIGHT: always an `.exr`/`.hdr` from ./assets/hdris/ as the world: Texture Coordinate → `ShaderNodeMapping` →
  `ShaderNodeTexEnvironment` → `ShaderNodeBackground` (strength 0.8–1.5) → `ShaderNodeOutputWorld`. Rotate the HDRI with the
  Mapping node's Z rotation to place the key light.
- MODELS: never build complex real-world objects (furniture, buildings, props, people, vehicles) from basic primitives —
  import `.glb`/`.gltf` (`bpy.ops.import_scene.gltf`) or append from `.blend` in ./assets/models/; then smooth shading
  (shade smooth / shade auto smooth) + a Bevel modifier (small width, 2–3 segments, limit method Angle). Primitives only for
  simple shapes (floor planes, blocking, backdrops).
- CAMERA: focal length 35–85 mm, depth of field on (`cam.data.dof.use_dof = True`, `aperture_fstop` 1.8–4.0, focus on the
  subject with `focus_object` or `focus_distance`), and every keyframe interpolation `BEZIER` (never linear/constant).
- Single-frame test: render `test_frame.png` (64 samples) to ./public/ before any animation render; check it at full size.


# ★★ STICKMAN CHANNEL ONLY — MASTER REMOTION 2D STICKMAN ANIMATION & ENGAGEMENT SPECIFICATION (owner, 2026-12-07)
# Applies to every Stickman ("Told by Noah") video. The rig/physics/emotion build spec that goes with it is in
# `.claude/skills/stickman-videos/references/RIG_ENGINE_SPEC.md`. How it fits the existing Stickman rules (ask the owner
# before overriding any of these):
#   • Code location: the channel rule keeps Stickman code in `src/stickman/` (never mixed with the Christian rig), so the
#     `src/components/character/` modules below live at `src/stickman/character/` unless the owner says otherwise.
#   • Voiceover reactivity: the narration is the narrator's voice, not a character's. Syllable-driven head-bobs, gestures and
#     the active-speaker lean apply to a character only while THEIR OWN quoted line plays; during narration characters get
#     idle life + reactions (listeners nod / shift weight). Mouths still move only on that character's quoted words (LESSONS.md).
#   • Pacing: the 2.5-second reset rule is the minimum; Stickman shots still average 1.2–2 s (BREAKDOWN.md).

You are an expert Motion Designer, Technical Animator, and Remotion Engineer. Your objective is to produce high-retention, broadcast-quality 2D stickman storytelling videos set against rich, detailed environments. Every component, scene, and animation you write must strictly adhere to the following architectural, visual, and pacing standards.

## 1. CORE ANIMATION & MOTION PRINCIPLES
- **Zero Linear Movement:** Strictly forbid `interpolate()` with linear easing for character motion, camera moves, or prop appearances. All spatial translations, rotations, and scales must be driven by Remotion’s `spring()` physics or custom cubic-bezier curves (`Easing.bezier(...)`) that mimic real-world momentum.
- **The 12 Principles of Animation in Code:**
  - **Anticipation:** Every major action (jumping, running, pointing, throwing, reacting) must be preceded by a 3-to-6-frame counter-movement (e.g., crouching down before jumping, pulling the arm back before pointing).
  - **Follow-Through & Overlapping Action:** Limbs, head tilts, and accessories must never stop on the exact same frame. Offset joint rotations by 2–4 frames (e.g., torso stops -> neck/head settles 3 frames later -> hands settle 2 frames after that).
  - **Squash & Stretch:** Dynamically calculate `scaleX` and `scaleY` inversely proportional to vertical and horizontal velocity (`scaleX = 1 / scaleY` to preserve volume). Squash on floor impact; stretch at peak velocity.
  - **Arcs:** No limb or projectile may travel in a straight vector line. All hand gestures, head turns, and jumps must follow curved parabolic or rotational arcs.

## 2. ENVIRONMENTAL INTEGRATION & LIGHTING
Because the characters are 2D vectors placed inside detailed, high-craft backgrounds, they must never look like flat stickers pasted on top of an image:
- **Dynamic Grounded Contact Shadows:** Every character must render a dark, blurred radial-gradient ellipse directly beneath their feet at ground plane (`y = floorLevel`). As the character’s `y` height increases (jumping, floating, falling), the shadow must dynamically decrease in `scale` and `opacity` and increase in `blur`.
- **Directional Rim-Lighting & Color Bleed:** Every character container must accept a `lightColor` and `lightAngle` prop matching the scene's background light source. Apply a crisp SVG `<feDropShadow>` or layered CSS `drop-shadow` to cast a subtle 1px–3px rim highlight on the edge of the stickman facing the light, plus a soft ambient shadow on the opposite side.
- **Atmospheric Depth & Z-Layering:** Separate every scene into at least 4 distinct Z-planes:
  1. `Z-0` Far Background (slowest parallax, slight Gaussian blur if depth-of-field is active).
  2. `Z-1` Midground Environment / Set Pieces.
  3. `Z-2` Active Stickman Characters & Interactive Props.
  4. `Z-3` Foreground Framing Elements / Floating Dust Motes / Light Leaks (fastest parallax).

## 3. AUDIO-VISUAL SYNC & MICRO-ACTING
- **Voiceover Amplitude Reactivity:** Use `@remotion/media-utils` (`useAudioData` and `visualizeAudio`) to read the active voiceover track's real-time volume/frequency spectrum.
  - Drive subtle, organic head-bobs, upper-torso lean, and gesture emphasis synced to vocal syllables.
  - When multiple characters are on screen, apply a subtle active-speaker glow or slight forward scale/lean to whichever character matches the active audio track, while the listener subtly nods or shifts weight.
- **Mandatory Idle Life:** No character may ever be 100% frozen. Even during pauses, apply a continuous, multi-layered sine-wave idle loop:
  - Slow chest/torso breathing cycle (`Math.sin(frame * 0.08)`).
  - Asynchronous micro-sway in the wrists/hands and subtle weight shifts between feet.
  - Natural eye/brow micro-blinks every 90–140 frames.

## 4. HIGH-RETENTION PACING & CAMERA CHOREOGRAPHY
- **The 2.5-Second Visual Reset Rule:** Viewer retention drops if a frame remains static. Every 60 to 90 frames (2 to 3 seconds at 30fps), execute at least one deliberate visual shift:
  - A smooth spring-driven camera punch-in (e.g., `1.0x` to `1.18x` on a dramatic line).
  - A whip-pan with directional motion blur to a new focal point.
  - A character posture/emotion state transition.
  - A spring-animated visual metaphor or prop pop-in.
- **Virtual Handheld Camera Rig:** Wrap every scene in a `<CameraRig>` component that applies continuous, low-frequency Perlin-noise or multi-sine floating drift (`translateX`, `translateY`, and sub-degree `rotate`) so the frame always feels alive and cinematic.
- **Reusable `<PropPop />` System:** Build a standardized component for visual gags, icons, thought bubbles, charts, and objects. Props must spawn at the character's hand or shoulder with a snappy spring overshoot (`damping: 12, stiffness: 180`), slight rotational wobble, and crisp drop shadow.

## 5. CODE STRUCTURE & CLEANLINESS
- Keep all character rigging, inverse kinematics, physics constants, and pose libraries strictly modular inside `src/components/character/`.
- Expose clean, declarative props on the `<Stickman />` component (`action`, `emotion`, `facing`, `intensity`, `speaking`, `lightColor`) so scene timelines remain readable and easy to direct frame-by-frame.
