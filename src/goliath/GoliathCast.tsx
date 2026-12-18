/* David and Goliath — the cast (casting cards: docs/goliath/casting.md; object-truth + CASTING_PROTOCOL).
   1 Samuel 17, c. 1000 BC (Iron Age IIA), Valley of Elah. Every look is built on the shared rig with the opt-in pieces added
   2026-12-17: `armor: 'scale'` (bronze scale coat), `helm: 'bronze'` (a cap that sits HIGH — the forehead stays bare),
   `greaves` (bronze shin guards). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharacterStyleContext, Look} from '../characters/Person';
import {CharacterRig} from '../engine/CharacterRig';

const R = (l: Look): Look => ({...l, hairReal: true, roundShoulders: true} as Look);

/** GOLIATH of Gath (17:4–7): a Philistine champion. Bronze helmet, a coat of bronze scales (5,000 shekels), bronze greaves, a
 *  bronze javelin across his back, a spear with a weaver's-beam shaft and a 600-shekel iron head. Philistines in the Egyptian
 *  reliefs (Medinet Habu) are clean-shaven — so is he: a heavy, broad, scowling face, close-cropped dark hair under the helmet.
 *  He is drawn about 1.3× everyone else (the texts disagree on his height: 4 or 6 cubits + a span; we never say a number). */
export const GOLIATH: Look = R({
  skin: '#C99468', skinShade: '#A4744C', robe: '#8E2A22', robeShade: '#6A1C16', sleeves: 'bare', sleeveColor: '#8E2A22', short: true,
  armor: 'scale', helm: 'bronze', greaves: '#B8833A', belt: '#4A2E1A', feet: '#4A2E1A',
  hair: '#2A1C14', hairStyle: 'short', beard: 'none', build: 1.32,
  face: {eyeGap: 48, eyeScale: 0.86, eyeShape: 'deep', brow: 1.32, nose: 'hook', lines: true, blush: 0, smile: 0, long: 1.08, lids: 0.18, hollowSoft: true},
} as Look);

/** DAVID (17:12–15, 34–40, 42): the youngest son of Jesse, a shepherd, "a youth, ruddy and handsome in appearance". Beardless,
 *  reddish-brown hair, a plain undyed wool tunic to the knee, a leather belt, sandals, the shepherd's bag at his hip. */
export const DAVID: Look = R({
  skin: '#DDA47A', skinShade: '#BE865C', robe: '#C9B08A', robeShade: '#A8906A', sleeves: 'bare', sleeveColor: '#C9B08A', short: true,
  belt: '#6A4428', feet: '#6A4428', hair: '#8A3E1C', hairStyle: 'short', beard: 'none', build: 0.92,
  face: {eyeGap: 45, eyeScale: 1.06, eyeShape: 'round', brow: 0.98, nose: 'button', blush: 0.35, smile: 0.15},
} as Look);
/** David in King Saul's armour (17:38): Saul's bronze helmet and coat of mail — made for a much bigger man */
export const DAVID_ARMED: Look = {...DAVID, helm: 'bronze', armor: 'mail'} as Look;

/** SAUL, king of Israel (9:2 "taller than any of the people"; 17:38 his helmet of bronze and coat of mail): about 55, a dark
 *  greying beard, a simple gold circlet (no crown jewels — an early Iron Age king of a tribal kingdom), a purple-red cloak. */
export const SAUL: Look = R({
  skin: '#C9966C', skinShade: '#A8784E', robe: '#5E2E4A', robeShade: '#44203A', sleeves: 'normal', sleeveColor: '#5E2E4A', armor: 'mail',
  belt: '#4A3220', feet: '#3A2A1C', hair: '#3A2E26', hairStyle: 'short', beard: 'medium', beardColor: '#4E443C', head: 'band', headColor: '#C9A227', headBand: '#C9A227',
  build: 1.1, face: {eyeGap: 46, eyeShape: 'deep', brow: 1.12, nose: 'long', lines: true, blush: 0, smile: 0, long: 1.05, hollowSoft: true, clean: true},
} as Look);

/** Israelite soldiers (Iron Age militia: tunics, a few leather caps, spears and round shields) — varied faces */
const soldier = (skin: string, shade: string, robe: string, hair: string, beard: Look['beard'], face: Look['face']): Look => R({
  skin, skinShade: shade, robe, robeShade: robe, sleeves: 'bare', sleeveColor: robe, short: true, belt: '#4A3220', feet: '#4A3220',
  hair, hairStyle: 'short', beard, beardColor: hair, face: {...face, clean: true},
} as Look);
export const SOLDIERS: Look[] = [
  soldier('#C9946A', '#A87650', '#7A6A52', '#2E241C', 'short', {eyeGap: 46, eyeShape: 'almond', nose: 'long', brow: 1.05, blush: 0, smile: 0}),
  soldier('#B9845C', '#98683E', '#5E6A58', '#1E1812', 'medium', {eyeGap: 44, eyeShape: 'deep', nose: 'hook', brow: 1.1, blush: 0, smile: 0, lines: true}),
  soldier('#D4A076', '#B28056', '#8A5A3E', '#4A3424', 'trimmed', {eyeGap: 47, eyeShape: 'round', nose: 'button', brow: 1.0, blush: 0.1, smile: 0}),
  soldier('#C08A60', '#9E6E44', '#6A5A7A', '#2A2018', 'short', {eyeGap: 45, eyeShape: 'almond', nose: 'dot', brow: 1.04, blush: 0, smile: 0}),
];
/** Goliath's shield-bearer (17:7, 41: "his shield-bearer went before him") — a Philistine, clean-shaven, a leather cap */
export const BEARER: Look = R({
  skin: '#C48E62', skinShade: '#A27048', robe: '#7A3A2A', robeShade: '#5A2A1E', sleeves: 'bare', sleeveColor: '#7A3A2A', short: true,
  belt: '#4A2E1A', feet: '#4A2E1A', hair: '#2A1C14', hairStyle: 'short', beard: 'none', build: 1.0,
  face: {eyeGap: 46, eyeShape: 'almond', nose: 'long', brow: 1.08, blush: 0, smile: 0},
} as Look);

export const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const, hands: 'defined' as const};

/** QA sheet: the cast side by side at true relative size (composition GoliathCastSheet) */
export const GoliathCastSheet: React.FC = () => (
  <CharacterStyleContext.Provider value={STYLE}>
    <AbsoluteFill style={{background: 'linear-gradient(#BFD4E4, #E8DCC0)'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <rect x={0} y={1500} width={1080} height={420} fill="#B8A27A" />
        <CharacterRig look={GOLIATH} x={300} y={1500} scale={0.62} t={1} seed={1} aim={[0, 0]} acting={[[-1, 'contempt', 0.6]]} />
        <CharacterRig look={DAVID} x={640} y={1500} scale={0.44} t={1} seed={2} aim={[0, 0]} acting={[[-1, 'conviction', 0.5]]} />
        <CharacterRig look={SAUL} x={860} y={1500} scale={0.5} t={1} seed={3} aim={[0, 0]} acting={[[-1, 'neutral', 0.5]]} />
        <CharacterRig look={GOLIATH} x={300} y={980} scale={0.36} t={1} seed={4} aim={[0, 0]} acting={[[-1, 'contempt', 0.6]]} />
        <CharacterRig look={DAVID_ARMED} x={640} y={980} scale={0.36} t={1} seed={5} aim={[0, 0]} acting={[[-1, 'confusion', 0.5]]} />
        {SOLDIERS.map((l, i) => <CharacterRig key={i} look={l} x={140 + i * 260} y={560} scale={0.3} t={1} seed={10 + i} aim={[0, 0]} acting={[[-1, 'fear', 0.5]]} />)}
        <CharacterRig look={BEARER} x={900} y={980} scale={0.36} t={1} seed={9} aim={[0, 0]} acting={[[-1, 'neutral', 0.5]]} />
      </svg>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
