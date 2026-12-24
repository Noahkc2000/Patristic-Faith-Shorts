> **The old Style Bible.** Verbatim from CLAUDE.md lines 1180 to 1337 as of 2026-12-24.
> MOSTLY SUPERSEDED, also its "UNRESOLVED" list (all settled since). Still good: section 2 (reverence) and the Church Fathers list in section 3 (without the halos).
<!-- verbatim text starts on the next line -->
# Patristic Faith Animated — Style Bible

This file describes how every animation for the channel should look and move. Follow it by default unless I say otherwise in a request. When I correct you on something, add the fix as a new rule in the "Corrections log" at the bottom so it never happens again.

The channel covers Bible stories, lives of the Church Fathers, arguments for God, and Orthodox perspectives. The tone is reverent, warm, and contemplative: a storyteller by lamplight, not a cartoon.

> **UNRESOLVED — where this Style Bible differs from the earlier rules above.** Ask the owner which one wins before applying either:
> - Character proportions: earlier rules = big round cartoon heads (head scaled 1.3×); Style Bible = about 7 heads tall, realistic.
> - ~~Captions~~ RESOLVED 2026-11-29: the owner chose captions like the reference screenshots — hand-lettered phrase captions (see "Captions" below).
> - Audio: earlier (owner request for Episode 1) = voice only, no sound effects; Style Bible = soft sacred/ambient music kept below the voice.
> - Look and lighting: earlier (owner request for Episode 1) = sunny afternoon, light clouds; Style Bible = dark candlelit palette with one warm light and a vignette.
> - Expression changes: earlier = ease in over about 0.9 s; Style Bible = about 0.3–0.5 s.
> - Folders: earlier = `src/characters`, `src/props`, `src/scenes`; Style Bible = `characters/`, `backgrounds/`, `props/`, `audio/`, `scenes/`, `renders/`.
> - ~~Workflow~~ RESOLVED 2026-12-01: the owner wants SAMPLES BEFORE every full video (see Corrections log).

## 1. Overall look

* Style: soft 2D illustration with gentle shading, inspired by Byzantine icons but warmer and more alive. Not flat corporate vector art, and not anime.
* Mood: quiet, candlelit, timeless. Calm is the default.
* Palette (use these unless a scene needs something else):
   * Deep brown / near-black backgrounds: `#1E140C`, `#2B1D12`
   * Lamplight amber: `#E8A54B`, `#F2C46D`
   * Icon gold (halos, highlights, borders): `#C9A227`, `#E0BE4A`
   * Robe colors: deep red `#7A1F1F`, deep blue `#1F3A5F`, black `#141414`, cream `#E9DFC8`
   * Skin: warm olive and tan tones (Mediterranean and Middle Eastern people), never gray or pale pink
* Lighting: one warm main light (a lamp, candle, or window). Keep the light coming from the same direction for the whole scene, and put shadows on the opposite side.
* Add a soft vignette (darker edges) to most scenes.

## 2. Reverence rules (always follow)

* Christ, the Theotokos (the Virgin Mary), and the saints are never shown in a silly, slapstick, or mocking way. No exaggerated cartoon reactions on holy figures.
* ~~Christ's halo has a cross drawn inside it. Saints' halos are plain gold circles.~~ SUPERSEDED 2026-11-29: NO halos on anyone (owner request). Ordinary people have no halo either.
* Do not depict God the Father as an old man. In Orthodox tradition, show His presence with light from above, a hand from a cloud, or rays.
* The Holy Spirit can be shown as a dove or as tongues of flame, as in Scripture.
* Demons and evil are shown through shadow, darkness, or shapes, never as gory or frightening imagery.

## 3. Characters

General

* Proportions: about 7 heads tall (realistic, not chibi). Children are about 5 heads tall.
* Hands: 5 fingers, drawn simply. Keep hands relaxed. Never use claw shapes.
* Clothing fits the period: 1st–5th century Roman, Byzantine, or Middle Eastern dress. Tunics, robes, cloaks, sandals. No buttons, zippers, or modern fabrics.
* Once a character is designed, they look the same in every scene and episode: same face shape, beard, robe color, and halo. Keep each design in `characters/` and reuse it. Do not redraw a character from scratch.

Recurring figures (follow traditional icon features)

* Jesus Christ: dark hair to the shoulders, beard, red or purple inner robe with a blue outer robe, no halo (owner request).
* The Theotokos: deep red or maroon veil over a blue dress, three small stars on the veil (forehead and shoulders).
* St. Basil the Great: tall and thin, long dark pointed beard, bishop's vestments.
* St. Gregory the Theologian: older, balding, full white bushy beard.
* St. John Chrysostom: high forehead, balding, short dark-to-gray beard, thin face.
* St. Athanasius: older, white beard, bishop's vestments.
* St. Nicholas: bald on top, short rounded white beard, kind face.
* Bishops: wear the omophorion (a white band with black crosses over the shoulders).
* Monks: black habit, hood up or down. The storyteller monk (from the channel banner) wears a black hood and sits by an oil lamp.
* Church Fathers (all built on the St. Gregory design: vestments (no halo), a beard that fits the saint; robe colours vary per saint — see `src/characters/cast.tsx` and the `FathersSheet` composition):
   * St. Gregory of Nyssa — grey beard, white phelonion, blue inner robe.
   * St. Cyril of Jerusalem — darker beard, white phelonion.
   * St. Basil the Great — tall and thin (draw narrower), long dark pointed beard, deep blue robe, cream phelonion.
   * St. Gregory the Theologian — older, balding, full white bushy beard, deep red robe, cream phelonion.
   * St. John Chrysostom — high forehead, balding, short dark-grey beard, black robe, blue phelonion.
   * St. Athanasius — older, white beard, blue robe, cream phelonion.
   * St. Nicholas — bald on top, short rounded white beard, deep red robe.
   * St. Anthony the Great (monk) — black habit and hood, long white beard, prayer rope.
   * St. Ephrem the Syrian (monk-deacon) — dark habit, thin grey beard, prayer rope.
* Add new characters here as I approve them: [name — description].

## 4. Faces and expressions

* Default expression: calm, peaceful, slight softness around the eyes. Not a big smile.
* Expression set (reuse these, don't invent new ones each time):
   * Peaceful: relaxed brows, mouth closed or slightly open.
   * Joyful: soft smile, cheeks raised a little, eyes slightly narrowed.
   * Grieving: inner brows raised, eyes down, mouth turned down slightly.
   * Stern / warning: brows lowered and level, mouth firm, no snarl.
   * Wonder / awe: brows raised, eyes wide, mouth slightly open, often looking upward.
   * Prayerful: eyes closed or looking down, face relaxed.
* Change expressions gradually over about 0.3–0.5 seconds. Never snap instantly from one to another.
* Blinking: every 3–5 seconds at random intervals. Each blink lasts about 0.15 seconds. Two characters never blink in sync.
* Eyes lead: when a character turns to look at something, the eyes move first, then the head follows a few frames later.
* Lip sync: the mouth moves only while that character is speaking. Use a small set of mouth shapes (closed, slightly open, open, O-shape, wide). Close the mouth fully during pauses.

## 5. Gestures and mannerisms

* Movement is slow and dignified. Holy figures never make rushed, jerky, or flailing moves.
* Idle motion: a character standing or sitting is never frozen. Add slow breathing (the chest and shoulders rise slightly on about a 3–4 second cycle) and very small sways.
* Common gestures:
   * Blessing: right hand raised, fingers forming the traditional blessing shape.
   * Teaching: one hand open, palm slightly up, moving gently with the speech.
   * Prayer: hands together at the chest, or arms raised slightly with palms up (orans).
   * Holding a book or scroll: held against the chest or open in front.
* Use basic animation principles: a small anticipation before a big move, ease-in and ease-out on all motion (no constant-speed movement), and robes and hair that keep moving a moment after the body stops (follow-through).
* Walking: slow and steady, with a subtle robe sway.

## 6. Backgrounds and settings

* Build backgrounds in layers (far, middle, near) and move them at slightly different speeds when the camera moves to create depth.
* Common settings:
   * Monastery cell: stone walls, a small arched window, a wooden desk, an oil lamp, a shelf of codices.
   * Church interior: arches, hanging lamps, icons on the walls, gold accents, incense haze.
   * Desert: warm sand, rocky hills, a pale sky, heat haze.
   * Ancient city (Rome, Constantinople, Alexandria, Jerusalem): stone columns, domes, tiled roofs, market stalls.
   * Galilee / Holy Land: hills, olive trees, fishing boats, the sea.
* No anachronisms: no glass bottles, modern lamps, clocks, paper sheets, eyeglasses, or printed books in early scenes.
* Add gentle ambient motion: flickering lamp flames, drifting dust in light beams, slow-moving clouds, incense smoke.

## 7. Objects and props

* Objects rest on surfaces with a soft contact shadow underneath. Nothing floats unless the story calls for it (a miracle, a vision).
* Keep sizes realistic compared to people: an oil lamp fits in a palm, a codex is about the size of a modern hardcover book, a scroll is about forearm length.
* Common props: clay oil lamps (small flame at the spout), codices (bound books with leather or wood covers), scrolls, wooden crosses, icons, censers with smoke, prayer ropes, bread and wine, fishing nets, shepherd's staffs.
* Lamp and candle flames always flicker slightly and cast warm light on nearby faces and surfaces.
* Light objects nearest the light source most brightly, matching the scene's main light direction.

## 8. Camera, scenes, and timing

* Camera moves are slow: gentle push-ins, slow pans, soft parallax. No fast whip pans or shaky cam.
* Transitions: crossfades or fades through black by default (about 0.5–1 second). No flashy wipes or spins.
* Hold each shot for at least 3 seconds unless the narration moves faster.
* Animation should follow the narration: when the voiceover names a person or object, show it at that moment.
* Leave a short beat (about 0.5 seconds) after important lines before cutting.

## 9. Formats

Shorts (current focus — AI voiceover)

* 1080×1920 (9:16), 30 fps.
* Hook in the first 2 seconds: a striking image or question on screen right away.
* Keep important visuals and text out of the bottom 20% and the right edge, where YouTube's buttons and captions cover the screen.
* Length: under 60 seconds unless I say otherwise.

Long-form (later — my own voice)

* 1920×1080 (16:9), 30 fps.
* Same style rules. Slower pacing is fine.

## 10. Text and captions

* Title and caption font: a clean, classic serif (such as Cinzel for titles and EB Garamond or Lora for captions). [Change once I pick fonts.]
* Caption color: cream (`#E9DFC8`) with a soft dark shadow for readability.
* Show Scripture references as small text (for example, "John 1:1").
* Keep on-screen text short: a few words at a time.

## 11. Audio

* Sync all animation to the voiceover file timing.
* Background music: soft, sacred, or ambient (chant-like or strings), kept well below the voice.
* Use only music and sound effects I have rights to use (royalty-free or licensed). Ask me if you're unsure of the source.

## 12. How to work with me

* Before building a full video, give me a short scene list (shot by shot, matching the script) for approval.
* Render one still frame of a new character or setting for my approval before animating it.
* Reuse existing characters, backgrounds, and props from the project folders before making new ones.
* Keep files organized: `characters/`, `backgrounds/`, `props/`, `audio/`, `scenes/`, `renders/`.
* When I correct something, fix it and add the rule to the Corrections log below.

