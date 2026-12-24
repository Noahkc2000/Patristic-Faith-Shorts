# People research B: motion and acting

Written 2026-12-24. Only what our own reports do NOT already say. Frame numbers "at 30 fps" are our conversion unless the source gives frames. Modern sources are paraphrased, not quoted. "Rig" = our code-drawn figure. Every link was opened and its text read, unless the SOURCE line says otherwise.

## ALREADY IN OUR REPORTS (not repeated here)

| Topic | Our file |
|---|---|
| Moving holds, hold lengths, overshoot, eyes-head-body order, Ed Hooks' rules, twinning, silhouette | docs/research/ULTRA_2026-12/14_ACTING_RESEARCH.md |
| Quintilian 11.3 on gesture limits (hand height, left hand alone), ITU-R BT.1359 | 14_ACTING_RESEARCH.md; MASTERY_2026-12/05_SOUND.md |
| Turnaround sets, master controllers, switch layers, Punk rig | ULTRA_2026-12/07_TURNAROUND_RESEARCH.md |
| Two people at 50 to 70 degrees read better than two front faces (our own test) | ULTRA_2026-12/07b_TURNAROUND_BUILD.md |
| Joint patches, envelopes, contrapposto, Stanchfield on line and silhouette | ULTRA_2026-12/06_BODY_BEND_RESEARCH.md |
| Breaking of joints (one line), drag, foot lock, hit-stop | 2026-12-18_UPGRADE/03_SECONDARY_PHYSICS.md |
| Pose-to-pose charts, joint cascade, twos | 2026-12-18_UPGRADE/01_BODY_MOTION.md; ULTRA 14b_ACTING_BUILD.md |
| Coarticulation, lip closure on M B P, jaw and lip axes, faces on twos | 2026-12-18_UPGRADE/02_FACE.md; MASTERY_2026-12/03_FACES.md |
| Talking hands, beat timing, minimum jerk, F-formation (one line) | MASTERY_2026-12/02_ARMS_MANNERISMS_BODY.md; 04_LIVING_WORLDS.md |
| Walk numbers, arm swing, mood, age, load, foot sliding | ULTRA_2026-12/13_LOCOMOTION_RESEARCH.md |
| Simulated cloth and hair | ULTRA_2026-12/10_CLOTH_HAIR.md |

## 1. Why tweened cut-out figures look cheap, and the cures

**1.1 FINDING** A rigged show looks rigged when its poses stay close to the default model. The cure named by the studio is more drawings that differ from the model, placed between the poses and in the breakdowns.
**FOR A CODE-DRAWN RIG** On each important move add one breakdown that is NOT halfway: a different spine curve, head tilt or hand shape. Check: does any frame of the move look unlike a blend of the two end poses?
**SOURCE** Lighthouse Studios on The Cuphead Show!, interview by Erin Hynes, Toon Boom blog, 2022. https://www.toonboom.com/?p=14568
**CONFIDENCE** strong

**1.2 FINDING** The same crew treat tweening only as a start. They draw all hands, feet, mouths and follow-through by hand on top of the rig, and draw special poses outside it.
**FOR A CODE-DRAWN RIG** Spend drawing time in this order: hands, feet, mouth, trailing cloth. The torso can stay a rig.
**SOURCE** As 1.1.
**CONFIDENCE** strong

**1.3 FINDING** Another studio says the computer gives no spacing or timing by itself, and that a cut-out body stuck in one pose is clearly noticed in closer shots. They tilt the torso and shift the shoulders to stop it.
**FOR A CODE-DRAWN RIG** In a medium shot or closer, every new line of thought changes torso tilt AND shoulder line, not only head and arm.
**SOURCE** Floyd County Productions on America: The Motion Picture, interview by Mike Schnier, Toon Boom blog, 2021. https://www.toonboom.com/?p=14199
**CONFIDENCE** strong

**1.4 FINDING** Going straight to the rig, without roughing the action first, is blamed for stiff, mechanical, flat motion. One studio artist draws the pose first and then fits the rig to the drawing.
**FOR A CODE-DRAWN RIG** Fix the silhouette and line of action of each key pose as a simple shape first, then solve joint angles to match it. Never find a pose by turning joint numbers from the rest pose.
**SOURCE** Victoria Davis, "Breaking the Rig with 'Bat-Fam' and 'Blood and Bamboo'", AWN, 2025. https://awn.com/print/animationworld/breaking-rig-bat-fam-and-blood-and-bamboo ; Renee Violet, interview by Edward Hartley, Toon Boom blog, 2021. https://www.toonboom.com/?p=13787
**CONFIDENCE** strong

**1.5 FINDING** Shifting each body part's keys by a frame (hips 10, spine 11, chest 12, head 13) gives overlap only at the END of a move. It gives no drag during the move, and often a hitch. Weight comes from the body changing shape on the way.
**FOR A CODE-DRAWN RIG** A stagger alone is not enough. Mid-move, bend the spine away from the direction of travel and let head and arms trail; use the stagger only as a last polish.
**SOURCE** Keith Lango, "Offset Keys vs. Changing Shapes", blog, 12 Feb 2009. https://keithlango.blogspot.com/2009/02/
**CONFIDENCE** strong (one expert, with a clear mechanism)

**1.6 FINDING** Evenness is not cured by a one-frame offset either. The same animator says one arm may land 12 frames before the rest, or trail by 18, or the head may start 10 frames early, by what matters most.
**FOR A CODE-DRAWN RIG** Per move, name ONE leading part. Give it a lead of about 10 frames or more; vary this from move to move so that no two moves share the same stagger.
**SOURCE** Keith Lango, "Organized Keyframing and How It Works", about 2002, reposted 2010. https://animationhelper.blogspot.com/2010/05/organized-keyframing-and-how-it-works.html
**CONFIDENCE** strong

**1.7 FINDING** In a 3D game built to look hand drawn, body thickness, length and hair were nudged picture by picture in the cut-scenes, because perfectly consistent form lost the hand-made feeling.
**FOR A CODE-DRAWN RIG** On fast moves let limb length and width change by a few per cent per drawing. Never on a still figure, where it would read as a flicker.
**SOURCE** Famitsu report of the Guilty Gear Xrd talk at CEDEC 2015 (Japanese), 2015. https://www.famitsu.com/news/201508/27087024.html
**CONFIDENCE** strong (what they did); the "few per cent" is our guess

**1.8 FINDING** Bending a joint the "wrong" way for a moment during a swing keeps the limb rigid yet makes it look fluid. The order taught is shoulder, elbow, wrist, fingers.
**FOR A CODE-DRAWN RIG** On a fast arm swing let the wrist lag and the elbow pass straight for 1 or 2 frames. Our joint limits should allow it in motion only, never in a held pose.
**SOURCE** "How Babbitt changed animation methodology, pt 2", 2014. https://babbittblog.com/2014/02/06/how-babbitt-changed-animation-methodology-pt-2-of-4/ ; Brian Lemay, "Successive breaking of joints", no year shown. https://brianlemay.com/Pages/animationschool/animation/1stsemesteranimation/successivebreaking.html
**CONFIDENCE** strong; "1 or 2 frames" is our guess

## 2. Unusual positions and views in a cut-out rig

**THE CLAIM UNDER TEST:** "A rig rotated or tipped over is never used as a new view; a new view or a folded body is its own drawing."
**VERDICT:** supported in substance, not found as a stated rule. No source says "never". Studios say: use the rig while the pose is near it, redraw when it is not, or build a rig that can be deformed far. Nobody we read recommends tipping the standing figure.

**2.1 FINDING** The director of two rigged films says animation must not be limited to what the rig can do or to basic drawing swaps, and that merely rotating characters would not have worked. The rigs were built to be deformed.
**FOR A CODE-DRAWN RIG** A bow, crawl or fall needs a spine that changes shape, or its own drawing. Rotating the whole figure is allowed only for a few degrees of lean.
**SOURCE** Davis, AWN, 2025 (as 1.4).
**CONFIDENCE** strong

**2.2 FINDING** A feature crew describes the core skill as knowing when the rig can carry the action and when the pose must be redrawn. For their most complicated costumes they sometimes went straight to hand drawing.
**FOR A CODE-DRAWN RIG** Long robes are "complicated costume". Default: kneeling, prostrate, sitting on the ground, lying and carried bodies each get their own drawing.
**SOURCE** Floyd County, Toon Boom blog, 2021 (as 1.3).
**CONFIDENCE** strong

**2.3 FINDING** In a professional sample rig, front and three-quarter front blend into each other. Profile, back and three-quarter back may be drawn separately when time is short, and TV work lives mostly between front and three-quarter.
**FOR A CODE-DRAWN RIG** Blend only front to three-quarter. Make profile and back their own drawings, and swap on a fast part of the turn or on a blink, not in a slow blend.
**SOURCE** Matt Watts on the Punk rig, interview by Mike Schnier, Toon Boom blog, 2020. https://www.toonboom.com/?p=11879
**CONFIDENCE** strong; the "swap on a blink" advice is our guess

**2.4 FINDING** On Archer the standing talk is openly puppetry, with turning points at forearm and wrist. For action scenes the crew roughed it out and drew the in-betweens instead of turning parts.
**FOR A CODE-DRAWN RIG** Two modes per video: talk on the rig, body action as a short set of drawn poses. Budget the second at script time.
**SOURCE** Dan Sarto, "Minimalist animation" (Archer), AWN, 2016. https://www.awn.com/animationworld/minimalist-animation-archer
**CONFIDENCE** strong

**2.5 FINDING** Archer also puts one reusable head rig on every body that is drawn.
**FOR A CODE-DRAWN RIG** Best value for us: when a new body drawing is needed (kneel, bow, sit), keep the SAME head code on it. The person stays recognisable and the face still acts.
**SOURCE** Dan Sarto and James Gartler, "Animating 'Archer'", AWN, 2014. https://www.awn.com/animationworld/animating-archer
**CONFIDENCE** strong

**2.6 FINDING** Harmony's manual expects several swap drawings for mouths and hands. Hands are swapped to avoid animating fingers and to allow quick hand turns.
**FOR A CODE-DRAWN RIG** A palm-to-back turn is a one-frame swap in the fastest part of the move, not a squeeze of one drawing.
**SOURCE** Toon Boom, Harmony 21 manual, "About Swapping Drawings", 2021 version. https://docs.toonboom.com/help/harmony-21/premium/cut-out-animation/about-swap-drawing.html
**CONFIDENCE** certain (that the manual says so)

**2.7 OUR WORKING TEST (our guess, built from 2.1 to 2.5)** Draw it new when any ONE is true: the torso leans more than about 25 degrees; a thigh lifts toward level; the body's outline has a new part in front (knees, back, soles); the camera sees a side the current drawing does not have. Otherwise use the rig.

## 3. Holds and timing in limited animation

**3.1 FINDING** Limited TV animation was a plan, not only a cut: about two or three thousand drawings per short instead of twenty or thirty thousand, joined to simple design and strong characters.
**FOR A CODE-DRAWN RIG** Fewer moves, chosen on purpose. If a shot has six small moves, try two clear ones and a hold.
**SOURCE** Fred Seibert, "Unlimited Imagination", AWN, 2002. https://www.awn.com/print/animationworld/unlimited-imagination
**CONFIDENCE** strong (written by a former head of the studio he praises)

**3.2 FINDING** The game in 1.7 shows body motion with key poses only: the usual computer in-betweens are left out on purpose, as in sprite or cel work, inside a real-time 3D scene.
**FOR A CODE-DRAWN RIG** For a fast action (a throw, a fall, a flinch) try 3 to 5 stepped poses with no blend while the camera stays smooth.
**SOURCE** GAME Watch report of the GDC 2015 talk (Japanese), 2015. https://game.watch.impress.co.jp/docs/news/20150307_691725.html
**CONFIDENCE** strong (what they did); "3 to 5" is our guess

**3.3 FINDING** On Into the Spider-Verse, twos were chosen because the poses look crisper. Making twos work with simulated hair and cloth and with a moving camera took joint work by several departments. The rate was then changed within a shot as a creative choice.
**FOR A CODE-DRAWN RIG** Twos are not a free switch. Body, held object, cloth and contact shadow must step TOGETHER; only the camera stays on ones.
**SOURCE** Interview with Josh Beveridge, Gizmodo/io9, 2018. https://gizmodo.com/how-spider-man-into-the-spider-verses-technical-wizard-1831179866
**CONFIDENCE** strong

**3.4 FINDING** Twos plus a camera or body that slides fast makes the figure stutter against the ground.
**FOR A CODE-DRAWN RIG** Use ones for walks, for any shot where the camera tracks the person, and for close holds with breathing. Use twos for acting in a near-still frame.
**SOURCE** No page we could open states this rule plainly; it follows from 3.3 and from our own foot-slide work.
**CONFIDENCE** our guess

**3.5 FINDING** A moving hold is planned backward: decide how long the next move takes, count back from its landing, and settle slightly until then. In the worked example poses land on frames 10 and 24, the move takes 5 frames, so the hold runs to 19.
**FOR A CODE-DRAWN RIG** Write "land frame" and "move length" for each pose. The hold is what is left. In that example about two thirds of the time is hold and one third is move; ours tend to be the reverse.
**SOURCE** Keith Lango (as 1.6).
**CONFIDENCE** strong

## 4. Acting choices for simple figures

**4.1 FINDING** Two bodies that face each other are handled by the eye as one unit: brain areas for bodies respond more to facing pairs than to the same bodies facing away. In search tasks facing pairs are found faster than back-to-back pairs.
**FOR A CODE-DRAWN RIG** Turning the BODIES, not only the pupils, is what makes "a conversation". This is the first fix for people who never turn to each other.
**SOURCE** brain-imaging and behaviour study of facing and non-facing body pairs, bioRxiv preprint 637082, 2019. https://www.biorxiv.org/content/10.1101/637082v1.full.pdf ; search result reported in Bunce et al., QJEP, in press at that link. https://eprints.whiterose.ac.uk/id/eprint/216677/1/Bunce%20et%20al%20%28in%20press%29%20QJEP.pdf
**CONFIDENCE** strong for the effect, debated for the reason (see DISAGREE)

**4.2 FINDING** A group is judged to be interacting more readily when people stand closer, face each other more directly and hold more open postures. The space in front of a person counts for more than the space behind.
**FOR A CODE-DRAWN RIG** If a full turn is not possible, close the gap and open the near arm. Three cues add up: distance, angle, openness.
**SOURCE** Zhou, Han, Liang, Hu and Kuai, Nature Human Behaviour 3, 2019 (abstract only). https://www.nature.com/articles/s41562-019-0618-2
**CONFIDENCE** strong

**4.3 FINDING** Head direction is read well even far out in side vision, to 90 degrees. Eye direction is read only within about 4 degrees of where the viewer is looking.
**FOR A CODE-DRAWN RIG** A glance made only with pupils is lost unless the viewer already looks at that face. Any look that carries the story needs a head turn. In a two-shot the listener's look must be a head turn.
**SOURCE** Loomis, Kelly, Pusch, Bailenson and Beall, "Psychophysics of perceiving eye-gaze and head direction with peripheral vision", Perception, 2008. https://vhil.stanford.edu/sites/g/files/sbiybj29011/files/media/file/loomis-perception-eye-gaze.pdf
**CONFIDENCE** certain

**4.4 FINDING** Stage teaching names fixed body positions: a quarter position is 45 degrees away from the audience, profile is 90, three-quarter is halfway from profile to full back. The more open the actor, the more important they seem.
**FOR A CODE-DRAWN RIG** Two talkers: the one who matters at 45 degrees, the other nearer 60 to 90. Swap when the power changes. This agrees with our own 50 to 70 degree test.
**SOURCE** "The Teacher Directs", Yale-New Haven Teachers Institute, unit 83.05.07, 1983. https://teachersinstitute.yale.edu/curriculum/units/1983/5/83.05.07/2
**CONFIDENCE** strong for the positions; the pairing of angles is our guess

**4.5 FINDING** Listeners copy the slow part of a speaker's head movement about 600 ms later. Listeners also make small fast nods, 2.6 to 6.5 a second: 22 % of the time as listener against 10 % as speaker.
**FOR A CODE-DRAWN RIG** Listener recipe: repeat the speaker's big head move, smaller, about 18 frames later. Add short bursts of tiny nods (one nod in 5 to 11 frames) for about a fifth of the listening time, placed on the speaker's stressed words or just after.
**SOURCE** Hale, Ward, Buccheri, Oliver and Hamilton, "Are you on my wavelength?", J. Nonverbal Behavior, 2020 (author preprint read). https://www.antoniahamilton.com/HaleWard_JNVB_preprint.pdf
**CONFIDENCE** strong; "on stressed words" is our guess

**4.6 FINDING** A virtual listener built on those two rules was liked and trusted more than one without nods (21 participants).
**FOR A CODE-DRAWN RIG** The recipe works on drawn people too, not only on real ones.
**SOURCE** Aburumman, Gillies, Ward and Hamilton, nodding in virtual reality, author manuscript, about 2022. https://research.gold.ac.uk/31730/1/Nodding%20as%20a%20Social%20Signal%20in%20Virtual%20Reality%28Author%29.pdf
**CONFIDENCE** strong (small study)

**4.7 FINDING** What builds the feeling of contact is that the listener's nods are tied to what the speaker is doing at that moment, not how many nods there are.
**FOR A CODE-DRAWN RIG** Never loop a nod. Key each one to a word time of the speaker.
**SOURCE** Gratch, Wang, Gerten and others, "Creating Rapport with Virtual Agents", 2007. https://people.ict.usc.edu/gratch/public_html/GratchIVA07-rapport.pdf
**CONFIDENCE** strong

## 5. Resting arms and hands, and ancient dress

**5.1 FINDING** People watched without knowing it in queues, stations and streets stood with weight mainly on one leg in 1,423 of 1,810 cases, against 387 evenly balanced. Left (679) and right (744) were nearly equal.
**FOR A CODE-DRAWN RIG** About four standing people in five should have their weight on one leg. Split left and right at random. A row of evenly balanced people is wrong.
**SOURCE** J. W. Smith, "The Act of Standing", Acta Orthopaedica Scandinavica, early 1950s (year not printed in the text we read). https://actaorthop.org/actao/article/download/30890/35778/84435
**CONFIDENCE** certain (as counted then)

**5.2 FINDING** One standing attitude lasted about 30 seconds on average, and 93 % lasted under a minute. Between short shifts the trunk and legs are almost still while head, eyes and hands go on moving.
**FOR A CODE-DRAWN RIG** Inside a 3 to 5 second shot a stander makes NO weight shift unless the story asks for it. Constant swaying is false. Keep the body quiet and let head, eyes and hands live.
**SOURCE** As 5.1.
**CONFIDENCE** strong

**5.3 FINDING** An Athenian speech of 346 BC says older statesmen thought it ill-mannered "to speak with the arm outside the cloak", and points to a statue of Solon with his arm inside. It adds that by then everybody spoke with the arm out.
**FOR A CODE-DRAWN RIG** The arm in the cloak's fold is a real, written-down sign of restraint. Use it for elders and dignified men at rest; an arm coming OUT of the cloak is then a gesture with meaning.
**SOURCE** Aeschines, Against Timarchus 25, tr. C. D. Adams, 1919. https://atlas.perseus.tufts.edu/library/passage/urn:cts:greekLit:tlg0026.tlg001.perseus-eng2:21-25/xml
**CONFIDENCE** strong for Greek public speakers; its use for Judea is our guess

**5.4 FINDING** The standing portrait of Aeschines shows how: right arm bent up to the chest inside the cloth as in a sling, fingers curled over the garment's edge; left arm bent behind the back under the cloth.
**FOR A CODE-DRAWN RIG** Cheap to draw well: one bent bulge under the mantle, one hand at the chest, taut folds running from the far shoulder. It removes the two hanging arms that make our people look like dolls.
**SOURCE** Teaching collection entry on the standing Aeschines, no year shown. https://classicalchopped.artinterp.org/omeka/items/show/27
**CONFIDENCE** strong

**5.5 FINDING** Statues of the Lateran Sophocles type have the right arm wrapped in the folds of the mantle, with only the right hand just coming out. Part of that hand is a modern repair.
**FOR A CODE-DRAWN RIG** The hand emerges at the edge of the cloth; do not draw a forearm. Do not copy the finger pose as ancient evidence.
**SOURCE** "The 'Sophocles' Statue: A Reply", Journal of Hellenic Studies 43, 1923. https://resolve.cambridge.org/core/journals/journal-of-hellenic-studies/article/sophocles-statue-a-reply/B5447FE03DD18888891E1D67F79B6323 ; repairs: Living Poets, Durham. https://livingpoets.dur.ac.uk/w/index.php/Lateran_Type_Sophocles
**CONFIDENCE** certain

**5.6 FINDING** The "Pudicitia" type gives a woman's version: weight on one leg, the other knee slightly bent, arms wrapped tightly in the garment, left hand raised toward the face. Only hands, face and neck show. The right hand is lost.
**FOR A CODE-DRAWN RIG** A ready rest pose for veiled women and mourners. One arm across the waist supports the other elbow; the raised hand holds the veil's edge.
**SOURCE** Walters Art Museum 23.88, 1st century BC. https://art.thewalters.org/object/23.88/
**CONFIDENCE** strong; what the two hands do in detail is our guess

**5.7 FINDING** Quintilian on wearing the toga: the left arm is raised only until the elbow makes a right angle. The best-looking hand has the thumb raised and the fingers slightly curved. The dress may loosen as the speech goes on.
**FOR A CODE-DRAWN RIG** Left forearm level, carrying the cloth's fold, for any mantled man. Default hand: thumb a little apart, fingers in a soft curve. Let the mantle slip over a long scene.
**SOURCE** Quintilian, Institutio Oratoria 11.3.137-149, about AD 95, tr. Butler, 1920-22. https://cts.perseids.org/read/latinLit/phi1002/phi001/perseus-eng2/11.3.137-11.3.149
**CONFIDENCE** strong (Roman orators)

**5.8 FINDING** Tertullian praises the Greek mantle for being put on in one circling move, resting on the shoulder without a belt, and being easy to put right.
**FOR A CODE-DRAWN RIG** A true small business for an idle hand: pushing the mantle's edge back onto the shoulder. One action, about a second.
**SOURCE** Tertullian, De Pallio 5.3, about AD 209, tr. V. Hunink, 2005. https://www.tertullian.org/articles/hunink_de_pallio.htm
**CONFIDENCE** strong for the garment; the idle action is our guess

## 6. Lip sync with a small mouth set

**6.1 FINDING** Measured speech does not have a fixed 150 ms picture lead. In running syllables the lips range from about 20 ms after the sound to 70 ms before it; in more complex speech from about 40 ms after to 200 ms before. The big lead belongs to isolated syllables and the start of an utterance.
**FOR A CODE-DRAWN RIG** Inside a sentence lead the sound by 0 to 2 frames. After a silence, open or shape the mouth 4 to 6 frames early.
**SOURCE** Schwartz and Savariaux, PLoS Computational Biology 10(7), 2014. https://pmc.ncbi.nlm.nih.gov/articles/PMC4117430
**CONFIDENCE** strong

**6.2 FINDING** For M, P, B and F, measured lip movement starts 137 to 240 ms before the sound after a pause, and 127 to 188 ms after a vowel.
**FOR A CODE-DRAWN RIG** The CLOSING move starts 4 to 7 frames early after a pause and 4 to 6 after a vowel; the closed shape itself lands on the sound.
**SOURCE** Chandrasekaran et al. 2009, quoted by Edwards et al., "JALI", SIGGRAPH, 2016. https://dgp.toronto.edu/~elf/JALISIG16.pdf
**CONFIDENCE** strong

**6.3 FINDING** For drawn, swapped mouths a research team working with professional animators reports two house rules: change the mouth 1 to 2 frames early at 24 fps, and never show a mouth shape for less than 2 frames.
**FOR A CODE-DRAWN RIG** At 30 fps: lead by 1 to 2 frames, and no shape under 3 frames (2 frames at 24 fps last 83 ms). Filter the lip-sync tool's output with this rule.
**SOURCE** Aneja and Li, "Real-Time Lip Sync for Live 2D Animation", arXiv 1910.08685, 2019. https://arxiv.org/pdf/1910.08685
**CONFIDENCE** strong

**6.4 FINDING** Automatic lip sync tends to "chatter", with extra changes around the true one. The same team removed it by letting the program look slightly ahead.
**FOR A CODE-DRAWN RIG** Smooth the tool's list before drawing: drop a shape that appears briefly between two like shapes, except a closed M, P or B.
**SOURCE** As 6.3.
**CONFIDENCE** strong; the exception is our guess, from 6.5

**6.5 FINDING** Working animators advise doing the jaw first, phrase by phrase: open on vowels by DIFFERENT amounts, close on B, P, M for at least 2 frames. One closed frame pops or does not read.
**FOR A CODE-DRAWN RIG** Scale mouth opening by the loudness or stress of the word. The stressed vowel is the widest; the rest stay about half.
**SOURCE** Jay Jackson, "Some Tips for Animating Dialogue", Animation Mentor, 2018 (credits Ham Luske's Disney principles). https://www.animationmentor.com/?p=5638
**CONFIDENCE** strong; "about half" is our guess

**6.6 FINDING** Do not key every letter. A slurred phrase of about 25 frames needs only its main shapes. Do not go open, closed, open within three frames, and do not freeze a held vowel: let it drift.
**FOR A CODE-DRAWN RIG** Aim for one clear open and close per stressed syllable; skip weak ones. Give a held vowel a small change of width.
**SOURCE** Keith Lango, "Inspired 3D: Lip-Sync and Facial Animation, Part 2", AWN, 2004. https://www.awn.com/print/vfxworld/inspired-3d-lip-sync-and-facial-animation-part-2
**CONFIDENCE** strong

**6.7 FINDING** At the end of a phrase keep the mouth open 2 or 3 frames into the silence, sometimes 5 or 6. Exception: a phrase that ends in M closes with the sound. Then relax to slightly open.
**FOR A CODE-DRAWN RIG** Add a tail of 3 frames to the last open shape of each phrase, then ease shut over several frames. A mouth that shuts on the last sample looks like a switch.
**SOURCE** J. K. Riki, "A Lip-sync Must-Know for Limited Style Animation", Animator Island, 2015. https://www.animatorisland.com/?p=3446 ; the relaxed ending also in 6.5.
**CONFIDENCE** strong

**6.8 FINDING** People notice bad sync sooner on a hammer blow than on a talking face. Unnoticed windows: hammer about 75 ms sound early to 188 ms late; speech about 131 ms early to 258 ms late.
**FOR A CODE-DRAWN RIG** Spend sync care on footsteps, blows and set-downs first: at most 2 frames early, 5 late. Lips forgive about 4 and 7.
**SOURCE** Dixon and Spitz, 1980, quoted by "Perceived synchrony for realistic and dynamic audiovisual events", Frontiers in Psychology, 2015. https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2015.00736/full
**CONFIDENCE** strong (the asynchrony was brought in gradually, so sudden errors may be seen sooner)

**6.9 FINDING** Clay animators keep pre-made mouths for each character but re-sculpt them to suit the voice and the acting.
**FOR A CODE-DRAWN RIG** The mouth set is a base. Multiply it by the emotion (corners up or down, one side higher), so the same "Ah" differs in grief and in joy.
**SOURCE** "Aardman Goes Back to Stop-Motion Basics With Early Man", VFX Voice, about 2018 (year not printed in the text read). https://www.vfxvoice.com/aardman-goes-back-to-stop-motion-basics-with-early-man/
**CONFIDENCE** strong

## 7. Walks

**7.1 FINDING** The rule "shoulders turn against the hips" depends on speed. In slow walking the chest nearly follows the pelvis (about 20 degrees of phase); near 1.5 m/s they are almost opposite (about 140).
**FOR A CODE-DRAWN RIG** Slow, solemn or old walkers: chest and hips turn almost TOGETHER, little twist. Brisk walkers: clear opposition. Strong counter-twist on a slow walk is a cartoon strut.
**SOURCE** "Coordination of Axial Trunk Rotations During Gait in Low Back Pain. A Narrative Review", J. Human Kinetics 76, 2021 (healthy-walker data). https://jhk.termedia.pl/Coordination-of-Axial-Trunk-Rotations-During-Gait-in-Low-Back-Pain-A-Narrative-Review,158493,0,2.html
**CONFIDENCE** certain

**7.2 FINDING** Below about 0.5 m/s both arms tend to swing together, twice per full stride, instead of one against the other.
**FOR A CODE-DRAWN RIG** In a very slow procession or a mourner's walk, do not swing the arms in opposition. A tiny shared sway on each step, or still arms holding the mantle, is right.
**SOURCE** As 7.1 (reporting Donker 2001 and Wagenaar and van Emmerik 2000).
**CONFIDENCE** strong

**7.3 FINDING** Loose arms trail the hips and shoulders by a few frames, with a slight bend even at full reach. The head tries to stay level and bobs more when the person is excited.
**FOR A CODE-DRAWN RIG** Delay the arm swing 2 to 4 frames behind the shoulders. Take most of the body's bob OUT of the head; give a little back for joy.
**SOURCE** George Maestri, "Learning to Walk", DV magazine, 1997. https://education.siggraph.hosting.acm.org/static/HyperGraph/animation/character_animation/walking/learning_to_walk.htm
**CONFIDENCE** strong; "2 to 4" is our reading of "a few"

**7.4 FINDING** Walkers who share one gait look as if they march. The advice is to give each a different step length in time, for example 10, 12 and 15 frames.
**FOR A CODE-DRAWN RIG** In any group no two people share a step time; differ by at least 2 frames.
**SOURCE** As 7.3.
**CONFIDENCE** strong

**7.5 FINDING** Robed walk with hidden legs: we found no textbook page we could open. A tool forum's usual answer is to keep the legs working but unseen, with the dress as a layer on top that gets its own drag.
**FOR A CODE-DRAWN RIG** Keep the planned feet and use them to drive the cloth: (a) the forward knee pushes a soft bulge in the front of the robe; (b) the hem swings to the planted side; (c) a shoe tip shows at the front contact; (d) keep the body's rise and fall and side shift, or the figure glides.
**SOURCE** Adobe Character Animator forum, "Walking animation with a dress", 2018 (question and pointer only; the linked answer would not open for exact reading). https://community.adobe.com/questions-571/walking-animation-with-a-dress-255790
**CONFIDENCE** weak for the source; (a) to (d) are our guess

## 8. Cloth and hair in limited animation

**8.1 FINDING** Loose parts drag behind the leading part and take longer to settle. In this rule heavier parts drag FARTHER and settle LATER; light parts drag less and stop sooner.
**FOR A CODE-DRAWN RIG** Order the lag by weight: headcloth edge and thin locks shortest, beard next, mantle ends and heavy hem longest. One shared lag for everything is the puppet look.
**SOURCE** John Lasseter, "Principles of Traditional Animation Applied to 3D Computer Animation", SIGGRAPH 1987. https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf
**CONFIDENCE** strong

**8.2 FINDING** In the same paper two like parts leave one after the other, about one or two frames apart, so that they do not move as one.
**FOR A CODE-DRAWN RIG** Left and right mantle ends, tassels and side locks: offset the pair by 1 or 2 frames.
**SOURCE** As 8.1.
**CONFIDENCE** strong

**8.3 FINDING** A survey of 2D animations found 86 uses of secondary motion and only three kinds: jiggling (43), swaying (37) and trailing (6). Most were on tails, clothing, hair, ears and hanging things.
**FOR A CODE-DRAWN RIG** The least that reads is TWO behaviours: a sway for long parts (hem, scarf, long beard) and a small jiggle for short parts (tassel, hair tuft). Full cloth simulation is not needed for a stylised look.
**SOURCE** Willett, Li, Popovic, Berthouzoz and Finkelstein, "Secondary Motion for Performed 2D Animation", UIST 2017. https://gfx.cs.princeton.edu/pubs/Willett_2017_SMF/paper.pdf
**CONFIDENCE** strong for the count; "not needed" is our guess

**8.4 FINDING** The same authors found that short jiggling parts look better with FEW control points (stiffer), and swaying parts need more points to look smooth.
**FOR A CODE-DRAWN RIG** Tassel or tuft: 1 or 2 points. Mantle end or long beard: 4 or more, so it makes a curve and not a hinge. A hem that turns as one straight line is the "swinging part" fault.
**SOURCE** As 8.3.
**CONFIDENCE** strong; the point counts are our guess

**8.5 STARTING NUMBERS (our guess, no source gives them)** At 30 fps: headcloth and hair lag 2 to 3 frames, settle 8 to 10; beard 2 to 4, settle 10 to 12; hem and mantle 4 to 6, settle 15 to 20. One pass beyond rest, then stop. Tune by eye.

## 9. Why a few moving marks look alive

**9.1 Heider and Simmel, 1944.** Shown a film of two triangles and a disc moving, a large majority described living beings with motives; only one viewer of the first group used almost purely geometrical words. https://pdodds.w3.uvm.edu/research/papers/others/1944/heider1944a.pdf
**FOR A STANDING LISTENER** Story comes from movement in answer to someone else's movement. One lean back when the speaker steps in says more than any idle loop. **CONFIDENCE** certain

**9.2 Tremoulet and Feldman, 2000.** A single plain shape looks more alive when it changes speed and direction, above all when its long axis turns to point the way it moves. Quoted by a Frontiers in Psychology paper, 2014. https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2014.01141/full
**FOR A STANDING LISTENER** Smooth, constant sway looks dead. Use rare changes: still, a quick turn, still. Turn the body to face what it attends to. **CONFIDENCE** strong

**9.3 Johansson, 1973.** Ten to twelve bright points on the joints are enough to see a person walking, and viewers see it after the first step or two. https://link.springer.com/content/pdf/10.3758/BF03212378.pdf
**FOR A STANDING LISTENER** Joint motion carries the life, not drawing detail. The same sensitivity means wrong joint timing is noticed at once. **CONFIDENCE** certain

**9.4 Troje, 2002.** In walking figures made of points, the way they move tells viewers more about whether it is a man or a woman than the body's proportions do. Quoted by Troje et al., Journal of Vision 6, 2006. https://www.ocf.berkeley.edu/~knakayama/wp-content/uploads/2019/03/139JournalofvisionTroje06.pdf
**FOR A STANDING LISTENER** Two people with different robes but the same motion are the same person. Give each named person their own tempo, sway width and head habit. This also helps a figure be known from behind. **CONFIDENCE** strong

## NOT KNOWN

- **No degree threshold** for "these two are facing each other". We found the direction of the effect, stage positions and our own test, but no measured minimum.
- **No count of where people rest their hands.** The standing study (5.1) counts weight, not hands. We found no other observed count.
- **No measured lag or settle time** for hems, beards or hair in drawn animation, and no viewer test of how little is enough.
- **No frame count from a primary source for "how long a pose must be held to read"** beyond what we already have.
- **The robed walk:** no professional source on hidden legs that we could open.
- **Books not readable, so not cited:** Williams, Thomas and Johnston, Goldberg, Tony White, Preston Blair, Whitaker and Halas, Stanchfield's Drawn to Life.
- **How Bluey, Carmen Sandiego, Big City Greens, The Loud House or South Park handle kneeling, sitting and back views:** not found.
- **Hilda** (Mercury Filmworks, Toon Boom blog, 2022) was read only through a summariser: goal of looking drawn by one hand. Not used above.
- **Van Wassenhove 2007** and the original Dixon and Spitz 1980: abstracts would not open; only the second is used, as "quoted by".
- **Palmyra men with the arm in the cloak:** known to us only from search snippets, so no claim is made. This is the best next lead for the Near East.
- **Aardman's and Disney's official mouth counts:** search results disagree and no studio page settles it.
- **Would not open:** O'Reilly, Sage, PubMed, British Museum, Met Museum, MFA Boston, core.ac.uk, Adobe help pages, the Guilty Gear slide PDF, the author's own walking page (biomotionlab).

## WHERE SOURCES DISAGREE

| Question | One side | Other side | What we suggest |
|---|---|---|---|
| How early is the mouth? | At least 2 frames early always (Lango 2004); 1 to 2 (Aneja and Li 2019) | Real lips run from slightly late to 70 ms early in running speech (Schwartz 2014) | 1 to 2 frames inside a sentence, 4 to 6 after a silence |
| Is there a 150 ms picture lead? | Earlier work, still used in speech tools | Only for isolated syllables and starts (Schwartz 2014) | Treat it as a rule for phrase starts |
| Does the mouth end with the sound? | Closed on the last sound (common practice) | Open 2 to 6 frames longer (Riki 2015, Jackson 2018) | Hold open, except after M, P, B |
| Stagger the body parts by a frame? | Common teaching; also one or two frames between twin parts (Lasseter 1987) | Weak alone, gives hitches (Lango 2009) | Shape change first, stagger last |
| Do heavy parts lag more? | Yes, farther and longer (Lasseter 1987) | Willett 2017: heavy things sway slowly and stiffly, light ones move freely and may be exaggerated | Heavy = slow and late; light = quick, may be wide |
| Redraw or a richer rig? | Draw new poses (Cuphead, Archer action) | Rigs built to deform far (Bat-Fam 2025) | In code: new drawing for folds and views, deforming spine for leans |
| Twos | Crisper (Spider-Verse 2018) | Some teachers call it choppy (search snippet only, not verified) | Twos only in near-still frames |
| Why do facing pairs stand out? | Seen as a social unit (Papeo and colleagues) | No special whole-pair processing found in four experiments (Bunce et al.) | The effect is enough for us; the reason does not matter |
| Was the arm kept in the cloak? | Aeschines: yes, the old manners, see Solon's statue | Demosthenes 19.251: that statue was under fifty years old. Reported by C. Keesling, Early Greek Portraiture, 2017, https://www.cambridge.org/core/product/1057BF25B2B2EA4841D3BFD3688DA135/core-reader | A sign of restraint, not proof of daily habit |
| Shoulders against hips in a walk | Always mirrored (Maestri 1997) | Only at brisk speed (gait review 2021) | Follow speed |
