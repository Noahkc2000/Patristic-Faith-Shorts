/* PARTS of shot S03 of "eucharist" (EuchHillB.tsx): the hillside itself, the thousands on it, how the near people sit, the boy's basket.
     hillY, HillLand      the ground as one real 3D surface (metres; the camera looks toward -z, the lake lies at the right, far below)
     hillCam              a camera that puts one point of the hill at one place of the picture
     CROWD, spriteHtml    the far people: groups of thirty to seventy, with paths of grass between them; each one a small seated shape
     HillSeat             a drawn person (LampRig) sitting on the grass: cross-legged, knees up, leaning on a hand, from the side, from behind
     Basket               a shallow woven basket with FIVE barley loaves and two small dried fish (John 6:9)
   Only EuchHillB.tsx uses this file. 400 rig units = 1 m. No Math.random: every choice comes from h1(). */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {PaintedMat} from '../engine/PaintedLight';
import {projectPoint, type Cam3, type V3} from '../engine/camera/Lens';
import {FIT, INK, h1} from './EuchWorldC';

export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const sstep = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const hex = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
export const mixCol = (a: string, b: string, k: number) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * cl(k)).toString(16).padStart(2, '0')).join(''); };

/* ================================================================================================ the ground */
export const LAKE_Y = -13;
/** the height of the hillside at (x, z), metres: level grass where the boy stands, rising ahead and to the left, falling to the lake at the right */
export const hillY = (x: number, z: number) => {
  const s = Math.max(0, -z - 8), left = sstep((20 - x) / 30);
  const rise = 13 * (1 - Math.exp((-0.16 * s) / 13)) * left;
  const fall = 17 * sstep((-z - 88 + Math.max(0, x) * 0.5) / 85) * (1 - left * 0.96);
  const roll = 0.35 * Math.sin(x * 0.11 + 1.3) * Math.sin(z * 0.09 + 0.4) * sstep(s / 14) + 0.9 * Math.sin(x * 0.045 + z * 0.03) * sstep((s - 40) / 60);
  return rise - fall + roll;
};
/** the hillside: one mesh, fine near the boy and coarse far away, greens that change over the ground */
export const HillLand: React.FC = () => {
  const geo = useMemo(() => {
    const nx = 150, nz = 190, g = new THREE.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3);
    const A = new THREE.Color('#7FA046'), B = new THREE.Color('#5E8A3A'), C = new THREE.Color('#A3AE58'), D = new THREE.Color('#8E9A52'), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) * 2, v = 0.5 - p.getY(i), x = Math.sign(u) * Math.pow(Math.abs(u), 1.7) * 170, z = 34 - Math.pow(v, 1.75) * 330;
      p.setXYZ(i, x, hillY(x, z), z);
      const a = 0.5 + 0.5 * Math.sin(x * 0.23 + Math.sin(z * 0.17) * 2.1), b = 0.5 + 0.5 * Math.sin(z * 0.31 + Math.cos(x * 0.13) * 2.6), aisle = Math.exp(-((x / 1.15) ** 2)) * sstep((z + 5) / 4);
      c.copy(A).lerp(B, a * 0.6).lerp(C, b * 0.34).lerp(D, aisle * 0.55);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return <mesh geometry={geo}><PaintedMat color="#FFFFFF" premuted vertexColors tex="grass" texAmt={1.3} groundAO={0} side={THREE.DoubleSide} /></mesh>;
};
/** the lake, a flat sheet far below: lighter toward the far shore */
export const HillLake: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, 1, 24), p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3), a = new THREE.Color('#2F7FA8'), b = new THREE.Color('#A9D0DA'), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const v = 0.5 - p.getY(i), z = -90 - Math.pow(v, 2.4) * 3200; p.setXYZ(i, p.getX(i) * 5200, LAKE_Y, z); c.copy(a).lerp(b, Math.pow(v, 0.6)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  return <mesh geometry={geo}><meshBasicMaterial vertexColors fog={false} toneMapped={false} side={THREE.DoubleSide} /></mesh>;
};

/** a camera of focal length `f` px, `D` metres from `look`, at `yaw` / `elev` degrees round it, that puts `look` at the screen point (xPx, yPx) */
export const hillCam = (look: V3, f: number, D: number, yaw: number, elev: number, xPx: number, yPx: number): Cam3 => {
  const r = Math.PI / 180, ce = Math.cos(elev * r), pos: V3 = [look[0] + D * Math.sin(yaw * r) * ce, look[1] + D * Math.sin(elev * r), look[2] + D * Math.cos(yaw * r) * ce];
  const ya = Math.atan2(look[0] - pos[0], pos[2] - look[2]) - Math.atan((xPx - 540) / f), pi = -elev * r - Math.atan((960 - yPx) / f);
  return {pos, target: [pos[0] + 10 * Math.sin(ya) * Math.cos(pi), pos[1] + 10 * Math.sin(pi), pos[2] - 10 * Math.cos(ya) * Math.cos(pi)], fov: (Math.atan(960 / f) * 360) / Math.PI};
};
/** a spot of the ground on the screen: its place, how many pixels a metre is there, how far it is */
export const spot = (cam: Cam3, f: number, x: number, z: number) => { const q = projectPoint(cam, [x, hillY(x, z), z]); return {x: q.x, y: q.y, k: f / Math.max(0.05, q.depth), d: q.depth}; };

/* ================================================================================================ the thousands
   A far person is a small seated shape: a robe, a lap, a head with hair, a head-cloth or a mantle. Drawn in centimetres. */
const ROBES = ['#93644A', '#D8CCAE', '#77804E', '#9C8E72', '#5E6E86', '#8A5E3C', '#C4B28A', '#8E4434', '#6C6A4A', '#B89A66', '#7A7458', '#4E5E78', '#A8553C', '#E0D6BE', '#6E4A3A'];
const CLOTHS = ['#E2D8C0', '#C9B48A', '#8A6A4A', '#5A6A84', '#A25A44', '#D8CDB6', '#6E6250', '#B8A27A'];
const SKINS = ['#C98F62', '#B87F54', '#D2A074', '#BD8459', '#A9734A'];
const HAIRS = ['#241A14', '#33241A', '#3E2C1E', '#2A2220', '#8E877C'];
export type Far = {x: number; z: number; s: number; robe: string; skin: string; hair: string; cloth: string; kind: 'man' | 'cloth' | 'woman' | 'child'; back: boolean; face: number; beard: boolean; pass: number; ph: number};
export const farPerson = (x: number, z: number, n: number): Far => {
  const u = h1(n + 3.1), kind = u < 0.36 ? 'man' : u < 0.56 ? 'cloth' : u < 0.86 ? 'woman' : 'child', old = h1(n + 9.7) > 0.84;
  return {x, z, s: kind === 'child' ? 0.66 + 0.14 * h1(n + 5.5) : 0.94 + 0.14 * h1(n + 5.5), robe: ROBES[Math.floor(h1(n + 11.3) * ROBES.length)], skin: SKINS[Math.floor(h1(n + 13.9) * SKINS.length)], hair: HAIRS[old ? 4 : Math.floor(h1(n + 17.7) * 4)],
    cloth: CLOTHS[Math.floor(h1(n + 19.1) * CLOTHS.length)], kind, back: h1(n + 23.3) < 0.3, face: h1(n + 29.9) * 2 - 1, beard: (kind === 'man' || kind === 'cloth') && h1(n + 31.7) > 0.18, pass: h1(n + 37.3) < 0.24 ? 1 : 0, ph: h1(n + 41.9) * 6.28};
};
/** the rows of groups up the hill: how far, how deep, how wide each group is, the grass between two groups, where the first one starts */
const ROWS: {z: number; dz: number; w: number; gap: number; n: number; x0: number}[] = [
  {z: -10.6, dz: 4.4, w: 5.6, gap: 1.9, n: 4, x0: -11.6}, {z: -20, dz: 5, w: 6, gap: 2.2, n: 4, x0: -15.4}, {z: -31.5, dz: 5.6, w: 6.4, gap: 2.6, n: 5, x0: -19}, {z: -45.5, dz: 6.4, w: 7, gap: 3, n: 5, x0: -24.4},
  {z: -62.5, dz: 7, w: 7.4, gap: 3.4, n: 6, x0: -31}, {z: -83, dz: 7.6, w: 7.8, gap: 3.8, n: 6, x0: -38},
];
export const BLOCKS: {x: number; z: number; w: number; dz: number}[] = ROWS.flatMap((r, i) => Array.from({length: r.n}, (_, j) => ({x: r.x0 + r.w / 2 + j * (r.w + r.gap) + (h1(i * 7 + j + 0.3) - 0.5) * 0.8, z: r.z + (h1(i * 11 + j + 0.7) - 0.5) * 2.2, w: r.w * (0.9 + 0.2 * h1(i * 5 + j)), dz: r.dz})));
const seatsOf = (b: {x: number; z: number; w: number; dz: number}, n0: number): Far[] => {
  const nx = Math.round(b.w / 0.92), nz = Math.round(b.dz / 1.12), out: Far[] = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const n = n0 + j * 31 + i, u = (i + 0.5) / nx * 2 - 1, v = (j + 0.5) / nz * 2 - 1;
    if (Math.abs(u) ** 3 + Math.abs(v) ** 3 > 1.5 || h1(n + 2.2) < 0.05) continue;       // rounded corners, a few gaps
    out.push(farPerson(b.x + u * b.w / 2 + (h1(n + 0.4) - 0.5) * 0.42 + (j % 2 ? 0.2 : -0.2), b.z + v * b.dz / 2 + (h1(n + 0.9) - 0.5) * 0.5, n));
  }
  return out;
};
/** the two half groups on either side of the path the camera comes down (the drawn people sit at their inner edge) */
const SIDES: Far[] = [-1, 1].flatMap((sd) => Array.from({length: 9}, (_, j) => Array.from({length: 5}, (_, i) => { const n = 9000 + (sd > 0 ? 500 : 0) + j * 17 + i; return farPerson(sd * (3.75 + i * 0.95 + (h1(n + 0.4) - 0.5) * 0.4), 11.2 - j * 1.55 + (h1(n + 0.9) - 0.5) * 0.5, n); })).flat());
export const CROWD: Far[] = [...BLOCKS.flatMap((b, i) => seatsOf(b, 100 + i * 400)), ...SIDES];

const HAZE = '#D3CE9E';
const f1 = (n: number) => n.toFixed(1);
/** one far person as SVG text at (x, y), `k` px a metre, `d` metres away */
export const spriteHtml = (p: Far, x: number, y: number, k: number, d: number, t: number): string => {
  const hz = cl((d - 24) / 300, 0, 0.42), c = (col: string) => mixCol(col, HAZE, hz), s = (k / 100) * p.s, nod = Math.sin(t * 1.1 + p.ph) * 2.2 + Math.sin(t * 0.47 + p.ph * 2) * 1.6, hx = p.face * 3 + nod * 0.7;
  const robe = c(p.robe), skin = c(p.skin), ink = c(INK), iw = Math.max(2.1, 0.7 / s);
  let o = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s.toFixed(4)})">`;
  o += `<ellipse cx="-32" cy="1" rx="76" ry="${k > 60 ? 11 : 9}" fill="#1E2A10" opacity="0.34"/>`;
  const lw = `stroke="${ink}" stroke-width="${iw.toFixed(2)}" stroke-linejoin="round"`;
  // the mantle of a woman falls behind the shoulders
  if (p.kind === 'woman') o += `<path d="M ${f1(hx - 27)} -88 Q ${f1(hx - 30)} -124 ${f1(hx)} -124 Q ${f1(hx + 30)} -124 ${f1(hx + 27)} -88 L 31 -50 L -31 -50 Z" fill="${c(p.cloth)}" ${lw}/>`;
  o += `<path d="M -44 0 Q -51 -20 -33 -27 Q -38 -58 -25 -66 Q 0 -74 25 -66 Q 38 -58 33 -27 Q 51 -20 44 0 Q 0 9 -44 0 Z" fill="${robe}" ${lw}/>`;
  if (k > 20) o += `<path d="M -44 0 Q -51 -20 -33 -27 Q -38 -58 -25 -66 L -12 -69 Q -18 -40 -12 4 Q -30 4 -44 0 Z" fill="#120C08" opacity="0.2"/>`;
  if (k > 42) {
    // the lap: two knees, a fold between them; the sleeves come down to it
    o += p.back ? `<path d="M -28 -24 Q 0 -16 28 -24" fill="none" stroke="${ink}" stroke-width="${(iw * 0.7).toFixed(2)}" opacity="0.55"/>`
      : `<path d="M -40 -14 Q -14 -24 4 -4 M 40 -14 Q 14 -24 -4 -4" fill="none" stroke="${ink}" stroke-width="${(iw * 0.75).toFixed(2)}" stroke-linecap="round" opacity="0.7"/>`;
    if (!p.back && !p.pass) o += `<path d="M -30 -58 Q -38 -36 -16 -24 M 30 -58 Q 38 -36 16 -24" fill="none" stroke="${ink}" stroke-width="${(iw * 0.8).toFixed(2)}" stroke-linecap="round" opacity="0.75"/><ellipse cx="-12" cy="-22" rx="6" ry="4.6" fill="${skin}" stroke="${ink}" stroke-width="${(iw * 0.6).toFixed(2)}"/><ellipse cx="12" cy="-22" rx="6" ry="4.6" fill="${skin}" stroke="${ink}" stroke-width="${(iw * 0.6).toFixed(2)}"/>`;
  }
  if (p.pass && k > 16) {
    // a piece of bread goes out to the neighbour and the arm comes back
    const g = 0.5 - 0.5 * Math.cos(cl(((t * 0.55 + p.ph) % 1.6) / 1.2) * 6.283), dir = p.face >= 0 ? 1 : -1, ex = dir * (30 + 24 * g), ey = -30 - 16 * g;
    o += `<path d="M ${dir * 25} -58 Q ${f1(dir * (36 + 4 * g))} -40 ${f1(ex)} ${f1(ey)}" fill="none" stroke="${ink}" stroke-width="${(11 + iw * 2).toFixed(1)}" stroke-linecap="round"/><path d="M ${dir * 25} -58 Q ${f1(dir * (36 + 4 * g))} -40 ${f1(ex)} ${f1(ey)}" fill="none" stroke="${robe}" stroke-width="11" stroke-linecap="round"/>`
      + `<ellipse cx="${f1(ex + dir * 5)}" cy="${f1(ey)}" rx="5.4" ry="5" fill="${skin}"/><ellipse cx="${f1(ex + dir * 14)}" cy="${f1(ey - 2)}" rx="9.5" ry="5.4" fill="${c('#A5743F')}" ${lw}/>`;
  }
  // the head
  if (p.back) {
    const hc = p.kind === 'woman' || p.kind === 'cloth' ? c(p.cloth) : c(p.hair);
    o += `<ellipse cx="${f1(hx)}" cy="-93" rx="24.5" ry="28.5" fill="${hc}" ${lw}/>` + (p.kind === 'cloth' ? `<path d="M ${f1(hx - 24)} -88 L ${f1(hx - 27)} -58 Q ${f1(hx)} -50 ${f1(hx + 27)} -58 L ${f1(hx + 24)} -88 Z" fill="${hc}" ${lw}/><path d="M ${f1(hx - 24)} -102 Q ${f1(hx)} -110 ${f1(hx + 24)} -102" fill="none" stroke="${c('#6A4028')}" stroke-width="6"/>` : '');
  } else {
    if (p.kind === 'cloth') o += `<path d="M ${f1(hx - 26)} -98 Q ${f1(hx - 24)} -125 ${f1(hx)} -125 Q ${f1(hx + 24)} -125 ${f1(hx + 26)} -98 L ${f1(hx + 29)} -60 L ${f1(hx - 29)} -60 Z" fill="${c(p.cloth)}" ${lw}/>`;
    o += `<ellipse cx="${f1(hx)}" cy="-91" rx="${p.kind === 'woman' || p.kind === 'cloth' ? 20 : 23}" ry="${p.kind === 'child' ? 26 : 27}" fill="${skin}" ${lw}/>`;
    if (p.beard) o += `<path d="M ${f1(hx - 21)} -86 Q ${f1(hx - 14)} -74 ${f1(hx)} -78 Q ${f1(hx + 14)} -74 ${f1(hx + 21)} -86 Q ${f1(hx + 20)} -62 ${f1(hx)} -56 Q ${f1(hx - 20)} -62 ${f1(hx - 21)} -86 Z" fill="${c(p.hair)}"/>` + (k > 34 ? `<path d="M ${f1(hx + p.face * 4 - 5)} -72 q 5 2.6 10 0" fill="none" stroke="${skin}" stroke-width="3" stroke-linecap="round"/>` : '');
    if (p.kind === 'man' || p.kind === 'child') o += `<path d="M ${f1(hx - 24)} -92 Q ${f1(hx - 28)} -122 ${f1(hx)} -121 Q ${f1(hx + 28)} -122 ${f1(hx + 24)} -92 Q ${f1(hx + 18)} -106 ${f1(hx)} -106 Q ${f1(hx - 18)} -106 ${f1(hx - 24)} -92 Z" fill="${c(p.hair)}" ${lw}/>`;
    else if (p.kind === 'woman') o += `<path d="M ${f1(hx - 21)} -90 Q ${f1(hx - 24)} -118 ${f1(hx)} -118 Q ${f1(hx + 24)} -118 ${f1(hx + 21)} -90 Q ${f1(hx + 14)} -108 ${f1(hx)} -108 Q ${f1(hx - 14)} -108 ${f1(hx - 21)} -90 Z" fill="${c(p.cloth)}"/>`;
    else o += `<path d="M ${f1(hx - 24)} -103 Q ${f1(hx)} -112 ${f1(hx + 24)} -103" fill="none" stroke="${c('#6A4028')}" stroke-width="7"/>`;
    if (k > 34) {
      const ex = hx + p.face * 5, shut = Math.sin(t * 1.7 + p.ph * 3) > 0.985;
      o += shut ? `<path d="M ${f1(ex - 11)} -91 h 6 M ${f1(ex + 5)} -91 h 6" stroke="${ink}" stroke-width="2"/>` : `<ellipse cx="${f1(ex - 8)}" cy="-91" rx="2.9" ry="4" fill="${ink}"/><ellipse cx="${f1(ex + 8)}" cy="-91" rx="2.9" ry="4" fill="${ink}"/>`;
      if (k > 70) o += `<path d="M ${f1(ex - 13)} -99 l 9 -1.4 M ${f1(ex + 4)} -100.4 l 9 1.4" stroke="${c(p.hair)}" stroke-width="3" stroke-linecap="round"/>` + (p.beard ? '' : `<path d="M ${f1(ex - 4)} -76 q 4 2.4 8 0" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`);
    }
  }
  return o + '</g>';
};

/* ================================================================================================ grass, flowers, trees */
export type Tuft = {x: number; z: number; s: number; f: number; ph: number};
export const TUFTS: Tuft[] = Array.from({length: 1030}, (_, i) => {
  const near = i < 330, low = i >= 900, r = near ? 0.4 + 3.4 * Math.sqrt(h1(i + 0.17)) * (0.55 + 0.45 * h1(i + 2.9)) : Math.pow(h1(i + 0.17), 1.5) * 26, a = h1(i + 3.3) * 6.283, side = h1(i + 7.3) * 2 - 1;
  if (low) return {x: side * 1.7, z: 0.8 + h1(i + 3.3) * 2.6, s: 0.32 + 0.2 * h1(i + 5.1), f: h1(i + 11.9), ph: h1(i + 13.1) * 6.28};
  return {x: near ? Math.cos(a) * r * 1.1 : side * (3 + r * 0.42), z: near ? Math.sin(a) * r - 0.6 : 12 - r * 1.5, s: (near ? 0.5 : 0.7) + 0.55 * h1(i + 5.1), f: h1(i + 11.9), ph: h1(i + 13.1) * 6.28};
}).filter((q) => !(Math.abs(q.x) < 0.42 && Math.abs(q.z) < 0.34) && !(q.s > 0.52 && Math.abs(q.x) < 0.75 && q.z > 0));
/** a tuft of spring grass, some with a flower (red anemone, yellow daisy, white chamomile: what is out at Passover) */
export const tuftHtml = (q: Tuft, x: number, y: number, k: number, d: number, t: number): string => {
  const s = (k / 100) * q.s, w = Math.sin(t * 1.9 + q.x * 0.9 + q.ph * 0.25) * 2.2 + Math.sin(t * 3.3 + q.ph) * 0.8, hz = cl((d - 24) / 300, 0, 0.4);
  const g = mixCol(q.f > 0.5 ? '#5C8234' : '#6E9540', HAZE, hz), dk = mixCol('#3F6226', HAZE, hz);
  let o = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s.toFixed(4)})"><path d="M -7 1 Q ${f1(-9 + w * 0.4)} -8 ${f1(-13 + w)} -13 Q ${f1(-6 + w * 0.4)} -8 -4 0 Z M 3 1 Q ${f1(8 + w * 0.4)} -9 ${f1(12 + w)} -12 Q ${f1(9 + w * 0.3)} -5 7 1 Z" fill="${dk}"/><path d="M -4 1 Q ${f1(-4 + w * 0.5)} -12 ${f1(-5 + w * 1.2)} -19 Q ${f1(-1 + w * 0.4)} -10 0 1 Z M 0 1 Q ${f1(3 + w * 0.5)} -10 ${f1(5 + w * 1.1)} -16 Q ${f1(5 + w * 0.3)} -7 4 1 Z" fill="${g}"/>`;
  if (q.f > 0.84) {
    const col = q.f > 0.94 ? '#C8372B' : q.f > 0.89 ? '#F0C531' : '#FBF6E6', hx = 1 + w * 1.4;
    o += `<path d="M 0 0 Q ${f1(w * 0.5)} -11 ${f1(hx)} -19" fill="none" stroke="${dk}" stroke-width="1"/>` + [0, 1, 2, 3, 4].map((i) => `<ellipse cx="${f1(hx + 2 * Math.cos(i * 1.2566 + q.ph))}" cy="${f1(-20 + 1.6 * Math.sin(i * 1.2566 + q.ph))}" rx="1.5" ry="1.3" fill="${col}"/>`).join('') + `<circle cx="${f1(hx)}" cy="-20" r="1" fill="${q.f > 0.94 ? '#241A14' : '#C98A1E'}"/>`;
  }
  return o + '</g>';
};
export const TREES: {x: number; z: number; s: number; n: number}[] = [{x: -21, z: -72, s: 1, n: 1}, {x: -31, z: -98, s: 1.2, n: 2}, {x: -25.5, z: -101, s: 0.9, n: 3}, {x: -13, z: -103, s: 1.1, n: 4}, {x: -44, z: -96, s: 1.2, n: 5}, {x: 5, z: -101, s: 1, n: 6}, {x: 12, z: -72, s: 0.9, n: 7}, {x: -2, z: -99, s: 0.75, n: 8}, {x: 21, z: -64, s: 0.95, n: 9}, {x: -17, z: -41, s: 0.8, n: 10}];
/** a kermes oak or olive on the slope, about 5 m: a trunk and one broken crown lit from the right */
export const treeHtml = (q: {s: number; n: number}, x: number, y: number, k: number, d: number, t: number): string => {
  const s = (k / 100) * q.s, hz = cl((d - 24) / 260, 0, 0.45), c = (a: string) => mixCol(a, HAZE, hz), w = Math.sin(t * 0.9 + q.n) * 4;
  const blobs = Array.from({length: 7}, (_, i) => { const a = (i / 7) * 6.283 + h1(q.n * 9 + i), rr = i === 6 ? 0 : 118 + 44 * h1(q.n * 5 + i); return [Math.cos(a) * rr * 1.15 + w, -330 + Math.sin(a) * rr * 0.62, 88 + 36 * h1(q.n * 3 + i)]; });
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s.toFixed(4)})"><ellipse cx="-70" cy="4" rx="230" ry="30" fill="#1E2A10" opacity="0.3"/><path d="M -20 4 Q -14 -110 -46 -230 L -22 -236 Q 0 -160 8 -236 L 34 -230 Q 14 -110 24 4 Z" fill="${c('#6A5138')}" stroke="${c(INK)}" stroke-width="6"/>`
    + blobs.map(([bx, by, r]) => `<circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(r + 5)}" fill="${c(INK)}"/>`).join('') + blobs.map(([bx, by, r]) => `<circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(r)}" fill="${c('#4C6A38')}"/>`).join('')
    + blobs.map(([bx, by, r]) => `<circle cx="${f1(bx + r * 0.26)}" cy="${f1(by - r * 0.28)}" r="${f1(r * 0.62)}" fill="${c('#6F8C46')}"/>`).join('') + '</g>';
};

/* ================================================================================================ sitting on the grass
   The rig stands. Here it is moved down until the hips are a hand above the ground, cut there, and the folded legs are drawn
   under the robe. The arms are a layer of their own, over the legs, so that hands can lie on a knee or on the grass.
   `kid` = how big this body is against a grown one (1 = grown). */
export type SeatPose = 'cross' | 'knees' | 'lean' | 'side' | 'back';
/** The arms again, over the lap or the basket, but only from below the armpit down (a soft join). The person under them is drawn whole,
 *  so the shoulder is the rig's own: the light filter paints the fading ink of a separate arms layer pale there (seen 2026-12-30). */
export const ArmsOver: React.FC<{id: string; x: number; y: number; u: number; /** a hanging headcloth: join below its hem, so it hangs whole in front of the shoulder */ veil?: boolean; children: React.ReactNode}> = ({id, x, y, u, veil, children}) => (
  <g>
    <defs>
      <linearGradient id={`${id}ag`} x1="0" y1={y - (veil ? 286 : 362) * u} x2="0" y2={y - (veil ? 270 : 334) * u} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0} /><stop offset="1" stopColor="#FFFFFF" /></linearGradient>
      <mask id={`${id}am`} maskUnits="userSpaceOnUse" x={x - 420 * u} y={y - 420 * u} width={840 * u} height={520 * u}><rect x={x - 420 * u} y={y - 420 * u} width={840 * u} height={520 * u} fill={`url(#${id}ag)`} /></mask>
    </defs>
    <g mask={`url(#${id}am)`}>{children}</g>
  </g>
);
export const HillSeat: React.FC<{id: string; x: number; y: number; scale: number; robe: string; shade: string; feet?: string; pose: SeatPose; dir?: 1 | -1; kid?: number; drop?: number; veil?: boolean; rig: (x: number, y: number, scale: number, layer?: 'body' | 'arms') => React.ReactNode}> =
({id, x, y, scale, robe, shade, feet = '#6A4A2E', pose, dir = 1, kid = 1, drop = 212, veil, rig}) => {
  const u = scale * FIT * kid, sw = 4.2 / kid ** 0.5, dy = drop * scale, st = {stroke: INK, strokeWidth: sw, strokeLinejoin: 'round' as const};
  const clip = <clipPath id={`${id}h`}><rect x={x - 900 * scale} y={y - 2600 * scale} width={1800 * scale} height={2600 * scale - 38 * u} /></clipPath>;
  const G: React.FC<{children: React.ReactNode; flip?: boolean}> = ({children, flip}) => <g transform={`translate(${x} ${y}) scale(${flip ? u * dir : u} ${u})`}>{children}</g>;
  const sh = <ellipse cx={x - 40 * u} cy={y + 2 * u} rx={222 * u} ry={34 * u} fill="#1E2A10" opacity={0.36} />;
  const line = (d: string) => <path d={d} fill="none" stroke={shade} strokeWidth={5} strokeLinecap="round" />;
  if (pose === 'back') return <g>{sh}{clip}<g clipPath={`url(#${id}h)`}>{rig(x, y + dy, scale)}</g><G flip><path d="M -150 3 Q -172 -60 -104 -86 L 110 -86 Q 196 -66 184 3 Q 20 16 -150 3 Z" fill={robe} {...st} />{line('M -64 -44 Q 0 -32 70 -46')}</G></g>;
  if (pose === 'side') return <g>{sh}{clip}
    <G flip><path d="M -98 2 Q -116 -58 -46 -82 L 70 -84 Q 196 -80 222 -40 Q 232 2 204 2 Z" fill={robe} {...st} /></G>
    <g clipPath={`url(#${id}h)`}>{rig(x, y + dy, scale)}</g>
    <G flip><path d="M 176 -8 Q 236 -20 246 -4 Q 250 8 236 9 L 180 9 Z" fill={feet} {...st} /><path d="M -100 3 Q -112 -34 -70 -46 Q 60 -36 150 -62 Q 214 -62 224 -34 Q 232 5 204 5 Q 60 12 -100 3 Z" fill={robe} {...st} />{line('M 40 -22 Q 120 -30 180 -44')}</G></g>;
  if (pose === 'knees') return <g>{sh}{clip}
    <G><path d="M -128 3 Q -150 -60 -96 -88 L 96 -88 Q 150 -60 128 3 Z" fill={robe} {...st} /></G>
    <g clipPath={`url(#${id}h)`}>{rig(x, y + dy, scale)}</g>
    <G>
      {/* two shoes on the grass, then the two shins under the robe, the knees at the top */}
      {[-1, 1].map((k) => <path key={k} d={`M ${k * 34} 16 Q ${k * 30} -10 ${k * 58} -12 Q ${k * 92} -10 ${k * 90} 12 Q ${k * 64} 22 ${k * 34} 16 Z`} fill={feet} {...st} />)}
      <path d="M -122 6 Q -134 -66 -104 -104 Q -72 -126 -42 -104 Q -18 -82 0 -62 Q 18 -82 42 -104 Q 72 -126 104 -104 Q 134 -66 122 6 Q 60 -6 14 6 L -14 6 Q -60 -6 -112 6 Z" fill={robe} {...st} />
      {line('M -34 -88 Q -22 -48 -26 -8 M 34 -88 Q 22 -48 26 -8')}{line('M -104 -78 Q -110 -50 -104 -24')}
    </G>
    <ArmsOver id={id} x={x} y={y + dy} u={u} veil={veil}>{rig(x, y + dy, scale, 'arms')}</ArmsOver></g>;
  if (pose === 'lean') return <g>{sh}{clip}
    <G flip><path d="M -96 2 Q -112 -58 -60 -82 L 80 -84 Q 210 -84 262 -30 Q 276 4 240 6 Z" fill={robe} {...st} /></G>
    <g transform={`rotate(${-dir * 7} ${x} ${y})`}><g clipPath={`url(#${id}h)`}>{rig(x, y + dy, scale)}</g></g>
    <G flip><path d="M 226 -16 Q 292 -26 300 -6 Q 302 8 286 9 L 232 9 Z" fill={feet} {...st} /><path d="M -100 3 Q -110 -36 -62 -50 Q 20 -40 112 -66 Q 220 -72 268 -26 Q 282 6 246 8 Q 60 14 -100 3 Z" fill={robe} {...st} />{line('M 30 -20 Q 130 -26 214 -36')}</G>
    <g transform={`rotate(${-dir * 7} ${x} ${y})`}><ArmsOver id={id} x={x} y={y + dy} u={u} veil={veil}>{rig(x, y + dy, scale, 'arms')}</ArmsOver></g></g>;
  return <g>{sh}{clip}
    <G><path d="M -176 2 Q -196 -52 -124 -72 Q -60 -86 0 -82 Q 60 -86 124 -72 Q 196 -52 176 2 Z" fill={robe} {...st} /></G>
    <g clipPath={`url(#${id}h)`}>{rig(x, y + dy, scale)}</g>
    <G><path d="M -178 3 Q -196 -40 -132 -54 Q -60 -34 0 -42 Q 60 -34 132 -54 Q 196 -40 178 3 Q 0 16 -178 3 Z" fill={robe} {...st} />{line('M -118 -30 Q -30 -22 44 -4 M 118 -30 Q 30 -22 -44 -4')}</G>
    <ArmsOver id={id} x={x} y={y + dy} u={u} veil={veil}>{rig(x, y + dy, scale, 'arms')}</ArmsOver></g>;
};

/* ================================================================================================ five loaves and two fish */
const RY = 0.46;
/** a barley loaf: small, flat, round, dark, rough (about 13 cm). `r` = half its width. */
const BarleyLoaf: React.FC<{x: number; y: number; r: number; n: number}> = ({x, y, r, n}) => {
  const ry = r * 0.6, th = r * 0.3, dots = Array.from({length: 9}, (_, i) => { const a = h1(n * 13 + i) * 6.283, q = Math.sqrt(h1(n * 17 + i)) * 0.74; return [Math.cos(a) * r * q, Math.sin(a) * ry * q, 0.7 + 0.8 * h1(n * 19 + i)]; });
  return (
    <g transform={`translate(${x} ${y}) rotate(${(h1(n + 0.6) - 0.5) * 9})`}>
      <path d={`M ${-r} 0 L ${-r * 0.98} ${th} Q ${-r * 0.7} ${ry + th} 0 ${ry + th} Q ${r * 0.7} ${ry + th} ${r * 0.98} ${th} L ${r} 0 Z`} fill="#5E3A1C" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d={`M ${-r} 0 Q ${-r * 1.02} ${-ry * 0.86} ${-r * 0.3} ${-ry * 0.98} Q ${r * 0.5} ${-ry * 1.08} ${r * 0.94} ${-ry * 0.4} Q ${r * 1.1} ${ry * 0.5} ${r * 0.4} ${ry * 0.94} Q ${-r * 0.6} ${ry * 1.12} ${-r} 0 Z`} fill="#94602F" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <ellipse cx={r * 0.2} cy={-ry * 0.24} rx={r * 0.58} ry={ry * 0.5} fill="#B47C42" opacity={0.75} />
      {dots.map(([dx, dy, q], i) => <circle key={i} cx={dx} cy={dy} r={q} fill={i % 3 ? '#5E3A1C' : '#E3C48E'} opacity={0.85} />)}
      <path d={`M ${-r * 0.5} ${ry * 0.16} q ${r * 0.24} ${-ry * 0.2} ${r * 0.44} ${ry * 0.06}`} fill="none" stroke="#5E3A1C" strokeWidth={1.6} strokeLinecap="round" />
    </g>
  );
};
/** a small dried fish, about 14 cm, its head at the right */
const DriedFish: React.FC<{x: number; y: number; rot: number; s?: number}> = ({x, y, rot, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -24 0 L -38 -9 Q -34 0 -38 9 Z" fill="#7E8C94" stroke={INK} strokeWidth={2.3} strokeLinejoin="round" />
    <path d="M -27 0 Q -8 -13 14 -9 Q 27 -6 31 0 Q 26 8 12 9 Q -10 12 -27 0 Z" fill="#A9B6BA" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
    <path d="M -24 -1 Q -6 -9 14 -7 Q 24 -5 28 -1 Q 6 -3 -24 -1 Z" fill="#6E7E88" />
    <path d="M 15 -8 Q 11 0 15 8" fill="none" stroke={INK} strokeWidth={1.7} /><circle cx={22} cy={-2.4} r={1.9} fill={INK} />
    <path d="M -12 -2 q 3 3 0 6 M -4 -3 q 3 4 0 8 M 4 -3 q 3 4 0 8" fill="none" stroke="#7E8C94" strokeWidth={1.3} />
  </g>
);
/** the shallow basket, tipped a little toward us so that what is in it can be counted. Its rim's middle at 0,0; `R` = half its width. */
export const Basket: React.FC<{R: number; deep?: number}> = ({R, deep = 0.36}) => {
  const ry = R * RY, h = R * deep, b = 0.74, rim = (a: number, k = 1): [number, number] => [Math.cos(a) * R * k, Math.sin(a) * ry * k];
  const wall = (v: number): string => { const k = mix(1, b, v * v * 0.6 + v * 0.4); return `M ${-R * k} ${h * v} A ${R * k} ${ry * k} 0 0 0 ${R * k} ${h * v}`; };
  const r = R * 0.272;
  return (
    <g>
      {/* the outside: coils of straw, stitched */}
      <path d={`M ${-R} 0 Q ${-R * 0.96} ${h * 0.8} ${-R * b} ${h} A ${R * b} ${ry * b} 0 0 0 ${R * b} ${h} Q ${R * 0.96} ${h * 0.8} ${R} 0 Z`} fill="#B98B4C" stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
      {[0.3, 0.52, 0.76].map((v, i) => <path key={i} d={wall(v)} fill="none" stroke="#7E5A2A" strokeWidth={2.2} opacity={0.9} />)}
      {Array.from({length: 23}, (_, i) => { const a = 0.12 + (i / 22) * (Math.PI - 0.24), [x0, y0] = rim(a), [x1, y1] = rim(a, b); return <path key={i} d={`M ${x0} ${y0 + 5} Q ${mix(x0, x1, 0.3)} ${mix(y0, y1 + h, 0.55)} ${mix(x0, x1, 0.95)} ${mix(y0, y1 + h, 0.9)}`} fill="none" stroke="#8E6832" strokeWidth={1.7} strokeDasharray="7 5" strokeDashoffset={(i % 2) * 6} />; })}
      <path d={`M ${-R * 0.98} 6 Q ${-R * 0.94} ${h * 0.8} ${-R * b} ${h} A ${R * b} ${ry * b} 0 0 0 ${-R * 0.3} ${h + ry * b * 0.95} Q ${-R * 0.5} ${ry * 0.9} ${-R * 0.98} 6 Z`} fill="#2A1608" opacity={0.2} />
      {/* the inside */}
      <ellipse cx={0} cy={0} rx={R} ry={ry} fill="#D9B87A" stroke={INK} strokeWidth={3.4} />
      <ellipse cx={0} cy={2} rx={R * 0.9} ry={ry * 0.87} fill="#E8D09A" />
      {[0.72, 0.5].map((k, i) => <ellipse key={i} cx={0} cy={3} rx={R * k} ry={ry * k * 0.97} fill="none" stroke="#C09A58" strokeWidth={2} />)}
      <path d={`M ${-R * 0.9} 2 A ${R * 0.9} ${ry * 0.87} 0 0 1 ${R * 0.9} 2 A ${R * 0.9} ${ry * 0.72} 0 0 0 ${-R * 0.9} 2 Z`} fill="#7E5A2A" opacity={0.5} />
      {/* two small fish at the back, then the five loaves: two behind, three in front */}
      <DriedFish x={-R * 0.02} y={-ry * 0.66} rot={-5} s={R / 118} />
      <DriedFish x={R * 0.02} y={-ry * 0.3} rot={176} s={R / 118} />
      <BarleyLoaf x={-R * 0.55} y={-ry * 0.28} r={r} n={1} />
      <BarleyLoaf x={R * 0.56} y={-ry * 0.27} r={r} n={2} />
      <BarleyLoaf x={-R * 0.56} y={ry * 0.36} r={r} n={3} />
      <BarleyLoaf x={R * 0.56} y={ry * 0.36} r={r} n={5} />
      <BarleyLoaf x={0} y={ry * 0.46} r={r} n={4} />
      {/* the near rim, over the foot of the loaves */}
      <path d={`M ${-R} 0 A ${R} ${ry} 0 0 0 ${R} 0`} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <path d={`M ${-R} 0 A ${R} ${ry} 0 0 0 ${R} 0`} fill="none" stroke="#CDA25E" strokeWidth={7} strokeLinecap="round" />
      <path d={`M ${-R} 0 A ${R} ${ry} 0 0 0 ${R} 0`} fill="none" stroke="#8E6832" strokeWidth={7} strokeDasharray="2.4 9" />
    </g>
  );
};
