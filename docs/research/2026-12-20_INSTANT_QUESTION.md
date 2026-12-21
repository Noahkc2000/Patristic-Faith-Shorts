# The Instant Question: what the research says, what we were missing, and what was built (20 December 2026)

The owner asked for the most compelling angle to build video prompts from, a question that lands in the first two seconds,
fifty new question-led ideas for newcomers, and a firm answer to "what keeps people watching, and what can a channel like
this keep doing for years?" This page is the evidence. The method is the skill `.claude/skills/instant-question/SKILL.md`.
The ideas are `docs/VIDEO_IDEAS_QUESTIONS_50.md`.

Two research helpers searched the web (one on curiosity, storytelling and retention; one on what people actually ask about
Christianity). They ran on a lighter model. I read their reports against our own rules and our own measured videos.

## 1. The answer in five lines

1. Open a question **in the viewer's head** in the first two seconds. It does not have to be a spoken question.
2. The question must be about something they **half know**, and must be one they **cannot answer in their head**.
3. Make them **guess**, then **crack** the guess with a proof by seven seconds.
4. Pay them **small answers on the way** (a staircase), and keep the main answer for the **last line**.
5. Tell it **beside** the viewer, in plain words, honestly, and end on **wonder**. Keep the frame fixed and change everything inside it.

## 2. What the evidence says

### Why a question pulls at all
- **Curiosity is highest for what people half know.** In a brain-imaging study, people were most curious about trivia
  questions when they had a partial idea of the answer, and they remembered those answers better. A later study found the
  same link between curiosity and memory. *Fairly strong.* The idea that curiosity peaks at an exact "half sure" point is
  loosely supported, not proven.
- **Too big a gap gives nothing.** A model of curiosity (and the experiments behind it) says people are not curious about
  things too far from what they know. An unknown name or a technical word opens no gap. *Moderate; only the summary was read.*
- **Guessing first raises curiosity.** Students who had to predict an answer before seeing it were more curious and more
  surprised. *Fairly strong, in classrooms.* The benefit was specific to the thing guessed.

### Questions against statements
- One small study on Twitter found question headlines got more clicks than statements, and questions that said "you" got
  the most. It measured clicks, not watching to the end, and one of its topics went the other way. *Weak.*
- Headlines that hold back what they are about ("forward reference") pull, and readers punish them when the payoff is thin.
  *Moderate.*
- **Nothing tests yes/no questions against why/how questions.** The rule against bare yes/no questions is reasoning: a
  question the viewer can close alone leaves no gap. Our own Forgive video (an abstract yes/no question, 50 % stayed) fits it.

### Why people stay
- **Suspense** is how much the viewer's belief could still change at the next moment; **surprise** is how far it just
  moved. That is an economic theory of drama, never tested on YouTube. It is the reason each step of a staircase should
  have two imaginable answers.
- **Being carried into a story** (narrative transportation) makes people stay, feel and be persuaded. A review of many
  studies supports it. *Strong, for stories in general.*
- A well-known account of teaching says the best lectures open with a **mystery**: pose it, deepen it, give clues, resolve
  it. *A teacher's account, not a trial.*
- YouTube's own help pages define "viewed vs swiped away" and engaged views. Outside YouTube, retention numbers for Shorts
  come from vendors and should not be trusted.

### How to tell it
- People learn more from a **conversational** voice ("you", "we") than a formal one. Many studies and a review support
  it. *Strong, with limits.* Present tense, speaking speed and "case file" framings are untested choices.
- People **share** what fills them with awe, more than what makes them sad. A study of thousands of news articles. *Strong, for articles.*

### What lasts
- YouTube's rule on inauthentic content (in force since 15 July 2025) makes channels of templated, near-identical videos
  ineligible for money. A steady format with really different content each time reads as fine. That last part is our reading.
- No controlled evidence exists for "series" or "signature formats". They are sensible, not proven.

### What people ask
- The same questions lead the lists of most searched faith questions in both years found: Is there a God? Why does God
  allow suffering? Is the Bible reliable? Is Jesus God? Can I know God personally? Is there only one way? Does life have a purpose?
- In the one study with real numbers (2019): "What is the Bible?" about 1.8 million searches a month, "Who is Jesus?" about
  1.5 million, and gospel, salvation and sin over 300,000 each. **The biggest searches are the most basic.**
- A large question-and-answer site's most asked list includes where Jesus was between His death and rising, the Trinity and
  divorce. (Only snippets of that list were readable.) A Bible study site calls "Who did Cain marry?" one of its most frequent.
- Lists of "things people think are in the Bible" repeat the same myths: the apple, three kings, the stable, Lucifer,
  Mary Magdalene, "this too shall pass", "God works in mysterious ways".
- People outside the Church most often name **hypocrisy** as their reason for doubt (a US survey), then suffering. Half of
  young adults in another survey hesitate to share their doubts.
- For individual Bible stories there is almost no demand data. Those ideas rest on the stranger test, not on numbers.

## 3. What we were missing

| Gap | What we had | What is new |
|---|---|---|
| A standard for the question itself | rules for the frame, the script and the shape | eight tests + `tools/qa_question.py` |
| A way to never run out of questions | idea lists made by hand | eleven doors + the question hunt |
| "Open with a question" without sameness | 16 opener families | four forms; the screen asks, the voice usually claims |
| The yes/no trap | a note that abstract questions are weak | a named rule and a check |
| A reason for the viewer to care about being right | none | the guess beat (2 to 4 s) |
| A job for the proof by 7 s | "proof by 7 s" | it cracks the guess |
| Rewards on the way | "1 to 3 open questions" | a planned staircase, a small win about every 12 s |
| Beginner questions | few in the first 50 | a third of the new 50 |
| The viewers' own questions | one comment question per video | the ask box: about every fifth video answers one |

## 4. What is still unknown

No study tests any of this on Shorts. Our own sample is five videos. The prediction for each video is logged before it is
made, the curve is read after, and one thing changes at a time. The method becomes a fixed rule when three videos agree.

## Sources

Curiosity, questions and attention:
- https://neuroecon.berkeley.edu/papers/papers_files/Kang_PsychSci_2009.html
- https://pmc.ncbi.nlm.nih.gov/articles/PMC4252494
- https://www.sciencedaily.com/releases/2019/05/190523161150.htm
- https://link.springer.com/article/10.1038/s41539-019-0056-y
- https://eprints.soton.ac.uk/474491/
- https://www.bps.org.uk/research-digest/are-you-more-likely-click-headlines-are-phrased-question
- https://www.sciencedaily.com/releases/2014/01/140108112614.htm
- https://home.uchicago.edu/ourminsky/Banerjee_Urminsky_Headlines.pdf
- https://www.niemanlab.org/2023/03/negative-words-in-news-headlines-generate-more-clicks-but-sad-words-are-more-effective-than-angry-or-scary-ones/
- https://www.ucviden.dk/da/publications/click-bait-forward-reference-as-lure-in-online-news-headlines/
- https://eprints.kingston.ac.uk/47719
- https://www.pubmed.gov/32622725/
- https://www.journals.uchicago.edu/doi/10.1086/677350
- https://openaccess.city.ac.uk/id/eprint/6755/1/SSRN-id2033192.pdf
- https://www.anecdote.com/2008/04/why-should-we-care-about-mystery-stories/
- https://www.pbs.org/newshour/show/psychological-trick-behind-getting-people-say-yes
- https://www.cambridge.org/core/books/multimedia-learning/personalization-voice-and-image-principles/97F9B31362E6491806A4718FECCADE3D
- https://pmc.ncbi.nlm.nih.gov/articles/PMC5736528
- https://faculty.wharton.upenn.edu/wp-content/uploads/2011/11/Virality.pdf

YouTube:
- https://support.google.com/youtube/answer/12220281
- https://techcrunch.com/2025/07/09/youtube-prepares-crackdown-on-mass-produced-and-repetitive-videos-as-concern-over-ai-slop-grows
- https://www.searchenginejournal.com/youtube-targets-mass-produced-content-in-monetization-update/550337/
- https://www.socialmediatoday.com/news/youtube-clarifies-monetization-update-inauthentic-repeated-content/752892/
- https://gulfnews.com/technology/youtube-updates-monetisation-policies-ai-and-repetitive-content-ban-begins-july-15-1.500192660
- https://www.shortimize.com/blog/youtube-shorts-retention-rate (vendor numbers; weak)
- https://vidiq.com/blog/post/increase-audience-retention-youtube/ (vendor advice; weak)

What people ask:
- http://www.christianpost.com/voice/7-most-googled-questions-about-god.html
- https://relevantmagazine.com/life5/what-the-most-googled-faith-questions-in-2025-say-about-our-spiritual-state/
- https://reasonablefaith.org/reasonable-faith-video-podcast/the-seven-most-googled-questions-about-god
- https://www.thegospelcoalition.org/article/search-bar-spiritual-battleground/
- https://www.biblegateway.com/blog/?p=6770
- https://gotquestions.org/top20.html
- https://gotquestions.org/not-in-the-Bible.html
- https://gotquestions.org/Cains-wife.html
- https://reformedanswers.org/answer.asp/file/40601
- https://www.blueletterbible.org:443/faq/cain.cfm
- https://www.biblicalarchaeology.org/daily/biblical-topics/hebrew-bible/who-was-the-wife-of-cain/
- https://www.grunge.com/1481205/things-people-think-in-bible-are-not/
- https://www.beliefnet.com/faiths/christianity/7-common-christian-beliefs-that-arent-in-the-bible
- https://www.crosswalk.com/church/pastors-or-leadership/christianity-questions-answers/5-verses-you-thought-were-in-the-bible-arent.html
- https://www.livescience.com/bizarre-biblical-stories.html
- https://biblehub.com/q/
- https://www.barna.com/trends/3-common-reasons-people-doubt-christianity/
- https://www.logos.com/grow/five-questions-gen-z-is-asking/
- https://research.lifeway.com/wp-content/uploads/2026/06/Generation-Z-Summary-of-Results-for-Release.pdf
- https://petapixel.com/2025/06/03/viral-ai-videos-bring-bible-figures-to-life-as-influencers
- https://npr.org/2025/09/07/nx-s1-5518263/ai-bible-christianity-content
- https://www.revid.ai/case-studies/george-michael-bible-channel
