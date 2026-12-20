/* SIX-SHOT TEST (Ultra T23, 2026-12-20): six different, motivated camera moves on the Galilee shore, built only from the
   camera standard (CameraStd.ts) so it is the worked example to copy. The plan and its reasons are in SixShotPlan.ts;
   tools/qa_camera.ts checks them as numbers. Props: label (the move and its reason on screen), locked (no shake at all:
   used to tell the camera's own movement from the shake when a motion check complains). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {HeroSetShot} from '../sets/HeroSet';
import {heroSet} from '../sets';
import type {Char3} from '../Stylized3DEnvironment';
import {LampRig, LampstandStyle, lampLook, lampMannerisms} from '../Lampstand';
import {FISHERMAN, PETER_GOSPEL} from '../../lore/loreCast';
import {locoRig} from '../motion/Locomotion';
import {Plane, StdShot, dofChars} from './CameraStdKit';
import {depthOf} from './CameraStd';
import {SIMON, SIMON_FACE, SIX_DUR, T_SEE, sailAt, sixCam, walkerAt} from './SixShotPlan';

const INK = '#2E2A26';
/** gulls working over the fish: a flat layer that stays in its place in the world while the camera moves */
const Gulls: React.FC<{t: number}> = ({t}) => (
  <g>
    {[[-260, -40, 0.0], [-90, -150, 1.7], [60, 20, 3.1], [190, -110, 4.4], [310, 60, 0.9], [-170, 110, 2.6]].map(([x0, y0, ph], i) => {
      const a = t * (0.42 + i * 0.03) + ph, x = x0 + Math.cos(a) * 120, y = y0 + Math.sin(a * 1.3) * 46, w = 62 + (i % 3) * 8, flap = Math.sin(t * 2 * Math.PI * (1.6 + (i % 2) * 0.3) + ph), h = 14 + flap * 22;
      return <path key={i} d={`M ${x - w} ${y} Q ${x - w * 0.5} ${y - h} ${x} ${y} Q ${x + w * 0.5} ${y - h} ${x + w} ${y}`} fill="none" stroke={i % 2 ? '#F6F1E6' : '#E9E2D4'} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" style={{paintOrder: 'stroke'}} />;
    })}
  </g>
);

/** A Galilee boat coming in under sail, seen from its front quarter. Drawn at 100 px for a metre with (0, 0) on its
    waterline; colours already mixed toward the evening haze because it is 35 m out. One mast, a square sail, a steering
    oar at the stern (the 1986 Ginosar boat: about 8.2 m long, 2.3 m wide). */
const SailBoat: React.FC<{t: number}> = ({t}) => {
  const rock = Math.sin(t * 1.15) * 1.1, bob = Math.sin(t * 1.7) * 3, LINE = '#4A3F33', WOOD = '#8A6C4C', WOOD_D = '#6E5338', SAILC = '#EFE3C6', SAIL_D = '#D9C9A4';
  return (
    <g>
      {/* its reflection: a darker smear under the hull, a pale one under the sail */}
      <ellipse cx={0} cy={16} rx={232} ry={15} fill="#3E5E66" opacity={0.3} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-120 + i * 18 + Math.sin(t * 1.3 + i) * 8} y={34 + i * 26} width={240 - i * 36} height={9} rx={4} fill="#F3E6C8" opacity={0.2 - i * 0.035} />)}
      <g transform={`translate(0 ${bob.toFixed(2)}) rotate(${rock.toFixed(2)})`} stroke={LINE} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
        {/* the far side of the sail's yard ropes, then the sail */}
        <path d="M 0 -716 L -226 -150 M 0 -716 L 212 -148" fill="none" strokeWidth={2.5} opacity={0.75} />
        <path d="M -206 -676 L 208 -690 Q 232 -440 196 -214 Q 0 -168 -196 -204 Q -236 -430 -206 -676 Z" fill={SAILC} />
        <path d="M -206 -676 Q -236 -430 -196 -204 Q -150 -196 -112 -190 Q -150 -430 -126 -679 Z" fill={SAIL_D} stroke="none" opacity={0.8} />
        {[-126, -44, 40, 124].map((x, i) => <path key={i} d={`M ${x} ${-679 - i * 2.6} Q ${x * 1.13} -430 ${x * 0.95} ${-190 - Math.abs(x) * 0.1}`} fill="none" strokeWidth={2} opacity={0.5} />)}
        <path d="M -216 -678 L 218 -693" fill="none" strokeWidth={11} stroke={WOOD_D} />
        <path d="M -216 -678 L 218 -693" fill="none" strokeWidth={3} opacity={0.5} />
        {/* the mast (the part that shows under the sail), the hull, its wale, the stem and stern posts */}
        <path d="M -7 -206 L -6 -96 L 7 -96 L 6 -203 Z M -6 -690 L -5 -722 L 5 -722 L 6 -692 Z" fill={WOOD_D} />
        <path d="M -214 -104 C -150 -86 92 -86 200 -114 L 212 -64 C 150 -6 -120 -2 -204 -38 Z" fill={WOOD} />
        <path d="M -209 -80 C -146 -62 96 -62 205 -90" fill="none" strokeWidth={3} opacity={0.6} />
        <path d="M -214 -104 L -238 -184 L -220 -188 L -196 -99 Z" fill={WOOD_D} />
        <path d="M 200 -114 L 214 -158 L 228 -154 L 212 -92 Z" fill={WOOD_D} />
        <path d="M 196 -120 L 252 14" fill="none" strokeWidth={7} stroke={WOOD_D} />
        {/* two men aboard, only heads and shoulders above the side */}
        {[[-92, '#5B4632'], [118, '#4E3C2C']].map(([x, c], i) => <g key={i} stroke="none"><ellipse cx={x as number} cy={-128} rx={15} ry={17} fill={c as string} /><path d={`M ${(x as number) - 26} -92 Q ${x} -126 ${(x as number) + 26} -92 Z`} fill="#B8A88A" /></g>)}
      </g>
      {/* the water she pushes aside */}
      <path d={`M -236 4 Q -214 ${-12 + Math.sin(t * 3) * 3} -188 2 M -252 16 Q -214 4 -170 14 M 150 12 Q 200 2 246 14`} fill="none" stroke="#FFF6DE" strokeWidth={5} strokeLinecap="round" opacity={0.9} />
    </g>
  );
};

export const SixShotTest: React.FC<{label?: boolean; locked?: boolean}> = ({label = true, locked = false}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = Math.min(SIX_DUR - 1e-3, frame / fps);
  const C = sixCam(t, fps, {locked}), cam = C.cam, def = heroSet('galileeShore' as never);
  const mann = React.useMemo(() => lampMannerisms(21, -1, SIX_DUR + 2, {situation: 'waiting', busy: [[13.4, 19.8]], beard: true}), []);
  // Simon stands at the water facing the sail; he is drawn from the front or from behind by where the camera is
  const vx = cam.pos[0] - SIMON[0], vz = cam.pos[2] - SIMON[2], vl = Math.hypot(vx, vz) || 1, front = (vx * SIMON_FACE[0] + vz * SIMON_FACE[1]) / vl;
  const side = (vx * SIMON_FACE[1] - vz * SIMON_FACE[0]) / vl, back = front < 0, turn = Math.max(-0.55, Math.min(0.55, (back ? 1 : -1) * side * 0.9));
  const W = walkerAt(t), SA = sailAt(t);
  let chars: Char3[] = [
    {id: 'simon', pos: SIMON, render: (p) => <LampstandStyle><LampRig {...p} look={lampLook(PETER_GOSPEL)} t={t} seed={21} holy shadow={false} back={back} turn={turn} lookX={back ? 0 : turn * 0.6}
      mann={back ? undefined : mann} autoPose={false} acting={[[-1, 'peaceful'], [14.3, 'curious'], [T_SEE - 0.15, 'wonder']] as never} /></LampstandStyle>},
    {id: 'andrew', pos: W.pos, render: (p) => {
      const lr = locoRig(W.f, {scale: p.scale, groundY: p.y, originX: 0, front: true}), ft = lr.life.feet, kf = 0.1;
      const feet = {...ft, l: {...ft.l, fwd: ft.l.fwd * kf}, r: {...ft.r, fwd: ft.r.fwd * kf}, armL: ft.armL * 0.4, armR: ft.armR * 0.4, travel: 1};
      const walk = {pose: 'idle', weight: false, headAdd: [lr.headAdd[0] * kf, lr.headAdd[1]], pitch: lr.pitch, life: {...lr.life, feet}} as Record<string, unknown>;
      return <LampstandStyle><LampRig {...p} look={lampLook(FISHERMAN)} t={t} seed={8} shadow={false} autoPose={false} {...walk} /></LampstandStyle>;
    }},
  ];
  if (C.dof && C.lens) chars = dofChars(chars, C.raw, {fStop: C.lens.fStop, focusAt: C.lens.focus});
  const setBlur = C.dof && C.shot.lensBg ? C.dof.blurAt(depthOf(C.raw, C.shot.lensBg)) : 0;
  return (
    <AbsoluteFill style={{background: '#1a1715'}}>
      <StdShot roll={C.roll} blur={C.blur} id="six">
        <HeroSetShot def={def} angle="roof" hour="golden" t={t} camera={cam} characters={chars} setBlur={setBlur}>
          {/* flat painted layers that keep their place in the world: drawn by the same camera as the set */}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <Plane cam={cam} anchor={SA.boat} pxPerM={100} blur={C.dof ? C.dof.blurAt(depthOf(C.raw, SA.boat)) : 0}><SailBoat t={t} /></Plane>
            <Plane cam={cam} anchor={SA.birds} pxPerM={100} blur={C.dof ? C.dof.blurAt(depthOf(C.raw, SA.birds)) : 0}><Gulls t={t} /></Plane>
          </svg>
        </HeroSetShot>
      </StdShot>
      {label && (
        <div style={{position: 'absolute', left: 64, top: 170, width: 860, fontFamily: 'Montserrat, Arial, sans-serif', color: '#FFFFFF', textShadow: `0 0 6px ${INK}, 0 2px 0 ${INK}, 2px 0 0 ${INK}, -2px 0 0 ${INK}, 0 -2px 0 ${INK}`}}>
          <div style={{fontSize: 40, fontWeight: 800, letterSpacing: 1}}>{C.shot.id.toUpperCase()}</div>
          <div style={{fontSize: 25, fontWeight: 600, lineHeight: 1.22, marginTop: 6}}>{C.shot.why}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
