# Claim ledger — "Santa Claus was a real man" (santa)

Checked 2026-12-16. The gift story is LEGEND (first written in Michael the Archimandrite's *Life of Nicholas*, c. 814–842,
chs. 10–18; retold by Symeon the Metaphrast, 10th c.). The script says "the oldest legend" and the label
THE OLDEST LEGEND · WRITTEN c. AD 830 stays on screen for the whole story (S5–S11), so the story rows below are "certain"
claims about what that source SAYS, not claims that it happened. Avoided traps: the Arius slap (legend, not used); "Coca-Cola
invented the red Santa" (false — not used); "stockings by the fire" (a later addition — not used). Nicholas is drawn as a
4th-century bishop (no mitre: bishops then were bare-headed, CLAUDE.md "Historical accuracy").
`python3 tools/qa_claims.py voiceover/scripts/santa.txt docs/santa/claims.md --sources`

| # | script words | claim | source | tier | confidence | on screen | status |
|---|---|---|---|---|---|---|---|
| 1 | Santa Claus was a real man | the figure of Santa Claus grew from the real 4th-century bishop Nicholas of Myra (the name: Dutch Sinterklaas = Sint Nikolaas) | *Oxford Dictionary of the Christian Church*, "Nicholas, St"; *Oxford English Dictionary*, "Santa Claus, n."; PBS NewsHour, "From St. Nick to Santa…" | 3 | strong | Santa's red coat turns into a bishop's robe | checked |
| 2 | His bones are in a church in Italy | sailors from Bari carried his remains from Myra in 1087; they lie in the crypt of the Basilica di San Nicola, Bari (some fragments elsewhere, e.g. Venice) | *Oxford Dictionary of the Christian Church*, "Nicholas, St" (relics taken to Bari, 1087); St Nicholas Center, "Translation of the relics" | 3 | strong | basis label: BARI, ITALY · SINCE 1087 | checked |
| 3 | Scientists rebuilt his face from his skull | Luigi Martino measured and X-rayed the skull in 1953–57; Caroline Wilkinson (Manchester, 2004; LJMU, 2014) and Cicero Moraes (2023) reconstructed the face — a healed broken nose | Face Lab, Liverpool John Moores University (C. Wilkinson, 2014; from L. Martino's 1950s skull measurements and X-rays); St Nicholas Center, "The real face of St Nicholas"; Irish Times 2014 | 3 | strong | skull → face build-up; label FACE REBUILT FROM HIS SKULL | checked |
| 4 | His name was Nicholas | Nicholas, bishop of Myra in Lycia | *Oxford Dictionary of the Christian Church* (3rd ed.), "Nicholas, St" | 3 | strong | NICHOLAS name card | checked |
| 5 | A bishop, seventeen hundred | Myra (modern Demre, Turkey) lies near the coast, with its port at Andriake | *Oxford Dictionary of the Christian Church*, "Nicholas, St"; *Barrington Atlas of the Greek and Roman World* map 65 (Myra, Andriake) | 3 | strong | MYRA · NOW TURKEY on a coastal town | checked |
| 6 | seventeen hundred years ago | traditional dates c. 270 – c. 343 → about 1,700 years | *Oxford Dictionary of the Christian Church*, "Nicholas, St" (4th c.; traditional dates) | 3 | strong | c. AD 300 | checked |
| 7 | his oldest legend | the gift story is first written in Michael's Life, c. 814–842 — a legend, centuries later | Michael the Archimandrite, *Life of Nicholas* 10–18; Wikipedia "Saint Nicholas" (attestation) | 2 | tradition | THE OLDEST LEGEND · WRITTEN c. AD 830 (stays on through S11) | checked |
| 8 | A poor father couldn't pay | the Life: a once-rich man fell into poverty and could not provide dowries for his three daughters | Michael, *Life* 10–11 | 2 | certain | the father, an empty purse, three daughters | checked |
| 9 | He was about to sell them | the Life: in despair he meant to give them up for money (to a life of shame — told family-safe as "sell") | Michael, *Life* 11 | 2 | certain | the father at the door, a buyer's coins offered | checked |
| 10 | One night, gold flew through their window | the Life: Nicholas threw a bag of gold through the window at night | Michael, *Life* 12–13 | 2 | certain | a bag of gold through a window | checked |
| 11 | The next night, more gold | a second bag for the second daughter | Michael, *Life* 14–15 | 2 | certain | NIGHT 2 | checked |
| 12 | the father hid and caught him | on the third night the father kept watch and ran after him | Michael, *Life* 16–17 | 2 | certain | NIGHT 3, the father catching his cloak | checked |
| 13 | It was Nicholas | the father recognised Nicholas | Michael, *Life* 17 | 2 | certain | Nicholas' face in the lamp-light | checked |
| 14 | He begged: tell no one | Nicholas asked him to tell no one while he lived | Michael, *Life* 17–18; Symeon the Metaphrast, *Life* | 2 | certain | finger to lips | checked |
| 15 | Just like Jesus said | "When you give to the needy, do not let your left hand know what your right hand is doing, so that your giving may be in secret." | Matthew 6:3–4 | 1 | certain | MATTHEW 6:3–4 verse card | checked |
| 16 | How did he become Santa | a question, not a claim | – | 5 | hypothetical | – | checked |
| 17 | The Dutch called him Sinterklaas | Dutch Sinterklaas < Sint Nikolaas; first printed as "St. A Claus" in New York, December 1773 | *Oxford English Dictionary*, "Santa Claus, n." (from Dutch dialect Sante Klaas); wordorigins.org; PBS NewsHour | 3 | strong | SINT NIKOLAAS → SINTERKLAAS → SANTA CLAUS | checked |
| 18 | In America, Santa Claus | as #17 | *Oxford English Dictionary*, "Santa Claus, n." | 3 | strong | the name morphs | checked |
| 19 | He gave so no one would know | the Life: he gave at night, in secret, to avoid praise | Michael, *Life* 12–18 | 2 | certain | the dark window | checked |
| 20 | Now the whole world does | a rhetorical closing line (Santa is known world-wide), not a measured claim | – | 5 | hypothetical | frame-0 Santa again (loop) | checked |
