---
name: scholar-script
description: The accuracy, clarity and "sponsor-grade" standard for every Christian-channel script — research brief, source tiers, the CLAIM LEDGER checked by tools/qa_claims.py, wording as strong as the evidence (never stronger), the common traps and myths the channel must never repeat, how to SHOW facts on screen so they are understood and trusted (verse cards, original-language words, numbers with their basis, Scripture vs tradition vs scholarship labels), the channel's signature script voice so every script is one of a kind, an expert read, a public source sheet, and what makes educators, ministries and sponsors want to collaborate. Load it for every new script, rewrite, fact, number, Greek/Hebrew word, historical claim, quote, source list or pinned comment, and whenever the owner says accurate, facts, sources, clarity, professional, sponsor, collab, "one of a kind". Works with retention-script (structure), CLARITY_PASS (the viewer gets it) and variation-engine (shape).
---

## WHAT TO DO (ten lines, added 2026-12-24)

1. Truth ranks above reverence, reverence above clarity, clarity above engagement. A better hook never fixes a script that is not true.
2. Write a research brief first: the passage, the date, the people, what is disputed.
3. Run the common-traps pass (references/COMMON_TRAPS.md).
4. Write the claim ledger `docs/<video>/claims.md`: every claim, its source tier (1 Scripture to 5 unsourced) and ONE confidence word.
5. Word each claim as strongly as its evidence, never more strongly.
6. Check: `python tools/qa_claims.py <script> <ledger> --sources` (= 100, no FAIL). The printed list is the pinned comment.
7. On screen: Scripture looks like Scripture, tradition like tradition. A number shows its basis.
8. Sources go in the pinned comment, never in the hook and never in the last line.
9. Paid promotion: only when true, with the box ticked, never in the hook or the last line.
10. The whole script path on one page: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`.


# Scholar Script — true, clear, one of a kind

Owner (2026-12-14): *"highly accurate with the information and providing extreme clarity on how the information and facts
are presented and illustrated … scripts that are one of a kind, professional, and would want to have other creators collab
and sponsor these videos because the educational content and delivery is so exceptional."* Explain choices in plain words.

**Order of authority:** truth > reverence > clarity > engagement. A hook, a number or a twist that is not true is never
used, however well it would perform. Accuracy is also the channel's growth engine: pastors, teachers and other creators
only share and partner with a channel they can trust not to embarrass them.

## 1. Workflow (fits inside /engage; nothing here waits for the owner unless a fact is uncertain)
1. **Research brief** (`docs/<video>/research.md`): the question in one line · what Scripture says (quote the passage in 2+
   translations; the key words in Greek/Hebrew when the point depends on them) · what the earliest Christians said (≤ 2
   Fathers/witnesses) · what serious scholars agree and disagree on · the popular myth to avoid · the one detail most
   viewers have never heard (the channel's signature). Sources: references/SOURCE_LIBRARY.md.
2. **Traps pass**: read references/COMMON_TRAPS.md for the topic; if the script touches a trap, the ledger row says how
   we avoid it.
3. **Write the script** (retention-script + the variation profile) in the channel's voice — references/SIGNATURE_VOICE.md.
4. **Claim ledger** (`docs/<video>/claims.md`, format in references/CLAIM_LEDGER.md): every factual sentence → source,
   tier, confidence, what is on screen, status. Then
   `python tools/qa_claims.py <script> docs/<video>/claims.md --sources` → 100/100, no FAIL. (Worked example:
   `docs/forgive/claims.md`.)
5. **Clarity Pass** (apostolic-shorts `references/CLARITY_PASS.md`) + the **fact-illustration plan**
   (references/FACT_ILLUSTRATION.md): every fact has a picture that makes it understood AND checkable on mute.
6. **Expert read** (when the owner has a reviewer, TOP_TIER_ROADMAP A6): send the script + ledger; log their notes in
   the ledger's "status".
7. **Publish the sources**: the pinned comment gets the `--sources` list; the description gets one source line. For a
   long-form or a series hub: a public source sheet page (offer an Artifact page to the owner).
8. **After upload**: a viewer correction that is right → fix the pinned comment at once, log it in LESSONS.md, and if
   it changes the meaning, say so in a reply (honesty builds trust faster than perfection).

## 2. The five accuracy rules
1. **Scripture says what it says** — quote, don't paraphrase into a new meaning; a paraphrase on screen is labelled as
   ours, the verse card shows the real words. Narration quotes the wording most viewers know (CHANNEL_DIRECTION §3).
2. **Strength of wording = strength of evidence** (CLAIM_LEDGER §2): certain → plain statement; strong → plain statement
   with the basis shown; debated → "many think / likely / one reading"; tradition → "early Christians said / tradition
   says"; inference → show the reasoning. The tool enforces it.
3. **Numbers carry their basis** — every number on screen has its arithmetic in the ledger, rounded honestly ("about",
   "≈"), and the basis shown when it matters ("1 talent ≈ 20 years' wages").
4. **Label the layer** — on screen, Scripture, early tradition and later interpretation look different (FACT_ILLUSTRATION
   §2), so a viewer never mistakes a tradition for a verse.
5. **Fair to every Christian and to the sceptic** — state the other view in words its holders would accept before
   answering it; never mock (YOUTUBE_RULES §5).

## 3. Files
| File | Use it for |
|---|---|
| `references/CLAIM_LEDGER.md` | ledger format, source tiers, confidence words, examples |
| `references/SOURCE_LIBRARY.md` | where to check what (translations, Greek/Hebrew tools, Fathers, history, archaeology, maps) — free first |
| `references/COMMON_TRAPS.md` | myths, misquotes and errors popular Christian videos repeat — never repeat them |
| `references/FACT_ILLUSTRATION.md` | how to show facts so they are understood and trusted (verse cards, word cards, number basis, timelines, maps, layers) |
| `references/SIGNATURE_VOICE.md` | what makes our scripts one of a kind and professional — the house voice, signature moves, banned clichés |
| `references/SPONSOR_READY.md` | what collaborators and sponsors look for, brand safety, disclosure rules, media kit, pitch |
| `tools/qa_claims.py` | the ledger check + pinned-comment source list |

## HONEST LIMITS (added 2026-12-24, after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`)

- Nobody has tested whether Scripture on screen, named sources or a pinned source list raise a viewer's trust. We do them because they are honest, not because they are proven to hold viewers.
- Faith Shorts by other channels almost never show sources (observed on public pages, one day). That makes ours different. It does not make it a lever.
- 73 % of US adults say AI should play no role in advising about faith (Pew, June 2025). Nothing tests how viewers react to an AI narrator voice or to the "AI use" label. Care with sources is the answer we have.
- Christians know the famous stories by name more than in detail: 24 to 39 % of US Protestant churchgoers say they can tell five famous stories accurately (Lifeway, 2023). A wrong detail in a famous story will be believed, so the ledger matters most there.
- `qa_claims.py` checks that every claim has a row and a source. It cannot check that the source says what the row claims. A person reads the source.
