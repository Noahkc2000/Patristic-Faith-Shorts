# Secondary motion — what hangs, trails and swings (VerletChain recipes)

Rule: if it hangs from something that MOVES, simulate it (`chainAt`). If it only moves in wind, `clothWave`/`swayBend`
(PhysicsEngine) are enough. Never a hand-keyed sine wobble on something attached to a moving hand or body.

## Material numbers (`chainAt` options)
| Thing | n | real length | tipMass | damping | stiffness | notes |
|---|---|---|---|---|---|---|
| censer (thurible) chains | 10 | 0.6–0.7 m | 7 | 0.5 | 0 | `<HangingCenser>`; priest swings 0.8–1.0 Hz, ~25–35 rig units |
| church oil lamp (kandili) | 8 | 0.3–1.0 m | 9 | 0.45 | 0 | `<HangingLamp>`; flame stays upright; jolt the hook for quakes/doors |
| prayer rope (hanging part) | 9 | ~0.3 m | 2 | 2.2 | 0.15 | `<PrayerRopeHang>`; wool damps fast |
| tassel / tzitzit cord | 5 | 0.15–0.4 m | 1.5 | 3 | 0.2 | Pharisees' long tassels (`tasselLen`) on walks |
| belt / girdle end | 4 | 0.2–0.3 m | 1 | 2.5 | 0.4 | trails the hip on turns |
| rope lashing falling off a wrist | 10 | 0.5–0.8 m | 1 | 1.5 | 0.05 | pin both ends with `end`, release one, `floorY` |
| leather sling / reins | 8 | 0.6–1.5 m | 1.5 | 1.5 | 0.6 | reins: `end` = the bit, anchor = the hand |
| banner on a pole (top edge) | 6 | per banner | 1 | 2 | 0.3 | plus `wind` |
| Stickman scarf / backpack strap | 6 | 0.4–0.8 m | 1 | 2 | 0.3 | Stickman rig units per metre from its spec |

## Recipes
- **Anchor = the hand's SCREEN point**: `(s) => [x + hand(s)[0] * scale, y + hand(s)[1] * scale]` — the same function you
  give the rig, so the chain is always in the hand.
- **Start the sim before the shot** (`t0` = shot start, `warmup` 1.5 s) so it is at rest on frame 1 of the shot; a chain
  that falls into place on screen is a slip-up (qa_motion M4 catches it).
- **Impacts**: move the anchor/hook with a damped jolt (`34·e^(−5u)·sin(22u)` px) — the chain does the rest.
- **The held object rotates with the last segment** (`tipAngle`) — a bowl/lamp never stays upright while its chain swings.
- **Draw order**: chain behind the hand's fingers if gripped (draw the hand layer after), in front of the robe.
- REPLACED 2026-12-24 (see animation-physics/references/09_HANDS_MASTERY.md "2. Size — hands are sized to the FOREARM, never to the big head"): **Scale check**: the hanging object sized to the HAND (rig hands are oversized), the chain to real metres.
