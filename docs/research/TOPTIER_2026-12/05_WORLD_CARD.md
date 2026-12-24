# THE WORLD CARD

One page. For every new scene of a new video. Decide five things IN THIS ORDER.
Each step has one tool and leaves one line in `docs/<video>/cards.md`.

Why this order: the period decides the place. The place and the hour decide the light. The light decides where the
camera stands. Only then do you know which things are seen.

(Where this page should live: `.claude/skills/scene-detail/references/WORLD_CARD.md`, with one pointer line at the
top of each of the nine world skills. Auto mode blocked my writing under `.claude/skills`, so the page is kept here
until the owner says yes. See `05_HANDOVER.md`.)

## 0. PERIOD (before the five)

- `python tools/era_card.py find "<story or year>"`, then `show <id>` and `traps <id>`.
- No card fits? `python tools/era_card.py template --id <id> --name "<name>"`, fill it, `check <id>` must PASS.
- It leaves: `ERA: <id>` and the traps that matter for this video.

## 1. PLACE: where, which season, who is there

- Take it from the text first: the place, the season, every person the text names or implies. Give the verse.
- One of the nine ready places? `heroSet('<id>')`: nazarethHouse, bethlehemCave, upperRoom, galileeShore, synagogue,
  cityStreet, templeCourts, golgotha, gardenTomb. Read its card: `npx tsx tools/qa_sets.ts --card <id>`.
- Outdoors with a wide view? `<LandscapeShot spec={{land, season, month, sunHour, heading, air, wind}} />`.
- A new place? Build it from `src/engine/sets/Kit.tsx` with the era card open.
- It leaves: the WHEN / WHERE / WHO block, each line with its verse or source.

## 2. HOUR: one hour for each shot

- Where the text is silent, pick the likeliest hour and say it is our choice.
- Every window, sky, lamp and shadow in the shot agrees with that hour.
- The hour is also the colour. Write the colour script now: 3 to 5 acts, `checkColourScript`, saved as
  `docs/<video>/colour_script.json`. A filter alone is refused: change the hour, place, weather, light or costume.

## 3. LIGHT: one source, one plan

- Name the ONE source: sun, low sun, overcast, dusk, moon, lamp, candle, torch, fire or window. Say where it is.
- A 2D shot: `lightPlan({view, when | from | near})`. A 3D set: `lightPlan3({cam, key})` or `lampPlans3({cam, lamps})`.
- Wrap every person in `<Lit plan at>`. Never also give a person `light`, `rim` or `formLight` by hand.
- Check: `npx tsx tools/qa_light.ts`. On the draft:
  `python tools/qa_hue.py draft.mp4 --script docs/<video>/colour_script.json --strict`.

## 4. CAMERA: after the light

- The lit side decides which side to film from. A ready place has five saved angles: start there.
- Plan every shot in the animatic before any scene code:
  `npx tsx tools/make_animatic.ts docs/<video>/animatic.json --render`.
- Take every number from one file: `src/engine/camera/CameraStd.ts`. This figure's eyes are 1.5 m up.
  Picture heights: full 3.8 m, medium 3.0 m, medium close 2.3 m, close 1.9 m.
  An over-the-shoulder camera stands 3 m back with a long lens.
- Use the HEIGHT of the frame: something near at the bottom, the person in the middle, the place above.
  Never a row of people. Every move has a reason.
- Check: `python tools/qa_camera_plan.py --name <video>`.

## 5. THINGS: last, and only what belongs

- Every object on screen for a second or more: `python tools/ref_board.py "<thing>" --era <id>`. LOOK at the
  sheet. Then write the object card from the real objects (skill `object-truth`).
- From the shelf when it is there: `npx tsx tools/qa_props.ts --list`, then `<KitProp>`, `heldKit(id)`, `propChar3`.
- Fill a room with `scatterRoom(place, seed, room)`. It may give a sparse room. That is allowed.
- People who are not named figures: `castPerson`. Background life: `planCrowd`. It may say QUIET.
- Size to the body and the hand, never to the head. 400 rig units are 1 m. 1 cm is 4 units.

## Then look for the six world faults (every draft, by eye, at full size)

1. A person painted over something he stands behind: a sill, a table, a tent.
2. A thing that does not read as its kind in one second at phone size.
3. A door, step, floor, lamp or prop that changes between cuts.
4. A street, wall or floor that ends in nothing.
5. Two hours in one room: a starry ceiling beside a daylight window.
6. Light with no shape: no shadow with a direction; a lamp-lit room as bright in the corner as at the flame.

## Honest limits of this card

- It is an order of work, not a check. Each step's own tool does the checking.
- The ready places and the prop shelf cover the first century best. For another period the era card and the
  reference boards carry the work, and the place is built from the kit.
