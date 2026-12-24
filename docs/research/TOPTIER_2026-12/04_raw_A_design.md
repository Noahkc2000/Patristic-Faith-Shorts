# People research A: design and drawing (2026-12-24)
How to read this file. Every link below was opened by me. "Abstract only" = I read the abstract, not the paper. "Quoted by" = I read
the finding in another paper. The year is the source's own year. FOR A CODE-DRAWN RIG lines are MY application unless the line says the
source gives the number; treat every number marked (ours) as "our guess" to be tested on a sheet. Confidence rates the FINDING.
One short direct quote is used (2.1); everything else is in my own words.

## ALREADY IN OUR REPORTS (not repeated here)
| Topic | Our file |
|---|---|
| Heads tall and age (3 or less = young, ours 2.44), baby schema, eye height on the head, 2.8 / 3.2 / 3.7 bundles, `adultFace` | docs/research/ULTRA_2026-12/11_PROPORTIONS_ADULT_FACE.md |
| Overlapping round joint ends, fill-only patch, torso envelope, Moho helper bone, pinch creases, contrapposto | docs/research/ULTRA_2026-12/06_BODY_BEND_RESEARCH.md |
| Head turnarounds, sliding the face over the ball, Loomis ball, Peppa / Gumball / South Park cheats | docs/research/ULTRA_2026-12/07_TURNAROUND_RESEARCH.md |
| Twinning in pose and timing, negative space, silhouette, line of action | docs/research/ULTRA_2026-12/14_ACTING_RESEARCH.md section 1d |
| Hand size against the forearm, no equal parallel fingers, "mitten" faults, finger stagger | docs/research/MASTERY_2026-12/01_HANDS.md; skill real-hands |
| No one-width limb, calf higher on the outside, foot = heel / ball / toes, no ball joints, no wrist line | skill real-hands section 6 |
| Heavier silhouette away from the light, cel shadow per part, occlusion, coloured inside lines (experimental) | skill pro-look; docs/research/PRO_LOOK.md |
| Looking away while thinking, lids follow the eye, eyes lead the head, blink on turns | skill face-acting references |

Not found in any of our reports, so new: the gaze-reading science (Kobayashi, Ando, Wollaston, Todorovic, Langton, Anstis,
Ricciardelli), sliding dot eyes, the measured rules of stroke thickness, the terminator and core shadow, babyface measurements.

## 1. EYES AND GAZE
**1.1 The dark part does the looking**
- FINDING: People treat the DARKER region of an eye as the part that looks. When the contrast is reversed, they judge gaze very badly even though the geometry is unchanged; judging head turn suffers far less.
- FOR A CODE-DRAWN RIG: our eye is one dark shape with no light surround, so nothing inside it can move against a white. The only "dark part" that can move is the WHOLE oval against the face. Move the oval, or add a light part.
- SOURCE: Ricciardelli, Baylis and Driver, "The positive and negative of human expertise in gaze perception", 2000 (abstract only), https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:10980254&format=json&resultType=core · CONFIDENCE: strong (the finding); its use on all-dark eyes is our guess

**1.2 Studios with dot eyes slide the whole eye over the face**
- FINDING: For the 2015 Peanuts film the studio dropped its normal eye rig and built a sliding one: the whole eye travels over the surface of the face, and brows and expression marks slide with the same freedom.
- FOR A CODE-DRAWN RIG: a side look = both ovals shift toward the target together, with the brows following part of the way. Try 0.25 to 0.4 of an eye width for a glance and up to 0.7 for a strong look (ours).
- SOURCE: Heller and others, "Head, Shoulders, Knees and Toes: Interpreting Schulz in 3D", SIGGRAPH Talks 2015, https://history.siggraph.org/wp-content/uploads/2022/10/2015-Talks-Heller_Head-Shoulders-Knees-and-Toes-Interpreting-Schulz-in-3D.pdf · CONFIDENCE: certain (that they built it); the numbers are our guess

**1.3 When a dot-eyed head turns, features slide and the head swaps pose**
- FINDING: The film's animation supervisor said Snoopy's head was never rotated; nose and eyes were slid round the form, and the children snapped from one drawn head pose to the next. Rotating without redrawing distorted the eyes. A press article gives six head poses per child.
- FOR A CODE-DRAWN RIG: draw few good head views (front, quarter left and right, profile, up, down). Hide the swap in a blink or a fast turn.
- SOURCE: Nick Bruno interview, 2015, https://www.motionpictures.org/2015/11/the-peanuts-movies-animation-supervisor-on-getting-the-gangs-into-3-dimensions/ ; CGW, 2015, https://www.cgw.com/Publications/CGW/2015/Volume-38-Issue-5-Sep-Oct-2015-/Simply-Audacious.aspx ; blinks hiding swaps: Den of Geek, 2015, https://www.denofgeek.com/movies/charlie-brown-and-snoopy-the-peanuts-movie-animation-cheats/ · CONFIDENCE: strong

**1.4 The highlight can move the look**
- FINDING: A vision scientist's demonstration page shows apparent gaze shifting toward the bright reflection in the eye, as well as toward the iris and toward the pupil inside it.
- FOR A CODE-DRAWN RIG: a highlight fixed in the same place on every eye may be one reason the figures seem to keep one look. Test: move the highlight 10 to 20 % of the eye width toward the target, against leaving it still (ours). See the disagreement section: 1.1 could predict the opposite on an all-dark eye.
- SOURCE: Akiyoshi Kitaoka, Ritsumeikan University, gaze illusion page, 2010, https://www.psy.ritsumei.ac.jp/akitaoka/eyedirectione.html · CONFIDENCE: weak (demonstration, not a measured study that I read)

**1.5 A shadow over one side of the eye moves the look**
- FINDING: Darkening one side of the white shifts perceived gaze toward the darkened side, about 8 to 10 degrees for moderate darkening and 15 or more at most.
- FOR A CODE-DRAWN RIG: only matters if we ever show white. Then a lid or brow shadow must be even across both eyes, or the figure seems to look aside.
- SOURCE: Ando, "Luminance-Induced Shift in the Apparent Direction of Gaze", Perception, 2002 (abstract only), https://api.crossref.org/works/10.1068/p3332 · CONFIDENCE: strong

**1.6 Head outline and nose angle alone move the look**
- FINDING: In seven experiments the outline of the head by itself, and the angle of the nose by itself, each changed whether a face seemed to look at the viewer. Head and eyes that agree are read best. The authors cite earlier work: head turn is read from the outline losing its left-right symmetry and the nose leaving the vertical.
- FOR A CODE-DRAWN RIG: a perfectly symmetrical head outline says "facing you" whatever the eyes do. For any look aside make the OUTLINE lopsided (cheek out on one side, back of the head on the other) and shift the nose; sliding features inside an unchanged circle is not enough.
- SOURCE: Langton, Honeyman and Tessler, "The influence of head contour and nose angle on the perception of eye-gaze direction", 2004, https://storre.stir.ac.uk/bitstream/1893/21044/1/Langton_2004.pdf · CONFIDENCE: strong

**1.7 Eyes only work where the viewer is looking; the head works everywhere**
- FINDING: Gaze from the eyes was reliable only within about 4 degrees of where the viewer looked. Head direction could be read out to about 90 degrees. Eye regions as small as 0.5 degrees could still be read when looked at directly. Viewers also overestimated: 30 degrees of eye turn was judged as about 40.
- FOR A CODE-DRAWN RIG: on a phone at about 30 cm, 4 degrees is about 21 mm, roughly a third of the picture width (our arithmetic: 1080 px is about 65 mm). So listeners and background people must look with the HEAD; save eye-only glances for the face being watched. Small eye turns are enough: they are read as larger.
- SOURCE: Loomis, Kelly, Pusch, Bailenson and Beall, Perception 37, 2008, https://vhil.stanford.edu/sites/g/files/sbiybj29011/files/media/file/loomis-perception-eye-gaze.pdf · CONFIDENCE: strong

**1.8 Which way does head turn push the look?**
- FINDING: With visible white, turning the head mostly pushes perceived gaze the OTHER way: eyes about 5 degrees toward the head's side in a head turned 30 looked direct. The direct pull of the head was small (weight 0.13).
- FOR A CODE-DRAWN RIG: that push comes from the white changing at each side. Our eyes have no white, so expect the look simply to follow the head (ours). Good news: a turned head with centred ovals should NOT seem to stare at the lens.
- SOURCE: Otsuka, Mareschal, Calder and Clifford, 2014, https://pmc.ncbi.nlm.nih.gov/articles/PMC4120707 · CONFIDENCE: strong for real eyes; our guess for ovals

**1.9 Advice for eyes that do show white**
- FINDING: One animator's blog says: let one side of the pupil touch the lid so no white shows there; make the pupil an oval when it turns; use lids and brows too; prefer a three-quarter head; make the target unmistakable.
- FOR A CODE-DRAWN RIG: for our eyes the last two apply directly. The first is the only "how much white" statement I found, and it gives no size.
- SOURCE: Animator Island (blog), https://www.animatorisland.com/?p=1551 · CONFIDENCE: weak

**1.10 A film that kept Tintin's look added structure round the eyes**
- FINDING: A Weta animator described the drawn Tintin as little more than a balloon with dark dots; their version kept a likeness but gained a jaw, cheekbones and recessed eyes.
- FOR A CODE-DRAWN RIG: a soft shade under the brow ridge (a "recess") and a jaw plane may add age and direction without changing the eye design (ours).
- SOURCE: fxguide interview on Tintin (about the 2011 film), https://www.fxguide.com/?p=27874 · CONFIDENCE: strong (what was said)

## 2. TWINNING AND SYMMETRY
**2.1 The clearest primary statement I could open**
- FINDING: Walt Stanchfield, who taught Disney's animators, wrote: "Never draw one appendage without planning a counter move with its opposite" (chapter 5, numbered list, item 4 "Tension", printed page 85). He names elbows, knees, feet, hands and shoulders as pairs.
- FOR A CODE-DRAWN RIG: make the pose function take PAIRS. For each pair give a height difference and an angle difference, never the same value twice.
- SOURCE: Stanchfield, "Gesture Drawing for Animation", class notes about 1970 to 1990, edited by Leo Brodie, https://archive.org/download/ART15PDT/ART-7-GDF.pdf · CONFIDENCE: certain

**2.2 What he corrected in students' drawings**
- FINDING: On printed page 190 he criticises a pose where hands, buttocks, knees and feet all line up level. On page 176 he breaks up parallel lower legs. On page 99 he offsets shoulders that had become too symmetrical.
- FOR A CODE-DRAWN RIG: an automatic check: draw a line through each pair (shoulders, elbows, hands, hips, knees, feet). Warn when more than two of the six lines are within 3 degrees of level, or the two shins are parallel (thresholds ours).
- SOURCE: same PDF, printed pages 99, 176, 190 · CONFIDENCE: certain (his advice); the thresholds are our guess

**2.3 "Twins" makes a pose wooden**
- FINDING: Lasseter defines twins as both arms and both legs in the same position doing the same thing, and calls the result stiff, wooden and unappealing. He places it under APPEAL and adds that one half of a FACE should not mirror the other.
- FOR A CODE-DRAWN RIG: the face half is the new part for us: offset one brow, one mouth corner or one lid a little in every expression (start at 5 to 10 % of its travel, ours). Holy figures: keep it small and calm.
- SOURCE: Lasseter, "Principles of Traditional Animation Applied to 3D Computer Animation", SIGGRAPH 1987, https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf · CONFIDENCE: certain

**2.4 A studio clean-up handout repeats it as a DRAWING fault**
- FINDING: The clean-up hints warn that parallels and twinning make drawings stiff and flat, so it is not only a pose problem.
- FOR A CODE-DRAWN RIG: check the outline too: two sleeves, two robe edges or two hair curtains that are mirror copies count as twins.
- SOURCE: "Helpful Hints for Clean-Up", art by Philo Barnhart, author and year unknown, https://eclass.aegean.gr/modules/document/file.php/511154/Theory/cleanuphints.pdf · CONFIDENCE: strong

**2.5 Cures when the camera must stay in front**
- FINDING: Cures named: three-quarter view, lean the body, tilt the head, change the arms, never leave a level line between the two hands, change every element slightly if the pose must stay frontal, and stagger the timing.
- FOR A CODE-DRAWN RIG: the "change every element slightly" cure suits a fixed rig best: give each figure a permanent asymmetry (hair part, sash knot, one sleeve pushed up, one foot turned out).
- SOURCE: Animator Island (blog), https://www.animatorisland.com/?p=2053 · CONFIDENCE: weak

Origin note: I could NOT open the text of Thomas and Johnston 1981, Blair or Goldberg on this point, so no page is given. Lasseter 1987 cites the Disney book (his reference 26) in the appeal section. The Adobe page on the principles came back empty and is not cited.

## 3. STRAIGHTS AGAINST CURVES, TAPER, RHYTHM
**3.1 Two lines per limb part, and which side is which**
- FINDING: Two lines are enough for each part of an arm or leg: a straight one on the STRETCH side and a curved one on the SQUASH side (printed pages 82 and 99).
- FOR A CODE-DRAWN RIG: this is a rule code can follow. For each bone draw two flanks. When the joint bends, the outer (stretched) flank goes straight and the inner (folded) flank bulges. Drive the bulge from the bend angle: 0 at rest, up to about 12 % of the limb width at 90 degrees (ours).
- SOURCE: Stanchfield, as 2.1 · CONFIDENCE: certain (the rule); the number is our guess

**3.2 Straights for hard places, curves for soft ones**
- FINDING: Straight lines are for tension, strength and hard places such as knees and elbows; curves are for flow, sag and softness.
- FOR A CODE-DRAWN RIG: put a short straight run (two small corners) at the point of the elbow and the kneecap instead of one round arc. That is the opposite of a ball.
- SOURCE: "Helpful Hints for Clean-Up", as 2.4 · CONFIDENCE: strong

**3.3 Offset the high points**
- FINDING: Michael Hampton: put the highest point of one curve higher than the high point of the curve facing it. Mirrored or parallel curves close the form and stop the eye.
- FOR A CODE-DRAWN RIG: this is why an even tube looks made, not grown. Give each flank its own bulge position along the bone and keep them at least 10 to 15 % of the bone length apart (ours).
- SOURCE: Hampton lesson notes (year not shown), https://www.proko.com/course-lesson/what-you-need-to-know-about-gesture/notes ; the same teaching in his book "Figure Drawing: Design and Invention", text scan, https://archive.org/download/michael-hampton-figure-drawing-design-an/Michael_Hampton_Figure_Drawing_Design_an_text.pdf · CONFIDENCE: strong

**3.4 Forearm: wide end changes over**
- FINDING: The ulna is wide at the elbow and narrow at the wrist; the radius is the reverse. The flexor and extensor masses start at the elbow end.
- FOR A CODE-DRAWN RIG: fullest part of the forearm in the top third, narrowest just above the wrist. On the thumb side the bulge sits nearer the elbow; the little-finger side stays straighter (the side choice is ours; the source does not say it that way).
- SOURCE: Hampton book text, as 3.3 (forearm chapter, about printed pages 137 to 143) · CONFIDENCE: strong (anatomy); our guess (side choice)

**3.5 Lower leg: shape and rhythm**
- FINDING: Hampton simplifies the calf to a long ellipse that runs into a square, block-like lower end. A working illustrator's leg guide says the front of the lower leg is hard, the back is round, and the back steps in about halfway down; the leg is not symmetrical, so compare where the dips fall on each side.
- FOR A CODE-DRAWN RIG: side view: near-straight shin, round calf in the upper half, straight run to the heel. Front view: outside bulge higher than the inside one (already our rule).
- SOURCE: Hampton, as 3.3; Lancelot Richardson, "How to draw legs", Creative Bloq (year not noted), https://www.creativebloq.com/how-to/draw-legs ; knee low inside and calf high outside: Anni Mika, Toons Mag, https://www.toonsmag.com/mag_item/find-the-rhythm-in-the-pose/ · CONFIDENCE: strong

**3.6 A current animation designer's version**
- FINDING: Keep one side of a form straight and the other curved; tilt one of any two parallel lines; pushing this harder makes a character more graphic, so it is a dial.
- FOR A CODE-DRAWN RIG: expose ONE number, `contrast` 0 to 1, that scales flank bulge and side difference for the whole figure, so everyone stays in one family.
- SOURCE: Jackie Droujko, "How to simplify figures for animation", 28 January 2024, https://creativebloq.com/how-to/simplfy-figures-for-animation · CONFIDENCE: strong

**3.7 Solid parts joined by flexible parts**
- FINDING: Stanchfield's solid-flexible model: people, animals and cartoon figures are solid parts connected by flexible ones; stretch and squash belong to the flexible parts.
- FOR A CODE-DRAWN RIG: keep the middle of the upper arm and forearm stiff; put all deforming in a short zone round the elbow, about one limb width each way (ours).
- SOURCE: Stanchfield, as 2.1 (chapter 3, "The Solid-Flexible Model"; again in chapter 7) · CONFIDENCE: certain (his model)

Loomis, Vilppu, Mattesi, Bancroft and Silver: I found no openable page of theirs that says which side of which limb is straight.

## 4. ELBOWS AND KNEES IN CUT-OUT RIGS
What each technique does to the OUTLINE at the bend, from the official manuals:

| Technique | Outline at the bend | Source |
|---|---|---|
| Harmony Auto-Patch | Both parts are drawn complete with overlapping half-circle ends; a copy of the FILL, clipped inside the line, is laid on top, so the crossing lines vanish and one continuous outline remains | Harmony 22, https://docs.toonboom.com/help/harmony-22/premium/rigging/about-auto-patch-articulation.html |
| The same, with a fold | An extra line kept on the overlay layer stays visible on top and gives a crease at the bent elbow | same page |
| Harmony bone deformer | One drawing, stiff parts with bending zones, so no clipped outlines; the zone has a radius (how long) and a bias (how round) | Harmony 20, https://docs.toonboom.com/help/harmony-20/premium/reference/node/deformation/bone-node.html ; Harmony 25, https://docs.toonboom.com/help/harmony-25/premium/getting-started/deformation.html |
| Harmony curve deformer | Bends along its whole length: hose arms, hair, mouths | Harmony 25, same page |
| Harmony envelope | The outline itself is moved point by point: shoulders, cloaks, chins, even changes of view | Harmony 25, same page |
| RubberHose 3 | One path; "roundness" runs from sharp to soft bend, a slide moves the bend along the limb, a direction setting fakes depth | https://help.battleaxe.co/rubberhose3/controls |
| Cavalry hose limb | One path with a TAPER GRAPH along its length, a joint position and a curvature setting (0 = plain joint) | https://docs.cavalry.scenegroup.co/nodes/behaviours/rubber-hose-limb |
| Moho bone regions | Outline points follow the bone whose region they lie in; well-set regions keep an elbow smooth | https://www.lostmarble.com/moho/manual/bone_layers.html ; tutorial manual 13.5, https://lostmarble.com/manual/13.5/Moho%20Tutorial%20Manual.pdf |
| Duik bones | Bones drive puppet pins, or the points of the drawn path directly | https://github.com/RxLaboratory/Duik/wiki/bones |

**4.1 All of them aim at one continuous outline**
- FINDING: Whatever the method, no official page treats a visible round joint as the goal. The patch hides the crossing; deformers never create it.
- FOR A CODE-DRAWN RIG: we draw paths, so do it directly: build ONE closed path for the whole arm (outer flank, hand end, inner flank) from the solved joints. No patch needed. · CONFIDENCE: strong

**4.2 Settings worth copying**
- FINDING: The controls the tools share are: length of the bend zone, roundness of the bend, position of the bend, taper along the length.
- FOR A CODE-DRAWN RIG: give our limb exactly these four numbers. Start values (ours): zone 1.0 limb width, roundness low on the OUTER side and higher inside, bend at 50 %, taper 1.0 at the shoulder to about 0.7 at the wrist. · CONFIDENCE: strong (controls exist); our guess (values)

**4.3 One crease line, only when bent**
- FINDING: Stanchfield: most Disney characters show wrinkles only at the joints, and only when bending presses the cloth (printed page 66). Harmony's overlay line is the same idea in a rig.
- FOR A CODE-DRAWN RIG: one short tapered line from the inner elbow, fading in between 40 and 70 degrees of bend, length up to half the limb width (ours). None on a straight arm.
- SOURCE: Stanchfield, as 2.1; Harmony 22 page above · CONFIDENCE: certain (advice); our guess (angles)

Not opened: Limber (its page refused) and the Adobe puppet page (came back empty). Moho's "Create Smooth Joint" is only described in user forums that I did not open, so nothing is claimed here.

## 5. FEET AND SHOES
No openable page of Blair, Loomis, Williams or a studio model sheet gave a rule for feet on simple big-headed figures. The best available are drawing teachers.

**5.1 Direction first, then a wedge**
- FINDING: Mark which way the foot points with a T on the ground in line with the heel, then build a wedge whose BASE follows that direction. A small separate block at the front lets the toes bend.
- FOR A CODE-DRAWN RIG: draw the foot from a ground direction angle, not as an oval. Front view: a short trapezoid, wider at the toes. Three-quarter view: heel visible behind, toe end further along the direction.
- SOURCE: Lancelot Richardson, "How to draw feet", Creative Bloq (year not noted), https://www.creativebloq.com/how-to/draw-feet · CONFIDENCE: strong

**5.2 Usable proportions**
- FINDING: The foot fits three blocks: height about equal to width, and length about three times that. The heel is a block, the top slopes from inside to outside, and the outer edge lies flat on the ground while the inner edge is hollow.
- FOR A CODE-DRAWN RIG: side view 3 long by 1 high; the highest point is at the ankle, not mid-foot; flat straight sole on the ground; a small lift on the INNER side only.
- SOURCE: Proko, "How to Draw Feet", lesson notes (year not shown), https://www.proko.com/course-lesson/how-to-draw-feet/notes · CONFIDENCE: strong

**5.3 Shoe = toe, bridge, heel, then the sole**
- FINDING: An illustrator's shoe guide splits the foot into toe, bridge and heel, starts from the shoe's silhouette, and says sole thickness controls how heavy the figure looks at the bottom.
- FOR A CODE-DRAWN RIG: give every simple shoe a separate darker sole strip that stays flat. A slightly thicker sole helps a big head look supported (ours).
- SOURCE: Clip Studio Tips article 17037 (user tutorial, year not noted), https://tips.clip-studio.com/en-us/articles/17037 · CONFIDENCE: weak

**5.4 Ankles and connection**
- FINDING: Carry the line of the leg through the ankle into the foot. The outer ankle bump is LOWER than the inner one.
- FOR A CODE-DRAWN RIG: no gap or level cut between shin and shoe; if bumps are drawn at all, outer lower than inner.
- SOURCE: Richardson, as 5.1 · CONFIDENCE: strong

**5.5 The two feet are a pair**
- FINDING: Stanchfield's tension rule includes feet, and he marks level, parallel feet as a fault (2.1, 2.2).
- FOR A CODE-DRAWN RIG: standing default: one foot roughly toward the viewer, the other turned out 20 to 40 degrees and a little further back, so its base sits higher in the picture (numbers ours). · CONFIDENCE: certain (fault named); our guess (numbers)

## 6. HANDS IN SIMPLIFIED STYLES (only what our skill lacks)
**6.1 Build order: palm and ONE finger mass, then split it**
- FINDING: Gurney reports Preston Blair's advice: think of the hand as a mitten first, then draw the fingers, and place the little finger unevenly for variety. A course built on Blair's page gives the same order: palm and grouped fingers, then single fingers.
- FOR A CODE-DRAWN RIG: below a certain size draw the mitten mass plus thumb plus ONE separated finger. Suggested switch: under about 40 px of hand height (ours, the size our skill already uses).
- SOURCE: James Gurney, 1 March 2012, https://gurneyjourney.blogspot.ch/2012/03/drawing-cartoon-hands.html ; Animation Resources, lesson 9, https://animationresources.org/?p=3588 · CONFIDENCE: strong ("quoted by": Blair's own text not opened)

**6.2 Straight back, curved front, one finger out**
- FINDING: Droujko keeps the BACK of the hand straight and angular and puts the curves on the palm side, and breaks the outline by separating one finger.
- FOR A CODE-DRAWN RIG: apply 3.1 to the hand: straight run from wrist to knuckles on the back; the pads of thumb and palm carry the curves. In each relaxed hand let one finger leave the group (index or little).
- SOURCE: as 3.6 · CONFIDENCE: strong

**6.3 Finger lengths and the arc**
- FINDING: Hampton gives the knuckles as the halfway line of the whole hand, and the bones inside a finger as a 3 : 2 ratio, each to the next.
- FOR A CODE-DRAWN RIG: palm length = middle finger length; finger joints at about 47 %, 79 % and 100 % (our arithmetic from 3 : 2 : 1.33). Never at equal thirds.
- SOURCE: Hampton book text, as 3.3 (hand chapter) · CONFIDENCE: strong

Hand against face size: no sourced rule for big-headed styles found. The Peanuts team nearly doubled arm length for reaches to the big head (Den of Geek page, 1.3), which shows the problem is common.

## 7. PROPORTION AND AGE
**7.1 The whole outline of the head carries age**
- FINDING: Profiles changed with a growth-like transformation (small face and large braincase turning into large face and smaller braincase) were ranked by age reliably, and viewers were very sensitive to small changes.
- FOR A CODE-DRAWN RIG: age can be set in the OUTLINE before any feature: adult = the lower half of the head gets bigger and longer, the skull top gets relatively smaller. Try moving the widest point of the head DOWN from the brow toward the cheekbone, and adding 8 to 12 % to the distance from nose to chin (ours).
- SOURCE: Pittenger and Shaw, "Aging faces as viscal-elastic events", J. Exp. Psychology: HPP, 1975 (abstract only), https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=1185124&rettype=abstract&retmode=text · CONFIDENCE: strong

**7.2 Alley 1981 exists; its detail I could not read**
- FINDING: "Head shape and the perception of cuteness", Developmental Psychology 17, 650 to 654. I opened only the record. Glocker's paper cites it among the features said to feed the baby response.
- SOURCE: https://api.crossref.org/works/10.1037/0012-1649.17.5.650 (record only) · CONFIDENCE: certain (exists); its result is not claimed here

**7.3 Body proportion also signals cuteness, and it peaks in childhood**
- FINDING: 67 students ranked line drawings that differed only in body proportion: figures with the proportions of ages 2 to 12 were judged cuter than newborns or adults.
- FOR A CODE-DRAWN RIG: 2.4 heads is near the START of the cute range, so the body works against us and every other adult cue has to be stronger. That is an argument for the taller options already on our sheet.
- SOURCE: Alley, "Age-related changes in body proportions, body size, and perceived cuteness", Perceptual and Motor Skills 56, 1983 (abstract only), https://api.crossref.org/works/10.2466/pms.1983.56.2.615 · CONFIDENCE: strong (the study); our guess (what it means for us)

**7.4 Measured features of an adult "babyface"**
- FINDING: 132 Chinese and American students rated 46 adult faces. A babyface went with LARGER eyes, HIGHER brows and a WIDER, SHORTER face. It went with a NARROWER chin, a LOWER forehead and closer pupils.
- FOR A CODE-DRAWN RIG: the reverse is a recipe for adults who keep a big head: brows lower and closer to the eye, smaller eyes, wider chin, longer face. The CHIN WIDTH and BROW HEIGHT are the cheap ones we do not use yet. Holy figures: lower the whole brow, never the inner end.
- SOURCE: Frontiers in Psychology 7:819, 2016, https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2016.00819/full (it follows the method of Berry and McArthur 1985, not opened) · CONFIDENCE: strong (eyes, brows, chin, face width); debated (forehead)

**7.5 What the baby-face experiment actually changed**
- FINDING: Glocker and colleagues raised "baby" in photographs by making the face wider, the forehead longer, the eyes wider, and the nose and mouth smaller, all relative to the head, within 2 standard deviations of normal.
- FOR A CODE-DRAWN RIG: RATIOS matter, not sizes. Also widen the MOUTH and the NOSE relative to the face for adults: both are listed as baby features when small, and we usually only shrink the eyes.
- SOURCE: Glocker and others, Ethology 115, 2009, https://www.cceb.upenn.edu/csa/assets/user-content/documents/BabySchemainInfantFacesInducesCutenessPerceptionandMotivationforCaretakinginAdults.pdf · CONFIDENCE: certain (what they changed)

**7.6 Neck, shoulders, mouth position**
- FINDING: A comics artist ages the same face with three controls: thicker, more angular neck and shoulders; the mouth moved AWAY from the chin so a jaw appears; and less upturn in the nose. An anatomy tutorial adds that a child's neck rises from a nearly level shoulder line, while an adult's trapezius slopes up into the neck.
- FOR A CODE-DRAWN RIG: raise the mouth a little to leave a clear chin (try chin height = 1.3 to 1.5 mouth-to-nose gaps, ours); draw the sloping neck-to-shoulder line even under a mantle; turn the nose tip level or down.
- SOURCE: Comics Commentaries (artist's blog), 2011, https://comicscommentaries.blogspot.com/2011/04/few-more-tips-for-drawing-ages.html?m=0 ; Tuts+ anatomy series (year not noted), https://design.tutsplus.com/tutorials/human-anatomy-fundamentals-drawing-different-ages--cms-21905 · CONFIDENCE: weak (two tutorials, but they agree with 7.1 and 7.4)

**7.7 Why chibi adults look like children**
- FINDING: A chibi guide states the style on purpose makes a CHILD version of a character: 2 to 3 heads tall, neck missing or thin, nose left out, no adult body features because those make it look adult.
- FOR A CODE-DRAWN RIG: read it backwards. At our head count, a visible thick neck, a drawn nose and an adult chest and shoulder shape are the things that pull a figure OUT of chibi.
- SOURCE: Clip Studio Tips article 4863 (user tutorial, year not noted), https://tips.clip-studio.com/en-us/articles/4863 · CONFIDENCE: weak

(b) NUMBERS: no source gives a head count below 3 that reads as adult.

## 8. LINE WEIGHT
**8.1 A measured set of rules for how artists vary thickness**
- FINDING: A 2007 graphics paper compared a formula with many hand drawings. Patterns found: (1) nearer = thicker; (2) bigger round forms get thicker lines, so fingers thinner than arms, arms thinner than legs, legs thinner than the torso; (3) thicker at bulges, so upper arm thicker than wrist; (4) thinner toward the light, thicker in shadow, and often thicker along the BOTTOM of a form; (5) INSIDE lines taper at their ends, but the OUTER contour does not taper, even where something passes in front; (6) the range of thickness stays narrow.
- FOR A CODE-DRAWN RIG: this maps straight to code: width = base x size of the part x light side. Start (ours): torso and head 1.0, legs 0.9, arms 0.8, fingers and face features 0.5; light side x 0.8, underside x 1.25. Taper folds, never the silhouette.
- SOURCE: Goodwin, Vollick and Hertzmann, "Isophote Distance: A Shading Approach to Artistic Stroke Thickness", NPAR 2007, https://www.dgp.toronto.edu/~todd/isophote/npar2007.pdf ; project page https://www.dgp.toronto.edu/~todd/isophote · CONFIDENCE: strong (the authors call the theory incomplete); our guess (numbers)

**8.2 What a professional inker says**
- FINDING: Tom Richmond: add weight to make something heavier, to set it in front of something else, or to show the light: thin toward the light, thick away. Lines all of one thickness look flat and lifeless. He inks the foreground bold and goes lighter and less varied into the distance.
- FOR A CODE-DRAWN RIG: use the light plan's own direction. Where an arm crosses the body, thicken the ARM's line a little on the crossing side so it sits in front.
- SOURCE: Tom Richmond, 20 December 2009, https://tomrichmond.com/sunday-mailbag-179/20/12/2009 · CONFIDENCE: strong

**8.3 Clean-up practice: consistent first, then darker when near**
- FINDING: The clean-up handout asks first for a clean, consistent line; only then slightly darken lines on things nearest the viewer. It warns that uneven lines "crawl" between drawings.
- FOR A CODE-DRAWN RIG: our lines cannot crawl if the width is a pure function of the part and light. Change width only when the light side changes, and ease it.
- SOURCE: "Helpful Hints for Clean-Up", as 2.4 · CONFIDENCE: strong

**8.4 One even weight is normal in animation, for a practical reason**
- FINDING: An illustrator notes that an outline slightly heavier than the inside lines, with little other variation, is common in animation because it is easy to repeat frame after frame. A second style, with heavier lines at the bottom of each object, makes it look heavier.
- FOR A CODE-DRAWN RIG: that reason does not bind code. The cheapest first step is two weights (outline, inside) plus a heavier underside.
- SOURCE: Jamie Noguchi, Clip Studio Tips article 3772 (about 2020), https://tips.clip-studio.com/en-us/articles/3772 · CONFIDENCE: strong

**8.5 Coloured lines**
- FINDING: Disney's hand-inked cels could use coloured lines; copying machines from 1959 on brought black outlines, which Walt Disney did not like at first. Later films used grey (The Rescuers) once coloured toner existed.
- FOR A CODE-DRAWN RIG: history supports coloured INSIDE lines as the older, softer look. Keep the outer contour dark; make folds, nose and finger lines a dark version of the fill.
- SOURCE: Andreas Deja, 20 April 2025, https://andreasdeja.blogspot.com/2025/04/the-magic-of-xerox.html ; colour toner: https://en.wikipedia.org/wiki/Traditional_animation (weak) · CONFIDENCE: strong (history); our guess (the split)

Books not opened: Gary Martin, "The Art of Comic Book Inking", and Klaus Janson, "The DC Comics Guide to Inking Comics". Both exist; no rule is quoted from either.

## 9. SIMPLE SHADING THAT READS AS FORM
**9.1 Where the edge of the one tone goes**
- FINDING: Gurney: the terminator, where light turns to shadow, falls where the light rays just graze the form. A soft light makes that edge more gradual. A cast shadow only shows on the lit side.
- FOR A CODE-DRAWN RIG: our one tone must have its edge on the terminator OF THAT PART, at right angles to the light: a curve across a ball, a nearly straight band along a cylinder. A tone that follows the outline at an even distance describes no light and looks like a sticker edge.
- SOURCE: James Gurney, "Light and Form, Part 1", 15 February 2010 (he points to his book "Color and Light"), https://gurneyjourney.blogspot.ch/2010/02/light-and-form-part-1_15.html · CONFIDENCE: certain (terminator); our guess (sticker remark)

**9.2 The darkest places are contacts**
- FINDING: The darkest parts of a shadow are usually at points of contact, where no second light reaches (occlusion shadows). A second dark band, the core, sits just past the terminator and only forms if the second light does not overlap the main light too much. Painting the core in adds impact; overdone it looks unnatural.
- FOR A CODE-DRAWN RIG: with only two tones to spend, spend the SECOND on contacts: under the chin and beard, sleeve opening round the wrist, arm lying on the body, belt, hem over the feet. Skip the core except on hero close-ups.
- SOURCE: Gurney, "Light and Form, Part 2", 2010, https://gurneyjourney.blogspot.ch/2010/02/light-and-form-part-2.html · CONFIDENCE: certain

**9.3 Film practice splits shadows into three kinds**
- FINDING: A 2000 paper on shadows for cel animation, from Princeton and Disney Feature Animation, uses three mattes: TONE (self-shadow plus shadows of other things on the character), CONTACT (where the character meets the ground) and CAST (on the scenery). The tone was made by inflating the flat drawing into a rounded 3D shape, lighting it, and cutting the result at one threshold.
- FOR A CODE-DRAWN RIG: "inflate and threshold" is a recipe we can use: treat each part as a ball or a tapered cylinder and cut at one light level. Arms and torso then get different, consistent shadow shapes from one light direction.
- SOURCE: Petrovic and others, "Shadows for Cel Animation", SIGGRAPH 2000, https://gfx.cs.princeton.edu/proj/cel_shadows/petrovic2000.pdf · CONFIDENCE: certain

**9.4 One tone laid over the drawing is standard tool practice**
- FINDING: Harmony's Tone effect darkens a drawing only where a separate matte covers it, never outside the drawing.
- FOR A CODE-DRAWN RIG: clip every tone to its own part, then draw the line ON TOP of the tone.
- SOURCE: Harmony 22, https://docs.toonboom.com/help/harmony-22/premium/effects/use-tone-node.html · CONFIDENCE: certain

Scott Robertson, "How to Render", and a professional anime shadow guide: not opened. The anime pages found were beginner tutorials, so nothing is cited.

## 10. APPEAL
**10.1 What it means**
- FINDING: Lasseter, giving the Disney principle: appeal is not cuteness but whatever people like to look at: charm, pleasing design, simplicity, clear communication. Weak drawing, complicated or hard-to-read design, clumsy shapes and awkward moves lack it. Avoiding twins is part of it.
- FOR A CODE-DRAWN RIG: judge a figure on three questions: does it read at once; is any shape clumsy (ball elbow, blob foot); do the two halves differ?
- SOURCE: Lasseter 1987, as 2.3 ("quoted by": Thomas and Johnston's own pages not opened) · CONFIDENCE: certain

**10.2 Same parts, new proportions: how Lasseter made child and adult**
- FINDING: The small lamp was not the big one scaled down. Its bulb stayed the same size, its shade was smaller, its rods kept their thickness but were much shorter.
- FOR A CODE-DRAWN RIG: useful for 7 as well. Never scale an adult to make a child, or the reverse. For an ADULT from our figure: lengthen limbs and face while keeping eye size and limb thickness the same.
- SOURCE: same paper, section on appeal · CONFIDENCE: certain

**10.3 The silhouette test, with its usual trap**
- FINDING: The Walt Disney Family Museum's teaching sheet: fill the drawing in black and see if the design still reads. Actions placed in front of the body get lost in the black shape.
- FOR A CODE-DRAWN RIG: test at the size on a phone, not at full size. Long robes hide the legs, so the arms and head must make the shape.
- SOURCE: museum teaching sheet, file dated 2020, https://www.waltdisney.org/sites/default/files/2020-05/T%26T_Silhouette-final2.pdf · CONFIDENCE: certain

**10.4 Tilt and mixed line lengths**
- FINDING: Hampton avoids vertical and horizontal lines and mixes short, medium and long ones. Stanchfield calls straight up-and-down figures stiff and static, and says angles add life (printed page 85).
- FOR A CODE-DRAWN RIG: standing default: head tilt 3 to 6 degrees, shoulder line and hip line tilted OPPOSITE ways by 2 to 5 degrees, nothing exactly vertical (numbers ours; reverent figures take the low end).
- SOURCE: Hampton lesson notes, as 3.3; Stanchfield, as 2.1 · CONFIDENCE: certain (advice); our guess (numbers)

Bancroft's and Silver's own tests (big / medium / small, simple against complex): only seen second-hand in search results, no page of theirs opened, so not cited as theirs.

## CHECKED PAPERS (question 1a): all seven exist
| Paper | Year, journal | Finding in one sentence | Link opened |
|---|---|---|---|
| Kobayashi and Kohshima, "Unique morphology of the human eye" | 1997, Nature 387, 767-768 | Among the primates compared, people have a widely exposed white sclera and a long horizontal eye outline, which may make gaze easier to see | https://ideas.repec.org/a/nat/nature/v387y1997i6635d10.1038_42842.html (abstract only) |
| Kobayashi and Kohshima, "Unique morphology of the human eye and its adaptive meaning" | 2001, J. Human Evolution 40, 419-435 | Nearly half of primate species measured: the human eye has unpigmented white, the largest share of it showing, and the longest outline, read as a gaze signal | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=11322803&rettype=abstract&retmode=text (abstract only) |
| Anstis, Mayhew and Morley, "The Perception of Where a Face or Television 'Portrait' Is Looking" | 1969, American J. of Psychology 82, from p. 474 | Gaze is judged mainly from where the pupil sits in the visible eye, so a turned head shifts the judgement the other way | record: https://api.crossref.org/works?query.bibliographic=Anstis+Mayhew+Morley+perception+of+where+a+face+or+television+portrait+is+looking&rows=2 ; finding quoted by Otsuka 2014 (1.8) |
| Ando, "Luminance-Induced Shift in the Apparent Direction of Gaze" | 2002, Perception 31, 657-674 | Darkening one side of the white pulls perceived gaze to that side | https://api.crossref.org/works/10.1068/p3332 (abstract only) |
| Langton, Watt and Bruce, "Do the eyes have it?" | 2000, Trends in Cognitive Sciences 4, 50-59 | Eyes are a special signal, but head direction and pointing add to it, and take over when the eyes are far away or hidden | https://storre.stir.ac.uk/bitstream/1893/21045/1/LangtonWattBruce_2000.pdf (full paper) |
| Wollaston, "On the apparent direction of eyes in a portrait" | 1824, Phil. Trans. Royal Society 114, 247-256 | The same drawn eyes seem to look at you or past you depending on the face drawn round them | record https://api.crossref.org/works/10.1098/rstl.1824.0016 ; described at https://royalsociety.org/blog/2022/02/what-are-you-looking-at |
| Todorovic, "Geometrical basis of perception of gaze direction" | 2006, Vision Research 46, 3549-3562 | Perceived gaze depends on iris position AND head turn together, which explains the Wollaston and Mona Lisa effects | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=16904157&rettype=abstract&retmode=text (abstract only) |

## NOT KNOWN
1. What the designers of Hilda, Bluey, Adventure Time or Kurzgesagt say about showing a side look. The pages I opened for Hilda and Adventure Time say nothing on it; I found none for the other two.
2. Any stated size rule for how far a dark eye must move, or how much white must show, at small sizes. Only viewing-angle data exist (1.7).
3. Any experiment on solid dark cartoon eyes with no white. Every gaze study I read used real or realistic eyes, so 1.1 to 1.8 are carried over by reasoning.
4. A head count below 3 that reads as adult, or a designer of Funko, Nendoroid, South Park or adult Peanuts figures explaining how adults stay adult.
5. Page numbers for "twins" in Thomas and Johnston, and the texts of Blair and Goldberg on it.
6. A textbook rule for foot size against head or hand on big-headed figures.
7. A studio style guide with numbers for line width at each shot size.
8. Whether any of this keeps viewers watching. No source here tests that.

## WHERE SOURCES DISAGREE
1. **Head turn and gaze.** Wollaston's portraits: the look FOLLOWS the face. Anstis and Otsuka: with visible white the look is mostly pushed the OPPOSITE way. Todorovic joins them: both cues count. For eyes with no white we expect "follows" (our guess).
2. **The highlight.** Kitaoka: the look shifts toward the bright reflection. Ricciardelli: the darker area does the looking, so on an all-dark eye a highlight on the left might push the look right. Physically, a highlight belongs to the light. Settle it with a small blind test of three versions.
3. **Forehead and youth.** Glocker (after Lorenz): a HIGH forehead is babyish. The 2016 adult study: a LOWER forehead went with babyface. They measured infants and adults, and not the same landmarks. Do not use forehead height as an age control; use chin, brow, eye and mouth.
4. **Even or varied line.** Richmond: even lines look dead. The clean-up handout: consistent first, variation second. The reason for even lines was hand labour and flicker, which code does not have.
5. **Tapering.** Our own look guide tapers the outline at the sides. Goodwin found that artists taper INSIDE lines but mostly not the outer contour. Worth one side-by-side sheet.
6. **Elbow: sharp or round?** Hose tools offer a fully soft bend; the clean-up handout asks for straights at elbows. For people with bones: corner outside, soft fold inside.
