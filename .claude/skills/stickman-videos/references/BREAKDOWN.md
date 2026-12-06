# Reverse-engineering the reference videos (owner's screen recordings, 2026-12-06)

Source material: two screen recordings the owner uploaded.
- **LEFT / MAIN** — one emotional story Short, ~88 s ("an old man calls his late wife's voicemail every Sunday at 6:00;
  the phone-store clerk saves her number…"). Measured frame by frame.
- **RIGHT / DESIGN IDEAS** — a scroll through one channel's feed (~7 min): clever-trick stories (railroad expansion gaps,
  a memory pawn shop, a spear vs a shield, storm oil against pirates, a fake steel observation tree in WWI, pirate
  cannonball types). Same genre, more saturated sets and more dramatic lighting.
We study HOW they work, then build our own version: our own characters, our own stories, our own sets.

## 1. Measured numbers (left video unless noted)
| What | Measured | Our target |
|---|---|---|
| Length | 88 s (right feed: 45–75 s per story, most 60–75) | 45–75 s, chosen per story |
| First spoken word | 0.12 s (right: 0.02 s) | ≤ 0.15 s |
| Speaking rate | 165 words/min (right: ~200) | 165–190 wpm |
| Shots | 59 shots in 88 s → **avg 1.5 s, median 1.2 s**, longest 4.7 s | new shot every 1.2–2 s; none > 4 s |
| Captions | ONE word at a time, white, thick dark outline, sentence case, ~70 % down the frame | same idea, our own font/outline (StickCaptions) |
| Voice vs bed | pauses sit 12–15 dB under speech (soft music + room/weather sound always on) | VO −14 LUFS; bed 14–20 dB under |
| Pauses | most gaps 0.25–0.5 s; one ~1 s breath before the second act | tighten to ≤ 0.4 s except chosen beats |

## 2. Story structure (the real engine)
**Left (emotional twist):**
1. HOOK (sentence 1): a strange, specific ritual + time + emotional stake — "At 6:00, this old man puts on a bow tie and
   calls his dead wife." (13 words: odd action, a number, a death, a question in the viewer's head: *why?*)
2. The ritual's detail (voicemail greeting, he keeps paying her phone bill) → a side character questions it ("Nobody uses
   this phone." "I do.")
3. Pressure (money runs out, he turns off the heat first — sacrifice shown, not told).
4. LOSS at ~35 % (number cut off, greeting erased; "he never thought to make a copy").
5. Second thread planted quietly (the clerk starts crossing off days on the wall) — viewers don't understand it yet.
6. TWIST at ~55 % ("Until one rainy Sunday, it rings." → his phone shows *MY WIFE is calling*).
7. **"You see,"** reveal at ~68 %: one TRUE real-world fact that makes the twist click (US phone numbers can be reassigned
   after a waiting period, so she counted the days and claimed it).
8. Emotional payoff in dialogue ("I can't bring back her voice. But what was she like?") → time-skip proof ("Three hours
   later, he's still talking.").
9. One-line takeaway that makes viewers act ("If there's a voice you can't lose, make a copy tonight.").
10. LOOP line that rhymes with line 1 ("…every Sunday at 6:00, her number does." → replay starts "At 6:00…").

**Right (clever-trick formula)** — every story the same skeleton:
baffling action in line 1 ("He poured cooking oil into the sea…") → a mocker/boss doubts him ("You're making soup?") →
he insists → stakes rise / everyone switches to the "smart" option → the moment of truth → **"You see,"** + a real
science/history fact (storm oil calms waves; steel expands in heat; a hollow steel tree hid an observer) → the trick works,
the mocker loses → **the video ends by restarting line 1** ("He poured cooking oil into the sea.") so the replay is seamless.
Other patterns seen: a villain who "couldn't be happier" right before karma; numbers everywhere (10,000 soldiers, 20
rounds, 45 days); short quoted dialogue; a twist that re-frames the first line.

## 3. Shot grammar
- Every phrase gets its own shot; the picture SHOWS the words (say "voicemail" → a phone screen reading VOICEMAIL GREETING).
- **Text props carry the plot for mute viewers:** phone screens (RINGING / CALL ENDED / NOT IN SERVICE / MY WIFE is
  calling), bills (HERS $40 · MINE $15 · PAID stamp), notices (SERVICE ENDED), a wall poster ("NUMBER LOCKED 45 DAYS" with
  a grid of days being crossed off), a price tag flipping LOCKED → FREE, a typed contact name growing letter by letter.
- **Inserts with stick hands** entering from the frame edge: stamping PAID, turning a thermostat dial down, typing,
  crossing off days, grabbing a phone. Big, simple, readable.
- **Recurring anchors:** the same kitchen, the same wall clock (the ritual time is always visible), the same phone stand →
  the viewer always knows where and when they are. Callbacks use a different angle.
- Framing mix: wide room (character small at the table) → medium (waist up) → close-up (big head fills the frame) →
  extreme insert (phone, bill, dial). High angle for loneliness, eye level for dialogue, close-up for reactions.
- **Camera never still:** slow push-ins and drifts on every shot (true 3D parallax: the clock slides against the window).
  A few faster moves on twists.
- Mood = light + weather: warm lamp-lit cosy kitchen for love/memory; violet-blue dusk + rain on the window for grief;
  snow outside for hardship; bright clean daylight in the phone store (the "outside world").
- Characters act mostly with the FACE (eyes, lids, brows, mouth), a tear, a head tilt; a few clear arm poses (wave,
  hand to ear with phone, hands spread). Mouths move only when a character's own quoted words play.

## 4. Look of the reference channels (to understand — NOT to copy)
- 2D flat characters: big round white head with a soft gradient, tiny black oval eyes, small mouth, thin black stick arms
  and legs, ball hands, a bean-shaped clothed torso, one distinctive hair/hat per character.
- Placed inside soft, stylised **3D-rendered** sets (rounded furniture, wood floors, wallpaper, wainscoting, plants,
  pendant lamps, global illumination, gentle depth of field, warm/cool colour contrast).
- The characters take the scene's light colour (bluish at night, warm under a lamp).
- Right channel: more saturated, painterly sets, dramatic rim light, motion blur, purple-faced anger with steam puffs.

## 5. How they are made (evidence → conclusion)
| Evidence (frame-by-frame) | What it means |
|---|---|
| Mouths switch between a few fixed shapes on syllables, 2–4 frames each | 2D lip-sync with a mouth chart (like Rhubarb / Adobe Character Animator / Moho), not AI video |
| Limbs move as rigid rotations; heads/eyes identical in every shot | a rigged 2D puppet reused across shots |
| Real parallax during push-ins (clock slides against the window, furniture keeps its shape) | true 3D sets rendered with a moving camera (Blender/Unity/Unreal or similar) |
| On-screen text is perfect and changes exactly with the words (days crossed off one by one, clock at 6:00 at the right beats) | deliberate keyframed props/compositing, not a generator |
| No morphing, flicker, extra fingers, drifting designs or garbled text over ~60 shots | not AI image-to-video (those artifacts would show) |
| Caption = one word, timed to the voice | auto-transcription with word timestamps (any caption tool) |
| Voice: smooth, consistent, fast | very likely an AI narrator (ElevenLabs-type) or a pro VO |

**Conclusion:** a human-directed pipeline — script (possibly AI-assisted) → AI or pro voice → reusable 3D sets → 2D
rigged puppets composited into the 3D shots (possibly as flat cards inside the 3D scene so they catch its light) → word
captions → music/SFX. A small studio with templates could make several per week.

**"Are these made with Fable?"** — No evidence of it. If "Fable" means *Fable's Showrunner* (an AI service that generates
whole animated episodes from prompts), these videos show none of the signs of fully generated animation (see the table).
If it means *Claude Fable* (an AI model), a model can't output video by itself: it can write scripts and code. That is
exactly how WE make ours — Claude writes the script, builds the Blender sets with Python and animates the characters with
Remotion code. So the honest answer: they were not "generated" by one AI button; they are a production pipeline, and we
can build an equivalent pipeline of our own.

## 6. Why it works (retention mechanics to keep)
- A question opens in line 1 and is only answered at the "You see," beat (~65–75 % in) → people stay to find out.
- Something new on screen every ~1.5 s, but always the thing being said (no random B-roll).
- Numbers and specifics make it feel true (6:00, $40, 45 days, three hours).
- A small villain or doubter gives the payoff a target; a kind twist gives the comments a feeling to share.
- The loop ending makes replays feel like one continuous story (replays push the algorithm).
- Mute-safe: captions + text props tell the whole story.
