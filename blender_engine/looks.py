"""Character LOOKS for blender_engine.human.Human (Hard to Fathom, 2026-12-29). OPT-IN: Human(look="film").

A look never changes a finished video: with look=None (the default) Human builds exactly what it built before.
Why looks exist: the first people were a realistic human base with smoothed skin. Half real and half cartoon is what
reads as creepy (small sleepy eyes, a helmet of hair, a head too small for the body). A look moves the SAME body,
skeleton, poses and face units toward a clearly designed person: a bigger head, open eyes with a bigger iris, a
smaller and softer nose and jaw, fuller hair, warmer and less glossy skin, a friendlier resting mouth.

Keys (all optional):
  head        head size against the body (1.0 = the base)
  face        MakeHuman target path -> amount; "{s}" in a path is written for the left and the right side
  variety     how much of the seeded random face variety is kept (1 = all)
  iris        iris angle against the base (1.15 = 15 % wider)
  eye_grow    eyeball size against its socket (base 1.12)
  skin        dict(rough, coat, sss) on the skin shader;  blush = multiplier on the warm cheek / nose / ear tint
  hair        multipliers on every style: thick, side, lift;  hair_styles = per-style overrides of Human.HAIR
  brows       brow profile for men / women
  rest        the resting face (face units);  expr = per-look expression overrides
  body        MakeHuman target path -> amount (shoulders, neck, torso)
"""

# Five faces that read in a picture the size of a postage stamp. Each is a little uneven left to right (perfect
# symmetry is a mask). Fear is worried brows, wide eyes and a stretched open mouth: never a gaping skull.
# 2026-12-29, after the blind review (15 of 15: "fear is a crooked dark slot, the eyes and brows do not change";
# 10 of 15: "the smile is a one-sided smirk"). Both rebuilt on trial sheets: the fear is a round gasp with the
# brows up and the eyes wide; the smile opens, lifts the upper lip and narrows the eyes.
_SOFT_FEAR = {"mouth-open": 0.6, "mouth-retraction": 0.25, "mouth-depression-retraction": 0.3, "mouth-depression": 0.35,
              "mouth-corner-puller": 0.0, "eyebrows-left-inner-up": 1.4, "eyebrows-right-inner-up": 1.3,
              "eyebrows-left-up": 0.4, "eyebrows-right-up": 0.37, "eye-left-opened-up": 1.4,
              "eye-right-opened-up": 1.3}
_SOFT_SHOCK = {"mouth-open": 0.8, "mouth-pursing": 0.2, "mouth-corner-puller": 0.0, "eyebrows-left-up": 1.3,
               "eyebrows-right-up": 1.2, "eyebrows-left-extern-up": 0.5, "eyebrows-right-extern-up": 0.4,
               "eye-left-opened-up": 1.3, "eye-right-opened-up": 1.3}
_WARM_SMILE = {"mouth-corner-puller": 0.85, "mouth-upward-retraction": 0.5, "mouth-open": 0.2, "mouth-retraction": 0.1,
               "eye-left-slit": 0.35, "eye-right-slit": 0.32, "eyebrows-left-up": 0.3, "eyebrows-right-up": 0.26}
_THINKING = {"mouth-pursing": 0.4, "mouth-compression": 0.25, "mouth-corner-puller": 0.0, "eyebrows-left-up": 0.85,
             "eyebrows-right-down": 0.6, "eye-right-slit": 0.35, "eye-left-opened-up": 0.5, "eye-right-opened-up": 0.2}
_RELIEF = {"mouth-corner-puller": 0.55, "mouth-open": 0.2, "eyebrows-left-inner-up": 0.75, "eyebrows-right-inner-up": 0.65,
           "eye-left-slit": 0.4, "eye-right-slit": 0.35, "eyebrows-left-up": 0.25, "eyebrows-right-up": 0.25,
           "eye-left-opened-up": 0.1, "eye-right-opened-up": 0.1}
_HAIR_STYLES = {
    "short": dict(temple=0.014, taper=0.03, quiff=0.012, flow="swept", sweep=0.15, strand_len=0.055,
                  locks=dict(n=17, amp=0.45, depth=0.004, wave=0.06)),
    "side_part": dict(temple=0.012, taper=0.03, quiff=0.014, flow="swept", sweep=0.6, strand_len=0.07, part=0.0,
                      locks=dict(n=14, amp=0.45, depth=0.0045, wave=0.08, off=-0.03)),
    "curly": dict(temple=0.008, taper=0.022, curl_freq=0.5, curl_amp=0.3, curl_round=True, coil_r=0.0024,
                  strand_r=0.0004, strands=13000),
    "buzz": dict(temple=0.012),
    "long_bob": dict(thick=0.013, side_thick=0.009, lift=0.007, taper=0.03, front=0.37, end_var=0.0015,
                     tip_taper=0.15, strand_r=0.00046, strands=17000,
                     locks=dict(mode="crown", n=15, amp=0.4, depth=0.004, wave=0.05)),
    # two more bobs (2026-12-29): on this base, tied-back hair with a bare hairline was called a swim cap by every
    # blind reviewer, and the one liked person had hair that FRAMES the face. Complete settings, so the names work.
    "bob_chin": dict(front=0.45, thick=0.014, part=0.05, side_thick=0.01, drop=0.065, lift=0.008, sheen=0.35,
                     flow="down", strands=16000, strand_len=0.15, strand_lift=0.003, clump=0.6, temple=0.0,
                     sideburn=-0.01, taper=0.03, end_var=0.0015, tip_taper=0.15, strand_r=0.00046,
                     locks=dict(mode="crown", n=13, amp=0.4, depth=0.0045, wave=0.07)),
    "bob_long": dict(front=0.37, thick=0.012, part=-0.045, side_thick=0.009, drop=0.125, lift=0.006, sheen=0.4,
                     flow="down", strands=18000, strand_len=0.25, strand_lift=0.003, clump=0.6, temple=0.0,
                     sideburn=-0.01, taper=0.03, end_var=0.002, tip_taper=0.15, strand_r=0.00046,
                     locks=dict(mode="crown", n=17, amp=0.4, depth=0.004, wave=0.05)),
    "bun": dict(thick=0.012, side_thick=0.007, lift=0.008, taper=0.045, front=0.37, quiff=0.003,
                locks=dict(n=20, amp=0.35, depth=0.003, wave=0.04)),
    "ponytail": dict(thick=0.011, side_thick=0.007, lift=0.008, taper=0.05, front=0.39, quiff=0.0,
                     locks=dict(n=18, amp=0.35, depth=0.003, wave=0.05)),
}
# 2026-12-29 (blind review): no feather. Thin separate hairs at the hairline read as a stubby fringe and as balding;
# a designed character has a clean, solid hairline.
_HAIRLINE = dict(round=0.2, round_f=0.11, wobble=0.0012, feather=0.0)


# ------------------------------------------------------------------------------------------------ a face of their own
# Six people = six head shapes. Pass one (and a nose) through Human(face={**HEADS["round"], **NOSES["button"]}).
HEADS = {
    "round": {"head/head-round": 0.38, "cheek/l-cheek-volume-decr": 0.3, "cheek/r-cheek-volume-decr": 0.3},
    "square": {"head/head-square": 0.9, "chin/chin-width-incr": 0.5, "chin/chin-bones-incr": 0.25},
    "long": {"head/head-rectangular": 0.6, "head/head-scale-vert-incr": 0.45, "chin/chin-height-incr": 0.35},
    "heart": {"head/head-invertedtriangular": 0.85, "chin/chin-triangle": 0.35, "cheek/l-cheek-bones-incr": 0.35,
              "cheek/r-cheek-bones-incr": 0.35},
    "wide_jaw": {"head/head-triangular": 0.8, "chin/chin-width-incr": 0.35},
    "narrow": {"head/head-oval": 0.7, "head/head-scale-horiz-decr": 0.25},
}
NOSES = {
    "button": {"nose/nose-scale-vert-decr": 0.45, "nose/nose-point-up": 0.45, "nose/nose-scale-depth-decr": 0.25},
    "long": {"nose/nose-scale-vert-incr": 0.5, "nose/nose-width2-decr": 0.3},
    "broad": {"nose/nose-scale-horiz-incr": 0.45, "nose/nose-nostrils-width-incr": 0.35, "nose/nose-flaring-incr": 0.2},
    "strong": {"nose/nose-scale-depth-incr": 0.4, "nose/nose-curve-convex": 0.35, "nose/nose-scale-vert-incr": 0.2},
    "straight": {"nose/nose-greek-incr": 0.4, "nose/nose-point-width-decr": 0.3},
    "soft": {"nose/nose-point-width-incr": 0.4, "nose/nose-curve-concave": 0.3, "nose/nose-scale-vert-decr": 0.2},
}
EARS = {"small": {"ears/l-ear-scale-decr": 0.5, "ears/r-ear-scale-decr": 0.5},
        "big": {"ears/l-ear-scale-incr": 0.4, "ears/r-ear-scale-incr": 0.4, "ears/l-ear-wing-incr": 0.3,
                "ears/r-ear-wing-incr": 0.3},
        "flat": {"ears/l-ear-wing-decr": 0.6, "ears/r-ear-wing-decr": 0.6}}


def face_of(head="round", nose="soft", ears=None, **extra):
    """A person's own face: a head shape, a nose, ears, plus any explicit targets."""
    out = {**HEADS[head], **NOSES[nose], **(EARS[ears] if ears else {})}
    out.update(extra)
    return out


def _look(head, eye, iris, nose, hair, rough, smile, grow=1.12, lid=0.42, eye_big=1.0):
    """One committed style: a stylised animated-film person. The three looks differ in HOW FAR they go from real
    (head, eye and iris size, how small the nose is, how much body the hair has). Everything else is shared, so each
    is whole: open sparkling eyes, living matt skin, a sturdy neck, slightly big hands, a friendly rest."""
    return dict(
        head=head, variety=0.35, iris=iris, eye_grow=grow, blush=0.8, eye_big=eye_big,
        catch=dict(x=-0.26, y=0.30, size=0.9930, strength=4.0), iris_gain=1.18, iris_depth=0.38,
        lash_len=0.36, lash_color="#2A1E19", crease=0.08,
        face={"eyes/{s}-eye-scale-incr": eye, "eyes/{s}-eye-bag-decr": 0.7,
              "nose/nose-scale-horiz-decr": nose, "nose/nose-scale-depth-decr": nose * 0.7,
              "nose/nose-scale-vert-decr": nose * 0.4, "nose/nose-hump-decr": 0.5,
              "mouth/mouth-angles-up": 0.35,
              # a sturdy neck that carries the bigger head (a real neck under it read as a stalk)
              "neck/neck-scale-horiz-incr": 0.35, "neck/neck-scale-depth-incr": 0.25, "neck/neck-scale-vert-decr": 0.5},
        body={"hands/l-hand-scale-incr": 0.5, "hands/r-hand-scale-incr": 0.5,
              # 2026-12-29 (blind review: "small heads on long thin legs"): shorter legs, a shorter forehead
              "legs/measure-upperleg-height-decr": 0.55, "legs/measure-lowerleg-height-decr": 0.55,
              "forehead/forehead-scale-vert-decr": 0.3},
        skin=dict(rough=rough, coat=0.0, sss=0.2), skin_rich=1.0, lip_amt=0.8,
        brow=dict(thick=1.05, tail=1.1, height=0.95, arch=0.95), hair_shade=0.7, socket_low=0.0, soften=dict(base=0.0, under_eye=1.0, neck=0.7, lips=0.3, passes=14, under_fill=0.005),
        unit_soften=2, teeth_glow=0.0, blush_bright=0.85, eye_fwd=0.0025, root_shade=0.5, under_eye_lift=0.1, brow_gain=2.0,
        hair=dict(thick=hair, side=1.0, lift=hair * 1.1), hair_styles=_HAIR_STYLES, hairline=_HAIRLINE,
        rest={"mouth-corner-puller": smile, "mouth-upward-retraction": 0.03,
              "eye-left-opened-up": lid, "eye-right-opened-up": lid},
        expr={"fear": _SOFT_FEAR, "shock": _SOFT_SHOCK, "smile": _WARM_SMILE, "thinking": _THINKING, "relief": _RELIEF},
    )


LOOKS = {
    # A. "natural": the gentlest step from real. A grown-up film person.
    "natural": _look(head=1.08, eye=0.45, iris=1.2, nose=0.15, hair=1.6, rough=0.52, smile=0.2, eye_big=1.07),
    # B. "film": the classic animated-film ratio: a clearly bigger head and eyes, a small nose.
    "film": _look(head=1.20, eye=0.7, iris=1.28, nose=0.25, hair=1.9, rough=0.54, smile=0.22, grow=1.15, eye_big=1.15),
    # C. "toon": the boldest: a big head, big eyes, a button nose. Reads at any size, least real.
    "toon": _look(head=1.33, eye=0.9, iris=1.34, nose=0.4, hair=2.2, rough=0.56, smile=0.24, grow=1.17, eye_big=1.2),
}


# ---------------------------------------------------------------------------------------------------------------
# THE NEW HEAD (2026-12-29). Three blind reviews of the three looks above ended with 0 of 35 "appealing": the borrowed
# real-human head could not be made to read as a designed person. These looks keep the same body, skeleton, poses,
# clothes and face / blink / look calls, and put a self-made stylised head on it (blender_engine/head2.py).
# They differ in HOW BIG the head and eyes are against the body.
def _studio(scale, eye_k=1.0, legs=0.55, hands=0.5, arms=0.5):
    d = _look(head=1.0, eye=0.0, iris=1.0, nose=0.0, hair=1.0, rough=0.66, smile=0.0)
    d.update(head=1.0, eye_big=1.0, soften=None, skin_rich=None, skin=dict(rough=0.66, coat=0.0, sss=0.3),
             head2=dict(scale=scale, eye_k=eye_k, neck_len=0.03))
    d["body"] = dict(d["body"], **{"legs/measure-upperleg-height-decr": legs, "legs/measure-lowerleg-height-decr": legs,
                                   "hands/l-hand-scale-incr": hands, "hands/r-hand-scale-incr": hands,
                                   "feet/l-foot-scale-incr": 0.7, "feet/r-foot-scale-incr": 0.7,
                                   # arms and fingers that belong to the head: shorter and sturdier (long thin real
                                   # arms under a designed head read as two styles: blind review 2026-12-30)
                                   "arms/measure-upperarm-length-decr": arms, "arms/measure-lowerarm-length-decr": arms,
                                   "arms/l-upperarm-fat-incr": arms, "arms/r-upperarm-fat-incr": arms,
                                   "arms/l-lowerarm-fat-incr": arms, "arms/r-lowerarm-fat-incr": arms,
                                   "hands/l-hand-fingers-diameter-incr": min(1.0, arms * 1.6),
                                   "hands/r-hand-fingers-diameter-incr": min(1.0, arms * 1.6),
                                   "hands/l-hand-fingers-length-decr": arms * 0.6,
                                   "hands/r-hand-fingers-length-decr": arms * 0.6})
    # a sturdier neck for the bigger head: the BODY's neck is made wider, so collars and necklines fit it as built
    d["face"] = dict(d["face"], **{"neck/neck-scale-horiz-incr": 0.85, "neck/neck-scale-depth-incr": 0.6})
    return d


LOOKS.update({
    # (2026-12-30: the first three were 1.02 / 1.14 / 1.28. On a whole body those heads read real-sized: a designed
    # face on a real man's proportions, which is the half-real look. All three are now clearly stylised.)
    "studio_a": _studio(1.24, eye_k=0.96, legs=0.55, hands=0.5, arms=0.3),    # the most grown-up: about 5.5 heads tall
    "studio_b": _studio(1.40, legs=0.8, hands=0.65, arms=0.5),                # the middle: about 5 heads tall
    "studio_c": _studio(1.58, eye_k=1.05, legs=1.0, hands=0.8, arms=0.7),     # the boldest: about 4.4 heads tall
})

# Six heads on purpose different (shape, nose, brows, eyes, hair): pass one as Human(look="studio_b", head2=HEADS2[...]).
HEADS2 = {
    # (2026-12-30, "one face six times": each person now has their OWN eyes (size, how far apart, how open they rest,
    # the slant), their own nose (button, broad with wings, long and slim) and their own resting mouth.)
    # square, wide jaw, an older man: a big nose, low thick brows, smaller calm eyes, a grey moustache
    # (2026-12-30: drooped lids, down-slanted eyes and a flat mouth read "tired"; a hard square jaw read "a block".)
    "pilot": dict(skin="#DCA686", iris="#3F6C9E", brow="#5A4A3E", hair=("side_part", "#6E6660"), stache="#6E6660",
                  shape=dict(a=0.098, face_n=2.8, jaw_n=2.85, c_low=0.118, nose_h=0.032, nose_sx=0.0155, brow_h=0.013,
                             brow_z=0.031, brow_arch=0.9, Re=0.0305, ex=0.0355, mw=0.031, eye_tilt=0.0, ear=1.15,
                             iris_deg=21.0, lid_arch=32.0, lid_up=1.5, rest_smile=0.68, nose_wing=0.8, nose_sz_up=0.02,
                             chin=0.016)),
    # round, short chin, a young man: a small nose, strong straight brows, wide-set open eyes
    "engineer": dict(skin="#D9A07A", iris="#3E2A1A", brow="#1A1614", hair=("crop", "#1F1A17"), hardhat="#D9B400",
                     shape=dict(a=0.104, face_n=2.5, jaw_n=2.4, c_low=0.112, nose_h=0.024, nose_sx=0.0135, brow_h=0.0125,
                                brow_arch=0.45, Re=0.032, ex=0.040, mw=0.028, eye_tilt=0.0, iris_deg=25.0, lid_up=1.0,
                                rest_smile=0.72)),
    # heart: wide brow, soft narrow chin; high arched brows, almond eyes that tilt up, full lips
    "doctor": dict(skin="#8E5C3E", iris="#3A2416", brow="#17120F", hair=("topknot", "#1A1411"), female=True,
                   shape=dict(a=0.099, face_n=2.7, jaw_n=2.5, jaw_taper=0.13, c_low=0.119, nose_h=0.022, nose_sx=0.0145,
                              lip_up=0.0046, lip_low=0.006, lip_tint=0.62, brow_h=0.0085, brow_arch=1.5, brow_z=0.035,
                              mw=0.030, eye_tilt=5.0, iris_deg=24.0, lid_arch=42.0, lid_up=-1.0, nose_wing=0.75,
                              rest_smile=0.6)),
    # small and round, the youngest: the biggest eyes, a tiny nose, a small smiling mouth
    "student": dict(skin="#E8BB9A", iris="#4A3020", brow="#1C1512", hair=("bob", "#1C1614"), female=True,
                    shape=dict(a=0.099, face_n=2.6, jaw_n=2.5, c_low=0.109, nose_h=0.018, nose_sx=0.010, brow_h=0.0075,
                               mw=0.022, lip_tint=0.6, Re=0.0335, ex=0.0365, eye_tilt=2.0, iris_deg=26.0, lid_arch=40.0,
                               brow_arch=1.3, rest_smile=0.8)),
    # long: a tall face and a strong jaw; a broad nose with wings, thick brows, steady eyes
    "diver": dict(skin="#7A4B32", iris="#4A2E1C", brow="#120E0C", hair=("fade", "#15110F"), scale_k=1.12, divemask="#1E88E5",
                  shape=dict(a=0.096, c_top=0.114, face_n=2.75, jaw_n=2.9, c_low=0.134, nose_h=0.028, nose_sx=0.0165,
                             brow_h=0.014, brow_arch=0.6, iris_deg=23.0, lip_up=0.004, lip_low=0.0052, lip_tint=0.4, Re=0.0315,
                             ex=0.0375, mw=0.032, eye_tilt=0.0, ear=1.1, zm=-0.082, zn=-0.05, nose_wing=1.0, lid_arch=34.0,
                             rest_smile=0.55, muzzle=0.0025, cheek=0.0045)),
    # narrow oval, a woman in her forties: a longer slim nose, gentle eyes behind round glasses, freckles
    "teacher": dict(skin="#DFAA86", iris="#5C6B3A", brow="#6A4528", hair=("long", "#7A4A2A"), female=True,
                    glasses="#3A2A22",
                    shape=dict(a=0.091, face_n=2.7, jaw_n=2.5, jaw_taper=0.12, c_low=0.127, nose_h=0.028, nose_sx=0.011,
                               brow_h=0.008, brow_arch=1.2, lip_tint=0.6, Re=0.029, ex=0.034, mw=0.024, eye_tilt=-3.0,
                               zm=-0.079, iris_deg=22.0, nose_sz_up=0.02, freckles=0.85, rest_smile=0.66)),
}


def get(look):
    """A look by name, or a dict passed straight through (for experiments). None stays None."""
    if look is None or isinstance(look, dict):
        return look
    if look not in LOOKS:
        raise KeyError(f"unknown look '{look}' (have: {', '.join(LOOKS)})")
    return LOOKS[look]


# ---------------------------------------------------------------------------------------------------------------
# THE CHANNEL SETTING. None until the owner has picked a look by eye. After his pick this is the one line that makes
# it the look of every NEW video (tools/x3d_people_check.py then FAILS a new video that builds a person without it).
CHANNEL_LOOK = None

# A relaxed arm with a bend at the elbow (a straight hanging arm read as a shop dummy's).
EASY = {"upperarm": (0.15, -0.02, -1), "lowerarm": (0.04, 0.34, -1), "hand": (0.0, 0.42, -1), "curl": 0.5}


def stand(h, pose="idle", lean=1.0, feet=0.38):
    """A pose with the LEGS in it: feet under the hips, the weight a little on one leg. The body's rest pose stands
    wide (an A shape), and Human.pose puts every bone it is not given back to rest, so a narrower stance has to be
    part of the pose. `feet` = how much of the rest spread stays (0 = legs straight down). `lean` > 0 leans on the
    person's left leg, < 0 on the right, 0 = even. Returns a pose spec for Human.pose / solve_pose."""
    from .human import POSES
    spec = dict(EASY if pose == "easy" else POSES[pose]) if isinstance(pose, str) else dict(pose)
    bones = h.arm.data.bones
    for side in ("l", "r"):
        sx = 1.0 if side == "l" else -1.0
        k = feet * (1.0 + 0.45 * lean * (-sx))               # the free leg stands a little further out
        for b in ("thigh", "calf"):
            if f"{b}_{side}" in bones:
                y = bones[f"{b}_{side}"].matrix_local.to_3x3().col[1]
                spec[f"{b}_{side}"] = (y.x * sx * k, -y.y, y.z)
        if f"foot_{side}" in bones:                           # the sole stays as flat as it was
            y = bones[f"foot_{side}"].matrix_local.to_3x3().col[1]
            spec[f"foot_{side}"] = (y.x * sx, -y.y, y.z)
    if lean:
        spec.setdefault("pelvis", [("Y", 2.0 * lean)])
        spec.setdefault("spine_02", [("Y", -2.0 * lean)])
    return spec


def person(head, job=None, look=None, **more):
    """The keyword arguments for one person in the channel look: Human("Ana", gender=0, **looks.person("doctor")).
    `head` is a name from HEADS2 or a head spec of your own (a NEW face for a new video: copy one and change it)."""
    look = look or CHANNEL_LOOK
    spec = HEADS2[head] if isinstance(head, str) else dict(head)
    kw = dict(look=look, job=job or (head if isinstance(head, str) else None))
    if look and get(look).get("head2"):
        kw.update(head2=spec, skin=spec["skin"])
    kw.update(more)
    return kw
