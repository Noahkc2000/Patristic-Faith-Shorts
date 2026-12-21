# Performance sheet: cana

How to read `voiceover/scripts/cana.txt`. About **49 seconds** at these paces (122 words; the channel average is 157 words a minute).

**Three rules for the whole read**

1. One voice, close and calm, as if to one person across a table. Never a preacher, never an advert.
2. ONE planned pause, before line 11. Every other gap is an ordinary breath (0.2 to 0.4 s; nothing over 0.48 s).
3. Stress means a little LONGER and a little higher, not louder. One or two words a line, never more.

| # | Line | Role | Pace | Takes about | Stress | Before it | How |
|---|---|---|---|---|---|---|---|
| 1 | Jesus' **first** miracle made far too much **wine**. | hook | quick | 2.9 s | first, wine | — | Quick and sure. No pause inside it. The key word lands by 1.2 s. |
| 2 | You picture a few clay jugs, enough for one **wedding**. | set-up | even | 3.6 s | wedding | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 3 | But John counted: six stone jars, twenty to thirty gallons **each**. | turn | a touch slow | 4.7 s | each | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 4 | When the **wine** ran out, His mother told Him: "They have **no** wine." | quote | a touch slow | 4.5 s | no, wine | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 5 | Jesus said: fill those jars with water. To the **brim**. | set-up | even | 3.5 s | brim | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 6 | The servants drew out wine. The man running the feast tasted it: "You have kept the good wine until **now**." | quote | a touch slow | 7.5 s | now | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 7 | Why so **much**? | beat | slow | 1.0 s | much | 0.38 s | Slow. Every word gets its own weight. Leave a clear gap after it. |
| 8 | John calls it a sign: it points to **something**. | set-up | even | 3.1 s | something | 0.38 s | Plain and even. Do not act it; save the colour for the turn. |
| 9 | The prophets had promised: when God comes to rescue His people, the hills will flow with **wine**. | set-up | even | 6.7 s | wine | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 10 | With Jesus, that day had **come**. | set-up | even | 2.1 s | come | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 11 | That's why He made far too much wine: six jars, six to nine **hundred** bottles. | payoff | slow | 6.0 s | hundred | **THE PAUSE, 0.55 s** | The slowest line. Level, not loud. Stop cleanly on the last word (no trailing breath). |

## Words to watch

- Sent with a respelling (proven on this voice): none in this script
- Not proven yet (listen to these in every take; `take_picker.py` checks them against the transcript): none in this script

## Text to send to the voice model

Words and punctuation only. The planned pause is written as `...` at the end of the line before it.

```
Jesus' first miracle made far too much wine.
You picture a few clay jugs, enough for one wedding.
But John counted: six stone jars, twenty to thirty gallons each.
When the wine ran out, His mother told Him: "They have no wine."
Jesus said: fill those jars with water. To the brim.
The servants drew out wine. The man running the feast tasted it: "You have kept the good wine until now."
Why so much?
John calls it a sign: it points to something.
The prophets had promised: when God comes to rescue His people, the hills will flow with wine.
With Jesus, that day had come...
That's why He made far too much wine: six jars, six to nine hundred bottles.
```

## After recording

1. Make 3 takes or more (the model does not read the same way twice).
2. `python tools/stt.py <take>.mp3 voiceover/output/cana_<take>_words.json` for each take.
3. `python tools/take_picker.py docs/cana/performance_sheet.json --takes voiceover/output/cana_*_words.json` picks the best take for each line and lists every rushed or glitchy line.
4. Splice only as the picker says (cuts inside silence, never a time-stretch). A line with no clean take is voiced again by itself.
