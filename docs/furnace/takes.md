# Takes: furnace

3 take(s) of 11 lines, scored from what was heard in each take.

**Note:** furnace_a_heard, furnace_b_heard, furnace_c_heard have timings that repeat the script word for word. If they came from the generator and not from speech-to-text, a misread word cannot show: run `tools/stt.py` on the audio for a real clarity check.

| Take | Length | Score | Clean lines | Usual pace (letters/s) | Flags |
|---|---|---|---|---|---|
| furnace_a_heard **(base)** | 48.9 s | 93.7 | 11/11 | 14.0 | DEAD AIR x4 |
| furnace_b_heard | 48.8 s | 93.0 | 11/11 | 13.8 | DEAD AIR x4 |
| furnace_c_heard | 49.4 s | 92.0 | 11/11 | 13.7 | DEAD AIR x6 |

## Line by line

| # | Line | furnace_a_heard | furnace_b_heard | furnace_c_heard | Use |
|---|---|---|---|---|---|
| 1 | Three men were tied up and thrown into a furnace. | 94 | 95 | 94 | **furnace_a_heard** |
| 2 | They walked out alive. You'd guess the fire burned not… | 86 DEAD AIR | 78 DEAD AIR | 85 DEAD AIR | **furnace_a_heard** |
| 3 | But it killed the soldiers who threw them in. | 90 | 89 | 84 DEAD AIR | **furnace_a_heard** |
| 4 | Shadrach, Meshach and Abednego would not bow to the ki… | 94 DEAD AIR | 93 DEAD AIR | 94 DEAD AIR | **furnace_a_heard** |
| 5 | They told him: "Our God can save us. But even if He do… | 98 | 98 | 99 | **furnace_a_heard** |
| 6 | Furious, he made the furnace seven times hotter. | 93 DEAD AIR | 94 DEAD AIR | 94 DEAD AIR | **furnace_a_heard** |
| 7 | But when he looked into the fire, he jumped up. | 91 | 90 | 89 | **furnace_a_heard** |
| 8 | "Didn't we throw in three? I see four, walking in the … | 100 | 98 | 86 DEAD AIR | **furnace_a_heard** |
| 9 | The king said their God had sent an angel. | 91 DEAD AIR | 94 DEAD AIR | 93 DEAD AIR | **furnace_a_heard** |
| 10 | They came out. Hair not singed. Clothes not burned. No… | 100 | 100 | 99 | **furnace_a_heard** |
| 11 | On those three, the fire burned one thing: the ropes. | 94 | 94 | 95 | **furnace_a_heard** |

## What was flagged

**furnace_a_heard**
- line 2: 0.68 s after "alive."
- line 4: 1.00 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 6: 0.86 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 9: 0.66 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 3 (1.24 x); line 7 (1.19 x); line 2 (1.11 x); line 11 (1.02 x)

**furnace_b_heard**
- line 2: 0.66 s after "alive."
- line 2: 0.66 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 4: 0.98 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 6: 0.78 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 9: 0.68 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 3 (1.24 x); line 7 (1.22 x); line 2 (1.15 x); line 11 (1.03 x)

**furnace_c_heard**
- line 2: 0.70 s after "alive."
- line 3: 0.62 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 4: 0.94 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 6: 0.82 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 8: 0.64 s after "three?"
- line 9: 0.74 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 7 (1.24 x); line 3 (1.23 x); line 2 (1.13 x); line 8 (1.03 x)

## The edit

Base take: **furnace_a_heard** (`voiceover/output/furnace_a_heard.json`).

No line is better in another take by 12 points or more: use the base take whole.

**Splice rules:** cut only inside silence of 0.18 s or more on both sides; keep 60 ms before the first sound and 100 ms after the last; an equal-power crossfade of 20-30 ms; the clip and its neighbours within 1.5 LU of each other; after the edit run `tools/stt.py` again and `tools/qa_pacing.py`; NEVER time-stretch.

**Verdict: PASS.** Every line has a clean take.
