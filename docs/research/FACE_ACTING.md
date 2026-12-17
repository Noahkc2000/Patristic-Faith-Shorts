# Face acting upgrade — plain-English summary for the owner (2026-12-16)

## What was wrong
The faces could only move their eyebrows and eyelids in a mirrored way, and the mouth could only curve up or
down. Real people show their thoughts with ONE side of the face (a half smile, one raised brow, one squinting eye)
and with the lower face (lips pressed together to hold back tears, a chin pushed up, a mouth pulled wide in
fear). Because the rig couldn't do that, faces like "smug", "skeptical" and "guilty" came out looking sleepy or
blank (for example Dan and Maya in the Christmas video).

## What I built
1. **New face controls** in the character rig: each mouth corner on its own, lips pressed, chin raised, jaw shifted,
   "ooh" lips, a fear mouth pulled wide with teeth showing, raised cheeks with eye crinkles, each eye squinting on its
   own, brows pulled together, and wet eyes. They are switched OFF unless a scene asks for them, so every old
   video looks exactly the same (I checked seven old frames pixel by pixel).
2. **55 ready-made expressions**, each built from the real facial-muscle system scientists use (FACS). Examples:
   guarded hope, dawning realization, bittersweet, doubtful, reluctant agreement, suppressed grief, betrayed,
   ashamed, tempted, resisting temptation, worship, holy authority, holy zeal.
3. **A performance layer**: you write which feeling happens on which word, and the face moves like a real one —
   eyes first, then brows, mouth, head and body a few frames later; a small "get ready" move before big changes;
   the face starts changing just before the word, not after it.
4. **Little human moments** you can drop on any word: a swallow, a sigh, a nod, a head shake, a quick eyebrow
   flash, a double take, a wince, a "thinking" glance away, and a 1/6-second micro-expression where a hidden
   feeling leaks out.
5. **Eye tracks**: where a character looks, with the head following naturally.
6. **Reverence guard**: Christ, the Theotokos, saints and angels automatically get the respectful version of
   every expression (Christ barely smiles, no smirks, no terror, holy anger stays firm and level).
7. **Check sheets**: `FaceActingSheet` (every expression on a bearded man, a woman, a child and Christ) and
   `FaceActingDemo` (four short moving scenes, e.g. "doubtful → convinced", "shock → grief → hope").

## What I checked
All 10 sheet pages at full size and at phone size, plus the moving demo. Fixes made along the way:
- the sheet cut off the eyebrows of the woman and child;
- "terror" had a closed mouth and looked like "dread", so it now has a real fear mouth;
- "worship" looked like an eye-roll (heavy lids over eyes looking up), so the lids are softer now;
- the demo cut off the tops of the heads.

## What this means for the videos (top recommendations)
1. On the next video, use the new expressions for the main speaker and the listeners on the story's turn, for
   example doubt turning into belief. That is where the upgrade shows most.
2. Use one "mixed feeling" face per video (bittersweet, guarded hope, suppressed grief) on the key line. Top
   channels do exactly this.
3. Frame emotional lines in close-up or medium close-up. At phone size only the eyebrows, eyes and head angle
   read, and a beard hides most of a man's mouth.
4. Check veiled women and children with raised-brow faces (wonder, terror): the veil or fringe can hide the brows.
5. Keep expressions few and held: one change every 1.5 s or more, and let each feeling sit for a second.

Skill for future sessions: `.claude/skills/face-acting/` (rules, sources, the full expression list, timing,
phone-size rules, checklist).
