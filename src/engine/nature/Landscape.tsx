/* ONE LANDSCAPE SHOT (Ultra T20, 2026-12-19).

   <LandscapeShot spec t /> puts the pieces of this folder together in the right order, all fed by ONE sun, ONE air and
   ONE wind, so nothing in the picture can disagree with anything else:

     sky dome → stars and moon → clouds → far rain → the land in slices (with plants, stones, water and anything else
     placed among the slices at its true distance) → dust, mist, mirage → falling rain.

   You say WHERE (a region and a spot), WHEN (season, month, sun hour), WHICH WAY the camera looks (compass heading),
   the AIR and the WIND. The sun's place, the light's colour, the haze, the wave size, the lean of the rain and the
   sway of the trees all follow from that.

   `extra` lets a video stand people, boats or houses in the land: it is handed `spot(X, Z)` (where that point of the
   ground is in the picture and how many pixels a metre is there) and returns things with their distance.
   Pure function of the frame. Opt-in. */
import React from 'react';
import type {Wind, WindSpec} from '../secondary/WindField';
import {SkyDome2D, NightSky, CloudField, skyModel, type CloudKind, type SkyWeather, type SkyModel} from './SkyKit';
import {sunAt, moonAt, type SeasonName, type Sun, type Moon} from './SunMoon';
import {airFor, type Air, type AirName} from './Air';
import {windFor, windMs, lakeSea, type WindName, type LakeSea} from './WindUse';
import {landFor, standSpot, isWater, type Land, type LandName} from './Land';
import {LandLayers2D, type LandView, type LandThing} from './LandKit';
import {plantCtx, landSpot, scatterSpots, scatterThings, REGION_PLANTS, type ScatterRule, type PlantCtx, type Spot} from './PlantKit';
import {RoughWater2D, RiverWater, waterRegion, type WaveDir, type WaterRegion} from './WaterKit';
import {RainFall, RainShafts, RainRings, DustBand, DustDevil, Mirage, LakeMist, wetGround} from './WeatherKit';

export type LandscapeSpec = {
  land: LandName; seed?: number; at?: [number, number]; turn?: number; want?: 'ledge' | 'across' | 'floor' | 'top';
  season: SeasonName; month: number; sunHour: number; /** compass direction the camera looks, 0 north, 90 east */ heading: number;
  air: AirName; wind: WindName | WindSpec; /** 0 = blowing to the right of the picture, 180 = to the left */ windDir?: number;
  f?: number; horizon?: number; camH?: number;
  weather?: SkyWeather; summer?: boolean; /** 0 new … 0.5 full: draws the moon and lights a night by it */ moonPhase?: number;
  clouds?: {kind: CloudKind; cover?: number; seed?: number}[];
  /** false = bare land; a list = your own planting instead of the region's */ plants?: ScatterRule[] | false; keep?: {x: [number, number]; z: [number, number]}[]; maxPlants?: number;
  /** the lake or sea: open water upwind (km), which way the waves travel, or false for the land's own flat colour */ water?: {fetchKm?: number; dir?: WaveDir; U?: number} | false;
  /** the river's current, m/s (lands with a river) */ river?: number;
  /** 0..1 */ rain?: number; /** 0..1, far curtains of rain */ shafts?: number; /** 0..1 lake mist */ mist?: number; /** 0..1 blown dust */ dust?: number; mirage?: boolean; /** a dust devil at this ground spot [X, Z] m */ devil?: [number, number];
};
export type LandscapeCtx = {view: LandView; land: Land; sun: Sun; moon: Moon | null; air: Air; wind: Wind; U: number; sky: SkyModel; plants: PlantCtx; sea: LakeSea; region: WaterRegion; t: number; spot: (X: number, Z: number) => Spot};

/** Everything a shot needs, worked out from the spec (no drawing). Use it to place your own people and things. */
export function landscapeCtx(spec: LandscapeSpec, t: number, cache?: {land?: Land; region?: WaterRegion}): LandscapeCtx {
  const seed = spec.seed ?? 1, base = cache?.land ?? landFor(spec.land, {seed, turn: spec.turn, at: spec.at ?? (spec.want ? standSpot(spec.land, seed, {want: spec.want}) : [0, 0])});
  const wet = spec.rain ? Math.min(1, spec.rain * 1.6) : 0, land: Land = wet ? {...base, cover: (c) => wetGround(base.cover(c), wet)} : base;
  // a camera over the water stands that high above the WATER (a boat), not above the lake bed
  const afloat = isWater(base, 0, 0), camH = (spec.camH ?? 1.7) + (afloat ? (base.water ?? 0) - base.H(0, 0) : 0);
  const view: LandView = {f: spec.f ?? 1883, horizon: spec.horizon ?? 900, heading: spec.heading, camH};
  const sun = sunAt({season: spec.season, month: spec.month, sunHour: spec.sunHour}), moon = spec.moonPhase != null ? moonAt({season: spec.season, month: spec.month, sunHour: spec.sunHour, phase: spec.moonPhase}) : null;
  const air = airFor(spec.air), wind = windFor(spec.wind, {dir: spec.windDir ?? 0}), U = spec.water && spec.water.U != null ? spec.water.U : windMs(wind);
  const sky = skyModel({view, sun, moon, weather: spec.weather, summer: spec.summer}), key = sun.height > 0 || !moon || moon.height < 2 ? sun : moon;
  const plants = plantCtx({view, sun: key, light: sky, air, horizonColour: sky.horizonMid, month: spec.month, t, wind});
  const region = cache?.region ?? waterRegion(view, land), sea = lakeSea({U, fetchKm: (spec.water || {}).fetchKm ?? 10});
  return {view, land, sun, moon, air, wind, U, sky, plants, sea, region, t, spot: (X, Z) => landSpot(view, land, X, Z)};
}

export const LandscapeShot: React.FC<{spec: LandscapeSpec; t: number; id?: string; /** your own things in the land (people, boats, houses), each with its distance */ extra?: (c: LandscapeCtx) => LandThing[];
  /** drawn over everything but the falling rain, in picture pixels */ children?: React.ReactNode}> = ({spec, t, id = 'ls', extra, children}) => {
  const seed = spec.seed ?? 1;
  // the parts that do not change with time are worked out once
  const fixed = React.useMemo(() => { const c = landscapeCtx(spec, 0); const rules = spec.plants === false ? [] : spec.plants ?? REGION_PLANTS[spec.land];
    return {land: c.land, region: c.region, spots: rules.length ? scatterSpots({view: c.view, land: c.land, rules, seed, keep: spec.keep, max: spec.maxPlants}) : []}; }, [spec]);
  const c = landscapeCtx(spec, t, fixed), {view, land, sun, moon, air, wind, U, sky: m} = c, hz = m.horizonMid, key = sun.height > 0 || !moon || moon.height < 2 ? sun : moon;
  const windX = Math.cos(((spec.windDir ?? 0) * Math.PI) / 180) >= 0 ? 1 : -1, W = view.W ?? 1080, H = view.H ?? 1920;
  // the water is one sheet drawn at its nearest edge, so anything afloat is drawn straight after it (farthest first)
  const zW = c.region.has ? c.region.zMin : 0, things: LandThing[] = [...scatterThings(fixed.spots, c.plants, land), ...(extra ? extra(c) : []).map((th) => (th.afloat && zW ? {...th, Z: zW * 1.0005 + Math.min(th.Z, 1e5) * 1e-9} : th))];
  if (spec.water !== false && c.region.has && !land.wet) things.push({Z: c.region.zMin * 1.001, el: <RoughWater2D view={view} region={c.region} t={t} U={U} fetchKm={(spec.water || {}).fetchKm} dir={(spec.water || {}).dir ?? -55} sun={sun} moon={moon} colours={m} air={air} horizonColour={hz} tint={land.waterTint} seed={seed} id={`${id}w`} sea={c.sea} />});
  if (land.wet) things.push({Z: 6, el: <RiverWater view={view} land={land} t={t} current={spec.river ?? 1} air={air} colours={m} horizonColour={hz} seed={seed} />});
  if (spec.rain && c.region.has && U < 8) things.push({Z: c.region.zMin, el: <RainRings view={view} t={t} rate={spec.rain} yTop={view.horizon + 6} yBottom={H} camAbove={c.region.camAbove} colours={m} seed={seed} clip={c.region.clip} id={`${id}rr`} />});
  if (spec.devil) { const s = c.spot(spec.devil[0] + U * 0.4 * t * windX, spec.devil[1]); things.push({Z: spec.devil[1], el: <DustDevil x={s.x} y={s.y} k={s.k} t={t} air={air} dist={s.dist} seed={seed} id={`${id}dd`} />}); }
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
      <SkyDome2D view={view} sun={sun} moon={moon} weather={spec.weather} summer={spec.summer} model={m} id={`${id}s`} />
      <NightSky view={view} t={t} sun={sun} moon={moon} id={`${id}n`} seed={seed + 10} />
      {(spec.clouds ?? []).map((cl, i) => <CloudField key={i} view={view} kind={cl.kind} cover={cl.cover} seed={cl.seed} t={t} sun={sun} colours={m} wind={wind} air={air} horizonColour={hz} id={`${id}c${i}`} />)}
      {spec.shafts ? <RainShafts view={view} t={t} U={U} windX={windX} colours={m} horizonColour={hz} n={Math.round(1 + spec.shafts * 4)} seed={seed} id={`${id}rs`} /> : null}
      <LandLayers2D view={view} land={land} sun={key} air={air} light={m} horizonColour={hz} month={spec.month} ink things={things} id={`${id}l`} />
      {spec.mirage ? <Mirage view={view} t={t} colours={m} sunHeight={sun.height} id={`${id}mi`} /> : null}
      {spec.dust ? <DustBand view={view} t={t} U={U} windX={windX} air={air} amount={spec.dust} seed={seed} id={`${id}db`} /> : null}
      {spec.mist ? <LakeMist view={view} t={t} camAbove={c.region.has ? c.region.camAbove : view.camH} colours={m} amount={spec.mist} seed={seed} id={`${id}lm`} /> : null}
      {children}
      {spec.rain ? <RainFall view={view} t={t} U={U} windX={windX} rate={spec.rain} colours={m} seed={seed} /> : null}
    </svg>
  );
};
