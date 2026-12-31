# The 4-point rubric — anchors

Score each point 0–10. **PASS = average ≥ 8.0 AND no point below 7.** Anything else is discarded silently (logged as
`discarded` so it is never researched again). `python3 tools/idea_hunter/hunter.py score <cutaway> <novelty> <chain> <longform>`.

## 1. 2-Second Visual Cutaway Test
| Score | Means |
|---|---|
| 10 | Frame 0 is already the striking image (a thing mid-failure, a gauge in the red) AND the key reveal is one clean cutaway that a muted viewer understands in under 2 s |
| 8 | Strong frame 0; the reveal needs one label or one gauge to read |
| 6 | The interesting part is invisible (a law, a number, a decision) — needs an abstract diagram |
| ≤ 4 | Talking heads, documents, maps only |

## 2. Novelty & Curiosity Gap
| Score | Means |
|---|---|
| 10 | Everyday object/body/process + a mechanism almost nobody knows → "wait, REALLY?" |
| 8 | Known in specialist circles (engineers, divers, doctors), rarely told to the public, never as a 3D cutaway |
| 6 | Known to curiosity-channel viewers; we would need a new angle |
| ≤ 4 | Listicle staple / film / famous documentary / on the cliché list |

## 3. Clear Cause-and-Effect Chain
| Score | Means |
|---|---|
| 10 | Trigger → mechanism → escalation → surprising outcome, every link physical and showable, no gaps |
| 8 | One link needs a short line of explanation, all links still showable |
| 6 | The chain has a "then somehow" gap or depends on a human decision we can't show |
| ≤ 4 | No chain — a fact, not a story |

## 4. Long-Form Expansion Potential (8–12 min)
| Score | Means |
|---|---|
| 10 | Multiple cases, a history, the people who solved it, the science, what changed after — a full documentary |
| 8 | Enough for a solid 8-minute deep dive |
| 6 | Maybe 4–5 minutes |
| ≤ 4 | One fact |

## 3b. Tie-breakers between passing ideas
Prefer: a close call / survival over a death toll · an object the viewer touches daily · a number that can move on a gauge ·
a reveal that flips the opening frame (great for the loop) · a source area not used in the last two rounds.
Also (owner 2026-12-30): a place the viewer would want to stand in for a minute (a small adventure, a tour, a cozy or
unique place in a cool situation). About half of the ideas, never all: `docs/3d_channel/HOW_IT_WORKS_IDEAS_2027.md` section 7.

## 4. Idea JSON (what `hunter.py add` takes; a list of these for a round)
```json
{
  "title": "Working title",
  "hook": "The exact opening line (≤ 8 words ideal)",
  "subject": "the core incident / object / process in plain words",
  "keywords": ["searchable", "words", "for", "dedupe"],
  "source_area": "engineering | medical | history | everyday",
  "fact": "the untold fact in 1–2 sentences",
  "sources": [{"name": "Official report / paper", "url": "https://…"}, {"name": "second source", "url": "https://…"}],
  "watch_outs": "details that only one source has — never in the hook",
  "visual": "frame 0 + the cutaway / simulation + the camera idea",
  "architecture": "cold_open | saboteur | split | countdown | myth",
  "layout": "macro_clinical | dark_blueprint | scale_journey | pip_telemetry",
  "scores": {"cutaway": 9, "novelty": 9, "chain": 8, "longform": 8},
  "saturation": "LOW | MED | HIGH — the proxy evidence in a few words"
}
```
