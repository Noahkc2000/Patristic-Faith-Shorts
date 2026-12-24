"""THUMBNAIL LAB: the parts behind tools/thumb_lab.py (skill .claude/skills/thumbnail-lab).

  surfaces.py   where a Short's thumbnail is seen, how big, what is drawn over it (every number with its source)
  probe.py      our own render data (out/qa/<Comp>_probe.json): heads, eyelids, mouths, hands, camera, kit texts
  faces.py      finds our DRAWN faces in a picture when there is no probe (two glossy dark eyes on skin)
  letters.py    finds house-style lettering in a picture (white or yellow capitals with a black outline)
  measure.py    picture numbers: light, contrast, clutter, colour, sharpness, where the eye is pulled
  story.py      the script side: title, beats, word timings, hook lab ideas, the answer; word options
  mock.py       the reframed crop, the words drawn on it, the surface mocks, the glance-size reading
  report.py     the page and the contact sheets
"""
