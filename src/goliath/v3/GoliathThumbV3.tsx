import React from 'react';
import {AbsoluteFill} from 'remotion';
import {B1Picture, B13a, B17, ThumbOTS} from './GoliathScenesV3';
import {B10V3} from './BrookV3';
import {T} from './GoliathKitV3';

/* Thumbnails (THUMBNAILS.md): 0–3 plain words that ADD to the title "Goliath's Armor Missed One Spot", one big readable subject,
   defined hands, no cross. v3 options (a–d) were compared 2026-12-18; the owner liked b. Round 2 (owner 2026-12-18: "3 variations
   of the most intriguing ones … feel free to make a scene … not in the video"):
   e — b sharpened: the stone a hand's width from his forehead and his eyes snapping to it ("ONE / SPOT")
   f — low over David's shoulder: a boy with a sling and no armour under the whole bronze giant ("NO / ARMOR")
   g — David's hand lifting a smooth stone out of the brook while the giant's shadow falls across the water ("JUST A / ROCK?") */
const Words: React.FC<{lead: string; key2: string; top?: number; leadSize?: number; keySize?: number}> = ({lead, key2, top = 150, leadSize = 130, keySize = 210}) => (
  <div style={{position: 'absolute', left: 0, top, width: 1080, textAlign: 'center', fontFamily: "'Montserrat', 'Arial Black', sans-serif", fontWeight: 900,
    lineHeight: 1.0, WebkitTextStroke: '16px #1B1611', paintOrder: 'stroke fill', textShadow: '0 8px 16px rgba(0,0,0,0.6)'}}>
    <div style={{fontSize: leadSize, color: '#FFFFFF'}}>{lead}</div>
    <div style={{fontSize: keySize, color: '#FFD93B'}}>{key2}</div>
  </div>
);
const Vignette: React.FC<{k?: number}> = ({k = 0.55}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><defs><radialGradient id="gtv" cx="0.5" cy="0.55" r="0.8"><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={k} /></radialGradient></defs><rect width={1080} height={1920} fill="url(#gtv)" /></svg>
);
/** the giant's shadow thrown forward across the stream (sun behind the viewer): helmet with its spike, broad shoulders, the spear */
const GiantShadow: React.FC = () => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply'}}>
    <defs><filter id="gshb"><feGaussianBlur stdDeviation="3.5" /></filter></defs>
    <g filter="url(#gshb)" fill="#26313D" opacity={0.78}>
      {/* the body: wide at the bottom edge (nearest), narrowing as it runs away up the frame */}
      <path d="M 560 1960 C 590 1600, 640 1280, 690 1080 C 700 1030, 640 1000, 650 940 C 660 860, 760 820, 830 840
               C 900 860, 960 900, 1000 980 L 1090 1060 L 1090 1960 Z" />
      {/* the head + helmet with its spike, foreshortened */}
      <path d="M 742 860 C 740 760, 790 690, 845 690 C 900 690, 940 760, 935 860 Z" />
      <path d="M 728 862 L 950 862 L 946 840 L 732 840 Z" />
      <path d="M 836 694 L 846 610 L 856 694 Z" />
      {/* the spear: a long shaft past the far bank, the head beyond */}
      <path d="M 1030 1960 L 1046 1960 L 980 260 L 968 260 Z" />
      <path d="M 974 262 L 958 180 L 974 110 L 990 180 Z" />
    </g>
  </svg>
);
export const GoliathThumbV3: React.FC<{v?: 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g'}> = ({v = 'b'}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {v === 'a' && <B1Picture t={1.7} />}
    {v === 'b' && <B17 t={T.sankW - 0.06 - 0.1} T={T as never} thumb={{crownY: 700, figPx: 2300}} />}
    {v === 'd' && <B17 t={T.sankW - 0.06 - 0.03} T={T as never} thumb={{crownY: 640, figPx: 2000}} />}
    {v === 'e' && <B17 t={T.sankW - 0.06 - 0.1} T={T as never} thumb={{crownY: 660, figPx: 2450, alarm: true, stoneDx: 240}} />}
    {v === 'f' && <ThumbOTS t={T.scoffed + 1.0} />}
    {v === 'g' && <><B10V3 t={23.06} T={T as never} thumb={{}} /><GiantShadow /></>}
    {v === 'c' && <B13a t={31.0} T={T as never} />}
    {v === 'a' && <Words lead="ONE" key2="SPOT?" />}
    {(v === 'b' || v === 'd' || v === 'e') && <Words lead="ONE" key2="SPOT" />}
    <Vignette k={v === 'g' ? 0.4 : 0.55} />
    {v === 'c' && <Words lead="ONE" key2="STONE" />}
    {v === 'f' && <Words lead="NO" key2="ARMOR" top={120} keySize={190} />}
    {v === 'g' && <Words lead="JUST A" key2="ROCK?" top={120} keySize={200} />}
  </AbsoluteFill>
);
