---
name: animation-commands
description: JOBS CHANNEL ONLY — the library of reusable trigger commands and procedural action primitives for occupation videos, with the real TypeScript interfaces in src/jobs/engine/commands.ts. Body & locomotion (/walk-heavy, /crawl-tight, /climb-ladder, /brace-impact, /exhausted-slump, /flinch-hazard, coughingFit), tool & work (/swing-heavy-tool, /precision-craft, /haul-load, /operate-lever-valve, /pour-molten-liquid), camera & director (/cam-macro-hands, /cam-whip-cut, /cam-dolly-tension, /cam-pov-hazard, /shift-progression). Use it to MAP EVERY BEAT of a Jobs script to commands before writing scene code (tools/jobs_beatmap.py suggests them), whenever the owner types one of these triggers, and when adding a new work action. Not for the Christian or Stickman channels.
---

# Animation Commands — the Jobs channel's action library

The owner is a beginner: explain in plain words. A **command** is a pure function of time that returns everything a
beat needs: the body pose, where the body travels, the face, the blink, the **sound cues** and the numbers to draw
the prop. Because it is pure (no randomness, no state), the same frame always renders the same picture, and the sound
is computed from the SAME numbers as the motion, so they never drift apart.

Code: **`src/jobs/engine/commands.ts`** (commands) · **`src/jobs/engine/presets.ts`** (springs, curves, load classes)
· **`src/jobs/engine/WorkProps.tsx`** (HaftTool, Ladder, ValveWheel, Crate, ImpactBurst, SteamJet) · rig
`src/jobs/rig/Human.tsx` (`hold`, `onHands`, `armTo`, `palm`). Proof: compositions **`JobsCommandsTest`** (sledge →
whip → ladder → crate → valve + steam flinch) and **`JobsCommandSheet`** (the other poses + grime columns).

## 1. The interface
```ts
type Cue = {t: number; kind: 'step'|'impact'|'clank'|'creak'|'breath'|'grunt'|'cough'|'whoosh'|'scrape'|'hiss'|'pour'|'tick'|'cloth'; gain?: number};
type Act = {
  pose: Pose;                        // Jobs rig pose (arms, hands, feet, pelvis, lean, sway, shrug, breath, head)
  root?: {fwd?: number; up?: number};// travel along the facing / climb height (rig units)
  expr?: string; blink?: number;     // face overrides
  cues: Cue[];                       // SFX markers on exact frames (impact = contact frame)
  prop?: Record<string, number>;     // what the scene needs to draw the prop (toolAngle, wheelAngle, tilt, flow, rungGap…)
};
// body/tool commands:   cmd(t, look, options) → Act         camera commands: cam(t, options) → Cam {x, y, zoom, rot, blur}
// layering:             combine(idle, walkHeavy(...), flinchHazard(...))  — later arms override, lean/pelvis/head ADD
```
A scene is then: `const act = combine(idleOf(t), cmd1(t, L, {...}), cmd2(t, L, {...}))` →
`<Human look={L} pose={act.pose} expr={act.expr ?? base} blink={…} x={x0 + act.root.fwd·scale·sinθ} y={ground − act.root.up·scale} hold={{r: …prop}} />`.
Key times come from word timings (`tools/stt.py` → `T.word`), never typed seconds.

## 2. Body & locomotion commands
| Trigger | Function / options | What it does (physics) | Cues | Props |
|---|---|---|---|---|
| **/walk-heavy** | `walkHeavy(t, L, {t0, tStop?, load: 'none'\|'light'\|'medium'\|'heavy'\|'crushing', speed, carry: 'none'\|'twoHands'\|'shoulder'\|'oneHand'\|'back', side})` | planted stride slowed + shortened by load class; front load leans BACK, one-hand load leans AWAY with the free arm out; the stop eases out (no snap) | step per heel strike (+breath every 2 for heavy) | `root.fwd` |
| **/crawl-tight** | `crawlTight(t, L, {t0, tStop?, speed})` | stooped crawl-walk: hips low, back near flat, lead hand feels the roof/wall, head lifted | scrape per step | `root.fwd` |
| **/climb-ladder** | `climbLadder(t, L, {t0, rate, gap?, tStop?, material: 'wood'\|'iron'})` | 3-point contact: R hand → L foot → L hand → R foot, one rung per cycle; hips ride on the feet; hands at head height on the same rung lattice; palm grips | creak/clank per hand, step per foot | `root.up`, `rungGap`, `ladderZ` → `<Ladder>` with `LADDER_HALF` |
| **/brace-impact** | `braceImpact(t, L, {at, strength, dir})` | crouch + wide stance + guard + chin tuck BEFORE, thrown back by a spring impulse ON the frame, settle | impact, grunt | — |
| **/exhausted-slump** | `exhaustedSlump(t, L, {at, variant: 'standing'\|'handsOnKnees', depth})` | posture gives up; panting 1.1 → 0.35 Hz over ~3.5 s; hands placed ON the knees through `worldToUpper` | breath per inhale | — |
| **/flinch-hazard** | `flinchHazard(t, L, {at, side, size})` | startle 2 f after the hazard: away-lean, shoulders up, near forearm shields the face palm out, head turns away, eyes shut 6 f, settles in ~0.6 s | cloth | — |
| (coughingFit) | `coughingFit(t, {at, count, seed})` | seeded bursts of sharp chest folds, fist to the mouth | cough each | — |

## 3. Tool & work commands
| Trigger | Function / options | What it does | Cues | Props / drawing |
|---|---|---|---|---|
| **/swing-heavy-tool** | `swingHeavyTool(t, L, {hits: [T.a, T.b], tool: 'sledge'\|'axe'\|'pickaxe'\|'hammer', stance})` | ready → wind-up over the shoulder (`windUp`) → 1–2 f loaded hang → strike ACCELERATING into contact (`strike`) → impact blink + rebound ring (`hammerStrike`) → recover; both palms ON the haft from one pivot | whoosh −0.1 s, impact ON the hit, grunt +0.03 | `haftPoints(L, act, θ)` → `<HaftTool butt head kind hand>`; head point for `<ImpactBurst>` |
| **/precision-craft** | `precisionCraft(t, L, {t0, rate, kind: 'sew'\|'surgery'\|'clockwork'\|'write', workZ})` | steady hand still, working hand small rhythmic strokes; head forward/down; breath held shallow; pass blinkAt min 5/max 8 | tick / cloth per stroke | the work object at the hands (`onHands`) |
| **/haul-load** | `haulLoad(t, L, {mode: 'pull'\|'push'\|'carry'\|'stretcher', t0, tStop?, load, speed})` | built on walkHeavy: pull = lean into the rope, push = arms straight + lean in, carry = front load, stretcher = poles at the sides; effort pulse per push-off | steps, creak per stride | `prop.tension` (rope sag, cart creak) |
| **/operate-lever-valve** | `operateLeverValve(t, L, {kind: 'wheel'\|'lever', t0, pulls, period})` | wheel fixed in the WORLD (`valveGeom`); hands at 10 and 2 o'clock ride the rim 60° per pull (first pull slower — stuck), let go and re-grip; body leans INTO each pull. Lever: body weight pulls it down | creak per pull, hiss at the end (wheel) / clank at the stop (lever) | `wheelAngle, cy, cz, r` → `<ValveWheel>` in `hold.l`; `leverAngle` |
| **/pour-molten-liquid** | `pourMolten(t, L, {t0, dur})` | two hands low on the shank; tilt rises SLOWLY (`heavyLift`), counter-lean back, knees bent, face turned from the heat, squint; flow starts at ~25° | pour, hiss | `tilt`, `flow` (stream width/brightness) |

## 4. Camera & director commands
| Trigger | Function | Use | Notes |
|---|---|---|---|
| **/cam-macro-hands** | `camMacroHands(t, {t0, from, target, zoom, dur})` | snap onto hands/tool (2–3×, ~8 f, easeOutExpo) then creep | returns `blur` for the punch (qa_motion M7) |
| **/cam-whip-cut** | `camWhipCut(t, {at, a, b, dur, dir})` → `{shot, cam, blur, cues}` | cause → effect; the cut hides in the blur peak | whoosh 2 f before; draw shot a or b |
| **/cam-dolly-tension** | `camDollyTension(t, {t0, dur, from, to})` | slow push-in (6–12 %), easeInOutSine, keeps creeping | handheld drift included |
| **/cam-pov-hazard** | `camPovHazard(t, {base, hazardAt, look, sps, shake})` | the worker's eyes: walk bob, snap toward the hazard, 5-f shake, tighter vignette | returns `vignette` |
| **/shift-progression** | `shiftProgression(k)` + `withShift(look, k, soot)` | dirt, sweat, slump, tempo 1 → 0.78, breath, blink rate across cuts | one k per story moment, only rises |
Always-on: `handheld(t, seed)` drift ≤ 3 px; `camTransform(cam)` → the SVG transform; impact shake 3–6 px over 5 f
on real impacts only.

## 5. Typing a trigger
The owner may write a trigger in a message ("/swing-heavy-tool pickaxe on the coal face, 3 hits on 'dig'"). Treat it as
a request to use that command for that beat (inside a sentence is safest; a bare `/name` at the start of a message is
also a Claude command file in `.claude/commands/` that loads this skill). Map words to options; ask nothing a word
timing or the occupation profile can answer.

## 6. Beat map — do this BEFORE any scene code (CLAUDE.md routing step 3)
1. `python3 tools/jobs_beatmap.py jobs_channel/<video>/script.txt [--words src/data/<video>_words.json] [--job "<occupation>"]`
   prints one row per sentence: time, the suggested commands (from verbs + the occupation's signature movements) and the
   camera interrupt. It SUGGESTS; you decide.
2. Write the beat map into the shot table (master-director §1):
   `beat · words (T.start–T.end) · framing/angle · body commands (+options) · tool command · camera command · cues → SFX · prop draw`.
3. Every beat has ≥ 1 command; every 1.5–2.5 s something changes (a new command, a camera command, a cut).
4. A beat with no command = a NEW action → §7.

Example (coal miner, 3 beats):
| beat | words | shot | body / tool | camera | sound |
|---|---|---|---|---|---|
| 1 | "You lie on your side…" 0.0–2.1 | low wide, headlamp | `crawlTight` (t0 0) → prone layer when built | `camPovHazard` (look: the seam) | scrape cues, drips |
| 2 | "…and swing a pick in a seam two feet high" 2.1–4.4 | macro | `swingHeavyTool({tool: 'pickaxe', hits: [T.swing, T.high]})` | `camMacroHands` on T.swing | impact cues + coal chips |
| 3 | "Twelve hours." 4.4–5.3 | same frame, worse | `exhaustedSlump({at: T.twelve})` + `withShift(L, 0.8)` | `camDollyTension` | breath cues |

## 7. Adding a new command (the protocol)
1. Read the job's profile (occupations-database) + human-biomechanics-physics §1–2 + tool-handling (place the TOOL in
   the world first, hands from the tool). Act it out if timing is unclear (`/act-it-out`, motion-lab).
2. Write it in `commands.ts` as `name(t, L, opts) → Act`: phases with `keyed(t, [[time, value, curve]])` or springs
   from `WORK_SPRINGS`; grips with `armTo(..., 0, GRIP)`; world-fixed contacts through `worldToUpper`; cues on exact
   frames; props as numbers. No `Math.random` (use `hash01`), no linear easing.
3. Add it to `COMMANDS`, to the tables above and to `tools/jobs_beatmap.py`'s verb list; add a cell to
   `JobsCommandSheet` (or a beat in `JobsCommandsTest`).
4. Check: `npx tsc --noEmit`; stills at full size (hands ON the object, feet planted, no arm through the body);
   `bash tools/render_qa.sh JobsCommandsTest out/jobs/jobs_commands_test.mp4` → `python3 tools/qa_motion.py … --shake
   <impact times>` PASS (declare deliberate impacts with `--shake`, they are not camera pops).
5. Log what you learned in `.claude/skills/jobs-channel/LESSONS.md`.

## 8. Known limits (rig v2) — build when a script needs them
- No PRONE body (lying flat / on the side): crawlTight is a stooped crawl-walk. Coal seams under ~1 m need a prone
  layer (torso horizontal on the ground, elbows/knees as contacts).
- No face-decal slot for soot/sweat yet (clothes grime works via `withShift`).
- No second-person interaction primitives (two-man saw, stretcher pairs, hand-overs): build `pairCarry` when needed
  (both bearers share one load path; the load's pitch follows their height difference).
- Layering a body reaction (flinch) over a world-anchored grip (valve) moves the hands with the body — fine for "letting
  go", but recompute the grip after `combine` if the hands must stay on.
