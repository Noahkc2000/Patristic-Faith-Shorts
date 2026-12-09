/* PAINTED LIGHT KIT — the code half of `.claude/skills/painted-light/SKILL.md` (owner, 2026-12-09: "not hyper realism but more
   to them, like top 2D-person and 3D-background channels"). Everything here is OPT-IN: existing sets render exactly as before.

   WHAT IT GIVES A 3D SET (one material, `kind="painted"` on SurfaceMat / InkBox / Column / Arch / Steps / Hills, or <PaintedMat>):
     • Klaus's five light passes in the shader: KEY (lit colour warmed toward the key), AMBIENT (sky tint on upward-facing
       shadow), BOUNCE (floor-coloured tint on downward/sideways shadow), OCCLUSION (darker where walls meet the floor + baked AO),
       RIM (back-lit silhouettes catch the key colour).
     • A 3-band COLOURED ramp (shadow / mid / lit) with soft steps, shadows hue-shifted toward the ambient (never grey), and the
       WARM TERMINATOR band where light turns to shadow (Arcane / Genshin / Ghibli).
     • Painted brush TEXTURE (src/engine/paintedTextures.ts), triplanar (no seams), strong in the light, quiet in shadow, fading
       with distance; detail where the eye goes.
     • GRADIENT FOG (Firewatch): fog colour changes with distance (warm near → horizon-sky far) + optional valley/height mist.
     • LIVING LIGHT: slow cloud shadows sweeping the ground, dappled leaf light (gobo) under trees — pure functions of t.
     • Edge wear + dirt when the mesh carries baked Blender vertex colours (tools/blender_bake.py → GLTFProp).
   Plus: ContactAO (soft occlusion decal under props), InkHull (silhouette ink for curved/organic meshes), heightAO (valley
   darkening for terrain vertex colours), scatterPoints (seeded Poisson scatter), PaintedSky (the matching 2D sky behind).

   USE:
     const PL = paintedRig('golden');                       // light + fog for LightRig3D, and the preset for the shader
     <AbsoluteFill><svg …><PaintedSky preset="golden" t={t} /></svg>
       <Stylized3DEnvironment transparent light={PL.light} camera={…}
         set={<PaintedWorld preset="golden" t={t}>
                <InkBox kind="painted" tex="stone" … />  <Column kind="painted" tex="stone" … />
              </PaintedWorld>}
         characters={[{id, pos, render: (p) => <CharacterRig {...p} formLight … />}]} /></AbsoluteFill>
   Reverence + skin safety: this material is for SETS. Characters are never drawn with it (their light = CharacterRig rim +
   formLight, brightness only). Never put a bright gobo or sun patch directly behind a holy figure's head. */
import React, {createContext, useContext, useMemo} from 'react';
import * as THREE from 'three';
import {muted as mutedColor, vivid as vividColor} from './ViewerFocus';
import {BrushKind, TEX_METRES, brushTextures, lightNoise} from './paintedTextures';
import {TimeOfDay, TimeSky} from '../fx/Sky';

type V3 = [number, number, number];
export type PaintedPresetName = 'dawn' | 'noon' | 'golden' | 'night' | 'lamp' | 'temple' | 'storm' | 'grove';

export type PaintedPreset = {
  /** where the key light comes FROM (world direction), its colour and the LightRig3D intensity */
  keyDir: V3; keyColor: string; keyI: number;
  /** hemisphere fill for the NON-painted pieces (ink, shadows) */
  hemiSky: string; hemiGround: string;
  /** shader tints (multipliers on the surface colour, ~1 = unchanged) */
  litTint: V3; shadowTint: V3; shadowVal: number; skyAmb: V3; groundBounce: V3; termTint: V3; termAmt: number; rim: number;
  /** fog colour stops near → mid → far (sRGB hex; far = the sky's horizon colour) + distances (m) + strength */
  fog: [string, string, string]; fogNear: number; fogFar: number; fogAmt: number;
  /** valley mist: strength, from y0 (full) to y1 (none), colour */
  heightFog?: {amt: number; y0: number; y1: number; color: string};
  /** cloud shadows (0 = off) and dappled leaf light (0 = off) */
  clouds: number; gobo: number;
  /** 2D sky for PaintedSky (null = interior: plain background colour) */
  sky: TimeOfDay | null; bg: string;
};

export const PAINTED_PRESETS: Record<PaintedPresetName, PaintedPreset> = {
  dawn: {keyDir: [0.75, 0.3, 0.35], keyColor: '#FFC9A0', keyI: 2.4, hemiSky: '#B8B0D0', hemiGround: '#6A5248',
    litTint: [1.1, 0.98, 0.9], shadowTint: [0.8, 0.84, 1.16], shadowVal: 0.47, skyAmb: [0.92, 0.95, 1.12], groundBounce: [1.08, 0.97, 0.92],
    termTint: [1.32, 0.86, 0.72], termAmt: 0.5, rim: 0.4, fog: ['#C8A2A4', '#E2AE98', '#F2B48A'], fogNear: 6, fogFar: 42, fogAmt: 0.92,
    heightFog: {amt: 0.32, y0: -0.5, y1: 2.6, color: '#EEC8B8'}, clouds: 0.14, gobo: 0, sky: 'dawn', bg: '#E2AE98'},
  noon: {keyDir: [-0.28, 0.92, 0.3], keyColor: '#FFF1D0', keyI: 3.0, hemiSky: '#C8D8EA', hemiGround: '#8A7458',
    litTint: [1.06, 1.03, 0.97], shadowTint: [0.8, 0.83, 1.14], shadowVal: 0.54, skyAmb: [0.9, 0.95, 1.12], groundBounce: [1.2, 1.03, 0.82],
    termTint: [1.25, 0.95, 0.76], termAmt: 0.32, rim: 0.12, fog: ['#E2DCC8', '#D8E4EC', '#E6F2FA'], fogNear: 10, fogFar: 55, fogAmt: 0.9,
    clouds: 0.32, gobo: 0, sky: 'day', bg: '#D8E4EC'},
  golden: {keyDir: [-0.72, 0.32, 0.45], keyColor: '#FFB45E', keyI: 2.8, hemiSky: '#A8B8D8', hemiGround: '#7A5A3A',
    litTint: [1.15, 1.0, 0.8], shadowTint: [0.68, 0.78, 1.32], shadowVal: 0.46, skyAmb: [0.88, 0.9, 1.15], groundBounce: [1.16, 0.98, 0.82],
    termTint: [1.42, 0.82, 0.55], termAmt: 0.6, rim: 0.55, fog: ['#E0B890', '#EDCFA8', '#FBE2B0'], fogNear: 8, fogFar: 46, fogAmt: 0.9,
    clouds: 0.18, gobo: 0, sky: 'golden', bg: '#EDCFA8'},
  night: {keyDir: [0.45, 0.75, -0.25], keyColor: '#AFC4FF', keyI: 1.4, hemiSky: '#34406A', hemiGround: '#1A1A26',
    litTint: [0.15, 0.23, 0.55], shadowTint: [0.5, 0.58, 1.0], shadowVal: 0.42, skyAmb: [0.82, 0.9, 1.2], groundBounce: [0.9, 0.9, 1.05],
    termTint: [0.66, 0.78, 1.15], termAmt: 0.22, rim: 0.35, fog: ['#1E2440', '#222A4C', '#26305A'], fogNear: 6, fogFar: 34, fogAmt: 0.92,
    clouds: 0, gobo: 0, sky: 'night', bg: '#26305A'},
  lamp: {keyDir: [0.5, 0.45, 0.6], keyColor: '#F2A54B', keyI: 2.6, hemiSky: '#5A5A70', hemiGround: '#3A2618',
    litTint: [1.18, 0.95, 0.7], shadowTint: [0.86, 0.66, 0.62], shadowVal: 0.42, skyAmb: [0.88, 0.86, 1.06], groundBounce: [1.12, 0.9, 0.74],
    termTint: [1.42, 0.75, 0.45], termAmt: 0.6, rim: 0.28, fog: ['#3A2A1E', '#2E2018', '#22180F'], fogNear: 4, fogFar: 20, fogAmt: 0.85,
    clouds: 0, gobo: 0, sky: null, bg: '#22180F'},
  temple: {keyDir: [0.3, 0.85, 0.35], keyColor: '#FFE2A8', keyI: 2.8, hemiSky: '#A8A8B0', hemiGround: '#7A6A58',
    litTint: [1.1, 1.02, 0.9], shadowTint: [0.8, 0.81, 0.96], shadowVal: 0.5, skyAmb: [0.92, 0.94, 1.04], groundBounce: [1.12, 1.0, 0.86],
    termTint: [1.3, 0.9, 0.7], termAmt: 0.4, rim: 0.2, fog: ['#B8A68A', '#A09080', '#8A8078'], fogNear: 6, fogFar: 34, fogAmt: 0.85,
    clouds: 0, gobo: 0, sky: null, bg: '#8A8078'},
  storm: {keyDir: [0.2, 0.8, 0.4], keyColor: '#C8D2CC', keyI: 2.0, hemiSky: '#6E7A82', hemiGround: '#2A3036',
    litTint: [0.9, 0.95, 0.94], shadowTint: [0.72, 0.8, 0.88], shadowVal: 0.5, skyAmb: [0.88, 0.95, 1.0], groundBounce: [0.95, 0.97, 0.95],
    termTint: [1.0, 1.0, 1.0], termAmt: 0.08, rim: 0.0, fog: ['#5E6A70', '#66727A', '#6E7A82'], fogNear: 5, fogFar: 30, fogAmt: 0.92,
    clouds: 0.25, gobo: 0, sky: 'storm', bg: '#66727A'},
  grove: {keyDir: [-0.4, 0.75, 0.4], keyColor: '#FFE6B0', keyI: 2.8, hemiSky: '#B8CCB8', hemiGround: '#5A5A3A',
    litTint: [1.08, 1.03, 0.86], shadowTint: [0.74, 0.88, 1.02], shadowVal: 0.5, skyAmb: [0.86, 0.98, 1.04], groundBounce: [1.02, 1.05, 0.85],
    termTint: [1.3, 0.95, 0.6], termAmt: 0.45, rim: 0.22, fog: ['#C8CCA0', '#D2DEC8', '#E6F2FA'], fogNear: 8, fogFar: 46, fogAmt: 0.9,
    clouds: 0.18, gobo: 0.5, sky: 'day', bg: '#D2DEC8'},
};

const presetOf = (p: PaintedPresetName | PaintedPreset) => (typeof p === 'string' ? PAINTED_PRESETS[p] : p);

/** LightRig3D props that match a preset (key, hemisphere fill for non-painted pieces, single-colour scene fog = the mid stop). */
export const paintedRig = (preset: PaintedPresetName | PaintedPreset, over: Partial<PaintedPreset> = {}) => {
  const P = {...presetOf(preset), ...over};
  return {
    preset: P,
    light: {keyDir: P.keyDir, keyColor: P.keyColor, keyI: P.keyI, sky: P.hemiSky, ground: P.hemiGround, fillI: 1.4,
      fog: [P.fog[1], P.fogNear, P.fogFar] as [string, number, number], bg: P.bg},
  };
};

/* ---------------- world context (preset + time) ---------------- */
type World = {P: PaintedPreset; t: number; floorY: number};
const WorldCtx = createContext<World>({P: PAINTED_PRESETS.golden, t: 0, floorY: 0});
/** Wrap the 3D `set` in this so every painted material shares the preset, the clock (cloud shadows) and the floor height. */
export const PaintedWorld: React.FC<{preset: PaintedPresetName | PaintedPreset; t: number; over?: Partial<PaintedPreset>; floorY?: number; children: React.ReactNode}> =
  ({preset, t, over, floorY = 0, children}) => {
    const P = useMemo(() => ({...presetOf(preset), ...(over ?? {})}), [preset, over]);
    return <WorldCtx.Provider value={{P, t, floorY}}>{children}</WorldCtx.Provider>;
  };
export const usePaintedWorld = () => useContext(WorldCtx);

/** The 2D sky that matches a preset (draw it in an SVG behind a `transparent` Stylized3DEnvironment). */
export const PaintedSky: React.FC<{preset: PaintedPresetName | PaintedPreset; t: number; horizon?: number; sunX?: number; sunY?: number}> =
  ({preset, t, horizon = 1000, sunX, sunY}) => {
    const P = presetOf(preset);
    if (!P.sky) return <rect width={1080} height={1920} fill={P.bg} />;
    return <TimeSky tod={P.sky} t={t} horizon={horizon} sunX={sunX ?? (P.keyDir[0] < 0 ? 240 : 840)} sunY={sunY ?? horizon - 260 * P.keyDir[1]} moon={P.sky === 'night'} />;
  };

/* ---------------- the painted material ---------------- */
const hex3 = (h: string): V3 => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

const GLSL_PARS = /* glsl */`
uniform vec3 uLitTint; uniform vec3 uShadowTint; uniform vec3 uSkyAmb; uniform vec3 uGroundBounce; uniform vec3 uTermTint;
uniform float uBand1; uniform float uBand2; uniform float uSoft; uniform float uShadowVal; uniform float uMidMix;
uniform float uTermW; uniform float uTermAmt; uniform float uRimAmt;
uniform float uGroundAO; uniform float uAOH; uniform float uFloorY; uniform float uAOAmt; uniform float uEdgeWear; uniform float uDirt;
uniform sampler2D uBrushSide; uniform sampler2D uBrushTop; uniform float uTexScale; uniform float uTexLit; uniform float uTexShadow; uniform float uTexFar;
uniform sampler2D uNoise; uniform float uCloudAmt; uniform float uCloudScale; uniform vec2 uCloudVel; uniform float uGoboAmt; uniform float uGoboScale;
uniform float uTime; uniform vec3 uKeyWorld;
uniform vec3 uFog0; uniform vec3 uFog1; uniform vec3 uFog2; uniform float uFogN; uniform float uFogF; uniform float uFogAmt;
uniform float uHFogAmt; uniform float uHFog0; uniform float uHFog1; uniform vec3 uHFogCol;
varying vec3 vPLWorldPos;
#ifdef PL_AO_ATTR
varying float vPLAO;
#endif
float pl_nl = -1.0; float pl_vis = 1.0; float pl_any = 0.0; vec3 pl_dir = vec3(0.0, 1.0, 0.0);
vec3 pl_sat(vec3 c, float s) { float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); return max(mix(vec3(l), c, s), 0.0); }
`;

const TOON_RE = /* glsl */`
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float nl = dot( geometryNormal, directLight.direction );
  float vis = 1.0;
  #if NUM_DIR_LIGHTS > 0
    float baseL = length( directionalLights[ 0 ].color );
    vis = baseL > 1e-5 ? clamp( length( directLight.color ) / baseL, 0.0, 1.0 ) : 1.0;
  #endif
  if ( pl_any < 0.5 || nl > pl_nl ) { pl_nl = nl; pl_vis = vis; pl_dir = directLight.direction; }
  pl_any = 1.0;
  vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
  reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`;

const PAINT = /* glsl */`
{
  vec3 base = diffuseColor.rgb;
  vec3 Nw = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
  float vis = pl_vis;
  // living light: cloud shadows + dappled leaves, projected along the key light onto the world
  vec2 gp = vPLWorldPos.xz - uKeyWorld.xz / max( uKeyWorld.y, 0.2 ) * vPLWorldPos.y;
  if ( uCloudAmt > 0.0 ) {
    float c = texture2D( uNoise, gp * uCloudScale + uCloudVel * uTime ).r;
    vis *= 1.0 - uCloudAmt * smoothstep( 0.46, 0.62, c );
  }
  if ( uGoboAmt > 0.0 ) {
    vec2 sway = vec2( sin( uTime * 0.9 ), cos( uTime * 0.7 ) ) * 0.006;
    float g = texture2D( uNoise, gp * uGoboScale + sway ).g;
    vis *= 1.0 - uGoboAmt * smoothstep( 0.47, 0.55, g );
  }
  float a = clamp( pl_nl * 0.5 + 0.5, 0.0, 1.0 );
  float l = min( a, mix( 0.3, 1.0, vis ) );
  float s1 = smoothstep( uBand1 - uSoft, uBand1 + uSoft, l );
  float s2 = smoothstep( uBand2 - uSoft, uBand2 + uSoft, l );
  vec3 amb = mix( uGroundBounce, uSkyAmb, Nw.y * 0.5 + 0.5 );
  float sv = pow( uShadowVal, 2.2 );   // preset values are perceived (sRGB) brightness; the shader works in linear light
  vec3 shadowC = pl_sat( base * uShadowTint, 1.15 ) * sv * amb;
  vec3 litC = base * uLitTint;
  vec3 col = mix( shadowC, mix( shadowC, litC, uMidMix ), s1 );
  col = mix( col, litC, s2 );
  float td = ( l - uBand1 ) / uTermW;
  col = mix( col, pl_sat( base * uTermTint, 1.5 ) * mix( sv, 1.0, 0.7 ), clamp( exp( -td * td ) * uTermAmt, 0.0, 1.0 ) * 0.85 );
  float dist = length( vViewPosition );
  #ifdef PL_TEX
  {
    vec3 w = pow( abs( Nw ), vec3( 4.0 ) ); w /= ( w.x + w.y + w.z );
    float tx = texture2D( uBrushSide, vPLWorldPos.zy * uTexScale ).r;
    float tz = texture2D( uBrushSide, vPLWorldPos.xy * uTexScale ).r;
    float ty = texture2D( uBrushTop, vPLWorldPos.xz * uTexScale ).r;
    float tv = tx * w.x + ty * w.y + tz * w.z - 0.5;
    float amt = mix( uTexShadow, uTexLit, s1 ) * ( 1.0 - smoothstep( uFogN * 0.6, uFogF * 0.8, dist ) * uTexFar );
    col *= 1.0 + tv * 2.0 * amt;
  }
  #endif
  float ao = 1.0;
  #ifdef PL_AO_ATTR
  ao = vPLAO;
  #endif
  float edge = 0.5;
  #ifdef PL_AO_COLOR
    #if defined( USE_COLOR_ALPHA )
    ao = vColor.r; edge = vColor.g;
    #elif defined( USE_COLOR )
    ao = vColor.r; edge = vColor.g;
    #endif
  #endif
  if ( uGroundAO > 0.0 ) {
    float side = 1.0 - abs( Nw.y );
    ao *= 1.0 - uGroundAO * side * ( 1.0 - smoothstep( uFloorY, uFloorY + uAOH, vPLWorldPos.y ) );
  }
  col = mix( col, shadowC * 0.78, clamp( 1.0 - ao, 0.0, 1.0 ) * uAOAmt );
  col = mix( col, litC * 1.14, clamp( edge - 0.5, 0.0, 0.5 ) * 2.0 * uEdgeWear * s1 );
  col = mix( col, shadowC * 0.7, clamp( 0.5 - edge, 0.0, 0.5 ) * 2.0 * uDirt );
  // rim: silhouettes with the key light behind them catch a thin edge of key colour
  vec3 V = normalize( vViewPosition );
  float fres = pow( 1.0 - clamp( dot( normal, V ), 0.0, 1.0 ), 3.0 );
  col += litC * uRimAmt * fres * clamp( dot( pl_dir, -V ), 0.0, 1.0 ) * vis;
  outgoingLight = col + totalEmissiveRadiance;
}
#include <opaque_fragment>
`;

const FOG = /* glsl */`
#ifdef USE_FOG
{
  float pld = vFogDepth;
  float ff = smoothstep( uFogN, uFogF, pld ) * uFogAmt;
  float k = clamp( ( pld - uFogN * 0.5 ) / max( uFogF - uFogN * 0.5, 0.001 ), 0.0, 1.0 );
  vec3 fc = k < 0.5 ? mix( uFog0, uFog1, k * 2.0 ) : mix( uFog1, uFog2, k * 2.0 - 1.0 );
  vec3 c2 = mix( gl_FragColor.rgb, fc, ff );
  float hf = uHFogAmt * ( 1.0 - smoothstep( uHFog0, uHFog1, vPLWorldPos.y ) ) * smoothstep( 0.0, uFogN, pld );
  gl_FragColor.rgb = mix( c2, uHFogCol, clamp( hf, 0.0, 1.0 ) );
}
#endif
`;

const VERT_PARS = /* glsl */`
varying vec3 vPLWorldPos;
#ifdef PL_AO_ATTR
attribute float pl_ao; varying float vPLAO;
#endif
`;
const VERT_MAIN = /* glsl */`
#include <worldpos_vertex>
{
  vec4 plp = vec4( transformed, 1.0 );
  #ifdef USE_INSTANCING
  plp = instanceMatrix * plp;
  #endif
  vPLWorldPos = ( modelMatrix * plp ).xyz;
  #ifdef PL_AO_ATTR
  vPLAO = pl_ao;
  #endif
}
`;

export type PaintedMatProps = {
  color: string;
  /** painted brush texture kind (stone, plaster, mud, wood, sand, grass, rock, roof, brick) */
  tex?: BrushKind;
  texSeed?: number;
  /** metres per texture repeat (default per kind) */
  texMetres?: number;
  /** texture strength multiplier (1 = default: ±11 % in light, ±3 % in shadow) */
  texAmt?: number;
  /** focal prop: saturation lifted (viral-polish hierarchy); otherwise colours are muted to ≤ 40 % */
  vivid?: boolean;
  /** the colour is already muted/vivid (used by SurfaceMat) */
  premuted?: boolean;
  side?: THREE.Side;
  /** multiply per-vertex colours into the surface colour (terrain variety) */
  vertexColors?: boolean;
  /** baked AO + edge/dirt in the vertex colours (R = AO, G = 0.5 ± edge/dirt) from tools/blender_bake.py */
  aoFromColor?: boolean;
  /** a float `pl_ao` attribute holds AO */
  aoAttr?: boolean;
  /** darkening where vertical faces meet the floor (0–1, default 0.45) and over what height (m) */
  groundAO?: number; aoHeight?: number;
  edgeWear?: number; dirt?: number;
  /** rim strength override (default from the preset) */
  rim?: number;
  flat?: boolean;
  /** turn off cloud shadows / gobo on this surface (e.g. under a roof) */
  noClouds?: boolean;
};

/** The painted surface material. Put it inside a <mesh>. Reads the preset + clock from the nearest <PaintedWorld>. */
export const PaintedMat: React.FC<PaintedMatProps> = ({color, tex, texSeed = 1, texMetres, texAmt = 1, vivid, premuted, side,
  vertexColors, aoFromColor, aoAttr, groundAO = 0.45, aoHeight = 0.7, edgeWear = 0.55, dirt = 0.5, rim, flat, noClouds}) => {
  const {P, t, floorY} = usePaintedWorld();
  const c = premuted ? color : vivid ? vividColor(color) : mutedColor(color);
  const key = `${tex ?? '-'}|${texSeed}|${vertexColors ? 1 : 0}|${aoFromColor ? 1 : 0}|${aoAttr ? 1 : 0}|${flat ? 1 : 0}`;
  const mat = useMemo(() => {
    const m = new THREE.MeshToonMaterial({color: '#ffffff'});
    const U: Record<string, THREE.IUniform> = {
      uLitTint: {value: new THREE.Vector3()}, uShadowTint: {value: new THREE.Vector3()}, uSkyAmb: {value: new THREE.Vector3()},
      uGroundBounce: {value: new THREE.Vector3()}, uTermTint: {value: new THREE.Vector3()},
      uBand1: {value: 0.5}, uBand2: {value: 0.66}, uSoft: {value: 0.018}, uShadowVal: {value: 0.5}, uMidMix: {value: 0.62},
      uTermW: {value: 0.045}, uTermAmt: {value: 0.5}, uRimAmt: {value: 0.3},
      uGroundAO: {value: 0.45}, uAOH: {value: 0.7}, uFloorY: {value: 0}, uAOAmt: {value: 0.85}, uEdgeWear: {value: 0.55}, uDirt: {value: 0.5},
      uBrushSide: {value: null}, uBrushTop: {value: null}, uTexScale: {value: 0.25}, uTexLit: {value: 0.11}, uTexShadow: {value: 0.035}, uTexFar: {value: 0.85},
      uNoise: {value: lightNoise()}, uCloudAmt: {value: 0}, uCloudScale: {value: 0.024}, uCloudVel: {value: new THREE.Vector2(0.03, 0.011)},
      uGoboAmt: {value: 0}, uGoboScale: {value: 0.17}, uTime: {value: 0}, uKeyWorld: {value: new THREE.Vector3(0, 1, 0)},
      uFog0: {value: new THREE.Vector3()}, uFog1: {value: new THREE.Vector3()}, uFog2: {value: new THREE.Vector3()},
      uFogN: {value: 10}, uFogF: {value: 40}, uFogAmt: {value: 0.9},
      uHFogAmt: {value: 0}, uHFog0: {value: 0}, uHFog1: {value: 2}, uHFogCol: {value: new THREE.Vector3(1, 1, 1)},
    };
    if (tex) { const [s, tp] = brushTextures(tex, texSeed); U.uBrushSide.value = s; U.uBrushTop.value = tp; }
    m.userData.U = U;
    m.toneMapped = false;            // the ramp decides the colours; no filmic curve on top
    (m as unknown as {flatShading: boolean}).flatShading = !!flat;   // honoured by the toon shader (FLAT_SHADED)
    m.vertexColors = !!(vertexColors || aoFromColor);
    m.defines = {...(tex ? {PL_TEX: ''} : {}), ...(aoFromColor ? {PL_AO_COLOR: ''} : {}), ...(aoAttr ? {PL_AO_ATTR: ''} : {})};
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\n${VERT_PARS}`)
        .replace('#include <worldpos_vertex>', VERT_MAIN);
      let fs = sh.fragmentShader
        .replace('#include <lights_toon_pars_fragment>', `varying vec3 vViewPosition;\nstruct ToonMaterial { vec3 diffuseColor; };\n${GLSL_PARS}\n${TOON_RE}`)
        .replace('#include <opaque_fragment>', PAINT)
        .replace('#include <fog_fragment>', FOG);
      if (aoFromColor) fs = fs.replace('#include <color_fragment>', '');   // vertex colours carry AO/edges, not albedo
      sh.fragmentShader = fs;
    };
    m.customProgramCacheKey = () => `painted:${key}`;
    return m;
  }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps

  // per-render uniform values (preset, clock, colour) — cheap, no recompiles
  const U = mat.userData.U as Record<string, THREE.IUniform>;
  mat.color.set(c);
  if (side !== undefined) mat.side = side;
  (U.uLitTint.value as THREE.Vector3).set(...P.litTint);
  (U.uShadowTint.value as THREE.Vector3).set(...P.shadowTint);
  (U.uSkyAmb.value as THREE.Vector3).set(...P.skyAmb);
  (U.uGroundBounce.value as THREE.Vector3).set(...P.groundBounce);
  (U.uTermTint.value as THREE.Vector3).set(...P.termTint);
  U.uShadowVal.value = P.shadowVal; U.uTermAmt.value = P.termAmt; U.uRimAmt.value = rim ?? P.rim;
  U.uGroundAO.value = groundAO; U.uAOH.value = aoHeight; U.uFloorY.value = floorY; U.uEdgeWear.value = edgeWear; U.uDirt.value = dirt;
  if (tex) { U.uTexScale.value = 1 / (texMetres ?? TEX_METRES[tex]); U.uTexLit.value = 0.2 * texAmt; U.uTexShadow.value = 0.07 * texAmt; }
  U.uCloudAmt.value = noClouds ? 0 : P.clouds; U.uGoboAmt.value = noClouds ? 0 : P.gobo; U.uTime.value = t;
  const kd = new THREE.Vector3(...P.keyDir).normalize();
  (U.uKeyWorld.value as THREE.Vector3).copy(kd);
  (U.uFog0.value as THREE.Vector3).set(...hex3(P.fog[0]));
  (U.uFog1.value as THREE.Vector3).set(...hex3(P.fog[1]));
  (U.uFog2.value as THREE.Vector3).set(...hex3(P.fog[2]));
  U.uFogN.value = P.fogNear; U.uFogF.value = P.fogFar; U.uFogAmt.value = P.fogAmt;
  U.uHFogAmt.value = P.heightFog?.amt ?? 0; U.uHFog0.value = P.heightFog?.y0 ?? 0; U.uHFog1.value = P.heightFog?.y1 ?? 1;
  (U.uHFogCol.value as THREE.Vector3).set(...hex3(P.heightFog?.color ?? '#ffffff'));
  return <primitive object={mat} attach="material" />;
};

/* ---------------- characters in the 3D light ---------------- */
/** The key light as the 2D rigs need it: its colour and the screen angle it comes FROM (0 = right, 90 = above, 180 = left)
    for this camera. Pass to <CharacterRig light={…} formLight rim /> so the 2D characters are lit by the same sun as the set. */
export const paintedCharLight = (preset: PaintedPresetName | PaintedPreset, cam: {pos: V3; target: V3}, strength = 0.85) => {
  const P = presetOf(preset);
  const fwd = new THREE.Vector3(...cam.target).sub(new THREE.Vector3(...cam.pos)).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const k = new THREE.Vector3(...P.keyDir).normalize();
  // a light straight behind/in front of the camera still lights from above-ish: keep a small upward bias
  const angle = (Math.atan2(k.dot(up) + 0.15, k.dot(right)) * 180) / Math.PI;
  return {color: P.keyColor, angle, strength};
};
/** Floor bounce colour for CharacterRig `bounce` (the preset's lit floor colour). */
export const paintedBounce = (floor: string) => mutedColor(floor);

/* ---------------- occlusion helpers ---------------- */
let softRect: THREE.DataTexture | null = null;
const softRectTex = () => {
  if (softRect) return softRect;
  const n = 64, data = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const dx = Math.abs((i + 0.5) / n * 2 - 1), dy = Math.abs((j + 0.5) / n * 2 - 1);
    const d = Math.max(0, Math.hypot(Math.max(dx - 0.45, 0), Math.max(dy - 0.45, 0)) / 0.55);
    const k = (j * n + i) * 4;
    data[k + 3] = Math.round(Math.pow(Math.max(0, 1 - d), 1.8) * 255);
  }
  softRect = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  softRect.magFilter = THREE.LinearFilter;
  softRect.needsUpdate = true;
  return softRect;
};
/** Soft occlusion decal on the floor under a prop (jar, table, well, step) — the "things touch the ground" pass.
    `size` = the prop's footprint in metres; the decal is drawn ~1.5× wider with a soft falloff. */
export const ContactAO: React.FC<{pos: V3; size: [number, number]; opacity?: number; rotY?: number}> = ({pos, size, opacity = 0.42, rotY = 0}) => (
  <mesh position={[pos[0], pos[1] + 0.006, pos[2]]} rotation={[-Math.PI / 2, 0, rotY]} renderOrder={1}>
    <planeGeometry args={[size[0] * 1.55, size[1] * 1.55]} />
    <meshBasicMaterial map={softRectTex()} color="#000000" transparent opacity={opacity} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
  </mesh>
);

/** Silhouette ink for curved / organic meshes (rocks, jars, trunks): the mesh pushed out along its smoothed normals and drawn
    back-facing in ink. `w` = thickness in metres (≈ 0.018–0.03). */
export const InkHull: React.FC<{geometry: THREE.BufferGeometry; w?: number; color?: string}> = ({geometry, w = 0.022, color = '#181512'}) => {
  const {geo, mat} = useMemo(() => {
    const g0 = geometry.clone();
    for (const a of Object.keys(g0.attributes)) if (a !== 'position') g0.deleteAttribute(a);
    const merged = mergeByPosition(g0);
    merged.computeVertexNormals();
    const m = new THREE.MeshBasicMaterial({color, side: THREE.BackSide});
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uHull = {value: w};
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uHull;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize( normal ) * uHull;');
    };
    m.customProgramCacheKey = () => `inkhull:${w}`;
    return {geo: merged, mat: m};
  }, [geometry, w, color]);
  return <mesh geometry={geo} material={mat} />;
};
/** merge vertices that share a position (so hull normals are smooth across hard edges) */
const mergeByPosition = (g: THREE.BufferGeometry) => {
  const src = g.index ? g.toNonIndexed() : g;
  const pos = src.attributes.position as THREE.BufferAttribute;
  const map = new Map<string, number>();
  const verts: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const k = `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
    let v = map.get(k);
    if (v === undefined) { v = verts.length / 3; map.set(k, v); verts.push(pos.getX(i), pos.getY(i), pos.getZ(i)); }
    idx.push(v);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  out.setIndex(idx);
  return out;
};

/** Valley / crease darkening for heightfield terrain (multiply into its vertex colours): 1 on ridges and flats, down to
    `min` in hollows. `h` = the terrain height function, `r` = sample radius in metres. */
export const heightAO = (h: (x: number, z: number) => number, x: number, z: number, r = 1.4, strength = 0.55, min = 0.6) => {
  const h0 = h(x, z);
  let s = 0;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    s += h(x + Math.cos(a) * r, z + Math.sin(a) * r) * 0.6 + h(x + Math.cos(a) * r * 2, z + Math.sin(a) * r * 2) * 0.4;
  }
  return Math.max(min, Math.min(1, 1 - strength * Math.max(0, s / 8 - h0)));
};

/** Seeded Poisson-style scatter: up to `n` points in [x0,x1]×[z0,z1], at least `minDist` apart, kept when `accept(x, z)` is
    true (slope/height/path filters). Deterministic — same seed, same layout on every frame and every render. */
export const scatterPoints = (seed: number, area: [number, number, number, number], n: number, minDist: number, accept?: (x: number, z: number) => boolean) => {
  let s = seed * 9301 + 49297;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s & 0x7fffffff) / 2147483647; };
  const out: [number, number][] = [];
  const [x0, x1, z0, z1] = area;
  for (let tries = 0; tries < n * 40 && out.length < n; tries++) {
    const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0);
    if (accept && !accept(x, z)) continue;
    if (out.every(([px, pz]) => (px - x) ** 2 + (pz - z) ** 2 >= minDist * minDist)) out.push([x, z]);
  }
  return out;
};
