# 03 RAW RESEARCH: mouths on the exact sound, and the physics of bodies and things

Web research, 2026-12-25. Reference card for a 2D rig on 3D sets: 30 fps, 1080x1920, 400 rig units = 1 m.

**How to read a number.** Kind: **FACT** = a study, a standard or physics. **CRAFT** = what animators do. **TOOL** = a constant in a program's own code (a craft choice that was tested by its author).
**How it was checked:**
- **[O]** = page or paper opened and the number read there (long pages were read through a page reader that answers questions; PDFs marked [O] were read as text).
- **[S]** = seen only in a search extract; the page itself was not opened or refused to open. Check before quoting it.
- **[M]** = (from memory, not opened). Use as a starting value only.
- **[C]** = calculated here from the formula shown. As good as the formula and its assumptions.

**Conversions.** 1 frame = 33.3 ms. 1 m/s = 400 units/s = 13.3 units a frame. g = 9.81 m/s2 = 3924 units/s2 = 4.36 units per frame squared. 24 fps to 30 fps: multiply frames by 1.25.

---

# PART A: LIP SYNC

## A1. Mouth-shape sets

| Set | How many | The shapes | Kind, check | Source |
|---|---|---|---|---|
| Preston Blair | 10 with rest | A/I; E; O; U; C-D-G-K-N-R-S-Th-Y-Z; L; F/V; M/B/P; W/Q; rest | CRAFT [O], second-hand (a blog that redraws Blair's chart; some sites count 9) | https://impossiblekisses.blogspot.com/2007/10/lip-synching-for-animation.html |
| Rhubarb (from the Hanna-Barbera style set [M]) | 6 basic + 3 extended | A to F, then G, H, X | TOOL [O] | https://github.com/DanielSWolf/rhubarb-lip-sync |
| Toon Boom Harmony | 8 | A = m b p h; B = s d j i k t; C = e a; D = A E; E = o; F = u oo; G = f ph; X = silence | TOOL [S] (the pages returned 404) | https://docs.toonboom.com/help/harmony-20/premium/sound/about-lip-sync.html |
| Adobe Character Animator | 14: 3 silent + 11 sound | Neutral, Smile, Surprised; Ah, D, Ee, F, L*, M, Oh, R, S, Uh, W-Oo | TOOL [O] (*the page reader gave one label as "O"; L is from memory) | https://www.adobe.com/learn/adobe-character-animator/web/lip-sync-mouth-shapes |
| Adobe research (Aneja and Li 2019) | 12 | The Character Animator classes, silence included | FACT about the paper [O] | https://ar5iv.labs.arxiv.org/html/1910.08685 |
| Microsoft Speech | 22 (0 to 21) | Table below | TOOL [O] | https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-speech-synthesis-viseme |
| Meta / Oculus | 15 | sil PP FF TH DD kk CH SS nn RR aa E I O U | TOOL [O]; the page says the set was chosen from MPEG-4 | https://developers.meta.com/horizon/documentation/unity/audio-ovrlipsync-viseme-reference/ |
| MPEG-4 | 14 + neutral | 1 p b m; 2 f v; 3 T D; 4 t d; 5 k g; 6 tS dZ S; 7 s z; 8 n l; 9 r; 10 A:; 11 e; 12 I; 13 Q; 14 U | Standard. The count of 14 [S], the list [M] | ISO/IEC 14496-2, not opened |
| Papagayo / Moho | 10 [M] | AI, E, O, U, etc, L, WQ, MBP, FV, rest (Blair's set) | TOOL [M] | the Wikipedia page opened gives no list |
| Aardman | not found | | | |
| Lip-reading research | 11 to 35, best number differs by speaker | | FACT [S] | Bear, PhD thesis, https://ueaeprints.uea.ac.uk/59384/1/phdThesis_bear.pdf |

**The Rhubarb set in detail** (TOOL [O], README):

| Shape | Drawing | Sounds |
|---|---|---|
| A (basic) | Closed, light pressure between the lips | P B M |
| B (basic) | Slightly open, teeth together | K S T and most consonants; EE |
| C (basic) | Open | EH, AE; also the in-between from A or B to D |
| D (basic) | Wide open | AA |
| E (basic) | Slightly rounded, never wider open than C | AO, ER; also the in-between from C or D to F |
| F (basic) | Puckered | UW, OW, W |
| G (extended) | Upper teeth on lower lip | F V |
| H (extended) | Tongue up behind the teeth, open at least like C, less than D | long L |
| X (extended) | Relaxed closed mouth, no pressure | pauses |

- Documented in-between rule: A-C-D, B-C-D, C-E-F and D-E-F must each look like one smooth move [O].
- In-betweens in the code (TOOL [O], `animationRules.cpp`): D to A = C, early. D to B = C, centred. D to G = C, early. D to X = C, late. C to F and F to C = E, centred. D to F = E, centred. H to F = E, late. F to H = E, early. No other pair gets one. Note: closed to open (A to D) gets **no** in-between in the code: it pops. Open to closed (D to A) does get one. That is "pop open, ease closed" in a real tool.
- In-between length: 40 to 80 ms; a quarter of each neighbour (centred) or a third of one (early, late) (TOOL [O], `tweening.cpp`).

**Phoneme (ARPAbet) to mouth shape.** Rhubarb column: from its code; several letters = the code picks the one that fits the neighbours. Shapes with an arrow are two-part sounds.

| ARPAbet | as in | Rhubarb [O] | Microsoft ID [O] | Oculus [O] | MPEG-4 [M] | Blair [O] |
|---|---|---|---|---|---|---|
| P B | pat, bat | A before the release, then any | 21 | PP | 1 | MBP |
| M | mat | A | 21 | PP | 1 | MBP |
| F V | fat, vat | G | 18 | FF | 2 | FV |
| TH DH | thin, that | B or F | TH 19, DH 17 | TH | 3 | consonant |
| T D | tip, dip | B or F, then any open | 19 | DD | 4 | consonant |
| N | not | B C F H | 19 | nn | 8 | consonant |
| L | lot | under 200 ms: B E F H; longer: H | 14 | nn | 8 | L |
| K G | call, gas | B C E F H, then any open | 20 | kk | 5 | consonant |
| NG | sing | B C E F | 20 | - | - | consonant |
| S Z | sir, zeal | B or F | 15 | SS | 7 | consonant |
| SH ZH CH JH | she, join | B or F | 16 | CH | 6 | consonant |
| R | red | B E F | 13 | RR | 9 | consonant |
| W | way | F | 7 | - | - | WQ |
| Y | you | B C F | 6 | - | - | consonant |
| HH | hat | any (takes the next vowel) | 12 | - | - | - |
| AA | father | D | 2 | aa | 10 | A/I |
| AE | bat | C | 1 | - | 11? | A/I |
| AH | but | under 200 ms: C; longer: D | 1 | - | - | A/I or U |
| AX (schwa) | about | B or C | 1 | - | - | consonant |
| EH | bed | C | 4 | E | 11 | E |
| IH | tip | B | 6 | I | 12 | A/I |
| IY | bee | B | 6 | I | 12 | E |
| AO | off | E | 3 | O | 13 | O |
| UH | book | F | 4 | U | 14 | U |
| UW | you | F | 7 | U | 14 | U |
| ER | bird | under 70 ms: B or C; longer: E | 5 | RR | 9 | - |
| EY | say | C > B | 4 then 6 [M] | E, I | 11, 12 | E |
| AY | my | D > B (C > B under 200 ms) | 11 | aa, I | 10, 12 | A/I |
| OW | show | E > F | 8 | O, U | 13, 14 | O |
| AW | now | D > E (C > E under 300 ms) | 9 | aa, U | 10, 14 | A/I, O |
| OY | boy | E > B | 10 | O, I | 13, 12 | O, E |

- Two-part vowels: first shape 60 % of the sound, second shape 40 % (TOOL [O]).
- **Which sounds share a shape** in every set: P=B=M, F=V, S=Z, SH=ZH=CH=JH, K=G, T=D.

**What this means at 30 fps, 400 units a metre.** 8 to 9 shapes is where the tools for 2D meet (Harmony 8, Rhubarb 9, Blair 10, Adobe 12). Six is the floor. Add teeth-on-lip (G) and the relaxed rest (X) first; a tongue shape (H) only pays on a large face.

## A2. Coarticulation

| Point | Number or rule | Kind, check | Source |
|---|---|---|---|
| What it is | A mouth shape depends on its neighbours: the lips prepare the next sound and keep the last one | FACT [O] | JALI, Edwards, Landreth, Fiume, Singh 2016, https://dgp.toronto.edu/~elf/JALISIG16.pdf |
| Reach | A sound can influence the mouth up to 5 phonemes away (lip protrusion above all) | FACT [O] | JALI, citing Kent and Minifie 1977 |
| Cohen and Massaro 1993 | Every sound has a dominance over each lip feature: D(t) = a * exp(-r * abs(t - t0)^c), one r before the peak and one after. The mouth is the dominance-weighted average of all targets. c is normally 1 | Model. Form [M]; c = 1, separate rise and fall rates, peak size [O] | https://researchonline.ljmu.ac.uk/id/eprint/209/1/KIB-AER-2014-Online.pdf (it restates the model) |
| Its time constants | not found | | the 1993 paper refused to open |
| Löfqvist's gestures | Speech = overlapping gestures, each growing and fading; Cohen and Massaro built their model on this | [S] | https://typeset.io/pdf/modeling-coarticulation-in-synthetic-visual-speech-1w9dxjg5or.pdf |
| Lip speed at closure | Both lips are near top speed at the moment they touch; the lower lip keeps pushing up after contact | FACT [S] | Löfqvist and Gracco 1997, found through https://pmc.ncbi.nlm.nih.gov/articles/PMC1479427 |
| Top closing speed of the lip gap | 129 to 256 mm/s for /p pp/, 114 to 196 mm/s for /m mm/ (4 speakers; the page gives no unit, mm/s assumed) | FACT [O] | Löfqvist, https://pmc.ncbi.nlm.nih.gov/articles/PMC1479427/ |

**JALI: protected sounds and habits** (FACT about the model [O], same PDF)

- Must happen: (1) M B P close the lips. (2) F V put lower lip to upper teeth. (3) S Z SH ZH CH JH bring the teeth close together. (4) Every sound that is not nasal opens the lips at some point.
- Lip-heavy sounds (UW OW OY W SH ZH CH JH) **start early and end late**, and replace the lip shape of their neighbours, except M B P F V.
- Tongue-only sounds (L N T D G K NG) have **no influence on the lips**: the lips keep the shape of what surrounds them.
- Two of the same shape in a row are one long shape ("pop man" = one closed mouth).
- A sound shorter than one frame does not move the jaw (S-type sounds excepted).
- Look ahead inside a word; only the last sound of a word looks back (D and K in "duke" both take the UW lips).
- Stressed vowels strong, unstressed words weak for the whole word. JALI's example sizes: stressed 9 of 10, normal 6, weak 3.
- Pauses usually leave the mouth slightly open.
- **Speaking style = two dials, jaw (JA) and lips (LI).** Both at 0 = mumbling or a poor ventriloquist. Both at the top = screaming with over-clear speech. Jaw dial from vowel loudness: 1 standard deviation under the speaker's own mean or lower = 0.1 to 0.2; about the mean = 0.3 to 0.6; 1 standard deviation above = 0.7 to 0.9.

**How early the lips round**

| Number | Kind, check | Source |
|---|---|---|
| Rounding for U or Y (French) can start 100 to 300 ms before the vowel; visible anticipation typically 100 to 200 ms, audible anticipation under 40 ms | FACT [O] | Schwartz and Savariaux 2014, https://pmc.ncbi.nlm.nih.gov/articles/PMC4117430/ |
| Mean lip-rounding lead in C+u words: about 83 ms (Japanese) to about 110 ms (Brazilian Portuguese) | FACT [S] | https://guarant.cz/icphs2023/711.pdf |
| JALI uses 150 ms in and 150 ms out for lip protrusion, 120 ms for other shapes | Model value [O] | JALI PDF |

**What this means at 30 fps.** Start W, OO, OH, SH and CH lips 3 to 5 frames before the sound. Let T, D, N, K, G, L borrow the vowel's lips; never give them a shape of their own unless they stand alone. Never blend M B P F V away.

## A3. Timing of real speech

**Median length of each sound, ms** (20 % / 50 % / 80 % points). FACT [O]: Greenberg, Hollenbach and Ellis 1996, Table 2, https://www.ldc.upenn.edu/sites/default/files/1996-greenberg-Insights-spoken-language.pdf. **Careful: this is free telephone talk, faster than a calm narrator.** Frames = the median at 30 fps [C].

| Sound | ms | frames | Sound | ms | frames |
|---|---|---|---|---|---|
| B closure | 36 / 55 / 74 | 1.7 | AA | 76 / 110 / 149 | 3.3 |
| P closure | 38 / 55 / 70 | 1.6 | AO | 69 / 102 / 151 | 3.1 |
| B whole | 47 / 71 / 98 | 2.1 | AE | 81 / 119 / 186 | 3.6 |
| P whole | 61 / 85 / 134 | 2.5 | EH | 55 / 79 / 107 | 2.4 |
| M | 51 / 68 / 89 | 2.1 | IH | 47 / 69 / 97 | 2.1 |
| N | 38 / 56 / 82 | 1.7 | AH | 57 / 83 / 128 | 2.5 |
| NG | 43 / 66 / 105 | 2.0 | UH | 40 / 56 / 77 | 1.7 |
| D whole | 39 / 61 / 83 | 1.8 | schwa | 36 / 51 / 76 | 1.5 |
| T whole | 44 / 79 / 123 | 2.4 | ER | 60 / 92 / 135 | 2.8 |
| G whole | 48 / 71 / 101 | 2.1 | IY | 58 / 83 / 122 | 2.5 |
| K whole | 55 / 92 / 131 | 2.7 | UW | 61 / 95 / 147 | 2.8 |
| F | 57 / 89 / 119 | 2.7 | AY | 88 / 123 / 180 | 3.7 |
| V | 38 / 50 / 70 | 1.5 | EY | 82 / 112 / 160 | 3.4 |
| TH | 49 / 70 / 90 | 2.1 | OW | 84 / 123 / 187 | 3.7 |
| DH | 24 / 40 / 61 | 1.2 | AW | 98 / 134 / 205 | 4.0 |
| S | 60 / 89 / 124 | 2.7 | OY | 112 / 146 / 180 | 4.4 |
| Z | 49 / 70 / 102 | 2.1 | L | 41 / 60 / 84 | 1.8 |
| SH | 93 / 109 / 142 | 3.3 | R | 40 / 65 / 95 | 2.0 |
| CH | 77 / 108 / 134 | 3.2 | W | 43 / 65 / 96 | 1.9 |
| JH | 56 / 78 / 112 | 2.3 | Y | 37 / 64 / 100 | 1.9 |
| HH | 40 / 62 / 89 | 1.9 | quick T/D tap | 18 / 24 / 32 | 0.7 |

**Read speech** (closer to narration)

| What | Number | Kind, check | Source |
|---|---|---|---|
| Short vowel, unstressed / stressed | 60 / 87 ms | FACT [O], TIMIT | Wang, Pols, ten Bosch 1996, https://www.fon.hum.uva.nl/IFA-publications/ICSLP96/Xue_Wang/a461.html |
| Long vowel, unstressed / stressed | 93 / 133 ms | FACT [O], TIMIT | same |
| Long stressed vowel at the end of an utterance | 177 ms | FACT [O], TIMIT | same |
| Final stop closure, lips / tongue tip / back of tongue | 86 / 68 / 77 ms | FACT [O], test words at normal rate | Luce and Charles-Luce 1985, https://www.acsu.buffalo.edu/~luce/pdfs/1985-Luce&Charles-Luce.pdf |
| Final stop closure, voiceless / voiced | 86 / 68 ms | FACT [O] | same |
| Final closure, phrase end / inside a phrase | 87 / 73 ms | FACT [O] | same |
| Syllable, median; 20 to 80 % | 167 ms; 108 to 260 ms | FACT [O], free talk | Greenberg 1996 |
| Sounds in a syllable, mean | about 2.5 | FACT [O] | Greenberg 1996 |

**Speaking rate**

| What | Number | Kind, check | Source |
|---|---|---|---|
| English, typical | about 4 syllables/s; measured 3.3 to 5.9 | FACT [O], second-hand | https://en.wikipedia.org/wiki/Speech_tempo (Cruttenden 2014; Arnfield 1995) |
| BBC radio news | 168 words/min | FACT [O], second-hand | same (Rodero) |
| Narrator at 150 / 155 / 165 words/min | 3.5 / 3.6 / 3.9 syllables/s with pauses counted, at 1.4 syllables a word (1.4 is an assumption [M]) | [C] | |
| Rhythm of the mouth opening | 2 to 7 Hz | FACT [O] | Chandrasekaran 2009 |

At 150 to 165 words a minute one syllable takes about **8 to 9 frames** with pauses counted, about 6 to 8 while really talking [C]. A sound is about 2 to 4 frames.

**Does the mouth lead the sound?** Yes at the start of a phrase, hardly inside running speech. The two main studies disagree on the general claim.

| Case | Mouth movement starts before the sound by | Kind, check | Source |
|---|---|---|---|
| General claim 2009 | 100 to 300 ms | FACT [O] | Chandrasekaran et al., https://pmc.ncbi.nlm.nih.gov/articles/PMC2700967/ |
| Word start P / B / M / F | 195 +-60 / 205 +-69 / 137 +-64 / 240 +-38 ms | FACT [O] | same |
| Between vowels P / B / M / F | 127 +-21 / 128 +-20 / 129 +-19 / 188 +-29 ms | FACT [O] | same |
| Isolated syllable after a pause | 200 to 400 ms | FACT [O] | Schwartz and Savariaux 2014 |
| Running speech, lips closing (vowel into stop) | mean 35 ms (against loudness), 60 ms (against formants) | FACT [O] | same |
| Running speech, lips opening (P B M into vowel) | about 0 ms: sound and opening together | FACT [O] | same |
| Range, chained syllables | sound 20 ms early to sound 70 ms late | FACT [O] | same |
| Range, wider speech material | sound 40 ms early to sound 200 ms late | FACT [O] | same |
| Best global shift for a lip-reading machine | picture about 20 ms early | FACT [O], cited there | same (Czap) |

**What this means at 30 fps.** Lips start to close 3 to 4 frames before a P, B or M inside a phrase, 4 to 6 frames before one that starts a phrase. They are fully shut 2 to 3 frames, and they open **on** the burst, not before. After a pause the mouth opens (a small breath shape) 4 to 8 frames before the first word.

## A4. How far apart picture and sound may be

Sign: + = sound EARLY (so the mouth is late). - = sound LATE (so the mouth is early).

| Source | Sound early | in frames | Sound late | in frames | Meaning | Kind, check |
|---|---|---|---|---|---|---|
| ITU-R BT.1359-1 detect | +45 ms | 1.4 | -125 ms | 3.8 | just noticed | FACT / standard [O] https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf |
| ITU-R BT.1359-1 accept | +90 ms | 2.7 | -185 ms | 5.6 | no longer acceptable | same [O] |
| ITU, studio output to transmitter | +22.5 ms | 0.7 | -30 ms | 0.9 | tolerance | same [O] |
| EBU R37-2007, end to end | 40 ms | 1.2 | 60 ms | 1.8 | maximum; about where 50 % of viewers notice | standard [O] https://tech.ebu.ch/docs/r/r037.pdf |
| EBU R37-2007, each stage | 5 ms | 0.2 | 15 ms | 0.5 | tolerance | same [O] |
| ATSC IS-191, at the encoder | 15 ms | 0.5 | 45 ms | 1.4 | tolerance | [O] through a trade article: https://tvtechnology.com/opinions/atsc-recommends-av-sync-rules |
| ATSC, whole chain (same article) | 30 ms | 0.9 | 90 ms | 2.7 | tolerance | same |
| Film (Rec. BR.265 quoted by the ITU) | half a frame, about 22 ms | 0.7 | same | 0.7 | placement accuracy at 24 fps | standard [O] in BT.1359-1 |
| Dixon and Spitz 1980, speech | 131 ms | 3.9 | 258 ms | 7.7 | noticed while slowly drifting | FACT [O] https://pmc.ncbi.nlm.nih.gov/articles/PMC4451240/ |
| Dixon and Spitz 1980, hammer on a peg | 75 ms | 2.3 | 188 ms | 5.6 | same test | same [O] |
| van Wassenhove, Grant, Poeppel 2007 | about 30 ms | 0.9 | about 170 ms | 5.1 | still fused as one (McGurk included) | FACT [O], quoted in Schwartz and Savariaux |
| the same study, quoted by Venezia | about 50 ms | 1.5 | about 200 ms | 6 | judged in sync | [O] https://pmc.ncbi.nlm.nih.gov/articles/PMC4744562/ |
| McGurk fusion with the picture 50 / 100 ms further ahead | - | - | 94 % / 94 % against 95 % in sync | | fusion does not suffer | FACT [O] same (Venezia) |

- Vatakis and Spence: people are stricter with actions on objects (a blow, a break) than with speech [S], https://www.neuroscience.ox.ac.uk/publications/7291.

**What this means at 30 fps. Early is safer than late, always.** Every source above allows two to four times more when the picture leads. Why: light reaches us before sound, and real mouths prepare before they sound. Mouth 1 to 2 frames early: nobody sees it. Mouth 1 to 2 frames **late**: at or past the line of detection. A foot, a hammer, a door: aim for the exact frame, at most 1 frame early.

## A5. Animators' rules

| Rule | Number | Kind, check | Source |
|---|---|---|---|
| Place shapes early | professional 2D animators change shape about **1 to 2 frames** (40 to 80 ms at 24 fps) ahead of the speech | CRAFT, observed in a study [O] | Aneja and Li 2019, https://ar5iv.labs.arxiv.org/html/1910.08685 |
| same | jaw opens 1 to 2 frames before the sound | CRAFT [O] | https://www.pluralsight.com/resources/blog/software-development/proven-tips-animating-believable-lip-sync |
| same | at least 2 frames early; 6 to 8 for a strongly stressed sound | CRAFT [O] | https://animationapprentice.blogspot.com/2022/04/why-lipsync-should-be-two-frames-ahead.html (post by Alexander Williams) |
| same, in the classic books | Williams, Goldberg, White, Blair, Thomas and Johnston: the exact wording was **not confirmed** | [M] | books not opened |
| Shortest hold | animators **never show a shape for less than 2 frames** (24 fps = 83 ms) | CRAFT, observed [O] | Aneja and Li 2019 |
| same | 70 ms for one shape; the author found 50 to 70 ms good, shorter flickers | TOOL [O] | Rhubarb, https://github.com/DanielSWolf/rhubarb-lip-sync/blob/master/rhubarb/src/animation/timingOptimization.cpp |
| Shortest open or closed stretch that can be seen | 80 ms; a shorter one is stretched **earlier** by up to 60 ms | TOOL [O] | same file |
| M B P | hold about 2 frames, then pop open | CRAFT [O] | Pluralsight |
| same | closed at least 2 frames | CRAFT [S] | https://www.animationmentor.com/?p=5638 |
| M against B against P | M a long hold; B shorter, then release; P quick with a puff | CRAFT [O] | impossiblekisses blog (above) |
| P B closure in the tool | shut for half the length of the sound before it, never under 40 or over 120 ms, all of it **before** the release | TOOL [O] | Rhubarb `animationRules.cpp` |
| Not every sound | hit opens, closes and wide shapes at the right time and you have over 75 % of a good lip sync | CRAFT [S] | https://www.awn.com/print/vfxworld/inspired-3d-lip-sync-and-facial-animation-part-2 (refused to open) |
| No snapping | not from wide open to closed in 1 frame; no open-closed-open inside 3 frames | CRAFT [S] | same |
| Pop open, ease closed | closed to open: no in-between. Open to closed: one in-between of 40 to 80 ms | TOOL [O] | Rhubarb `tweening.cpp` and `animationRules.cpp` |
| Shape life in 3D | full shape starts with the sound, holds to 75 % of it; 120 ms rise before, 120 ms fall after | Model [O] | JALI |
| Held vowel | never frozen: let it drift to a slightly different version of itself | CRAFT [S] | AWN (above) |
| Short pause | under 120 ms: keep the last shape. 120 to 350 ms: relax it. Over 350 ms: rest mouth | TOOL [O] | Rhubarb `pauseAnimation.cpp` |
| Last consonants | the last sound of a word takes the lips of the vowel before it, so T, D, K, N at the end need no new shape | Model [O] | JALI, habit 8 |
| Pick when crowded | of the sounds inside one hold, show the longest; if a wide vowel is in there, show the wide vowel | TOOL [O] | Rhubarb `timingOptimization.cpp` |

**Jaw opening, loudness and stress**

| What | Number | Kind, check | Source |
|---|---|---|---|
| Opening of lips and jaw, comfortable voice, 79 dB | 4.86 mm (average over jaw, lower and upper lip) | FACT [O], 30 adults | Huber and Chandrasekaran 2006, https://pmc.ncbi.nlm.nih.gov/articles/PMC3454449/ |
| +10 dB on purpose, twice as loud, over noise (88 to 90 dB) | 6.06 / 6.35 / 6.27 mm = **x 1.25 to 1.31** | FACT [O] | same |
| By part (all loudness levels together) | lower lip 7.84, jaw 7.32, upper lip 2.49 mm | FACT [O] | same |
| Upper lip and loudness | no significant change | FACT [O] | same |
| Per dB | about 2.5 % more opening for each dB | [C] from the lines above | |
| Speech in noise (Lombard) | jaw and lip moves larger and faster; spread lips are **harder** to see, rounding unchanged | FACT [S] | Garnier 2018 (JASA); Kim and Davis; percentages not found |
| Stress in English | strong link between jaw opening and syllable prominence | FACT [S] | Erickson and others, https://issp2020.yale.edu/S05/erickson_05_23_045_abstract.pdf |
| Stress in Spanish | weak link (r = 0.11) | FACT [O] | Erickson et al. 2016, https://u-aizu.ac.jp/~wilson/publications/EricksonEtAl2016SpeechProsody.pdf |

- Share of jaw, lower lip and upper lip: about 3 : 3 : 1. **The lower half does the work.** The upper lip hardly moves.
- A real calm mouth opens 5 to 8 mm = **2 to 3 rig units**. On a cartoon head that cannot be seen, so the drawing exaggerates anyway; keep the **ratios** (calm 1.0, raised voice 1.3, unstressed words 0.3 to 0.6).

**Calm and dignified against shouting** (from JALI's two dials [O] and the loudness study [O]): calm = jaw dial 0.3 to 0.5, lip dial 0.4 to 0.5, few shapes, longer holds, closed M B P kept perfect. Shouting = jaw 0.7 to 0.9, lips spread, teeth seen. The exact calm dial values are our choice inside JALI's middle band.

**What looks "flappy" or "flickery"**
- Shapes under 2 frames; a new shape for every sound; full open on every syllable; closing between all words; the same open size every time; opening on K, T, N; the mouth late; M B P missed (the most seen fault).
- Small faces: drop to open / closed / round and the rests. No source gave a pixel size for this; it is a choice.

**What this means at 30 fps.** Shift the whole track **1 frame early**, stressed vowels 2. Minimum hold 2 frames, better 3 (70 ms = 2.1 frames, 83 ms = 2.5). M B P: fully shut 2 to 3 frames, then open in 1 frame. Close over 2 to 3 frames. End of phrase: hold the last shape up to 4 frames, relax over 4 to 10, then rest.

## A6. Tools

**Rhubarb inside** [O]: PocketSphinx recognises words (English only), or a phonetic recogniser for other languages ("usually less precise"). A text file (`-d`) biases the recognition and is always advised. Then the rules above: shapes, timing (70 ms, 80 ms), in-betweens, pauses. Output to 0.01 s. **No accuracy figure is published** by its author.

**Accuracy of phone boundaries**

| Aligner | On read speech (TIMIT) | On free talk (Buckeye) | Check | Source |
|---|---|---|---|---|
| Montreal Forced Aligner 3.0 (ARPA) | mean error 12.1 ms; about 62 % within 10 ms, 83 % within 25, 97 % within 50 | mean 13.9 ms; about 63 / 84 / 96 % | [O] | McAuliffe et al. 2026, https://arxiv.org/pdf/2606.18466 |
| MFA 1.0 | mean 16.4 ms; 49 / 76 / 95 % | mean 17.6 ms; 51 / 76 / 94 % | [O] | same |
| MFA, measured by others | 38.6 / 72.3 / 81.1 % (10 / 25 / 50 ms) | 35.3 / 60.6 / 68.9 % | [O] | Rousso et al. 2024, https://arxiv.org/html/2406.19363v1 |
| MFA against MAPS (neural) | mean 19.1 ms, median 10.4 ms (MFA); 17.8 and 7.3 ms (MAPS), both corpora together | | [O] | https://arxiv.org/pdf/2310.15425 |
| An HMM system with boundary correction | 93.9 % within 20 ms | | [S] | cited in arXiv 2310.15425 results |
| MMS (wav2vec 2.0), **words** | 43.5 % within 25 ms, 75.7 % within 50 | 52.7 / 75.0 % | [O] | Rousso et al. 2024 |
| WhisperX, **words** | 52.7 % within 25 ms, 82.4 % within 50 | 43.1 / 67.4 % | [O] | same |
| MFA, **words** | 72.8 % within 25 ms, 89.4 % within 50 | 69.9 / 84.9 % | [O] | same |
| Aligner used by JALI | misses within 15 ms in their own tests | | [O] | JALI |
| Gentle, PocketSphinx, aeneas | no figure found | | | |

The two groups that tested MFA disagree (83 % against 72 % within 25 ms). Either way most errors are **under one frame**.

**Python package `pocketsphinx`**

| Question | Answer | Check |
|---|---|---|
| Version | 5.1.1, 6 June 2026. Wheels for CPython 3.11 and 3.13 (Windows 64-bit, macOS, Linux); listed for 3.9 to 3.13; other versions build from source | [O] https://pypi.org/project/pocketsphinx/ |
| Is the US English model inside the wheel? | **Likely, not proven.** Against: the main `CMakeLists.txt` shows no step that copies the model for the Python build (it hands over to `cython/CMakeLists.txt`, which would not open: 503). For: each wheel is about 29 MB; the repository has `model/en-us/` with the acoustic model folder, `cmudict-en-us.dict`, `en-us.lm.bin`, `en-us-phone.lm.bin`; the docs call `get_model_path('en-us')` with no download step; the code falls back to a sub-package `pocketsphinx.model` | [O] PyPI; https://github.com/cmusphinx/pocketsphinx/tree/master/model/en-us ; `cython/pocketsphinx/__init__.py` |
| Phone-level alignment from Python? | **Yes, in two passes**, documented with an example (below) | [O] https://pocketsphinx.readthedocs.io/en/latest/pocketsphinx.html |
| Command line | `pocketsphinx -phone_align yes align audio.wav "the words"` | [O] https://github.com/cmusphinx/pocketsphinx |
| Limits | every word must be in the dictionary; you write numbers out as words yourself; mono 16-bit sound; times in steps of 10 ms (100 frames a second) | [O] docs and README |

Two-pass pattern, shortened from the docs: `set_align_text(text)`; decode the whole sound once (`start_utt`, `process_raw(data, full_utt=True)`, `end_utt`); `set_alignment()`; decode the same sound again; then walk `get_alignment()`: words, inside them phones, inside them states. Each has `name`, `start`, `duration` (in 10 ms frames) and `score`.

**`cmudict` and `pronouncing`**

| Package | Data inside? | Check |
|---|---|---|
| `cmudict` 1.1.3 | **Very likely yes.** The wheel is 939,711 bytes (code alone would be a few kB), the source has a `data` folder linked to the official cmusphinx/cmudict, and the description lists the 4 data files. Needs `importlib-metadata`, `importlib-resources`; Python 3.9 or newer | [O] https://pypi.org/pypi/cmudict/json ; https://github.com/prosegrinder/python-cmudict |
| `pronouncing` 0.3.0 | **No data of its own** (wheel 5,149 bytes). It requires `cmudict>=0.4.0` and reads it from there, so no download at run time. Functions: `phones_for_word`, `stresses`, `syllable_count`, `rhymes`, `search` | [O] https://pypi.org/pypi/pronouncing/json ; its `__init__.py` on GitHub |

The project page of `pronouncing` says "no external dependencies"; its own package data says it needs `cmudict`. Trust the package data. To be sure of any wheel: list its files after installing.
Licence note: python-cmudict's own code is GPL-3.0 [O].

---

# PART B: PHYSICS

## B1. Free fall

h = g t2 / 2. All FACT by formula [C], no air.

| Height | units | time s | frames | end speed m/s | units in the last frame |
|---|---|---|---|---|---|
| 0.1 m | 40 | 0.14 | 4.3 | 1.4 | 19 |
| 0.25 m | 100 | 0.23 | 6.8 | 2.2 | 30 |
| 0.5 m | 200 | 0.32 | 9.6 | 3.1 | 42 |
| 0.75 m (table) | 300 | 0.39 | 11.7 | 3.8 | 51 |
| 1.0 m | 400 | 0.45 | 13.5 | 4.4 | 59 |
| 1.5 m | 600 | 0.55 | 16.6 | 5.4 | 72 |
| 1.8 m (a man) | 720 | 0.61 | 18.2 | 5.9 | 79 |
| 2.5 m | 1000 | 0.71 | 21.4 | 7.0 | 93 |
| 3 m | 1200 | 0.78 | 23.5 | 7.7 | 102 |
| 5 m | 2000 | 1.01 | 30.3 | 9.9 | 132 |
| 10 m | 4000 | 1.43 | 42.8 | 14.0 | 187 |

**Frame by frame** (units; the steps go 1 : 3 : 5 : 7, each step 4.36 units larger than the last)

| Frame | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| fallen in all | 2 | 9 | 20 | 35 | 55 | 79 | 107 | 140 | 177 | 218 | 264 | 314 |
| this frame | 2.2 | 6.5 | 10.9 | 15.3 | 19.6 | 24.0 | 28.3 | 32.7 | 37.1 | 41.4 | 45.8 | 50.1 |

**Air: top falling speeds**

| Thing | m/s | units a frame | Kind, check | Source |
|---|---|---|---|---|
| Man, belly down | 55; half of it after 3 s | 733 | FACT [O] | https://en.wikipedia.org/wiki/Terminal_velocity |
| Raindrop 1 / 2 / 5 mm | 4.0 / 6.5 / 9.1 | 54 / 87 / 122 | FACT [S] fit to Gunn and Kinzer 1949, V = 9.65 - 10.3 exp(-0.6 D) | search extract; the source record did not say which of its papers |
| Coin (penny) | about 11, reached after about 15 m | 147 | calculated, not measured [S] | https://www.scientificamerican.com/article/could-a-penny-dropped-off/ |
| Fist-size stone | 30 to 40 | | [M] | |
| Dry leaf, feather, light veil | 0.5 to 2 | 7 to 27 | [M] | |

**What this means.** From a table or from the hands, air does nothing to stone, wood, bread, metal or a man: use the table. Air rules leaves, feathers, veils, ash and dust: constant slow speed with side swings, no speeding up after the first 3 to 6 frames.

## B2. Throws

R = v2 sin(2a) / g, T = 2 v sin(a) / g, H = (v sin a)2 / (2g). Same height at start and end, no air. [C]

| Distance | Angle | speed m/s | time s | frames | arc height m | units |
|---|---|---|---|---|---|---|
| 5 m | 45 | 7.0 | 1.01 | 30 | 1.25 | 500 |
| 5 m | 20 | 8.7 | 0.61 | 18 | 0.45 | 182 |
| 10 m | 45 | 9.9 | 1.43 | 43 | 2.5 | 1000 |
| 10 m | 20 | 12.4 | 0.86 | 26 | 0.91 | 364 |
| 20 m | 45 | 14.0 | 2.02 | 61 | 5.0 | 2000 |
| 20 m | 20 | 17.5 | 1.22 | 37 | 1.8 | 728 |
| 30 m | 45 | 17.2 | 2.47 | 74 | 7.5 | 3000 |
| 30 m | 20 | 21.4 | 1.49 | 45 | 2.7 | 1092 |

Rule: arc height = distance x tan(angle) / 4. At 45 degrees a quarter of the distance, at 20 degrees a tenth.

| Throw | Speed | Kind, check | Source |
|---|---|---|---|
| Wooden spear 760 to 800 g, trained throwers, aimed at 5 to 20 m | release 11.8 to 20.1 m/s, mean 15.9; impact mean 16.6 | FACT [O] | Milks et al. 2019, https://pmc.ncbi.nlm.nih.gov/articles/PMC6347593/ |
| Elite modern javelin | 28 to 30 m/s | FACT [S] | https://www.uv.es/jcampos/Documentos/NEA_IAAF_MenJavelin.pdf |
| Spear in another test | about 12.5 m/s | FACT [S] | Whittaker, quoted at https://core.tdar.org/document/415995/ |
| Sling, tests with old types | about 30 m/s; "30 to 40s" | FACT [S], second-hand | Richardson 1998 and Whittaker, in the same extracts |
| Sling, one modern slinger | distance 54.5 to 71.9 m (the same hand threw 31 to 33.5 m) | FACT [O] | https://exarc.net/sites/default/files/2026-02/The%20Iron%20Age%20Shepherd%20Sling%20_%20The%20EXARC%20Journal.pdf |
| Speeds those distances need at least | sling 27 m/s, hand 18 m/s | [C] v = sqrt(gR), no air, so really a bit more | |
| Sling, the same slinger's accuracy (golf ball, 10 shots) | 7 hits at 15 m, 4 at 30 m, 2 at 60 m | FACT [O] | same |
| Sling length; stone | 0.61 to 1.0 m; 50 to 500 g | FACT [O] | https://en.wikipedia.org/wiki/Sling_(weapon) |
| Easy underarm toss | 3 to 7 m/s | [M]; fits the 5 m row above | |

**What this means at 30 fps.** A sling stone at 30 m/s moves 400 units a frame: it crosses 10 m in 10 frames. Draw a streak for 1 to 3 frames, then the hit. A toss of a loaf across a room (3 m) lasts 14 to 24 frames.

## B3. Bounce

e = speed after / speed before. Height ratio = e2. Time ratio = e.

| Pair | e | Height comes back | Kind, check | Source |
|---|---|---|---|---|
| Boulder on clean hard rock | 0.53 | 28 % | FACT [O] | RocFall table, https://www.rocscience.com/help/rocfall/documentation/slope/materials/reference-tables/rocscience-coefficient-of-restitution-table-in-rocfall |
| Boulder on bedrock with a little soil | 0.33 to 0.37 | 11 to 14 % | FACT [O] | same |
| Boulder on loose stones | 0.30 to 0.33 | 9 to 11 % | FACT [O] | same |
| Boulder on soft soil | 0.28 to 0.32 | 8 to 10 % | FACT [O] | same |
| Glass marble on concrete | 0.66 | 43 % | FACT, school test [O] | https://hypertextbook.com/facts/2006/restitution.shtml |
| Wooden ball on concrete | 0.60 | 36 % | same [O] | same |
| Steel ball on concrete | 0.60 | 36 % | same [O] | same |
| Leather cricket ball on wood | 0.35 | 12 % | FACT, student test [S] | |
| Coin, metal cup on stone | 0.3 to 0.6, chaotic (edge or face) | | [M] | |
| Firm fruit | 0.2 to 0.4 | 4 to 16 % | [M] | |
| Bread, wet clay, sandbag, cloth, a body, a full waterskin | near 0 | none | [M] | |
| Fired clay pot | breaks at 0.75 to 1 m on stone; the pieces hop with e about 0.3 to 0.5 | | [M] | |

**From a 1 m drop** [C]

| e | bounce heights, units | flight of bounce 1, 2, 3 in frames | all still after |
|---|---|---|---|
| 0.35 | 49, 6, 1 | 9, 3, 1 | 0.94 s = 28 fr |
| 0.5 | 100, 25, 6 | 14, 7, 3 | 1.35 s = 41 fr |
| 0.6 | 144, 52, 19 | 16, 10, 6 | 1.8 s = 54 fr |
| 0.7 | 196, 96, 47 | 19, 13, 9 | 2.6 s = 77 fr |

Contact lasts a few ms: **one frame at most** touches the ground.

**What this means.** Stone, wood and pottery: 1 to 2 small bounces, then a rattle or a rock from side to side. Three clean bounces look like rubber.

## B4. Rolling and sliding

**Rolling.** Turn = distance / radius (radians) = 57.3 x distance / radius (degrees). One turn covers 2 pi r. FACT [C].
**Sliding to a stop.** Distance = v2 / (2 mu g). Time = v / (mu g). [C]

| Friction mu | from 1 m/s | from 2 m/s | from 4 m/s |
|---|---|---|---|
| 0.2 | 0.25 m, 15 fr | 1.0 m, 31 fr | 4.1 m, 61 fr |
| 0.3 | 0.17 m, 10 fr | 0.68 m, 20 fr | 2.7 m, 41 fr |
| 0.4 | 0.13 m, 8 fr | 0.51 m, 15 fr | 2.0 m, 31 fr |
| 0.5 | 0.10 m, 6 fr | 0.41 m, 12 fr | 1.6 m, 25 fr |
| 0.6 | 0.08 m, 5 fr | 0.34 m, 10 fr | 1.4 m, 20 fr |

| Pair | mu | Kind, check | Source |
|---|---|---|---|
| Masonry on brick | 0.6 to 0.7 | FACT [O] | https://www.engineeringtoolbox.com/friction-coefficients-d_778.html |
| Wood on stone | 0.2 to 0.4 | FACT [O] | same |
| Wood on brick | 0.6 | FACT [O] | same |
| Wood on wood, dry | 0.25 to 0.5 | FACT [O] | same |
| Leather on wood | 0.3 to 0.4 | FACT [O] | same |
| Stone on stone | 0.5 to 0.7 | [M]; fits the masonry line | |
| Metal on stone | 0.3 to 0.6 | [M] | |
| Leather sandal on dusty stone | 0.3 to 0.5 | [M] | |
| Sledge on sand: a little water lowers the pull, too much raises it again | | FACT [S] | Fall et al. 2014, https://physics.aps.org/articles/v7/s51 |

| Rolling resistance (pull / weight) | Number | Kind, check | Source |
|---|---|---|---|
| Stagecoach on a dirt road | 0.039 to 0.073 | FACT [O] | https://en.wikipedia.org/wiki/Rolling_resistance (Baker 1914) |
| Car tyre on loose sand | 0.2 to 0.4 | FACT [O] | https://www.engineeringtoolbox.com/rolling-friction-resistance-d_1303.html |
| Bigger wheel | resistance falls about with 1 / sqrt(diameter) | FACT [O] | Wikipedia (Dupuit 1837) |

Coasting to a stop from 1 m/s [C]: at 0.05 = 1 m in 2 s; at 0.1 = 0.5 m in 1 s. **A cart with no one pulling stops within a metre or two.**

**The tomb stone**

| What | Number | Kind, check | Source |
|---|---|---|---|
| Round disc stones among more than 900 Jerusalem tombs of that age | only 4 | FACT [O] (Kloner) | https://www.biblicalarchaeology.org/daily/archaeology-today/biblical-archaeology-topics/how-was-jesus-tomb-sealed/ |
| Their size | at least 4 ft (1.2 m) across; Herod's family tomb 4.5 ft (1.37 m) | FACT [O] | same |
| All other tombs | plug or square ("cork") stones | FACT [O] | same |
| Weight, if 0.3 m thick limestone at 2400 kg/m3 | 1.2 m disc about 810 kg; 1.37 m about 1060 kg; 1.5 m about 1270 kg | [C]; thickness and density assumed | |
| Push to keep 1060 kg rolling, resistance 0.05 | level 520 N; 3 degrees up 1070 N; 10 degrees up 2330 N | [C] | |
| Men, at 200 to 400 N each | 2 on the level; 3 to 5 up a slight slope; 6 or more up 10 degrees | [C] from [M] | |
| Turn to clear a doorway | 1.4 m of travel = 117 degrees of turn for the 1.37 m disc, **not** a full turn (4.3 m) | [C] | |
| Speed under men's hands | 0.2 to 0.4 m/s: 4 to 7 s for the doorway | [C] from an assumed speed | |

**What this means.** Heavy: 10 to 20 frames of strain with nothing moving, then a creep that builds over 1 to 2 s. It never stops dead: it rocks back a few degrees and grinds into its seat.

## B5. Pendulums and hanging things

T = 2 pi sqrt(L / g) for a small weight on a thread. A bar or a hanging strip swings as if it were 2/3 as long (period x 0.82). [C]

| Length | Like | Period s | frames, full swing | frames, side to side |
|---|---|---|---|---|
| 0.05 m | earring | 0.45 | 13 | 7 |
| 0.1 m | tassel, short lock | 0.63 | 19 | 10 |
| 0.2 m | long lock, beard end | 0.90 | 27 | 13 |
| 0.3 m | sash end | 1.10 | 33 | 16 |
| 0.5 m | bell clapper, sleeve | 1.42 | 43 | 21 |
| 0.75 m | censer on its chains | 1.74 | 52 | 26 |
| 1 m | hanging lamp, short chain | 2.01 | 60 | 30 |
| 1.5 m | robe from the hip is less than this | 2.46 | 74 | 37 |
| 2 m | lamp on a long chain | 2.84 | 85 | 43 |
| 3 m | well rope | 3.47 | 104 | 52 |

**When the support speeds up or stops** the hanging thing leans atan(a / g) [C]: 0.5 m/s2 = 3 degrees; 1 = 6; 2 = 11.5; 3 = 17; 5 = 27; 9.8 = 45. A sudden start or stop swings it to about **twice** that, then it settles around it.

**Swings before rest** (no measured values for hair, cloth or chain were found; all [M])

| Thing | Visible swings after a stop |
|---|---|
| Metal lamp or censer on a chain | 10 to 30: far longer than a shot, so it is still moving when we cut |
| Rope end | 3 to 6 |
| Leather strap, tassel | 2 to 3 |
| Lock of hair | 1 to 2 |
| Beard | half to 1 |
| Wool cloak hem | 1, slow |
| Linen hem, veil | 1, with ripple, no real pendulum |

**What this means.** The period belongs to the length, not to the push: a wider swing takes the same time. Never let a 1 m lamp swing in 20 frames.

## B6. Liquids

**Poured stream** [C]: speed after falling h from rest = sqrt(2 g h). Width shrinks as the square root of the speed ratio.

| Fall | Speed m/s | Frames to fall | Width left (start 0.5 m/s) |
|---|---|---|---|
| 5 cm | 1.0 | 3 | 67 % |
| 10 cm | 1.4 | 4 | 58 % |
| 20 cm | 2.0 | 6 | 49 % |
| 30 cm | 2.4 | 7 | 45 % |
| 50 cm | 3.1 | 10 | 40 % |
| 1 m | 4.4 | 14 | 33 % |

| What | Number | Kind, check | Source |
|---|---|---|---|
| A stream can break up once it is longer than about 3.13 to 3.18 times its width | | FACT [O] | Plateau, https://en.wikipedia.org/wiki/Plateau%E2%80%93Rayleigh_instability |
| Spacing of the drops | about 9 x stream radius (4.5 widths) | FACT [O] | same |
| Drop size from that | about 1.9 x stream width | [C] | |
| A thin real stream turns to drops after about | 15 cm | FACT [O] (one example) | same |
| A thicker, faster jar stream | 30 cm to 1 m | [M] | |
| Stream from a tilted jar | leaves level and bends as a parabola: forward 0.5 m/s x time, down 4.9 x time2 | [C] | |
| Glug of a narrow neck | 2 to 5 pulses a second | [M] | |
| Splash crown of a drop | forms in about 1 ms; full height at about 12 ms in one strong case; crater deepest at about 24 ms | FACT [S] | https://ar5iv.labs.arxiv.org/html/2302.02728 |
| Speed of long waves in shallow water, sqrt(g d) | 2 cm deep 0.44 m/s; 5 cm 0.70; 10 cm 0.99; 1 m 3.1 | [C] | |
| Small ripples on any water | slowest possible speed 0.23 m/s | [M] | |
| Slosh of a common cup | 2.6 to 4.3 times a second | FACT [O] | https://arxiv.org/pdf/2106.11435 |
| Walking steps in the same paper | 1 to 2.5 a second | FACT [O] | same |
| Drops thrown up at v | v = 1 m/s: 5 cm high, 6 frames; 2 m/s: 20 cm, 12 frames; 3 m/s: 46 cm, 18 frames | [C] | |

**Settling** [C], slowest wave of a box L wide and h deep, f = sqrt((g pi / L) tanh(pi h / L)) / 2 pi:

| Vessel | Swings a second | frames a swing |
|---|---|---|
| Cup, 8 cm | 3.1 | 10 |
| Jar mouth, 20 cm across, deep | 2.0 to 2.1 | 14 to 15 |
| Basin 40 cm, 15 cm deep | 1.3 | 24 |
| Trough 1 m, 30 cm deep | 0.76 | 40 |
| Pool 2 m, 50 cm deep | 0.5 | 59 |

How many swings until calm: 5 to 15 for a jar or basin [M].
**Carried jar:** the water leans against the motion by atan(a / g) (table in B5) and comes back past level when the walker stops.

**What this means.** The real crown is shorter than one frame. For the eye, stretch it on purpose: rise 2 frames, hold 1 to 2, fall 4 to 6 (CRAFT, our choice), and let the drops fly at true speed.

## B7. Cloth and hair

| What | Number | Kind, check | Source |
|---|---|---|---|
| Heavier hanging parts drag farther and settle later; light ones drag less and stop sooner | rule, no numbers | CRAFT [O] | Lasseter 1987, https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf |
| Loose parts start one after another | 1 to 2 frames apart (24 fps) in one shot | CRAFT [O] | same |
| Flapping of a light flag in a steady wind | f = 0.40 to 0.55 x wind speed / length | FACT [O] | https://arxiv.org/html/2602.06237v1 |
| When a 16 cm test flag starts to flap | 7.4 m/s; stops again at 5 to 7 m/s; under that it hangs or streams calmly | FACT [O], converted in the reading | same |
| Older range of f x L / U | 0.1 to 1 | FACT [S] | Taneda 1968, quoted there |

Flapping from that rule (0.5 U / L) [C]: 1 m cloak at 3 m/s: 1.5 a second (20 frames a wave); at 6 m/s: 3 a second (10 frames). 0.5 m veil at 3 m/s: 3 a second (10 frames); at 6 m/s: 6 a second (5 frames). A 30 cm scarf end at 6 m/s: 10 a second (3 frames).

**Wind to choose** (Beaufort, 10 m above ground) FACT [S], https://rmets.org/metmatters/beaufort-wind-scale : 0.3 to 1.5 m/s smoke drifts; 1.6 to 3.3 felt on the face, leaves rustle; 3.4 to 5.4 leaves and twigs always moving, light flag stands out; 5.5 to 7.9 dust and small branches move; 8 to 10.7 small trees sway. At head height only 50 to 70 % of that.

**Delay of loose parts behind the body, at 30 fps.** No opened source gave frame numbers; these are common working ranges, CRAFT [M]:

| Part | Starts late by | Settles after the body stops |
|---|---|---|
| Hand behind wrist, wrist behind elbow | 1 to 3 frames each | 4 to 8 |
| Beard | 2 to 3 | 6 to 10 |
| Long hair | 3 to 5 | 10 to 18 |
| Light veil | 4 to 8 | 15 to 30, floating |
| Linen tunic hem | 2 to 4 | 8 to 14 |
| Wool cloak | 4 to 7 | 14 to 24, one overshoot |
| Belt end, tassel | 2 to 4 | 12 to 20 |

- **Successive breaking of joints** (Art Babbitt's phrase, in Williams) [M]: the joints of a chain do not turn together. Shoulder first, then elbow, wrist, fingers, each while the one before is still moving or already slowing.
- **Wave principle** [M]: in a tail, scarf or sleeve one bend travels from root to tip; the tip is the last to change direction and draws an S on the way.
- Cloth in air has almost no weight for its size, so the air brakes it: it follows, passes the rest place **once**, and is done.

## B8. The body as a physical thing

| What | Number | Kind, check | Source |
|---|---|---|---|
| Centre of mass, standing | 55 to 57 % of height (about 390 units up for a 1.75 m man) | [M], standard textbook value; not confirmed in an opened page | |
| How far a standing person can lean from the ankles | forward 5.8, back 2.9, sideways 4.8 degrees | FACT [S], 12 people | https://core.ac.uk/works/15263254 |
| Past that | a step, a grab or a fall | FACT | |

**Speed of reactions**

| What | Number | frames | Kind, check | Source |
|---|---|---|---|---|
| Startle: eye blink | 20 to 40 ms | 1 | FACT [O] | https://en.wikipedia.org/wiki/Startle_response |
| Startle: head, neck | 60 to 121 ms | 2 to 4 | FACT [O] | same |
| Startle: shoulders | 100 to 121 ms | 3 to 4 | FACT [O] | same |
| Startle: arms | 125 to 195 ms | 4 to 6 | FACT [O] | same |
| Startle: legs | 145 to 395 ms | 4 to 12 | FACT [O] | same |
| Simple chosen reaction, to a sound / a sight | 160 / 190 ms (young adults, one button) | 5 / 6 | FACT [O] | https://en.wikipedia.org/wiki/Mental_chronometry |
| With a decision, in life | 200 to 500 ms and more | 6 to 15 | [M] | |
| Balance lost: first muscle activity | 90 ms | 3 | FACT [O] | https://pmc.ncbi.nlm.nih.gov/articles/PMC6262780/ |
| Balance lost: trunk moves / head moves | 106 / 142 ms | 3 / 4 | FACT [O] | same |
| Balance lost: real correction begins | about 300 ms | 9 | FACT [O] | same |
| Falling forward: arm muscles fire | 120 to 126 ms | 4 | FACT [O] | https://pmc.ncbi.nlm.nih.gov/articles/PMC7054927/ |
| Reach to grab when tipped / when asked | 137 / 239 ms | 4 / 7 | FACT [S] | Gage et al. 2007 |

Order of a fright: **eyes, head and neck, shoulders, arms, legs**, over about 10 frames.

**Falling**

| What | Number | Kind, check | Source |
|---|---|---|---|
| Whole fall from standing | about 700 ms (21 frames) | FACT [O] | PMC6262780 |
| Loss of balance to ground | 715 to 1200 ms; also 680 to 1300 ms | FACT [O] (Choi 2015; Hsiao and Robinovitch 1998, quoted) | PMC7054927 |
| Wrist and hip land | about 38 ms apart (1 frame) | FACT [S] | Hsiao and Robinovitch 1998 |
| Hip speed at landing | 1.8 to 2.7 m/s downward, by how one falls | FACT, model study [O] | https://pmc.ncbi.nlm.nih.gov/articles/PMC2562433/ |
| Young athletes on a mat / old people in real falls | 2.75 / 1.2 to 1.6 m/s | FACT [S] | |
| Person tries a step first | in 92 % of trials | FACT [O] | PMC6262780 |
| Stiff body tips like a tree: from 5 degrees off upright | 1.25 s (37 frames); from 10 degrees 1.0 s; from 20 degrees 0.77 s; head hits at about 7 m/s | [C] thin rod 1.75 m, feet fixed | |
| Legs give way (a faint) | the hips cannot drop faster than free fall: 0.5 m in 10 frames; knees touch at about 12 to 16, trunk down at 25 to 40 | [C] + [M] | |
| Fainting: time unconscious | 12.1 +-4.4 s; eyes mostly **open** and turned up at first | FACT [S], 42 people filmed | Lempert 1994, https://pubmed.ncbi.nlm.nih.gov/8053660/ |

**Lifting and carrying**

| What | Number | Kind, check | Source |
|---|---|---|---|
| Load 0 / 20 / 40 % of body weight on the back, men | stride 83 / 82 / 78 % of height; steps 109 / 108 / 109 a minute | FACT [O] | https://pmc.ncbi.nlm.nih.gov/articles/PMC8997774/ |
| same, women | 82 / 82 / 81 %; 118 / 118 / 116 a minute | FACT [O] | same |
| Forward lean of the trunk grows with load | clear from 15 % of body weight on (children); no degrees given | FACT [O] | https://ojs.ub.uni-konstanz.de/cpa/article/view/1263/1185 |
| Lean with 10.7 to 17.5 kg on soldiers | 10 degrees or more | FACT [S] | https://pubmed.ncbi.nlm.nih.gov/20496244/ |
| Lean needed for balance, pack 20 cm behind the spine | 10 % load 4 to 5 degrees; 20 % 8; 40 % 13 | [C] trunk leans at the hip | |
| Load on the head | trunk upright, neck still; women carried on average up to 41 % of body mass on the head, 55 % on the back | FACT [S]; posture [M] | Lloyd et al. 2010, https://eprints.leedsbeckett.ac.uk/id/eprint/326 |
| Jar on one shoulder or in one hand | hips shift under the load, trunk leans to the **other** side, free arm goes out | [M] | |
| Two people carrying | steps out of phase or short and shuffling; the load stays level; the back one looks over it | [M] | |
| Heavy lift from the ground | feet either side, load within a forearm of the body, hips and knees bend, back near straight, eyes forward; 1 to 2 s from grip to standing | [M] | |

The brief expected a slower cadence and shorter steps under load. The opened study shows **cadence unchanged** and only slightly shorter strides at 40 %. The lean is what changes.

**Pushing** [C], hands 1.2 m up: push of 10 % of body weight = 7 degrees of lean; 30 % = 20; 50 % = 31. More than about 50 to 60 % slides the feet. Back leg straight, head down between the arms.

**Moves people do**

| Move | Time | frames | Kind, check | Source |
|---|---|---|---|---|
| Walking speed, 8,429 adults | 1.30 m/s (men 1.36, women 1.27) | 17 units a frame | FACT [O] | https://pmc.ncbi.nlm.nih.gov/articles/PMC7496516/ |
| Step length | 65.6 cm (men 70, women 64) | 262 units | FACT [O] | same |
| Steps a minute | 119 (men 116, women 120) | **15 a step** | FACT [O] | same |
| Over 80 years | 1.2 m/s, step 62 to 64 cm | 15 to 16 a step | FACT [O] | same |
| Men 40 to 49 / women over 80, laboratory | 1.43 / 0.94 m/s | | FACT [S], 23,111 people | Bohannon and Andrews 2011, https://pubmed.ncbi.nlm.nih.gov/21820535/ |
| Run | 2.5 to 4 m/s, 160 to 180 steps a minute | 10 to 11 a step | [M] | |
| Standing up from a chair, older adults | 1.6 s: 0.76 leaning + 0.84 rising | 48 | FACT [O] | https://pmc.ncbi.nlm.nih.gov/articles/PMC5948784/ |
| same, adults under 65 | upright at 1.57 s, steady at 2.8 s | 47, 84 | FACT [O] | https://pmc.ncbi.nlm.nih.gov/articles/PMC7161000/ |
| Sitting down | 1.2 to 2 s | 36 to 60 | [M] | |
| From lying to standing, over 65 | 6.4 s (4.3 to 12.5); another study 4.1 s | 190; 123 | FACT [O] | https://pmc.ncbi.nlm.nih.gov/articles/PMC9958992/ |
| Kneeling down on both knees | 1.5 to 2.5 s | 45 to 75 | [M]; no study found | |
| Getting up from the knees | 1.5 to 3 s; old: 3 to 5 | 45 to 90 | [M] | |
| Dip before a jump | 0.50 s down, then 0.25 s push | 15 + 8 | FACT [O], athletes | https://pmc.ncbi.nlm.nih.gov/articles/PMC10755471/ |
| Overarm throw, wind-up to release | 0.5 to 1 s; arm forward 0.1 to 0.15 s | 15 to 30; 3 to 5 | [M] | |

**What this means.** A calm walk is 15 frames a step and 17 units a frame. A wise old man: 18 to 20 frames a step. A fall is 21 to 36 frames, never 8. A dip before effort is twice as long as the effort.

## B9. The animator's side

**What Lasseter 1987 says** (CRAFT [O], text read at https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf ; he credits Whitaker and Halas for weight, Thomas and Johnston for the head turn)

- **Weight is timing.** The same ball is a cannonball or a balloon by its spacing alone. Heavy: slow to start, keeps its speed, slow to stop. Light: a flick starts it, air stops it.
- **Head turn, number of in-betweens** (24 fps): 0 hit by a tremendous force; 1 hit by a brick; 2 nervous tic; 3 dodging; 4 a crisp order; 5 friendlier; 6 sees something he likes; 7 tries to see better; 8 searches a shelf; 9 considers; 10 stretches a sore muscle.
- **Anticipation** grows with the speed of the action. A fast action needs a big, long one; in a slow action it can be tiny. His example: a 3 to 4 frame zip off after a long wind-up. A very heavy lift gets an exaggerated dip.
- **Follow through:** things rarely stop dead; they are carried past the end point. The lead moves first (hips, then leg, then foot; wrist before fingers; eyes before head).
- **Overlap:** never bring one action to a full stop before the next begins.
- **Slow in, slow out:** drawings bunch near the poses, few in the middle.
- **Arcs:** straight in-betweens "kill the essence" of an action.
- **Fast motion:** if the thing no longer overlaps itself from frame to frame it strobes: use motion blur, or stretch it along the path.

**Frame numbers**

| What | 24 fps | 30 fps | Kind, check | Source |
|---|---|---|---|---|
| Natural walk, a step | 12 | 15 | CRAFT [O] after Williams | https://animation.monmouth.edu/instruct/?p=351 |
| Strolling, a step | 16 | 20 | CRAFT [O] | same |
| Old or tired, a step | 20 | 25 | CRAFT [O] | same |
| Slow; very slow | 24; 32 | 30; 40 | CRAFT [O] | same |
| Slow run, a step | 8 (half of its 16-frame cycle; the page prints 6) | 10 | CRAFT [O], page not consistent | same |
| Very fast run, a step | 4 | 5 | CRAFT [O] | same |
| Ones or twos | twos for normal action, ones for very fast action, camera moves and slides | | CRAFT [S] | Williams, quoted at https://publish.obsidian.md/mister-chad/ |
| Freeze on a blow in fighting games (60 fps) | light 9, medium 11, hard 13 frames | 4 to 7 | CRAFT [O] | https://sonichurricane.com/?p=1043 |
| Small gesture: anticipation | 3 to 6 | 4 to 8 | CRAFT [M] | |
| Throw, strike, jump: anticipation | 8 to 16 | 10 to 20 | CRAFT [M]; the real jump dip is 15 [O] | |
| Smear or stretched drawing | 1 to 2 | 1 to 2 | CRAFT [M] | |
| Hit: contact | 1 (often skipped, so the blow lands harder) | 1 | CRAFT [M] | |
| Recoil after a hit | 3 to 6, then settle 8 to 12 | 4 to 8, 10 to 15 | CRAFT [M] | |
| Overshoot and settle after a stop | 4 to 8 | 5 to 10 | CRAFT [M] | |
| Moving hold | drift of 1 to 3 % for as long as the pose lasts | | CRAFT [M] | |
| Camera shake on a heavy landing | 6 to 10, each swing smaller, first one downward | 8 to 12 | CRAFT [M] | |

**Squash and stretch does not suit:** stone, wood, metal, pottery, and calm true-to-life people. There, show the give in the **body** instead: knees bend, shoulders drop, cloth and hair follow, dust jumps. Lasseter's own case: a rigid lamp "squashes" by bending at its joints [O].

**Why a dead stop looks wrong:** real mass needs time and distance to lose speed (B4). A body that goes from full speed to nothing in one frame says "no weight" or "hit a wall".

| | Light thing (cup, bread) | Heavy thing (stone jar, beam) |
|---|---|---|
| Before it moves | 0 to 2 frames | 10 to 20 frames of strain, the body moves first |
| Up to speed | 3 to 5 | 15 to 30 |
| Hand path | free arc | near the body, low, straight |
| Stop | 3 to 5, small overshoot | 10 to 20, no bounce, body sinks |

(CRAFT [M], for 30 fps, in line with Lasseter's rule.)

## B10. Fire and smoke

| What | Number | Kind, check | Source |
|---|---|---|---|
| Beat of a fire D metres wide | f = 1.5 / sqrt(D) (constant 1.5; others 1.6 and 1.68) | FACT [O]; other constants [S] | https://arxiv.org/pdf/1803.10400 |
| One candle in still air | **does not flicker** | FACT [O] | https://pmc.ncbi.nlm.nih.gov/articles/PMC6344522/ |
| Two candles together | tiny, irregular | FACT [O] | same |
| Three or more candles close together | beat at 10 to 12 a second, slower with more | FACT [O] | same |
| Hot gas in the flame | u = 6.8 sqrt(z) m/s (z = metres above the fuel) | FACT [O] | McCaffrey 1979, NBSIR 79-1910, https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nbsir79-1910.pdf |
| At the flame tips | u = 1.9 Q^0.2 m/s (Q in kW) | FACT [O] | same |
| Smoke above | u = 1.1 (z / Q^0.4)^(-1/3) Q^0.2 m/s | FACT [O] | same |
| Flame tips reach | z = 0.08 to 0.20 x Q^0.4 m | FACT [O] | same |

**The beat by size** [C]

| Fire | D | beats a second | frames a beat |
|---|---|---|---|
| Thick torch head | 0.05 m | 6.7 | 4.5 |
| Large torch, brazier core | 0.1 m | 4.7 | 6 |
| Brazier | 0.3 m | 2.7 | 11 |
| Campfire | 0.5 m | 2.1 | 14 |
| Bonfire, furnace mouth | 1 to 2 m | 1.5 to 1.1 | 20 to 28 |

So 10 to 12 a second belongs to a flame about 2 cm wide, **not** to a campfire.

**Speeds** [C] from McCaffrey (measured for 14 to 58 kW, so the lamp line is a stretch):

| Fire | gas at the tips | smoke at 1 m | smoke at 2 m |
|---|---|---|---|
| Oil lamp, about 0.05 to 0.1 kW | 1.0 to 1.2 m/s | 0.4 to 0.5 m/s (6 units a frame) | 0.3 to 0.4 |
| 1 kW torch | 1.9 m/s | 1.1 m/s | 0.9 |
| 20 kW campfire | 3.5 m/s (46 units a frame) | 3.0 m/s | 2.4 |

| More | Number | Kind |
|---|---|---|
| Oil-lamp or candle flame | 2 to 4 cm tall (8 to 16 units), 1 cm wide; teardrop, dark near the wick | [M] |
| Lean in wind | about atan(wind / gas speed): a lamp leans 45 degrees in a 1 m/s draught; a campfire at 3.5 m/s wind | [C] |
| Someone walks past a lamp (1.3 m/s) | the flame bends **away, then after** them: 5 to 10 frames over, 10 to 20 back, with a few quick shivers | [C] + [M] |
| Smoke from a wick | a smooth thread for 5 to 20 cm, then curls | [M] |
| Smoke farther from the fire | drifts with the wind at 0.3 to 1.5 m/s | FACT [S] Beaufort 1 |
| Sparks | leave at the gas speed (1 to 4 m/s), wander, dim, live 0.3 to 2 s; the bigger ones rise, curve over and fall | [M] |

**What this means at 30 fps.** Do not flicker every flame. A lamp: still, with a slow breath and one shiver when the air moves. A torch: a new tongue every 4 to 6 frames. A campfire: a tongue breaks off every 12 to 16 frames and climbs 40 to 50 units a frame. Light on faces follows the same beat, softer: a fast flicker of the whole frame looks like a fault.

---

# TWENTY NUMBERS FOR THE WALL

**Mouths**
1. Whole mouth track **1 frame early**; stressed vowels 2. Never late. (animators 40 to 80 ms; viewers notice a late mouth at 45 ms, an early one at 125 ms)
2. No shape under **2 frames**; aim for 3.
3. M B P: fully shut **2 to 3 frames**, and shut **before** the burst; open on it.
4. Open in **1 frame**, close over **2 to 3**.
5. W, OO, OH, SH, CH: lips start **3 to 5 frames** early.
6. First word after a pause: the mouth moves **4 to 8 frames** before the sound.
7. **8 or 9 shapes** are enough. T D N K G L take the vowel's lips.
8. One syllable of a calm narrator = **8 to 9 frames**.
9. Two-part vowels (I, OW, AY): **60 % first shape, 40 % second**.
10. Pause under 4 frames: hold. 4 to 10: relax. Over 10: rest mouth.
11. Raised voice (+10 dB) = mouth **x 1.3**. Unstressed words = a third to a half. The lower lip and jaw move, the upper lip hardly.

**Physics**
12. Falling: **4.36 units per frame squared**. Table height 12 frames, 1 m 13.5, a man's height 18.
13. Steps of a fall go **1 : 3 : 5 : 7**.
14. Arc height of a 45-degree throw = **a quarter of the distance**.
15. Bounce comes back to **e squared**: stone or wood about a third at most. One or two bounces.
16. Rolling: **degrees = 57.3 x distance / radius**. Never slide a wheel.
17. Pendulum: 25 cm = 1 s, **1 m = 2 s**, 2 m = 2.8 s, whatever the push.
18. Walk: **15 frames a step, 262 units a step, 17 units a frame**.
19. Fall of a person: **21 to 36 frames**. Fright: eyes 1, head 2 to 4, arms 4 to 6, legs 4 to 12.
20. Fire beats **1.5 / sqrt(width in m)** times a second. A single lamp in still air does not flicker.

---

# WHAT I COULD NOT FIND OR COULD NOT OPEN

**Refused or failed to open**
- Cohen and Massaro 1993 (the original): blocked. The formula is from memory, partly backed by a later paper. **No time constants found.**
- Toon Boom Harmony docs (404), Toon Boom Learn (403): the chart comes from search extracts.
- Adobe Character Animator help page (403); the Adobe tutorial opened but does not list sounds for each shape.
- AWN "Inspired 3D" lip-sync chapter, Animation Mentor pages, O'Reilly book chapters (403).
- ATSC IS-191 itself: only a trade article.
- PubMed pages (cookie wall); several military load-carriage PDFs (403).
- pocketsphinx `pyproject.toml` and `cython/CMakeLists.txt` (503), so "the model is in the wheel" rests on size, repository and docs, not on a file list. **List the wheel's files before relying on it.** The same goes for `cmudict`.

**Books not opened, so no page or wording is claimed:** Williams (The Animator's Survival Kit), Thomas and Johnston (The Illusion of Life), Halas and Whitaker (Timing for Animation), Goldberg, White, Preston Blair. A full copy of Williams turned up on a file-sharing page; it was left alone. Who first stated "two frames ahead" is **not confirmed**.

**Looked for, not found**
- Aardman's mouth set. The official MPEG-4 table (list from memory).
- Accuracy figures for Rhubarb, Gentle, PocketSphinx, aeneas. An exact "% within 20 ms" for MFA (papers now use 10 / 25 / 50 ms).
- A table of sound lengths for **read** speech, sound by sound (the full table is free talk; read speech only for vowels and final stops).
- Percentages for lip spread in loud or noisy speech. A pixel size under which to simplify mouths.
- Jaw opening in mm by stress level in English.
- Damping (number of swings) of hair, cloth, rope or chain. Frame delays for cloth by weight from any opened source.
- Speed of an ordinary person's stone throw; a first-hand sling speed (only distances were opened).
- Bounce values for stone on stone in the hand-size range, coins, fruit, pottery.
- Friction for metal on stone and sandals on dust.
- Trunk lean in degrees at 10 / 20 / 40 % load from one study (balance calculation given instead).
- Lean angle against push force (calculation given). Times for kneeling down, getting up from the knees, sitting down.
- Centre of mass at 55 to 57 % of height: textbook value, no opened page confirmed it.
- Weight and thickness of the disc tomb stones, and how many men moved them (calculated from an assumed thickness).
- Candle flame height, spark lifetime.

**Sources that disagree** (both given above): how far the mouth leads the sound (2009 against 2014); ATSC against EBU against ITU limits; MFA accuracy by its authors and by others; the flame constant (1.5, 1.6, 1.68); step length under load.

**Pages with text aimed at software agents:** the Meta viseme page contains instructions to install a developer tool. Ignored, nothing installed.
