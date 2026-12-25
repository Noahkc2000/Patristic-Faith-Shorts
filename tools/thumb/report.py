"""The page and the sheets the thumbnail lab leaves behind.

  docs/<video>/thumb_lab.md          the moments (six at most), their words, the reasons, the builder's brief (tracked in git)
  out/thumb/<video>/contact.jpg      the mocks side by side with rank, time, score and words
  out/thumb/<video>/frames.jpg       the video frames as they are, with what the tool found boxed
  out/thumb/<video>/grid.png         the mocks as a channel's Shorts tab at true phone size (2 px per point), dark and light
  out/thumb/<video>/NN_surfaces.png  each candidate on every surface that shows a thumbnail
  out/thumb/<video>/NN_mock.jpg      each mock at 1080x1920 (a PLAN, not a deliverable)"""
import os
from . import cover as CV, mock as M, story as ST, surfaces as S


def _txt(d, xy, s, f, fill=(255, 255, 255), shadow=True):
    if shadow: d.text((xy[0] + 1, xy[1] + 1), s, font=f, fill=(0, 0, 0))
    d.text(xy, s, font=f, fill=fill)


def contact_sheet(cands, path, title=''):
    from PIL import Image, ImageDraw
    cw, ch, pad, head = 360, 640, 14, 92
    cols = 3 if len(cands) > 4 else max(1, len(cands)); rows = (len(cands) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * (cw + pad) + pad, rows * (ch + head + pad) + pad + 46), (24, 24, 28)); d = ImageDraw.Draw(sheet)
    _txt(d, (pad, 10), ('THUMBNAIL LAB · candidates (mocks, not finals) · ' + title)[:110], M.font(22, 'uib'))
    for i, c in enumerate(cands):
        x = pad + (i % cols) * (cw + pad); y = 46 + pad + (i // cols) * (ch + head + pad)
        im = M.to_pil(c['mock']).resize((cw, ch), Image.LANCZOS)
        sheet.paste(im, (x, y + head))
        _txt(d, (x, y), f"{i + 1}  ·  {c['t']:.1f} s  ·  score {c['score']:.0f}", M.font(24, 'uib'), (255, 217, 59))
        _txt(d, (x, y + 30), ((c['words'] or 'NO WORDS') + ('  (borrowed)' if 'borrowed' in (c.get('words_note') or '') else ''))[:30], M.font(20, 'uib'))
        import textwrap
        for n, ln in enumerate(textwrap.wrap(c['one_line'], 46)[:2]): _txt(d, (x, y + 56 + 18 * n), ln, M.font(15, 'ui'), (200, 200, 205))
    sheet.save(path, quality=90)


def frames_sheet(cands, path):
    """the raw frames with the tool's boxes: head (green), the crop it proposes (yellow), text it found (red)"""
    import cv2, numpy as np
    tiles = []
    for i, c in enumerate(cands):
        fr = c['frame'].copy(); p = c['person']; rf = c['info']['reframe']
        for q in c['people']:
            col = (0, 220, 0) if q is p else (160, 160, 160)
            cv2.ellipse(fr, (int(q['cx']), int(q['cy'])), (int(q['rx']), int(q['rx'])), 0, 0, 360, col, 5)
        for b in c['text_boxes']:
            cv2.rectangle(fr, (int(b[0]), int(b[1])), (int(b[0] + b[2]), int(b[1] + b[3])), (40, 40, 230), 4)
        eb = c['q'].get('event_box')                           # what happens: boxed in magenta
        if eb: cv2.rectangle(fr, (int(eb[0]), int(eb[1])), (int(eb[0] + eb[2]), int(eb[1] + eb[3])), (255, 0, 255), 6)
        cv2.rectangle(fr, (int(rf['x0']), int(max(0, rf['y0']))), (int(rf['x0'] + rf['cw']), int(min(fr.shape[0] - 1, rf['y0'] + rf['ch']))), (0, 220, 255), 6)
        t = cv2.resize(fr, (360, 640), interpolation=cv2.INTER_AREA)
        cv2.rectangle(t, (0, 0), (360, 30), (0, 0, 0), -1)
        cv2.putText(t, f"{i + 1}: {c['t']:.1f} s  frame {c['f']}", (6, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.65, (59, 217, 255), 2)
        tiles.append(t)
    while len(tiles) % 3: tiles.append(np.zeros_like(tiles[0]))
    rows = [np.hstack(tiles[i:i + 3]) for i in range(0, len(tiles), 3)]
    cv2.imwrite(path, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 88])


def grid_sheet(cands, path, title=''):
    """the six as a channel's Shorts tab, true size at 2 px per point, dark beside light: options side by side"""
    from PIL import Image, ImageDraw
    s = S.by_id('grid'); u = 2.0
    panels = []
    for theme in ('dark', 'light'):
        th = M.THEMES[theme]; tw = int(s['tile_w'] * u); tih = int(tw / s['ratio']); gap = int(2 * u)
        cols = s['cols']; rows = (len(cands) + cols - 1) // cols
        im = Image.new('RGB', (int(390 * u), int(rows * (tih + gap) + 46 * u)), th['bg']); d = ImageDraw.Draw(im)
        d.text((10 * u, 8 * u), 'Shorts', font=M.font(16 * u, 'uib'), fill=th['fg'])
        d.line([(10 * u, 32 * u), (58 * u, 32 * u)], fill=th['fg'], width=int(2 * u))
        for i, c in enumerate(cands):
            t = M.tile(c['mock'], s, u, title, theme)
            x = int((i % cols) * (tw + gap)) + max(0, int((390 * u - cols * tw - (cols - 1) * gap) / 2)); y = int(40 * u + (i // cols) * (tih + gap))
            im.paste(t, (x, y), t)
            d.text((x + 6 * u, y + 5 * u), str(i + 1), font=M.font(13 * u, 'uib'), fill=(255, 217, 59), stroke_width=int(2 * u), stroke_fill=(0, 0, 0))
        panels.append(im)
    sheet = Image.new('RGB', (panels[0].width + panels[1].width + 30, max(p.height for p in panels) + 20), (40, 40, 44))
    sheet.paste(panels[0], (10, 10)); sheet.paste(panels[1], (panels[0].width + 20, 10))
    sheet.save(path)


def surface_rows(c):
    """one line per surface for the page: what reads there"""
    out = []
    for s in S.thumb_surfaces():
        r = c['reads'][s['id']]
        caps = ' / '.join(f"{a:.2f}°" for a in r.get('caps_deg', [])) or 'no words'
        out.append((s['name'], f"{r['pic_mm']:.0f} mm", f"{r.get('head_deg', 0):.1f}° ({r.get('head_mm', 0):.1f} mm) · {r.get('face', 'n/a')}", f"{caps} · {r.get('words', 'n/a')}", r.get('trouble', '') or 'clear'))
    return out


def cover_part(A, meta):
    """the section that names one frame of the video to choose in the phone app"""
    c = meta.get('cover')
    if not c: return
    A("## THE COVER FRAME: what to tap in the YouTube app when no thumbnail has been drawn"); A("")
    if not c['picks']:
        A('None. Every frame was refused: ' + (', '.join(f'{k} ({n})' for k, n in c['refused'].items()) or 'nothing to look at') + '.'); A(""); return
    p = c['picks'][0]
    A(f"**Stop at {CV.clock(p['t'])}** (frame {p['f']}, {p['t'] / max(1e-6, meta['dur']) * 100:.0f} % of the way along). Anywhere from {p['from']:.1f} to {p['to']:.1f} s is the same picture."); A("")
    A(f"- **Why this one:** {p['why']}.")
    A(f"- **Weak:** {p['weak'] or 'nothing the tool can see'}.")
    A(f"- **Said here:** \"{p['said']}\"")
    for n, q in enumerate(c['picks'][1:]): A(f"- **Spare {n + 1}:** {CV.clock(q['t'])} (frame {q['f']}, score {q['score']:.0f} against {p['score']:.0f}; the same picture from {q['from']:.1f} to {q['to']:.1f} s)" + (f": {q['weak']}" if q['weak'] else '') + '.')
    A("")
    for st in CV.STEPS: A(f"- {st}")
    A(f"- Source: {CV.SOURCE}. YouTube says this cannot be done from Studio. A thumbnail you have drawn is uploaded there instead, and it wins over a cover frame.")
    A("- The frame is used as it is, with whatever words the video has there. It helps only where a Short is a small tile; the swipe feed shows no thumbnail. Nobody has measured what it does for us.")
    A(f"- Picture: `{meta['out']}/cover.jpg` (the frame, and the two tiles where it is seen). Only this section again: the command above with `--cover`."); A("")


def write_md(path, video, story, cands, meta):
    L = []
    A = L.append
    A(f"# Thumbnail lab: {video}\n")
    A(f"Made on {meta['date']} by this command:\n\n`{meta.get('command') or 'python tools/thumb_lab.py'}`\n")
    A(f"Video: `{meta['video']}` ({meta['dur']:.1f} s). Probe: {meta['probe_note']}.")
    A(f"Title it must add to: **{story.title or '(none found: give --title)'}**. The video's question: {story.question or '(not written down)'}.")
    A("")
    A("These are CANDIDATES, not thumbnails. Each mock is a blown-up video frame with the video's own lettering taken out. A final is drawn")
    A("sharp from the scene code with `ThumbKit` (THUMBNAILS.md). Pick one or two, then build them and run `--check` on the result.")
    A("")
    A("Three rules of this page. (1) The tool does not write words and does not cut them out of the narration: words come from")
    A("the plan's own ideas, from `--try-words`, or from what the video itself puts on screen; else the mock has NO words, and")
    A("no words is better than weak words. (2) A picture where something HAPPENS ranks above a calm face. (3) Fewer than six")
    A("moments is better than twins: the same person doing the same thing is proposed once.")
    A("")
    A("## How big this lever is")
    A("")
    A("The swipe feed shows NO thumbnail: there the video just starts, so the first frames are the thumbnail (the opening gate).")
    A("A thumbnail is seen in search, on a channel's Shorts tab and Home tab, on hashtag pages and beside long videos on a computer (measured on the website); on the phone's Home shelf (reported).")
    A("A thumbnail can be SEEN on perhaps 10 to 30 % of a Short's views (our guess from one mixed data set; the true share for this")
    A("channel is in Studio, under how viewers find your Shorts). That is not the share of views it causes.")
    A("A good thumbnail cannot rescue a weak opening. It can stop a good video being passed over where it is one small tile among many.")
    A("Sizes and sources: `docs/research/TOPTIER_2026-12/02_raw_A_surfaces.md` (measured on the website, not in the app).")
    A("")
    A(S.KEEP_BAND)
    A("")
    cover_part(A, meta)
    A(f"## The {len(cands)} moment{'s' if len(cands) != 1 else ''}")
    A("")
    A("| # | Time | Score | What happens | Words on the mock | Why this moment | Watch out |")
    A("|---|---|---|---|---|---|---|")
    for i, c in enumerate(cands):
        A(f"| {i + 1} | {c['t']:.1f} s | {c['score']:.0f} | {c['q']['event_word']} | {c['words'] or 'NO WORDS'}{' (' + c['words_note'] + ')' if c.get('words_note') else ''} | {c['why']} | {c['watch'] or 'nothing found by the tool'} |")
    A("")
    if meta.get('fewer'): A(meta['fewer']); A("")
    if cands:
        w0 = cands[0]['words'] or 'no words'
        A(f"**The tool's first choice is {1}: {cands[0]['t']:.1f} s, {w0}{'' if w0[-1] in '.?!' else '.'}** {cands[0]['why']}")
        A("The tool ranks what it can measure. It cannot tell whether a picture makes a person curious. Do the by-eye test below before building.")
    A("")
    A("Pictures (not in git): `" + meta['out'] + "/contact.jpg` (the mocks), `frames.jpg` (the frames with what the tool found: the head green, what happens magenta, the crop yellow),")
    A("`grid.png` (the mocks as the channel's Shorts tab on the phone website, two across, true size; the light half is what was measured), `NN_surfaces.png` (each on every surface).")
    A("")
    A("## Who is in this video, and who viewers already know")
    A("")
    A(meta.get('known_note') or '')
    A("")
    if meta.get('cast'):
        A("| Person (ids in the probe) | Seconds as the biggest clear face | Known figure |")
        A("|---|---|---|")
        for r in meta['cast'][:10]: A(f"| {', '.join(r['ids']) or 'not named: ' + ', '.join(r['rids'][:4]) + ' · robe ' + str((r['who'].get('look') or {}).get('robe'))} | {r['secs']:.1f} | {'yes' if r['known'] else 'no'} |")
        A("")
    if meta.get('ideas'):
        A("## The word ideas a person wrote, and where the video shows them")
        A("")
        A("From `--try-words`, `docs/" + str(video) + "/hook_lab.json` and the Thumbnail section of `youtube.md`. An idea is drawn at the best moment that SHOWS it:")
        A("its words are said, shown or noted there, or the plan's own picture of it fits that moment. The plan's pick is also lent once to the tool's best moment.")
        A("")
        A("| Words | From | Shown best (0 to 1) | Best at | Drawn at | Rules | The plan's own picture of it |")
        A("|---|---|---|---|---|---|---|")
        for w, v in meta['ideas'].items():
            rules = 'pass' if not v['faults'] else 'FAIL: ' + '; '.join(v['faults'])
            if v.get('notes'): rules += ' (' + '; '.join(v['notes']) + ')'
            A(f"| {w} | {v['src']}{', the pick' if v['pick'] else ''} | {v['best']:.2f} | {'%.1f s' % v['at'] if v['at'] is not None else 'nowhere'} | {v['placed'] or 'nowhere'} | {rules} | {v.get('picture') or 'not written down'} |")
        A("")
    A("## By eye, before building (the tool cannot do these)")
    A("")
    A("1. Cover the words. Does the picture alone make you ask the video's question? If not, it is the wrong moment.")
    A("2. Do the words ADD to the title, and does the picture PROVE them? Words the picture does not prove are bait.")
    A("3. Would a stranger know who this is in one second at the size of a postage stamp (`grid.png`)?")
    A("4. Holy figures: a calm face, no ring or disc of light at the head, no three-bar cross anywhere, nothing comic.")
    A("5. No arrows, no red circles, no shock face. It gives no part of the ending away.")
    A("6. On a small tile only a smile or surprise is read reliably. Sorrow, fear and anger are not (a study on photographs). Do not count on a sad face to carry a small tile.")
    A("")
    for i, c in enumerate(cands):
        A(f"## {i + 1} · {c['t']:.2f} s (frame {c['f']}) · score {c['score']:.0f}")
        A("")
        A(f"- **Said here:** \"{c['said']}\"")
        if c.get('beat'): A(f"- **Beat:** {c['beat']['id']} {c['beat']['name']} ({c['place_word']})")
        else: A(f"- **Place in the story:** {c['place_word']}")
        A(f"- **Who:** {c['who']}")
        A(f"- **What happens:** {c['q']['event_word']}")
        A(f"- **Eyes and face (from the {c['face_src']}):** {c['eyes_word']}; {c['feel_word']}" + (f"; {c['gesture_word']}" if c['gesture_word'] else ''))
        A(f"- **Words on the mock:** {c['words'] or 'NONE'}" + (f" · {c['words_note']}" if c.get('words_note') else ''))
        A(f"- **Why:** {c['why']}")
        if c['watch']: A(f"- **Watch out:** {c['watch']}")
        A("")
        A("| Measure | Points | What was measured |")
        A("|---|---|---|")
        for name, pts, full, note in c['rows']:
            A(f"| {name} | {pts:.1f} of {full} | {note} |")
        A("")
        A("Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.")
        A("")
        A("| Words | From | On a mock? | Rules | The picture notes also say |")
        A("|---|---|---|---|---|")
        for o in c['options']:
            rules = 'pass' if not o['faults'] else 'FAIL: ' + '; '.join(o['faults'])
            if not o.get('gap', True): rules += ' · flat: it names or states, it adds no question'
            if o['notes']: rules += ' (' + '; '.join(o['notes']) + ')'
            on = 'DRAWN here' if (c['words'] and ST.plain(o['words']) == ST.plain(c['words'])) else 'may be drawn' if o.get('draw') else 'no: ' + (o.get('why_not') or 'not drawn')
            A(f"| {o['words']} | {o['from']} | {on} | {rules} | {', '.join(w.lower() for w in ST.tokens(o['words']) if set(ST.content(w)) & set(o['proved'])) or 'nothing: check by eye'} |")
        if not c['options']: A("| (none: write them by hand and run `--try-words`) | | | | |")
        A("")
        A("What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):")
        A("")
        A("| Surface | Picture width | Face | Words (lead / key) | Cut or covered |")
        A("|---|---|---|---|---|")
        for r in surface_rows(c): A("| " + " | ".join(r) + " |")
        A("")
        A("**For the builder** (draw it sharp from the scene; do not blow up this frame):")
        A("")
        for ln in c['brief']: A(f"- {ln}")
        A("")
    A("## What the numbers can and cannot say")
    A("")
    A("- The score says how READY a moment is as a thumbnail: readable, clear, honest, inside the house rules. It is not a forecast of taps. No study we found can forecast them.")
    A("- The rows for eyes on the viewer, the word count and a simple ground are the owner's house rules. The published evidence for them is mixed or missing.")
    A("- The score is built from things a program can measure: whether something happens (a hand at the face, another person's")
    A("  hand at the head, a thing in the air beside it), how big and whole the figure is, whether the eyes are open and on the")
    A("  viewer, how many heads there are, how plain the ground behind the head is, how much is going on, colour and light, text")
    A("  over the picture, whether it is a held moment, whether it survives each surface, and where in the story it sits. The")
    A("  weights are our own choice. No part of it is proven to raise taps.")
    A("- 'What happens' is read from the probe's hands and from what moves in the picture. It does not read the brows (the probe")
    A("  does not record them), and it cannot tell WHAT the moving thing is, only that one compact thing moves beside the head.")
    A("- The words are never the tool's own. It cannot judge whether an idea is clever, only whether it breaks a rule and where the video shows it.")
    A("- 'Who is known' comes from the hook lab's `familiar_named` or `--known`. When it matches nobody, nobody gets those points.")
    A("- A mock's layout is the brief's layout: head size and word place are worked out together and judged by the rules `--check` uses. The final's real sizes are still measured with `--check`.")
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(L) + '\n')
