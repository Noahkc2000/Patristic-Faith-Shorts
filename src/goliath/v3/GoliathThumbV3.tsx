import React from 'react';
import {AbsoluteFill} from 'remotion';
import {B1Picture, B13a, B17} from './GoliathScenesV3';
import {T} from './GoliathKitV3';

/* Thumbnail v3 (THUMBNAILS.md): 0–3 plain words that ADD to the title "Goliath's Armor Missed One Spot", one big face,
   defined hands, no cross. Three options compared at feed size (out/goliath/v3/thumb_compare.png):
   a — the giant from a boy's eye height (the hook frame) + "ONE / SPOT?"
   b — the stone a hand's width from his forehead (the hit, just before) + "ONE / SPOT"
   c — David tight with the sling + "ONE / STONE" */
const Words: React.FC<{lead: string; key2: string; top?: number}> = ({lead, key2, top = 150}) => (
  <div style={{position: 'absolute', left: 0, top, width: 1080, textAlign: 'center', fontFamily: "'Montserrat', 'Arial Black', sans-serif", fontWeight: 900,
    lineHeight: 1.0, WebkitTextStroke: '16px #1B1611', paintOrder: 'stroke fill', textShadow: '0 8px 16px rgba(0,0,0,0.6)'}}>
    <div style={{fontSize: 130, color: '#FFFFFF'}}>{lead}</div>
    <div style={{fontSize: 210, color: '#FFD93B'}}>{key2}</div>
  </div>
);
export const GoliathThumbV3: React.FC<{v?: 'a' | 'b' | 'c' | 'd'}> = ({v = 'b'}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {v === 'a' && <B1Picture t={1.7} />}
    {v === 'b' && <B17 t={T.sankW - 0.06 - 0.1} T={T as never} thumb={{crownY: 700, figPx: 2300}} />}
    {v === 'd' && <B17 t={T.sankW - 0.06 - 0.03} T={T as never} thumb={{crownY: 640, figPx: 2000}} />}
    {v === 'c' && <B13a t={31.0} T={T as never} />}
    {v === 'a' && <Words lead="ONE" key2="SPOT?" />}
    {(v === 'b' || v === 'd') && <Words lead="ONE" key2="SPOT" />}
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><defs><radialGradient id="gtv" cx="0.5" cy="0.55" r="0.8"><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></radialGradient></defs><rect width={1080} height={1920} fill="url(#gtv)" /></svg>
    {v === 'c' && <Words lead="ONE" key2="STONE" />}
  </AbsoluteFill>
);
