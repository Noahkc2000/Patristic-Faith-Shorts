/* EIGHT LANDSCAPES (Ultra T20, 2026-12-19): the nature kit used the way a video would use it.
   Each one is a spec (where, when, which way, what air and wind) plus a few built things placed in the land.
   Render:  npx remotion still LandscapeStills out.png --props='{"page":0}' --gl=angle     (add "labels":false for a clean plate)
   A video can copy a spec from here and change the hour, the wind or the heading. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {GalileeBoat} from '../world/BackgroundLife';
import {LandscapeShot, landscapeCtx, type LandscapeSpec, type LandscapeCtx} from './Landscape';
import type {LandThing} from './LandKit';
import {GrainField, ReedBed, type ScatterRule} from './PlantKit';
import {seaRide} from './WaterKit';
import {villageThings, terraceThings, threshingFloor, riseAhead, openSpot} from './Built';
import {DustDevil} from './WeatherKit';
import {describeSun} from './SunMoon';
import {describeWind} from './WindUse';
import {describeAir} from './Air';

export type LandscapeStill = {id: string; title: string; note: string; spec: LandscapeSpec; extra?: (c: LandscapeCtx) => LandThing[]};

const boat = (c: LandscapeCtx, X: number, Z: number, o: {flip?: boolean; sail?: 'set' | 'furled' | 'none'; seed?: number} = {}): LandThing => {
  const s = c.spot(X, Z), r = seaRide(c.sea, X, Z, c.t, {dir: -55, seed: o.seed ?? 1});
  return {Z, afloat: true, el: <GalileeBoat x={s.x} y={s.y} ppm={s.k} t={c.t} X={X} Z={Z} camH={c.region.camAbove} flip={o.flip} sail={o.sail ?? 'furled'} seed={o.seed ?? 1} haze={1 - Math.exp((-3.912 * Z) / c.air.V)} hazeColor={c.sky.horizonMid} motion={{heave: -r.lift, pitch: r.pitch}} />};
};
const OLIVE_HILL: ScatterRule[] = [
  {kind: 'olive', perHa: 26, group: 5, slope: [0, 20], zMin: 14}, {kind: 'cypressWild', perHa: 0.3, zMin: 90}, {kind: 'kermesOak', perHa: 5, group: 2, slope: [8, 36], zMin: 30},
  {kind: 'boulder', perHa: 6, group: 2, zMin: 8}, {kind: 'stone', perHa: 150, group: 4}, {kind: 'burnet', perHa: 160, group: 4}, {kind: 'tuft', perHa: 240, group: 4},
];

export const LANDSCAPE_STILLS: LandscapeStill[] = [
  {id: 'shore', title: 'The shore at Capernaum, a May morning', note: 'dark basalt cobbles, a light breeze, a boat riding at its stone anchor, the eastern plateau pale across the lake',
    spec: {land: 'galileeBasin', seed: 2, at: [0, -9], season: 'pentecost', month: 5, sunHour: 8, heading: 120, air: 'spring', wind: 'draught', water: {U: 2.2, fetchKm: 6, dir: -60}, clouds: [{kind: 'cumulus', cover: 0.1, seed: 5}]},
    extra: (c) => [boat(c, 9, 38, {seed: 3}), boat(c, -60, 420, {sail: 'set', flip: true, seed: 5}), {Z: 12.5, el: <ReedBed spots={[c.spot(-3.6, 13.6), c.spot(-2.9, 13), c.spot(-2.1, 13.9), c.spot(-4.4, 14.2)]} ctx={c.plants} kind="common" seed={4} />}]},
  {id: 'desert', title: 'The Judean wilderness, an August noon', note: 'bare chalk benches strewn with flint, heat shimmering on the ground, the rift and the far wall of Moab pale in the glare',
    spec: {land: 'judeanDesert', seed: 3, want: 'ledge', season: 'june', month: 8, sunHour: 13, heading: 95, air: 'clear', wind: 'desert', summer: true, mirage: true, dust: 0.2},
    extra: (c) => { const o = openSpot(c, {zMin: 150, zMax: 3000, maxSlope: 9}) ?? [40, 300]; const s = c.spot(o[0] + c.U * 0.4 * c.t, o[1]); return [{Z: o[1], el: <DustDevil x={s.x} y={s.y} k={s.k} t={c.t} height={30} air={c.air} dist={s.dist} seed={3} id="sdd" />}]; }},
  {id: 'hills', title: 'Hill country at Passover', note: 'terraced slopes with olives, barley turning in the valley, a village on the far ridge, fair-weather cloud',
    spec: {land: 'judeanHills', seed: 4, want: 'across', season: 'passover', month: 4, sunHour: 9, heading: 20, air: 'clear', wind: 'breeze', f: 2700, clouds: [{kind: 'cumulus', cover: 0.2, seed: 5}]},
    extra: (c) => { const r = riseAhead(c, {zMin: 160, zMax: 1500}); return [...terraceThings(c, {zMin: 60, zMax: 1400, every: 7}), ...villageThings(c, {X: r.X + 30, Z: r.Z * 0.9, n: 22, spreadX: 70, spreadZ: 40, seed: 3}),
      {Z: 34, el: <GrainField view={c.view} land={c.land} ctx={c.plants} x={[-34, 6]} z={[40, 90]} crop="barley" seed={2} id="hg" U={c.U} />}]; }},
  {id: 'river', title: 'The lower Jordan in March', note: 'the brown river high between tamarisk and poplar, grey badlands on both sides, the scarps of the valley beyond',
    spec: {land: 'jordanValley', seed: 2, at: [-800, 800], turn: 65, camH: 2, season: 'equinox', month: 3, sunHour: 15, heading: 5, air: 'spring', wind: 'draught', river: 1.3, clouds: [{kind: 'cirrus', cover: 0.2, seed: 3}]}},
  {id: 'storm', title: 'A winter storm on the lake, grey dawn', note: 'from a boat: a metre of sea running, white horses, rain driven flat, the shore gone',
    spec: {land: 'galileeBasin', seed: 2, at: [0, 2600], season: 'december', month: 1, sunHour: 7.6, heading: 60, air: 'rain', wind: 'storm', weather: 'storm', water: {U: 20, fetchKm: 12, dir: -70}, camH: 1.9, rain: 0.7, plants: false, clouds: [{kind: 'stormDeck', seed: 4}]},
    extra: (c) => [boat(c, 7, 34, {sail: 'none', flip: true, seed: 7})]},
  {id: 'night', title: 'An olive hillside under the Passover moon', note: 'the full moon high behind the camera, about twenty stars, no Milky Way; shapes are read by their edges',
    spec: {land: 'judeanHills', seed: 6, want: 'across', season: 'passover', month: 4, sunHour: 23.6, heading: 330, air: 'moonNight', wind: 'still', moonPhase: 0.5, plants: OLIVE_HILL},
    extra: (c) => terraceThings(c, {zMin: 50, zMax: 900, every: 6})},
  {id: 'dawn', title: 'The lake just before sunrise', note: 'the sun about to clear the eastern plateau, the water a mirror, mist lying on it',
    spec: {land: 'galileeBasin', seed: 2, at: [0, -9], season: 'passover', month: 4, sunHour: 5.9, heading: 92, air: 'spring', wind: 'still', mist: 0.55, clouds: [{kind: 'altocumulus', cover: 0.22, seed: 3}]},
    extra: (c) => [boat(c, -14, 70, {seed: 2, flip: true})]},
  {id: 'village', title: 'A village on its hill, a June evening', note: 'the west wind that winnowers wait for, dust low on the ground, terraces, the threshing floor on open ground below the houses',
    spec: {land: 'judeanHills', seed: 9, want: 'across', season: 'june', month: 6, sunHour: 17, heading: 40, air: 'summerHaze', wind: 'rushing', summer: true, dust: 0.3, f: 3300, clouds: [{kind: 'cirrus', cover: 0.2, seed: 8}]},
    extra: (c) => { const r = riseAhead(c, {zMin: 130, zMax: 1200}), f = openSpot(c, {zMin: 45, zMax: r.Z * 0.7, maxSlope: 6}); return [...terraceThings(c, {zMin: 50, zMax: 1200, every: 6}), ...villageThings(c, {X: r.X, Z: r.Z * 0.92, n: 34, spreadX: 70, spreadZ: 45, seed: 5}), ...(f ? [threshingFloor(c, f[0], f[1], 7)] : [])]; }},
];

export const LandscapeStills: React.FC<{page?: number; labels?: boolean}> = ({page = 0, labels = true}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps, s = LANDSCAPE_STILLS[Math.max(0, Math.min(LANDSCAPE_STILLS.length - 1, page))], c = landscapeCtx(s.spec, t);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <LandscapeShot spec={s.spec} t={t} extra={s.extra} id={`st${page}`} />
      {labels && <div style={{position: 'absolute', left: 40, right: 60, top: 1610, color: '#fff', fontFamily: 'Montserrat, sans-serif', textShadow: '0 2px 6px #000, 0 0 14px #000'}}>
        <div style={{fontSize: 42, fontWeight: 800}}>{s.title}</div>
        <div style={{fontSize: 25, marginTop: 8, lineHeight: 1.3}}>{s.note}</div>
        <div style={{fontSize: 21, marginTop: 8, lineHeight: 1.3, opacity: 0.92}}>{describeSun(c.sun)}</div>
        <div style={{fontSize: 21, marginTop: 3, lineHeight: 1.3, opacity: 0.92}}>{describeWind(c.wind)}</div>
        <div style={{fontSize: 21, marginTop: 3, lineHeight: 1.3, opacity: 0.92}}>{describeAir(c.air)}</div>
      </div>}
    </AbsoluteFill>
  );
};
