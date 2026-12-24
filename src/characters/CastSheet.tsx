/* CastSheet (Ultra T08, 2026-12-19) — proof sheets for the casting helper (src/characters/Casting.ts).
   page 0  twenty people of Herodian Judea        page 1  twenty people of New Kingdom Egypt (Egyptians and Hebrews)
   page 2  twenty people of the Greco-Roman cities page 3  four more eras, five people each
   page 4  children by age beside their parents    page 5  the women's pack across the eras
   page 6  elders and body types
   AFTER THE YEAR 500 (2026-12-24, src/characters/CastingLate.ts). Under each person: the year, the role, and how honestly the rig
   can draw them (green = true to the period card, amber = near, red = a STAND-IN: a crowd or a far figure only).
   page 7  twenty people of today (2026)           page 8  Byzantium: people, church people, soldiers
   page 9  the medieval West and the Reformation   page 10 1700 to 2000
   page 11 a close look: the nun's wimple (built for this pack), monks and friars, five more decades, young men's beards */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {LampstandStyle, LampRig} from '../engine/Lampstand';
import {castPerson, castCrowd, castRig, crowdReport, type CastPerson, type CastSpec, type CrowdMix} from './Casting';

const INK = '#1B1611', W = 1080, H = 1920;
const T: React.FC<{x: number; y: number; s?: number; a?: 'start' | 'middle' | 'end'; col?: string; children?: React.ReactNode}> = ({x, y, s = 22, a = 'middle', col = INK, children}) => (
  <text x={x} y={y} fontSize={s} fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fill={col} textAnchor={a}>{children}</text>
);
const tag = (p: CastPerson) => `${p.spec.age < 16 ? (p.spec.sex === 'f' ? 'girl' : 'boy') : p.spec.sex === 'f' ? 'woman' : 'man'} ${Math.round(p.spec.age)}`;
const tag2 = (p: CastPerson) => `${p.spec.people === 'israelite' ? '' : (p.spec.people === 'mesopotamian' ? 'babylonian' : p.spec.people) + ' '}${p.spec.role !== 'any' ? p.spec.role : p.spec.cls}`;

const FIT_COL = {'true': '#2E6A3A', near: '#9A6A14', 'stand-in': '#A8261E'} as const;
const Grid: React.FC<{people: CastPerson[]; t: number; cols?: number; y0?: number; pitch?: number; s?: number; seed0?: number; sub?: (p: CastPerson, i: number) => string}> = ({people, t, cols = 5, y0 = 500, pitch = 440, s = 0.44, seed0 = 0, sub}) => (
  <>
    {people.map((p, i) => {
      const c = i % cols, r = Math.floor(i / cols), x = (W / cols) * (c + 0.5), y = y0 + r * pitch;
      return (
        <g key={i}>
          <rect x={x - W / cols / 2 + 6} y={y} width={W / cols - 12} height={8} fill="#CDBB96" />
          <LampRig {...castRig(p)} t={t} seed={seed0 + i * 3 + 1} x={x} y={y} scale={s} pose="idle" rim={false} darts={false} weight={false} blinks={false} life={{blink: 0}} />
          <T x={x} y={y + 38} s={20}>{tag(p)}</T>
          <T x={x} y={y + 62} s={17} col={p.fit ? FIT_COL[p.fit] : '#6B5A3C'}>{sub ? sub(p, i) : tag2(p)}</T>
        </g>
      );
    })}
  </>
);

const one = (s: CastSpec) => castPerson(s);
/** several groups for one scene, each avoiding everyone already cast */
const chain = (groups: [number, CrowdMix, number][]): CastPerson[] => groups.reduce<CastPerson[]>((all, [n, mix, seed]) => [...all, ...castCrowd(n, mix, seed, {avoid: all})], []);

export const CastSheet: React.FC<{page?: number}> = ({page = 0}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const data = React.useMemo(() => {
    if (page === 0) return {title: 'HERODIAN JUDEA · 20 PEOPLE', people: castCrowd(20, {era: 'herodianJudea'}, 5)};
    if (page === 1) return {title: 'EGYPT, NEW KINGDOM · 20 PEOPLE', people: chain([[12, {era: 'egyptNewKingdom', people: 'egyptian', classes: {elite: 0.1, wealthy: 0.3}, roles: ['any', 'official', 'servant', 'craftsman', 'farmer', 'scribe']}, 8],
      [8, {era: 'egyptNewKingdom', people: 'israelite', classes: {poor: 0.6, common: 0.4, wealthy: 0, elite: 0}, roles: ['any', 'servant', 'craftsman', 'shepherd']}, 9]])};
    if (page === 2) return {title: 'GRECO-ROMAN CITIES (ACTS) · 20 PEOPLE', people: chain([[8, {era: 'apostolicGrecoRoman', people: 'greek', roles: ['any', 'merchant', 'craftsman', 'servant']}, 12],
      [7, {era: 'apostolicGrecoRoman', people: 'roman', classes: {wealthy: 0.35, elite: 0.1}, roles: ['any', 'official', 'merchant', 'servant']}, 13],
      [3, {era: 'apostolicGrecoRoman', people: 'israelite', roles: ['any', 'craftsman', 'merchant']}, 14], [2, {era: 'apostolicGrecoRoman', people: 'african', roles: ['official', 'traveller']}, 15]])};
    if (page === 3) return {title: 'PATRIARCHS · KINGS · BABYLON · PERSIA', people: chain([[5, {era: 'patriarchs', children: 0.1}, 21], [5, {era: 'dividedKingdoms', children: 0.1}, 22],
      [5, {era: 'babylonExile', children: 0, classes: {wealthy: 0.4}}, 23], [5, {era: 'persian', children: 0, classes: {wealthy: 0.4, elite: 0.15}}, 24]])};
    if (page === 4) return {title: 'CHILDREN BY AGE', people: [
      one({era: 'herodianJudea', sex: 'm', age: 34, seed: 301, role: 'craftsman'}), ...[2, 4, 6, 8].map((a, i) => one({era: 'herodianJudea', sex: 'm', age: a, seed: 310 + i})),
      ...[10, 12, 14].map((a, i) => one({era: 'herodianJudea', sex: 'm', age: a, seed: 320 + i})), one({era: 'herodianJudea', sex: 'm', age: 17, seed: 324}), one({era: 'herodianJudea', sex: 'f', age: 30, seed: 302}),
      ...[3, 5, 7, 9, 12].map((a, i) => one({era: 'herodianJudea', sex: 'f', age: a, seed: 330 + i})),
      one({era: 'herodianJudea', sex: 'f', age: 14, seed: 336}), one({era: 'egyptNewKingdom', people: 'egyptian', sex: 'm', age: 8, seed: 340}), one({era: 'egyptNewKingdom', people: 'egyptian', sex: 'f', age: 9, seed: 341}),
      one({era: 'apostolicGrecoRoman', people: 'roman', sex: 'm', age: 10, seed: 342, cls: 'wealthy'}), one({era: 'apostolicGrecoRoman', people: 'greek', sex: 'f', age: 11, seed: 343})]};
    if (page === 5) return {title: "THE WOMEN'S PACK", people: [
      one({era: 'primeval', sex: 'f', age: 28, seed: 401}), one({era: 'patriarchs', sex: 'f', age: 22, seed: 402}), one({era: 'patriarchs', sex: 'f', age: 60, seed: 403, cls: 'wealthy'}),
      one({era: 'egyptNewKingdom', people: 'egyptian', sex: 'f', age: 26, seed: 404, cls: 'elite'}), one({era: 'egyptNewKingdom', people: 'egyptian', sex: 'f', age: 35, seed: 405}),
      one({era: 'conquestJudges', sex: 'f', age: 24, seed: 406}), one({era: 'conquestJudges', sex: 'f', age: 52, seed: 407, role: 'widow'}), one({era: 'unitedMonarchy', sex: 'f', age: 20, seed: 408, cls: 'elite'}),
      one({era: 'dividedKingdoms', sex: 'f', age: 40, seed: 409}), one({era: 'persian', people: 'persian', sex: 'f', age: 25, seed: 410, cls: 'elite'}),
      one({era: 'herodianJudea', sex: 'f', age: 16, seed: 411}), one({era: 'herodianJudea', sex: 'f', age: 33, seed: 412, indoors: true}), one({era: 'herodianJudea', sex: 'f', age: 70, seed: 413, role: 'widow'}),
      one({era: 'herodianJudea', sex: 'f', age: 45, seed: 414, cls: 'wealthy'}), one({era: 'hellenistic', people: 'greek', sex: 'f', age: 27, seed: 415, indoors: true}),
      one({era: 'apostolicGrecoRoman', people: 'roman', sex: 'f', age: 38, seed: 416, cls: 'wealthy', indoors: true}), one({era: 'apostolicGrecoRoman', people: 'roman', sex: 'f', age: 55, seed: 417, cls: 'elite'}),
      one({era: 'apostolicGrecoRoman', people: 'greek', sex: 'f', age: 30, seed: 418, role: 'merchant', cls: 'wealthy'}), one({era: 'apostolicGrecoRoman', people: 'african', sex: 'f', age: 29, seed: 419, cls: 'wealthy', indoors: true}),
      one({era: 'imperialChurch', sex: 'f', age: 48, seed: 420})]};
    if (page === 7) return {title: 'TODAY (2026) · 20 PEOPLE', people: castCrowd(20, {era: 'today'}, 5)};
    if (page === 8) return {title: 'BYZANTIUM, 500 TO 1453', people: [
      ...castCrowd(7, {era: 'byzantium', year: 600, children: 0.15}, 31), one({era: 'byzantium', year: 560, sex: 'm', age: 46, role: 'official', seed: 811}),
      one({era: 'byzantium', year: 630, sex: 'm', age: 29, role: 'soldier', seed: 812}), one({era: 'byzantium', year: 1000, sex: 'm', age: 33, role: 'soldier', seed: 813}),
      ...castCrowd(4, {era: 'byzantium', year: 1000, children: 0, classes: {wealthy: 0.5}}, 32), one({era: 'byzantium', year: 1320, sex: 'm', age: 52, cls: 'elite', seed: 814}),
      one({era: 'byzantium', year: 600, sex: 'm', age: 61, role: 'bishop', seed: 815}), one({era: 'byzantium', year: 1150, sex: 'm', age: 70, role: 'bishop', cls: 'elite', seed: 816}),
      one({era: 'byzantium', year: 900, sex: 'm', age: 55, role: 'monk', seed: 817}), one({era: 'byzantium', year: 900, sex: 'm', age: 30, role: 'clergy', seed: 818}), one({era: 'byzantium', year: 900, sex: 'f', age: 44, role: 'nun', seed: 819})]};
    if (page === 9) return {title: 'THE MEDIEVAL WEST · THE REFORMATION', people: [
      one({era: 'medieval_west', year: 800, sex: 'm', age: 34, seed: 901}), one({era: 'medieval_west', year: 1066, sex: 'm', age: 28, role: 'soldier', seed: 902}),
      one({era: 'medieval_west', year: 1350, sex: 'm', age: 41, role: 'farmer', seed: 903}), one({era: 'medieval_west', year: 1350, sex: 'm', age: 30, seed: 904}), one({era: 'medieval_west', year: 1350, sex: 'f', age: 33, seed: 905}),
      one({era: 'medieval_west', year: 1434, sex: 'f', age: 27, cls: 'wealthy', seed: 906}), one({era: 'medieval_west', year: 1434, sex: 'm', age: 45, cls: 'wealthy', seed: 907}),
      one({era: 'medieval_west', year: 1100, sex: 'm', age: 50, role: 'monk', seed: 908}), one({era: 'medieval_west', year: 1150, sex: 'm', age: 38, role: 'monk', order: 'cistercian', seed: 909}),
      one({era: 'medieval_west', year: 1230, sex: 'm', age: 32, role: 'monk', order: 'franciscan', seed: 910}),
      one({era: 'medieval_west', year: 1260, sex: 'm', age: 44, role: 'monk', order: 'dominican', seed: 911}), one({era: 'medieval_west', year: 1300, sex: 'f', age: 40, role: 'nun', seed: 912}),
      one({era: 'medieval_west', year: 1300, sex: 'm', age: 36, role: 'clergy', seed: 913}),
      one({era: 'reformation', year: 1517, sex: 'm', age: 34, role: 'monk', seed: 914}), one({era: 'reformation', year: 1530, sex: 'm', age: 47, role: 'scribe', seed: 915}),
      one({era: 'reformation', year: 1515, sex: 'm', age: 38, role: 'farmer', seed: 916}), one({era: 'reformation', year: 1515, sex: 'f', age: 30, seed: 917}),
      one({era: 'reformation', year: 1640, sex: 'm', age: 50, role: 'clergy', seed: 918}), one({era: 'reformation', year: 1630, sex: 'm', age: 35, seed: 919}), one({era: 'reformation', year: 1630, sex: 'f', age: 29, seed: 920})]};
    if (page === 10) return {title: '1700 TO 2000', people: [
      one({era: 'c18_c19', year: 1745, sex: 'm', age: 40, cls: 'wealthy', seed: 1001}), one({era: 'c18_c19', year: 1750, sex: 'm', age: 52, role: 'clergy', seed: 1002}),
      one({era: 'c18_c19', year: 1795, sex: 'f', age: 24, seed: 1003}), one({era: 'c18_c19', year: 1816, sex: 'm', age: 33, seed: 1004}), one({era: 'c18_c19', year: 1816, sex: 'f', age: 36, seed: 1005}),
      one({era: 'c18_c19', year: 1845, sex: 'm', age: 45, cls: 'wealthy', seed: 1006}), one({era: 'c18_c19', year: 1850, sex: 'm', age: 40, role: 'clergy', church: 'catholic', seed: 1007}),
      one({era: 'c18_c19', year: 1862, sex: 'f', age: 30, cls: 'wealthy', indoors: true, seed: 1008}), one({era: 'c18_c19', year: 1875, sex: 'm', age: 38, seed: 1009}), one({era: 'c18_c19', year: 1871, sex: 'f', age: 50, seed: 1010}),
      one({era: 'c20', year: 1905, sex: 'f', age: 28, seed: 1011}), one({era: 'c20', year: 1912, sex: 'm', age: 35, seed: 1012}), one({era: 'c20', year: 1926, sex: 'f', age: 24, seed: 1013}),
      one({era: 'c20', year: 1935, sex: 'm', age: 44, role: 'craftsman', seed: 1014}), one({era: 'c20', year: 1955, sex: 'm', age: 22, seed: 1015}), one({era: 'c20', year: 1956, sex: 'f', age: 27, seed: 1016}),
      one({era: 'c20', year: 1960, sex: 'f', age: 45, role: 'nun', seed: 1017}), one({era: 'c20', year: 1975, sex: 'f', age: 26, seed: 1018}), one({era: 'c20', year: 1985, sex: 'm', age: 24, seed: 1019}),
      one({era: 'c20', year: 1995, sex: 'f', age: 31, seed: 1020})]};
    if (page === 11) return {title: 'NUNS · MONKS · MORE DECADES · YOUNG BEARDS', people: [
      one({era: 'medieval_west', year: 1300, sex: 'f', age: 40, role: 'nun', seed: 1101}), one({era: 'medieval_west', year: 1300, sex: 'f', age: 28, role: 'nun', order: 'cistercian', seed: 1102}),
      one({era: 'reformation', year: 1570, sex: 'f', age: 52, role: 'nun', seed: 1103}), one({era: 'c18_c19', year: 1895, sex: 'f', age: 22, role: 'nun', seed: 1104}), one({era: 'c20', year: 1950, sex: 'f', age: 66, role: 'nun', seed: 1105}),
      one({era: 'medieval_west', year: 1100, sex: 'm', age: 50, role: 'monk', seed: 908}), one({era: 'medieval_west', year: 1230, sex: 'm', age: 32, role: 'monk', order: 'franciscan', seed: 910}),
      one({era: 'medieval_west', year: 1260, sex: 'm', age: 44, role: 'monk', order: 'dominican', seed: 911}), one({era: 'reformation', year: 1517, sex: 'm', age: 34, role: 'monk', seed: 914}),
      one({era: 'medieval_west', year: 1300, sex: 'm', age: 70, role: 'clergy', seed: 1106}),
      one({era: 'c20', year: 1915, sex: 'f', age: 34, seed: 1121}), one({era: 'c20', year: 1944, sex: 'm', age: 40, seed: 1122}), one({era: 'c20', year: 1966, sex: 'f', age: 23, seed: 1123}),
      one({era: 'c20', year: 1986, sex: 'f', age: 9, seed: 1124}), one({era: 'today', year: 2004, sex: 'm', age: 19, seed: 1125}),
      one({era: 'byzantium', year: 1000, sex: 'm', age: 21, seed: 1111}), one({era: 'byzantium', year: 1000, sex: 'm', age: 27, seed: 1112}), one({era: 'medieval_west', year: 1350, sex: 'm', age: 24, seed: 1113}),
      one({era: 'reformation', year: 1515, sex: 'm', age: 22, seed: 1114}), one({era: 'c18_c19', year: 1875, sex: 'm', age: 26, seed: 1115})]};
    return {title: 'ELDERS AND BODY TYPES', people: [
      ...[66, 72, 80, 68, 75].map((a, i) => one({era: 'herodianJudea', sex: i % 2 ? 'f' : 'm', age: a, seed: 500 + i * 7, role: i === 3 ? 'widow' : 'any'})),
      ...[70, 78].map((a, i) => one({era: 'apostolicGrecoRoman', people: i ? 'roman' : 'greek', sex: 'm', age: a, seed: 520 + i})), one({era: 'persian', people: 'persian', sex: 'm', age: 72, seed: 523, cls: 'elite'}),
      one({era: 'egyptNewKingdom', people: 'egyptian', sex: 'm', age: 67, seed: 524, cls: 'wealthy'}), one({era: 'patriarchs', sex: 'm', age: 85, seed: 525}),
      ...[0, 1, 2, 3, 4].map((i) => ({...one({era: 'herodianJudea', sex: 'm', age: 30 + i * 4, seed: 540 + i * 3}), build: [0.86, 0.94, 1.02, 1.1, 1.18][i], heightK: [1.06, 0.94, 1.0, 1.04, 0.92][i]})),
      ...[0, 1, 2, 3, 4].map((i) => ({...one({era: 'herodianJudea', sex: 'f', age: 24 + i * 6, seed: 560 + i * 3}), build: [0.84, 0.9, 0.96, 1.02, 1.08][i], heightK: [0.97, 0.88, 0.93, 0.9, 0.95][i]}))]};
  }, [page]);
  const rep = crowdReport(data.people);
  return (
    <AbsoluteFill style={{background: '#EFE3C8'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <T x={W / 2} y={62} s={38}>{data.title}</T>
        {page <= 3 && <T x={W / 2} y={98} s={20} col="#6B5A3C">{`generated from seeds · closest pair differs in ${rep.min} points`}</T>}
        {page >= 7 && <T x={W / 2} y={98} s={19} col="#6B5A3C">green = true to the period card · amber = near · red = a stand-in (crowd or far only)</T>}
        <LampstandStyle>
          <Grid people={data.people} t={t} seed0={page * 100}
            sub={page === 4 ? (p) => `${p.heightM.toFixed(2)} m` : page === 5 ? (p) => `${p.spec.era.replace(/([A-Z])/g, ' $1').toLowerCase().slice(0, 16)}` : page === 6 ? (p) => `build ${p.build.toFixed(2)} · ${p.heightM.toFixed(2)} m`
              : page === 11 ? (p) => `${p.spec.year ?? ''} ${p.spec.order ?? (p.spec.role !== 'any' ? p.spec.role : '')} · ${p.fit ?? ''}`
              : page >= 7 ? (p) => `${page === 7 ? '' : (p.spec.year ?? '') + ' '}${p.spec.role !== 'any' ? (p.spec.order ?? p.spec.role) + ' · ' : page === 7 ? '' : '· '}${p.fit ?? ''}` : undefined} />
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};

/** The five pages of the later periods, one per frame (frames 0 to 4 = pages 7 to 11), so one stills run shows them all:
 *  node tools/stills.mjs CastSheetLate out/toptier/people/cast 0,1,2,3,4 1 */
export const CastSheetLate: React.FC = () => <CastSheet page={7 + Math.max(0, Math.min(4, useCurrentFrame()))} />;
