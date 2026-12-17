# Pro-channel audit + master roadmap — Christian channel (2026-12-16)

Owner's request: find every flaw, addition or rework that would make the channel look, feel and grow like a channel with
several hundred thousand subscribers — visuals, physics, faces, movement, creativity, effects — enhance, don't rework.

How this was done: 1-fps contact sheets and full-size frames of the two newest finals (`out/christmas_v4_final.mp4`,
`out/wisemen_final.mp4`), measured colour/contrast on every second, re-read of the earlier assessments
(2026-12-09 ASSESSMENT, 2026-12-10 moment v3.1 REVIEW, 2026-12-14 WINNERS ANALYSIS) and the rules in CLAUDE.md.
Six research-and-build sessions run in parallel on the deep work (list in §5); this file is the map that ties them together.

## 1. What is already at a top-channel level (keep it)
- **Ideas and scripts.** "Familiar story + hidden detail", answer held to ~70 %, one through-line object, payoff = last line,
  loop. The 2026-12-14 analysis showed the winners won on IDEA + STRUCTURE, not on picture polish.
- **Clarity and honesty.** Claim ledgers, sources, English documents on screen, the "why" of every step said and pictured.
- **Clean, consistent art.** Thick ink lines, readable at phone size, never muddy.
- **Captions, labels, hook headline** — readable on mute, in the safe zone.
- **Audio finishing.** −14 LUFS, no dead air, ducked music, clean voice edits.

## 2. The biggest gaps between us and a top channel (measured / seen)

| # | Gap | Evidence | Why it matters | Who fixes it |
|---|---|---|---|---|
| 1 | **"School photo" staging** — people stand in a row, square to the camera, arms hanging the same way | Wise men 0:09–0:13 (three magi in a line, identical dangling arms); Saturnalia trio; family shots; Mary/Joseph frontal | Top channels stage in depth, at angles, with people DOING something to each other. A row of standing dolls is the single strongest "small channel" tell | body-motion (actions, interaction), face-acting (listening/reacting), shot-design rules (§3) |
| 2 | **One colour family for the whole video** | 80 % of all pixels are warm orange/brown in BOTH videos; 45 of 55 seconds of Christmas and 37 of 45 of Wise men are > 60 % warm | No colour arc → every scene feels the same; top channels change palette by story beat (cold doubt → warm answer) | style-look (grade presets + colour script), pro-vfx (GradeArc) |
| 3 | **Flat light on characters** — no cast shadows, no strong key side, little rim | Characters look evenly lit wherever they stand; only a contact ellipse | Light that falls ON a character (key side + shadow side + rim) is what makes 2D look "expensive" (Klaus, Arcane, Cartoon Saloon) | style-look (pro shading), pro-vfx (light wrap, god rays) |
| 4 | **Empty, stage-like sets** — a back wall + a floor line, big empty floors | Wise men desert: bottom 40 % empty dirt; calendar wall; study room; nativity house | Top channels fill the frame with depth: foreground occluders, mid-ground, background, haze | style-look (background finishing), pro-vfx (depth haze, foreground), creative-visuals |
| 5 | **Limited acting range** — small mouths, dot eyes, few in-between emotions; listeners stand still | Most reactions are "neutral → one expression"; the magi have the same face beat | Faces are where viewers connect; top animation shows thinking, doubting, dawning realization | face-acting |
| 6 | **Same camera grammar** — locked medium-wide + gentle push-in on nearly every shot | Sheets: almost every beat is eye-level, centred, slow zoom | Top channels mix low/high angles, OTS, inserts, foreground passes, whip/match cuts | shot-design (existing), creative-visuals |
| 7 | **Literal pictures** — the picture often shows exactly the noun said | "calendar" → calendar, "gifts" → gifts on a shelf, "Tertullian" → man at desk | Interesting channels use metaphor, scale, comparison, transformation — still instantly clear | creative-visuals |
| 8 | **Characters look young-kids-app** — very big heads, tiny bodies, peg-like legs, identical arm-hang | Magi read as garden gnomes (tall soft Phrygian caps + short bodies) | Undercuts the serious tone with adult viewers; a slightly older proportion and stronger silhouettes read "premium" | style-look (proportion/shape-language options, opt-in) |
| 9 | **Text clutter** on explainer beats | Christmas S11: stamp + SAME DAY + DIED + CONCEIVED + 2× 25 MARCH + caption = 7 text items | Top channels show 1–2 text items at a time; the picture carries the rest | creative-visuals, pro-vfx (kinetic type) |
| 10 | **Few "wow" moments** — almost no light/particle/transition spectacle | Only small glows/dust; transitions are hard cuts | One or two spectacle beats per video (a light reveal, a match cut, a morph) are what people remember and share | pro-vfx, creative-visuals |
| 11 | **No signature brand element** | No sting, no recurring visual motif, no sign-off | Big channels are recognisable in one second (sound logo, colour, motif) | growth-sound |
| 12 | **Growth system is ad-hoc** — one-off topics, no series, no seasonal calendar, no long-form | docs/engagement_log.md; winners analysis §1 row 10 (timing helped Joseph) | Channels that reach 100k+ run recognisable series and publish on a rhythm | growth-sound |

## 3. Rules to add now (cheap, high impact — apply on the next video)
1. **No rows.** Any shot with 2+ people: stage them in depth (one nearer, one farther, overlapping), at different
   `turn` values, at least one doing something TO the other or to an object (hand on shoulder, offering, pointing, holding).
2. **Every arm has a job.** No two characters in one shot with the same arm pose; "hanging arms" only on a listener who
   is visibly reacting (head turn, blink, brow).
3. **Colour script per video.** Before building, write one line per section with its palette (e.g. claim = cool blue-grey,
   evidence = parchment neutral, answer = warm gold, ending = dawn). No two neighbouring sections share a palette; no
   video above ~60 % one hue family.
4. **Fill the bottom third.** Floors get foreground objects, texture, shadow shapes; nothing empty below the subject.
5. **Two text items max** on screen besides the caption (stamp + one label, or one big label).
6. **One spectacle beat per video** at the answer/twist (light reveal, morph, match cut, zoom-through) — not more.
7. **At least 3 non-literal pictures per video** chosen from the creative-visuals ladder, each passing the one-second test.
8. **Key light side on every character** (from the scene's motivated source) with a cast shadow on the floor/wall.

## 4. Things to REMOVE or reduce
- Identical dangling-arm idle on groups; frontal three-in-a-row compositions.
- Tall soft Phrygian caps that read as garden gnomes (keep the cap, lower and firmer, as on Persian/Mithraic reliefs).
- Stacked labels that repeat what the caption already says.
- Long holds on documents with no moving element (a hand, a highlight, a camera move must carry them).
- Same warm-brown room light in every interior.

## 5. The six parallel workstreams (separate sessions, each on its own branch)
| Session | Output |
|---|---|
| **pro-vfx** — special effects + finishing | skill `.claude/skills/pro-vfx/`, opt-in kit `src/fx/pro/`, QA comp `ProVfxTest`, `docs/research/PRO_VFX.md` |
| **face-acting** — complex/custom faces | skill `.claude/skills/face-acting/`, 40+ expression catalogue, performance layer, `FaceActingSheet`, `docs/research/FACE_ACTING.md` |
| **body-motion** — every human movement + physics | `animation-physics/references/08_MOTION_LIBRARY.md`, motion library API, `MotionLibrarySheet`, `docs/research/BODY_MOTION.md` |
| **creative-visuals** — non-literal illustration | skill `.claude/skills/creative-visuals/`, kit `src/creative/`, `CreativeKitTest`, `docs/research/CREATIVE_VISUALS.md` |
| **style-look** — art style + rendering | skill `.claude/skills/pro-look/`, `ProLookCompare` before/after, `docs/research/PRO_LOOK.md` |
| **growth-sound** — sound, packaging, series, growth | skill `.claude/skills/channel-growth/`, `docs/research/CHANNEL_GROWTH.md` (90-day plan, series, sound guide) |

Everything new is OPT-IN: old videos re-render unchanged. Each branch is merged into main only after the owner agrees.

## 6. After the merge — the order to use it
1. Next video: apply §3 rules + the colour script + face-acting presets (fastest visible gain).
2. Same video: one pro-vfx spectacle beat + pro-look shading on the characters.
3. Following videos: motion library actions for every interaction beat; creative-visuals ladder for 3+ beats.
4. Channel: start the first series from the growth plan and a seasonal calendar (Lent → Holy Week → Pascha next).
5. Measure: log stayed % and average % viewed per video (CHANNEL_DIRECTION §8F); change one thing at a time.
