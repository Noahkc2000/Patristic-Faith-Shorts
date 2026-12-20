# Performance sheet: bury

How to read `voiceover/scripts/bury.txt`. About **54 seconds** at these paces (135 words; the channel average is 157 words a minute).

**Three rules for the whole read**

1. One voice, close and calm, as if to one person across a table. Never a preacher, never an advert.
2. ONE planned pause, before line 15. Every other gap is an ordinary breath (0.2 to 0.4 s; nothing over 0.48 s).
3. Stress means a little LONGER and a little higher, not louder. One or two words a line, never more.

| # | Line | Role | Pace | Takes about | Stress | Before it | How |
|---|---|---|---|---|---|---|---|
| 1 | A son asks to bury his **father**. | hook | quick | 1.8 s | father | — | Quick and sure. No pause inside it. The key word lands by 1.2 s. |
| 2 | Jesus says, "Let the **dead** bury their own dead." | quote | a touch slow | 3.3 s | dead | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 3 | **Heartless**? Burying your father was a son's sacred duty. | set-up | even | 3.9 s | Heartless | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 4 | But Jews buried their dead fast... usually the same **day**. | turn | a touch slow | 3.9 s | day | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 5 | So why is he here with Jesus, **not** at a **grave**? | turn | a touch slow | 3.0 s | not, grave | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 6 | Listen: "Lord, let me **first** go and bury my father." | quote | a touch slow | 3.6 s | first | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 7 | **First**. | beat | slow | 0.6 s | First | 0.38 s | Slow. Every word gets its own weight. Leave a clear gap after it. |
| 8 | His father may still be **alive**. "Bury my father" can mean: let me stay until he dies. | quote | a touch slow | 5.9 s | alive | 0.38 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 9 | That could take **years**. | set-up | even | 1.6 s | years | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 10 | Me **first**. Then You. | set-up | even | 1.2 s | first | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 11 | But Jesus already said: "Seek **first** the kingdom of God." | turn | a touch slow | 3.9 s | first | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 12 | He isn't against fathers. He's against "**later**." | quote | a touch slow | 3.4 s | later | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 13 | And "the dead"? Likely the spiritually dead: people far from **God**. | quote | a touch slow | 4.7 s | God | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 14 | Luke adds what we skip: "But you, go and proclaim the kingdom of **God**." | quote | a touch slow | 5.0 s | God | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 15 | Others can bury the dead. Jesus sends you to **wake** them. | payoff | slow | 4.2 s | wake | **THE PAUSE, 0.55 s** | The slowest line. Level, not loud. Stop cleanly on the last word (no trailing breath). |

## Words to watch

- Sent with a respelling (proven on this voice): none in this script
- Not proven yet (listen to these in every take; `take_picker.py` checks them against the transcript): none in this script

## Text to send to the voice model

Words and punctuation only. The planned pause is written as `...` at the end of the line before it.

```
A son asks to bury his father.
Jesus says, "Let the dead bury their own dead."
Heartless? Burying your father was a son's sacred duty.
But Jews buried their dead fast... usually the same day.
So why is he here with Jesus, not at a grave?
Listen: "Lord, let me first go and bury my father."
First.
His father may still be alive. "Bury my father" can mean: let me stay until he dies.
That could take years.
Me first. Then You.
But Jesus already said: "Seek first the kingdom of God."
He isn't against fathers. He's against "later."
And "the dead"? Likely the spiritually dead: people far from God.
Luke adds what we skip: "But you, go and proclaim the kingdom of God."
Others can bury the dead. Jesus sends you to wake them.
```

## After recording

1. Make 3 takes or more (the model does not read the same way twice).
2. `python tools/stt.py <take>.mp3 voiceover/output/bury_<take>_words.json` for each take.
3. `python tools/take_picker.py docs/bury/performance_sheet.json --takes voiceover/output/bury_*_words.json` picks the best take for each line and lists every rushed or glitchy line.
4. Splice only as the picker says (cuts inside silence, never a time-stretch). A line with no clean take is voiced again by itself.
