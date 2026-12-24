# Picture research notes: what makes a picture read on a small tall screen (2026-12-24)

What this is: outside research for `05_WORLDS_RESEARCH.md`. Most useful question first: 4, 1, 3, 2, 5.

How to read each finding:
- **Do** = what to change.
- Confidence word: certain, strong, debated, weak, our guess.
- Mark: **NEW** (we did not have it), **SHARPER** (we had it vaguely, this gives a number or a method), **AGREES** (we had it).
- "Read" = I read the paper or article. "Abstract" = only its summary. "Search summary" = only what a search showed me; treat it as a lead.

Turning metres into pixels (our own figure, finished picture 1920 px tall): full shot 3.8 m tall = about 505 px a metre;
medium shot 3.0 m = 640; medium close 2.3 m = 835; close 1.9 m = 1010. All pixel numbers below are OUR arithmetic from the papers' metres.

One warning for all of question 4. The tests used realistic moving figures, mostly on a monitor, with people told to look for errors.
A viewer of a Short is not looking for errors, and our figures are drawn. So the ORDER of what is noticed is safer than the exact numbers.

---

## QUESTION 4. Which physical errors do viewers notice?

### 4A. Falling, jumping, throwing

**4.1 Floaty is seen long before heavy.** In altered human jumps, gravity could rise to about 12.7 m/s² but fall only to about 9.0
before viewers objected (real: 9.8). That is about 8 % too floaty against 30 % too heavy.
- Do: when unsure, make a fall or jump FASTER, never slower. In a full shot a falling thing gains 5.0 to 7.1 px a frame, every frame (true value 5.5). In a medium shot 6.4 to 9.0.
- Reitsma, thesis, 2006 (the 2003 SIGGRAPH study with Pollard); read. https://www.csd.cmu.edu/sites/default/files/phd-thesis/CMU-CS-06-161.pdf
- strong · NEW

**4.2 An unexplained speed-up in the air is easier to see than a slow-down.** Also: a wrong sideways speed is easier to see than a
wrong up-and-down speed. Example limits: sideways about -0.13 to +0.10 m/s; up and down about -0.32 to +0.22 m/s, for a jump moving about 1.5 m/s sideways.
- Do: once feet leave the ground, sideways speed is constant to the landing. No easing on it. In a full shot a change of about 1.7 px a frame is already at the limit.
- Same source. strong · NEW

**4.3 We judge people more strictly than balls.** The same gravity error was easier to see on a human figure than on a ball.
- Do: spend the exactness on bodies first, then on objects.
- Same source. strong · NEW

**4.4 A throw may leave the hand too fast, not too slow.** Release speed could be raised about 48 % and was still accepted half the time.
It could be cut only about 26 % (overarm) or 14 % (underarm).
- Do: if a throw must reach its mark in fewer frames, speed it up. Never let it drift.
- Vicovaro, Hoyet, Burigana, O'Sullivan, 2014; read. https://studios.disneyresearch.com/wp-content/uploads/2019/03/Perceptual-Evaluation-of-Motion-Editing-for-Realistic-Throwing-Animations-Paper.pdf
- strong · NEW

**4.5 When a machine throws, it is the other way round.** With a ramp in place of the person, slower was accepted (about -35 to -39 %)
and faster was not (about +14 to +25 %).
- Do: for a thing that rolls or slides off something, err slow. For a thing a person throws, err fast.
- Same source. strong (one study) · NEW

**4.6 Changing the thrower's body to match did not clearly help.** The ball's own path carried the judgement.
- Do: fix the flight before polishing the arm.
- Same source. debated (one study) · NEW

**4.7 The release frame must be exact.** A ball leaving the hand 10 ms early or late was not noticed. 20 ms or more was.
One of our frames is 33 ms. Seen from the side, too EARLY was worst overarm and too LATE was worst underarm.
- Do: the thing leaves the hand on the exact frame when the hand is fastest. One frame off can be seen.
- "FauxThrow", 2022 (34 people); read. https://ar5iv.labs.arxiv.org/html/2208.02166
- strong (one study) · NEW

**4.8 Many people believe a thrown ball keeps speeding up after it leaves the hand.** About 40 to 54 % chose that as most natural, depending on the test.
- Do: do not copy the wrong belief. It does explain why a fast start is forgiven (4.4).
- Hecht and Bertamini, 2000; read in part. https://experimental.psychologie.uni-mainz.de/files/2024/06/2000hecht-bertamini-projectil.pdf
- strong as a belief; weak as a drawing rule · NEW

### 4B. Hits and contact

**4.9 A visible gap is the least forgiven collision fault.** In simple scenes about 1 mm of gap between two "touching" things was enough.
- Do: things that touch must touch in the picture. Aim for 0 px of daylight on the contact frame. A small overlap is the safer mistake (see 4.12).
- O'Sullivan, Dingliana, Giang, Kaiser, 2003. I could not open it. Numbers are as quoted in Yeh, Reinman, Patel, Faloutsos, 2009, "Fool Me Twice"; read. https://www.eecs.yorku.ca/~pfal/Petros_Faloutsos/Publications_files/TOG-09.pdf
- strong · NEW

**4.10 The angle after a bounce may be very wrong.** About 50 to 60 degrees off was tolerated in simple scenes. Speed after the hit could be 40 % low or 50 % high.
- Do: aim debris and bounces where the picture needs them. Do not spend hours on the true angle.
- Same source. strong · NEW

**4.11 A late reaction breaks "this caused that".** A pause between the touch and the response makes the two look unconnected.
- Do: the struck thing moves on the contact frame or the next one. Up to about 50 ms (1.5 of our frames) the link held steadily in the classic tests. By about 100 to 200 ms (3 to 6 frames) it fades. Studies differ on where, and a 2025 repeat did not fully match the classic numbers.
- Michotte's work and White's 2025 repeat; search summary only. https://orca.cardiff.ac.uk/id/eprint/178603/1/white-2025-michotte-s-research-on-perceptual-impressions-of-causality-a-registered-replication-study.pdf
- debated on the exact number, strong on the direction · NEW

**4.12 In a busy fast scene almost nobody sees things pass through each other.** Overlaps of 20 to 25 cm went unnoticed in fast piles of objects.
- Do: exact contact for the ONE thing the eye is on. Loose contact for the pile behind it.
- Yeh and others, 2009, as above. strong · NEW

### 4C. Feet and limbs

**4.13 Foot slide: sideways is worst, forward is best hidden.** On a floor WITH lines, a slide was seen at about 21 mm forward, 11 mm backward and only 5 to 6 mm sideways.
- Do: on paving, tiles or boards, the planted foot stays within 10 px forward, 5 px backward and 3 px sideways in a full shot.
- Prazak, Hoyet, O'Sullivan, 2011; read. https://mprazak.info/assets/sca2011.pdf
- strong · SHARPER (we held one number, 21 mm, for all directions)

**4.14 A plain floor hides a lot.** With no lines on the floor the limits rose to about 84 mm forward and 14 to 18 mm sideways. Backward stayed strict (21 mm).
- Do: put hard walks on sand, earth or grass. Keep paving lines away from the feet of a walker you cannot perfect.
- Same source. strong · NEW

**4.15 A slightly longer leg is a better cure than a heavy re-solve.** Viewers preferred the clip mended by lengthening the leg a little (72 % of choices). Limb changes up to about 20 % have gone unseen when attention was elsewhere (Harrison 2004, as quoted there).
- Do: allow the leg to stretch a few per cent to hold a planted foot. Never on an arm the shot looks at.
- Same source. strong for legs; weak beyond that · NEW

### 4D. Weight

**4.16 The MOVEMENT tells us the effort; the SIZE of the object tells us the weight.** If they disagree, the lift looks less natural.
- Do: a big jar moved fast and evenly reads as empty. Fix the speed first, then the size.
- Yamac, O'Sullivan, Neff, 2024; read conclusions. https://www.cs.ucdavis.edu/~neff/papers/PerceptionOfPhysicalityErrors_TAP_2024.pdf
- strong · SHARPER

**4.17 Strain in the FACE AND NECK raises the effort we see. Body muscles alone do much less.**
- Do: on a heavy lift add a pressed mouth, a set jaw and a stiff neck. This is cheap on our rig.
- Same source. strong · NEW

**4.18 The time the hands spend on the object before it moves is a main clue to weight.**
- Do: heavy = hands arrive, close, wait, then the body moves, then the thing. Light = no wait.
- Shim and Hecht and co-authors, 2009; search summary only. https://experimental.psychologie.uni-mainz.de/files/2024/06/2009_shim-hecht-qjep-better.pdf
- weak (I did not read the numbers) · SHARPER

### 4E. Light and shadow errors

**4.19 People are poor at checking light direction.** In drawn test scenes an object lit from the wrong side was found only by chance up to about 20 degrees off. The limit was 20 to 30 degrees, and about 30 to 40 degrees in photographs.
- Do: a figure's light side must be on the right SIDE. Being 20 degrees off does not matter. Stop tuning finer than that.
- Lopez-Moreno and others, 2010, "Compositing images through light source detection"; read. https://graphics.unizar.es/papers/CG2010_light_detection.pdf
- strong · NEW

**4.20 Viewers do not compare light across the whole picture.** The eye checks locally.
- Do: shape light for the picture, person by person, as painters do.
- Ostrovsky, Cavanagh, Sinha, 2005; abstract. https://dspace.mit.edu/handle/1721.1/7243
- strong · NEW

**4.21 Wrong shadows are mostly missed, except when opposite.** People were right 61 % of the time on shadow scenes (guessing gives 50 %). When they turned a shadow themselves, only about half came within 10 degrees of the truth. Shadows pointing in OPPOSITE directions are caught nearly always (Farid and Bravo 2010, as quoted there).
- Do: shadows may be bent, lengthened or moved for the composition. Never let two shadows in one shot point opposite ways.
- Nightingale, Wade, Farid, Watson, 2019; read. https://hfarid.org/downloads/publications/app19.pdf
- strong · NEW

**4.22 But a pasted-in object with the wrong light IS felt more often than not.** Mismatched light was spotted 61 to 65 % of the time in a real scene. Direction was the part that gave it away.
- Do: this is our case, a drawn person in a built set. Get the side right every time, then stop.
- Xia, Pont, Heynderickx, 2014; read. https://pmc.ncbi.nlm.nih.gov/articles/PMC4411985
- strong · NEW

**4.23 The shadow's SHAPE matters less than its being there and being attached.** Shadows are linked to things by coarse detail, and their exact shape is discounted early.
- Do: a simple, clearly joined shape beats a perfect outline. A shadow that MOVES with the thing reads best as a shadow.
- Kersten and Castiello, 2004, editorial; read. (Perception 33, 1277.)
- strong · SHARPER

**4.24 A moving shadow can change the path we think a thing takes.** The same moving ball looks as if it rises or slides back when only its shadow changes.
- Do: a hop, a landing or a hovering thing is told by the gap between it and its shadow. Animate that gap.
- Kersten, Mamassian, Knill, 1997; search summary. https://journals.sagepub.com/doi/10.1068/p260171
- strong (a well-known effect) · NEW

**4.25 Without a shadow things float, and an odd-looking shadow still works.** In headset tests even a LIGHT, impossible shadow told people an object touched the floor (about 86 to 91 % right), sometimes better than a dark one.
- Do: on a dark floor, where a dark shadow vanishes, use a lighter ring or a light edge at the feet.
- Adams and others, 2022; read. https://ar5iv.labs.arxiv.org/html/2201.01889
- strong in headsets; our guess for drawn video · NEW

### 4F. Drawn figures are given a little more room

**4.26 The less human the figure, the more some flight errors are forgiven.** The same jumps were shown on different kinds of figure. People were stricter on the more human-like ones, for some errors only.
- Do: read the limits above as slightly strict for our drawn people. Do not read them as "anything goes".
- Reitsma, Andrews, Pollard, 2008; search summary (the page would not open). https://www.ri.cmu.edu/?p=10106
- strong · NEW

**4.27 Squash and stretch may go well past real physics and still look right.** Balls with a little of it looked as true as balls with none.
- Do: squash is safe on things. It buys more life than exact physics does. Our rule against it on holy figures stays.
- Schmidt, Noejovich, Chakalos, Phillips, 2024; abstract. https://jlupub.ub.uni-giessen.de/handle/jlupub/20984
- strong · SHARPER

### 4G. The order to fix things in (our reading of all of the above)
1. A gap at a touch. 2. Release or reaction on the wrong frame. 3. Floating falls. 4. Sideways foot slide on a lined floor.
5. No shadow at the feet. 6. Light on the wrong SIDE. Then, far behind: exact bounce angles, exact shadow direction, overlaps in a crowd.
- our guess (the papers do not rank these against each other) · NEW

---

## QUESTION 1. Composing for the tall frame

Honest start: I found no published eye-tracking test that compares tall and wide versions of the same film. Most of what follows is the
experience of people who shoot this way.

**1.1 Use fifths, not thirds.** A face on the third line of a tall frame has almost no room to look into. Moving it nearer the edge, with a wider lens, gives the room back.
- Do: for a person looking across the frame, put the eyes near 20 % or 80 % of the width in medium and wide shots. Keep the right side clear of YouTube's buttons below mid-height.
- Clayton, 2019; read. https://eprints.whiterose.ac.uk/180677/1/EuroMedia2019_52556.pdf
- weak (one film-maker's method, no test) · NEW

**1.2 A close-up should be cut lower than in cinema.** Copying a normal close-up fills about four fifths of a tall screen with the face, against about half of a wide one. He suggests framing to about the navel.
- Do: make the "to the waist" shot our normal close shot. Save the full face for one or two peaks.
- Same source. weak · SHARPER

**1.3 Build the set around things that are tall or go away from us.** Stairs, corridors, straight roads, ladders, tunnels, caves, doorways.
- Do: for each scene name ONE tall or receding thing the shot is built on.
- Same source. weak, but every maker I read says it · AGREES

**1.4 Up and down is the tall frame's own camera move.** A rising or sinking camera has room to lead into. A sideways one has none.
- Do: use a crane or a tilt where a wide film would pan.
- Same source. weak · SHARPER

**1.5 Turn sideways action into a diagonal.** Someone crossing a tall frame is gone in a second.
- Do: place the camera about half way between "beside the path" and "in front of it". The walker then grows or shrinks and stays in the picture.
- Same source. weak · SHARPER

**1.6 Two people: one near, one far, both sharp.** Or keep them very close, or go wider to show whole bodies.
- Do: stagger them in depth. Do not blur the second one away.
- Clayton 2019, above; and a shot-by-shot reading of the tall short "The Stunt Double" (2020); read. https://www.premiumbeat.com/blog/framing-shots-for-vertical-cinema
- weak · AGREES

**1.7 Height in the frame says who has power.** The strong person high, the weak one low. A small person low with a great empty space above looks lost.
- Do: use stairs, sills and steps to put two faces at different heights.
- Clayton 2019. Clayton 2021 reports Whissel's study of up and down in big films (rise = hope and freedom, fall = dread and loss); read in part. https://eprints.whiterose.ac.uk/id/eprint/180724/6/10509208.2021.pdf
- debated (film reading, not a test) · SHARPER

**1.8 People link God with "up".** In six experiments, words for God were sorted faster with "up" words or at the top of the screen. Pictures of God were remembered higher than they had been, and the devil lower.
- Do: light, help and heaven come from the TOP of the tall frame. This suits our format and our subject.
- Meier and others, 2007; summary by the American Psychological Association and search summary. https://www.apa.org/monitor/nov07/whatsup
- debated (mostly Western people; one search mentioned a 2021 repeat, a second search could not confirm it) · NEW

**1.9 A hand held to the face is a natural tall shot.** The line from hand to eyes is upright. So are whole figures, shoes and all.
- Do: show a held object just below the face in one shot, not in a separate insert.
- Clayton 2019. weak · NEW

**1.10 Wide place shots are the format's weak spot.** They leave empty bands.
- Do: put a person low in the landscape for size, or look between or past something near. Fill sky with a title only if the shot has no other text.
- Clayton 2019; PremiumBeat, above. weak · SHARPER

**1.11 A turned picture can help.** In "The Stunt Double" two duellists are seen from straight above, one at the top and one at the bottom.
- Do: a straight-down view turns a left-right meeting into a top-bottom one. Good for a table, a boat, a duel or a grave.
- PremiumBeat, above. weak · NEW

**1.12 Focus deeper than you would in a wide film.** A trade article advises about f/5.6 to f/8, because an off-centre person easily falls out of focus.
- Do: keep both people of a two-shot inside the sharp zone. Our blur is for things nearer than the subject.
- The same article says to stand a little wider than usual and use tight shots only now and then. That agrees with 1.2.
- TV Technology; read. https://www.tvtechnology.com/features/going-vertical-resistance-is-futile
- weak · SHARPER

**1.13 A subject held in the centre is easier to watch than one that wanders.** Longer looks and fewer eye jumps, 40 people on their own phones.
- Do: place off-centre by all means, but do not let the subject drift about inside a shot.
- RealEye (a company that sells eye-tracking), 2025. https://realeye.io/blog/post/the-gravity-of-the-center-what-grabs-attention-in-vertical-videos/
- weak (no numbers given) · AGREES

**1.14 In cartoons too, the eye goes to what moves, and to the middle.** 20 people, 200 cartoon and game clips. Makers mostly place the main figure near the middle. Sound also pulls the eye.
- Do: only ONE thing moves strongly at a time, and it is the thing the line is about.
- NPF-200 study, 2023; read. https://ar5iv.labs.arxiv.org/html/2308.12163
- strong · SHARPER (it is about drawn pictures, our case)

---

## QUESTION 3. Light shapes in stylised films and games

**3.1 Klaus: light was drawn as SHAPES, on key frames, one kind of light at a time.** Key, bounce, ambient, dark creases, rim. A tool carried the shapes between key frames. Shading that looked "too 3D" was simplified.
- Do: for each shot DRAW the edge of the light first (one closed shape), then let code move it. Not a soft gradient.
- Cartoon Brew, 2019; read. https://cartoonbrew.com/feature-film/how-klaus-draws-on-centuries-old-artistic-principles-to-push-2d-animation-forward-182325.html
- certain (the makers say so) · AGREES (it backs U1 in `05_WORLDS_RESEARCH.md`)

**3.2 INSIDE: every light effect was placed by hand as a flat patch.** Patches for bounced light, shine, rim, dark corners and CAST SHADOWS. The torch's shadows follow it and grow with its height. Patterned light ("cookies") came late, and suggested richer shadows than were there.
- Do: this is the cheapest method for our sets. A flat patch on the floor or wall in the set's own perspective: a window's light, a lattice, leaves, a ladder's shadow.
- Playdead's own page; read. https://blog.playdead.com/articles/the_lighting_of_inside/lighting_of_inside.html
- certain that they did it · NEW

**3.3 Lunarium: let the PEOPLE cast the real shadows.** Backgrounds are painted flat on simple shapes. The player figures are among the few things with live shadows. That makes them stand out AND belong.
- Do: if only one thing in a shot gets a true shaped shadow, it is the main person.
- 80 Level; read. https://80.lv/articles/how-lunarium-blends-hand-painted-2d-art-with-3d-environments
- certain that they did it · NEW

**3.4 Sable: the first cure for a flat-shaded world was shadows, then fog, then lines.** The makers let things cast shadows as often as possible, even by moonlight. It told players where they stood. Outlines fade with distance.
- Do: that is also our order of work. Shadows first. Fade the ink lines of far things.
- Game Developer, about 2022; read. https://www.gamedeveloper.com/marketing/how-shedworks-refined-the-art-of-sable-in-pursuit-of-readability
- certain (their account) · SHARPER

**3.5 The Wild Robot: decide what to REMOVE on the lit side and on the shadow side.** Trees are strokes, outlines and splashes, not leaves. Detail was dropped while building, not filtered afterwards. Shadow edges were softened on purpose.
- Do: write one line per set: "in the shadow we drop ___". For example: no stone joints in the dark part of a wall.
- The Ankler, interview with the effects supervisor; read. https://theankler.com/?p=12944
- certain (their account) · NEW (as a written step)

**3.6 Puss in Boots: The Last Wish: whole towns were flattened at the lighting stage** so the people stay clear. Their glow has texture and is not a plain blur.
- Do: reduce the background's contrast shot by shot, after lighting. Do not build one level of detail for all shots.
- VFX Voice, 2023; read. https://vfxvoice.com/wishing-upon-a-star-for-puss-in-boots-the-last-wish/
- certain (their account) · SHARPER

**3.7 The same film sharpens detail near the characters and lets it go loose toward the edges of the frame.**
- Do: see 5.1. There is a real test behind this one.
- Post Magazine and befores & afters, 2023; search summaries only (the first page refused me). https://beforesandafters.com/2023/01/11/heres-how-dreamworks-lent-a-whole-new-brand-of-stylized-look-and-feel-to-puss-in-boots-the-last-wish
- strong · SHARPER

**3.8 Nimona: strong window light with a bloom laid ACROSS the people and statues.** The bright layer was kept separate so it could be turned up alone. Motion blur was cut down to keep action crisp.
- Do: let the light shape cross the person, not stop at the wall behind. That one overlap ties a flat figure to a built room.
- befores & afters, 2023; read. https://beforesandafters.com/2023/07/25/why-the-animated-feature-nimona-could-not-have-been-achieved-without-compositing/
- certain that they did it; the "ties them together" part is our guess · NEW

**3.9 Spider-Verse: light can be made of marks.** Dots for light, hatched lines for shadow, mostly added after rendering.
- Do: nothing now. Fine dots and hatching are the first thing phone video destroys (2.3).
- Foundry; search summary. https://www.foundry.com/insights/film-tv/graphic-look-in-comp-spiderman
- certain for them; our guess that it fails for us · AGREES

**3.10 Arcane: simple 3D shapes with painted pictures projected on them, light painted in.**
- Do: we hold this. It means a light shape may be PAINTED into the wall when the camera hardly moves.
- 80 Level; RedShark News; search summaries. https://80.lv/articles/arcane-artists-show-how-they-combine-traditional-art-3d-for-backgrounds
- strong · AGREES

**3.11 A game's heroes are drawn light at the top and dark at the feet.** Colour strength also rises toward the head. Busy parts are balanced by quiet parts.
- Do: darken robes a little toward the hem (brightness only). It pulls the eye to the face and seats the feet in the floor.
- Valve's Dota 2 character art guide, 2012; search summary (the page did not load for me). https://help.steampowered.com/faqs/view/0688-7692-4D5A-1935
- strong as craft · NEW

**3.12 A five-step recipe for a light shape on a flat-shaded set** (put together from 3.1 to 3.8):
1. Choose the opening (door, window, lattice, leaves) and draw its patch on the floor and up the wall.
2. Let the patch pass over the person: one clear edge on the robe, on the side the plan says.
3. The person's own shadow falls INTO the bright patch. Dark on light is where a shadow can be read.
4. Drop detail in the dark part. Keep it in the bright part.
5. Bend the shadow toward the subject if that helps (4.21 allows it). Never opposite to another shadow.
- our guess (each step has a source; the recipe as a whole is untested) · NEW

---

## QUESTION 2. Small screens and compression

Our reports `01_raw_B_picture_pipeline.md` and `01_raw_C_eye.md` already hold most of this. Only the additions are here.

**2.1 Judge sizes in pixels per degree.** At about 35 cm the tall frame is about 10.6 by 19 degrees, so 100 px is about 1 degree. We see sharply only about 1 to 2 degrees at a time.
- Do: the thing that matters must work inside a 200 px circle, or be simple enough to read as one shape.
- our guess (arithmetic from phone distances we already hold) · SHARPER

**2.2 The best shot size depends on the content.** With tiny mobile pictures, medium shots did best for news. For football, very wide shots were only worse below 240 by 180 dots.
- Do: small wide figures are fine when the ACTION is the story. Come close when the FACE is.
- Knoche and Sasse, 2008; search summary; very old small screens. https://link.springer.com/doi/10.1007/s11042-006-0076-5
- weak for today's phones · NEW

**2.3 What compression takes first:** film grain, fine texture and thin lines (our tables). Smooth dark gradients turn into bands.
- Do: 4 px lines or thicker; grain 0 to 1.5 %; give a dark wall a few big shapes instead of a smooth fade. A shaped light patch (3.12) also hides banding, because it has edges.
- Our own `01_raw_B_picture_pipeline.md`. strong · AGREES (the last point is our guess)

**2.4 Fast sideways moves break up.** A cinema rule of thumb takes 7 seconds as the fast limit for a pan across the screen, about 4.7 degrees a second. Judder grows with speed and with brightness. 60 frames a second shows little; 30 still shows it.
- Do: on a phone that would be about 16 px a frame, or about 2.3 seconds to cross one frame width. Slower than that = smooth. For faster moves, go VERY fast (a whip) and do not stay in between.
- Chapiro, Atkins, Daly, 2019; read. https://achapiro.github.io/Cha19a/cha19a.pdf
- strong for cinema; our guess for the phone number · NEW

**2.5 Strong reds on dark lose their edges.** Video stores colour at a quarter of the sharpness of brightness.
- Do: a red thing needs a BRIGHTNESS edge too (a light rim or a dark line). Check it in grey.
- Common knowledge about video; I did not find a good study to cite. our guess on how much it hurts us · SHARPER

---

## QUESTION 5. Rich but not busy, and camera moves that add depth

**5.1 Detail pulls the eye, and it has been tested.** Drawn scenes were shown with colour, contrast and lines strong at one place and weak elsewhere. Viewers looked more at that place. COLOUR AND CONTRAST worked better than extra LINES. Both together worked best.
- Do: turn down colour strength and contrast away from the subject first. Removing lines comes second.
- Cole and others, 2006 (13 people); read. https://gfx.cs.princeton.edu/pubs/Cole_2006_DGI/cole06_stylizedfocus.pdf
- strong · SHARPER

**5.2 Fading the background toward one colour can look like fog by accident.** The same authors saw it. Their cure: use FEWER colours there, not paler ones.
- Do: indoors, simplify a far wall to two or three flat tones. Keep fading for real distance outdoors.
- Same source. strong (makers' note, not a test) · NEW

**5.3 Less detail around the face makes the eye calmer and faster.** With Rembrandt-like portraits, viewers made fewer eye jumps than with plain photographs. They reached the detailed eye about 70 ms sooner, and more than 170 ms sooner when the NEIGHBOURING area was softened.
- Do: to make a face stronger, soften what is NEXT to it (collar, shoulder, wall behind the head) before adding anything to the face.
- DiPaola, Riebe, Enns, 2010 (32 people); read. https://eclass.asfa.gr/modules/document/file.php/AHT4108/REMBRANDT%27S%20TEXTURAL%20AGENCY.pdf
- strong · NEW

**5.4 Firewatch: a few very distinct colour layers, and few kinds of tree.** 23 tree models filled the whole forest. The important things got MORE surface detail than the rest. Sizes were set by what looked right.
- Do: spend texture as a signal. If the well matters, the well alone has stone joints.
- PC Gamer and GDC talk reports, 2015 to 2016; search summaries. https://www.pcgamer.com/uk/why-less-is-more-when-it-comes-to-firewatchs-beautiful-trees/
- strong as craft · SHARPER

**5.5 A camera that travels is felt more than a zoom.** Viewers called the carried camera "real", like someone walking. Brain activity linked to movement was strongest for it. The gap between zoom and carried camera was small and showed only in part of the clip.
- Do: for the moments when we want to "step in", move the camera through the set so near things pass. Keep the plain zoom for emphasis.
- Heimann and others, 2019 (16 people); read. https://pmc.ncbi.nlm.nih.gov/articles/PMC6415856
- debated (small study; its own text is not fully consistent) · SHARPER

**5.6 A zoom or a turn on the spot shows no new depth.** Nothing near slides over anything far. Only travel does that.
- Do: we hold this (`23b`, `checkParallax`). It stands.
- certain (geometry) · AGREES

---

## WHERE THIS DISAGREES WITH OUR RULES

1. **Film grain at 3.5 %.** `ULTRA_2026-12/21_LIGHT_COLOUR_RESEARCH.md` (line 913) says it helps against banding, and `SceneWrapper` has it on. Our newer `01_raw_B_picture_pipeline.md` found that phone video wipes it out or makes it flicker. Side with the newer note: 0 to 1.5 %.
2. **One number for foot slide (21 mm).** `ULTRA_2026-12/13_LOCOMOTION_RESEARCH.md` line 408 and the check built on it. True only forward on a lined floor. Sideways it is 5 to 6 mm, backward 11 mm. On plain ground forward slide is far freer.
3. **"Off-centre on purpose: left or right third."** `shot-design/references/VERTICAL_COMPOSITION.md` rule 5. Clayton says thirds are too tight in a tall frame and uses fifths. The phone study favours a subject that stays central. All of this is weak evidence. Suggestion: a still subject may sit at a fifth; a moving subject stays near the middle.
4. **Close-ups.** Same file. We allow full-face close-ups freely. Clayton would cut most of them at the waist. Weak evidence. Our own best measured video opened on a close face, so do not change openings because of this.
5. **Exact light and shadow direction.** `ULTRA_2026-12/21b_LIGHT_COLOUR_BUILD.md` works it out precisely. Keep it, it is free. But do not reject a better-looking shadow for being 20 degrees "wrong".
6. **A small zoom drift on every shot** (CLAUDE.md, Camera). It adds motion, not depth. For the shots meant to pull people in, use travel. Small study, so a lean, not a rule.
7. **Falls and slow motion.** The older "4 to 8 frames of slow motion on impact" note (CLAUDE.md, section 3) sits close to the fault people see most easily: floaty bodies. Slow the WHOLE picture clearly or not at all. Never only the body. (Our reading; no test of this.)

## CHECKS WE COULD BUILD

On a plan (no rendering needed):
1. **Fall check.** From the recorded path of anything in the air: speed gained per frame against the shot's pixels per metre. FAIL below 9.0 m/s², WARN above 12.7. Sideways speed change over 0.1 s: WARN above 0.10 m/s.
2. **Release check.** The frame the thing leaves the hand against the frame the hand is fastest. FAIL at 1 frame or more apart.
3. **Contact gap.** On the contact frame, the shortest distance between the two outlines. FAIL at 2 px or more of daylight; an overlap up to about 10 px passes. (The pixel limits are ours.)
4. **Reaction delay.** Contact frame to first movement of the struck thing. WARN above 1 frame, FAIL above 3.
5. **Foot slide by direction.** Split `qa_walk.ts` into forward, backward and sideways: 21, 11 and 5 mm on lined floors; 84, 21 and 14 mm on plain ones.
6. **Shadow agreement.** Compare the shadow angles of all figures in a shot. FAIL when two differ by more than 90 degrees; ignore under 20.
7. **Light side.** The figure's lit side against the plan's light. FAIL on the wrong side; ignore under 20 degrees.
8. **Pan speed.** Background movement per frame. WARN between about 16 and 60 px a frame for more than 8 frames. (The upper limit is our guess.)
9. **Heavy-lift check.** Frames between the hands closing and the thing moving. A "heavy" thing needs a wait and a strained face cue.

On a frame:
10. **Focus of detail.** Colour strength and contrast inside a circle round the subject, against the rest. Also the ring just outside the face against the face (5.3). Report the ratio first; set a limit only after measuring our good and bad videos.
11. **Light has a shape.** Is there one closed bright area on the floor or wall, 5 to 30 % of the frame, with a clear edge on at least one side, that the main person's outline crosses? (The numbers are ours.)
12. **Shadow is readable.** Brightness of the floor just inside and just outside the shadow at the feet. WARN when the step is too small to see: move the light patch, or use a light edge (4.25).
13. **Tall frame used.** Share of the frame's height that holds something at a different distance (near, middle, far), from the recorded camera. WARN when one flat plane fills more than about 70 %.

Build first: 1, 3, 5 and 11. The first three have published numbers. The last measures the weakest thing in our own four-video diagnosis.

## NOT KNOWN

- No study found that tracks eyes on the same film in tall and wide form. A 2024 set of 1,007 phone videos exists (https://ieeexplore.ieee.org/document/10360106), and a 2026 contest mixes wide and tall 3 to 1 (https://arxiv.org/html/2604.14816). Neither gives a tall-frame gaze map in what I could read.
- No tested number for headroom in a tall frame. Only blogs give one.
- No physics test on flat drawn, big-headed figures. One study says less human figures get a little more room (4.26). How much, I could not read.
- No agreed number for how late a reaction to a hit may be. Studies run from 50 to 200 ms.
- No published limit for how fast a picture may move on a PHONE. The 16 px a frame is our arithmetic from cinema.
- No test of whether shaped light raises viewing time. Makers believe in it. Nobody I found has measured it.
- Whether the "God is up" result has been repeated successfully.
- How badly saturated red suffers on our own uploads. A two-minute test of our own would tell.
- Nothing I could check from the makers on light in Hades, Flow or Mutant Mayhem. Pages were refused, or did not cover it.

Pages that failed (so nobody tries them twice): O'Sullivan 2003 original (server timed out); Tan 2015 (file too big); Cutting and Vishton 1995, depth-cue table (no readable text); Post Magazine; Animation World Network; blender.org interview; the Steam art guide; the 2008 jump study's page. The Hades interview opened but says nothing on light. Not tried in time: the INSIDE and Firewatch talks on video, which are free to watch.
