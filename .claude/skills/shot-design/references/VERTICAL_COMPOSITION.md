# VERTICAL COMPOSITION — framing for 9:16 Shorts (Mastery 6/7, 2026-12-18)

A 1080 × 1920 frame is a tall window. Most film grammar was invented for wide frames, so some rules flip. The evidence for
vertical video is still thin (mostly practitioner guides, see sources) — these rules come from those guides, from eye-tracking
research on moving pictures, and from our own measured videos.

## The map of the frame
REPLACED 2026-12-24 for two YouTube rows of this map (the top bar and the right 15 %): the app's real shapes and the
numbers to build to are on phone-screen/PHONE_CARD.md "1. WHERE". The bottom UI row (the bottom 22 %), the action band,
the caption band and the eye heights stand.
```
 y 0 –  8 %  top bar (YouTube title/search) ............ nothing important
 y 8 – 20 %  headroom / sky / the giant's head breaking out the top
 y 20 – 58 % THE ACTION BAND: faces, hands, the focal object (eyes ≈ 30–38 % in a close-up)
 y 58 – 62 % breathing room
 y 62 – 72 % CAPTIONS (CAPTION_LOCK) — faces never here
 y 72 – 78 % lower action allowed (feet, a hand on a table)
 y 78 –100 % YouTube UI (description, buttons) — nothing that must be read
 right 15 %  like/comment/share buttons — keep faces and text left of x ≈ 920
```

## Rules
1. **Depth is the free axis.** Width is only 1080 px, so stage people BEHIND each other (foreground shoulder, subject, far
   figure), not side by side. Moves along the depth axis (push, dolly, crane over) read better than lateral trucks; a truck
   needs a foreground piece within 0.5–2 m to make parallax.
2. **Two people = one in front of the other**, or an OTS, or a profile face-off split top/bottom. A side-by-side medium two-shot
   makes both faces tiny. When they must be side by side, go wider and connect them with a hand on a shoulder or a shared look.
3. **Faces high, room below.** A close-up puts the eyes at 30–38 % of the height; the space below the chin carries the hands,
   a held object or the caption — never empty dead weight and never a face in the caption band.
4. **Vertical lines are your friends**: columns, cypresses, a standing spear, a falling stone, a giant's body, a figure on a
   staircase. Tall subjects fill a tall frame — the giant is the perfect vertical subject; cut his head with the frame top.
5. **Off-centre on purpose.** Viewers' eyes go to the centre after every cut (Tseng et al. 2009); a subject on the left or right
   third gives the eye a short, easy path and leaves lead room in the direction of the look. Keep consecutive subjects within
   0.20 frame widths across a cut unless the jump is the point (`qa_eyetrace.py`).
6. **One focal point per frame.** Eyes cluster on the same place at the same time (Loschky et al. 2015), mostly on motion, then
   faces, then contrast and saturated colour (Mital et al. 2011). Give each shot ONE brightest/most saturated/moving thing in
   the action band; mute the rest (viral-polish hierarchy).
7. **Our cartoon heads are big.** The storybook rig's head is ~3× a real head's share of the body, so the real-world shot-size
   table frames our people too tight. Use `RIG_H` (Rigs.ts): CU 1.4 · MCU 2.0 · MS 2.6 · FS 2.9 m of picture height. OTS needs
   `otsShot(…, {back: 1.45, out: 1.0})` so the near head takes ≤ 30 % of the width.
   (REPLACED 2026-12-20, only the 1.45: the camera stands 3 m or more back with a long lens, see `docs/research/ULTRA_2026-12/23b_CAMERA_R2_BUILD.md` section 5, rule 2.)
8. **Inserts fill the frame.** A held object at ~0.4 m picture height, squared to camera if it has writing, the hand in shot.
9. **Captions are part of the composition.** Plan what sits behind them (calm ground, a robe, sky) — never a face, never the
   key object.
10. **Frame 0 is the thumbnail.** One bright subject, eyes open, the hook's figure, words on screen by 0.5 s (RETENTION MAX).

## Checks
`python tools/qa_shots.py draft.mp4` (CAPFACE, REPEAT, long shots) · `python tools/qa_ui_zone.py draft.mp4` · `python
tools/qa_eyetrace.py draft.mp4 --plan docs/<video>/shots.json --sheet out/<video>_eyetrace.png` · `npx tsx
tools/qa_continuity.ts docs/<video>/shots.json` (CAPFACE / HEADROOM / ROW / FRONTAL).

## Sources
StudioBinder "Vertical video" guide (https://www.studiobinder.com/blog/vertical-video/) · IAFOR EuroMedia 2019 paper on
vertical framing (https://papers.iafor.org/wp-content/uploads/papers/euromedia2019/EuroMedia2019_52556.pdf) · Tseng, Carmi,
Cameron, Munoz & Itti 2009, Journal of Vision 9(7):4 · Loschky, Larson, Magliano & Smith 2015, PLoS ONE e0142474 · Mital,
Smith, Hill & Henderson 2011, Cognitive Computation 3:5–24. (Vertical-specific evidence is weak: practitioner advice, not
experiments. The eye-tracking findings are strong and apply to any frame.)
