# THE FIRST 2 SECONDS — what to ADD and what to AVOID on every video (both channels)

Owner 2026-12-10: "stayed to watch" sat at 55–65 % on the last posts. Research + our own measurements:
`docs/research/FIRST_2_SECONDS_RESEARCH.md`. Measure: `python3 tools/qa_first2s.py final.mp4 --words <words.json> --hook "…"`.

**The one-line diagnosis:** the opener FAMILY changed every video but the number didn't (63.3 / 64.0 / 64.5), because every
video shared the same frame 0: no hook words on screen, a dark or washed frame, a calm centred character with a resting
(or closed-eyed) face, and the key word of line 1 arriving after ~1.5 s. The viewer decides in ~0.3–1 s, mostly from the
PICTURE + the WORDS ON SCREEN. So the fix is the execution of frames 0–60, on top of the families (which stay).

This file ADDS to the swipe-stop contract (SKILL.md §1) and HOOK_MASTER; where they overlap, the stricter rule wins.

**★ 2026-12-16 (Christian channel) — read `PLAYBOOK_0_7S.md` first.** Measured on our own videos, the picture rules on this
page did NOT separate the winner (Joseph 70.3 %) from the losers (Forgive 50 / 59.1 %): the losers were brighter and had the
headline. They stay as FLOORS (light: luma ≥ 55 / range ≥ 120; words on screen by 0.5 s — headline or captions; eye contact
optional, a visible event on the subject by ~1 s instead). The five MEANING rules of the playbook now come first. Where this
page and the playbook disagree for the Christian channel, the playbook wins. Other channels: unchanged.

---

## 1. Frame by frame (30 fps)

| Time | Frames | What must be true |
|---|---|---|
| **0.00 s** | **0** | **Frame 0 = the thumbnail** (§2 test). The HEADLINE is already on screen. A sound hits on this frame. The camera is already pushing IN. The subject is mid-action or mid-emotion, eyes open. |
| 0.03–0.20 s | 1–6 | **Motion onset + eye contact:** eyes snap/turn INTO the lens (or lock on the action), head moves with them; the first spoken word starts ≤ 0.2 s and its headline word lights up. |
| 0.20–1.0 s | 6–30 | The KEY word of the gap ("never", "no", "killed", the name, the number) is heard by **~1.0–1.2 s**. Nothing else competes for the eye (no second subject entering, no background flourish). |
| ~1.0 s | ~30 | **Second beat on the SAME subject:** a punch-in 8–12 %, a light flares, a prop lands, a head snaps — the picture PROVES what the line just said. |
| 1.0–2.0 s | 30–60 | Line 1 finishes (≤ 8 words, hard max 11). The headline is fully lit. The viewer can now state the question. |
| **2.0–2.8 s** | 60–84 | **Cut / whip to a new angle** that ESCALATES (line 2 widens the gap). The headline hands off to normal captions (62–72 % band). |

## 2. The frame-0 thumbnail test (all 11 must pass — check the still at full size AND at 180 px wide)
1. **One subject, close.** A face filling ≥ ~30 % of the frame width, or one object/hand-action filling ≥ 30–60 % of the frame
   (Google's "tight framing": subject ≥ 60 % of a 9:16 frame). Max 2 faces. No wides, no crowds, no establishing views.
2. **Eyes.** Open and either looking INTO the lens (direct gaze) or locked hard on the action/object we must look at. Never
   closed, never staring blankly past camera, never a back view.
3. **A readable emotion or action already happening** — the peak of the line, not the calm before it. Clear and GENUINE
   beats extreme: among top-performing thumbnails faces were the most common feature, but exaggerated expressions were
   rare (vidIQ 2026, ~5 %). That fits the reverence guard: earnest, readable, never cartoon shock. **Mouth closed or a
   small "o" at most, never wide open** (MrBeast closed the mouths in his thumbnails and watch time rose — research G4). (Holy figures: the
   reverence guard picks the emotion — awe, sorrow, holy zeal, compassion, earnest prayer with eyes open; strong pose already
   in motion; no cartoon shock, no tears.)
4. **Light and value:** mean brightness ≥ 75/255; the subject is the brightest, most contrasted thing (p95−p5 ≥ 150); a
   motivated key light on the face (lamp, fire, window, dawn, lightning); edges darker (focus vignette). Night = a strong lit
   face in a dark frame, never an evenly dark frame.
5. **Colour:** one vivid focal colour on the subject (red himation, gold fire, blue sky behind a lit face); background muted.
   Not all-brown, all-navy or all-grey; not washed-out pastel.
6. **Low complexity:** squint — you should see ONE shape and ONE word block. Busy halls, many props and patterned walls go
   soft or dark.
7. **The headline is readable** (§3) and does not cover the face/eyes or the key object.
8. **Something surprising** — one detail that breaks expectation (the sword mid-swing, the ear, the tree already withering,
   the sky already splitting, the stone already rolling). Ask: "would a stranger stop on this frame with the sound off?"
9. **Cinematic, not storybook-default:** a real camera angle chosen by meaning (low for power, high for smallness, Dutch for
   chaos, OTS for confrontation, ECU for emotion), not flat eye-level-frontal. A slight three-quarter turn reads as a moment
   caught; flat frontal and posed reads as a portrait (and, in our style, as a kids' Bible cartoon). **Centring is fine:**
   in eye-tracking of vertical video, a main subject kept near the centre held attention better than one that moved around
   (RealEye 2025, n = 40). Keep the subject near the middle (x 35–60 %). Get the variety from the ANGLE, the LIGHT and the
   EMOTION, not from pushing the face to an edge.
11. **Silhouette test:** fill the subject black. The pose must still read (a hand reaching, a head turned, a sword raised).
    Arms clamped to the body read as a blob.
10. **Different from the last 2 videos' frame 0** (framing, dominant colour, first sound) — swipe-stopper §3.

## 3. The HEADLINE (new standard layer, `src/engine/HookHeadline.tsx`)
- The WHOLE hook (line 1, or its 3–7-word core) is on screen from **frame 0** as one block of 2–3 lines, bold caps, thick
  outline, in the hook band (y ≈ 26–45 %, above the face or beside it, never across the eyes).
- **Karaoke-lit:** every word is visible from frame 0 (white); each turns caption-yellow as it is spoken (text = voice, the
  ABCD "supers match audio" rule). The key word is bigger.
- Normal word-by-word captions are OFF while the headline is up (one text system — two text blocks compete).
- Place it next to the face, not far from it. In eye-tracking of short ads, on-screen text was more often the FIRST thing
  people looked at than faces (Giuzio 2025, n = 20), so the eye should travel headline → face, a short hop.
- It holds until the 2.0–2.8 s cut, then hands off to the standing caption band (62–72 %).
- Wording: the headline may be a tighter version of line 1 if line 1 is long ("THE MAN WHO RAISED JESUS NEVER SPEAKS" → fine,
  7 words; "YOU'VE PROBABLY HEARD CONSTANTINE PICKED THE BOOKS OF THE BIBLE" → "CONSTANTINE PICKED THE BIBLE?"). Honest — it
  must say what the voice says.

## 4. The first words (script rules for line 1 — add to retention-script §4)
- **Front-load:** the word that creates the gap is heard by ~1.0–1.2 s. Start ON the stake, not on a lead-in:
  ✘ "You've probably heard Constantine picked…" → ✔ "Constantine picked your Bible. Or did he?"
  ✘ "The man who raised Jesus never speaks." (key at 1.8 s) → ✔ "Joseph never says a word. Not one." (key at ~0.5 s)
  ✘ "If Jesus is God, who's talking to Him…" (key at 2 s) → ✔ "A voice talks to Jesus from the sky. If He's God — who?"
- Honest tension words early (never, no, didn't, killed, wrong, dead, last) — sadness/loss words, not fear-bait.
- First word ≤ 0.2 s (trim the VO head); delivery lifts on the key word (ask for energy in the VO direction: "…" pauses
  never inside line 1).
- Never answer the hook in the first 8 s (swipe-stopper §6).

## 5. Sound in the first second
- A real, short sound ON frame 0 (impact, page slam, breath + hit, sword ring, thunder crack, crowd gasp) — never silence,
  never a fade-up. Voice ≤ 0.2 s.
- A short RISE (swell, wind, riser ≤ 0.8 s) into the key word holds attention better than a flat bed; the score starts under
  the voice already playing (no intro bars).
- Effects −14…−18 dB under the voice; the voice is the loudest thing.

## 6. AVOID in the first 2 seconds (each one seen in our own openings)
| ✘ Avoid | Seen in | Do instead |
|---|---|---|
| No words on frame 0; word-by-word fragments ("PROBABLY", "WHO RAISED") as the only text in second one | 6 of 7 videos | the Headline from frame 0 |
| Two text blocks at once (a hook card + a moving caption) | Canon | one text system during the hook |
| Eyes closed, sleeping, looking down, back view on frame 0 | Joseph | eyes open, turning INTO the lens by frame 3 |
| Calm/neutral resting face, standing still | Prayer, Moment, Canon | the peak emotion or action of line 1 already happening |
| Night-blue murk, frame-0 luma < 75, frame 0 darker than the rest | Prayer, War, Moment | a strong motivated key on a big face; dark only at the edges |
| Washed-out pale frame, low contrast | Trinity | push the subject's value and colour; darken edges |
| Small figure in a wide, crowd/group shot, establishing view, map, document | Prayer, War, Canon | one subject ≥ 30–60 % of the frame |
| Subject cut off by the frame edge (forehead/chin) in a way that hides the eyes/mouth | Joseph, Trinity | the eyes in the upper-middle third, the whole face readable |
| Eye-level, frontal, centred "portrait" composition | most | an angle by meaning, a 3/4 turn, rule-of-thirds |
| Pull-back / receding first camera move, static camera | – | push IN (looming) from frame 0 |
| Fade-in, black, title card, logo, greeting | – | start inside the moment (eye-tracking: ads whose first look landed on a logo were watched 1.1–1.6 s, the shortest — research G3) |
| Soft lead-in words; key word after 1.5 s | Canon, Joseph, Trinity | front-load (§4) |
| Silence or music fade-up on frame 0 | – | a hit on frame 0, voice by 0.2 s |
| The same frame-0 look as the last video (night + CU + blue) | Prayer→War→Moment | rotate framing/colour/sound skins |
| The key prop/its writing in the bottom 22 % (under the title) | Forgive v5 | prop + writing at y 20–72 %; `tools/qa_ui_zone.py` |
| A "1.0 s change" that is only a 4 % zoom | Forgive v5 | an ACTION that proves the line (prop lifted, eyes drop to it, push-in) |
| The first cut going WIDER / emptier than the hook | Forgive v5 | cut CLOSER or into the viewer's place (a real OTS with the shoulder in frame) |
| Frame 0 on a decaying punch (a pull-OUT) | Forgive v5 | push IN from frame 0 |

- **Leaving the hook's subject at the first cut** (watch rule, 2026-12-14). Forgive v10: frame 0 = Jesus on the cross,
  2 s later a stranger in a room who owes you money → −16 points between 4 and 6 s (Joseph, which stays on Joseph: −9).
  The first cut must widen the SAME subject (the cross + the debt tablet together), or show the new person inside the
  hook's picture first. `diagnose_retention.py` now reports this as EARLY BUMP.

## 7. How each opener family meets this (keep the families, upgrade the execution)
- **cold-open:** frame 0 = the action at its most readable instant, close (the sword AT the ear, not a group shot).
- **shocking-claim / myth-smash / wrong-answer:** the claim IS the headline; the face reacting to it (or the object it is
  about) fills the frame; the crack/✕ lands at ~1.0 s.
- **overheard-line:** the speaker's face close, eyes up/at the other person, mouth moving on frame 1, the quote as headline.
- **verse-slam:** the page fills the frame, the shocking words already highlighted, a hand/finger on them (a human element).
- **impossible-image / split-contradiction:** the impossible thing is already happening on frame 0 (not about to happen).
- **direct-you / pov:** eye contact on frame 0 — this family gets the gaze effect for free.
- **big-number / time-stamp:** the number/stamp is the headline over a close, lit subject — never over a wide.

## 7b. Judge the right number (YouTube Help, 2026-12-10)
"Stayed to watch" only measures the first seconds. Average % viewed and view duration are computed ONLY from people who
stayed, so a better hook can make average % viewed dip a little (more borderline viewers stay). Judge the opening by
Stayed %, the body by average % viewed, and a whole video by engaged views — never by the public view count (it now counts
from the first frame, swipes included). Jenny Hoyos's formula fits our structure: SHOCK (frame 0) → INTRIGUE (lines 1–2,
the gap) → SATISFY (the payoff).

## 8. Checklist before any render of frames 0–90 (print it with the [3-SECOND HOOK AUDIT])
☐ the topic is clear on mute from frame 0 (figure/object + a familiar name) — `AUDIENCE_FIT.md` §3
☐ frame 0 passes the 10-point thumbnail test (§2) at full size and at 180 px wide
☐ headline on frame 0, 3–7 words, karaoke-lit, captions off until the cut
☐ eyes open + eye contact/action-lock by frame 3; camera pushing in on frame 0
☐ key word heard by ~1.0–1.2 s; first word ≤ 0.2 s
☐ sound hit on frame 0; a rise into the key word; no fade-up
☐ second beat at ~1.0 s on the same subject; cut to an escalating angle at 2.0–2.8 s
☐ `python3 tools/qa_first2s.py draft.mp4 --words … --hook "…"` → no FAIL
☐ log the frame-0 numbers (brightness, headline yes/no, eye contact yes/no) in docs/opener_log.md
