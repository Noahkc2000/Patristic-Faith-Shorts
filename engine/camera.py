"""Path B camera (INTERIORS_AND_3D.md §1): one camera per shot; world x right, y forward (into the scene), z up, metres.

    cam = Camera(pos=(0, -6, 1.6), yaw=0, pitch=0, lens_mm=24)
    sx, sy, depth = cam.project((x, y, z))          # None if behind the camera
    faces = cam.sort_faces([...])                   # painter's algorithm: far → near
    x, y, scale = cam.place_sprite((fx, fy), height_m=1.7, sprite_px=1000)

Also reads Blender camera.json (blender/build_scene.py) so engine layers line up with Blender renders: Camera.from_blender(json, i).
"""
import json
import math

import numpy as np


class Camera:
    def __init__(self, pos=(0, 0, 1.6), yaw=0.0, pitch=0.0, lens_mm=24.0, W=1080, H=1920, shift_y=0.0, R=None, focal_px=None, shift_x=0.0):
        self.pos = np.array(pos, float)
        self.W, self.H = W, H
        self.focal = focal_px if focal_px is not None else lens_mm / 36.0 * H   # 36 mm-tall (vertical) sensor, like Blender sets
        self.shift_x, self.shift_y = shift_x, shift_y
        if R is None:
            y, p = math.radians(yaw), math.radians(pitch)
            fwd = np.array([math.sin(y) * math.cos(p), math.cos(y) * math.cos(p), math.sin(p)])
            right = np.array([math.cos(y), -math.sin(y), 0.0])
            up = np.cross(right, fwd)
            R = np.stack([right, up, -fwd], axis=1)   # columns = camera x, y, z in world
        self.R = np.array(R, float)

    @classmethod
    def from_blender(cls, cam_json, i=0):
        d = json.load(open(cam_json)) if isinstance(cam_json, str) else cam_json
        f = d['frames'][max(0, min(len(d['frames']) - 1, i))]
        M = np.array(f['matrix_world'], float)
        return cls(pos=M[:3, 3], R=M[:3, :3], focal_px=f['focal_px'], W=d['width'], H=d['height'], shift_x=f['shift_x'], shift_y=f['shift_y'])

    def to_cam(self, P):
        c = self.R.T @ (np.asarray(P, float) - self.pos)
        return c[0], c[1], -c[2]   # x right, y up, depth forward

    def project(self, P, near=0.05):
        x, y, z = self.to_cam(P)
        if z <= near:
            return None
        big = max(self.W, self.H)
        return (self.W / 2 + self.focal * x / z - self.shift_x * big, self.H / 2 - self.focal * y / z + self.shift_y * big, z)

    def project_many(self, P):
        """Vectorised: P (N,3) → (sx, sy, depth) arrays (depth ≤ 0 means behind the camera)."""
        c = (np.asarray(P, float) - self.pos) @ self.R
        z = -c[:, 2]
        zz = np.where(z > 1e-4, z, 1e-4)
        big = max(self.W, self.H)
        return self.W / 2 + self.focal * c[:, 0] / zz - self.shift_x * big, self.H / 2 - self.focal * c[:, 1] / zz + self.shift_y * big, z

    def horizon_y(self):
        """Screen y of the horizon for a level camera (= eye height line)."""
        p = self.project(self.pos + np.array([0, 1e4, 0]) @ np.eye(3) if False else self.pos + self.R[:, 2] * -1e4)
        return p[1] if p else self.H / 2

    def sort_faces(self, faces):
        """faces = [(points3d, payload)] → [(screen_pts, depth, payload)] far → near, dropping faces behind the camera."""
        out = []
        for pts, payload in faces:
            pr = [self.project(p) for p in pts]
            if any(q is None for q in pr):
                continue
            out.append(([(q[0], q[1]) for q in pr], sum(q[2] for q in pr) / len(pr), payload))
        return sorted(out, key=lambda t: -t[1])

    def place_sprite(self, floor_xy, height_m=1.7, sprite_px=1000):
        """Feet at the projected floor point; scale so a sprite `sprite_px` tall is height_m tall at that distance."""
        p = self.project((floor_xy[0], floor_xy[1], 0.0))
        if p is None:
            return None
        return p[0], p[1], self.focal * height_m / p[2] / sprite_px

    def moved(self, pos=None, yaw=None, pitch=None):
        """Camera moves are done by moving the camera (parallax comes out right automatically)."""
        c = Camera(pos=self.pos if pos is None else pos, W=self.W, H=self.H, focal_px=self.focal, shift_y=self.shift_y,
                   yaw=0 if yaw is None else yaw, pitch=0 if pitch is None else pitch)
        if yaw is None and pitch is None:
            c.R = self.R.copy()
        return c


def ease_in_out(u):
    """easeInOutCubic (camera moves are never linear)."""
    u = min(1.0, max(0.0, u))
    return 4 * u ** 3 if u < 0.5 else 1 - (-2 * u + 2) ** 3 / 2
