# Hook timing — how long the first grab lasts, and WHEN each hook happens

Print a map for any plan: `python3 tools/plan_variation.py --timing --structure <id> --dur <s> --hook-len <id> --rehook-slot <id>`.
Evidence: [O] the owner's own curves (canon, prayer, forgive), [R] docs/research/FIRST_2_SECONDS_RESEARCH.md and
RETENTION_RESEARCH.md. Third-party "hook statistics" online are mostly vendor blogs with no method (checked 2026-12-14);
we trust our own curves first.

## 1. The hooks inside one Short (there are FIVE, not one)
| # | Hook | When | Job | What failed before [O] |
|---|---|---|---|---|
| H0 | Frame-0 hook | 0–1.2 s | stop the swipe: the familiar subject + the tension, on screen and heard | Forgive v7: a stranger in a dim room → 50 % stayed |
| H1 | Line-2 widen | first cut (1.2–5 s by hook length) | make the gap bigger, never smaller; KEEP THE HOOK'S SUBJECT on screen (watch rule 2026-12-14) | canon answered at 3.9 s → −30 points 4–8 s; Forgive v10 cut from Jesus to a stranger at 2 s → −16 points 4–6 s |
| H1b | First PROOF (2026-12-16) | ~3–5 s (≤ 7 s) | a checkable fact ON SCREEN (ledger, verse card, crossed-out date) — the promise starts paying | Joseph's WHO SPEAKS? ledger at 2.9 s → 70.3 %; Forgive's first insight at 12.5 s → 50–59 % |
| H2 | Second instalment | ~9–18 s (by length) | pay a second concrete new fact so the promise feels real | canon's calm context 8–20 s kept sliding; Forgive v10 −9 at 16–20 s |
| H3 | Re-hook | 35–60 % | reframe: the video is bigger than you thought | prayer's 26–34 s dip at the end of a section |
| H4 | Second turn | right after the answer | why it matters to YOU — gives the last 25 % a reason | prayer −23 pts after "It didn't." (false ending) |
Then the payoff = the last line, and the loop.

## 2. Hook length options (frame 0 → first cut)
| Length | Cut at | Words in the hook | Change at 1 s | Best when | Risk |
|---|---|---|---|---|---|
| snap | 1.2–1.8 s | ≤ 5 | the cut itself | the claim is short and loud (myth, number) | too fast to read → keep the HookHeadline on through the first cut |
| standard | 2.0–2.8 s | ≤ 8 | a visible event | most videos | the "1 s change" turns into a zoom → it must be an event |
| held | 3.5–5 s (no cut) | ≤ 8 | an action beat every ~1 s | one strong moving moment (eyes open, stone rolls, sword strikes) | a held shot with no new action = a still → swipe |
| double | ~1.2 s + ~1.3 s | 2 short lines | the contradicting picture | a contradiction or two sides | picture B must make sense alone on mute |

**Rule for every length:** motion and sound on frame 0, the whole hook on screen by frame 6, the key word heard by ~1.2 s,
eyes open and looking at us by frame 3–6 when a face leads (swipe-stopper FIRST_2_SECONDS.md).
**2026-12-16 (Christian channel, swipe-stopper `references/PLAYBOOK_0_7S.md`):** words on screen by 0.5 s (headline or
captions), eye contact optional (a visible EVENT on the subject by ~1 s instead), and the five meaning rules — frame-0 subject
= line-1 subject, a familiar figure, the first cut keeps it, a concrete hook, the first proof by ≤ 7 s — scored by
`tools/hook_scorecard.py` (bar 85). A held hook is fine as long as the first proof still lands by 7 s.

## 3. Moving the answer (structure → answer position)
The answer may land anywhere from 55 % to 88 % — that is a big, healthy source of variety — but never before ~8 s and never
after the payoff. The later the answer, the more H2 and H3 must carry (two new facts, not one). See the table in
DIMENSIONS.md §4.

## 4. Moving the re-hook
early (35–42 %) suits long videos with a slow middle; mid (45–52 %) is the classic sag fix; late (55–60 %) suits a
refrain/clue structure where the 3rd beat IS the reframe. Never put a re-hook within 3 s of the answer — the two merge.

## 5. Length of the whole video
30–37 s: one turn, no second witness, H2 at ~9 s. 38–46 s: one re-hook. 47–55 s: re-hook + second turn, and only for
stories (argument videos sag past ~45 s [O]).

## 6. Checks
- `python3 tools/qa_first2s.py draft.mp4` (frame 0–2 s) · `python3 tools/qa_script.py script.txt --answer "…"` (early answer,
  false endings) · `python3 tools/qa_pacing.py` (dead air) · after upload `python3 tools/diagnose_retention.py` — it says
  whether a drop is a HOOK, COHERENCE, BLEED, CLIFF or END problem, so we know which of H0–H4 to change.
