"""Shared template for every script file in scripts_library/ (one layout for all 40 stories).
A batch file builds a list of story dicts and calls build(story) for each."""
import pathlib
OUT = pathlib.Path(__file__).parent
T = ['0:00','0:03','0:06','0:09','0:12','0:15','0:18','0:21','0:24','0:27','0:30','0:33','0:36']

def build(s):
    L = [f"# {s['num']} — {s['name']}", "",
         f"**Channel:** Stickman videos · **Style:** Calm Voice, Loud Picture (`original-shorts-storyteller`) · "
         f"**Category:** {s['cat']} · **Length:** 35–45 s · **Status:** script ready, not yet animated", "",
         f"**The Clock:** {s['clock']}  ", f"**Colour arc:** {s['colour']}", "",
         "## 1. Title & Hook Options", ""]
    for i, t in enumerate(s['titles'], 1):
        L.append(f"{i}. **{t}**")
    L += ["", f"**Opening on-screen text (frame 1):** `{s['open']}`  ",
          f"**Thumbnail text (max 3 words):** `{s['thumb']}`  ",
          f"**Frame-1 picture:** {s['frame1']}", "",
          "## 2. True Historical/Scientific Fact Check", ""]
    L += [f"- {f}" for f in s['facts']]
    L += ["", "**Sources checked:** " + " · ".join(f"[{n}]({u})" for n, u in s['sources']), ""]
    if s.get('caution'):
        L += [f"**Handled with care:** {s['caution']}", ""]
    L += ["## 3. Time-Coded Script & Animation Blueprint", ""]
    words = 0
    for t, b in zip(T, s['beats']):
        nar, vis, txt, sfx = b
        words += len(nar.replace('—', ' ').split())
        end = '0:39' if t == '0:36' else None
        L += [f"### {t}–{end or T[T.index(t)+1]}",
              f"- `[Narration]` {nar}", f"- `[Visual & Camera Action]` {vis}",
              f"- `[On-Screen Kinetic Text]` {txt}", f"- `[SFX / Music Cue]` {sfx}", ""]
    secs = round(words / 3.2)
    L += [f"*Narration: {words} words ≈ {secs} s at this channel's pace (about 3.2 words a second). The 3-second blocks are the "
          "plan; exact cut times come from the real voice recording. The video cuts 0.3–0.5 s after the last word, with the "
          "camera still moving.*", "",
          "## 4. Engagement Trigger", "",
          f"- **Loop ending:** {s['loop']}", f"- **Pinned comment (the Fork):** {s['fork']}",
          "- **Never:** no \"like and subscribe\", no recap, no fade-out.", ""]
    (OUT / f"{s['num']}_{s['slug']}.md").write_text("\n".join(L))
    return words, round(words/3.2)

