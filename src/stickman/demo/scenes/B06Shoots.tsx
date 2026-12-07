/* b06 "finds it in his potatoes. He shoots it." — MURK looks down (eyes lead, head follows), snaps ANGRY on "shoots":
   a smoke puff off to the side + camera shake; nothing is shown hurt (truth + taste rule). Fast-moving puff uses
   MotionBlur/SpeedLines by measured px/frame, and dust KICKS UP behind his stamping foot. */
import React from 'react';
import {TimeSky, Ridges} from '../../../fx/Sky';
import {DirtGround, GrassField} from '../../engine/Terrain';
import {faceY} from './shared';
import {Stick} from '../../Stick';
import {MURK} from '../../cast';
import {CameraRig} from '../../engine/CameraRig';
import {DepthStage, RimLit, FgFrame} from '../../engine/DepthStage';
import {CastShadow, ContactShadow} from '../../engine/Shadows';
import {KickUp} from '../../engine/Speed';
import type {BeatProps} from '../../timeline';

const L = {angleDeg: 140, color: '#FFE7B0', elevDeg: 40, tone: 'day' as const};

export const B06Shoots: React.FC<BeatProps> = ({t, beat, w}) => {
  const shoots = w('shoots', beat.start), pot = w('potatoes', beat.start);
  const ground = 1720, x = 470, top = 1180;
  const surf = `M -200 ${top} H 1300 V 2200 H -200 Z`;
  const man = (
    <Stick look={MURK} x={0} y={0} scale={0.95} t={t} snap
      expressions={[[0, 'curious'], [pot, 'confused'], [shoots, 'angry']]} poses={[[0, 'idle'], [pot, 'hips'], [shoots, 'point']]} lookY={t < shoots ? 0.6 : 0} lookX={t < shoots ? 0 : 0.6} />
  );
  const puffK = t - shoots;
  return (
    <CameraRig t={t} base={{x: 540, y: 1200, z: 1.08}} moves={[{kind: 'push', t0: beat.start, t1: shoots}, {kind: 'punch', t: shoots, to: [520, faceY(MURK, ground, 0.95) + 80], z: 1.15}, {kind: 'shake', t: shoots, amp: 16}]}>
      <DepthStage t={t} id="b06" light={L} shadow="foliage" surfaces={surf}
        bg={<g><TimeSky tod="day" t={t} horizon={1180} sunX={200} sunY={420} /><Ridges y={top} near="#55703C" haze="#D5E4EA" sunX={200} /></g>}
        stage={
          <g>
            <GrassField t={t} top={top} seed={6} wind={4} lightFrom="left" />
            <DirtGround top={1500} seed={2} ruts={false} />
            {Array.from({length: 6}, (_, i) => <ellipse key={i} cx={110 + i * 170} cy={1640 + (i % 2) * 90} rx={70} ry={22} fill="#4E3A26" opacity={0.7} />)}
            <CastShadow clip={surf} feet={[x, ground]} sunElevDeg={L.elevDeg} azimuthDeg={L.angleDeg} id="b06c">{man}</CastShadow>
            <ContactShadow x={x} y={ground} width={170} id="b06k" />
            <g transform={`translate(${x} ${ground})`}><RimLit light={L} id="b06r">{man}</RimLit></g>
            <KickUp t={t} t0={shoots} x={x - 30} y={ground} dir={-1} kind="dust" pxPerM={260} />
            {puffK > 0 && puffK < 1.2 && <circle cx={980 + puffK * 60} cy={1380 - puffK * 120} r={30 + puffK * 90} fill="#EDEAE4" opacity={0.85 * (1 - puffK / 1.2)} style={{filter: 'blur(6px)'}} />}
          </g>
        }
        fg={<FgFrame side="left" kind="plant" />}
      />
    </CameraRig>
  );
};
