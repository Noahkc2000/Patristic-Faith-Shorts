# ANIMAL CARDS — how the animals of the Bible world look and move (research pass 5, 2026-12-11)

Gap found: OBJECT_CARDS.md had no animals, and animation-physics covered only horses in depth (05_ACTIVITIES Part C).
Each card: silhouette · real size against a person (400 rig units = 1 m) · how it moves (with timing at 30 fps) · behaviour
· the tells that make it look wrong. Sources at the end; "common knowledge" items are marked (ck) and should be checked
against real footage before a close-up (motion-lab: film reference or study slowed video first).

## General quadruped rules (all hoofed animals)
- **Walk = 4 beats, lateral sequence:** left hind → left fore → right hind → right fore. The front legs run about half a
  cycle off the hind legs. Never all four legs moving at once; usually only ONE foot is in the air at a time.
- **Symmetry:** both halves of the cycle must match or the animal limps.
- **Head and neck:** in a walk the head nods down as each fore foot lands (strongest in donkeys and horses).
- **Overlap:** the head, ears and tail settle 2–4 frames after the body (follow-through).
- **Weight:** the belly sways side to side; hooves plant and do not slide (planted feet, contact shadow).
- Code: `quadrupedGait` in src/engine/PhysicsEngine.ts (walk/trot/canter/gallop).
- (2026-12-19) an animal's back anchors must follow the real back or a rider floats when it kneels; a short neck cannot reach the ground unless it swings from low on the shoulder.

## Donkey (the most common riding/carrying animal of Judea)
- **Look:** about 1.0–1.3 m at the shoulder (much smaller than a horse); long ears (about a third of the head length) that
  swivel separately; a dark stripe along the back and across the shoulders forming a cross (ck); a short upright mane; a
  tail with a tuft only at the end; a pale muzzle and pale rings around the eyes (ck).
- **Movement:** shorter stride and faster step rate than a horse; a strong head bob; sure-footed on rocky paths.
- **Behaviour:** stubborn = plants its feet and leans back, so the leader pulls on the rope with the arm straight. It
  brays with the head up and mouth open. The ears point at whatever it attends to.
- **Riding:** the rider sits further back than on a horse (over the hips) or side-saddle; feet hang close to the ground.
- **Tells (wrong):** horse proportions; a long flowing mane or tail; ears that never move.

## Sheep (fat-tailed Awassi type in the Levant)
- **Look:** a broad FAT TAIL hanging behind (the regional breed); a long face, drooping ears, a pale fleece that is
  dirty grey-cream (never pure cartoon white). About 0.7–0.8 m at the shoulder (ck).
- **Movement:** short quick steps, head low and grazing; when startled the whole flock bolts in one direction.
- **Flock behaviour:** sheep keep close together and follow the one in front; a shepherd leads from the front in this
  region (John 10:4 "he goes before them"); stragglers trot to catch up; the flock flows around obstacles like water.
- **Tells (wrong):** a single "cloud" blob; all sheep stepping in sync; sheep spaced evenly in a grid.

## Goat (black Syrian / Bedouin goat)
- **Look:** mostly BLACK or dark brown, long drooping ears, backward-curving horns, a short upturned tail, a beard on many.
- **Movement:** livelier and more independent than sheep; climbs rocks and walls; stands on hind legs to browse bushes.
- **Mixed flocks:** sheep and goats graze together (Matt 25:32 separates them) — mix them in one flock.
- **Tells (wrong):** white goats only; sheep-like flock-hugging.

## Camel (dromedary, one hump)
- **Look:** about 1.8–2.0 m at the shoulder; one hump; long curved neck; small head held high; thick padded two-toed
  feet that spread on sand; knobbly knee calluses.
- **Movement:** a PACE — both legs on the SAME side move together (left hind + left fore, then right hind + right fore),
  so the body rocks side to side. Slow, swaying, long strides.
- **Kneeling:** folds the front knees first (body tips forward), then the hind legs (tips back), then the front again; it
  rises hind end FIRST. The rider leans BACK while the front drops or the hind end rises (the saddle tips forward), and
  forward when it tips the other way — always against the tilt (ck).
- **Tells (wrong):** a horse's diagonal walk on a camel; two humps in the Middle East (that's the Bactrian of Central Asia).

## Ox (plough and cart)
- **Look:** heavy, short legs, deep chest, short horns; usually worked in PAIRS under a wooden yoke over the necks.
- **Movement:** very slow, heavy plodding walk, head low; (2026-12-24: the animal kit wins, 17b, 2026-12-19: OUT of step, the second ox starts on the other hind foot) the yoked pair walks in step.
- **Tells (wrong):** a single ox with a yoke; fast motion; a yoke on the back instead of the neck.
- (2026-12-19) two oxen in step look like one ox copied (start the second on the other hind foot) and must be turned a little toward the camera or one hides the other; a yoke bow on the shoulder reads as a horseshoe (pegs down the neck and a cord under the throat).

## Dove / pigeon (rock dove)
- **Look:** see the Trinity v3 rule: one-piece wings with notched primaries, scalloped secondaries, a fan tail, eyes on
  the sides, a short beak with a pale cere.
- **Flight:** the DOWNSTROKE is the power stroke and lifts the body; the upstroke is quicker with the wing partly folded.
  The body rises and falls with each beat and the head stays steadier than the body. Small birds rarely fly in a dead
  straight line. Takeoff: a crouch, a jump, and fast wide beats with a loud clatter; landing: the body tips up, the tail
  fans and the wings spread as brakes, feet forward.
- **Never** pause the wings at the top and bottom of the beat (looks mechanical). Code: `wingFlap` in PhysicsEngine.ts.

## Fish (Sea of Galilee: tilapia "St Peter's fish", sardines, barbel)
- **Swimming:** a travelling wave from head to tail; the amplitude grows toward the TAIL (roughly quadratic along the body),
  the head stays almost still. Fish swim in the direction they face; a school turns together with a small delay along it.
- **Out of the water:** a fish flops by bending its whole body into a C, then flips to the other side.
- **Tells (wrong):** the whole body rocking like a stiff board; the tail wagging with no wave through the body.

## Lion (Judean hills and Jordan thickets, now extinct there)
- **Look:** Asiatic-type lion; the mane is often smaller than an African lion's (ck). Shown for Daniel, Samson, David.
- (2026-12-19) a lion's mane is a ruff down the chest, not a sun round the face.
- **Movement:** shoulder blades rise and fall at each step; head low when stalking; a heavy, deliberate walk.
- **Reverence/violence:** never a mauling on screen; show threat by posture and shadow (CLAUDE.md §11).

## Dog (in the Bible world: half-wild street and herding dogs)
- **Look:** lean, short-coated, pale tan (Canaan-dog type), pricked ears, curled tail.
- **Movement:** a trot is the travelling gait (diagonal pairs); ears and tail show mood.

## Sources
- Gaits (pace = same-side legs together, camels): https://www.britannica.com/science/pace-animal-locomotion ·
  https://vanat.ahc.umn.edu/gaits/pace.html · Frontiers in Veterinary Science on dromedary gait:
  https://www.frontiersin.org/journals/veterinary-science/articles/10.3389/fvets.2023.1297430/epub
- Quadruped walk cycles: https://gamedeveloper.com/art/animating-four-legged-beasts ·
  https://learn.toonboom.com/modules/four-legged-walk-cycle-animation/topic/understanding-how-four-legged-animals-move ·
  https://schoolofmotion.com/blog/walk-cycle-reference-ultimate-list-for-animators
- Gait animation (Stephen Cunnane): https://mymodernmet.com/animal-gaits-animation-stephen-cunnane
- Bird flight: https://www.animationmentor.com/blog/tutorial-how-to-animate-birds-in-flight/ ·
  https://grail.cs.washington.edu/projects/flight/wu2003realistic.pdf · pigeon kinematics (J Exp Biol 201:655)
- Fish swimming: https://www.cs.ubc.ca/sites/default/files/tr/2001/TR-2001-19_0.pdf · https://arxiv.org/pdf/1812.02410 ·
  https://sites.harvard.edu/glauder/files/2022/02/DiSanto.Goerig.etal_.megakinematics.ALL_.2021.pdf
- Breeds of the region (fat-tailed Awassi sheep, black goats, dromedary): src/lore/03 and general references (ck where marked).

## Built animals (Ultra T17, 2026-12-19)

The cards above say what each animal IS. The moving, drawn versions now live in `src/engine/animals/`: donkey, horse, ox,
sheep, goat, camel, lion, dog (with real foot order and planted hooves), six birds, three Galilee fish, two vipers.
Use them for every animal in a new scene. How: `docs/research/ULTRA_2026-12/17b_ANIMALS_BUILD.md`. Period traps for tack
and riders (no stirrups, no nailed shoes, no horse collar, yoke on the neck, shepherd in front, one hump): its section 6.
Proof sheets: composition `AnimalSheet` (pages 0-7). An animal that is not in that list still needs its card and a
reference check before it is drawn.
