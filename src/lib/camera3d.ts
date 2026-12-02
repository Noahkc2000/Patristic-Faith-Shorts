/* One camera per shot (INTERIORS_AND_3D.md §1–§2). Two uses:
   1. Path A — read the camera path Blender exported (blender/build_scene.py → camera.json) and place 2D characters/props at
      3D floor points with exactly the same projection, so they stay locked to the floor while the camera moves.
   2. Path B — a quick 2.5D camera for simple rooms drawn directly in Remotion: build objects as 3D polygons, project them,
      sort far → near (painter's algorithm) and draw. Characters = sprites at a floor point, scale = focal / depth.
   World axes (both paths): x right, y forward (into the scene / east), z up. Metres. */

export type V3 = [number, number, number];
export type CamFrame = {matrix_world: number[][]; focal_px: number; shift_x: number; shift_y: number};
export type CamJson = {width: number; height: number; fps: number; frames: CamFrame[]};
export type Projected = {x: number; y: number; depth: number; scale: number; visible: boolean};

/** Rig units for a 1.70 m adult drawn by <Person scale={1}> (feet at y, top of head ≈ y − 780; measured on GestureSheet). */
export const RIG_HEIGHT = 780;
export const ADULT_M = 1.7;

export class Camera3D {
  // camera-to-world rotation (columns = camera x, y, z axes) and position; Blender cameras look down their −z
  constructor(public R: number[][], public pos: V3, public focal: number, public W = 1080, public H = 1920, public shiftX = 0, public shiftY = 0) {}

  /** From one frame of a Blender camera.json. */
  static fromBlender(cam: CamJson, frameIndex: number): Camera3D {
    const f = cam.frames[Math.max(0, Math.min(cam.frames.length - 1, frameIndex))];
    const M = f.matrix_world;
    const R = [[M[0][0], M[0][1], M[0][2]], [M[1][0], M[1][1], M[1][2]], [M[2][0], M[2][1], M[2][2]]];
    return new Camera3D(R, [M[0][3], M[1][3], M[2][3]], f.focal_px, cam.width, cam.height, f.shift_x, f.shift_y);
  }

  /** Path B: a camera at `pos` with yaw (left/right, degrees, 0 = looking +y) and pitch (up/down, degrees).
   *  focal_px from a lens in mm on a 36 mm-tall (vertical) sensor: focal = lens / 36 × H. */
  static look(pos: V3, yawDeg: number, pitchDeg: number, lensMm = 24, W = 1080, H = 1920, shiftY = 0): Camera3D {
    const y = (yawDeg * Math.PI) / 180, p = (pitchDeg * Math.PI) / 180;
    // camera forward (−z_cam) in world, right (x_cam), up (y_cam)
    const fwd: V3 = [Math.sin(y) * Math.cos(p), Math.cos(y) * Math.cos(p), Math.sin(p)];
    const right: V3 = [Math.cos(y), -Math.sin(y), 0];
    const up: V3 = [-Math.sin(y) * Math.sin(p), -Math.cos(y) * Math.sin(p), Math.cos(p)];
    const R = [[right[0], up[0], -fwd[0]], [right[1], up[1], -fwd[1]], [right[2], up[2], -fwd[2]]];
    return new Camera3D(R, pos, (lensMm / 36) * H, W, H, 0, shiftY);
  }

  /** World point → camera space (x right, y up, z = depth in front of the camera, positive). */
  toCam(P: V3): V3 {
    const d: V3 = [P[0] - this.pos[0], P[1] - this.pos[1], P[2] - this.pos[2]];
    const R = this.R;
    const cx = R[0][0] * d[0] + R[1][0] * d[1] + R[2][0] * d[2];
    const cy = R[0][1] * d[0] + R[1][1] * d[1] + R[2][1] * d[2];
    const cz = R[0][2] * d[0] + R[1][2] * d[1] + R[2][2] * d[2];
    return [cx, cy, -cz];
  }

  project(P: V3, near = 0.05): Projected {
    const [x, y, z] = this.toCam(P);
    if (z <= near) return {x: 0, y: 0, depth: z, scale: 0, visible: false};
    const big = Math.max(this.W, this.H); // Blender shift is in units of the larger image side
    return {x: this.W / 2 + (this.focal * x) / z - this.shiftX * big, y: this.H / 2 - (this.focal * y) / z + this.shiftY * big, depth: z, scale: this.focal / z, visible: true};
  }

  /** Where to put a <Person>: feet at the projected floor point, rig scale from distance (never resized by eye). */
  placePerson(floor: [number, number], heightM = ADULT_M): {x: number; y: number; scale: number; depth: number; visible: boolean} {
    const p = this.project([floor[0], floor[1], 0]);
    return {x: p.x, y: p.y, scale: (p.scale * heightM) / RIG_HEIGHT, depth: p.depth, visible: p.visible};
  }
}

/** Painter's algorithm for Path B: project faces, drop those behind the camera, sort far → near. */
export type Face3D = {pts: V3[]; fill: string; stroke?: string; key?: string};
export function projectFaces(cam: Camera3D, faces: Face3D[]) {
  const out: {d: string; fill: string; stroke?: string; depth: number; key: string}[] = [];
  faces.forEach((f, i) => {
    const ps = f.pts.map((p) => cam.project(p));
    if (ps.some((p) => !p.visible)) return;
    const depth = ps.reduce((a, p) => a + p.depth, 0) / ps.length;
    out.push({d: 'M ' + ps.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ') + ' Z', fill: f.fill, stroke: f.stroke, depth, key: f.key ?? String(i)});
  });
  return out.sort((a, b) => b.depth - a.depth);
}

/** Axis-aligned box as 6 faces (Path B building block). shade = [top, front(−y), side] tones from one key light. */
export function boxFaces(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, shade: [string, string, string, string?], key = 'b'): Face3D[] {
  const [top, front, side, back = side] = shade;
  return [
    {pts: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], fill: top, key: key + 't'},
    {pts: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], fill: front, key: key + 'f'},
    {pts: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], fill: back, key: key + 'k'},
    {pts: [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], fill: side, key: key + 'l'},
    {pts: [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], fill: side, key: key + 'r'},
  ];
}
