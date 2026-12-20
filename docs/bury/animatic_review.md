# "Let the dead bury their own dead": animatic review

Date: 2026-12-20. Made BEFORE any scene code (Ultra task 24). The script is `docs/bury/script.md` (version 1, 2026-12-15).
The voice is not recorded yet, so the timings are ESTIMATED at the narrator's usual pace (157 words a minute, 52.4 s).
When the real recording arrives, run the tool again: every cut moves to its real word by itself.

- Shot list (final, version 4): `docs/bury/animatic.json`. Older versions kept: `animatic_v1.json`, `animatic_v2.json`, `animatic_v3.json`.
- Shot table for the camera checks: `docs/bury/shots.json` (written by the tool).
- The animatic itself: `out/animatic/bury_v4.mp4` (not in git; make it again in about a minute with
  `npx tsx tools/make_animatic.ts docs/bury/animatic.json --render`).

## The hook (0 to 7 s)

The full [3-SECOND HOOK AUDIT] is in `docs/bury/script.md`. The animatic checked it against the real times and the real
camera:

| Check | Result in the animatic |
|---|---|
| Line 1 | "A son asks to bury his father." 7 words. Headline on screen from frame 0. |
| Frame 0 | Through the son's eyes: Jesus by the boat, two fishermen and the hull in the picture, the camera pushing in. |
| Event at about 1 s | 1.0 s: Jesus' eyes meet ours and the boat lurches free. |
| First cut | 2.53 s, to an over-the-shoulder shot that goes CLOSER on Jesus (the subject is kept). |
| First proof | 2.5 s: the verse label MATTHEW 8:22 as He says the line. |
| Answer | 37.1 s, which is 71 % of the video ("He's against 'later'."). Nothing is answered before 8 s. |
| Re-hook | 21.7 s (41 %): "His father may still be alive." |
| Payoff | The last line, on the last shot. Hidden ending. |

## What the review found, version by version

Numbers are from the review as it stands today (it gained checks while this animatic was reviewed; see the last section).

| Version | What it is | FAIL | WARN |
|---|---|---|---|
| 1 | The script's shot table, typed in as written | 3 | 19 |
| 2 | After the review's numbers | 0 | 8 |
| 3 | After looking at the rendered animatic by eye | 0 | 1 |
| 4 | After the camera checks ran on the plan | 0 | 0 |

### Version 1 to 2: what the numbers found (26 changes)

1. **A 6.3 second shot where nothing changed** ("His father may still be alive... let me stay until he dies").
   Cut in two: the father alive at his doorway, then what the son's words would mean.
2. **Four shots of 0.2 to 0.6 s in a row** (hand, card, hand, card on "Me first. Then You."). Nobody could read them.
   Now two shots of 0.9 s each, joined by a cut on action (the hand leaves the chest and opens outward).
3. **Jesus stood between the camera and the son's face** in both shots of the son. The camera had been placed on the
   line between the two men. Moved 35 degrees to the side.
4. **No shot showed both men together.** "Listen:" is now a wide two-shot from the side that moves in on the son.
5. **The same wide high shot of the village three times.** The second is now seen from the shore looking up; the third
   is a full shot of the son with the funeral passing behind him.
6. **Words nobody could read in time:** seven words of text in 1.8 s on the cross shot (now the verse only), and the
   Greek word on the FIRST card (0.7 s). The Greek word was removed. That also fits the owner's wish for this growth
   phase (no Greek or insider material). If he wants it back, it needs a shot of its own of at least 1.2 s.
7. **A 5 second shot and a 4.7 second shot with only a camera move.** "Luke adds what we skip" got its own picture (the
   skipped half of the verse lighting up), and the grey town got two events (the colour drains; only the boat keeps it).
8. **The headline sat on Jesus' face in frame 0.** The son now stands 4.6 m away and the face is framed higher, so the
   headline sits on His chest and the boat and fishermen are in the picture.
9. A pause of 0.3 s is asked of the narrator after "their own dead", so the hard line lands before "Heartless?".

### Version 2 to 3: what my eye found on the rendered animatic (8 changes)

1. **The quote was on screen twice** over Jesus' forehead: as text and as the caption. The text is now only MATTHEW 8:22.
2. **The funeral was behind the camera** in "Others can bury the dead". Restaged so it passes behind the son, in view.
3. **The boat was behind the camera** in "He's against 'later'". The shot is now from behind the son: his foot enters
   the water and the boat with Jesus is twenty metres out, in one picture.
4. **The fishermen were outside the narrow frame** in frame 0, although the one-second event is their boat. Restaged.
5. **Mary and John were outside the frame** at the cross. They now stand close under Him, seen from behind, and the
   camera is level with them, so the three fit and nobody covers His face.
6. The last shot is now a point-of-view WALK that ends close on the old man, so the colour flooding back can be read.

### Version 3 to 4: what the camera checks found on the plan (3 changes)

1. **A high angle looking down on Jesus** in the sermon shot (the reverence rule of the camera checks). Now seen from
   among the listeners, looking a little up at Him.
2. **A jump cut** between the two doorway shots (same subject, 22 degrees and 1.27 times apart). The middle one is now
   a close insert: two pairs of hands on one net.
3. **Two cameras were under the ground.** A low angle from far away has to stand below the floor. The tool now keeps
   every camera above the ground and says when it flattened an angle.

## The final plan in numbers

23 shots in 52.4 s. Average shot 2.28 s (shortest 0.67, longest 4.13). Six sizes (EWS, WS, FS, MS, MCU, CU) and five
kinds of angle (point of view, over the shoulder, eye, high, low). Pictures: 7 literal, 5 evidence, 4 example, 2 time
made visible, 2 metaphor, 2 symbol, 1 comparison. Special transitions: a cut on action, one whip pan (from the shore up
to the town), one foreground wipe (the last grey mourner crosses the lens into the final walk). Camera checks on the
plan: continuity 0 failures, 0 warnings.

## Checks that this review added to the tool

Each of these was first seen by eye on this animatic and is now checked on every animatic:

- somebody stands between the camera and the face the shot is about
- a person the picture's own description names is outside the narrow frame
- a wide shot whose other people are all outside the picture (the camera looks the wrong way)
- words on screen that only repeat the caption
- the headline, the words on screen or the caption band on a face
- a head wider than the frame (for this figure a close-up is 1.9 m of picture height, not 0.7)
- three people in a row
- a camera under the ground

## Still open (for the build)

- Timings are estimated. The pause after "their own dead" is a request to the narrator.
- The animatic cannot judge acting, light, colour or sound. The colour idea (the town turning grey) is only described.
- No camera language card exists yet for this video (`docs/bury/camera_card.json`). It is written at build time.
- The script's own open points still stand (see `docs/bury/script.md` and `docs/bury/claims.md`).
