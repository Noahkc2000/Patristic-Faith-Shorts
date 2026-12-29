/* PROOF PAGES of "faith" (never part of the video). One frame a page. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LampstandStyle} from '../engine/Lampstand';
import {BookSpread, GB, GREEK_LINE, GreekBook, GreekSheet, LampPool, PapyrusLetter, Plane, PlainLine, QuillLine, REAL, RING_1522, RealSheet, TableTop, planePoint, type PlaneCam} from './FaithPaper';
import {Chrysostom, Householder, HungryMan, Luther, Reader} from './FaithCast';
import {PointHand, RestHand} from './FaithHand';

const Tag: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => <text x={x} y={y} fontFamily="Montserrat" fontSize={30} fontWeight={800} fill="#1B1611" textAnchor="middle">{children}</text>;
const WHO = [['reader', Reader], ['Luther', Luther], ['hungry man', HungryMan], ['householder', Householder], ['Chrysostom', Chrysostom]] as const;
export const FAITH_SHEET_PAGES = 13;
const table = (cam: PlaneCam, el: React.ReactNode, over?: React.ReactNode, tone: 'reader' | 'wartburg' | 'plain' = 'reader', pool: [number, number] = [540, 800]) => (
  <AbsoluteFill style={{background: '#1A100A'}}>
    <Plane cam={cam}><TableTop tone={tone} />{el}</Plane>
    <LampPool id="shp" at={pool} r={[900, 900]} dark={0.72} soft={0.45} />
    {over}
  </AbsoluteFill>
);
export const FaithSheets: React.FC = () => {
  const f = useCurrentFrame(), t = 1.2;
  if (f < 5) { // one person a page: front, three-quarter, back, full length, and the three heads large under them
    const [name, C] = WHO[f], xs = [190, 540, 890], v = [{turn: 0}, {turn: 0.5}, {back: true}] as object[];
    return (
      <AbsoluteFill style={{background: '#D9D2C0'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <LampstandStyle people="2027">{xs.map((x, i) => <C key={i} {...v[i]} x={x} y={900} scale={1.02} t={t} seed={f * 7 + 3} />)}</LampstandStyle>
          <LampstandStyle people="2027" close>
            <defs>{xs.map((x, i) => <clipPath key={i} id={`shc${i}`}><rect x={x - 172} y={1000} width={344} height={620} /></clipPath>)}</defs>
            {xs.map((x, i) => <g key={i} clipPath={`url(#shc${i})`}><rect x={x - 172} y={1000} width={344} height={620} fill="#C7BEA8" /><C {...v[i]} x={x} y={2150} scale={1.45} t={t} seed={f * 7 + 3} /></g>)}
          </LampstandStyle>
          <Tag x={540} y={60}>{`${name}: front, three-quarter, back`}</Tag>
        </svg>
      </AbsoluteFill>
    );
  }
  if (f === 5) { const cam: PlaneCam = {look: [820, 0], to: [600, 330], s: 0.62, rx: 14, rz: -2}; return table(cam, <BookSpread picture={REAL.cranach} caption="MARTIN LUTHER" sub="A GERMAN MONK" turn={1} />); }
  if (f === 6) { const cam: PlaneCam = {look: [820, 0], to: [600, 330], s: 0.62, rx: 14, rz: -2}; return table(cam, <BookSpread picture={REAL.cranach} caption="MARTIN LUTHER" sub="A GERMAN MONK" turn={0.36} />); }
  if (f === 7) { const cam: PlaneCam = {look: [0, 0], to: [50, 330], s: 1, rx: 8, rz: 0, d: 3200}; return table(cam, <RealSheet src={REAL.page1522Top} w={980} ring={{box: RING_1522, k: 1}} label="LUTHER'S NEW TESTAMENT, 1522" labelSize={46} />, <PlainLine text="ALONE THROUGH FAITH" y={1130} size={66} strong={['ALONE']} />); }
  if (f === 8) { const cam: PlaneCam = {look: [750, 0], to: [540, 420], s: 0.6, rx: 12, rz: -1.5}; return table(cam, <QuillLine alone={0.62} wet={1} old={0} t={t} />, undefined, 'wartburg'); }
  if (f === 9) { const cam: PlaneCam = {look: [750, 0], to: [540, 420], s: 0.6, rx: 12, rz: -1.5}; return table(cam, <><QuillLine alone={1} wet={0} pale={0.4} dust={0.5} faithK={1} t={t} /></>, undefined, 'wartburg'); }
  if (f === 10) return ( // letters: at rest, lifted and lit; then the Greek sheet
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={{look: [0, 0], to: [0, 0], s: 1}}><TableTop tone="plain" /></Plane>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}><PapyrusLetter name="PAUL" x={290} y={420} w={420} rot={-4} /><PapyrusLetter name="JAMES" x={780} y={440} w={420} rot={3} lift={0.8} glow={1} seed={2} /></svg>
      <Plane cam={{look: [750, 0], to: [540, 700], s: 0.62, rx: 6, rz: -1, d: 3200}}><GreekSheet lit={2} gapK={1} /></Plane>
      <LampPool id="shq" at={[540, 760]} r={[1000, 1000]} dark={0.6} soft={0.6} />
    </AbsoluteFill>
  );
  if (f === 12) return <AbsoluteFill style={{background: '#D9CDB0'}}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><PointHand tip={[330, 160]} ang={-100} L={800} uid="h1" /><RestHand tip={[330, 1080]} ang={-140} L={800} uid="h2" press={1} /></svg></AbsoluteFill>;
  const cam: PlaneCam = {look: [GB.x + 560, GB.y], to: [540, 760], s: 0.76, rx: 14, rz: -1.5};
  return table(cam, <GreekBook k={1} />, <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}><PointHand tip={planePoint(cam, [GB.x + 300, GB.y + 150])} ang={-70} hand="l" L={620} sleeve={{kind: 'doublet', color: '#33302F'}} skin="#E2B38C" shade="#C08F68" uid="shh" />
    <text x={100} y={1560} fontFamily="'FaithSerif'" fontSize={46} fill="#fff" fontWeight={600}>{GREEK_LINE.slice(0, 42)}</text><text x={100} y={1630} fontFamily="'FaithSerif'" fontSize={46} fill="#fff" fontWeight={600}>{GREEK_LINE.slice(42)}</text></svg>);
};
