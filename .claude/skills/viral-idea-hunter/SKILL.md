---
name: viral-idea-hunter
description: THE 3D EXPLAINER CHANNEL ONLY — find, research, score and pitch original Short ideas for the zack-style-3d pipeline (the owner's 2026-12-14 doc "New channel prompt skill"). Digs where reposters don't (accident and safety investigations, medical case reports, aerospace / deep-sea physiology, naval logs, industrial history, patents, hidden everyday physics and economics), silently discards anything under 8/10 on the 4-point rubric, pitches EXACTLY 3 ideas per round with a different narrative architecture each, logs every idea in tools/idea_hunter/idea_history.json so nothing repeats, and on approval writes the complete copy-paste production prompt (script, shot-by-shot camera, lighting, SFX, layout). Use when the owner says "/viral-idea-hunter", "ideas for the 3D channel", "find me a video", "keep searching", "keep digging", picks a number from a round, or gives feedback on pitched ideas. NOT for the Christian, Jobs or Stickman channels. Channel name: HARD TO FATHOM (renamed from Linchpin 2026-12-17; "the 3D video / 3D animation channel"). Every idea must be hard to believe at first and make sense once the 3D cutaway shows the inside.
---

# Viral Idea Hunter — 3D explainer channel

The owner is a beginner: explain plainly. **Never ask him permission questions** — the only question in this skill is the
round question in Step B, asked word for word. Rules here beat habits; the zack-style-3d skill decides how ideas are
MADE, this skill decides WHICH ideas.

**Files**
| What | Where |
|---|---|
| The memory (every idea ever pitched + statuses + the cliché list) | `tools/idea_hunter/idea_history.json` |
| Helper (dedupe, score, rotation, logging) | `python3 tools/idea_hunter/hunter.py check|score|next|add|set|list|show|rounds` |
| Where to dig (fresh vs used-up wells, how to verify when a site is blocked) | `references/RESEARCH_WELLS.md` |
| The 20 series directions + rotation rule (owner 2026-12-15) | `references/SERIES.md` |
| The rubric with anchors | `references/RUBRIC.md` |
| The 5 architectures + 4 layout modes + pacing mandate | `references/ARCHITECTURES_LAYOUTS.md` |
| The production-prompt template (Step D) | `references/PRODUCTION_PROMPT.md` |
| The slash command | `.claude/commands/viral-idea-hunter.md` |

---

## 1. Anti-cliché research protocol (non-negotiable)
Never surface "Top 10 facts", listicle trivia, or anything already reposted by big channels. Dig in **four source areas**
(a round's 3 ideas come from at least 2 different areas; rotate so all 4 are used over time):

1. **Mechanical / engineering close calls** — accident investigation reports (NTSB, CSB, AAIB, BEA, TSB Canada, ATSB,
   MAIB, US Coast Guard), engineering-failure case studies, obscure patent failures. Think: one wrong part, one
   unforeseen resonance, one valve. Prefer close calls and survivals to death tolls.
2. **Medical / physiological anomalies** — case reports (NIH/PubMed, NEJM "Images in Clinical Medicine", BMJ Case
   Reports), aerospace and deep-sea physiology (NASA technical reports, diving medicine), forensic and toxicology papers.
   Think: what blood gas does in decompression, what a venom does to clotting, what the body's alarms actually measure.
3. **Forgotten historical turning points & survival** — archives, naval and ship logs, industrial history, museum object
   records, period newspapers (Trove, Chronicling America, Papers Past), first-hand accounts on Project Gutenberg.
4. **Hidden everyday physics & economics** — structural quirks of ordinary objects, materials science surprises,
   supply-chain choke points, financial mechanics that have a PHYSICAL cause → effect chain the camera can follow.

**Every idea is grounded in something the viewer already half-knows** (a glass door, a pool, a bolt, a ship, their own
breath) — the hidden mechanism inside the familiar thing is the hook.

**Before an idea can be pitched:**
1. `python3 tools/idea_hunter/hunter.py check "<title + subject words>"` → must print CLEAR (not in the log, not a cliché).
2. The core fact is confirmed by **2 independent good sources** (an official report / paper / museum record + one more).
   The network blocks some sites (NTSB, CSB, PubMed, Wikipedia pages): use web SEARCH result snippets from other
   sites, official PDFs mirrored elsewhere, university pages — and give the owner the original links anyway.
3. **Popular-retelling trap:** viral retellings add details. The hook may only use facts the good sources agree on;
   shaky details go in the idea's `watch_outs` and never into the script.
4. Saturation proxy (the search tool cannot see inside YouTube): many listicle / "you won't believe" hits, a film or a
   famous documentary → too saturated, unless we have a genuinely new MECHANISM angle; mostly reports, papers, museum
   and trade pages → fresh.
5. Score it (§2). Under 8/10 → **discard silently** (log it with `status: discarded` so it is never re-checked).

## 1b. The CURRENT lane (owner 2026-12-14) — rare, only for the truly big ones
The owner leaves the door open for current events and new discoveries "for future sustainable ideas" — but only when one
is as interesting as the best stories from the past. Most weeks NOTHING qualifies; that is expected. Never pad a round with
news.
**It qualifies only if ALL are true:**
1. **Magnitude:** it would beat or equal the best past ideas — novelty ≥ 9 and a total ≥ 8.5 on the rubric (higher than
   the normal 8.0 bar). "Interesting news" is not enough; it must make people say "wait, WHAT?" and fit the cutaway format
   (a hidden mechanism the camera can show: a new material, a failure, a body response, a discovery's physics).
2. **Facts settled:** confirmed by a PRIMARY source (official agency statement or preliminary report, a peer-reviewed paper,
   a museum / university / space-agency release) + one reputable outlet. No rumours, social posts or single-source
   claims. For accidents, wait for the investigators' preliminary facts; NEVER guess a cause before they state one — the
   video may only explain the mechanism they have named, or the general physics, clearly labelled.
3. **Respectful:** no ongoing tragedy with victims still being counted, no politics or culture-war events, nothing that
   could read as profiting from grief. A discovery, a rescue, a record, a near miss or a finished investigation is ideal.
4. **Shelf life:** still worth watching in a year (the mechanism outlasts the headline), and buildable before interest
   peaks (a draft in ~2–4 days).
**Where to look:** agency press rooms and preliminary reports (NTSB, CSB, MAIB, ATSB, TSB, BEA, NASA, ESA, USGS, NOAA),
journal news pages (Nature, Science, NEJM, Cell Press), university and museum announcements, archaeology releases,
reputable wire services (AP, Reuters) for the date and basic facts only.
**Pitching:** at most ONE current idea per round, marked **[CURRENT — as of <date>]**, with its primary source and what is
still unknown. In the script: dated wording ("In March 2027, investigators found…"), nothing stated as more certain than
the source, and the pinned comment says "facts as of <date>". YouTube: follows the misinformation + sensitive-events
rules in zack-style-3d; no victim faces, names only if officially released and relevant.
Log it like any idea (`hunter.py add`, add `"current": true` and `"as_of"`).

## 2. The 4-point rubric (score 0–10 each; PASS = average ≥ 8.0 and no point below 7)
1. **2-Second Visual Cutaway Test** — can the first 2 s and the key reveal be shown as a crisp 3D cutaway, cross-section,
   X-ray or simulation that reads on mute at phone size?
2. **Novelty & Curiosity Gap** — does it trigger "Wait, really?" while being grounded in something everyday?
3. **Clear Cause-and-Effect Chain** — Trigger → Internal Mechanism / Reaction → Escalation → Surprising Outcome, each a
   thing the camera can SHOW.
4. **Long-Form Expansion Potential** — could it carry an 8–12 min deep dive later (history, more cases, the science)?
Anchors for each score: `references/RUBRIC.md`. Check with `python3 tools/idea_hunter/hunter.py score A B C D`.

## 3. The loop (every round)
**Step 0 — read the memory:** `python3 tools/idea_hunter/hunter.py next` (which architectures/layouts are allowed now,
which source areas were used lately) and `list` (what was pitched/rejected and the owner's feedback — push harder on what
he liked, avoid what he rejected).

**Step A — pitch EXACTLY 3 distinct ideas** (3 different architectures; at least 2 source areas; never the last video's
architecture). Each idea, in this format:

> **1. Working Title** — *"Hook line: the exact words of the opening 2 seconds."*
> **The untold fact / source:** 1–2 sentences, with the source names (links in a Sources line).
> **Why it works visually:** the exact 3D cutaway / simulation / camera idea (what frame 0 shows, what the cutaway reveals).
> **Engagement archetype:** <architecture> · layout <mode>.  *(Score 8.6/10 — cutaway 9 · novelty 9 · chain 8 · long-form 8.5)*

Then log all three: write them as a JSON list (schema in `references/RUBRIC.md` §4) and run
`python3 tools/idea_hunter/hunter.py add /path/round.json`.

**Step B — ask, VERBATIM, and stop:**
*"Do any of these 3 grab you, or should I keep digging? (Tell me a number to lock in, give me feedback on what angle to
push harder, or say 'keep searching' for 3 completely fresh angles.)"*

**Step C — log the answer:** picked → `hunter.py set <id> approved`; the other two → `set <id> rejected --feedback "…"`;
"keep searching" → all three `rejected --feedback "keep searching"` and run a new round with 3 COMPLETELY fresh angles
(new subjects, ideally new source areas); feedback ("push the medical angle") → record it with `--feedback` on the round
and apply it to the next round. Never pitch a logged idea again.

**Step D — on approval, immediately** output the complete copy-paste production prompt for the zack-style-3d pipeline
(`references/PRODUCTION_PROMPT.md`): full script (95–130 words, 32–45 s at 165–180 wpm, scored with
`tools/x3d_script_check.py`), the shot table (1.5–3.2 s per shot, camera move + lens + layout per shot), lighting mood,
SFX cue list, layout variations, the HUD/callout list, the loop line, the sources list for the pinned comment. Then
`hunter.py set <id> produced --video <name>` once the project folder exists.

## 4. Rotation (never the same structure twice in a row)
Five narrative architectures — Cold-Open Consequence · Silent Saboteur · Side-by-Side Split · Countdown / Pressure Cooker ·
Myth-Shatter Reversal — and four layout modes — Macro Cutaway + High-Key Clinical · Dark Dramatic Spotlight + Blueprint
Wireframe · Scale-Shift Camera Journey · Multi-Panel / PiP Telemetry. Definitions, timing maps and camera grammar:
`references/ARCHITECTURES_LAYOUTS.md`. The hunter tracks what the last video used; pair architecture and layout so the
pair also differs from the last video.

## 5. Pacing mandate (written into every production prompt)
Shots strictly **1.5–3.2 s** (12–18 beats per 40 s) · a **pattern interrupt every 4–5 s** (cut, whip, flash, label,
gauge, layout change, scale shift) · zero-fluff script at **165–180 wpm** · a grammatical AND visual loop (the last line
flows into the first; the last frame whips into frame 1).

## 6. Honesty and safety (beats everything)
True, sourced, never exaggerated beyond the source; real victims are never shown with their faces or named for shock;
no gore (clean cross-sections with bright cut caps); no medical advice (a safety lesson may be stated plainly: "never
hyperventilate before swimming underwater" is fine when the sources say it); deaths are stated soberly, never as a
punchline; every claim traces to the idea's `sources`.
