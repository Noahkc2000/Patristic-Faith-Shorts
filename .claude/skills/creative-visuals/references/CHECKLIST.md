# Creative-visuals checklist

## A. Planning (in the script's shot table, before code)
- [ ] Every line has: point in 5 words · rung + device · the picture · the change and the word it lands on · labels (≤ 4
      words) · layer tag if needed · fallback literal picture.
- [ ] For each abstract word (sin, grace, eternal, first, later, kingdom, faith, death) a concrete picture or Scripture's
      own metaphor is planned (METAPHOR_BANK, or `python tools/picture_pick.py for "<the line>"`).
- [ ] 3–6 creative beats, ≥ 3 different device families, 1–2 "wow" devices, ≤ 2 kinetic lines, ≤ 1 stamp (BUDGET §1).
- [ ] Hook frame and payoff picture are the FAMILIAR images (device around them, not instead of them).
- [ ] Every metaphor's link is SAID in the line or is Scripture's own picture with the verse on screen.
- [ ] Every number has a unit picture + basis; every date/time span is drawn to scale; every place gets a "where".
- [ ] One running motif planned (2–3 appearances, a new angle each time, paying off near the end).
- [ ] Nothing creative touches a holy figure's body/face; God the Father never drawn; evil only as shadow.
- [ ] Debated readings get equal panels + DEBATED tag; tradition gets its tag; no stamp aimed at a group of Christians.
- [ ] Devices rotated against the last two videos (variation log).

## B. The one-second test (each creative beat)
- [ ] Name it on mute at phone size in ~1 s.  - [ ] Carries the line's point.  - [ ] Raises no unanswered question.
- [ ] Honest layer (no tradition/illustration mistaken for Scripture or a record).  - [ ] Reverent.
→ any "no" → go down a rung (VISUAL_STORYTELLING §2).

## C. The draft (after render: 1-fps sheet + full-size stills of each device)
- [ ] Every device lands ON its word (± 3 frames), never before.
- [ ] Labels readable (2026-12-24: the words kit wins, SKILL section 6b, 2026-12-20: label 30 px or more) (≥ 46 px cap height), off faces, in the action zone; REPLACED 2026-12-24 for the right side and the top (see phone-screen/PHONE_CARD.md "1. WHERE"): nothing in the bottom 22 % / right 15 %
      (`tools/qa_ui_zone.py`).
- [ ] Comparisons are ALIGNED (same framing/scale); before/after is the IDENTICAL frame.
- [ ] Zoom-throughs: no ghost/double image at any frame (`tools/qa_video.py` crossfade check passes).
- [ ] No device sits on screen past its point (≤ 1.2 s + 0.25 s per 3 words after its key word, then change).
- [ ] Word captions are OFF while KineticWords is up (no stacked text).
- [ ] The video still makes sense with the sound OFF (watch the 1-fps sheet only): could a stranger follow it?
- [ ] Stranger test on the creative beats: show 3 stills to "someone who hasn't seen it" (or describe them plainly in
      writing) — if any needs explaining, fix or replace it.
