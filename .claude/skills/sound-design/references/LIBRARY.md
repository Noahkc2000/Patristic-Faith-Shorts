# The sound library — what we have, licences, gaps, how to add

## Where things live
| Place | What | Git |
|---|---|---|
| `C:\Users\user\SFX_Library\` | big raw libraries (CC0_lavender, Mixkit, Commons_PD, Commons_CCBY, Sonniss_<year> if curated). `README_LICENCES.md` + a `LICENCE_NOTE.txt` in each | outside the repo |
| `public/sfx_lib/` | FilmCow (older picks) | git-ignored |
| `public/sfx_lib/world/` | the 143 prepared world files (`<slot>-<n>.wav` + `-far` twins), `world_manifest.json` (source + licence per file), `available.json` | git-ignored |
| `../afa-sfx-private/` | Sonniss + ElevenLabs audio, the owner's private repo. **Sonniss: private use only; never share, publish, sell or feed to AI.** | separate private repo |
| `docs/SFX_INDEX.json` / `.md` | the index (5,072 files, 6.5 h, 4,366 period-safe, 262 beds) | committed (text only) |

## Licences, short
| Tier (`--lic`) | Use | Credit |
|---|---|---|
| `cc0` | anything | no |
| `mixkit` | commercial video OK; never resell or redistribute the raw file | no |
| `filmcow` | commercial OK | no |
| `ccby` | OK | **YES**: `sfx_find` prints the CREDIT line; put it in the pinned comment / description |
| `sonniss-private` | in our videos only | no; never share the files |
| `mixed` | check the file's own note | — |

**Never:**
- NC (non-commercial, e.g. BBC RemArc)
- SA (share-alike) for sounds we mix into videos
- archive.org "sound effects" dumps (often ripped commercial libraries)
- anything from YouTube or games
- anything with an unclear source

## Finding a sound
```
python tools/sfx_find.py "donkey bray" --lic cc0 mixkit filmcow     # long files: the prep tool cuts segments
python tools/sfx_find.py "sheep" --oneshot --max-dur 6
python tools/sfx_find.py "night crickets" --ambience --min-dur 20
python tools/sfx_find.py "gull" --json        # for scripts
```
Results are ranked by how well they match. `--modern` includes files flagged as modern (engines, phones, bells…), which are hidden by default.

## Adding / replacing a slot
1. Find the file (above) and LISTEN to it (region-correct species, no modern noise, no voice saying words).
2. Add it to `tools/sfx_world_picks.json` under the slot:
   - `"LIB:<folder>/<file>"` (SFX_Library), `"FC:<file>"` (FilmCow), `"PRIV:<path>"` (afa-sfx-private) or `"SFX:<file>"` (public/sfx)
   - options: `start`, `dur`, `segments {n,min,max}` (cut several one-shots out of one long file), `onsets {n,len}` (auto-find hits), `tile` (short room tone), `lpf`
3. `python tools/sfx_prep_world.py --only <slot>` → check `world_manifest.json`.
4. Re-run the plan; the gap disappears from the report.
5. New slot names go into `SLOTS` (WorldSounds.ts) with `rel`, `refM`, `vocal`, `what`.

## Slots and what fills them now
| Slot | Kind | Level | Files | Licence | Source | What |
|---|---|---|---|---|---|---|
| bed.town.day | bed | -19 | 2 | mixkit | LIB:Mixkit | a stone town by day: distant life, birds, faint far voices, no traffic |
| bed.town.night | bed | -20 | 2 | mixkit | LIB:Mixkit | a town at night: crickets, a far dog, stillness |
| bed.village.day | bed | -19 | 2 | cc0, mixkit | LIB:Commons_PD; LIB:Mixkit | a village / farmyard: hens, far goats, sparrows, breeze |
| bed.countryside | bed | -19 | 2 | mixkit, sonniss-private | LIB:Mixkit; PRIV:amb_nature | fields and hills: larks, insects, wind in grass |
| bed.lakeshore | bed | -18 | 2 | sonniss-private | PRIV:sea | small waves lapping on pebbles/sand, light wind (Sea of Galilee) |
| bed.sea | bed | -18 | 2 | filmcow, sonniss-private | FC:O; PRIV:sea | open sea / harbour swell, surf on a beach |
| bed.stream | bed | -20 | 1 | mixkit | LIB:Mixkit | a brook / the Jordan running over stones |
| bed.garden.dawn | bed | -21 | 2 | mixkit | LIB:Mixkit | a garden at dawn: sparse birds, hush, a breath of wind |
| bed.desert.wind | bed | -19 | 1 | mixed | SFX:ambient-wind.mp3 | wilderness wind over rock and sand, very sparse life |
| bed.night.insects | bed | -21 | 2 | cc0, mixkit | LIB:Commons_PD; LIB:Mixkit | night insects / crickets in the open |
| bed.rain | bed | -17 | 2 | mixkit | LIB:Mixkit | rain (outdoor) |
| bed.storm | bed | -15 | 2 | mixkit, sonniss-private | LIB:Mixkit; PRIV:storms | storm wind + rain (sea storm, Mark 4) |
| bed.fire.camp | bed | -20 | 1 | mixkit | LIB:Mixkit | a fire of coals / campfire crackle (John 18:18, 21:9) |
| bed.interior.stone | roomtone | -27 | 1 | mixed | SFX:roomtone.mp3 | a stone room: low air, faint outside life through the door |
| bed.interior.large | roomtone | -25 | 1 | mixed | SFX:roomtone.mp3 | a large stone hall / basilica / Temple stoa air |
| bed.cave | roomtone | -26 | 2 | filmcow | FC:A | a cave / rock-cut tomb: dark air, a rare drip |
| bed.battle.camp | bed | -18 | 0 | — | **MISSING** | an army camp: distant men, metal, fires (no gunfire) |
| walla.sparse | walla | -23 | 2 | sonniss-private | PRIV:crowds | a few far voices, occasional laugh |
| walla.medium | walla | -21 | 2 | sonniss-private | PRIV:crowds | a market / street: many voices, no single word |
| walla.busy | walla | -19 | 2 | sonniss-private | PRIV:crowds | a dense crowd (festival, Temple court) |
| walla.group | walla | -15 | 3 | sonniss-private | PRIV:crowds | one small group talking (an F-formation): murmur at its position |
| walla.tense | walla | -20 | 1 | mixkit | LIB:Mixkit | an uneasy crowd murmur (trial, Golgotha) |
| step.stone | spot | -14 | 8 | cc0, mixed | LIB:CC0_lavender; SFX:step-stone-1.mp3; SFX:step-stone-2.mp3; SFX:step-stone-3.mp3; SFX:step-stone-4.mp3 | sandal / bare foot on stone paving |
| step.dirt | spot | -14 | 8 | filmcow | FC:F | sandal on packed earth / gravel |
| step.sand | spot | -15 | 8 | filmcow, mixed | FC:F; SFX:step-sand-1.mp3; SFX:step-sand-2.mp3; SFX:step-sand-3.mp3; SFX:step-sand-4.mp3 | foot on sand / pebble beach |
| step.wood | spot | -14 | 6 | cc0, mixed | LIB:CC0_lavender; SFX:step-wood-1.mp3 | foot on a wooden deck / floor |
| step.grass | spot | -16 | 6 | cc0, filmcow | FC:F; LIB:CC0_lavender | foot in grass / leaves |
| hoof.donkey | spot | -15 | 6 | mixkit | LIB:Mixkit | small hoof on stone/earth (donkey, goat) |
| hoof.horse | spot | -13 | 0 | — | **MISSING** | horse hoof |
| cloth.move | spot | -18 | 5 | cc0, mixed | LIB:CC0_lavender; SFX:cloth.mp3 | robe / wool cloth movement |
| vox.donkey | spot | -14 | 3 | cc0 | LIB:Commons_PD | donkey bray |
| vox.sheep | spot | -16 | 1 | cc0 | LIB:Commons_PD | sheep / lamb bleat |
| vox.goat | spot | -16 | 0 | — | **MISSING** | goat bleat |
| vox.rooster | spot | -16 | 2 | cc0 | LIB:Commons_PD | rooster crow (dawn; Mark 14:72) |
| vox.hen | spot | -18 | 3 | cc0 | LIB:Commons_PD | hen cluck |
| vox.dog | spot | -17 | 3 | mixkit | LIB:Mixkit | dog bark (far) |
| vox.camel | spot | -15 | 2 | cc0 | LIB:Commons_PD | camel groan |
| vox.cattle | spot | -16 | 2 | cc0, mixkit | LIB:Commons_PD; LIB:Mixkit | ox / cow low |
| vox.horse | spot | -15 | 1 | mixkit | LIB:Mixkit | horse snort / whinny |
| bird.pigeon | spot | -19 | 1 | mixkit | LIB:Mixkit | rock dove coo / wing claps |
| bird.sparrow | spot | -20 | 2 | cc0 | LIB:Commons_PD | house sparrow chirps |
| bird.swift | spot | -21 | 0 | — | **MISSING** | swifts screaming overhead (dusk) |
| bird.gull | spot | -18 | 1 | cc0 | LIB:Commons_PD | gull calls |
| bird.lark | spot | -21 | 0 | — | **MISSING** | crested lark / skylark song |
| bird.raven | spot | -18 | 0 | — | **MISSING** | raven / hooded crow call |
| bird.kite | spot | -20 | 0 | — | **MISSING** | kite / raptor cry high above |
| bird.wings | spot | -19 | 0 | — | **MISSING** | wing flutter (pigeons lifting off) |
| boat.creak | spot | -16 | 4 | cc0, filmcow | FC:C; LIB:CC0_lavender | wooden hull / mast / rope creak |
| boat.oar | spot | -15 | 4 | filmcow | FC:W | oar dip + pull |
| water.slap | spot | -16 | 4 | filmcow | FC:W | small wave slap on a hull / stones |
| rope.creak | spot | -18 | 3 | filmcow | FC:R | rope under load |
| fire.crackle | spot | -18 | 3 | mixkit | LIB:Mixkit | oven / brazier crackle (loopable) |
| pottery.clink | spot | -17 | 4 | filmcow | FC:T | clay jar / bowl knock |
| wood.knock | spot | -17 | 4 | filmcow | FC:W | wooden stall / box / tool knock |
| carpentry.far | spot | -20 | 3 | cc0 | LIB:CC0_lavender | a far mallet / adze at work |
| metal.armour | spot | -16 | 3 | cc0 | LIB:CC0_lavender | mail / armour jingle (Roman soldier moving) |
| stone.scrape | spot | -14 | 3 | filmcow | FC:R | stone on stone scrape (millstone, tomb stone) |
| paper.scroll | spot | -16 | 3 | filmcow | FC:P | scroll / parchment handled |
| human.gasp | spot | -16 | 0 | — | **MISSING** | a crowd / person gasp (reaction) |

## Gaps and where to get them legally
| Missing | Best legal source | How |
|---|---|---|
| bird.swift, bird.lark, bird.raven, bird.kite | xeno-canto.org: **only** recordings marked CC0 or CC BY (most are BY-NC-SA, so not allowed) · Sonniss GDC bundles (nature packs) | owner downloads in a browser; for xeno-canto check each recording's licence line |
| bird.wings (pigeons lifting off) | Sonniss GDC · BigSoundBank (CC0) | BigSoundBank asks automated agents not to fetch, so the owner downloads by hand |
| hoof.horse, vox.goat | BigSoundBank (CC0) · Sonniss GDC (animal / farm packs) | by hand |
| human.gasp (a crowd reaction) | Sonniss GDC (human / crowd packs) · record the owner + family (best: our own) | by hand / phone recording, then cleaned |
| bed.battle.camp | Sonniss GDC (medieval / army camp packs), WITHOUT gunfire | by hand |
| bed.stream, bed.desert.wind (only 1 file each) | Sonniss, BigSoundBank, Commons PD | by hand |

**Sonniss GDC bundles** (free each year, commercial use OK, private files):
1. The owner downloads the zips in his browser from https://gdc.sonniss.com/ (a Cloudflare check blocks scripts).
2. `python tools/sonniss_curate_zips.py "C:/Users/user/Downloads/Sonniss*.zip" --dry` lists what would be kept (period-useful categories only); without `--dry` it extracts them to `SFX_Library\Sonniss_<year>\`.
3. `python tools/sfx_index.py` re-indexes.

**freesound.org:** only with the owner's own login, CC0 or CC BY only (never NC), credit recorded for BY.

## Download log (2026-12-18)
- CC0_lavender (git clone), ~146 MB
- Mixkit, 90 flac, ~552 MB (stopped when the CDN refused connections)
- Wikimedia Commons PD/CC0, ~171 MB (stopped at HTTP 429; mislabelled files and music deleted)
- Commons CC BY, ~0.5 MB
- **Total ≈ 0.87 GB.** Nothing was bypassed, scraped against robots rules, or taken from a non-commercial source.
