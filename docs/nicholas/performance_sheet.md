# Performance sheet: nicholas

How to read `voiceover/scripts/nicholas.txt`. About **46 seconds** at these paces (118 words; the channel average is 157 words a minute).

**Three rules for the whole read**

1. One voice, close and calm, as if to one person across a table. Never a preacher, never an advert.
2. ONE planned pause, before line 13. Every other gap is an ordinary breath (0.2 to 0.4 s; nothing over 0.48 s).
3. Stress means a little LONGER and a little higher, not louder. One or two words a line, never more.

| # | Line | Role | Pace | Takes about | Stress | Before it | How |
|---|---|---|---|---|---|---|---|
| 1 | Santa **only** comes at **night**. Why? | hook | quick | 1.9 s | only, night | — | Quick and sure. No pause inside it. The key word lands by 1.2 s. |
| 2 | Santa Claus means Saint **Nicholas**. Legend says a father next door to him has lost **everything**. | set-up | even | 6.5 s | Nicholas, everything | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 3 | He's about to **sell** his **three** daughters. | set-up | even | 2.8 s | sell, three | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 4 | But young Nicholas is rich. He throws a bag of **gold** through their window. At **night**. | turn | a touch slow | 5.8 s | gold, night | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 5 | Now one daughter is **safe**. | set-up | even | 1.7 s | safe | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 6 | A **second** bag. A **second** daughter. | set-up | even | 2.2 s | second, second | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 7 | But the father has to **know** who to **thank**. | turn | a touch slow | 2.7 s | know, thank | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 8 | So **night** after night, he stays **awake**. | turn | a touch slow | 2.7 s | night, awake | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 9 | The **third** bag lands. The father runs. He **catches** him. | set-up | even | 3.5 s | third, catches | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 10 | It's **Nicholas**, the young man next door. | set-up | even | 2.8 s | Nicholas | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 11 | The father falls at his feet in **thanks**. | set-up | even | 2.7 s | thanks | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 12 | But Nicholas lifts him up. And makes him **promise**: tell **no** one. | turn | a touch slow | 4.3 s | promise, no | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 13 | Santa comes at night so **only** **God** will see. | payoff | slow | 3.2 s | only, God | **THE PAUSE, 0.55 s** | The slowest line. Level, not loud. Stop cleanly on the last word (no trailing breath). |

## Words to watch

- Sent with a respelling (proven on this voice): none in this script
- Not proven yet (listen to these in every take; `take_picker.py` checks them against the transcript): none in this script

## Text to send to the voice model

Words and punctuation only. The planned pause is written as `...` at the end of the line before it.

```
Santa only comes at night. Why?
Santa Claus means Saint Nicholas. Legend says a father next door to him has lost everything.
He's about to sell his three daughters.
But young Nicholas is rich. He throws a bag of gold through their window. At night.
Now one daughter is safe.
A second bag. A second daughter.
But the father has to know who to thank.
So night after night, he stays awake.
The third bag lands. The father runs. He catches him.
It's Nicholas, the young man next door.
The father falls at his feet in thanks.
But Nicholas lifts him up. And makes him promise: tell no one...
Santa comes at night so only God will see.
```

## After recording

1. Make 3 takes or more (the model does not read the same way twice).
2. `python tools/stt.py <take>.mp3 voiceover/output/nicholas_<take>_words.json` for each take.
3. `python tools/take_picker.py docs/nicholas/performance_sheet.json --takes voiceover/output/nicholas_*_words.json` picks the best take for each line and lists every rushed or glitchy line.
4. Splice only as the picker says (cuts inside silence, never a time-stretch). A line with no clean take is voiced again by itself.
