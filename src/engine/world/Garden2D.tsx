/* GARDEN 2D — round 2 of the living-world kit (2026-12-18, lead review of the tomb garden: "a flat box stuck onto a cliff, with
   plate-like olive crowns"). Object cards first (object-truth, scene-detail lesson 2026-12-10):

   HILLSIDE TOMB (src/lore/02 §tombs; Kloner & Zissu, "The Necropolis of Jerusalem in the Second Temple Period", 2007): Jerusalem
   tombs were quarried INTO the soft limestone (meleke) of a hillside. The quarrymen cut a vertical SCARP into the slope and an open
   FORECOURT in front of it; the facade is the smoothed back wall of that cut, with a small low doorway (about 0.6–0.9 × 0.8–1.1 m:
   people stooped to look in, John 20:5, 11). A rolling disc stone ran in a cut CHANNEL along the facade foot (four rolling-stone
   tombs are known from the period, e.g. Herod's family tomb). Above and beside the cut, the natural hillside goes on in uneven
   LEDGES (bedding planes of the limestone, a hard nari crust overhanging softer rock), with soil and scrub on every ledge.
   So: no box, no wall; a slope that is cut into, and the cut shows its depth (cheek walls, forecourt floor, cast shadow).

   OLIVE (Olea europaea; old Levantine trees): a short, thick, TWISTED trunk that splits and hollows with age into 2–3 stems with
   spiral ridges and knots; wide, irregular, rather flat crown made of MANY small clumps of narrow leaves (leaves 4–8 cm,
   dark grey-green above, SILVER below, so a breeze flashes silver); sky shows between the clumps; branches visible in the gaps.

   PAINTED LIGHT (painted-light skill): one low warm key (dawn), cool coloured shadow, cast shadows from the cut, the tree and the
   terrace walls; a warm bounce at the foot of the shaded cheek; values: sky light, hillside mid, forecourt dark, doorway darkest.

   All pure functions of (seed, t); drawn through the Ground2D camera so sizes and parallax are true. Opt-in, new file. */
import React from 'react';
import {type Ground2D, toScreen, mixHex, h01} from './Ground2D';
import {smoothBlob} from './PeriodTown';
import {makeWind} from '../secondary/WindField';
import {TexPath} from '../../components/Tex';

const INK = '#1B1611';
type Pt = [number, number];
const P = (g: Ground2D, X: number, Z: number, Y: number): Pt => { const s = toScreen(g, X, Z, Y); return [s.x, s.y]; };
const poly = (pts: Pt[]) => 'M ' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ') + ' Z';
const sstep = (a: number, b: number, x: number) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

/* ============================================ HILLSIDE TOMB ============================================ */
export type HillsideTombProps = {
  g: Ground2D;
  /** door centre X and the FRONT of the hillside (where the quarry cut opens), metres */
  X: number; Zf: number;
  /** hill extent across, its crest distance and height */
  X0?: number; X1?: number; crestZ?: number; crestH?: number;
  /** quarry cut: width, depth into the hill, facade height */
  cutW?: number; cutD?: number; cutH?: number;
  /** rolling stone: 'rolled' aside in its channel, 'closed' over the door */
  stone?: 'rolled' | 'closed';
  /** key light from screen left (−1) or right (+1); warm = 0 night … 1 full dawn light */
  side?: -1 | 1; warm?: number;
  rock?: string; seed?: number; haze?: string;
};

export const HillsideTomb2D: React.FC<HillsideTombProps> = ({g, X, Zf, X0 = X - 16, X1 = X + 18, crestZ = Zf + 26, crestH = 11, cutW = 5.6, cutD = 2.4, cutH = 3.7,
  stone = 'rolled', side = -1, warm = 1, rock = '#D4C4A2', seed = 8, haze = '#C8B8B4'}) => {
  const id = React.useId().replace(/:/g, '');
  const XL = X - cutW / 2, XR = X + cutW / 2, Zb = Zf + cutD;
  // ---- the hill as a height field: a broad mound (highest a little right of the tomb) whose toe is QUARRIED near the tomb ----
  const across = (x: number) => { const u = (x - X0) / (X1 - X0); return u <= 0 || u >= 1 ? 0 : Math.pow(Math.sin(Math.PI * u), 0.7) * (0.88 + 0.12 * Math.sin(u * 5 + seed)); };
  // how far the scarp has been cut (1 = vertical face at Zf up to the hill surface, 0 = natural toe)
  const scarpAt = (x: number) => sstep(XL - 4.5, XL - 0.6, x) * (1 - sstep(XR + 0.6, XR + 5, x));
  const natural = (x: number, z: number) => {
    const toe = Zf - 6;                                          // where the natural slope began before the quarrymen cut it back
    const k = Math.max(0, (z - toe) / (crestZ - toe));
    const rise = 1 - Math.pow(1 - Math.min(1, k), 1.6);         // steep near the foot, flattening to the crest
    // limestone bedding: the slope rises in small steps (ledges of hard crust over softer rock)
    const step = 0.9, raw = rise * crestH;
    const stepped = Math.floor(raw / step) * step + step * sstep(0.55, 1, (raw / step) % 1);
    const n = 0.22 * Math.sin(x * 1.1 + z * 0.7 + seed) + 0.15 * Math.sin(x * 2.9 - z * 1.3 + seed * 2);
    return Math.max(0, (0.55 * raw + 0.45 * stepped + n * Math.min(1, raw)) * across(x));
  };
  // in front of the scarp the rock was quarried away down to the ground; behind it the natural surface remains
  const Hh = (x: number, z: number) => (z < Zf ? natural(x, z) * (1 - scarpAt(x)) : natural(x, z));
  const keyWarm = mixHex('#FFE0B0', '#FFC890', warm * 0.5);
  const lit = mixHex(rock, keyWarm, 0.22 * warm), mid = rock, shade = mixHex(mixHex(rock, '#6A6A88', 0.42), '#3A3040', 0.12);
  const soil = '#8E8A62', scrubC = '#5C6A40';
  const ppmF = toScreen(g, X, Zf).ppm, sw = Math.max(0.8, Math.min(3, ppmF * 0.028));
  const NX = 70, xs = Array.from({length: NX + 1}, (_, i) => X0 + ((X1 - X0) * i) / NX);
  // slices far → near: each a band between this profile and the next nearer one; colour from slope + light (key from `side`)
  const slices: number[] = [];
  for (let z = crestZ + 8; z > Zf - 6.2; z -= z > Zf + 8 ? 1.0 : 0.5) slices.push(z);
  const bandFill = (x: number, z: number) => {
    const h = Hh(x, z), dx = (Hh(x + 0.5, z) - Hh(x - 0.5, z)), dz = (Hh(x, z + 0.5) - Hh(x, z - 0.5));
    const facing = Math.max(0, Math.min(1, 0.55 - side * dx * 0.5 + dz * 0.25));      // faces the key light → lit
    const rocky = Math.min(1, Math.abs(dz) * 0.9 + 0.25);                            // steep → bare limestone
    const base = mixHex(soil, mid, rocky);
    const c = facing > 0.5 ? mixHex(base, lit, (facing - 0.5) * 1.2) : mixHex(base, shade, (0.5 - facing) * 1.3);
    const hk = Math.min(0.5, Math.max(0, (z - Zf) / 70));
    return {c: mixHex(h < 0.15 ? soil : c, haze, hk), h};
  };
  const bands: React.ReactNode[] = [];
  const nearWindow = (x: number) => x > XL - 0.02 && x < XR + 0.02;
  slices.forEach((z, si) => {
    const zn = slices[si + 1] ?? z - 0.5;
    const inCut = z <= Zb && z > Zf;               // the forecourt has been quarried away inside the window
    const segs: [number, number][] = inCut ? [[X0, XL], [XR, X1]] : [[X0, X1]];
    segs.forEach(([a, b], k) => {
      const sx = xs.filter((x) => x > a && x < b);
      const pts = [a, ...sx, b];
      if (pts.every((x) => Hh(x, z) < 0.03)) return;
      const top = pts.map((x) => P(g, x, z, Hh(x, z)));
      const bot = pts.slice().reverse().map((x) => P(g, x, zn, Math.min(Hh(x, z), Hh(x, zn)) - 0.02));
      const gid = `hb${id}_${si}_${k}`;
      const sA = top[0][0], sB = top[top.length - 1][0];
      const stops = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => ({u, ...bandFill(a + (b - a) * u, z)}));
      bands.push(
        <g key={gid}>
          <defs><linearGradient id={gid} x1={sA} y1={0} x2={sB} y2={0} gradientUnits="userSpaceOnUse">{stops.map((st) => <stop key={st.u} offset={st.u} stopColor={st.c} />)}</linearGradient></defs>
          <path d={poly([...top, ...bot])} fill={`url(#${gid})`} stroke={`url(#${gid})`} strokeWidth={1.2} />
        </g>,
      );
      // a rock ledge lip where the slope steps up: a light crust edge and a shadowed band under it, never a wall
      if (si % 2 === 0 && z > Zf + 0.5) {
        const run: Pt[] = [];
        pts.forEach((x, i) => {
          const steep = Hh(x, z) - Hh(x, z - 0.6) > 0.32;
          if (steep) run.push(top[i]);
          if ((!steep || i === pts.length - 1) && run.length > 2) {
            const ppm = toScreen(g, x, z).ppm, hk = Math.min(0.5, (z - Zf) / 70);
            bands.push(<path key={`lp${gid}_${i}`} d={'M ' + run.map((p) => `${p[0]} ${p[1] + 0.22 * ppm}`).join(' L ') + ' ' + run.slice().reverse().map((p) => `L ${p[0]} ${p[1]}`).join(' ')} fill={mixHex(shade, haze, hk)} opacity={0.25} />);
            bands.push(<path key={`ll${gid}_${i}`} d={'M ' + run.map((p) => `${p[0]} ${p[1]}`).join(' L ')} stroke={mixHex(lit, haze, hk)} strokeWidth={Math.max(0.8, 0.05 * ppm)} fill="none" />);
            bands.push(<path key={`li${gid}_${i}`} d={'M ' + run.map((p) => `${p[0]} ${p[1] - 0.5}`).join(' L ')} stroke={mixHex(INK, haze, hk)} strokeWidth={Math.max(0.4, sw * 0.35 * (1 - hk))} fill="none" opacity={0.7} />);
          }
          if (!steep) run.length = 0;
        });
      }
      // scrub (thorny burnet, sage) growing ON the slope
      if (si % 3 === 1) pts.forEach((x, i) => {
        if (i % 4 !== (si % 4) || h01(seed + si, i) < 0.55 || Hh(x, z) < 0.5) return;
        const p = top[i], ppm = toScreen(g, x, z).ppm, r = (0.3 + 0.35 * h01(seed + 50 + si, i)) * ppm, hk = Math.min(0.5, (z - Zf) / 70);
        bands.push(
          <g key={`sc${gid}_${i}`}>
            <path d={smoothBlob(p[0], p[1] - r * 0.35, r, r * 0.5, seed + si * 97 + i, 10, 0.5)} fill={mixHex(scrubC, haze, hk)} stroke={mixHex(INK, haze, hk)} strokeWidth={Math.max(0.4, sw * 0.5 * (1 - hk))} />
            <path d={smoothBlob(p[0] - side * r * 0.2, p[1] - r * 0.55, r * 0.5, r * 0.26, seed + si * 97 + i + 1, 9, 0.5)} fill={mixHex('#7E8A58', haze, hk)} />
          </g>,
        );
      });
    });
  });
  // the hill's skyline in ink (the farthest visible edge at every x)
  const sky = xs.map((x) => { let best: Pt = P(g, x, Zf, 0); for (const z of slices) { const p = P(g, x, z, Hh(x, z)); if (p[1] < best[1]) best = p; } return best; });
  // the scarp: a vertical quarried face at Zf on both sides of the cut (only where the hill was cut back)
  const scarp: React.ReactNode[] = [];
  [[X0, XL], [XR, X1]].forEach(([a, b], k) => {
    const pts = xs.filter((x) => x > a && x < b && scarpAt(x) > 0.02);
    if (!pts.length) return;
    const xsS = [k === 0 ? pts[0] : XR, ...pts, k === 0 ? XL : pts[pts.length - 1]];
    // the face runs from the natural toe left in front of it (none where fully quarried) up to the hill surface: it dies away
    // smoothly at both ends instead of stopping at a hard vertical edge
    const top = xsS.map((x) => P(g, x, Zf, Hh(x, Zf + 0.41)));
    const bot = xsS.slice().reverse().map((x) => P(g, x, Zf, Math.min(Hh(x, Zf + 0.41), Hh(x, Zf - 0.01))));
    const d = poly([...top, ...bot]);
    const ppm = toScreen(g, X, Zf).ppm;
    scarp.push(
      <g key={`sp${k}`}>
        <path d={d} fill={mixHex(mid, lit, 0.3)} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        <TexPath d={d} name="cracks" s={ppm / 120} o={0.35} />
        <path d={d} fill={`url(#fs${id})`} opacity={0.6} />
        {/* quarry-cut bedding lines and the pick-marked lower part */}
        {[0.3, 0.55, 0.8].map((u, j) => <path key={j} d={'M ' + xsS.map((x) => { const p = P(g, x, Zf - 0.01, Hh(x, Zf + 0.41) * u); return `${p[0]} ${p[1]}`; }).join(' L ')} stroke={mixHex(rock, '#4A3A30', 0.45)} strokeWidth={Math.max(0.5, sw * 0.4)} fill="none" opacity={0.4} />)}
      </g>,
    );
  });
  // ---- the quarry cut: forecourt floor, cheek walls, facade ----
  const topL = Hh(XL - 0.01, Zf + 0.41), topR = Hh(XR + 0.01, Zf + 0.41);
  const floor = poly([P(g, XL, Zf, 0), P(g, XR, Zf, 0), P(g, XR, Zb, 0), P(g, XL, Zb, 0)]);
  // the cut's top edges follow the hill surface (an irregular broken edge, never a ruler line)
  const fxs = Array.from({length: 13}, (_, i) => XL + (cutW * i) / 12);
  const facade = poly([P(g, XL, Zb, 0), P(g, XR, Zb, 0), ...fxs.slice().reverse().map((x) => P(g, x, Zb, Math.max(1.6, Hh(x, Zb + 0.6))))]);
  const czs = Array.from({length: 7}, (_, i) => Zf + (cutD * i) / 6);
  const cheek = (x: number) => poly([P(g, x, Zf, 0), P(g, x, Zb, 0), ...czs.slice().reverse().map((z) => P(g, x, z, Math.max(1.6, Hh(x + (x < X ? -0.6 : 0.6), z + 0.41))))]);
  const cheekL = cheek(XL), cheekR = cheek(XR);
  void topL; void topR;
  const showL = g.camX > XL, showR = g.camX < XR;
  const ppmB = toScreen(g, X, Zb).ppm;
  // the shaded cheek (away from the light) and its cast shadow over the facade + floor
  const shadedCheek = side < 0 ? cheekL : cheekR, litCheek = side < 0 ? cheekR : cheekL;
  const sx = side < 0 ? XL : XR, sdir = -side;
  const shFac = poly([P(g, sx, Zb, 0), P(g, sx + sdir * 1.1, Zb, 0), P(g, sx + sdir * 1.7, Zb, cutH), P(g, sx, Zb, cutH)]);
  const shFloor = poly([P(g, sx, Zf, 0), P(g, sx + sdir * 1.1, Zb, 0), P(g, sx, Zb, 0)]);
  // doorway, threshold, channel, stone
  const dW = 0.85, dH = 1.05;
  const da = P(g, X - dW / 2, Zb - 0.02, 0.18), db = P(g, X + dW / 2, Zb - 0.02, 0.18 + dH);
  const fr0 = P(g, X - dW / 2 - 0.22, Zb - 0.03, 0.18), fr1 = P(g, X + dW / 2 + 0.22, Zb - 0.03, 0.18 + dH + 0.25);
  const ch0 = P(g, XL + 0.2, Zb - 0.35, 0), ch1 = P(g, X + dW / 2 + 0.6, Zb - 0.08, 0);
  const R = 0.72, thick = 0.34;
  const sX = stone === 'closed' ? X : X - 1.65;
  const sc = P(g, sX, Zb - 0.3, R - 0.06), sr = R * toScreen(g, sX, Zb - 0.3).ppm;
  return (
    <g>
      <defs>
        <linearGradient id={`fs${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={keyWarm} stopOpacity={0.18 * warm} /><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor={shade} stopOpacity={0.55} />
        </linearGradient>
        <linearGradient id={`dr${id}`} x1="0" y1={db[1]} x2="0" y2={da[1]} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#0C0908" /><stop offset="1" stopColor="#241A14" /></linearGradient>
        <linearGradient id={`bn${id}`} x1="0" y1={P(g, sx, Zf, cutH)[1]} x2="0" y2={P(g, sx, Zf, 0)[1]} gradientUnits="userSpaceOnUse"><stop offset="0.5" stopColor="#E8A870" stopOpacity={0} /><stop offset="1" stopColor="#E8A870" stopOpacity={0.3 * warm} /></linearGradient>
      </defs>
      {bands}
      <path d={'M ' + sky.map((p) => `${p[0]} ${p[1]}`).join(' L ')} stroke={mixHex(INK, haze, 0.35)} strokeWidth={Math.max(0.8, sw * 0.7)} fill="none" strokeLinejoin="round" />
      {/* forecourt: rock floor, facade, cheeks */}
      <path d={floor} fill={mixHex(rock, '#8A7E70', 0.3)} stroke={INK} strokeWidth={sw * 0.8} />
      <TexPath d={floor} name="cracks" s={ppmB / 140} o={0.3} blend="multiply" />
      <path d={facade} fill={mixHex(rock, '#FFF4E0', 0.12 + 0.1 * warm)} stroke={INK} strokeWidth={sw} />
      <TexPath d={facade} name="plaster" s={ppmB / 160} o={0.35} blend="multiply" />
      {/* tool marks of the quarrymen: short parallel diagonal strokes */}
      {Array.from({length: 22}, (_, i) => {
        const p = P(g, XL + 0.3 + h01(seed, 500 + i) * (cutW - 0.6), Zb - 0.01, 0.3 + h01(seed, 520 + i) * (cutH - 0.6));
        return <path key={`tm${i}`} d={`M ${p[0]} ${p[1]} l ${0.18 * ppmB} ${-0.12 * ppmB}`} stroke={mixHex(rock, '#6A5A48', 0.4)} strokeWidth={Math.max(0.5, 0.012 * ppmB)} opacity={0.35} />;
      })}
      {/* a dressed frame round the door, the low doorway, the threshold */}
      <rect x={fr0[0]} y={fr1[1]} width={fr1[0] - fr0[0]} height={fr0[1] - fr1[1]} fill={mixHex(rock, '#FFF6E8', 0.22)} stroke={INK} strokeWidth={sw * 0.8} />
      <rect x={da[0]} y={db[1]} width={db[0] - da[0]} height={da[1] - db[1]} fill={`url(#dr${id})`} stroke={INK} strokeWidth={sw} />
      <rect x={da[0] - 0.06 * ppmB} y={da[1] - 0.02 * ppmB} width={db[0] - da[0] + 0.12 * ppmB} height={0.1 * ppmB} fill={mixHex(rock, '#FFF6E8', 0.15)} stroke={INK} strokeWidth={sw * 0.6} />
      {/* the channel the stone rolls in, cut along the facade foot */}
      <path d={poly([ch0, ch1, [ch1[0], ch1[1] - 0.12 * ppmB], [ch0[0], ch0[1] - 0.12 * ppmB]])} fill={mixHex(rock, '#4A3A30', 0.5)} stroke={INK} strokeWidth={sw * 0.6} />
      {/* cheeks: the lit one, the shaded one with a warm bounce at its foot, and the shadow it casts */}
      {(side < 0 ? showR : showL) && <path d={litCheek} fill={mixHex(lit, '#FFF0D8', 0.1)} stroke={INK} strokeWidth={sw} />}
      {(side < 0 ? showR : showL) && <TexPath d={litCheek} name="cracks" s={ppmB / 140} o={0.3} blend="multiply" />}
      <path d={shFac} fill={shade} opacity={0.5} />
      <path d={shFloor} fill={shade} opacity={0.45} />
      {(side < 0 ? showL : showR) && <path d={shadedCheek} fill={shade} stroke={INK} strokeWidth={sw} />}
      {(side < 0 ? showL : showR) && <TexPath d={shadedCheek} name="cracks" s={ppmB / 140} o={0.25} blend="multiply" />}
      {(side < 0 ? showL : showR) && <path d={shadedCheek} fill={`url(#bn${id})`} />}
      {/* the rolling stone: a thick disc standing in its channel, rim toward the shadow side, face catching the key */}
      <g>
        <ellipse cx={sc[0] + side * -thick * 0.3 * ppmB} cy={sc[1]} rx={sr * 0.96} ry={sr} fill={mixHex(rock, '#4A3A30', 0.45)} stroke={INK} strokeWidth={sw} />
        <rect x={Math.min(sc[0], sc[0] - side * thick * 0.3 * ppmB)} y={sc[1] - sr} width={thick * 0.3 * ppmB} height={sr * 2} fill={mixHex(rock, '#4A3A30', 0.45)} />
        <ellipse cx={sc[0]} cy={sc[1]} rx={sr * 0.96} ry={sr} fill={mixHex(rock, '#FFF0D8', 0.14)} stroke={INK} strokeWidth={sw} />
        <TexPath d={`M ${sc[0] - sr * 0.96} ${sc[1]} A ${sr * 0.96} ${sr} 0 1 0 ${sc[0] + sr * 0.96} ${sc[1]} A ${sr * 0.96} ${sr} 0 1 0 ${sc[0] - sr * 0.96} ${sc[1]} Z`} name="cracks" s={ppmB / 140} o={0.35} blend="multiply" />
        <path d={`M ${sc[0] - sr * 0.6} ${sc[1] - sr * 0.25} Q ${sc[0] - sr * 0.25} ${sc[1] - sr * 0.66} ${sc[0] + sr * 0.3} ${sc[1] - sr * 0.58}`} stroke="#FFF4E0" strokeWidth={Math.max(0.8, sw * 0.7)} fill="none" opacity={0.55} />
      </g>
      {/* the front ledge of the hill (the quarried scarp to both sides of the cut) drawn last so it frames the forecourt */}
      {scarp}
      {/* chips and fallen blocks along the foot */}
      {Array.from({length: 12}, (_, i) => {
        const x = X0 + 2 + (X1 - X0 - 4) * h01(seed, 600 + i);
        if (x > XL - 0.6 && x < XR + 0.6) return null;
        const p = P(g, x, Zf - 0.25 - h01(seed, 610 + i) * 0.9, 0), r = (0.15 + 0.35 * h01(seed, 620 + i)) * toScreen(g, x, Zf).ppm;
        return <path key={`fb${i}`} d={smoothBlob(p[0], p[1] - r * 0.4, r, r * 0.55, seed + 630 + i, 7, 0.35)} fill={mixHex(rock, '#8A7A68', 0.25)} stroke={INK} strokeWidth={sw * 0.7} />;
      })}
    </g>
  );
};

/* ============================================ OLIVE TREE ============================================ */
type Tip = {x: number; y: number; r: number; depth: number; k: number};

/** A real old olive: twisted, split and hollowed trunk; branches to many tips; at every tip a CLUMP of small leaf masses (not one
 *  plate), lit grey-green tops, darker undersides, silver glints of leaf backs; sky between the clumps; a soft cast shadow away
 *  from the key light. h = height in metres (old trees 4–7 m), crown about 1.1–1.4 × as wide as tall. */
export const OliveTree2D: React.FC<{x: number; y: number; ppm: number; t: number; seed?: number; h?: number; side?: -1 | 1; haze?: number; hazeColor?: string; shadow?: boolean}> =
  ({x, y, ppm, t, seed = 1, h = 5, side = -1, haze = 0, hazeColor = '#C9D2D8', shadow = true}) => {
  const hz = (c: string) => mixHex(c, hazeColor, haze);
  const W = makeWind({mean: 1.0, seed});
  const H = h * ppm, sw = Math.max(0.6, Math.min(2.8, ppm * 0.026)), ink = hz(INK);
  const rnd = (i: number) => h01(seed, i);
  // ---- trunk: two (sometimes three) short, thick stems from a swollen base, leaning apart and twisting ----
  const nStem = rnd(1) < 0.35 ? 3 : 2;
  const baseW = H * 0.2;
  type Stem = {i: number; s: number; x0: number; x1: number; y1: number; w0: number; w1: number; ph: number};
  const stems: Stem[] = Array.from({length: nStem}, (_, i) => {
    const s = nStem === 2 ? (i === 0 ? -1 : 1) : i - 1;
    const lean = s * (0.32 + 0.18 * rnd(10 + i)) + (nStem === 3 && s === 0 ? (rnd(15) - 0.5) * 0.3 : 0);
    const len = H * (0.4 + 0.08 * rnd(20 + i));
    return {i, s, x0: s * baseW * 0.26, x1: Math.sin(lean) * len, y1: -Math.cos(lean) * len, w0: baseW * (nStem === 2 ? 0.5 : 0.4), w1: H * 0.05, ph: rnd(25 + i) * 6};
  });
  /** a stem outline: a curved spine with a sinuous, bulging width (burls) — never two parallel straight sides */
  const stemGeo = (st: Stem) => {
    const n = 12, L: Pt[] = [], Rr: Pt[] = [], spine: Pt[] = [];
    for (let j = 0; j <= n; j++) {
      const u = j / n;
      const bx = st.x0 + (st.x1 - st.x0) * (u * u * 0.4 + u * 0.6) + Math.sin(u * Math.PI * 1.4 + st.ph) * st.w0 * 0.22;
      const by = st.y1 * u;
      const w = (st.w0 * (1 - u) + st.w1 * u) * (1 + 0.16 * Math.sin(u * 10 + st.ph) + (u < 0.15 ? (0.15 - u) * 2.2 : 0));
      const nx = 1, ny = (st.x1 - st.x0) / (st.y1 || -1) * 0.0;   // spine is mostly vertical: offset horizontally
      void ny;
      spine.push([bx, by]); L.push([bx - (w / 2) * nx, by]); Rr.push([bx + (w / 2) * nx, by]);
    }
    const smooth = (pts: Pt[]) => pts.map((p, j) => (j === 0 ? `M ${p[0]} ${p[1]}` : `Q ${pts[j - 1][0]} ${pts[j - 1][1]} ${(p[0] + pts[j - 1][0]) / 2} ${(p[1] + pts[j - 1][1]) / 2}`)).join(' ');
    const d = smooth(L) + ` L ${L[n][0]} ${L[n][1]} Q ${spine[n][0]} ${spine[n][1] - (Rr[n][0] - L[n][0]) * 0.9} ${Rr[n][0]} ${Rr[n][1]} ` + smooth(Rr.slice().reverse()).replace(/^M/, 'L') + ' Z';
    return {d, spine, L, R: Rr};
  };
  // ---- branching to many tips (seeded), each branch a tapered stroke ----
  const branches: {x0: number; y0: number; x1: number; y1: number; w: number}[] = [];
  const tips: Tip[] = [];
  let k = 0;
  const grow = (x0: number, y0: number, ang: number, len: number, w: number, depth: number) => {
    const x1 = x0 + Math.sin(ang) * len, y1 = y0 - Math.cos(ang) * len * 0.75;
    branches.push({x0, y0, x1, y1, w});
    if (depth >= 3) { tips.push({x: x1, y: y1, r: H * (0.06 + 0.025 * rnd(300 + k)), depth, k: k++}); return; }
    const n = 2 + (rnd(400 + k) < 0.4 ? 1 : 0);
    for (let j = 0; j < n; j++) {
      const a = ang + (j - (n - 1) / 2) * (0.6 + 0.25 * rnd(500 + k + j)) + (rnd(600 + k + j) - 0.5) * 0.35;
      grow(x1, y1, Math.max(-1.5, Math.min(1.5, a)), len * (0.66 + 0.14 * rnd(700 + k + j)), w * 0.6, depth + 1);
      k++;
    }
  };
  stems.forEach((st) => grow(st.x1, st.y1, st.s * (0.35 + 0.2 * rnd(30 + st.i)), H * 0.15, st.w1 * 0.95, 0));
  // inner tips so the crown is full in the middle, but with sky gaps
  for (let j = 0; j < 6; j++) tips.push({x: (rnd(800 + j) - 0.5) * H * 0.7, y: -H * (0.6 + 0.22 * rnd(810 + j)), r: H * (0.055 + 0.025 * rnd(820 + j)), depth: 3, k: 90 + j});
  // each tip → a clump of 4–7 SMALL leaf masses; split into back (behind the wood) and front (over it)
  const masses = tips.flatMap((tp) => Array.from({length: 4 + Math.floor(rnd(900 + tp.k) * 4)}, (_, j) => {
    const a = rnd(1000 + tp.k * 7 + j) * Math.PI * 2, d = tp.r * 0.85 * Math.sqrt(rnd(1100 + tp.k * 7 + j));
    const r = tp.r * (0.4 + 0.28 * rnd(1200 + tp.k * 7 + j));
    return {cx: tp.x + Math.cos(a) * d * 1.35, cy: tp.y + Math.sin(a) * d * 0.75, rx: r * 1.2, ry: r * 0.78, key: tp.k * 10 + j, back: rnd(1300 + tp.k * 7 + j) < 0.42};
  }));
  const sway = (cy: number) => W.bend(t, x, 1, 3) * 0.012 * (-cy / H);
  const lightX = -side;   // lit side of each clump faces the key light
  const clump = (m: typeof masses[number], back: boolean) => {
    const dx = sway(m.cy) * H;
    const base = back ? '#4E5A40' : '#5E6A48', litC = back ? '#7A8462' : '#8E9A70', silver = '#C2C8AE';
    const cx = m.cx + dx;
    return (
      <g key={`${back ? 'b' : 'f'}${m.key}`}>
        <path d={smoothBlob(cx, m.cy, m.rx, m.ry, seed * 100 + m.key, 11, 0.5)} fill={hz(base)} stroke={ink} strokeWidth={sw * 0.7} strokeLinejoin="round" />
        <path d={smoothBlob(cx - lightX * m.rx * 0.18, m.cy - m.ry * 0.22, m.rx * 0.7, m.ry * 0.55, seed * 100 + m.key + 3, 10, 0.5)} fill={hz(litC)} />
        {/* narrow leaves at the clump edge (lanceolate, 4–8 cm — drawn as a few strokes), silver backs flashing in the gust */}
        {ppm > 9 && Array.from({length: 9}, (_, q) => {
          const a = rnd(1400 + m.key * 6 + q) * Math.PI * 2, rr = 0.85 + 0.25 * rnd(1500 + m.key * 6 + q);
          const lx = cx + Math.cos(a) * m.rx * rr, ly = m.cy + Math.sin(a) * m.ry * rr;
          const flash = W.gust(t, lx) > 1.15 && q % 2 === 0;
          return <ellipse key={q} cx={lx} cy={ly} rx={0.07 * ppm} ry={0.016 * ppm} transform={`rotate(${(a * 180) / Math.PI + 70} ${lx} ${ly})`} fill={hz(flash ? silver : back ? '#5A6648' : '#7A8660')} />;
        })}
        {ppm > 6 && Array.from({length: 3}, (_, q) => {
          const lx = cx + (rnd(1600 + m.key * 3 + q) - 0.5) * m.rx * 1.1, ly = m.cy + (rnd(1700 + m.key * 3 + q) - 0.7) * m.ry;
          return <path key={`s${q}`} d={`M ${lx} ${ly} l ${0.07 * ppm} ${-0.025 * ppm}`} stroke={hz(silver)} strokeWidth={Math.max(0.6, 0.025 * ppm)} strokeLinecap="round" opacity={0.8} />;
        })}
      </g>
    );
  };
  const bark = hz('#7A7066'), barkD = hz('#4E463E'), barkL = hz('#A0968A');
  const crownW = Math.max(...tips.map((tp) => Math.abs(tp.x))) * 2 + H * 0.2;
  return (
    <g transform={`translate(${x} ${y})`}>
      {shadow && <ellipse cx={-side * H * 0.35} cy={H * 0.02} rx={crownW * 0.55} ry={H * 0.07} fill="#1A120A" opacity={0.2 * (1 - haze)} />}
      {masses.filter((m) => m.back).map((m) => clump(m, true))}
      {/* branches (behind the front clumps, over the back ones) */}
      {branches.map((b, i) => {
        const dx = sway(b.y1) * H;
        const d = `M ${b.x0} ${b.y0} Q ${(b.x0 + b.x1) / 2 + (rnd(2000 + i) - 0.5) * H * 0.06} ${(b.y0 + b.y1) / 2} ${b.x1 + dx} ${b.y1}`;
        // inked limb: an ink stroke a little wider, the bark on top, a lit line on the key side
        return (
          <g key={`br${i}`}>
            <path d={d} stroke={ink} strokeWidth={Math.max(1.2, b.w + sw * 1.6)} strokeLinecap="round" fill="none" />
            <path d={d} stroke={bark} strokeWidth={Math.max(0.8, b.w)} strokeLinecap="round" fill="none" />
            {b.w > 4 && <path d={d} stroke={barkL} strokeWidth={b.w * 0.22} strokeLinecap="round" fill="none" transform={`translate(${side * b.w * 0.22} 0)`} opacity={0.6} />}
          </g>
        );
      })}
      {/* the stems: tapered, twisted (spiral ridges), with the dark hollow between them at the base */}
      <path d={`M ${-baseW * 0.62} 0 Q ${-baseW * 0.2} ${-H * 0.05} 0 ${-H * 0.17} Q ${baseW * 0.2} ${-H * 0.05} ${baseW * 0.66} 0 Z`} fill={hz('#2A221C')} />
      {stems.map((st) => {
        const G = stemGeo(st);
        return (
          <g key={`st${st.i}`}>
            <path d={G.d} fill={bark} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
            {/* shaded side away from the key light */}
            <path d={'M ' + G.spine.map((p, j) => `${(p[0] + (side < 0 ? G.R[j][0] : G.L[j][0])) / 2} ${p[1]}`).join(' L ') + ' ' + (side < 0 ? G.R : G.L).slice().reverse().map((p) => `L ${p[0]} ${p[1]}`).join(' ') + ' Z'} fill={barkD} opacity={0.45} />
            {/* spiral ridges of old olive wood: lines that drift across the stem as it rises (the twist) */}
            {[0.2, 0.45, 0.7].map((u0, q) => (
              <path key={q} d={'M ' + G.spine.map((p, j) => { const u = j / (G.spine.length - 1), f = ((u0 + u * 0.6) % 1); return `${G.L[j][0] + (G.R[j][0] - G.L[j][0]) * f} ${p[1]}`; }).join(' L ')}
                stroke={q === 1 ? barkL : barkD} strokeWidth={Math.max(0.6, st.w0 * (q === 1 ? 0.06 : 0.05))} fill="none" opacity={0.7} strokeLinecap="round" />
            ))}
            <ellipse cx={G.spine[5][0]} cy={G.spine[5][1]} rx={st.w0 * 0.12} ry={st.w0 * 0.18} fill={barkD} stroke={ink} strokeWidth={sw * 0.5} />
          </g>
        );
      })}
      {/* swollen base with surface roots */}
      <path d={`M ${-baseW * 0.95} 2 Q ${-baseW * 0.6} ${-H * 0.04} ${-baseW * 0.4} ${-H * 0.02} L ${baseW * 0.45} ${-H * 0.02} Q ${baseW * 0.65} ${-H * 0.04} ${baseW} 2 Z`} fill={bark} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      <path d={`M ${-baseW * 0.4} ${-H * 0.015} q ${-baseW * 0.4} ${H * 0.01} ${-baseW * 0.85} ${H * 0.02} M ${baseW * 0.35} ${-H * 0.015} q ${baseW * 0.4} ${H * 0.01} ${baseW * 0.8} ${H * 0.025}`} stroke={barkD} strokeWidth={Math.max(0.8, baseW * 0.06)} fill="none" strokeLinecap="round" />
      {masses.filter((m) => !m.back).map((m) => clump(m, false))}
    </g>
  );
};

/* ============================================ garden pieces ============================================ */
/** A low dry-stone TERRACE wall (retaining a garden step): rounded fieldstones in courses with a flat coping, its face in the key
 *  light or shade, a cast shadow on the ground in front if the light comes from behind… here from the front-left, so the shadow
 *  falls on the step above, behind the coping. The step above is drawn as a lit tread (visible below eye level). */
export const TerraceWall2D: React.FC<{g: Ground2D; X0: number; X1: number; Z: number; h: number; depth?: number; gap?: [number, number]; seed?: number; tread?: string; side?: -1 | 1}> =
  ({g, X0, X1, Z, h, depth = 3.4, gap, seed = 1, tread = '#7E8C58', side = -1}) => {
  const ppm = toScreen(g, (X0 + X1) / 2, Z).ppm, sw = Math.max(0.6, Math.min(2.6, ppm * 0.022));
  const parts: [number, number][] = gap ? [[X0, gap[0]], [gap[1], X1]] : [[X0, X1]];
  return (
    <g>
      {parts.map(([a, b], pi) => {
        const tr = poly([P(g, a, Z, h), P(g, b, Z, h), P(g, b, Z + depth, h), P(g, a, Z + depth, h)]);
        const face = poly([P(g, a, Z, 0), P(g, b, Z, 0), P(g, b, Z, h), P(g, a, Z, h)]);
        const n = Math.max(2, Math.round((b - a) / 0.42));
        const rows = Math.max(1, Math.round(h / 0.26));
        return (
          <g key={pi}>
            <path d={tr} fill={tread} />
            <TexPath d={tr} name="grass_dawn" s={ppm / 260} o={0.5} blend="multiply" />
            {/* shadow of the coping on the tread just behind it */}
            <path d={poly([P(g, a, Z, h), P(g, b, Z, h), P(g, b, Z + 0.35, h), P(g, a, Z + 0.35, h)])} fill="#2A2A3A" opacity={0.18} />
            <path d={face} fill="#A89A84" stroke={INK} strokeWidth={sw} />
            {Array.from({length: rows}, (_, r) => Array.from({length: n}, (_, i) => {
              const u = (i + 0.5 + (r % 2) * 0.5) / n; if (u > 1) return null;
              const p = P(g, a + (b - a) * u, Z - 0.01, (r + 0.5) * (h / rows));
              const sp = toScreen(g, a + (b - a) * u, Z).ppm;
              return <path key={`${r}_${i}`} d={smoothBlob(p[0], p[1], 0.2 * sp, (h / rows) * 0.46 * sp, seed * 50 + r * 31 + i, 7, 0.32)} fill={['#BCAE96', '#A49680', '#C8BAA2', '#B0A28A'][(i + r + seed) % 4]} stroke={INK} strokeWidth={sw * 0.55} />;
            }))}
            <path d={face} fill={side < 0 ? '#FFE8C0' : '#3A3448'} opacity={0.1} />
            <path d={poly([P(g, a, Z, h), P(g, b, Z, h), P(g, b, Z - 0.08, h + 0.08), P(g, a, Z - 0.08, h + 0.08)])} fill="#D2C6AE" stroke={INK} strokeWidth={sw * 0.7} />
          </g>
        );
      })}
    </g>
  );
};

/** A footpath of packed earth: worn darker centre, scattered pebbles, edge stones, a few footprints, grass creeping in at the edges.
 *  `pts` = [X, Z, halfWidth] along the path from near to far. */
export const Footpath2D: React.FC<{g: Ground2D; pts: [number, number, number][]; seed?: number; col?: string}> = ({g, pts, seed = 4, col = '#B09A72'}) => {
  const L = pts.map(([x, z, w]) => P(g, x - w, z, 0)), R = pts.map(([x, z, w]) => P(g, x + w, z, 0));
  const C = pts.map(([x, z, w]) => P(g, x - w * 0.35, z, 0)), D = pts.map(([x, z, w]) => P(g, x + w * 0.3, z, 0));
  const d = 'M ' + L.map((p) => `${p[0]} ${p[1]}`).join(' L ') + ' ' + R.slice().reverse().map((p) => `L ${p[0]} ${p[1]}`).join(' ') + ' Z';
  const wear = 'M ' + C.map((p) => `${p[0]} ${p[1]}`).join(' L ') + ' ' + D.slice().reverse().map((p) => `L ${p[0]} ${p[1]}`).join(' ') + ' Z';
  const z0 = pts[0][1], z1 = pts[pts.length - 1][1];
  const at = (u: number) => { const f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i; return pts[i].map((v, j) => v + (pts[i + 1][j] - v) * k) as [number, number, number]; };
  void z0; void z1;
  return (
    <g>
      <path d={d} fill={col} />
      <TexPath d={d} name="dirt" s={0.5} o={0.55} blend="multiply" />
      <path d={wear} fill="#7A6448" opacity={0.25} />
      {/* soft edges where the grass meets the path */}
      <path d={'M ' + L.map((p) => `${p[0]} ${p[1]}`).join(' L ')} stroke="#6E7E48" strokeWidth={6} opacity={0.5} fill="none" strokeLinecap="round" />
      <path d={'M ' + R.map((p) => `${p[0]} ${p[1]}`).join(' L ')} stroke="#6E7E48" strokeWidth={6} opacity={0.5} fill="none" strokeLinecap="round" />
      {Array.from({length: 70}, (_, i) => {
        const u = Math.pow(h01(seed, i), 1.4), [x, z, w] = at(u), xx = x + (h01(seed, 100 + i) - 0.5) * w * 2.1;
        const s = toScreen(g, xx, z), r = (0.012 + 0.028 * h01(seed, 200 + i)) * s.ppm;
        return <ellipse key={i} cx={s.x} cy={s.y} rx={r} ry={r * 0.5} fill={['#8A8070', '#C8BCA4', '#6E665C', '#A89C86'][i % 4]} stroke={INK} strokeWidth={Math.max(0.3, r * 0.12)} opacity={0.9} />;
      })}
      {Array.from({length: 10}, (_, i) => {
        const u = 0.05 + i * 0.09, [x, z] = at(u), s = toScreen(g, x + (i % 2 ? 0.1 : -0.12), z);
        return <ellipse key={`fp${i}`} cx={s.x} cy={s.y} rx={0.055 * s.ppm} ry={0.02 * s.ppm} fill="#6E5A40" opacity={0.3} />;
      })}
      {/* edge stones laid along the sides */}
      {Array.from({length: 16}, (_, i) => {
        const u = 0.25 + (i + 0.5) / 16 * 0.75, [x, z, w] = at(u), sd = i % 2 ? 1 : -1, s = toScreen(g, x + sd * (w + 0.12), z), r = 0.13 * s.ppm;
        return <path key={`es${i}`} d={smoothBlob(s.x, s.y - r * 0.3, r, r * 0.5, seed + 300 + i, 7, 0.3)} fill={['#B8AC94', '#A0947E', '#C4B8A0'][i % 3]} stroke={INK} strokeWidth={Math.max(0.5, r * 0.08)} />;
      })}
    </g>
  );
};
