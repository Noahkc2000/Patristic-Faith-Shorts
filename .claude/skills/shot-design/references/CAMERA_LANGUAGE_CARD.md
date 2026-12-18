# CAMERA LANGUAGE CARD — fill one for every video (Mastery 6/7, 2026-12-18)

The card says, BEFORE any shot is built, how the camera behaves in this video and how that behaviour changes with the
story. It is a JSON file the planner reads: `docs/<video>/camera_card.json` = `{"card": {...}, "beats": [...]}`.

```
npx tsx tools/plan_camera.ts --grammars                                  # the six grammars and their rules
npx tsx tools/plan_camera.ts docs/<video>/camera_card.json [--md]        # plan + check (exit 1 on FAIL)
npx tsx tools/plan_camera.ts docs/<video>/camera_card.json --audit docs/<video>/shots.json   # check the built shot list
```
Code: `src/engine/camera/CameraLanguage.ts` (`planShots`, `checkCameraPlan`, `fromShotEntries`, `intensityGraph`).

## The template
```jsonc
{
 "card": {
  "video": "…",
  "grammar": "scale-contrast | witness | investigation | icon-stillness | journey | confrontation",
  "idea": "ONE sentence: how the camera sees this story (say it to the owner)",
  "cast": {"<id>": "hero | holy | threat | authority | witness | crowd | object | place | text"},
  "reverent": ["<id>", …],          // reverence guard whatever the role (no worm's-eye, dutch, punch, whip, dolly-zoom, shake)
  "screenSide": {"<id>": "L | R"},  // who holds which side for the whole video (180° line, screen direction)
  "lensSet": [24, 35, 50, 85],      // 3–5 lenses, each with a meaning (LENS_AND_MOVE_MEANING.md)
  "flipAt": 40.0,                   // optional: when the language flips (the turn of the story)
  "sections": [{"from": 0, "to": 4.2, "label": "hook", "intensity": 7}, …],   // story intensity 0–10 (Inside Out)
  "contrast": [{"component": "space|line|shape|tone|colour|movement|rhythm", "affinity": "calm looks like…", "contrast": "intense looks like…"}],
  "notes": ["…"]
 },
 "beats": [
  {"id": "B1 …", "t0": 0, "t1": 1.8, "kind": "hook|proof|establish|introduce|dialogue|reaction|action|impact|insert|scripture|rehook|answer|turn|grief|glory|payoff|journey|threat|prayer",
   "subject": "<cast id>", "key": 1.12, "why": "the story reason for the move",
   "move": "optional: force a move", "size": "optional", "mm": 0, "elev": 0, "yaw": 0, "camHeightM": 0, "eye": {"x": 0.5, "y": 0.33},
   "tags": ["hook", "payoff", "ots", "pov", "insert", "icon", "eyejump", "flip", "callback"]}
 ]
}
```
Leave a field out and the planner fills it from the grammar + intensity (deterministic: the same card always gives the same plan).
Fill it in by hand when you have decided (a director's call always wins over the planner).

## What the checker catches
FAIL `REVERENCE` (a forbidden move/angle on a holy or reverent figure) · WARN `MOVE_MONOTONY` (one move > 40 % of shots) ·
`NO_STILLNESS` (fewer holds than the grammar wants) · `NO_REASON` · `FAST_RUN` · `SIZE_RUN` (3 same sizes in a row) ·
`EYE_JUMP` (planned eye targets > 0.35 frame widths apart across a cut, unless tagged `eyejump`) · `SCALE` (the threat
filmed at his own eye level before the flip) · `INTENSITY` (the camera's contrast does not follow the story: Spearman ρ < 0.3)
· INFO `FRONTAL`, `SIGNATURE` (the grammar's devices to include).

"Camera contrast" per shot (Block): the cut's jump in size/angle/lens from the shot before, how extreme the angle and lens
are, the move's energy, how much happens inside the frame (`EVENT_ENERGY` by beat kind) and the pace.

---
## Worked example 1 — David vs Goliath (scale-contrast) — `docs/goliath/camera_card_v3.json`
- **Idea:** Goliath is always filmed from a boy's eye height (1.5 m), looking up, cut by the frame top, with a normal man beside
  him; David is filmed level and close. When the stone strikes, the camera FLIPS: Goliath high and far, David slightly below.
- **Roles:** goliath threat · david hero + reverent · bearer/soldiers witness · saul authority · coat/stones/hair object.
- **Lenses:** 24 (Goliath close from below) · 35 (full figures, the fall) · 50 (David MS) · 65/85 (David's face, the answer) · 100 (inserts).
- **Intensity:** hook 7 · flash-forward 8 · ledger 5 · forty days 4 · David arrives 3 · scoff 6 · sling 6 · answer 8 · fall 10 · never thanked 4 · payoff 6.
- **Block plan:** SPACE — David's shots deep and calm (65–85 mm), Goliath's steep (24–35 mm close from 1.5 m). MOVEMENT —
  holds around David, Goliath's heavy slow walk, one shake (the hit). TONE — soft light on David, hard sun and helmet shadow on Goliath.
- **Result:** 24 beats, pushIn 5 · hold 10 · tiltReveal 2 · rack 2 · truck · jib · follow · arc · craneUp; ρ = 0.85; PASS (0 WARN).
  The v2 shot list audited with the same card: pushIn 12/19 (63 %), 4 SCALE warnings (S2, S4, S9, S13), 2 eye jumps, ρ = −0.23,
  and 1 REVERENCE FAIL (the loop whip off David's face).

## Worked example 2 — a Gospel healing (witness) — e.g. the blind man at Bethsaida (Mark 8:22–26)
- **Idea:** we stand in the crowd at their height; the closer we get to Jesus the quieter and steadier the camera; His touch is
  the stillest shot; the man's first blurred sight is a rack focus from blur to people "like trees, walking".
- **Roles:** jesus holy · blindman hero · friends witness · crowd crowd · hands object. Screen: Jesus R, the man L.
- **Lenses:** 35 (in the crowd) · 50 (two-shot) · 85 (faces, the touch) · 100 (the hands insert).
- **Intensity:** hook 7 · led by the hand 3 · out of the village 4 · spit + touch 6 · "I see men like trees" 8 · second touch 9 · sees clearly 7.
- **Signature devices:** crowd shoulders wiping the lens as they walk out of the village; the POV rack focus (blur → shapes → clear);
  the low 3/4 slow push on Jesus' second touch; HOLY presets throughout (no whip/punch/shake on Him).
- **Flip:** none — the change is in FOCUS, not in height (affinity of space, contrast of tone and focus).

## Worked example 3 — "Was Jesus born on 25 December?" (investigation)
- **Idea:** locked-off and exact; every proof gets a macro insert and a rack from the page to the reader's face; the camera moves
  only when two clues connect; the answer is the only big move (a pull-out from the calendar to the whole sky).
- **Roles:** reader hero · documents object · verse text · Saturnalia crowd crowd (high, compressed, 100 mm).
- **Lenses:** 50 (reader) · 85 (pages) · 100 (crowd compression) · 24 (the answer pull-out).
- **Intensity:** hook 7 · myth stated 5 · first document 4 · second document 5 · the link 7 · answer 9 · payoff 6.
- **Block plan:** RHYTHM — calm, even cuts on documents (affinity), then a quicker run as the clues connect (contrast). TONE —
  warm lamp on the reader, cold grey on the myth's sources.
- **Signature:** match cut from one document's shape to the next; rack evidence → face; one pull-out at the answer.

## After the video
Log the grammar in `docs/variation_log.md` (camera grammar is one of the variation engine's rotating dimensions) so the next
video uses a different one where the story allows.
