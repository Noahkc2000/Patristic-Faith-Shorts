# THUMBNAILS + PACKAGING — the big-channel standard (owner, 2026-12-15, schenectady: "perfect. this is how i need you to make thumbnails")

Work as if Hard to Fathom is already a huge channel: every thumbnail, title and video should look finished and deliberate the
FIRST time, and each one better than the last. Never ship the first idea; make options, compare, pick, explain.

## The thumbnail recipe (model: projects/schenectady/make_thumb.py, final = schenectady_thumb_A "NOTHING / HIT IT.")
1. **Picture = the video's paradox in one clean frame**, taken from the shot's OWN render (renders/<shot>/<preset>/f_*.png),
   never from the final mp4 (captions/HUD baked in). Pick the frame where the subject is biggest and clearest (compare 3–4).
   The subject sits in the top ~65 %; the words sit on empty/dark space and never cover it.
2. **Words: 2–3 plain words, two lines, that ADD a question the picture raises** — never repeat what the picture shows
   (a ship split in half + "IT JUST SNAPPED" adds nothing), never a word the viewer must decode ("PARKED." — what does a
   parked ship mean?). Best pattern: the picture shows the result, the words remove the obvious cause → "wait, then what?"
   ("NOTHING / HIT IT."). Honest: the video must answer it.
3. **Look:** Montserrat ExtraBold caps (assets/fonts/Montserrat-VF.ttf, OFL), line 1 white, line 2 caption yellow #FFD93B,
   thick near-black outline + soft drop shadow, a dark bottom gradient for contrast, slight brightness/contrast/colour lift
   on night frames. 1080×1920.
4. **Always make 3–4 wording options** (`python projects/<v>/make_thumb.py "LINE 1" "LINE 2" A|B|C|D`), compare them side
   by side at full size AND at feed size (180 px wide), recommend one with a one-line reason each, keep the others.
5. **Title and thumbnail work as a pair:** the title states what happened in plain words ("This Brand-New Ship Split in Half
   at the Dock"), the thumbnail adds the mystery. Same no-jargon test for the title.

## Big-channel habits for the whole video
- Look at full-size frames of the hook, every reveal and the last frame BEFORE calling a draft done; fix real mistakes
  (e.g. an object vanishing in one frame) and say which flagged items are deliberate and why.
- Voice: no time-stretching ever (it makes the echo/phasey sound); speed only via the ElevenLabs speed slider. Clarity via
  `tools/voice_polish.sh` (EQ + 2:1 compression + de-ess, same length). Keep the unpolished original.
- Deliver a phone-sized copy (< 30 MB, `-crf 22`) alongside the full final so the owner can watch it anywhere.
- Upload pack every time: title (≤ 60 chars, plain words) + chosen thumbnail + 1–2 sentence description + sources line +
  `#Shorts #<topic> #<topic>` + pinned comment with full sources and one honest question.
