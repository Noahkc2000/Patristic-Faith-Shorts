# Ultra Upgrade — progress (prompt: `docs/prompts/ULTRA_UPGRADE_PROMPT_2026-12-18.md`)

A new chat that is given the prompt reads this file first and continues with the next task that is not `done`.
Status: todo · doing · done · blocked (say why). One line of what was learned per finished task.

| # | Task | Status | Date | Commit | Learned / where the report is |
|---|---|---|---|---|---|
| P3 | Part 3: read, render every test sheet, look at Goliath v3.3 | done | 2026-12-18 | (with T01) | Stills in `out/ultra/part3/`. Engines are real but many are shown with stick figures, not the rig. |
| T01 | Baseline and gap ledger | done | 2026-12-18 | (this commit) | `01_BASELINE.md`. 62 of 110 engine files never used in a video; 85 % warm; ~2.5 heads tall; about 20 of 24 shots frontal. |
| T02 | Benchmark against the best 2D work | doing | | | `02_BENCHMARK.md` |
| T03 | Owner's-eye checklist | doing | | | `03_OWNER_EYE.md` + frame-critic `references/OWNER_EYE_CHECKLIST.md` |
| T04 | One switch for everything approved | todo | | | |
| T05 | True turnaround views | todo | | | |
| T06 | A body that bends like a body | todo | | | |
| T07 | Proportions and an adult face option | todo | | | |
| T08 | A full cast for any story | todo | | | |
| T09 | Arms that cannot go wrong + clip detector | todo | | | |
| T10 | Hands, round two | todo | | | |
| T11 | Faces, round two | todo | | | |
| T12 | Clothing, hair and beards that behave | todo | | | |
| T13 | A complete locomotion suite | todo | | | |
| T14 | Acting: story poses + hero moment | todo | | | |
| T15 | People touching people and things | todo | | | |
| T16 | Physics, round two | todo | | | |
| T17 | Animals | todo | | | |
| T18 | Hero sets and era kits | todo | | | |
| T19 | Period prop kit with object cards | todo | | | |
| T20 | Nature, water, sky, weather round two | todo | | | |
| T21 | Light and colour that tell the story | todo | | | `tools/qa_hue.py` already exists (made in T01) |
| T22 | Living world, round two | todo | | | |
| T23 | Camera, round two | todo | | | |
| T24 | Animatic first, then build | todo | | | |
| T25 | Words and graphics on screen | todo | | | |
| T26 | Effects and the one spectacle beat | todo | | | |
| T27 | The script engine, round two | todo | | | |
| T28 | Hook lab + packaging | todo | | | |
| T29 | The analytics loop | todo | | | |
| T30 | Sound, round two | todo | | | |
| T31 | The narrator's performance | todo | | | |
| T32 | The QA super-suite | todo | | | |
| T33 | Skills, rules and prompts in order | todo | | | |
| T34 | The proof | todo | | | |
| T35 | The channel as a whole | todo | | | |

## Waiting on the owner
- (nothing yet)

## Notes for the next chat
- Render stills for many comps at once: `GL=angle node tools/stills_multi.mjs out/ultra/<task> 0.6 Comp:10,80 Other:0`.
- Grep over the whole repo is slow on this PC (OneDrive). Search inside `src/<folder>` or use a node script.
- Git on this PC has no user name set: commit with `git -c user.name="PC render session" -c user.email="$(git log -1 --pretty=%ae)" commit …`.
