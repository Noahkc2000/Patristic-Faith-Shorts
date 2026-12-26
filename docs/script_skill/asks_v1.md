# ASKS: script_skill v1

Made by `tools/asks.py`. The note is below word for word, cut into numbered pieces. Every piece must belong to an
ask (or be listed under NO ASK with a reason). Fill in each ask AFTER looking at its strip of frames, BEFORE any fix.
Gate before delivery: `python tools/asks.py check script_skill --version v1`. Guide: `.claude/skills/owner-brief/SKILL.md`.

## THE NOTE, word for word

[S1] Create a comprehensive, master-level scriptwriting skill file at `.claude/skills/human-retention-scriptwriter/SKILL.md` and update `CLAUDE.md` so you automatically load and strictly enforce this skill whenever I ask you to research, outline, write, or revise any video script.

[S2] Encode every rule below as an unbreakable hard constraint.

[S3] Do not summarize or water down any section when writing `SKILL.md`:

[S4] also let know how long you think this will take as an estimate Update `.claude/skills/human-retention-scriptwriter/SKILL.md` by adding Section 9 below.

[S5] Do not alter Sections 1–8; append this as a modular tone controller so humor is deployed selectively and visually rather than forced:

## NO ASK (pieces that ask for nothing, each with the reason)

(none: every piece is an ask)

## THE ASKS

Kinds: FIX (change it) | CHECK (look, then decide; say what was found) | IF (do it only if the condition holds; say
which way it went) | QUESTION (answer it in plain words FIRST in the reply) | KEEP (must not change) |
SWEEP (look everywhere for more; say what was looked at) | STANDING (a rule for every video: save it) |
HOW (an instruction about the way of working: obey it, close it with FOLLOWED).
Status: DONE | ANSWERED | KEPT | NOT DONE | RULE SAVED | FOLLOWED.

### A1 | FIX + STANDING | no time given (the skill file)
pieces:      S1
he said:     "Create a comprehensive, master-level scriptwriting skill file at `.claude/skills/human-retention-scriptwriter/SKILL.md`"
strip:       (none: no time in this piece)
sees:        No such skill exists. Script rules are spread over retention-script, christian-storytelling-master, instant-question and scholar-script, with older numbers (under 12 words a sentence, 157 words a minute, 30 to 55 s, a payoff every 15 s).
measure:     Before writing: read how a skill file is built here, and find every older line the new rules touch (the rules page, the two script skills, the script card, the story check).
same fault:  Every place that states a script number: docs/RULES_CURRENT.md, CLAUDE.md section D, the two older script skills, docs/ideas/SCRIPT_AND_HOOK_CARD.md, docs/VIDEO_PIPELINE.md, tools/qa_story.py.
done when:   The skill file exists with his nine sections in the right order, a checker that enforces the measurable rules, and no older page that contradicts it without a pointer.
status:      RULE SAVED
proof:       .claude/skills/human-retention-scriptwriter/SKILL.md; saved to .claude/skills/human-retention-scriptwriter/SKILL.md (350 lines; checker tools/qa_human_script.py, self-test 196 of 196; the example script prints RESULT: PASS)
told him:    The skill is made. Your nine sections are in it word for word, and a checker tool reads 18 kinds of fault in a script.

### A2 | STANDING | no time given (CLAUDE.md: load it by itself and enforce it)
pieces:      S1
he said:     "update `CLAUDE.md` so you automatically load and strictly enforce this skill whenever I ask you to research, outline, write, or revise any video script"
strip:       (none: no time in this piece)
sees:        CLAUDE.md opens with two mandatory blocks (the hook rule, the story rule). A third block of the same kind is what makes a rule load in every chat. Section D still said "Length 30 to 55 s".
measure:     Read the two existing blocks and the length line; check after the edit that the file still opens with them.
same fault:  The automatic helper (.claude/hooks/skill_router.py) and the /engage command (.claude/commands/engage.md) should name the skill too.
done when:   CLAUDE.md has a MANDATORY SCRIPT RULE block and the length line agrees with it.
status:      RULE SAVED
proof:       CLAUDE.md; saved to CLAUDE.md ("MANDATORY SCRIPT RULE (every channel, owner 2026-12-26)") and docs/RULES_CURRENT.md ("Added 2026-12-26: the script rule"); .claude/hooks/skill_router.py (python tools/qa_router.py: PASS, 40 messages) and .claude/commands/engage.md (step 5a0)
told him:    CLAUDE.md now orders it for every script, on every channel. After your "Yes, edit both", the automatic helper and the /engage command name the skill too.

### A3 | HOW | no time given (hard rules, nothing shortened)
pieces:      S2, S3
he said:     "Encode every rule below as an unbreakable hard constraint. Do not summarize or water down any section when writing `SKILL.md`"
strip:       (none)
sees:        His pasted text arrived out of order: parts of sections 2, 3 and 4 were mixed, one line held two rules glued together, and one sentence was cut in two.
measure:     A script, not my eyes: every line of his message is looked for in the skill file.
same fault:  All nine sections, and the two calibration examples.
done when:   The proof script prints PASS and the nine sections stand in order 1 to 9.
status:      FOLLOWED
proof:       docs/script_skill/verbatim_check.py (prints "74 rule lines of the owner looked for ... VERBATIM CHECK: PASS")
told him:    Every one of your lines was put back in the right order by a script, never retyped. A proof script confirms all 74 rule lines are there.

### A4 | QUESTION | no time given (how long)
pieces:      S4
he said:     "also let know how long you think this will take as an estimate"
strip:       (none)
sees:        A question. It was answered first, before any work.
measure:     The clock at the end against the estimate.
same fault:  (none)
done when:   He has the estimate and the real time.
status:      ANSWERED
proof:       the first line of the first reply: "Time estimate: about 35 to 50 minutes."
told him:    I said 35 to 50 minutes at the start. The real time is in the delivery message.

### A5 | FIX + KEEP | no time given (section 9, sections 1 to 8 untouched)
pieces:      S4, S5
he said:     "Update `.claude/skills/human-retention-scriptwriter/SKILL.md` by adding Section 9 below. Do not alter Sections 1–8; append this as a modular tone controller so humor is deployed selectively and visually rather than forced"
strip:       (none)
sees:        Section 9 is a switch: on with a tone tag or a story of human folly, off for martyrdoms, sacred mysteries, tragedy, judgment or a REVERENT tag.
measure:     The same proof script covers section 9; the checker has a tone check (H18).
same fault:  The channel's older humour line ("light comedy on animals/props only") and the reverence guard.
done when:   Section 9 stands after section 8, word for word, and sections 1 to 8 are unchanged.
status:      DONE
proof:       .claude/skills/human-retention-scriptwriter/SKILL.md; docs/script_skill/verbatim_check.py prints PASS for sections 1 to 9 in order
told him:    Section 9 is added after section 8, word for word. Sections 1 to 8 were not touched. A holy figure is never the joke in any tone.
