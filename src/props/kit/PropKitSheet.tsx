/* QA sheets for the period prop kit (Ultra T19).   props: {mode: 'kit' | 'held' | 'room', page?, place?, seed?}
     mode 'kit'   every object standing beside a person drawn at the SAME scale, with its real size in centimetres.
                  Big things at one scale (the whole person shows); small things 3x closer (the person's leg and hand show).
     mode 'held'  every object a person can carry, in the hand, sixteen to a page, each with the name of its grip.
     mode 'room'  one bare room filled by the scatter rule (place = any PlaceKit, seed = any number), with two people in it.
   Pages: kitPages() and heldPages() say how many there are.
   Render: npx remotion still PropKitSheet out.png --props='{"mode":"kit","page":0}' --gl=angle */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Look} from '../../characters/Person';
import {LampRig, LampstandStyle, lampLook} from '../../engine/Lampstand';
import {paintedCharLight, PAINTED_PRESETS} from '../../engine/PaintedLight';
import type {Char3} from '../../engine/Stylized3DEnvironment';
import {ANDREW, FISHERMAN, GALILEAN_WOMAN, PHARISEE, ROMAN_AUXILIARY, SCRIBE, ZEALOT} from '../../lore/loreCast';
import {HeroSetShot, presetFor} from '../../engine/sets/HeroSet';
import {PROP_BY_ID} from './PropCards';
import type {HeroSetDef, SetProps} from '../../engine/sets/HeroSet';
import {Beams, FlatBox, Ground, K as SK, Wall} from '../../engine/sets/Kit';
import {PROP_CARDS, PROP_GROUPS, PropCard, propSize} from './PropCards';
import {KitHeld, KitProp, PlaceKit, Room, SCATTER_RECIPES, heldKit, scatterChars, scatterRoom} from './PropKit';

const INK = '#1B1611', FONT = 'Montserrat, Arial, sans-serif';
const MAN = lampLook(FISHERMAN), WOMAN = lampLook(GALILEAN_WOMAN), WRITER = lampLook(SCRIBE), SOLDIER = lampLook(ROMAN_AUXILIARY), BROTHER = lampLook(ANDREW), ROUGH = lampLook(ZEALOT), ELDER = lampLook(PHARISEE);
const HERS = new Set(['waterJar', 'cookingPot', 'jug', 'juglet', 'bowl', 'lamp', 'alabasterFlask', 'perfumeFlask', 'spindle', 'broom', 'mirror', 'handDrum', 'breadStack', 'basket', 'purse', 'cushion']);
const lookFor = (c: PropCard, i: number): Look => HERS.has(c.id) ? WOMAN : c.group === 'soldiers' ? SOLDIER : c.group === 'writing' ? WRITER : c.group === 'worship' || c.group === 'money' ? ELDER : [MAN, BROTHER, ROUGH][i % 3];

/* ----------------------------------------------------------------------------------------------- mode 'kit' */
const KB = 0.42, KS = 1.3, FIG_W = 164, HAND_W = 236, LEFT = 30, RIGHT = 1050, LABEL = 92, PAGE_H = 1768, TOP = 132;
type Cell = {c: PropCard; w: number; /** the group name, on the first object of each group */ tag?: string};
type Row = {small: boolean; k: number; cells: Cell[]; h: number};
const TAG = 34;
/** the rows of the kit sheet, packed the same way every time: the big things group by group, then the small things */
export function kitRows(): Row[] {
  const rows: Row[] = [], order = PROP_GROUPS.map((g) => g.id);
  for (const small of [false, true]) {
    const k = small ? KS : KB, avail = RIGHT - LEFT - (small ? HAND_W : FIG_W) - 20;
    const list = PROP_CARDS.filter((c) => !!c.small === small).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
    let cur: Cell[] = [], used = 0, last = '';
    const flush = () => {
      if (!cur.length) return;
      const tall = Math.max(...cur.map((x) => propSize(x.c.id).H * k));
      rows.push({small, k, cells: cur, h: Math.max(small ? 366 : 700 * KB + 14, tall + 26) + LABEL + TAG});
      cur = []; used = 0;
    };
    for (const c of list) {
      const w = Math.max(propSize(c.id).W * k + 34, 166);
      if (used + w > avail && cur.length) flush();
      cur.push({c, w, ...(c.group !== last ? {tag: PROP_GROUPS.find((g) => g.id === c.group)!.name} : {})}); used += w; last = c.group;
    }
    flush();
  }
  return rows;
}
export function kitPages(): Row[][] {
  const pages: Row[][] = [[]];
  let y = 0;
  for (const r of kitRows()) { if (y + r.h > PAGE_H && pages[pages.length - 1].length) { pages.push([]); y = 0; } pages[pages.length - 1].push(r); y += r.h; }
  return pages;
}
const cm = (n: number) => (Math.round(n * 10) / 10).toString();
const sizeText = (c: PropCard) => `${cm(c.size.w)} x ${cm(c.size.h)} cm`;
/** the name without its bracket, and the bracket on its own */
const short = (c: PropCard): [string, string] => { const i = c.name.indexOf(' ('); return i < 0 ? [c.name, ''] : [c.name.slice(0, i), c.name.slice(i + 2).replace(')', '')]; };
const Label: React.FC<{x: number; y: number; a: string; b: string; c?: string; w?: number}> = ({x, y, a, b, c, w = 150}) => (
  <g fontFamily={FONT} textAnchor="middle" fill={INK}>
    <text x={x} y={y} fontSize={Math.max(12, Math.min(19, Math.floor(((w - 8) / Math.max(1, a.length)) * 1.62)))} fontWeight={800}>{a}</text>
    <text x={x} y={y + 22} fontSize={Math.max(11, Math.min(16, Math.floor(((w - 8) / Math.max(1, b.length)) * 1.75)))} fontWeight={600} fill="#4A3E30">{b}</text>
    {c && <text x={x} y={y + 41} fontSize={Math.max(10, Math.min(13.5, Math.floor(((w - 6) / Math.max(1, c.length)) * 1.8)))} fontWeight={600} fill="#7A6A54">{c}</text>}
  </g>
);
const KitPage: React.FC<{page: number; t: number}> = ({page, t}) => {
  const pages = kitPages(), rows = pages[Math.max(0, Math.min(pages.length - 1, page))];
  let y = TOP;
  return (
    <svg width={1080} height={1920}>
      <rect width={1080} height={1920} fill="#EFE6D2" />
      <text x={LEFT} y={66} fontFamily={FONT} fontSize={38} fontWeight={800} fill={INK}>THE PERIOD PROP KIT</text>
      <text x={LEFT} y={102} fontFamily={FONT} fontSize={21} fontWeight={600} fill="#4A3E30">{`Real sizes beside a 1.75 m person at the same scale. Page ${page + 1} of ${pages.length}. A, B, C = how sure the size is.`}</text>
      <LampstandStyle>
        {rows.map((r, ri) => {
          const y0 = y, gy = y0 + r.h - LABEL; y += r.h;
          const figX = LEFT + (r.small ? 34 : FIG_W / 2);
          let x = LEFT + (r.small ? HAND_W : FIG_W) + 16, tagEnd = -1e9;
          const clip = `kp-${page}-${ri}`;
          return (
            <g key={ri}>
              <rect x={12} y={y0 + 4} width={1056} height={r.h - 8} rx={10} fill="#E6DAC0" />
              <rect x={12} y={gy} width={1056} height={LABEL - 4} rx={10} fill="#D2C3A2" />
              <path d={`M 12 ${gy} L 1068 ${gy}`} stroke="#A8966E" strokeWidth={2.4} />
              {r.small && ri === rows.findIndex((q) => q.small) && <text x={24} y={gy + LABEL - 12} fontFamily={FONT} fontSize={13} fontWeight={700} fill="#7A6A54">SMALL THINGS: 3x CLOSER</text>}
              <clipPath id={clip}><rect x={12} y={y0 + 4} width={r.small ? HAND_W - 8 : 1056} height={gy + 26 - y0 - 4} /></clipPath>
              <g clipPath={`url(#${clip})`}><LampRig look={r.small ? MAN : ri % 2 ? WOMAN : MAN} t={t} seed={5 + ri} x={figX} y={gy + 8} scale={r.k} pose="idle" weight={false} life={{blink: 0}} /></g>
              {r.cells.map(({c, w, tag}) => {
                const cx = x + w / 2, x0c = x; x += w;
                const low = !!tag && x0c + 12 < tagEnd; if (tag) tagEnd = low ? tagEnd : x0c + 12 + tag.length * 11.6 + 14;
                return (
                  <g key={c.id}>
                    {tag && <g><path d={`M ${x0c + 4} ${y0 + 12} L ${x0c + 4} ${gy - 6}`} stroke="#C9B48C" strokeWidth={2} strokeDasharray="5 5" /><text x={x0c + 12} y={y0 + (low ? 50 : 28)} fontFamily={FONT} fontSize={17} fontWeight={800} fill="#7A2B22">{tag.toUpperCase()}</text></g>}
                    <KitProp id={c.id} x={cx} groundY={gy + 6} k={r.k} t={t} lit={c.id === 'lamp' || c.id === 'lantern' || c.id === 'torch' || c.id === 'menorah'} lean={0} />
                    <Label x={cx} y={gy + 36} a={short(c)[0]} b={sizeText(c)} c={`${short(c)[1] ? short(c)[1] + ' · ' : ''}${c.conf}`} w={w} />
                  </g>
                );
              })}
            </g>
          );
        })}
      </LampstandStyle>
    </svg>
  );
};

/* ----------------------------------------------------------------------------------------------- mode 'held' */
const HCOLS = 4, HROWS = 4, HCW = 262, HCH = 432, HK = 0.5;
export const heldList = (): PropCard[] => PROP_CARDS.filter((c) => c.held.plan !== 'none');
export const heldPages = (): number => Math.ceil(heldList().length / (HCOLS * HROWS));
const HeldPage: React.FC<{page: number; t: number}> = ({page, t}) => {
  const all = heldList(), n = HCOLS * HROWS, list = all.slice(page * n, page * n + n);
  return (
    <svg width={1080} height={1920}>
      <rect width={1080} height={1920} fill="#EFE6D2" />
      <text x={LEFT} y={66} fontFamily={FONT} fontSize={38} fontWeight={800} fill={INK}>THE PROP KIT, IN THE HAND</text>
      <text x={LEFT} y={102} fontFamily={FONT} fontSize={21} fontWeight={600} fill="#4A3E30">{`Every hand comes from the hand planner; the object is placed by its card. Page ${page + 1} of ${heldPages()}.`}</text>
      <LampstandStyle>
        {list.map((c, i) => {
          const col = i % HCOLS, row = Math.floor(i / HCOLS), x0 = 16 + col * HCW, y0 = 150 + row * HCH, gy = y0 + HCH - 66, hk = heldKit(c.id);
          const tall = propSize(c.id).H > 560, k = tall ? 0.36 : HK, side = hk?.side === 'l' ? -1 : 1, fx = x0 + HCW / 2 - side * (tall ? 26 : 30);
          return (
            <g key={c.id}>
              <rect x={x0 + 4} y={y0 + 4} width={HCW - 8} height={HCH - 8} rx={10} fill="#E6DAC0" />
              <rect x={x0 + 4} y={gy} width={HCW - 8} height={62} rx={10} fill="#D2C3A2" />
              <clipPath id={`hc-${page}-${i}`}><rect x={x0 + 4} y={y0 + 4} width={HCW - 8} height={HCH - 8} rx={10} /></clipPath>
              <g clipPath={`url(#hc-${page}-${i})`}>
                <ellipse cx={fx} cy={gy} rx={70 * k} ry={9 * k + 2} fill="#000" opacity={0.2} />
                <KitHeld id={c.id} look={lookFor(c, i)} t={t} seed={3 + i} x={fx} y={gy} scale={k} lit={c.id === 'lamp' || c.id === 'lantern' || c.id === 'torch'} life={{blink: 0}} />
              </g>
              <Label x={x0 + HCW / 2} y={gy + 24} a={short(c)[0]} b={hk?.grip ?? ''} w={HCW - 30} />
            </g>
          );
        })}
      </LampstandStyle>
    </svg>
  );
};

/* ----------------------------------------------------------------------------------------------- mode 'room' */
const RM: Room = {x0: -2, x1: 2, z0: -2.2, z1: 1.7, door: {wall: 'right', from: 2.7, to: 3.6}};
const WALL: Record<string, [string, 'mud' | 'plaster' | 'stone' | 'rock']> = {villageRoom: [SK.plaster, 'mud'], courtyard: [SK.field, 'stone'], upperRoom: [SK.wash, 'plaster'], shore: [SK.field, 'stone'], moneyChanger: [SK.lime, 'stone'],
  synagogue: [SK.basaltL, 'stone'], workshop: [SK.plaster, 'mud'], shepherdCamp: [SK.field, 'stone'], guardPost: [SK.lime, 'stone'], tomb: [SK.limeD, 'rock']};
const BareRoom = (place: string): React.FC<SetProps> => () => {
  const [col, tex] = WALL[place] ?? WALL.villageRoom, H = 2.45, T = 0.4;
  return (
    <group>
      <Ground x0={-7} x1={7} z0={-7} z1={9} color={place === 'synagogue' || place === 'guardPost' ? SK.limeD : SK.earth} tex="mud" noClouds />
      <Wall a={[RM.x0 - T, RM.z0 - T / 2]} b={[RM.x1 + T, RM.z0 - T / 2]} h={H} t={T} color={col} tex={tex} shadow={false} noClouds />
      <Wall a={[RM.x0 - T / 2, RM.z0]} b={[RM.x0 - T / 2, RM.z1 + 0.6]} h={H} t={T} color={col} tex={tex} shadow={false} noClouds />
      <Wall a={[RM.x1 + T / 2, RM.z0]} b={[RM.x1 + T / 2, RM.z1 + 0.6]} h={H} t={T} color={col} tex={tex} shadow={false} noClouds openings={[{at: 3.15, w: 0.9, h: 1.75, fill: '#F2E2B4'}]} />
      {/* the roof is lifted off, like a doll's house, so the whole floor can be read from above */}
    </group>
  );
};
const DAY = {...PAINTED_PRESETS.temple, keyDir: [0.62, 0.6, 0.5] as [number, number, number], keyI: 2.3, sky: 'day' as const, bg: PAINTED_PRESETS.noon.bg, fogNear: 10, fogFar: 40, fogAmt: 0.35, shadowVal: 0.64};
const roomDef = (place: string): HeroSetDef => ({
  id: `kit-${place}`, name: 'A bare room for the prop kit', scenes: [], interior: true, hours: ['noon'], hour: 'noon', over: {noon: DAY}, Set: BareRoom(place),
  angles: [{id: 'room', name: 'The room', size: 'WS', angle: 'eye', why: 'the whole floor and three walls, so every cluster can be read',
    cam: {pos: [0.5, 4.2, 12.6], target: [0, 1.25, -0.2], fov: 39}, to: {pos: [0.1, 4.2, 12.2], target: [0, 1.25, -0.2], fov: 39}, subject: [-0.5, 0, 0.1], second: [0.75, 0, -0.5]}],
  spots: {}, bounds: {x: [RM.x0, RM.x1], z: [RM.z0, RM.z1]}, place: 'houseInterior', palette: 'judeanLimestone', facts: [], traps: [], choices: [],
});
const RoomPage: React.FC<{place: PlaceKit; seed: number; t: number; people: boolean}> = ({place, seed, t, people}) => {
  const def = roomDef(place), items = scatterRoom(place, seed, RM), P = presetFor(def, 'noon', def.angles[0]), jobs = [...new Set(items.map((i) => i.job))];
  return (
    <AbsoluteFill>
      <HeroSetShot def={def} angle={0} hour="noon" t={t} characters={(cam) => {
        const cl = paintedCharLight(P, cam), out: Char3[] = scatterChars(items, {t, dim: 0.06});
        if (people) {
          // one person for scale, on the middle of the floor: the part the rule keeps clear for the people
          out.push({id: 'a', pos: [0.15, 0, 1.45], render: (p) => <LampstandStyle><LampRig {...p} look={place === 'guardPost' ? SOLDIER : place === 'villageRoom' || place === 'upperRoom' ? WOMAN : MAN} t={t} seed={23} light={cl} formLight bounce="#C8B494" /></LampstandStyle>});
        }
        return out;
      }} />
      <div style={{position: 'absolute', left: 40, top: 60, right: 60, fontFamily: FONT, color: '#FFFFFF', textShadow: '0 2px 6px #000, 0 0 3px #000'}}>
        <div style={{fontSize: 36, fontWeight: 800}}>{`${SCATTER_RECIPES[place].name}, filled by the rule`}</div>
        <div style={{fontSize: 23, fontWeight: 700}}>{`seed ${seed} · ${items.length} things in ${jobs.length} groups · the roof is lifted off so the floor can be seen`}</div>
      </div>
      <div style={{position: 'absolute', left: 40, top: 1330, right: 40, fontFamily: FONT, color: '#FFFFFF', textShadow: '0 2px 5px #000, 0 0 3px #000'}}>
        <div style={{fontSize: 26, fontWeight: 800, marginBottom: 8}}>WHAT THE RULE PUT WHERE</div>
        {jobs.map((j) => { const its = items.filter((i) => i.job === j), names = [...new Set(its.map((i) => (PROP_BY_ID[i.id]?.name ?? i.id).replace(/ \(.*\)$/, '').toLowerCase()))];
          return <div key={j} style={{fontSize: 22, fontWeight: 600, lineHeight: 1.36}}><span style={{fontWeight: 800, color: '#F2D58A'}}>{`${j} (${its[0].wall} wall): `}</span>{names.join(', ')}</div>; })}
        <div style={{fontSize: 20, fontWeight: 600, marginTop: 10, opacity: 0.92}}>{`Not in this place: ${SCATTER_RECIPES[place].not}.`}</div>
      </div>
    </AbsoluteFill>
  );
};

export const PropKitSheet: React.FC<{mode?: string; page?: number; place?: string; seed?: number; people?: boolean}> = ({mode = 'kit', page = 0, place = 'villageRoom', seed = 3, people = true}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  return (
    <AbsoluteFill style={{background: '#EFE6D2'}}>
      {mode === 'room' ? <RoomPage place={place as PlaceKit} seed={seed} t={t} people={people} /> : mode === 'held' ? <HeldPage page={page} t={t} /> : <KitPage page={page} t={t} />}
    </AbsoluteFill>
  );
};
