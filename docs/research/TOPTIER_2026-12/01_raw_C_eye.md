# 01_raw_C_eye: what the eye can see and read on a phone (raw research notes)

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

<!-- APPEND_HERE -->
