/* THE ANIMATIC PLAYER (Ultra T24, 2026-12-20). Draws a resolved plan (AnimaticPlan.ts) as the whole video in rough form:
   block figures sized like the real storybook figure, seen through the REAL camera of every shot, the REAL captions, the
   words on screen, the voice when there is one, the planned transitions, and under it all the shot's own note and a
   timeline. It is a planning picture: plain shapes, no rig, no 3D set, so a 50 s video renders in a few minutes.

   Made by tools/make_animatic.ts (never by hand): it writes the props file and runs the render.
   Props: plan (the resolved plan), guides (shade the parts of the screen the app covers; default on). */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cam3, V3, basisOf, lerpV, projectPoint} from '../camera/Lens';
import {Captions} from '../../components/Captions';
import {Timeline} from '../../lib/timing';
import {CAPTION_LOCK} from '../ViewerFocus';
import {ANIM_SIZE, AnimPlan, AuthorPlan, FIG, RActor, RShot, TRANSITIONS, camAtShot, resolvePlan, shotAtTime} from './AnimaticPlan';

const W = 1080, H = 1920, INK = '#1B1611';
const FONT = 'Montserrat, Arial, sans-serif';

/* a three-shot plan so the composition opens in the Studio without a props file */
const DEMO_AUTHOR: AuthorPlan = {
  video: 'demo', cast: {a: {name: 'A man', aliases: ['man']}, b: {name: 'A friend', aliases: ['friend']}},
  places: {road: {label: 'a road', ground: '#B9A27C', sky: '#CFE0EA'}},
  shots: [
    {id: 'wide', place: 'road', shows: 'two people far apart on a road', subject: 'a', size: 'WS', move: 'pushIn', actors: {a: [-1, 0], b: [2, -4]}, text: ['A MAN WAITS']},
    {id: 'close', from: 'His friend', place: 'road', shows: 'the man sees his friend', subject: 'a', size: 'MCU', actors: {a: [-1, 0], b: [2, -4]}},
    {id: 'two', from: 'is late', place: 'road', shows: 'the friend arrives beside him', subject: 'b', size: 'FS', actors: {a: [-1, 0], b: [0.2, -0.3]}},
  ],
};
const DEMO_WORDS = 'A man waits on the road. His friend is late again.'.split(' ').map((word, i) => ({word, start: 0.2 + i * 0.42, end: 0.55 + i * 0.42}));
export const DEMO_PLAN: AnimPlan = resolvePlan(DEMO_AUTHOR, DEMO_WORDS, {estimated: true});

/* ------------------------------------------------------------------ small helpers ------------------------------------------------------------------ */
const wrap = (s: string, max: number): string[] => {
  const out: string[] = []; let line = '';
  for (const w of s.split(/\s+/)) { if (line && (line + ' ' + w).length > max) { out.push(line); line = w; } else line = line ? line + ' ' + w : w; }
  if (line) out.push(line); return out;
};
/** A ground line, cut at the camera's near plane, as screen points (or null when it is all behind the camera). */
const groundSeg = (cam: Cam3, A: V3, B: V3): [number, number, number, number] | null => {
  const a = projectPoint(cam, A), b = projectPoint(cam, B), near = 1.2;
  if (a.depth < near && b.depth < near) return null;
  let P = A, Q = B;
  if (a.depth < near) P = lerpV(A, B, (near - a.depth) / (b.depth - a.depth));
  if (b.depth < near) Q = lerpV(B, A, (near - b.depth) / (a.depth - b.depth));
  const p = projectPoint(cam, P), q2 = projectPoint(cam, Q);
  return [p.x, p.y, q2.x, q2.y];
};
const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f((n >> 16) & 255)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`; };

/* ------------------------------------------------------------------ a block figure ------------------------------------------------------------------ */
const BlockFigure: React.FC<{cam: Cam3; a: RActor; subject: boolean}> = ({cam, a, subject}) => {
  const k = a.child ? FIG.child : 1, feet = projectPoint(cam, a.pos), top = projectPoint(cam, [a.pos[0], a.pos[1] + FIG.top * k, a.pos[2]]);
  if (feet.depth < 0.35 || top.depth < 0.35) return null;
  const s = (feet.y - top.y) / (FIG.top * k), sk = s * k, x = (feet.x + top.x) / 2;
  if (!(s > 0) || s > 4000) return null;
  // is the camera in front of the person?
  const fr = (a.facing * Math.PI) / 180, toCam = [cam.pos[0] - a.pos[0], cam.pos[2] - a.pos[2]], l = Math.hypot(toCam[0], toCam[1]) || 1;
  const front = (Math.sin(fr) * toCam[0] + Math.cos(fr) * toCam[1]) / l, side = (Math.cos(fr) * toCam[0] - Math.sin(fr) * toCam[1]) / l;
  const bw = FIG.bodyW * sk, bt = feet.y - FIG.bodyTop * sk, hy = feet.y - FIG.headY * sk, hr = FIG.headR * sk, sw = Math.max(2.5, Math.min(9, s * 0.012)) * (subject ? 1.5 : 1);
  const eyeDx = hr * 0.36, look = -side * hr * 0.3;
  return (
    <g>
      <ellipse cx={x} cy={feet.y} rx={bw * 0.75} ry={Math.max(3, bw * 0.16)} fill="#000" opacity={0.22} />
      <rect x={x - bw / 2} y={bt} width={bw} height={feet.y - bt} rx={bw * 0.28} fill={a.colour} stroke={INK} strokeWidth={sw} />
      {a.holy && <path d={`M ${x - bw / 2} ${bt + bw * 0.2} L ${x + bw / 2} ${bt + (feet.y - bt) * 0.62} L ${x + bw / 2} ${bt + (feet.y - bt) * 0.9} L ${x - bw / 2} ${bt + bw * 0.75} Z`} fill="#1F3A93" opacity={0.9} />}
      <circle cx={x} cy={hy} r={hr} fill={front >= 0 ? '#E3B58A' : shade('#5A4634', 1)} stroke={INK} strokeWidth={sw} />
      {front >= 0
        ? <g fill={INK}><ellipse cx={x - eyeDx + look} cy={hy + hr * 0.05} rx={hr * 0.11} ry={hr * 0.16} /><ellipse cx={x + eyeDx + look} cy={hy + hr * 0.05} rx={hr * 0.11} ry={hr * 0.16} />
            <path d={`M ${x - hr * 0.98} ${hy - hr * 0.2} A ${hr} ${hr} 0 0 1 ${x + hr * 0.98} ${hy - hr * 0.2} L ${x + hr * 0.7} ${hy - hr * 0.5} L ${x - hr * 0.7} ${hy - hr * 0.5} Z`} fill="#5A4634" /></g>
        : null}
      <text x={x} y={Math.min(H * 0.6, feet.y + Math.max(26, s * 0.13))} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={Math.max(26, Math.min(44, s * 0.11))} fill="#FFFFFF" stroke={INK} strokeWidth={6} paintOrder="stroke">{a.name.toUpperCase()}</text>
    </g>
  );
};

/* ------------------------------------------------------------------ one shot's picture ------------------------------------------------------------------ */
const ScenePicture: React.FC<{plan: AnimPlan; s: RShot; t: number}> = ({plan, s, t}) => {
  const cam = camAtShot(s, t), place = plan.places[s.place ?? ''] ?? {label: '', ground: '#B8A88A', sky: '#CDDCE6'};
  const B = basisOf(cam.pos, cam.target), far: V3 = [cam.pos[0] + B.f[0] * 4000, 0, cam.pos[2] + B.f[2] * 4000];
  const hz = Math.hypot(B.f[0], B.f[2]) > 0.05 ? projectPoint(cam, far).y : B.f[1] < 0 ? -200 : H + 200;
  const cx = Math.round(cam.target[0]), cz = Math.round(cam.target[2]), R = 14, lines: [number, number, number, number][] = [];
  for (let i = -R; i <= R; i++) {
    const a = groundSeg(cam, [cx + i, 0, cz - R], [cx + i, 0, cz + R]); if (a) lines.push(a);
    const b = groundSeg(cam, [cx - R, 0, cz + i], [cx + R, 0, cz + i]); if (b) lines.push(b);
  }
  const order = [...s.actors].filter((a) => a.id !== s.pov).sort((a, b) => projectPoint(cam, b.pos).depth - projectPoint(cam, a.pos).depth);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <rect width={W} height={H} fill={place.sky} />
      <rect x={-10} y={hz} width={W + 20} height={Math.max(0, H - hz) + 10} fill={place.ground} />
      <g stroke={shade(place.ground, 0.82)} strokeWidth={2} opacity={0.8}>{lines.map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} />)}</g>
      {(place.props ?? []).map((p) => {
        const c: V3 = [p.at[0], 0, p.at[1]], q = projectPoint(cam, c); if (q.depth < 0.6) return null;
        const a = projectPoint(cam, [c[0] - B.r[0] * p.w / 2, 0, c[2] - B.r[2] * p.w / 2]), b = projectPoint(cam, [c[0] + B.r[0] * p.w / 2, 0, c[2] + B.r[2] * p.w / 2]), top = projectPoint(cam, [c[0], p.h, c[2]]);
        const x0 = Math.min(a.x, b.x), ww = Math.abs(b.x - a.x), y0 = top.y, hh = q.y - top.y;
        return <g key={p.id}><rect x={x0} y={y0} width={ww} height={hh} fill={p.colour ?? shade(place.ground, 0.7)} stroke={INK} strokeWidth={3} opacity={0.92} />
          <text x={x0 + ww / 2} y={y0 + hh / 2 + 10} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={Math.max(22, Math.min(40, ww * 0.16))} fill="#FFFFFF" opacity={0.9}>{p.id}</text></g>;
      })}
      {order.map((a) => <BlockFigure key={a.id} cam={cam} a={a} subject={a.id === s.subject} />)}
    </svg>
  );
};

const FlatPicture: React.FC<{s: RShot; t: number}> = ({s, t}) => {
  const L = Math.max(0.01, s.t1 - s.t0), k = 1 + 0.04 * Math.min(1, (t - s.t0) / L), lines = wrap(s.shows, 30).slice(0, 9);
  const tint: Record<string, string> = {card: '#EFE3C8', insert: '#E6DCC6', split: '#DDE3E0', map: '#DCE5D0'};
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <rect width={W} height={H} fill="#3A3128" />
      <g transform={`translate(540 760) scale(${k.toFixed(4)}) translate(-540 -760)`}>
        <rect x={70} y={250} width={940} height={1000} rx={18} fill={tint[s.kind] ?? '#EFE3C8'} stroke={INK} strokeWidth={6} />
        {s.kind === 'split' && <line x1={540} y1={250} x2={540} y2={1250} stroke={INK} strokeWidth={6} />}
        <text x={104} y={312} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#9E2B22">{s.kind.toUpperCase()}{s.device ? ' · ' + s.device.toUpperCase() : ''}</text>
        {lines.map((l, i) => <text key={i} x={540} y={640 + (i - (lines.length - 1) / 2) * 58} textAnchor="middle" fontFamily={FONT} fontStyle="italic" fontWeight={600} fontSize={42} fill={INK}>{l}</text>)}
      </g>
    </svg>
  );
};

const Picture: React.FC<{plan: AnimPlan; s: RShot; t: number}> = ({plan, s, t}) => (s.kind === 'scene' ? <ScenePicture plan={plan} s={s} t={t} /> : <FlatPicture s={s} t={t} />);

/* ------------------------------------------------------------------ the player ------------------------------------------------------------------ */
const TAG_COL: Record<string, string> = {hook: '#FFD93B', proof: '#6BCB77', rehook: '#4D96FF', answer: '#FF6B6B', turn: '#C77DFF', payoff: '#FF9F1C', hero: '#FFFFFF'};

export const Animatic: React.FC<{plan?: AnimPlan; guides?: boolean}> = ({plan = DEMO_PLAN, guides = true}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const tl = React.useMemo(() => new Timeline(plan.words, fps), [plan, fps]);
  const capOpt = React.useMemo(() => ({maxWords: plan.captions.maxWords ?? 3, maxChars: plan.captions.maxChars ?? 12, emphasis: plan.captions.emphasis, keep: plan.captions.keep}), [plan]);
  const s = shotAtTime(plan, t), i = plan.shots.indexOf(s), prev = plan.shots[i - 1], next = plan.shots[i + 1];
  const fIn = Math.round((t - s.t0) * fps), fOut = Math.round((s.t1 - t) * fps), tin = s.in, tout = next?.in;
  // how the picture is pushed about by the transition on either side of it
  let tx = 0, sc = 1, blurX = 0;
  if (tin === 'whip' && fIn < 5) { tx = 520 * (1 - fIn / 5) ** 2; blurX = 34 * (1 - fIn / 5); }
  if ((tout === 'whip' || tout === 'loop') && fOut <= 4) { tx = -520 * (1 - fOut / 5) ** 2; blurX = 34 * (1 - fOut / 5); }
  if (tin === 'zoomThrough' && fIn < 6) sc = 0.45 + 0.55 * (fIn / 6);
  if (tout === 'zoomThrough' && fOut <= 6) sc = 1 + 2.4 * (1 - fOut / 6) ** 2;
  const hook = !!s.tags?.includes('hook') && !!s.text?.length;
  const live = s.beats.find((b) => t >= b.t && t < b.t + 0.75);
  const note = wrap(s.shows, 52).slice(0, 3);
  const sizeTxt = s.kind === 'scene' ? `${s.pov ? 'POV ' : s.ots ? 'OTS ' : ''}${s.size ?? 'MS'}${s.sizeEnd && s.sizeEnd !== s.size ? '→' + s.sizeEnd : ''} · ${s.elev <= -7 ? 'low' : s.elev >= 55 ? 'top' : s.elev >= 14 ? 'high' : 'eye'} · ${s.move ?? 'drift'}` : s.kind;
  const X0 = 40, X1 = 1040, bar = (x: number) => X0 + (x / plan.dur) * (X1 - X0);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `translateX(${tx.toFixed(1)}px) scale(${sc.toFixed(4)})`, filter: blurX > 0.5 ? `blur(${(blurX * 0.5).toFixed(1)}px)` : undefined}}>
        <Picture plan={plan} s={s} t={t} />
        {tin === 'morph' && prev && fIn < 12 && <AbsoluteFill style={{opacity: 1 - fIn / 12}}><Picture plan={plan} s={prev} t={prev.t1 - 1 / fps} /></AbsoluteFill>}
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {tin === 'smash' && fIn < 5 && <rect width={W} height={H} fill="#000" />}
        {tin === 'flash' && fIn < 3 && <rect width={W} height={H} fill="#FFF3D0" opacity={[1, 0.7, 0.35][fIn]} />}
        {tin === 'wipe' && fIn < 5 && <rect x={-200 + fIn * 300} y={0} width={1500 - fIn * 300} height={H} fill="#16110C" />}
        {tout === 'wipe' && fOut <= 5 && <rect x={-200} y={0} width={(6 - fOut) * 260} height={H} fill="#16110C" />}
        {/* words on screen besides the caption */}
        {(s.text ?? []).map((line, k) => {
          const ls = wrap(line, hook ? 16 : 24), y0 = hook ? 768 - (ls.length - 1) * 46 : 300 + k * 150, fs = hook ? 84 : 58;
          return ls.map((l, j) => <text key={`${k}-${j}`} x={540} y={y0 + j * (fs + 8)} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={fs} fill={hook ? '#FFD93B' : '#FFFFFF'} stroke={INK} strokeWidth={12} paintOrder="stroke">{l}</text>);
        })}
        {/* an event inside the shot */}
        {live && <g><rect x={60} y={196} width={Math.min(940, 60 + live.what.length * 19)} height={56} rx={12} fill="#6BCB77" stroke={INK} strokeWidth={4} /><text x={84} y={235} fontFamily={FONT} fontWeight={800} fontSize={30} fill={INK}>EVENT: {live.what.slice(0, 46)}</text></g>}
        {/* the transition's name, for half a second */}
        {tin !== 'cut' && fIn < 16 && <g><rect x={60} y={124} width={Math.min(940, 80 + (TRANSITIONS[tin].name.length + (s.inNote ? 2 + String(Object.values(s.inNote)[0]).length : 0)) * 19)} height={56} rx={12} fill="#4D96FF" stroke={INK} strokeWidth={4} />
          <text x={84} y={163} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#FFFFFF">{TRANSITIONS[tin].name.toUpperCase()}{s.inNote ? ': ' + String(Object.values(s.inNote)[0]).slice(0, 30) : ''}</text></g>}
      </svg>
      {!hook && <Captions tl={tl} options={capOpt} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {guides && <g>
          <rect x={W * 0.85} y={H * 0.3} width={W * 0.15} height={H * 0.48} fill="#FF3B30" opacity={0.1} />
          <line x1={0} y1={H * 0.62} x2={W * 0.85} y2={H * 0.62} stroke="#FFD93B" strokeWidth={2} strokeDasharray="10 12" opacity={0.5} />
          <line x1={0} y1={H * 0.72} x2={W * 0.85} y2={H * 0.72} stroke="#FFD93B" strokeWidth={2} strokeDasharray="10 12" opacity={0.5} />
        </g>}
        {/* the shot's own note, in the part of the screen the app covers anyway */}
        <rect x={0} y={H * 0.78} width={W} height={H * 0.22} fill="#15110D" opacity={0.93} />
        <text x={X0} y={1552} fontFamily={FONT} fontWeight={800} fontSize={40} fill="#FFD93B">{String(s.n).padStart(2, '0')}/{plan.shots.length} · {s.id.toUpperCase().slice(0, 30)}</text>
        <text x={X1} y={1552} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={32} fill="#FFFFFF">{sizeTxt}</text>
        {note.map((l, k) => <text key={k} x={X0} y={1606 + k * 44} fontFamily={FONT} fontWeight={600} fontSize={34} fill="#F2EADB">{l}</text>)}
        {s.feel && <text x={X0} y={1756} fontFamily={FONT} fontStyle="italic" fontWeight={600} fontSize={30} fill="#9FD3FF">feel: {s.feel.slice(0, 58)}</text>}
        {/* the timeline */}
        {plan.shots.map((x) => { const tag = (x.tags ?? []).find((g) => TAG_COL[g]); return <rect key={x.n} x={bar(x.t0) + 1.5} y={1800} width={Math.max(2, bar(x.t1) - bar(x.t0) - 3)} height={40} fill={x === s ? '#FFFFFF' : tag ? TAG_COL[tag] : x.kind === 'scene' ? '#6E6252' : '#8A7A5E'} opacity={x === s ? 1 : tag ? 0.9 : 0.7} />; })}
        <rect x={bar(t) - 3} y={1788} width={6} height={64} fill="#FF3B30" />
        <text x={X0} y={1892} fontFamily={FONT} fontWeight={700} fontSize={28} fill="#BDB3A2">{t.toFixed(1)} / {plan.dur.toFixed(1)} s · {plan.video} {plan.version}{plan.estimated ? ' · ESTIMATED TIMINGS' : ''} · {s.place ? plan.places[s.place]?.label ?? s.place : ''}</text>
      </svg>
      {plan.voice ? <Audio src={staticFile(plan.voice)} /> : null}
    </AbsoluteFill>
  );
};

export const animaticSizes = ANIM_SIZE;
