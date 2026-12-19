# Ultra Upgrade — progress (prompt: `docs/prompts/ULTRA_UPGRADE_PROMPT_2026-12-18.md`)

A new chat that is given the prompt reads this file first and continues with the next task that is not `done`.
Status: todo · doing · done · blocked (say why). One line of what was learned per finished task.

| # | Task | Status | Date | Commit | Learned / where the report is |
|---|---|---|---|---|---|
| P3 | Part 3: read, render every test sheet, look at Goliath v3.3 | done | 2026-12-18 | (with T01) | Stills in `out/ultra/part3/`. Engines are real but many are shown with stick figures, not the rig. |
| T01 | Baseline and gap ledger | done | 2026-12-18 | (this commit) | `01_BASELINE.md`. 62 of 110 engine files never used in a video; 85 % warm; ~2.5 heads tall; about 20 of 24 shots frontal. |
| T02 | Benchmark against the best 2D work | done | 2026-12-18 | (T02–T04 commit) | `02_BENCHMARK.md`. 59-row scorecard with our values. Biggest gaps: pro rigs hold 5 drawn views (we have 2), bodies are held on poses and moved fast (we ease every frame), light on characters is planned shapes from colour keys (we have 0 keys). 12 ranked changes in Section C. |
| T03 | Owner's-eye checklist | done | 2026-12-18 | (T02–T04 commit) | `03_OWNER_EYE.md` + frame-critic `references/OWNER_EYE_CHECKLIST.md`. 127 kinds of mistake in 13 groups. Top repeats: wrong face for the moment (16 rounds), words on screen (14), bent-wrong elbows (12), props that read as something else (12). No tool looks at the SOLVED rig: build the rig probe first (§2.0). |
| T04 | One switch for everything approved | done | 2026-12-18 | (T02–T04 commit) | `04_ONE_SWITCH.md`. `src/engine/Lampstand.tsx` (LampstandStyle, LampRig, lampLook). Found round shoulders silently off in Christmas, Santa, Goliath. code_check warns in new folders. |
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
- Should the three finished videos with the missing round shoulders (Christmas, Santa, Goliath) be fixed if they are ever re-rendered? Default: leave them as published.
- Stepped bodies (hold each body drawing 2 frames, benchmark C2) is a LOOK change: needs a 5-second A/B sample before any use (planned inside T14).
- Three reference videos the owner admires, to measure the scorecard rows that have no published number.

## Notes for the next chat
- Order from here (prompt Part 8): the rig probe + T09 clip detector + T32 golden frames → T06 → T05 → T11 → T10 → T12 → T07 → T08 → movement → world/camera → story/sound → T33, T34, T35.
- The stills tool passes props as `'Comp:30:{"page":1}'`; rigs must be drawn INSIDE an `<svg>` (CharacterRig returns a `<g>`).
- Golden-frame seeds for T32 are in `out/ultra/t04/` (GoliathVideoV3 400 + 1150, SantaVideo 300).
- Render stills for many comps at once: `GL=angle node tools/stills_multi.mjs out/ultra/<task> 0.6 Comp:10,80 Other:0`.
- Grep over the whole repo is slow on this PC (OneDrive). Search inside `src/<folder>` or use a node script.
- Git on this PC has no user name set: commit with `git -c user.name="PC render session" -c user.email="$(git log -1 --pretty=%ae)" commit …`.
