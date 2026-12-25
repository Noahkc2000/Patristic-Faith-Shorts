# THE FIRST 2 SECONDS — what to ADD and what to AVOID on every video (both channels)

Owner 2026-12-10: "stayed to watch" sat at 55–65 % on the last posts. Research + our own measurements:
`docs/research/FIRST_2_SECONDS_RESEARCH.md`. Measure: `python tools/qa_first2s.py final.mp4 --words <words.json> --hook "…"`.

**The one-line diagnosis:** the opener FAMILY changed every video but the number didn't (63.3 / 64.0 / 64.5), because every
video shared the same frame 0: no hook words on screen, a dark or washed frame, a calm centred character with a resting
(or closed-eyed) face, and the key word of line 1 arriving after ~1.5 s. This was our guess on 2026-12-10. YouTube does not say
how many seconds "stayed to watch" covers; judge the opening over 0 to 7 s. [changed 2026-12-24: was "the viewer decides in 0.3 to 1 s"; no primary source; audit W13] So the fix is the execution of frames 0–60, on top of the families (which stay).

This file ADDS to the swipe-stop contract (SKILL.md §1) and HOOK_MASTER; where they overlap on the Christian channel,
`docs/ideas/SCRIPT_AND_HOOK_CARD.md` wins over this file and over section 1 of the skill; `HOOK_MASTER_SKILL.md` is still read in full first, with the dated list at its top;
on other channels the stricter rule wins. [changed 2026-12-24, second pass: "the stricter rule wins" could bring back numbers that had lost]

**★ 2026-12-16 (Christian channel) — read `PLAYBOOK_0_7S.md` first.** Measured on our own videos, the picture rules on this
page did NOT separate the winner (Joseph 70.3 %) from the losers (Forgive 50 / 59.1 %): the losers were brighter and had the
headline. They stay as FLOORS (light: luma ≥ 55 / range ≥ 120; words on screen by 0.5 s — headline or captions; eye contact
optional, a visible event on the subject by ~1 s instead). The five MEANING rules of the playbook now come first. Where this
page and the playbook disagree for the Christian channel, the playbook wins. Other channels: unchanged, and wherever a line below gives the Christian sound rule
they keep a real sound ON frame 0 (Jobs: the job's signature sound, skill master-director section 2).

---

## 1. Frame by frame (30 fps)

| Time | Frames | What must be true |
|---|---|---|
| **0.00 s** | **0** | **Frame 0 = the thumbnail** (§2 test). The HEADLINE is already on screen. Christian channel: the narrator's first word is the sound, no hit. Other channels: a real sound lands on this frame. A push-in is allowed as craft, but it is not the hook. [changed 2026-12-24: was "a sound hits on this frame", "already pushing IN"; audit W5, W8] The subject is mid-action or mid-emotion, eyes open. |
| 0.03–0.20 s | 1–6 | **Motion onset:** the subject is already moving; the eyes point at what matters (eye contact is optional) [changed 2026-12-24: was "eyes snap/turn INTO the lens"; audit W7]; the first spoken word is heard by 0.2 s (0.3 s at most). |
| 0.20–1.0 s | 6–30 | A gap word ("never", "only", "missed", "wrong") is heard by **2.0 s**, or the question is on screen from frame 0. Earlier was not better on our videos. [changed 2026-12-24: was "the KEY word is heard by 1.0 to 1.2 s"; audit W10] Nothing else competes for the eye (no second subject entering, no background flourish). |
| ~1.0 s | ~30 | **Second beat on the SAME subject:** a light flares, a prop lands, a face changes (a punch-in alone does not count) [changed 2026-12-24: was "a punch-in 8 to 12 %, a light flares"; audit W8] — the picture PROVES what the line just said. |
| 1.0–2.0 s | 30–60 | Line 1 finishes (≤ 8 words, hard max 11). The headline is fully lit. The viewer can now state the question. |
| **the first cut** (standard hook: 2.0 to 2.8 s) | from the hook length | **It KEEPS the person the video opened on** (closer, or a new side), and line 2 widens the gap. Snap, held and double hooks cut at other times (variation engine). Check: `python tools/qa_firstcut.py`. [changed 2026-12-24: was "2.0 to 2.8 s: cut / whip to a new angle"; audit W11] The headline hands off to normal captions (62–72 % band). |

## 2. The frame-0 thumbnail test (all 11 must pass — check the still at full size AND at 180 px wide)
1. **One subject, close.** A face filling ≥ ~30 % of the frame width, or one object/hand-action filling ≥ 30–60 % of the frame
   (Google's "tight framing": subject ≥ 60 % of a 9:16 frame). Max 2 faces. No wides, no crowds, no establishing views.
2. **Eyes.** Open and locked on the action/object we must look at (a drawn gaze is a pointer). Looking into the lens is optional. [changed 2026-12-24: was "looking INTO the lens (direct gaze)"; audit W7] Never
   closed, never staring blankly past camera, never a back view.
3. **A readable emotion or action already happening** — the peak of the line, not the calm before it. Clear and GENUINE
   beats extreme: among top-performing thumbnails faces were the most common feature, but exaggerated expressions were
   rare (vidIQ 2026, ~5 %). That fits the reverence guard: earnest, readable, never cartoon shock. **Mouth closed or a
   small "o" at most, never wide open** (MrBeast closed the mouths in his thumbnails and watch time rose — research G4). (Holy figures: the
   reverence guard picks the emotion — awe, sorrow, holy zeal, compassion, earnest prayer with eyes open; strong pose already
   in motion; no cartoon shock, no tears.)
4. **Light and value:** floors only: mean brightness 55 or more, range (p95 minus p5) 120 or more [changed 2026-12-24: was "≥ 75/255" and "≥ 150"; audit W6]; the subject is the brightest, most contrasted thing; a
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
- The QUESTION (5 words or fewer is the aim, 7 the limit; people read about 4 words a second), in words that are NOT line 1 again, is on screen from **frame 0** [changed 2026-12-24: was "the WHOLE hook (line 1, or its 3 to 7-word core)"; audit W4] as one block of 2–3 lines, bold caps, thick
  outline, in the hook band (y ≈ 26–45 %, above the face or beside it, never across the eyes).
- **Every word is visible from frame 0.** The key word is bigger. The headline is not a copy of the voice: the same sentence
  seen and heard at once does nothing or harms. [changed 2026-12-24: was "karaoke-lit ... text = voice"; audit W4]
- Normal word-by-word captions are OFF while the headline is up (one text system — two text blocks compete).
- Place it next to the face, not far from it. In eye-tracking of short ads, on-screen text was more often the FIRST thing
  people looked at than faces (Giuzio 2025, n = 20), so the eye should travel headline → face, a short hop.
- It holds until the first cut (its time comes from the hook length) [changed 2026-12-24: was "until the 2.0 to 2.8 s cut"; audit W11], then hands off to the standing caption band (62–72 %).
- Wording: the headline is about the same thing as line 1 but in other words (voice: the claim; screen: the question it
  opens). Honest: it must be true to what the voice says. [changed 2026-12-24: was "a tighter version of line 1"; audit W4]

## 4. The first words (script rules for line 1 — add to retention-script §4)
- **Front-load:** a gap word is heard by 2.0 s, or the question is on screen from frame 0 [changed 2026-12-24: was "heard by 1.0 to 1.2 s"; audit W10]. Start ON the stake, not on a lead-in:
  ✘ "You've probably heard Constantine picked…" → ✔ "Constantine picked your Bible. Or did he?"
  ✔ "The man who raised Jesus never speaks." (the gap word "never" at 1.8 s is inside 2.0 s. This is the real line 1 of
    Joseph, our best measured video: 70.3 % stayed.) A shorter form to compare: "Joseph never says a word. Not one."
  ✔ "If Jesus is God, who's talking to Him…" (the gap word "who's" at 1.8 s is inside 2.0 s. This video has no number on file.)
    A shorter form to compare: "A voice talks to Jesus from the sky. If He's God — who?"
  [changed 2026-12-24, second pass: both lines were marked ✘ beside the shorter form. The limit is a gap word by 2.0 s; an earlier
  key word is not shown to hold more viewers on our videos, so the shorter form is a choice, not a correction; audit W10]
- Honest tension words early (never, no, didn't, killed, wrong, dead, last) — sadness/loss words, not fear-bait.
- First word ≤ 0.2 s (trim the VO head); delivery lifts on the key word (ask for energy in the VO direction: "…" pauses
  never inside line 1).
- Christian channel: the answer to the opening question is the LAST line, with small answers paid on the way. Every channel:
  never answer the hook in the first 8 s (swipe-stopper §6). [changed 2026-12-24, second pass; audit W2]

## 5. Sound in the first second
- Christian channel: the narrator's first word is the frame-0 sound (heard by 0.2 s, 0.3 s at most). Under the hook sentence
  there is nothing else, except at most one soft real recording of something SEEN. No thud, riser, bell or whoosh.
- Christian channel: ambience, music and effects start after the hook sentence. [changed 2026-12-24: was "a real, short sound ON frame 0" and
  "a short RISE into the key word"; audit W5]
- Other channels: a real, short sound ON frame 0 (Jobs: the job's signature sound plus ambience, skill master-director
  section 2), with the first word by 0.2 s. [added 2026-12-24, second pass]
- Effects −14…−18 dB under the voice; the voice is the loudest thing.

## 6. AVOID in the first 2 seconds (each one seen in our own openings)
| ✘ Avoid | Seen in | Do instead |
|---|---|---|
| No words on frame 0; word-by-word fragments ("PROBABLY", "WHO RAISED") as the only text in second one | 6 of 7 videos | the Headline from frame 0 |
| Two text blocks at once (a hook card + a moving caption) | Canon | one text system during the hook |
| Eyes closed, sleeping, looking down, back view on frame 0 | Joseph | eyes open or opening, pointed at what matters; eye contact optional [changed 2026-12-24: was "turning INTO the lens by frame 3"; audit W7] |
| Calm/neutral resting face, standing still | Prayer, Moment, Canon | the peak emotion or action of line 1 already happening |
| Night-blue murk, frame-0 luma < 55 [changed 2026-12-24: was "< 75"; audit W6], frame 0 darker than the rest | Prayer, War, Moment | a strong motivated key on a big face; dark only at the edges |
| Washed-out pale frame, low contrast | Trinity | push the subject's value and colour; darken edges |
| Small figure in a wide, crowd/group shot, establishing view, map, document | Prayer, War, Canon | one subject ≥ 30–60 % of the frame |
| Subject cut off by the frame edge (forehead/chin) in a way that hides the eyes/mouth | Joseph, Trinity | the eyes in the upper-middle third, the whole face readable |
| Eye-level, frontal, centred "portrait" composition | most | an angle by meaning, a 3/4 turn, rule-of-thirds |
| A camera move standing in for an event | none | an EVENT in the world; the camera move is craft, in or out, with a reason [changed 2026-12-24: was "push IN (looming) from frame 0"; audit W8] |
| Fade-in, black, title card, logo, greeting | – | start inside the moment (eye-tracking: ads whose first look landed on a logo were watched 1.1–1.6 s, the shortest — research G3) |
| Soft lead-in words; no gap word by 2.0 s and no question on screen [changed 2026-12-24: was "key word after 1.5 s"; audit W10] | Goliath v3 (first gap word at 6.1 s, a label on screen) | front-load (§4) |
| Silence or music fade-up on frame 0 | – | the voice by 0.2 s; on the Christian channel it IS the frame-0 sound, on other channels a real sound lands on frame 0 as well [changed 2026-12-24: was "a hit on frame 0"; audit W5] |
| The same frame-0 look as the last video (night + CU + blue) | Prayer→War→Moment | rotate framing/colour/sound skins |
| The key prop/its writing in the bottom 22 % (under the title) | Forgive v5 | prop + writing at y 20–72 %; `tools/qa_ui_zone.py` |
| A "1.0 s change" that is only a 4 % zoom | Forgive v5 | an ACTION that proves the line (prop lifted, eyes drop to it, push-in) |
| The first cut going WIDER / emptier than the hook | Forgive v5 | cut CLOSER or into the viewer's place (a real OTS with the shoulder in frame) |
| Frame 0 on a decaying punch (a pull-OUT left over from an effect) | Forgive v5 | a settled camera or one planned move with a reason [changed 2026-12-24: was "push IN from frame 0"; audit W8] |

- **Leaving the hook's subject at the first cut** (watch rule, 2026-12-14). Forgive v10: frame 0 = Jesus on the cross,
  2 s later a stranger in a room who owes you money → −16 points between 4 and 6 s. (Joseph kept Joseph and lost 15 in the same seconds, so this is a craft
  rule, not a finding.)
  The first cut must widen the SAME subject (the cross + the debt tablet together), or show the new person inside the
  hook's picture first. `diagnose_retention.py` now reports this as EARLY BUMP.

## 7. How each opener family meets this (keep the families, upgrade the execution)
- **cold-open:** frame 0 = the action at its most readable instant, close (the sword AT the ear, not a group shot).
- **shocking-claim / myth-smash / wrong-answer:** the claim IS the headline; the face reacting to it (or the object it is
  about) fills the frame; the crack/✕ lands at ~1.0 s.
- **overheard-line:** the speaker's face close, eyes up/at the other person, mouth moving on frame 1, the quote as headline.
- **verse-slam:** the page fills the frame, the shocking words already highlighted, a hand/finger on them (a human element).
- **impossible-image / split-contradiction:** the impossible thing is already happening on frame 0 (not about to happen).
- **direct-you / pov:** eye contact belongs to this family's idea, but no pull from it is proven for drawn faces: it still needs an event. [changed 2026-12-24: was "gets the gaze effect for free"; audit W7]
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
☐ the question on frame 0, 5 words or fewer (7 at most), NOT line 1 again, captions off until the first cut [changed 2026-12-24: was "3 to 7 words, karaoke-lit"; audit W4]
☐ the eyes point at what matters (eye contact optional); an event, not just a push-in [changed 2026-12-24: was "eye contact/action-lock by frame 3; camera pushing in"; audit W7, W8]
☐ a gap word heard by 2.0 s, or the question on screen from frame 0; first word by 0.2 s (0.3 at most) [changed 2026-12-24: was "key word heard by 1.0 to 1.2 s"; audit W10]
☐ Christian channel: only the voice under the hook sentence (plus at most one soft real sound of something SEEN) [changed 2026-12-24: was "sound hit on frame 0; a rise into the key word"; audit W5]
☐ other channels: a real sound ON frame 0 (Jobs: the job's signature sound)
☐ second beat at ~1.0 s on the same subject; the first cut KEEPS that subject, at the time the hook length says [changed 2026-12-24: was "cut to an escalating angle at 2.0 to 2.8 s"; audit W11]
☐ `python tools/qa_first2s.py draft.mp4 --words … --hook "…"` → no FAIL
☐ log the frame-0 numbers (brightness, headline yes/no, eye contact yes/no) in docs/opener_log.md
