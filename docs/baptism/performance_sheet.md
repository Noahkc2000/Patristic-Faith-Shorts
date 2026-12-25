# Performance sheet: baptism

How to read `voiceover/scripts/baptism.txt`. About **31 seconds** at these paces (86 words; the channel average is 157 words a minute).

**Three rules for the whole read**

1. One voice, close and calm, as if to one person across a table. Never a preacher, never an advert.
2. ONE planned pause, before line 8. Every other gap is an ordinary breath (0.2 to 0.4 s; nothing over 0.48 s).
3. Stress means a little LONGER and a little higher, not louder. One or two words a line, never more.

| # | Line | Role | Pace | Takes about | Stress | Before it | How |
|---|---|---|---|---|---|---|---|
| 1 | John baptizes sinners. Then Jesus gets in **line**. | hook | quick | 3.0 s | line | — | Quick and sure. No pause inside it. The key word lands by 1.2 s. |
| 2 | But Jesus has **no** **sins** to wash away. | turn | a touch slow | 2.4 s | no, sins | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 3 | John tries to stop him. "I **need** to be baptized by you, and you come to me?" | quote | a touch slow | 5.0 s | need | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 4 | But Jesus says, "Allow it **now**." So John allows it. | turn | a touch slow | 3.3 s | now | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 5 | Jesus steps into the water where they confessed their **sins**. | set-up | even | 4.2 s | sins | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 6 | But the sky **opens**. A voice says, "This is my **beloved** Son, with whom I am well pleased." | turn | a touch slow | 5.9 s | opens, beloved | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 7 | Christians have long read it this **way**. | set-up | even | 2.7 s | way | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 8 | He went in to **stand** where we **stand**. | payoff | slow | 2.6 s | stand, stand | **THE PAUSE, 0.55 s** | The slowest line. Level, not loud. Stop cleanly on the last word (no trailing breath). |

## Words to watch

- Sent with a respelling (proven on this voice): none in this script
- Not proven yet (listen to these in every take; `take_picker.py` checks them against the transcript): none in this script

## Text to send to the voice model

Words and punctuation only. The planned pause is written as `...` at the end of the line before it.

```
John baptizes sinners. Then Jesus gets in line.
But Jesus has no sins to wash away.
John tries to stop him. "I need to be baptized by you, and you come to me?"
But Jesus says, "Allow it now." So John allows it.
Jesus steps into the water where they confessed their sins.
But the sky opens. A voice says, "This is my beloved Son, with whom I am well pleased."
Christians have long read it this way...
He went in to stand where we stand.
```

## After recording

1. Make 3 takes or more (the model does not read the same way twice).
2. `python tools/stt.py <take>.mp3 voiceover/output/baptism_<take>_words.json` for each take.
3. `python tools/take_picker.py docs/baptism/performance_sheet.json --takes voiceover/output/baptism_*_words.json` picks the best take for each line and lists every rushed or glitchy line.
4. Splice only as the picker says (cuts inside silence, never a time-stretch). A line with no clean take is voiced again by itself.
