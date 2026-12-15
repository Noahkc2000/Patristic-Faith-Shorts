Nickname: "the boat video" / "the ship video" (owner).

# The Ship That Snapped While Parked — production brief (idea #1, Round 1)

ZACK-STYLE-3D PRODUCTION PROMPT — schenectady (idea #1 in tools/idea_hunter/idea_history.json)
Load .claude/skills/zack-style-3d/ and follow it. Work in projects/schenectady/.

## 1. Story + sources
**Untold fact:** in January 1943 the brand-new welded tanker SS *Schenectady* cracked almost in two while tied up at
the outfitting dock in Portland, Oregon, in calm weather, just after her sea trials. The steel had turned brittle in the
cold, and the all-welded hull had no plate edges to stop a running crack.

Sources (pinned comment):
1. TWI — Schenectady T2 tanker case study: https://www.twi-global.com/media-and-events/insights/schenectady-t2-tanker
2. Design News — Engineering Disasters: SS Schenectady: https://www.designnews.com/materials-assembly/engineering-disasters-ss-schenectady-lesson-brittle-fracture
3. The Mariners' Museum — Brittle fracture: when ships split in two: https://www.marinersmuseum.org/2021/01/brittle-fracture-when-ships-split-in-two/
4. University of Cambridge — Fracture: some maritime examples: https://www-mdp.eng.cam.ac.uk/web/library/enginfo/textbooks_dvd_only/DAN/fracture/maritime/maritime.html
5. Imperial College — Who was Constance Tipper?: https://www.imperial.ac.uk/stories/constance-tipper/amp-index.html

**Watch-outs (never in the script):**
- Whether a defective weld STARTED the crack is disputed (TWI says yes, at a stress corner). The script only says where the
  crack went and why nothing stopped it.
- Sources differ on how far down the crack ran ("almost to the keel" vs "the turn of the bilge"). The script says "down
  both sides".
- The exact hour (one source: 11 pm) and how many days after sea trials vary. The script says "one night" and "just finished".
- Tipper studied the wartime ship breaks in general (1940s, Cambridge), not this one ship alone, hence "later".
- How many Liberty ships broke in half varies (12 vs 19), so the script uses no count.
- The ship was repaired and sailed in April 1943. Never imply she sank or that anyone died.

## 2. Format
Architecture: **Cold-Open Consequence** · Layout: **dark blueprint** (`dark` stage `#1A1D24→#2E3440` + cyan wireframe
callouts), with two **macro cutaway** steel shots on the bright stage for contrast, and a **split** for welded vs riveted.
Length ≈ 43–44 s · 127 words · 165–180 wpm · first word ≤ 0.3 s.
Checks: `tools/x3d_script_check.py` 100/100 PASS. `tools/qa_script.py` 80: its only FAIL is "no picture", a false alarm
because its word list is built for the Christian channel and does not know crack/steel/hull/deck. Every line below has a picture.

## 3. Script (exact words, one line = one beat)
```
 1  A brand-new ship just snapped in half. Parked.
 2  Portland, 1943. No storm.
 3  The tanker had just finished her sea trials.
 4  One night, a bang carried nearly a mile.
 5  A crack tore across her deck and down both sides.
 6  Her bottom held, so she folded like a hinge.
 7  Nothing hit her. So what broke her?
 8  Scientist Constance Tipper later found it in the steel.
 9  Warm steel stretches, so a crack slows and stops.
10  But below a certain temperature, it snaps like glass.
11  That night was cold enough.
12  But worse, her hull was welded into one continuous skin.
13  On riveted ships, a crack hit a plate's edge and stopped.
14  Here, there was no edge.
15  Strong steel can turn to glass in the cold.
16  That's why, one calm night...
```
Shape:
- 0 s: hook.
- ~39 %: re-hook ("So what broke her?").
- ~57 %: the answer (snaps like glass).
- ~68 %: second turn (the welded hull).
- ~90 %: payoff (glass in the cold).
- End: the loop line runs into line 1.

**Reading notes (for whoever voices it):**
- Brisk and close, about 172 words a minute: a friend telling you something unbelievable, not a documentary.
- Put a hard stop before "Parked." and say it flat.
- "So what broke her?" is a real question; lift the end.
- "snaps like glass" lands hard; "That night was cold enough." is quiet.
- The last line trails off ("…") so it flows back into line 1 when the video loops.
- No pause longer than about half a second anywhere.

## 4. Shot table (each shot 1.5–3.5 s; something new at least every 4–5 s)
| # | words | picture (frame 0 of the shot) | stage | lens / angle | move | layout | callouts / gauge | sound |
|---|---|---|---|---|---|---|---|---|
| 1 | A brand-new ship just snapped in half. Parked. | Tanker at a night dock MID-split: deck torn, the middle lifting, mooring lines taut, steam/dust at the tear | dark | 26 mm low 3/4 from the dock | `hook_whip` 12 f in → creep | full | "PARKED." stamp on "Parked" | metal shriek + sub drop f0, whoosh |
| 2 | Portland, 1943. No storm. | Same ship WHOLE again, calm dark river, dock lamps, flat water (rewind) | dark | 35 mm wide, eye level | rewind whip, then slow truck | full | place/date tag "PORTLAND, OREGON · JAN 1943"; ✕ on a little storm-cloud icon | tape-rewind zip, soft water lap |
| 3 | The tanker had just finished her sea trials. | Spotless new hull, fresh paint, small blueprint check-marks over it | dark | 50 mm side profile | slow dolly along the hull | full | "SEA TRIALS ✓" | pop, gentle hum |
| 4 | One night, a bang carried nearly a mile. | Ship tiny at the dock, a sound ring expanding across a map-like dark city grid | dark | top-down high | pull up fast | full | ring + "≈ 1 MILE" | BANG (dry, echoing) |
| 5 | A crack tore across her deck and down both sides. | Bright crack racing across the deck plates, then turning down the hull sides | dark | 28 mm low along the deck | fast tracking with the crack tip | full | cyan wireframe hull, the crack path glowing red | crack zipper, glass-tick |
| 6 | Her bottom held, so she folded like a hinge. | Side view: bottom plates still joined, the middle rising, both ends dipping | dark | 35 mm side | slow push | blueprint | "BOTTOM HELD" arrow on the hinge | deep creak |
| 7 | Nothing hit her. So what broke her? | Freeze: ship mid-fold, everything stops; a question mark of light | dark | same frame, held | punch-in 10 % on "what" | full | "?" | sound drops out to room tone, riser starts |
| 8 | Scientist Constance Tipper later found it in the steel. | A steel test bar in a clean lab clamp, a notch cut in it; a small name card "CONSTANCE TIPPER · CAMBRIDGE" (no face, no likeness) | bright | 50 mm macro | orbit 20° | full | name card; "THE STEEL" | pop, lab hum |
| 9 | Warm steel stretches, so a crack slows and stops. | Macro cutaway of steel grains: warm orange tint, grains stretch like toffee, crack tip blunts and stops | bright | 24 mm macro | creep in | telemetry | thermometer gauge "+20 °C", "STRETCHES" | soft stretch creak |
| 10 | But below a certain temperature, it snaps like glass. | Same bar, frost creeping on, gauge falls; the crack SHOOTS through the grains, clean flat faces | bright → cool | 24 mm macro | sharp punch-in on "snaps" + shake | telemetry | gauge drops to "−5 °C", red line "BRITTLE BELOW HERE"; "SNAPS" | ice crackle → glass snap + sub drop |
| 11 | That night was cold enough. | Back at the dock: frost on the deck rail, breath-like mist on the water, a thermometer on a post | dark (cold blue) | 85 mm close | slow drift | full | "COLD ENOUGH" | wind, quiet |
| 12 | But worse, her hull was welded into one continuous skin. | Wireframe hull: weld seams glow and MERGE into one single sheet | dark | 28 mm 3/4 | orbit 25° | blueprint | "ONE PIECE" | weld sizzle, whoosh |
| 13 | On riveted ships, a crack hit a plate's edge and stopped. | SPLIT top: riveted plates, a crack runs and dies at a plate edge (rivet heads visible) | dark | 50 mm | creep | split | "STOPPED ✓" (green) | crack + thunk |
| 14 | Here, there was no edge. | SPLIT bottom: welded sheet, the same crack runs straight across and keeps going | dark | 50 mm | track the crack tip | split | "NO EDGE" (red) | crack zipper continues |
| 15 | Strong steel can turn to glass in the cold. | The whole hull turns faintly glassy and translucent, ice-blue, frost on it | dark | 35 mm low | slow push | full | — | riser peak, glassy ring |
| 16 | That's why, one calm night... | Calm dock, the whole ship, a tiny crack glint starting on the deck → `LoopWhip` into frame 1 | dark | 26 mm low (= shot 1's angle) | push-in → whip | full | — | whoosh into the loop |

## 5. Lighting mood
- Night dock = `dark` stage, a sodium-amber dock-lamp key (about 3200 K) from screen left, the house cyan rim, and a cool
  moonlit fill.
- The colour story: amber at the dock (shots 1–7) → clean bright lab (8–10, the explanation) → COLD blue at the dock from
  shot 11 on (frost, mist, ice-blue rim) → glassy cyan at the payoff (15).
- Bloom only on the dock lamps and the glowing crack tip.

## 6. Sound
- `tension_bed_m26` under everything, ducking under the voice.
- A whoosh 2 frames before every whip; a pop on every label.
- Sub drops on shot 1's split and on "snaps" (shot 10); a riser from shot 7 into the reveal at shot 10, and a second one
  into the payoff at shot 15.
- Diegetic sounds: metal shriek, the BANG, crack zipper, glass-tick, deep hull creak, water lap, wind, weld sizzle, rivet thunk.
- Nothing louder than the voice. Master to −14 LUFS.

## 7. Layout variations
- **Telemetry** (shots 9–10): the macro steel on top, a thermometer gauge below (+20 → −5 °C) with a red "brittle" line.
  No exact transition temperature: it differs by steel, so the gauge is labelled only "BRITTLE BELOW HERE".
- **Split** (shots 13–14): riveted on top, welded below, the same crack starting at the same moment.
- **Blueprint** (6, 12): cyan wireframe over the dark hull.

## 8. Characters
None on screen. Constance Tipper is credited with a name card only, never a drawn likeness of a real person. This keeps the
video about the mechanism and avoids a fake portrait.

## 9. Assets to build
- **T2 tanker:** about 152 m long, bridge amidships, engine aft, low deck with catwalk and pipes. Simplified, clean, with
  the correct silhouette. It must split amidships, ahead of or behind the bridge.
- **Hull built from plates** with visible weld lines, plus a riveted version (lapped plates and rows of rivet heads) for the split.
- **Crack:** a growing emissive line along a path baked in Blender, with geometry nodes opening the tear.
- **Steel macro:** a grain cutaway (Voronoi cells), a warm stretch vs a cold cleave.
- **Lab:** test bar in a clamp, notch, frost; a thermometer gauge in Remotion.
- **Dock:** pier, bollards, mooring lines, lamp posts, calm dark water (`dark` stage + water plane), frost decals.

## 10. Upload pack
- **Title:** "This Ship Snapped in Half While Parked" (37 characters)
- **Description:** In 1943 a brand-new tanker cracked in two at a calm dock in Portland. The cold made its steel brittle,
  and its welded hull had no edge to stop the crack. Sources: TWI, Design News, Mariners' Museum, Cambridge, Imperial
  College. #Shorts #engineering #history
- **Pinned comment:** the 5 source links above, plus: "She was repaired and sailed again in April 1943. Would you
  have trusted a welded ship after this?"
- **Disclosure:** tick "altered or synthetic content" only if the voice is a realistic AI voice that isn't yours.
