---
name: channel-growth
description: Christian channel (Lampstand) — everything outside the drawing that makes the channel feel and grow like a top channel: sound signature, premium foley, music that leaves room for the voice, packaging and series. Load with viral-polish when mixing, and before every upload. WORK IN PROGRESS (2026-12-16): sound tools built; references and owner summary still to write.
---

# Channel growth (work in progress, 2026-12-16)

Builds on docs/GROWTH_PLAYBOOK.md (upload checklist, posts, comments, long-form, collabs, calendar, money — read that first;
not repeated here) and viral-polish (the foley engine). Christian channel only.

## Built (all OPT-IN; old videos render unchanged)
- `python3 tools/make_sting.py` → the LAMPSTAND SIGNATURE (3 candidate sets in public/sfx/signature/, git-ignored):
  `sting-loop.mp3` (match strike + flame catching, under the LoopWhip), `sig-verse.mp3` ("the Lampstand tone", two warm notes a
  fifth apart in the phone-speaker band, ON every Scripture card), `sting-full.mp3` (trailer / long-form / Posts only, NEVER
  the start of a Short). `--root <note>` matches the score's key; `--install N` makes set N live. Owner picks by ear.
- `python3 tools/prep_sfx_variants.py` → whoosh/whip/pop/cloth ×4 + chime ×2 from different FilmCow recordings.
- `src/engine/SoundKit.tsx` `<SoundKit>` = drop-in for `<SoundEngine>`: round-robin variants (never the same file twice
  running, ±1.5 dB), `verses` + `loopSting` signature cues, Christian guard (drops thuds / sub hits, max 1 riser), foley
  budget warnings (> 30 one-shots/min, > 8 pops/min, 3 sounds inside 4 frames). Test: `npx tsx tools/test_soundkit.ts`.
- Fixed: tools/make_score.py had its Content-Type header commented out.

## Research findings to apply (sources in the hand-over note; to be moved into references/)
- Intros/logos at the start cost the swipe decision → the brand sound lives in the loop seam and on Scripture cards.
- Sonic logos: simple melodies are recalled best; keep the SAME timbre every time; a sound tied to the name helps attribution.
- Phone speakers: ~500 Hz–4 kHz dominates, 1–4 kHz = speech intelligibility, little below ~200 Hz, mostly mono → keep
  signature sounds and effects in that band; don't rely on stereo panning for separation.
- Repetition of one identical sample = cheap; variants + small level/pitch changes fix it.
- Silence before a hit makes it land; films never go fully silent (room tone) — matches the Silence Rule.
- Under dialogue, pro mixes pull the MELODY out (stems / voice-band pocket) rather than pumping the whole music level.
- ElevenLabs Music composition plans (music_v2_5, ≤ 30 chunks of 3–120 s, positive/negative styles per chunk) let a score
  follow the script's acts; stem separation: POST /v1/music/stem-separation (zip of stems).
- YouTube 2026: Shorts series (seasons/episodes, custom thumbnails, sequential playback, rolled out Sep 23 2026); image posts
  recommended in the Shorts feed; CEO letter targets "AI slop" / low-quality repetitive content; titles matter for search.

## Still to build (next session)
references/ (GROWTH_RESEARCH.md with sources, PLAN_90_DAYS.md, SERIES_FORMATS.md, PACKAGING_CHECKLIST.md, SOUND_UPGRADE.md),
`tools/music_carve.py` (voice-band pocket ducking / stem mixer), `tools/make_score_plan.py` (composition-plan score),
`tools/make_srt.py`, `tools/qa_package.py`, and the owner summary docs/research/CHANNEL_GROWTH.md.
