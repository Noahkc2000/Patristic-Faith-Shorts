# Upload pack — sin ("God Made Everything Good. So Who Made Sin?")

File to upload: `out/sin/sin_v5_final_upload.mp4` (written by `python tools/phone_view.py out/sin/sin_v5_final.mp4 --upload`;
1080×1920, 30 fps, 100.0 s). STATE: made and checked on 2026-12-27 (see the last section of this page).

## Title (use the first one)
1. **God Made Everything Good. So Who Made Sin?** (42 letters) — use this
2. Where Did Sin Come From? Not From God
3. Did God Create Sin? Look at What the Bite Made
4. What Is Sin, Exactly? St. Basil Explained It With an Eye

## Description (1–2 sentences, one sources line, 3 hashtags)
Genesis calls the world "very good", and then two people hide from the One who made them. So where did sin come from, and what is it?

Sources: Genesis 1:31, 2:17, 2:25, 3:1-21; 1 Timothy 2:14; St. Basil the Great, "That God Is Not the Cause of Evils". Full list in the pinned comment.

#Shorts #Bible #Genesis

## Pinned comment
```
Had you ever asked where sin came from, if God made everything good?

Sources:
• Scripture (New King James Version): Genesis 1:31 ("very good"); 2:17 ("you shall surely die"); 2:25 ("were not ashamed"); 3:5 ("you will be like God"); 3:7-10; 3:9 ("Where are you?"); 3:12 ("The woman whom You gave to be with me"); 3:21; 1 Timothy 2:14 ("was not deceived"); Romans 5:12.
• The eye and the blindness come from St. Basil the Great, the homily "That God Is Not the Cause of Evils" (about AD 369). Our sentence is a paraphrase, not his exact words. He also speaks there of turning toward the Sun or toward the shadow of our own body.
• Our reasoning, not a verse: "a love that can't refuse isn't love"; "the bite didn't create one new thing"; the shadow as a picture of sin; the cut branch as a picture of death. Genesis gives the command and its result. It gives no reason for the tree.
• Inferences we name: "life without death" (from Genesis 2:17 and Romans 5:12); "God walking in the garden" before the fall (Genesis 3:8 tells it after they ate).
• What the video does not deny: death is also God's sentence (Genesis 2:17, 3:19), and He barred the way to the tree of life (Genesis 3:22-24). Genesis 3:22 also says the man had "become like one of Us, to know good and evil"; our line is about what they saw in that moment.
• Our picture, not the text: Genesis says "fruit" and never names it; the fig leaves as a bush they hide in; the light among the trees for God walking in the garden. God the Father is never drawn as a man.
• Eve ate first and gave to Adam (Genesis 3:6). Paul says Adam was not deceived (1 Timothy 2:14).
```

## A reply to keep ready: "Then where did the serpent's evil come from?"
```
Good question, and Genesis 3 does not answer it. Later Scripture names the serpent as the devil (Revelation 12:9), says he "does not stand in the truth" (John 8:44), and speaks of angels who "did not keep their proper domain" (Jude 6). So the Christian answer is the same one, one step back: not a thing God made evil, but a good creature who turned away. Scripture tells us that it happened. It tells us very little about how.
```
Before posting this reply: read the three verses once in a printed or online NKJV. They were written here from memory.

## A reply to keep ready: "Genesis 3:22 says they did become like God"
```
It does: "the man has become like one of Us, to know good and evil." Our line is about what they saw in that moment (Genesis 3:7): they saw that they were naked, and they hid. They came to know evil by doing it, which is not how God knows it.
```
The last sentence is a common reading, not a verse; drop it if in doubt.

## Thumbnail (channel grid / search; the swipe feed shows frame 0)
BUILT: `out/sin/sin_thumbnail.jpg` (2160 × 3840, under 2 MB; drawn from scene code, `src/sin/SinThumb.tsx`).
**A TRAP?** over the video's own first second: her hand an inch under the one dark fruit. Two words, no cross.
`python tools/thumb_lab.py --check` prints PASS (`docs/sin/thumb_check.json`).
Why not the three ideas planned before the build: the lab failed WHO MADE SIN? and GOD MADE THIS? (they add no word
the title does not already have, and the second gives the answer away); NOT A THING is the answer itself. A TRAP? is said
in the video at 26 s and the video answers it ("No.").
Its warnings, looked at: an object thumbnail has no face (the lab's face moments were weaker pictures); a little busy at
grid size (the leaves).

## Upload checklist (the owner ticks these himself; docs/channel/UPLOAD_CHECKLIST.md)
- [ ] Audience: **No, it's not made for kids**
- [ ] Altered or synthetic content: **Yes** (the score is ElevenLabs Music, AI music; the narrator is an ElevenLabs voice)
- [ ] Includes paid promotion: **No**
- [ ] Category: Education · Language: English · Comments on, hold potentially inappropriate comments
- [ ] Subtitles: upload the `.srt` named in the last section
- [ ] Pin the comment above right after publishing
- [ ] Log the real "stayed to watch" beside the prediction (plain guess 57 to 70 %) in `docs/opener_log.md`

## The one change this video tests
Three questions in the first ten seconds, and a length of 100 seconds, about twice our usual. Compare "stayed to watch"
and the curve at 30 s, 60 s and 90 s with Baptism (35 s, one question).

## Before the upload, to be read by a person
- Every verse on screen against a printed NKJV ("You shall surely die." is a fragment of Genesis 2:17; the card "It was
  very good." was taken off the screen on 2026-12-27, the captions say VERY GOOD under GENESIS).
- The four Fathers of the ledger's "TO BE CHECKED" list are NOT in the pinned comment, because nobody has read them.

## State of the files (2026-12-27, draft 5: this is the one to upload)
- Final: `out/sin/sin_v5_final.mp4` (100.0 s). Upload this one: `out/sin/sin_v5_final_upload.mp4` (the same picture and sound
  with the colour labels YouTube asks for; upload check PASS).
- Subtitles: `out/sin/sin.en.srt` (58 cues; the voice did not change). Thumbnail: `out/sin/sin_thumbnail.jpg` (check FRESH).
- Checks on draft 5: `qa_all.py --final` PASS (no failing row, warnings looked at), opening gate PASS (VERY ENGAGING;
  weakest point: no face until 3.67 s; one blind viewer of draft 4 called the opening "good", not "very engaging"),
  phone check PASS (0 to fix), six proofs 5 of 6 (hands have a job: WARN, the tool reads the rig's hidden hands), audio
  PASS (-14.0 LUFS, true peak -1.85 dBTP), phone speaker PASS with a warning, colour arc PASS, flicker PASS.
- Blind reviews: draft 2 (34 shared findings, `docs/sin/fresh_eyes_v2.md`) and draft 4 (26 shared or serious findings,
  `docs/sin/fresh_eyes_v4.md`); every one has a verdict. No blind viewer has seen draft 5.
- Hours: about 19.5 from the recording (2026-12-26 13:40) to draft 5 (2026-12-27 09:10). Draft 1 came after about 10.
- NOT done: nobody has LISTENED to the mix or the music; one voice take, not three; the four Fathers of the ledger's
  "TO BE CHECKED" list are unread; the verse cards are not yet read against a printed Bible.
- Left open on purpose: Adam does not run in behind Eve at 49 s (no room in the frame); St Basil's left forearm is a
  little short in the wide shot; the two head shadows at 53 to 58 s are soft lobes; Eve's nose changes from a dot to a
  line once in shot 14 (a full head turn on the shared rig).
