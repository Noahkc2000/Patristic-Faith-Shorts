# Music, question hooks and the engagement audit (2026-12-20)

The owner asked three things: which background music works best (five samples to choose from), whether every video
should open with a question, and whether we really have the best methods for getting and keeping viewers.

How sure this is: outside research on these exact questions is thin and often disagrees. Vendor blogs are not evidence.
Our own five measured videos are a small sample, but they are OUR viewers. Each claim below says which kind it rests on.

## 1. Background music

### What the research says

| Finding | Source kind | What it means for us |
|---|---|---|
| No study was found that tests music against no music on YouTube Shorts retention. Studies on other short clips disagree. | search of studies, 2026-12-20 | Nobody can promise that music raises "stayed to watch". We have to measure it ourselves. |
| Music and sounds added to a narrated lesson can LOWER what people learn (the "coherence principle"); removing extras is one of the strongest effects in that research. | Moreno and Mayer; later meta-analyses | Music must never compete with a fact line. Keep it low, and thin it where the script teaches. |
| Lyrics and FAMILIAR tunes hurt understanding of speech most; low, fast piano also hurts. | Indiana University auditory lab studies | Always instrumental, always original (never a known hymn tune under the voice), sparse, out of the voice's range. |
| Strong feeling in music comes with CHANGE: a new instrument entering, a harmony shift, a sudden change in loudness; "awe" goes with a sense of size. | music psychology studies on chills and awe | A score that changes on the story's turns and opens up on the reveal does more than a constant bed. |
| On Facebook Reels, speech over music held viewers better than music alone. | one vendor analysis, not peer reviewed | The voice is the product. Music is seasoning. |

So music is a MOOD and VARIETY tool, not a proven retention tool. Its job on this channel: tell the viewer in two
seconds what kind of video this is, mark the turns, lift the reveal, and make one video feel different from the last.

### The five palettes (one sample of each on the Daniel video)

Files: `out/daniel80/music_test/` (same picture, same voice, same sound effects, same loudness; only the music changes).
Prompts: `docs/daniel80/music_test/*.txt` (1 = `docs/daniel80/score_prompt.txt`). Made with `tools/music_ab.py`. Each is ONE take from
ElevenLabs Music: if a palette is liked but a take has a weak moment, a second take of the same prompt will differ.

| | Palette | Instruments | Feels like | Best for | Risk |
|---|---|---|---|---|---|
| 1 | Ancient world | oud, duduk, frame drum, two cellos, one hand bell | being there, in the Bible's own world | Old Testament and Gospel STORIES told in their place | can sound "documentary"; the least suspense |
| 2 | Quiet mystery | plucked psaltery with a five-note riddle that keeps returning, breathy low flute, slow plucked bass, glass music-box notes | something hidden being uncovered; you lean in | "the detail everyone misses", hidden things in a known story, hard questions | too sly for grief or the cross |
| 3 | Curious pulse | pizzicato strings, marimba like a quiet clock, clarinet, light hand percussion | a detective working something out; it keeps moving | myth-busting, "count the years", history puzzles, numbers | too light for death or judgment |
| 4 | Still awe | held strings, harp, bowed glass tone, one far bell | a huge quiet room; wonder | who God is, the cross, resurrection, mysteries, prayer | no pulse, so a slow script can feel slower |
| 5 | Rising journey | low string pattern, hammered dulcimer, soft hand drums, a horn | an adventure told quietly; it grows | action stories (David, Exodus, Paul's travels), courage | can push toward "epic", which the channel avoids |
| 6 | Plain piano (reference only) | felt piano, warm strings | tender, but the most common sound on YouTube | shown so the others can be judged against "generic" | the owner asked for music that is NOT generic (2026-12-20) |
| 0 | No music (reference only) | voice + world sound | plain, close, serious | the baseline | may feel bare on a phone |

The owner's brief (2026-12-20): not generic; intriguing, fascinating, a little suspenseful but never too much; it should
make the viewer feel more caught up in the question. Palettes 2 and 3 aim straight at that; 1, 4 and 5 give the range.

### How to use them

- Pick the palette from the VIDEO TYPE, not from habit. Never the same palette three videos in a row (log it in
  `docs/variation_log.md` like every other shape choice).
- One real test is worth more than any opinion: upload two similar videos with different palettes and compare the curves
  with `tools/retention_sheet.py`. Until three videos agree, the choice is taste.
- Fixed rules whatever the palette: nothing but the voice under the hook sentence; the score about 20 dB under the voice;
  no deep hits or risers; it changes on the story's turns; it never resolves before the last line.

## 2. Should every video open with a question?

**No. Every video should open a question in the viewer's HEAD. Only some should say it as a question.**

### Our own numbers

| Video | Line 1 | Form | Stayed to watch |
|---|---|---|---|
| Joseph | "The man who raised Jesus never speaks." | a claim with a hidden detail | 70.3 % |
| War | "Peter cut off a man's ear to protect Jesus. Jesus stopped him." | a story fact, then a question | 64.5 % |
| Canon | "You've probably heard Constantine picked the books of the Bible. He didn't." | a myth, denied | 64.0 % |
| Prayer | "God said no to Jesus." | a claim that sounds wrong | 63.3 % |
| Forgive | "Couldn't God just forgive us?" | a spoken question | 50 % (first cut), 59.1 % (re-cut) |

Our only pure question opener is our weakest video; our best opens with a concrete claim. Five videos cannot prove a
rule, and Forgive had other faults (a stranger in frame 0). But nothing in our data says a question is better.

### What the research says

- Curiosity is a wish to fill a SPECIFIC gap in what you know. A specific question in the viewer's mind raises it
  (Loewenstein; Golman and Loewenstein). A claim can open that gap as well as a question can: "never speaks" makes the
  viewer ask "really, never?" by himself.
- Headlines written as questions were rated LESS believable in a KQED experiment, and tests of "curiosity" headlines
  against plain ones give mixed, opposing results.
- A yes/no question gives the viewer a way out: he answers it in his head and swipes.
- Opening every video the same way is also a risk with YouTube's rules on repetitive content, and our own variation
  rules already forbid it.

### The rule

1. By 2 seconds the viewer must be able to say what he is waiting to find out. Check it with one sentence:
   "They stay to learn ___." (Daniel: "how old he really was.")
2. Say it as a spoken question in at most one video in four, and only when the question is CONCRETE and cannot be
   answered yes or no in the head ("How old was Daniel in the lions' den?" works; "Couldn't God just forgive us?" does not).
3. The strongest form we have: the VOICE makes a claim and the HEADLINE on screen asks the question ("Most pictures of
   Daniel are wrong." + "THE WRONG DANIEL?"). The viewer gets certainty and curiosity at once.
4. Never answer it before the last line.

## 3. Do we have the best methods? An honest audit

What is strong: the hook rules and score, five first frames compared before building, a different shape for every
video, a script tested on a stranger, the animatic, words readable on mute, the hidden ending, one honest comment
question. These match what the better sources recommend.

What is missing or weak, most important first:

| Gap | Why it matters | The fix |
|---|---|---|
| **We are not measuring.** Five videos have numbers, two have a curve, and none since 12 December (Unforgivable, Hell, Christmas, Santa, Goliath all show "–"). | Every rule about "what holds viewers" is still a guess until three videos agree. This is the biggest gap by far. | After each upload: read "stayed to watch", "average viewed" and the curve off Studio at 48 hours and send them. One command files them (`tools/yt_stats.py manual ...`). |
| **Too many changes per video.** Each new video changes hook, music, pace and look together. | When a video does well or badly, we cannot tell why. | One planned change per video, written down with a prediction before upload (the hook lab already does this for the opening). |
| **No loop.** Daniel's last frame does not lead back into frame 1 (the check scores it 0). | Replays are one of the few signals every source agrees on. | Plan the last line and last picture at script time so the first frame follows them. Next video. |
| **Shots run long.** Daniel averages 3.05 s a shot; four shots pass 3.5 s. | Our own rule is 1.8 to 2.8 s with a change every 1.5 to 3 s. | Add one insert or a move that lands on a word inside each long shot at the animatic stage. |
| **Nobody has listened.** Sound and music are checked by numbers only. | A mix can pass every number and still feel wrong. | The owner listens on his phone; this music test is the first step. |
| **Music was chosen by habit.** | No evidence either way. | The five palettes above, rotated by video type, then measured. |
| **Upload rhythm.** The plan exists (two a week from January) but has not started. | Consistency and volume give the good videos more chances. | Follow `docs/VIDEO_IDEAS_TOP50_2027.md` in order. |

The honest summary: the methods for MAKING a holding video are close to the best available. The method for LEARNING
from our own viewers is not running. Fixing that is worth more than any new technique.

## Sources

- Moreno and Mayer, coherence principle: https://tecfa.unige.ch/tecfa/teaching/methodo/Moreno_Mayer00.pdf
- Meta-analysis of Mayer's multimedia research: https://par.nsf.gov/biblio/10637927
- Seductive details meta-analysis (news release): https://www.eurekalert.org/news-releases/504893
- Background music and learning, 2023 systematic review (abstract only read): https://journals.sagepub.com/doi/full/10.1177/03057356231153070
- Familiar music and speech understanding: https://acnl.sitehost.iu.edu/pdfs/pmu2022.pdf and https://acnl.sitehost.iu.edu/pdfs/bl2025.pdf
- Music, lyrics and speech (review): https://pmc.ncbi.nlm.nih.gov/articles/PMC4043475
- Background music arrangement, tempo and speech (Salford): https://salford-repository.worktribe.com/output/3636733/effect-of-background-music-arrangement-and-tempo-on-foreground-speech-intelligibility-listening-experiment-settings-snrs-gp-hegp-spreadsheets
- Music on debunking clips: https://bps.org.uk/research-digest/upbeat-tunes-make-tiktoks-expert-debunkers-more-effective
- Music in data videos (preprint): https://openaccess.city.ac.uk/id/eprint/37604/1/3772318.3791466.pdf
- Facebook Reels analysis (vendor): https://emplifi.io/resources/facebook-reels-data/
- Musical awe (Oxford thesis): https://ora.ox.ac.uk/objects/uuid:6647f853-a1ee-436f-a48a-1ef0bd409223
- Music, chills and change (review): https://pmc.ncbi.nlm.nih.gov/articles/PMC5723012
- Beauty and the sublime in music: https://www.psypost.org/how-music-and-images-shape-our-sense-of-the-beautiful-and-the-sublime/
- Curiosity in news consumption: https://deepblue.lib.umich.edu/items/e4235eeb-79e7-4491-85c9-92425c1fd8d9/full
- When curiosity gaps backfire: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11704130/
- Question headlines experiment (KQED): https://www.kqed.org/about/13722/experimenting-with-science-news-headline-format-to-maximize-engagement
- Golman and Loewenstein on curiosity: https://www.cmu.edu/dietrich/news/news-stories/2021/golman-click.html
- Shorts hooks (vendor guides, directional only): https://www.opus.pro/blog/youtube-shorts-hook-formulas and https://www.socialmediaexaminer.com/youtube-shorts-hooks-and-curiosity-loops-that-explode-your-views/
- Shorts algorithm overview (vendor): https://vidiq.com/blog/post/youtube-shorts-algorithm
