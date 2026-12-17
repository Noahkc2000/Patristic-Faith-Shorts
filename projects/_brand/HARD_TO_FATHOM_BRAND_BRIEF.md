# Hard to Fathom — brand brief (3D explainer channel; replaces the name Linchpin, owner 2026-12-17)

**Name:** Hard to Fathom (display name; write it with capital H and F, never "HTF" — those initials are slang).
**Handle:** @HardToFathom if free (check in YouTube Studio → Customization → Basic info), else @HardToFathom3D / @HardToFathomTV.
**Tagline:** Hard to believe. Easy to see.
**Idea behind it:** every video takes a true thing that is hard to believe (a ship that snapped in a calm harbour, three days
alive in an air bubble) and opens it up in 3D until it makes sense. A *fathom* is the old sailors' unit for measuring depth:
the channel measures how deep a story really goes. Same skills, topics, series and ideas as Linchpin (zack-style-3d +
viral-idea-hunter, docs/3d_channel/HARD_TO_FATHOM_VIDEO_IDEAS.md).

## Colours
| Role | Hex | Use |
|---|---|---|
| Deep water (background) | `#0E1A22` | all backgrounds (top of gradients `#1B3241`, bottom `#070E13`) |
| Signal orange (accent) | `#FF6A13` | the sounding weight, "FATHOM", one key word — same orange as before, so the old videos still match |
| Off-white (text, line) | `#F2F0EB` | name, the sounding line |
| Blue-grey (small text) | `#7F93A0` / `#A9B8C2` | descriptor / tagline |
One accent only.

## Logo — "The Sounding Line" (profile picture, `hard_to_fathom_profile_800.png`)
An off-white sounding line with fathom marks dropping into an orange lead sounding weight, on deep-water blue.
Checked at 40 × 40 px: still reads as one clear shape. Source: `src/htf_pfp.html` + `src/htf_mark.js` (render: `node src/htf_shot.js` from `src/`).

## Banner (`hard_to_fathom_banner_2560x1440.png`)
- Small descriptor above: TRUE STORIES · HIDDEN SCIENCE · ANIMATED IN 3D.
- The mark + "HARD TO" (off-white) "FATHOM" (orange), tagline under it. All inside the 1546 × 423 centre safe area (checked as a crop).
- Faint depth lines with small "fm" (fathom) numbers in the background, fading with depth; they sit outside the safe area on phones.

## Channel description
```
Some true stories are hard to believe until you see inside them. So we open them up.

Disasters, survival, inventions and the human body, animated in 3D and explained step by step until they make sense.

Made by Noah.
```

## Checks before uploading
1. Banner on your phone: name fully visible? 2. Profile picture at comment size: one clean shape? 3. Spelling: Hard to Fathom.
4. Changing the name: YouTube Studio → Customization → Basic info → Name (and Handle). Old links keep working for a while; the old handle can be claimed by someone else after the change, so switch once and stay.

## History
Until 2026-12-17 the channel was **Linchpin** (brief kept as `LINCHPIN_BRAND_BRIEF.md`, retired). The router, skills and
`afa-sfx-private/linchpin/` folder still accept the old name.

## Profile picture options (2026-12-17) — `pfp_options/htf_pfp_<name>.png`, source `src/htf_pfps.html?v=<name>`
1. **line** — the sounding line with fathom marks + weight (the first version).
2. **weight** — just the orange lead weight hanging from the top edge. Boldest shape; reads best at comment size.
3. **sphere** — a cutaway ball showing its core. Kept for reference, NOT recommended: flat, it reads like a pie chart.
4. **letterF** — an F whose lower arm drops a sounding weight.
5. **sonar** — the weight with depth rings spreading out.
6. **lens** — a magnifying glass over the weight ("look closer").

## Simple thumbnails (owner 2026-12-17: "more simple thumbnails but the best you can think of")
Tool: `python3 tools/htf_thumb.py SRC.png OUT.png --words "LINE 1|KEY" [--ring X,Y,R] [--zoom Z --focus X,Y]`.
- ONE picture from the shot's own render, the one detail that matters big and bright.
- AT MOST 2 short lines (ideally 2–3 words in all). Line 1 white, the key word in signal orange `#FF6A13` (the brand
  colour, so every thumbnail on the channel page matches the logo). Words remove the obvious answer ("NOTHING / HIT IT.").
- Optional: ONE orange ring on the detail, or no words at all when the picture is the question.
- Nothing else: no arrows, emojis, stickers, borders, faces pulling shocked expressions, or third lines.

## Mascot banner + mascot profile pictures (2026-12-17, from the owner's pencil sketch `sketch/owner_banner_sketch.jpg`)
**The kid:** chest-up, wide bowl-shaped head with the top sliced off flat, a pink brain bulging out of the cut, a thin cyan
"cutaway cap" on the cut face (the same cut-cap idea the videos use), big round eyes with swirl pupils looking up, a small
amazed "o" mouth, short neck, signal-orange T-shirt, thick dark ink outline. Flat cartoon, our own design.
**What rises out of the head:** the channel's series as small icons — gears (hidden mechanisms), lightning bolt (weather),
heartbeat monitor (human limits / medicine), pill (medicine), rocket (suit up / space), molecule (chemistry), a ship going
down bow-first inside cyan HUD scan brackets (One Part / sea disasters), a flame (fire science), the orange sounding weight
(the logo), plus question marks and sparks that keep floating up out of the brain.
- Still banner: `hard_to_fathom_banner_mascot_2560x1440.png` (kid + icons + wordmark all inside the 1546 × 423 safe area,
  checked as desktop / phone / TV crops). The first banner `hard_to_fathom_banner_2560x1440.png` is kept.
- Loop: `hard_to_fathom_banner_mascot_loop.mp4` (2560×1440, 6 s, seamless; .mp4 is git-ignored, so it lives on the PC only — re-render with the command below) and `.gif` (960 wide, committed). YouTube banners can only
  be still images — use the loop for a channel intro, community posts, socials or the end of a video.
- Profile pictures (`pfp_options/`): **mascot** (recommended: the banner kid's face, matches the banner), **swirleye**
  (one giant swirl eye), **poptop** (flat orange poster: the top of the head pops off like a lid, a lightning bolt jumps out).
- Comparison sheet: `mascot_compare_sheet.png` (banner as TV / desktop / phone; each picture at 800, 98 and 48 px, light + dark).
- Wordmark font here is Montserrat (900) — Inter isn't installed on the PC; both are close geometric sans fonts.
- Source (Remotion, own entry so the main project is untouched): `src/htf_mascot/` —
  `npx remotion still projects/_brand/src/htf_mascot/index.tsx HtfBanner out.png --frame=0`,
  `npx remotion render projects/_brand/src/htf_mascot/index.tsx HtfBanner out.mp4`,
  `npx remotion still … HtfPfp out.png --props='{"v":"mascot|eye|poptop"}'`, sheet: `python projects/_brand/src/htf_mascot/make_sheet.py`.
