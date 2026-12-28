# R3. Pictures understood in one second, and the craft of explaining

Web research, 2026-12-28. The question behind all of it: what makes a stranger with a phone understand a picture in about
one second, while the video stays vivid?

**How to read a finding.** (1) what the source says. (2) how sure we can be. (3) what it changes for us. (4) how to check it.
Parts 3 and 4 are OUR rules, drawn from the source. The source did not test our videos.

**How each source was read.**
- FULL TEXT: the paper was in hand and its relevant passages were read.
- PAGE: the web page was opened and read through a fetch tool that extracts it. Small wording slips are possible.
- ABSTRACT: only the summary of the paper was read (many through the OpenAlex index).
- SECONDARY: somebody else reports it.

Sources are put in our own words on purpose (copyright). There is one short direct quote, in finding 7.
For exact wording, open the link.

---

## Q1. ONE FRAME, ONE SECOND

### 1. A place and a person are caught in one glance. Clutter breaks it.
- **(1) Says.** 22 students saw 90 photos for 27 to 500 thousandths of a second and typed what they saw. After about a tenth of a second they could already name indoor or outdoor, and many places (street, field, office, home room). People were seen about as well as after half a second. Dogs, cats and birds were not: they needed longer. A simple picture was described nearly as well after a tenth of a second as after half a second. A cluttered one gained a lot from the extra time. A second study found that people can pick out a named picture above chance even at 13 thousandths of a second, and do better when they hear the name BEFORE the picture.
- **(2) Sure.** Controlled studies. Strong for photos of everyday scenes. Our drawn style was not tested.
- **(3) For us.** One place, one main person or thing, a quiet background. An animal that matters is big and alone against a plain area, and it is held longer than a person would be. Naming the thing first makes the picture easier.
- **(4) Check.** Stranger: one second on the frame, then "Where is this? Who is there? What is happening?" Tool: count the things in the `shows` field; more than three is a flag.
- Fei-Fei et al. 2007, FULL TEXT: https://cs.stanford.edu/groups/vision/documents/Fei-Fei_GistJoV2007.pdf · Potter et al. 2014, ABSTRACT: https://dspace.mit.edu/handle/1721.1/107157

### 2. Who does it to whom is read from the body. Stretched arms mean "the doer".
- **(1) Says.** Photos of two people (kicking, pushing and so on) were shown for 37 thousandths of a second. Viewers could tell the action and who was doing it. Outstretched limbs went with being the doer. When the person RECEIVING the action had outstretched limbs, viewers mixed up the roles more. With two full seconds the mistake went away. A review adds that an action needs at least two looks of the eye (about a third of a second each) to be read at its best.
- **(2) Sure.** Three controlled experiments, in the abstract. The two-looks point comes from a review in full text.
- **(3) For us.** In a fast shot the doer reaches and leans in. The receiver keeps the arms close or leans away. If both must reach (a rescue, an embrace), hold the shot for two seconds or more.
- **(4) Check.** Stranger, one second: "Who is doing something to whom?" A swapped answer is a FAIL, not a small miss.
- Hafri et al. 2013, ABSTRACT: https://doi.org/10.1037/a0030045 · Loschky et al. 2020 (SPECT), FULL TEXT: https://ualresearchonline.arts.ac.uk/id/eprint/21134/

### 3. After a cut the eye goes to the middle. Then it follows movement.
- **(1) Says.** People tend to look at the middle of a screen when a picture first appears, wherever its features are. In a study of 42 adults and 26 videos, eyes were pulled to the centre about a third of a second after a cut, and bunched together for the first half second. Movement was the best predictor of where eyes went, better than colour or brightness.
- **(2) Sure.** Controlled eye tracking, on wide screens and not on phones held upright. The authors say movement may work partly because things that matter tend to move.
- **(3) For us.** On a hard cut the thing the line names sits near the middle, or it is the ONLY thing that moves. A cloak, a flame or a crowd moving behind it will steal the look. Movement in the background stays small while the key thing is named.
- **(4) Check.** Tool: at each cut plus 0.3 s, is the key thing in the middle third across? Which area has the most movement? If it is not the key thing, flag it. Stranger: "What did you look at first?"
- Tatler 2007, ABSTRACT: https://doi.org/10.1167/7.14.4 · Mital et al. 2011, FULL TEXT: https://homepages.inf.ed.ac.uk/rhill2/pubs/Mital_(2011)_Clustering_of_gaze_during_dynamic_scene_viewing.pdf

### 4. Eyes go to faces, and to where faces look and hands point. Side details are not seen.
- **(1) Says.** In films, viewers mostly look at faces and spend almost no time on details at the edge. A look or a pointing hand moves the viewer's eye to its target. The author reports an earlier test in which viewers who were told to hunt for changes between shots still found only about 2 of 9, mostly near the faces.
- **(2) Sure.** A theory paper built on eye tracking. Its main film example uses only 11 viewers.
- **(3) For us.** If the line names an OBJECT, a big face in the same shot will win the look. So: crop closer, or let the person look at the object, or point at it, or hold it near the face. Never hide the proof in a corner.
- **(4) Check.** Tool: when `says` is a thing and a face is larger than the thing, ask for a `points_to` note (look, hand, light, close shot). Stranger: "What is the most important thing here?"
- Smith 2012, FULL TEXT (author's copy): https://ualresearchonline.arts.ac.uk/id/eprint/21187/

### 5. Everyone can look at the right spot and still not understand.
- **(1) Says.** Viewers saw 12 seconds of a James Bond film. Some had seen the minutes before it, some had not. In the eye tracking test 91 % with the context guessed what would happen, against 71 % without it. Yet both groups looked at nearly the same places. The authors judge that the film's pull on the eyes was at least six times larger than the effect of understanding.
- **(2) Sure.** Controlled, about 163 people in the eye tracking part. One film clip only.
- **(3) For us.** Good framing gets the look. It does not give the meaning. What came BEFORE gives the meaning. A shot that needs an earlier fact must have that fact said or shown first.
- **(4) Check.** Never pass a frame because it is well composed. Ask the stranger what it MEANS, once with the frame alone and once with the line. Tool: every shot that rests on an earlier fact names the shot where the fact was given.
- Loschky et al. 2015, PAGE: https://pmc.ncbi.nlm.nih.gov/articles/PMC4659561

### 6. Some things can be known from their outline. Some never can.
- **(1) Says.** Drawings of everyday objects were turned into filled black shapes. The share of people who could name them ran from 0 % to 100 %, depending on the object. A professional team (the game Team Fortress 2) checked its characters as plain black shapes during design. They wanted each one known by its body shape, hat, shoes and tool alone.
- **(2) Sure.** The range is measured. The black-shape test for characters is a craft habit of professionals.
- **(3) For us.** Make the black-shape test for each main person and prop. If the outline cannot be named (a loaf, a scroll seen from its end, a cloth, a stone), do not lean on the outline. Turn it, show its use, or add a word.
- **(4) Check.** Tool: export the shot with people and key props filled black. Stranger: name each one. Unknown means a new angle, a use or a label.
- Wagemans et al. 2008, ABSTRACT: https://dare.uva.nl/id/1558904d-e2e9-41a4-b8e5-ddcfa82ffcc1 · Mitchell et al. 2007 (Valve), FULL TEXT: https://www.cs.princeton.edu/courses/archive/fall07/cos597B/papers/mitchell-team-fortress.pdf (text read from an earlier copy of the same paper)

### 7. The animators' rule: staging. One idea, and nothing that fights it.
- **(1) Says.** Johnston and Thomas of Disney define staging as "the presentation of any idea so that it is completely and unmistakably clear." The tools are place in the frame, light and shadow, and camera angle. Detail that does not help goes. Scott McCloud splits a comic picture into five choices: which moment, how it is framed, what is drawn, which words, and how the eye flows to the next picture.
- **(2) Sure.** Craft rules, taught for decades. Not experiments. Both read SECONDARY.
- **(3) For us.** Before drawing, write the one idea of the shot in six words. Choose the MOMENT at its peak: the hand on the hem, not the walk toward it. Take out what does not serve the six words.
- **(4) Check.** Tool: a plan row needs one `idea` of eight words or fewer; "and" in it is a flag. Stranger: their one-line answer is compared with the idea.
- https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation · https://www.salon.com/2006/10/10/mccloud/

### 8. Things have a best side. Show that side.
- **(1) Says.** People agree on the best view of a familiar object, and it is often a three-quarter view. It is the view they imagine when they hear the name, and objects are named fastest from it. One reason offered: it shows the most surface with the least hidden.
- **(2) Sure.** Classic experiments (Palmer, Rosch and Chase 1981), read as reported by a later research paper.
- **(3) For us.** First sight of a prop is three-quarter, whole and uncovered. End-on, top-down and half-hidden views come only after the viewer knows what it is.
- **(4) Check.** Tool: first shot of each key prop carries `view: three-quarter` or a reason. Stranger: "What is this object?" on the first frame that shows it.
- Konkle and Oliva 2011, PAGE: https://pmc.ncbi.nlm.nih.gov/articles/PMC3408867

### 9. A phone is held about 32 to 36 cm away. Easy words are fine on it. Hard words slow people down.
- **(1) Says.** People held their own phone about 36 cm away for a text message (129 people) and 32 cm for a web page (100 people). The spread was wide, 17 to 60 cm. A separate company study found understanding on phones about the same as on computers. But hard passages took longer to read on the phone.
- **(2) Sure.** The distance is measured, but it is from 2011 and for reading, not for video. The reading study is by a consulting firm, with its method published.
- **(3) For us.** Judge every frame at phone size and arm's length, never on the big monitor. Words on screen must be easy words. A hard word on screen costs more time than it saves. (Sizes in pixels: skill phone-screen.)
- **(4) Check.** Stranger packs use frames shrunk to phone size. Tool: flag a hard word in a label.
- Bababekova et al. 2011, ABSTRACT: https://doi.org/10.1097/opx.0b013e3182198792 · Nielsen Norman Group 2016, PAGE: https://www.nngroup.com/articles/mobile-content/

---

## Q2. THE NAMED THING IS SEEN WHEN IT IS NAMED

### 10. The eye jumps to a named thing about a quarter of a second after the word.
- **(1) Says.** People heard instructions about real objects in front of them. Their eyes moved to the right object on average 250 thousandths of a second after the END of the word that settled which one was meant. For a simple word it took 145. If another object had a similar name it took 230. Other work reports looks rising from about 200 after the START of the word.
- **(2) Sure.** Strong, repeated many times. But those people had to touch or move the objects.
- **(3) For us.** The thing must be on screen and clear BEFORE its word ends. If it arrives half a second late, the eye has already gone looking and found something else. Best: the thing is there as its word starts, and stays for about a second after.
- **(4) Check.** Tool: for each word in `says`, find its time in the words file. The thing must be visible at the word's start (at the latest at its end), and still there 0.6 s after. This is tighter than the 0.5 s default in `A3_SPEC.md`, row 7.
- Tanenhaus et al. 1995, FULL TEXT: https://sites.socsci.uci.edu/~rfutrell/teaching/lsci159-f2019/readings/tanenhaus1995integration.pdf · Timing review inside a later paper, PAGE: https://pmc.ncbi.nlm.nih.gov/articles/PMC3145002

### 11. The jump is not automatic. It depends on what the viewer is trying to do.
- **(1) Says.** A review warns that looks follow the person's goal. Things that match the word but do not matter to the task draw few looks.
- **(2) Sure.** A careful review of many experiments. It limits finding 10.
- **(3) For us.** Do not count on the voice alone to steer the eye through a busy frame. Voice PLUS one picture cue (centre, movement, light or a hand). And never put two look-alikes in the shot when only one is named (two bearded men, two jars, two scrolls).
- **(4) Check.** Tool: two things of the same kind in `shows` when `says` names one is a flag. Stranger: "Point to the one the voice is talking about."
- Salverda et al. 2011, PAGE: https://pmc.ncbi.nlm.nih.gov/articles/PMC3109199

### 12. When picture and voice say different things, the voice loses.
- **(1) Says.** Students watched TV news with voice over pictures. When the two matched, they recalled more of the words and understood the story better. When they did not match, they remembered the PICTURES better and the words worse. Two later experiments tested stories whose sound and picture carried two different messages. That was too much for viewers' attention, even when the difference was mild.
- **(2) Sure.** Controlled experiments, old (1987 and 1991), TV news and students. Two independent papers point the same way.
- **(3) For us.** This is our fault (a), and it is the most costly one. The viewer keeps the wrong picture and drops the right sentence. A picture that shows the opposite is worse than a plain one. "Mild" counts too: a story about mercy over an angry face.
- **(4) Check.** Plan stranger reads the line beside the written picture and answers: shows it, shows something else, shows the opposite. One "opposite" is a FAIL. Watch negatives ("he did NOT run").
- Drew and Grimes 1987, ABSTRACT: https://doi.org/10.1177/009365087014004005 · Grimes 1991, ABSTRACT: https://doi.org/10.1111/j.1468-2958.1991.tb00546.x

### 13. A nice general picture does not help. Only a picture of THIS sentence does.
- **(1) Says.** 100 people saw news items with four kinds of picture. Routine stock footage, which looks real but does not match the words, did not help them keep the news. Pictures that showed the news itself could. A review of the older studies adds that a mismatch hurts memory for the SOUND more than memory for the picture.
- **(2) Sure.** One controlled study and one review, both abstracts. Fits finding 12.
- **(3) For us.** A handsome temple, a sunset or a man thinking is our stock footage. If the same picture could sit under ten other sentences, it is the wrong picture. Give it the one detail only this sentence has.
- **(4) Check.** The swap test: could this shot move to another line with no loss? Tool: a `shows` field with none of the line's nouns or verbs is a flag.
- Brosius et al. 1996, ABSTRACT: https://doi.org/10.1080/08838159609364343 · Lang 1995, ABSTRACT: https://doi.org/10.1177/009365095022001004

### 14. A spotlight on the key part can help. It does not rescue a picture nobody understands.
- **(1) Says.** In one experiment, learners watched an animation of the heart. Darkening everything but the valves helped them understand, even parts that were not lit. In the next experiment by the same team the same kind of cue made no difference, at fast or slow speed. Their review says cues do guide the eye but do not always improve understanding.
- **(2) Sure.** Controlled, but mixed. The cue moves the eye. The gain in meaning is not certain.
- **(3) For us.** Use light and dark to point (our light plan can do it). First fix the picture, then point at it. A glow or an arrow on a confusing shot is a plaster.
- **(4) Check.** Stranger sees the frame with and without the cue. If both answers are wrong, redraw. If only the cued one is right, keep the cue.
- de Koning 2009, thesis, FULL TEXT: https://repub.eur.nl/pub/17496

### 15. Leave out the middle event and people must stop and work it out.
- **(1) Says.** In a picture story, a boy runs down a hill and is next seen in the pond. When the picture of the trip and fall was left out, viewers spent longer on the next picture, searching it for clues.
- **(2) Sure.** Controlled, repeated by the same group, with still pictures read at one's own speed.
- **(3) For us.** Our viewer cannot slow the video down. So the cause must be shown or said: before, the event, after. Skip the walk, never the turn.
- **(4) Check.** Tool: when a person's place or state changes between two shots, the event must be in `shows` or spoken. Stranger: "How did they get from picture A to picture B?"
- Loschky et al. 2020, FULL TEXT (link in finding 2)

---

## Q3. DRAWING AN IDEA

### 16. Cause: one thing touches, the other moves at once.
- **(1) Says.** When a shape moves up to another and the second one starts moving, people SEE that the first made it move. It is fast and hard to resist. Add a pause or a gap between them and the feeling of cause is gone.
- **(2) Sure.** Strong. A classic effect since the 1940s, here from a review.
- **(3) For us.** Show cause in ONE shot: contact, then the result straight away. A cut, a pause or a space between them breaks it. When a miracle has no touch (a word spoken from far away), the voice must state the cause and the result must come right after it.
- **(4) Check.** Tool: for a line with "because", "so" or "made", cause and result are in one shot or in two shots side by side with no other between. Stranger: "What made that happen?"
- Scholl and Tremoulet 2000, FULL TEXT: https://www.gwern.net/doc/philosophy/mind/2000-scholl.pdf

### 17. An arrow says "this leads to that". But it can mean seven other things.
- **(1) Says.** Without arrows, people described a drawing by its parts. With arrows they described what it DOES, step by step. Two thirds of people asked to draw how something works used arrows (62 of 93), against 16 of 103 when asked to draw its parts. The same author warns that an arrow can also mean look here, next, movement or force, and that this causes confusion.
- **(2) Sure.** Controlled, students, machine diagrams.
- **(3) For us.** An arrow only in a map or diagram shot, one meaning a video, with a word beside it. In a story shot use a hand, a look or a road.
- **(4) Check.** Tool: any `arrow` in the plan needs a label and a meaning. Stranger: "What does the arrow tell you?"
- Heiser and Tversky 2006, FULL TEXT: https://www.tc.columbia.edu/faculty/bt2158/faculty-profile/files/sincomprehendingandproducingmechanicaldiagrams.PDF · Tversky 2011, FULL TEXT: https://www.tc.columbia.edu/faculty/bt2158/faculty-profile/files/2011_Tversky_VisualizingThoughts.pdf

### 18. Up is more, better, stronger. Never draw a gain going down.
- **(1) Says.** Children and adults from three language groups placed large amounts and liked things at the top. All groups avoided drawing an increase downward. The author ties it to life: piles grow upward, healthy people stand tall, weak ones slump. Another experiment found good words are judged faster in the upper half of a screen.
- **(2) Sure.** Good evidence across cultures. The last point is one abstract.
- **(3) For us.** Quantity is a pile that grows. Hope rises, defeat slumps. If the story goes the other way (He came DOWN out of love), the picture says "worse" while the line says "better". Then the voice names it and the light travels down with Him.
- **(4) Check.** Tool: for lines with more, better, won, raised, the note `direction` is up; for less, fell, lost, it is down. Stranger, sound off: "Is this going well or badly?"
- Tversky 2011 (link in 17) · https://doi.org/10.1016/j.actpsy.2021.103264 (ABSTRACT)

### 19. Time runs left to right, for readers of English.
- **(1) Says.** English speakers put early things on the left and later things on the right. Arabic speakers did the reverse. The direction follows reading. Sideways for time was common to all groups. It is weaker than up and down.
- **(2) Sure.** Good, across three language groups.
- **(3) For us.** Before is left, after is right. A timeline goes sideways. A person who sets out toward the future walks to the right. On a tall phone frame there is little width, so two or three points at most, or show time by a thing that ages (a candle, a tree, a face).
- **(4) Check.** Tool: two dated things in one shot, earlier `x` is smaller. Stranger: "Which came first?"
- Tversky 2011 (link in 17)

### 20. Change: show clear steps, not one smooth blur.
- **(1) Says.** A review asked why animation often failed to beat still pictures. Its answers: it is often too fast or too complex to take in, it vanishes, and people think of events as steps. Still steps side by side can be compared. The authors ask for two things: the picture's form matches the idea, and the eye can take it in.
- **(2) Sure.** A respected review of many studies, from 2002, about teaching how systems work.
- **(3) For us.** A change is two or three held poses with a quick move between: before, turn, after. For a comparison, put before and after in ONE frame for a second. Keep the camera still while the change happens.
- **(4) Check.** Tool: a `change` shot has a held start and end of 0.5 s each and `hold: true`. Stranger: "What is different now?"
- Tversky, Morrison and Bétrancourt 2002, FULL TEXT: https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf

### 21. Movement helps when the movement IS the message.
- **(1) Says.** A pooled study of 26 studies (76 comparisons) found animation better than stills by a small to medium amount (d = 0.37). It was largest for learning how to do a physical thing (d = 1.06). For animations that show the content itself it was 0.40.
- **(2) Sure.** Strong as a pooled result. It softens finding 20: the two disagree on how much animation helps, not on when.
- **(3) For us.** Animate the verb of the sentence. Movement that is only decoration is not what the gain was found for, and finding 3 says it steals the look.
- **(4) Check.** Tool: each shot's `moves` field should hold the line's verb. Stranger, sound off: "What is this person doing?"
- Höffler and Leutner 2007, ABSTRACT: https://www.leibniz-ipn.de/en/research/publications/instructional-animation-versus-static-pictures-a-meta-analysis

### 22. A picture cannot easily say NOT.
- **(1) Says.** Tversky lists negation, forces, character traits and what-if ideas among the things that drawings cannot show without doubt. Known signs are an exception: a crossed-out sign that forbids is handled well, about as few errors as a sign that allows. In another study people disliked the slash when it hid the key part of the sign.
- **(2) Sure.** The first is an expert's summary. The sign studies are experiments (abstracts), about signs and not stories.
- **(3) For us.** "He was not afraid" over a scared face shows the opposite. Draw what IS true: the calm face among scared ones. If the line needs the wrong idea first, show it, then BREAK it on the word "not" (it cracks, it is struck out, its light goes off), and put the true picture there at once.
- **(4) Check.** Tool: every line with not, never, no, without is listed, and its picture must carry the note `true_state` or `struck_out`. Mute stranger must not report the false idea as true.
- Tversky 2011 (link in 17) · https://doi.org/10.1016/j.actpsy.2021.103266 · https://doi.org/10.1177/154193129604001809 (ABSTRACTS)

### 23. An abstract word is a person in a situation, not a symbol.
- **(1) Says.** 62 students explained words to a partner without saying them. Concrete words were guessed 95 % of the time, abstract ones 72 %. To explain abstract words they spoke far more of people and of inner feelings. For concrete words they spoke of objects. In a drawing game about life, memory and success, the commonest pictures for LIFE were a human and then the path from birth to death; for SUCCESS, being at the top.
- **(2) Sure.** The first is a controlled study of SPEECH, not pictures, so the step to drawing is ours. The drawing game is small and new (2026).
- **(3) For us.** Faith is a man stepping out of the boat. Grace is a father running to a son who expected a scolding. Sin is a hand taking what is not its own, and the face after. A glowing heart, a floating word or a beam of light says "religious", not which idea. Expect abstract lines to fail more often, and give them more time.
- **(4) Check.** Tool: when `says` is an abstract word, `shows` must hold a person and a verb. Stranger: "What is this about?" A fair answer names the idea or a near neighbour (trust, forgiveness).
- Zdrazilova et al. 2018, PAGE: https://pmc.ncbi.nlm.nih.gov/articles/PMC6015825 · Namednikava et al. 2026, FULL TEXT: https://evolang.org/2026/proceedings/papers/evolang16_paper_142.pdf

### 24. The world has a pass mark for symbols, and many official ones fail it.
- **(1) Says.** 139 factory workers were tested on 22 official safety signs. The international pass mark is 67 % understood, the American one 85 %. Only 13 of 22 reached the first mark and 5 reached both. The best scored 98.6 %, the worst 22.5 %. That was with answers to choose from. A design research firm adds: only a few icons (home, print, search) are known by nearly everyone, so an icon needs a visible word beside it.
- **(2) Sure.** One clear study, plus published standards as it reports them. The icon rule is expert advice from user tests.
- **(3) For us.** Never trust a symbol because WE know it. A symbol needs a word beside it, the first time, every video.
- **(4) Check.** Borrow the marks. A key picture passes when at least two of three strangers read it, with no opposite reading. The opening and the answer aim for 85 %, for example six of seven. Three strangers are a warning light, not a measurement.
- https://pmc.ncbi.nlm.nih.gov/articles/PMC10258412 (PAGE) · https://www.nngroup.com/articles/icon-usability/ (PAGE)

### 25. Do not count on Christian symbols, or even on the famous stories.
- **(1) Says.** A 1995 survey of about 7,000 people in six countries (USA, Australia, Germany, Japan, India, UK) reported that 54 % identified the Christian cross, against 88 % for the McDonald's and Shell logos. A British survey of 2014 reported that 57 % of children had never met David and Goliath, 61 % the Good Samaritan, 72 % Daniel in the lions' den, 25 % the Nativity. In a 2003 British poll 56 % could name one Gospel. In the USA (10,971 adults, 2019) it is better: about 80 % knew what Easter marks, that Moses led the Exodus, and who killed an enemy with a stone. 51 % knew who gave the Sermon on the Mount.
- **(2) Sure.** The American survey is strong. The others are read SECONDARY (press). The cross survey is old and counts Japan and India. We found NO survey of symbols such as the fish, the lamb, the dove, keys or a halo.
- **(3) For us.** Tag every person and story in a few words, even Moses. A lamb with a banner, a fish, an anchor, three rays or a saint's object is an insider picture: use it only with its meaning said in the same breath. Tell the story as if new. People who know it will not mind.
- **(4) Check.** Tool: a list of insider pictures (lamb, fish, anchor, keys, dove, vine, Chi-Rho, icon gestures). Each needs a label or a spoken meaning within 2 s. Run the stranger "an adult who never opened a Bible".
- https://cyber.harvard.edu/IPCoop/poll.html · https://christiantoday.com/news/british-children-no-longer-know-bible-stories · https://www.theartnewspaper.com/2009/12/01/no-not-madonna-the-singer-the-vandas-new-medieval-and-renaissance-galleries · https://www.pewresearch.org/religion/2019/07/23/what-americans-know-about-religion/ (all PAGE)

### 26. Inner state: some faces carry far, some only work close.
- **(1) Says.** The six basic expressions were tested over many viewing distances. Some are still read from far away. Others only work near. The abstract does not say which is which.
- **(2) Sure.** Controlled, but only the abstract was read.
- **(3) For us.** A small face on a phone is a face far away. In a wide shot the BODY carries the feeling (slumped, hands over the face, stepping back). Mixed feelings such as doubt turning to hope need a close shot.
- **(4) Check.** Stranger, frame at phone size: "How does this person feel?" Compare with the plan's `feeling`. Wrong in the wide shot means a closer shot or a clearer body.
- Smith and Schyns 2009, ABSTRACT: https://doi.org/10.1111/j.1467-9280.2009.02427.x

---

## Q4. HOW THE BEST EXPLAINERS STAY VIVID AND PLAIN

Everything here is what makers SAY they do. It is craft and habit. It is not proof that it works.

### 27. BibleProject: a muddy picture means a muddy script.
- **(1) Says.** The founders describe hours of talk, with one of them asking the beginner's questions. That becomes a script, then storyboards. Reviewing the storyboards almost always causes a rewrite. When artists cannot draw a passage clearly, the fault is often in the script. They define their words, and they assume a smart viewer who lacks the background. Parallel ideas are drawn as parallel pictures.
- **(2) Sure.** One studio's habit, told in two interviews.
- **(3) For us.** When a line will not draw, change the LINE first. Give the plan back to the script once, before the voice is recorded. Two events the story compares get the same framing and pose.
- **(4) Check.** Tool: lines whose plan strangers fail are listed under "rewrite the line or the picture?". Stranger sees the two parallel frames: "What do these have in common?"
- PAGE: https://www.biblegateway.com/blog/?p=18417 · https://howiwrite.substack.com/p/behind-the-scenes-of-a-bible-project

### 28. Kurzgesagt: pick the picture-idea of each scene before drawing it.
- **(1) Says.** Research and expert checks first, then about a dozen script drafts, then a sketching stage where the team argues over the best visual metaphor for each scene. The voice recording sets the timing. In one public script (Optimistic Nihilism, structure read through a transcript page) the writer says huge numbers mean nothing to us, and then turns a life into about 5,200 weeks and counts them down for "you".
- **(2) Sure.** One studio's habit.
- **(3) For us.** For each scene sketch three picture-ideas and keep the plainest one that is still striking. Turn a number into something the viewer owns: days, steps, people in a room.
- **(4) Check.** Tool: a big number in `says` needs a `compared_to` note. Stranger: "Is that a lot? How do you know?"
- PAGE: https://kurzgesagt.org/youtube/ · https://rosetta.to/u/kurzgesagt/optimistic-nihilism

### 29. 3Blue1Brown: example first, definition last, and no movement without a reason.
- **(1) Says.** Grant Sanderson advises makers to give the concrete example before the general idea and never to open with a definition; a definition is better as the end point. Every movement on screen should have a purpose you can name. Pictures support the voice and do not compete with it. In an interview he notes that experts are tempted to do it the other way round, because they already know.
- **(2) Sure.** One maker's advice. It agrees with findings 3, 12 and 21.
- **(3) For us.** Show the father running, then say the word "grace". Every camera move and prop move gets a reason in the plan, or it goes.
- **(4) Check.** Tool: a term's first use comes AFTER its example shot. Every `move` has a `why`.
- PAGE: https://www.3blue1brown.com/faq/ · https://blog.dropbox.com/topics/work-culture/grant-sanderson-channels-his-passion-for-math-into-marvelously-i

### 30. Vox: the picture is the evidence, and the writer keeps the words modest.
- **(1) Says.** Sam Ellis says the team explains picture first and looks for visual evidence. Joss Fong warns that in video it is easy to run ahead without noticing the viewer is lost, and that the voice cannot be too clever, because the viewer is also watching. She held back the famous black hole photo until viewers understood why it was hard to make.
- **(2) Sure.** Habits of two experienced makers.
- **(3) For us.** A proof (coin, inscription, verse) is shown at the moment of the claim. Plain words over a rich picture, richer words over a plain picture. Hold back the reveal, but say why it matters first.
- **(4) Check.** Tool: a claim from the ledger with a visible proof has the proof in `shows`. Stranger: "What proved it?"
- PAGE: https://www.storybench.org/?p=12232 · https://www.theopennotebook.com/2020/01/07/videogram-how-a-vox-video-explains-the-science-behind-the-first-photo-of-a-black-hole/

### 31. TED-Ed: cut the words the picture already says. Give each side a colour.
- **(1) Says.** A news feature reports that teachers write a simple, direct script of 800 to 900 words, and that some words are there only to be replaced by pictures. Animator Lisa LaBracio told the TED blog she used two colours for left and right in a film on left-handedness, and the overlap made a third colour.
- **(2) Sure.** One programme's habit.
- **(3) For us.** After the plan is drawn, read the script once more and cut the words the picture carries. For a contrast, give each side one colour and keep it all video.
- **(4) Check.** Tool: in a `contrast` shot, two colour names are set and used the same way later. Stranger: "Which side is which?"
- PAGE: https://edsurge.com/news/2018-08-16-behind-the-scenes-of-ted-ed-s-wildly-popular-youtube-channel-for-students · https://www.ted.com/blog/?p=97867

### 32. Attenborough and Tompkins: the words add what cannot be seen.
- **(1) Says.** David Attenborough is reported as saying that pictures are stronger than words, that one must not be wordy, and that his first job on a commentary is to find what can be cut. Al Tompkins of the Poynter school says words and pictures should not compete, and that the words should explain the picture (why, who, what it means) and not describe it.
- **(2) Sure.** Craft of two professionals. It seems to clash with finding 12. It does not: the words still talk about what is on screen, but they add the reason.
- **(3) For us.** Same subject, new information. Picture: a man at the gate. Voice: not "a man stands at the gate" but "he has sat here for thirty-eight years".
- **(4) Check.** The plan stranger marks each line: same subject yes or no; adds something yes or no. We want yes and yes.
- PAGE: https://www.qradio.com/archive/a-picture-is-more-powerful-than-a-spoken-word-sir-david-attenborough-doesnt-want-to-talk-too-much-on-his-wildlife-shows · https://poynter.org/?p=979790

### 33. Ira Glass: start with things happening.
- **(1) Says.** In a 2025 talk report, Glass says a chain of actions, even ordinary ones, makes people feel a story moving and wonder where it goes. That is why his show starts in motion.
- **(2) Sure.** One maker's belief, reported by Nieman Storyboard. His older talk on story and reflection could not be opened as a transcript.
- **(3) For us.** Open on an action that is easy to read. Explaining comes after the viewer is already asking where this goes.
- **(4) Check.** Stranger, first second only: "What is happening?" and "What might happen next?" Both need an answer.
- PAGE: https://niemanstoryboard.org/2025/05/16/ira-glass-storytelling-lessons-30-years-this-american-life/

---

## Q5. CLARITY AND CURIOSITY TOGETHER

**The rule we want to test:** unclear about the ANSWER is suspense. Unclear about WHAT IS HAPPENING is a swipe.

### 34. People are curious about what they half know, not about what they know nothing of.
- **(1) Says.** Loewenstein sees curiosity as the itch of a gap you notice in your own knowledge. In one study people saw zero to three photos of parts of a person. The more parts they had seen, the more they wanted the whole. He reports another in which people were more curious where they already knew something. He also predicts that people avoid a question they do not expect to be answered. A later review reports the same shape for quiz questions: least curious with no idea or full certainty, most curious in between.
- **(2) Sure.** Good support from several kinds of study. Not tested on swiping.
- **(3) For us.** Give before you hide. In the first two seconds the viewer knows who, where and what is going on, and lacks ONE thing. Hide one part of a clear picture, not the whole picture.
- **(4) Check.** Stranger, first two seconds: "What do you know so far?" (needs two facts) and "What do you want to know?" (needs one question, near ours).
- Loewenstein 1994, two pages of the paper read (scanned): https://www.cmu.edu/dietrich/sds/docs/loewenstein/PsychofCuriosity.pdf · Kidd and Hayden 2015, PAGE: https://pmc.ncbi.nlm.nih.gov/articles/PMC4635443

### 35. Being puzzled can help, but only if it is about the subject and it gets solved.
- **(1) Says.** Learners who were confused on purpose by two cartoon teachers who disagreed later did better on hard tests. The researcher's limits: the puzzle must come from the content itself, the learner must get help, and it must be resolved. He advises against it for people who are already struggling.
- **(2) Sure.** Controlled, but read SECONDARY (press summary). Willing students in a lesson, not people who can swipe away.
- **(3) For us.** A puzzle about the QUESTION is good ("why would he do that?"). A puzzle about the picture ("what is that brown thing?") teaches nothing. Every puzzle we open, we close.
- **(4) Check.** Sort each stranger's "I was lost here" into two: lost about the answer (fine before the end) or lost about the picture, person or place (fix it).
- PAGE: https://www.sciencedaily.com/releases/2012/06/120620103233.htm

### 36. Suspense needs an informed viewer.
- **(1) Says.** Hitchcock told Truffaut that a hidden bomb gives a short shock, while a bomb the audience KNOWS about gives a quarter of an hour of suspense. So tell the public whenever you can. Mackendrick taught that ambiguity is not unclearness: it can intrigue when it offers several meanings and each one is clear. Economists describe suspense as knowing that your view of the outcome may soon change a lot.
- **(2) Sure.** Two craft rules and one mathematical model. None is an experiment on viewers.
- **(3) For us.** Show the possible outcomes clearly (he sinks, or he is caught). Then make the viewer wait. Let the viewer know the danger before the person in the story does.
- **(4) Check.** Stranger, halfway: "What are the two ways this could end?" If they can name two, it is suspense. If they say "I don't know what is going on", it is fog.
- PAGE: https://www.futilitycloset.com/2023/12/20/hitchcocks-bomb-theory/ · https://thestickingplace.com/alexander-mackendrick/slogans-for-the-screenwriters-wall/ · Ely, Frankel and Kamenica 2015, ABSTRACT: https://econpapers.repec.org/RePEc:ucp:jpolec:doi:10.1086/677350

**Verdict on the rule.** Findings 34 to 36 all point the same way, so it is a sound working rule. But nobody we found has MEASURED that visual
confusion causes swipes. Only our own curves can show it: mark each stranger's "lost about the picture" second on the retention curve and see if a drop follows.

---

## Q6. SHORT VERTICAL VIDEO, MEASURED

We found almost no controlled work on understanding SHORT, UPRIGHT video. What follows is the nearest solid evidence, mostly from TV, film and streaming.

### 37. Good readers keep up with 20 letters a second. But the words then take half their looking time.
- **(1) Says.** 74 people watched films with subtitles at 12, 16 and 20 characters a second. Understanding did not drop at the fast speeds. Slow ones made people read again. With a foreign language on the sound track, reading took about half the time at 12 and about 60 % at 20. With an English sound track it was about 40 to 45 %. The famous six-second rule has no clear origin. Netflix sets its English limit at 20 for adults and 17 for children.
- **(2) Sure.** Controlled eye tracking, young adults, film on a screen, two-line subtitles at the bottom. The Netflix numbers are an industry rule.
- **(3) For us.** Caption words cost looking time. While a caption runs, the picture gets about half the looks. So the key picture moment should not share its second with a long caption or a label. Never go over 20 characters a second, and use about 15 for words that are NOT also spoken.
- **(4) Check.** Tool: characters (with spaces) divided by seconds on screen. The `A3_SPEC.md` default (0.4 s + 0.2 s a word) gives about 19 a second for four words, but about 24 for ten words. That is faster than anything tested here. Safer: 0.5 s + characters / 20 for spoken words, 0.5 s + characters / 15 for silent ones.
- Szarkowska and Gerber-Morón 2018, PAGE: https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0199331 · Netflix, PAGE: https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977

### 38. Without sound people understand almost as much, but it is harder work and less fun.
- **(1) Says.** 161 people watched subtitled drama with and without sound. Understanding: 81 % with, 78 % without. Effort rose from 3.1 to 4.8 on a 7-point scale, and enjoyment fell from 5.5 to 4.5.
- **(2) Sure.** Controlled eye tracking. Six-minute clips of a TV drama, not Shorts.
- **(3) For us.** Captions can carry the meaning, so they must be complete and exact. But the silent viewer is already working harder. Any unclear picture lands on top of that.
- **(4) Check.** Keep the mute stranger. Score "I had to work hard" as its own flag, even when the answer is right.
- Szarkowska et al. 2024, PAGE: https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0306251

### 39. Many people watch without sound, mostly in public.
- **(1) Says.** An online survey of 5,616 American adults aged 18 to 54 (2019): 69 % said they watch with the sound off in public places. 80 % of caption users have no hearing problem. A later paper quotes the same survey as 25 % in private.
- **(2) Sure.** A big survey, but made by two media companies, on what people SAY they do. It is about all online video, and from 2019. It is not about Shorts.
- **(3) For us.** Plan for both. The first two seconds must make sense with no sound at all. Do not quote a percent for our own viewers.
- **(4) Check.** The mute stranger must answer "What is happening?" and "What is the question?" from the first two seconds.
- PAGE: https://www.streamingmedia.com/Articles/News/Online-Video-News/80-of-Video-Caption-Users-Arent-Hearing-Impaired-Finds-Verizon-131860.aspx

### 40. Cutting inside one scene is cheap. The costly thing is a new place.
- **(1) Says.** In a TV study, more camera changes WITHIN the same scene raised both excitement and memory, from slow to very fast, without much added load. Films have sped up too: shots averaged about 10 seconds in the 1930s and 40s and under 4 seconds after 2000.
- **(2) Sure.** One controlled study (abstract), and one large count of films. The study is about camera changes in one scene. It says nothing for cuts to new places.
- **(3) For us.** To keep energy, change the angle on the SAME place and people. A new place, a new person and a new time each cost the viewer a fresh start, so give one at a time and a wider, calmer first look. Fast does not mean unclear.
- **(4) Check.** Tool: count angle cuts and place cuts apart. Flag a place cut shown for under 1.5 s (our number, not the study's), and two place cuts in a row with no label or link word.
- Lang et al. 2000, ABSTRACT: https://doi.org/10.1207/s15506878jobem4401_7 · Cutting et al. 2011, PAGE: https://pmc.ncbi.nlm.nih.gov/articles/PMC3485803

---

## NUMBERS THE SCORE TOOL COULD USE

| What | Number | From | Kind |
|---|---|---|---|
| Named thing is visible | at the start of its word, latest at its end, and 0.6 s after | 10 | ours, from measured looks |
| First look after a cut | middle of the frame for about 0.3 to 0.5 s | 3 | measured, wide screens |
| Key action shot, both people reaching | 2 s or more | 2 | from the study's 2 s condition |
| Spoken words on screen | 20 characters a second at most | 37 | measured and industry rule |
| Silent words on screen | about 15 characters a second | 37 | ours, careful side |
| Picture understood by strangers | 67 % floor, 85 % for opening and answer | 24 | borrowed from safety signs |
| Opposite reading | none allowed | 12 | ours |

---

## A DEPICTION TABLE

"Tends to read" means it follows from the finding named. None of these exact pictures was tested. The stranger decides.

| Meaning | Tends to read in a second | Tends NOT to read | Finding |
|---|---|---|---|
| **Cause** | A touches B, B changes at once, one shot | cause and result split by a pause, a gap or another shot; a glow with no source | 16, 15 |
| **Who does it** | the doer reaches and leans in, the other pulls back | both with arms out in a quick shot; two look-alikes | 2, 11 |
| **Contrast** | two sides, one frame, same framing, one colour each | two shots far apart; many differences at once | 20, 27, 31 |
| **Quantity** | a pile that grows upward; a number turned into days or people | a bare big number; an increase drawn downward | 18, 28 |
| **Span of time** | early left, late right; two or three points; a thing that ages | a crowded timeline; right to left; two dates with no link | 19 |
| **Change** | held before, quick turn, held after; camera still | one smooth change while the camera also moves | 20, 3 |
| **Choice** | one person facing two clearly different ways, looking from one to the other | an arrow or signpost with no words; a thoughtful face alone | 27, 17, 4 (weak evidence) |
| **Inner state** | close: the face. Wide: the whole body, slumped or upright | a small face in a wide shot; a mixed feeling at a distance | 26, 18 |
| **Good or bad turn** | rising, upright, lighter; or sinking, bent, darker | good news that moves down with no word to explain it | 18 |
| **NOT, never, without** | the TRUE state shown; or the false idea visibly broken on the word | the false idea drawn plainly while the voice denies it | 22, 12 |
| **Faith** | a person acting on trust: stepping out, letting go | folded hands, a glowing heart, a beam of light | 23, 13 |
| **Grace** | a gift or welcome to someone who expects punishment | light from above alone; the word floating | 23, 13 |
| **Sin** | a hand taking what is not its own, then the face; a turned back | an apple alone; a dark cloud; a snake with no story | 23, 25 |
| **A Bible person** | doing the thing they are known for, with name and tag | a robed bearded man standing | 25, 1, 11 |
| **A symbol** | with its meaning in words, said at once | lamb, fish, anchor, keys or gesture alone | 24, 25 |
| **An animal** | large, whole, alone on a plain area, held longer | small, dark, partly hidden | 1 |
| **A proof object** | three-quarter view, whole, near the centre, with someone looking at it | end-on, in a corner, beside a bigger face | 8, 4 |

---

## STRONGEST EVIDENCE

1. Eyes reach a named thing about a quarter of a second after its word (10). Repeated in many labs. Limit: the viewer's goal matters (11).
2. When picture and sound disagree, the words are lost (12, 13). Several experiments, one direction.
3. Place, people and simple action are read in a glance, and clutter slows it (1, 2).
4. Eyes go to the centre after a cut, then to movement and faces (3, 4).
5. Contact with no gap is seen as cause (16).
6. Up is more and better, across cultures (18). Left to right for time, for English readers (19).
7. Curiosity is highest at half knowledge (34).

## WEAK OR CONTESTED

- **Animation against stills.** The 2002 review is doubtful, the 2007 pooled study finds a gain. Both agree it helps when the movement is the content (20, 21).
- **Spotlights and arrows.** They move the eye. Better understanding came in one experiment and not in the next (14).
- **Mismatch.** The old news studies agree on memory for words. The effect on understanding is less settled: a search summary of a later paper by the same author said it was not hurt. We could not open that text.
- **Sound off.** Surveys by media firms on what people say. Nothing measured for Shorts (39).
- **The cross at 54 %.** From 1995, press reports only, six very different countries (25).
- **Upright phone video.** Nearly all eye tracking here used wide screens. The centre and motion effects should carry over. That is a guess.
- **Our own pictures.** They are drawn, not photographed. Most glance studies used photos.
- **Clarity and swipes.** No study found that links the two directly. See the verdict under finding 36.

## ONE CHANNEL'S HABIT (not evidence)

- BibleProject: storyboard forces a script rewrite; one partner plays the beginner; parallel ideas get parallel pictures (27).
- Kurzgesagt: about a dozen drafts; argue over the picture-idea before drawing (28).
- 3Blue1Brown: example before definition; every movement has a named purpose (29).
- Vox: picture first; hold back the reveal; modest words (30).
- TED-Ed: words that exist to be replaced by pictures; one colour a side (31).
- Attenborough: cut the commentary first. Tompkins: explain, do not describe (32).
- Ira Glass: start in motion (33).
- Hitchcock and Mackendrick: inform the audience; ambiguity must be made of clear meanings (36).
- The black-shape test for characters (6), Disney staging and McCloud's five choices (7).

## NOT OPENED (nothing above rests on these)

- Cooper 1974 (no abstract found). Grimes 1990 (no abstract found). Lang et al. 1999 on fast pacing and overload; one search summary says overload begins at ten or more unrelated cuts in 30 seconds. Worth finding, not used.
- Oliva and Torralba on gist. Palmer, Rosch and Chase 1981 (read only through Konkle and Oliva). Potter 1976. Potter 2014 beyond its abstract.
- Thomas and Johnston, The Illusion of Life; McCloud's books; Tufte: the books themselves. Nothing from Tufte is used.
- Lakoff and Johnson: only as cited by Tversky. Tversky, Mind in Motion (book): her 2011 paper was used instead.
- Mayer on signalling and the 2020 pooled study of cueing (no abstract). Bjork on desirable difficulties: not looked up here.
- ISO 9186 and ANSI Z535 themselves: the pass marks come from the study in finding 24.
- D'Mello et al. 2014 itself, and the free chapter on confusion (certificate error).
- BibleProject's own article on turning patterns into animation (page not found), its podcast transcript on the Ten Commandments series, and the script PDF for its video on sin (connection failed). So the close reading of a BibleProject script was NOT done.
- Ira Glass's four-part talk (video only, no transcript). NPR Training pages (timed out). Jad Abumrad (connection failed). The Kurzgesagt script was read only as a structure summary, not line by line.
- Johnny Harris: only third-party summaries were found. Wendover: not looked up.
- BBC subtitle guidelines (site blocked to the tool). A Utrecht thesis on subtitles in upright short video (blocked). It looks like the closest match to our case and is worth a person's click: https://studenttheses.uu.nl/handle/20.500.12932/46814
- Knoche et al. on shot sizes for mobile TV (blocked). Marketing Week's report of the cross survey (blocked).
- Bible Society's own 2014 report, and Barna: not opened. The British numbers come from a press article.
