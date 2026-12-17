# Pro special effects + finishing — plain-English summary (2026-12-16)

**What was done:** I studied how top studios and channels (Klaus, Arcane, Spider-Verse, Wolfwalkers, The Prince of Egypt,
BibleProject, Kurzgesagt, film colourists and game-feel designers) make effects look professional, looked at stills of
our last four videos (Christmas, Wise Men, Hell, Unforgivable), and built a new effects kit. Nothing in old videos
changes: every new effect is only used when a scene asks for it.

**The one big lesson:** professional effects always have a *cause*. A lamp lights the faces next to it; heat bends the
air above a fire; a falling stone shakes the camera once. Our videos mostly have light sources that light nothing, and
fire drawn as flat spikes. Fixing that is the biggest upgrade.

**Where things are:** code `src/fx/pro/`, test video `ProVfxTest` (15 short demo scenes), working rules for me
`.claude/skills/pro-vfx/`.

## Top 10 upgrades, most impact first
1. **Light that lights things.** Every lamp, candle and fire gets a warm pool of light on the floor, a flicker, and warm
   edges on the people beside it. (Biggest gap in all four videos.)
2. **Real fire.** Layered flames (red outside, white-gold core) that lick upward, sparks that rise and cool, and the air
   wobbling above the heat — replaces the flat sawtooth fire in Hell and Peter's fire.
3. **A holy light language that is never a halo.** Broad rays from a patch of sky above, a soft tall glow behind the
   whole figure, slow gold motes in the beam. The code stops rays from starting at a holy head and keeps edge light off
   the top of His head.
4. **Fill the empty bottoms of the frame and add air.** Haze between hills, and things close to the camera (an olive
   branch, grass, a pillar) that slide past when the camera moves — real depth, like Disney's multiplane camera.
5. **One colour plan per video.** Cold/doubt → warm gold hope, changing smoothly. All six colour looks are tested so skin
   never changes colour (hue under 5°, saturation under 10 %).
6. **Glow on the brightest lights** (film-style halation): night windows, fire, sunsets and the Resurrection shine.
7. **Better transitions, still no crossfades.** An ink spread for a change of world (today → Bible times), a warm light
   flash that hides a cut for a turn toward hope, and match cuts (a round loaf becomes the Passover moon).
8. **Smoke and incense that drift and spread** like real smoke (censer, altar, frankincense, burning cities).
9. **Rare, well-made impacts** for real physical events (the tomb stone, a falling gate): one smooth camera shake,
   a ring of pushed air, a 2-frame flash. At most two per video, never on a holy figure, no deep bass thuds.
10. **Scripture cards that feel precious:** the scroll unrolls, the reference gets a gold shine, and one key word can
    slam in for emphasis.

## Found while checking (to fix separately)
- Hell video around 0:38: the brazier fire shows two halves with an empty gap in the middle.

## What I recommend next
Try upgrades 1–3 on the next video first (light, fire, holy light) — they fix the most visible weaknesses and cost the
least render time.
