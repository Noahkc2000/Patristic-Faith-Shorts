---
name: variation-engine
description: Make every Christian-channel Short DIFFERENT on purpose (hooks, hook length, hook timing, structure, re-hook, camera grammar, edit rhythm, colour arc, through-line, viewer participation, payoff, loop, narration) while the retention contracts stay fixed, and keep the channel safely inside YouTube's rules (inauthentic / mass-produced / reused content, AI disclosure, metadata, made-for-kids, community guidelines). Load it when planning any new video (inside /engage, next to swipe-stopper and retention-script), when the owner says variety, repetitive, "same every time", YouTube guidelines, policy, spam, demonetized, engagement, comments, shares, subscribers, and before every upload (the pre-upload checklist). Tool: tools/plan_variation.py (suggest / check / timing / log).
---

## WHAT TO DO (ten lines, added 2026-12-24)

1. The fixed contracts never vary: honesty, clarity, reverence, the hidden ending (the answer is the last line), the brand's voice and captions.
2. The SHAPE varies: opener, hook length, structure, where the turn sits, camera grammar, rhythm, colour arc, payoff, loop, length.
3. Plan it: `python tools/plan_variation.py --type <type> --suggest --dur <seconds>`.
4. Check it: `--check` (no FAIL). Write to its timing map. Then `--add` the row to the log.
5. In every structure the map shows the TURN. The answer itself is always the last line.
6. Variation is for variety and for YouTube's repetitive-content policy. It is not a proven retention lever.
7. An option is ranked by results only when three or more measured videos used it.
8. One change per upload, so a result can be traced to its cause: `python tools/predict_log.py plan`.
9. Before upload: the checklist in references/YOUTUBE_RULES.md.
10. The whole script path on one page: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`.


# Variation Engine — different every time, never weaker

Owner (2026-12-14): *"avoid repetitive content … variation on the hooks, camera angles, video structure, when certain hooks
happen, how long or short a particular initial attention grab is … while prioritizing intensely on keeping engagement just
as high if not more."* The owner is a beginner: explain each choice in one plain sentence.

**Why it matters.** (1) YouTube reviews the CHANNEL AS A WHOLE for "generic or repetitive" content that "looks like it's made
with a template" (references/YOUTUBE_RULES.md). (2) Viewers may tire of one shape: our reasoning, not a measured
effect [changed 2026-12-24: was "the curiosity gap closes early and they swipe"; audit W19]. (3) Shorts recommendations now favour original work (Oct 2026). Variety is protection
(YouTube's repetitive-content policy), not a retention lever [changed 2026-12-24: was "protection AND retention"; audit
W19]. Only the SHAPE varies. The quality contracts never vary.

## 1. The model: fixed contracts + rotating variables
| FIXED (every video, never rotated) | ROTATED (every video, logged, checked) |
|---|---|
| Swipe-stop contract: motion on frame 0, and the narrator's first word is the frame-0 sound (heard by 0.2 s, 0.3 s at most; nothing else under the hook sentence but at most one soft real recording of something seen); the question on screen from frame 0 (5 words or fewer is the aim, 7 the limit, not line 1 again); a gap word heard by 2.0 s, or that question on screen; a visible EVENT at ~1 s; the first cut keeps the person the video opened on (swipe-stopper) [changed 2026-12-24: was "motion + sound on frame 0, whole hook on screen by frame 6, key word ≤ 1.2 s"; audit W5, W4, W10, W11] | Opener family (16) · hook length (snap / standard / held / double) |
| The answer to the opening question is the LAST line; small answers are paid on the way [changed 2026-12-24: was "Never answer the hook before ~8 s"; audit W2]; the FIRST PROOF on screen by ≤ 7 s, a second instalment by ~12–18 s; the 0–7 s meaning rules (frame-0 subject = line-1 subject, a familiar figure kept through the first cut, a concrete hook) — `tools/hook_scorecard.py` ≥ 85 (swipe-stopper PLAYBOOK_0_7S, 2026-12-16) | Structure (13) and where its TURN sits (about 60 to 75 %, a planning default; the answer itself is always the LAST line) [changed 2026-12-24: was "where its answer lands (55–85 %)"; audit W2] |
| One question open at every second; but/therefore chain; one picture per sentence (retention-script) | Re-hook TYPE (6) and POSITION (early / mid / late) |
| Clarity Pass: one message, every WHY said, every symbol named, readable on mute | Camera grammar (7) · edit rhythm (4) |
| Honesty, reverence, Scripture on screen, sources in the pinned comment | Colour arc (7) · through-line device (7) |
| Hidden ending: payoff = last line, cut 0.3–0.6 s after, loop into frame 0 | Viewer participation (6) · payoff type (6) · loop type (5) |
| Brand: narrator voice, caption style, safe zones, the rig's look, quality bar | Narration mode (5) · series (7) · length bucket (3) |

The brand column is deliberately NOT varied: recognisable voice + caption style + look is what makes a viewer think "oh,
this channel" — YouTube's own policy allows the same intro/outro/look "as long as the bulk of each video is different".

## 2. Workflow (inside /engage, after the idea and before the script)
1. `python tools/plan_variation.py --type <story|argument|myth|mystery|debate|history|question|interpretation> --suggest --dur <s>`
   → a full profile that differs from the last videos, plus the TIMING MAP (when every hook beat happens for that
   structure, hook length and re-hook slot).
2. The SCRIPT decides. Keep the suggestions that fit the story; swap the rest (`--fix "opener=pov,structure=thought-exp"`
   re-plans around your fixed choices). Opener: confirm with `pick_opener.py` (swipe-stopper).
3. `python tools/plan_variation.py --type <t> --check "<profile>"` → no FAIL. Show the owner the profile in the /engage
   brief as a short "Variation" block (what is new vs the last 3 videos, in plain words).
4. Write the script to the timing map (retention-script), score it with `qa_script.py`.
5. Build: shot-design uses the chosen camera grammar; painted-light/scene-detail use the colour arc; viral-polish keeps the
   rhythm's cut plan.
6. Ship: `--add "date=…,video=…,type=…,series=…,opener=…,…,dur=…"` to `docs/variation_log.md`; fill `stayed` and
   `avg_viewed` when the numbers come. An option is ranked by results only when three or more measured videos used it; until then
   rotation is for variety [changed 2026-12-24: was "the planner then favours options that measured well"; audit W19].
7. Before upload: references/YOUTUBE_RULES.md §6 checklist.

## 3. The rotation rules the tool enforces
- Never the same opener as the last 2 videos; ≤ 2 of any opener in the last 6.
- Never the same structure, camera grammar, colour arc, payoff type, re-hook type or participation as the last video.
- Each option has a cap in a window (e.g. a camera grammar ≤ 2 of the last 5; a loop type ≤ 3 of the last 6).
- The same opener + structure PAIR never twice in 10 videos.
- A series never 3 in a row.
- Distance: the new video differs from the last video on ≥ 8 of 12 major dimensions and from each of the 2 before on ≥ 6.
- Needed pairs: a refrain structure needs a refrain/sound through-line; "try it" needs second-person narration; a count
  needs a counter/ledger; a held hook needs an opener that can carry 4 s of one shot; a oner needs a steady or pulse rhythm.
- Elements our better videos used (object/refrain through-line, last-word/callback payoff, whip/sentence loop, try-it /
  predict / count participation) get a small bonus in the tool. That is a habit, not a finding: one or two videos prove
  nothing, so the story decides [changed 2026-12-24: was "Proven elements of the winners ... what works"; audit W19].

## 4. Engagement beyond "stayed" (details: references/ENGAGEMENT_SIGNALS.md)
Every video is designed for ONE extra signal on top of watch time, rotated: a COMMENT (an honest question people can answer
from their own life or reading), a SHARE (a line people send to someone: "the verse everyone quotes wrong"), a SAVE (a
fact list or verse they will want again), a REWATCH (a detail hidden in plain sight, shown again on the loop), or a
SUBSCRIBE (the series promise: "Hidden in the Bible, part 4"). Write which one in the brief. YouTube has not said that
rewatches lift reach, and the subscribe signal is weak: never spend seconds of a Short asking for it [added 2026-12-24;
audit W22].

## 5. Files
| File | Use it for |
|---|---|
| `references/DIMENSIONS.md` | every option of every dimension: what it is, when it fits, what it must still deliver, an example for this channel |
| `references/HOOK_TIMING.md` | how long the first grab lasts and WHEN each hook beat happens, per hook length and structure |
| `references/YOUTUBE_RULES.md` | what YouTube actually says (sourced), what it means for us, the pre-upload checklist |
| `references/ENGAGEMENT_SIGNALS.md` | comments, shares, saves, rewatches, subscribers, satisfaction; posting habits; series; collabs |
| `tools/plan_variation.py` | suggest · check · timing · log (`--list` prints every option) |
| `docs/variation_log.md` | how each video was built + its numbers |

## 6. Never
- Vary the contracts to be "different" (a calm opener, an early answer, a fade-out ending, a caption in a new place).
- Change more than ONE fixed brand element at a time, ever, and only on the owner's say.
- Pick a device the story does not need just because the tool suggested it — the tool plans the shape; the script rules.
- Re-upload or reuse whole scenes from older videos; a callback uses a NEW angle (CLAUDE.md §3).

## 2026-12-20 Two more things rotate: the question's DOOR and FORM

The Instant Question (`.claude/skills/instant-question/`) adds two rotated dimensions that `plan_variation.py` does not
know: the DOOR the question comes from (eleven) and the FORM it takes in the first two seconds (claim, spoken, character,
you). They are logged and checked by `python tools/qa_question.py <video> --add` (`docs/question_log.md`): never the same
door three times running, never a spoken question twice running, a claim at most three times running. The six moves
(ask, guess, crack, staircase, turn, snap) are a FIXED contract, like the hidden ending.

## HONEST LIMITS (added 2026-12-24, after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`)

- Three opener families have one measured video each: 63.3, 64.0 and 64.5 % stayed. That is no difference. Rotation has not been shown to raise or lower staying.
- YouTube says each video is judged on its own: "An individual video's underperformance does not penalize a channel overall" (Help page 16559651, read 2026-12-24). One weak shape does not sink the channel.
- YouTube says publish time is not known to affect a video's long-term performance, and asks for quality before frequency (Help page 16533387). Hour and weekday are not worth varying.
- No data exists for where a turn belongs in a video. The percentages are planning defaults.
- The repetitive-content policy is judged across the whole channel, by people and systems we cannot see. Variety lowers that risk. Nobody outside YouTube can say by how much.
