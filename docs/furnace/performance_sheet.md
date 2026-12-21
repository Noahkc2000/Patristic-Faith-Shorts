# Performance sheet: furnace

How to read `voiceover/scripts/furnace.txt`. About **49 seconds** at these paces (127 words; the channel average is 157 words a minute).

**Three rules for the whole read**

1. One voice, close and calm, as if to one person across a table. Never a preacher, never an advert.
2. ONE planned pause, before line 11. Every other gap is an ordinary breath (0.2 to 0.4 s; nothing over 0.48 s).
3. Stress means a little LONGER and a little higher, not louder. One or two words a line, never more.

| # | Line | Role | Pace | Takes about | Stress | Before it | How |
|---|---|---|---|---|---|---|---|
| 1 | Three men were **tied** up and thrown into a **furnace**. | hook | quick | 3.1 s | tied, furnace | — | Quick and sure. No pause inside it. The key word lands by 1.2 s. |
| 2 | They walked out alive. You'd guess the fire burned **nothing**. | set-up | even | 4.1 s | nothing | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 3 | But it killed the **soldiers** who threw them in. | turn | a touch slow | 3.2 s | soldiers | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 4 | Shadrach, Meshach and Abednego would not **bow** to the king's gold statue. | set-up | even | 5.1 s | bow | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 5 | They told him: "Our God can save us. But **even** if He doesn't, we will not **bow**." | quote | a touch slow | 5.3 s | even, bow | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 6 | Furious, he made the **furnace** **seven** times hotter. | set-up | even | 3.5 s | furnace, seven | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 7 | But when he looked into the fire, he **jumped** up. | turn | a touch slow | 3.3 s | jumped | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 8 | "Didn't we throw in three? I see **four**, walking in the fire. And the fourth looks like a **god**." | quote | a touch slow | 6.4 s | four, god | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 9 | The king said their **God** had sent an **angel**. | set-up | even | 2.8 s | God, angel | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 10 | They came out. Hair **not** singed. Clothes not burned. No smell of **smoke**. | set-up | even | 4.7 s | not, smoke | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 11 | On those three, the fire burned **one** thing: the **ropes**. | payoff | slow | 4.2 s | one, ropes | **THE PAUSE, 0.55 s** | The slowest line. Level, not loud. Stop cleanly on the last word (no trailing breath). |

## Words to watch

- Sent with a respelling (proven on this voice): none in this script
- Not proven yet (listen to these in every take; `take_picker.py` checks them against the transcript): none in this script

## Text to send to the voice model

Words and punctuation only. The planned pause is written as `...` at the end of the line before it.

```
Three men were tied up and thrown into a furnace.
They walked out alive. You'd guess the fire burned nothing.
But it killed the soldiers who threw them in.
Shadrach, Meshach and Abednego would not bow to the king's gold statue.
They told him: "Our God can save us. But even if He doesn't, we will not bow."
Furious, he made the furnace seven times hotter.
But when he looked into the fire, he jumped up.
"Didn't we throw in three? I see four, walking in the fire. And the fourth looks like a god."
The king said their God had sent an angel.
They came out. Hair not singed. Clothes not burned. No smell of smoke...
On those three, the fire burned one thing: the ropes.
```

## After recording

1. Make 3 takes or more (the model does not read the same way twice).
2. `python tools/stt.py <take>.mp3 voiceover/output/furnace_<take>_words.json` for each take.
3. `python tools/take_picker.py docs/furnace/performance_sheet.json --takes voiceover/output/furnace_*_words.json` picks the best take for each line and lists every rushed or glitchy line.
4. Splice only as the picker says (cuts inside silence, never a time-stretch). A line with no clean take is voiced again by itself.
