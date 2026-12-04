# Sound-effects library (set up 2026-12-03)

## Get it (every new session or computer)
```
bash tools/get_sfx_library.sh
```
Downloads into `public/sfx_lib/` (≈2 GB). That folder is NOT committed to GitHub — the project is public and we only
re-share sounds whose licence clearly allows it. The full file list is committed: `docs/sfx_catalog_filmcow.txt`.

## 1. FilmCow Recorded Sounds — 3,816 real recordings, 491 kinds (24-bit / 48 kHz WAV)
Source: https://filmcow.itch.io/filmcow-sfx (GitHub mirror: github.com/mcdoolz/filmcow-recorded-sounds).
Licence (from the author's page): use in as many personal or commercial projects as you like, royalty-free, no credit
required. Not allowed: national-government (e.g. military recruitment) or law-enforcement projects, or hate groups.
→ Fine for our monetised YouTube videos. Optional credit in the description: "Sound effects: FilmCow".

### Best picks for this channel (folder = first letter of the name)
| Need | FilmCow names (count) |
|---|---|
| Swords, daggers, blades | dagger sheath (10) · dagger unsheath (10) · fencing hit (31) · knife (33) · knife pull out (3) · cleaver (57) |
| Metal, armour, chains, anvils | anvil hit (10) · metal hit / metal clang / metal hits metal / metal hit with hammer · metal dragged on floor (27) · metal hit floor small/medium/large · chain (11) · chain basket falling (13) · metal latch(es) |
| Breaking (altar, statue, debris) | ceramic statue breaking (5) · crashing through debris (14) · hammer hits glass (7) · wood break · garbage pile hit (22) · glass and junk hit |
| Stone and rubble | rock (33 + 33 low) · rocks handle (35 + 35 low) · water rocks (25) |
| Wood, doors, chests | door open (12) · door close (17) · door knock · crate open (8) · crate moved around · wood drop · wood bark friction (30) · pick up wood · wood drawer |
| Footsteps and falls | footstep dirt (28) · footstep grass (34) · footstep leaves (50) · footstep grass and leaves (19+) · running variants · body fall (13) · land in dirt/grass/leaves · crawl on ground |
| Cloth, robes, banners | clothing movement (20) · clothes ruffle (3) · flag (7) |
| Books, scrolls, paper | book handled (14) · book pick up (5) · book flopping around (11) · paper handled (10) · paper rough handling (20) · paper ripping (16) · thick paper twanging |
| Fire lighting | match (10) · matchbox open/close |
| Water, sea, boats | ocean waves (7) · splash / splash big / splash small · water splashing (13+28) · water sounds (39) · object dropped in water (6) · objects in water bumping (15) · liquid pouring (7) · water pouring into glass (11) |
| Plants, wind in trees | bushes (21) · branch moved (8) · leaves rustle (5) · fronds wiggling around |
| Cups, chalices, glass | glass clink (10) · glass ding (11) · glass set down on wood (14) · metal cup set down (6) |
| Human sounds | oof (24) · body hit with grunt · gulp (5) · cough (2) · drinking and swallowing |
| Ambience beds | ambience - dripping water (cave/crypt) · ambience - swamp · ambience - woods near suburbs |
Search the catalog: `grep -i "keyword" docs/sfx_catalog_filmcow.txt`
Skip anything modern-sounding in ancient scenes (car, phone, printer, plastic, elevator, gun, game controller…).

## 2. What FilmCow does NOT have (fill these gaps next)
Horses/hooves, crowds and battle shouts, church bells, chant, big fire/burning city, thunder, wind gusts, rain, open sea
and storms, sheep/goats/birds, coins, Byzantine/medieval ambience. Options, best first:
1. **Sonniss GDC Game Audio Bundles** (sonniss.com/gameaudiogdc) — professional libraries, royalty-free, commercial use,
   no attribution; 7–50 GB per year's bundle. Its licence forbids re-sharing the raw files, so NEVER put them in this public
   repo. The owner downloads on his PC; put a curated subset (e.g. horses, crowds, bells, fire, wind, sea, storms, ~1–2 GB)
   in a PRIVATE GitHub repo (e.g. `afa-sfx-private`) so cloud sessions can use it.
2. **Free itch.io packs with clear commercial licences** (e.g. thowsenmedia "Video Game Natural Ambience Sounds": 41
   loops — rain, birdsong, thunder, fire, wind, ocean, rivers). Check each pack's licence page before use.
3. **Code-generated sounds** (`tools/make_assets.py`, `tools/sfx_*.py`) as a last resort — less realistic.
These sites are blocked from the cloud workspace; the owner downloads them, or adds the domains to the environment's
allowed hosts.

## Rules (CLAUDE.md §10 still applies)
Sounds only for VISIBLE actions, ~8–12 per minute, 10–14 dB under the voice, high-passed 120–150 Hz, 10–30 ms fades, no
music by default, no whooshes on cuts. Record every library used in LICENSES.md.
