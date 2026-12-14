# Step D — the production prompt (output this IMMEDIATELY when the owner locks an idea)

One copy-paste block the owner (or a later Claude session) can hand to the zack-style-3d pipeline. Fill every field;
nothing "TBD". Check the script with `python3 tools/x3d_script_check.py` (≥ 85, no FAIL) before handing it over.

```
ZACK-STYLE-3D PRODUCTION PROMPT — <video_name>  (idea #<id> from tools/idea_hunter/idea_history.json)
Load .claude/skills/zack-style-3d/ and follow it. Work in projects/<video_name>/.

1. STORY + SOURCES
   Untold fact: …
   Sources (pinned comment): 1) … <url>  2) … <url>  [3) …]
   Watch-outs (never in the script): …

2. FORMAT
   Architecture: <name> · Layout mode: <name> (+ secondary layout for <shots>)
   Length: <32–45> s · <N> words · 165–180 wpm · first word ≤ 0.3 s

3. SCRIPT (exact words, one line = one beat)
   1  <hook, ≤ 8 words>
   2  …
   …
   N  <loop line that flows into line 1>

4. SHOT TABLE (every shot 1.5–3.2 s; interrupt every 4–5 s)
   | # | words | frame 0 / picture | stage | lens / angle | move (rig method) | layout | callouts / gauge | SFX |
   | 1 | … | … | bright/dark | 24 mm low | hook_whip 12 f → creep | full | — | whoosh f-2, sub_drop f0 |
   …

5. LIGHTING MOOD
   Stage, key/rim/fill, colour shift across the video (e.g. clinical bright → dark red alarm at the peak), bloom notes.

6. SOUND
   Bed (tension_bed_m26), whooshes before every whip, pops on labels, sub drop on <impacts>, riser into <reveal>,
   diegetic sounds to add (glass tick, hiss, creak, heartbeat…).

7. LAYOUT VARIATIONS
   Which shots use telemetry / split / PiP and what the panel shows (gauge keys, readouts, curve).

8. CHARACTERS (if any)
   Who (age, build, skin, hair, outfit colour), expressions per beat, poses, eye contact moments.

9. ASSETS TO BUILD
   Props/cutaways (with real sizes), simulations, materials. Anything that needs research first.

10. UPLOAD PACK
   Title (≤ 60 chars) · 1–2 sentence description + sources line + #Shorts · pinned comment · AI disclosure (AI voice).
```
