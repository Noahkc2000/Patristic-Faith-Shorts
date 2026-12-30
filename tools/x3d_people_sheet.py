"""Hard to Fathom: render a cast of people as portraits, one look at a time (the character look sheet).

    python tools/x3d_people_sheet.py --look none                 # the people as they are today
    python tools/x3d_people_sheet.py --look soft --only 1,4      # one of the new looks, people 1 and 4 only
    python tools/x3d_people_sheet.py --look soft --preset draft --exprs neutral

Output: out/htf_people/<look>/<nn>_<name>_<expr>.png (720 x 900). The sheet is put together by
tools/x3d_people_sheet_join.py. Nothing here changes a finished video: a look is opt-in (Human(look=...)).
"""
import argparse
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

from blender_engine import core, studio_rig  # noqa: E402
from blender_engine.camera_and_motion import CamRig  # noqa: E402
from blender_engine.human import Human  # noqa: E402

# six people on purpose different: three men, three women, three ancestries, ages 25 to 60
CAST = [
    dict(name="Pilot", shape=dict(head='square', nose='strong', ears='flat'), gender=1.0, age=0.64, muscle=0.5, weight=0.5, height=0.6, ancestry=(0.05, 0.05, 0.9), seed=41,
         skin="skin_light", hair="side_part", hair_color="#6B5A4A", job="pilot",
         outfit=dict(shirt="#27365C", top="longsleeve", neck="crew", pants="#23283A", shoes="#15161A")),
    dict(name="Engineer", shape=dict(head='wide_jaw', nose='soft'), gender=1.0, age=0.6, muscle=0.55, weight=0.55, height=0.5, ancestry=(0.1, 0.5, 0.4), seed=33,
         skin="skin_tan", hair="short", hair_color="#2B2119", job="engineer",
         outfit=dict(shirt="#2C3E5A", top="longsleeve", neck="crew", pants="#2C3E5A", shoes="#1A1C20")),
    dict(name="Doctor", shape=dict(head='heart', nose='broad', ears='small'), gender=0.0, age=0.6, muscle=0.4, weight=0.45, height=0.5, ancestry=(0.9, 0.05, 0.05), seed=17,
         skin="skin_deep", hair="bun", look_hair="bob_chin", hair_color="#1C1512", job="doctor",
         outfit=dict(shirt="#3BA79A", top="tshirt", neck="v", pants="#3BA79A", shoes="#F0F0F0")),
    dict(name="Student", shape=dict(head='round', nose='button', ears='small'), gender=0.0, age=0.5, muscle=0.4, weight=0.42, height=0.45, ancestry=(0.05, 0.9, 0.05), seed=58,
         skin="skin_light", hair="long_bob", hair_color="#1E1A1A", job="student",
         outfit=dict(shirt="#E8734A", top="tshirt", neck="crew", pants="#2B2E33", shoes="#F4F4F4")),
    dict(name="Diver", shape=dict(head='long', nose='broad'), gender=1.0, age=0.5, muscle=0.6, weight=0.5, height=0.65, ancestry=(0.85, 0.05, 0.1), seed=72,
         skin="skin_deep", hair="curly", look_hair="short", hair_color="#17120F", job="diver",
         outfit=dict(shirt="#2FA65A", top="tshirt", neck="crew", pants="#2B2E33", shoes="#1E1F22")),
    dict(name="Teacher", shape=dict(head='narrow', nose='long', ears='flat'), gender=0.0, age=0.6, muscle=0.4, weight=0.52, height=0.45, ancestry=(0.1, 0.1, 0.8), seed=25,
         skin="skin_tan", hair="ponytail", look_hair="bob_long", hair_color="#7A4A2A", job="teacher",
         outfit=dict(shirt="#7A5BD0", top="longsleeve", neck="crew", pants="#2B2E33", shoes="#1E1F22")),
]
EXPRS = ["neutral", "smile", "fear"]
FILL_W = float(__import__("os").environ.get("HTF_FILL_W", 24.0))      # watts of the low front face light (looks only)
BODY_POSE = dict(Pilot="hands_hips", Engineer="idle_b", Doctor="hand_chest", Student="present", Diver="think",
                 Teacher="point_forward")


HIPS2 = {"upperarm": (0.66, -0.2, -0.7), "lowerarm": (-0.5, 0.2, -0.52), "hand": (-0.55, 0.55, -0.6), "curl": 0.3,
         "spread": 0.2}                                    # hands on the hips with the fingers in FRONT, in view
STRAPS = {"upperarm": (0.2, 0.14, -1), "lowerarm": (-0.2, 0.62, 0.74), "hand": (-0.12, 0.3, 0.94), "curl": 0.95}
_EASY_R = {"upperarm_r": (0.15, -0.02, -1), "lowerarm_r": (0.04, 0.34, -1), "hand_r": (0.0, 0.42, -1), "curl_r": 0.5}
# a wave with the elbow bent, the hand beside the head (a straight raised arm read "long and thin")
WAVE2 = {"upperarm": (0.15, -0.02, -1), "lowerarm": (0.04, 0.34, -1), "hand": (0.0, 0.42, -1), "curl": 0.5,
         "upperarm_r": (0.93, 0.12, -0.3), "lowerarm_r": (0.3, 0.22, 1), "hand_r": (0.12, 0.1, 1), "curl_r": 0.05,
         "spread_r": 0.8, "head": [("Y", -3)]}
HIP1 = dict(HIPS2, **_EASY_R)                              # one hand on the hip, the other arm easy
# (2026-12-30: pointing at the lens was "a lump" from the front, the hand at the chin was unclear. Every pose
# now reads from the front as an outline.)
BODY_POSE2 = dict(Pilot=(WAVE2, 1.0), Engineer=("present", -1.0), Doctor=(HIPS2, 0.0), Student=(STRAPS, 1.0),
                  Diver=(HIP1, -1.0), Teacher=("hand_chest", 1.0))      # (pose, which leg carries the weight)


def one(person, look, exprs, preset, out, az, body=False, res=(720, 900)):
    core.reset_scene(res=((540, 960) if body else res), frames=len(exprs))
    kw = {k: v for k, v in person.items() if k not in ("job", "shape", "look_hair")}
    if look != "none":
        kw["hair"] = person.get("look_hair", kw["hair"])      # the look's own hairstyle for this person
        kw.pop("outfit", None)                          # the look dresses the person for the job
        from blender_engine import looks as LK
        kw["look"] = look
        kw["job"] = person["job"]
        kw["face"] = LK.face_of(**person["shape"])      # a head shape and a nose of their own
        if LK.get(look).get("head2"):                   # the self-made head: its own six designs, one skin for both
            kw["head2"] = LK.HEADS2[person["name"].lower()]
            kw["skin"] = kw["head2"]["skin"]
            kw["muscle"] = min(kw["muscle"], 0.44)      # the big head wants a lighter torso under it
            kw["height"] = min(kw["height"], 0.55)      # (a very tall body under it read "a giant")
    t0 = time.time()
    h = Human(**kw)
    for i, e in enumerate(exprs, start=1):
        h.face(i, e, frames=1)
    # whole bodies each stand their own way (six people in one stance read as shop dummies: blind review 2026-12-29)
    poses = BODY_POSE2 if (look != "none" and h.h2 is not None) else BODY_POSE
    if h.h2 is not None:                                    # the new people: legs under the hips, weight on one leg
        nm, lean = BODY_POSE2.get(person["name"], ("easy", 1.0)) if body else ("idle", 0.0)
        h.pose(1, LK.stand(h, nm, lean=lean), frames=1, stagger=False)
    else:
        h.pose(1, poses.get(person["name"], "idle") if (body and look != "none") else "idle", frames=1, stagger=False)
    bpy.context.view_layer.update()
    head = Vector(h.eye_center) + Vector(h.arm.location) + Vector((0, 0, -0.035))
    studio_rig.build_stage("bright", scale=0.8, center=(head.x, head.y, head.z - 0.3), subject="people")
    if look != "none":
        # FACE LIGHT (look only): a low, soft front fill lifts the eye sockets and the jaw; a second weak rim on the
        # key side cleans the other edge. With the top key alone every face was flat with murky sockets.
        studio_rig.area_light("FaceFill", head + Vector((0.25, -1.5, -0.55)), head, size=1.3, watts=(FILL_W * 0.4 if h.h2 is not None else FILL_W), temp=5200)
        studio_rig.area_light("Rim2", head + Vector((1.3, 1.2, 0.9)), head, size=0.6, size_y=1.2, watts=36,
                              color="#FFF1E0", spread_deg=70)
    if body:
        mid = Vector((head.x, head.y, head.z * 0.5))
        rig = CamRig(target=tuple(mid), dist=4.6, az=az, el=2, lens=62, fstop=8, drift=0.0)
    else:
        rig = CamRig(target=tuple(head), dist=(1.12 if h.h2 is not None else 0.92), az=az, el=3, lens=62, fstop=5.6, drift=0.0)
    rig.bake(1, len(exprs))
    bpy.context.scene.frame_set(1)
    bpy.context.view_layer.update()
    cam = Vector(rig.cam_ob.matrix_world.translation)
    for i, e in enumerate(exprs, start=1):               # eyes on the lens; thinking looks up and aside
        h.look(i, tuple(cam + (Vector((0.3, 0.0, 0.17)) if e in ("think", "thinking") else Vector((0, 0, 0)))), frames=1)
    core.set_render(preset)
    if h.h2 is not None:                                    # light skin and pale clothes washed into the backdrop
        bpy.context.scene.view_settings.exposure -= 0.2
    core.bloom(threshold=1.6, strength=0.3, size=0.45)
    core.log(f"{person['name']}: built in {time.time() - t0:.1f}s")
    for i, e in enumerate(exprs, start=1):
        bpy.context.scene.frame_set(i)
        core.render_still(out / f"{CAST.index(person) + 1:02d}_{person['name'].lower()}_{'body' if body else e}.png")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--look", default="none")
    ap.add_argument("--only", default="", help="people to render, 1-based, comma separated")
    ap.add_argument("--exprs", default=",".join(EXPRS))
    ap.add_argument("--preset", default="preview")
    ap.add_argument("--az", type=float, default=-22.0)      # (the looks are judged at -14: pass --az -14)
    ap.add_argument("--tag", default="", help="folder name instead of the look name")
    ap.add_argument("--body", action="store_true", help="one full-body picture a person instead of the portraits")
    ap.add_argument("--res", default="720x900", help="portrait size, e.g. 540x675 for a quick test")
    a = ap.parse_args()
    out = ROOT / "out" / "htf_people" / (a.tag or a.look)
    out.mkdir(parents=True, exist_ok=True)
    pick = [int(x) for x in a.only.split(",") if x] or list(range(1, len(CAST) + 1))
    t0 = time.time()
    res = tuple(int(x) for x in a.res.split("x"))
    for n in pick:
        one(CAST[n - 1], a.look, ((["smile"] if a.look.startswith("studio") else ["neutral"]) if a.body else a.exprs.split(",")), a.preset, out, a.az, a.body, res)
    print(f"DONE {len(pick)} people, look {a.look}, {time.time() - t0:.0f}s -> {out}")


if __name__ == "__main__":
    main()
