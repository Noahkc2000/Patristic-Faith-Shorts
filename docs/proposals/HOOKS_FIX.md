# The automatic checks did not run on this PC: the fix (found 2026-12-24)

**DONE on 2026-12-24, on the owner's yes.** The three commands in `.claude/settings.json` fall back to `python`, `auto_qa.py` uses the running Python, and the router names owner-brief, fresh-eyes, phone-screen and thumbnail-lab. Each was run by hand exactly as the settings file runs it; `python tools/qa_router.py` passes 28 sample messages. They start in every NEW chat (a chat that is already open keeps the hooks it started with). The rest of this page is the record.

## What is wrong
Three helpers are meant to run by themselves in every chat:

| Helper | What it does | When |
|---|---|---|
| `skill_router.py` | reads your message and names the skills to load | every message |
| `code_check.py` | checks scene code for known faults | every edit of a `src` file |
| `auto_qa.py` | runs the checks on a render | after every render |

`.claude/settings.json` starts each of them with the command `python3`. On this PC `python3` is an empty Microsoft Store
shortcut. It prints "Python was not found" and stops. So none of the three has run on this PC. The checks were only run
when a chat remembered to run them by hand.

## Why Claude did not fix it
Auto mode refuses any change to hook settings unless you ask for it by name. Claude tried three times on 2026-12-24 and
was refused each time, and did not go round it.

## The fix: three lines in `.claude/settings.json`
In each of the three `"command"` lines, replace

    python3 \"$CLAUDE_PROJECT_DIR\"/.claude/hooks/NAME.py

with

    if python3 -c \"\" 2>/dev/null; then python3 \"$CLAUDE_PROJECT_DIR\"/.claude/hooks/NAME.py; else python \"$CLAUDE_PROJECT_DIR\"/.claude/hooks/NAME.py; fi

(`NAME` is `auto_qa`, `code_check` and `skill_router`: lines 9, 19 and 30.) It uses `python3` where that works (the
cloud) and `python` where it does not (this PC). The form was tested by hand on this PC and prints the router's text.

Two small edits go with it:
1. `.claude/hooks/auto_qa.py` line 64: `'python3'` becomes `sys.executable`.
2. `.claude/hooks/skill_router.py`: name the new skills (owner-brief, fresh-eyes, phone-screen, thumbnail-lab).

## How to get it done
Say this in a chat: **"Edit .claude/settings.json so the three hooks run with python when python3 is missing, and fix
the two hook files."** That names the action, so auto mode lets it through.

## What changes for you when it is on
Every message gets a short list of skills to load. Every edit of a scene file is checked in about a second. Every
render is followed by the checks, which can add a few minutes after a long render. That is how it was designed.
