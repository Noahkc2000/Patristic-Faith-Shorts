# REFERENCE_LIBRARY.md — free sources to download and study

Download these into `assets/reference/`, record each pack's license in `assets/reference/LICENSES.md`, and study them before building backgrounds, rigs or motion. **Only CC0 / free-for-any-use material goes into the project folder.** Everything else is "look, don't copy": browse it for understanding, never trace or ship it.

## A. Backgrounds and environments (CC0, can be downloaded and used)

| Source | What it's good for | License | Link |
|---|---|---|---|
| **Kenney – Background Elements Redux** | Clean flat-vector trees, hills, mountains, clouds, castles: closest to the channel style. Study the shapes and layering; parts can be used directly. | CC0 | https://www.kenney.nl/assets/background-elements-redux |
| **Kenney – Background Elements (original)** | 110 separate sprites + 12 sample backgrounds + vector files. | CC0 | https://opengameart.org/content/background-elements |
| **Poly Haven – HDRIs** | Real 360° photographic skies and landscapes (dawn, sunset, overcast, forest, desert, coast). Study real atmospheric perspective, sky gradients and light color, and sample palettes. | CC0 | https://polyhaven.com (license: https://polyhaven.com/license) |
| **Poly Haven – Textures** | Photoscanned stone, wood, sand, plaster: subtle texture overlays for church interiors, walls and ground. | CC0 | https://polyhaven.com |
| **OpenGameArt – Forest Parallax** (Robotrage) | 3-layer forest parallax: shows layer separation by value. | CC0 | https://opengameart.org/content/forest-parallax |
| **OpenGameArt – Clouds & Mountains Parallax** (FabinhoSC) | Cloud and mountain layers for parallax tests. | CC0 | https://opengameart.org/content/background-clouds-and-mountains-parallax |
| **OpenGameArt – Parallax Mountain Background** | A scrolling mountain range split into layers. | CC0 | https://opengameart.org/content/parallax-mountain-background |
| **OpenGameArt – Old Frogatto parallax layers** | Forest, seaside and village layer sets: good for studying how many layers each biome uses. | CC0 | https://opengameart.org/content/old-frogatto-parallax-layers |
| **OpenGameArt – Forest Background** (ansimuz) | A classic layered forest parallax pack with loopable layers. | CC0 | https://opengameart.org/content/forest-background |

Note: several OpenGameArt packs are pixel art. Use them to study **layer count, value steps and parallax structure**, not as finished art. The channel's style is clean vector.

## B. Movement and gestures

| Source | What it's good for | License | Link |
|---|---|---|---|
| **CMU Graphics Lab Motion Capture Database** | Thousands of real human motions (gesturing, talking, walking, kneeling, reaching, expressions/behaviors, two-person interaction). Sample real arm/head/torso curves and retarget them onto the 2D rig (project to 2D, smooth, simplify). | Free for any use; you may include it in products but may not resell the raw data | http://mocap.cs.cmu.edu |
| CMU BVH mirror on GitHub | Same data in BVH format, easy to fetch by URL. | Same as above | https://github.com/sfd158/cmu-mocap |
| Categorized CMU BVH demos | Sorted categories including "various expressions and human behaviors" and "human interaction and communication": the most useful ones for this channel. | Same as above | https://github.com/Shriinivas/cmubvh |
| **Rhubarb Lip Sync** | Generates timed mouth shapes from the voiceover audio. | Open source (MIT) | https://github.com/DanielSWolf/rhubarb-lip-sync |

Look-don't-copy pose references (for understanding natural poses only; don't download into the project): Line of Action (https://line-of-action.com), Quickposes (https://quickposes.com), PoseMy.Art (https://posemy.art/quick-poses).

## C. Facial expressions (study only)

- **Facial Action Coding System (FACS)**: the scientific breakdown of expressions into muscle "action units." The emotion→brow/lid/mouth table in ACTING_AND_ENVIRONMENTS.md §1.6 is a cartoon translation of it. https://en.wikipedia.org/wiki/Facial_Action_Coding_System
- **iMotions facial expression guide**: illustrated action units and common expressions. https://imotions.com/blog/facial-expression-pictures/

## D. Rules for using references
1. Study references to learn **structure** (layers, value steps, light, timing, poses). Then build everything with the channel's own procedural code and style.
2. Never use copyrighted characters, studio art, film stills or other channels' artwork as reference to copy.
3. Keep `LICENSES.md` up to date: pack name, source URL, license, date downloaded.
4. The original reference sheets made for this channel (`01_expressions.png`, `02_gestures.png`, `03_head_angles.png`, `04_backgrounds.png`, `bg_1…bg_6`) are the channel's own and are the **style target**.
