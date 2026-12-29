/* "faith", version 2: the words laid over the pictures. Three kinds, each with one look in the whole video:
     Tag   who or what this is (a name, a source, a verse number): small, cream, outlined
     Big   the one thing to read now: big capitals, white or yellow, outlined
     Card  somebody's own words: a cream card with dark letters
   Every word here is in the voice's own words (docs/faith2/clarity_plan.json), inside x 90 to 990, top at y 260 or lower. */
import React from 'react';
import {FONT} from '../theme';
import {TextScan} from '../engine/words/WordsKit';

const INK = '#141110', RED = '#B3261A';
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const x = c01(v); return x * x * (3 - 2 * x); };
/** 0..1 in five frames from `at` */
export const popK = (t: number, at: number) => ease((t - at) * 6);
const grow = (k: number) => `scale(${(0.93 + 0.07 * k).toFixed(4)})`;

/** a name, a source or a verse number. `lines` one or two */
export const Tag: React.FC<{lines: string[]; y: number; t: number; at?: number; until?: number; size?: number; x?: number; w?: number; g?: string; plate?: boolean}> = ({lines, y, t, at = -1, until = 1e9, size = 46, x = 90, w = 900, g = 'tag', plate = false}) => {
  if (t < at - 1e-4 || t >= until - 1e-4) return null;
  return (
    <div style={{position: 'absolute', left: x, width: w, top: y, textAlign: 'center', transform: grow(popK(t, at)), transformOrigin: '50% 50%'}}>
      <TextScan />
      <span data-txt="ref" data-g={g} data-cap="0.7" style={{fontFamily: FONT.caption, fontWeight: 800, fontSize: size, lineHeight: 1.22, letterSpacing: 1.5, color: '#FFF3D2', WebkitTextStroke: `9px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', ...(plate ? {display: 'inline-block', background: 'rgba(20,14,10,0.86)', borderRadius: 18, padding: '10px 26px'} : {})}}>
        {lines.map((l, i) => <React.Fragment key={i}>{i > 0 && <br />}{l}</React.Fragment>)}
      </span>
    </div>
  );
};

/** the one thing to read now. A word in `hot` is yellow */
export const Big: React.FC<{lines: string[]; y: number; t: number; at?: number; until?: number; size?: number; hot?: string[]; x?: number; w?: number; color?: string; g?: string; dim?: number}> = ({lines, y, t, at = -1, until = 1e9, size = 80, hot = [], x = 90, w = 900, color = '#FFFFFF', g = 'big', dim = 0}) => {
  if (t < at - 1e-4 || t >= until - 1e-4) return null;
  return (
    <div style={{position: 'absolute', left: x, width: w, top: y, textAlign: 'center', transform: grow(popK(t, at)), transformOrigin: '50% 50%', opacity: 1 - dim}}>
      <TextScan />
      {lines.map((l, i) => (
        <div key={i} data-txt="label" data-g={g} data-cap="0.7" data-live="1" style={{fontFamily: FONT.caption, fontWeight: 900, fontSize: size, lineHeight: 1.1, letterSpacing: 0.5, whiteSpace: 'nowrap', color, WebkitTextStroke: `${Math.round(size * 0.17)}px ${INK}`, paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(20,17,16,0.7), 0 10px 26px rgba(0,0,0,0.5)'}}>
          {l.split(' ').map((wd, k) => <span key={k} style={{color: hot.includes(wd.replace(/[^A-Za-z0-9']/g, '')) ? '#FFD93B' : color}}>{k ? ' ' : ''}{wd}</span>)}
        </div>
      ))}
    </div>
  );
};

/** somebody's own words on a cream card. `head` names whose words; a word in `hot` is red */
export const Card: React.FC<{lines: string[]; y: number; t: number; at?: number; until?: number; size?: number; hot?: string[]; head?: string; foot?: string; x?: number; w?: number; g?: string; headSize?: number; footSize?: number; pad?: string}> = ({lines, y, t, at = -1, until = 1e9, size = 68, hot = [], head, foot, x = 90, w = 900, g = 'card', headSize = 42, footSize = 40, pad = '18px 24px 22px'}) => {
  if (t < at - 1e-4 || t >= until - 1e-4) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', transform: grow(popK(t, at)), transformOrigin: '50% 0', background: '#FBF5E4', borderRadius: 14, boxShadow: `0 0 0 5px ${INK}, 0 16px 34px rgba(0,0,0,0.5)`, padding: pad, textAlign: 'center', fontFamily: FONT.caption, color: INK}}>
      <TextScan />
      {head && <div data-txt="ref" data-g={g} data-cap="0.7" style={{fontWeight: 800, fontSize: headSize, letterSpacing: 1, color: RED, marginBottom: 6, whiteSpace: 'nowrap'}}>{head}</div>}
      {lines.map((l, i) => (
        <div key={i} data-txt="verse" data-g={g} data-cap="0.7" style={{fontWeight: 800, fontSize: size, lineHeight: 1.12, whiteSpace: 'nowrap'}}>
          {l.split(' ').map((wd, k) => <span key={k} style={{color: hot.includes(wd.replace(/[^A-Za-z0-9']/g, '')) ? RED : INK}}>{k ? ' ' : ''}{wd}</span>)}
        </div>
      ))}
      {foot && <div data-txt="ref" data-g={g} data-cap="0.7" style={{fontWeight: 800, fontSize: footSize, letterSpacing: 1, color: '#6A5A48', marginTop: 6, whiteSpace: 'nowrap'}}>{foot}</div>}
    </div>
  );
};
