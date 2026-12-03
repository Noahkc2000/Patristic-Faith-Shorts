import React from 'react';
import {staticFile} from 'remotion';
import {uidOf} from '../props/Nature';

/* Real surface textures for code-drawn scenes. Tiles are seamless 512 px PNGs made by tools/make_textures.py
   (public/textures/tile_<name>.png): marble_white, marble_grey, marble_warm, verde, porphyry, brick_byz, stone_ashlar,
   stone_grey, flagstone, roof, plaster, plaster_cool, wood, dirt, grass, grass_dawn, grass_dry, gold, mail, cloth,
   parchment, grime (multiply), cloud (alpha), cracks (alpha).
   Use: <TexPath d={...} name="brick_byz" s={0.5} />  — fill a shape with a texture (s = tile scale).
        <TexPath d={...} name="grime" blend="multiply" o={0.6} /> — age any coloured shape drawn underneath.
   Then add form with shading on top (gradients / Shade), so textures never look flat. */
export type TexName = 'marble_white' | 'marble_grey' | 'marble_warm' | 'verde' | 'porphyry' | 'brick_byz' | 'stone_ashlar' | 'stone_grey' |
  'flagstone' | 'roof' | 'plaster' | 'plaster_cool' | 'wood' | 'dirt' | 'grass' | 'grass_dawn' | 'grass_dry' | 'gold' | 'mail' | 'cloth' |
  'parchment' | 'grime' | 'cloud' | 'cracks';

export const TexDef: React.FC<{id: string; name: TexName; s?: number; rot?: number; ox?: number; oy?: number; sy?: number}> = ({id, name, s = 1, rot = 0, ox = 0, oy = 0, sy = 1}) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={512} height={512} patternTransform={`translate(${ox} ${oy}) rotate(${rot}) scale(${s} ${s * sy})`}>
    <image href={staticFile(`textures/tile_${name}.png`)} width={512} height={512} preserveAspectRatio="none" />
  </pattern>
);

type Common = {name: TexName; s?: number; o?: number; blend?: React.CSSProperties['mixBlendMode']; rot?: number; ox?: number; oy?: number; sy?: number; clip?: string};
export const TexPath: React.FC<Common & {d: string}> = ({d, name, s, o = 1, blend, rot, ox, oy, sy, clip}) => {
  const id = uidOf();
  return (
    <g style={blend ? {mixBlendMode: blend} : undefined} clipPath={clip}>
      <defs><TexDef id={`${id}t`} name={name} s={s} rot={rot} ox={ox} oy={oy} sy={sy} /></defs>
      <path d={d} fill={`url(#${id}t)`} opacity={o} />
    </g>
  );
};
export const TexRect: React.FC<Common & {x: number; y: number; w: number; h: number; rx?: number}> = ({x, y, w, h, rx, ...c}) => (
  <TexPath {...c} d={rx ? `M ${x + rx} ${y} L ${x + w - rx} ${y} Q ${x + w} ${y} ${x + w} ${y + rx} L ${x + w} ${y + h - rx} Q ${x + w} ${y + h} ${x + w - rx} ${y + h} L ${x + rx} ${y + h} Q ${x} ${y + h} ${x} ${y + h - rx} L ${x} ${y + rx} Q ${x} ${y} ${x + rx} ${y} Z` : `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`} />
);
/** Vertical light falloff over a shape (lit top → shadowed bottom, or reverse): adds form to a flat texture. */
export const FormShade: React.FC<{d: string; top?: number; bottom?: number; col?: string; dir?: 'v' | 'h'}> = ({d, top = 0, bottom = 0.35, col = '#000', dir = 'v'}) => {
  const id = uidOf();
  return (
    <g>
      <defs><linearGradient id={`${id}f`} x1="0" y1="0" x2={dir === 'h' ? 1 : 0} y2={dir === 'v' ? 1 : 0}><stop offset="0" stopColor={col} stopOpacity={top} /><stop offset="1" stopColor={col} stopOpacity={bottom} /></linearGradient></defs>
      <path d={d} fill={`url(#${id}f)`} />
    </g>
  );
};
