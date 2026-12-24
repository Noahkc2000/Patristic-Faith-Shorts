# Predictions against results

Made by `python tools/predict_log.py page`. Do not edit by hand.

Before a video is made we write down how many viewers we think will stay. When the real number comes in, we score the guess. A way of guessing is only trusted when it beats the plain guess: "about the same as our other videos".

## 1. The score so far

| Video | Guessed on | We guessed | Plain guess | Real | Our band | Missed the middle by | Plain guess | How the guess was made |
|---|---|---|---|---|---|---|---|---|
| Christmas (stolen from pagans?) | 2026-12-16 | 50 to 60 % | 58 to 71 % | not in yet |  |  |  | by hand from the hook scorecard (score 62) |
| Santa (Santa was a real man) | 2026-12-16 | 68 to 74 % | 58 to 71 % | not in yet |  |  |  | by hand from the hook scorecard (score 100) |
| Goliath v3 (the spot the armor missed) | 2026-12-17 | 70 to 76 % | 58 to 71 % | 60.0 % | **missed** | 13.0 points | held, 4.2 points | by hand from the hook scorecard (score 100) |
| Bury (let me first bury my father) | 2026-12-20 | 64 to 72 % | 58 to 71 % | not in yet |  |  |  | hook lab: a straight line through 4 videos' hook scores |
| Daniel (he was about eighty) | 2026-12-20 | 67 to 75 % | 58 to 71 % | not in yet |  |  |  | hook lab: a straight line through 4 videos' hook scores |
| Cana (how much wine did Jesus make?) | 2026-12-20 | 67 to 75 % | 58 to 71 % | not in yet |  |  |  | hook lab: a straight line through 4 videos' hook scores |
| Goliath hook 2 (re-cut: only 0 to 6.65 s is new) | 2026-12-21 | 65 to 73 % | 57 to 70 % | not in yet |  |  |  | hook lab: a straight line through 4 videos' hook scores |
| The furnace (what did the fire burn?) | 2026-12-21 | 60 to 68 % | 57 to 70 % | not in yet |  |  |  | hook lab: a straight line through 4 videos' hook scores |
| Nicholas (why Santa comes at night) | 2026-12-22 | 67 to 75 % | 57 to 70 % | not in yet |  |  |  | hook lab: a straight line through 4 videos' hook scores |

**Verdict: Not shown yet: 1 scored prediction(s), 5 are needed before anything is said about the method.**

Scored so far: 1. Average miss: our method 13.0 points, the plain guess 4.2 points.

## 2. The plain guess for the next video

Our 6 measured videos sit around **64 %**. Four times in five the next one should land between **57 % and 70 %** if nothing important changes. A result inside that band is ordinary. Only a result outside it is news.

## 3. Why each guess was made

- **Christmas (stolen from pagans?)** (50 to 60 %): Written as 'stayed 60 % or less': its hook score sat with Forgive v7 and v10 (65 and 75, which measured 50 and 59 %). The owner said it did poorly; no number was sent. Written in `docs/christmas/HOOK_REPLAN_0_7S.md`. Logged as `christmas-v4`; its files are in `docs/christmas/`.
- **Santa (Santa was a real man)** (68 to 74 %): A familiar face on frame 0 and December search. Written in `docs/opener_log.md`.
- **Goliath v3 (the spot the armor missed)** (70 to 76 %): A famous figure on frame 0, a concrete number, the first proof at 3.0 s. The one change: (none named) Written in `docs/goliath/script.md`. Logged as `goliath-v3`; its files are in `docs/goliath/`.
- **Bury (let me first bury my father)** (64 to 72 %): Hook score 95, picked from five first frames. The one change: who the eye lands on at frame 0: the person line 1 is about, who is not famous (the son) Written in `docs/opener_log.md`.
- **Daniel (he was about eighty)** (67 to 75 %): Hook score 100, picked from five first frames. The one change: the first frame is a picture of a picture (the storybook page everyone knows) Written in `docs/opener_log.md`.
- **Cana (how much wine did Jesus make?)** (67 to 75 %): Hook score 100, picked from five first frames. The one change: the question is on screen from frame 0 (first video under the Instant Question) Written in `docs/cana/hook_lab.md`.
- **Goliath hook 2 (re-cut: only 0 to 6.65 s is new)** (65 to 73 %): Hook score 96. The body of Goliath v3 held (about 105 % average viewed); only the opening changed. The one change: only the opening: a question on screen from frame 0 over an event already happening Written in `docs/goliath/hook_lab.md`. Logged as `goliath-hook2`; its files are in `docs/goliath/`.
- **The furnace (what did the fire burn?)** (60 to 68 %): Hook score 87, picked from five first frames. The one change: the answer to the question on screen is hidden in the first picture (the ropes are in frame) Written in `docs/furnace/hook_lab.md`.
- **Nicholas (why Santa comes at night)** (67 to 75 %): Hook score 100 on the plan; picked from five first frames; three versions of the first-second event compared. Written in `docs/nicholas/hook_lab.md`.

## 4. What each tested change did

No change has been tried on enough videos yet. A change needs at least three videos each way before the tool says anything.

## 5. Every measured video

| Video | Stayed to watch | Average viewed | Both together | Shown in feed | Sure to within |
|---|---|---|---|---|---|
| Canon | 64.0 % |  |  | not recorded | unknown: the number shown in feed was not written down |
| Prayer | 63.3 % |  |  | not recorded | unknown: the number shown in feed was not written down |
| War | 64.5 % |  |  | not recorded | unknown: the number shown in feed was not written down |
| Forgive (couldn't God just forgive us?) | 59.1 % | 77.0 % | 46 | not recorded | unknown: the number shown in feed was not written down |
| Joseph (the man who never speaks) | 70.3 % | 87.5 % | 62 | not recorded | unknown: the number shown in feed was not written down |
| Goliath's Armor Missed One Spot | 60.0 % | 105.0 % | 63 | not recorded | unknown: the number shown in feed was not written down |

A "stayed to watch" number is a share of the people the video was shown to. With 1,000 people it is sure to within about 3 points, with 4,000 to within about 1.5. Always write down "Shown in feed" beside it: `python tools/predict_log.py result <video> --stayed <percent> --shown <number>`.

"Average viewed" counts only the people who stayed (YouTube Help: "among those who stayed to watch"). So read the two numbers together, never one alone. "Both together" is stayed x average viewed / 100: a rough figure for the whole audience, viewers who swiped away included. It is our own sum, not a YouTube number.

