"""Render a shot script to a PNG sequence — the one command every video uses.

A SHOT SCRIPT is a small Python file with a `build(ctx)` function that makes the scene (stage, props, people,
camera, animation) and returns nothing. render.py handles everything else: fresh scene, presets, frame range,
splitting the frames across machines, skipping frames that already exist, and a manifest the Remotion side reads.

    python3 blender_engine/render.py projects/myvideo/shots/s01_hook.py                     # draft, all frames
    python3 blender_engine/render.py projects/myvideo/shots/s01_hook.py --preset final      # owner PC (GPU)
    python3 blender_engine/render.py SHOT.py --frames 1-30 --still 24                       # one still to check
    python3 blender_engine/render.py SHOT.py --preset final --split 3 --part 2              # frames 2,5,8,… (farm)
    blender -b -P blender_engine/render.py -- SHOT.py --preset final                        # from the Blender app

Output: projects/<video>/renders/<shot>/<preset>/f_0001.png … + shot.json (fps, size, frames, preset, tracks).
Presets (core.PRESETS): quick (full size, fast denoise, 2026-12-31) · draft (50 %, 16 spp) · preview (48 spp) · final (128 spp, adaptive 0.02) · still (256 spp).

Shot script contract (ctx is a SimpleNamespace):
    ctx.frames  total frame count you asked for (set it with SHOT = dict(frames=…, fps=…) at the top of the file)
    ctx.args    the extra CLI arguments after the script (free to use)
    ctx.out     the shot's render folder; put HUD trackers there: cutaway.track_points(..., ctx.out / "track.json")
    build(ctx) may return a dict of extra manifest fields (e.g. {"hud": "track.json"}).
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import sys
import time
from pathlib import Path
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import bpy  # noqa: E402

from blender_engine import core  # noqa: E402


def load_shot(path: Path):
    spec = importlib.util.spec_from_file_location(f"shot_{path.stem}", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    if not hasattr(mod, "build"):
        raise SystemExit(f"{path} has no build(ctx) function")
    return mod


def parse_range(s: str, total: int):
    if not s:
        return 1, total
    a, _, b = s.partition("-")
    return int(a), int(b or a)


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("shot")
    ap.add_argument("--preset", default="draft")
    ap.add_argument("--frames", default="", help="A-B (1-based, inclusive)")
    ap.add_argument("--still", type=int, default=0, help="render ONE frame to <out>/still_<n>.png and stop")
    ap.add_argument("--split", type=int, default=1, help="number of machines/processes sharing the frames")
    ap.add_argument("--part", type=int, default=1, help="which share this process renders (1..split)")
    ap.add_argument("--force", action="store_true", help="re-render frames that already exist")
    ap.add_argument("--out", default="", help="override the output folder")
    ap.add_argument("--blend", action="store_true", help="also save the built scene as shot.blend")
    a, extra = ap.parse_known_args(argv)

    shot_path = Path(a.shot).resolve()
    mod = load_shot(shot_path)
    cfg = dict(frames=90, fps=core.FPS, res=(core.W, core.H))
    cfg.update(getattr(mod, "SHOT", {}))
    video_dir = shot_path.parent.parent if shot_path.parent.name == "shots" else shot_path.parent
    out = Path(a.out) if a.out else video_dir / "renders" / shot_path.stem / a.preset
    out.mkdir(parents=True, exist_ok=True)

    core.reset_scene(fps=cfg["fps"], res=tuple(cfg["res"]), frames=cfg["frames"])
    ctx = SimpleNamespace(frames=cfg["frames"], fps=cfg["fps"], args=extra, out=out, preset=a.preset)
    t0 = time.time()
    meta = mod.build(ctx) or {}
    core.set_render(a.preset, transparent=cfg.get("transparent", False), motion_blur=cfg.get("motion_blur", False))
    if cfg.get("bloom", True):
        # house default: threshold 1.6 / strength 0.3 / size 0.45 — at 1.0 the BRIGHT cyc itself blooms and the whole
        # frame goes milky (seen on the first capsule animation, 2026-12-14). Dark stages may go down to 1.4.
        core.bloom(**{"threshold": 1.6, "strength": 0.3, "size": 0.45, **cfg.get("bloom_args", {})})
    core.log(f"built in {time.time() - t0:.1f}s")
    if a.blend:
        core.save_blend(out / "shot.blend")

    sc = bpy.context.scene
    if a.still:
        sc.frame_set(a.still)
        core.render_still(out / f"still_{a.still:04d}.png")
        return

    f0, f1 = parse_range(a.frames, cfg["frames"])
    todo = [f for f in range(f0, f1 + 1) if (f - f0) % a.split == a.part - 1]
    if not a.force:
        todo = [f for f in todo if not (out / f"f_{f:04d}.png").exists()]
    core.log(f"{len(todo)} frames to render → {out}")
    t1 = time.time()
    for i, f in enumerate(todo):
        sc.frame_set(f)
        sc.render.filepath = str(out / f"f_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        el = time.time() - t1
        core.log(f"frame {f} ({i + 1}/{len(todo)}) — {el / (i + 1):.1f}s/frame, ~{el / (i + 1) * (len(todo) - i - 1) / 60:.1f} min left")

    manifest = dict(shot=shot_path.stem, preset=a.preset, fps=cfg["fps"], width=int(cfg["res"][0]),
                    height=int(cfg["res"][1]), frames=cfg["frames"], pattern="f_%04d.png", **meta)
    (out / "shot.json").write_text(json.dumps(manifest, indent=2))
    core.log(f"done: {out}")


if __name__ == "__main__":
    main(core.args_after_dashes() if "--" in sys.argv else sys.argv[1:])
