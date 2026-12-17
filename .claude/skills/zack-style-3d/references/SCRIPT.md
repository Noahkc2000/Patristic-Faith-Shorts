# SCRIPT — the house rules for a 3D explainer Short

Checked by `python3 tools/x3d_script_check.py projects/<video>/script.txt` (score ≥ 85, no FAIL) BEFORE recording.
Evidence + sources: `docs/research/3D_EXPLAINER_RESEARCH.md` §3 and the repo's retention research
(`docs/research/SCRIPT_RETENTION_RESEARCH.md`, `docs/research/FIRST_2_SECONDS_RESEARCH.md`).

## 1. Numbers
| Rule | Value | Why |
|---|---|---|
| Length | **32–45 s** spoken | short enough to finish + rewatch; long enough for trigger → mechanism → escalation → outcome |
| Words | **95–130** | at 165–180 wpm that is 32–45 s |
| Pace | **165–180 wpm** (≈ 2.9 words/s) | brisk but every word lands; measure the REAL wpm after recording |
| Hook | line 1 **≤ 8 words** (≈ 2.5 s at 172 wpm) | the first 2–3 s decide the swipe |
| Beat | one sentence (or clause) = **one picture**, 1.5–3.5 s ≈ **4–10 words** | a new picture at least every 3.5 s |
| Sentence | ≤ 16 words; split longer ones | long sentences hide the beat |
| Answer | the core mechanism lands at **55–75 %**, the outcome/twist in the **last 15 %** | nothing ending-shaped before the payoff |
| Loop | last line flows into line 1 | rewatches push "viewed" past 100 % |

## 2. Words we never use
Greetings, "in this video", "today", "let's", "so basically", "actually", "literally", "imagine", "did you know",
"you won't believe", "crazy", "insane", "subscribe/like", "fun fact", "it turns out" (show it instead), "kind of",
"sort of", "very", "really". No hedges the source does not need; no hype the source does not support.

## 3. The chain (every script)
**Trigger → Mechanism → Escalation → Outcome**, joined by cause words (because · so · which · until · then · but).
"And then… and then…" is a list; "but… therefore…" is a story. Each link must be a thing the camera can SHOW.

## 4. The five architectures (rotate; never the same twice in a row)
1. **Cold-Open Consequence** — open on the result frozen mid-disaster ("This tank just folded like a can."), rewind to the
   cause, run the chain forward, land back on the opening frame (loop).
2. **Silent Saboteur** — an innocent everyday thing is the villain; open on it looking harmless, reveal what it does
   inside, escalate, end on the harmless look again with new meaning.
3. **Side-by-Side Split** — two cases (what should happen / what did happen; human / animal; 1900 / today) in a split
   screen; the difference is the mechanism; end on the one detail that differs.
4. **Countdown / Pressure Cooker** — a clock or gauge from frame 0 (seconds left, PSI, depth, temperature); each beat moves
   the number; the outcome is the number's end; loop to the first reading.
5. **Myth-Shatter Reversal** — open with the belief shown literally, cut it open, show the real mechanism, end on the
   reversal line that also starts the myth again.

## 5. Template (fill, then cut every word that is not a picture)
```
HOOK (≤ 8 words, the consequence or the impossible fact; frame 0 shows it)
SET (1 line: who/where, ONLY what the viewer needs)
TRIGGER (the small thing that started it — show it)
MECHANISM ×2–3 (cause → effect, each a cutaway or a camera move INTO the thing)
RE-HOOK at 35–55 % ("But that wasn't the problem." / a number jumping)
ESCALATION ×2 (the stakes rise; gauge/countdown/scale shift)
OUTCOME / TWIST (the last 15 %, short)
LOOP LINE (grammatically leads into the hook)
```

## 6. The shot table (write the script AS a table)
| # | words (the exact line) | picture (what the camera SEES) | shot / angle / lens | move | layout | callout / gauge | sound |
Every row ≤ 3.5 s. A row with no new picture is a row to cut.

## 7. Worked example (pipeline demo — 10 s, not a channel video)
```
He just broke the one rule in this lab.              → person mid-shock, whip-zoom in, eyes to lens       (hook)
Inside this capsule, the core runs at nine hundred degrees. → whip to capsule; slice reveal; "THE CORE" / "900 °C"
Crack the glass, and the pressure spikes to three hundred PSI. → low-angle close-up, crack spreads, telemetry gauge 14→300
```

## 8. After recording
`python3 tools/tighten_vo.py voice_raw.mp3 words_raw.json voice.mp3 words.json --max 0.30 --lead 0.05`, then
`python3 tools/x3d_sync.py <video> --check` reports the measured wpm-ready word list; `tools/x3d_qa.py` measures wpm,
first word and dead air on the final.

## 9. Retention pass 2026-12-17 (Bolts rewrite; research: docs/research/3D_EXPLAINER_RESEARCH.md §R2)
1. **Second line = the cause, made checkable** ("The cause? Bolts less than a millimetre too thin."). The hook shows the
   result; line 2 names the tiny cause with a real number. The viewer now has a question with stakes: *how can THAT do THIS?*
2. **The pivot word "You see," at ~35–45 %** opens the mechanism — a spoken signal that the explanation starts now, so
   viewers who were about to swipe wait for it. One per video, never in the hook.
3. **Hyper-literal 1:1 picture sync**: every noun and verb gets its own picture on the word (bolts → the ring of 90 bolts,
   "by eye" → a bolt held up against a drawer, "pushes it out" → arrows growing on the glass). If a word has no picture,
   cut the word.
4. **Calm voice, loud picture**: the narration stays level and plain; the drama is in the picture and sound.
5. **The survival / outcome is held back to the last 15 %** — never answered early by a picture either (no "he's fine"
   shot before the line).
6. **Every comparison is checked like a number** (a fingernail is ~0.5 mm thick — "thinner than a fingernail" was wrong for
   a 0.66 mm difference). Use the real unit when unsure.
7. **One rotating gauge per video** for the Pressure Cooker architecture (altimeter, PSI, temperature): on screen from the
   first explanation beat, moving on each beat, peaking at the failure, falling back at the outcome.
