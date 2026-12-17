# Current rules — where CLAUDE.md contradicts itself, this is what wins (2026-12-09)

CLAUDE.md grew one dated rule at a time, so it is ~127 KB and older rules still sit next to the newer rules that replaced them.
The rule in CLAUDE.md itself is "the newest dated rule wins". This page applies that rule once, topic by topic, so nobody (Claude
included) has to work it out again. Christian channel unless marked. If the owner changes one of these, update this page too.

| Topic | Older rule(s) still in CLAUDE.md | WINS now (date / where) |
|---|---|---|
| Captions: position | top ≈ 560 px (Ep 1), top ≈ 350 hand-lettered (11-29), ≈ 150 px, top ≈ 1180 (Jonah), top ≈ 430 (12-01) | **y 62–72 %** (`CAPTION_LOCK`, viral-polish 12-08); the HOOK caption may sit at 38–45 % for the first ~1.5 s (HOOK_MASTER 12-08) |
| Captions: style | Patrick Hand phrases, red spoken word (11-29); 2 words max (Jonah edit) | **bold white ALL-CAPS Montserrat ExtraBold, thick black outline, yellow #FFD93B spoken word, ≤ 3 words / 12 letters, hard swap + 3-frame pop, 2–4 emphasis words** (12-01, kept by v2 standards) |
| Music | none (12-01); quiet code-made ambient (11-30); score 20 dB under the voice (12-05) | **STORY SCORE** (ElevenLabs, piano + strings, unresolved ending) played through `MusicBed` at **−28 dB ducking to −38 dB** under the voice (viral-polish 12-08) |
| Sound effects | only visible actions, 8–12/min, no whooshes/risers on cuts (v2 §10) | **SoundEngine**: whoosh 2 frames before every cut/whip, pops on labels, thuds on impacts, 1–2 risers into twists, ambience; effects −14…−22 dB (viral-polish 12-08); cinematic preset adds the Silence Rule. **CHRISTIAN CHANNEL (owner 2026-12-12, Forgive): NO thuds and NO sub-bass hits (`impacts: []`, `reveals: []`) — the "bass boost" on zooms doesn't fit; risers already off (v4). Frame 0 still gets a sound (cloth/real action + ambience); heavy real actions keep their REAL recording (stone roll).** |
| Transitions | 0.5–1 s crossfades / fades through black (Style Bible §8) | **No crossfades** (v2 §4): hard cut, match cut, whip pan, light flash, smash to black, shatter |
| Camera energy | slow pans only, no whip pans or shaky cam (Style Bible §8) | **Always moving**: drift, punch-ins on key words, whips, impact shake, handheld drift (v2 §2, cinematic 12-08) |
| Ending | fade to deep blue (Ep 1); strong held payoff 1–1.5 s (v2 §3 old text) | **HIDDEN ENDING**: payoff = last line, cut 0.3–0.6 s after it, no fade or tableau, `<LoopWhip>` into frame 1, 0.25 s audio micro-fade (12-05 / 12-08) |
| Samples before full render | samples first, wait for approval (12-01) | **Waived** (12-05): full self-QA + frame critic, deliver without stopping, unless the owner asks for samples |
| Character proportions | big heads 1.3× (early); "about 7 heads tall, realistic" (Style Bible §3) | **storybook, headScale 1.12, headStretch [0.9, 1.1]** via `CharacterStyleContext` (Signature Look 11-30, 12-07) ≈ 2.4 heads tall; props sized to the hands (frame-critic §4) |
| Expression timing | ease ~0.9 s (early); 0.3–0.5 s (Style Bible) | **FACS timing** (biomechanical-acting 12-09): brows 3–5 f up / 12–18 f relax, face changes 4–8 f before the line; ActingPerson springs |
| Backgrounds: look | flat painted gradients (early); photoreal Blender plates for every place (REALISM 12-07) | **STYLIZED TOON 3D** (12-08) + **PAINTED LIGHT** (12-09); REALISM keeps: real detailed places, measured ground, parallax, planted walks, physics |
| Blender renderer | EEVEE main for animated shots (3D standard 12-02) | **Cycles + AgX + HDRI** for the Blender asset workflow (12-06); most shots are now Three.js toon sets anyway |
| Picture texture | no grain, no paper overlay, no boil (11-30) | **3.5 % film grain + 18 % vignette** via `SceneWrapper` (cinematic 12-08); still no boil/wobble, no paper overlay, no sepia |
| Safe zones | faces/captions above y 1536 and left of x 940; faces below y ≈ 600 under top captions | **action y 20–58 %, captions y 62–72 %, nothing important in the bottom 22 % or right 15 %** (viral-polish 12-08) |
| Lighting look | sunny afternoon (Ep 1) vs dark candlelit (Style Bible) | **Per scene, motivated** (painted-light colour key per scene, 12-09) |
| Voice | Brady J, Mark, eleven_multilingual_v2 | **Marcus `C9fbwSpEaejywLWx722Z`, Eleven v4** (12-05) |
| Length | 45–62 s, under 60 s | **30–55 s, chosen per idea** (12-06) |
| Halos | cross-in-halo for Christ (Style Bible §2) | **No halos on anyone, no ring/disc at a holy head** (11-29) |
| Thumbnail mark | small gold three-bar cross | **No Orthodox cross on thumbnails** (12-05) |
| Description | retell the argument + sources | **1–2 sentences + one sources line + 3 hashtags**; full sources in the pinned comment (12-05) |
| Hook: what decides it (Christian) | frame-0 picture rules first: headline REQUIRED, luma ≥ 75 / range ≥ 150, eye contact by frame 3–6 (FIRST_2_SECONDS 12-10) | **0–7 s MEANING rules first** (swipe-stopper PLAYBOOK_0_7S, 12-16): frame-0 subject = line-1 subject, a familiar figure named by 1.5 s, the first cut keeps it, a concrete hook, the first PROOF on screen by ≤ 7 s. Picture rules become floors: words on screen by 0.5 s (headline OR captions), luma ≥ 55 / range ≥ 120, eye contact optional (a visible event by ~1 s). Score: `tools/hook_scorecard.py` ≥ 85 on the script AND the draft |
| First instalment of the promise | "a concrete new fact by ~12–18 s" (retention-script §2, variation-engine) | **First PROOF ≤ 7 s (target 3–5 s); second instalment 12–18 s** (12-16) |
| Narration pace (Christian) | Hard to Fathom's (3D, formerly Linchpin) 165–180 wpm sometimes quoted | **Marcus 150–165 wpm**, real 0.3–0.5 s pauses before key lines, never sped up or time-stretched (12-16; older-viewer evidence). Hard to Fathom keeps 165–180 |
| Retention score (Christian) | qa_retention picture-only score; one caption band | **`qa_retention.py --plan docs/<video>/hook_plan.json` with `CAP_BAND=auto`** = half picture score, half the 0–7 s hook score (qa_all does this when the plan exists); other channels unchanged |
| Opener families | 14 | **16** — Christian only adds `hidden-detail` and `three-way` (12-16) |
| Folders | characters/, backgrounds/ … (Style Bible §12) | **src/<video>/ + src/engine, src/characters, src/lore, src/fx** (what the repo actually uses) |

Still open (ask the owner; don't decide alone): plain Greek cross on Byzantine domes; the narrator monk on screen; channel name
(CLAUDE.md 12-05 open questions).
