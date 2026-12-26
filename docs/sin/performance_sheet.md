# Performance sheet: sin

How to read `voiceover/scripts/sin_paste.txt`. About **101 seconds** at these paces (255 words; the channel average is 157 words a minute).

**Three rules for the whole read**

1. One voice, close and calm, as if to one person across a table. Never a preacher, never an advert.
2. ONE planned pause, before line 13. Every other gap is an ordinary breath (0.2 to 0.4 s; nothing over 0.48 s).
3. Stress means a little LONGER and a little higher, not louder. One or two words a line, never more.

| # | Line | Role | Pace | Takes about | Stress | Before it | How |
|---|---|---|---|---|---|---|---|
| 1 | God made **everything** good. So who made sin? | hook | quick | 2.6 s | everything | — | Quick and sure. No pause inside it. The key word lands by 1.2 s. |
| 2 | Did God create it and let humanity fall, just to **test** us? | question | even | 3.9 s | test | 0.28 s | A real question: the voice rises on the stressed word, not on the last syllable. |
| 3 | And what **is** sin, exactly? | question | even | 1.7 s | is | 0.28 s | A real question: the voice rises on the stressed word, not on the last syllable. |
| 4 | Adam had **everything** to lose: life without death, and God walking in the garden. | set-up | even | 5.6 s | everything | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 5 | Genesis calls it "very good": **no** shame, no hiding, no shadow **between** them. | quote | a touch slow | 5.4 s | no, between | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 6 | Just one warning. Eat from that tree, and "you shall surely **die**." | quote | a touch slow | 4.6 s | die | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 7 | A trap? No. A love that can't refuse isn't love, so God **left** one way to say no. | set-up | even | 5.1 s | left | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 8 | But the serpent offered a shortcut: "you will be like **God**", without God. | turn | a touch slow | 5.1 s | God | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 9 | Eve believed him. Adam didn't; Scripture says he "was **not** deceived", and he ate **anyway**. | quote | a touch slow | 6.2 s | not, anyway | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 10 | Their eyes opened. But what they saw was themselves, naked, and they ran for **leaves**. | set-up | even | 5.9 s | leaves | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 11 | The two who "were **not** ashamed" now hid from the One who **made** them. | quote | a touch slow | 4.6 s | not, made | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 12 | So what had changed? Look closely: that bite didn't create one new **thing**. | turn | a touch slow | 5.2 s | thing | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 13 | Something **left**. | beat | slow | 1.4 s | left | **THE PAUSE, 0.55 s** | Slow. Every word gets its own weight. Leave a clear gap after it. |
| 14 | St. Basil the Great explained it with an eye: God made the eye, not blindness. **Blindness** **is** only sight, gone. | set-up | even | 7.5 s | Blindness, is | 0.38 s | Plain and even. Do not act it; save the colour for the turn. |
| 15 | **Nobody** makes a shadow either; it's only where something blocks the **light**. | set-up | even | 5.2 s | Nobody, light | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 16 | That's sin. **Not** a thing God created, but a good creature turning its **back** on Him. | set-up | even | 5.5 s | Not, back | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 17 | And death? Cut a branch from its tree and **nobody** has to **kill** it. | set-up | even | 4.2 s | nobody, kill | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 18 | But listen to God's **first** words **afterward**. "Where are you?" | turn | a touch slow | 4.1 s | first, afterward | 0.28 s | A small lift on the first word, then slower: this line changes the direction. |
| 19 | Adam blamed his wife, and God: "The woman whom You **gave** to be with me." | quote | a touch slow | 5.0 s | gave | 0.28 s | A touch slower and lower than the narration around it. One voice, not a character voice. |
| 20 | God clothed them **anyway**. | set-up | even | 1.7 s | anyway | 0.28 s | Plain and even. Do not act it; save the colour for the turn. |
| 21 | God never made sin; He came **looking** for us, because | payoff | slow | 4.0 s | looking | 0.28 s | The slowest line. Level, not loud. Stop cleanly on the last word (no trailing breath). |

## Words to watch

- Sent with a respelling (proven on this voice): none in this script
- Not proven yet (listen to these in every take; `take_picker.py` checks them against the transcript): Basil. The saint's name is said BAZ-il (short a, as in "dazzle"), not BAY-zil like the herb. The paste text says "Saint Basil" in full so "St." is never read as "street". If a take says BAY-zil, change the word to "Bazzil" in the paste text only (captions keep "Basil").
- The last word, "because", is left open on purpose: no full stop, the voice stays up, and the Short loops into line 1.

## Text to send to the voice model

Words and punctuation only. The planned pause is written as `...` at the end of the line before it.

```
God made everything good. So who made sin?
Did God create it and let humanity fall, just to test us?
And what is sin, exactly?
Adam had everything to lose: life without death, and God walking in the garden.
Genesis calls it "very good": no shame, no hiding, no shadow between them.
Just one warning. Eat from that tree, and "you shall surely die."
A trap? No. A love that can't refuse isn't love, so God left one way to say no.
But the serpent offered a shortcut: "you will be like God", without God.
Eve believed him. Adam didn't; Scripture says he "was not deceived", and he ate anyway.
Their eyes opened. But what they saw was themselves, naked, and they ran for leaves.
The two who "were not ashamed" now hid from the One who made them.
So what had changed? Look closely: that bite didn't create one new thing...
Something left.
Saint Basil the Great explained it with an eye: God made the eye, not blindness. Blindness is only sight, gone.
Nobody makes a shadow either; it's only where something blocks the light.
That's sin. Not a thing God created, but a good creature turning its back on Him.
And death? Cut a branch from its tree and nobody has to kill it.
But listen to God's first words afterward. "Where are you?"
Adam blamed his wife, and God: "The woman whom You gave to be with me."
God clothed them anyway.
God never made sin; He came looking for us, because
```

## After recording

1. Make 3 takes or more (the model does not read the same way twice).
2. `python tools/stt.py <take>.mp3 voiceover/output/sin_<take>_words.json` for each take.
3. `python tools/take_picker.py docs/sin/performance_sheet.json --takes voiceover/output/sin_*_words.json` picks the best take for each line and lists every rushed or glitchy line.
4. Splice only as the picker says (cuts inside silence, never a time-stretch). A line with no clean take is voiced again by itself.

## Faults in the script for reading

- none. (The tool's own limit is 55 s; this video is about 100 s on the owner's word, 2026-12-26: "a couple minutes at most".)
