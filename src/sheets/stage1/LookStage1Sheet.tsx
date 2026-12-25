/* LookStage1Sheet (the LOOK of the people, stage 1, 2026-12-25): the sample sheets the look decisions were made on.
   Same pose, same light, same size, before and after. Nothing here is used by a video.

   page 0  NINE PEOPLE: today (left of each pair) against all the recommended looks together (right)
   page 1  ONE CHANGE AT A TIME (1): the grown body · the grown face · the contact shade
   page 2  ONE CHANGE AT A TIME (2): arms at rest · the formed arm, shoe and eye · no lashes and a child as a child
   page 3  FACES CLOSE: today against the grown face
   page 4  JESUS CHRIST on His own
   page 5  THE CAST TOGETHER: today (top) against all recommended (bottom). `sil: true` = the same page as black shapes
   page 6  HAIRLINES AND BEARD CUTS: the same man, another outline
   page 7  EACH PERSON AS A BLACK SHAPE: today (top) against new (bottom), people apart so each outline can be read
   page 8  EIGHT MEN OF A CROWD: the cast as it is today (top) against the 2027 cast (bottom)
   page 9  IN USE (a check, new look only): turned heads, a pointing arm, a back view, weight on one leg

   props: `blind` hides every label; `swap` (bits, page 0 and 3) puts the new look on the LEFT of the pairs whose bit is set,
   so a reviewer cannot tell which side is which. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {LampRig, LampstandStyle, lampLook, LAMPSTAND_STYLE, LAMPSTAND_STYLE_CLOSE, LAMPSTAND_FLESH} from '../../engine/Lampstand';
import {CharacterStyleContext, type Look} from '../../characters/Person';
import {CHRIST, BASIL} from '../../characters/cast';
import {GALILEAN_WOMAN, PETER_GOSPEL, FISHERMAN, PHARISEE, ROMAN_AUXILIARY, JOHN_ELDER, SAMARITAN} from '../../lore/loreCast';
import {PROPORTIONS, type ProportionName} from '../../characters/Proportions';
import {castPerson, castRig, castRig2027, type CastPerson} from '../../characters/Casting';

const INK = '#1B1611', W = 1080, H = 1920, BG = '#EFE3C8', FLOOR = '#CDBB96';
type Flags = {prop?: ProportionName; face?: boolean; shade?: boolean; rest?: boolean; formed?: boolean; noLash?: boolean};
const NONE: Flags = {};
/** every look this stage recommends for a new video, together. Drawn through the REAL switch (`<LampstandStyle people="2027">`),
 *  so the "new" side of every sheet is exactly what a new video gets. */
const ALL: Flags = {prop: 'grown', face: true, shade: true, rest: true, formed: true, noLash: true};

const St: React.FC<{f: Flags; close?: boolean; children: React.ReactNode}> = ({f, close, children}) => {
  const value = React.useMemo(() => ({
    ...(close ? LAMPSTAND_STYLE_CLOSE : LAMPSTAND_STYLE), ...LAMPSTAND_FLESH,
    ...(f.prop && f.prop !== 'storybook' ? {proportion: PROPORTIONS[f.prop]} : {}),
    ...(f.face ? {faceLook: 'grown' as const} : {}), ...(f.shade ? {shadeLook: 'contact' as const} : {}),
    ...(f.rest ? {restLook: 'calm' as const} : {}), ...(f.formed ? {limbLook: 'formed' as const, shoeLook: 'legs' as const, gazeLook: 'read' as const, shoulderLook: 'joined' as const} : {}),
    ...(f.noLash ? {noLashes: true} : {}),
  }), [f, close]);
  if (f === ALL) return <LampstandStyle people="2027" close={close}>{children}</LampstandStyle>;
  return <CharacterStyleContext.Provider value={value}>{children}</CharacterStyleContext.Provider>;
};

type Who = {name: string; look: Look; look2?: Look; holy?: boolean; rig?: Partial<React.ComponentProps<typeof LampRig>>; rig2?: Partial<React.ComponentProps<typeof LampRig>>; seed: number};
const L_ = (l: Look) => lampLook(l);
const cp = (p: CastPerson, name: string, seed: number): Who => ({name, look: castRig(p).look, look2: castRig2027(p).look, rig: (({look: _l, ...r}) => r)(castRig(p)), rig2: (({look: _l, ...r}) => r)(castRig2027(p)), seed});
const MEN: Who[] = ([[24, 401, 'any'], [31, 402, 'farmer'], [38, 403, 'craftsman'], [44, 404, 'any'], [52, 405, 'shepherd'], [58, 406, 'any'], [66, 407, 'any'], [35, 408, 'beggar']] as [number, number, 'any' | 'farmer' | 'craftsman' | 'shepherd' | 'beggar'][])
  .map(([age, seed, role], i) => cp(castPerson({era: 'herodianJudea', sex: 'm', age, role, seed}), `man ${i + 1}`, 31 + i * 2));
const JESUS: Who = {name: 'Jesus Christ', look: L_(CHRIST), holy: true, seed: 5};
const WOMAN: Who = {name: 'a woman of Galilee', look: L_(GALILEAN_WOMAN), seed: 4};
const SAINT: Who = {name: 'a bishop (St Basil)', look: L_(BASIL), holy: true, seed: 9};
const ELDER: Who = {name: 'an older man', look: L_(PHARISEE), look2: L_({...PHARISEE, beardCut: 'round', face: {...PHARISEE.face, age: 62}}), seed: 11};
const PETER: Who = {name: 'a man of forty', look: L_(PETER_GOSPEL), look2: L_({...PETER_GOSPEL, hairLine: 'high', beardCut: 'square'}), seed: 3};
const YOUNG: Look = {...FISHERMAN, beard: 'none', skin: '#D9A77A', skinShade: '#BC8A5E', short: false, sleeves: 'normal', robe: '#6E8A5A', robeShade: '#566E46', sleeveColor: '#6E8A5A'};
const YOUTH: Who = {name: 'a young man', look: L_(YOUNG), look2: L_({...YOUNG, hairLine: 'high'}), seed: 13};
const SOLDIER: Who = {name: 'a soldier', look: L_(ROMAN_AUXILIARY), seed: 15};
const CHILD: Who = cp(castPerson({era: 'herodianJudea', sex: 'm', age: 8, seed: 71}), 'a boy of eight', 17);
const EXTRA1: Who = cp(castPerson({era: 'herodianJudea', sex: 'm', age: 47, role: 'craftsman', seed: 212}), 'a craftsman (crowd)', 19);
const EXTRA2: Who = cp(castPerson({era: 'herodianJudea', sex: 'f', age: 34, seed: 305}), 'a woman (crowd)', 21);
const OLDJOHN: Who = {name: 'an old saint', look: L_(JOHN_ELDER), holy: true, seed: 23};
const SAM: Who = {name: 'a traveller', look: L_(SAMARITAN), look2: L_({...SAMARITAN, hairLine: 'receding', beardCut: 'wisp'}), seed: 25};
const NINE: Who[] = [JESUS, WOMAN, SAINT, ELDER, YOUTH, SOLDIER, CHILD, EXTRA1, EXTRA2];

const Label: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode; a?: 'start' | 'middle' | 'end'; col?: string}> = ({x, y, s = 24, children, a = 'middle', col = INK}) => (
  <text x={x} y={y} fontSize={s} fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fill={col} textAnchor={a}>{children}</text>
);
const Fig: React.FC<{who: Who; after?: boolean; t: number; x: number; y: number; s: number} & Partial<Omit<React.ComponentProps<typeof LampRig>, 'x' | 'y' | 't'>>> = ({who, after, t, x, y, s, ...rest}) => (
  <LampRig look={after && who.look2 ? who.look2 : who.look} t={t} seed={who.seed} x={x} y={y} scale={s} pose="idle" holy={who.holy} rim={false} darts={false} weight={false} blinks={false}
    life={{blink: 0}} {...(who.rig ?? {})} {...(after ? who.rig2 ?? {} : {})} {...rest} />
);
/** one framed close-up of a head */
const Head: React.FC<{id: string; cx: number; cy: number; w: number; h: number; f: Flags; who: Who; after?: boolean; t: number; s?: number; look?: Look; cutAt?: number}> = ({id, cx, cy, w, h, f, who, after, t, s = 0.9, look, cutAt = 380}) => (
  <g>
    <clipPath id={id}><rect x={cx - w / 2} y={cy} width={w} height={h} rx={16} /></clipPath>
    <rect x={cx - w / 2} y={cy} width={w} height={h} rx={16} fill="#E4D5B2" />
    <g clipPath={`url(#${id})`}>
      <St f={f} close><Fig who={look ? {...who, look, look2: look} : who} after={after} t={t} x={cx} y={cy + h + cutAt * s} s={s} /></St>
    </g>
  </g>
);

export const LookStage1Sheet: React.FC<{page?: number; sil?: boolean; blind?: boolean; swap?: number}> = ({page = 0, sil = false, blind = false, swap = 0}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const titles = ['NINE PEOPLE: TODAY · NEW', 'ONE CHANGE AT A TIME (1)', 'ONE CHANGE AT A TIME (2)', 'FACES: TODAY · GROWN FACE', 'JESUS CHRIST', 'THE CAST TOGETHER', 'HAIRLINES AND BEARD CUTS', 'EACH PERSON AS A BLACK SHAPE', 'EIGHT MEN OF A CROWD', 'THE NEW LOOK IN USE'];
  /** pages 7 and 8, blind copies: `swap` bit 0 puts the new look on TOP */
  const order: Flags[] = swap & 1 && (page === 7 || page === 8) ? [ALL, NONE] : [NONE, ALL];
  const black = sil || page === 7;
  const T = (p: {x: number; y: number; s?: number; a?: 'start' | 'middle' | 'end'; col?: string; children?: React.ReactNode}) => (blind ? null : <Label {...p} />);
  const body = (
    <>
      {page === 0 && NINE.map((who, i) => {
        const c = i % 3, r = Math.floor(i / 3), cx = 180 + c * 360, y = 660 + r * 600, sw = (swap >> i) & 1, dx = 88, s = who === CHILD ? 0.52 : 0.52;
        return (
          <g key={i}>
            <rect x={cx - 172} y={y} width={344} height={14} fill={FLOOR} />
            <St f={NONE}><Fig who={who} t={t} x={cx + (sw ? dx : -dx)} y={y} s={s} /></St>
            <St f={ALL}><Fig who={who} after t={t} x={cx + (sw ? -dx : dx)} y={y} s={s} /></St>
            <T x={cx} y={y + 50} s={22}>{who.name}</T>
            {blind && <><Label x={cx - dx} y={y + 50} s={26}>{`${i + 1}A`}</Label><Label x={cx + dx} y={y + 50} s={26}>{`${i + 1}B`}</Label></>}
          </g>
        );
      })}
      {page === 0 && <T x={W / 2} y={104} s={22} col="#6B5A3C">left of each pair = today · right = every recommended look together</T>}
      {page === 1 && ([['THE GROWN BODY (2.8 heads in place of 2.4)', {prop: 'grown'}], ['THE GROWN FACE', {face: true}], ['THE CONTACT SHADE (head on chest, belt, hem)', {shade: true}]] as [string, Flags][]).map(([name, f], r) => {
        const y = 640 + r * 600;
        return (
          <g key={r}>
            <T x={40} y={y - 470} a="start" s={26} col="#1F3A93">{name}</T>
            <rect x={0} y={y} width={W} height={14} fill={FLOOR} />
            {[PETER, WOMAN, YOUTH].map((who, c) => (
              <g key={c}>
                <St f={NONE}><Fig who={who} t={t} x={100 + c * 360} y={y} s={0.52} /></St>
                <St f={f}><Fig who={who} t={t} x={270 + c * 360} y={y} s={0.52} /></St>
                {r === 0 && <><T x={100 + c * 360} y={y + 46} s={20} col="#9E2B22">today</T><T x={270 + c * 360} y={y + 46} s={20} col="#1F3A93">with it</T></>}
              </g>
            ))}
          </g>
        );
      })}
      {page === 2 && ([['ARMS AT REST (never mirror twins)', {rest: true}], ['THE FORMED ARM, SHOE AND EYE', {formed: true}], ['NO LASHES · A CHILD AS A CHILD', {noLash: true}]] as [string, Flags][]).map(([name, f], r) => {
        const y = 640 + r * 600, cast = r === 2 ? [EXTRA2, WOMAN, CHILD] : [PETER, JESUS, SOLDIER];
        return (
          <g key={r}>
            <T x={40} y={y - 470} a="start" s={26} col="#1F3A93">{name}</T>
            <rect x={0} y={y} width={W} height={14} fill={FLOOR} />
            {cast.map((who, c) => (
              <g key={c}>
                <St f={NONE}><Fig who={r === 2 && who === CHILD ? {...who, rig: {}} : who} t={t} x={100 + c * 360} y={y} s={0.52} /></St>
                <St f={f}><Fig who={who} t={t} x={270 + c * 360} y={y} s={0.52} /></St>
              </g>
            ))}
          </g>
        );
      })}
      {page === 3 && [PETER, WOMAN, YOUTH, ELDER, EXTRA1, EXTRA2].map((who, i) => {
        const c = i % 2, r = Math.floor(i / 2), cx = 275 + c * 530, cy = 130 + r * 590, sw = (swap >> i) & 1;
        return (
          <g key={i}>
            <Head id={`f3a${i}`} cx={cx + (sw ? 128 : -128)} cy={cy} w={246} h={500} f={NONE} who={who} t={t} />
            <Head id={`f3b${i}`} cx={cx + (sw ? -128 : 128)} cy={cy} w={246} h={500} f={{face: true}} who={who} t={t} />
            <T x={cx} y={cy + 540} s={22}>{who.name}</T>
            {blind && <><Label x={cx - 128} y={cy + 540} s={26}>{`${i + 1}A`}</Label><Label x={cx + 128} y={cy + 540} s={26}>{`${i + 1}B`}</Label></>}
          </g>
        );
      })}
      {page === 4 && (
        <g>
          <rect x={0} y={900} width={W} height={14} fill={FLOOR} />
          {([['today', NONE, 1], ['grown body', {prop: 'grown'}, 1], ['+ shade, arms, eye', {prop: 'grown', shade: true, rest: true, formed: true}, 1], ['+ grown face', ALL, 1]] as [string, Flags, number][]).map(([name, f], c) => (
            <g key={c}>
              <St f={f}><Fig who={JESUS} t={t} x={140 + c * 267} y={900} s={0.7} /></St>
              <T x={140 + c * 267} y={950} s={22} col={c ? '#1F3A93' : '#9E2B22'}>{name}</T>
            </g>
          ))}
          {([['today', NONE, 1], ['grown face, half', {face: true}, 0.5], ['grown face, full', {face: true}, 1]] as [string, Flags, number][]).map(([name, f, m], c) => (
            <g key={c}>
              <Head id={`f4${c}`} cx={190 + c * 350} cy={1010} w={320} h={780} f={f} who={JESUS} look={{...JESUS.look, face: {...JESUS.look.face, mature: m}}} t={t} s={1.32} />
              <T x={190 + c * 350} y={1830} s={24} col={c ? '#1F3A93' : '#9E2B22'}>{name}</T>
            </g>
          ))}
        </g>
      )}
      {page === 5 && [NONE, ALL].map((f, r) => {
        const y = 900 + r * 900, cast = [EXTRA2, SAM, CHILD, WOMAN, JESUS, PETER, YOUTH, ELDER, SOLDIER, EXTRA1];
        return (
          <g key={r}>
            <T x={40} y={y - 720} a="start" s={30} col={r ? '#1F3A93' : '#9E2B22'}>{r ? 'NEW: every recommended look together' : 'TODAY'}</T>
            <rect x={0} y={y} width={W} height={16} fill={FLOOR} />
            <St f={f}>
              {cast.map((who, i) => <Fig key={i} who={who} after={r === 1} t={t} x={70 + i * 104 + (i % 2 ? 0 : 4)} y={y - (i % 2 ? 34 : 0)} s={who === JESUS ? 0.6 : 0.52 + (i % 3) * 0.012} />).sort((a, b) => (a.props.y as number) - (b.props.y as number))}
            </St>
          </g>
        );
      })}
      {page === 6 && (() => {
        const base: Look = L_({...PETER_GOSPEL, beard: 'medium'});
        const rows: [string, [string, Look][]][] = [
          ['WHERE THE HAIR STARTS', [['today: one fringe', base], ['high', {...base, hairLine: 'high'}], ['receding', {...base, hairLine: 'receding'}], ['side part', {...base, hairLine: 'part'}]]],
          ['THE BEARD, SAME LENGTH', [['today', {...base, hairLine: 'high'}], ['square', {...base, hairLine: 'high', beardCut: 'square'}], ['round', {...base, hairLine: 'high', beardCut: 'round'}], ['wisp', {...base, hairLine: 'high', beardCut: 'wisp'}]]],
          ['SHORT AND LONG', [['short, square', {...base, beard: 'short', hairLine: 'part', beardCut: 'square'}], ['short, round', {...base, beard: 'short', hairLine: 'receding', beardCut: 'round'}], ['long, square', {...base, beard: 'long', hairLine: 'receding', beardCut: 'square', hair: '#8A8178', beardColor: '#8A8178'}], ['long, wisp', {...base, beard: 'long', hairLine: 'high', beardCut: 'wisp', hair: '#D8D3CB', beardColor: '#D8D3CB'}]]],
        ];
        return rows.map(([name, cells], r) => (
          <g key={r}>
            <T x={40} y={150 + r * 590} a="start" s={26} col="#1F3A93">{name}</T>
            {cells.map(([lab, lk], c) => (
              <g key={c}>
                <Head id={`f6${r}${c}`} cx={140 + c * 266} cy={170 + r * 590} w={250} h={470} f={{face: true}} who={PETER} look={lk} t={t} s={0.68} cutAt={r === 2 ? 215 : 300} />
                <T x={140 + c * 266} y={676 + r * 590} s={20}>{lab}</T>
              </g>
            ))}
          </g>
        ));
      })()}
      {page === 7 && order.map((f, r) => {
        const cast = [EXTRA2, SAM, CHILD, WOMAN, JESUS, PETER, YOUTH, ELDER, SOLDIER, EXTRA1];
        return (
          <g key={r}>
            <St f={f}>
              {cast.map((who, i) => <Fig key={i} who={who} after={f === ALL} t={t} x={118 + (i % 5) * 211} y={510 + r * 880 + Math.floor(i / 5) * 400} s={who === JESUS ? 0.46 : 0.42} />)}
            </St>
          </g>
        );
      })}
      {page === 8 && order.map((f, r) => (
        <g key={r}>
          <T x={40} y={170 + r * 880} a="start" s={30} col={r ? '#1F3A93' : '#9E2B22'}>{r ? 'THE 2027 CAST (castRig2027 + the new looks)' : 'TODAY (the same eight men)'}</T>
          {blind && <Label x={40} y={170 + r * 880} a="start" s={30}>{r ? 'BOTTOM' : 'TOP'}</Label>}
          {[0, 1].map((k) => <rect key={k} x={0} y={560 + r * 880 + k * 420} width={W} height={12} fill={FLOOR} />)}
          <St f={f}>
            {MEN.map((who, i) => <Fig key={i} who={who} after={f === ALL} t={t} x={140 + (i % 4) * 266} y={560 + r * 880 + Math.floor(i / 4) * 420} s={0.46} />)}
          </St>
        </g>
      ))}
      {page === 9 && (
        <St f={ALL}>
          {[0, 1, 2].map((r) => <rect key={r} x={0} y={640 + r * 600} width={W} height={14} fill={FLOOR} />)}
          {([undefined, 'square', 'round', 'wisp'] as const).map((cut, i) => <Fig key={`a${i}`} who={{...PETER, look2: L_({...PETER_GOSPEL, hairLine: 'high', beardCut: cut})}} after t={t} x={140 + i * 266} y={640} s={0.5} turn={i % 2 ? 0.8 : -0.8} />)}
          <Fig who={YOUTH} after t={t} x={140} y={1240} s={0.5} turn={0.7} />
          <Fig who={SAM} after t={t} x={406} y={1240} s={0.5} turn={-0.7} />
          <Fig who={ELDER} after t={t} x={672} y={1240} s={0.5} turn={0.6} />
          <Fig who={WOMAN} after t={t} x={938} y={1240} s={0.5} turn={-0.6} />
          <Fig who={JESUS} after t={t} x={140} y={1840} s={0.5} stance={[{at: 0, side: 'l'}]} />
          <Fig who={PETER} after t={t} x={406} y={1840} s={0.5} pose="pointing" />
          <Fig who={SAM} after t={t} x={672} y={1840} s={0.5} back />
          <Fig who={SOLDIER} after t={t} x={938} y={1840} s={0.5} turn={0.6} stance={[{at: 0, side: 'r'}]} />
        </St>
      )}
    </>
  );
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {!blind && <Label x={W / 2} y={66} s={40}>{titles[page] ?? ''}</Label>}
        {black && !blind && <><Label x={40} y={150} s={30} a="start" col="#9E2B22">TODAY</Label><Label x={40} y={1030} s={30} a="start" col="#1F3A93">NEW</Label></>}
        {black && blind && <><Label x={40} y={150} s={30} a="start">TOP</Label><Label x={40} y={1030} s={30} a="start">BOTTOM</Label></>}
        {black ? (
          <>
            <filter id="ls1sil" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.085  0 0 0 0 0.07  0 0 0 1 0" /></filter>
            <g filter="url(#ls1sil)">{body}</g>
          </>
        ) : body}
      </svg>
    </AbsoluteFill>
  );
};
