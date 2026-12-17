# Face acting — research notes and sources (2026-12-16)

Evidence levels: **[S]** peer-reviewed study · **[P]** professional animation practice (studio papers, named
animators) · **[C]** craft convention.

## 1. FACS — the building blocks
- The Facial Action Coding System splits the face into Action Units (AUs). Ones we use: AU1 inner brow raise,
  AU2 outer brow raise, AU4 brow lowerer, AU5 upper lid raise, AU6 cheek raise, AU7 lid tightener, AU9 nose
  wrinkle, AU10 upper lip raise, AU12 lip corner pull (smile), AU14 dimpler, AU15 lip corner depressor, AU17 chin
  raiser, AU18 pucker, AU20 lip stretch, AU22 funnel, AU24 lip press, AU25 lips part, AU26 jaw drop. [S]
  IEEE technav "Action units"; Tian, Kanade & Cohn, CMU-RI-TR-99-40 (AU15+17, 17+23+24 combinations):
  https://media-lab.ccny.cuny.edu/wordpress/Publications/cmu-ri-tr-99-40.pdf · PMC4157835.
- The **Duchenne smile** = AU6 + AU12 (cheeks lift, eyes crinkle); AU12 alone reads social/polite. Ekman 1990,
  1993 (ffri.hr PDFs); Krumhuber (UCL Discovery 10111350). → `warmJoy`, `radiantJoy` use cheek raise; `forgiving`,
  `invitation` use less. [S]
- **Contempt** is the only basic emotion that is one-sided: unilateral AU14 (dimpler). → `contempt`, `smugPride`. [S]
- **Grief muscles** (Darwin): AU1 + AU4 together — inner brows up and knitted, the oblique "grief brow".
  Expression of the Emotions, gutenberg.org/files/1227. [S]
- AU15 and AU17 together = the held-back-tears chin (the "∩" mouth); arXiv 2603.18588 notes the AU15 vs 17
  detection conflict — in drawing, show the chin pebble. → `suppressedGrief`, `impressed`. [S]
- **Bittersweet** / mixed expressions: Gary Faigin, *The Artist's Complete Guide to Facial Expression* (smile +
  grief brows is the classic blend). [P]

## 2. Micro-expressions and timing
- Micro-expressions last ~1/25 to 1/5 s and appear in only ~2 % of expressions; they leak a hidden feeling.
  Porter & ten Brinke 2008 (Psychological Science); PMC3296074; Frontiers fpsyg 2018.02545. → `flash:` = 5 frames
  at 30 fps, rare. [S]
- **Eyebrow flash** ≈ 1/5–1/6 s (greeting/recognition); conversational brow raises median ≈ 640 ms.
  Wikipedia "Eyebrow flash"; PMC2238342; Nota 2021 (tidsskrift.dk). → `browFlash` 12 f. [S]
- **Smile dynamics**: longer onset/offset reads as more genuine, a very long apex as less genuine.
  Krumhuber & Kappas 2005, J. Nonverbal Behavior, doi 10.1007/s10919-004-0887-x. → joy presets ease in over
  8–16 f, not 3. [S]
- **Speed by emotion**: sadness is recognised best when slow; surprise, fear, anger and happiness tolerate fast
  onsets. Recio et al. 2013 (Göttingen); Sato & Yoshikawa 2004. → sorrow presets `slow`/`verySlow`, fear/anger
  `snap`/`quick`. [S]
- **Pupils** track arousal, not whether the feeling is good or bad. Bradley et al. 2008 (PMC3612940). → bigger
  pupils for awe AND fear, smaller in contempt/cold anger. [S]

## 3. Eyes, blinks, thinking
- Blinks cluster at the ends of thoughts and on attention shifts (endogenous blinks). Stern 1984 "The endogenous
  eyeblink"; blink rate rises with anxiety (PMC12694841, 2025). → blink antic. on a change of thought, more
  blinks in `anxiousWorry`, none in `terror`/locked focus. [S]
- People **look away to think** (gaze aversion lowers cognitive load). Glenberg 1998; Doherty-Sneddon & Phelps
  2006 (PubMed 16248336). → `thinkBeat`, `thinking`, `pondering` move the eyes off the partner. [S]
- Eyes lead the head; blink on fast head turns; eye darts are snaps with no in-betweens.
  Animation Mentor blink tutorial; Bloop Animation "blinking animation"; thinkinganimation.com/eyes;
  animatorisland.com. [P]
- Ed Hooks — thinking leads to emotion leads to action; the audience empathises with the thought, not the
  pose (GDC 2004; AWN; ArtStation magazine). [P]

## 4. Studio practice (stylised faces)
- Pixar *Inside Out 2* rig paper: four independent lid corners, mouth corners kept inside the silhouette,
  graphics.pixar.com/library/InsideOut2Rig/paper.pdf. Victor Navone (Gnomon): brows have two muscle groups,
  lid–pupil relationship carries energy. Pixar pushes real AUs further, Docter works from the body up
  (APS Observer "Animated expressions"). [P]
- *Arcane* (Fortiche): expressions first pushed then toned down for credibility (SyncSketch blog, Wanneroy;
  80.lv face rigging; Fortiche/Bourlet). [P]
- *Klaus* (Sergio Pablos; Toon Boom, AWN, Cartoon Brew, 80.lv): volume and light on 2D faces; acting held, not
  mugged. [P]
- Avoid **twinning** (both sides identical): Animation Mentor, AnimSchool blog, CG Channel (Chatrasal Singh). [P]
- Studio Ghibli "ma" — the held pause where the feeling sinks in (Final Draft blog; Edinburgh journals). [C]
- BibleProject picks a visual style per video, minimal vector by default — faces readable over detailed (Stash
  Media, bibleproject.com). [C]

## 5. Readability at small size
- Different face regions carry different emotions (Smith et al. 2005, "Bubbles": happiness = mouth; fear/surprise
  = eyes; anger = brows + eyes). → on bearded men (mouth hidden) choose emotions that live in the eyes and brows,
  or show the lower face through the clean beard. [S]
- Humans still recognise expressions at ~20×30 px faces; machines degrade below ~36×48–48×64 (IBM Research;
  PMC3702732). → at phone size only big, distinct presets read. [S]
