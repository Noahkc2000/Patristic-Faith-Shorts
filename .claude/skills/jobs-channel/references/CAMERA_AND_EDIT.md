# CAMERA AND EDIT

## 1. Pace
A visible change every 1.8–2.6 s (cut, push-in, reveal, new pose). No shot unchanged > 3 s; a shot may run longer ONLY
if something inside it keeps changing (a walk, a counter climbing). Average shot ≈ 2.3 s (the reference's newer Shorts).

## 2. Shot list row (one per beat)
`id · words · framing (EWS/WS/MS/MCU/CU/ECU/insert) · angle (eye/low/high/overhead/POV/OTS) · move + easing · characters
(pose keys + face) · set layers · transition · sound`. At least 4 framing sizes and 3 angles per Short. Angle by meaning:
low = power/pride (the horse refusing), high = smallness/vulnerability (the lone ox), POV = the victim's view (a gate
opening), OTS for conversations (both directions). Load the shared `shot-design` + `staging-logic` skills for coverage and
common sense (facing = travel direction, people where they would really be, the named speaker shown).

## 3. Moves
Every shot drifts (2–4 % zoom or a slow pan, eased); punch-ins 8–12 % over 6–8 f landing ON the key word; a follow pan
leads a walker; a small 3–6 px shake on heavy impacts only. Easing never linear (`camPath`/eased keys).

## 4. Transitions
Hard cut on the beat (default) · **mirror cut** (the fable frame matches the modern frame: barn gate → office turnstile,
the herd's circle → a family around a table) · whip pan with blur (8–10 f) · smash to dark (4–6 f + sound) for the turn.
No crossfades.

## 5. The opening (first 3 s)
Frame 0 = the twist picture, bright, one clear subject, already moving, with a sound; the headline on screen from frame 0
(TEXT_AND_SOUND §1); the first word ≤ 0.2 s; a visible change at ~1 s; the first cut at 2–2.8 s. Rotate opener families
(the shared `swipe-stopper` skill: `python3 tools/pick_opener.py --type story --log jobs_channel/opener_log.md`).

## 6. The ending
The callback line is the LAST line; cut 0.3–0.5 s after it with the camera still moving; the last 9 frames whip into
the exact frame 0 (`<LoopWhip>` from `src/engine/LoopBack.tsx`). No fade, no held tableau, no "follow for more".
