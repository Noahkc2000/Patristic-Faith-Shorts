/* ProportionTest (Ultra T07, 2026-12-19) — the owner's PICK SHEET for proportions and the adult face.
   page 0  FOUR BODIES: the same three people at 2.4 (today), 2.8, 3.2 and 3.7 heads tall, same standing height
   page 1  THE FACE: today's face against the adult face, large
   page 2  THE CAST TOGETHER: today / grown + adult face / adult + adult face
   page 3  DOES IT HOLD: headwear, long beards, long hair, held things and a turn at the 'adult' setting */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {LampstandStyle, LampRig, lampLook} from '../engine/Lampstand';
import type {Look} from './Person';
import {CHRIST, MONK} from './cast';
import {GALILEAN_WOMAN, SAMARITAN, JOHN_ELDER, PHARISEE, PETER_GOSPEL, FISHERMAN, CENTURION, THEOTOKOS, HIGH_PRIEST} from '../lore/loreCast';
import {PROPORTIONS, measure, adultFace, type ProportionName} from './Proportions';

const INK = '#1B1611', W = 1080, H = 1920;
const L_ = (l: Look) => lampLook(l);
const PETER = L_(PETER_GOSPEL), WOMAN = L_(GALILEAN_WOMAN), JESUS = L_(CHRIST), ELDER = L_(JOHN_ELDER), SAM = L_(SAMARITAN), FISH = L_(FISHERMAN),
  PHAR = L_(PHARISEE), MARY = L_(THEOTOKOS), CENT = L_(CENTURION), PRIEST = L_(HIGH_PRIEST), MNK = L_(MONK);
const YOUTH: Look = L_({...FISHERMAN, beard: 'none', skin: '#D9A77A', skinShade: '#BC8A5E'});
const isSoft = (l: Look) => !l.beard || l.beard === 'none';
const grown = (l: Look) => adultFace(l, {soft: isSoft(l)});

const Label: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode; a?: 'start' | 'middle' | 'end'; col?: string}> = ({x, y, s = 28, children, a = 'middle', col = INK}) => (
  <text x={x} y={y} fontSize={s} fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fill={col} textAnchor={a}>{children}</text>
);
const Fig: React.FC<{look: Look; t: number; x: number; y: number; s: number; seed: number; holy?: boolean} & Partial<React.ComponentProps<typeof LampRig>>> = ({look, t, x, y, s, seed, holy, ...rest}) => (
  <LampRig look={look} t={t} seed={seed} x={x} y={y} scale={s} pose="idle" holy={holy} rim={false} darts={false} weight={false} blinks={false} life={{blink: 0}} {...rest} />
);
const NAMES: ProportionName[] = ['storybook', 'grown', 'adult', 'tall'];
const TITLE: Record<ProportionName, string> = {storybook: 'TODAY', grown: 'GROWN', adult: 'ADULT', tall: 'TALL'};

export const ProportionTest: React.FC<{page?: number}> = ({page = 0}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const titles = ['FOUR BODIES, SAME HEIGHT', 'THE FACE: TODAY  ·  ADULT', 'THE CAST TOGETHER', 'DOES IT HOLD? (adult setting)'];
  return (
    <AbsoluteFill style={{background: '#EFE3C8'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Label x={W / 2} y={66} s={42}>{titles[page] ?? ''}</Label>
        {page === 0 && NAMES.map((n, c) => {
          const m = measure(PROPORTIONS[n]), cx = 140 + c * 266;
          return (
            <g key={n}>
              <Label x={cx} y={130} s={34} col={c ? '#1F3A93' : '#9E2B22'}>{TITLE[n]}</Label>
              <Label x={cx} y={166} s={24}>{`${m.heads.toFixed(1)} heads tall`}</Label>
              <Label x={cx} y={196} s={20} col="#6B5A3C">{`face ${Math.round(m.faceSize * 100)} % of today`}</Label>
              <LampstandStyle proportion={n}>
                <Fig look={c ? grown(PETER) : PETER} t={t} x={cx} y={740} s={0.62} seed={3} />
                <Fig look={c ? grown(WOMAN) : WOMAN} t={t} x={cx} y={1290} s={0.62} seed={4} />
                <Fig look={c ? grown(JESUS) : JESUS} t={t} x={cx} y={1840} s={0.62} seed={5} holy />
              </LampstandStyle>
              {[740, 1290, 1840].map((y) => <line key={y} x1={cx - 120} y1={y - 752 * 0.62} x2={cx + 120} y2={y - 752 * 0.62} stroke="#B8A47C" strokeWidth={2} strokeDasharray="6 8" />)}
            </g>
          );
        })}
        {page === 0 && <Label x={W / 2} y={1900} s={22} col="#6B5A3C">dashed line = today's height. Columns 2 to 4 also use the adult face.</Label>}
        {page === 1 && [PETER, WOMAN, YOUTH, JESUS].map((lk, r) => (
          <g key={r}>
            {[0, 1, 2].map((c) => {
              const cx = 190 + c * 350, cy = 150 + r * 440, id = `pf${r}${c}`;
              return (
                <g key={c}>
                  <clipPath id={id}><rect x={cx - 165} y={cy} width={330} height={410} rx={18} /></clipPath>
                  <rect x={cx - 165} y={cy} width={330} height={410} rx={18} fill="#E4D5B2" />
                  <g clipPath={`url(#${id})`}>
                    <LampstandStyle close proportion={c === 2 ? 'grown' : 'storybook'}>
                      <Fig look={c === 0 ? lk : adultFace(lk, {soft: isSoft(lk), k: 1})} t={t} x={cx} y={cy + 790} s={0.95} seed={7 + r} holy={r === 3} />
                    </LampstandStyle>
                  </g>
                  {r === 0 && <Label x={cx} y={130} s={28} col={c ? '#1F3A93' : '#9E2B22'}>{['TODAY', 'ADULT FACE', '+ GROWN BODY'][c]}</Label>}
                </g>
              );
            })}
          </g>
        ))}
        {page === 2 && (['storybook', 'grown', 'adult'] as ProportionName[]).map((n, r) => {
          const y = 640 + r * 590, cast: [Look, boolean?][] = [[SAM], [WOMAN], [JESUS, true], [PETER], [ELDER], [YOUTH]];
          return (
            <g key={n}>
              <Label x={40} y={y - 500} a="start" s={30} col={r ? '#1F3A93' : '#9E2B22'}>{r ? `${TITLE[n]} BODY + ADULT FACE  (${measure(PROPORTIONS[n]).heads.toFixed(1)} heads)` : 'TODAY  (2.4 heads)'}</Label>
              <rect x={0} y={y} width={W} height={20} fill="#CDBB96" />
              <LampstandStyle proportion={n}>
                {cast.map(([lk, holy], i) => <Fig key={i} look={r ? grown(lk) : lk} t={t} x={110 + i * 172} y={y + (i % 2 ? 0 : 6)} s={i === 2 ? 0.6 : 0.56 + (i % 3) * 0.015} seed={20 + i} holy={holy} />)}
              </LampstandStyle>
            </g>
          );
        })}
        {page === 3 && (
          <LampstandStyle proportion="adult">
            <rect x={0} y={880} width={W} height={20} fill="#CDBB96" /><rect x={0} y={1760} width={W} height={20} fill="#CDBB96" />
            <Fig look={grown(MARY)} t={t} x={130} y={880} s={0.58} seed={31} holy />
            <Fig look={grown(MNK)} t={t} x={400} y={880} s={0.58} seed={32} pose="blessing" />
            <Fig look={grown(CENT)} t={t} x={670} y={880} s={0.58} seed={33} />
            <Fig look={grown(PRIEST)} t={t} x={940} y={880} s={0.58} seed={34} />
            <Fig look={grown(ELDER)} t={t} x={130} y={1760} s={0.58} seed={35} pose="praying" />
            <Fig look={grown(PHAR)} t={t} x={400} y={1760} s={0.58} seed={36} pose="pointing" />
            <Fig look={grown(JESUS)} t={t} x={670} y={1760} s={0.58} seed={37} holy yaw={55} bodyYaw={30} />
            <Fig look={grown(FISH)} t={t} x={940} y={1760} s={0.58} seed={38} pose="orans" />
          </LampstandStyle>
        )}
      </svg>
    </AbsoluteFill>
  );
};
