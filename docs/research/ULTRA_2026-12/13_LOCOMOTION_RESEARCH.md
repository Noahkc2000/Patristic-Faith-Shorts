# 13 — Locomotion research: real numbers for walking, stairs, sitting, kneeling

Research only (no code). Written 2026-12-19 for the 2D rig (walk, stairs, sit, kneel).

**How to read the marks**
- **[A]** = measured value from a paper or page I opened this session, or saw quoted from it in a search result.
- **[B]** = textbook or secondary summary, or a value I know from the named source but could NOT re-open this session. Check before hard-coding.
- **[C]** = my own estimate, or my arithmetic from [A] numbers. Treat as a starting point.
- "Not found" = I looked and found no solid number. I did not invent one.
- Cadence is in **steps/min** (one step = one footfall). A stride = 2 steps. At 30 fps: frames per step = 1800 / cadence.

## 1. Adult walking by speed
| What | Slow | Preferred | Fast | Mark / who |
|---|---|---|---|---|
| Cadence (steps/min) | ~96 | ~112 | ~126 | [A] healthy adults, J NeuroEng Rehab 2009 |
| Step length (m) | ~0.59 | ~0.71 | ~0.84 | [A] same study |
| Speed (m/s) = cadence x step | 0.94 | 1.33 | 1.76 | [C] computed from the two rows above |
| Stance % of stride | 65-70 | 60-62 | 56-58 | [B] Perry / Whittle |
| Double support % (both periods) | 30-40 | 20-24 | 12-16 | [A] 21.2-23.8 % at self-selected speed (Front Neurol 2021); rest [B] |
| Frames per step at 30 fps | 19 | 16 | 14 | [C] |

| Other numbers | Value | Mark |
|---|---|---|
| Comfortable speed by age, men | 1.36 (20s), 1.43 (30-59), 1.34 (60s), 1.26 (70s), 0.97 (80+) m/s | [A] Bohannon & Andrews 2011 meta-analysis |
| Comfortable speed by age, women | 1.34, 1.34, 1.39, 1.31, 1.24, 1.13, 0.94 m/s (20s ... 80+) | [A] same |
| Maximum walking speed | 1.75 (women 70s) to 2.53 m/s (men 20s) | [A] Bohannon 1997 |
| Perry "normal" adult | 1.37 m/s, 113 steps/min, stride 1.41 m (men 1.46, women 1.28) | [B] Perry, Gait Analysis |
| Step length / leg length | 0.79 (men), 0.83 (women) at ~1.2 m/s | [A] Froehle 2013 |
| Step length / body height | ~0.41-0.45 at preferred speed | [B] pedometer rule |
| Vertical bob of the body | ~4-5 cm, lowest in double support, highest at mid-stance | [B] Perry / Whittle |
| Arm swing at the shoulder | ~25-35 deg total (more forward than back); grows with speed | [B] Murray 1967 |
| Walk-to-run switch | ~2.0 m/s (7.2 km/h); Froude number v^2/(g x leg) ~0.5 | [A] Kram 1997 via Wikipedia |

**For an animator**
- Speed changes come from BOTH longer steps and faster steps. From slow to fast: step +42 %, cadence +31 %.
- At a slow walk both feet are on the ground about a third of the time; at a fast walk only about 1/8. Running begins when double support reaches zero.
- A real preferred walk is 15-17 frames per step at 30 fps. Twelve frames per step (150 steps/min) is a hurried walk.
- Scale by leg length: short people and children switch to a run at a lower speed.
- Sources: [Lower trunk motion and speed-dependence during walking, Table 1](https://jneuroengrehab.biomedcentral.com/articles/10.1186/1743-0003-6-9/tables/1) · [Walking speed age- and sex-specific normative values (Bohannon & Andrews 2011)](https://www.physicaltherapy.utoronto.ca/sites/default/files/assets/files/11walking-speed-age-and-sex-specific-normative-values-final.pdf) · [Bohannon 1997](https://doi.org/10.1093/ageing/26.1.15) · [Front Neurol 2021 Table 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC8217618/table/T3) · [Preferred walking speed](https://en.wikipedia.org/wiki/Preferred_walking_speed) · [Transition from walking to running](https://en.wikipedia.org/wiki/Transition_from_walking_to_running) · [Froehle 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3580126/)

## 2. Age: children and older adults
| Children | Speed m/s | Cadence | Step length m | Mark |
|---|---|---|---|---|
| ~1 y (new walker) | ~0.64 | ~176 | ~0.22 | [B] Sutherland 1988 table, recalled, not re-opened |
| ~2 y | ~0.72 | ~156 | ~0.28 | [B] same |
| ~3 y | ~0.86 | ~154 | ~0.33 | [B] same |
| ~4 y | ~1.0 | ~152 | ~0.39 | [B] same (less sure) |
| 6 y | 1.26 | 145 | 0.53 | [A] Smith 2016 (small sample, n=3) |
| 7 y | 1.14 | 140 | 0.49 | [A] same |
| 8 y | 1.16 | 133 | 0.53 | [A] same |
| 9-10 y | 1.32-1.34 | 130 | 0.62 | [A] same |
| 10-12 y | 1.24-1.27 | not given | step/leg 0.85-0.87 | [A] Froehle 2013 |

| Child development facts | Value | Mark |
|---|---|---|
| Single-leg stance | 32 % of cycle at 1 y, 38 % (adult value) at 4 y | [A] Sutherland via Thompson |
| Arms swing in opposition | 65 % of children at 1.5 y, 92 % at 2 y, 98 % at 3.5 y; "high guard" arms at 1 y | [A] same |
| Heel strike | absent at 1 y (flat foot), present by 1.5-2 y | [A] same |
| "Mature" pattern | looks adult by 3-4 y; speed adult-like by ~8 y; step length / leg keeps changing to 12.5 y (girls), 16 y (boys) | [A] Thompson; Froehle 2013 |

| Older adults (Hollman 2011, n=294) | 70-74 | 75-79 | 80-84 | 85+ | Mark |
|---|---|---|---|---|---|
| Men speed m/s | 1.17 | 1.22 | 1.12 | 1.01 | [A] |
| Men cadence / step length m | 102 / 0.69 | 106 / 0.68 | 103 / 0.65 | 102 / 0.59 | [A] |
| Women speed m/s | 1.16 | 1.12 | 1.01 | 0.98 | [A] |
| Women cadence / step length m | 113 / 0.61 | 114 / 0.59 | 110 / 0.55 | 108 / 0.54 | [A] |
| Double support % (men / women) | 26.3 / 27.1 | 26.5 / 28.4 | 27.4 / 29.0 | 30.3 / 28.7 | [A] |
| Step width cm (men / women) | 9.7 / 7.0 | 8.9 / 7.7 | 11.2 / 7.9 | 9.9 / 9.1 | [A] |

| Other | Value | Mark |
|---|---|---|
| Arm swing and trunk in old age | smaller arm swing, stooped upper back; no solid angle found. Working guess: arm swing -30 %, trunk +2-6 deg forward | [C] |
| Cane | held in the hand OPPOSITE the weak leg; cane and weak leg move forward together, then the strong leg | [A] AAFP 2003 |
| Cane and speed | a cane lowers speed in young and old; size of drop not retrieved | [A] Omana 2021 (direction only) |
| Walking staff, healthy walker | one staff plant per stride (every 2nd step), with the opposite foot | [C] trekking-pole practice |

**For an animator**
- A small child is not a slow adult: steps are short and FAST (150+ per minute). A 4-year-old takes about 3 steps for every 2 of the adult.
- Old age shortens the step much more than it slows the rhythm. Cadence stays ~100-110; step length falls from 0.7 to 0.55 m; both feet stay down longer.
- A toddler under 18 months walks flat-footed, wide, arms up and out. Opposite arm swing only by age 2.
- Cane = three beats merged into two: (cane + weak leg), then (strong leg).
- Sources: [Smith 2016, children 6-10](https://pmc.ncbi.nlm.nih.gov/articles/PMC5135775/) · [Froehle 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3580126/) · [Thompson, mature gait (Sutherland 1988)](https://ouhsc.edu/bserdac/dthompso/web/gait/matgait/matgait.htm) · [Hollman 2011, older adults](https://pmc.ncbi.nlm.nih.gov/articles/PMC3104090/) · [AAFP 2003, ambulatory devices](https://www.aafp.org/pubs/afp/issues/2003/0415/p1717.html) · [Omana 2021, cane in young vs old](https://eprints.whiterose.ac.uk/170265/)

## 3. Emotion and gait
| Finding | Value | Mark |
|---|---|---|
| Sad vs neutral vs excited (real induced mood, not acting) | 1.13 / ~1.21 / 1.28 m/s (-7 % / 0 / +6 %); sad = shorter step, longer stance | [A] PLOS ONE 2023 |
| Depressed patients vs healthy | about -0.23 m/s | [A] Lemke, cited in PLOS ONE 2023 |
| Acted emotions (25 people) | happy and angry = bigger, faster; sad and fearful = smaller, slower | [A] Roether 2009 |
| Speed alone | a neutral walk sped up or slowed down is often read as the matching emotion, but posture cues are NOT explained by speed | [A] Roether 2009 |
| Sad / depressed walk | less speed, less arm swing, less up-down head movement, MORE side sway of the upper body, slumped posture | [A] Michalak 2009 |
| Sad posture | neck and upper-back flexion, independent of speed | [A] Gross group |
| Joy posture | trunk extension, shoulders down, independent of speed | [A] Gross group |
| Fastest / slowest | joy and anger fastest, sadness slowest | [A] Gross 2012 |
| Stride | anger and pride = longer stride; sad = short slow strides, very little arm swing; fear = fast SHORT strides | [A] Montepare / Halovic & Kroos quoted |
| Heavy-footedness | marks anger | [B] Montepare 1987 |
| Head inclination critical for sadness; limb flexion (elbows, knees) critical for anger and fear | | [B] Roether 2009 abstract, recalled |
| Exact per-emotion angles and speeds in Roether, Gross, Montepare | **not found** (papers blocked) | - |

| Working ranges for the rig | Speed | Step | Arms | Posture | Mark |
|---|---|---|---|---|---|
| Neutral / content | 0 | 0 | 25-35 deg | upright | - |
| Joy | +10-20 % | longer | bigger swing, bouncier | chest lifted 2-5 deg, head up | [C] |
| Pride | 0 to +10 % | longer | medium | chest out, head up, slow smooth | [C] |
| Anger | +15-25 % | longer, heavy | stiff strong swing, elbows more bent | lean forward ~5 deg, head down-forward | [C] |
| Sadness | -10-25 % | shorter | swing halved or less | head down 10-20 deg, trunk slumped 5-10 deg, more side sway, little bob | [C] |
| Fear | -10-20 % (or short quick steps) | shorter | arms held in, elbows bent | shoulders raised, body drawn back | [C] |

**For an animator**
- With the face hidden, people read emotion mostly from SPEED, then HEAD/TRUNK posture, then ARM swing size. Legs matter least.
- Real mood changes are small (about +/-7 %). Acted, readable emotion is exaggerated. A cartoon needs the acted size.
- Sad is the easiest to read (slow, head down, arms still). Anger and joy share speed; separate them by weight (heavy, stiff vs light, bouncy) and head angle.
- Holy figures: keep posture upright and change speed and arm swing only (reverence guard).
- Sources: [Roether et al. 2009, J Vision](https://jov.arvojournals.org/article.aspx?articleid=2204009) · [Emotional states affect steady state walking, PLOS ONE 2023](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0284308) · [Michalak 2009](https://scispace.com/pdf/embodiment-of-sadness-and-depression-gait-patterns-11q6y2qsvq.pdf) · [Gross, Crane, Fredrickson 2012](https://www.sciencedirect.com/science/article/abs/pii/S0167945711000741) · [Halovic & Kroos, Not all is noticed](https://www.sciencedirect.com/science/article/abs/pii/S0167945717304840) · [Barliya 2012](https://www.compsens.uni-tuebingen.de/compsens//files/publications/Barliya2012.pdf)

## 4. Running and jogging
| What | Value | Mark / who |
|---|---|---|
| Preferred running speed | men 10.5 km/h (2.9 m/s), women 9.0 km/h (2.5 m/s) | [A] Malisoux 2023, 860 recreational runners |
| Cadence | 164 +/- 10 steps/min (both sexes) | [A] same |
| Step length | 1.07 m (men), 0.91 m (women) | [A] same |
| Ground contact time | 283 ms (men), 299 ms (women); general range 150-350 ms | [A] same; TrainingPeaks |
| Duty factor (contact / stride) | 39 % (men), 41 % (women); always < 50 % in a run | [A] same |
| Time in the air per step | ~80 ms (step 366 ms minus contact 283 ms) | [C] computed |
| Vertical bounce | 8.0 cm (men), 7.3 cm (women); watches report 8-14 cm | [A] |
| Trunk forward lean | ~5-10 deg | [B] |
| Elbow | held ~90 deg (roughly 70-110 through the swing) | [B] coaching texts |
| Sprint | 9-10+ m/s, 250-290 steps/min, duty factor ~20-25 % | [B] |

**For an animator**
- A jog is about 11 frames per step at 30 fps, with only 2-3 frames in the air. Flight is short; do not float.
- The body bobs about twice as much as in a walk (8 cm vs 4-5 cm) and is LOWEST at mid-stance (opposite to walking).
- To show more speed, lengthen the step first; add cadence only for a sprint.
- Sources: [Malisoux 2023, reference values](https://pmc.ncbi.nlm.nih.gov/articles/PMC10588426/) · [TrainingPeaks running metrics](https://www.trainingpeaks.com/blog/wko4-new-metrics-for-running-with-power/) · [IMU contact/flight time](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8838733/)

## 5. Starting and stopping
| What | Value | Mark / who |
|---|---|---|
| Reaction time to a "go" cue | 0.40-0.48 s | [A] 39 young adults, PMC6266493 |
| Preparation before the foot lifts (APA) | 360-380 ms | [A] same |
| Direction of the weight shift | pressure under the feet moves BACK (~6 cm) and TOWARD the foot that will step, then across to the standing foot; the body itself tips forward and toward the standing foot | [A] same + PMC5366317 |
| First step length | 0.59 m (about 80-85 % of a steady step) | [A] length; ratio [C] |
| Speed at the end of the first step | 1.05-1.09 m/s, reached ~1.1 s after movement starts | [A] |
| Steady speed reached | by step 2-3 (about 2-2.5 m); one classic paper says end of step 1 | [B] Breniere & Do; Miller & Verstraete; not re-opened |
| Planned stop | braking starts 2 steps before; last step is short; feet come together | [A] step pattern (Kwon 2023 and others) |
| Sudden stop | needs a bigger braking push; 1 step if the cue comes early in stance, otherwise 2 | [A] braking; step count [B] Sparrow & Tirosh 2005 |
| Deceleration, planned stop from 1.4 m/s | ~0.8 m/s^2 over ~1.2 m, ~1.0-1.5 s | [C] computed |

**For an animator**
- Before the first step the body does a small hidden move for about 1/3 s (10-12 frames): weight rocks slightly back and toward the stepping foot, then swings onto the standing leg. Then the foot lifts.
- The first step is short; speed is nearly full after one step and fully steady after two or three.
- A stop takes two steps: one braking step (body upright or slightly back, knee bends), then a short closing step. Never stop on a full-length step.
- Sources: [Emotional image exposure and gait initiation (APA values)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6266493/) · [Mediolateral stability during gait initiation](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5366317/) · [Planned vs unplanned gait termination, Kwon 2023](https://www.mdpi.com/2076-3417/13/12/7323/html) · [Gait termination review, Sparrow & Tirosh](https://www.pubmed.gov/16274920/)

## 6. Turning
| What | Value | Mark / who |
|---|---|---|
| Two ways to turn while walking | STEP turn: turn away from the planted foot (wide, stable). SPIN turn: pivot on the ball of the inside foot (narrow, less stable) | [A] Hase & Stein 1999 |
| Time for the turn plan to form | 500-600 ms after the cue | [A] same |
| Order of body parts | eyes -> head -> trunk -> pelvis -> feet | [A] several |
| Eyes and head lead | eyes ~0.4 s and head ~0.05 s before the first turning footfall (one study); young adults can look up to 1.0 s early | [A] quoted; group not confirmed |
| Turn 180 deg on the spot, young | head starts 0.52-0.54 s after cue, chest 0.55-0.58, pelvis 0.57-0.65, first foot 0.69-0.91, second foot 0.89-1.25 s | [A] Khobkhun 2021 |
| Steps for 180 deg on the spot | young 3.0 (fast) to 4.3 (slow); older 3.4 to 4.8 | [A] same |
| Time for the stepping, 180 deg | young 1.7-3.1 s; older 2.2-3.2 s | [A] same |
| Head turn speed / head ahead of chest | 137-272 deg/s; head leads chest by 17-22 deg (young), 9-19 deg (old) | [A] same |
| Walking round a tight curve (1 m radius) | 0.96 m/s vs 1.61 m/s straight (-40 %) | [A] Orendurff 2006 |
| Lean into a curve | angle = atan(v^2 / (g x radius)); 1.0 m/s on a 1 m radius = ~6 deg | [B] physics, [C] example |
| Speed drop for a 45 / 90 / 180 deg turn in a walk | **not found**; guess -5-10 % / -20-30 % / near stop | [C] |
| Steps for a walking turn | 90 deg: 1-2 steps; 180 deg: 3-5 steps | [B]/[C] |

**For an animator**
- Lead with the eyes, then the head, then chest, then hips, then feet. On the spot the gaps are small (30-100 ms each, 1-3 frames), then the first foot follows ~0.2-0.3 s after the head.
- The head stays 15-20 degrees ahead of the chest through the turn. Old people turn "in one block" (head barely leads) and take more, smaller steps.
- A walker slows for a sharp turn and leans in a few degrees. A 180 is three or four small steps, not a spin.
- Sources: [Hase & Stein 1999](https://journals.physiology.org/doi/full/10.1152/jn.1999.81.6.2914) · [Khobkhun 2021, turn speed and coordination](https://pmc.ncbi.nlm.nih.gov/articles/PMC8074235/) · [Khobkhun 2022, standing turns](https://doi.org/10.3390/app12115474) · [Orendurff 2006, circular path](https://pubmed.ncbi.nlm.nih.gov/16311202/) · [Glaister 2007, turning in daily living](https://www.researchgate.net/publication/7053179_Video_task_analysis_of_turning_during_activities_of_daily_living) · [Gaze and posture in preplanned turns](https://pubmed.ncbi.nlm.nih.gov/17172555/)

## 7. Backward walking
| What | Value | Mark |
|---|---|---|
| General pattern | like forward walking played in reverse; lower speed, shorter step, longer stance; hip and knee move through a smaller range | [A] reviews, 2023 study of 24 young adults |
| Young adults, preferred | roughly 70-75 % of forward speed (~1.0-1.1 vs ~1.4 m/s) | [B] Laufer 2005, recalled, not opened |
| Older adults | roughly 55-60 % of forward speed (~0.7 vs ~1.2 m/s); stride cut much more than in the young | [B] same; direction is [A] |
| How old people speed up backward | only by more steps; they cannot lengthen the stride | [A] quoted |
| Foot contact | toes first, then the heel comes down | [B] |
| Arms, trunk, head | **not found**; guess: small arm swing, trunk upright, head turns to look over one shoulder every few steps | [C] |

**For an animator**
- Shorten the step by a quarter or more and land toe-then-heel. Keep the rhythm almost normal.
- An old person walking backward shuffles: tiny steps, feet wide.
- Nobody walks backward far without looking: add a glance over the shoulder.
- Sources: [Laufer 2005](https://doi.org/10.1093/gerona/60.5.627) · [Backward walking speed reserve in older adults](https://pmc.ncbi.nlm.nih.gov/articles/PMC8614591/) · [Age-related control of forward and backward walking](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0246372)

## 8. Stairs
| What | Value | Mark |
|---|---|---|
| Modern public stair | riser max 178 mm (7 in), tread min 279 mm (11 in) | [B] US IBC |
| Modern house stair | riser max 197 mm, tread min 254 mm | [B] US IRC |
| Comfort rule (Blondel) | 2 x riser + tread = 63-65 cm | [A] formula form; numbers [B] |
| Jerusalem, southern Temple steps (Herodian) | risers 7-10 in (18-25 cm); treads ALTERNATE ~12 in and ~35 in (30 and 90 cm) | [A] Biblical Archaeology Review, Wikipedia |
| Temple court steps (Mishnah Middot 2:3) | half a cubit high (~22-26 cm) | [A] quote; cm [C] |
| Vitruvius, temple steps | riser 9-10 Roman inches (22-25 cm), tread 1.5-2 Roman feet (44-59 cm) | [B] recalled, not re-opened |
| Speed up / down, 152 mm x 305 mm stair (27 deg) | 0.57 / 0.77 m/s along the ground | [A] Fruin 1971 |
| Speed up / down, 178 x 286 mm (32 deg) | 0.51 / 0.67 m/s | [A] Fruin |
| Cadence from those speeds | up ~107-112, down ~141-151 steps/min (free, fit adults) | [C] computed |
| Unhurried / sedentary adults | ~90 up, ~75 down; exercise studies use 60-110 | [A] |
| Peak knee bend | up 83-102 deg (one study 94), down 89-105 deg (91); level walking ~60 | [A] review table |
| Peak hip bend | up ~65-70 deg, level walking ~50; up is ~28 deg more than down | [A] |
| Ankle | bends more going DOWN | [A] Protopapadaki 2007 |
| Trunk | moves through ~15 deg going up, ~11 deg going down (one subject); forward lean going up ~5-15 deg | [A] range; lean [C] |
| Foot | up: ball or whole foot on the tread; down: TOES first, then heel lowers as the knee yields | [B] |
| Older people | slower, hand on rail or wall, often "step-to" (both feet on each step: strong leg first going up, weak leg first going down) | [B] clinical teaching |

**For an animator**
- Going up, the body leans forward and the knee comes up to about a right angle. Going down, the body stays upright and the foot reaches toe-first.
- Down is faster than up (about 10-35 % faster).
- Ancient stone steps were taller and deeper than ours. On the Jerusalem pilgrim steps the alternating deep treads force an uneven rhythm: step, step-step, step. Use it.
- Old or burdened people put both feet on every step and keep a hand on the wall.
- Sources: [Fruin values in a 2023 stair study](https://arxiv.org/html/2307.15609v2) · [Stair knee kinematics review table](https://pmc.ncbi.nlm.nih.gov/articles/PMC7160724/table/tab7) · [Riener 2002](https://www.researchgate.net/publication/11548987_Stair_ascent_and_descent_at_different_inclinations) · [Stair-climbing scoping review](https://pmc.ncbi.nlm.nih.gov/articles/PMC10656261/) · [U Michigan stair study](https://public.websites.umich.edu/~mvs330/w98/Stairs/results2.html) · [Stairs](https://en.wikipedia.org/wiki/Stairs) · [Southern Wall](https://en.wikipedia.org/wiki/Southern_wall) · [Ritmeyer, Reconstructing Herod's Temple Mount](https://cojs.org/kathleen-ritmeyer-and-leen-ritmeyer-reconstructing-herods-temple-mount-in-jerusalem-biblical-archaeology-review-15-6-1989/)

## 9. Slopes
| Slope | Uphill speed | Downhill speed | Mark |
|---|---|---|---|
| Flat | 5.0 km/h (1.40 m/s) | - | [A] Tobler |
| 5 deg | 3.7 km/h (1.03 m/s) | 5.3 km/h (1.46 m/s) | [C] from Tobler's formula |
| 10 deg | 2.7 km/h (0.75 m/s) | 3.9 km/h (1.07 m/s) | [C] same |
| 15 deg | 2.0 km/h (0.55 m/s) | 2.8 km/h (0.78 m/s) | [C] same |
| 20 deg | 1.4 km/h (0.39 m/s) | 2.0 km/h (0.56 m/s) | [C] same |

| Rule or finding | Value | Mark |
|---|---|---|
| Tobler's hiking function | speed = 6 x exp(-3.5 x abs(slope + 0.05)) km/h; fastest (6 km/h) on a gentle 5 % downhill | [A] |
| Naismith's rule | 5 km/h, plus 1 hour per 600 m climbed (10 min per 100 m); 1 m up costs like ~8 m along | [A] |
| Langmuir | gentle descent (5-12 deg): 10 min faster per 300 m; steep descent (> 12 deg): 10 min slower per 300 m | [A] |
| Rough ground (Aitken) | 4 km/h instead of 5 | [A] |
| Uphill, 3-12 deg | cadence falls most | [A] Kawamura 1991, 17 men |
| Downhill, 3-12 deg | step length shortens most; cadence up, steps wider | [A] Kawamura; McIntosh 2006 |
| Trunk | tilts forward more as the up-slope grows; tilts back going down | [A] Leroux 2002 (direction only) |
| Trunk lean and knee bend at contact in degrees | **not found**. Guess: lean = 0.5-1 x slope angle uphill; knee lands bent 20-40 deg at 10-15 deg uphill (about 5 on the flat); downhill knee yields to 30-40 deg after landing | [C] |

**For an animator**
- Uphill: slower rhythm, lean into the hill from the ankles, land on a bent knee, push long.
- Downhill: short quick steps, body upright or slightly back, knees soft, feet a bit wider.
- A gentle downhill is the fastest ground; a steep one is slower than the flat.
- Sources: [Naismith's rule](https://en.wikipedia.org/wiki/Naismith%27s_rule) · [Tobler's hiking function](https://en.wikipedia.org/wiki/Tobler%27s_hiking_function) · [Kawamura 1991](https://pubmed.ncbi.nlm.nih.gov/1891977/) · [McIntosh 2006, gait on an inclined walkway](https://www.sciencedirect.com/science/article/abs/pii/S0021929005003659) · [Load and inclination, spatiotemporal parameters](https://pmc.ncbi.nlm.nih.gov/articles/PMC5260636/)

## 10. Rough ground and sand
| What | Value | Mark |
|---|---|---|
| Uneven ground (bumps of only 2.5 cm) | energy cost +28 %; step LENGTH varies +22 %, step WIDTH varies +36 %; average width barely changes | [A] Voloshina 2013 |
| Gaze on the ground | 58 % of the time on flat ground, 94 % on medium, 96 % on rough | [A] Matthis 2018 |
| How far ahead | 2-4 steps; mostly 2 steps ahead, plus 3 steps on the roughest ground | [A] same |
| Look-ahead time | kept constant across terrains, about 1-2 s (steps ~0.5 s each) | [A] constant; seconds [C] |
| Steps on rough ground | shorter, slower, more variable | [A] same (no numbers) |
| Sand, walking | 2.1-2.7 x the energy, 1.6-2.5 x the mechanical work | [A] Lejeune 1998 |
| Toe clearance | ~1.3 cm on smooth ground; rises on rough ground (size not found) | [B] Winter 1992 |

**For an animator**
- Rough ground = irregular steps. Vary each step's length and side placement; do not just slow a clean cycle.
- The head goes DOWN: the walker watches the ground two steps ahead and only glances up.
- Sand: feet sink and slide back, steps shorten, the walker tires fast. Lift the knees a little higher.
- Sources: [Voloshina 2013, uneven terrain](https://jeb.biologists.org/content/216/21/3963) · [Matthis, Yates, Hayhoe 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6015808/) · [Lejeune 1998, locomotion on sand](https://www.researchgate.net/publication/13661095_Mechanics_and_energetic_of_human_locomotion_on_sand)

## 11. Carrying loads
| Load | Value | Mark |
|---|---|---|
| Head load, classic claim | up to 20 % of body weight at no extra energy; 30 % costs +10 % (5 women) | [A] Maloiy 1986 |
| Head load, later test | no "free ride" in 24 Xhosa women; head-loading cost more than back-loading | [A] Lloyd 2010 |
| Chosen speed with head or back loads | 3.0-3.15 km/h (~0.85 m/s); soldiers 4.3 km/h | [A] Lloyd 2010 |
| Head load posture | NO forward lean (unlike a back load); guess: spine tall, neck still, hips sway, tiny head bob, one hand may steady the jar | [A] no lean; rest [C] |
| Back load | forward lean starts at 10-15 % of body weight; more double support | [A] reviews |
| Back load, gait | shorter stride and higher cadence, clear only above 30 % body weight | [A] meta-analysis |
| Back load, lean in degrees | about +5 deg at 15-20 %, +10 at 30 %, +15-20 at 40-50 % | [B]/[C] military studies, not opened |
| One hand (bucket) | trunk leans to the other side, free arm lifts out as a counterweight, loaded arm does not swing; guess 5-10 deg lean at 10-20 % body weight | [C] |
| Load in front, both arms | trunk leans BACK ~5-10 deg, short steps, cannot see the feet | [B]/[C] |
| Shoulder pole / yoke | quick short steps so the load bobs smoothly | [B] Kram 1991, not opened |
| Beam on one shoulder | **not found**; guess: shoulder raised as a shelf, head tilted away, same-side hand up on the beam, short steps | [C] |
| Baby in arms | +16 % energy vs a sling; stride shorter and quicker | [A] Wall-Scheffler 2007 |
| Baby on the back, nomad women | step length and speed unchanged (1.4 m/s kept) | [A] Qashqai study |

**For an animator**
- Head load: the body below the neck walks, the head glides. No lean. Slow, even pace (~0.85 m/s).
- Back load: lean forward from the ankles, more with weight; steps shorten and both feet stay down longer.
- One-hand load: lean AWAY from it and lift the free arm. Front load: lean back.
- Any loaded arm stops swinging; the free arm swings more.
- Sources: [Maloiy 1986](https://ui.adsabs.harvard.edu/abs/1986Natur.319..668M/abstract) · [Heglund 1995](https://pubmed.ncbi.nlm.nih.gov/7723841/) · [Lloyd 2010](https://eprints.leedsbeckett.ac.uk/id/eprint/326/1/LloydEurJourApplPyhsioAuthor2010.pdf) · [Backpack carriage review](https://www.researchgate.net/publication/312224406_The_Effect_of_Backpack_Carriage_on_the_Biomechanics_of_Walking_A_Systematic_Review_and_Preliminary_Meta-Analysis) · [Wall-Scheffler 2007, infant carrying](https://pubmed.ncbi.nlm.nih.gov/17427923/) · [Qashqai infant carrying](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11588558/)

## 12. Walking together
| What | Value | Mark |
|---|---|---|
| Guiding a blind person: grip | the blind person holds the guide's arm just ABOVE THE ELBOW, fingers inside, thumb outside | [A] several agencies |
| Position | follower half a step (UK Guide Dogs) to one step (US VA) behind and to the side | [A] |
| Narrow place | guide moves the guiding arm behind the back; follower steps directly behind | [A] |
| Steps and kerbs | guide pauses at the edge, says "up" or "down", goes first | [B] |
| Falling into step | pairs walking side by side fall into step without being told in about half of trials; holding hands helps most | [A] Zivotofsky & Hausdorff 2007 and review |
| Speed in a group | ~1.26 - 0.04 x group size (m/s) in open space; 1.24 - 0.08 x size when busier | [A] Moussaid 2010 |
| A man with his partner | slows ~7 % | [B] Wagnild & Wall-Scheffler 2013 |
| Side-by-side gap (centre to centre) | ~0.6-0.8 m | [B]/[C] |
| Adult leading a small child by the hand | **not found**; guess: adult slows to ~1.0 m/s, child takes 3 steps to the adult's 2, child's arm is raised to its own shoulder height, adult leans slightly toward the child | [C] |

**For an animator**
- The guided person holds the GUIDE; the guide does not pull. The follower is half a step back, so the guide's body movement warns of steps and turns.
- Friends drift into step, mirror-fashion or matching. People holding hands almost always do.
- Each added person slows the group. The fastest walker gives way.
- Sources: [Wisconsin OBVI sighted guide](https://www.dhs.wisconsin.gov/blind/adjustment/sightedguidetech.htm) · [Guide Dogs UK](https://guidedogs.org.uk/-/media/Project/GuideDogs/GuideDogsDotOrg/Files/Services-we-provide/My-Guide/how-to-guide-someone-with-a-vision-impairment.pdf) · [VA human guide fact sheet](https://www.va.gov/files/2024-04/BRS-FactSheet-HumanGuide.pdf) · [Kentucky guide techniques](https://kcc.ky.gov/Vocational-Rehabilitation/seeking-services/Blind-Services/Documents/Guide%20Techniques.docx.pdf) · [Side-by-side walkers synchronize, PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0217861) · [Interpersonal gait synchronization review](https://www.archives-rrct.org/article/S2590-1095(20)30090-2/fulltext) · [Moussaid 2010](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0010047)

## 13. Crowd flow
| What | Value | Mark |
|---|---|---|
| Free walking speed | mean 1.34 m/s; spread quoted as 0.26 (also 0.37) m/s | [A] Weidmann 1993 via later papers |
| Speed vs density | v = 1.34 x (1 - exp(-1.913 x (1/density - 1/5.4))), density in people per m^2 | [A] |
| Worked values | 0.5/m^2: 1.30; 1/m^2: 1.06; 2/m^2: 0.61; 3/m^2: 0.33; 4/m^2: 0.16 m/s; standstill at 5.4/m^2 | [C] computed |
| People in groups | 55 % (quiet) to 70 % (busy); groups of 2-4 common, 5+ rare | [A] Moussaid 2010 |
| Formation, open space (0.03/m^2) | line abreast, at right angles to the walking direction | [A] |
| Formation, busier (0.25/m^2) | three people: a V with the MIDDLE one falling back (angles ~108 and ~71 deg); four: a U | [A] |
| Body space | a standing person ~0.46 x 0.61 m | [B] Fruin |
| Passing a gap | people turn their shoulders when the gap is under ~1.3 x shoulder width | [B] Warren & Whang 1987 |
| Counterflow | lanes form by themselves; people follow the person ahead | [B] Helbing |

**For an animator**
- Give background walkers different speeds (about 1.1 to 1.6 m/s). Uniform speed looks fake.
- Groups walk abreast when there is room and bend into a V (middle person back) when squeezed. Never a forward-pointing arrow.
- In a busy street, speed falls fast: at 2 people per square metre everyone shuffles at half speed.
- Sources: [Weidmann parameters](https://pdf.arxiv.org/pdf/1512.01426) · [Stride adaptation model using Weidmann](https://arxiv.org/pdf/1401.7838) · [Free speed distributions](https://www.pedbikeinfo.org/cms/downloads/Free%20Speed%20Distributions%20for%20Pedestrian%20Traffic.pdf) · [Moussaid 2010](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0010047) · [Social groups in crowds, review](https://arxiv.org/pdf/2107.13293)

## 14. Sit down and stand up (seat and floor)
| What | Value | Mark / who |
|---|---|---|
| Phases of standing up | 1 lean forward (to seat-off), 2 momentum transfer (seat-off to deepest ankle bend), 3 rise, 4 steady | [A] Schenkman 1990 |
| Share of time, young women | 28 % lean, 18 % transfer, 54 % rise | [A] Riley, quoted |
| Total, young / middle adults | 1.5-2 s at own pace; 2.2 +/- 0.9 s when asked to be smooth | [A] Cacciatore 2011 |
| Total, older adults (n=60) | 2.57 +/- 0.69 s: lean 0.70, transfer 0.52, rise 1.19, steady 0.16 | [A] Moreira 2025 |
| Sitting down, older adults | 2.75 +/- 0.73 s: start 1.06, lean 0.30, transfer 0.17, lowering 1.21 | [A] Moreira 2025 |
| Trunk lean when weight leaves the seat | ~21 deg at 30 % unloading; peak ~35-45 deg (young), more in the old | [A] 21 deg; peak [B] |
| Old vs young | slower, MORE trunk lean, more sway; pushing with the arms speeds up the old but not the young | [A] review |
| Lying to standing, young (n=14) | 4.2 s (3.1-6.0) | [A] PMC5017442 |
| Lying to standing, healthy older (n=10) | 6.0 s (4.7-8.9) | [A] same |
| Lying to standing, children 3-8 y | 2.1-2.4 s (fastest ~1.0 s) | [A] Ng 2013 and others |
| Sit down on / rise from the floor | times **not found**; guess: 1.5-2.5 s each (young), 4-8 s (old) | [C] |

**For an animator**
- Standing up is a forward throw then a rise: feet back, nose over toes (1/4 of the time), bottom lifts, then the long straightening (half the time).
- The old lean further forward, push on thighs or the seat, pause after standing (a visible "steadying" beat of ~0.2-0.5 s).
- Sitting down is not the reverse at the same speed: a slow reach back, then a controlled drop over about a second.
- From the floor, children pop straight up; old people go by way of hands and knees.
- Sources: [Schenkman 1990](https://pubmed.ncbi.nlm.nih.gov/2217543/) · [Cacciatore 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3189346/) · [Moreira 2025](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12404020/) · [Sit-to-stand young vs old, review](https://pubmed.ncbi.nlm.nih.gov/37639862/) · [Lie-to-stand, younger vs older](https://pmc.ncbi.nlm.nih.gov/articles/PMC5017442/) · [Ng 2013, children](https://www.sciencedirect.com/science/article/abs/pii/S0022347612009882) · [Supine-to-stand review](https://www.mdpi.com/1660-4601/17/16/5794)

## 15. Kneel and rise; prostration
**No measured timing study was found** for kneeling down, rising from a kneel, or a full prostration. Everything below is [C] unless marked.

| Phase | Young adult | Older adult | Mark |
|---|---|---|---|
| Step one foot back (or forward) into a lunge | 0.4-0.6 s | 0.8-1.2 s | [C] |
| Lower the back knee to the ground | 0.5-0.8 s | 1.0-2.0 s, hand on thigh, staff or furniture | [C] |
| Bring the second knee down | 0.4-0.6 s | 0.8-1.5 s | [C] |
| Stand -> both knees, total | 1.5-2 s | 3-5 s | [C] |
| Kneel -> hands down -> forehead down | 1.5-2 s | 3-4 s | [C] |
| Hold of a prostration in prayer | several seconds (6-12 s in one non-measured source) | | [A] rough only |
| Rise from both knees | 1.5-2.5 s (one foot forward, push, stand) | 3-6 s, both hands push | [C] |

- Older people and young children rising from the floor go through a HALF-KNEEL or all-fours and use furniture when they can. [A] floor-rise studies
- Hands reach the ground BEFORE the head in a prostration; rising reverses it: head, hands, then one foot forward. [C]

**For an animator**
- Kneeling is three separate moves (step, knee, knee), each with its own small settle. Never drop both knees at once unless the person is collapsing.
- The old need a hand on something. Give them a staff, a bench or their own thigh.
- This topic needs video reference (motion-lab "act it out") before any key scene.
- Sources: [Rising from the floor, Parkinson's](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6840016/) · [Rising from the floor in older adults, 1997](https://deepblue.lib.umich.edu/bitstream/2027.42/111267/1/j.1532-5415.1997.tb03088.x.pdf) · [Salat posture recognition](https://arxiv.org/pdf/1911.04102) · [Physical benefits of Salah](https://www.rehabilityjournal.com/journals/jnpr/jnpr-aid1020.php)

## 16. Lie down and get up
| What | Value | Mark |
|---|---|---|
| Lying on the back -> standing | children 3-8 y 2.1-2.4 s; young adults 4.2 s; healthy older 6.0 s; frail 2-3 x more | [A] see section 14 |
| Young adults | turn about the side-to-side axis: sit straight up, squat, stand | [A] PMC5017442; [B] VanSant 1988 |
| Older adults | turn about the long body axis: ROLL to the side first, then push up; they move hands and feet several times | [A] PMC5017442 |
| What helps the old | starting on all fours; a low piece of furniture to push on | [A] 1997 study |
| Lying down from standing | **not found**; guess 3-5 s young, 6-10 s old | [C] |

**For an animator**
- Young: sit-up, tuck feet, stand, in one flowing move. Old: roll to the side, push to sitting or hands-and-knees, half-kneel, stand, in clear stages.
- Waking in the night (Joseph, Daniel, Samuel): roll, elbow, sit, feet down, stand. About 4-6 s for a healthy adult.
- Sources: [Lie-to-stand, younger vs older](https://pmc.ncbi.nlm.nih.gov/articles/PMC5017442/) · [Rising from the floor in older adults, 2000](https://deepblue.lib.umich.edu/bitstream/2027.42/111270/1/j.1532-5415.2000.tb03874.x.pdf) · [Supine-to-stand review](https://www.mdpi.com/1660-4601/17/16/5794)

## 17. Donkeys: mounting, riding, leading
| What | Value | Mark |
|---|---|---|
| Loaded pack donkey, walking | 3.5-4.0 km/h (~1.0-1.1 m/s) on a road; treks 2.5-4 km/h | [A] pack-load study; trek operators |
| Unloaded donkey | 4-6 km/h, "the speed of a normal human" | [A] Agrodok 35 |
| Walk footfall (horse family) | four beats: left hind, left front, right hind, right front; 2 or 3 feet always on the ground | [A] Horse gait |
| Horse walk, for scale | ~7 km/h; head and neck nod slightly; rider feels the hips swing side to side | [A] same |
| Donkey stride rate at a walk | ~1 stride per second (4 hoof-beats per second) | [C] |
| Where the rider sits | donkeys have almost no withers, so a rider can slide forward over the neck: sit BACK, well behind the shoulders | [A] riding guides |
| Traditional seat | far back over the loins / hips, legs hanging forward, or both legs on one side | [B]/[C] common in Middle East photos; no source opened |
| Saddle | horse saddles do not fit; a blanket or pad is strapped on | [A] |
| Mounting with no stirrups | stand at the shoulder, jump so the belly lies across the back, then swing a leg over | [A] bareback guides (horse) |
| Easier ways | from a stone or wall; a helper gives a leg up; sit on sideways and swing a leg. A donkey's back is only ~1.0-1.1 m high | [C]; height [B] |
| Leading | walk at the donkey's head or shoulder with a short slack rope; in the Middle East a loaded donkey is often DRIVEN from behind | [B]/[C] |

**For an animator**
- A donkey with a rider walks at a person's slow walking pace. A man on foot keeps up easily.
- The rider's hips rock side to side once per stride, the upper body stays quiet, and the donkey's head nods.
- Seat the rider back on a pad. No stirrups in Bible times; feet hang.
- This topic is weak on measured data. Use the object-truth ANIMAL_CARDS and photo reference.
- Sources: [Pack-load donkeys study](https://www.researchgate.net/publication/289911050_Physical_and_physiological_changes_in_donkeys_during_pack_load) · [Agrodok 35, Donkeys for traction](https://journeytoforever.org/farm_library/AD35.pdf) · [Horse gait](https://en.wikipedia.org/wiki/Horse_gait) · [Riding bareback guide](https://horsesandfoals.com/horse-bareback-riding/) · [Can you ride a donkey?](https://horsefeelings.com/can-you-ride-a-donkey/)

## 18. Foot sliding and animation timing
| What | Value | Mark |
|---|---|---|
| Smallest foot slide viewers notice | under 21 mm in most conditions | [A] Prazak, Hoyet, O'Sullivan 2011 |
| On this rig (400 units = 1 m) | 21 mm = ~8 rig units | [C] computed |
| Fixes | cleaned-up motion was ALWAYS preferred; simply lengthening the leg was liked more than IK plus smoothing | [A] same (it tested Kovar 2002) |
| Kovar 2002 "Footskate cleanup" | a method paper (pin the foot, IK, adjust leg length); no perception numbers | [B] |

| Williams timing (24 fps) | Steps/min | Real-life match | Mark |
|---|---|---|---|
| 4 frames per step | 360 | faster than any real sprint | [B] Animator's Survival Kit |
| 6 frames | 240 | sprint | [B] |
| 8 frames | 180 | fast run / cartoon walk | [B] |
| 12 frames ("march time") | 120 | brisk walk, top of the normal range | [B] |
| 16 frames | 90 | stroll (real slow walk ~96) | [B] |
| 20 frames | 72 | tired or very old | [B] |
| 24 frames | 60 | very slow step | [B] |

**For an animator**
- A planted foot may drift only about 2 cm (8 rig units) before people see it. Lock the stance foot.
- If a foot must be corrected, stretching the leg slightly reads better than a visible IK snap.
- Animation "march time" is the fast end of real walking. For calm Bible scenes use 16-19 frames per step at 30 fps.
- Sources: [Perceptual evaluation of footskate cleanup (PDF)](https://mprazak.info/assets/sca2011.pdf) · [Eurographics record](https://diglib.eg.org/items/74844741-a900-4f91-886f-b89bf331cf98)

## CHEAT SHEET (one row per movement)
Speed in m/s. Cadence in steps/min (frames per step at 30 fps in brackets). Lean = trunk from upright. Arm = total shoulder swing. Most rows mix [A] and [C]; see the sections.

| Movement | Speed | Cadence (f/step) | Step m | Lean | Arm swing | Time / note |
|---|---|---|---|---|---|---|
| Stroll | 0.9-1.0 | 96 (19) | 0.59 | 0 | 20-25 deg | double support ~1/3 |
| Normal walk | 1.3-1.4 | 112 (16) | 0.71 | 0-2 deg | 25-35 deg | bob 4-5 cm |
| Brisk walk | 1.7-1.8 | 126 (14) | 0.84 | 3-5 deg | 40+ deg | run starts ~2.0 m/s |
| Child, 4 y | ~1.0 | ~150 (12) | ~0.39 | 0 | loose, big | 3 steps per adult 2 |
| Child, 8 y | 1.2 | 133 (14) | 0.53 | 0 | normal | |
| Elder, 80+ | 1.0 | 105 (17) | 0.55-0.60 | 2-6 deg | reduced | feet 9-11 cm apart |
| Elder with cane | 0.6-0.9 | 80-100 (18-22) | 0.45-0.55 | 5-10 deg | cane arm only | cane + weak leg together |
| Sad walk | -10-25 % | lower | shorter | head 10-20 down | halved | more side sway |
| Angry walk | +15-25 % | higher | longer, heavy | ~5 fwd | stiff, strong | elbows bent |
| Joyful walk | +10-20 % | higher | longer | chest up 2-5 | big, loose | bouncy |
| Fearful walk | slower | quick | short | drawn back | held in | shoulders up |
| Jog | 2.5-2.9 | 164 (11) | 0.9-1.1 | 5-10 deg | elbows ~90 | air ~80 ms, bob 8 cm |
| Sprint | 9+ | 250-290 (6-7) | 2.0+ | 10-15 deg | big, fast | |
| Start walking | 0 -> 1.05 | - | first 0.59 | weight shift 0.37 s | - | steady by step 2-3 |
| Stop (planned) | 1.4 -> 0 | - | last step short | 0 to slightly back | - | 2 steps, ~1.0-1.5 s |
| Turn 90 while walking | -20-30 % | - | shorter | ~5 deg into turn | - | 1-2 steps; eyes, head lead |
| Turn 180 on the spot | - | - | 3-4 small steps | 0 | - | 1.7-3 s; head 15-20 deg ahead |
| Backward walk | ~1.0 (old 0.7) | ~105 (17) | 0.5 (old 0.35) | 0 | small | toe first; look back |
| Stairs up | 0.5-0.6 along | 90-110 (16-20) | 1 tread | 5-15 deg fwd | small / hand on wall | knee to ~94 deg |
| Stairs down | 0.65-0.77 along | 100-150 (12-18) | 1 tread | 0 | small | toes first |
| Uphill 10 deg | 0.75 | lower | long push | 5-10 deg fwd | bigger | land on bent knee |
| Downhill 10 deg | 1.07 | higher | shorter | 0 to back | wider | soft knees |
| Rough path / sand | -20 % or more | irregular | varies +/-20 % | head down | out for balance | looks 2 steps ahead |
| Head load (jar) | 0.85 | ~100 (18) | 0.5 | 0 | one hand may steady | head glides, hips sway |
| Back load 30 % | 1.0-1.2 | slightly up | shorter | ~10 deg fwd | reduced | more double support |
| Bucket, one hand | 1.0-1.2 | normal | shorter | 5-10 deg away | free arm lifted | loaded arm still |
| Child in arms | 1.1-1.3 | quicker | shorter | slightly back | none | |
| Leading a child | ~1.0 | 100 (18) | 0.6 | toward child | inside arm down | child's arm up |
| Guiding the blind | 0.8-1.0 | 95 (19) | 0.55 | 0 | guide arm still | follower 1/2 step behind, grips above elbow |
| Group of three | 1.0-1.1 | - | - | - | - | abreast, or V with middle back |
| Sit -> stand | - | - | - | 35-45 deg fwd peak | hands on thighs (old) | 1.5-2 s young, 2.6 s old |
| Stand -> sit | - | - | - | 30-40 deg fwd | reach back | 2-2.8 s |
| Floor (lying) -> stand | - | - | - | - | hands push | 2 s child, 4 s adult, 6 s+ old |
| Kneel down / rise | - | - | - | - | hand on thigh (old) | 1.5-2 s each, old 3-5 s [C] |
| Riding a donkey | 1.0-1.1 | 4 hoof-beats/s | - | 0 | hands low | hips rock side to side |

## Where the data is weak
- **Emotion**: exact angles and per-emotion speeds from Roether 2009, Gross 2012 and Montepare 1987 could not be opened. Directions are solid; the sizes in the "working ranges" table are estimates.
- **Kneeling, prostration, sitting on the ground**: no measured timings found at all.
- **Donkey mounting and seat**: practice guides only, no measured data.
- **Speed drop in walking turns (45 / 90 / 180 deg)**, **lean and knee angles on slopes in degrees**, **backward walking numbers (Laufer)**, **Sutherland's child table**, **cane speed**, **one-hand / beam / pole loads**: direction known, numbers recalled or estimated.
- Best fix for the weak topics: film reference (motion-lab "act it out") and measure it.
