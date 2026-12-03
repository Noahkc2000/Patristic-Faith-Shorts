import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CharacterStyleContext, Look, Person} from '../characters/Person';

/* Cast for "The Day Crusaders Sacked Constantinople" (sack1204). Every man has his own face; no halos. Modern figures are
   drawn respectfully and recognised by dress, never caricatured. */
const MAIL = '#8A8E94';
export const KNIGHT = (k: number): Look => ({
  skin: ['#E2B48C', '#D2A07A', '#EBC197', '#C99A70'][k % 4], skinShade: '#B5825C', robe: '#ECE6D8', robeShade: '#CFC6B2',
  sleeves: 'normal', sleeveColor: MAIL, hair: ['#5A3A22', '#2A1E16', '#8A6A3A', '#3A2A1C'][k % 4], hairStyle: 'short',
  beard: (['short', 'none', 'trimmed', 'medium'] as const)[k % 4], beardColor: ['#5A3A22', '#2A1E16', '#8A6A3A', '#3A2A1C'][k % 4],
  head: 'headcloth', headColor: MAIL, headShade: '#6E737A', helm: 'nasal', chestCross: '#B8231A', belt: '#4A3424',
  face: [{eyeShape: 'deep', nose: 'long', stache: 'full'}, {eyeShape: 'round', nose: 'button', eyeGap: 44}, {eyeShape: 'almond', nose: 'hook', stache: 'thin'}, {eyeShape: 'round', nose: 'long', stache: 'droop', lines: true}][k % 4] as Look['face'],
});
export const DANDOLO: Look = {skin: '#E6BC95', skinShade: '#C49670', robe: '#9E2B22', robeShade: '#7A1F1F', sleeves: 'wide', sleeveColor: '#9E2B22',
  himation: '#C9A227', hair: '#EDEAE4', hairStyle: 'short', beard: 'long', beardColor: '#F2EFE8', head: 'dogeCap', headColor: '#B8862E',
  face: {eyeShape: 'deep', nose: 'hook', stache: 'droop', lines: true, hollow: true, blind: true}};
export const INNOCENT: Look = {skin: '#E8C29C', skinShade: '#CC9C6E', robe: '#F2EEE4', robeShade: '#D6CFBE', sleeves: 'wide', sleeveColor: '#F2EEE4',
  hair: '#5A4A3A', hairStyle: 'short', beard: 'none', head: 'papalCap', belt: '#C9A227', chest: 'pectoral',
  face: {eyeShape: 'almond', nose: 'long', eyeGap: 46, brow: 1.1}};
export const JPII: Look = {skin: '#EBC8A8', skinShade: '#CFA884', robe: '#F4F2EC', robeShade: '#D8D4C8', sleeves: 'normal', sleeveColor: '#F4F2EC',
  hair: '#BDB6AA', hairStyle: 'short', beard: 'none', head: 'zucchetto', chest: 'pectoral', belt: '#F4F2EC',
  face: {eyeShape: 'deep', nose: 'button', lines: true, eyeGap: 46, brow: 0.9}};
export const BARTHOLOMEW: Look = {skin: '#E2B48C', skinShade: '#C49670', robe: '#16141A', robeShade: '#0A090C', sleeves: 'wide', sleeveColor: '#16141A',
  hair: '#E8E4DC', hairStyle: 'short', beard: 'long', beardColor: '#F2EFE8', head: 'klobuk', headColor: '#16141A', chest: 'panagia',
  face: {eyeShape: 'round', nose: 'long', stache: 'thin', lines: true, eyeGap: 44}};
export const ATHENS_BISHOP = (k: number): Look => ({...BARTHOLOMEW, beardColor: ['#9A9288', '#4A3A2C', '#D8D2C6'][k % 3], hair: ['#9A9288', '#4A3A2C', '#D8D2C6'][k % 3],
  beard: (['medium', 'long', 'pointed'] as const)[k % 3], face: [{eyeShape: 'deep', nose: 'hook', stache: 'droop'}, {eyeShape: 'almond', nose: 'button', stache: 'thin'}, {eyeShape: 'round', nose: 'dot', stache: 'full', lines: true}][k % 3] as Look['face']});

export const SackCastSheet: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const row1: [Look, string][] = [[KNIGHT(0), 'idle'], [KNIGHT(1), 'praying'], [DANDOLO, 'explain'], [INNOCENT, 'writing']];
  const row2: [Look, string][] = [[JPII, 'explain'], [BARTHOLOMEW, 'iconBlessing'], [ATHENS_BISHOP(0), 'idle'], [ATHENS_BISHOP(1), 'idle']];
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#D9CDB4'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {row1.map(([lk, p], i) => <Person key={i} look={lk} x={140 + i * 268} y={880} scale={0.78} t={t} seed={300 + i} pose={p as never} expression="neutral" />)}
          {row2.map(([lk, p], i) => <Person key={i} look={lk} x={140 + i * 268} y={1800} scale={0.78} t={t} seed={310 + i} pose={p as never} expression="serene" />)}
        </svg>
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
