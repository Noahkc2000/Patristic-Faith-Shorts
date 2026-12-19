# 02 — Benchmark: what separates top-tier 2D animation from mid-tier puppet animation (2026-12-18)

Task 02 of the Ultra Upgrade. Research only: no code was changed and no videos were downloaded.
It builds on `docs/assessment/2026-12-16_PRO_CHANNEL_AUDIT.md` and `docs/research/TOP_TIER_ROADMAP.md` and does not repeat them.

**How to read the source marks.** Every finding ends with a source number.
- `[S…]` = I opened the page and read it.
- `[U…]` = I could NOT open the page (blocked, moved or timed out). I only saw the search engine's short summary of it. Treat as weak.
- `[B…]` = a book I could not open. I only report what other pages say about it. Treat as weak until someone checks the book.
- "house rule" = a number that comes from our own files, not from a published source.
- "my arithmetic" = I worked the number out from a source number. The source did not state it.

All film numbers below are for 24 frames per second. We render at 30. So "on twos" is 12 drawings a second in the sources and 15 a second for us; "on threes" is 8 in the sources and 10 for us (my arithmetic).

---

## One-paragraph honest summary

The top tier does not win by moving more. It wins by **designing more before anything moves**. Five things came up again and again in the studios' own accounts. (1) Their rigs are not one front drawing with sliding features: they hold about five drawn views of the head and body, morph a little inside each view, swap to the next drawing, and redraw hands, faces and torsos by hand where the rig looks wrong. (2) Their timing is built on strong poses that are held, with quick moves between them, often on twos, while the camera keeps moving on every frame. Smooth computer in-betweening on every frame is the thing they work to hide. (3) Light on a 2D character is a designed, simplified shape (key, bounce, ambient, occlusion, rim), planned from colour keys, never a filter. (4) Colour and staging follow a written plan: colour keys per sequence, a rule book for when a shot is flat or deep. (5) Text and pictures follow tested learning rules: put the label next to the thing, at the moment it is said, and delete what is extra. What I could **not** find is honest too: no studio publishes "key poses per minute", "share of shots with a foreground layer" or an average shot length for Kurzgesagt, BibleProject or TED-Ed. Those cells in the scorecard say "no published number" and must be measured on reference videos later. Several famous books (Williams, Thomas and Johnston, Goldberg, Stanchfield, Hooks, Block, Mateu-Mestre, Gurney's book, Bacher) could not be opened; what I say about them is second-hand and marked.

---

## Section A — Findings by topic

### A1. Rig turns and views

1. **A production turnaround has five drawn poses.** Toon Boom's own demonstration rig is described as having five turnaround poses covering a 180-degree rotation; the other half comes from mirroring. The rigger builds the front view first and the three-quarter view second so the two blend cleanly. [S10] A Toon Boom training module on rotating rigs lists quarter, front, side, quarter-back and back, plus extra poses when a smooth 360 turn is wanted. [U4, weak] I found **no** official statement of "the TV standard is N views"; five is what the examples show.
2. **Inside one view the head only turns a little; then the drawing is swapped.** Live2D's standard head parameters run from −30 to +30 units on each of three axes (turn, nod, tilt). The body's own rotation runs only −10 to +10. So the body turns about a third as far as the head. [S3]
3. **The small turn is made by parallax, part by part.** Live2D's official tutorial gives each part its own warp grid so each can shift by a different amount: face outline, each eye, nose, mouth, each eyebrow, each ear, and front, side and back hair. Each axis gets three key shapes (left, centre, right), and a tool fills in the four diagonal corners, giving nine key shapes in all. When turning, the far side of each part is made a little narrower and the near side wider. [S4]
4. **Cartoon Animator does the same with "angle points".** A 360 head stores, for each angle point, where every face part sits, how it is warped, which sprite is shown, the face mask and the layer order. It offers 4, 9 or 25 angle points and blends between neighbours automatically. Sprite swapping is the fallback when moving and warping do not look right. [S12] Its quick set-up has a maximum-angle slider from 0 to 90 degrees. [U11, weak]
5. **Harmony blends stored poses with a slider or a 2D grid.** A Master Controller is a slider (a line of two or more poses) or a grid of poses; the poses fed to it must be "interpolatable", which means the same parts in the same order so nothing pops. [U4, weak] One rigger reports that warp envelopes let a single drawing per face part cover a whole turnaround, and that a consistent head-turn **design** matters more than any tool. [S11]
6. **Moho swaps whole drawing-and-bone sets.** Vitruvian Bones let the animator switch between alternative drawings and bone sets, for example several heads each with their own controls, or the same limb drawn in a different perspective for foreshortening. [S22] A Moho user who works in TV is reported to morph smoothly between three-quarter views and switch to a separate drawing for the side view. [U5, weak]
7. **Hands are swapped drawings, in large numbers.** The Toon Boom rigger names hand swaps by angle (000, 090, 180, 270, with gaps left for in-between angles) and mentions a studio project with over a hundred hand swaps. He also says: default arm pose relaxed, not a T-pose; no pattern across elbows or knees; pose the rig in two or three special poses before calling it finished; build only what the storyboard needs. [S10]
8. **Hair and cloth are driven by the head and body, with a pendulum.** Live2D physics takes head turn, head tilt and body rotation as inputs and swings hair with 2-step or 3-step pendulum presets. [S5] Spine's physics constraints give each bone inertia, strength, damping, mass, wind and gravity, updated 30 to 60 times a second, with a "deterministic" mode that recomputes from frame 0 so a given frame always looks the same. [S21] Moho adds wind with strength, direction and turbulence. [S22]
9. **Meshes bend; rigid cut-outs do not.** Spine's meshes let one image bend, with each point weighted to several bones (the same idea as skinning in 3D). [S21] This is how a robe can show the knee under it.

### A2. Body mechanics

1. **Avoid "twins".** Thomas and Johnston warned against poses where the left and right sides mirror each other; they read as lifeless. [S16, quoting B2]
2. **Walk timing.** A university course table adapted from Williams gives 12 frames per step (a 24-frame cycle) as the natural, brisk walk, with contact poses on frames 1, 13 and 25 and the low point on frames 4 and 16; 16 frames per step is a stroll, 20 a tired or elderly walk, 4 frames per step a run. The same table has an arithmetic slip in its "steps per second" column, so only the frame counts should be trusted. [S26] At our 30 fps a natural step is 15 frames (my arithmetic).
3. **Loose parts lag, overshoot and settle; arcs, not straight lines; volume stays constant in squash and stretch.** [S16] No numbers are given there.
4. **The body turns less than the head** (10 against 30 units in the Live2D standard). [S3] Our rig has no separate body rotation at all.
5. I found **no** published number for hip-against-shoulder twist in 2D rigs. The books that would hold it [B1, B4] could not be opened.

### A3. Timing and spacing — including the "floaty tween" question

**What "floaty" is.** A computer in-between gives a new, slightly different picture on every frame, with gentle easing at both ends. Hand-drawn animation gives a new drawing only every second frame for most movement and holds strong poses. The first looks like a puppet on a wire; the second looks drawn. The evidence:

1. **Twos are the hand-drawn standard.** One drawing per two frames (12 a second) has been normal for most movement for over a century; ones (24 a second) are kept for very fast action; slow movement can go on threes or fours; at about four drawings a second the illusion of movement starts to fail. Rates are mixed inside a shot: a character on twos while the background pan moves on every frame. [S17, citing B1 p. 48]
2. **Spider-Verse stepped its CG on purpose.** Made mainly on twos at 24 fps. One animator's method: animate on ones, bake, delete every second key, set the keys to stepped. Cloth and hair simulation still had to run on ones or it jumped about. Motion blur was left out on purpose. Smears and ink lines stand in for blur and last one or two frames. [S6] The animation supervisor says twos look crisper and more like pop art, and that once the method worked the team varied the rate inside a shot as a creative choice. [S7]
3. **Puss in Boots used the rate as character.** In one fight the wolf is on ones (24 images a second) and Puss is on twos (12). [S35]
4. **Anime mixes ones, twos and threes inside one cut** ("frame-rate modulation") for weight, impact and to steer the eye; the film itself stays at 24 fps. TV anime moved to threes for cost and kept making new poses, where American TV leaned on reused drawings and held shots. [S36] TV anime on threes is about 8 drawings a second. [U7, weak]
5. **Samurai Jack moves fast, then stops dead.** Long holds and loops; action in segments of quick movement and abrupt pause. [S25]
6. **Holds.** A dead hold is one drawing with nothing changing; it works when the pose is strong (the article's example is two seconds) and looks like a freeze when it is weak. A moving hold reaches the pose slightly early and keeps drifting a little into it. Breathing, a slow weight release and secondary motion keep a hold alive. A mentor's rule quoted there: the longer the anticipation is held, the faster the action can be. [S19] A moving hold is also defined as slight motion such as breathing so a still figure does not look dead. [S16]
7. **Too much movement is also wrong.** An Animation Mentor teacher is reported to warn that moving too much gives a floaty "CG" feel, that freezing completely is fatal in CG, and that live eyes let the body be almost frozen. [U3, weak]
8. **How premium puppet shows hide the tween.** One studio says the trick is that the audience must never notice the cut-out pipeline, and that it takes a lot of hand drawing: hands, facial features and torsos are redrawn where needed. It also tested holding a character nearly still with only the eyes acting. [S23] Another uses warp points to change expressions in small steps like redrawing, saves extreme poses for special moments, and adds line boil. [S33]
9. **Weak evidence, common sense only.** General tutorials say evenly spaced in-betweens remove the sense of mass, and that the fix is to bunch drawings near the poses and add a short settle. I found no studio source that puts a number on this.

**Honest gap.** No source gives "key poses per minute", "share of time in a hold" or "frames per transition" for a top show. These must be measured.

### A4. Acting

1. **Ed Hooks' seven principles** (second-hand, from a blog that lists them): thinking leads to conclusions and emotion leads to action; audiences empathise only with emotion; stage reality is not real life; acting is doing and reacting; a character plays one action until something happens to change it; scenes begin in the middle; a scene is a negotiation. [S31, quoting B5]
2. **Eyes can carry a held shot.** One puppet show tested a long pause at a mirror with the performance in the eyes alone. [S23] Tartakovsky points to live action that stays on one face for fifteen seconds and wants animation to trust drawings, music and story that way. [S13]
3. **Arcane was fully keyframed with heavy video reference and no motion capture**; animators acted the scenes themselves. [U1, U2, weak] The studio grew from about 15 to about 300 people and made about five hours in two years. [S38]
4. **Subtlety needs a tool that keeps tiny moves.** Very small movements get lost in some software; contrast with a livelier character keeps a flat one interesting. [S23]
5. **Extreme poses are rationed** so they stay special. [S33]

### A5. Staging and composition

1. **Staging means the idea is unmistakably clear**, using placement, light and shadow, and camera angle. [S16]
2. **Wolfwalkers wrote a rule book.** A storyboard "manifesto" set out when to use depth, triptychs, split screens and comic-style framing. Most shots are locked-off, centred, picture-book compositions on purpose; the wolf-vision scenes break that with a flying first-person camera. The film switches between a flat illustrative shot and a deeper, live-action-style shot from one shot to the next. [S14, S15]
3. **Two worlds, two visual languages.** The town is flat, like a period map, drawn with an even woodcut line, and described as a cage. The forest is loose, sketchy and full of colour. The heroine's own line changes from the town style to the forest style during the film. [S14, S15]
4. **Animation is built on strong layout posing.** [S15]
5. **Bruce Block's rule**, second-hand: seven visual components (space, line, shape, tone, colour, movement, rhythm); more contrast in any of them raises visual intensity and more sameness lowers it. [U10, B6, weak]
6. **A Ghibli layout sheet** is one page per scene holding where background and characters sit, what the action is, whether the camera moves, how fast, and any other camera effect. Takahata and Miyazaki brought the system into production in 1974. [S32]
7. I could not open Mateu-Mestre's "Framed Ink" [B7] or Bacher's "Dream Worlds" [B9]. One line from Bacher's book surfaced in search: images are on screen for only seconds, so their arrangement has to be very precise. [weak]

### A6. Light, shadow and colour

1. **Klaus: light is painted by illustrators, then tracked.** Five passes: key light, bounce, ambient, occlusion and rim. Artists paint the light only on key frames; the tool tracks the drawing and fills the frames between; where tracking fails they fix it by hand. Some passes are automatic, such as a warm edge between light and shadow on skin. [S2] The director speaks of up to eight layers of light, including sub-surface glow and a highlight for the eyes. [S1]
2. **Klaus kept the shading simple.** Lighting artists were often asked to simplify; too much volume looked "too 3D" and lost the illustrated feel. Real light was not simulated. [S2]
3. **Klaus removed outlines where shading could do the job**, and added a faint grain that moves with the character so figures match the painted sets. [S1]
4. **Klaus planned it from colour.** A colour bible and a colour script covering roughly one shot in four gave background painters and character lighters the same reference. [S1]
5. **Hilda built light into the rig.** Lighting was applied to the rigs by hand so animators posed characters already lit. Complex scenes were mocked up first as "scene keys" (background, characters and props together) to settle light, staging, colour and camera, then reused as references. [S34]
6. **Snoopy specials: simple light shapes for story.** Light is a simple shape first; the edge, fall-off and glow are added after. Painted "lighting keys" find a look that stays 2D. Warm lamp against cool moonlight separates two characters; one walks into the warm light when they make up. [S33]
7. **Samurai Jack: colour keys in volume.** About 30 colour keys for an average episode and sometimes more than 50; one episode had 41 keys, 7 rough colour comps and 4 finished paintings in about three weeks. The art director wanted finals to match the keys exactly. A house rule banned the default green grass and blue sky. With no outlines, a nose once vanished into a sky of the same colour, so background colours were tuned to keep figures readable. [S24, S25]
8. **Limited palettes.** Gurney's gamut mask: lay a shape over the colour wheel and use only the colours inside it; the scheme feels complete though it is limited. He calls this especially useful for animated films. [S29]
9. **A colour script maps the feeling of each scene** with rough shapes and colour, before any detail. [U8, weak]
10. **Arcane paints light and texture by hand** on 3D models, with 2D effects drawn on top at about 12 drawings a second. [U6, weak]

### A7. Backgrounds and depth

1. **The place is a character.** Samurai Jack gave one to two minutes of an episode to establishing a place; one stretch ran almost 1 minute 20 seconds with no dialogue and no characters. [S25] Tartakovsky wants viewers pulled into the place, not shown a pan across it. [S13]
2. **Three background stages** at Cartoon Saloon: layout (composition and shapes), final line, colour. The final-line artists were given creative say, not only clean-up. [S15]
3. **Primal's order of work:** storyboard, then the place, then characters, effects, colour and light, with a core team of four or five. Nature documentaries were the main reference. [S28]
4. **Depth by planes.** Disney's multiplane camera used up to seven layers, the nearer ones moving faster. [U9, weak] Wolfwalkers built some running shots as flat planes sliding past the camera like a pop-up book. [S14]
5. **Kurzgesagt draws about 200 panels per video**, mostly from scratch; two or three illustrators take 8 to 12 weeks. [S9]

### A8. Camera and editing

1. **Camera on ones, character on twos** is a normal mix. [S17]
2. **Every camera move is written down with its speed** on the layout. [S32]
3. **Fewer cuts can be stronger.** Tartakovsky says animation habitually cuts and keeps moving and that he wanted to go against it; his rhythm is fights broken by slow passages. [S13] This is long-form TV. It does not transfer directly to a 45-second Short where our retention rules ask for a change every 1.5 to 3 seconds.
4. **Shot length.** The only numbers I found are for live-action features: about 4.0 seconds for action films and 5.1 for adventure, from a volunteer database. Nothing for animation or Shorts. [S37]
5. **Kurzgesagt plans transitions in the sketch phase**, together with the visual metaphor for each scene, before illustration starts. [S8, S9]

### A9. Text and graphics

From Mayer's summary of controlled learning experiments [S30]. The effect size is the median across the tests; above 0.4 is usually counted as worth having.

| Rule | What it says | Tests that agreed | Median effect |
|---|---|---|---|
| Temporal contiguity | Show the picture at the same moment as the spoken words | 8 of 8 | 1.31 |
| Modality | Use spoken words, not printed words, to explain a picture | 18 of 19 | 1.00 |
| Coherence | Delete anything extra | 18 of 19 | 0.86 |
| Spatial contiguity | Put printed words next to the part they describe | 9 of 9 | 0.82 |
| Signalling | Highlight the essential part (arrow, spotlight, colour) | 26 of 28 | 0.70 |
| Redundancy | Do not add on-screen captions that repeat the narration | 8 of 12 | 0.10 |

Two cautions. These are learning studies on lessons, not Shorts retention studies. And the redundancy result is small and mixed; our word captions exist for people watching on mute, which those studies did not test. So keep the captions, keep them short, and apply the other five rules to labels and diagrams.

### A10. Sound

1. **Kurzgesagt has music composed for each video** and treats sound effects as a planned layer. [S8, S9]
2. **Primal's music is written after the picture is finished and cut to length**; the director says he used to leave too little room for music and sound. [S13]
3. **BibleProject's process** runs story sprint, then visual development and storyboarding, then animation; sound was not described on the page I could read. [S20]
4. I found nothing measurable (levels, counts) from top animation studios. Our own sound rules stay as they are.

### A11. The channels named in the brief — what I could and could not learn

- **Kurzgesagt:** process and effort numbers are solid (1,200 hours, about 200 panels, After Effects, every moving thing moved by hand, characters rigged). [S8, S9] No published style numbers.
- **BibleProject:** only the stage names. [S20] The detail is in a podcast I could not listen to.
- **TED-Ed:** about four months from pitch to release and scripts of 800 to 900 words, from a 2018 article I saw only in summary. [weak] Nothing on animation method.
- **Strong animated Shorts channels:** I found no primary process material at all. The roadmap already notes that the Zack D. Films style is known only through third-party breakdowns. This stays a gap.

---

## Section B — Scorecard

"Ours" was filled in on 2026-12-18 from the T01 baseline (`01_BASELINE.md`), from reading the rig code, and from the tools named in each cell. "Not measured" names the task that will build the measuring tool. (The research helper left this column empty on purpose.) Where the top-tier column says "no published number", the right step is to measure the same trait on three reference videos the owner picks, then fill it in.

| # | Trait | How to measure it | Top-tier value or range | Source | Ours | Fix it suggests |
|---|---|---|---|---|---|---|
| **Rig** | | | | | | |
| 1 | Drawn head views per main character | Count authored head drawings in the rig code | 5 (front, 3/4, side, 3/4 back, back), mirrored for the other side | S10; U4 weak | **2** — one front and one back. The 3/4 is the front drawing with the features moved (code) | C1 |
| 2 | Drawn body views per main character | Same, for torso and limbs | 5, same set | S10; U4 weak | **2** — front and back. No 3/4 or side torso (code) | C1 |
| 3 | Head turn covered by morphing inside one view | Read the turn range in code before a swap is needed | ±30 units on a standard Live2D head | S3 | The one front drawing is stretched over the whole turn; there is no swap (code) | C1 |
| 4 | Head has nod and tilt as well as turn | Yes or no in the rig props | Three axes, each ±30 | S3 | **Yes** — turn, pitch, tilt | C1 |
| 5 | Body rotation separate from head | Yes or no | Yes; body ±10 against head ±30 | S3 | **No** — the torso cannot turn, only mirror (code) | C4 |
| 6 | Face parts that shift by their own amount on a turn | Count parts with their own offset | About 11: outline, 2 eyes, nose, mouth, 2 brows, 2 ears, hair front, side, back | S4 | About 6 (eyes, brows, nose, mouth, one ear, hair edge), by eye on the test sheet; recount in T05 | C1 |
| 7 | Key shapes per turn | Count authored extremes | 3 per axis, 9 with the diagonals | S4 | **0** — one formula, no authored extremes | C1 |
| 8 | Angle points for a free head | Count | 4, 9 or 25 | S12 | **0** | C1 |
| 9 | Far side narrows, near side widens on a turn | Look at a turn sheet | Yes, on every part | S4 | Eyes and brows yes (physical eye turn). The head outline and hair do not change | C1 |
| 10 | Visible pops at a view swap | Step frame by frame through each turn | 0; poses must blend | U4 weak; S10 | 0 pops, because there are 0 swaps — and no true side view | C1 |
| 11 | Hand drawings per character | Count hand shapes times angles | Named by 4 angles with gaps; one project had over 100 | S10 | A computed hand model at any wrist angle (true hands). **0** hand-drawn swaps | C7 |
| 12 | Redrawn (non-rig) poses per video | Count one-off drawings | At least 2–3 special poses per rig; hands, faces, torsos redrawn where needed | S10, S23 | **0** | C7 |
| 13 | Default arm pose | Look at the rest pose | Relaxed, not a T-pose | S10 | Relaxed (hands by the thighs) | — |
| 14 | Robe or cloth bends with the limb under it | Yes or no | Yes, by weighted mesh | S21 | **No** — the robe is one stiff shape. An opt-in hem opening exists; no video uses it (T01) | C5 |
| 15 | Hanging parts driven by head and body movement | Count chains and their inputs | Inputs: head turn, head tilt, body rotation; 2- or 3-step pendulum | S5 | Hem and beard lean by a number the scene passes in. The chain engines exist, but the rig imports none of them (T01) | C10 |
| 16 | Physics gives the same frame every time | Render one frame twice and compare | Identical; recomputed from frame 0 | S21 | **Yes** — everything is a pure function of the frame | C10 |
| **Body** | | | | | | |
| 17 | Mirrored poses ("twins") | Share of held poses with both arms the same | As near 0 as possible | S16 | Not measured. Seen in Goliath v3.3 (soldier rows, 0:46). T32 twin-pose check | C4, C8 |
| 18 | Frames per step, natural walk | Count frames between foot contacts | 12 at 24 fps (15 at 30 fps, my arithmetic) | S26 | Rig default: 12 frames per step (fast). Gait engine: 16 (110 steps a minute). No video uses the gait engine's full walk (T01) | C5 |
| 19 | Walk has contact, low and passing poses | Look at one cycle | Contacts on 1, 13, 25; low on 4, 16 (24-frame cycle) | S26 | Not visible — feet slide under a stiff robe | C5 |
| 20 | Hips and shoulders move separately | Yes or no | No published number | — | **No** | C4 |
| 21 | Loose parts settle after the body | Frames of lag | "A few frames"; no number given | S16 | Hem and beard: a lag value. Hair: none | C10 |
| **Timing** | | | | | | |
| 22 | New character drawings per second in normal movement | Frame-difference inside the character's box | 12 (twos) | S17, S6 | **30** — a new eased picture every frame | C2 |
| 23 | Rate for very fast action | Same | 24 (ones) | S17 | 30 | C2 |
| 24 | Slowest usable rate | Same | Threes or fours; about 4 a second breaks the illusion | S17 | Never stepped | C2 |
| 25 | Camera and pans update every frame | Frame-difference on the background | Yes, even when the character is on twos | S17 | Yes | C2 |
| 26 | Rate changes inside a shot | Look for mixed rates | Yes, as a choice | S7, S36 | No | C2 |
| 27 | Cloth and hair update rate when the body is stepped | Check | Every frame | S6 | Every frame | C10 |
| 28 | Motion blur on characters | Yes or no | None in Spider-Verse; smears instead | S6 | Blur is available (opt-in). Smears: none | C11 |
| 29 | Length of a smear | Count frames | 1–2 frames; often 1 | S6, S27 | 0 | C11 |
| 30 | Frames where a visible character does not change at all | Count zero-change frames in the character's box | Not completely still unless the pose is strong and the stillness is meant | S16, S19 | 0 by design (idle life is always on). Not measured per video | C9 |
| 31 | Share of time in a hold against time in transit | From the pose table | No published number; direction is quick move, clear stop | S25 | Not measured — needs the pose-table tool (C2) | C2 |
| 32 | Distinct key poses per minute | Count from the pose table | No published number | — | Not measured — same tool | C2 |
| 33 | Anticipation held before a fast action | Frames | Longer hold allows a faster action; no number | S19 | 4 frames, fixed by the face controller. Our own rule asks 10–15 % of the move | C2 |
| **Acting** | | | | | | |
| 34 | Every on-screen character has a verb in the shot table | Share of characters with a stated action | All of them | S31 | Not recorded — shots.json has no action field per character | C9 |
| 35 | Listener changes during a two-person shot | Share of such shots | All of them ("acting is reacting") | S31 | Not measured | C9 |
| 36 | Eyes stay alive in a hold | Longest gap with no blink or eye move | No published number | U3 weak; S23 | Blinks every 2.5–5 s, eye darts within 1.5 s (rig defaults) | C9 |
| 37 | Extreme poses per video | Count | Few, kept for special moments | S33 | **0** one-off drawings | C7 |
| **Staging** | | | | | | |
| 38 | Written rule for when a shot is flat and when it is deep | Yes or no | Yes | S14 | **No** — only "no rows" | C8 |
| 39 | Share of shots that are frontal and at eye level | From shots.json | No published number; at Cartoon Saloon it is a chosen style with rules for breaking it | S15 | About **20 of 24** shots in Goliath v3.3 (83 %), by eye (T01) | C8 |
| 40 | Two-person shots staged in depth | From shots.json | House rule: all | house rule | Few — most stand side by side facing the lens (T01, by eye) | C8 |
| 41 | Silhouette test | Fill each figure black; can the action be read? | Staging must be unmistakably clear | S16 | Not done | C8 |
| 42 | Layout note per shot (positions, action, camera move, speed) | Check the shot table | One per shot | S32 | Partly — Goliath v3 has shots.json and a camera card; older videos have neither | C8 |
| **Light and colour** | | | | | | |
| 43 | Light passes on a character | Count separate light and shadow layers | 5 (key, bounce, ambient, occlusion, rim); up to 8 | S2, S1 | 5 are available (form shade, rim, bounce, light wrap, contact shadow). In Goliath v3.3 the form shade reads as one hard stripe down the face | C3 |
| 44 | Character light planned from a colour key | Yes or no per scene | Yes | S1, S34, S33 | **No** — no colour keys exist | C3, C6 |
| 45 | Shadow shapes kept simple | Count shadow shapes per body part | Few; artists were told to simplify | S2, S33 | One stripe per figure, not one shape per part. The per-part shading (pro look) is used by no video (T01) | C3 |
| 46 | Cast shadow from character onto the set | Share of shots | No published number | — | A contact shadow always. A true cast shadow only inside 3D sets | C3 |
| 47 | Colour keys per video | Count key stills made before building | About 1 shot in 4 (Klaus); about 30 per TV episode (Samurai Jack) | S1, S24 | **0** | C6 |
| 48 | Share of pixels in the biggest hue family | Hue histogram per second | No published number; house rule 60 % at most | house rule | Goliath v3.3 **85 %** warm · Christmas v4 78 % · Santa v2 62 % (measured, `tools/qa_hue.py`) | C6 |
| 49 | Scene palette sits inside a chosen gamut | Plot scene colours on a wheel | Yes | S29 | No | C6 |
| 50 | Warm and cool used to separate characters | Look at key stills | Yes, for story | S33 | No | C6 |
| 51 | Character texture matches the set and moves with the character | Look at a close still | Faint grain | S1 | No texture on characters | C3 |
| **Depth and camera** | | | | | | |
| 52 | Depth planes per shot | Count layers that move at different speeds | Up to 7 on Disney's multiplane | U9 weak | 3D sets: true depth. 2D scenes: 3–5 | C12 |
| 53 | Share of shots with a foreground layer | From shots.json | No published number | — | Not measured; few, by eye | C12 |
| 54 | Average shot length | Video length divided by shot count | No number for animation or Shorts; live-action action films about 4.0 s | S37 | **2.09 s** (Goliath v3.3, `qa_shots.py`) | — |
| **Text and sound** | | | | | | |
| 55 | Text items on screen at once, besides the caption | Count on stills | Fewer is better (coherence 0.86); house rule 2 at most | S30; house rule | House rule is 2. Not measured per video (T25) | text rule |
| 56 | Distance from a label to its object | Pixels on stills | Next to it (0.82) | S30 | Not measured (T25) | text rule |
| 57 | Label appears on its spoken word | Frames between word time and label | Same moment (1.31) | S30 | Labels are keyed to word times by hand. Not measured (T25) | text rule |
| 58 | The essential part is highlighted | Share of diagram shots with a highlight | All (0.70) | S30 | Not measured (T25) | text rule |
| 59 | Music made for the picture | Yes or no | Yes; written after the picture is cut | S13, S9 | **Yes** — a score is composed to each voiceover | — |

---

## Section C — The 12 most valuable changes for THIS rig, ranked

Everything here is for a React/SVG puppet drawn frame by frame. Every value must be a pure function of the frame number (and the scene's key list). Nothing may remember the previous frame. All of it should be opt-in so old videos render the same.

### C1. A real set of drawn views for head and torso (biggest gain)
**Why.** This is the clearest gap between our rig and every professional rig I read about. They hold about five drawn views and morph only a little inside each one. We hold one and slide features. It also unlocks C8: over-the-shoulder shots, people facing each other and people walking away all need a three-quarter, profile and back drawing.
**How.**
- Author five views per main character for head and torso: front, 3/4, profile, 3/4 back, back. Mirror them for the other side.
- Give the head three numbers: `yaw`, `pitch`, `roll`. Give the torso its own, smaller, `bodyYaw`.
- Inside a view, shift each part by its own amount (outline, each eye, nose, mouth, each brow, each ear, front, side and back hair). Narrow the far side, widen the near side. Author three shapes per axis and compute the diagonals.
- Swap to the next view at a fixed angle. Make the two drawings share the same outline at that angle so the swap cannot be seen.
- Decide which view to show from the keyed yaw track itself. To stop flicker near the swap angle, look at which way the track is heading at that frame (the sign of its slope). That is still a pure function of the frame.
- Cover the swap frame with a blink or put it in the fastest part of the turn.
- Ship it with a turn sheet composition that steps through 0 to 180 degrees so pops can be counted.

### C2. Pose-first timing: hold the pose, move fast, test stepped bodies
**Why.** This is the answer to "floaty". Every source that describes a drawn look describes held drawings and quick changes, not a new eased picture on every frame.
**How.**
- Write each character's performance as a short list of named key poses with the frame each one lands on. Spend most frames AT poses.
- Make transitions short, with the change bunched near the start and a small overshoot and settle, as our existing rules already ask.
- Build an opt-in "stepped" mode: sample the body at `Math.floor(frame / 2) * 2` so it updates every second frame. Keep the camera, the background, cloth, hair and the mouth on every frame. The sources that step the body all keep those on ones.
- Allow the step size to change inside a shot (1 for a fast hit, 2 for normal, 3 for something huge and slow).
- Be honest about the risk: the evidence for stepping comes from hand-drawn and CG features, not from puppet shows. Render one 5-second sample both ways and let the owner choose before using it in a video.
- Add a small tool that reports, per shot, the share of frames in a hold and the number of key poses per minute, so the scorecard rows can be filled.

### C3. Designed light on the character, built into the rig
**Why.** Klaus, Hilda and the Snoopy specials all light the 2D figure with a few simple, planned shapes. It is the trait the owner's audit already ranks third.
**How.**
- Give the rig one `light` input per scene: direction, key colour, shadow colour, rim colour.
- For each body part draw one shadow shape, clipped to the part and pushed away from the light. Keep it to one shape per part. The studios were told to simplify, not to add.
- Add four more thin layers, each optional: a rim on the light side, a darker band where one part touches another (under the chin, inside a sleeve), a soft bounce colour from the floor, and an overall ambient tint.
- Skin changes in brightness only, as our skin rule already says.
- Project a cast shadow of the figure's outline onto the floor or wall from the same light direction.
- Take the three colours from the scene's colour key (C6), never by eye per shot.

### C4. Hips and chest as two parts, with a twist between them
**Why.** Live2D's standard rig turns the body separately from the head. Our torso is one block, which is why groups look like standing dolls.
**How.**
- Split the torso into pelvis and ribcage, each with its own turn and tilt. Draw the waist as a path whose points are shared between the two, so it bends.
- Tilt them opposite ways for a resting stance and shift the pelvis over the standing foot.
- Let the head turn first, the chest follow by roughly a third as much, the hips last.
- Add a check that flags any held pose where the left and right arms mirror each other.

### C5. Legs that show under the robe
**Why.** A rigid robe hides every step, kneel and weight shift. Mesh skinning is the standard answer.
**How.**
- Keep invisible leg bones (hip, knee, ankle) solved from the feet.
- Draw the robe as a path whose points are weighted to those bones: the front knee pushes the cloth forward, the hem follows both ankles with a short lag.
- Base the natural walk on 15 frames per step at 30 fps, with clear contact, low and passing poses.

### C6. Colour keys and a colour script before any scene code
**Why.** The studios plan light and colour from small key pictures, in volume. We sit in one warm family.
**How.**
- For each video make one key still per scene before building (a 45-second Short with about 18 shots needs about 4 or 5 by the Klaus ratio; my arithmetic).
- Store each key as data: sky, ground, key light, shadow, rim, accent. Scenes and the character light (C3) read from it.
- Pick each scene's colours from a limited shape on the colour wheel and change the shape between neighbouring scenes.
- Question every default: sky does not have to be blue and grass does not have to be green.
- Add a hue-histogram check per second for row 48 of the scorecard.

### C7. A library of redrawn pieces: hands by angle, special poses
**Why.** The studios that hide their rigs do it with hand drawing in exactly these places.
**How.**
- Hands: each shape drawn at four wrist angles (0, 90, 180, 270), named by angle, with room for in-betweens.
- Two or three one-off "special pose" drawings per main character per video, used at the hero moment and nowhere else.
- A switch on the rig to replace the torso, a hand or the face with a one-off drawing for a range of frames.

### C8. A staging rule book, and use the new views to stage in depth
**Why.** Wolfwalkers wrote down when a shot is flat and when it is deep. Our rule today is only "no rows".
**How.**
- Add one page to the shot-design skill: which story beats are flat and centred (icon moments, Scripture cards) and which are deep and angled (conversation, conflict, journey).
- In every two-person shot, place the two at different depths and show one in 3/4 or from behind (needs C1).
- Add to each shot's entry the Ghibli items: positions, action, camera move, speed.
- Add an automatic silhouette still for each key pose.

### C9. Eyes-alive holds and one playable action per character
**Why.** A held pose with live eyes reads as thinking; a held pose with dead eyes reads as a bug.
**How.**
- In every hold keep breath, a slow drift into the pose, blinks and eye moves running, as pure functions of the frame and a seed.
- Give every on-screen character a verb in the shot table. If a listener has none, the shot is not ready.
- The face changes before the body moves.

### C10. Secondary motion driven by the body, the same every render
**Why.** Hair, beard, sleeves and hems that answer the head and body are standard in every rig tool I read about.
**How.**
- Feed each hanging part from the head's turn and tilt and the body's rotation.
- Use two or three linked pendulum segments per part.
- Compute it either from a closed formula of the keyed track, or by simulating forward from frame 0 every time, so a frame never depends on render order.
- Keep these on every frame even if the body is stepped (C2).

### C11. Smears, not blur, on the fastest character moves
**Why.** One or two stretched frames keep a fast move sharp and drawn.
**How.**
- On the one or two frames of peak speed, stretch the moving part along its path or draw two or three copies of it.
- Never more than two frames.
- Never on Christ, the Theotokos or the saints; our reverence rules win.

### C12. A fixed depth stack with a foreground plane
**Why.** Depth by planes is the oldest trick for making drawn pictures feel like places.
**How.**
- Every shot declares its planes from far to near, with at least one in front of the characters where the story allows.
- All planes move through the one scene camera so parallax is true.
- Count planes and foreground use from shots.json for rows 52 and 53.

**A smaller rule that needs no build.** For labels and diagrams: put the label next to its object, bring it in on its spoken word, highlight the one essential part, and delete anything extra.

---

## Section D — Things NOT to copy, and licence notes

**Designs and branding we must not copy**
- Kurzgesagt's bird and duck-like characters, rounded flat shapes, glow style and palette.
- BibleProject's hand-drawn diagram look and character designs.
- TED-Ed's individual directors' styles.
- Cartoon Saloon's Celtic shapes, woodcut town and sketch-line forest as a look. The **idea** of two worlds drawn in two languages is free to use; their drawings are not.
- Klaus's character designs; Spider-Verse's dots, misprint edges and ink lines as a brand look; Samurai Jack's and Primal's designs; Peanuts.
- Any other channel's thumbnails, logos, music or sound logos.

**What is free to use.** Methods and principles: view sets, parallax turns, twos and holds, light passes, colour keys, rule books, the learning rules for text. These are techniques, not artworks.

**Practices that clash with the owner's existing rules (do not adopt without asking)**
- **Line boil** (used on the Snoopy specials). The owner's rule from 2026-11-30 bans wobble and boil because it looked hazy.
- **Removing outlines** where shading can do the job (Klaus). Our signature is the thick ink line.
- **Locked-off centred shots as the default** (Wolfwalkers). It works there because every frame is a designed illustration. For us it is the "school photo" problem.
- **Long silent holds** (Primal, Samurai Jack). These are for 22-minute episodes. Our Shorts rules need a change every 1.5 to 3 seconds.
- **Stepped bodies** may fight lip-sync and word captions. Test first (C2).
- **Motion blur off** conflicts with our SubframeBlur option. Keep blur for the camera; use smears for characters.

**Licence notes**
- The rig tools (Toon Boom Harmony, Moho, Spine, Live2D, Cartoon Animator) are paid products. We use none of their code or file formats; we only learned how they are organised. Do not bundle a Spine or Live2D runtime without buying the licence each requires.
- Searches turned up unofficial full copies of "The Animator's Survival Kit", Stanchfield's notes and "The Visual Story" on document-sharing sites. I did not open them and we should not use them. Buy the books if we want their detail.
- Wikipedia text is under a share-alike licence; this file paraphrases it and does not copy it.
- Nothing here is quoted at length. All findings are in my own words.

---

## Source list

**Opened and read**
- S1 — Before and Afters, "Here's what made the 2D animation in Klaus look 3D" — https://beforesandafters.com/2019/11/14/heres-what-made-the-2d-animation-in-klaus-look-3d/
- S2 — Cartoon Brew, "How Klaus draws on centuries-old artistic principles to push 2D animation forward" — https://cartoonbrew.com/feature-film/how-klaus-draws-on-centuries-old-artistic-principles-to-push-2d-animation-forward-182325.html
- S3 — Live2D Cubism Editor manual, "Standard Parameter List" — https://docs.live2d.com/en/cubism-editor-manual/standard-parameter-list/
- S4 — Live2D Cubism tutorial, "5. Adding XY Facial Movement" — https://docs.live2d.com/en/cubism-editor-tutorials/xy/
- S5 — Live2D Cubism Editor manual, physics settings — https://docs.live2d.com/en/cubism-editor-manual/physical-operation-setting/
- S6 — CG Spectrum, "Spider-Man: Into the Spider-Verse: how they got that mind-blowing look" — https://www.cgspectrum.com/blog/spider-man-into-the-spider-verse-how-they-got-that-mind-blowing-look
- S7 — Gizmodo, interview with animation supervisor Josh Beveridge — https://gizmodo.com/how-spider-man-into-the-spider-verses-technical-wizard-1831179866
- S8 — Kurzgesagt, "Our video process" — https://kurzgesagt.org/youtube/
- S9 — Kurzgesagt, "How to Make a Kurzgesagt Video in 1200 Hours": third-party transcript — https://rosetta.to/u/kurzgesagt/how-to-make-a-kurzgesagt-video-in-1200-hours ; and Kottke's note — https://kottke.org/20/02/how-to-make-a-kurzgesagt-video-in-just-1200-hours
- S10 — Toon Boom, "Deconstructing Toon Boom's new Punk rig with Matt Watts" — https://www.toonboom.com/?p=11879
- S11 — Toon Boom, "Juhas documents his character rigging process in Harmony Premium" — https://www.toonboom.com/?p=13622
- S12 — Reallusion Cartoon Animator manual, "The Concepts of 360 Head" — https://manual.reallusion.com/Cartoon-Animator/Content/Resources/4.0/03_Actor/Head_Types/The_Concepts_of_360_Head.htm
- S13 — Cartoon Brew, interview with Genndy Tartakovsky on Primal — https://www.cartoonbrew.com/interviews/primal-creator-genndy-tartakovsky-animation-is-too-fast-i-wanted-to-slow-things-down-184158.html
- S14 — Before and Afters, "Wolfwalkers and the art of staging shots" — https://beforesandafters.com/2020/12/16/wolfwalkers-and-the-art-of-staging-shots/
- S15 — School of Motion, "Wolfwalk on the Wild Side: Tomm Moore and Ross Stewart" — https://schoolofmotion.com/blog/wolfwalk-on-the-wild-side-tomm-moore-and-ross-stewart
- S16 — Wikipedia, "Twelve basic principles of animation" — https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation
- S17 — Wikipedia, "Inbetweening" — https://en.wikipedia.org/wiki/Inbetweening
- S18 — Wikipedia, "Limited animation" (background reading; no numbers used) — https://en.wikipedia.org/wiki/Limited_animation
- S19 — anim.works, "Art of the Hold" — https://anim.works/?p=25924
- S20 — BibleProject podcast page, "How We Made the 10 Commandments Video Series" (page text only; audio not heard) — https://bibleproject.com/podcasts/how-we-made-the-10-commandments-video-series/
- S21 — Esoteric Software, "Spine in depth" — https://en.esotericsoftware.com/spine-in-depth ; and "Physics constraints" — https://en.esotericsoftware.com/spine-physics-constraints
- S22 — Lost Marble, "Moho Pro 13.5 new features" — https://moho.lostmarble.com/blogs/news/moho-pro-13-5-new-features
- S23 — Toon Boom, "Bardel Entertainment's Johnny Tesoro on subtle rigged animation in Carol and the End of the World" — https://www.toonboom.com/?p=17872
- S24 — Animation Obsessive, "How They Painted Samurai Jack" — https://animationobsessive.substack.com/p/how-they-painted-samurai-jack
- S25 — Animation Obsessive, "The Visual World of Samurai Jack" — https://animationobsessive.substack.com/p/the-visual-world-of-samurai-jack
- S26 — Monmouth University animation course, "Movement: Walk Cycle" — https://animation.monmouth.edu/instruct/?p=351
- S27 — Bloop Animation, "The Art of Smear Frames" — https://www.bloopanimation.com/the-art-of-smear-frames/
- S28 — Science and Film, "Genndy Tartakovsky's Primal: Art Director Scott Wills" — https://scienceandfilm.org/articles/3346/genndy-tartakovskys-primal-art-director-scott-wills
- S29 — James Gurney, "Color Wheel Masking Basics" — https://gurneyjourney.blogspot.com/2022/05/color-wheel-masking-basics.html
- S30 — Richard E. Mayer, "Research-Based Principles for Designing Multimedia Instruction" (PDF; table read) — https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf
- S31 — Adam Weaver's blog listing Ed Hooks' seven acting principles (second-hand) — https://adweaver.blogspot.com/2012/12/7-acting-principle-ed-hooks.html
- S32 — Hong Kong government press release on the Studio Ghibli Layout Designs exhibition — https://www.info.gov.hk/gia/general/201405/13/P201405130561.htm ; and the Tokyo museum page — https://www.mot-art-museum.jp/eng/2008/studio_ghibli_layout/
- S33 — Toon Boom, "Behind-the-scenes with WildBrain Studios on the Snoopy Presents specials" — https://www.toonboom.com/?p=21880
- S34 — Toon Boom, "Mercury Filmworks on the craft and magic behind Hilda" — https://www.toonboom.com/mercury-filmworks-on-the-craft-and-magic-behind-hilda
- S35 — TheWrap, interview with Joel Crawford on Puss in Boots: The Last Wish — https://www.thewrap.com/puss-in-boots-the-last-wish-director-joel-crawford/
- S36 — Wave Motion Cannon, "An Introduction to Framerate Modulation" — https://wavemotioncannon.com/2016/12/31/an-introduction-to-framerate-modulation/
- S37 — Stephen Follows, "How many shots are in the average movie?" — https://stephenfollows.com/many-shots-average-movie/
- S38 — 80.lv, "A podcast with Fortiche's lead animator on Arcane's secret to success" — https://80.lv/articles/a-podcast-with-fortiche-s-lead-animator-on-arcane-s-secret-to-success
- Also opened, little usable detail: Cartoon Brew's write-up of a video essay on Rick and Morty's puppet animation; Lost Marble's "Easy head turns using Liquid Shapes" post; Halcyon Realms' note on the Ghibli layout comic.

**Could NOT open — only the search summary was seen (weak)**
- U1 — AWN, "Unveiling Arcane: a conversation with Pascal Charrue and Alexis Wanneroy" (blocked) — https://awn.com/animationworld/unveiling-arcane-conversation-pascal-charrue-and-alexis-wanneroy
- U2 — SyncSketch blog, interview with Alexis Wanneroy (link redirected to the home page) — https://blog.syncsketch.com/?p=75788
- U3 — Animation Mentor blog on moving holds (blocked) — https://animationmentor.com/blog/why-all-animators-need-to-master-the-moving-hold
- U4 — Toon Boom Learn, "Setting the poses in a rotating rig" (blocked) — https://learn.toonboom.com/modules/setting-the-poses-in-a-rotating-rig ; Toon Boom documentation on Master Controller wizards (several versions returned "not found") — https://docs.toonboom.com/help/harmony-22/premium/master-controller/about-master-controller-wizards.html
- U5 — Lost Marble forum threads on Moho head turns (redirect page only) — https://www.lostmarble.com/forum/viewtopic.php?p=217899
- U6 — RedShark News on Arcane's pipeline (the search tool itself rated it a low-quality summary) — https://redsharknews.com/why-netflixs-arcane-looks-so-good-how-fortiche-ramped-up-the-animation-pipeline
- U7 — Anime News Network lexicon, "Shot on threes" — https://animenewsnetwork.com/encyclopedia/lexicon.php?id=61
- U8 — MoMA audio guide and Cooper Hewitt exhibition text on Pixar colour scripts — https://www.moma.org/audio/playlist/192/2575
- U9 — Wikipedia, "Multiplane camera" — https://en.wikipedia.org/wiki/Multiplane_camera
- U10 — O'Reilly preview of Bruce Block, "The Visual Story", chapter 2 (blocked) — https://www.oreilly.com/library/view/the-visual-story/9780240807799/009_9780080551692_chapter2.html
- U11 — Reallusion manual pages on the quick head-turn set-up (seen in summary only) — https://manual.reallusion.com/Cartoon-Animator/Content/Resources/4.0/03_Actor/Head_Types/Using_360_Head_Creator.htm
- Also failed: the Academy's Spider-Verse oral history (connection reset); Toon Boom's old "full character turnaround deformation rig" help page (not found); EdSurge's 2018 piece on TED-Ed (summary only).

**Books named in the brief that I could not open (everything said about them here is second-hand)**
- B1 — Richard Williams, "The Animator's Survival Kit". Second-hand via S17, S19, S26, S36.
- B2 — Frank Thomas and Ollie Johnston, "The Illusion of Life". Second-hand via S16.
- B3 — Eric Goldberg, "Character Animation Crash Course". Nothing usable found; not cited.
- B4 — Walt Stanchfield, "Drawn to Life". Only chapter titles seen (verbs not nouns, angles, tension, straight against curve); not cited for any rule.
- B5 — Ed Hooks, "Acting for Animators". Second-hand via S31.
- B6 — Bruce Block, "The Visual Story". Second-hand via U10.
- B7 — Marcos Mateu-Mestre, "Framed Ink". Nothing reliable found; not cited.
- B8 — James Gurney, "Color and Light". Not opened; his blog post S29 was read instead.
- B9 — Hans Bacher, "Dream Worlds". One line seen in search; not cited for any rule.

**Not found at all**
- Any published count of key poses per minute, share of time in holds, share of shots with a foreground layer, hue families per video, or average shot length for Kurzgesagt, BibleProject, TED-Ed or any animated Shorts channel.
- Any official statement of how many views a TV cut-out rig "must" have.
- Any primary process material from a top animated Shorts channel.
- Studio Ghibli layout detail beyond the exhibition descriptions; Song of the Sea production detail beyond search summaries; Fortiche's own description of its painted-light method.
