/* NATURE TEST SHEET (Ultra T20). One page per sky / piece so each can be judged at full size.
   Render:  npx remotion still NatureTest out.png --props='{"mode":"sky","page":0}' --gl=angle */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SkyDome2D, NightSky, CloudField, skyModel, type SkyView, type CloudKind, type SkyWeather} from './SkyKit';
import {sunAt, moonAt, describeSun, type SeasonName} from './SunMoon';
import {airFor, mixHex, hazeMix, type AirName} from './Air';
import {windFor, describeWind, type WindName} from './WindUse';
import {landFor, standSpot, type LandName} from './Land';
import {LandLayers2D, type LandView} from './LandKit';
import {LandscapeShot, landscapeCtx, type LandscapeSpec} from './Landscape';
import {describeAir} from './Air';
import {Tree2D, GroundBit, ReedBed, GrainField, plantCtx, landSpot, scatterSpots, scatterThings, REGION_PLANTS, TREE_SPECIES, type SpeciesName, type GroundKind, type ScatterRule, type Spot} from './PlantKit';

type SkyPage = {title: string; season: SeasonName; sunHour: number; heading: number; weather?: SkyWeather; air: AirName; wind: WindName; clouds?: {kind: CloudKind; cover?: number; seed?: number}[]; phase?: number; summer?: boolean; horizon?: number};
export const SKY_PAGES: SkyPage[] = [
  {title: 'Passover, the third hour, looking south-east', season: 'passover', sunHour: 9, heading: 150, air: 'clear', wind: 'breeze', clouds: [{kind: 'cumulus', cover: 0.24, seed: 5}]},
  {title: 'Sunrise over the eastern hills', season: 'passover', sunHour: 6.5, heading: 86, air: 'spring', wind: 'still', clouds: [{kind: 'altocumulus', cover: 0.3, seed: 3}]},
  {title: 'Just before sunrise, looking WEST (the pink band)', season: 'passover', sunHour: 5.55, heading: 264, air: 'clear', wind: 'still', clouds: [{kind: 'cirrus', cover: 0.2, seed: 2}]},
  {title: 'Dusk, looking west: afterglow and first stars', season: 'passover', sunHour: 18.95, heading: 278, air: 'clear', wind: 'draught', phase: 0.1, clouds: [{kind: 'cumulus', cover: 0.12, seed: 8}]},
  {title: 'Passover night, the full moon in the south-east', season: 'passover', sunHour: 21.2, heading: 128, air: 'moonNight', wind: 'still', phase: 0.5},
  {title: 'A dark night with no moon', season: 'june', sunHour: 23.5, heading: 180, air: 'clear', wind: 'still'},
  {title: 'Winter storm deck, late December', season: 'december', sunHour: 14, heading: 250, weather: 'storm', air: 'rain', wind: 'storm', clouds: [{kind: 'stormDeck', seed: 4}]},
  {title: 'A dust day from the desert, noon', season: 'pentecost', sunHour: 12.5, heading: 200, weather: 'dust', air: 'dust', wind: 'desert'},
  {title: 'Summer afternoon haze, high streaks', season: 'june', sunHour: 16, heading: 120, air: 'summerHaze', wind: 'rushing', summer: true, clouds: [{kind: 'cirrus', cover: 0.3, seed: 6}]},
  {title: 'Winter: broken cloud between rain bands', season: 'december', sunHour: 10, heading: 170, air: 'clearWinter', wind: 'breeze', clouds: [{kind: 'stratocumulus', cover: 0.6, seed: 7}, {kind: 'towers', cover: 0.16, seed: 11}]},
  {title: 'Golden hour, sun behind the camera', season: 'tabernacles', sunHour: 17.2, heading: 95, air: 'clear', wind: 'breeze', clouds: [{kind: 'cumulus', cover: 0.3, seed: 12}]},
  {title: 'Sunset straight ahead', season: 'tabernacles', sunHour: 17.75, heading: 262, air: 'spring', wind: 'draught', clouds: [{kind: 'stratocumulus', cover: 0.4, seed: 13}]},
];

const SkyPageView: React.FC<{p: SkyPage; t: number}> = ({p, t}) => {
  const view: SkyView = {f: 1883, horizon: p.horizon ?? 1320, heading: p.heading};
  const sun = sunAt({season: p.season, sunHour: p.sunHour}), moon = p.phase != null ? moonAt({season: p.season, sunHour: p.sunHour, phase: p.phase}) : null;
  const air = airFor(p.air), wind = windFor(p.wind, {dir: 0}), m = skyModel({view, sun, moon, weather: p.weather, summer: p.summer});
  const hz = m.horizonMid, land = (d: number, c: string) => hazeMix(mixHex('#10131C', c, 0.25 + 0.75 * m.day), d, air, {horizon: hz});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <SkyDome2D view={view} sun={sun} moon={moon} weather={p.weather} summer={p.summer} model={m} id="s" />
        <NightSky view={view} t={t} sun={sun} moon={moon} id="n" />
        {(p.clouds ?? []).map((c, i) => <CloudField key={i} view={view} kind={c.kind} cover={c.cover} seed={c.seed} t={t} sun={sun} colours={m} wind={wind} air={air} horizonColour={hz} id={`c${i}`} />)}
        {/* plain far land so the sky can be judged against a ground: three ranges through the same air */}
        {[[30000, 34, '#5E6650'], [9000, 70, '#667050'], [2500, 150, '#6E7A4E']].map(([d, h, c], i) => (
          <path key={i} d={`M -20 ${view.horizon - (h as number) * 0.5} ${Array.from({length: 28}).map((_, k) => `L ${k * 42} ${view.horizon - (h as number) * (0.45 + 0.55 * Math.abs(Math.sin(k * (0.37 + i * 0.21) + i * 2.1) * Math.cos(k * 0.11 + i)))}`).join(' ')} L 1100 ${view.horizon + 40} L -20 ${view.horizon + 40} Z`} fill={land(d as number, c as string)} />
        ))}
        <rect x={0} y={view.horizon + 30} width={1080} height={1920 - view.horizon} fill={land(300, '#8A8458')} />
        <rect x={0} y={view.horizon + 30} width={1080} height={1920 - view.horizon} fill="url(#gnd)" />
        <defs><linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={hz} stopOpacity="0.35" /><stop offset="0.5" stopColor={hz} stopOpacity="0" /></linearGradient></defs>
      </svg>
      <div style={{position: 'absolute', left: 40, right: 40, top: 1560, color: '#fff', fontFamily: 'Montserrat, sans-serif', textShadow: '0 2px 6px #000'}}>
        <div style={{fontSize: 40, fontWeight: 800}}>{p.title}</div>
        <div style={{fontSize: 25, marginTop: 10, lineHeight: 1.3}}>{describeSun(sun)}{moon ? ` · moon ${moon.height.toFixed(0)}° up, ${(moon.lit * 100).toFixed(0)} % lit` : ''}</div>
        <div style={{fontSize: 25, marginTop: 6, lineHeight: 1.3}}>{describeWind(wind)}</div>
        <div style={{fontSize: 25, marginTop: 6}}>camera looks toward compass {p.heading}° · disc: {m.disc.draw ? `${(m.disc.r * 2).toFixed(0)} px` : m.disc.why}</div>
      </div>
    </AbsoluteFill>
  );
};

type LandPage = {title: string; land: LandName; seed: number; at?: [number, number]; turn?: number; want?: 'ledge' | 'across' | 'floor' | 'top'; season: SeasonName; month: number; sunHour: number; heading: number; air: AirName; camH?: number; horizon?: number; f?: number; clouds?: {kind: CloudKind; cover?: number; seed?: number}[]; weather?: SkyWeather; summer?: boolean};
export const LAND_PAGES: LandPage[] = [
  {title: 'Judean hill country, spring', land: 'judeanHills', seed: 4, want: 'across', season: 'passover', month: 4, sunHour: 9, heading: 20, air: 'clear', clouds: [{kind: 'cumulus', cover: 0.18, seed: 5}]},
  {title: 'Judean desert, November, looking east across the rift', land: 'judeanDesert', seed: 3, want: 'ledge', season: 'tabernacles', month: 11, sunHour: 14.5, heading: 95, air: 'clear'},
  {title: 'Sea of Galilee from the west shore, April morning', land: 'galileeBasin', seed: 2, at: [0, -9], season: 'passover', month: 4, sunHour: 9, heading: 110, air: 'spring'},
  {title: 'Mount Tabor across the plain, March', land: 'tabor', seed: 5, season: 'equinox', month: 3, sunHour: 9, heading: 30, air: 'clear', f: 2600, clouds: [{kind: 'cumulus', cover: 0.2, seed: 9}]},
  {title: 'The lower Jordan from the badlands, March', land: 'jordanValley', seed: 2, at: [-800, 800], turn: 65, season: 'equinox', month: 3, sunHour: 15, heading: 5, air: 'spring', camH: 2},
  {title: 'South Sinai, winter morning', land: 'sinai', seed: 6, want: 'floor', season: 'december', month: 12, sunHour: 9, heading: 60, air: 'clearWinter'},
  {title: 'Coastal plain, late afternoon', land: 'coastal', seed: 3, want: 'top', season: 'tabernacles', month: 10, sunHour: 16.3, heading: 290, air: 'clear', clouds: [{kind: 'stratocumulus', cover: 0.3, seed: 4}]},
  {title: 'Judean hills, dry season, low sun from the side', land: 'judeanHills', seed: 9, want: 'across', season: 'tabernacles', month: 9, sunHour: 16.6, heading: 170, air: 'clear'},
];

const LandPageView: React.FC<{p: LandPage; t: number}> = ({p, t}) => {
  const land = React.useMemo(() => landFor(p.land, {seed: p.seed, turn: p.turn, at: p.at ?? (p.want ? standSpot(p.land, p.seed, {want: p.want}) : [0, 0])}), [p]);
  const view: LandView = {f: p.f ?? 1883, horizon: p.horizon ?? 900, heading: p.heading, camH: p.camH ?? 1.7};
  const sun = sunAt({season: p.season, sunHour: p.sunHour}), air = airFor(p.air), wind = windFor('breeze'), m = skyModel({view, sun, weather: p.weather, summer: p.summer});
  const spots = React.useMemo(() => scatterSpots({view, land, rules: REGION_PLANTS[p.land], seed: p.seed}), [land]);
  const things = scatterThings(spots, plantCtx({view, sun, light: m, air, horizonColour: m.horizonMid, month: p.month, t, wind}), land);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <SkyDome2D view={view} sun={sun} weather={p.weather} summer={p.summer} model={m} id="s" />
        {(p.clouds ?? []).map((c, i) => <CloudField key={i} view={view} kind={c.kind} cover={c.cover} seed={c.seed} t={t} sun={sun} colours={m} wind={wind} air={air} horizonColour={m.horizonMid} id={`c${i}`} />)}
        <LandLayers2D view={view} land={land} sun={sun} air={air} light={m} horizonColour={m.horizonMid} month={p.month} ink things={things} />
      </svg>
      <div style={{position: 'absolute', left: 40, right: 40, top: 1660, color: '#fff', fontFamily: 'Montserrat, sans-serif', textShadow: '0 2px 6px #000'}}>
        <div style={{fontSize: 40, fontWeight: 800}}>{p.title}</div>
        <div style={{fontSize: 25, marginTop: 8, lineHeight: 1.3}}>{land.look}</div>
        <div style={{fontSize: 23, marginTop: 6, lineHeight: 1.3}}>{describeSun(sun)}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Every species at one scale (the grey bar is a 1.75 m person). Pages: 0 April, 1 February (almond in blossom, fig bare), 2 far and small, 3 ground plants. */
const PlantSheet: React.FC<{page: number; t: number}> = ({page, t}) => {
  const month = page === 1 ? 2 : page === 3 ? 3 : 4, view = {f: 1883, horizon: 900, heading: 20}, sun = sunAt({season: 'passover', sunHour: 9.5}), m = skyModel({view, sun}), air = airFor('clear'), wind = windFor('breeze');
  const ctx = plantCtx({view, sun, light: m, air, horizonColour: m.horizonMid, month, t, wind}), names = Object.keys(TREE_SPECIES) as SpeciesName[];
  const label = (x: number, y: number, a: string, b: string) => <g><text x={x} y={y} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={24} fill="#fff" stroke="#000" strokeWidth={4} paintOrder="stroke">{a}</text><text x={x} y={y + 24} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontSize={17} fill="#fff" stroke="#000" strokeWidth={3} paintOrder="stroke">{b}</text></g>;
  const man = (x: number, y: number, k: number) => <g><rect x={x - 0.22 * k} y={y - 1.5 * k} width={0.44 * k} height={1.5 * k} rx={0.1 * k} fill="#3A3A3A" opacity={0.75} /><circle cx={x} cy={y - 1.62 * k} r={0.13 * k} fill="#3A3A3A" opacity={0.75} /></g>;
  let body: React.ReactNode;
  if (page <= 1) {
    const k = 21, cols = 3;
    body = names.map((n, i) => { const c = i % cols, r = Math.floor(i / cols), x = 190 + c * 350, y = 360 + r * 345, sp = TREE_SPECIES[n];
      return <g key={n}><rect x={x - 170} y={y} width={340} height={6} fill="#8E8A6E" /><Tree2D species={n} at={{x, y, k: k * (sp.h[1] > 12 ? 0.75 : 1), dist: 20, fore: 0.25}} ctx={ctx} seed={3 + i} age={0.8} />{man(x + 130, y, k * (sp.h[1] > 12 ? 0.75 : 1))}{label(x, y + 34, sp.name, `${sp.h[0]}-${sp.h[1]} m`)}</g>; });
  } else if (page === 2) {
    // the same trees at three distances: 60 m, 250 m, 1.2 km (detail falls away, the air comes in)
    body = [60, 250, 1200].map((d, r) => names.slice(0, 10).map((n, i) => { const k = 1883 / d, x = 70 + i * 104, y = 500 + r * 420; return <g key={n + r}><rect x={0} y={y} width={1080} height={4} fill="#8E8A6E" /><Tree2D species={n} at={{x, y, k, dist: d, fore: 0.05}} ctx={ctx} seed={3 + i} age={0.8} />{i === 0 && label(160, y + 40, `${d} m away`, '')}</g>; }));
  } else {
    const kinds: GroundKind[] = ['stone', 'boulder', 'burnet', 'tuft', 'anemone', 'poppy', 'lupin', 'mustard', 'thistle', 'pebbles'], k = 150;
    const spots: Spot[] = Array.from({length: 9}, (_, i) => ({x: 120 + i * 100, y: 1500, k: 90, dist: 12, fore: 0.2}));
    body = <>{kinds.map((n, i) => { const c = i % 5, r = Math.floor(i / 5), x = 130 + c * 205, y = 420 + r * 330; return <g key={n}><rect x={x - 95} y={y} width={190} height={5} fill="#8E8A6E" />{[0, 1, 2].map((q) => <GroundBit key={q} kind={n} at={{x: x - 55 + q * 55, y, k: n === 'mustard' || n === 'thistle' || n === 'boulder' ? 90 : k, dist: 6, fore: 0.3}} ctx={ctx} seed={5 + i * 7 + q} />)}{label(x, y + 34, n, '')}</g>; })}
      <rect x={0} y={1500} width={1080} height={5} fill="#8E8A6E" /><ReedBed spots={spots.slice(0, 3)} ctx={ctx} kind="common" seed={2} /><ReedBed spots={spots.slice(3, 6)} ctx={{...ctx, month: 11}} kind="giant" seed={3} /><ReedBed spots={spots.slice(6)} ctx={ctx} kind="papyrus" seed={4} />
      {label(220, 1540, 'common reed', '1.8-3.2 m')}{label(520, 1540, 'giant reed (November plumes)', '3.5-5.5 m')}{label(820, 1540, 'papyrus (Hula marsh only)', '3.5-4.5 m')}{man(1010, 1500, 90)}</>;
  }
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920"><SkyDome2D view={{...view, horizon: 1920}} sun={sun} model={skyModel({view: {...view, horizon: 1920}, sun})} id="s" /><rect x={0} y={0} width={1080} height={1920} fill="#D9D2B8" opacity={0.55} />{body}
        <text x={40} y={90} fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={40} fill="#fff" stroke="#000" strokeWidth={5} paintOrder="stroke">{['Trees and shrubs in April (true sizes)', 'The same in February', 'Near, middle and far', 'Ground plants, stones and reeds (March)'][page] ?? ''}</text></svg>
    </AbsoluteFill>
  );
};

type ShotPage = {title: string; note?: string; spec: LandscapeSpec};
const LAKE: Pick<LandscapeSpec, 'land' | 'seed' | 'at' | 'season' | 'month' | 'heading'> = {land: 'galileeBasin', seed: 2, at: [0, -9], season: 'passover', month: 4, heading: 110};
/** The lake under six winds and lights, and a river: the same water code every time. */
export const WATER_PAGES: ShotPage[] = [
  {title: 'Dawn calm: a mirror, with mist', spec: {...LAKE, sunHour: 6.3, heading: 95, air: 'spring', wind: 'still', mist: 0.6, plants: false, clouds: [{kind: 'altocumulus', cover: 0.25, seed: 3}]}},
  {title: 'Morning breeze, 4 m/s: small waves, no white', spec: {...LAKE, sunHour: 9, air: 'spring', wind: 'breeze', clouds: [{kind: 'cumulus', cover: 0.16, seed: 5}]}},
  {title: 'The afternoon west wind, 9 m/s: white horses', spec: {...LAKE, sunHour: 15, heading: 80, air: 'summerHaze', wind: 'rushing', water: {U: 9, fetchKm: 8, dir: 80}, summer: true}},
  {title: 'A storm on the lake, from a boat (18 m/s)', spec: {...LAKE, at: [0, 2600], sunHour: 17.4, heading: 60, air: 'rain', wind: 'storm', weather: 'storm', water: {U: 18, fetchKm: 12, dir: -70}, camH: 1.9, rain: 0.7, plants: false, clouds: [{kind: 'stormDeck', seed: 4}]}},
  {title: 'Full moon on the water, a light wind', spec: {...LAKE, sunHour: 21.2, heading: 128, air: 'moonNight', wind: 'draught', moonPhase: 0.5, plants: false}},
  {title: 'Low sun ahead: the glitter path', spec: {...LAKE, sunHour: 17.2, heading: 265, air: 'clear', wind: 'breeze', plants: false, clouds: [{kind: 'cirrus', cover: 0.2, seed: 6}]}},
  {title: 'The Jordan: a brown current between thickets', spec: {land: 'jordanValley', seed: 2, at: [-800, 800], turn: 65, camH: 2, season: 'equinox', month: 3, sunHour: 15, heading: 5, air: 'spring', wind: 'breeze', river: 1.2}},
  {title: 'Rain on the lake', spec: {...LAKE, season: 'december', month: 12, sunHour: 11, air: 'rain', wind: 'squall', weather: 'overcast', rain: 0.6, shafts: 0.5, water: {fetchKm: 10, dir: -40}, clouds: [{kind: 'stormDeck', seed: 9}]}},
];
export const WEATHER_PAGES: ShotPage[] = [
  {title: 'A desert-wind day: dust low over the ground', spec: {land: 'judeanDesert', seed: 3, want: 'ledge', season: 'pentecost', month: 5, sunHour: 13, heading: 95, air: 'dust', wind: 'desert', weather: 'dust', dust: 0.8, devil: [-14, 160]}},
  {title: 'Hot afternoon on the Sinai floor: mirage and a dust devil', spec: {land: 'sinai', seed: 2, want: 'floor', season: 'june', month: 6, sunHour: 13.5, heading: 60, air: 'summerHaze', wind: 'breeze', summer: true, mirage: true, devil: [20, 220]}},
  {title: 'Winter rain in the hill country', spec: {land: 'judeanHills', seed: 4, want: 'across', season: 'december', month: 12, sunHour: 13, heading: 20, air: 'rain', wind: 'squall', windDir: 180, weather: 'overcast', rain: 0.75, shafts: 0.8, clouds: [{kind: 'stormDeck', seed: 4}]}},
  {title: 'Between showers: far curtains of rain', spec: {land: 'coastal', seed: 2, want: 'top', season: 'december', month: 1, sunHour: 10, heading: 250, air: 'clearWinter', wind: 'breeze', shafts: 1, clouds: [{kind: 'towers', cover: 0.4, seed: 7}, {kind: 'stratocumulus', cover: 0.45, seed: 2}]}},
];
const ShotPageView: React.FC<{p: ShotPage; t: number}> = ({p, t}) => { const c = landscapeCtx(p.spec, t); return (
  <AbsoluteFill style={{background: '#000'}}>
    <LandscapeShot spec={p.spec} t={t} />
    <div style={{position: 'absolute', left: 40, right: 40, top: 1640, color: '#fff', fontFamily: 'Montserrat, sans-serif', textShadow: '0 2px 6px #000'}}>
      <div style={{fontSize: 40, fontWeight: 800}}>{p.title}</div>
      <div style={{fontSize: 23, marginTop: 8, lineHeight: 1.3}}>{describeWind(c.wind)}</div>
      <div style={{fontSize: 23, marginTop: 4, lineHeight: 1.3}}>{c.region.has ? `waves ${c.sea.Hs.toFixed(2)} m high, ${c.sea.L.toFixed(1)} m apart, one every ${c.sea.T.toFixed(1)} s; white ${(c.sea.whiteDraw * 100).toFixed(1)} %` : describeAir(c.air)}</div>
      <div style={{fontSize: 23, marginTop: 4, lineHeight: 1.3}}>{describeSun(c.sun)}</div>
    </div>
  </AbsoluteFill>); };

export const NatureTest: React.FC<{mode?: 'sky' | 'land' | 'plants' | 'water' | 'weather'; page?: number}> = ({mode = 'sky', page = 0}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  if (mode === 'water') return <ShotPageView p={WATER_PAGES[Math.max(0, Math.min(WATER_PAGES.length - 1, page))]} t={t} />;
  if (mode === 'weather') return <ShotPageView p={WEATHER_PAGES[Math.max(0, Math.min(WEATHER_PAGES.length - 1, page))]} t={t} />;
  if (mode === 'plants') return <PlantSheet page={page} t={t} />;
  if (mode === 'land') return <LandPageView p={LAND_PAGES[Math.max(0, Math.min(LAND_PAGES.length - 1, page))]} t={t} />;
  return <SkyPageView p={SKY_PAGES[Math.max(0, Math.min(SKY_PAGES.length - 1, page))]} t={t} />;
};
