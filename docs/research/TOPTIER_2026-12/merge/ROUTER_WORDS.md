# Words for the skill router, kept for later

2026-12-24. The router is `.claude/hooks/skill_router.py`. It is a hook file and was NOT changed: these are proposals from the checked notes, by
stage, for the Christian channel only. It does not run on this PC until `docs/proposals/HOOKS_FIX.md` is applied. After any change run
`python tools/qa_router.py` and add one sample message for each new stage.

**Trap for a NEW stage (`era`, `people`, `switch`):** the router looks up `names[s]` and `M[s]` for every stage it found. Add the stage to the
`names` list, and add the stage only when the channel is Christian (`not (x3d or jobs or stick)`), or a Jobs or 3D message crashes the hook. The
same labels go into `ST` in `tools/qa_router.py`.

## Stage `thumb` (from `02_verify.md`)

The test, in place of `\bthumbnail|banner|profile pic`. Plain "cover" is left out on purpose ("the hand covers his face"):

```python
if has(r'\bthumb(nail)?s?\b|\bcover (frame|picture|image)\b|which frame|words on the cover|shorts (tab|shelf)|banner|profile pic'): stages.append('thumb')
```

The words, in `C`:

```python
 'thumb': 'skill thumbnail-lab FIRST (`python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json` watches the finished video: six moments with words; judge them by eye, the rank does not choose; then `--check <png> --name <video>` must print PASS) · apostolic-shorts references/THUMBNAILS.md + src/components/ThumbKit.tsx (≤ 3 words, one lit face, no Orthodox cross, arms/props check at full size; drawn from scene code, never a blown-up frame)',
```

## New stage `era` (from `05_verify.md`)

After the `ref` line. Museum and reference words must NOT go to `ref`: that stage is for the owner's phone videos. "place", "hour", "setting" and
"look up" are left out: they are in too many ordinary messages.

```python
if has(r'\b(time period|era|century|centuries|medieval|middle ages|byzantine|reformation|victorian|1\d00s|what (did|do) (they|he|she|people) wear|what did (it|they) look like|period[- ]accurate|historical(ly)? accura\w*|reference (photo|picture|image|board)s?|museum|time of day)\b'): stages.append('era')
```

```python
 'era': 'ERA CARD FIRST: `python tools/era_card.py find "<story or year>"`, then show and traps (18 cards, src/lore/eras); a line marked A wins over older notes in NEW videos · `python tools/ref_board.py "<thing>" --era <id>` for real objects, looked at by eye · skill object-truth section 0 · skill scene-detail references/WORLD_CARD.md (period, place, light, camera, things, in that order)',
```

## Stage `build`, one addition (from `05_verify.md`)

```python
C['build'] += ' · NEW SCENE: the World Card (scene-detail references/WORLD_CARD.md) and the era card come before any set or costume'
```

## People (from `04_HANDOVER.md` part (b); `04_verify.md` itself proposes no router words)

NOT checked by the reviewer. `eyes`, `feet`, `bow` and `rest` are ordinary words: try them on the sample messages first.

- Any of: `puppet`, `stiff`, `wooden`, `robot`, `mirror`, `twin arms`, `staring`, `eyes`, `where he looks`, `looking at`, `elbow`, `shoes`,
  `feet`, `kneel`, `kneeling`, `bow`, `bowing`, `from behind`, `back view`, `standing there` adds:

```
PEOPLE: load animation-physics (with real-hands, body-language, face-acting as the shot needs) and walk the ONE-PAGE PEOPLE CARD
(animation-physics references/PEOPLE_CARD.md): five decisions before building, six tool runs on the draft, then head to feet by eye.
```

- `yes to`, `switch on` or `turn on`, together with a number from 1 to 12 or one of `step`, `pro look`, `turned`, `stance`, `age lines`, `cast`,
  `proportion`, `grown`, `cloth`, `gaze`, `rest`, `shoes`, `limbs`, adds:

```
A YES TO A WAITING LOOK: read docs/decisions/PENDING_SWITCHES.md, section "For Claude: what a yes turns on". Change ONE place
(src/engine/Lampstand.tsx: LAMPSTAND_PENDING to LAMPSTAND_APPROVED and the default), pin every finished video to its old look,
then GL=angle node tools/qa_golden.mjs must print PASS.
```
