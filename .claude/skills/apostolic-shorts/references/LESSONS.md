
## Banner v3 + profile picture v2 (owner 2026-12-15: "enhance my banner to the current look of my characters … realistic, accurate, clean … men writing realistically … diverse … sharp lettering")
- Comps `BannerLampstand3` (src/brand/Banner3.tsx) and `ProfileLamp2` (src/brand/ProfilePic.tsx). Old ones kept.
- Characters in the CURRENT look: `CharacterRig` + `hairReal` + `withCleanBeard` + `roundShoulders` + `turnMode="threeQuarter"` + `formLight`, style context with `eyeTurn: 'physical'`.
- Four clearly different men (young Syrian reader, middle-aged Egyptian copyist, elderly Greek teacher, young Cappadocian student): different age, skin, hair, beard, clothes, face shape. No named saints.
- Writers from the front: layer body → table → arms; hands `l [-86,-258] r [66,-262]` with `elbowsAtSides`, left hand relaxed on the sheet, right `pinch` + `ReedPenHeld s 2.2` (never a quill); `eyesClosed 0.38` reads as eyes on the page. Hands at −236 dropped over the table's front edge.
- Accurate library: wooden armaria with scrolls stored END-ON in pigeonholes (some with title tags), codices lying FLAT — no modern spine-out bookshelves.
- Sharp wordmark: no screen-blend glow over the letters; dark depth copy 5 px down + thin outline + high-contrast gold + hairline top highlight.
- A smiling, rosy-cheeked young face read as a child: adults get `blush ≤ 0.2`, `smile ~0.25`, a light beard.
- v3.1 (owner: "the guy that is darker looks a bit weird", "bookshelves seen", "realistic books", "lively room"): `beard: 'long'/'medium'` on a front-facing seated man draws side strips from the temples to the shoulders (reads as a hood) — use `short`/`trimmed`/`pointed`; keep heads the same scale across a row (0.72); writers' hands l [-80,-268] r [60,-264] (closer together and they cross); lower shelves of the armaria hold flat-stacked codices (reads as "bookshelves", still accurate), bracket lamps on the pilasters make the room lively; table books = tooled leather boards, page-block thickness, curved pages, clasp straps (`OpenCodex3`, `Codex`, `BookPile`); keep every table prop below the tagline.
- Router: never test `.claude/hooks/skill_router.py` with the real chat's session id — a test message changes that chat's remembered channel.
- [2026-12-15] Banner v4 (owner: "on mobile I can't see the characters"): the YouTube PHONE app shows only the centre strip
  x 507–2053 / y 508–931 of a 2560×1440 banner. Put the faces that matter INSIDE that strip (the two writers at x 648 / 1914,
  heads y ≈ 520–760), shrink the wordmark to fit between them (124 px, tagline 29 px, no side rules), and keep extra figures
  just outside it (desktop/TV still shows them). Check every banner as a 390-px-wide phone crop. Comp `BannerLampstand4`
  (`<ChannelBanner3 mobile>`); v3.1 (`BannerLampstand3`) renders unchanged.

## Christmas v1 → v3 (owner 2026-12-16: audio glitches, English documents, a better sun god, arms/faces/physics, engagement)
- AUDIO: every glitch came from our edit, not the take — see `.claude/skills/viral-polish/references/VOICE_EDITING.md`
  (cut only inside measured silence, keep ≥ 0.5 s after the hook line, re-voice a rushed line, two-pass linear loudnorm,
  re-time words from the edited audio, never cut a shot in the middle of a word: CUT2 = first word of line 2 − 0.35 s).
- DOCUMENTS ON SCREEN ARE IN ENGLISH: a calendar, a Father's page, a codex entry is shown as plain English the viewer can read
  along (Montserrat), with the original Latin/Greek small and italic underneath as proof (`Codex lines=[[english, latin]]`,
  `TertPage`). The spoken words light up as they are said. A date in an old format gets its modern meaning beside it
  ("THE 8TH DAY BEFORE THE KALENDS OF APRIL" → "= 25 MARCH").
- NOTHING MOVES WITHOUT A HAND: a pen writing by itself and a gift box dropping in from nowhere were both cut. A finished
  page lights up instead; the box is CARRIED in by arms from the top of frame, set down on the word, released, and the arms
  withdraw. A writer's pen moves left → right along each line with small letter strokes, lifts for the return, and the ink
  line grows exactly at the nib.
- PAGAN STATUES are drawn from their real iconography (object card): Sol Invictus = beardless youth, curls, a radiate crown
  rising from a band, right hand raised palm-out, globe in the left, short belted chiton, chlamys pinned at the right
  shoulder, contrapposto legs ≈ half the figure's height, moulded base "SOLI INVICTO"; polished bronze with a hot rim and a
  little patina. Check leg length: short legs make a statue look like a toy.
- THE FIRST FACE: a character stating the hook claim never wears a blank open-mouthed face on narration. Dan's claim gets a
  confident, knowing `smug` (0.55 → 0.75), the mouth closed (`withCleanBeard`), so the viewer reads "he's sure" on frame 0.
- EVERY GRIP HOLDS SOMETHING: Leo's gripping hands got the gift he is opening; Maya's mug is in her hand; no empty fists.
- KEEP THE ACTION ABOVE THE CAPTIONS: writing hands, a held object, a placed box sit at y < 58 %; when the camera clamp
  stops the frame from going lower, lift the whole set inside the Cam (`translate(0 −200)`) and fill the opened floor.
- A LABEL NEVER REPEATS THE CAPTION WORD (TERTULLIAN caption + "TERTULLIAN · CARTHAGE" stamp → "CARTHAGE · NORTH AFRICA").

## Christmas v3 → v4 (owner 2026-12-16: "how clear was the story?" → "add the lines and make it 10/10")
- THE STRANGEST STEP NEEDS ITS WHY, SAID AND PICTURED. "He was conceived on the day He died" made viewers ask "why would anyone
  believe that?". Fix: one line of the reason ("Many believed the righteous die on the day their life began.") + an EXAMPLE
  picture (Moses on Nebo — Jewish tradition: born and died 7 Adar) labelled "AN OLD JEWISH TRADITION · MOSES · DIED ON HIS
  BIRTHDAY", then "So His life began on that same day" over Mary (CONCEIVED · 25 MARCH) | the cross (DIED · 25 MARCH).
- ADDING A LINE WITHOUT BREAKING 55 s: re-voice the neighbouring sentence TOGETHER with the new one (one ElevenLabs clip,
  same voice/settings, previous_text/next_text) and splice it with `voice_edit_clean.py --replace` (later spans first, so raw
  times stay valid). A conclusion the narration already implies ("so nobody can show the sun feast came first" right before
  "But Christians had been counting long before that") goes on screen or is left to the next line, not into the voice.
- Labels never sit on a head: when a shot carries 2–3 stacked labels, lower the subject with the camera (cam y −150…−200).
- Annunciation / "let it be": Mary's hand on her heart, the other relaxed — never both hands crossed in an X at the chest.
