# Writing scripts for watch time — what is proven, what is craft, what is folklore (2026-12-10)

Owner: "knowing ahead of time what would create very high engagement and long watch time for every video … study and learn this
in depth." Companion to RETENTION_RESEARCH.md (hooks, platform, captions). This file is about the WORDS, line by line.
Evidence grades: **[R]** peer-reviewed research · **[O]** our own channel's measured retention curves (the strongest evidence
for THIS audience) · **[C]** consistent practitioner craft (top writers/creators, several independent sources) · **[F]** folklore
(widely repeated, weak or no evidence — don't build on it).

## 1. What the research supports
| Finding | Grade | What it means for a script |
|---|---|---|
| Curiosity follows an INVERTED U over confidence: highest when people half-know the answer; it activates reward circuits and makes the answer (and things learned around it) better remembered (Kang et al. 2009; replicated 2023) | [R] | Best topics = a story viewers KNOW + a detail they don't (Joseph, the wise men, the fig tree). Pure novelty with zero footing is weaker; obvious answers are dead. The hook names something familiar, then breaks it. |
| Information-gap theory (Loewenstein 1994): curiosity = the felt gap between what I know and want to know; it fades once the gap closes | [R] | Never close the hook's gap before the end of the story; widen it first (line 2), then narrow it in steps. |
| Narrative transportation (Green & Brock 2000; Green & Appel 2024): attention, imagery and emotion converge on a story's events; transported viewers argue back less and are persuaded more; well-built stories transport more | [R] | Carry every argument INSIDE a story (a person, a place, a choice). An explanation-only middle loses people; a scene keeps them. |
| Concrete, imageable words are recalled far better than abstract ones in spoken recall (Bath; imageability = one of the strongest recall predictors) | [R] | Nouns you can draw, verbs you can see. "He gets up that same night" beats "he responded with obedience". Each sentence = one picture. |
| Comprehension of narration drops as speech rate rises | [R] | Don't speed the voice to fit; cut words. ~150–160 wpm is our measured comfortable Marcus pace. |
| Zeigarnik effect (unfinished things remembered better): NOT reliable — 2025 meta-analysis (Ghibellini & Meier) finds no recall advantage; the urge to RESUME an interrupted task (Ovsiankina) does hold | [R] | "Open loops" work because people want to FINISH, not because they remember. So a loop must feel finishable soon (a concrete promised answer), not vague mystery. |
| Packaging variables (how the video opens, closes, addresses the viewer, its audio) predicted engagement more than classic story templates (arXiv 2026, brand TikToks) | [R, one preprint] | The opening line, the last line and direct address matter more than fancy structure. Keep structure simple; perfect the first and last lines. |

## 2. What our own curves showed [O] (prayer, war, canon — swipe-stopper §6)
- Answering the hook at 3.9 s cost canon ~30 points between 4 and 8 s → never settle the hook before ~8 s.
- 4–20 s is where viewers decide → only action and new visible facts there; no context, maps or document close-ups.
- A line that SOUNDS like an ending before the real payoff (prayer: "It didn't.") lost 23 points in 4 s → the peak line and the
  payoff must be one beat; nothing ending-shaped before the last line.
- Above-100 % starts = rewatches of the opening → the loop works; keep it.

## 3. Craft with wide, consistent support [C]
- **Write the last line first, then the hook** (Jenny Hoyos; MrBeast memo: first line = the title's promise). The hook must
  foreshadow the payoff.
- **But / therefore, never "and then"** (Parker & Stone): every beat is caused by the one before or reverses it. A beat that
  could be deleted without breaking the chain is deleted.
- **Short, surprising payoff; don't over-deliver** (Hoyos: trimming one second after the payoff raised retention 83 → 88 %, anecdotal).
- **Re-engage on a schedule** (MrBeast memo: planned re-engagements; Shorts practitioners: a new question every ~10–15 s). In a
  35–55 s Short that is ONE re-hook near 40–50 % plus the second twist near 70 %. Don't stack more than 2–3 open questions.
- **Hook errors to avoid** (Kallaway): delay, confusion, irrelevance, disinterest — the topic must be clear in 1–2 s.
- **Retention = satisfaction evidence, not a target**: bait loops that don't pay off destroy trust.

## 4. Folklore — don't build on it [F]
- "50–60 % of drop-offs happen in the first 3 s" (vendor figure, no method). "Shorts uses a satisfaction score that penalises…"
  (single blog). "Pattern interrupt every 4 s" as a law (MrBeast long-form editing, not a Shorts rule). Specific % uplift claims
  from summary sites. Use our own Studio numbers instead.

## 5. Rules adopted (now in .claude/skills/retention-script/ and tools/qa_script.py)
Familiar + hidden detail · one question open at all times, ≤ 2–3 stacked · causal chain (but/therefore) · every sentence a
picture · refrains the viewer can predict and then have confirmed (they "work it out") · nothing ending-shaped before the last
line · payoff = last line, short · pace by cutting words, never by speeding the voice.

## Sources
- Kang et al. 2009, "The Wick in the Candle of Learning", Psychological Science — https://neuroecon.berkeley.edu/papers/papers_files/Kang_PsychSci_2009.html · https://www.cmu.edu/dietrich/sds/docs/loewenstein/WickCandleLearning.pdf
- Golman & Loewenstein, curiosity / information gap — https://www.cmu.edu/dietrich/sds/docs/golman/golman_loewenstein_curiosity.pdf
- Replication of Kang et al. — https://pmc.ncbi.nlm.nih.gov/articles/PMC10243256
- Green & Appel 2024 (narrative transportation review) — https://mcm.uni-wuerzburg.de/fileadmin/06110300/2024/Pdfs/Green___Appel__2024__Advances_Preprint.pdf · https://en.wikipedia.org/wiki/Transportation_theory_(psychology)
- Concreteness in spoken recall (Bath) — https://researchportal.bath.ac.uk/en/publications/concrete-words-are-easier-to-recall-than-abstract-words-evidence-/
- Speech rate and comprehension — https://scholar.colorado.edu/downloads/bn9998817
- Zeigarnik/Ovsiankina meta-analysis 2025 — https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html
- Engagement predictors in brand TikToks (preprint) — https://arxiv.org/pdf/2606.16053
- But/therefore — https://perell.com/note/but-therefore-rule/ · https://nofilmschool.com/2015/04/tony-zhou-storytelling-video-essay-f-fake-therefore-but-and-then
- MrBeast memo summaries — https://larryjordan.com/articles/social-media-production-tips-from-mrbeast/ · https://zackchewning.substack.com/p/content-lessons-from-the-1-youtubers
- Jenny Hoyos (interview summaries) — https://podcast.creatorscience.com/jenny-hoyos/ · https://rosetta.to/u/vidiq/how-jenny-hoyos-actually-makes-viral-shorts
- Paddy Galloway Shorts study (length/retention) — https://threadreaderapp.com/thread/1646898356419981315.html · https://www.shortimize.com/blog/youtube-shorts-retention-rate
- Practitioner retention guides (heuristics only) — https://www.tubeanalytics.net/blog/youtube-shorts-retention-guide · https://shortzly.com/blog/short-form-video-retention-strategies
