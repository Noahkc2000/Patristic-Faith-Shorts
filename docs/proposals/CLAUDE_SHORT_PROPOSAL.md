# PROPOSAL (not in use): a shorter, ordered CLAUDE.md

**Status: a proposal for the owner to read. Nothing has been replaced. `CLAUDE.md` in the project folder is unchanged.**

## Why

`CLAUDE.md` is read at the start of every chat. Today it is 246,000 letters long (about 1,500 lines). Three things follow:

1. It costs usage in every chat, before any work starts.
2. New rules were added at the top for three months, so the same subject is ruled in several places (captions in five
   places, the hook line's length in three, sound under the hook in three). The winner is written in
   `docs/RULES_CURRENT.md`, but an old line can still be read first.
3. Long blocks describe HOW a tool works. That belongs in the tool's own guide, which is read only when the tool is used.

## What the short file does

- Keeps every rule that must be known BEFORE any work starts, in the order the work happens.
- Points to one place for everything else: the build checklist, the current-rules table, the skills and the guides.
- Is about 13,000 letters: one twentieth of today's file.

## What happens to the rest (nothing is deleted)

| Today in CLAUDE.md | Where it would live |
|---|---|
| The 31 "Ultra" blocks (one switch, hands, walks, sets, props, light, camera, words, sound, voice ...) | Already written in full in `docs/research/ULTRA_2026-12/` and in the skills. The short file keeps one line each. |
| The Corrections log (about 130 dated entries) | `docs/CORRECTIONS_LOG.md`, same text, same order. Lessons are also in `.claude/skills/apostolic-shorts/references/LESSONS.md`. |
| The old Style Bible, "Animation Standards v2", the Episode 1 rules | `docs/archive/CLAUDE_FULL_2026-12-20.md` (a full copy of today's file, kept for ever). Where they still win they are in `docs/RULES_CURRENT.md`. |
| The Stickman specification (the channel is paused) | The stickman-videos skill already holds it. |
| Blender, image generation, machine notes | `docs/3D_AND_MACHINE_NOTES.md`; the 3D channel's skill has its own copy. |

## The risk, said plainly

A rule that is only in the long file and in no skill, guide or table would stop being read at the start of a chat.
Before switching, each of the 130 corrections should be checked against the skills (a half-day job, not done yet).
The safe way to try it: keep the long file as it is for one new video, give the short file to a second chat on the
same video's plan, and compare what each chat misses.

## How to say yes

"Use the short CLAUDE.md" = Claude makes the full copy in `docs/archive/`, moves the Corrections log to its own file,
checks the 130 corrections against the skills, and then puts the text below in `CLAUDE.md`. Until then nothing changes.

---

# THE PROPOSED TEXT

```markdown
## MANDATORY PRE-VIDEO EXECUTION RULE
Whenever I ask you to create, write, plan, edit, or render ANY video, Short, scene, or Remotion animation, you MUST
FIRST read `HOOK_MASTER_SKILL.md` in full before writing any script or code. You are strictly required to output the
`[3-SECOND HOOK AUDIT]` first (it covers 0 to 7 s) and apply every rule from `HOOK_MASTER_SKILL.md` to frames 0-90
without me needing to remind you.

# Lampstand (Patristic / Apostolic Faith Animated): YouTube Shorts in Remotion

The owner is a beginner: explain what you are doing in plain, simple sentences.

## 1. Where the rules are (read in this order)

1. `docs/RULES_CURRENT.md`: topic by topic, which rule WINS. An older line anywhere else loses to it.
2. `docs/BUILD_CHECKLIST.md`: the ONE list from idea to upload. `python tools/checklist.py <video> --comp <Comp>`
   prints what is done, what is missing and what is next. Follow it; say out loud when a step is skipped and why.
3. The skill router (a hook) reads every message and names the skills to load. Load them and say which.
4. A skill's own guide wins on HOW to use its tool. Guides for the 2026-12 upgrade: `docs/research/ULTRA_2026-12/`
   (`PROGRESS.md` first).
5. `docs/CORRECTIONS_LOG.md`: every correction the owner has given, by date. Add each new one there AND to the
   skill it belongs to (`.claude/skills/apostolic-shorts/references/LESSONS.md` for video lessons).

## 2. The channels (never mix their rules)

- **Christian channel, "Lampstand"** (the default). For EVERY Christian, never labelled Orthodox:
  `docs/CHANNEL_DIRECTION.md`. Skills: channel-vision first, then apostolic-shorts and the ones the router names.
- **Jobs channel** ("the other channel", "the fable channel"): skill jobs-channel and its four companions only.
- **Hard to Fathom** ("3D channel", "Linchpin"): skills zack-style-3d and viral-idea-hunter only.
- **Stickman**: paused. Only when the owner names it.
Shared TOOLS may gain options; their default output never changes. Never carry a look or a rule across channels.

## 3. What never bends (Christian channel)

- **Order of loyalties:** truth, reverence, clarity, then engagement. An honest hook only.
- **The four aims:** the viewer works it out with us; is entertained; is taught clearly and precisely; through the
  owner's perspective (Orthodox in substance, never labelled).
- **Reverence:** no halo, ring, disc or glow centred on any head. Christ, the Theotokos, saints and angels are never
  goofy, grinning, mocked or drawn in slapstick; they pass `holy` (the reverence guard wins over every preset). No
  punch-in, whip, shake, worm's-eye or tilted camera on a holy figure, and no high angle looking down on one. God the
  Father is never drawn as a man. No gore, no violence against children, no degrading imagery. Scene light changes
  brightness only: skin never changes colour.
- **Accuracy:** every claim is in the claim ledger with its source and how sure we are; wording as strong as the
  evidence and no stronger. Every person on screen has a casting card, every focal object an object card, every place
  its era. Cast people at their age AT THE SCENE.
- **Clarity:** one message; the WHY of every event said; every parallel named; no bare "it". A stranger must be able
  to say the message back after one hearing.
- **Hidden ending:** the answer is the LAST line. No wrap-up words, no fade, no held tableau; the last frame runs
  into frame 1. Once the question is answered, no second question in the last 12 seconds.
- **Sound:** the voice alone under the hook sentence. Never a deep thud or a sub-bass hit. What is seen is heard, at
  the moment it happens, never early. Master -14 LUFS, true peak -1 dBTP or lower. Never time-stretch the narrator.
- **Old videos never change:** everything new is opt-in. After ANY edit to a shared rig or engine file,
  `GL=angle node tools/qa_golden.mjs` must print PASS.

## 4. The path of a video (detail: the build checklist)

A. **Idea and script.** A famous story anyone gets in one second, with a hidden detail. Claim ledger, the shape log
   (no two videos alike), the script as a shot table (`qa_script.py` 85 or more), a stranger test
   (`cold_reader.py`), the first 7 seconds scored (`hook_scorecard.py` 85 or more), five first frames and a logged
   prediction (`hook_lab.py`), then the gate (`script_gate.py`) shown to the owner. Length 30 to 55 s, chosen per idea.
B. **Plan the picture. No scene code yet.** The animatic (`make_animatic.ts`), a picture for every line from more
   than one kind, the camera checks on the plan, the colour script, ONE hero moment and ONE spectacle.
C. **Voice.** The performance sheet goes to the owner with the plain script; three takes; the take picker; cuts only
   inside silence. Voice: Marcus `C9fbwSpEaejywLWx722Z`, model Eleven v4. The owner records; generating voice through
   the API costs his credits and is never done without asking.
D. **Build.** People through the ONE switch (`src/engine/Lampstand.tsx`). Start from the kits, never from an empty
   file (section 5). After each scene, look at full-size stills and fix what a rule already covers without asking.
E. **Check and finish.** `bash tools/render_qa.sh`, the rig audit, `python tools/qa_all.py <mp4> --comp <Comp>`, the
   owner's-eye checklist, a 1-fps sheet of the WHOLE video, master, `qa_all.py --final`. Deliver with a short
   "Caught and fixed" list.
F. **Package.** Thumbnail (3 words at most, no Orthodox cross), title, a 1-2 sentence description with one sources
   line and 3 hashtags, the pinned comment with full sources and one honest question, the upload checklist and the
   disclosure boxes. Log the video in the opener, engagement and variation logs.
G. **After the upload.** The owner's numbers go into `docs/<video>/stats.json` (`yt_stats.py`), the curve is read
   beside what was said and shown (`retention_sheet.py`), ONE change goes to the next video. A belief becomes a rule
   after three videos agree. Never delete and re-upload a Short.

## 5. The kits (use these; never draw from nothing, never place by eye)

| For | Use | Guide (docs/research/ULTRA_2026-12/) |
|---|---|---|
| Every person | `LampstandStyle` + `LampRig` + `lampLook` | 04 |
| Extras, children, women | `castPerson`, `castCrowd` (named figures: `src/lore/loreCast.tsx`) | 12 |
| A hand that holds or touches | a plan from `src/engine/hands/TwoHands.ts` | 09 |
| A person touching a person or working a thing | `TouchScene` | 15b |
| Walking more than two steps | `planRoute` -> `routeAt` -> `locoRig` | 13b |
| The big story action | `StoryPoses`, one `HeroPlan` a video | 14b |
| Faces in a conversation | `conversation()` + `FaceBeats` | 08 |
| Things that fall, tip, break, pour, float | baked physics `bakeAt`, `Fluids`, `Float` | 16b |
| Animals | `planQuad`, `QuadAnimal`, `Creatures` | 17b |
| Nine researched places, five angles each | `heroSet` + `HeroSetShot` | 18b |
| Everyday objects (71, true size) | `KitProp`, `heldKit`, `scatterRoom` | 19b |
| Outdoor views | `LandscapeShot` (where, when, which way, air, wind) | 20b |
| Background people | `planCrowd` (it can say QUIET) | 22b |
| Camera | `src/engine/camera/CameraStd.ts`; every move says why | 23b |
| Words on screen, Scripture cards, captions | `src/engine/words/WordsKit.tsx` | 25 |
| The one spectacle | `src/fx/spectacle` | 26 |
| Action sounds | `src/engine/sound/Foley.ts` -> `planSound` | 30 |

**Built but OFF until the owner says yes or picks:** the light plan on figures, cloth simulation, turned views
(`yaw`), bodies that bend, `grown` / `adult` proportions and the adult face, women's long hair, lashes and child
bodies, face age lines and teeth, the longer step, stepped bodies. A LOOK change needs a sample sheet first.

## 6. Check and fix without being asked

Hooks run by themselves: `code_check.py` on every scene edit, `auto_qa.py` on every render. Fix every FAIL and every
real WARN, re-render only the changed frames, check again. Never ask the owner about a fix that follows a rule. A
check that passes is not the end: look at the picture (a number can pass while the picture is wrong).

## 7. Working with the owner

- Ask him only for: a yes to the script, the recording, a pick between look options, his sign-in or money, the upload.
- When he corrects something: fix it, add the rule to the Corrections log and the right skill, and check the same
  mistake everywhere else in the video.
- Make everything as if for a very large channel. New realistic people for every example, not the same cast.
- Commit and push finished work to `main` (pull --rebase first). Never rewrite or re-sign his commits; never
  force-push. The repository is public: never commit sound files, keys or his personal details.

## 8. Format and machine

1080x1920, 30 fps, Remotion 4 in `src/`. 400 rig units = 1 m. Renders need `--gl=angle` on this PC; never two renders
at once. Scenes start from phrases in the word timings (`tl.at("...")`), never from typed seconds. Never
`Math.random()`; never linear motion for anything alive or physical. Sound files live outside git
(`public/sfx_lib/`, `C:\Users\user\SFX_Library`). 3D and Blender notes: `docs/3D_AND_MACHINE_NOTES.md`.
```
