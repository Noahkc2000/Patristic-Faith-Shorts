# Task 4 of 5: PEOPLE. Hand-over

Session `people`, 2026-12-24. This page is kept current while the work goes on. Lines marked **NOT YET** are still open.
State of this version: **version 1, written part-way** (the account's allowance stopped the session once; this page is what survives a second stop).

---

## 1. FOR THE OWNER

1. I looked at full-size frames of your four newest videos and counted every correction you ever gave. About 45 of every 100 corrections are about the drawn people. In the newest four videos it is about 68 of every 100.
2. Most of them are three things: arms and elbows, hands that do not really hold what they touch, and faces that do not fit the moment.
3. The ten weakest things about our people today, with pictures, are in `04_PEOPLE_DIAGNOSIS.md` (**NOT YET written out; the list itself is in section 7 below**).
4. I built four new looks. All four are OFF. Nothing in any finished video changed.
   - Eyes that show where they look (today every eye stares at the viewer).
   - Arms that rest like a person's (today both arms hang as mirror twins).
   - A shoe with a toe, a heel and a sole (today a dark oval).
   - An arm that is one limb with an elbow (today two tubes and a ball).
5. Eight older looks were already built and are also OFF, waiting for your yes. That makes twelve.
6. For each of the twelve there will be ONE picture from one of your own finished videos, before and after, with one sentence and my advice: `docs/decisions/PENDING_SWITCHES.md` (**NOT YET: the pictures are being rendered**).
7. What you must decide: yes or no for each of the twelve. That is all.
8. What is not proven: no viewer has seen any of this. Whether people watch longer because of it, only an upload can say.

## 2. FILES

Changed (all new behaviour is opt-in; defaults draw the same pixels as before):

| File | What |
|---|---|
| `src/characters/Person.tsx` | three opt-in looks read from the style: `gazeLook: 'read'`, `shoeLook: 'formed'`, `limbLook: 'formed'`; the probe now records where the scene aims the eyes |
| `src/engine/Lampstand.tsx` | `<LampstandStyle gaze shoes limbs rest>`; `<LampRig rest>`; `LampstandPreviewContext` (turn any switch on from outside a finished shot, for pictures only); `LAMPSTAND_PEOPLE2`; four new entries P1 to P4 in `LAMPSTAND_PENDING` |
| `src/Root.tsx` | two imports and two `<Composition>` lines added (`PeopleUpgradeSheet`, `PeopleDecisionShots`); nothing else touched |

New:

| File | What |
|---|---|
| `src/engine/motion/RestAttitudes.ts` | the rest attitudes: three ways free arms rest (hang, gather the robe, hand in the fold of the mantle), chosen by seed, never twins, changed every 7 to 11 s with a slow eased move |
| `src/sheets/toptier/people/PeopleUpgradeSheet.tsx` | test sheet, five pages: each new look today against with the switch |
| `src/sheets/toptier/people/decisionShots.ts` | the list of real-shot stills for the decision page |
| `src/sheets/toptier/people/PeopleDecisionShots.tsx` | plays one frozen frame of a FINISHED video per frame, as published and with one switch on |
| `docs/research/TOPTIER_2026-12/04_HANDOVER.md` | this page |

**NOT YET:** `04_PEOPLE_DIAGNOSIS.md`, `04_PEOPLE_RESEARCH.md`, `docs/decisions/PENDING_SWITCHES.md`, `docs/decisions/make_decision_sheets.py`, the new rows in `tools/qa_rig.mjs` and `tools/qa_acting.py`, the eight skills, the people card.

Commits: **none yet** (the rig edits wait for the golden check to print PASS).

## 3. FOR THE COORDINATOR (paste-ready text; drafts until this page says final)

### (a) One block for `CLAUDE.md` (12 lines at most)

```
#   PEOPLE, ROUND THREE (top-tier task 4, 2026-12-24; four new looks, all OFF until the owner's yes): about 45 % of all the owner's
#   corrections are about the drawn people (68 % in the newest four videos); the ten weakest things, with pictures:
#   docs/research/TOPTIER_2026-12/04_PEOPLE_DIAGNOSIS.md. New opt-in switches on the one switch (`LAMPSTAND_PENDING` P1 to P4):
#   `<LampstandStyle gaze="read">` (a clear look aside or up opens a sliver of eye-white, so eyes stop staring at the lens),
#   `rest="natural"` (free arms take a rest attitude by seed, never mirror twins; also `<LampRig rest>`), `shoes="formed"` (a shoe
#   with toe, heel and sole on everyone), `limbs="formed"` (a bent arm is ONE outline with an elbow, never two tubes and a ball).
#   To SEE any waiting switch inside a finished shot without editing the video, wrap the video in
#   `<LampstandPreviewContext.Provider value={{style, proportion, rig}}>` (comp `PeopleDecisionShots`). The owner's page, one
#   picture per switch: docs/decisions/PENDING_SWITCHES.md. On every draft with people follow the ONE-PAGE PEOPLE CARD
#   (.claude/skills/animation-physics/references/PEOPLE_CARD.md): `qa_rig.mjs` now also warns on a body tipped like a board, a
#   kneeling box, a closed hand with nothing in it and a back view without its beard; `qa_acting.py` prints twin arms and eyes
#   on the lens. Sheet: comp `PeopleUpgradeSheet`. Report and limits: 04_PEOPLE_RESEARCH.md, 04_HANDOVER.md.
```

### (b) Words for the skill router
**NOT YET final.** Draft: the words `puppet`, `stiff`, `wooden`, `twin arms`, `staring`, `eyes`, `where he looks`, `elbow`, `shoes`, `feet`, `kneel`, `bow`, `from behind`, `back view` in an owner message about a Christian video should add: "load `animation-physics` and follow `references/PEOPLE_CARD.md`".

### (c) Steps for the build checklist
**NOT YET final.** Draft: stage "check and finish", one step: "PEOPLE CARD: `node tools/qa_rig.mjs out/qa/<Comp>_probe.json --evidence 8` (new rows BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW) and `python tools/qa_acting.py out/qa/<Comp>_probe.json` (new rows A5, A6); then the card by eye. Leaves `out/qa/<Comp>_rig.json`."

### (d) Rows for `qa_all.py`
**NOT YET final.** Both tools already run inside `qa_all.py --comp`; the new rows ride inside the existing rows "rig audit" and "acting share" and are WARN only. No new row is needed unless the coordinator wants them listed apart.

### (e) Number changes proposed for files I do not own
**NOT YET.**

## 4. RULES THAT LOSE
**NOT YET** (comes from the audit of the eight people skills).

## 5. DOWNLOADS
None.

## 6. PROOF

| Check | Result |
|---|---|
| `npx tsc --noEmit -p .` with the rig edits | 0 errors (2026-12-24, first run) |
| `GL=angle node tools/qa_golden.mjs` | **running** |
| sheet `PeopleUpgradeSheet` rendered and looked at | **NOT YET** |
| decision stills rendered | **NOT YET** |
| new check rows, self-tests, two-video proof | **NOT YET** |

## 7. HONEST LIMITS, and what I would do next

The ten weakest things about our people (from full-size frames of Nicholas v5, the furnace v4, Goliath hook 7, Cana v5), most damaging first:

1. School-photo bodies: front-on, upright, both arms the same mirrored tubes.
2. The body is a box or a column with a ball on top; limbs have parallel sides.
3. Eyes always stare at the lens; you cannot read where anyone looks.
4. Adults have a toddler's proportions (about 2.4 heads tall); a man with no beard reads as a child.
5. One line weight everywhere (a paper-doll look).
6. The shading is one straight stripe down the body; no small shadows where parts meet.
7. Feet are dark ovals.
8. Arms have no elbow: a ball joint and square sleeve ends.
9. A kneeling or folded body reads as a sack or a box.
10. Cloth is a rigid board, and bodies never turn toward each other.

Which switch answers which: gaze (3), rest attitudes (1), shoes (7), limbs (8) are new. Of the eight older ones: bodies that bend (1), proportions and the adult face (2, 4), Pro Look (5, 6), the true turnaround (10), cloth (10). Number 9 has no switch: a folded body needs its own side-view drawing, and a check now warns when it is missing.

Limits of the four new looks (known before any picture was looked at; this list will grow):
- Gaze: the sliver of white opens only when the scene aims the eyes 0.2 or more aside or up; a small glance still shows nothing. Probes made before today do not record the aim.
- Rest attitudes: act only on arms the scene left free (no `hands`, `hold`, named pose, walk or back view). A hand that rests on cloth has no drawn fold under it. Holy figures only ever hang their arms.
- Shoes: only on long robes and on bare legs with the flesh look. A shoe on the far foot flips its direction in one frame when a turning body passes the half-way angle.
- Limbs: falls back to the old arm when a bone is drawn very short (an arm pointing at the camera).
