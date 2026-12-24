# YouTube's rules for this channel — what YouTube actually says, what it means for us, the pre-upload checklist

Checked 2026-12-14. Official pages first; secondary reports are marked. The earlier, fuller reading of the monetisation
policy is in `docs/research/SUSTAINABLE_CHANNEL_PLAN.md` §2 (quoted text) — this file is the working summary + checklist.
Rules change: re-check the official pages linked at the bottom every ~3 months.

## 1. "Inauthentic content" (monetisation; judged on the WHOLE channel)
- YouTube renamed "repetitious content" to **"inauthentic content"** on 15 July 2025 and said it covers content that is
  **repetitive or mass-produced**; YouTube called it a clarification of an existing rule. Its own example: a channel that
  uploads **narrated stories with only superficial differences between them** — exactly the risk for a narrated-story
  channel, so this applies to us [official: YouTube Help community post, July 2025].
- Content must be "your original creation" and "not be mass-produced, generic, repetitive, or manipulative … made for the
  enjoyment or education of viewers" [official: channel monetisation policies].
- Reviewers look at the channel's **main theme, most-viewed videos, newest videos, biggest share of watch time, metadata
  and About section** [official].
- ALLOWED: the same intro/outro/look if the bulk differs; a series with the same characters **if each video has a distinct
  storyline, focus or concept**; using AI tools when the final product shows your creative vision [official].
- NOT ALLOWED: "characters put in the same situation over and over with the same outcome", template-made AI content with
  no insight, slideshows / scrolling text with little narrative, low educational value with minimal variation [official].
- The policy page now has three named groups: "Generic or Repetitive Content", "Unsatisfying or Off-putting Content" and
  "AI Personas Related to Sensitive Topics" (health, legal, financial, political) [official: Help 1311392, read
  2026-12-24]. [changed 2026-12-24: was "reported by third-party sites only"; audit W22]
**For us:** the variation engine (this skill) + a distinct question per video + the owner's own perspective said out
loud + sources = the strongest possible case that every video is original and educational.

## 2. Shorts originality (recommendations, not monetisation)
- On 1–2 October 2026 YouTube said Shorts recommendations will further prioritise original content and reduce reach for
  re-uploads that add nothing. Commentary, editing and storytelling on reused clips can still surface; minor technical or
  template changes made only to look different are discouraged [press reports of YouTube's announcement: 9to5Google,
  Search Engine Journal, Digital Music News]. Looked at again 2026-12-24: still only via press; YouTube's own post would not open.
**For us:** never upload a "new" Short that is an old one with small changes (a re-cut of the SAME video on the same
channel is fine as an edit of that video — never delete and re-upload). Never post compilations of our own old scenes.

## 3. Reused content (unchanged)
Using someone else's material needs significant original commentary or transformation. **For us:** we draw everything;
music is our own ElevenLabs score; sounds come from licensed libraries (FilmCow, private pro library). Icon art,
paintings, maps: only public-domain/CC0 or redrawn, and credited in the description when used.

## 4. AI disclosure (the box is now called "AI use") [changed 2026-12-24: was "altered or synthetic content"; audit W22]
- Disclosure is required for content that **looks realistic** (could be mistaken for a real person, place or event).
  **Unrealistic / animated** content and minor edits need no label; for unrealistic, animated pictures the
  disclosure shows in the expanded description [official help page; YouTube blog, May 2026].
- "AI generated music" is on YouTube's list of what must be disclosed, and for it "a label in the video player may also
  appear." Which applies to an animated Short with an AI score is not stated [Help 14328491, read 2026-12-24].
  [changed 2026-12-24: was "shows only in the expanded description" for all animated content; audit W22]
- From 2026 YouTube can **auto-label** undisclosed realistic AI content, and some labels can't be removed. A label alone
  does not change recommendations or monetisation [official blog; press].
- **For us (unchanged house rule):** tick "AI use: Yes" on every video that uses the ElevenLabs score (AI music) and the
  ElevenLabs narrator (a stock AI narrator voice is not named either way by YouTube). YouTube: "Disclosing AI content alone
  won't limit a video's audience or impact its eligibility to earn money." [changed 2026-12-24: was "altered or
  synthetic"; audit W22]

## 5. Community Guidelines that touch a faith channel
| Policy | What it means for us |
|---|---|
| **Hate speech** (religion is a protected attribute) | Fair to every group: never mock or demean Jews, Muslims, Catholics, Protestants, atheists, Pharisees as a people. Disagree with IDEAS, respect PEOPLE (CHANNEL_DIRECTION already says this). |
| **Violent or graphic content** | The crucifixion and martyrdoms are shown symbolically, no blood/gore (CLAUDE.md §11). Educational context in the description. |
| **Spam & deceptive practices** | No title/thumbnail that promises something the video doesn't deliver ("misleading metadata"); a thumbnail must not suggest content the video doesn't contain (thumbnail policy, can bring a strike). No tag stuffing. Our honest-hook rule covers it. |
| **Fake engagement / engagement manipulation** | Asking people to comment or subscribe is fine; offering rewards for likes/subs, "comment 'Amen' or…", sub-for-sub, or the same comment pasted on other channels is not. |
| **Misinformation** | Mostly medical/election; for us: no false historical claims stated as fact — Part 4's claim ledger. |
| **Made for kids** | Mark "No, it's not made for kids" (audience is adults/teens; crucifixion and hard questions). Made-for-kids turns off comments and the notification bell → kills engagement. |
| **External links** | Only to safe pages (our Patreon / sources); never to anything that breaks the rules. |

## 6. PRE-UPLOAD CHECKLIST (every video — paste the ticks into the delivery message)
1. ☐ `plan_variation.py --check` passed and the row is in `docs/variation_log.md` (distinct storyline + shape).
2. ☐ The title and thumbnail promise exactly what the video pays (the payoff answers the title's question).
3. ☐ Thumbnail shows only what is in the video; no misleading symbols (CLAUDE.md thumbnail rules).
4. ☐ Description: 1–2 plain sentences + one line of sources + 3 hashtags (#Shorts first); no keyword lists.
5. ☐ Pinned comment: the honest question + the full source list.
6. ☐ "AI use": YES when the score or the ElevenLabs narrator is used [changed 2026-12-24: the box was called "Altered or
   synthetic content"; audit W22]. Keep the old name in the upload pack as well: `tools/qa_package.py` (A1) looks for it.
7. ☐ Audience: "No, it's not made for kids".
8. ☐ Language, category (Education or Nonprofits & Activism? → **Education**), caption track uploaded (the script text).
9. ☐ Related video: link the Short to the series playlist's best video or a long-form video when one exists (Studio →
   the Short → Related video). Set in Studio on the web; needs advanced features [changed 2026-12-24: was "not available
   through the API", which nobody re-checked; audit W22].
10. ☐ Fair to every group; no graphic violence; every factual claim in the claim ledger (Part 4).
11. ☐ No re-upload of a deleted video; no near-duplicate of an older Short.

## Sources
- [YouTube channel monetization policies (Help)](https://support.google.com/youtube/answer/1311392?hl=en)
- [Response to creator questions about YPP policies, July 2025 (YouTube Help community)](https://support.google.com/youtube/blog/356734251)
- [What kind of content can I monetize?](https://support.google.com/youtube/answer/2490020)
- [Disclosing use of GenAI content (the page's title now)](https://support.google.com/youtube/answer/14328491) · [Improving AI labels (YouTube blog)](https://blog.youtube/news-and-events/improving-ai-labels-viewers-creators/) · [How this content was made](https://support.google.com/youtube/answer/15447836?hl=en)
- [Spam policy](https://support.google.com/youtube/answer/2801973?hl=en) · [Fake engagement policy](https://support.google.com/youtube/answer/3399767?hl=en) · [Thumbnails policy](https://support.google.com/youtube/answer/9229980?hl=en) · [External links policy](https://support.google.com/youtube/answer/9054257?hl=en) · [Community Guidelines](https://support.google.com/youtube/answer/9288567?hl=en)
- [Add a related video to your Shorts](https://support.google.com/youtube/answer/14075157?hl=en) · [Related-videos traffic guide (YouTube blog)](https://blog.youtube/creator-and-artist-stories/youtube-related-videos-traffic-guide/)
- Shorts originality, Oct 2026: [9to5Google](https://9to5google.com/2026/10/02/youtube-wont-recommend-unoriginal-shorts/) · [Search Engine Journal](https://searchenginejournal.com/youtube-original-shorts-reposted-clips-reach/591774/) · [Digital Music News](https://www.digitalmusicnews.com/2026/10/02/youtube-shorts-prioritize-original-content/)
- Secondary (unconfirmed details): [Miles Insights](https://milesinsights.com/youtube-inauthentic-content-policy/) · [air.io timeline](https://air.io/en/monetization/youtube-monetization-policy-changes-2026-a-complete-dated-timeline) · [ChannelTerminated](https://channelterminated.com/demonetized/inauthentic-content/)
