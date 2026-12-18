# David vs Goliath v3 — CAMERA PLAN (Mastery 6/7 cinematography, 2026-12-18)

Same script (`docs/goliath/script.md`), same voice and word times (`src/data/goliath_words.json`, times below from
`src/goliath/goliathTimes.ts`), same hook plan (`hook_plan.json`). This plan changes only HOW THE CAMERA SEES the story.
Machine-readable card + beats: `docs/goliath/camera_card_v3.json` → `npx tsx tools/plan_camera.ts docs/goliath/camera_card_v3.json`
(24 beats, PASS, 0 WARN, camera-vs-story ρ = 0.85).

## 1. Why v3 needs a new camera (what the v2 audit found)
- v2 is a flat 2D set zoomed and panned. Its `shots.json` PLANNED a worm's-eye hook, low angles, a high wide and an OTS, but the
  picture never showed them: every person faces the lens, at eye level, centred. **The plan passed the checker; the picture did not do the plan.**
- **Scale never reads.** Goliath is drawn about as tall as everyone else; in the OTS (S9) David's shoulder is huge and Goliath small
  and far — the scale is upside down. `plan_camera --audit` flags S2, S4, S9, S13 (filmed at his own eye level).
- **One move for everything:** push-in on 12 of 19 shots (63 %). Only 3 holds. The loop whip-pans off David's face (REVERENCE FAIL in the audit). Camera energy does not follow the story (ρ = −0.23):
  the fall (the climax) is one of the calmest shots.
- Eye-trace (`qa_eyetrace.py --plan shots.json`): 5 cuts make the eye jump > 0.33 frame widths (16.10 "Then a young shepherd",
  25.83 the OTS, 30.33 the sling, 32.40 the card, 43.63 "never thanked"); 3 near-jump-cuts on the same subject (36.0, 45.8, 47.7).
- `qa_shots.py`: ASL 2.28 s, 5 shots > 3.5 s, CAPFACE at 8 moments.

## 2. The camera language card
- **Grammar:** scale-contrast. **Idea (say it to the owner):** Goliath is always filmed from a boy's eye height (1.5 m), looking
  up, often cut off by the top of the frame, with a normal man beside him; David is filmed level and close. When the stone hits,
  the camera FLIPS: Goliath is seen from above and far away, David from slightly below.
- **Roles:** Goliath = threat · David = hero + REVERENCE GUARD (owner: no worm's-eye, dutch, punch-in, whip, dolly-zoom or shake on
  him) · shield-bearer, soldiers = witnesses (the shield-bearer is Goliath's REFERENCE MAN, 1 Samuel 17:7) · Saul = authority.
- **Screen sides for the whole video:** Israel and David LEFT, the Philistines and Goliath RIGHT. David looks and travels
  screen-right toward Goliath; Goliath looks screen-left. The stone always flies left → right. Never cross this line.
- **Lens set:** 24 mm (Goliath close from below — distortion makes him loom) · 35 mm (full figures, the valley, the fall) ·
  50 mm (David MS, Goliath's sneer) · 65/85 mm (David's face, the answer) · 100 mm (inserts: coat, hair, forehead).
- **Intensity (0–10):** hook 7 · flash-forward 8 · ledger 5 · forty days 4 · David arrives 3 · the scoff 6 · the sling 6 ·
  the answer 8 · the fall 10 · never thanked 4 · payoff 6.
- **Block contrast plan:** SPACE — David's shots deep and calm (65–85 mm, level); Goliath's steep (24–35 mm from 1.5 m, close).
  MOVEMENT — holds around David; Goliath walks slowly and heavily (`giantTime(2.9)` = ×1.29 on his step and gesture timing);
  ONE shake in the whole video (the hit, on Goliath, 4 px). TONE — soft light on David; hard noon sun flaring on the bronze, his
  face in the helmet's shadow; the bare forehead is the one lit skin when the scan passes.
- **The flip:** 40.02 s (the stone sinks in). Before: Goliath low-angle and close. After: Goliath high and far; David slightly low.

## 3. Build it in 3D (recommended)
The look the owner approved stays (storybook rig people, painted toon set), but the camera needs real depth, so build the
Valley of Elah as a `World3DStage` set (like LivingWorldTest's 3D market) instead of a flat plane:
- **Ground:** a wide valley floor (`InkBox` painted sand/grass) with the brook bed crossing it (stones in the water; `PremiumWater`
  ideas) between the two ridges; dry grass tufts; scattered limestone.
- **Ridges:** Israel's ridge on the LEFT (x < 0), the Philistine ridge on the RIGHT, each with a line of tents and standing men
  (`group3D`/`walkers3D` + far `FarPerson` lines in haze); `Hills` + `FarRange` behind; `MountainRange` never pyramids.
- **People:** David 1.55 m (youth, beardless), Saul 1.95 m, the shield-bearer 1.7 m carrying the big shield in front of Goliath,
  Goliath **2.9 m** (scale only — no height number is ever said or shown). ActingPerson renders get `scale × giantRenderScale(h)`;
  Extra2D figures use `spec.heightM` directly. Iron Age IIA kit as in `script.md` (scale coat, bronze helmet, greaves, javelin
  between the shoulders, iron spear head); clean-shaven Goliath; no gore.
- **Haze:** the painted preset's fog; far armies pale (`hazeAmount`), Goliath in mid-distance shots slightly hazier than David.
- **Sizes for our rig:** our cartoon heads are big, so use `RIG_H` (Rigs.ts): CU 1.4 · MCU 2.0 · MS 2.6 · FS 2.9 m of picture
  height for a 1.75 m person; for Goliath multiply by 2.9/1.75 = 1.66. OTS: `otsShot(listener, speaker, +1, {back: 1.45, out: 1.0})`.
- **DOF:** `World3DStage focus={stageFocus({mm, fStop: 2.8, focus, backDepth, foreDepth})}` only on inserts, the rack shots and
  the CUs of David (soft background = intimacy). Keep wides sharp (deep focus = the world is real).

## 4. Shot plan, beat by beat
Columns: words · size / lens / camera height / angle (elev°, yaw°) · move + WHY (lands on) · depth layers · eye in → out
(x, y as fractions of the frame) · transition in · sound bridge. "↑" = camera looks up.

| # | time · words | size · lens · cam h · angle | move + why | depth layers (FG / subject / BG) | eye in → out | in | sound bridge |
|---|---|---|---|---|---|---|---|
| B1 | 0.00–1.80 "Goliath wore a hundred and twenty-five pounds of bronze." | MS ×1.66 · 24 mm · 1.5 m · ↑ −24°, yaw −28 | slow push (×0.9) from frame 0; the spear butt plants ON "hundred" (1.12) | FG: tall dry grass blades out of focus at frame bottom-left · Goliath head cut by the frame top · the shield-bearer's shield edge at right, his head at Goliath's chest (REFERENCE) · BG: Philistine tents in haze | (0.55, 0.30) | frame 0 = loop seam | frame-0 sound: bronze footstep + scale-armour jingle (real recordings, no sub-bass) |
| B2 | 1.80–4.19 "of bronze armor." | INSERT · 85 mm · ↑ −10° | slow truck ACROSS the scales (counting them) — first proof card 5,000 SHEKELS ≈ 125 LB · 1 SAMUEL 17:5 at ~3.0 s | FG: his forearm edge · the bronze scales, rim light · BG: blurred sky | (0.55, 0.40) | hard cut on the plant's settle | scales clink under the cut (L-cut of the step) |
| B3a | 4.19–5.40 "One stone…" | WS · 24 mm · 1.3 m (David's sling hand) · ↑ −8° | HOLD: POV from the sling — the stone leaves the lens and flies through the depth at him | FG: the sling pouch opening (out of focus) · Goliath mid-frame, small, haze · BG: his line | (0.55, 0.36) | hard cut | stone whiz begins 2 f before the cut (J-cut) |
| B3b | 5.40–6.65 "…found the spot it missed." | ECU · 100 mm · ↑ −12° | HOLD: the stone FREEZES a hand's width from the bare forehead, then rewinds out of frame (flash-forward device) | FG: the frozen stone, sharp · his forehead and helmet rim · BG: soft | (0.55, 0.36) | match on the stone's position | rewind sound; silence after "missed" |
| B4 | 6.65–11.04 "A bronze helmet. An iron spear tip, fifteen pounds." | FS ×1.66 · 35 mm · 1.5 m · ↑ −18° | TILT REVEAL helmet → spear head; push onto the iron head on "fifteen" (9.76); a ledger list builds at the top (GOLIATH'S GEAR) | FG: the shield-bearer's shield at right (≤ 25 % width) · Goliath · BG: Philistine ridge | (0.58, 0.28) | hard cut | helmet tap on "helmet", spear ring on "spear" |
| B5 | 11.04–14.95 "For forty days, he dared Israel to send one man." | EWS · 24 mm · jib 2 → 7 m · elev 12° | JIB over the backs of Israel's front line (heads + spear tips pass the lens) to reveal the EMPTY valley floor, Goliath small in it, "DAY 40" counter | FG: Israelite shoulders/spears wiping the bottom · MG: the empty brook · BG: Goliath + Philistine line in haze | (0.58, 0.42) | foreground wipe (shoulders) | army murmur bed rises; Goliath's distant shout (L-cut) |
| B6 | 14.95–16.11 "Nobody went." | MS · 50 mm · 1.7 m · elev 6°, yaw 30 | HOLD (shame lands; the camera refuses to move) | three soldiers in depth (not a row), eyes down/away | (0.50, 0.30) | hard cut | murmur dies to wind |
| B7 | 16.11–19.08 "Then a young shepherd named David showed up." | FS · 35 mm · 1.5 m · eye level, yaw 25 | FOLLOW David walking screen-RIGHT through the camp; a tent rope and a spear rack pass the lens (`wipeTime`) | FG: tent rope, spear rack · David · BG: tents, soldiers turning to look | (0.42, 0.26) — enter near B6's point (0.50, 0.30) | hard cut ON his first step (cut on action) | his footsteps on gravel lead in (J-cut 0.2 s) |
| B8 | 19.08–21.39 "King Saul put his own armor on him." | MS · 50 mm · 1.9 m · elev 10° (on David) | HOLD high on the boy: the king's helmet swallows him; Saul towers in the frame (a head taller) | FG: Saul's arm placing the helmet · David · BG: the royal tent | (0.45, 0.32) | hard cut | armour clank (real), cloth |
| B9 | 21.39–22.72 "David took it off." | MCU · 65 mm · level −2°, yaw −24 | PUSH (slow) landing on his uncovered face on "off" (22.13) — cut on the action of the hands on the brim | David · BG soft (DOF) | (0.47, 0.33) | cut on action | helmet set down on wood |
| B10 | 22.72–25.82 "He chose a sling and five smooth stones." | INSERT (POV) · 50 mm · elev 60° | RACK from the brook glitter to the stone in his palm; five stones counted into the pouch | his hand + the stones · water | (0.50, 0.45) | hard cut | water trickle, stone clicks ×5 |
| B11 | 25.82–27.28 "Goliath scoffed:" | OTS from David · 35 mm · 1.35 m (over David's shoulder) · ↑ −20° | HOLD: Goliath steps in BEHIND his shield-bearer; his head breaks the frame top; David's shoulder ≤ 30 % width at LEFT | FG: David's shoulder + sling (left) · MG: the shield-bearer (reference, 1.7 m) · Goliath | (0.60, 0.27) | hard cut | his laugh starts 0.2 s early (J-cut) |
| B12 | 27.28–30.32 "Am I a dog, that you come at me with sticks?" | MCU ×1.66 · 50 mm · 1.5 m · ↑ −18°, yaw −40 | slow PUSH on the sneer; he jabs the spear on "sticks" (29.62) | Goliath · BG: sky + Philistine spear tips | (0.58, 0.31) | hard cut | spear whoosh on "sticks" |
| B13a | 30.32–31.40 "But a sling…" | INSERT · 85 mm | HOLD: the pouch whips round past the lens (the motion carries the eye) | the sling, motion blur (`SubframeBlur`) | (0.45, 0.36) | match cut on the spear's jab direction | sling whirr (real) |
| B13b | 31.40–32.40 "…is no stick." | MS · 50 mm · −6°, yaw 26 | ARC 20° round David (the turn): Israel's ridge swings away, the Philistine line swings in | David · BG swings | (0.44, 0.30) | hard cut | whirr continues (bridge) |
| B14 | 32.40–34.45 "Israel's best slingers could hit a hair…" | INSERT (Judges 20:16 card) · 85 mm | HOLD — read it; verse page squared, readable English | the card | (0.50, 0.36) | hard cut | whirr out, a soft page sound |
| B15 | 34.45–36.02 "…and not miss." | ECU · 100 mm | RACK to one hair lit by the sun; the stone flicks past LEFT → RIGHT | the hair, sharp · stone blur | (0.50, 0.40) | hard cut | tiny whiz |
| B16a | 36.02–38.35 "And all that bronze left one spot bare:" | FS ×1.66 · 35 mm · 1.5 m · ↑ −20° | TILT down with a gold SCAN line from helmet to greaves; each covered piece dims | shield-bearer at his side (reference) · Goliath · haze | (0.57, 0.30) | hard cut | scan tone (soft, no riser) |
| B16b | 38.35–40.02 "his forehead." | ECU · 100 mm · ↑ −14° | PUSH into the one lit bare spot, landing on "forehead" (39.13) | forehead + helmet rim | (0.55, 0.34) | hard cut | SILENCE RULE 0.55 s before "forehead" (room tone only) |
| B17 | 40.02–41.61 "The stone sank in." | MCU profile · 65 mm · −6°, yaw −70 (from David's side) | HOLD — the hit is the event: 2-frame flash, 4 px shake on him only | Goliath in profile, facing LEFT | (0.58, 0.32) | hard cut on impact | one stone hit (real, no sub-bass) |
| B18 | 41.61–43.62 "The giant fell on his face." | WS · 35 mm · camera 6 m up · elev 30° (THE FLIP) | HOLD high and far: he falls face-down toward David (screen-left), dust, the helmet rolls; knock-out timing from LESSONS (no stunned sway; land ON "fell"/"face") | Goliath small on the valley floor · David small at left · both armies at the frame edges | (0.55, 0.45) | hard cut | body fall + armour clatter (real) + dust; army gasp |
| B19 | 43.62–45.77 "But David never thanked the sling." | MCU · 65 mm · −8°, yaw 24 | HOLD: the sling slips from his fingers; he looks up | David · BG: the ridge soft | (0.47, 0.33) — enter near B18's David | hard cut | wind only (quiet) |
| B20 | 45.77–47.72 "He'd already shouted why…" | MS · 50 mm · −10°, yaw 30 | CRANE UP with his raised hand toward the sky (hope) | David · sky opening | (0.45, 0.30) | hard cut | score swells softly |
| B21 | 47.72–50.10 "The battle is the Lord's." | CU · 85 mm · −12°, yaw 22 (HOLY.teach-style) | slow PUSH (6 %) landing on "Lord's" (48.80); light from behind; cut 0.4 s after the last word, camera still moving | David · soft BG | (0.52, 0.32) | hard cut | J-cut: Goliath's bronze footstep leads 0.2 s into the loop seam |

**Loop seam (no whip on David):** the last frame's focal point (David's eyes ≈ 0.52, 0.32) sits where frame 0's focal point is
(Goliath's eyes ≈ 0.55, 0.30), so the hard cut back to frame 0 is an eye-trace match cut; the bronze footstep pre-laps it.

## 5. Rules this plan keeps
- **Hook (RETENTION MAX):** frame-0 subject = line-1 subject (Goliath) · a familiar figure named by 1.5 s · the first cut keeps
  the subject (B2 = his armour) · words on screen from frame 0 (HookHeadline GOLIATH: / 125 LB OF BRONZE) · first proof by 3 s.
- **Reverence:** David never gets a worm's-eye, dutch, punch-in, whip, dolly-zoom or shake (lowest angle on him −12°).
  No dolly-zoom anywhere (the grammar allows 0).
- **Safe zones:** faces/action y 20–58 %, captions y 62–72 %, nothing to read in the bottom 22 % or right 15 %; Goliath's head
  may break the TOP edge (on purpose) but never the caption band.
- **Christian-channel sound:** no deep thuds or sub-bass hits on the fall, the hit or the punch-ins; real recordings of visible actions.
- **Goliath v2 LESSONS:** knock-out = head snap, near free-fall to the knees, topple from the knees, landing on the word;
  `kneelLegs` + `kneelTip`; walkers at constant speed with `personWalk` arm swing; caption hide ranges need unique two-word starts;
  a CU face that drops — the camera follows a beat late; `overShoulder`: flip `side` for the reverse (or `otsShot` with one lineSide).

## 6. Checks for the lead's rebuild
1. Write `docs/goliath/shots_v3.json` from the built cameras; `npx tsx tools/qa_continuity.ts docs/goliath/shots_v3.json`.
2. `npx tsx tools/plan_camera.ts docs/goliath/camera_card_v3.json --audit docs/goliath/shots_v3.json` — PASS, no SCALE warnings.
3. For every scale shot: `scaleReads(cam, goliath, bearer).ok === true` (camera below his eyes and ≥ 1.35× or head cut by the top).
4. Draft: `python3 tools/qa_eyetrace.py goliath_v3_draft.mp4 --plan docs/goliath/shots_v3.json --sheet out/goliath/v3_eyetrace.png`
   (no WARN except tagged `eyejump`), `qa_shots.py`, `qa_motion.py`, `qa_all.py`.
5. **Plan vs picture:** at full size, at every cut, check the picture does what the row says (is the angle really low? is the
   shield-bearer really beside him? is David's shoulder ≤ 30 % of the width?). v2 failed exactly here.
