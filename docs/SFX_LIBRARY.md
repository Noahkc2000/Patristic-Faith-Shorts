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

## 2. PRO library (private) — Sonniss GDC 2026 picks that fill FilmCow's gaps (set up 2026-12-05)
FilmCow lacks horses, crowds, bells, big fire, thunder, wind, rain, sea/storms, birds, sheep/goats, coins and period
ambiences. These come from the free **Sonniss #GameAudioGDC 2026 bundle** (5 zips, ~7.5 GB, https://gdc.sonniss.com),
curated to ~1–1.5 GB of fitting sounds and kept in the owner's **PRIVATE** repo `Noahkc2000/afa-sfx-private`.
```
bash tools/get_sfx_pro.sh          # → public/sfx_lib/pro/  (git-ignored)
grep -i "gallop" public/sfx_lib/pro/catalog.csv     # find sounds (columns: category,file,seconds,mb,pack,original)
```
- Cloud sessions: attach the private repo first (`add_repo` owner=Noahkc2000 repo=afa-sfx-private), then run the script.
- WHAT'S IN IT (2026-12-05): 52 hand-picked sounds, 181 MB, from the GDC 2026 bundle — which is only a SAMPLER (2–4 files
  from each of ~120 libraries, mostly modern). Folders (`library/<category>/`): bells 2 (near tower / far hills) · fire 3 ·
  storms 4 · thunder 1 · rain 2 · wind 2 · sea 3 (pebble beach, cliffs, lake rocks) · water 1 · crowds 8 (walla; feast) ·
  swords_armour 7 (sword, spear/staff, shield, whip) · books_paper 4 · cloth 3 · doors_locks 4 (old lock, leather chest,
  latch) · baskets 2 (wicker) · amb_nature 2 (meadow, forest night) · animals 1 (dogs) · human 3 (whistle, panting, weeping).
  Each is trimmed to ≤ 90 s, stereo 48 kHz 16-bit FLAC (loop for longer beds). Full list with notes: `FILES.md`.
- STILL MISSING: horses, chains, sheep/goats, birds (other than the meadow), coins, footsteps on stone, desert/church/cave
  ambiences. Next step if the owner wants them: an OLDER Sonniss bundle (GDC 2024 = 23.5 GB of full libraries; 2021–23,
  2020…) — same steps: owner downloads + extracts on the PC, a local Claude Code session runs curate.py (pick list) + push.
- Level tip (learned in the test): set each clip by its LOUDEST 50 ms, not its average (sharp sounds like a sword otherwise
  end up near the voice), and keep tails short so one effect doesn't ring into the next (qa_audio measures each effect
  until the next one starts).
- Picked by `tools/curate.py` in the private repo (keyword rules per category; drops anything modern / sci-fi / cartoon /
  "cinematic sound design"). To add a newer bundle: owner downloads + extracts it on the PC, then
  `python tools/curate.py "C:\SFX\Sonniss20XX" --copy --push` (a local Claude Code session can do this).
- Download note: sonniss.com, gdc.sonniss.com and downloads.sonniss.com are allowed in this project's cloud environment, but
  all three sit behind a Cloudflare human check, so the zips must be downloaded in the owner's own browser.
- Listening test / example of use: `tools/sfx_pro_test.py` (pro sounds under the sack1204 opening, full §10 rules, then
  `python3 tools/qa_audio.py out/sfx_pro_test.mp4 sfxpro`).

### ⚠️ Sonniss licence (v2.0, 27 Aug 2026) in plain words — full text in afa-sfx-private/LICENSE_SONNISS.md
- ✅ Free, forever, unlimited videos, monetised OK, no credit needed, edit freely.
- ✅ Share only within our own team on our projects (the owner's Claude accounts/sessions, via the private repo).
- ❌ NEVER commit these files to this public repo or give the sound files to anyone (modified or not). Finished videos are fine.
- ❌ Never sell the raw sounds or claim we recorded them. ❌ Never use them to train/improve AI or feed them to AI generators.

### Still missing after this (fallbacks)
Chant/choir (we use no music anyway). Otherwise: free itch.io packs with clear commercial licences (check each page), then
code-generated sounds (`tools/make_assets.py`) as a last resort.

## Music
Standard since 2026-12-05: one STORY SCORE per video (see CLAUDE.md §10): tools/make_score.py → tools/add_score.py → master →
`SCORE=1 tools/qa_audio.py`. Test beds and scores live in afa-sfx-private/music/ (README there). Comparison tool: tools/music_test.py.

## Rules (CLAUDE.md §10 still applies)
Sounds only for VISIBLE actions, ~8–12 per minute, 10–14 dB under the voice, high-passed 120–150 Hz, 10–30 ms fades, no
music by default, no whooshes on cuts. Record every library used in LICENSES.md.
