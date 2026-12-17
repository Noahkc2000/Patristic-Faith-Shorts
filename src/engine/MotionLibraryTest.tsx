/* QA for the body-motion library (2026-12-16): src/engine/MotionLibrary.ts + <BodyActor> (src/engine/BodyActions.tsx).
   MotionLibrarySheet — a contact sheet: every frame is one PAGE of 6 actions × 5 moments (start, 25 %, 50 %, 75 %, end).
     node tools/stills.mjs MotionLibrarySheet out/mls_a 0,1,2,3,4,5,6,7,8,9 1
   MotionLibraryTest — a 14 s clip of the actions joined together the way a scene uses them (walk in → stop → kneel → bow
     to the ground → rise; an elder sits and stands; Christ walks and blesses (holy timing); a woman carries a jar on her head).
     npx remotion render MotionLibraryTest out/mlt.mp4  →  python tools/qa_motion.py out/mlt.mp4 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CharacterStyleContext, Look} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {GALILEAN_WOMAN, FISHERMAN, SCRIBE} from '../lore/loreCast';
import {DEBTOR} from '../forgive/ForgiveScenes';
import {BodyActor} from './BodyActions';
import {actionNames, defaultDur, HOLY_SAFE, Plan, ActionName} from './MotionLibrary';

const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const};
const MONO = 'Montserrat, Arial';

/** start states for actions that begin from somewhere other than standing */
const PRE: Partial<Record<ActionName, Plan>> = {
  standFromKneel: [{at: 0, do: 'kneelDown'}], standFromSit: [{at: 0, do: 'sitDown'}], riseFromProstrate: [{at: 0, do: 'prostrate'}],
  rise: [{at: 0, do: 'crouch'}], turnToFront: [{at: 0, do: 'turnToBack'}], stop: [{at: 0, do: 'walk', style: 'stroll'}],
};
const TARGET: Partial<Record<ActionName, [number, number]>> = {
  embrace: [230, -330], layOnHands: [200, -300], give: [210, -300], receive: [190, -300], point: [600, -500], pickUp: [130, -10], putDown: [130, -10],
};
const ROWS = 6, COLS = 5;
export const sheetPages = () => Math.ceil(actionNames().length / ROWS);

export const MotionLibrarySheet: React.FC<{holy?: boolean}> = ({holy = false}) => {
  const page = useCurrentFrame();
  const names = actionNames().slice(page * ROWS, page * ROWS + ROWS);
  const rh = 1920 / ROWS, cw = 1080 / COLS;
  return (
    <AbsoluteFill style={{background: '#E9DFC8'}}>
      <CharacterStyleContext.Provider value={STYLE}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {names.map((name, r) => {
            const pre = PRE[name] ?? [];
            const t0 = pre.length ? 2.5 : 0.2;
            const dur = Math.min(defaultDur(name), 3);
            const plan: Plan = [...pre, {at: t0, do: name, target: TARGET[name]}];
            const side = ['bowWaist', 'prostrate', 'riseFromProstrate', 'pickUp', 'putDown', 'washFeet', 'row', 'dig', 'sweep', 'knead', 'embrace', 'layOnHands', 'give', 'receive', 'stumble', 'falter', 'point'].includes(name);
            return Array.from({length: COLS}, (_, i) => {
              const t = t0 + (dur * i) / (COLS - 1);
              const x = i * cw + cw * (side ? 0.4 : 0.5), y = r * rh + rh * 0.9;
              return (
                <g key={`${r}_${i}`}>
                  <rect x={i * cw} y={r * rh} width={cw} height={rh} fill={(r + i) % 2 ? '#DCCFB4' : '#E6DAC0'} />
                  <line x1={i * cw} x2={(i + 1) * cw} y1={y} y2={y} stroke="#B9A988" strokeWidth={2} />
                  <clipPath id={`ml${r}_${i}`}><rect x={i * cw} y={r * rh} width={cw} height={rh} /></clipPath>
                  <g clipPath={`url(#ml${r}_${i})`}>
                    <BodyActor look={holy ? CHRIST : DEBTOR} holy={holy} x={x} y={y} scale={0.36} t={t} seed={5 + r}
                      plan={plan} inPlace turn={side ? 0.7 : 0} turnMode={side ? 'threeQuarter' : undefined} roundShoulders acting={[[-1, holy ? 'peaceful' : 'neutral']]}
                      hold={name === 'carryFront' ? undefined : undefined} />
                  </g>
                  <text x={i * cw + 6} y={r * rh + 20} fontFamily={MONO} fontWeight={800} fontSize={17} fill="#16110C">
                    {i === 0 ? `${name}${holy && HOLY_SAFE[name] ? ` → ${HOLY_SAFE[name]}` : ''}` : `${Math.round((100 * i) / (COLS - 1))}%`}
                  </text>
                </g>
              );
            });
          })}
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};

/* ---------- the joined-up test clip ---------- */
const Ground: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#D9C9A6" />
    <rect x={0} y={0} width={1080} height={1020} fill="#C9D6DE" />
    <path d="M 0 1020 L 1080 1020 L 1080 1920 L 0 1920 Z" fill="#CDB98F" />
    {[1180, 1380, 1640, 1860].map((y, i) => <line key={y} x1={0} x2={1080} y1={y} y2={y} stroke="#B8A27A" strokeWidth={3 + i} opacity={0.6} />)}
  </g>
);
export const MotionLibraryTest: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  // a pilgrim: walks in (procession), stops, kneels, bows to the ground, rises, stands, raises his arms in thanks
  const pilgrim: Plan = [{at: 0, do: 'walk', style: 'procession'}, {at: 2.4, do: 'stop'}, {at: 3.0, do: 'kneelDown'}, {at: 4.2, do: 'prostrate'},
    {at: 6.4, do: 'riseFromProstrate'}, {at: 8.0, do: 'standFromKneel'}, {at: 9.6, do: 'raiseArms'}, {at: 11.6, do: 'bowHead'}];
  // an elder: sits on the stone, teaches, stands with effort
  const elder: Plan = [{at: 0.4, do: 'sitDown'}, {at: 2.6, do: 'teach'}, {at: 5.2, do: 'handToHeart'}, {at: 7.2, do: 'standFromSit'}, {at: 9.4, do: 'walk', style: 'elder'}, {at: 11.0, do: 'stop'}];
  // Christ: walks (holy timing), stops, blesses, lays hands on the kneeling man's head
  const christ: Plan = [{at: 0, do: 'walk'}, {at: 1.8, do: 'stop'}, {at: 2.6, do: 'bless'}, {at: 5.6, do: 'idle'}, {at: 8.6, do: 'layOnHands', target: [150, -330]}];
  // a woman with a jar on her head walking across, then a fisherman hauling a net
  const woman: Plan = [{at: 0, do: 'carryHead'}, {at: 0.6, do: 'walk', style: 'stroll'}];
  const fisher: Plan = [{at: 0, do: 'haulNet'}];
  return (
    <AbsoluteFill>
      <CharacterStyleContext.Provider value={STYLE}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <Ground />
          <BodyActor look={GALILEAN_WOMAN} x={-60} y={1110} scale={0.42} t={t} seed={9} plan={woman} turn={0.7} turnMode="threeQuarter" roundShoulders
            propAt={([px, py]) => <g><ellipse cx={px} cy={py + 6} rx={34} ry={10} fill="#8A4A2A" stroke="#1B1611" strokeWidth={3} /><path d={`M ${px - 30} ${py + 4} Q ${px - 38} ${py - 40} ${px - 12} ${py - 58} L ${px + 12} ${py - 58} Q ${px + 38} ${py - 40} ${px + 30} ${py + 4} Z`} fill="#B8673E" stroke="#1B1611" strokeWidth={3} /></g>} />
          <BodyActor look={FISHERMAN} x={900} y={1180} scale={0.46} t={t} seed={12} plan={fisher} turn={-0.7} turnMode="threeQuarter" flip roundShoulders />
          <BodyActor look={SCRIBE} x={170} y={1420} scale={0.62} t={t} seed={21} plan={elder} elder turn={0.5} turnMode="threeQuarter" roundShoulders acting={[[-1, 'neutral'], [5.2, 'humility']]} />
          <BodyActor look={CHRIST} holy x={850} y={1560} scale={0.7} t={t} seed={3} plan={christ.map((s) => (s.do === 'walk' ? s : s))} flip turn={-0.55} turnMode="threeQuarter" roundShoulders acting={[[-1, 'peaceful']]} />
          <BodyActor look={DEBTOR} x={240} y={1800} scale={0.74} t={t} seed={7} plan={pilgrim} turn={0.75} turnMode="threeQuarter" roundShoulders
            acting={[[-1, 'neutral'], [3.0, 'humility'], [9.6, 'joy']]} />
          <text x={30} y={60} fontFamily={MONO} fontWeight={800} fontSize={30} fill="#16110C">{`MotionLibraryTest  t=${t.toFixed(2)}s`}</text>
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};
