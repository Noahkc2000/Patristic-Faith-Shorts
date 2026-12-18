/* BLOCKING DIAGRAM — a top-down plan of a scene drawn as SVG: people (dots + gaze arrows), every camera of the shot list
   (a wedge showing its field of view, numbered in cut order), the 180° line of each conversation (dashed) and the side the
   coverage stays on (shaded). The director's "floor plan" (Katz, Shot by Shot) — for shot-list sheets and QA comps.
   USE inside an <svg>: <BlockingDiagram x={40} y={1100} w={480} h={480} shots={PLAN} lines={[['thief', 'christ']]} /> */
import React from 'react';
import {ShotEntry} from './Continuity';
import {V3, basisOf, fovFromMM, mmFromFov} from './Lens';

export const BlockingDiagram: React.FC<{x: number; y: number; w: number; h: number; shots: ShotEntry[]; lines?: [string, string][]; span?: number; active?: string; title?: string}> = ({x, y, w, h, shots, lines = [], span, active, title}) => {
  const actors = new Map<string, V3>();
  shots.forEach((s) => s.actors.forEach((a) => actors.set(a.id, a.head)));
  const pts = [...actors.values(), ...shots.map((s) => s.cam.pos)];
  const cx = pts.reduce((p, q) => p + q[0], 0) / Math.max(1, pts.length), cz = pts.reduce((p, q) => p + q[2], 0) / Math.max(1, pts.length);
  const sp = span ?? Math.max(4, ...pts.map((p) => Math.max(Math.abs(p[0] - cx), Math.abs(p[2] - cz)) * 2.3));
  const X = (p: V3) => x + ((p[0] - cx) / sp + 0.5) * w, Z = (p: V3) => y + ((p[2] - cz) / sp + 0.5) * h;
  const holy = new Set<string>(); shots.forEach((s) => s.actors.forEach((a) => a.holy && holy.add(a.id)));
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#F4EEDF" stroke="#16110C" strokeWidth={2} />
      {title && <text x={x + 10} y={y + 26} fontFamily="Montserrat, Arial" fontWeight={800} fontSize={20} fill="#16110C">{title}</text>}
      {/* 180° lines, extended across the plan */}
      {lines.map(([a, b]) => {
        const A = actors.get(a), B = actors.get(b);
        if (!A || !B) return null;
        const dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz) || 1;
        const ext = sp * 1.5;
        const P1: V3 = [A[0] - (dx / L) * ext, 0, A[2] - (dz / L) * ext], P2: V3 = [B[0] + (dx / L) * ext, 0, B[2] + (dz / L) * ext];
        return <line key={a + b} x1={X(P1)} y1={Z(P1)} x2={X(P2)} y2={Z(P2)} stroke="#B3142A" strokeWidth={2.5} strokeDasharray="10 7" />;
      })}
      {/* cameras: a wedge with the field of view (horizontal fov from the vertical one, 9:16) */}
      {shots.map((s, i) => {
        const B = basisOf(s.cam.pos, s.cam.target);
        const hf = (2 * Math.atan(Math.tan((s.cam.fov * Math.PI) / 360) * (1080 / 1920)));
        const yaw = Math.atan2(B.f[0], B.f[2]);
        const r = sp * 0.16;
        const p = s.cam.pos;
        const a1: V3 = [p[0] + Math.sin(yaw - hf / 2) * r, 0, p[2] + Math.cos(yaw - hf / 2) * r];
        const a2: V3 = [p[0] + Math.sin(yaw + hf / 2) * r, 0, p[2] + Math.cos(yaw + hf / 2) * r];
        const on = active === s.id;
        return (
          <g key={s.id} opacity={active && !on ? 0.45 : 1}>
            <path d={`M${X(p)},${Z(p)} L${X(a1)},${Z(a1)} L${X(a2)},${Z(a2)} Z`} fill={on ? '#E8B422' : '#7FA6C9'} fillOpacity={0.55} stroke="#16110C" strokeWidth={1.5} />
            <circle cx={X(p)} cy={Z(p)} r={11} fill="#16110C" />
            <text x={X(p)} y={Z(p) + 5} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={800} fontSize={13} fill="#fff">{i + 1}</text>
            <text x={X(p) + 14} y={Z(p) - 8} fontFamily="Montserrat, Arial" fontSize={12} fill="#16110C">{`${Math.round(mmFromFov(s.cam.fov))}mm`}</text>
          </g>
        );
      })}
      {/* actors + gaze arrows (from the first shot that lists a gaze) */}
      {[...actors.entries()].map(([id, p]) => {
        const g = shots.flatMap((s) => s.actors).find((a) => a.id === id && a.gazeAt && a.gazeAt !== 'camera');
        const tgt = g ? (typeof g.gazeAt === 'string' ? actors.get(g.gazeAt) : (g.gazeAt as V3)) : undefined;
        const dx = tgt ? tgt[0] - p[0] : 0, dz = tgt ? tgt[2] - p[2] : 0, L = Math.hypot(dx, dz) || 1;
        const a = sp * 0.07;
        return (
          <g key={id}>
            {tgt && <line x1={X(p)} y1={Z(p)} x2={X(p) + (dx / L) * (a / sp) * w} y2={Z(p) + (dz / L) * (a / sp) * h} stroke="#16110C" strokeWidth={3} markerEnd="" />}
            <circle cx={X(p)} cy={Z(p)} r={14} fill={holy.has(id) ? '#B3142A' : '#5E4C38'} stroke="#16110C" strokeWidth={2} />
            <text x={X(p)} y={Z(p) + 32} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={700} fontSize={15} fill="#16110C">{id}</text>
          </g>
        );
      })}
    </g>
  );
};
export const fovOfLens = fovFromMM;
