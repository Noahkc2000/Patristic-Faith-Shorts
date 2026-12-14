# The claim ledger — every fact, its source, how sure we are, how it is shown

One file per video: `docs/<video>/claims.md`. Checked by `python3 tools/qa_claims.py <script> <ledger> [--sources]`.

## 1. Format (copy this header exactly)
```
| # | script words | claim | source | tier | confidence | on screen | status |
|---|---|---|---|---|---|---|---|
| 1 | owes a king ten thousand talents | the servant owed 10,000 talents | Matthew 18:24 | 1 | certain | MATTHEW 18:24 | checked |
```
- **script words**: 3–6 EXACT words from the sentence (the tool finds the sentence by them).
- **claim**: the fact in plain words (and, for numbers, the arithmetic).
- **source**: Scripture as `Book ch:v`; others as `Author, Work section (edition/translator)` or the reference work + entry.
- **tier / confidence / status**: below. `status` must be `checked` (write who/what checked it in the claim when useful).
- Thought experiments get `tier 5` + `hypothetical` (no source needed — they are not claims about the world).

## 2. Source tiers
| Tier | What | Examples |
|---|---|---|
| 1 | Scripture (checked in ≥ 2 translations; original language when the point depends on a word) | Matthew 18:24 · Hebrews 2:14–15 |
| 2 | Primary ancient source, or the original-language text/lexicon | Ignatius, *To the Smyrnaeans* 8 · Josephus, *Antiquities* 18.3 · Nicene Creed (325) · Greek text (SBLGNT) + BDAG |
| 3 | Standard scholarship / reference work | a critical commentary, a peer-reviewed article, a study-Bible or translation note, a major Bible dictionary |
| 4 | Reputable popular source | an encyclopedia, a university/museum page, a respected popular book |
| 5 | Unsourced, a blog, memory, an AI answer | never on screen |

## 3. Confidence → the wording the script must use
| Confidence | Needs tier | Wording | Example |
|---|---|---|---|
| certain | 1–2 | a plain statement | "Paul says sin pays one wage." |
| strong | 1–3 | plain, with the basis on screen | "Sixty million days of wages." + basis card |
| debated | 1–4 | hedged: many think / likely / may / one reading / name who says it | "Many think Joseph had died before Jesus began to preach." |
| tradition | 1–4 | marked: early Christians said / tradition says / the Church remembers | "Tradition says Peter asked to be crucified upside down." |
| inference | any real source | the reasoning is SHOWN (fill "on screen") | "The king takes the whole loss himself." + the silver leaving the treasury |
| hypothetical | – | a clear thought experiment ("you", "imagine", "try") | "A man owes you a year's wages." |

Absolute words (never, only, every, first, no one, not one, proves) need certain/strong from tier 1–2 — or soften them.
"Joseph never says a word" is fine: tier 1, checked across all four Gospels.

## 4. What to check for each kind of claim
- **A verse**: the reference is right (chapter AND verse); the quoted words match a real translation; the context does not
  reverse the meaning (read 10 verses before and after); versification differences (Psalms, Malachi 4, LXX numbering).
- **A Greek/Hebrew word**: the word, its form and its meaning HERE from a lexicon (BDAG / LSJ / HALOT / BDB), not a
  "root fallacy" (a word's meaning is its use, not its etymology); show it transliterated + in the original script.
- **A number**: units, conversion basis, rounding, and whether the source gives a range.
- **A date**: BC/AD vs BCE/CE (use AD/BC on screen, the wording most viewers know), "c." for approximate dates, and
  whether it is a traditional date.
- **A quote of a Father or historian**: the work and section; a published translation; the quote not cut to change its
  meaning; the author's era tag on screen.
- **An object, place, custom**: object-truth / scene-detail cards (those skills cover the picture side).
