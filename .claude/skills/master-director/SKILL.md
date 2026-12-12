---
name: master-director
description: JOBS CHANNEL ONLY (the historic + modern occupations channel, "what it was actually like to work as X"). The directing and retention rulebook for every Jobs video — the first 3 seconds (action + stakes from frame 0), a visual pattern interrupt every 1.5–2.5 s, camera pacing by meaning (slow push-ins for tension, whip-pans for cause → effect, macro close-ups on hands and tools), the worker–tool–hazard framing triangle for 9:16 AND 16:9, and frame-exact audio-visual sync (impacts, footsteps, machinery, breathing tied to SFX cues and the voice's stressed syllables). Load it with human-biomechanics-physics + wardrobe-and-environments + occupations-database + animation-commands whenever the owner pastes a Jobs script or says "animate a scene about <occupation>". Not for the Christian or Stickman channels.
---

# Master Director — the Jobs channel's directing rulebook

**Scope.** The Jobs channel only (owner, 2026-12-12: "historical and modern occupations — what it was actually like to
work as X"). The channel skill `jobs-channel` is still the home base (workflow, cast, look, QA, lessons); this skill
decides HOW A JOB VIDEO IS DIRECTED. The owner is a beginner: explain choices in plain sentences.

Load order for every Jobs script or scene (CLAUDE.md routes this automatically):
`jobs-channel` → **`master-director`** → `human-biomechanics-physics` → `wardrobe-and-environments` →
`occupations-database` (the job's profile) → `animation-commands` (map every beat to commands BEFORE scene code).

---

## 1. The story shape of a job video (write the script as a shot table)
A job video is a SHIFT, not a lecture. The viewer clocks in with the worker and lives the worst parts in order.

| Part | Time (Short 45–60 s) | What it does | Picture rule |
|---|---|---|---|
| 0. Hook | 0–3 s | the job's most dangerous / strangest / hardest MOMENT, already happening | action + stakes from frame 0 (§2) |
| 1. Clock-in | 3–8 s | who, where, when, in one line ("London, 1850. You're nine. Your job: the chimney.") | place + era + worker in one wide |
| 2. Task 1 → 2 → 3 | 8–35 s | three tasks, each WORSE than the last (but/therefore chain) | each task = tool + body + toll |
| 3. Re-hook | ~40–55 % | "and that wasn't the dangerous part" — the hidden cost turns up | a new hazard, a new place |
| 4. The toll | 60–75 % | what the job did to the body / life (injury, illness, pay, life expectancy) | shown, never gory (all ages) |
| 5. Payoff | last line | the surprising truth (why it ended, who does it now, the twist) | short last line, cut 0.3–0.5 s after |

- **Last line first.** Write the payoff line before anything else; every beat earns its way to it (retention-script skill).
- **One picture per sentence.** If a line has no picture of a worker doing something, rewrite the line.
- **Every number gets a picture**: "40 kg" = the sack crushing the shoulders (load class *crushing*), "14 hours" = a clock
  wipe across the shift-progression look (`/shift-progression`), "1 in 5 died" = 5 helmets on hooks, one empty.
- **Honesty**: every claim sourced in `jobs_channel/<video>/sources.md`; myths (plague doctor at the Black Death, Tudor
  climbing boys, the executioner's hood) are only shown as myths. The occupations database lists the period traps.
- **All ages**: danger and death are implied — a dropped lamp going out, an empty boot, a bell ringing, a cough that does
  not stop — never blood, wounds or suffering bodies (jobs-channel non-negotiable).

## 2. The first 3 seconds (hook mechanics)
Frame 0 is the thumbnail of the job's peak moment. Contract (with the shared `swipe-stopper` + `HOOK_MASTER_SKILL.md`):
1. **Action on frame 0** — a body mid-effort (sledge at the top of the wind-up, a boot slipping on a beam, a hand
   reaching into the fire), never a resting pose, never an establishing wide.
2. **Environmental stakes in the same frame** — the drop below the beam, the furnace mouth, the black water, the flue
   narrowing. The hazard must be readable on mute in 1 s.
3. **Sound on frame 0** — the job's signature sound (clang, hiss, creak, wind) + ambience.
4. **Words on screen by frame 6** — the hook headline (Jobs style, TEXT_AND_SOUND §1), ≤ 11 words, e.g.
   "THIS JOB PAID WELL. / NOBODY LIVED TO SPEND IT."
5. **A change at ~1.0 s** that PROVES the line (the impact lands, the steam bursts, the foot slips) and **the first cut at
   2.0–2.8 s** that ESCALATES (closer or more dangerous — never wider and calmer).
6. **First spoken word ≤ 0.2 s**, line 1 ≤ 8–11 words. Rotate opener families (`python3 tools/pick_opener.py --type story
   --log jobs_channel/opener_log.md`) — never two Shorts in a row opening the same way.

## 3. Pattern interrupts — something visibly changes every 1.5–2.5 s
(This owner rule, 2026-12-12, wins over the older 1.8–2.6 s in CAMERA_AND_EDIT for job videos.) Rotate these, never the
same one twice in a row:
| Interrupt | Use for | Command |
|---|---|---|
| hard cut to a new framing (closer / new angle) | default rhythm | — |
| macro close-up on hands + tool | every new tool, every skill moment | `/cam-macro-hands` |
| whip-pan | cause → effect (the strike → the crack in the stone) | `/cam-whip-cut` |
| slow push-in | tension, waiting, a dangerous moment building | `/cam-dolly-tension` |
| POV snap | the hazard from the worker's eyes | `/cam-pov-hazard` |
| body state change | a slump, a flinch, a cough, a slip | `/exhausted-slump`, `/flinch-hazard`, `coughingFit` |
| state wipe (same frame, worse) | hours passing, grime building | `/shift-progression` |
| insert / label | a number, a date, a pay slip, a tool name | label pop + sound |
Never: a shot unchanged > 3 s (a long shot is allowed only if the action inside keeps changing); two fast moves
(whip, punch) back to back more than twice; a crossfade (banned — hard cut, whip, match cut, smash to dark only).

## 4. Camera pacing by meaning
- **Slow push-in (6–12 % over 1.5–3 s, easeInOutSine, keeps creeping)** = tension, dread, concentration (the fuse
  burning, the surgeon's first cut, the diver going down). `/cam-dolly-tension`.
- **Whip-pan (8–10 f, blur peak at the cut, whoosh 2 f before)** = cause → effect, "meanwhile", "and then".
  `/cam-whip-cut`.
- **Macro close-up (punch 8 f, easeOutExpo, 2–3× zoom) on hands and tools** = skill, detail, pain (calloused fingers on
  the matchsticks, the rivet in the tongs). `/cam-macro-hands`. Every new tool gets at least one.
- **Low angle** = scale and danger above (the ironworker on the beam, the wave over the crab boat). **High angle /
  overhead** = smallness and danger below (the boy in the flue, the miner in the seam). **POV** = the hazard coming.
- **Handheld drift always on** (`handheld()`, ≤ 3 px) — a dead-still frame reads as a slideshow.
- **Impact shake** 3–6 px decaying over 5 f ONLY on real impacts (sledge on stone, a wave on the deck), never on talk.
- Every move has a reason AND lands on its word (the push-in arrives on "nobody", the whip lands on "crack").

## 5. Visual clarity — the WORKER · TOOL · HAZARD triangle
In every establishing shot of a task the viewer must find, within 1 s: **who** works, **what** they hold, **what** can
hurt them. Then closer shots may drop one corner (a macro of the tool), but the next wide brings all three back.
- **Hierarchy**: the worker's clothes and the tool are the most saturated + highest-contrast things (focal 70–90 %
  saturation, background ≤ 45 %); the hazard gets the one accent colour (ember orange, warning red, ice blue).
  Squint test `python3 tools/qa_values.py still.png` (focal contrast ≥ 35).
- **Silhouette first**: the tool reads in pure black silhouette — turn the worker to a 3/4 or profile view for tool
  work (a sledge seen end-on is invisible). Rig: `theta` 55–80 for tool work, 0–25 for talking to camera.
- **9:16 (Shorts) layout**: stack the triangle VERTICALLY — hazard above (the load, the swinging hook, the wave) or
  below (the drop, the fire) with the worker in the action band y 20–58 %; captions y 62–72 %; nothing important in the
  bottom 22 % or the right 15 % (YouTube buttons); eyes in close-ups at y 28–38 %. `tools/qa_ui_zone.py` on every draft.
- **16:9 (long-form) layout**: the triangle runs LEFT → RIGHT on thirds (worker on one third, hazard on the other, the
  tool between); captions lower third y 72–86 %; keep the last 20 s clear for end screens; title-safe 5 % margins.
  Build 16:9 shots as separate framings, never a crop of the 9:16 frame.
- **One focal action per shot**: background workers move (idle life, a slow repeated task) but never compete with the
  focal action's timing — offset their strikes so the focal impact lands alone.
- **Screen direction**: work progress moves left → right; hazards enter from the right or from above. Keep the 180° rule
  across a conversation or a chase.

## 6. Audio-visual sync — the frame-exact rules
Commands return **cues** (`Act.cues`: `{t, kind, gain}`) computed from the SAME numbers as the motion, so sound and
picture cannot drift. Use them; never place an impact sound by ear.
1. **Impacts**: the sound starts ON the contact frame (`kind: 'impact'`), never before. A one-frame-late sound is
   forgiven; an early one is not. The picture gives the impact 2 f of hold (contact) + vibration (`hammerStrike` spring).
2. **Footsteps**: on heel-strike frames (`walkHeavy` / `haulLoad` 'step' cues), surface-matched (cobble, plank, mud,
   steel deck, snow). Heavier load class = lower, heavier step sound and +2 dB.
3. **Machinery**: rhythmic machines (looms, pistons, pumps) run on a fixed BPM; cut on their beats; the voice's stressed
   words land on machine beats when possible (choose the BPM from the voice's syllable rate ≈ 2–3 per second).
4. **Breathing**: inhale cues at the breath curve's rise (`exhaustedSlump` 'breath' cues); grunts 1–2 f AFTER an impact;
   heavy breathing never under a spoken line (only in gaps).
5. **Voice first**: loud SFX (impacts, steam bursts) go in the gaps between words or on the stressed syllable — never on
   top of an unstressed word that carries meaning. Effects −14…−22 dB, ducked 4–6 dB under speech; the voice always on
   top. A key line may get the **Silence Rule**: 0.4–0.6 s of only room tone before it, then the impact.
6. **Whooshes** 2 f before whip-pans and cuts (the camera commands return them); **pops** on labels; **one riser max**,
   into the re-hook or the toll.
7. **Every gesture peak on a stressed syllable**: the swing's impact, the valve's last pull, the flinch — move the
   command's key times to the word times from `tools/stt.py` (`hits: [T.crack, T.again]`).
8. Master −14 LUFS integrated, true peak ≤ −1 dBTP (`bash tools/master_polish.sh`).

## 7. Directing checklist (before rendering a draft)
- [ ] Script written as a shot table; last line first; every number has a picture; sources file exists.
- [ ] Frame 0 = action + stakes + sound + headline; change at 1 s proves it; first cut at 2–2.8 s escalates.
- [ ] Every beat mapped to commands (animation-commands §6 beat map) — no hand-keyed body motion where a command exists.
- [ ] A visible interrupt every 1.5–2.5 s; no shot unchanged > 3 s; interrupts rotate; no crossfades.
- [ ] Worker · tool · hazard readable in each establishing shot (silhouette + squint test); safe zones checked.
- [ ] Every impact/step/breath sound comes from command cues; impacts on contact frames; loud SFX in the voice's gaps.
- [ ] Occupation profile followed (posture, grip, tools, wardrobe, light, hazards) and its period traps avoided.
- [ ] All-ages check: danger implied, nothing gory.
- [ ] Then the jobs-channel QA_CHECKLIST + `bash tools/render_qa.sh` + `python3 tools/qa_all.py … --final`.
