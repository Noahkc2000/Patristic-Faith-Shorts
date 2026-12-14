/* "The unforgivable sin" — the sets that are new to this video.
   (1) TODAY'S CHURCH: a plain modern church nave of no particular tradition (owner: the channel is for every Christian) —
       wooden pews in rows, white plaster walls, tall clear windows with afternoon light, a wooden floor. People face +z
       (toward the front / the camera); each pew's solid BACK panel is on its −z side (so the pew in front of a seated person
       hides their legs — the desk method: set → person → the nearer pew in the foreground canvas).
   (2) A charcoal fire for Peter's courtyard at night (John 18:18: "a charcoal fire … it was cold"), drawn in 2D at its
       projected 3D spot: a ring of stones, glowing coals, low flames, sparks — it lights the faces near it.
   Units: metres, floor y = 0. Stacked details ≥ 2 cm apart (no z-fighting). */
import React from 'react';
import {InkBox, V3} from '../engine/Stylized3DEnvironment';
import {LampGlow} from '../props/Period1st';
import {INK} from '../joseph/JosephScenes';

export const OAK = '#8A6440', OAK_D = '#6A4A2E', PLASTER_W = '#E4DCCC', PLASTER_WD = '#CFC5B2';
export const CHURCH = {rowGap: 0.95, seatY: 0.45, backTop: 0.92, halfW: 4.2, backZ: -5.2, pewW: 3.0, pewX: -0.2};

/** one pew: seat, a solid back panel down to near the floor, two end panels with a rounded top. `z` = seat centre */
export const Pew: React.FC<{x?: number; z: number; w?: number}> = ({x = CHURCH.pewX, z, w = CHURCH.pewW}) => {
  const {seatY, backTop} = CHURCH;
  return (
    <group>
      <InkBox pos={[x, seatY, z]} size={[w, 0.06, 0.44]} color={OAK} kind="painted" tex="wood" edge={3} />
      <InkBox pos={[x, (backTop + 0.12) / 2, z - 0.25]} size={[w, backTop - 0.12, 0.05]} color={OAK_D} kind="painted" tex="wood" edge={3} />
      {/* top rail of the back (people rest their hands on it) */}
      <InkBox pos={[x, backTop + 0.02, z - 0.25]} size={[w + 0.04, 0.05, 0.09]} color={OAK} kind="painted" tex="wood" edge={3} />
      {[-1, 1].map((sd) => (
        <InkBox key={sd} pos={[x + sd * (w / 2 + 0.03), 0.47, z - 0.05]} size={[0.06, 0.94, 0.56]} color={OAK_D} kind="painted" tex="wood" edge={3} />
      ))}
    </group>
  );
};

/** the nave without the one pew that must sit in FRONT of the seated person (that one goes in `foreground`) */
export const TodayChurch: React.FC<{skipRows?: number[]}> = ({skipRows = []}) => {
  const {halfW, backZ, rowGap} = CHURCH;
  const rows = [2, 1, 0, -1, -2, -3, -4];
  return (
    <group>
      {/* wooden floor + a pale centre aisle runner */}
      <InkBox pos={[0, -0.05, -2]} size={[2 * halfW, 0.1, 14]} color="#9A7652" kind="painted" tex="wood" edge={1} />
      <InkBox pos={[2.05, 0.005, -2]} size={[0.9, 0.01, 14]} color="#8E3A30" kind="matte" edge={1} />
      {/* rear wall with two tall clear windows and the double entrance door between them */}
      <InkBox pos={[0, 2.6, backZ - 0.2]} size={[2 * halfW + 0.4, 5.2, 0.4]} color={PLASTER_W} kind="painted" tex="plaster" />
      {[-2.4, 2.6].map((x, i) => (
        <group key={i}>
          <InkBox pos={[x, 2.75, backZ + 0.015]} size={[1.0, 2.5, 0.02]} color="#F6EED8" kind="matte" edge={3} />
          {/* mullions */}
          <InkBox pos={[x, 2.75, backZ + 0.05]} size={[0.05, 2.5, 0.04]} color={PLASTER_WD} kind="matte" edge={2} />
          <InkBox pos={[x, 2.75, backZ + 0.05]} size={[1.0, 0.05, 0.04]} color={PLASTER_WD} kind="matte" edge={2} />
          <InkBox pos={[x, 1.46, backZ + 0.08]} size={[1.16, 0.07, 0.14]} color={PLASTER_WD} kind="matte" edge={2} />
        </group>
      ))}
      <InkBox pos={[0.1, 1.15, backZ + 0.03]} size={[1.5, 2.3, 0.06]} color={OAK_D} kind="painted" tex="wood" edge={3} />
      <InkBox pos={[0.1, 1.15, backZ + 0.07]} size={[0.03, 2.3, 0.03]} color="#3E2A1A" kind="matte" edge={2} />
      {/* side walls with deep window reveals; a dark wooden ceiling beam line */}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <InkBox pos={[sd * (halfW + 0.2), 2.6, -2]} size={[0.4, 5.2, 14]} color={PLASTER_WD} kind="painted" tex="plaster" />
          {[-3.6, -1.2, 1.2].map((z, j) => (
            <InkBox key={j} pos={[sd * (halfW - 0.01), 2.9, z]} size={[0.02, 2.0, 0.8]} color="#F2E8D0" kind="matte" edge={3} />
          ))}
        </group>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <InkBox key={i} pos={[0, 5.0, backZ + 0.6 + i * 2.4]} size={[2 * halfW, 0.22, 0.24]} color="#5A4030" kind="painted" tex="wood" edge={3} />
      ))}
      {rows.filter((r) => !skipRows.includes(r)).map((r) => <Pew key={r} z={r * rowGap} />)}
      {/* the other side of the aisle */}
      {rows.map((r) => <Pew key={`b${r}`} x={3.6} z={r * rowGap} w={1.4} />)}
    </group>
  );
};

/** the charcoal fire (John 18:18), 2D at a projected spot. `x,y` = fire centre on the ground, `pxm` = pixels per metre */
export const CharcoalFire: React.FC<{x: number; y: number; pxm: number; t: number}> = ({x, y, pxm, t}) => {
  const s = pxm;
  const f = (k: number) => 1 + 0.12 * Math.sin(t * 11 + k * 2.1) + 0.07 * Math.sin(t * 23 + k);
  return (
    <g>
      <LampGlow x={x} y={y - 0.25 * s} r={2.6 * s} t={t} o={0.5} />
      {/* ring of stones */}
      {Array.from({length: 9}).map((_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return <ellipse key={i} cx={x + Math.cos(a) * 0.36 * s} cy={y + Math.sin(a) * 0.1 * s} rx={0.1 * s} ry={0.06 * s} fill={Math.sin(a) < 0 ? '#6A5A4A' : '#4A3E34'} stroke={INK} strokeWidth={Math.max(1.5, 0.012 * s)} />;
      })}
      {/* coals */}
      <ellipse cx={x} cy={y} rx={0.28 * s} ry={0.07 * s} fill="#3A1A10" />
      {Array.from({length: 10}).map((_, i) => (
        <circle key={i} cx={x + ((i * 37) % 50 - 25) / 100 * s} cy={y + ((i * 13) % 9 - 4) / 100 * s} r={0.035 * s}
          fill={i % 3 ? '#FF8A3A' : '#FFD27A'} opacity={0.6 + 0.4 * Math.abs(Math.sin(t * 3 + i))} />
      ))}
      {/* low flames (charcoal burns low) */}
      {[-0.14, -0.04, 0.07, 0.16].map((dx, i) => {
        const h = (0.22 + 0.06 * (i % 2)) * s * f(i);
        const bx = x + dx * s;
        return <path key={i} d={`M ${bx - 0.06 * s} ${y} Q ${bx - 0.03 * s} ${y - h * 0.6} ${bx + Math.sin(t * 7 + i) * 0.03 * s} ${y - h} Q ${bx + 0.04 * s} ${y - h * 0.5} ${bx + 0.06 * s} ${y} Z`}
          fill={i % 2 ? '#FFB04A' : '#FFD880'} opacity={0.9} />;
      })}
      {/* a few rising sparks */}
      {Array.from({length: 5}).map((_, i) => {
        const u = ((t * 0.7 + i * 0.21) % 1);
        return <circle key={`s${i}`} cx={x + Math.sin(i * 3.1 + u * 4) * 0.12 * s} cy={y - (0.2 + u * 0.9) * s} r={0.012 * s} fill="#FFD27A" opacity={1 - u} />;
      })}
    </g>
  );
};

export type {V3};
