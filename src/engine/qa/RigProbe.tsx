/* RIG PROBE (Ultra T09 / T32 shared plumbing, 2026-12-18).

   WHY: every existing check looks at numbers typed in the scene file or at finished pixels. None looks at the SOLVED rig —
   where the elbow really ended up, what is really drawn over a face. The mistakes the owner found in Goliath v3.1–v3.3
   (a crooked free arm, a spear across a face, a hand in front of a shield) were all visible there.

   HOW: when a render is started with the setting REMOTION_RIG_PROBE=1 (tools/probe_scene.mjs does this), every <Person>
   adds a few EMPTY marker groups at its joints and name tags on its parts. After each frame is laid out, the markers report
   their true screen positions, and each face is "hit tested": at 21 points on the face, what is the top thing the browser
   would paint there? Its own face, its own hand, another person, a held prop, a caption?  The numbers are written to the
   browser log as `RIGPROBE {json}` and collected by the tool.

   When the setting is off (every normal render) NOTHING is added: no elements, no attributes. Old videos are pixel-identical. */
import React, {useLayoutEffect, useRef} from 'react';
import {Internals, continueRender, delayRender} from 'remotion';

type Pt = [number, number];

export const probeOn = (): boolean => {
  try {
    const w = typeof window !== 'undefined' ? (window as unknown as {process?: {env?: Record<string, string>}; __RIG_PROBE?: boolean}) : undefined;
    return !!w && (w.__RIG_PROBE === true || w.process?.env?.REMOTION_RIG_PROBE === '1');
  } catch {
    return false;
  }
};

/** attribute that names a rig part for the hit test: spread it on the part's <g>. `undefined` when the probe is off. */
export const probeTag = (on: boolean, rid: string, part: string): {'data-rp': string} | undefined => (on ? {'data-rp': `${rid}:${part}`} : undefined);

let styled = false;
const ensureHitStyle = () => {
  if (styled || typeof document === 'undefined') return;
  styled = true;
  // Make the browser's hit test answer "what is PAINTED here?": layout boxes, pictures and canvases are transparent to it,
  // SVG shapes count only where they are painted, HTML text counts (marked per frame), and anything this probe has
  // judged see-through (full-frame washes, glows, faint shapes) is skipped.
  const st = document.createElement('style');
  st.textContent = [
    'html, body, div, span, p, section, article, header, footer, img, video, canvas, h1, h2, h3, h4, b, i, strong, em, svg { pointer-events: none !important; }',
    'svg * { pointer-events: visiblePainted !important; }',
    '[data-rp-text] { pointer-events: auto !important; }',
    '[data-rp-skip], [data-rp-skip] * { pointer-events: none !important; }',
  ].join('\n');
  document.head.appendChild(st);
};

const hasOwnText = (el: Element) => Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0);

/** once per frame per tab: forget last frame's see-through marks, mark the HTML elements that carry text */
const prepareFrame = (frame: number) => {
  const w = window as unknown as {__rpFrame?: number};
  if (w.__rpFrame === frame) return;
  w.__rpFrame = frame;
  ensureHitStyle();
  document.querySelectorAll('[data-rp-skip]').forEach((e) => e.removeAttribute('data-rp-skip'));
  document.querySelectorAll('[data-rp-text]').forEach((e) => e.removeAttribute('data-rp-text'));
  document.querySelectorAll('div, span, p, h1, h2, h3, h4, b, i, strong, em').forEach((e) => { if (hasOwnText(e)) e.setAttribute('data-rp-text', '1'); });
};

const cumOpacity = (el: Element): number => {
  let o = 1;
  for (let e: Element | null = el; e && e !== document.body; e = e.parentElement) {
    const a = e.getAttribute('opacity');
    if (a !== null && a !== '') o *= Number(a);
    const s = (e as HTMLElement).style?.opacity;
    if (s) o *= Number(s);
    if (e === el && e instanceof SVGElement) {
      // a shape that is only a faint stroke or a faint fill does not hide what is under it
      const fo = e.getAttribute('fill-opacity'), so = e.getAttribute('stroke-opacity');
      if (e.getAttribute('fill') === 'none' && so !== null) o *= Number(so);
      else if (fo !== null) o *= Number(fo);
    }
  }
  return o;
};

const inTextRects = (el: Element, x: number, y: number): boolean => {
  const rg = document.createRange();
  rg.selectNodeContents(el);
  return Array.from(rg.getClientRects()).some((b) => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom);
};

type Cover = {n: number; face: number; ownArm: number; ownProp: number; other: number; text: number; scenery: number; by: string[]};

/** what is painted on top of this head? 21 points inside the face disc */
const faceCover = (rid: string, c: Pt, r: number, frame: number): Cover | undefined => {
  const W = window.innerWidth, H = window.innerHeight;
  if (r < 16 || c[0] < -r || c[0] > W + r || c[1] < -r || c[1] > H + r) return undefined;   // too small to read, or off screen
  prepareFrame(frame);
  const cov: Cover = {n: 0, face: 0, ownArm: 0, ownProp: 0, other: 0, text: 0, scenery: 0, by: []};
  const by: Record<string, number> = {};
  const big = W * H * 0.45;
  const pts: Pt[] = [[0, 0]];
  [0.42, 0.78].forEach((k, ring) => { const m = ring === 0 ? 8 : 12; for (let i = 0; i < m; i++) { const a = (i / m) * Math.PI * 2 + ring * 0.2; pts.push([Math.cos(a) * k, Math.sin(a) * k]); } });
  for (const [ux, uy] of pts) {
    const px = c[0] + ux * r, py = c[1] + uy * r;
    if (px < 0 || py < 0 || px >= W || py >= H) continue;
    for (let guard = 0; guard < 10; guard++) {
      const el = document.elementFromPoint(px, py);
      if (!el) break;
      const tag = el.tagName.toLowerCase();
      const svg = el instanceof SVGElement;
      let skip: Element | null = null;
      if (!svg) { if (!inTextRects(el, px, py)) skip = el; }
      else if (tag !== 'text' && tag !== 'tspan') {
        const b = el.getBoundingClientRect();
        const blurOn = (e: Element | null) => !!e && ((e as SVGElement).style?.filter?.includes('blur') || (e.getAttribute('filter') ?? '').length > 0);
        if (b.width * b.height > big) skip = el;                                  // full-frame shades and washes
        else if (blurOn(el)) skip = el;                                           // glows
        else if (blurOn(el.parentElement)) skip = el.parentElement;
        else if (cumOpacity(el) < 0.4) skip = el;
      }
      if (skip) { skip.setAttribute('data-rp-skip', '1'); continue; }
      const own = el.closest('[data-rp]')?.getAttribute('data-rp');
      let kind: 'face' | 'ownArm' | 'ownProp' | 'other' | 'text' | 'scenery';
      if (own) {
        const [orid, part] = own.split(':');
        if (orid === rid) kind = part.startsWith('hold') ? 'ownProp' : part.startsWith('arm') ? 'ownArm' : 'face';
        else kind = 'other';
        if (kind !== 'face') { const k = `${orid === rid ? 'own' : 'rig ' + orid} ${part}`; by[k] = (by[k] ?? 0) + 1; }
      } else if (!svg || tag === 'text' || tag === 'tspan') {
        kind = 'text';
        const k = `text "${(el.textContent ?? '').trim().slice(0, 24)}"`;
        by[k] = (by[k] ?? 0) + 1;
      } else {
        kind = 'scenery';
        const k = `${tag} ${el.getAttribute('fill') ?? ''}`.trim();
        by[k] = (by[k] ?? 0) + 1;
      }
      cov.n++;
      cov[kind]++;
      break;
    }
  }
  cov.by = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} x${v}`);
  return cov;
};

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Invisible markers at rig points. `part="rig"` sits in the body frame, `part="head"` inside the head group. */
export const RigProbeMarks: React.FC<{rid: string; part: 'rig' | 'head' | 'handl' | 'handr' | 'contact' | 'cell' | 'feet' | 'unseen' | 'thing' /* stage 3: a marked object, src/engine/physics/PhysMark.tsx */; info?: Record<string, unknown>; pts: Record<string, Pt>}> = ({rid, part, info, pts}) => {
  const ref = useRef<SVGGElement>(null);
  const frame = Internals.Timeline.useTimelinePosition();
  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return undefined;
    // On a tab's first frame Remotion still holds the picture in an off-screen holder (position: fixed; top: -999999px, no
    // size) when layout effects run. Measuring there gives wrong positions and the hit test sees nothing, so wait (holding
    // the frame with delayRender) until the frame sits on the page.
    const measure = (): boolean => {
      const b = Internals.portalNode().getBoundingClientRect();
      if (!(b.width > 0) || b.top < -10000) return false;
      const scr: Record<string, Pt> = {};
      Array.from(g.children).forEach((el) => {
        const m = (el as SVGGElement).getScreenCTM();
        const k = el.getAttribute('data-k');
        if (m && k) scr[k] = [r1(m.e - b.left), r1(m.f - b.top)];
      });
      let cover: Cover | undefined;
      if (part === 'head' && scr.c && scr.r && !(info && info.back)) cover = faceCover(rid, [scr.c[0] + b.left, scr.c[1] + b.top], Math.hypot(scr.r[0] - scr.c[0], scr.r[1] - scr.c[1]), frame);
      const local: Record<string, Pt> = {};
      Object.entries(pts).forEach(([k, p]) => { local[k] = [r1(p[0]), r1(p[1])]; });
      // eslint-disable-next-line no-console
      console.log('RIGPROBE ' + JSON.stringify({f: frame, rid, part, op: r1(cumOpacity(g)), info, scr, local, cover, vw: Math.round(b.width), vh: Math.round(b.height)}));
      return true;
    };
    if (measure()) return undefined;
    const handle = delayRender('rig probe: waiting for the frame to be placed on the page');
    let tries = 0, done = false;
    const finish = () => { if (!done) { done = true; continueRender(handle); } };
    const tick = () => { if (done) return; if (measure() || ++tries > 80) finish(); else setTimeout(tick, 16); };
    setTimeout(tick, 0);
    return finish;
  });
  return (
    <g ref={ref} data-rpm={`${rid}:${part}`}>
      {Object.entries(pts).map(([k, p]) => <g key={k} data-k={k} transform={`translate(${p[0]} ${p[1]})`} />)}
    </g>
  );
};
