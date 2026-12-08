/* FIG TREE v2 — compositing realistic Blender plates with the 2D rig.
   A shot = <Stage> (one camera for every layer) holding, back to front: <Plate> images (Blender renders, with a parallax
   depth each), <Art> SVG layers (characters, 2D physics, fire, dust) and more <Plate>s for foreground objects (columns,
   near grass) that pass IN FRONT of the characters. Every layer gets the same camera transform, so nothing slides
   against anything else — except by its parallax depth, which is the real camera-moving-past-objects physics
   (src/engine/PhysicsEngine.ts parallaxShift: shift ∝ 1/distance). */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CamKey, camParts} from '../components/Cam';
import PLATES from './plates.json';

type Anchor = {x: number; y: number; pxPerM: number; world: number[]};
export const anchors = PLATES as unknown as Record<string, Record<string, Anchor>>;   // ('_files' is not a plate)
/** the 2D rig is ≈ 740 units from sole to crown at scale 1 → scale for a person `h` metres tall standing on an anchor */
export const RIG_H = 740;
export const personAt = (plate: string, key: string, h = 1.72, dx = 0, dy = 0) => {
  const a = anchors[plate]?.[key];
  if (!a) return {x: 540 + dx, y: 1500 + dy, s: 0.6};
  return {x: a.x + dx, y: a.y + dy, s: (a.pxPerM * h) / RIG_H};
};

/** plate name → image: the final render, else its preview (half size, drawn at full size) while the final renders */
const FILES = (PLATES as unknown as {_files?: Record<string, string>})._files ?? {};
export const plateFile = (src: string) => (src.endsWith('.png') || src.endsWith('.jpg') ? src : `figtree/plates/${FILES[src] ?? `${src}.png`}`);
export const hasPlate = (src: string) => src in FILES;

type Cam = ReturnType<typeof camParts>;
const StageCtx = React.createContext<{c: Cam; t: number}>({c: {tx: 540, ty: 960, r: 0, z: 1, cx: 540, cy: 960, rawX: 540, rawY: 960}, t: 0});

export const Stage: React.FC<{t: number; keys: CamKey[]; shake?: [number, number, number][]; children: React.ReactNode; bg?: string}> = ({t, keys, shake, children, bg = '#000'}) => {
  const c = camParts(t, keys, shake);
  return (
    <StageCtx.Provider value={{c, t}}>
      <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>{children}</AbsoluteFill>
    </StageCtx.Provider>
  );
};

const par = (c: Cam, depth: number) => {
  const k = 1 - depth;
  return [(c.rawX - 540) * k, (c.rawY - 960) * k];
};

/** a Blender render (1080×1920 unless w/h given) placed in world space; depth < 1 = farther (moves less) */
export const Plate: React.FC<{src: string; depth?: number; x?: number; y?: number; w?: number; h?: number; opacity?: number; style?: React.CSSProperties}> =
  ({src, depth = 1, x = 0, y = 0, w = 1080, h = 1920, opacity = 1, style}) => {
    const {c} = React.useContext(StageCtx);
    const [px, py] = par(c, depth);
    const tf = `translate(${c.tx}px, ${c.ty}px) rotate(${c.r}deg) scale(${c.z}) translate(${-c.cx + px + x}px, ${-c.cy + py + y}px)`;
    if (!src.includes('/') && !hasPlate(src)) return null;      // not rendered yet (checks only — the final render needs every plate)
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <Img src={staticFile(plateFile(src))}
          style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: tf, opacity, ...style}} />
      </AbsoluteFill>
    );
  };

/** an SVG layer in world space (characters, 2D effects); depth like Plate */
export const Art: React.FC<{depth?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({depth = 1, children, style}) => {
  const {c} = React.useContext(StageCtx);
  const [px, py] = par(c, depth);
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}>
      <g transform={`translate(${c.tx} ${c.ty}) rotate(${c.r}) scale(${c.z}) translate(${-c.cx + px} ${-c.cy + py})`}>{children}</g>
    </svg>
  );
};

/** screen-space SVG (not moved by the camera): grades, flashes, split lines */
export const Screen: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}</svg>
);

/** a numbered image sequence rendered by Blender (public/figtree/<dir>/NNNN.png), frame f (1-based), held at the ends */
/** `screen`: for light-only layers rendered over BLACK (volumetric fire, embers) — added as light, never washed white by
 *  straight-alpha PNG un-premultiplying (fig tree v2 lesson) */
/** a rendered RGBA frame sequence. `hold`: frames first+1…hold were never rendered because nothing moves yet — the
 *  Blender scripts skip them ("frame 1 stands for those", fig_table_flip / fig_temple_fall), so they show frame `first` */
export const Seq: React.FC<{dir: string; f: number; first: number; last: number; hold?: number; depth?: number; opacity?: number; screen?: boolean}> = ({dir, f, first, last, hold = 0, depth = 1, opacity = 1, screen}) => {
  let k = Math.max(first, Math.min(last, Math.round(f)));
  if (k > first && k <= hold) k = first;
  return <Plate src={`figtree/${dir}/${String(k).padStart(4, '0')}.png`} depth={depth} opacity={opacity} style={screen ? {mixBlendMode: 'screen'} : undefined} />;
};

/** colour grade over the whole frame (CSS, hue-safe): contrast/saturation lift + a soft vignette */
export const Grade: React.FC<{sat?: number; con?: number; warm?: number; vig?: number}> = ({sat = 1.06, con = 1.04, warm = 0, vig = 0.28}) => (
  <AbsoluteFill style={{pointerEvents: 'none', backdropFilter: `saturate(${sat}) contrast(${con})`,
    background: `radial-gradient(ellipse 85% 70% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,${vig}) 100%)${warm ? `, rgba(255,170,90,${warm})` : ''}`}} />
);

/** HTML in world space (same camera + parallax as Plate) — for text laid onto a surface in a plate (see Quad) */
export const WorldDiv: React.FC<{depth?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({depth = 1, children, style}) => {
  const {c} = React.useContext(StageCtx);
  const [px, py] = par(c, depth);
  const tf = `translate(${c.tx}px, ${c.ty}px) rotate(${c.r}deg) scale(${c.z}) translate(${-c.cx + px}px, ${-c.cy + py}px)`;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: tf, ...style}}>{children}</div>
    </AbsoluteFill>
  );
};

type P2 = {x: number; y: number};
/** CSS matrix3d that maps a w×h box onto the quad tl,tr,br,bl (a projective "homography": text lies flat ON the page in
 *  perspective, exactly where Blender put the sheet — no guessing by eye) */
export const quadMatrix = (w: number, h: number, tl: P2, tr: P2, br: P2, bl: P2) => {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = [tl.x, tl.y, tr.x, tr.y, br.x, br.y, bl.x, bl.y];
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den, hh = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0;
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map((v) => +v.toFixed(8)).join(',')})`;
};
/** a w×h HTML box mapped onto four plate anchors (e.g. the parchment sheet's corners) */
export const Quad: React.FC<{plate: string; w: number; h: number; keys?: [string, string, string, string]; children: React.ReactNode; blend?: React.CSSProperties['mixBlendMode']}> =
  ({plate, w, h, keys = ['tl', 'tr', 'br', 'bl'], children, blend = 'multiply'}) => {
    const A = anchors[plate];
    if (!A || !A[keys[0]]) return null;
    const [tl, tr, br, bl] = keys.map((k) => A[k]);
    return (
      <WorldDiv>
        <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: quadMatrix(w, h, tl, tr, br, bl), mixBlendMode: blend}}>{children}</div>
      </WorldDiv>
    );
  };

/** px per metre on the ground at screen row y, from a straight-line fit of the plate's floor anchors (perspective: the
 *  ground scale grows linearly below the horizon) → a person's rig scale at any spot, not only at an anchor */
export const groundScale = (plate: string, y: number, h = 1.72, keys?: string[]) => {
  const pts = Object.entries(anchors[plate] ?? {}).filter(([k, a]) => (!keys || keys.includes(k)) && a.pxPerM > 0).map(([, a]) => a);
  if (pts.length < 2) return 0.6;
  const n = pts.length, sy = pts.reduce((s, p) => s + p.y, 0), sp = pts.reduce((s, p) => s + p.pxPerM, 0);
  const syy = pts.reduce((s, p) => s + p.y * p.y, 0), syp = pts.reduce((s, p) => s + p.y * p.pxPerM, 0);
  const k = (n * syp - sy * sp) / Math.max(1e-6, n * syy - sy * sy), b = (sp - k * sy) / n;
  return Math.max(0.02, (k * y + b) * h) / RIG_H;
};

/** a framed piece of another shot (split screens): a 1080×1920 world scaled by k, showing columns [x0, x1) of it */
export const Panel: React.FC<{x: number; y: number; k: number; x0?: number; x1?: number; children: React.ReactNode; shadow?: boolean}> =
  ({x, y, k, x0 = 0, x1 = 1080, children, shadow = true}) => (
    <div style={{position: 'absolute', left: x + x0 * k, top: y, width: (x1 - x0) * k, height: 1920 * k, overflow: 'hidden',
      boxShadow: shadow ? '0 18px 40px rgba(0,0,0,0.45)' : undefined}}>
      <div style={{position: 'absolute', left: -x0 * k, top: 0, width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '0 0'}}>{children}</div>
    </div>
  );
