#!/usr/bin/env python3
"""THE EYE: how big, how contrasty and how bright a thing must be to be read on a phone.

Pure maths, no pictures. Sources and confidence words: .claude/skills/phone-screen/references/EYE.md.

  WCAG 2.x contrast ratio     W3C Recommendation (relative luminance, sRGB).                               certain
  APCA Lc                     the public APCA-W3 0.0.98G-4g formula (a draft for WCAG 3, not a standard).  debated
  ambient light on glass      reflected luminance = illuminance x reflectance / pi (a matte model of a
                              glossy screen: real glare depends on what the glass mirrors).                strong
"""
import math

# ---------------------------------------------------------------- colour ----------------------------------------------------------------
def srgb_to_lin(c):
    """One sRGB channel, 0-255 or 0-1, to linear light 0-1."""
    c = c / 255.0 if c > 1.0 else float(c)
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def rel_lum(rgb):
    """WCAG relative luminance of an sRGB colour (0 black ... 1 white)."""
    r, g, b = rgb[:3]
    return 0.2126 * srgb_to_lin(r) + 0.7152 * srgb_to_lin(g) + 0.0722 * srgb_to_lin(b)

def wcag(l1, l2):
    """WCAG contrast ratio of two relative luminances (1 = none, 21 = black on white)."""
    a, b = max(l1, l2), min(l1, l2)
    return (a + 0.05) / (b + 0.05)

def wcag_rgb(c1, c2): return wcag(rel_lum(c1), rel_lum(c2))

def apca(text_rgb, bg_rgb):
    """APCA lightness contrast Lc (about -108 ... +106). Positive = dark text on light, negative = light text on dark.
    |Lc| 90 = body text, 75 = large body, 60 = big text, 45 = headlines only, 30 = the floor for any text."""
    def y(rgb):
        r, g, b = [(v / 255.0 if max(rgb[:3]) > 1.0 else float(v)) ** 2.4 for v in rgb[:3]]
        return 0.2126729 * r + 0.7151522 * g + 0.0721750 * b
    yt, yb = y(text_rgb), y(bg_rgb)
    clamp = lambda v: v + (0.022 - v) ** 1.414 if v < 0.022 else v
    yt, yb = clamp(yt), clamp(yb)
    if abs(yb - yt) < 0.0005: return 0.0
    if yb > yt:   # dark text on a light ground
        s = (yb ** 0.56 - yt ** 0.57) * 1.14
        return 0.0 if s < 0.1 else (s - 0.027) * 100
    s = (yb ** 0.65 - yt ** 0.62) * 1.14
    return 0.0 if s > -0.1 else (s + 0.027) * 100

# ---------------------------------------------------------------- the screen in a place ----------------------------------------------------------------
# name: (light falling on the screen in lux, the screen's white in nits there, a plain description)
# Screen white: an iPhone at about half brightness indoors (roughly 250-400 nits); auto-brightness goes to its full
# 1000 nits (typical max) and up to 1600-2000 nits "outdoor peak" in bright sun (Apple tech specs, 2022-2026 models).
PLACES = {
    'dark room':   (5,      120,  'in bed, lights off, brightness turned down'),
    'indoors':     (300,    350,  'a lit room or an office'),
    'window':      (2000,   700,  'beside a bright window, or outdoors under heavy cloud'),
    'shade':       (10000,  1000, 'outdoors in open shade or an overcast day'),
    'sun':         (60000,  1600, 'outdoors with the sun on the screen'),
}
REFLECT = 0.045     # the share of room light a modern phone's glass sends back to the eye, spread evenly (4 to 5 %)

def screen_lum(v, place='indoors', gamma=2.2):
    """What the eye gets, in nits, from a pixel whose sRGB value is v (0-1), in a place: the screen's own light + the room's light bounced off the glass."""
    lux, white, _ = PLACES[place]
    return white * (max(0.0, min(1.0, v)) ** gamma) + lux * REFLECT / math.pi + white * 0.0005   # + the panel's own black floor (OLED: nearly none)

def place_contrast(l1, l2, place='indoors'):
    """Contrast ratio the eye really gets between two RELATIVE luminances (0-1, linear) in a place."""
    lux, white, _ = PLACES[place]; veil = lux * REFLECT / math.pi + white * 0.0005
    a, b = white * max(l1, l2) + veil, white * min(l1, l2) + veil
    return a / b

# ---------------------------------------------------------------- size ----------------------------------------------------------------
def arcmin_of(mm, view_cm=30.0):
    return math.degrees(2 * math.atan(mm / 2.0 / (view_cm * 10))) * 60

def mm_of(arcmin, view_cm=30.0):
    return 2 * math.tan(math.radians(arcmin / 60) / 2) * view_cm * 10

# Floors for the angle a CAPITAL LETTER'S HEIGHT fills at the eye, in minutes of arc. See EYE.md for each source.
#   16' = the least for text that must be read at all (ANSI/HFES 100-2007: "minimum 16 minutes of arc")
#   22' to 30' = what the same standard says a character's height SHOULD be
#   20' = OUR CHOICE for words a viewer has a second to read: between the standard's least and its preferred range
#   30' = OUR CHOICE for words read at a glance while the picture moves: the top of the standard's preferred range
# An angle needs a DISTANCE, and nobody has measured how far people hold a phone to watch Shorts: the checks ASSUME 30 cm
# held close and 36 cm held far (measured means for phone use in general run from 29 to 36 cm). The floors move with it:
# at 40 cm every floor is a ninth higher than at 36.
FLOOR_ARCMIN = dict(any=16.0, comfortable=20.0, glance=30.0)
# What each kind of text is FOR decides its floor: a caption is read at a glance by everyone; a note is read by those who pause.
ROLE_FLOOR = dict(caption='glance', headline='glance', key='glance', verse='comfortable', label='comfortable', ref='any', note='any')

def self_test():
    t = []
    ok = lambda name, cond, got='': t.append((name, bool(cond), got))
    ok('WCAG black on white = 21', abs(wcag_rgb((0, 0, 0), (255, 255, 255)) - 21) < 0.01, wcag_rgb((0, 0, 0), (255, 255, 255)))
    ok('WCAG same colour = 1', abs(wcag_rgb((90, 90, 90), (90, 90, 90)) - 1) < 1e-9)
    ok('WCAG #777 on white is about 4.48', abs(wcag_rgb((119, 119, 119), (255, 255, 255)) - 4.48) < 0.02, wcag_rgb((119, 119, 119), (255, 255, 255)))
    a = apca((0, 0, 0), (255, 255, 255)); ok('APCA black on white is about Lc 106', abs(a - 106.04) < 0.3, a)
    a = apca((255, 255, 255), (0, 0, 0)); ok('APCA white on black is about Lc -107.9', abs(a + 107.88) < 0.3, a)
    a = apca((136, 136, 136), (255, 255, 255)); ok('APCA #888 on white is about Lc 63', abs(a - 63.06) < 0.5, a)
    ok('1 mm at 30 cm is about 11.5 arcmin', abs(arcmin_of(1.0) - 11.46) < 0.05, arcmin_of(1.0))
    ok('16 arcmin at 30 cm is about 1.40 mm', abs(mm_of(16) - 1.396) < 0.01, mm_of(16))
    ok('sunlight crushes contrast: 21:1 indoors-ish falls under 5:1 in the sun', place_contrast(1, 0, 'sun') < 5 < place_contrast(1, 0, 'indoors'), (place_contrast(1, 0, 'indoors'), place_contrast(1, 0, 'sun')))
    return t

if __name__ == '__main__':
    bad = 0
    for name, good, got in self_test():
        print(('PASS  ' if good else 'FAIL  ') + name + (f'   [{got}]' if got != '' else '')); bad += not good
    raise SystemExit(1 if bad else 0)
