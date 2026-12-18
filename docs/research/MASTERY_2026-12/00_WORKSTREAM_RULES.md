# Mastery upgrade (owner brief, December 2026) — rules every workstream follows

## The owner's brief (summary, his words quoted where it matters)
The owner (a beginner; write every doc in plain, simple sentences) wants the Christian channel to feel like the viewer
"stepped into my video for a moment and become somewhat fixated and immersed in it visually and by the neat realism of my
animations in my signature look as it is now". He asked for:
1. **Living, immersive places** — a city shot should feel like you are in it: people walking by, things happening, enough in
   the shot to feel there; an APPROPRIATE amount per place (not packed); Claude must judge when and how much to add
   (extras, bystanders, structures, items, details, background movement — e.g. two people talk while a boat moves on the
   water behind them). Background objects detailed and correctly fashioned like the foreground ones; texture quality (water!).
2. **Hands, fingers, arms** — "hands can be too big … just not pleasing"; hand and arm positions "not correct or realistic
   at all or super awkward"; hand and finger movement and physics completely correct, from the viewer's perspective.
3. **Mannerisms + all human movement** — complete knowledge of mannerisms and arm movements; "I need these people to move
   how people move … make sure of it afterwards".
4. **Faces** — a dense deep dive on how every facial feature works and how to code it smoothly.
5. **Sound** — get as many additional sounds as possible; research professional sound design and when to use what,
   especially for a Christian channel; whatever makes viewers more engaged, entertained and present.
6. **Cinematography** — what would make the channel's camerawork exceptional above others; every crucial, game-changing
   aspect of filming.
He said: research hard online, find code and comparisons, download what is needed (only ask if illegal or truly needs his
permission), spend hours, don't stop until mastered, one task at a time at 100 % effort.

## Hard rules for every workstream
- **Signature look stays.** 2D storybook rig characters (`src/characters/Person.tsx` via `CharacterRig` / `ActingPerson`)
  inside stylized toon/painted 3D or 2D sets. Improve realism of MOTION, PROPORTION and DETAIL inside that look — never
  photoreal, never a new art style.
- **Defaults never change.** Every new behaviour is OPT-IN (a new prop, a new `CharacterStyleContext` field, a new
  component, a new preset). Old videos must re-render pixel-identical. PROVE it: render one still of an existing
  composition (e.g. `GoliathVideo` frame 400, `EngineTest`, or the comp you touched) before and after your change and
  compare with ffmpeg/python (mean abs diff = 0). Say in your report which frames you compared.
- **Verify by eye.** Build a QA composition for your workstream (register it in `src/Root.tsx`), render full-size stills
  with `node tools/stills.mjs <Comp> <NEW folder under out/mastery/> <frames> 1`, LOOK at them with the Read tool, fix what
  is wrong, re-render. Never report something as working that you have not looked at.
- **Research is real.** Use WebSearch / WebFetch (or the web-fetch agent) for real sources: anatomy, biomechanics papers,
  animation books/talks (Williams' Animator's Survival Kit, Disney/Pixar/Ghibli/Arcane/Klaus talks, GDC talks), film
  craft. Cite them (title + URL) in your docs. Prefer measured numbers over opinions. Free code/data (MIT/BSD/CC0/
  CC-BY, CMU mocap, etc.) may be downloaded into a NEW empty folder under `assets/` or `tools/third_party/` (git-ignore
  anything large); record its licence in `LICENSES.md`. Never anything non-commercial (e.g. BBC RemArc), ripped or pirated.
- **Shell:** Windows + Git Bash. Prefix Python with `export PATH="$PWD/.pyshim:$PATH" PYTHONIOENCODING=utf-8 PYTHONUTF8=1`.
  Renders: `npx remotion render <Comp> out/... --frames=A-B` (add `--gl=angle` for 3D comps). Type check:
  `npx tsc --noEmit -p .` (only report NEW errors in files you touched).
- **Hooks:** editing `src/*.ts(x)` triggers `.claude/hooks/code_check.py` — fix anything it flags.
- **Do not** commit, push, or touch git history (the lead session commits). Do not touch `voiceover/scripts/christian_war.txt`,
  `assets/LICENSES_polyhaven.txt`, `package-lock.json` or the git stash. Never commit raw audio (public/sfx*, public/*/audio,
  afa-sfx-private is a separate private folder `../afa-sfx-private`).
- **Christian-channel content rules still win:** reverence guard on holy figures (no squash/stretch, no goofy faces,
  no halos), no gore, no sub-bass thuds/risers on the Christian channel (owner 2026-12-12), Marcus voice never time-stretched.
- **Where to write:** research report in `docs/research/MASTERY_2026-12/<NN>_<topic>.md` (sources, numbers, decisions);
  the rules Claude must follow every video go into the matching SKILL (new skill folder under `.claude/skills/<name>/`
  with `SKILL.md` + `references/`, or a new reference file in an existing skill — say which); code under `src/engine/...`.
  Each SKILL.md starts with YAML front-matter `name:` + `description:` (when to load it) like the existing skills.
- **Report back** (≤ 500 words, plain): what you researched (top sources), what you built (files), how a scene uses it
  (one code example), what you verified and how (stills looked at, pixel-identical check), and anything left undone.
