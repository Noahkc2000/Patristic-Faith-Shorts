/* QA composition for the T4 camera kit (2026-12-18) — composition id `CameraUpgradeTest` (register it in src/Root.tsx:
     import {CameraUpgradeTest} from './engine/camera/CameraUpgradeTest';
     <Composition id="CameraUpgradeTest" component={CameraUpgradeTest} durationInFrames={300} fps={FPS} width={W} height={H} />
   Render stills with --gl=swangle in the cloud (--gl=angle on the PC).

   PANEL A (top-left, live 3D at half size): 0–6.5 s the CameraOperator FOLLOWS Peter walking along Solomon's Porch —
     dead zone (green), soft zone (yellow), the target screen point (cross), look-ahead + lead room (he sits on the LEFT third
     because he walks RIGHT), handheld sway; the caption band is drawn red so we can see the face never enters it.
     7–10 s: a DOLLY-ZOOM 28 → 85 mm on him (he stays the same size; the colonnade crowds in behind him).
   PANEL B (top-right): the shake profiles by cause, plotted over a 4 s window with a moving cursor.
   PANEL C (bottom-left): the blocking diagram of the John 21 demo plan with its 180° line + the live checker output for the
     planted mistakes (LINE, JUMPCUT) — DEMO_BAD — and the corrected plan's result.
   PANEL D (bottom-right): move curves (film / + anticipation / + settle) and the lens table (mm → fov, DOF blur). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ActingPerson} from '../FacialActingController';
import {PETER_GOSPEL} from '../../lore/loreCast';
import {Stylized3DEnvironment} from '../Stylized3DEnvironment';
import {PorchSet} from '../Stylized3DDemo';
import {CameraFrame} from './CameraFrame';
import {operateDebug} from './CameraOperator';
import {dollyZoom, moveCurve} from './Moves';
import {SHAKE_LIBRARY, ShakeLayer, shake3} from './Shake';
import {BlockingDiagram} from './BlockingDiagram';
import {checkContinuity} from './Continuity';
import {DEMO_BAD, DEMO_GOOD} from './SamplePlan';
import {V3, dofBlurPx, fovFromMM} from './Lens';

const FONT = 'Montserrat, Arial';
/* Peter's walk: 0.5 s ramp up, 1 m/s, 0.5 s ramp down; −3 → +3 m along z = −1 over 6.5 s */
const WALK_T = 6.5, RAMP = 0.5;
const walkX = (t: number) => {
  const v = 1, tt = Math.max(0, Math.min(WALK_T, t));
  if (tt < RAMP) return -3 + (0.5 * v * tt * tt) / RAMP;
  if (tt > WALK_T - RAMP) { const r = WALK_T - tt; return 3 - (0.5 * v * r * r) / RAMP; }
  return -3 + (v * RAMP) / 2 + v * (tt - RAMP);
};
const eyes = (t: number): V3 => [walkX(t), 1.6, -1.0];

const Plot: React.FC<{x: number; y: number; w: number; h: number; t: number; layer: ShakeLayer; label: string}> = ({x, y, w, h, t, layer, label}) => {
  const span = 4, t0 = Math.max(0, t - span * 0.75);
  const N = 120;
  const pts = (k: 'yaw' | 'pitch' | 'roll', scale: number) => Array.from({length: N + 1}, (_, i) => {
    const tt = t0 + (i / N) * span;
    const s = shake3(tt, [layer]);
    return `${(x + (i / N) * w).toFixed(1)},${(y + h / 2 - Math.max(-1, Math.min(1, s[k] * scale)) * (h / 2 - 4)).toFixed(1)}`;
  }).join(' ');
  const cx = x + ((t - t0) / span) * w;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#FBF7EE" stroke="#C9BFA8" />
      <polyline points={pts('yaw', 1)} fill="none" stroke="#1F3A93" strokeWidth={2} />
      <polyline points={pts('pitch', 1)} fill="none" stroke="#B3142A" strokeWidth={2} />
      <polyline points={pts('roll', 0.5)} fill="none" stroke="#5E8C3A" strokeWidth={1.5} />
      <line x1={cx} y1={y} x2={cx} y2={y + h} stroke="#16110C" strokeWidth={1.5} />
      <text x={x + 6} y={y + 16} fontFamily={FONT} fontWeight={800} fontSize={14} fill="#16110C">{label}</text>
    </g>
  );
};

export const CameraUpgradeTest: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const following = t < 7;
  const op = operateDebug(t, {
    t0: 0, subject: eyes, gaze: () => [1, 0, 0], H: 2.9, yaw: 16, elev: 4, mm: 35, screen: {y: 0.3}, lead: 0.13,
    deadZone: {w: 0.08, h: 0.06}, softZone: {w: 0.55, h: 0.4}, damping: {x: 0.6, y: 0.5}, handheld: 0.5, seed: 'opdemo',
  });
  const dz = dollyZoom(t, {t0: 7.3, t1: 9.6, frame: {h: eyes(10), H: 1.25, faceY: 620, yaw: 18, elev: 3}, fromMM: 28, toMM: 85});
  const cam = following ? op.cam : {...dz, roll: 0};
  const walking = t > 0.15 && t < WALK_T - 0.15;
  const bad = checkContinuity(DEMO_BAD), good = checkContinuity(DEMO_GOOD);
  const lines = bad.findings.filter((x) => x.level !== 'INFO').slice(0, 5);
  const LENS_ROWS = [18, 24, 35, 50, 65, 85, 135];
  return (
    <AbsoluteFill style={{background: '#EFE6D2'}}>
      {/* PANEL A — live 3D at half size */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(0.5)', transformOrigin: '0 0', overflow: 'hidden'}}>
        <CameraFrame roll={cam.roll}>
          <Stylized3DEnvironment t={t} camera={cam} light={{keyDir: [-0.6, 0.55, 0.5], fog: ['#D8C4A2', 12, 35], bg: '#D8C4A2'}} set={<PorchSet />}
            characters={[{id: 'peter', pos: [walkX(t), 0, -1.0], render: (p) => <ActingPerson {...p} look={PETER_GOSPEL} t={t} seed={204} walking={walking} walkSpeed={walking ? 400 : 0} acting={[[-1, 'neutral']]} aim={[0.6, 0]} />}]} />
        </CameraFrame>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <rect x={0} y={0.62 * 1920} width={1080} height={0.1 * 1920} fill="#B3142A" opacity={0.18} />
          {[1, 2].map((k) => <line key={k} x1={(1080 * k) / 3} y1={0} x2={(1080 * k) / 3} y2={1920} stroke="#fff" strokeOpacity={0.35} strokeWidth={2} />)}
          {following && <>
            <rect x={op.debug.softZonePx.x} y={op.debug.softZonePx.y} width={op.debug.softZonePx.w} height={op.debug.softZonePx.h} fill="none" stroke="#E8B422" strokeWidth={4} strokeDasharray="14 10" />
            <rect x={op.debug.deadZonePx.x} y={op.debug.deadZonePx.y} width={op.debug.deadZonePx.w} height={op.debug.deadZonePx.h} fill="#2ECC40" fillOpacity={0.12} stroke="#2ECC40" strokeWidth={4} />
            <path d={`M${op.debug.screenX - 24},${op.debug.screenY} h48 M${op.debug.screenX},${op.debug.screenY - 24} v48`} stroke="#2ECC40" strokeWidth={5} />
          </>}
          <rect x={0} y={1750} width={1080} height={170} fill="#16110C" opacity={0.75} />
          <text x={30} y={1815} fontFamily={FONT} fontWeight={800} fontSize={44} fill="#fff">{following ? 'OPERATOR FOLLOW · lead room · look-ahead' : 'DOLLY-ZOOM 28 → 85 mm'}</text>
          <text x={30} y={1880} fontFamily={FONT} fontSize={36} fill="#E8B422">{`t ${t.toFixed(2)} s · ${Math.round(36 / 2 / Math.tan((cam.fov * Math.PI) / 360))} mm · roll ${cam.roll.toFixed(2)}°`}</text>
        </svg>
      </div>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={0} y={0} width={540} height={960} fill="none" stroke="#16110C" strokeWidth={3} />
        {/* PANEL B — shake profiles */}
        <text x={560} y={34} fontFamily={FONT} fontWeight={800} fontSize={24} fill="#16110C">SHAKE BY CAUSE (yaw · pitch · roll)</text>
        {([
          ['handheld', {profile: 'handheld'}], ['breath', {profile: 'breath'}], ['walk', {profile: 'walk', cadence: 1.8}],
          ['footstep', {profile: 'footstep', hits: [1, 2.2, 3.4, 4.6, 5.8, 7, 8.2, 9.4].map((at) => ({at, trauma: 0.8}))}],
          ['impact', {profile: 'impact', hits: [{at: 1.5, trauma: 0.9}, {at: 6, trauma: 0.6}]}], ['quake', {profile: 'quake', from: 2, to: 8}],
          ['sea', {profile: 'sea'}], ['cart', {profile: 'cart'}],
        ] as [string, ShakeLayer][]).map(([name, L], i) => (
          <g key={name}>
            <Plot x={560} y={52 + i * 112} w={500} h={84} t={t} layer={L} label={name} />
            <text x={560} y={52 + i * 112 + 102} fontFamily={FONT} fontSize={12} fill="#4A3A2A">{SHAKE_LIBRARY[name as keyof typeof SHAKE_LIBRARY].freq}</text>
          </g>
        ))}
        {/* PANEL C — blocking + continuity */}
        <BlockingDiagram x={20} y={980} w={500} h={500} shots={DEMO_BAD} lines={[['peter', 'jesus']]} active={DEMO_BAD[Math.floor(t / 1.25) % DEMO_BAD.length].id} title="JOHN 21 — DEMO_BAD (2 planted mistakes)" />
        <text x={20} y={1510} fontFamily={FONT} fontWeight={800} fontSize={20} fill="#16110C">qa_continuity (bad plan):</text>
        {lines.map((l, i) => <text key={i} x={20} y={1540 + i * 26} fontFamily={FONT} fontSize={16} fill={l.level === 'FAIL' ? '#B3142A' : '#7A4A00'}>{`${l.level} ${l.code} ${l.shot}: ${l.msg}`.slice(0, 70)}</text>)}
        <text x={20} y={1700} fontFamily={FONT} fontWeight={800} fontSize={20} fill={good.findings.some((x) => x.level !== 'INFO') ? '#B3142A' : '#2E7D32'}>{`corrected plan: ${good.findings.filter((x) => x.level !== 'INFO').length} findings · ${good.budget.sizes.length} sizes · ${good.budget.angles.length} angles · ASL ${good.budget.asl} s`}</text>
        {/* PANEL D — move curves + lens table */}
        <text x={560} y={990} fontFamily={FONT} fontWeight={800} fontSize={22} fill="#16110C">MOVE CURVES (0 → 1)</text>
        <rect x={560} y={1000} width={500} height={300} fill="#FBF7EE" stroke="#C9BFA8" />
        {([['film', {ease: 'film'}, '#1F3A93'], ['+ anticipation 6 %', {ease: 'film', anticipation: 0.06}, '#B3142A'], ['+ settle 4 %', {ease: 'film', overshoot: 0.04}, '#5E8C3A'], ['expo (punch)', {ease: 'expo'}, '#8A5A00']] as const).map(([name, o, col], j) => (
          <g key={name}>
            <polyline fill="none" stroke={col} strokeWidth={3} points={Array.from({length: 101}, (_, i) => `${560 + i * 5},${1250 - moveCurve(i / 100, o) * 200}`).join(' ')} />
            <text x={575} y={1024 + j * 20} fontFamily={FONT} fontSize={15} fill={col}>{name}</text>
          </g>
        ))}
        <line x1={560 + ((t % 2) / 2) * 500} y1={1000} x2={560 + ((t % 2) / 2) * 500} y2={1300} stroke="#16110C" />
        <text x={560} y={1340} fontFamily={FONT} fontWeight={800} fontSize={22} fill="#16110C">LENS (9:16, FF on its side)</text>
        <text x={560} y={1368} fontFamily={FONT} fontWeight={700} fontSize={16} fill="#4A3A2A">mm · fov° · blur px at f/2.8 (focus 2 m): 1 m / 6 m behind</text>
        {LENS_ROWS.map((mm, i) => (
          <text key={mm} x={560} y={1396 + i * 26} fontFamily={FONT} fontSize={18} fill="#16110C">{`${String(mm).padStart(3)} mm · ${fovFromMM(mm).toFixed(1)}° · ${dofBlurPx(3, {mm, fStop: 2.8, focus: 2}).toFixed(1)} / ${dofBlurPx(8, {mm, fStop: 2.8, focus: 2}).toFixed(1)}`}</text>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
