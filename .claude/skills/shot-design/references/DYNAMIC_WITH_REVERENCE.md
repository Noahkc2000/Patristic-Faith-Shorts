# Dynamic with reverence: energy without breaking the holy-figure rules

## What to do (ten lines)

1. A holy figure in the frame (Christ, His mother, a saint, an angel) limits the CAMERA. It does not limit the SHOT before it or after it.
2. Never on a holy figure: punch-in, whip pan, shake or handheld, a tilted horizon, a high angle looking down, a dolly zoom.
3. Allowed on a holy figure: hold, slow push in, pull out, pan with, a small arc, tilt up, rack focus, follow, enter by a doorway.
4. A move with a holy figure lasts 1.2 s or more, travels 2.0 m a second at most, pushes in 1.2 m at most, arcs 15 degrees at most.
5. The home frame is level, or up to 12 degrees low. Never from above.
6. Camera energy with a holy figure in frame stops at 5 of 10. The story may be at 9. The gap is carried by the six ways below.
7. Put the fast camera on the WITNESS: the crowd, the soldier, the sick man, the sea. Then cut to the holy figure, held.
8. Stillness is the strong move. In a video that moves, the one frame that does not move is where the eye goes.
9. `python tools/camera_pick.py plan <video>` applies these limits by itself. `python tools/camera_pick.py check <video>` fails a plan that breaks one.
10. In doubt, the shot is treated as holy: the safe side. Write `"holy": "none"` only when no holy person is in the picture.

## Where the numbers are

One place: `docs/ideas/camera_sequences.json`, key `holy_limits`. The moves a holy shot may use: `docs/ideas/camera_when.json`
(`"holy": true` on a move or an angle). The rules themselves: `CLAUDE.md` section C and section 11. This page adds no rule. It says
how to make a strong video inside them.

## Six ways to carry energy when the camera must be calm

| Way | What is done | Why it works |
|---|---|---|
| 1. The witness moves | The fast, close or shaken shot is of someone ELSE: the crowd pressing in, the hand reaching, the storm. Then a cut to the holy figure in a held frame | The cut carries the energy across. The calm frame reads as authority, not as a slow video |
| 2. The world moves | Cloth, water, dust, flame, a crowd crossing in front of the lens. The holy figure and the camera are still | Motion in the frame is motion to the eye. Pattern: Still Person, Moving World |
| 3. The cut gets faster | Shots of 1.2 to 1.8 s around the holy shot, which itself runs 3 s or more | Rhythm is energy. The long shot is felt as weight |
| 4. The light changes | Light from behind or above grows, a shadow lifts, the colour of the scene turns warm | A change of light is an event with no camera move at all (and it is never a ring or disc at the head) |
| 5. The size changes by a cut | Wide, then medium, then close, each a hard cut on the same axis. Never one fast push | The viewer arrives at the face without the camera ever rushing at it |
| 6. The low frame | Level or up to 12 degrees low, long lens, the figure central | Height gives rank without any move |

## What each limit means in a shot

- **1.2 s or more.** A move needs time to start and to come to rest. Shorter reads as a jolt.
- **2.0 m a second.** A person walks at about 1.4. Following a walk is fine. Rushing is not.
- **A push of 1.2 m.** From a medium shot to a medium close shot. Not from wide to the eyes.
- **An arc of 15 degrees.** Enough to show depth and the space behind. Not a circle round the figure.
- **12 degrees low.** Enough to look up. More starts to distort the face.

## The home pattern for a holy act

The Hand and the Witness (see `SEQUENCES.md`): the holy figure seen whole and still; the hand; the witness's face (this is where the
strong move goes); the result; the holy figure again, held. The owner of the hand is seen before the hand.

## Not proven

- No number here was tested on viewers. They come from our own rules, from film practice, and from what the rig can do.
- The limit of 5 for camera energy is our judgement, set so that every allowed move fits under it.
- Whether a calm holy shot holds viewers as well as a moving one is not known. The faith video will be the first measured.
