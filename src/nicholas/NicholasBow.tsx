/* THE FATHER'S BOW, SEEN FROM THE SIDE (owner 2026-12-22: "when the father falls ... and bends down to his face can you make
   it more realistic in the way he bends over since his body looks a bit boxed").

   WHY A DRAWING OF ITS OWN: the rig draws every person from the FRONT. Its "side view" bow turns that front drawing on its
   side, so a bowing man was a flat slab lying down with his face to the lens, both shoulders one above the other. A man who
   kneels and bows is one of the few poses that only reads from the side, so here he is drawn from the side, as a small rig of
   his own: the same sizes as the Person rig (400 units = 1 m; hip to shoulder 169, shoulder to the middle of the head 140,
   upper arm 98, forearm 92), the same colours, ink line and one shadow tone.

   HOW HE BENDS (`fold` 0 = on his knees, upright; 1 = his forehead on the ground):
     - the hips go BACK and down onto the heels as the trunk comes forward (nobody folds over fixed hips: he would tip over);
     - the trunk is ONE piece of cloth whose back grows rounder the deeper he bows (a spine bends, a board does not);
     - the head goes on down after the shoulders have nearly stopped (the neck gives last): the brow lands on the ground;
     - the hands go to the ground FIRST and take his weight: each arm is solved from the shoulder to a hand that stays put;
     - the beard and the hem lag and settle.
   He faces LEFT. Origin: the point where his knees touch the ground. Give `s` = screen px per rig unit. */
import React from 'react';

const INK = '#1B1611';
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (x: number) => { const k = c01(x); return k * k * (3 - 2 * k); };
type Pt = [number, number];
const rot = (p: Pt, deg: number): Pt => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
/** two-bone solve: the elbow of an arm from `a` to `b` (bones l1, l2), bent to the side `sd` */
const elbowOf = (a: Pt, b: Pt, l1: number, l2: number, sd: 1 | -1): Pt => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(20, Math.min(l1 + l2 - 1, Math.hypot(dx, dy)));
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
  return [a[0] + ux * k - uy * h * sd, a[1] + uy * k + ux * h * sd];
};

/** a hand can only be where the arm reaches: pull the wrist `g` in to `reach` from the shoulder `a` (arms never stretch) */
const inReach = (a: Pt, g: Pt, reach = 184): Pt => { const d = Math.hypot(g[0] - a[0], g[1] - a[1]); return d <= reach ? g : [a[0] + ((g[0] - a[0]) * reach) / d, a[1] + ((g[1] - a[1]) * reach) / d]; };

export type BowLook = {skin: string; skinShade: string; robe: string; robeShade: string; belt: string; hair: string; beard: string; stripe?: string; /** the leather of his shoes */ feet?: string;
  /** the lighter hair of his moustache and the light strands of his beard (the front rig mixes the beard's colour with white) */ beardLight?: string};
export type BowPose = {
  /** 0 = kneeling upright .. 1 = the brow on the ground */
  fold: number;
  /** his hands: 0 = hanging by his thighs .. 1 = flat on the ground in front of him */
  hands?: number;
  /** a sob: the shoulders jump (rig units) */
  shake?: number;
  /** breathing 0..1..0 */
  breath?: number;
  /** eyes: 0 open .. 1 shut */
  eyes?: number;
  /** the hem and the beard swing (degrees, + = still travelling forward) */
  lag?: number;
  /** tears on his cheek */
  tears?: boolean;
};
/** where his parts are for a pose (his own units; the scene uses them to aim a hand or the camera at him) */
export const bowPoints = (pose: BowPose) => {
  const f = c01(pose.fold), late = ease((f - 0.45) / 0.55), sh = pose.shake ?? 0, br = pose.breath ?? 0;
  const H: Pt = [mix(26, 74, ease(f / 0.8)), mix(-124, -98, ease(f / 0.8))];          // the hips: back and down onto the heels
  const th = mix(5, 69, ease(f)) + 6 * late;                                           // the trunk's lean from upright (degrees)
  const S: Pt = add(H, rot([0, -165 - 2 * br + sh], -th));                             // the base of the neck
  const ph = th + mix(4, 40, late) + mix(0, 6, f);                                     // the head's lean: the neck gives last (the BROW meets the ground, not the nose)
  const C0: Pt = add(S, rot([0, -136], -ph));
  const C: Pt = [C0[0], Math.min(C0[1], -131)];                                        // the head rests ON the ground, never in it
  return {H, th, S, ph, C, crown: add(C, rot([0, -152], -ph)) as Pt, back: add(H, rot([62, -96], -th)) as Pt, shoulder: add(S, rot([10, 26], -th)) as Pt};
};

/** where the beard's front edge (right under the moustache: a full beard shows no chin) and its back edge (where the hair comes down behind the
    ear: hair and beard meet there, as they do from the front) meet the head's outline, in the head's own frame */
const JF: Pt = [-120.2, 62], JB: Pt = [89.7, 110];
/** the beard ON the face (head's frame; it is clipped to the head): the sideburn in front of the ear, the cheek line, the chin, the jaw */
const JAW = 'M 24 -60 C 4 -36, -6 -4, -4 26 C -22 50, -48 62, -74 56 L -128 56 L -170 200 L 130 200 L 130 40 L 46 -20 Z';

export const BowedFather: React.FC<{x: number; y: number; s: number; pose: BowPose; look: BowLook; id?: string}> = ({x, y, s, pose, look, id = 'bow'}) => {
  const light = look.beardLight ?? '#B6B1AB';
  const f = c01(pose.fold), hk = c01(pose.hands ?? 1), lag = pose.lag ?? 0, eyes = c01(pose.eyes ?? 1);
  const {H, th, S, ph, C} = bowPoints(pose);
  const bulge = mix(54, 76, ease(f));                                                  // how far the back rounds out
  /* ---- the near arm: shoulder -> elbow -> a hand that lies flat on the ground beside his head ---- */
  const A: Pt = add(S, rot([8, 30], -th));
  const hang: Pt = add(A, [-14, 176]);
  // the wrist: it goes for the ground ahead of him at once, the arm at full stretch, and touches down when the shoulder has come low enough (about three quarters of the way)
  const groundX = A[0] - 66, G: Pt = inReach(A, [mix(hang[0], groundX, ease(hk)), mix(hang[1], -11, ease(hk))]);
  const E = elbowOf(A, G, 98, 92, -1);                                                  // the elbow bends BACK, toward his knees
  const armD = `M ${A[0]} ${A[1]} L ${E[0]} ${E[1]} L ${G[0]} ${G[1]}`;
  const handFlat = ease((G[1] + 90) / 76);                                             // the hand turns flat to the ground as it comes down onto it
  const fa = (Math.atan2(G[1] - E[1], G[0] - E[0]) * 180) / Math.PI;                    // the forearm's direction
  const handRot = mix(fa, 180, handFlat) - 180;                                        // flat on the ground it points forward (left). The hand is drawn pointing +x and MIRRORED, so its palm stays down
  /* ---- the far arm: a little of it shows past the head, its hand on the ground further on ---- */
  const A2: Pt = add(A, [-10, -6]), G2: Pt = inReach(A2, [mix(hang[0] - 20, groundX - 36, ease(hk)), mix(hang[1], -9, ease(hk))]), E2 = elbowOf(A2, G2, 98, 92, -1);
  /* ---- the lower body: thighs and shins under the robe, the hem pooled on the ground behind ---- */
  const fT: Pt = add(H, [-40, -4]), bT: Pt = add(H, [46, 0]);
  const lower = `M -18 0 C -30 -26, ${fT[0] - 22} ${fT[1] + 44}, ${fT[0]} ${fT[1]} L ${bT[0]} ${bT[1]} C ${bT[0] + 40} ${bT[1] + 22}, ${132 + lag} -52, ${134 + lag * 1.5} -10 Q ${136 + lag * 1.5} 2 122 2 L -10 2 Q -20 2 -18 0 Z`;
  /* ---- the trunk (its own frame: hips at 0,0, the neck at 0,-165; his back is +x) ---- */
  const trunk = `M -46 10 C -58 -44, -60 -108, -44 -150 C -36 -176, 12 -186, 36 -166 C ${bulge + 4} -132, ${bulge + 8} -50, 50 12 C 20 22, -20 22, -46 10 Z`;
  const trunkShade = `M -46 10 C -58 -44, -60 -108, -44 -150 C -30 -110, -28 -40, -18 16 C -30 16, -40 14, -46 10 Z`;
  const fold1 = `M 18 -140 C ${bulge - 16} -110, ${bulge - 12} -60, 30 -8`;
  const hand = (g: Pt, r: number, far: boolean) => (
    <g transform={`translate(${g[0]} ${g[1]}) rotate(${r}) scale(-1 1)`}>
      {/* a hand seen from its thumb side: the wrist, the heel of the palm, the knuckles, the fingers lying together, the thumb along them */}
      <path d="M -4 -15 C 12 -19, 30 -18, 44 -13 C 58 -9, 72 -6, 80 -1 C 85 3, 82 9, 74 10 C 56 12, 20 13, -4 12 Z" fill={far ? look.skinShade : look.skin} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      {!far && <path d="M 14 2 C 26 -2, 40 0, 50 6 C 54 10, 48 14, 40 13 C 30 12, 20 10, 14 2 Z" fill={look.skin} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />}
      {!far && <path d="M 46 -7 C 58 -4, 68 -1, 76 3" fill="none" stroke={look.skinShade} strokeWidth={3.5} strokeLinecap="round" />}
    </g>
  );
  const sleeve = (d: string, far: boolean) => (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={far ? 50 : 56} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={far ? look.robeShade : look.robe} strokeWidth={far ? 38 : 44} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(4)})`}>
      <defs>
        <clipPath id={`${id}hd`}><ellipse cx={0} cy={0} rx={134} ry={152} /></clipPath>
        <clipPath id={`${id}jw`}><path d={`M 0 0 L ${JF[0] * 2} ${JF[1] * 2} L -200 320 L 200 320 L ${JB[0] * 2} ${JB[1] * 2} Z`} /></clipPath>
        <clipPath id={`${id}gr`}><rect x={-3000} y={-3000} width={6000} height={3002} /></clipPath>
        <filter id={`${id}sb`} x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation={9} /></filter>
      </defs>
      {/* his shadow on the ground: under the knees and shins, and under the head and hands once they are down */}
      <ellipse cx={52} cy={6} rx={112} ry={15} fill="#06050A" opacity={0.5} filter={`url(#${id}sb)`} />
      <ellipse cx={mix(-60, -190, f)} cy={6} rx={mix(40, 150, f)} ry={13} fill="#06050A" opacity={0.42 * f} filter={`url(#${id}sb)`} />
      {/* the far arm and its hand */}
      {hk > 0.02 && <g opacity={1}>{sleeve(`M ${A2[0]} ${A2[1]} L ${E2[0]} ${E2[1]} L ${G2[0]} ${G2[1]}`, true)}{hand(G2, handRot, true)}</g>}
      {/* his feet behind him, in their soft leather shoes: the toes bent under on the stones, the heels up, the worn soles toward us */}
      {[10, 0].map((dx, i) => (
        <g key={i} transform={`translate(${116 + dx} ${-3 - i}) scale(1.25)`}>
          <path d="M -14 2 C -18 -18, -6 -35, 10 -35 C 25 -35, 31 -22, 31 -10 C 37 -6, 41 0, 37 4 C 24 6, -2 6, -14 2 Z" fill={i ? look.feet ?? '#6A4A2E' : '#4E3620'} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
          {i === 1 && <path d="M 22 -30 C 29 -24, 30 -14, 30 -8 C 34 -5, 37 -1, 35 3" fill="none" stroke="#3A2414" strokeWidth={5} strokeLinecap="round" opacity={0.8} />}
          {i === 1 && <path d="M -13 -8 C -6 -12, 2 -13, 8 -11" fill="none" stroke="#3A2414" strokeWidth={3.5} strokeLinecap="round" opacity={0.8} />}
        </g>
      ))}
      {/* the robe over thighs and shins */}
      <path d={lower} fill={look.robe} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M 20 0 C 60 -10, 100 -14, ${130 + lag} -12 Q ${136 + lag} 2 122 2 L 6 2 Z`} fill={look.robeShade} opacity={0.7} />
      <path d={`M ${bT[0] - 8} ${bT[1] + 14} C ${bT[0] + 20} ${bT[1] + 34}, 108 -44, ${118 + lag} -14`} fill="none" stroke={look.robeShade} strokeWidth={7} strokeLinecap="round" opacity={0.8} />
      <path d={`M ${fT[0] + 12} ${fT[1] + 30} C ${fT[0] + 6} ${fT[1] + 56}, 2 -36, 8 -8`} fill="none" stroke={look.robeShade} strokeWidth={6} strokeLinecap="round" opacity={0.6} />
      {/* the trunk: one piece of cloth, the back rounded */}
      <g transform={`translate(${H[0]} ${H[1]}) rotate(${-th})`}>
        <path d={trunk} fill={look.robe} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d={trunkShade} fill={look.robeShade} opacity={0.75} />
        <path d={fold1} fill="none" stroke={look.robeShade} strokeWidth={6} strokeLinecap="round" opacity={0.6} />
        {look.stripe && <path d={`M 2 -172 C ${bulge * 0.5} -120, ${bulge * 0.52} -50, 14 6`} fill="none" stroke={look.stripe} strokeWidth={9} strokeLinecap="round" opacity={0.75} />}
        {/* the belt, round the waist */}
        <path d="M -50 -6 C -20 4, 24 6, 52 -2 L 52 12 C 24 20, -20 18, -48 9 Z" fill={look.belt} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
      {/* the head, from the side (its own frame: the middle of the head at 0,0, the crown up, the face toward -x); nothing of it goes into the ground */}
      <g clipPath={`url(#${id}gr)`}><g transform={`translate(${C[0]} ${C[1]}) rotate(${-ph})`}>
        {/* THE SAME MAN AS FROM THE FRONT (owner 2026-12-23: "if he looks different ... try to make minor changes to get him to look how he's supposed
            to look"). From the front his beard starts AT THE EARS and covers the whole jaw. Here it hung only from under the chin, behind the head:
            the jaw was bare skin, and with his head down that bare jaw was the biggest shape in the picture (a bald, beardless man). So the beard is
            now two parts of one beard: the part ON the face (ear, jaw, chin: fixed to the head) and the part that hangs (it swings).
            The head's outline is left open along the jaw so the two parts join without a line; a line of its own closes the jaw where the hanging
            part has swung away. */}
        <ellipse cx={0} cy={0} rx={135} ry={153} fill="none" stroke={INK} strokeWidth={8} clipPath={`url(#${id}jw)`} />
        {/* the beard hangs from the jaw: it swings a little behind the head's own turn */}
        <g transform={`rotate(${mix(0, 34, ease(f)) + lag * 1.2} -40 70)`}>
          <path d="M 30 44 C 10 70, -50 96, -112 76 C -132 118, -112 196, -66 214 C -24 206, 24 150, 44 70 Z" fill={look.beard} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M -70 110 C -74 150, -68 180, -60 200 M -30 104 C -34 140, -28 168, -20 184 M 6 90 C 4 120, 8 140, 14 152" fill="none" stroke={light} strokeWidth={4.5} strokeLinecap="round" opacity={0.5} />
        </g>
        {/* the skull and the face */}
        <ellipse cx={0} cy={0} rx={132} ry={150} fill={look.skin} />
        <g clipPath={`url(#${id}hd)`}>
          {/* the cheek's shadow side (toward the back of the jaw) and the hollow under the cheekbone */}
          <path d="M 60 150 C 20 120, 10 70, 30 30 L 140 30 L 140 160 Z" fill={look.skinShade} opacity={0.5} />
          <path d="M -58 40 C -40 56, -16 60, 6 50" fill="none" stroke={look.skinShade} strokeWidth={9} strokeLinecap="round" opacity={0.55} />
          {/* the beard on the face: down in front of the ear, forward under the cheekbone to the corner of the mouth, the chin, the whole jaw */}
          <path d={JAW} fill={look.beard} />
          <path d="M 30 66 C 32 92, 40 110, 50 124 M -14 74 C -18 102, -14 126, -6 144 M -62 80 C -72 102, -76 122, -72 138" fill="none" stroke={light} strokeWidth={4.5} strokeLinecap="round" opacity={0.5} />
          {/* the hair: a cap over the crown and down the back of the head to the nape, a ragged fringe on the brow */}
          <path d="M -128 -62 L -100 -84 L -90 -56 L -62 -86 L -50 -54 L -20 -80 L -8 -44 L 22 -62 C 26 -30, 40 -8, 62 2 C 64 40, 70 80, 96 120 L 160 120 L 160 -170 L -150 -170 Z" fill={look.hair} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M -40 -150 C 0 -110, 20 -80, 24 -60 M 40 -160 C 70 -110, 80 -50, 76 0 M 100 -120 C 116 -70, 116 -10, 104 50" fill="none" stroke="#5E5852" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
        </g>
        <path d={`M ${JF[0]} ${JF[1]} A 132 150 0 1 1 ${JB[0]} ${JB[1]}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        {/* the beard's own edge on the face: the cheek line (behind the ear the hair's edge closes it) */}
        <path d="M 24 -58 C 4 -36, -6 -4, -4 26 C -22 50, -48 62, -74 56" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {/* the ear */}
        <ellipse cx={34} cy={18} rx={22} ry={33} fill={look.skin} stroke={INK} strokeWidth={6.5} />
        <path d="M 30 2 C 44 8, 44 26, 32 34" fill="none" stroke={look.skinShade} strokeWidth={5} strokeLinecap="round" />
        {/* the brow (drawn up at its inner end: grief), the eye, the lines at its corner */}
        <path d="M -112 -34 C -92 -46, -66 -44, -44 -30" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
        {eyes > 0.6
          ? <path d="M -100 -2 C -90 8, -72 9, -60 0" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          : <g><ellipse cx={-80} cy={-2} rx={17} ry={mix(21, 6, eyes)} fill={INK} /><circle cx={-85} cy={-8} r={5} fill="#FFFFFF" opacity={1 - eyes} /></g>}
        <path d="M -40 -8 l 16 -7 M -38 4 l 17 3" fill="none" stroke={look.skinShade} strokeWidth={4} strokeLinecap="round" />
        {pose.tears && <path d="M -78 14 C -84 26, -84 36, -76 38 C -68 36, -70 26, -78 14 Z" fill="#DCEBFF" stroke="#8FA8D0" strokeWidth={2.5} />}
        {/* the nose (long), and the moustache over a closed mouth */}
        <path d="M -126 -6 C -146 6, -160 30, -148 40 C -138 46, -126 42, -122 34" fill={look.skin} stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -140 50 C -120 40, -92 42, -72 56 C -86 72, -120 74, -138 62 Z" fill={light} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g></g>
      {/* the near shoulder and arm, over the trunk; the hand on the ground */}
      {hand(G, handRot, false)}
      {sleeve(armD, false)}
      <path d={`M ${A[0]} ${A[1] - 4} L ${E[0]} ${E[1]}`} fill="none" stroke={look.robeShade} strokeWidth={10} strokeLinecap="round" opacity={0.35} />
    </g>
  );
};
