/* DesignBible (Ultra T08, 2026-12-19) — one reference sheet per RECURRING figure, so every video draws the same person.
   Each sheet: how to know them, three views (front, three-quarter, back), the faces they may show, what their hands do,
   their colours with hex codes, their age at each scene, and what must never be done with them.
   Render: `GL=angle node tools/stills.mjs DesignBible out/bible 20 1 '{"who":"christ"}'`  (who = a key of BIBLE). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {LampstandStyle, LampRig, lampLook} from '../engine/Lampstand';
import type {Look, Expression, Pose} from './Person';
import {MONK} from './cast';
import {childFace} from './Proportions';
import {CHRIST, THEOTOKOS, PETER_GOSPEL, PETER_ICON, PAUL_ICON, JOHN_ELDER, JOHN_BAPTIST} from '../lore/loreCast';

type Sheet = {name: string; look: Look; holy: boolean; know: string[]; faces: [Expression, string][]; hands: [Pose, string][]; ages: string[]; never: string[];
  colours: [string, keyof Look][]; alt?: {look: Look; label: string; age?: number}};

const HOLY_FACES: [Expression, string][] = [['peaceful', 'calm (default)'], ['solemn', 'solemn'], ['gentle', 'compassion'], ['concern', 'concern'], ['stern', 'stern'], ['repose', 'at rest']];
export const BIBLE: Record<string, Sheet> = {
  christ: {name: 'JESUS CHRIST', look: CHRIST, holy: true, alt: {look: childFace({...CHRIST, hairStyle: 'short', hairVariant: undefined}, 12), label: 'at 12 (Luke 2:42)', age: 12},
    know: ['long centre-parted hair close to the head, one lock on His left shoulder', 'full beard with a soft cleft', 'dark red chiton, blue himation over the left shoulder', 'central, lit from behind or above; never a halo'],
    faces: [['peaceful', 'serene authority'], ['solemn', 'solemn'], ['gentle', 'compassion'], ['anguish', 'earnest anguish'], ['stern', 'holy zeal'], ['repose', 'on the cross']],
    hands: [['iconBlessing', 'blessing (His right hand)'], ['welcome', 'receiving'], ['explain', 'teaching, palm up'], ['idle', 'at rest']],
    ages: ['ministry: about 30 (Luke 3:23)', 'at 12 in the Temple: a child of 12 (age={12}, same colours, no beard)', 'risen: the same, in white and gold light'],
    never: ['no halo, ring or disc behind the head', 'no grin, laugh, snarl or terror', 'eyes like everyone else (no sparkle)', 'no mirrored blessing', 'no imperial insignia'],
    colours: [['skin', 'skin'], ['hair', 'hair'], ['chiton', 'robe'], ['himation', 'himation']]},
  theotokos: {name: 'THE THEOTOKOS (MARY)', look: THEOTOKOS, holy: true,
    know: ['deep red veil (maphorion) over the head and shoulders', 'blue dress under it', 'calm, attentive face; hands quiet'],
    faces: HOLY_FACES, hands: [['handOnHeart', 'hand on the heart'], ['praying', 'prayer'], ['welcome', 'receiving'], ['idle', 'at rest']],
    ages: ['Annunciation and Nativity: a young woman', 'at the cross: about 45 to 50', 'the same colours at every age'],
    never: ['no halo', 'no grin or open laugh', 'never bare-headed', 'no slapstick near her'],
    colours: [['skin', 'skin'], ['veil', 'headColor'], ['dress', 'robe']]},
  peter: {name: 'ST PETER', look: PETER_GOSPEL, holy: true, alt: {look: PETER_ICON, label: 'old age (icon): grey'},
    know: ['short curly hair and a short rounded beard', 'gold-yellow himation over a blue tunic', 'broad, sturdy build (a fisherman)'],
    faces: [['peaceful', 'calm'], ['awe', 'awe'], ['concern', 'worried'], ['grief', 'after the denial'], ['solemn', 'solemn'], ['gentle', 'warm']],
    hands: [['explain', 'talking'], ['handOnHeart', 'pledging'], ['praying', 'prayer'], ['idle', 'at rest']],
    ages: ['in the Gospels: a man of 30 to 40, DARK hair (PETER_GOSPEL)', 'Acts and the letters: greying', 'martyrdom (about AD 64): grey-white (PETER_ICON)'],
    never: ['never the grey icon look in a Gospel scene', 'no halo', 'no clowning, even at his impulsive moments'],
    colours: [['skin', 'skin'], ['hair', 'hair'], ['tunic', 'robe'], ['himation', 'himation']]},
  paul: {name: 'ST PAUL', look: PAUL_ICON, holy: true,
    know: ['bald high forehead, dark pointed beard', 'thin, intense face', 'scroll or pen in hand (a reed pen, never a quill)'],
    faces: [['peaceful', 'calm'], ['solemn', 'solemn'], ['thinking', 'thinking'], ['concern', 'concern'], ['awe', 'on the Damascus road'], ['gentle', 'warm']],
    hands: [['explain', 'arguing a point'], ['scroll', 'with a scroll'], ['praying', 'prayer'], ['idle', 'at rest']],
    ages: ['at Stephen\'s death: "a young man" (Acts 7:58)', 'missionary journeys: 40s to 50s', 'in chains in Rome: about 60, greyer'],
    never: ['no horse on the Damascus road (Acts names none)', 'no halo', 'no quill'],
    colours: [['skin', 'skin'], ['beard', 'beardColor'], ['tunic', 'robe'], ['himation', 'himation']]},
  john: {name: 'ST JOHN (OLD AGE)', look: JOHN_ELDER, holy: true,
    know: ['bald crown with white hair at the sides', 'long white beard', 'blue tunic, red himation'],
    faces: HOLY_FACES, hands: [['explain', 'teaching'], ['scroll', 'with a scroll'], ['praying', 'prayer'], ['idle', 'at rest']],
    ages: ['in the Gospels: the youngest apostle, beardless or lightly bearded', 'Patmos, the Gospel and Revelation: an old man (this sheet)'],
    never: ['never the old look at the Last Supper or the cross', 'no halo'],
    colours: [['skin', 'skin'], ['beard', 'beardColor'], ['tunic', 'robe'], ['himation', 'himation']]},
  baptist: {name: 'ST JOHN THE BAPTIST', look: JOHN_BAPTIST, holy: true,
    know: ['long untrimmed hair and beard', 'camel-hair garment, leather belt (Mark 1:6)', 'lean, sunburnt, hollow cheeks'],
    faces: [['solemn', 'solemn'], ['stern', 'calling to repent'], ['peaceful', 'calm'], ['awe', 'at the Jordan'], ['concern', 'concern'], ['gentle', 'warm']],
    hands: [['pointing', 'pointing to the Lamb'], ['baptize', 'baptising'], ['explain', 'preaching'], ['idle', 'at rest']],
    ages: ['six months older than Jesus (Luke 1:36): about 30'],
    never: ['no fine cloth', 'no halo', 'no wild-man caricature'],
    colours: [['skin', 'skin'], ['hair', 'hair'], ['garment', 'robe'], ['belt', 'belt']]},
  monk: {name: 'THE NARRATOR MONK', look: MONK, holy: false,
    know: ['black klobuk and veil, black riassa with wide sleeves', 'long grey beard', 'prayer rope in the left hand when it is free'],
    faces: [['peaceful', 'calm'], ['smile', 'slight smile'], ['thinking', 'thinking'], ['curious', 'a question'], ['solemn', 'solemn'], ['wonder', 'wonder']],
    hands: [['explain', 'telling'], ['book', 'with his book'], ['pointing', 'pointing'], ['idle', 'at rest']],
    ages: ['always the same: an old monk'],
    never: ['no modern objects', 'never presented as the channel\'s label (the channel is for every Christian)'],
    colours: [['skin', 'skin'], ['beard', 'beardColor'], ['riassa', 'robe'], ['klobuk', 'headColor']]},
};

const INK = '#1B1611', W = 1080, H = 1920;
const T: React.FC<{x: number; y: number; s?: number; a?: 'start' | 'middle' | 'end'; col?: string; w?: number; children?: React.ReactNode}> = ({x, y, s = 22, a = 'start', col = INK, w = 800, children}) => (
  <text x={x} y={y} fontSize={s} fontFamily="Montserrat, Arial, sans-serif" fontWeight={w} fill={col} textAnchor={a}>{children}</text>
);

export const DesignBible: React.FC<{who?: string}> = ({who = 'christ'}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const S = BIBLE[who] ?? BIBLE.christ, look = lampLook(S.look);
  const still = {rim: false, darts: false, weight: false, blinks: false, life: {blink: 0}} as const;
  return (
    <AbsoluteFill style={{background: '#EFE3C8'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <T x={W / 2} y={64} s={42} a="middle">{S.name}</T>
        <T x={W / 2} y={98} s={19} a="middle" col="#6B5A3C">design sheet · the same person in every video</T>
        {/* how to know them */}
        {S.know.map((k, i) => <T key={i} x={40} y={150 + i * 30} s={21} w={700}>{`• ${k}`}</T>)}
        <LampstandStyle>
          {/* three views */}
          <rect x={0} y={700} width={W} height={10} fill="#CDBB96" />
          <LampRig look={look} t={t} seed={1} x={170} y={700} scale={0.54} pose="idle" holy={S.holy} {...still} />
          <LampRig look={look} t={t} seed={2} x={450} y={700} scale={0.54} pose="idle" holy={S.holy} turn={0.72} {...still} />
          <LampRig look={look} t={t} seed={3} x={720} y={700} scale={0.54} pose="idle" holy={S.holy} back {...still} />
          {S.alt && <LampRig look={lampLook(S.alt.look)} t={t} seed={4} x={950} y={700} scale={S.alt.age ? 0.54 : 0.44} age={S.alt.age} pose="idle" holy={S.holy} {...still} />}
          {/* faces */}
          {S.faces.map(([e, label], i) => {
            const cx = 96 + i * 178, cy = 800, id = `db${i}`;
            return (
              <g key={i}>
                <clipPath id={id}><rect x={cx - 82} y={cy} width={164} height={200} rx={14} /></clipPath>
                <rect x={cx - 82} y={cy} width={164} height={200} rx={14} fill="#E4D5B2" />
                <g clipPath={`url(#${id})`}><LampRig look={look} t={t} seed={10 + i} x={cx} y={cy + 392} scale={0.5} pose="idle" holy={S.holy} acting={[[-1, e]]} autoPose={false} shadow={false} {...still} /></g>
                <T x={cx} y={cy + 228} s={17} a="middle" col="#3A2E1C">{label}</T>
              </g>
            );
          })}
          {/* hands */}
          <rect x={0} y={1420} width={W} height={10} fill="#CDBB96" />
          {S.hands.map(([p, label], i) => (
            <g key={i}>
              <LampRig look={look} t={t} seed={20 + i} x={140 + i * 266} y={1420} scale={0.42} pose={p} holy={S.holy} {...still} />
              <T x={140 + i * 266} y={1458} s={18} a="middle" col="#3A2E1C">{label}</T>
            </g>
          ))}
        </LampstandStyle>
        <T x={170} y={738} s={18} a="middle" col="#6B5A3C">front</T><T x={450} y={738} s={18} a="middle" col="#6B5A3C">three-quarter</T><T x={720} y={738} s={18} a="middle" col="#6B5A3C">back</T>
        {S.alt && <T x={950} y={738} s={16} a="middle" col="#6B5A3C">{S.alt.label}</T>}
        {/* colours */}
        {S.colours.map(([label, key], i) => {
          const c = (S.look[key] as string | undefined) ?? '#000000';
          return (
            <g key={i}>
              <rect x={40 + i * 255} y={1492} width={64} height={64} rx={10} fill={c} stroke={INK} strokeWidth={4} />
              <T x={116 + i * 255} y={1520} s={19}>{label}</T>
              <T x={116 + i * 255} y={1546} s={17} w={600} col="#6B5A3C">{c.toUpperCase()}</T>
            </g>
          );
        })}
        {/* ages and never */}
        <T x={40} y={1610} s={22} col="#1F3A93">AGE AT EACH SCENE</T>
        {S.ages.map((k, i) => <T key={i} x={40} y={1640 + i * 27} s={19} w={700}>{`• ${k}`}</T>)}
        <T x={40} y={1640 + S.ages.length * 27 + 22} s={22} col="#9E2B22">NEVER</T>
        {S.never.map((k, i) => <T key={i} x={40} y={1640 + S.ages.length * 27 + 52 + i * 27} s={19} w={700}>{`• ${k}`}</T>)}
      </svg>
    </AbsoluteFill>
  );
};
