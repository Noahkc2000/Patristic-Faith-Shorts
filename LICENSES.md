# Third-party assets and licenses

Only CC0 / free-for-any-use material may enter this project (REFERENCE_LIBRARY.md §D). Log every pack here: name, source URL,
license, date downloaded, where it is used.

| Asset | Source | License | Downloaded | Used in |
|---|---|---|---|---|
| Mid Century Lounge Chair, Modern Arm Chair 01 (models) | polyhaven.com | CC0 | 2026-12-06 | Stickman "Told by Noah" profile pictures (`public/stickman/brand/*` plates; raw models git-ignored in `assets/models/`) |
| Studio Small 08 (HDRI) | polyhaven.com | CC0 | 2026-12-06 | lighting for the same chair renders (raw file git-ignored in `assets/hdris/`) |
| Fredoka, Caveat (fonts) | Google Fonts via @fontsource | SIL Open Font License | 2026-12-06 | "Told by Noah" logo and banner |

Notes
- 2026-12-02 (Poly Haven allowed since 2026-12-06): Poly Haven, Kenney and OpenGameArt were blocked by this cloud environment's network policy, so every 3D set
  (`blender/sets/*`), prop and nature element (`engine/*`) is built procedurally by our own scripts. Nothing to attribute.
- The owner's reference sheets and motion clips in `.claude/skills/apostolic-shorts/references/` are the channel's own
  (style targets, not shipped in videos).
- Fonts (Montserrat, Cinzel, EB Garamond) come from Google Fonts (SIL Open Font License).
- Tools: Blender 5.2 LTS (GPL; `bpy` 5.2.5 in the cloud, portable 5.2.x on the owner's PC; older sets were built with 4.0.2),
  Rhubarb Lip Sync (MIT), Remotion (see Remotion's own license terms).
- BlenderMCP / "MCP for Blender" add-on + server (github.com/ahujasid/blender-mcp, MIT) — a tool, downloaded to
  `tools/blender-mcp/addon.py` on the owner's PC by `setup/setup_windows.ps1`; not shipped in videos.
- Lookdev benchmark text (IC XC NI KA on the Gospel cover and prosphora seal) uses DejaVu Serif Bold (free licence, Bitstream Vera derivative).

## Sound effects
- FilmCow Recorded Sounds (https://filmcow.itch.io/filmcow-sfx) — royalty-free for personal and commercial projects, no credit required (not for national-government, law-enforcement or hate-group projects). Downloaded on demand by tools/get_sfx_library.sh; raw files not committed to this public repo.
- Sonniss #GameAudioGDC 2026 bundle (https://gdc.sonniss.com) — licence v2.0 (27 Aug 2026): royalty-free, commercial, unlimited projects, no attribution required; the sound files must NOT be redistributed/shared outside our own team, sold as sounds, or used for AI training. Curated subset kept ONLY in the private repo Noahkc2000/afa-sfx-private (licence text: its LICENSE_SONNISS.md), fetched by tools/get_sfx_pro.sh into git-ignored public/sfx_lib/pro/. Never commit these files here.
- SOUND MASTERY (2026-12-18, workstream 5) — raw libraries kept OUTSIDE the repo in C:\Users\user\SFX_Library (licence notes: its README_LICENCES.md); only trimmed, loudness-normalised picks go to git-ignored public/sfx_lib/world/ (tools/sfx_prep_world.py). Never committed:
  - CC0 Public Domain Sounds collection (https://github.com/lavenderdotpet/CC0-Public-Domain-Sounds; Kenney impact/RPG packs, Stradex ambiences, "bb – Books, Paper, Writing", water/mud/wood/metal packs) — CC0 1.0, no credit.
  - Mixkit sound effects (https://mixkit.co/free-sound-effects/ ; licence https://mixkit.co/license/#sfxFree) — Mixkit Sound Effects Free License: commercial use, no attribution; the raw files may not be redistributed. Fetched by tools/sfx_fetch_mixkit.py.
  - Wikimedia Commons audio (https://commons.wikimedia.org) — ONLY public-domain/CC0 files and CC BY (non-SA) files; CC BY files need the credit line from SFX_Library/commons_manifest.csv in the video's pinned comment when used (tools/sfx_find.py prints it). Fetched by tools/sfx_fetch_commons.py.
  - Sonniss GDC bundles downloaded by the owner in his own browser (the site's bot check blocks scripts) — curated by tools/sonniss_curate_zips.py; licence as the Sonniss line above.
  - Not used on purpose: BBC Sound Effects/RemArc (non-commercial only), archive.org "public domain" SFX uploads (mostly re-uploaded commercial libraries), BigSoundBank (CC0, but its robots/ai.txt ask automated agents not to fetch the audio — the owner may download picks by hand), anything NC or ShareAlike.
- manger video (2026-12-04): FilmCow Recorded SFX clips (night insects "ambience - swamp", "ambience - dripping water 2", "fiber bundle moved", "clothes ruffle", "clothing movement", "paper handled", "ding 2", "glass ding 6", "clicky button") — trimmed locally by tools/prep_sfx_manger.sh, not committed. Licence text: docs/FilmCow_license.pdf.

## public/props/*.glb — Painted Light hero props (2026-12-09)
Derived from Poly Haven models (CC0 1.0, public domain; https://polyhaven.com/license): jug_01, wooden_bucket_01,
small_wooden_table_01, wooden_stool_01, wicker_basket_01, ceramic_pot, antique_ceramic_vase_01, planter_pot_clay,
wooden_bowl_01, rock_07, rock_09, stone_01, dead_tree_trunk. Decimated and AO/curvature-baked by tools/blender_bake.py;
no textures are included. No attribution required; recorded here for provenance.

## Motion capture used for MEASUREMENT only (mastery workstream 2, 2026-12-17)
- CMU Graphics Lab Motion Capture Database (http://mocap.cs.cmu.edu) — "free to use for any purpose, including commercial
  products"; the data may not be resold as a motion-capture dataset. Created with funding from NSF EIA-0196217. We only
  MEASURE it (timings, speed curves, shoulder rise, turn order) with tools/mocap_curves.py; no mocap data is shipped in a
  video. Raw ASF/AMC/C3D files live in git-ignored assets/mocap/cmu/ (subjects 13, 14, 15, 18, 19, 22, 26, 36, 40, 77, 80,
  82, 139, 140, 141, 143). Numbers recorded in docs/research/MASTERY_2026-12/02_ARMS_MANNERISMS_BODY.md.
- `c3d` Python package (https://github.com/EmbodiedCognition/py-c3d, MIT) — reads the C3D marker files; installed with pip,
  not vendored.
