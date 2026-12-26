/* MouthClip (stage 3, mouths on the sound, 2026-12-25): the PROOF CLIPS. Nothing here is used by a video.

   The same face twice, saying the same recorded line with the same sound:
     top    = the mouth the way a finished video drives it (OLD)
     bottom = the mouth from the sounds of the recording (NEW: `says`, src/engine/face/PhonemeMouth.ts)

   props  line   which recorded line (LINES below)
          side   'both' | 'old' | 'new'   (one side alone fills the frame: for the blind strips and for the check)
          label  true = OLD / NEW, false = no word, 'ab' = A (top) / B (bottom), 'ba' = the sides swapped: NEW on top, marked A

   OLD is written the way the video itself does it, with the video's own word times:
     flap      open in the middle of each caption word, B/C                (Daniel, Furnace, Cana)
     flapSoft  the same, for Christ and His mother: A/B                    (Cana)
     flapHoly  the same, for a saint: A and the parted-lips shape P        (Furnace)
     rhubarb   Rhubarb's shapes swapped whole, from cues made for THIS recording today (the older videos' way) */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {LampRig, LampstandStyle, lampLook} from '../../engine/Lampstand';
import type {Look} from '../../characters/Person';
import {castPerson, castRig2027, type CastSpec} from '../../characters/Casting';
import {CHRIST} from '../../characters/cast';
import {makePhonemeMouth, type MouthStyle, type PhoneTrack} from '../../engine/face/PhonemeMouth';
import canaPhones from './data/cana_phones.json';
import furnacePhones from './data/furnace_phones.json';
import danielPhones from './data/daniel80_phones.json';
import goliathPhones from './data/goliath_phones.json';
import fresh from './data/rhubarb_fresh.json';
import canaWords from '../../data/cana_words.json';
import furnaceWords from '../../data/furnace_words.json';
import danielWords from '../../data/daniel80_words.json';

const W = 1080, H = 1920, HALF = 940;
type Word = {word: string; start: number; end: number};
type Cue = {start: number; end: number; value: string};
type OldWay = 'flap' | 'flapSoft' | 'flapHoly' | 'rhubarb';
export type MouthLineId = 'steward' | 'christ' | 'youth' | 'king' | 'giant' | 'stewardR';
type LineSpec = {
  /** the sound file under public/ */ src: string; track: PhoneTrack; words?: Word[]; cues?: Cue[];
  /** the line in seconds of the recording: first sound, last sound */ from: number; to: number;
  /** where the QUOTE's last sound ends, when `to` (which also sets the clip's length) lies later. The new mouth ends here:
   *  past it the narrator speaks, and a mouth never moves on the narrator's words */
  sayTo?: number;
  /** the window the video gives its own mouth helper */ oldFrom: number; oldTo: number;
  old: OldWay; style?: MouthStyle; holy?: boolean; who: 'steward' | 'christ' | 'youth' | 'king' | 'giant';
  /** the words, for the caption under the face */ text: string; where: string;
};
const F = fresh as {gol: Cue[]; cana: Cue[]};
export const MOUTH_LINES: Record<MouthLineId, LineSpec> = {
  // Cana 0:25.5: the steward. The video: visemeAt(t, T.youHave - 0.02, T.now + 0.36)
  steward: {src: 'audio/cana.mp3', track: canaPhones as PhoneTrack, words: canaWords as Word[], from: 25.9, to: 28.06, oldFrom: 25.46, oldTo: 28.04, old: 'flap', who: 'steward',
    text: 'You have kept the good wine until now.', where: 'Cana 0:25, word-flap'},
  // Cana 0:18.8: Christ. The video: visemeAt(t, T.fill - 0.02, T.water + 0.3, true)
  christ: {src: 'audio/cana.mp3', track: canaPhones as PhoneTrack, words: canaWords as Word[], from: 18.7, to: 20.14, oldFrom: 18.74, oldTo: 20.14, old: 'flapSoft', holy: true, who: 'christ',
    text: 'Fill those jars with water.', where: 'Cana 0:18, soft word-flap'},
  // Furnace 0:16.4: the three. The video: holyViseme(t, T.our - 0.02, 20.8)
  youth: {src: 'audio/furnace.mp3', track: furnacePhones as PhoneTrack, words: furnaceWords as Word[], from: 16.3, to: 20.75, oldFrom: 16.415, oldTo: 20.8, old: 'flapHoly', holy: true, who: 'youth',
    text: "Our God can save us, but even if He doesn't, we will not bow.", where: 'Furnace 0:16, holy word-flap'},
  // Daniel 0:31.2: the king at the pit. The video: visemeAt(t, T.call - 0.02, T.called - 0.1)
  king: {src: 'daniel80/voice.mp3', track: danielPhones as PhoneTrack, words: danielWords as Word[], from: 31.1, to: 33.16, oldFrom: 31.2, oldTo: 33.12, old: 'flap', who: 'king',
    text: 'Daniel! Did your God save you?', where: 'Daniel 0:31, word-flap'},
  // Goliath 0:27.4 (the recut voice): Rhubarb cues made today for exactly this sound, shown the old way (shapes swapped whole)
  giant: {src: 'goliath/voice_recut.mp3', track: goliathPhones as PhoneTrack, cues: F.gol, from: 27.3, to: 30.36, sayTo: 29.97, oldFrom: 27.33, oldTo: 30.4, old: 'rhubarb', style: 'strong', who: 'giant',
    text: 'Am I a dog, that you come at me with sticks?', where: 'Goliath 0:27, Rhubarb shapes'},
  // the steward's line again, against Rhubarb (the older videos' way) instead of the word-flap
  stewardR: {src: 'audio/cana.mp3', track: canaPhones as PhoneTrack, cues: F.cana, from: 25.9, to: 28.06, oldFrom: 25.9, oldTo: 28.1, old: 'rhubarb', who: 'steward',
    text: 'You have kept the good wine until now.', where: 'Cana 0:25, Rhubarb shapes'},
};
/** the clip starts this long before the first sound */
export const MOUTH_PRE = 0.6;
export const mouthClipFrames = (id: MouthLineId, fps = 30) => Math.round((MOUTH_LINES[id].to - MOUTH_LINES[id].from + MOUTH_PRE + 0.8) * fps);

/* ---------------------------------------------------------------- the old ways, word for word */
const flap = (words: Word[], t: number, from: number, to: number, kind: OldWay): string => {
  if (t < from || t > to) return 'X';
  const w = words.find((q) => q.start <= t && t < q.end);
  if (!w) return 'X';
  const len = w.end - w.start, p = (t - w.start) / Math.max(0.05, len), opens = len > 0.42 ? 2 : 1, ph = (p * opens) % 1;
  if (kind === 'flapSoft') return ph < 0.2 || ph > 0.8 ? 'A' : 'B';                     // src/cana/CanaShots.tsx:41
  const v = ph < 0.25 || ph > 0.75 ? 'B' : 'C';                                          // src/furnace/FurnaceArt.tsx:225, src/daniel80/DanielShots.tsx:448
  return kind === 'flapHoly' ? (v === 'C' ? 'P' : 'A') : v;                              // src/furnace/FurnaceShotsA.tsx:52
};
const rhubarb = (cues: Cue[], t: number, from: number, to: number): string => (t < from || t > to ? 'X' : cues.find((c) => t >= c.start && t < c.end)?.value ?? 'X');

/* ---------------------------------------------------------------- the people: new faces (and Christ as in the newest video) */
const cast = (spec: Omit<CastSpec, 'era' | 'people'>, over: Partial<Look> = {}) => {
  const r = castRig2027(castPerson({era: 'herodianJudea', people: 'israelite', ...spec}));
  return {...r, look: {...r.look, ...over, face: {...r.look.face, ...(over.face ?? {})}}};
};
const PEOPLE = {
  steward: cast({sex: 'm', age: 46, role: 'merchant', seed: 7101}, {robe: '#7C5A8A', robeShade: '#5E4369', sleeveColor: '#7C5A8A', head: 'none', beard: 'none'}),
  youth: cast({sex: 'm', age: 21, seed: 7102}, {robe: '#3F7A62', robeShade: '#2E5C49', sleeveColor: '#3F7A62', head: 'none', beard: 'none'}),
  king: cast({sex: 'm', age: 58, cls: 'wealthy', seed: 7103}, {robe: '#6B3F7E', robeShade: '#512E60', sleeveColor: '#6B3F7E', head: 'none', beard: 'short'}),
  giant: cast({sex: 'm', age: 34, role: 'soldier', seed: 7104}, {robe: '#8A6A3C', robeShade: '#684E28', sleeveColor: '#8A6A3C', head: 'none', beard: 'none'}),
};
const JESUS: Look = lampLook({...CHRIST} as Look);

const Tag: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => (
  <g><rect x={34} y={y} width={190} height={64} rx={10} fill="#16110C" opacity={0.82} /><text x={129} y={y + 46} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={800} fontSize={40} fill="#F6E7C4">{children}</text></g>
);

const Face: React.FC<{id: MouthLineId; way: 'old' | 'new'; t: number; full?: boolean}> = ({id, way, t, full}) => {
  const L = MOUTH_LINES[id], rec0 = L.from - MOUTH_PRE, a = t + rec0;                       // a = the time in the recording
  const says = React.useMemo(() => makePhonemeMouth(L.track, {from: L.from - 0.05, to: (L.sayTo ?? L.to) + 0.05, at: L.from - 0.05 - rec0, style: L.style, holy: L.holy}), [L, rec0]);
  const vis = L.old === 'rhubarb' ? rhubarb(L.cues ?? [], a, L.oldFrom, L.oldTo) : flap(L.words ?? [], a, L.oldFrom, L.oldTo, L.old);
  const s = full ? 2.5 : 2.05, x = 540, y = (full ? 1010 : 500) + 469 * s;
  const body = L.who === 'christ' ? {look: JESUS, holy: true as const} : {...PEOPLE[L.who], ...(L.holy ? {holy: true as const} : {})};
  return (
    <>
      <rect x={0} y={0} width={W} height={full ? H : HALF} fill={L.holy ? '#CFC3A4' : '#C9B99A'} />
      <rect x={0} y={(full ? H : HALF) - 150} width={W} height={150} fill="#00000014" />
      <LampRig {...body} t={t} seed={L.who.length * 7 + 3} x={x} y={y} scale={s} pose="idle" alive={false} blinks={false} shadow={false} rim={false}
        acting={[[-1, L.holy ? 'peaceful' : 'neutral']] as never}
        {...(way === 'old' ? {viseme: vis} : {says})} />
    </>
  );
};

export type MouthClipProps = {line: MouthLineId; side: 'both' | 'old' | 'new'; label: boolean | 'ab' | 'ba'};
export const MouthClip: React.FC<MouthClipProps> = ({line, side, label}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps, L = MOUTH_LINES[line];
  const order: ('old' | 'new')[] = label === 'ba' ? ['new', 'old'] : ['old', 'new'];
  const n = mouthClipFrames(line, fps), pre = 0.25, a0 = Math.round((MOUTH_PRE - pre) * fps);
  return (
    <AbsoluteFill style={{background: '#1B1611'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <LampstandStyle people="2027" close>
          {side !== 'both' ? <Face id={line} way={side} t={t} full />
            : order.map((way, i) => { const y0 = i * (H - HALF); return (
              <g key={way}>
                <clipPath id={`mw${i}`}><rect x={0} y={y0} width={W} height={HALF} /></clipPath>
                <g clipPath={`url(#mw${i})`}><g transform={`translate(0 ${y0})`}><Face id={line} way={way} t={t} /></g></g>
                {label && <Tag y={y0 + 26}>{label === true ? (way === 'old' ? 'OLD' : 'NEW') : i === 0 ? 'A' : 'B'}</Tag>}
              </g>); })}
        </LampstandStyle>
      </svg>
      <Sequence from={a0} durationInFrames={n - a0}>
        <Audio src={staticFile(L.src)} startFrom={Math.round((L.from - pre) * fps)} volume={(f) => Math.min(1, (f + 1) / 3, (n - a0 - f) / 5)} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- the shapes, one face a sound (to LOOK at the table in src/data/mouth_shapes.json) */
const SHEET_SOUNDS = ['rest', 'M', 'F', 'AA1', 'AE1', 'AH0', 'IY1', 'EY1', 'UW1', 'OW1', 'W', 'R', 'L', 'S', 'TH', 'ER1'];
const SHEET_SAY: Record<string, string> = {rest: 'rest', M: 'M B P', F: 'F V', AA1: 'AH (father)', AE1: 'A (cat)', AH0: 'uh (the)', IY1: 'EE', EY1: 'AY (save)', UW1: 'OO', OW1: 'OH', W: 'W', R: 'R', L: 'L', S: 'S Z', TH: 'TH', ER1: 'ER'};
export const MouthShapeSheet: React.FC<{who: 'steward' | 'christ' | 'giant'}> = ({who}) => {
  const holy = who === 'christ';
  const body = holy ? {look: JESUS, holy: true as const} : PEOPLE[who];
  return (
    <AbsoluteFill style={{background: '#CDBE9F'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <LampstandStyle people="2027" close>
          {SHEET_SOUNDS.map((snd, i) => {
            const cx = 135 + (i % 4) * 270, cy = 250 + Math.floor(i / 4) * 460, sc = 1.25;
            const one = snd === 'rest' ? undefined : makePhonemeMouth({words: [{w: 'x', s: 1, e: 1.5, ph: [[snd, 1, 1.5]]}]}, {style: who === 'giant' ? 'strong' : 'plain', holy, lead: 0});
            return (
              <g key={snd}>
                <clipPath id={`ms${i}`}><rect x={cx - 132} y={cy - 215} width={264} height={400} /></clipPath>
                <g clipPath={`url(#ms${i})`}>
                  <LampRig {...body} t={/[MF]$/.test(snd) || snd === 'TH' || snd === 'S' || snd === 'W' || snd === 'R' || snd === 'L' ? 1.1 : 1.25} seed={5} x={cx} y={cy + 469 * sc - 40} scale={sc} pose="idle" alive={false} blinks={false} shadow={false} rim={false}
                    acting={[[-1, holy ? 'peaceful' : 'neutral']] as never} {...(one ? {says: one} : {})} />
                </g>
                <text x={cx} y={cy + 222} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={800} fontSize={34} fill="#2A2018">{SHEET_SAY[snd]}</text>
              </g>);
          })}
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};
