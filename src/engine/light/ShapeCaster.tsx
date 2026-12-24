/* <ShapeCaster>: the invisible body that throws a person-shaped shadow (the maths and the rules: ./ShapedShadow.ts).
   It writes neither colour nor depth, so it is never seen; three.js still draws it into the key light's shadow map.
   A turned body plus an oval head, standing at the feet, its thin side toward the camera (the drawn figure is flat and
   faces the camera). No import from Stylized3DEnvironment, so the two files never load in a circle. */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {SHADOW_BODY, SHADOW_HEAD, BODY_DEPTH, HEAD_DEPTH, drawnHeight, type ShapedPose} from './ShapedShadow';
import type {V3} from './LightPlan3';

const ShowCtx = React.createContext(false);
/** never seen in a video; `show` (a test sheet only) paints the body red and see-through, to check it against the drawn figure */
const Unseen: React.FC = () => (React.useContext(ShowCtx)
  ? <meshBasicMaterial color="#FF2040" transparent opacity={0.4} depthWrite={false} side={THREE.DoubleSide} />
  : <meshBasicMaterial colorWrite={false} depthWrite={false} side={THREE.DoubleSide} />);

export const ShapeCaster: React.FC<ShapeCasterProps> = (p) => <ShowCtx.Provider value={!!p.show}><Caster {...p} /></ShowCtx.Provider>;
type ShapeCasterProps = {/** the feet, metres */ pos: V3; /** where the camera stands (the body's thin side turns to it) */ camPos: V3;
  /** the person's `height` (default 1.75) */ height?: number; /** or: how tall they are DRAWN, metres, when it is not a plain figure */ drawn?: number;
  pose?: ShapedPose; /** for 'lie': the floor spot [x, z] under the top of the drawn head (`lieHead`); the body is as long as feet to head */ head?: [number, number]; /** test sheets only: draw the body, red and see-through */ show?: boolean};
const Caster: React.FC<ShapeCasterProps> = ({pos, camPos, height = 1.75, drawn, pose = 'stand', head}) => {
  const shape = pose === 'lie' ? 'stand' : pose;
  const body = useMemo(() => new THREE.LatheGeometry(SHADOW_BODY[shape].map(([x, y]) => new THREE.Vector2(x, y)), 20), [shape]);
  const ball = useMemo(() => new THREE.SphereGeometry(1, 20, 14), []);
  const H = drawn ?? drawnHeight(height), hd = SHADOW_HEAD[shape];
  if (pose === 'lie') {
    // feet at `pos`, the body along the floor toward the head; lying on the back, so the thin side is up
    const dx = head ? head[0] - pos[0] : 1, dz = head ? head[1] - pos[2] : 0, wide = Math.max(...SHADOW_BODY.stand.map((p) => p[0]));
    // as long as the figure is DRAWN on the floor (feet to head spot), the same shape all over
    const L = head ? Math.max(0.2, Math.hypot(dx, dz)) : H;
    return (
      <group position={pos} rotation={[0, Math.atan2(dx, dz), 0]}>
        <group rotation={[Math.PI / 2, 0, 0]}>
          <mesh geometry={body} position={[0, 0, -wide * BODY_DEPTH * L]} scale={[L, L, L * BODY_DEPTH]} castShadow><Unseen /></mesh>
          <mesh geometry={ball} position={[0, hd.cy * L, -hd.rx * HEAD_DEPTH * L]} scale={[hd.rx * L, hd.ry * L, hd.rx * HEAD_DEPTH * L]} castShadow><Unseen /></mesh>
        </group>
      </group>
    );
  }
  return (
    <group position={pos} rotation={[0, Math.atan2(camPos[0] - pos[0], camPos[2] - pos[2]), 0]}>
      <mesh geometry={body} scale={[H, H, H * BODY_DEPTH]} castShadow><Unseen /></mesh>
      <mesh geometry={ball} position={[0, hd.cy * H, 0]} scale={[hd.rx * H, hd.ry * H, hd.rx * HEAD_DEPTH * H]} castShadow><Unseen /></mesh>
    </group>
  );
};
