# Where to dig — fresh wells vs used-up wells (3D explainer channel)

The same 200 "facts" circulate on Shorts because channels copy the same places. Our ideas come from where they don't dig,
and every idea is checked against `tools/idea_hunter/idea_history.json` (`hunter.py check`) and its cliché list.

## Used-up wells (an idea found ONLY here is probably done — check hard)
Listicle sites (Listverse, Bored Panda, Ranker, BuzzFeed, "facts" roundups) · top r/todayilearned posts · Wikipedia
"unusual" lists · anything with a feature film / Netflix doc / big YouTube explainer · the famous disasters in the cliché list.

## Fresh wells by source area
| Area | Wells | Search tricks |
|---|---|---|
| Engineering close calls | NTSB / CSB / AAIB / BEA / TSB Canada / ATSB / MAIB / USCG reports and safety bulletins; FAA Airworthiness Directives; CSB safety videos' written reports; engineering-failure course notes (university pages); ASME / ASCE case studies; Google Patents for failed designs | `"safety recommendation" <object>` · `"probable cause" <part>` · `"all occupants survived"` · `"incident report" valve OR bolt OR weld` · `filetype:pdf "investigation report"` |
| Medical / physiological | PubMed case reports (via search snippets), NEJM "Images in Clinical Medicine", BMJ Case Reports, NASA Technical Reports Server (NTRS), Undersea & Hyperbaric Medicine, aviation medicine journals, toxicology / poison-centre case series | `"case report" <organ> <unusual cause>` · `ntrs.nasa.gov <physiology term>` · `"rapid decompression" human exposure` · `venom coagulopathy mechanism` |
| Forgotten history & survival | Naval/ship logs, museum object records (Smithsonian, Royal Museums Greenwich, Science Museum), Trove / Chronicling America / Papers Past newspapers, Project Gutenberg first-hand accounts, industrial-history society pages, non-English history sites | `"narrative of" survivors` · `museum "object number" <thing>` · the story's name in another language |
| Hidden everyday physics & economics | Materials-science papers and trade-association guides (glass, steel, concrete, polymers), standards bodies' explainers, utility and building-code bulletins, supply-chain reports, central-bank / commodity explainers with a physical chain | `"spontaneous breakage" <material>` · `"failure mode" <household object>` · `"why does" <object> "fail"` site:edu |

## Verifying when the site is blocked
The cloud network blocks some sources (NTSB, CSB, PubMed, Wikipedia pages, Sketchfab…). Then:
1. Run web SEARCH with the exact report number / title — snippets often quote the key sentence.
2. Find the same fact on a second independent site (university page, trade journal, museum, newspaper archive).
3. Record both in `sources` with their URLs (give the owner the original official link too — he can open it).
4. If two good sources disagree, use only what they share; the rest goes in `watch_outs`.

## Saturation proxy (YouTube itself can't be searched from here)
Search the subject: count listicle/"you won't believe" hits, look for a film or a famous documentary or a big explainer
channel's video title in the results. HIGH → drop unless the MECHANISM angle is genuinely new; MED → fine with a fresh
cutaway angle; LOW → ideal. Record the evidence in `saturation`.
The owner's 10-second check before production: type the topic into YouTube Shorts search; if a big channel has it with
1M+ views, tell Claude → `hunter.py set <id> rejected --feedback "seen on YouTube"` and pick again.

## Current lane wells (rare — see SKILL.md §1b; bar: novelty ≥ 9, total ≥ 8.5, facts settled)
Agency press rooms + preliminary reports (NTSB, CSB, MAIB, ATSB, TSB Canada, BEA, NASA, ESA, JAXA, USGS, NOAA) · journal
news (Nature News, Science, NEJM, Cell Press, PNAS highlights) · university / museum / archaeology releases · AP and Reuters
only for dates and basic facts. Skip: social posts, single-outlet scoops, anything with a cause still being guessed.
