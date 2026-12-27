# Upload checklist (the owner's page)

One video, top to bottom. Claude prepares everything marked [C] and hands it over in `docs/<video>/youtube.md`.
The boxes marked [YOU] are clicked by the owner in YouTube Studio; only he can.

## Before you open Studio

- [C] The final video passed the last gate (`qa_all.py --final`) and comes with a short "Caught and fixed" list.
- [C] `python tools/qa_package.py docs/<video>/youtube.md` shows no FAIL.
- [C] The captions file exists: `out/<video>.en.srt`.
- [YOU] Watch it once on your phone, sound on, then once with the sound off. If anything feels wrong, say so before uploading.

## In Studio: Details

- [YOU] **Title**: the one marked "use this" (50 letters or fewer).
- [YOU] **Description**: paste it whole (one or two sentences, one line of sources, three hashtags, `#Shorts` first).
- [YOU] **Thumbnail**: the picked one (it shows on the channel page and in search, not in the swipe feed).
- [YOU] **Playlist**: the video's series. Add it to the Shorts series too, when Studio shows that feature.
- [YOU] **Audience: "No, it's not made for kids."** The channel is for a general audience. "Made for kids" would switch
  off comments and personal ads. Do not age-restrict.

## In Studio: the disclosure boxes (under "Show more")

- [YOU] **Altered or synthetic content (YouTube now calls it "AI use"): it follows the music.** A video whose music was
  made with an AI tool (all of ours from 2026-12-05 to the sin video) is what YouTube asks a YES for. A video with
  people-made music (every new one since 2026-12-27, `docs/RULES_CURRENT.md`, last section) needs no yes for its music.
  The animation is drawn in code and needs no label. YouTube says the label does not limit reach or earnings.
- [YOU] **The music credit**, when `docs/<video>/music.md` gives one: paste that line into the description, word for
  word, BEFORE you publish. With a paid library: the channel is safelisted there before the upload. A Short over one
  minute with a copyright claim is blocked, so this line is not optional.
- [YOU] **Paid promotion: tick "includes paid promotion" ONLY when a sponsor paid or gave something.** Then the sponsor
  is also named in words in the video and in the description. Never in the hook, never in the last line.
- [YOU] **Category**: Education. **Language**: English. **Captions certification**: none.
- [YOU] **Comments**: on, "hold potentially inappropriate comments for review".
- [YOU] **Remixing**: allow video and audio (it spreads the Short; the original is always linked).

## In Studio: Video elements

- [YOU] **Subtitles**: upload `out/<video>.en.srt` (English, "with timing").
- [YOU] **Related video**: the long video or the series' previous episode, when there is one.

## Visibility

- (2026-12-24: the hour is NOT a lever for Shorts, channel-growth "posting hour", 2026-12-21. Never hold a video back for an hour. A regular slot is only for your own rhythm.)
- [YOU] Schedule for the regular slot (Tuesday or Friday, the hour your viewers are on: Studio, Analytics, Audience).
- [YOU] Never delete and re-upload a Short. A weak start is information; a re-upload throws it away.

## The first hour

- [YOU] Post the **pinned comment** (it is in the pack): one honest question, then the sources. Pin it.
- [YOU] Answer the first comments. Heart the good ones.
- [C] The video is logged in `docs/opener_log.md`, `docs/engagement_log.md` and `docs/variation_log.md`.

## After two or three days

- [YOU] Send the numbers. The prompt is in `docs/PROMPT_LIBRARY.md`, number 10: stayed to watch, average viewed,
  views, and the curve at 0, 5, 10, 15, 20, 30, 40 seconds.
- [C] They go into the numbers file and the second-by-second sheet, and ONE change goes to the next video.

## Once a month

- [YOU] Studio, Earn: are the Partner Program numbers closer? Any new terms to accept? (Updated terms must be accepted
  by 31 January 2027 for channels already in the program.)
- [YOU] At least one upload or one Post every month, whatever happens: a channel that is silent for six months can
  have its earning switched off.
