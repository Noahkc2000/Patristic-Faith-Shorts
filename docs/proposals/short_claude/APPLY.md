**DONE on 2026-12-24, on the owner's yes.** `CLAUDE.md` is the short file; the split was proved exact before and after (SPLIT OK). Seven correction lines of 2026-12-24 were then added at the end of `docs/rules/CORRECTIONS_LOG.md`, so that file is now longer than its part of the old `CLAUDE.md`. The undo below still works.

# How to switch (only after the owner says "use the short CLAUDE.md"; run in Git Bash from the project folder)
1. `git pull --rebase`, then `python docs/proposals/short_claude/verify_split.py` must print SPLIT OK. If not, CLAUDE.md has changed since: stop, fix the ranges in `split_rules.py`, run it, verify again.
2. `mkdir -p docs/rules && cp docs/proposals/short_claude/rules/*.md docs/rules/`
3. `cp CLAUDE.md docs/rules/CLAUDE_FULL_2026-12-24.md`
4. `cp docs/proposals/short_claude/CLAUDE.short.md CLAUDE.md`
5. `python docs/proposals/short_claude/verify_split.py docs/rules/CLAUDE_FULL_2026-12-24.md` must print SPLIT OK.
6. `git add CLAUDE.md docs/rules && git commit -m "short CLAUDE.md; the full rules are in docs/rules, word for word" -- CLAUDE.md docs/rules`

**Undo, one command:** `cp docs/rules/CLAUDE_FULL_2026-12-24.md CLAUDE.md` (then commit; `docs/rules/` can stay).
