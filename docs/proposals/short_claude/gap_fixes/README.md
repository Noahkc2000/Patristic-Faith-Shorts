# Gap fixes: every current rule into the skill that needs it

Prepared 2026-12-24. **Nothing here has been applied.** Rule numbers are the ones in `../GAPS.md` part 1; "C" numbers are the
rows of part 2a, counted from the top.

## The counts

| What | How many |
|---|---|
| Rules that needed a home (30 "no" + 33 "pointer") | 63 |
| Placed through the tool | 2 (rules 10, 59) |
| Placed in the by-hand list | 60 |
| Already in a skill before this job | 1 (rule 69, outline widths: `scene-detail` section 1) |
| Rules I could not place | 0 |
| Guides that no skill named | 1 of the 10 is left: the pro channel audit, section 3. One pointer line, by hand (G01). The other 9 were named by today's changes |
| Contradictions marked | 20 of 23, with 34 pointers (3 through the tool, 31 by hand) |
| Contradictions already closed today | 2 (C01 over the shoulder, C07 lighting people) |
| Contradictions that need nothing | 1 (C23: the short file gives no number of steps) |

Why so much is by hand: `tools/apply_skill_fixes.py` may only touch the seven script and hook skills, four reference files,
`/engage` and `HOOK_MASTER_SKILL.md`. It refuses every other path on purpose. I did not change the tool.

## The files

- `A_rules.fix.txt` (2 changes) and `B_contradictions.fix.txt` (3 changes): the tool takes these.
- `BY_HAND.txt` (69 blocks in 30 files): the exact text and the exact place for everything the tool refuses.
- `check_by_hand.py`: says whether every by-hand block still fits. It has no way to write.

Every rule is word for word from `../rules/`. Words of mine around a rule only say its date, its source or which newer rule wins.
For a contradiction every old word stays; the pointer stands in front of it.

## How to apply

Changes to skills need the owner's own request. Then, from the project folder:

```
python tools/apply_skill_fixes.py --check docs/proposals/short_claude/gap_fixes/*.fix.txt
python tools/apply_skill_fixes.py --apply docs/proposals/short_claude/gap_fixes/*.fix.txt
```

Give the file names: without them the tool runs its own older folder. Last check: `SKILL FIXES: PASS  5 changes in 5 files
from 2 fix file(s); 0 do not fit`. The by-hand list: `BY HAND LIST: PASS  69 blocks in 30 files; 0 do not fit`.

Best order: these fixes first, then the switch in `../APPLY.md`.

## The by-hand list

The exact text and anchor of each block are in `BY_HAND.txt`, in this order.

| File | Blocks | Rows |
|---|---|---|
| `.claude/skills/staging-logic/SKILL.md` | 2 | R01, R30 |
| `.claude/skills/apostolic-shorts/SKILL.md` | 12 | R02+R03, R45+R47, R46, R31, G01, C04, C06, C17, C18 |
| `.claude/skills/object-truth/SKILL.md` | 2 | R04+R05, R58 |
| `.claude/skills/object-truth/references/OBJECT_CARDS.md` | 3 | R06+R12, R12 |
| `.claude/skills/animation-physics/references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md` | 1 | R06 |
| `.claude/skills/scene-detail/SKILL.md` | 4 | R07+R12, R16, R27+R28+R29, R61 |
| `.claude/skills/animation-physics/references/04_HOLDING_AND_CARRYING.md` | 2 | R08, R12 |
| `.claude/skills/sound-design/SKILL.md` | 1 | R09 |
| `.claude/skills/painted-light/SKILL.md` | 1 | R11 |
| `.claude/skills/object-truth/references/CASTING_PROTOCOL.md` | 1 | R13 |
| `.claude/skills/motion-lab/SKILL.md` | 1 | R14 |
| `.claude/skills/object-truth/references/ANIMAL_CARDS.md` | 4 | R15, C05 |
| `.claude/skills/apostolic-shorts/LESSONS.md` | 12 | R50, C09, C10, C11, C12, C13, C14, C15, C16 |
| `.claude/skills/shot-design/SKILL.md` | 1 | R38 |
| `.claude/skills/face-acting/references/EYES_AND_SPEECH.md` | 1 | R40+R41 |
| `.claude/skills/apostolic-shorts/references/THUMBNAILS.md` | 1 | R49 |
| `.claude/skills/phone-screen/references/PIPELINE.md` | 1 | R63 |
| `.claude/skills/creative-visuals/references/TECHNIQUES.md` | 1 | R68 |
| `.claude/commands/setup-account.md` | 1 | R71+R73+R74 |
| `BLENDER_PRO_PIPELINE.md` | 1 | R34-R37, R75-R81 |
| `.claude/skills/apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` | 1 | R34-R37, R75-R81 |
| `src/lore/01_biblical_figures_and_attire.md` | 2 | R51-R57, R64-R67, R51-R57 |
| `.claude/skills/stickman-videos/references/MASTER_SPEC.md` | 1 | R82-R85 |
| `.claude/skills/creative-visuals/references/CHECKLIST.md` | 1 | C02 |
| `docs/channel/UPLOAD_CHECKLIST.md` | 1 | C03 |
| `.claude/skills/apostolic-shorts/references/REALISM_STANDARD.md` | 1 | C08 |
| `docs/CHANNEL_DIRECTION.md` | 5 | C19 |
| `.claude/skills/stickman-videos/SKILL.md` | 2 | C20, C21 |
| `.claude/skills/stickman-videos/references/RIG_ENGINE_SPEC.md` | 1 | C21 |
| `docs/VIDEO_PIPELINE.md` | 1 | C21 |

One more, not a block because it is a hook: `.claude/hooks/skill_router.py` line 136 says `the MASTER STICKMAN SPEC (CLAUDE.md
end)`. After the switch it should say `the MASTER STICKMAN SPEC (references/MASTER_SPEC.md)`.

The two copies of `BLENDER_PRO_PIPELINE.md` are the same today. Change both, or they drift apart.

## Ten contradictions for the owner (nothing here settles them)

1. **Does a script wait for his yes?** `/engage` and the checklist stop for it. "Samples waived" and "decide, do not ask" say go on.
2. **Which idea list is first?** The checklist and the prompt library name the December growth list. The rules page names the Top 50, then Questions 50.
3. **Which upload checklist?** The build checklist names the one in the variation-engine skill. CLAUDE.md names `docs/channel/UPLOAD_CHECKLIST.md`.
4. **Blender lens opening.** The Blender rules say f/1.8 to 4.0. The realism standard says f/2.8 to 8.
5. **Blender test samples.** The Blender rules say 64 for a test and 128 to 256 for a final. The motion guide says 16 and 64 (cloud).
6. **Cross on old church domes.** The Orthodox rules say three-bar. The channel direction page recommends a plain Greek cross.
7. **The casting helper.** The code lists it with the switches waiting for his yes. The rules page says it is the rule for extras.
8. **The list of switches that are off.** The code has four new ones (eyes, rest, shoe, limb). The rules page has "bodies on twos" instead.
9. **A full-screen icon card for each saint.** The November look asks for one. No later rule names it, and the audit calls it retired.
10. **The Red Sea.** He set a sunny afternoon for Episode 1. The Bible notes say night, then dawn, and the later rule says match the account.

## Found on the way (not changed)

- `src/lore/04` (scene 22, Golgotha) asks for dark silhouettes. LESSONS (Prayer video, 2026-12-06) says never a silhouette for the
  Crucifixion, because our figures read as scarecrows. The newer one wins; the text for rule 68 says so, the lore file does not.
- `tools/key_frames.mjs` (rule 45) reads Episode 1 unless `WORDS=` names another word file. The new line says that.
- The NVIDIA driver and Blender 5.3.0 (rules 36, 37) describe the PC on 2 December 2026. Nobody has checked them since.
