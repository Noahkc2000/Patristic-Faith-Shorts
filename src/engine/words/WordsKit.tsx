/* WORDS AND GRAPHICS ON SCREEN: THE KIT (Ultra T25, 2026-12-20, Christian channel; opt-in).

   One look for every word that is drawn in the picture, so a viewer knows the channel from a single frame:
     <VerseCard>      the ONE Scripture page: real English text, the spoken words light as they are said, same motion every time
     <KeyWord>        one key word that lands ON its spoken word
     <LampCaptions>   the locked caption band, with names and set phrases that are never split
     <Ledger> <FamilyTree> <Compare> <TimeLine> <MapCallout>   the diagram kit: at most two fresh things to read at once
     <TextScan>       reports every piece of text to the probe (size, place), for tools/qa_text_size.py

   All sizes come from WordsStd.ts (cap height on a phone). Every text element carries its job (`data-txt`), so the
   checker measures the finished picture and not the code. Nothing here fades in: things pop (3 to 6 frames) or cut. */
import React from 'react';
import {Internals, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {Captions, CaptionOptions} from '../../components/Captions';
import {Timeline, Word} from '../../lib/timing';
import {FONT} from '../../theme';
import {CAPTION_LOCK} from '../ViewerFocus';
import {probeOn} from '../qa/RigProbe';
import {CAP_RATIO, MIN_CAP, TEXT_SAFE, TextRole, VERSE, autoKeep, fontFor, itemStrength, verseExcerpt, verseLighting, verseSize} from './WordsStd';

export const WORD_COL = {ink: '#1B1611', page: '#F4EAD3', pageEdge: '#E4D5B4', red: '#9E2B22', gold: '#E8B422', lit: '#F6CF5A', white: '#FFFFFF', yellow: '#FFD93B', quiet: '#6B5E4C', green: '#2F7D4F'} as const;
const F = {body: FONT.quote, title: FONT.title, bold: FONT.caption};
const useT = (t?: number) => { const f = useCurrentFrame(), {fps} = useVideoConfig(); return {t: t ?? f / fps, fps}; };
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const outBack = (x: number, s = 1.5) => { const k = clamp01(x) - 1; return 1 + (s + 1) * k * k * k + s * k * k; };
const outExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(x)));
/** the pop every card and label uses: 0.9 to 1.0 in `frames`, a hair past 1 on the way */
const pop = (t: number, at: number, fps: number, frames = 6, from = 0.9) => from + (1 - from) * outBack(((t - at) * fps) / frames);
/** what every text element tells the checker: its job, its font's cap ratio, the thing it belongs to (label and amount of one row are ONE thing to read) and whether it is fresh */
const tag = (role: TextRole, font: keyof typeof CAP_RATIO, g?: string, live = true) => ({'data-txt': role, 'data-cap': String(CAP_RATIO[font]), ...(g ? {'data-g': g} : {}), 'data-live': live ? '1' : '0'});
const outline = (px: number, col = WORD_COL.ink): React.CSSProperties => ({WebkitTextStroke: `${px}px ${col}`, paintOrder: 'stroke fill', textShadow: `0 ${Math.round(px * 0.5)}px 0 ${col}`});

/* ------------------------------------------------------------------ the probe ------------------------------------------------------------------ */
/** Reports every text element of the frame to the probe as `TEXTPROBE {json}`. Mounted by every kit component; only the
    first one in a frame does the work. Costs nothing in a normal render (the probe is off). */
export const TextScan: React.FC = () => {
  const frame = Internals.Timeline.useTimelinePosition();   // the composition's own frame, also inside a <Sequence> (as the rig probe reports)
  React.useLayoutEffect(() => {
    if (!probeOn()) return undefined;
    const w = window as unknown as {__txtScan?: number};
    if (w.__txtScan === frame) return undefined;
    w.__txtScan = frame;
    // on a tab's first frame the picture is still held off screen: wait until it is placed (as the rig probe does)
    const measure = (): boolean => {
      const root = Internals.portalNode(), b = root.getBoundingClientRect();
      if (!(b.width > 0) || b.top < -10000) return false;
      const els: {el: Element; role: string; cap: number; g?: string; live?: boolean}[] = [];
      root.querySelectorAll('[data-txt]').forEach((el) => els.push({el, role: el.getAttribute('data-txt')!, cap: Number(el.getAttribute('data-cap') ?? 0.68), g: el.getAttribute('data-g') ?? undefined, live: el.getAttribute('data-live') !== '0'}));
      root.querySelectorAll('[data-txt-group]').forEach((g) => g.querySelectorAll('span').forEach((el) => { if (!el.children.length && (el.textContent ?? '').trim()) els.push({el, role: g.getAttribute('data-txt-group')!, cap: Number(g.getAttribute('data-cap') ?? 0.7)}); }));
      const out: unknown[] = [];
      for (const {el, role, cap, g, live} of els) {
        const text = (el.textContent ?? '').trim(); if (!text) continue;
        let op = 1, hidden = false;
        for (let n: Element | null = el; n && n !== root.parentElement; n = n.parentElement) { const cs = getComputedStyle(n); op *= Number(cs.opacity); if (cs.visibility === 'hidden' || cs.display === 'none') hidden = true; }
        if (hidden || op < 0.05) continue;
        const r = el.getBoundingClientRect(), fs = parseFloat(getComputedStyle(el).fontSize), ow = (el as HTMLElement).offsetWidth;
        const sc = ow > 0 ? r.width / ow : 1;
        out.push({role, text: text.slice(0, 48), box: [r.left - b.left, r.top - b.top, r.width, r.height].map((v) => Math.round(v * 10) / 10), cap: Math.round(fs * sc * cap * 10) / 10, op: Math.round(op * 100) / 100, ...(g ? {g} : {}), live: live === false ? 0 : 1});
      }
      // eslint-disable-next-line no-console
      console.log('TEXTPROBE ' + JSON.stringify({f: frame, vw: Math.round(b.width), items: out}));
      return true;
    };
    if (measure()) return undefined;
    const handle = delayRender('text probe: waiting for the frame to be placed on the page');
    let tries = 0, done = false;
    const finish = () => { if (!done) { done = true; continueRender(handle); } };
    const tick = () => { if (done) return; if (measure() || ++tries > 80) finish(); else setTimeout(tick, 16); };
    setTimeout(tick, 0);
    return finish;
  });
  return null;
};

/* ------------------------------------------------------------------ the lamp mark ------------------------------------------------------------------ */
/** The channel's small mark on its Scripture page: a clay lamp with its flame at the nozzle. */
export const LampMark: React.FC<{size?: number; color?: string}> = ({size = 46, color = WORD_COL.red}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" style={{display: 'block'}}>
    <path d="M6 30 C6 23 14 21 22 21 C30 21 34 23 40 26 L45 25 L42 31 C36 37 28 38 20 38 C11 38 6 36 6 30 Z" fill={color} />
    <path d="M9 30 C4 30 3 24 8 23" stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" />
    <path d="M43 22 C40 18 44 15 43 10 C47 14 48 19 43 22 Z" fill={WORD_COL.gold} />
  </svg>
);

/* ------------------------------------------------------------------ the verse card ------------------------------------------------------------------ */
export type VerseCardProps = {
  /** "Matthew 8:22" */
  refText: string;
  /** the verse, in real English */
  text: string;
  /** the narration's word timings (the spoken words light as they are said) */
  words: Word[];
  /** the seconds between which the verse is spoken */
  from?: number; to?: number;
  /** when the card appears (default: 0.25 s before the first lit word) and when it is cut away */
  at?: number; until?: number;
  /** the middle of the card, px from the top (default 36 % of the height) */
  y?: number;
  /** a small line under the reference: the translation, or "ONE READING" */
  note?: string;
  /** light every word from the start (a verse that is shown, not read aloud) */
  allLit?: boolean;
  t?: number;
};
/** THE Scripture page. One design, one motion, in every video: a parchment page laid down square to the camera, the
    reference in red capitals with the lamp mark, the verse in real English, and a warm bar that sweeps under each word
    as the narrator says it. Words that are not spoken stay as quiet, readable text. */
const curly = (s: string) => s.replace(/(^|[\s(])"/g, '$1\u201C').replace(/"/g, '\u201D').replace(/(^|[\s(\u201C])'/g, '$1\u2018').replace(/'/g, '\u2019');
export const VerseCard: React.FC<VerseCardProps> = ({refText, text: textIn, words, from = 0, to = Infinity, at, until, y = 0.36 * 1920, note, allLit, t: tp}) => {
  const {t, fps} = useT(tp);
  const text = React.useMemo(() => curly(textIn), [textIn]);
  const lit0 = React.useMemo(() => verseLighting(text, words, from, to), [text, words, from, to]);
  const shown = React.useMemo(() => verseExcerpt(text, lit0), [text, lit0]);
  const lit = React.useMemo(() => (shown === text ? lit0 : verseLighting(shown, words, from, to)), [shown, text, lit0, words, from, to]);
  const firstLit = lit.find((x) => x.at !== null)?.at ?? from, start = at ?? Math.max(0, firstLit - 0.25);
  if (t < start || (until !== undefined && t >= until)) return <TextScan />;
  const size = verseSize(shown), k = pop(t, start, fps, 6, 0.92), lay = outExpo(((t - start) * fps) / 8);
  return (
    <div style={{position: 'absolute', left: (1080 - VERSE.width) / 2 - 20, top: y, width: VERSE.width, transform: `translateY(-50%) scale(${k.toFixed(4)}) rotate(${(-1.2 * (1 - lay)).toFixed(3)}deg)`, transformOrigin: '50% 50%'}}>
      <TextScan />
      <div style={{background: `linear-gradient(180deg, ${WORD_COL.page} 0%, ${WORD_COL.page} 70%, ${WORD_COL.pageEdge} 100%)`, borderRadius: 10, padding: `${VERSE.pad - 14}px ${VERSE.pad}px ${VERSE.pad - 6}px`, boxShadow: `0 ${Math.round(8 + 14 * lay)}px ${Math.round(18 + 30 * lay)}px rgba(0, 0, 0, 0.42), inset 0 0 0 1px rgba(120, 96, 60, 0.18)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14}}>
          <LampMark size={58} />
          <div style={{flex: 1}}>
            <div {...tag('ref', 'cinzel', 'card:' + refText)} style={{fontFamily: F.title, fontWeight: 700, fontSize: Math.max(44, fontFor('ref', 'cinzel')), letterSpacing: 3, color: WORD_COL.red, lineHeight: 1.05}}>{refText.toUpperCase()}</div>
            {note && <div {...tag('note', 'montserrat', 'card:' + refText)} style={{fontFamily: F.bold, fontWeight: 700, fontSize: Math.max(32, fontFor('note', 'montserrat')), letterSpacing: 2, color: WORD_COL.quiet, marginTop: 4}}>{note.toUpperCase()}</div>}
          </div>
        </div>
        <div style={{height: 3, background: WORD_COL.gold, opacity: 0.85, borderRadius: 2, marginBottom: 18, transformOrigin: '0 50%', transform: `scaleX(${outExpo(((t - start) * fps - 2) / 10).toFixed(4)})`}} />
        <div style={{fontFamily: F.body, fontSize: size, lineHeight: 1.22, color: WORD_COL.ink, display: 'flex', flexWrap: 'wrap', columnGap: size * 0.26, rowGap: 0}}>
          {lit.map((w, i) => {
            const on = allLit || (w.at !== null && t >= w.at - 0.03), sweep = allLit ? 1 : w.at === null ? 0 : clamp01(((t - (w.at - 0.03)) * fps) / 4);
            return (
              <span key={i} {...tag('verse', 'garamond', 'card:' + refText)} data-w={i} style={{position: 'relative', fontWeight: on ? 700 : 500, color: on ? WORD_COL.ink : WORD_COL.quiet, whiteSpace: 'nowrap', backgroundImage: `linear-gradient(${WORD_COL.lit}, ${WORD_COL.lit})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 88%', backgroundSize: `${(sweep * 100).toFixed(1)}% 34%`}}>{w.word}</span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ one key word ------------------------------------------------------------------ */
export type KeyWordProps = {text: string; at: number; until?: number; x?: number; y?: number; size?: number; color?: string; motion?: 'slam' | 'grow' | 'stamp'; /** a red line through it at this time ("LATER", crossed out) */ strikeAt?: number; t?: number};
/** One key word in the channel's bold capitals, landing ON the spoken word: `slam` drops in big and settles in 4 frames,
    `grow` swells from small, `stamp` lands a little turned. Give `at` from the timeline (`tl.at('first')`). */
export const KeyWord: React.FC<KeyWordProps> = ({text, at, until, x = 540 - 40, y = 0.33 * 1920, size = 150, color = WORD_COL.yellow, motion = 'slam', strikeAt, t: tp}) => {
  const {t, fps} = useT(tp);
  if (t < at || (until !== undefined && t >= until)) return <TextScan />;
  const u = (t - at) * fps, fit = Math.min(size, Math.floor((TEXT_SAFE.right - TEXT_SAFE.left - 40) / (0.74 * Math.max(1, text.length))));
  const sc = motion === 'slam' ? 1 + 0.7 * Math.pow(1 - clamp01(u / 4), 3) : motion === 'grow' ? 0.5 + 0.5 * outBack(u / 7, 2.2) : pop(t, at, fps, 5, 1.35);
  const rot = motion === 'stamp' ? -5 : 0, shake = motion === 'slam' && u >= 4 && u < 9 ? Math.sin(u * 2.4) * 5 * (1 - (u - 4) / 5) : 0;
  const strike = strikeAt === undefined ? 0 : outExpo(((t - strikeAt) * fps) / 5);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) translateY(${shake.toFixed(1)}px) rotate(${rot}deg) scale(${sc.toFixed(4)})`, whiteSpace: 'nowrap'}}>
      <TextScan />
      <span {...tag('key', 'montserrat')} style={{fontFamily: F.bold, fontWeight: 900, fontSize: Math.max(fontFor('key', 'montserrat'), fit), color, letterSpacing: 1, ...outline(Math.round(fit * 0.09))}}>{text.toUpperCase()}</span>
      {strike > 0 && <div style={{position: 'absolute', left: '-4%', top: '46%', width: `${(108 * strike).toFixed(1)}%`, height: Math.max(10, fit * 0.1), background: WORD_COL.red, borderRadius: 6, transform: 'rotate(-4deg)', transformOrigin: '0 50%', boxShadow: `0 0 0 4px ${WORD_COL.ink}`}} />}
    </div>
  );
};

/* ------------------------------------------------------------------ captions ------------------------------------------------------------------ */
/** The channel's caption band (bold capitals, the spoken word yellow, y 62 %), with names, verse references, numbers with
    their unit and set phrases found by themselves and never split. `keep` adds a video's own phrases. */
export const LampCaptions: React.FC<{tl: Timeline; keep?: string[]; emphasis?: string[]; hide?: [string, string][]; /** seconds [from, to] with no caption: while a key word or a card says the same words */ quiet?: [number, number][]; maxWords?: number; maxChars?: number; t?: number; /** opt-in (furnace pass 2, 2026-12-21; default unchanged): cut times (s). A caption whose words have all been SAID is cleared at the cut, so the last word about one shot never hangs over the first frames of the next */ clearAt?: number[]; /** opt-in (phone truth, 2026-12-24; default unchanged): the widest a caption line may be, in px. 760 ends every line at x 870, clear of YouTube's buttons on every phone; pair it with maxChars 9 */ fitWidth?: number; /** opt-in (sin, 2026-12-27; default unchanged): a spoken question keeps its question mark */ questionMarks?: boolean}> = ({tl, keep = [], emphasis, hide, quiet, maxWords = 3, maxChars = 12, t: tp, clearAt, fitWidth, questionMarks}) => {
  const {t} = useT(tp);
  const options: CaptionOptions = React.useMemo(() => ({maxWords, maxChars, emphasis, hide, hideTrim: true, keep: autoKeep(tl.spoken, keep), ...(clearAt ? {clearAt} : {}), ...(fitWidth ? {fitWidth} : {}), ...(questionMarks ? {questionMarks} : {})}), [tl, keep, emphasis, hide, maxWords, maxChars, clearAt, fitWidth, questionMarks]);
  if (quiet?.some(([a, b]) => t >= a && t < b)) return <TextScan />;
  return (
    <div data-txt-group="caption" data-cap={String(CAP_RATIO.montserrat)} style={{position: 'absolute', inset: 0}}>
      <TextScan />
      <Captions tl={tl} options={options} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight={WORD_COL.yellow} base={WORD_COL.white} scrim={() => 0} />
    </div>
  );
};

/* ------------------------------------------------------------------ the diagram kit ------------------------------------------------------------------ */
/** a label on the picture: well above the smallest size (cap 39 px = 2.4 mm on a phone) */
const LABEL = Math.max(56, fontFor('label', 'montserrat'));
/** rows of a ledger are set a little smaller so a label and its amount share one line (keep the two under about 24 letters) */
const ROW = Math.max(46, fontFor('label', 'montserrat'));
/** a label of a diagram: bold capitals with an outline, at full strength while it is one of the two newest, quiet after */
const Item: React.FC<{text: string; x: number; y: number; ats: number[]; i: number; t: number; fps: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; role?: TextRole; plain?: boolean; g?: string}> = ({text, x, y, ats, i, t, fps, size = LABEL, color = WORD_COL.white, anchor = 'middle', role = 'label', plain, g}) => {
  const s = itemStrength(ats, i, t); if (s <= 0) return null;
  const k = pop(t, ats[i], fps, 5), tx = anchor === 'middle' ? '-50%' : anchor === 'end' ? '-100%' : '0';
  return <div {...tag(role, 'montserrat', g ?? `item${i}`, s > 0.9)} style={{position: 'absolute', left: x, top: y, transform: `translate(${tx}, -50%) scale(${k.toFixed(4)})`, transformOrigin: anchor === 'middle' ? '50% 50%' : anchor === 'end' ? '100% 50%' : '0 50%', whiteSpace: 'nowrap', fontFamily: F.bold, fontWeight: 800, fontSize: size, color: plain ? WORD_COL.ink : color, opacity: plain ? 0.35 + 0.65 * s : 1, filter: plain ? undefined : `brightness(${(0.68 + 0.32 * s).toFixed(3)})`, ...(plain ? {} : outline(Math.round(size * 0.14)))}}>{text}</div>;
};
const Board: React.FC<{x: number; y: number; w: number; h: number; t: number; at: number; fps: number; children: React.ReactNode}> = ({x, y, w, h, t, at, fps, children}) =>
  t < at ? null : <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 10, background: `linear-gradient(180deg, ${WORD_COL.page}, ${WORD_COL.pageEdge})`, boxShadow: '0 18px 40px rgba(0, 0, 0, 0.42)', transform: `scale(${pop(t, at, fps, 6, 0.92).toFixed(4)})`}}>{children}</div>;

/** ONE LABEL on the picture (a verse reference, a layer tag, a name): bold capitals with an outline, popped in, cut out. */
/* opt-in (furnace, 2026-12-21; defaults unchanged): `ats` + `i` make this label one of a SERIES that arrives one by one (the
   three names, a tally): an older one goes quiet once two newer have come, as in the diagram kit. `g` marks labels that are
   ONE thing to read (a count "1 2 3" written over three heads). */
export const Label: React.FC<{text: string; at: number; until?: number; x?: number; y?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; t?: number; ats?: number[]; i?: number; g?: string}> = ({text, at, until, x = 470, y = 420, size, color, anchor, t: tp, ats, i, g}) => {
  const {t, fps} = useT(tp);
  if (t < at || (until !== undefined && t >= until)) return <TextScan />;
  return <><TextScan /><Item text={text} x={x} y={y} ats={ats ?? [at]} i={ats ? i ?? 0 : 0} t={t} fps={fps} size={size} color={color} anchor={anchor} g={g ?? 'label:' + text} /></>;
};

/** A LEDGER: what is owed, row by row, and the total. Rows appear on their words; a row can be struck out (paid). */
export type LedgerRow = {label: string; amount: string; at: number; strikeAt?: number};
export const Ledger: React.FC<{title: string; rows: LedgerRow[]; total?: {label: string; amount: string; at: number}; at: number; y?: number; t?: number}> = ({title, rows, total, at, y = 420, t: tp}) => {
  const {t, fps} = useT(tp), x = 70, w = 820, rowH = 96, h = 150 + rows.length * rowH + (total ? rowH + 24 : 0);
  const ats = [at, ...rows.map((r) => r.at), ...(total ? [total.at] : [])];
  return (
    <>
      <TextScan />
      <Board x={x} y={y} w={w} h={h} t={t} at={at} fps={fps}>
        <div {...tag('ref', 'cinzel', 'item0', itemStrength(ats, 0, t) > 0.9)} style={{position: 'absolute', left: 44, top: 30, fontFamily: F.title, fontWeight: 700, fontSize: 46, letterSpacing: 3, color: WORD_COL.red, opacity: 0.45 + 0.55 * itemStrength(ats, 0, t)}}>{title.toUpperCase()}</div>
        <div style={{position: 'absolute', left: 44, right: 44, top: 100, height: 3, background: WORD_COL.gold}} />
        {rows.map((r, i) => { const yy = 150 + i * rowH + rowH / 2 - 14, st = r.strikeAt === undefined ? 0 : outExpo(((t - r.strikeAt) * fps) / 5); return (
          <React.Fragment key={i}>
            <Item text={r.label} x={44} y={yy} ats={ats} i={i + 1} t={t} fps={fps} anchor="start" size={ROW} plain />
            <Item text={r.amount} x={w - 44} y={yy} ats={ats} i={i + 1} t={t} fps={fps} anchor="end" size={ROW} plain />
            {st > 0 && <div style={{position: 'absolute', left: 36, top: yy - 4, width: (w - 72) * st, height: 8, background: WORD_COL.red, borderRadius: 4}} />}
          </React.Fragment>); })}
        {total && t >= total.at && <div style={{position: 'absolute', left: 44, right: 44, top: 150 + rows.length * rowH + 6, height: 4, background: WORD_COL.ink}} />}
        {total && <><Item text={total.label} x={44} y={150 + rows.length * rowH + 24 + rowH / 2 - 8} ats={ats} i={rows.length + 1} t={t} fps={fps} anchor="start" size={ROW + 8} plain />
          <Item text={total.amount} x={w - 44} y={150 + rows.length * rowH + 24 + rowH / 2 - 8} ats={ats} i={rows.length + 1} t={t} fps={fps} anchor="end" size={ROW + 8} plain /></>}
      </Board>
    </>
  );
};

/** A FAMILY TREE: who comes from whom. Give each person a parent; rows are generations. `key` marks the one the line is about. */
export type TreeNode = {id: string; name: string; parent?: string; at: number; key?: boolean};
export const FamilyTree: React.FC<{nodes: TreeNode[]; y?: number; rowGap?: number; t?: number}> = ({nodes, y = 420, rowGap = 190, t: tp}) => {
  const {t, fps} = useT(tp), byId = new Map(nodes.map((n) => [n.id, n]));
  const depth = (n: TreeNode): number => (n.parent && byId.get(n.parent) ? 1 + depth(byId.get(n.parent)!) : 0);
  const rows: TreeNode[][] = []; nodes.forEach((n) => { (rows[depth(n)] ??= []).push(n); });
  const L = TEXT_SAFE.left + 30, R = TEXT_SAFE.right - 30, pos = new Map<string, [number, number]>();
  rows.forEach((row, d) => row.forEach((n, i) => pos.set(n.id, [L + ((i + 0.5) / row.length) * (R - L), y + d * rowGap])));
  const ats = nodes.map((n) => n.at);
  return (
    <>
      <TextScan />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {nodes.map((n) => { if (!n.parent || !pos.get(n.parent) || t < n.at) return null; const [x1, y1] = pos.get(n.parent)!, [x2, y2] = pos.get(n.id)!, k = outExpo(((t - n.at) * fps) / 8), my = (y1 + y2) / 2;
          return <path key={n.id} d={`M ${x1} ${y1 + 38} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2 - 38}`} fill="none" stroke={WORD_COL.ink} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />; })}
        {nodes.map((n) => { if (!n.parent || !pos.get(n.parent) || t < n.at) return null; const [x1, y1] = pos.get(n.parent)!, [x2, y2] = pos.get(n.id)!, k = outExpo(((t - n.at) * fps) / 8), my = (y1 + y2) / 2;
          return <path key={n.id} d={`M ${x1} ${y1 + 38} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2 - 38}`} fill="none" stroke={n.key ? WORD_COL.gold : WORD_COL.page} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />; })}
      </svg>
      {nodes.map((n, i) => { const [x, yy] = pos.get(n.id)!, per = rows[depth(n)].length; return <Item key={n.id} text={n.name.toUpperCase()} x={x} y={yy} ats={ats} i={i} t={t} fps={fps} size={Math.max(fontFor('label', 'montserrat'), Math.min(LABEL + 6, Math.floor(((R - L) / per - 30) / (0.72 * Math.max(3, ...rows[depth(n)].map((m) => m.name.length))))))} color={n.key ? WORD_COL.yellow : WORD_COL.white} />; })}
    </>
  );
};

/** A COMPARISON: two things side by side, each with a heading, up to two short lines and a verdict. */
export type CompareSide = {head: string; lines?: string[]; verdict?: 'yes' | 'no'; at: number; verdictAt?: number};
export const Compare: React.FC<{a: CompareSide; b: CompareSide; y?: number; t?: number}> = ({a, b, y = 430, t: tp}) => {
  const {t, fps} = useT(tp), w = 400, gap = 34, x0 = (TEXT_SAFE.left + TEXT_SAFE.right) / 2 - w - gap / 2, h = 470;
  const sides = [a, b], ats = sides.flatMap((s) => [s.at, ...(s.verdictAt !== undefined ? [s.verdictAt] : [])]);
  let k = 0;
  return (
    <>
      <TextScan />
      {sides.map((s, si) => { const iHead = k++, iVer = s.verdictAt !== undefined ? k++ : -1, x = x0 + si * (w + gap), headSize = Math.max(fontFor('label', 'montserrat'), Math.min(60, Math.floor((w - 40) / (0.72 * Math.max(4, s.head.length)))));
        return (
          <Board key={si} x={x} y={y} w={w} h={h} t={t} at={s.at} fps={fps}>
            <Item text={s.head.toUpperCase()} x={w / 2} y={70} ats={ats} i={iHead} t={t} fps={fps} size={headSize} plain />
            <div style={{position: 'absolute', left: 30, right: 30, top: 122, height: 3, background: WORD_COL.gold}} />
            {(s.lines ?? []).slice(0, 2).map((l, li) => <div key={li} {...tag('label', 'garamond', `item${iHead}`, itemStrength(ats, iHead, t) > 0.9)} style={{position: 'absolute', left: 20, right: 20, top: 150 + li * 74, textAlign: 'center', fontFamily: F.body, fontWeight: 600, fontSize: Math.max(fontFor('label', 'garamond'), Math.min(56, Math.floor((w - 40) / (0.47 * Math.max(8, l.length))))), color: WORD_COL.ink, whiteSpace: 'nowrap', opacity: 0.4 + 0.6 * itemStrength(ats, iHead, t)}}>{l}</div>)}
            {iVer >= 0 && t >= s.verdictAt! && <div {...tag('key', 'montserrat', `item${iVer}`, itemStrength(ats, iVer, t) > 0.9)} style={{position: 'absolute', left: 0, right: 0, top: 318, textAlign: 'center', fontFamily: F.bold, fontWeight: 900, fontSize: 120, lineHeight: 1, color: s.verdict === 'yes' ? WORD_COL.green : WORD_COL.red, transform: `scale(${pop(t, s.verdictAt!, fps, 5, 1.5).toFixed(4)})`}}>{s.verdict === 'yes' ? '✓' : '✕'}</div>}
          </Board>); })}
    </>
  );
};

/** A TIME LINE: a line drawn left to right with marks on it. Labels sit above and below in turn so they never collide. */
export type TimeMark = {label: string; x: number; at: number; key?: boolean};
export const TimeLine: React.FC<{marks: TimeMark[]; at: number; until?: number; y?: number; /** a bracket between two marks with its own label: "40 YEARS" */ span?: {from: number; to: number; label: string; at: number}; t?: number}> = ({marks, at, until, y = 720, span, t: tp}) => {
  const {t, fps} = useT(tp), L = TEXT_SAFE.left + 40, R = TEXT_SAFE.right - 40, X = (v: number) => L + clamp01(v) * (R - L);
  if (t < at || (until !== undefined && t >= until)) return <TextScan />;
  const draw = outExpo(((t - at) * fps) / 14), ats = [...marks.map((m) => m.at), ...(span ? [span.at] : [])];
  const sp = span && t >= span.at ? outExpo(((t - span.at) * fps) / 8) : 0;
  return (
    <>
      <TextScan />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={L} y1={y} x2={L + (R - L) * draw} y2={y} stroke={WORD_COL.ink} strokeWidth={16} strokeLinecap="round" />
        <line x1={L} y1={y} x2={L + (R - L) * draw} y2={y} stroke={WORD_COL.page} strokeWidth={8} strokeLinecap="round" />
        {marks.map((m, i) => t >= m.at && <g key={i} transform={`translate(${X(m.x)} ${y}) scale(${pop(t, m.at, fps, 5, 0.4).toFixed(4)})`}><circle r={m.key ? 24 : 18} fill={m.key ? WORD_COL.gold : WORD_COL.page} stroke={WORD_COL.ink} strokeWidth={7} /></g>)}
        {span && sp > 0 && <path d={`M ${X(span.from)} ${y + 56} v 26 H ${X(span.from) + (X(span.to) - X(span.from)) * sp} v -26`} fill="none" stroke={WORD_COL.gold} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      {marks.map((m, i) => { const x = X(m.x), near = i > 0 && x - X(marks[i - 1].x) < 300, up = span ? true : i % 2 === 0; return <Item key={i} text={m.label.toUpperCase()} x={Math.min(R - 20, Math.max(L + 20, x))} y={y + (up ? (span && near && i % 2 === 1 ? -92 - 74 : -92) : 92)} ats={ats} i={i} t={t} fps={fps} color={m.key ? WORD_COL.yellow : WORD_COL.white} anchor={x < L + 150 ? 'start' : x > R - 150 ? 'end' : 'middle'} />; })}
      {span && <Item text={span.label.toUpperCase()} x={(X(span.from) + X(span.to)) / 2} y={y + 140} ats={ats} i={marks.length} t={t} fps={fps} color={WORD_COL.yellow} size={LABEL + 6} />}
    </>
  );
};

/** A MAP CALLOUT: a pin on a place and its name, on any map or landscape. The label is kept inside the safe part of the
    frame and off the pin; a second quiet line can say what the place is. */
export const MapCallout: React.FC<{x: number; y: number; name: string; sub?: string; at: number; until?: number; side?: 'left' | 'right' | 'up' | 'down'; t?: number}> = ({x, y, name, sub, at, until, side, t: tp}) => {
  const {t, fps} = useT(tp);
  if (t < at || (until !== undefined && t >= until)) return <TextScan />;
  const size = LABEL, wEst = name.length * size * 0.74 + 20, s = side ?? (x + 60 + wEst < TEXT_SAFE.right ? 'right' : x - 60 - wEst > TEXT_SAFE.left ? 'left' : y > 520 ? 'up' : 'down');
  const lx = s === 'right' ? x + 58 : s === 'left' ? x - 58 : Math.min(TEXT_SAFE.right - wEst / 2 - 10, Math.max(TEXT_SAFE.left + wEst / 2 + 10, x)), ly = s === 'up' ? y - 120 : s === 'down' ? y + 110 : y - 44;
  const drop = outBack(((t - at) * fps) / 6, 2.4), ats = [at];
  return (
    <>
      <TextScan />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <ellipse cx={x} cy={y} rx={22 * drop} ry={8 * drop} fill="#000" opacity={0.35} />
        <g transform={`translate(${x} ${y - 70 * (1 - drop)}) scale(${(0.6 + 0.4 * drop).toFixed(3)})`}>
          <path d="M0 0 C -12 -26 -34 -40 -34 -64 A 34 34 0 1 1 34 -64 C 34 -40 12 -26 0 0 Z" fill={WORD_COL.red} stroke={WORD_COL.ink} strokeWidth={7} strokeLinejoin="round" />
          <circle cx={0} cy={-64} r={12} fill={WORD_COL.page} />
        </g>
      </svg>
      <Item text={name.toUpperCase()} x={lx} y={ly} ats={ats} i={0} t={t} fps={fps} size={size} anchor={s === 'right' ? 'start' : s === 'left' ? 'end' : 'middle'} />
      {sub && <div {...tag('label', 'montserrat', 'item0')} style={{position: 'absolute', left: lx, top: ly + size * 1.08, transform: `translate(${s === 'right' ? '0' : s === 'left' ? '-100%' : '-50%'}, -50%)`, whiteSpace: 'nowrap', fontFamily: F.bold, fontWeight: 700, fontSize: fontFor('label', 'montserrat'), color: WORD_COL.page, ...outline(6)}}>{sub.toUpperCase()}</div>}
    </>
  );
};

export const WORD_MIN = MIN_CAP;
