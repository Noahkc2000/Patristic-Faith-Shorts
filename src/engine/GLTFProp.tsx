/* GLTFProp — a hero prop baked by Blender (tools/blender_bake.py) drawn in the stylized 3D set with the Painted Light material.
   The .glb carries: clean low-poly geometry sitting on y = 0, Blender-baked AO (vertex colour R) and curvature (G: worn light
   edges / dark crevices), and each part's flat colour in extras `pl_color`. No photo textures — the painted material, ink
   edges and a silhouette hull make it match the rest of the set.

     <PaintedWorld preset="golden" t={t}>
       <GLTFProp src="props/jug_01.glb" pos={[1.2, 0, -0.6]} rotY={0.4} />
       <ContactAO pos={[1.2, 0, -0.6]} size={[0.4, 0.4]} />
     </PaintedWorld>

   Loading uses delayRender, so every frame waits for the model (deterministic renders). Ready-made props: public/props/
   (jug, bucket, table, stool, basket, pots, vase, bowl, rocks, stone, dead trunk — all CC0 from Poly Haven). */
import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {PaintedMat, InkHull} from './PaintedLight';
import {Ink} from './Stylized3DEnvironment';
import type {BrushKind} from './paintedTextures';

type Part = {geo: THREE.BufferGeometry; color: string; height: number};
const done = new Map<string, Part[]>();
const pending = new Map<string, Promise<Part[]>>();

const loadParts = (url: string) => {
  let p = pending.get(url);
  if (!p) {
    p = new GLTFLoader().loadAsync(url).then((g) => {
      const parts: Part[] = [];
      g.scene.updateMatrixWorld(true);
      let top = 0;
      g.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const geo = m.geometry.clone();
        geo.applyMatrix4(m.matrixWorld);
        geo.computeBoundingBox();
        top = Math.max(top, geo.boundingBox!.max.y);
        // Blender object custom properties arrive as userData on the mesh or its parent node
        const color = (m.userData?.pl_color ?? m.parent?.userData?.pl_color ?? '#9A8A72') as string;
        parts.push({geo, color, height: 0});
      });
      parts.forEach((pt) => { pt.height = top; });
      done.set(url, parts);
      return parts;
    });
    pending.set(url, p);
  }
  return p;
};

export type GLTFPropProps = {
  /** path inside public/, e.g. "props/jug_01.glb" */
  src: string;
  pos?: [number, number, number];
  rotY?: number;
  /** uniform scale, or fit to a height in metres with `height` */
  scale?: number;
  height?: number;
  /** override the baked colour (one colour for every part) */
  color?: string;
  /** optional painted brush texture on top (e.g. 'wood' for the table, 'rock' for stones) */
  tex?: BrushKind;
  /** focal prop → vivid colour (viral-polish hierarchy) */
  vivid?: boolean;
  /** ink: crease threshold (degrees) and line width; the silhouette hull thickness (m) */
  inkThreshold?: number; inkW?: number; hull?: number;
  shadow?: boolean;
};

export const GLTFProp: React.FC<GLTFPropProps> = ({src, pos = [0, 0, 0], rotY = 0, scale = 1, height, color, tex, vivid,
  inkThreshold = 38, inkW = 3, hull = 0.014, shadow = true}) => {
  const url = staticFile(src);
  const [parts, setParts] = useState<Part[] | undefined>(() => done.get(url));
  const advance = useThree((st) => st.advance);
  const invalidate = useThree((st) => st.invalidate);
  const [handle] = useState(() => (done.has(url) ? null : delayRender(`GLTFProp ${src}`)));
  useEffect(() => {
    if (parts) return;
    loadParts(url).then((p) => setParts(p)).catch((e) => cancelRender(e));
  }, [url]);   // eslint-disable-line react-hooks/exhaustive-deps
  // release the frame only after the meshes are committed AND the canvas has drawn them (2 animation frames)
  useEffect(() => {
    if (!parts || handle === null) return;
    let r2 = 0;
    // the render-mode canvas only draws when the frame changes, so draw it again now that the model is in the scene
    const r1 = requestAnimationFrame(() => { advance(performance.now()); invalidate();
      r2 = requestAnimationFrame(() => continueRender(handle)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [parts, handle, advance, invalidate]);
  if (!parts) return null;
  const s = height && parts[0]?.height ? height / parts[0].height : scale;
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={s}>
      {parts.map((pt, i) => (
        <mesh key={i} geometry={pt.geo} castShadow={shadow} receiveShadow>
          <PaintedMat color={color ?? pt.color} vivid={vivid} aoFromColor tex={tex} groundAO={0} />
          <Ink threshold={inkThreshold} w={inkW} />
          {hull > 0 && <InkHull geometry={pt.geo} w={hull / s} />}
        </mesh>
      ))}
    </group>
  );
};
