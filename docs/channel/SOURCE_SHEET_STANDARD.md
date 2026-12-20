# Source sheet and pinned comment: the standard

Why: a viewer who doubts a claim should find where it comes from in ten seconds. A teacher, a pastor or a sponsor who
looks at the channel should see at once that the work is careful. Truth first, then reverence, then clarity.

## Where the sources come from

Every script has a claim ledger, `docs/<video>/claims.md` (scholar-script skill). Each claim has a source level
(1 Scripture, 2 ancient writer, 3 modern scholarship, 4 tradition, 5 unsourced) and a confidence word (certain,
strong, debated, tradition, inference). `python tools/qa_claims.py <script> <ledger> --sources` prints the list below.
Nothing reaches the pinned comment that is not in the ledger.

## The pinned comment (every video)

```
QUESTION, one line, honest, answerable from the viewer's own life or reading.

Sources:
• Scripture: BOOK CHAPTER:VERSE; BOOK CHAPTER:VERSE
• ANCIENT WRITER, Work, book.section (about YEAR): what he is cited for, in six words
• MODERN REFERENCE (author, title, year): what it is cited for
• Where Christians read this differently: ONE fair line.
```

Rules:
1. The question comes first; the comment must be worth answering even with the sources cut off by "read more".
2. Scripture first, always. Then ancient witnesses, then modern books. Never more than six lines.
3. A claim marked "debated", "tradition" or "inference" in the ledger says so here in the same word. A likely thing is
   never written as a certain thing.
4. A Church Father is "a Christian writer in the 300s", with his name and work, never "our Father among the saints":
   the channel is for every Christian.
5. If Christians disagree on the point, the last line says so fairly. If they do not, leave the line out.
6. No links to shops. Links to the texts themselves are welcome when they are free to read.

## The description's one sources line

`Sources: Luke 9:59-60; Matthew 6:33; Tobit 4:3 (the duty to bury a father). Full list in the pinned comment.`

One line, the two or three references a viewer is most likely to look up.

## The full source sheet (from the first long video on)

`docs/<video>/sources.md`, written for the public: the same list as the ledger with one plain sentence under each
entry saying what it shows and how sure we are. It becomes the gift for supporters and the page a teacher can print.

## On screen

- A verse is shown on the verse card (one design in every video) with its reference in red capitals.
- A number is shown with its basis ("about 80 km, three days on foot").
- Tradition never looks like Scripture: a label says which it is ("early tradition", "Luke 2:7").
- A quotation is shown in the wording that is spoken, from a public-domain translation or the script's own.

## What never appears

"Scholars say" with no name · "the original Greek really means" unless the ledger has the word and its range ·
a quotation nobody can find · a date given as certain when the ledger says "about".
