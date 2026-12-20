# Performance sheet: daniel80

How to read `voiceover/scripts/daniel80.txt`. About **49 seconds** at these paces (127 words; the channel average is 157 words a minute).

**Three rules for the whole read**

1. One voice, close and calm, as if to one person across a table. Never a preacher, never an advert.
2. ONE planned pause, before line 13. Every other gap is an ordinary breath (0.2 to 0.4 s; nothing over 0.48 s).
3. Stress means a little LONGER and a little higher, not louder. One or two words a line, never more.

| # | Line | Role | Pace | Takes about | Stress | Before it | How |
|---|---|---|---|---|---|---|---|
| 1 | Most pictures of **Daniel** and the lions are **wrong**. | hook | quick | 3.1 s | Daniel, wrong | — | Quick and sure. No pause inside it. The key word lands by 1.2 s. |
| 2 | They show a **young** man; count the **years**. | set-up | even | 2.6 s | young, years | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 3 | He came to Babylon as a **teenage** prisoner. | set-up | even | 2.8 s | teenage | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 4 | He was still there the night Babylon **fell**. | set-up | even | 2.9 s | fell | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 5 | His rivals wanted him gone, and knew he **prayed**. | set-up | even | 3.3 s | prayed | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 6 | So they had the king ban prayer for **thirty** days. | turn | a touch slow | 3.4 s | thirty | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 7 | But **Daniel** went home, knelt at his open window, and **prayed**. | turn | a touch slow | 4.3 s | Daniel, prayed | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 8 | "As he did **before**," the Bible says. | quote | a touch slow | 2.4 s | before | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 9 | So the king, trapped by his own **law**, threw him to the lions. | turn | a touch slow | 4.2 s | law | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 10 | At **dawn** he ran to the pit: "**Daniel**! Did your God save you?" | quote | a touch slow | 4.0 s | dawn, Daniel | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 11 | **Daniel** called back, **unhurt**: God had shut the lions' mouths. | set-up | even | 4.2 s | Daniel, unhurt | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 12 | But he had come as a teenager, **sixty-six** **years** earlier. | turn | a touch slow | 3.9 s | sixty-six, years | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 13 | In that pit, Daniel was not **young**: he was about **eighty**. | payoff | slow | 4.3 s | young, eighty | **THE PAUSE, 0.55 s** | The slowest line. Level, not loud. Stop cleanly on the last word (no trailing breath). |

## Words to watch

- Sent with a respelling (proven on this voice): none in this script
- Not proven yet (listen to these in every take; `take_picker.py` checks them against the transcript): none in this script

## Text to send to the voice model

Words and punctuation only. The planned pause is written as `...` at the end of the line before it.

```
Most pictures of Daniel and the lions are wrong.
They show a young man; count the years.
He came to Babylon as a teenage prisoner.
He was still there the night Babylon fell.
His rivals wanted him gone, and knew he prayed.
So they had the king ban prayer for thirty days.
But Daniel went home, knelt at his open window, and prayed.
"As he did before," the Bible says.
So the king, trapped by his own law, threw him to the lions.
At dawn he ran to the pit: "Daniel! Did your God save you?"
Daniel called back, unhurt: God had shut the lions' mouths.
But he had come as a teenager, sixty-six years earlier...
In that pit, Daniel was not young: he was about eighty.
```

## After recording

1. Make 3 takes or more (the model does not read the same way twice).
2. `python tools/stt.py <take>.mp3 voiceover/output/daniel80_<take>_words.json` for each take.
3. `python tools/take_picker.py docs/daniel80/performance_sheet.json --takes voiceover/output/daniel80_*_words.json` picks the best take for each line and lists every rushed or glitchy line.
4. Splice only as the picker says (cuts inside silence, never a time-stretch). A line with no clean take is voiced again by itself.
