# 01_raw_C_eye: what the eye can see and read on a phone (raw research notes)

> POINTER, 2026-12-24: these are RAW NOTES. Where they assume that a phone shows the whole width of a 9:16 video, they are
> superseded: YouTube's player fills the height and cuts the sides (`01_PHONE_TRUTH_RESEARCH.md` section A1). The cleaned
> versions are `.claude/skills/phone-screen/references/PIPELINE.md` and `EYE.md`.

Task 1 "Phone truth", TOP TIER UPGRADE December 2026. Research sub-agent C, web research only. Written 2026-12-24.
No arithmetic for our frame is done here: these are the source numbers, each with its source and one confidence word.

How to read the tables

- Confidence words: **certain** (a definition or a standard's own text that I read), **strong** (peer-reviewed or first-party, read at least as an abstract), **debated** (good sources disagree), **weak** (one small study, a conference abstract, a secondary page, marketing, or something I saw only in a search summary), **our guess** (my inference).
- How I saw it: `[read]` = I read the page or PDF itself; `[abstract]` = abstract or publisher record only; `[summary]` = only a search-engine summary of the page (the number may be garbled: check before quoting it to anyone); `[secondary]` = a page that reports someone else's document.
- "From memory, unverified" = I remember the figure but did not find it in a source this session. Never treat those as facts.
- Sites this tool could NOT open: www.bbc.co.uk, web.archive.org, link.springer.com (login wall), ecfr.gov, NCBI Bookshelf (Webvision), highways.dot.gov report pages (HTTP 500), discovery-pp.ucl.ac.uk (HTTP 403), and the paywalled ISO standards (ISO 9241-303, ISO 15008: their free samples contain no size tables).

---

## 1. Viewing distance for smartphones

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Young adults reading a text message on their own phone hold it closer than the classic 40 cm | "mean working distance for text messages and internet viewing was 36.2 cm (range 17.5 to 58.0) and 32.2 cm (range 19 to 60)"; n = 129 (text message), n = 100 (web page); the authors call this closer than the 40 cm near distance assumed for printed text | Bababekova Y, Rosenfield M, Hue JE, Huang RR. Font size and viewing distance of handheld smart phones. Optom Vis Sci 2011;88(7):795-797. https://pubmed.ncbi.nlm.nih.gov/21499163/ `[abstract]` | strong |
| The phone comes closer during a long session | 18 young adults read on a smartphone for 60 min: mean 29.2 cm (SD 7.3); last 10-minute block 27.8 cm versus 28.9 to 30.6 cm in earlier blocks (p = 0.023) | Long J, Cheung R, Duong S, Paynter R, Asper L. Viewing distance and eyestrain symptoms with prolonged viewing of smartphones. Clin Exp Optom 2017;100(2):133-137. https://pubmed.ncbi.nlm.nih.gov/27716998/ `[abstract]` | strong (small sample) |
| Largest adult sample; older (presbyopic) users hold the phone farther away | n = 233, age 16 to 90, reading a typical text message on their own phone, tape measure to the cornea: overall 36.8 ± 6.6 cm; non-presbyopes 35.0 ± 6.4 cm; presbyopes 39.0 ± 6.1 cm; sitting 36.1 ± 7.2; standing 37.4 ± 6.8; women 34.7 ± 6.2; men 38.2 ± 6.3; mean ± 1.96 SD = 22.9 to 47.3 cm (non-presbyopes) and 26.4 to 51.8 cm (presbyopes). (One search summary gives n = 237; I read 233 in the full text.) | Boccardo L. Viewing distance of smartphones in presbyopic and non-presbyopic age. J Optom 2021;14(2):120-126. DOI 10.1016/j.optom.2020.08.001. https://pmc.ncbi.nlm.nih.gov/articles/PMC8093538 `[read]` | strong |
| Same lab, second sample, with the letter size people really use | n = 217: non-presbyopes 33.4 cm (SD 7.6), presbyopes 39.7 cm (SD 6.3); men 38.1, women 32.8 cm. Habitual character height on the person's own phone: mean 17.06 arcmin (range 9.62 to 29.13); about 77 % used heights under 20 arcmin; x-height median 1.59 mm (non-presbyopes) and 1.72 mm (presbyopes). Video was NOT measured | Boccardo L, Gurioli M, Grasso PA. Viewing distance and character size in the use of smartphones across the lifespan. PLoS One 2023;18(4):e0282947. https://pmc.ncbi.nlm.nih.gov/articles/PMC10096186/ `[read]` | strong |
| Typing brings the phone closer than reading | Viewing distance "significantly shorter for digital active task compared to passive task (29.3 ± 4.7 and 32.3 ± 6.0 cm)"; printed text read at 34.4 cm. Passive task = reading a text message aloud; active = retyping and sending it. Not video | Svede A et al. Smartphone viewing distance during active or passive tasks and relation to heterophoria. Proc. SPIE 11207 (2019), DOI 10.1117/12.2527313. https://research.lu.lv/en/publications/smartphone-viewing-distance-during-active-or-passive-tasks-and-re/ `[summary]` | weak |
| Sitting versus lying, measured by depth camera | 23 nursing students (mean age 19.7), browsing the web on an iPhone 5 at 600 lux, daytime: sitting 20.3 ± 4.7 cm (range 13.3 to 32.9), lying 16.4 ± 2.7 cm (range 9.9 to 21.3), P < 0.01. CAUTION: the measure is head-to-HAND distance from a Kinect skeleton, not eye-to-screen; it reads about 13 to 16 cm shorter than every eye-to-screen study above | Yoshimura M, Kitazawa M, Maeda Y, Mimura M, Tsubota K, Kishimoto T. Smartphone viewing distance and sleep: an experimental study utilizing motion capture technology. Nat Sci Sleep 2017;9:59-65. DOI 10.2147/NSS.S123319. https://www.dovepress.com/smartphone-viewing-distance-and-sleep-an-experimental-study-utilizing--peer-reviewed-fulltext-article-NSS `[read]` | weak as an absolute distance; strong that lying is closer than sitting in this sample |
| Earlier small study quoted by Boccardo | 22 people, 33.8 cm (SD 5.1) | Paillé D. 2015 (as cited in Boccardo 2021, https://pmc.ncbi.nlm.nih.gov/articles/PMC8093538) `[secondary]` | weak |
| Children hold phones closer; task (including video) made no reliable difference | 38 children aged 6 to 17, phone app with face-distance sensing, five tasks including watching video in light and in dark: no significant difference between tasks; about 60 % of the variance was between individuals; arm length did not predict distance (I did not retrieve the means in cm) | Richards J, Jaskulski M, Rickert M, Kollbaum P. Digital device viewing behaviour in children. Ophthalmic Physiol Opt 2024;44(3):546-553. DOI 10.1111/opo.13288 `[abstract]` | strong (for "task does not matter much" in children) |
| Children, conference abstract | 20 children: mean 24 cm, 21 cm for small text; adults quoted as 40 to 50 cm | ARVO 2020 abstract reported by Healio, 2020-05-20 (https://www.healio.com) `[summary]` | weak |
| Mobile TV: people keep their distance whatever the picture size | Viewers kept about 40 cm on average on a 115 ppi device regardless of the size of the video; preferred viewing ratio at least 9.8 picture heights | Knoche H, Sasse MA. The sweet spot: how people trade off size and definition on mobile devices. ACM Multimedia 2008. https://discovery-pp.ucl.ac.uk/20255/2/acmm2008.pdf `[summary]` (the PDF returned HTTP 403) | weak |
| What display testers assume | "typical viewing distances for this screen size" 12 to 18 inches (30 to 46 cm). An assumption, not a measurement | DisplayMate, iPhone 14 Pro Max display shoot-out, 2022. https://displaymate.com/iPhone_14Pro_ShootOut_1P.htm `[read]` | weak |

Not known / not found

- **No adult study measures eye-to-screen distance while WATCHING VIDEO on a phone.** Every adult number above is for reading or typing text. The one study with a video task (Richards 2024) is on children and found no task effect.
- No study of short vertical video (Shorts, Reels, TikTok) viewing distance at all.
- No trustworthy eye-to-screen number for lying in bed. Yoshimura's 16.4 cm is head-to-hand. A consumer optics site says "often under 20 cm" lying down with no data (folklore). A 2023 study in the journal Work (20 people, texting and video in half-lying, lying, side-lying; https://content.iospress.com/articles/work/wor220596) measured muscles and blinks, not distance, as far as the abstract shows.
- Distance by age for anything other than reading a text message: not found.
- Where I looked: PubMed, PMC, PLoS One, SPIE, Healio, UCL repository, search engines with "video", "supine", "bed", "lying".

---

## 2. Letter size

### 2a. Acuity basics

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| What 20/20 means | The 20/20 (6/6) letter is 5 arcmin high on a 5 x 5 grid; each stroke and gap is 1 arcmin. Acuity = 1 / (gap in arcmin) | American Academy of Ophthalmology EyeWiki, "Visual Acuity Testing in Adults", https://eyewiki.aao.org/Visual_Acuity_Testing_in_Adults `[summary]`; same in https://en.wikipedia.org/wiki/Snellen_chart `[summary]` | certain (it is the definition) |
| Healthy young eyes are better than 20/20 | Mean best-corrected acuity −0.13 logMAR at 18 to 24 years, −0.16 at 25 to 29, −0.02 over 75 (0.00 logMAR = 20/20) | Elliott DB, Yang KC, Whitaker D. Visual acuity changes throughout adulthood in normal, healthy eyes: seeing beyond 6/6. Optom Vis Sci 1995;72(3):186-191 `[abstract via summary]` | strong |
| 20/20 is a threshold, not a reading size | Critical print size is "at least two times larger than acuity letters" | Legge GE, Bigelow CA. Does print size matter for reading? A review of findings from vision science and typography. J Vision 2011;11(5):8. https://pmc.ncbi.nlm.nih.gov/articles/PMC3428264 `[read]` | strong |

### 2b. How well real people see with the glasses they actually wear

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Distance vision, United States, age 12 and over | Presenting (usual correction) acuity 20/50 or worse in the better eye: 6.4 % (95 % CI 6.0 to 6.8), about 14 million people; 83.3 % of these could be corrected to 20/40 or better | Vitale S, Cotch MF, Sperduto RD. Prevalence of visual impairment in the United States. JAMA 2006;295(18):2158-2163; NEI news page https://www.nei.nih.gov/about/news-and-events/news/study-finds-most-americans-have-good-vision-14-million-are-visually-impaired `[summary]` | strong |
| NEAR vision, United States, age 50 and over (the phone distance) | Presenting near vision worse than 20/40: 13.6 % (95 % CI 12.6 to 14.7), "1 in 8"; by age 50-59 10.1 %, 60-69 10.6 %, 70-79 17.3 %, 80+ 30.1 %. Only 46.1 % of those were using near correction at the exam; 33.1 % owned lenses but did not have them with them; 20.8 % used none. NHANES 1999-2008, n = 11,016; near card at a "comfortable reading distance (mean 16.6 inches, range 1-35 inches)" | Zebardast N, Friedman DS, Vitale S. The prevalence and demographic associations of presenting near-vision impairment among adults living in the United States. Am J Ophthalmol 2016;174:134-144. https://pmc.ncbi.nlm.nih.gov/articles/PMC5253305 `[read]` | strong |
| Presbyopia over 45 | Prevalence 83.0 % to 88.9 % of US adults aged 45 and over | Berdahl J et al. Patient and economic burden of presbyopia: a systematic literature review. Clin Ophthalmol 2020;14. https://pmc.ncbi.nlm.nih.gov/articles/PMC7588278 `[summary]` | strong for "most people over 45"; weak for the exact range |
| Older users compensate by distance, not by bigger letters | Presbyopes held the phone about 4 to 6 cm farther and used x-heights only slightly larger (median 1.72 mm versus 1.59 mm) | Boccardo 2021 and Boccardo et al. 2023 (URLs in section 1) `[read]` | strong |

Not known / not found: a modern population table of "what share sees 20/20, 20/25, 20/30 with usual correction at near". I found only the two cut-offs above (20/50 at distance, 20/40 at near). No comparable number for under-50s at near.

### 2c. Critical print size and the fluent range (reading, not single letters)

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| The fluent range | "The fluent range extends over a factor of 10 in angular print size (x-height) from approximately 0.2° to 2°." | Legge & Bigelow 2011, J Vision 11(5):8, https://pmc.ncbi.nlm.nih.gov/articles/PMC3428264 `[read]` | strong |
| Critical print size (below it reading slows sharply) | CPS "typically lies in the range from about 0.15° to 0.3°"; "a consensus value for the critical print size for normally sighted readers is 0.2° x-height" (0.2° = 12 arcmin of x-height) | same `[read]` | strong |
| Upper end | Reading speed falls again above "1° to 3° with a representative value of 2°"; the fall is gradual | same `[read]` | strong |
| What print actually uses | Newspapers mean 0.23° x-height (0.20 to 0.26°; 1.41 to 1.85 mm) at 40 cm; paperbacks 0.24°; hardcovers 0.24° | same `[read]` | strong |
| What phone users actually choose | Mean character height 17.06 arcmin (range 9.62 to 29.13); about 77 % under 20 arcmin | Boccardo et al. 2023, https://pmc.ncbi.nlm.nih.gov/articles/PMC10096186/ `[read]` | strong |
| Office workers choose smaller than the standard | Habitual character size 14.29 arcmin (SD 3.53), below ISO 9241-303:2011; forcing 22 arcmin cut self-rated productivity by 26 % | Ophthalmic Physiol Opt 2023, https://doi.org/10.1111/opo.13170 `[summary]` (authors not captured) | weak |

NOTE on units: Legge's numbers are x-height. The standards below mostly mean capital-letter height (ANSI/HFES 100-2007 Figure 7-4) or x-height (the 2026 draft says so explicitly). Do not mix them: a capital is roughly 1.3 to 1.5 times the x-height in common sans fonts (our guess; font dependent).

### 2d. What the standards say (minimum and preferred character height)

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| ANSI/HFES 100-2007, minimum and preferred | "The minimum character height (see Figure 7-4) shall be 16 arc minutes and should be 22 to 30 arc minutes at the design viewing distance, except where speed of recognition is unimportant, such as footnotes and subscripts and superscripts, in which case character height should be at least 10 arc minutes." (7.2.6.1) | ANSI/HFES 100-2007, Human Factors Engineering of Computer Workstations, HFES 2007. Publisher: https://www.hfes.org/Publications/Technical-Standards ; read from a third-party copy at https://cdn.shopify.com/s/files/1/1358/2307/files/ANSI_HFES_100-2007_27E2.pdf `[read]` | certain (text of the standard); note HFES says the 2007 edition is no longer maintained |
| Same, the reason | "For rapid and accurate identification of individual characters, 16 to 18 minutes of arc is normally adequate, although reading speed continues to increase until character height exceeds 22 arc minutes" | same `[read]` | certain |
| Same, coloured text needs to be bigger | Colour discrimination of character strings: at least 20 arcmin; a single coloured character or symbol: at least 30 arcmin (7.2.6.2) | same `[read]` | certain |
| Same, worked example | 16 arcmin = 2.3 mm at 50 cm; "should be increased to at least 20 to 22 arc minutes for readability" (5.2.4.2) | same `[read]` | certain |
| Same, character matrix | At least 9 x 7 pixels for reading (7 x 5 for capitals-only and numerals) (7.2.6.5); width-to-height 0.5:1 to 1:1, best 0.6:1 to 0.9:1 (7.2.6.3); spacing between characters at least one stroke width, 25 to 60 % of the width of H (7.2.6.6); line spacing at least 15 % of character height, 25 to 30 % for partial vision (7.2.6.7) | same `[read]` | certain |
| BSR/HFES 100-2026 public draft (the coming edition) | "The height of a character is typically specified by the height of the lower-case x character. The minimal x height in body text should be 16 arc minutes"; "Comfortable, efficient reading requires minimally 22 arc minutes"; keep "below 30 arc minutes"; characters with less than 3:1 contrast "should be 30 arc minutes or greater"; non-critical text "as low as 12 arc minutes" (4.9.1) | BSR/HFES 100-2026 Draft, HFES, https://www.hfes.org/Portals/0/Uploads/BSR%20HFES%20100-2026%20Draft%20%28003%29.pdf `[read]` | strong (a draft, not yet a standard) |
| FAA flight deck guidance | "At a minimum, character height and symbol size should be 1/200 of viewing distance" (1/200 = 17.2 arcmin; RTCA DO-256); "The minimum visual angle for characters should be 16 minutes of arc."; "a minimum visual angle of 24 minutes of arc is preferred" in aircraft conditions | FAA/Volpe, Human Factors Considerations in the Design and Evaluation of Flight Deck Displays and Controls, section 3.2 Labels, Nov 2013 (CHG 1). https://hfcc.dot.gov/publications/docs/GeneralGuidance/zz_FAA_GeneralGuidanceDoc_Chapter_03_Section_02.html `[read]` | certain (text of the guidance) |
| ISO 15008 (in-vehicle displays, a glance task) | "recommends an effective character size ≥20 vertical arcmin" (as reported by Dobres et al. 2016). ISO 15008:2017 is the current edition (confirmed 2025) | ISO 15008:2017, https://www.iso.org/standard/62784.html (paywalled); quoted from Dobres et al. 2016, https://pmc.ncbi.nlm.nih.gov/articles/PMC5213401 `[secondary]` | strong for 20 arcmin "recommended" |
| ISO 15008 lower tiers | 16 arcmin "acceptable", 12 arcmin "minimum" | **from memory, unverified** (paywalled; the free sample has no table) | weak |
| ISO 9241-303 (office displays) | 16 arcmin minimum, 20 to 22 arcmin preferred | **from memory, unverified** (paywalled) | weak |
| FHWA in-vehicle guidance | ".266 degrees or 16 arcmin., minimum for static or noncritical elements" | FHWA-RD-98-057 chapter 3, highways.dot.gov (page returned HTTP 500) `[summary]` | weak |

### 2e. Read at a glance, under time pressure

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Smaller letters need longer to be read at a glance | Lexical decision at 68.6 cm, light text on dark. Capital height 4 mm (about 20.1 arcmin) versus 3 mm (about 15.0 arcmin): exposure time needed rose from 107.7 to 136.1 ms (humanist sans, +26.4 %) and from 120.7 to 195.7 ms (square grotesque, +62.1 %) | Dobres J, Chahine N, Reimer B, Gould D, Mehler B, Coughlin JF. Utilising psychophysical techniques to investigate the effects of age, typeface design, size and display polarity on glance legibility. Ergonomics 2016;59(10):1377-1391. https://pmc.ncbi.nlm.nih.gov/articles/PMC5213401 `[read]` | strong |
| Age roughly doubles the time needed | About 70 ms at age 20 versus 126 ms at age 65 (an 81 % increase), same task | same `[read]` | strong |
| Dark on light is faster than light on dark in a dim room | Thresholds 85.3 ms (dark text on light) versus 119.4 ms (light on dark): 38.6 % lower for dark-on-light | same `[read]` | strong |
| Typeface matters at a glance | Humanist sans 97.5 ms versus square grotesque 106.1 ms | same `[read]` | strong |
| Bright surroundings help glance reading | "Positive polarity (black-on-white) text under dark illumination, and all conditions under bright illumination, showed significantly reduced thresholds" | Dobres J, Chahine N, Reimer B. Effects of ambient illumination, contrast polarity, and letter size on text legibility under glance-like reading. Applied Ergonomics 2017;60:68-73. https://pubmed.ncbi.nlm.nih.gov/28166901/ `[summary]` | strong |
| Text over busy pictures, glance task | Paper exists; I did not get its numbers | Sawyer BD, Dobres J, Chahine N, Reimer B. The great typography bake-off / Glanceable, legible typography over complex backgrounds. Ergonomics 2020;63(7):864-883. https://pubmed.ncbi.nlm.nih.gov/32425139/ | not read |

### 2f. Subtitle practice

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Netflix line length and reading speed | "42 characters per line"; adult programmes "Up to 20 characters per second"; children's "Up to 17 characters per second"; two lines maximum; font is a generic proportional sans serif, white | Netflix, English (USA) Timed Text Style Guide, change log to 2025-12-19. https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977 `[read]` | certain (their rule) |
| Netflix size | Size is set relative to the video so that 42 characters fit across; "tts:fontSize shall be defined as 100%". No size in pixels, points or degrees is given | Netflix, Timed Text Style Guide: General Requirements, change log to 2022-10-07. https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617 `[read]` | certain |
| DCMP (US educational captioning) | Presentation rate: lower-level at most 130 wpm, middle 140, upper 160 wpm; "Mixed case characters are preferred for readability" | Described and Captioned Media Program, Captioning Key. https://dcmp.org/learn/601-captioning-key---presentation-rate `[read]` | certain (their rule) |
| BBC size (television) | Line height 8 % of the active video height for 16:9; older broadcast rule: capital V = 24 TV lines; captions inside the central 90 % of height and 75 % of width; system fonts (Helvetica on iOS, Roboto on Android) | BBC Subtitle Guidelines, reported by Clevercast (updated 2023-09-06) https://www.clevercast.com/bbc-subtitling-guidelines and BBC slides "How big should subtitles be?" https://bbc.github.io/csun/how_big_should_subtitles_be/ `[secondary]` (bbc.co.uk could not be opened) | weak until read on bbc.co.uk |
| BBC vertical video | The guidelines gained a 9:16 section; I could not read its numbers | same `[secondary]` | weak |
| Twenty characters a second is still readable | 74 viewers, eye tracking, 12 / 16 / 20 cps: most could read the subtitles and follow the film even at 20 cps | Szarkowska A, Gerber-Morón O. Viewers can keep up with fast subtitles: evidence from eye movements. PLoS ONE 2018;13(6):e0199331. https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0199331 `[summary]` | strong |
| Phones are the worst device for subtitles | In a monitor / tablet / smartphone comparison "smartphone devices had the most unsatisfactory effects"; an eye-tracking study suggested more cognitive load reading subtitles on phones | "Effects of screen size on subtitle layout preferences and comprehension across devices", Hermeneus 2020/2021 (author list not verified by me). https://uvadoc.uva.es/handle/10324/48376 `[summary]` | weak |

Not known / not found: **no study gives a best or minimum caption letter size for a phone** (in degrees, mm, or percent of height). The streamers specify line length (characters per line), not angular size. Mobile caption size is convention.

### 2g. ALL CAPS

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| At small sizes capitals are more legible than lower case | Lower-case size thresholds were about 0.1 log unit higher than upper-case; "Reading speeds were higher for upper- than for mixed-case text at sizes twice acuity size."; "at larger sizes, the upper-case advantage disappeared."; "when point size is fixed, upper-case text is simply more legible." | Arditi A, Cho J. Letter case and text legibility in normal and low vision. Vision Research 2007;47(19):2499-2505. https://pmc.ncbi.nlm.nih.gov/articles/PMC2016788 `[read]` | strong in direction; weak in size (3 to 5 normal and 4 low-vision readers, Arial only) |
| Aviation: caps are fine for labels, not for running text | "The use of only upper case letters for text labels is acceptable."; "Capitalization should be used sparingly." | FAA flight deck guidance 3.2 (URL in 2d) `[read]` | certain (text of the guidance) |
| Captioners prefer mixed case for sentences | "Mixed case characters are preferred for readability" | DCMP Captioning Key (URL in 2f) `[read]` | certain (their rule; no data given) |
| Netflix uses caps only for on-screen-text translations | Forced narratives in ALL CAPS | Netflix English style guide (URL in 2f) `[read]` | certain |

The apparent conflict is about SIZE and LENGTH: capitals win when letters are near the limit and the text is one to three words; mixed case is the convention for full sentences at comfortable size. Both can be true.

### 2h. Bold, sans, serif

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Serifs do not matter | No legibility difference from serifs; a small threshold effect was attributed to spacing; 4 participants | Arditi A, Cho J. Serifs and font legibility. Vision Research 2005;45(23):2926-2933 `[summary]` | strong in direction, tiny sample |
| Bold does not speed reading at comfortable size; too bold hurts | Courier at 0.27, 0.72, 1, 1.48, 1.89, 3.04 times normal stroke width: in the fovea reading speed "was invariant for the middle four levels of boldness, but dropped by 23.3% for the least and the most bold text"; at 10° in the lower visual field speed dropped 21.5 % at 1.89x and 51 % at 3.04x | Bernard J-B, Kumar G, Junge J, Chung STL. The effect of letter-stroke boldness on reading speed in central and peripheral vision. Vision Research 2013;84:33-42. https://escholarship.org/uc/item/404546vv `[abstract via summary]` | strong |
| Bold helps a little near the size limit | Increased stroke width improved threshold legibility "only at the thinnest width tested"; a later paper puts the boldface gain at about 1 to 10 %; "optimal legibility was attained at 9 pixels (10 points)" | Sheedy JE, Subbaram MV, Zimmerman AB, Hayes JR. Text legibility and the letter superiority effect. Human Factors 2005;47(4):797-815. DOI 10.1518/001872005775570998 `[abstract via summary]` | strong for "small effect" |
| Aviation rule of thumb | "Sans serif fonts are recommended for low-resolution displays or small text."; "Serif fonts are recommended if the display resolution is high or the typeface is large." | FAA flight deck guidance 3.2 (URL in 2d) `[read]` | certain (text); the evidence behind it is thin |
| Open letter shapes beat squared ones at a glance | Humanist sans needed 97.5 ms versus 106.1 ms for a square grotesque; the gap widened at the smaller size | Dobres et al. 2016 (URL in 2e) `[read]` | strong |

Not known / not found for section 2: any standard written for phone video; any study of caption size on phones; the paywalled ISO tables.

---

## 3. Stroke width and outlines

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Stroke width, office displays | Stroke width "shall be from 1/6 to 1/12 of the maximal character height"; "Wider strokes are better for positive polarity than for negative polarity" (positive = dark letters on light) (7.2.6.4) | ANSI/HFES 100-2007 (URL in 2d) `[read]` | certain |
| Stroke width, 2026 draft | "shall be from 10 percent to 16 percent of the minimal character height, and at least one pixel width"; "Wider strokes are better for black text on a white background than for the opposite polarity" (4.9.3) | BSR/HFES 100-2026 Draft (URL in 2d) `[read]` | strong (draft) |
| Stroke width, military and aviation | Black on white: "0.1667 to 0.1429 of the height" (1/6 to 1/7); for night legibility (lit characters on dark) 0.1429 to 0.125 (1/7 to 1/8), from MIL-STD-1472G 5.4.6.3.7; "Stroke width between 10% and 15% of character height appears to be best for word recognition" (AC 25.1322-1) | FAA flight deck guidance 3.2 (URL in 2d) `[read, quoting the standards]` | certain (as quoted by FAA) |
| Light symbols on dark, military symbology | Stroke-width-to-height "not less than 1:6 nor more than 1:10" | MIL-STD-1477C `[summary]` | weak |
| Why light-on-dark wants thinner strokes (irradiation) | All four standards above give thinner strokes for light-on-dark. A Dutch road-sign study found that over-bright internally lit letters read more slowly and that raising the background to about 8 % of the letter luminance reduces irradiation | SWOV, "Leesbaarheid van inwendig verlichte naamborden", https://swov.nl/en/publicatie/leesbaarheid-van-inwendig-verlichte-naamborden `[summary]` | weak for the 8 %; strong for the direction |
| Dark-on-light is read faster, most of all at small sizes | See Dobres 2016 in 2e (38.6 % lower threshold). Also: "Positive display polarity is particularly advantageous for small character sizes" (title); the advantage is linked to smaller pupils with a bright screen | Piepenbrock C, Mayr S, Buchner A. Human Factors 2014;56(5):942-951. DOI 10.1177/0018720813515509 `[abstract via summary]` | strong |
| Contrast sensitivity: where the eye is best | Peak sensitivity at about 2 to 5 cycles per degree (about 4) in daylight | Campbell FW, Robson JG. Application of Fourier analysis to the visibility of gratings. J Physiol 1968;197:551-566. https://www.cns.nyu.edu/~msl/courses/2223/Readings/campbellrobson68.pdf `[summary]` | strong |
| Contrast sensitivity: the cut-off | The optics of the eye limit resolution to about 50 to 60 cycles per degree (60 cpd = 1 arcmin per cycle) at full contrast | Campbell FW, Green DG. Optical and retinal factors affecting visual resolution. J Physiol 1965;181:576-593. DOI 10.1113/jphysiol.1965.sp007784 `[summary of secondary reviews]` | strong |
| Small details need much more contrast | "The visual threshold for luminance differences in small fields (e.g., 10 arc minutes) at low luminance (e.g., 35 cd/m2) is about 10%" (citing Olzak & Thomas) | ANSI/HFES 100-2007, 7.2.5.4 (URL in 2d) `[read]` | certain (text) |
| Outdoor see-through display, text over real backgrounds: a contrasting OUTLINE or SHADOW did as well as plain text; a box of the wrong colour did worst | 24 participants, outdoor, 2,000 to 20,000 lux. Drawing style changed errors (F(3,69) = 152) and response time (F(3,69) = 11.6, difference 797 ms). Participants were less accurate and slower with the "billboard" (a filled box behind the text, whose colour had been chosen against the scene, not against the text); drop shadow, outline and plain were equivalent. Authors' rule: two contrasts matter, the text against what immediately surrounds it, and that surround against the scene. Red text should not be used without a drawing style | Gabbard JL, Swan JE, Hix D, Kim S-J, Fitch G. Active text drawing styles for outdoor augmented reality: a user-based study and design implications. Proc. IEEE VR 2007, 35-42. https://ed-swan.github.io/publications/papers/2007_Gabbard-etal_Text-Drawing-Styles_IEEE-VR.pdf `[read]` | strong (but AR glasses, not video) |
| Text over video and 3D: a panel behind the text reads fastest | Billboard styles and semi-transparent white or black panels gave faster reading and higher accuracy than plain or outlined text | Jankowski J, Samp K, Irzynska I, Jozwowicz M, Decker S. Integrating text with video and 3D graphics: the effects of text drawing styles on text readability. CHI 2010 `[summary of a paper citing it: https://arxiv.org/pdf/2211.03001]` | weak (not read) |
| Size matters far more than style; a panel beats plain text; opacity of the panel hardly matters | 25 participants, eye tracking, complex background. Mean processing time by font size: 0.10° 786 ms, 0.15° 553 ms, 0.20° 481 ms, 0.60° 434 ms. Time to notice: 0.10° 2,481 ms, 0.60° 286 ms. By style: plain green 712 ms, plain white 624, panel at 30 % opacity 546, 50 % 517, 75 % 469, 100 % 450. Text of 0.10° fell under 95 % accuracy as plain text and on the 30 % panel. Drop shadow improved plain text. Panel opacity had no significant effect | Sharma 2025, MSc thesis, TU Delft. https://repository.tudelft.nl/file/File_15420783-93bb-4277-8305-e4f285d0ea27 `[read]` | weak (thesis, not peer reviewed) but the only numbers of this kind I found |
| US law: what a caption decoder must let the viewer choose | Character edge attributes "no edge attribute, raised edges, depressed edges, uniform edges, and drop shadowed edges"; character opacity opaque or semi-transparent; background opaque, semi-transparent or transparent; a choice of fonts and sizes | 47 CFR 79.103(c) (FCC; apparatus from 2014-01-01). https://www.ecfr.gov/current/title-47/section-79.103 `[summary]` (page blocked for this tool) | strong |
| Caption size range in that rule | 50 % to 200 % | **from memory, unverified** | weak |

Not known / not found

- A measured minimum OUTLINE width (in arcminutes or as a share of letter height) for outlined caption text over video: not found. The only studies compare styles, not outline widths.
- A controlled study of TikTok-style captions (bold caps, black outline, no box) against boxed captions: not found.
- The original irradiation studies (stroke ratio against luminance) : I found the standards that apply them, not the experiments.
- Where I looked: IEEE VR, CHI, TU Delft repository, FCC/eCFR, MIL and FAA documents, Vision Research.

---

## 4. Contrast

### 4a. WCAG 2.x

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Text, level AA | "The visual presentation of text and images of text has a contrast ratio of at least 4.5:1"; "Large-scale text and images of large-scale text have a contrast ratio of at least 3:1" | W3C, Understanding SC 1.4.3 Contrast (Minimum), WCAG 2.2, page updated 2026-11-16. https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html `[read]` | certain |
| What "large" means | "at least 18 point or 14 point bold"; "1pt = 1.333px, therefore 14pt and 18pt are equivalent to approximately 18.5px and 24px" (CSS pixels, not screen pixels and not an angle) | same `[read]` | certain |
| Text, level AAA | 7:1; large text 4.5:1 | W3C, Understanding SC 1.4.6 Contrast (Enhanced). https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html `[read]` | certain |
| Non-text (icons, parts of graphics needed to understand them) | "a contrast ratio of at least 3:1 against adjacent color(s)". No minimum size or thickness is given; authors are "encouraged to avoid particularly thin lines and shapes"; values are not rounded ("2.999:1 would not meet the 3:1 threshold") | W3C, Understanding SC 1.4.11 Non-text Contrast. https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html `[read]` | certain |
| Where 4.5 comes from | "A contrast ratio of 3:1 is the minimum level recommended by ISO-9241-3 and ANSI-HFES-100-1988 for standard text and vision."; a 20/40 reader loses contrast sensitivity by "roughly 1.5", so "3 * 1.5 = 4.5 to 1"; "20/40 is commonly reported as typical visual acuity of elders at roughly age 80" | Understanding SC 1.4.3 (URL above) `[read]` | certain (that this is W3C's stated reasoning) |
| Where 7 comes from | 7:1 compensates for "vision loss equivalent to approximately 20/80 vision"; people with worse vision "usually use assistive technologies" | Understanding SC 1.4.6 (URL above) `[read]` | certain (stated reasoning) |
| Thin fonts need more | "Fonts with extraordinarily thin strokes or unusual features" are "harder to read, especially at lower contrast levels" | Understanding SC 1.4.3 `[read]` | certain |
| The older standards behind the 3:1 | Contrast ratio "at least 3 to 1 under all office illumination conditions"; "Visibility improves with increasing contrast up to a contrast ratio of 3 to 1, above which it rapidly levels off" (7.2.5.3) | ANSI/HFES 100-2007 (URL in 2d) `[read]` | certain |
| Aviation asks for more | Contrast "no less than 3:1"; ANSI 7:1 recommended; ICAO 8:1; "For optimum legibility, character contrast should be between 6:1 and 10:1." | FAA flight deck guidance 3.2 (URL in 2d) `[read]` | certain (text) |
| Ageing | "as users age, they require more contrast, approaching a factor of 3 at age 65 (Blackwell & Blackwell, 1971)" | BSR/HFES 100-2026 Draft 4.8.3 (URL in 2d) `[read]` | strong |

### 4b. APCA (the proposed replacement)

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Lc 90 | "Preferred level for fluent text and columns of body text" (about 18 px at weight 300 or 14 px at weight 400) | Myndex / Inclusive Reading Technologies, "APCA in a Nutshell" (copyright 2022). https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html `[read]` | certain (their own guidance); debated as science |
| Lc 75 | "The minimum level for columns of body text" (24 px/300, 18 px/400, 16 px/500, 14 px/700) | same `[read]` | as above |
| Lc 60 | "The minimum level recommended for content text that is not body, column, or block text" (48 px/200, 36 px/300, 24 px/400, 21 px/500, 18 px/600, 16 px/700) | same `[read]` | as above |
| Lc 45 | "The minimum for larger, heavier text" (36 px normal or 24 px bold); also detailed pictograms | same `[read]` | as above |
| Lc 30 | "The absolute minimum for any text not listed above"; solid icons no smaller than about 5.5 px | same `[read]` | as above |
| Lc 15 | "The absolute minimum for any non-semantic non-text that needs to be discernible" (about 5 px solid); "Designers should treat anything below this level as invisible." | same `[read]` | as above |
| Basis of the sizes | "Font sizes listed above assume an x-height ratio of 0.52."; px are CSS reference pixels | same `[read]` | certain |
| How it differs from WCAG 2 | "Unlike WCAG 2.x, APCA reports different values when you switch foreground and background."; "Compared to WCAG 2.x, APCA reports drastically lower contrast for darker colors."; "It also reports slightly higher contrast for lighter colors." | "xi" (T. Bengfort), apca-introduction, GitHub. https://github.com/xi/apca-introduction `[read]` | strong |
| Status in WCAG 3 | Editor's Draft of 2026-04-08: "The contrast algorithm used in WCAG 3 is yet to be determined." APCA was marked for removal in early 2023 and dropped from the July 2023 draft | Roselli A. WCAG3 contrast as of April 2026 (2026-04-10, updated 04-13). https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html `[read]` | strong |

Criticism of both

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| APCA has no published validation | "A rigorous scientific evaluation is not yet available."; "Whether APCA is actually better than WCAG 2.x is therefore hard to tell." | apca-introduction (URL above) `[read]` | strong |
| WCAG 2 and APCA disagree in the mid-tones | For grey backgrounds "with RGB values between 118 and 168" WCAG says black text is more legible and APCA says white. On 8,000 random colours, "47% of the 5298 colours that passed 'WCAG Contrast Ratio' > 4.5, subsequently failed APCA Lc > 60." Example: on RGB(240,51,8) black text is 5.2:1 (Lc 38) and white is 4.1:1 (Lc 71). No participants were tested: it is a reader demonstration | Waller S, Engineering Design Centre, University of Cambridge. Does the contrast ratio actually predict the legibility of website text? April 2022. https://www.cedc.tools/article.html `[read]` | weak as evidence for either side; strong that the two disagree |
| Both ignore hue and the page around the two colours | Both are two-colour luminance models | same `[read]` | strong |
| WCAG 2's 4.5 is an argument, not an experiment | See "Where 4.5 comes from" above: a 1988 office-display minimum multiplied by an estimated loss factor | Understanding SC 1.4.3 `[read]` | certain |

### 4c. Outdoors: light levels, screen reflection, effective contrast

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Illuminance scale used by display engineers | 90 lux "typical lighting condition in office building hallway"; 300 lux "moderate indoor lighting"; 500 lux "office lighting"; "For an overcast day, the ambient light illuminance is at least 1000 lux"; 5,000 lux "outdoor with moderate overcast sky"; 10,000 lux "full day light (not direct sun)" | Chen H, Tan G, Wu S-T. Ambient contrast ratio of LCDs and OLED displays. Optics Express 2017;25(26):33643-33656. DOI 10.1364/OE.25.033643. https://api.creol.ucf.edu/Publications/12305.pdf `[read]` | strong |
| Direct sun | 107,527 lux (10,000 foot-candles) "sunlight"; 10,752 lux "full daylight"; 1,075 lux "overcast day" | Engineering Toolbox, Illuminance: recommended light levels, https://www.engineeringtoolbox.com/light-level-rooms-d_708.html `[summary]` (a table that traces to a Los Angeles street-lighting document, not to a measurement paper) | weak source, but the order of magnitude (about 100,000 lux) is not disputed |
| Other tables | Direct sunlight at noon 120,000 lux; typical overcast day at midday 1,000 to 2,000 lux | https://en.wikipedia.org/wiki/Daylight `[summary]` | weak (tertiary) |
| A test lab's label | 1,000 lux = "very bright indoor lighting or outdoor daylight with an overcast sky"; their auto-brightness test is run at 5,500 lux | DisplayMate 2022 (URL in section 1) `[read]` | weak (a label, not a measurement) |
| Phone cover glass reflects about 4 to 5 % | Calculated luminous reflectance of bare cover glass at normal incidence 4.2 %; measured by DisplayMate: iPhone X 4.5 %, Galaxy Note 8 4.6 %, Galaxy S8 4.5 %, iPhone 7 4.4 %, iPhone 6 4.6 % | Chen, Tan, Wu 2017, Table 1 `[read]` | strong |
| Newer iPhones are the same | iPhone 14 Pro Max: average reflectance 4.5 %, mirror reflection 5.5 %; iPhone 13 Pro Max 4.6 %; 12 Pro Max 4.8 %; 11 Pro Max 4.5 % | DisplayMate 2022 `[read]`; earlier models via MacRumors / AppleInsider reports of DisplayMate `[summary]` | strong (one lab) |
| THE FORMULA for contrast under ambient light | ACR = (L_on + L_ambient x R_L) / (L_off + L_ambient x R_L), with L_ambient = illuminance in lux / pi, R_L = luminous reflectance of the screen, L_on and L_off = the screen's white and black luminance in nits. Checked against measurement: iPhone X, 634 nits, 4.5 %, at 314 lux: measured 141, calculated 141.9 | Chen, Tan, Wu 2017, Eq. (1) and Table 1 `[read]` | strong |
| How much contrast is enough | Most of the viewing zone "shows ACR ≥ 5:1, which is adequate for normal reading"; "ACR < 2 means display is unreadable" (citing two earlier papers) | Chen, Tan, Wu 2017 `[read]` | strong (engineering rule of thumb, not a legibility experiment) |
| Worked cases in that paper | Smartphone with 600 nits and 4.2 % reflectance: best-case ACR about 86:1 (LCD) or 89:1 (OLED) at 500 lux, falling to 9.8:1 at 5,000 lux. At 300 lux LCD 140.1 versus OLED 150.6: outdoors OLED's "infinite" contrast is gone | Chen, Tan, Wu 2017, Fig. 3 and Fig. 9 `[read]` | strong |
| How bright an iPhone gets | iPhone 14 Pro Max measured: 827 to 839 nits at manual maximum; about 1,020 to 1,035 nits with auto-brightness at 5,500 lux; in very high ambient light 1,026 nits full-screen white (100 % average picture level) and 2,307 nits for a 1 % white patch; lowest setting 2 nits | DisplayMate 2022 `[read]` | strong (one lab, one unit) |
| The lab's own outdoor score | "Contrast Rating for High Ambient Light" is "Defined as Maximum Brightness / Average Reflectance": 184 to 186 manual, 228 (full white) to 513 (peak) with auto-brightness | DisplayMate 2022 `[read]` | strong |
| Peak outdoor brightness only happens with auto-brightness on | The 1,000+ nit values above were reached only in the auto-brightness high-ambient mode; manual maximum was about 830 nits | DisplayMate 2022 `[read]` | strong |
| Legibility outdoors falls with the light landing ON the screen | Two-booth experiment rating smartphone text: illuminance on the screen had the strongest effect; the effect depends on the viewer's light-dark adaptation | Okumura & Okajima, Electronic Imaging 2026 (HVEI-223). https://library.imaging.org/ei/articles/38/10/HVEI-223 `[summary]` | weak (not read) |
| Outdoor AR text tests were run at | 2,000 to 20,000 lux (measured, not direct sun) | Gabbard et al. 2007 (URL in section 3) `[read]` | strong |

### 4d. Dark scenes on phones

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| "The Long Night" (Game of Thrones, 2019): the popular technical explanation has no measurements | The best-known explainer gives no nits, no bit depth, no bitrate for the stream; it argues that a dark scene uses only a small part of the codec's brightness steps (night shooting "removes about 3/4 of the codec's brightness-color combos", the author's own estimate) so compression shows bands | Coldewey D. Why did last night's Game of Thrones look so bad? Here comes the science. TechCrunch, 2019-04-29. https://techcrunch.com/2019/04/29/why-did-last-nights-game-of-thrones-look-so-bad-here-comes-the-science/ `[read]` | weak (journalism, an estimate) |
| The physics explains why dark pictures die outdoors | From the formula in 4c: reflected light adds the same number of nits to every part of the picture, so dark tones are swamped first. (Arithmetic left to the coordinator.) | Chen, Tan, Wu 2017 `[read]` | strong |

Not known / not found

- Any Netflix, YouTube or broadcaster guidance on how dark a scene may be for mobile viewing: not found (Netflix help only says to check HDR settings: https://help.netflix.com/en/node/100220).
- A measured luminance analysis (nits, average picture level) of "The Long Night" or any other "too dark" episode: not found; the widely shared articles contain none.
- A peer-reviewed legibility experiment on a phone in direct sun (about 100,000 lux): not found. The numbers above are optics, not reading tests.
- The basis of WCAG's 3:1 for non-text beyond "similar to large text": none is given by W3C.
- Current Apple brightness specifications (typical / HDR peak / outdoor peak): **from memory, unverified**: recent Pro iPhones are sold as about 1,000 nits typical, 1,600 nits HDR peak, 2,000 nits (later models up to 3,000 nits) outdoor peak.

---

## 5. Faces: how small can a face be and still be read?

(Sections 5 to 13 and the two closing sections were written by a second helper on the same day, with the same marks. `[read]` here often means "read through a page reader that quotes the page", or text extracted from the PDF.)

### 5a. Expressions against picture resolution (photographs)

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Six basic expressions against resolution | Photographs always shown at 5.3° x 8°, but made from 240x160, 120x80, 60x40, 30x20 and 15x10 pixels. Correct (chance about 14 %), full size / 60x40 / 30x20 / 15x10: happiness .99 / .99 / .98 / .70; surprise .93 / .95 / .88 / .55; neutral .88 / .88 / .72 / .53; anger .63 / .58 / .49 / .16; fear .49 / .50 / .44 / .12; sadness .71 / .70 / .39 / .11; disgust .53 / .44 / .26 / .11 | Du S, Martinez AM. The resolution of facial expressions of emotion. J Vision 2011;11(13):24. https://pmc.ncbi.nlm.nih.gov/articles/PMC3702732 `[read]` | strong |
| Their summary line | "recognition is only impaired in practice when the image resolution goes below 20 × 30 pixels"; at 15x10 "recognition is no longer possible" (sadness, fear, anger, disgust at chance) | same `[read]` | strong |
| So which survive | Happiness, surprise and neutral survive smallness; sadness and disgust are the first to go (sadness falls from .70 to .39 between 60x40 and 30x20) | same `[read]` | strong |
| These pixels are SAMPLES across the face, not screen pixels | The picture stayed 5.3° x 8° on the retina: the study says how much detail is needed, not how small the face may be in degrees | same `[read]`; the reading is ours | certain |
| Which expressions carry far | Simulated viewing distance 3.3 to 105.6 m; a gradient of recognition over distance; happiness (and, per a later review, surprise) are "distal", readable from far because they live in low spatial frequencies; anger is tied to close range | Smith FW, Schyns PG. Smile through your fear and sadness. Psychol Sci 2009;20(10):1202-1208. Abstract page https://eprints.gla.ac.uk/64201 `[summary]`; distances as reported by Gerhardsson et al. 2015, https://pmc.ncbi.nlm.nih.gov/articles/PMC4488603/ `[secondary]` | strong for the order; weak for the exact metres |
| Size changes how STRONG an expression feels | 71 people; same faces from 13.9° down to 4.3° tall, 400 ms. Distance changed the felt intensity (F = 10.30, p < .0001, effect size 0.18), but only for strong expressions (80 and 100 %); all still rated about "Strong" | Gerhardsson A, Högman L, Fischer H. Viewing distance matter to perceived intensity of facial expressions. Front Psychol 2015;6:944. https://pmc.ncbi.nlm.nih.gov/articles/PMC4488603/ `[read]` | strong |
| Bigger faces draw the eye to the EYES | Faces of 11.9° against 5.95°: large faces got more fixations on the eyes, small faces a wider spread; large faces lowered the threshold for seeing fear (48.2 against 51.3 on the morph scale) | Wang S. Face size biases emotion judgment through eye movement. Sci Rep 2018;8:317. https://pmc.ncbi.nlm.nih.gov/articles/PMC5762907 `[read]` | strong |

### 5b. Identity (whose face is it) against resolution

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| A familiar face needs very little detail | "subjects could recognize more than half of an unprimed set of familiar faces that had been blurred to have equivalent image resolutions of merely 7 × 10 pixels ... and recognition performance reached ceiling level at a resolution of 19 × 27 pixels" (work of Yip and Sinha) | Sinha P, Balas B, Ostrovsky Y, Russell R. Face recognition by humans: nineteen results all computer vision researchers should know about. Proc IEEE 2006;94(11):1948-1962. https://mplab.ucsd.edu/users/marni/Igert/19results_sinha_06.pdf `[read]` | strong (FAMILIAR faces only) |
| The classic block portrait | "high recognition accuracies even with images containing just 16 × 16 blocks" (Harmon and Julesz 1973) | same `[read, quoting the original]` | strong |
| Eyebrows matter as much as eyes for knowing who it is | 50 celebrity photos: erasing the eyebrows hurt recognition more than erasing the eyes; "eyebrows can survive substantial image degradations" because they are large and high in contrast | same, Result 5 (Sadr et al.) `[read]` | strong |
| Line drawings are harder to identify than photos | 47 % of line drawings recognised against 90 % of the photographs in the study they cite; shading and pigment help | same, Result 4 `[read]` | strong (contour-only drawings, not coloured cartoons) |
| The detail band that carries identity | About 8 to 16 cycles across the face; one study finds a single band about 2 octaves wide peaking near 9 cycles per face width | Reviews and studies found in search: https://pmc.ncbi.nlm.nih.gov/articles/PMC2653192 , https://pmc.ncbi.nlm.nih.gov/articles/PMC2603213 `[summary]` | strong for "about 8 to 16"; I did not read the originals |

### 5c. Cartoon and schematic faces

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Simplified faces are read FASTER than photographs | Masked faces, 47 people, four choices (happy, disgusted, shocked, neutral). Mean accuracy at 16.7 / 33.3 / 50 / 66.7 ms: full cartoon 84 / 92 / 94 / 95 %; rotoscoped 51 / 69 / 75 / 77 %; photograph 27 / 42 / 59 / 70 %. (Averages over the four expressions taken from the paper's table) | Kendall LN, Raffaelli Q, Kingstone A, Todd RM. Iconic faces are not real faces. Cogn Res Princ Implic 2016;1:19. https://pmc.ncbi.nlm.nih.gov/articles/PMC5256461 `[read]` | strong |
| Why: two separate helps | Higher contrast and lower feature complexity EACH raised accuracy, and they did not interact | same `[read]` | strong |
| With time to look the gap closes | At 500 ms: cartoon 98.2 %, rotoscoped 93.4 %, photo 94.0 % | same `[read]` | strong |
| The mouth carries happiness in cartoon faces | Mouth alone .96 against whole face .97; without the mouth happiness fell to .28 | Zhang S, Liu X, Yang X, et al. The influence of key facial features on recognition of emotion in cartoon faces. Front Psychol 2021;12:687974. https://www.frontiersin.org/articles/10.3389/fpsyg.2021.687974/full `[read]` | strong |
| The eyebrows carry sadness in cartoon faces, but no single part is enough | Whole sad face .76 to .77; any single feature .56 or less. Eyebrows alone kept the felt strength of sadness (6.07 against 6.44), the other parts did not | same `[read]` | strong (happy, sad and neutral only; anger and fear not tested) |

### 5d. Where is the face looking?

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Gaze direction can be read up to a cliff, then not at all | "sensitivity to gaze deviation is unaffected by viewing distance, up to a certain critical distance. Beyond this distance, performance gets rapidly worse". Life-size-equivalent faces: critical distance about 15 m at 1,000 ms and about 8 m at a 20 ms flash; smallest eye turn seen 0.8° and 1.3° | Watt R, Craven B, Quinn S. A role for eyebrows in regulating the visibility of eye gaze direction. Q J Exp Psychol 2007;60(9):1169-1177. https://dspace.stir.ac.uk/bitstream/1893/1679/1/Watt6.pdf `[read]` | strong in pattern; weak in the exact metres (2 observers per experiment, photographs) |
| Turned into an angle | A human iris is about 12 mm wide (from memory, unverified): about 2.7 arcmin at 15 m and about 5 arcmin at 8 m. So the coloured disc of the eye needs roughly 3 arcmin with time to look and 5 arcmin at a glance, with white visible on both sides of it | our conversion of the row above | our guess |
| Lowered eyebrows and short looks shrink that range; raised eyebrows extend it | Lowered brows cut the critical distance but not the accuracy inside it | same paper `[read]` | strong |
| Why | The gaze signal dies when the eye can no longer separate the two white areas either side of the iris | same paper (their model) `[read]` | strong |
| Close up, gaze is judged very finely | Threshold about 30 arc seconds of displacement for a live person | Symons LA, Lee K, Cedrone CC, Nishimura M. What are you looking at? Acuity for triadic eye gaze. J Gen Psychol 2004;131(4):451-469. https://pmc.ncbi.nlm.nih.gov/articles/PMC2564292 `[abstract via summary]` | strong |
| "Looking at me" is a wide cone, not a line | Cone of direct gaze 12.9° wide on a virtual head with normal vision, 11.3° through 3 dioptres of blur (blur narrowed it slightly, judgements did not fail) | Hecht H, Hörichs J, Sheldon S, Quint J, Bowers A. Atten Percept Psychophys 2015;77(7):2399-2408. https://pmc.ncbi.nlm.nih.gov/articles/PMC4607583 `[read]` | strong |

### 5e. Faces and attention

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| The eye goes to a face almost at once | Saccades toward faces can start about 100 ms after a picture appears | Crouzet SM, Kirchner H, Thorpe SJ. Fast saccades toward faces: face detection in just 100 ms. J Vision 2010;10(4):16 `[summary, cited by https://www.bu.edu/ballab/pubs/Campbell2023.pdf]` | strong |
| Pictures with faces get more likes | On about 1 million Instagram photos (2014): 38 % more likely to get likes, 32 % more likely to get comments; the summaries I found name number, age and gender of faces as not mattering or mattering little, and say nothing on SIZE | Bakhshi S, Shamma DA, Gilbert E. Faces engage us. CHI 2014. University news page https://www.news.gatech.edu/news/2014/03/20/face-it-instagram-pictures-faces-are-more-popular `[summary]` | strong as a correlation on photos; not evidence for video |
| "A face should fill X % of the frame" | No primary source found for any figure | marketing pages | weak (folklore) |

Not known / not found

- A smallest face in DEGREES for reading an expression: not found. Du and Martinez vary samples, not angle. Multiplying their 20 to 30 samples across the face by the 1 arcmin the eye resolves gives a floor of about 20 to 30 arcmin of face width for a photograph (our guess; a floor, not a comfortable size).
- Any test of outlined cartoon faces against SIZE (Kendall varied time, not size, and does not report degrees).
- The smallest face that still draws the first look in a scene: not found.
- Smith and Schyns' own table by distance (paywalled; the university repository refuses this tool); Yang, Shafai and Oruc 2014 on face size (found only as a citation).
- Emoji minimum size: no study found.
- Where I looked: PMC, Journal of Vision, Stirling, Glasgow and UEA repositories, Frontiers, search engines.

---

## 6. Small things: detection, recognition, thin lines

### 6a. The Johnson criteria (military night-vision work, NOT cartoons)

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| The four steps, for 50 % of observers | Cycles across the target's smallest dimension: detection 1.0 ± 0.25; orientation 1.4 ± 0.35; recognition 4.0 ± 0.8; identification 6.4 ± 1.5 | Johnson J. Analysis of image forming systems. Image Intensifier Symposium, Ft. Belvoir, 1958, 244-273 (AD 220160); table as reproduced in Sandia National Laboratories, History and Evolution of the Johnson Criteria, SAND2015-6368. https://www.osti.gov/servlets/purl/1222446 `[read, quoting the original]` | certain (as the criteria); weak for our pictures |
| In pixels | 1 cycle (one line pair) = 2 pixels, so 2 / 3 / 8 / 13 pixels across the smallest dimension, and only half the observers succeed | https://en.wikipedia.org/wiki/Johnson%27s_criteria `[read]` (the "2 pixels" rule); doubling is ours | strong |
| What they were for | "a simplification of a very complex system"; "merely a way to roughly quantize the problem of detection, and were not initially expected to be used outside the Night Vision Equipment Branch" | Sandia report, same URL `[read]` | certain |
| Limits | Meant for noisy, low-contrast, real vehicles and people. An outlined, coloured, high-contrast drawing is easier to see but asks more (which person, which mood) | our reading | our guess |

### 6b. Icons and symbols: what size?

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Car displays (a glance task): symbol inside an icon | "optimum visual angle = 1.43 degrees (85 arcmin.); minimum visual angle = 0.69 degrees (41 arcmin.)"; a text label in an icon: optimum 24 arcmin, minimum 16 arcmin | FHWA, In-Vehicle Display Icons and Other Information Elements, Vol. I: Guidelines, FHWA-RD-03-065, chapter 3. https://www.fhwa.dot.gov/publications/research/safety/03065/03.cfm `[summary]` (the page returned an error to me; two separate searches gave the same figures) | strong |
| Same guideline, details inside the symbol | A significant detail at least "3" and a line at least "2" units; the search summary prints "degrees", which cannot be right for a 0.69° symbol: almost surely 3 and 2 ARC MINUTES | same `[summary]`; the correction is ours | weak until read |
| Computer icons: too small slows the search | "Icons smaller than 0.7 degrees resulted in significantly raised search times"; one fixation takes in about 25 icons (5 x 5); a gap of one icon preferred, no gap to be avoided | Lindberg T, Näsänen R. The effect of icon spacing and size on the speed of icon processing in the human visual system. Displays 2003;24(3):111-120. DOI 10.1016/S0141-9382(03)00035-0 `[abstract via summary]` | strong |
| Symbols and single coloured characters in the ANSI standard | A single coloured character or symbol at least 30 arcmin; character strings that must be told apart by colour at least 20 arcmin | ANSI/HFES 100-2007, 7.2.6.2 (see 2d) `[read]` | certain |
| FAA symbols | at least 1/200 of the viewing distance (17 arcmin) | see 2d `[read]` | certain |
| THE ABSOLUTE FLOOR, MEASURED ON REAL PHONES (black on white, looked at one by one, good eyes) | At 31.5 to 35 cm: well-differentiated icons 0.7 mm; similar icons 1.0 mm (260 ppi) to 0.7 mm (800 ppi); finely detailed icons 1.5 to 1.25 mm; capital letters (Roboto) 1.0 to 1.1 mm. At this distance 1 arcmin = about 0.1 mm, so about 7, 10, 12 to 15 and 10 to 11 arcmin | Ledermann F. Empirical assessment of minimum dimensions for cartographic symbology on modern smartphone displays. PhD thesis, TU Wien 2022, Table 8.1. https://repositum.tuwien.at/handle/20.500.12708/139892 `[read]` | strong (lab, unlimited looking, maximum contrast: a floor, never a target) |
| Same, icons from a set of 700 | Over 98 % correct at 1.25 mm or larger; over 94 % at 0.7 mm on sharp screens; counting icons on a map only about 90 % even at 1.25 mm. The author advises adding 25 % as a safety margin | Ledermann F. Minimum dimensions for cartographic point symbols on mobile phone screens. Abstr ICA 2022;5:110. https://ica-abs.copernicus.org/articles/5/110/2022/ica-abs-5-110-2022.pdf `[read]` | strong |
| Pixel density barely matters any more | Going from 260 to 800 ppi gives "a few percentage points" or symbols about 1.2 to 1.5 times smaller | Ledermann 2022 thesis, 8.1 `[read]` | strong |
| WCAG and APCA | WCAG 3:1 contrast, no size; APCA solid icons no smaller than about 5.5 px at Lc 30 | see section 4 | as there |

### 6c. Thin lines and gaps

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| The eye can DETECT an absurdly thin line | The just-seen width of a single dark line runs from "about 10 minutes at the lowest illuminations to 0.5 second at the highest illuminations", 1,200 to 1. At the limit its shadow on the retina is "very nearly 1 per cent" darker than its surround | Hecht S, Mintz EU. The visibility of single lines at various illuminations and the retinal basis of visual resolution. J Gen Physiol 1939;22(5):593-612. https://pmc.ncbi.nlm.nih.gov/articles/PMC2142007 `[abstract]` | strong |
| Why a hairline looks grey, not black | A line narrower than the eye's own blur (about 1 arcmin) is not seen as thinner but as FAINTER: width turns into contrast. So a thin outline fades with every loss of contrast (sun, dim screen, compression) | our reading of Hecht and Mintz and of the 50 to 60 cycles per degree limit in section 3 | our guess (standard optics) |
| Narrowest line for judging a line as a line, on phones | 0.11 to 0.15 mm to tell dash patterns; 0.2 mm to tell one line width from another (about 1.2 to 1.5 and 2 arcmin) | Ledermann 2022, Table 8.1 `[read]` | strong (black on white) |
| Smallest gap between two parallel lines | 0.12 to 0.15 mm (about 1.2 to 1.5 arcmin). COUNTING parallel lines is harder: performance dropped at a 0.25 mm gap and was only 80 to 93 % at 0.75 mm | same `[read]` | strong |
| Detail inside a line or shape (an arrow head, a stripe) | "three minutes of arc (~0.3 mm at 30 cm viewing distance) as minimum width" for its direction to be read | same, 8.1 `[read]` | strong |
| Two line weights must differ clearly | The heavier line at least 1.5 times the lighter one for reliable telling apart (1.25 times was not enough) | same, study 3, task 4 `[read]` | strong |
| Print cartography's old rules agree | Line 0.05 to 0.1 mm, gap 0.25 mm at reading distance; the Swiss guide warns that such limits are "not advisable" for important objects | quoted in the same thesis (Arnberger and Kretschmer 1975; Swiss Society of Cartography 1980) `[secondary]` | strong |
| The textbook limit for a gap | 1 arcmin (20/20) | section 2a | certain |

### 6d. How many pixels does a PICTURE need?

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| The gist of a place survives tiny pictures | 32 x 32 colour pixels are enough to name the kind of scene; at that size people also named four to five objects with about 80 % accuracy, some of which could not be recognised when cut out alone | Torralba A. How many pixels make an image? Vis Neurosci 2009;26(1):123-131. DOI 10.1017/S0952523808080930. https://www.cambridge.org/core/journals/visual-neuroscience/article/how-many-pixels-make-an-image/2BB39816DCE8EC151C68AC3242A71C48 `[abstract]` | strong |
| So context does much of the work | A thing in its expected place can be far smaller than the same thing alone | same, our reading | strong |

Not known / not found

- A study of OUTLINE width in cartoons (how thick an ink line must be to read as a solid contour on a phone): not found.
- ISO 9241 and ISO 7000-family icon sizes (paywalled); ISO 15008 symbol size (paywalled).
- The original 1958 Johnson paper (only its table in the Sandia history).
- Where I looked: OSTI, FHWA, TU Wien, ICA, PMC, Cambridge, search engines.

---

## 7. Motion: how fast may things move, and what 30 frames a second does

### 7a. How well the eye follows a moving thing

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Eyes need time to start following | About 155 ms from the start of a movement to the start of smooth following; once following, corrections take about 67 ms | Tavassoli A, Ringach DL. Dynamics of smooth pursuit maintenance. J Neurophysiol 2009;102(1):110-118. https://pmc.ncbi.nlm.nih.gov/articles/PMC2928002 `[read]` | strong |
| Following is good for slow targets | In the range tested there (2 to 16 degrees a second) following did not get worse with average speed | same `[read]` | strong |
| Usual textbook band | Eye speed is 90 to 100 % of target speed below about 20 degrees a second | review-level statement in search results `[summary]` | strong |
| The upper limit, best case | Following at about 90 % of target speed is possible up to about 90 degrees a second, for simple PREDICTABLE targets | Meyer CH, Lasker AG, Robinson DA. The upper limit of human smooth pursuit velocity. Vision Res 1985;25(4):561-563. DOI 10.1016/0042-6989(85)90160-9 `[summary]` | strong (does not carry over to a surprise movement in a cut) |
| Detail is lost as speed rises | Smallest readable detail grows with the CUBE of speed: Y = a + b x³ (x = target speed; tested up to 170 degrees a second). The cause is imperfect following, so the picture slides on the retina | Ludvigh E, Miller JW. Study of visual acuity during the ocular pursuit of moving test objects. J Opt Soc Am 1958;48:799-802 `[secondary]` | strong (shape of the curve); a and b were not found |
| A short movement cannot be followed | From the 155 ms start time: anything that is over in 5 frames at 30 fps is finished before the eye has begun to follow it | our arithmetic | our guess |

### 7b. Reading moving text

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Drifting single lines can be read as fast as static text, with practice and nothing else to watch | The classic reading tests drift lines of text across a screen, faster and faster; best rates for letters 0.3° to 1° in size (height or width measured as in section 2) | Legge GE, Pelli DG, Rubin GS, Schleske MM. Psychophysics of reading I. Vision Res 1985;25:239-252. https://experts.umn.edu/en/publications/psychophysics-of-reading-i-normal-vision/ `[abstract via summary]` | strong |
| Scrolling text costs preview | Readers of scrolling text take in less of the coming words, because following the text uses attention | Harvey H and colleagues, perceptual span in scrolling text, 2019 (Royal Holloway) `[summary]` | strong |
| Letters filmed by a moving camera, 24 against 48 and 60 fps | Number plates in a cinema: at 0.5 m/s all frame rates near the maximum; at 1.5 m/s viewers at 24 fps were AT CHANCE and improved up to 60 fps; at 2.1 m/s nobody could read at any rate. Shutter angle mattered little (68 viewers) | Marianovski M, Wilcox LM, Allison RS. Evaluation of the impact of high frame rates on legibility in S3D film. https://www.eecs.yorku.ca/~rallison/papers/marionovski%20hfr.pdf `[read]` | strong (speeds are camera speeds, not degrees a second) |
| Practical reading | Text that must be read should be still, or creep, while it is read | our reading of all of the above | our guess |

### 7c. What a phone screen does to a moving edge (sample-and-hold blur)

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| The mechanism | The eye glides on while the frame stands still, so "the discrete image [smears] across the retina for the duration of the presentation interval"; "The magnitude of the blur is proportional to the duration of each image presentation" | Johnson PV, Kim J, Hoffman DM, Vargas AD, Banks MS. Motion artifacts on 240-Hz OLED stereoscopic 3D displays. J Soc Inf Disp 2015;22(8):393-403. https://escholarship.org/uc/item/7vc8b2tx `[read]` | certain |
| The formula | Smear width = speed x hold time. In pixels: pixels moved per frame x share of the frame time that the picture is lit (1.0 on ordinary phone screens) | follows directly from the row above | certain |
| It is an OLED problem too | OLED pixels switch in under 0.3 ms (LCD: about 4 to 9 ms), yet OLED still smears, "due to the sample-and-hold property of OLED and LCD displays" | same `[read]` | certain |
| Share of LCD blur caused by holding the picture | Holding 70 %, slow pixels 30 % | Pan H, Feng XF, Daly S. Quantitative analysis of LCD motion blur and performance of existing approaches. SID Digest 2005, 51.4. DOI 10.1889/1.2036316 `[abstract via summary]` | strong |
| Original display study | Kurita T. Moving picture quality improvement for hold-type AM-LCDs. SID Digest 2001;32:986-989 (35.1); later review by the same author: "A smaller temporal aperture and/or higher frame rate can improve the dynamic response and motion image quality" | https://www.jstage.jst.go.jp/article/itej/64/7/64_7_1054/_article/-char/en `[abstract]` | strong |
| Hold time of 30 fps video | 33.3 ms, on a 60 Hz AND on a 120 Hz phone: the same picture is simply shown 2 or 4 times | arithmetic | certain |
| A faster phone does not repair 30 fps | "There was no significant difference between double and quadruple flash with 30-Hz capture"; how smooth motion looks depends mainly on how many NEW pictures a second there are | Johnson 2015 `[read]` | strong |
| "1 ms of persistence = 1 pixel of blur at 1,000 pixels a second" | The same formula in other words | Blur Busters, a secondary explainer; page refused to load: from memory, unverified | strong (arithmetic) |

### 7d. Judder: when steps are seen as steps

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Two cases | Eye resting on something else: the moving thing jumps in steps of (speed / frame rate) and shows judder. Eye following it: blur instead. "Generally, subjects were more sensitive to motion artifacts in the stationary condition" | Johnson 2015 `[read]` | certain |
| Step size is what counts | There is "a fixed spatial displacement between image updates that acts as a threshold" beyond which motion breaks up | Johnson 2015, citing Bex and colleagues 1995 `[read, quoting another study]` | strong |
| How big a step? The classic motion limit | The short-range motion system links steps up to about 15 arcmin; it fades slowly rather than stopping, and grows with the size of the thing | Braddick O. A short-range process in apparent motion. Vision Res 1974;14:519-527, as cited in Bischof and Di Lollo 1990 and 1991 `[summary]` | debated (random dot patterns seen centrally; a large, smooth figure tolerates more) |
| Even 60 pictures a second is not perfect | Artefacts "generally visible in the range of 10-20 deg/s when the capture rate is 60 Hz" (that is a step of 10 to 20 arcmin) | Johnson 2015 `[read]`; step size is our division | strong |
| If the same step applies at 30 fps | 5 to 10 degrees a second | our arithmetic from the row above; they found lower limits at 30 Hz but the figures are only in a graph | our guess |
| Judder at 24, 30, 60, 120 pictures a second, for camera pans of 2, 3, 4.7 and 6.6 degrees a second | Little seen at 60 and 120; "high judder" at 30; stronger still at 24. It grows roughly in line with pan speed and with the LOGARITHM of brightness (2.5, 10, 40 cd/m² tested). Contrast, shutter angle and direction did not matter significantly | Chapiro A, Atkins R, Daly S. A luminance-aware model of judder perception. ACM Trans Graph 2019. https://iheartla.github.io/heartdown/CaseStudies/static/gallery_res/Judder/judder.html (reproduction of the paper) `[read]` | strong |
| Why this matters on a bright phone | Phones are several times brighter than the 40 cd/m² tested, so the same pan judders more on a phone than in a cinema | our extrapolation | our guess |
| Edge flicker | Lower contrast or brightness raises the speed at which edges start to flicker | Larimer J, Feng C, Gille J, Cheung V (NASA Ames), follow-up to Larimer, Gille, Wong 2001. https://ntrs.nasa.gov/citations/20060007566 `[read]` (three observers) | strong |
| The theory | "Window of visibility": stepped motion looks smooth when the extra signals made by the steps fall outside what the eye can see; higher speed or lower frame rate brings them inside | Watson AB, Ahumada AJ, Farrell JE 1986, as explained in Johnson 2015 `[read, secondary]` | certain |
| Film's "7 second rule" | "pan no faster than a full image width every seven seconds, otherwise judder will become too detrimental"; for cinema viewing, 24 fps, 180° shutter; swish pans are outside the rule | RED, camera panning speed. https://www.reddigitalcinema.com/red-101/camera-panning-speed `[read]`. The American Society of Cinematographers' manual is often named as the origin: from memory, unverified | weak (a rule of thumb; not a measurement) |
| Normal television is far faster than that | Household and broadcast study: under 10 degrees a second in 40 % of scenes, 10 to 20 in 30 %, 20 to 40 in 30 % | Japanese study quoted in Johnson 2015 `[secondary]` | strong |

### 7e. After a cut: when can the viewer see again?

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Deciding on an eye movement | 175 to 200 ms; the movement itself: 30 ms for 2°, 40 to 50 ms for 5°. Nothing new is taken in during it | Rayner K. Eye movements and attention in reading, scene perception, and visual search. Q J Exp Psychol 2009;62(8):1457-1506. DOI 10.1080/17470210902816461 `[read]` | certain |
| Viewers come back together after a cut | Gaze is scattered right after a cut and gathers again "about ten frames after each cut (~333 ms)" | Loschky LC, Larson AM, Magliano JP, Smith TJ. What would Jaws do? PLoS One 2015;10(11):e0142474. https://pmc.ncbi.nlm.nih.gov/articles/PMC4659561 `[read]` | strong |
| Linked shots are found faster | First eye movement to the followed video was 23 ms faster when the picture after the cut had similar colours, and 9 ms faster for a cut inside the same scene (42 viewers, 212 cuts) | Valuch C, Ansorge U, Buchinger S, Patrone AR, Scherzer O. The effect of cinematic cuts on human attention. ACM TVX 2014. https://csc.univie.ac.at/paper/ValAnsBucPatSch14.pdf `[read]` | strong (small effect) |
| Good cuts go unseen | "A quarter of edits joining two viewpoints of the same scene were undetected"; a third when the cut coincides with a sudden movement | Smith TJ, Henderson JM. Edit blindness. J Eye Mov Res 2008;2(2):6. https://bop.unibe.ch/JEMR/article/view/2264 `[abstract]` | strong |
| So a word that starts on the cut | is first looked at about 0.2 to 0.35 s later if the eyes are elsewhere; at once if it sits where the eyes already are | our sum of the rows above | our guess |

### 7f. Flashes (photosensitive epilepsy): the hard limits

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| What counts as a flash | "a pair of opposing changes in luminance (i.e. an increase in luminance followed by a decrease, or a decrease followed by an increase)" of 20 cd/m² or more, when the darker picture is below 160 cd/m² (peak white taken as 200 cd/m²) | ITU-R BT.1702-3 (11/2023), Annex 1, guideline 1. https://www.itu.int/rec/R-REC-BT.1702 `[read]` | certain |
| What is allowed | "Isolated single, double, or triple flashes are acceptable". Not allowed: more than three flashes in any one second AND together more than 25 % of the screen | same `[read]` | certain |
| Safe spacing | Flashes whose starts are 334 ms or more apart (60 Hz countries; 360 ms at 50 Hz) are acceptable "irrespective of their brightness or screen area" | same `[read]` | certain |
| Red | "a transition to or from a saturated red is also potentially harmful", whatever the brightness | same `[read]` | certain |
| Fast cuts count too | "Rapidly changing image sequences (for example, fast cuts) are provocative if they result in areas of the screen that flash" | same `[read]` | certain |
| Long runs | Flashing for more than five seconds "might constitute a risk even when it complies" | same `[read]` | strong |
| Stripes | More than five light-dark pairs of clear stripes: still ones over 40 % of the screen, or changing ones over 25 %. Stripes that flow smoothly one way are exempt | same, Attachment 1 (informative) `[read]` | strong |
| The web version | "Web pages do not contain anything that flashes more than three times in any one second period, or the flash is below the general flash and red flash thresholds." General flash: opposing changes of 10 % or more of maximum relative luminance with the darker picture below 0.80. Red flash: opposing changes with a saturated red. Small enough if under a quarter of any 10° of view | WCAG 2.2, 2.3.1. https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html `[read]` | certain |
| Our 2 to 4 frame white or gold flash | One flash (up, then down) = 1. It passes both rules by itself. Four within one second over a quarter of the picture would fail | our reading | strong |
| On a phone the "quarter of 10°" rule | A phone picture is about 10° wide and more than 10° tall (section 1), so a full-frame flash is always "large" | our reading | strong |

### 7g. Movement that pulls the eye

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Things that move or grow toward us capture attention even when they do not matter; things that shrink away did not in the first study | "translating and looming stimuli" capture, receding do not | Franconeri SL, Simons DJ. Moving and looming stimuli capture attention. Percept Psychophys 2003;65(7):999-1010. https://www.kellogg.northwestern.edu/faculty/research/detail/2003/moving-and-looming-stimuli-capture-attention `[abstract via summary]` | strong |
| Is it the movement or its START? | Abrams and Christ: the start of movement does the capturing; Franconeri and Simons answered that a start is not needed; a 2009 study found growing and shrinking equal | same search `[summary]` | debated |
| A sudden appearance captures attention | Yantis S, Jonides J 1984, cited throughout this literature `[secondary]` | strong |
| So a pop of 3 to 6 frames (100 to 200 ms) | is over before the eye arrives (about 200 ms): the viewer sees THAT something appeared, and then the finished word. It is not "missed", but the shape of the pop itself is seen only from the corner of the eye | our reasoning | our guess |

Not known / not found

- The size of step (in arcmin) at which a drawn, outlined cartoon figure starts to stutter at 30 fps: no study found. The 10 to 20 arcmin above is the nearest evidence.
- Reading speed of scrolling text in degrees a second, and the constants in Ludvigh and Miller's formula: not found.
- The median time of the first eye movement after a cut in Valuch 2014 is only in a graph.
- BBC white paper WHP 209 and EBU reports on higher frame rates: not opened. Ofcom's own flashing-images note (gn_flash.pdf) refused to load; ITU-R BT.1702 holds the same kind of limits. The Harding test is commercial software that applies such limits (from memory, unverified).
- Where I looked: PMC, eScholarship, NASA NTRS, ITU, W3C, J-STAGE, RED, University of Vienna, search engines.

---

## 8. Time on screen

### 8a. How fast people read

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Silent reading, adults, English | 238 words a minute for non-fiction, 260 for fiction (190 studies, 18,573 people) = about 4 to 4.3 words a second. Reading aloud: 183 | Brysbaert M. How many words do we read per minute? J Mem Lang 2019;109:104047. https://www.bps.org.uk/research-digest/most-comprehensive-review-date-finds-average-persons-reading-speed-slower `[abstract via summary]` | certain |
| The popular "300 words a minute" | "unrealistic for the majority of people" | same `[summary]` | strong |
| Eye pauses while reading | 225 to 250 ms per pause; jumps of 7 to 9 letters; words of 2 to 3 letters are looked at only about 25 % of the time, words of 8 or more almost always | Rayner 2009, Table 1 (see 7e) `[read]` | certain |
| Short isolated phrases | No agreed rate found. A single glanced word needs under 0.2 s to be recognised in good conditions (section 2, Dobres 2016), but the cost of FINDING it (0.2 to 0.35 s, section 7e) comes on top | sections 2 and 7 | our guess |

### 8b. Subtitle practice: minimum time

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Netflix | "Minimum duration: 5/6 (five-sixths) of a second per subtitle event (e.g. 20 frames for 24fps)" (= 25 frames at 30 fps); "Maximum duration: 7 seconds per subtitle event"; "2 lines maximum" | Netflix Timed Text Style Guide, General Requirements. https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617 `[read]` | certain |
| BBC | about 0.33 to 0.375 seconds a word (160 to 180 words a minute); aim for about 0.3 seconds a word at the least, so 1.2 s for four words | BBC subtitle guidelines as quoted by https://gameaccessibilityguidelines.com/ and https://clevercast.com/bbc-subtitling-guidelines `[summary, secondary]`; the BBC page itself could not be opened | strong |
| What viewers liked, measured by the BBC | About 175 words a minute felt right in 30 s test clips from 90 to 230; 230 "too fast", 115 "too slow". In the real clips, faster was accepted | Sandford J. How fast should subtitles be? BBC R&D, 2015. Read on a copy, https://bbcbreakingnews.pages.dev/rd/blog/2015-09-how-fast-should-subtitles-be (a mirror, not the BBC's own address) `[read, the first sentence only; the last one is from memory, unverified]` | strong |
| The "six second rule" | A full two-line subtitle (2 x 32 = 64 characters) for six seconds = about 12 characters a second, 140 to 150 words a minute. The researchers most often cited for it wrote that nobody seems to know how it was arrived at | d'Ydewalle and colleagues 1987, d'Ydewalle and Muylle, as quoted by Szarkowska and Gerber-Morón. https://pmc.ncbi.nlm.nih.gov/articles/PMC6007935 and related papers `[summary]` | weak (custom, not a limit of the eye) |
| It is too slow today | Six seconds is "unnecessarily long for modern viewers": at 12 characters a second about two of three subtitles were read AGAIN; at 20 about one in five | Szarkowska A, Gerber-Morón O. Viewers can keep up with fast subtitles. PLoS One 2018;13(6):e0199331, same URL `[read]` | strong |

### 8c. One word at a time (what our captions do)

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Comprehension holds to about 350 words a minute | 209 people, six groups: no significant loss at 250, 300 and 350; significantly lower at 400 and 450. Text alone, no picture to watch | Di Nocera F, Ricciardi O, Juola JF. Rapid serial visual presentation: degradation of inferential reading comprehension as a function of speed. Int J Hum Factors Ergon 2018;5(4):293-303. https://iris.uniroma1.it/retrieve/e3835320-f382-15e8-e053-a505fe0a3de9/Di-Nocera_Rapid_2018.pdf `[read]` | strong |
| Those were the ADVERTISED speeds | The app paused at punctuation, so its "350" was really 265 and its "250" really 195 words a minute | same, table `[read]` | strong |
| Even at 250, detail suffers | Literal comprehension lower than with normal text; more visual fatigue and fewer blinks | Benedetto S and colleagues. RSVP in reading: the case of Spritz. Comput Human Behav 2015 `[summary; the 250 figure read in Di Nocera 2018]` | strong |
| Single sentences can be far faster | Recall of a sentence "still excellent" at 12 words a second (720 a minute); does not last over paragraphs | Potter's work, quoted by Primativo S and colleagues, PLoS One 2016 `[summary, secondary]`; the last clause is from memory, unverified | debated |
| No free lunch | It is "unlikely that readers will be able to double or triple their reading speeds" and still understand as well | Rayner K, Schotter ER, Masson MEJ, Potter MC, Treiman R. So much to read, so little time. Psychol Sci Public Interest 2016;17(1):4-34. https://www.psychologicalscience.org/publications/speed_reading.html `[abstract via summary]` | certain |
| So at a narrator's pace | A narrator speaks about 150 to 180 words a minute, half the limit above. Speed is not the problem of word-by-word captions; having to watch them all the time is (next table) | our reading | strong |

### 8d. Word-by-word against phrase captions, with a picture to watch

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| THE CLOSEST STUDY WE FOUND: 1, 6 or 12 words at a time, at 140, 180 and 240 words a minute | One word at a time made the VIDEO harder to follow (neutral at 140, "difficult" at 180 and 240), felt too fast at every speed, and was liked less than 6 or 12 words (p < .01 or better). 6 and 12 did not differ. Deaf and hard-of-hearing students, no sound; opinions, not test scores | Glasser A, Garcia J, Hwang C, Vogler C, Kushalnagar R. Effect of caption width on the TV user experience by deaf and hard of hearing viewers. W4A 2021. https://par.nsf.gov/servlets/purl/10253921 `[read]` | strong for viewers WITHOUT sound; weak for hearing viewers |
| Its authors' own explanation | The need "to split attention between the captions and video"; single words may suit "very short texts when split attention is not an issue" | same `[read]` | strong |
| Highlighting the word being spoken | 49 learners of English, clips of 2 to 3 minutes: plain captions ranked first for understanding and enjoyment; timed highlights added distraction; showing ONLY timed key words was worst (liking 3 of 7 against 7) | Useful but Distracting: keyword highlights and time-synchronization in captions for language learning, 2023. https://ar5iv.labs.arxiv.org/html/2307.05870 `[read]` | strong for learners; weak for native speakers of a short clip |
| Phrase breaks help | Subtitles broken at natural phrases are easier to process | Gerber-Morón and Szarkowska, line-break studies `[summary]` | strong |
| Do word-by-word captions raise viewing time? | Claimed everywhere by caption tools. No controlled study found | search | folklore, so: weak |

### 8e. Pictures: seeing the gist against seeing the details

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| The kind of place | 75 % correct after 19 to 67 ms, then masked; best performance reached at about 100 ms | Greene MR, Oliva A. The briefest of glances. Psychol Sci 2009;20(4):464-472. https://pmc.ncbi.nlm.nih.gov/articles/PMC2742770 `[read]` | certain |
| Free description after 27 to 500 ms | One first look (they use 107 ms) already gives much of the scene; 500 ms allows "a few saccades" and adds detail | Fei-Fei L, Iyer A, Koch C, Perona P. What do we perceive in a glance of a real-world scene? J Vis 2007;7(1):10. https://cs.stanford.edu/groups/vision/documents/Fei-Fei_GistJoV2007.pdf `[read in part]` | strong |
| "The brain understands a picture in 13 ms" | People could say, better than chance, whether a NAMED kind of picture had been in a stream at 13 ms each | Potter MC, Wyble B, Hagmann CE, McCourt ES. Detecting meaning in RSVP at 13 ms per picture. Atten Percept Psychophys 2014;76:270-279. https://dspace.mit.edu/handle/1721.1/107157 `[summary]` | debated |
| The answer to it | With better covering pictures in between, detection failed at 27 ms | Maguire JF, Howe PDL. Failure to detect meaning in RSVP at 27 ms per picture. Atten Percept Psychophys 2016. DOI 10.3758/s13414-016-1096-5 `[title and summary]` | strong |
| How long an eye pause lasts on a scene | 260 to 330 ms on still scenes | Rayner 2009, Table 1 `[read]` | certain |
| On moving video | Longer pauses, smaller jumps and more agreement between viewers than on stills (54 people, 18 clips) | Dorr M, Martinetz T, Gegenfurtner KR, Barth E. Variability of eye movements when viewing dynamic natural scenes. J Vis 2010;10(10):28 `[summary]`; means not found | strong |

### 8f. The price of looking at a caption

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Caption to face and back | Jump 40 to 50 ms each way for about 5°, a pause of 200 to 330 ms at each end. One round trip = about 0.5 to 0.7 s, during which the other place is seen only from the corner of the eye | sum of Rayner 2009 values | our guess (sound arithmetic) |
| Share of a subtitle's time spent on it | 40 to 67 % (Hungarian film, 12 to 20 characters a second); 39 to 58 % (English film). The faster the subtitle, the larger the share | Szarkowska and Gerber-Morón 2018 `[read]` | strong |
| Eyes on the subtitle for | about 1.1 to 1.6 s (foreign film) and 0.85 to 1.4 s (English film) per subtitle | same `[read]` | strong |

Not known / not found

- Any controlled test of word-by-word against phrase captions on short vertical video with sound on, for hearing viewers. This is the biggest gap for us.
- The BBC guideline's own text; Potter's 1980s papers; mean pause length while watching films or phone video.
- A thesis on subtitle design in short videos exists (Utrecht University, https://studenttheses.uu.nl/handle/20.500.12932/46814); its page refused to load. Its summary says viewing patterns differ from those for wide video.
- Where I looked: PMC, PubMed, NSF, arXiv, Netflix, university repositories, search engines.

---

## 9. How many things at once

### 9a. Capacity: how many separate things a viewer can hold or follow

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Visual working memory | About 4 objects. Features come along with their object: "sixteen individual features" were kept when spread over four objects | Luck SJ, Vogel EK. The capacity of visual working memory for features and conjunctions. Nature 1997;390:279-281. https://www.doi.org/10.1038/36846 `[summary of the abstract]` | strong for about 4 simple objects; the "features are free" part is disputed (from memory, unverified) |
| Short-term memory in general | 3 to 5 chunks on average; Miller's seven is called "a rough estimate and a rhetorical device" | Cowan N. The magical number 4 in short-term memory. Behav Brain Sci 2001;24:87-114. https://pubmed.ncbi.nlm.nih.gov/11515286/ `[summary of the abstract]` | strong |
| Seeing "how many" without counting (subitizing) | Up to about 4 items. Up to there each extra item costs 40 to 100 ms; beyond it, counting costs 250 to 350 ms an item | Trick LM, Pylyshyn ZW 1994, figures as repeated in later reviews; for example https://link.springer.com/article/10.3758/s13414-011-0135-5 `[summary, secondary]` | strong |
| So a counted thing on screen | Six objects need roughly two extra counting steps, about 0.5 to 0.7 s more than four, before the viewer can be sure there are six | our arithmetic on the row above | our guess |
| Following moving things | About 4 targets among about 10 identical moving items | Pylyshyn ZW, Storm RW. Spatial Vision 1988;3:179-197 `[summary, secondary]` | strong |
| Faster movement lowers that number | The top speed at which targets can be tracked falls as the number of targets rises, so "4" is not a fixed limit | Alvarez GA, Franconeri SL. How many objects can you track? J Vis 2007;7(13):14. https://visualcognition.psych.northwestern.edu/publications/AlvarezTracking2007.pdf `[summary]` | debated (fixed slots or a shared resource) |

Reading this for a video: these are laboratory numbers for simple shapes with nothing else to do. A viewer who is also listening and reading captions has less to spare. How much less was not found, so any limit below 4 (for example "two fresh things besides the caption") is a sensible craft choice, not a measured number.

### 9b. Reading while watching

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Share of a subtitle's time spent looking at the subtitle | 40 to 67 % (Hungarian film) and 39 to 58 % (English film), higher when the subtitle is faster. 74 people, 12, 16 and 20 characters a second | Szarkowska A, Gerber-Morón O. Viewers can keep up with fast subtitles. PLoS One 2018. https://pmc.ncbi.nlm.nih.gov/articles/PMC6007935 `[read]` | strong |
| Understanding stayed level | About 79 to 81 % correct at every speed in one film, about 88 % in the other | same `[read]` | strong |
| Slow subtitles get read again | Returns to the same subtitle: 0.62 to 0.67 per subtitle at 12 characters a second, 0.13 to 0.27 at 20 | same `[read]` | strong |
| Older figures | About 30 % of the time (d'Ydewalle 1987); 23 % for 6 s and 21 % for 8 s subtitles in a Dutch study | quoted in reviews `[secondary]` | weak |
| Subtitles are read even when not needed | People read same-language subtitles while they can hear the words; reading looks close to automatic | d'Ydewalle G and colleagues, Communication Research 1991 `[secondary]`; later reviews note the missing control group | debated |
| Faster text, less complete reading | Faster subtitles give more skipped words and less rereading | Kruger JL, Wisniewska N, Liao S. Why subtitle speed matters. Applied Psycholinguistics 2022. https://www.cambridge.org/core/journals/applied-psycholinguistics/article/abs/why-subtitle-speed-matters-evidence-from-word-skipping-and-rereading/A7DB0CBF5910353143738CF9C1721317 `[summary]` | strong |
| Double-speed news | 146 people; 2x playback gave poorer memory and comprehension | J Eye Mov Res 2026, DOI 10.3390/jemr19050101 `[abstract]` | strong (one study) |
| What it costs the picture | While the eyes are on the words, the picture is seen only with the edge of vision. With 40 to 60 % of a subtitle's time on the text, a small picture event that happens then can be missed | our reading of the first row | our guess (sound in principle, size not measured) |

### 9c. Captions of the narration: the redundancy question

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| The principle | Picture + narration teaches better than picture + narration + the SAME full text on screen | Mayer RE, Heiser J, Lonn S 2001; Moreno R, Mayer RE 2002; reviewed in Trypke M, Stebner F, Wirth J. Two types of redundancy in multimedia learning. Front Psychol 2023;14:1148035. https://pmc.ncbi.nlm.nih.gov/articles/PMC10192876/ `[read in part]` | strong for lessons, not tested on Shorts |
| Short key words are different | Two or three words taken from the narration, placed beside the picture, improved recall (not transfer) | Mayer RE, Johnson CI. Revising the redundancy principle. J Educ Psychol 2008;100(2):380-386 `[secondary: the review above, and Yue, Bjork and Bjork 2013]` | strong |
| Shortened beats identical | Abridged text did better than word-for-word text | Yue CL, Bjork EL, Bjork RA 2013; Sombatteera S, Kalyuga S 2012, both in the review above `[secondary]` | strong |
| A meta-analysis that softens the rule | Spoken + written beat spoken only; no difference from written only. The result depended on prior knowledge, pacing and whether pictures were present | Adesope OO, Nesbit JC. J Educ Psychol 2012;104(1):250-263 `[summary]` | debated |
| When the harm fades or turns around | Short text; viewer controls the pace; no competing picture; unfamiliar or technical words; second-language or hard-of-hearing viewers; text close to the thing it names | Trypke 2023 `[read in part]`; Clark RC, Mayer RE, e-Learning and the Science of Instruction, chapter on redundancy `[summary]` | strong |
| The other side | "More than 100 empirical studies" report that captions help comprehension, attention and memory | Gernsbacher MA. Video captions benefit everyone. Policy Insights Behav Brain Sci 2015;2(1):195-202 `[summary of the abstract]` | debated (many studies are about a foreign language or deaf viewers) |
| Reading it for us | Our captions repeat the narration, so in lesson terms they carry a cost; they earn their place because of sound-off, noise and accents (section 11). The cost is lowest when captions are short, sit in one fixed place near the action, and are hidden while a card or key word already shows the same words | our reading | our guess |

### 9d. Crowding: why a label at the edge is hard to read while you look at a face

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Bouma's law | A letter seen off-centre needs clear space around it of about 0.5 x its distance from the point you are looking at. With less, neighbours scramble it, however big or sharp it is | Bouma H, Nature 1970;226:177-178; reviewed in Strasburger H, Rentschler I, Jüttner M. Peripheral vision and pattern recognition. J Vis 2011;11(5):13 `[read]` | strong |
| Range of the factor | 0.4 to 0.7 depending on the task, on whether the gap or centre-to-centre distance is measured, and on direction. Close to the centre, a small constant has to be added or taken away | Strasburger 2011 `[read]` | strong |
| In degrees | Looking at a face, a word 5 degrees away needs about 2.5 degrees of clear space round each LETTER; at 10 degrees, about 5 degrees. Ordinary letter spacing never gives this | our arithmetic with 0.5 | strong (arithmetic) |
| So | A word a few degrees from the eyes is noticed but NOT read. The viewer must move the eyes to it: that costs a saccade and a fixation (section 8f). Making edge text bigger helps acuity, not crowding | our reading | strong |
| Where reading works | Sharp centre: the middle 2 degrees; next zone out to about 5 degrees each side. While reading, useful letters reach 14 to 15 to the right and 3 to 4 to the left of the fixation | Rayner K. Eye movements and attention in reading, scene perception, and visual search. Q J Exp Psychol 2009;62(8):1457-1506 `[read]` | certain |
| Useful field of view | "The area from which information can be extracted without eye or head movements". It shrinks with age and with the load of the task; it is not a fixed size | review text, https://pmc.ncbi.nlm.nih.gov/articles/PMC5929545/ and https://pmc.ncbi.nlm.nih.gov/articles/PMC3823497 `[summary]` | strong for the idea |
| "30 degrees" | Often quoted as its radius; it is the area the common driving test covers, not a measured limit for reading | from memory, unverified | weak |

Practical meaning: a whole phone screen held in the hand is well inside the useful field of view, so a big change anywhere on it is NOTICED. Only what lies within about 1 to 2 degrees of the gaze is READ.

### 9e. Where people look

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Centre bias | People look at the middle of a picture first, largely whatever the task and even when the content sits to one side | Tatler BW. The central fixation bias in scene viewing. J Vis 2007;7(14):4 `[secondary]` | strong (monitors, landscape pictures) |
| It beats clever models | Saliency models explained on average 23 % LESS of the variance in where people look than centre bias alone | Hayes TR, Henderson JM. Center bias outperforms image salience but not semantics. Atten Percept Psychophys 2020. https://link.springer.com/10.3758/s13414-019-01849-7 `[summary]` | strong |
| Vertical video, own phones | 40 people aged 18 to 35, two 20-second vertical videos, camera-based tracking: a centred subject gave longer fixations and fewer eye jumps | Baig, Regional Tribune 2025, reported at https://realeye.io/blog/post/the-gravity-of-the-center-what-grabs-attention-in-vertical-videos/ `[secondary; a vendor's page]` | weak |
| Subtitles and split screen in short video | They change where people look; recall did not change | iMotions with a university team, MIPRO 2025 `[secondary; a vendor's page]` | weak |
| Subtitles against faces | Two-language subtitles pulled the eyes away from faces; subtitles at the top got more viewing time | Cambridge University Press, 2026. https://www.cambridge.org/core/product/239C4DE54206426A33B19C7A54E2984C/core-reader `[summary]` | weak (seen only in summary) |

**Not known / not found**

- No peer-reviewed eye-tracking heat map for TikTok, Reels or YouTube Shorts with coordinates we could use, and none that includes the app's own buttons and title.
- No measurement of how many labels a viewer can take in while also following narration and captions. The "4" is for simple items with nothing else to do.
- No test of the redundancy principle on entertainment videos under a minute.
- No agreed size in degrees for the useful field of view.
- Where I looked: PubMed, PMC, Journal of Vision, Springer and Cambridge pages, vendor eye-tracking pages, general search.

---

## 10. Thumbs and hands

### 10a. How people hold a phone

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| The famous count | 1,333 people watched in streets, airports, stops, cafes and trains over two months, ending 8 January 2013. 780 of them were touching the screen: one hand 49 %, cradled (one hand holds, the other touches) 36 %, two hands 15 % | Hoober S. How Do Users Really Hold Mobile Devices? UXmatters, 2013. http://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php `[read]` | strong for its time and places; not peer reviewed |
| Which thumb | Of the one-handed: right thumb 67 %, left thumb 33 % | same `[read]` | strong (same limits) |
| Cradled | Held in the left hand 79 %, right 21 %; touched with a thumb 72 %, a finger 28 % | same `[read]` | strong (same limits) |
| Not touching at all | About 41 %: 22 % on a call, 18.9 % passive (looking or listening). The 49/36/15 split leaves these people out, and they are the ones closest to our viewer | same `[read]` | strong (same limits) |
| Grips change | "Sometimes every few seconds" | same `[read]` | strong |
| Its limits | Public places only, phones of 2012 (small), a count of what was seen and not a sample of a population | the author's own caveats, same page `[read]` | certain |
| Students, 2023 | 213 students, mean age 21. Hand used: right 68.5 %, left 10.3 %, both 21.2 %. The commonest posture (41 %): right hand only, thumb on the MIDDLE or BOTTOM of the screen | Dehghan Banadaki F and colleagues. BMC Musculoskelet Disord 2024;25:574. https://pmc.ncbi.nlm.nih.gov/articles/PMC11265474 `[read]` | strong (self-report, one country) |
| Left-handed people | 10.6 % (from 9.3 % to 18.1 % depending on the definition), 2,396,170 people | Papadatou-Pastou M and colleagues. Human handedness: a meta-analysis. Psychol Bull 2020;146(6). https://research-portal.st-andrews.ac.uk/en/publications/human-handedness-a-meta-analysis/ `[abstract via summary]` | certain |
| So | Left-THUMB use (33 %) was three times as common as left-handedness: the holding hand is not the writing hand. Do not design for the right hand only | our reading of the rows above | strong |
| Watching a video, held sideways | 10 people, Galaxy S4, LANDSCAPE: 8 held it with two hands, 2 with the right hand alone. Fingers touched 14.2 % of the measured grid, mostly back and sides | Le HV, Mayer S, Wolf K, Henze N. Finger placement and hand grasp during smartphone interaction. CHI EA 2016. https://www.medien.ifi.lmu.de/pubdb/publications/pub/le2016fingerplacement/le2016fingerplacement.pdf `[read]` | weak (10 people, not vertical video) |

### 10b. "Thumb zone" maps

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Where they come from | Green, yellow and red reach maps drawn by designers on top of Hoober's counts, made popular by articles such as Smashing Magazine 2016 | https://smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users `[summary]` | strong |
| What they are | A designer's DIAGRAM, not a measurement. Hoober called his reach drawings approximate, and in a 2017 comment under the article he calls them inaccurate and asks readers to ignore them | the 2013 page and its comments `[read]` | certain |
| What they are about | Where a thumb can comfortably TAP. They say nothing about what a hand HIDES or where viewers look | our reading | certain |
| "Thumbs drive 75 % of all phone interactions" | Clark J, Designing for Touch / A List Apart, worked out from Hoober's same counts (thumb use added up), not a new study | `[summary]` | weak as a fact about today |
| "74 % use one hand" | Usually credited to Karlson 2006 | from memory, unverified; one search confirmed a field study and a survey exist, not the number | weak |

### 10c. Does the hand cover the picture?

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| In passive viewing | No measurement found. The best evidence is indirect: a thumb rests on the middle or bottom of the screen in the commonest student posture (10a), and a swipe upward starts there | Dehghan Banadaki 2024 for the posture; the rest is our reading | our guess |
| What is sure to be covered | The app's own buttons, title and progress bar, all the time. That is a bigger and better-known loss than the thumb | see the safe-area rows in section 13g | strong |
| Working rule | Nothing that must be seen in the lower quarter, on EITHER side; do not count on the lower left being free | our reading | our guess |

**Not known / not found**

- Where the thumb rests during a vertical feed, in screen coordinates, and what share of the picture it hides.
- Any count of grips on today's 6-inch and larger phones made by observation rather than by asking.
- Any count for people lying in bed.
- Where I looked: UXmatters, PMC, CDC repository (thumb-reach laboratory studies, about speed and strain and not about what is hidden), LMU Munich publications, general search.

---

## 11. Sound off: every famous number traced to its origin

### 11a. The famous numbers

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| "85 % of Facebook video is watched without sound" | "As much as 85 percent of video views happen with the sound off", ACCORDING TO SEVERAL PUBLISHERS about their own pages: LittleThings 85 %, Mic 85 % of 30-second views, PopSugar 50 to 80 %, the agency MEC 85 to 90 % | Patel S. 85 percent of Facebook video is watched without sound. Digiday, 17 May 2016. https://digiday.com/media/silent-world-facebook-video/ `[read]` | certain that it was said; weak as a measurement |
| What it measured | Facebook in 2016 started videos MUTED and counted a view at 3 seconds. No method, no sample, not Facebook's own figure. It is about a default setting, not about what people want | same `[read]` | certain |
| "69 % watch with the sound off in public" | Online survey, April 2019, 5,616 US adults aged 18 to 54. 69 % said they watch with sound off in public, 25 % even in private places | Verizon Media and Publicis Media 2019, reported at https://www.streamingmedia.com/Articles/News/Online-Video-News/80-of-Video-Caption-Users-Arent-Hearing-Impaired-Finds-Verizon-131860.aspx and https://www.nexttv.com/news/mobile-videos-often-watched-without-audio-study-finds `[read, secondary; the original report was not found]` | strong as a survey; it is a share of PEOPLE, not of views |
| "80 % more likely to finish with captions" | People SAID they are more likely to watch a whole video when captions are available. Nothing was measured in playback | same `[read, secondary]` | weak as a retention number |
| Other numbers in that survey | 92 % ever watch on a phone with sound off; 80 % of caption users have no hearing problem; 37 % say captions make them turn the sound ON; 8 % lift in ad recall | same `[read, secondary]` | strong as a survey |
| "Captions increase view time by 12 %" | Facebook's internal tests, February 2016, captioned video ADS against the same ads without: "an average of 12 %" more view time. Also: 41 % of ads made no sense without sound; 80 % of people react badly to unexpected loud sound in a feed | reported by Digital Trends, Marketing Dive and others, 2016 `[secondary; Facebook's page not opened]` | weak for us (ads, muted start, test never published) |
| "95 % of YouTube is watched with sound on" | The real sentence is about ADS: 95 % of YouTube ads are AUDIBLE. Audible = volume at 10 % or more "at some point during the ad playback" | Google Internal Data, Global, August 2016. https://www.thinkwithgoogle.com/_qs/documents/966/effective-video-ads-viewability-audibility.pdf `[footnotes read; the 95 % itself in the summary of https://thinkwithgoogle.com/data/youtube-ads-audible]` | strong for what it says; it is before Shorts and not about videos |
| "88 % say sound is essential on TikTok" | An opinion survey PAID FOR BY TIKTOK: 20 countries, more than 25,000 people, September 2020 to January 2021 | Kantar for TikTok. https://ads.tiktok.com/business/en-US/blog/kantar-report-how-brands-are-making-noise-and-driving-impact-with-sound-on-tiktok `[summary]` | weak as evidence of sound being on |
| "75 % keep the phone muted while watching" | Said by the president of an ad company that sells captions, in a SPONSORED article, 9 June 2021. No sample or method given for this number | Sharethrough in Digiday (sponsored). https://digiday.com/sponsored/75-percent-of-people-watch-mobile-videos-on-mute/ `[read]` | weak (marketing) |
| People who PREFER sound off | "Nearly 1 in 6" | Preply, 1,503 US adults, 2 May 2023. https://preply.com/en/blog/america-still-obsessed-subtitles `[read]` | weak (a company's survey), but the only one that asks about preference |

### 11b. How many people like captions on, and why

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| UK, largest and newest | More than 35,000 people: 30 % prefer subtitles on. Age 18 to 24: 53 %; 25 to 34: 46 %; 55 to 64: 20 % (lowest); 75 and over: 31 % | YouGov, 26 October 2026. https://yougov.com/en-gb/articles/55819-most-young-people-now-watch-tv-and-movies-with-the-subtitles-on `[read]` | strong |
| US | 1,000 adults, June to July 2023: 38 % on, 53 % off; under 30: 63 % on | YouGov US. https://yougov.com/en-us/articles/45987-american-adults-under-30-watching-tv-subtitles `[summary]` | strong |
| US, 2025 | At least "often": about 4 in 10 under 45, about 3 in 10 over 45. Reasons: catch every word 55 %; accents or foreign language about 4 in 10; noisy place about 3 in 10; poor sound about 1 in 4; doing something else about 1 in 4 | AP-NORC, September 2025, reported at https://www.ktvu.com/news/young-adults-subtitles-tv-movies-poll `[read, secondary]` | strong |
| Five countries, 2026 | 3,000 people: 80 % at least sometimes; 81 % of users have no hearing difficulty; UK age 18 to 24: 59 % always or often | XR Extreme Reach, May 2026. https://ibc.org/people-purpose/news/subtitles-usage-booms-in-uk-but-many-ads-still-need-sound-report/22794 `[read]` | weak (a company with something to sell) |
| Social video | 46 % prefer subtitles on YouTube and TikTok; 29 % say they would scroll past a video without captions; 61 % call them at least somewhat important on social media | Preply 2023, as above `[read]` | weak (self-report) |
| UK, 2006 | 7.5 million people (18 %) used subtitles; about 1.5 million of them were deaf or hard of hearing | Ofcom 2006, quoted widely `[secondary]` | strong for 2006 |
| So | Captions are for hearing viewers too: catching words, accents and noise, more than a muted phone | all rows above | strong |

### 11c. The iPhone's silent switch

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Apple's rule | In silent mode a device "plays only the audio that people explicitly initiate, like media playback, alarms, and audio/video messaging" | Apple, Human Interface Guidelines, Playing audio. https://developer.apple.com/design/human-interface-guidelines/playing-audio `[read]` | certain |
| How it works | The app chooses. Category "Playback" ignores the switch; "Ambient" and "Solo Ambient" (the default) are silenced by it | Apple, Audio Session Programming Guide, Table B-1. https://developer.apple.com/library/ios/documentation/Audio/Conceptual/AudioSessionProgrammingGuide/AudioSessionCategoriesandModes/AudioSessionCategoriesandModes.html `[read]` | certain |
| What YouTube does | No official statement found. Forum posts say YouTube videos play aloud with the switch on silent | user reports `[summary]` | weak |
| A mute control in the app | A mute button for the YouTube mobile player was reported as rolling out | https://androidauthority.com/youtube-mobile-mute-button-rollout-3738385 `[summary]` | weak |
| So | "The phone is on silent" does not prove "the Short is silent". A volume at zero does | our reading | our guess |
| Easy to settle | Put an iPhone on silent, open a Short, listen: ten seconds, better than any source found | our suggestion | our guess |

### 11d. What the evidence really supports

- **There is no trustworthy public number for the share of Shorts views without sound.** Nor was one found for Reels or TikTok. YouTube, which knows, has not published it as far as could be found.
- The nearest honest statements: in one 2019 US survey 69 % of adults at least sometimes watch with sound off in public and 25 % in private; about 1 in 6 say they PREFER sound off. All are shares of people, and old.
- Two very different defaults explain the wild range: 2016 Facebook started muted (hence 85 %), YouTube starts with sound (hence 95 % audible ads).
- Our guess, only for planning: a minority of Shorts views are silent, larger in public than at home. "Somewhere between one in ten and four in ten" would not contradict anything above, and nothing above proves it either. Confidence: our guess.
- What to do with it: the story must work both ways. Design the first two seconds and the main point to be understood with no sound, and the sound to add to it.

**Not known / not found**

- The share of silent views on any current vertical feed; how it changes by country, hour or age.
- A controlled test of captions on or off for Shorts retention.
- An official YouTube line about the silent switch.
- Where I looked: Digiday, StreamingMedia, NextTV, Think with Google, TikTok for Business, YouGov, AP-NORC reports, Preply, Ofcom (site refuses this tool), Apple developer pages, Apple forums, general search.

---

## 12. Where and how people watch short video

### 12a. Where and when

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Main situation (US) | More than 1,000 adults, online, September 2025: relaxing or unwinding, such as at home or before bed 69 %; commuting or waiting 11 %; browsing news or content 9 %; doing something else as well (cooking, exercise) 9 % | Media.net study. https://www.media.net/press/consumers-short-form-video-study `[read]` | weak (an ad company's survey; one main answer each), but the best fit to our question |
| Main device | Phone 81 %, tablet 7 %, laptop 7 %, connected TV 2 %, other 3 % | same `[read]` | weak (same) |
| Time of day, older | Internet users 18+, 2016: short video OFTEN watched right before bed 39 %, at work or school 23 %, shortly after getting up 18 %. The 18 % comes only from a trade report; whether the base is all people or only short-video viewers is unclear | Horowitz Research 2016, https://globenewswire.com/news-release/2016/09/27/875035/0/en/Are-Cat-Videos-Eclipsing-Prime-Time-TV-Latest-Horowitz-Study-Sheds-Light-on-Short-Form-Viewing-Behaviors.html `[summary]` | weak (ten years old, before TikTok; often repeated as if new) |
| Toilet | 66 % used a smartphone on the toilet: 125 adults at one US hospital, there for a routine bowel check; mostly news and social media | Ramprasad C and colleagues. PLoS One, 3 September 2025. https://pmc.ncbi.nlm.nih.gov/articles/PMC12407481 `[summary]` | strong for that small group, weak for everyone |
| Indoors or outdoors | No direct measurement. With 69 % relaxing and 11 % commuting or waiting, indoor viewing must be the large majority | our reading of the first row | our guess |

### 12b. In bed, in the dark

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Screens in bed | 2,007 US adults, June 2025: 50 % use a screen in bed EVERY day, about a third most or several days, 9 % never | American Academy of Sleep Medicine. https://aasm.org/americans-are-doomscrolling-at-bedtime-prioritizing-screen-time-over-sleep/ `[summary]` | strong (self-report) |
| Phone in the bedroom | 2,005 US adults, March 2023: 87 % regularly sleep with the phone in the bedroom; 25 to 34: 92 %; 65 and over: 65 % | same body. https://aasm.org/wp-content/uploads/2023/11/sleep-prioritization-survey-2023-phones-in-the-bedroom.pdf `[read]` | strong |
| Earlier poll | Phone used in the hour before sleep: 67 % of young adults, 36 % of the middle-aged, 16 % of older people | National Sleep Foundation poll 2011. https://pubmed.ncbi.nlm.nih.gov/24340291/ `[abstract]` | strong for 2011 |
| What it means | A dark room with a dimmed screen, and quite likely a warm-tinted one, is a NORMAL viewing condition for us, not an exception. Test dark shots that way (section 4d) | our reading | strong |

### 12c. Headphones

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Watching aloud in public (UK, 2022) | 46 % watch videos in public without headphones; 83 % of 13 to 17-year-olds, 21 % of over-55s. The same page also carries a 36 % figure, probably for a different question | Ofcom, "Loudcasting". https://www.ofcom.org.uk/media-use-and-attitudes/media-habits-adults/loudcasting-headphone-free-listening-habits-revealed `[summary; the page refused this tool]` | weak until the page is read |
| At least once a month | 16 % of iPhone users and 8 % of Android users play videos or clips aloud in public; 2,000 UK adults, 2026 | https://cmotech.uk/story/iphone-owners-more-likely-to-play-audio-aloud-in-public `[summary]` | weak |
| So | Many viewers hear a Short through the phone's own small speaker. Low bass is lost there; the voice must carry | our reading | our guess |

### 12d. Phones and television

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Shorts on TV | "Over 2 billion hours of Shorts" on TVs every month | YouTube, May 2026. https://blog.youtube/news-and-events/best-youtube-on-tv-2026/ `[summary]`; the same figure at https://techcrunch.com/2026/05/14/youtube-viewers-watch-2-billion-hours-of-shorts-on-tvs-each-month/ `[read]` | strong (YouTube's own statement; no share of total given) |
| All YouTube on TV | Over 1 billion hours a day; TV is now the main device for YouTube in the US, by watch time | YouTube's chief executive, 2025 `[summary]` | strong (own statement) |
| Views against minutes | Phones 69 % of views; TV 16 % of views but about 42 % of estimated minutes | Tubular Labs / Chartbeat, June 2025. https://www.advanced-television.com/2025/06/25/data-69-of-youtube-viewership-on-mobile-devices `[summary]` | weak (an outside estimate, all YouTube and not Shorts) |
| UK homes | TV share of YouTube watched at home: 41 % in 2024 (children 50 %; over-55s 42 %, up from 33 % in 2023). On TV sets 19 minutes a day per person in 2025, 9 in 2022 | Ofcom Media Nations 2025 and 2026, as reported by trade press `[summary]` | strong (does not count mobile-network or out-of-home viewing) |
| So | Shorts are still mostly a phone thing (81 % against 2 %, first table), but a Short on a TV is no longer rare: same picture, 2 to 3 metres away, buttons drawn beside it | our reading | our guess |

### 12e. Screen settings

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Low Power Mode, what it does | "Reduces display brightness", sets auto-lock to 30 seconds, turns off some visual effects | Apple. https://support.apple.com/101604 `[read]` | certain |
| Low Power Mode, how many use it | No figure found | search | our guess: common at the end of the day |
| Adaptive brightness | On by default since Android 9; after a week "almost half" of Google's test users made fewer manual changes | Google, Android Developers Blog 2018. https://android-developers.googleblog.com/2018/11/getting-screen-brightness-right-for.html `[summary]` | strong (own statement) |
| Setting brightness by hand | 39.6 % of voters in a poll of a phone website's readers | Android Authority. https://androidauthority.com/automatic-manual-screen-brightness-poll-results-2745004 `[summary]` | weak (self-chosen enthusiasts) |
| Dark mode | Of 115 phone users about a third use dark, a third light, a third both | Nielsen Norman Group. https://nngroup.com/articles/dark-mode-users-issues `[summary]` | weak (small) |
| "82 % use dark mode" | Repeated by statistics blogs; no primary survey behind it was found | `[summary]` | weak (folklore) |
| Does dark mode matter to us? | It changes the app's own colours, not the video. The Shorts player is dark round the picture anyway | our reading | our guess |

**Not known / not found**

- A diary or logging study of where vertical video is watched, minute by minute.
- Share of Shorts watch time on phones against TV, from YouTube.
- Share of viewers with Night Shift, True Tone or Low Power Mode on.
- Share using headphones while watching Shorts at home.
- Where I looked: Ofcom (site refuses this tool), Pew, AASM, PubMed, Apple and Google pages, YouTube's blog, trade press, general search.

---

## 13. Anything else that changes what can be seen

### 13a. Age (beyond the glance times in 2e)

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Fine detail needs more contrast | At about 8 cycles per degree in good light, people of 70 are 0.2 to 0.57 log units less sensitive than people of 20, about 0.3 on average. 0.3 log units = about TWICE the contrast | Owsley C. Aging and vision. Vision Research 2011;51:1610-1622. https://pmc.ncbi.nlm.nih.gov/articles/PMC3049199 `[read in part]`; "twice" is our conversion | strong |
| In very dim light | Older adults need roughly THREE times the contrast to see a coarse pattern (0.5 cycles per degree). This is night vision, dimmer than a phone screen normally gives | same `[read in part]` | strong |
| Dark adaptation is slower | People in their 70s need more than 10 minutes longer than people in their 20s to recover full night sensitivity | same `[read in part]` | strong |
| Mostly optics | The smaller pupil and denser lens explain most of the daylight loss; the nerve part is 0.1 to 0.2 log units | same `[read in part]` | strong |
| Reading glasses | About 1.8 billion people had presbyopia in 2015 (25 % of everyone); 826 million of them without good enough correction | Fricke TR and colleagues. Ophthalmology 2018. https://pubmed.ncbi.nlm.nih.gov/29753495/ `[abstract via summary]` | strong (modelled from limited data) |
| "At 60 you need three times the light of a 20-year-old" | Common lighting advice; no primary source reached | from memory, unverified | weak |

### 13b. Colour-vision deficiency

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| How common | Red-green deficiency: about 8 % of men and 0.4 % of women of European descent; 4 to 6.5 % of Chinese and Japanese men | Birch J. Worldwide prevalence of red-green color deficiency. J Opt Soc Am A 2012;29(3):313-320. https://pubmed.ncbi.nlm.nih.gov/22472762/ `[abstract via summary]` | certain |
| Red looks DARKER to one group | Protanopes see "red" on an ordinary monitor as "30% to 50% darker" | W3C low-vision task force wiki. https://www.w3.org/WAI/GL/low-vision-a11y-tf/wiki/CVD `[read]` | strong for the direction; the page is a working wiki, not a standard |
| Red on black | "pure reds should never be the lightest color, no red on black" | same `[read]` | strong (guidance) |
| Blue on black | Pure blue should never be the lightest colour either | same `[read]` | strong (guidance) |
| The rule behind it | "the darkest color must always have less green light" than the lightest | same `[read]` | strong (guidance) |
| Which pairs fail | Red / green, red / brown, green / brown at similar brightness | WebAIM. https://webaim.org/articles/visual/colorblind `[summary]` | strong |
| Yellow on white | Fails for EVERYONE: too little brightness difference. Never on white or pale | NIST guide NISTIR 7537; RNIB colour and contrast guide 2020 `[summary]` | strong |
| Official web rule | Colour must not be the only way something is shown | WCAG 2.x, 1.4.1 Use of Color: https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html (wording from memory, unverified) | certain that the rule exists |

What it means for emphasis words:

- **Yellow word among white ones:** the brightness is nearly the same, so the change is carried by HUE alone. Red-green deficient viewers still see yellow against white (that is the blue-yellow channel, which works in them). On a dim or warm-tinted (Night Shift) screen yellow and white move closer together. Add size, a pop or a box so hue is not alone. Confidence: our guess (sound reasoning, no test found).
- **Red word on a dark scene:** the worst case; about 1 man in 50 (the protan part of the 8 %, share from memory, unverified) sees it as dark on dark. Give it a white or pale outline, or put it on a light card. Confidence: strong for the direction.
- **Red word on parchment or white:** fine: it is dark on light for everyone.
- **A red cross against a green tick:** the SHAPES do the work, so keep them different and labelled.

### 13c. Dyslexia and caption fonts

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Special fonts do not help | 15 studies, 91 effects, 688 people: g = -0.04 (95 % range -0.15 to 0.07), p = 0.5: no reliable effect on speed or accuracy against Arial or Times | Azzarello and colleagues. Annals of Dyslexia 2026. https://strathprints.strath.ac.uk/id/eprint/97732 `[abstract]` | certain |
| Earlier single studies agree | OpenDyslexic: no gain in rate or accuracy, and no pupil preferred it; Dyslexie: no gain beyond its spacing (the spacing part from memory, unverified) | Wery JJ, Diliberto JA 2017, https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5629233/ ; Marinus E and colleagues 2016, https://pubmed.ncbi.nlm.nih.gov/27194598/ `[summary]` | strong |
| Wider letter spacing can help | 74 dyslexic children aged 8 to 14; 14 pt Times with + 2.5 pt between letters: accuracy about doubled, speed up about 0.3 syllables a second. No significant gain for normal readers | Zorzi M and colleagues. PNAS 2012;109(28):11455-11459. https://pmc.ncbi.nlm.nih.gov/articles/PMC3396504 `[read]` | debated: later studies repeat it only in part, and wide letter gaps WITHOUT wider word gaps slowed reading (Galliussi 2020 `[summary]`) |
| How common is dyslexia | About 7.1 % of primary-school children (58 studies); other reviews 5 to 17.5 % | meta-analysis 2022, https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8870220/ `[summary]` | debated (depends on the definition) |
| So | A plain sans serif with slightly open spacing and clear gaps between words is enough. No special font | our reading | strong |

### 13d. Photosensitivity

Covered in 7f. The one-line version: never more than three flashes in any second over a quarter of the picture, and no saturated-red flashing at all.

### 13e. Cracked, dirty and covered screens

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Living with a crack | 34 % would go on using a phone with a cracked but usable screen (18 to 34: 38 %) | YouGov, 1,990 adults in Great Britain, 27 to 28 November 2023. https://yougov.com/en-gb/articles/48502-what-do-british-consumers-do-when-their-phone-screens-crack `[read on the US copy of the page, which prints the GB sample]` | strong for "would"; it is not the share who HAVE a crack |
| Having one now | 21 % of smartphone owners; 50 % have had one at some time | a phone maker's survey, about 2015 `[summary]` | weak (old, commercial) |
| Reflection, new phones | Bare iPhone 17: 2.0 to 2.1 %; iPhone 16 Pro: 3.8 %; iPhone 17 with an ordinary glass protector: 4.6 % | Astropad, a company that sells an anti-reflective protector. https://astropad.com/blog/iphone-17-fresh-coat-reflection-data/ `[summary]`; reported by https://www.macrumors.com/2025/12/04/iphone-17-screen-protector-anti-reflective-issue/ | weak (interested party), but the physics is sound: the coating works only against air |
| So | Outdoors, assume the older, higher reflection of section 4c whatever the phone | our reading | our guess |
| Fingerprints and dirt | No measurement found of what they do to legibility | search | not found |

### 13f. Polarised sunglasses

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Why a screen can go dark | An LCD sends out polarised light; at some angles polarised lenses block it. Turning the phone brings the picture back | Huawei support. https://consumer.huawei.com/en/support/content/en-us00410310 `[summary]` | certain (physics) |
| OLED phones | They carry a circular polariser against reflections, so through such glasses they usually go a little dimmer, patchy or rainbow-coloured and do not turn black. "OLED has no polariser" (said on some shop pages) is wrong | consumer guide and display makers' pages, for example https://api.creol.ucf.edu/Publications/12305.pdf (listed, not read) `[summary]` | debated in detail; no measured loss found |
| Upright or sideways | Depends on the model; user reports disagree | forums `[summary]` | weak |
| What we can do | Nothing in the picture fixes it. Do not design for it | our reading | our guess |

### 13g. Where safe areas come from, and today's version

| Claim | Number or exact wording | Source (full URL, authors, year) | Confidence |
|---|---|---|---|
| Television, current (US) | "The Safe Action Area for 1920 x 1080 formats shall be 93% of the width and 93% of the height"; Safe Title Area 90 % and 90 % (1786 x 1004 and 1728 x 972) | SMPTE ST 2046-1:2009. https://pub.smpte.org/doc/st2046-1/20091123-pub/st2046-1-2009.pdf `[read]` | certain |
| Television, current (Europe) | "The action safe area is 3.5% and the graphics safe area is 5%, at the top, bottom and lateral parts of the image." The same as 93 % and 90 % | EBU R 95, version 1.1, June 2017. https://tech.ebu.ch/docs/r/r095.pdf `[read]` | certain |
| Television, old | 90 % for action and 80 % for titles, from the picture tubes that hid the edges (SMPTE RP 13 and RP 8, 1960s; RP 218 later) | SMPTE ST 2046-1 mentions the 80 % x 80 % of RP 218 `[read]`; the dates from https://www.nab.org/xert/scitech/pdfs/tv031510.pdf `[summary]` | strong |
| What they protected against | A set that cut off or distorted the EDGES equally all round | same | certain |
| Why they do not fit us | A phone cuts nothing off a 9:16 video in the feed on a 9:16 area; it draws BUTTONS AND TEXT ON TOP, unevenly: mostly bottom and right. Neither television standard has a vertical-video rule | our reading of both documents | strong |
| Google's own vertical safe area | "where no ad overlay, CTA, buttons or other UI elements will show up"; the numbers exist only inside a picture. They "will work for the vast majority of devices", no guarantee | Google, Universal Video Ad Safe Zones. https://services.google.com/fh/files/misc/universalsafezones-youtube.pdf `[read, text only]` and https://support.google.com/google-ads/answer/9128498?hl=en `[read]` | certain (that it exists) |
| Those numbers, as copied by others | On 1080 x 1920: 288 px off the top, 672 px off the bottom, 48 px off the left, 192 px off the right | https://strikesocial.com/blog/maximize-ad-visibility-and-cut-through-the-noise-with-safe-zone-guides `[read, secondary]`; a second site gives the same | strong (two copies agree; look at Google's picture to be sure). It is for ADS, which have an extra button at the bottom |
| Ordinary Shorts | Third-party guides say right 12 %, bottom 22 % | https://admanage.ai/youtube-shorts-safe-zone `[summary]` | weak (nothing official found: measure a real screenshot) |

**Not known / not found**

- Any study of Shorts-style captions with colour-deficient, older or dyslexic viewers.
- Share of viewers whose phone has a cracked screen today; the effect of dirt.
- Measured dimming of current iPhones through polarised lenses.
- An official safe area for ordinary (not advertising) Shorts.
- Where I looked: PubMed, PMC, W3C, SMPTE, EBU, Google Ads help, YouGov, display-maker and support pages, general search.

---

## Famous numbers that turned out to be folklore or misapplied

| The number as people repeat it | Where it really came from | What it really measured | Verdict |
|---|---|---|---|
| "85 % of video is watched without sound" | Digiday, May 2016 (11a) | What a few publishers said about their own Facebook views, when Facebook started videos muted and counted a view at 3 seconds | True of 2016 Facebook at best. Not usable for Shorts |
| "80 % more likely to finish with captions" | Verizon Media and Publicis survey, 2019 (11a) | What people SAID they would do | An opinion, not a retention gain |
| "Captions add 12 % view time" | Facebook internal tests, 2016 (11a) | Video ads with a muted start | Real test, wrong setting, never published in full |
| "95 % of YouTube is watched with sound on" | Google Internal Data, August 2016 (11a) | ADS that were audible (volume 10 % or more) at some point | Misquoted. Says nothing about Shorts |
| "88 % say sound is essential" | Kantar, paid for by TikTok, 2020 to 2021 (11a) | An opinion | Marketing |
| "75 % watch on mute" | A caption-selling ad company, sponsored article 2021 (11a) | No method given | Marketing |
| "The brain understands a picture in 13 ms" | Potter and colleagues 2014 (8e) | Better-than-chance spotting of a NAMED kind of picture; a stricter test failed at 27 ms | Never use it to justify a 1-frame picture. About 100 ms gives the gist |
| "People can hold 7 things in mind" | Miller 1956 (9a) | Called "a rough estimate and a rhetorical device" in Cowan's 2001 review | Use 3 to 5, and fewer when also listening and reading |
| "Adults read 300 words a minute" | Speed-reading lore (8a) | The mean of 190 studies is 238 (non-fiction) | Use 238 at most, less beside a moving picture |
| "Captions one word at a time at 350 words a minute are fine" | App makers; Di Nocera 2018 (8c) | The advertised 350 was really 265, and there was no picture to watch | Misapplied to video |
| "Word-by-word captions raise retention" | Caption tools (8d) | Nothing found | Unproven. The closest study found the video HARDER to follow |
| "The six-second rule" for subtitles | Television practice, origin unknown (8b) | Nobody knows how it was arrived at | Too slow for today's viewers |
| "A pan needs 7 seconds across the frame" | Cinema practice (7d) | Taste, 24 fps, dark room, big screen | A warning sign, not a limit for a phone |
| "The thumb zone" | Designers' drawings on top of Hoober's 2013 counts (10b) | Where a thumb can comfortably tap; the author later asked readers to ignore the reach drawings | A diagram. It does not show what the hand hides |
| "Thumbs do 75 % of phone interactions" | Worked out from the same 2013 counts (10b) | Small phones, public places, people touching the screen | Not about viewers who only watch |
| "Detection takes 2 pixels, recognition 8, identification 13" | Johnson 1958 (6a) | Night-vision sets, 50 % success, vehicles and people | Far too small for a cartoon on a phone |
| "A face should fill X % of the frame" | Marketing pages (5e) | No primary source found | Folklore |
| "4.5 : 1 is the scientific limit for contrast" | W3C (4a) | A 1988 office minimum (3:1) times an estimated loss factor (1.5) | A sensible agreement, not an experiment |
| "Dyslexia fonts help" | Font makers (13c) | 15 studies together: no effect | Folklore |
| "82 % use dark mode" | Statistics blogs (12e) | No primary survey found | Folklore, and it does not touch the video |
| "39 % watch short video right before bed" | Horowitz Research, 2016 (12a) | Internet users ten years ago, before TikTok | Real, but old. Use the 2025 surveys |
| "Title safe is 80 %" | Picture-tube television (13g) | Edges hidden by the set | Replaced by 90 % in 2009, and never about buttons drawn over a phone video |

## Disagreements between sources

1. **How much contrast an older viewer needs.** The 2026 HFES draft says "approaching a factor of 3 at age 65"; Owsley's review gives about 2 times (0.3 log units) for fine detail in good light, and about 3 only in very dim light. For a phone: use 2 indoors and 3 as the safe figure.
2. **WCAG 2 against APCA.** They disagree most for mid-tones and dark backgrounds; APCA has no published validation and is no longer in the WCAG 3 draft. For white or yellow words on dark scenes trust neither alone: require 4.5:1 AND a decent APCA value, plus an outline.
3. **How small a picture sign may be.** Real phones, sharp eyes, no hurry: about 0.7 to 1.25 mm (7 to 15 arcmin). Car and office standards, at a glance: 41 to 85 arcmin. A Short is a glance: trust the standards for anything the story needs, and treat the phone floor as "below this it is gone".
4. **Subtitle speed.** 12 characters a second (old rule), about 15 (BBC, 160 to 180 words a minute), 20 (Netflix); eye tracking shows 20 is readable. For a phone, with a moving picture the viewer must also watch, trust the BBC range and use 20 as the ceiling.
5. **Captions that repeat the voice.** Mayer's redundancy principle says they cost learning; Gernsbacher's review says they help everyone. Both are right for different people and settings. For us: keep captions (sound-off, accents, noise), keep them short, and never show the same words twice at once.
6. **One word at a time.** Reading tests without a picture say it is fine at a narrator's speed; the one test WITH a video says it makes the video harder to follow. Trust the second, because our viewer has a picture to watch: small phrases of 2 to 4 words are the safer middle. That exact size was not tested (our guess).
7. **13 ms or 27 ms or 100 ms for a picture.** Trust the masked tests: gist at about 100 ms, detail only after the first eye movements (500 ms and up).
8. **How fast the eye can follow.** Up to 90 degrees a second for simple predictable targets in a laboratory; 90 to 100 % accurate only below about 20. Reading detail fails much earlier. Trust 20 for "seen", and near zero for "read".
9. **What pulls the eye: movement itself or its start?** Not settled. For us it hardly matters: a thing that starts to move or suddenly appears does both.
10. **Crowding factor.** 0.4 to 0.7 of the distance from the gaze. Trust 0.5 for planning; the real answer is to put the words near where the eyes already are.
11. **Four fixed slots or a shared resource** (memory and tracking). Not settled. Both sides agree the number falls as the task gets harder, so stay under 4.
12. **How many watch with sound off.** 25 % to 69 % to 85 % on one side, 95 % audible on the other. Different platforms, years, defaults and questions. Trust none of them for Shorts (11d).
13. **Where the phone is held.** Sitting adults 32 to 39 cm; the only study of lying down measured to the hand, not to the screen, and reads 13 to 16 cm short. Use the sitting figures and treat bed as unknown but closer.

## Verified later (items that touch sections 1 to 4)

| Section | What it said | What was found while writing 5 to 13 |
|---|---|---|
| 4c | Newer iPhones reflect about the same as older ones (4.5 to 4.8 %) | True up to the iPhone 14 generation measured there. A company test (weak, interested party) gives the bare iPhone 17 about 2 %, and 4.6 % again with an ordinary protector on it (13e) |
| 4a | Contrast need "approaching a factor of 3 at age 65" | A peer-reviewed review gives about 2 for fine detail in good light, 3 in very dim light (13a) |
| 2 and 4 | The items marked "from memory, unverified" there (ISO 15008, ISO 9241-303, caption size range, Apple brightness) | Still unverified: nothing found by chance |

<!-- APPEND_HERE -->
