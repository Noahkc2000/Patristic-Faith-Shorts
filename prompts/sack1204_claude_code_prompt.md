# Claude Code prompt — "The Day Crusaders Sacked Constantinople" (1204) — Short `sack1204`

First run `git pull` so you have the latest files. Then load the `apostolic-shorts` skill and read CLAUDE.md, the skill's
SKILL.md and LESSONS.md. Follow ANIMATION STANDARDS v2 and every rule in the Corrections log. I am a beginner: explain each
step in plain, simple sentences.

## What this video is
A ~60 s YouTube Short (1080×1920, 30 fps) about the sack of Constantinople by the Fourth Crusade in April 1204, and the
reconciliation 800 years later (Pope John Paul II's regret in 2001, Patriarch Bartholomew's acceptance in 2004).
Tone: gripping in the first half, sober in the middle, warm and hopeful at the end. Fair to both Churches: the point is
that a terrible wound was finally addressed, NOT Catholic-bashing.

## Files
- Narration (real spellings — use THIS for captions and lip-sync text): `voiceover/scripts/sack1204.txt`
- What I typed into ElevenLabs (years as words, respellings, pauses made with "..." — no break tags): `voiceover/scripts/sack1204_elevenlabs.txt`
- The voice MP3: I'm attaching it. Save it as `public/sack1204/voice.mp3` (add it with `git add -f`).

## Steps (stop where it says WAIT)
1. **Check the voice.** Run `tools/stt.py` → `src/data/sack1204_words.json`. Compare the transcript with the script word by word.
   The respellings will transcribe oddly ("Zah-ruh" = Zara, "Hah-yuh So-fee-uh" = Hagia Sophia, "twelve oh four" = 1204,
   "two thousand one/four" = 2001/2004): map them back to the real spellings in the word file. Run the voice-glitch check
   (letters per second per sentence vs the whole VO) and report the total length. Target 45–62 s. If it is over 62 s,
   tell me and suggest cutting the Zara line — don't cut anything yourself.
2. **Lip-sync data:** `tools/lipsync.sh` → `src/data/sack1204_mouth.json` (only for on-screen speakers: John Paul II on his
   line, Bartholomew on his quote; the narrator is off screen).
3. **Shot list:** write `shotlist.yaml` for this video (format in CLAUDE.md §1) using the beats below. Show it to me in plain
   words. **WAIT** for my OK.
4. **Samples first:** full-size stills of every scene + one short sample clip of the hook (0–6 s), finished with
   `tools/finish_video.sh`. **WAIT** for my OK.
5. **Full render** `out/sack1204_v1.mp4`, master to −14 LUFS / TP ≤ −1 dBTP, run every QA check in CLAUDE.md §12, make a
   2 fps contact sheet, fix problems, then send me the final.
6. **YouTube text** (title, description with sources, hashtags, pinned comment) — drafts are below; polish them.

## How to build it
Use the same production approach as the latest One Letter (Nicaea) build — check `git log` and `src/iota/` — and reuse its
systems (camera `Shot`, captions, diagrams, mixing/mastering tools). Note the 3D hold in CLAUDE.md: if a scene would need a
full 3D church interior and the lookdev benchmark is still not approved, ask me first or draw Hagia Sophia in 2D.
Water and ships must use the realistic nature engine (`engine/demos/alexandria_harbor.py` is the model) — never flat waves.

## Beat-by-beat (key each beat to its words with `tl.at("…")`)
| # | Words | Picture | Framing / angle / move |
|---|---|---|---|
| 1 HOOK | "In 1204 … wearing crosses" | Frame 1 = thumbnail: a red cross on a crusader shield, fire-lit smoke drifting past. On "wearing crosses" pull back: rows of crosses on shields/surcoats in front of Constantinople's walls burning at night. | ECU → WS, low angle, easeOutExpo pull, light shake on the reveal |
| 2 | "Crusaders, sworn to free Jerusalem" | Knights kneeling with crosses sewn on their shoulders; a far, pale vision of Jerusalem's walls. | MS, eye level, slow push |
| 3 | "owed Venice a fortune … pay me in plunder" | Venice: candle-lit table, a contract and coin stacks. The blind old doge (milky eyes, white beard, doge's cap) slides the contract forward with one hand. Punch-in on "plunder". | Insert of hands → MCU doge, high-to-eye angle |
| 4 | "First, Zara, a Catholic city … did it anyway" | Venetian fleet off Zara's walls; insert of a papal letter with a red seal being crumpled/ignored on "did it anyway". | WS fleet → insert, hard cut on the beat |
| 5 | "Then… Constantinople." | Hold: the skyline at dusk — Theodosian sea walls, the Golden Horn, Hagia Sophia's great dome. Ships with flying bridges approach the sea walls. A horn sounds after the word. | EWS, slow rise, near-silence (ambience only) |
| 6 | "For three days … stripped it bare" | Fire-red sky; carts of silver crossing a square; the four gilded bronze horses being lowered from the Hippodrome. | dutch 6–8°, WS → MS |
| 7 | "In Hagia Sophia … smashed the altar for loot" | Inside Hagia Sophia: gold mosaics, ring of windows under the dome. The jewelled altar toppling and breaking — shown as an object, no people hurt. | low angle on the dome → CU altar, impact shake + smash cut |
| 8 | "led mules into the sanctuary" | Hooves slipping on polished marble, a mule loaded with silver vessels; shadows of soldiers on the walls. | ECU hooves, eye level |
| 9 | "a prostitute sat on the patriarch's throne, singing" | The patriarch's throne in the apse, torch-lit; only a SHADOW of a woman on the throne and a dropped tambourine. Nothing sexual or degrading — keep it symbolic. | MS throne, high angle (smallness of the desecration) |
| 10 | "Even the pope who called the crusade was furious" | Rome: Innocent III (white vestments, simple c.1200 papal cap — no later triple tiara) writing hard with a quill; the nib splits on "furious". | MCU, eye level |
| 11 | (beat between) | Smash to black 4–6 frames with a fading ember and a curl of smoke (never pure black), then a cold grey-blue shot of the broken altar stones gathering dust — time passing. | insert, slow drift |
| 12 | "In 2001, Pope John Paul II … deep regret" | Athens, daytime, modern: elderly, stooped John Paul II in a white cassock and zucchetto at a lectern, speaking; Orthodox bishops listening. Respectful, not a caricature. His mouth moves only on this line. | OTS from the bishops → MCU |
| 13 | "And in 2004, eight hundred years to the day" | A calendar/inscription "1204 → 2004" carved in stone, or the date on an icon frame; candles lighting one by one. | insert, punch-in on "to the day" |
| 14 | "the Patriarch … stronger than hatred" | Patriarch Bartholomew (white beard, black riassa, black kalimavkion with veil, panagia) in a Byzantine church, speaking the quote — mouth moves only on the quote. Warm gold light grows. | low angle (authority), slow push |
| 15 END / LOOP | "Even the hatred of 1204." | Hagia Sophia's dome at dawn in gold light; match-cut-ready back to the red cross from frame 1 so the loop is seamless. Hold 1–1.5 s with ambience. | EWS, gentle rise |

**Colour script:** cold dusk blue-grey (threat, 1–5) → fire red / near-black (the sack, 6–9) → grey stillness (10–11, silence)
→ daylight neutral (12) → growing warm gold and dawn (13–15).

## Accuracy notes (check these in every frame)
- **Hagia Sophia in 1204 has NO minarets** (they were added after 1453). Dome with its ring of windows, buttresses, gold mosaics.
- Crusaders c.1204: chain-mail hauberks, surcoats with crosses, flat-topped great helms or nasal helmets, kite/heater shields.
- Venetian galleys and round transports; the final assault used ships' flying bridges against the Golden Horn sea walls.
- The bronze horses are the ones now at St Mark's, Venice.
- Innocent III: no triple tiara (later). Enrico Dandolo: old and blind — don't show his age as a number.
- Modern people (John Paul II, Bartholomew): respectful, recognisable by dress, never caricatured.
- No graphic violence, no blood, no degrading imagery; the sack is shown through objects, fire, shadows and silhouettes.
- Only a three-bar cross on Orthodox churches; no halos on anyone.

## Captions
Jonah v5 bold style (CLAUDE.md caption rule): white ALL-CAPS Montserrat ExtraBold, black outline, spoken word yellow #FFD93B,
max 3 words, hard swap + 3-frame pop, safe zone, never on faces. Use REAL spellings (ZARA, HAGIA SOPHIA, 1204, 2001, 2004).
Emphasis words (3): **CROSSES · PLUNDER · STRONGER THAN HATRED** (keep "stronger than hatred" together as one phrase).

## Audio
No music. Ambience per space: night wind + distant crowd (hook), harbour water and creaking timber (Venice/Zara), fire
crackle and far shouts (the sack), big stone-church reverb (Hagia Sophia), modern hall room tone (Athens), quiet church
with soft bell (2004). Effects only for visible actions: shield clank, coins, seal crumple, horn, falling altar, hooves on
marble, quill scratch, candle lighting. Levels per CLAUDE.md §10. Fade out ~1.5 s before the last frame.

## Thumbnail (signature format, `MoralThumb` template)
Dark background, one warm firelight on a crusader's helmeted face (eyes visible) with the red cross on his chest.
Text: "LOOTED BY" (white) + "**CRUSADERS?**" (huge, yellow #FFD93B). Small gold three-bar cross top-left. No arrows/circles.

## YouTube drafts
- **Title options:** "The Day Crusaders Sacked a Christian City" · "Why Did Crusaders Loot Constantinople?" · "It Took 800 Years to Say Sorry"
- **Description:** In April 1204, the Fourth Crusade — sworn to free Jerusalem — turned on Constantinople, the greatest Christian
  city on earth. 800 years later, a pope expressed regret, and the Patriarch of Constantinople answered with reconciliation.
  Sources (below). #Orthodox #ChurchHistory #Crusades #Constantinople #HagiaSophia
- **Pinned comment:** the sources list below, plus: "The Fourth Crusade was called to recover Jerusalem; debt to Venice
  diverted it first to Zara, then to Constantinople."

## Sources (put these in the description/pinned comment)
- Niketas Choniates, eyewitness account of the sack (Fordham Medieval Sourcebook): https://sourcebooks.web.fordham.edu/source/choniates1.asp
- Innocent III, reprimand of his legate, 1204 (Fordham): https://sourcebooks.web.fordham.edu/Halsall/source/1204innocent.asp
- John Paul II to Archbishop Christodoulos, Athens, 4 May 2001: https://www.vatican.va/content/john-paul-ii/en/speeches/2001/may/documents/hf_jp-ii_spe_20010504_archbishop-athens.html
- John Paul II to Patriarch Bartholomew I, 29 June 2004: https://www.vatican.va/content/john-paul-ii/en/speeches/2004/june/documents/hf_jp-ii_spe_20040629_bartholomew-i.html
- Patriarch Bartholomew accepts the apology on the 800th anniversary (AP, April 2004): https://wwrn.org/articles/7316
- Britannica, The Fourth Crusade: https://www.britannica.com/event/Crusades/The-Fourth-Crusade-and-the-Latin-empire-of-Constantinople
- Britannica, Siege of Zara: https://www.britannica.com/event/Siege-of-Zara
