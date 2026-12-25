# Upload pack — nicholas ("Why Santa comes at night")

File to upload: `out/nicholas/nicholas_v5_final_upload.mp4` (the finished v5 with the colour labels YouTube asks for; same picture, same sound; 1080×1920, 30 fps, 45.9 s, −14.3 LUFS, true peak −1.4). Phone copy for a quick look:
`out/nicholas/nicholas_v5_phone.mp4`. This is a NEW upload. The first Santa video stays up; never delete it.
Best before 25 December.

## Title (use the first one)
1. **Why Santa Only Comes at Night** (29 letters) — use this
2. The Real Reason Santa Comes at Night
3. Saint Nicholas and the Three Bags of Gold
4. Why Does Santa Come at Night? The Saint Nicholas Legend
5. The Legend Behind Santa's Night Visits

## Description (1–2 sentences, one sources line, 3 hashtags)
Santa Claus means Saint Nicholas. The old legend says he threw three bags of gold through a poor neighbour's window, always at night, and when he was caught he asked for one promise.

Sources: Matthew 6:3-4; Michael the Archimandrite, Life of St Nicholas 9-18. Full list in the pinned comment.

#Shorts #SaintNicholas #Christmas

## Pinned comment
```
He made the father promise to tell no one. So how do we know the story?

Sources:
• Scripture: Matthew 6:3-4 (World English Bible): "...your Father who sees in secret will reward you openly." The card in the video quotes verse 4.
• The legend: Michael the Archimandrite, Life of St Nicholas, sections 9 to 18. It is the oldest Life that survives, and it was written centuries after Nicholas died. It has the neighbour who lost everything, the three daughters, the gold thrown through the window at night three times, the father who stays awake, runs after him, falls at his feet, and is made to promise silence.
• This is a legend, not a record. The 1911 Encyclopaedia Britannica ("Nicholas, St") says none of the stories about him can be confirmed as history. The same article says the custom of giving presents in secret "is said to have originated" in this story.
• "So only God will see" is our own summing up, in the words of Matthew 6:4. The Life gives his reasons (he did not want to shame the father, and he did not want praise) but does not quote the verse.
• What we softened: the old Life says the father meant to put his daughters in a brothel. We say "sell".
• What the gold was for: a dowry. A bride needed one, and he had none.
• "Santa Claus means Saint Nicholas": the name comes through the Dutch Sinterklaas. A New York newspaper of 1773 speaks of "St. Nicholas, otherwise called St. A Claus".
• Nicholas was later bishop of Myra in Lycia (today Turkey), traditional dates about 270 to about 343. The legend puts the gifts before he was a bishop, so "about AD 300" on screen is a rounded, traditional date.
```

## Thumbnail (channel grid / search; the swipe feed shows frame 0)
**Made 2026-12-23, the owner's pick: TELL NO ONE.** File: `docs/nicholas/nicholas_thumbnail.png` (copies in the project root and in `out/nicholas/`).
Santa in the dark bedroom, close, eyes on the viewer, one finger at his lips, the gift hanging from his other fist. Three
words that add a secret the title does not have. No cross mark, no arrows. Code: `src/nicholas/NicholasThumb.tsx`
(comp `NicholasThumb`, frame 0). Two other options were built and are kept in the same comp: frame 1 HE GOT CAUGHT (Santa
stopped mid-step, from the pillow), frame 2 NOT TOYS. GOLD. (young Nicholas at his lit window, a bag of gold on the sill).
Render: `GL=angle node tools/stills.mjs NicholasThumb out/nicholas/thumb/s 0,1,2 1`.

## Upload checklist (the owner ticks these himself; docs/channel/UPLOAD_CHECKLIST.md)
- [ ] Audience: **No, it's not made for kids** (it is about Santa, but it is made for a general audience; "made for kids" turns comments off)
- [ ] Altered or synthetic content: **Yes** (the score is ElevenLabs Music, AI music; the narrator is an ElevenLabs voice)
- [ ] Includes paid promotion: **No**
- [ ] Category: Education · Language: English · Comments on, hold potentially inappropriate comments
- [ ] Subtitles: upload `out/nicholas.en.srt`
- [ ] Pin the comment above right after publishing
- [ ] Log the real "stayed to watch" beside the hook lab's prediction (67–75 %) in `docs/opener_log.md`

## The one change this video tests
The first Santa video opened on a label over a skull and told the life of Nicholas as a list of facts. This one opens
on Santa caught in a child's room with a question on screen from frame 0, tells ONE story (three bags, one chase), and
gives the answer as the last line. Compare "stayed to watch" and average viewed with the first Santa video.
