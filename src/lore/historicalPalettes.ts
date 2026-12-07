/* HISTORICAL PALETTES — curated colour sets for biblical / early-Church scenes (Christian channel).
   Research behind every swatch: src/lore/02_architecture_and_cities.md (materials) and 03_levantine_landscapes_and_flora.md
   (geology, plants, sky by time of day). Pair each palette with its lighting preset in
   src/components/environment/AtmosphericLighting.tsx (`lightPreset`) and, for skies, the FX kit's TimeOfDay (`fxSky`).

   Rules baked in (CLAUDE.md §7–8):
   - ONE motivated light per scene: `key` is that light's colour, `fill`/`shadow` the opposite side.
   - Shadows are hue-neutral-to-cool, never coloured over skin (skin-hue protection: scene light changes BRIGHTNESS only).
   - Far land fades toward `haze` (atmospheric perspective — use `atmos()` from src/fx/noise.ts).
   - Purple/porphyry and gold only where wealth, royalty or the Temple justify it. */

import type {TimeOfDay} from '../fx/Sky';
import type {LightPresetName} from '../components/environment/AtmosphericLighting';

export type HistoricalPalette = {
  /** Display name for sheets and docs. */
  name: string;
  /** Where/when to use it. */
  use: string;
  /** Sky from top to horizon (or ceiling → wall for interiors). */
  sky: {zenith: string; mid: string; horizon: string};
  /** The motivated key light, the bounce/fill, and the shadow tone. */
  light: {key: string; fill: string; shadow: string; ambient: string; bloom: string};
  /** Distant land / air colour for atmospheric perspective. */
  haze: string;
  /** Main building material: lit face, mid, shade, and the dark mortar/edge tone. */
  stone: {lit: string; mid: string; shade: string; edge: string};
  /** Ground: path/soil, vegetation, deep shadow under things. */
  ground: {soil: string; plant: string; plantLit: string; contact: string};
  /** Cloth/props that read as "right" in this scene (crowd tunics, mantles, accents). */
  textiles: string[];
  /** One or two accent colours for the focal point (never more). */
  accent: string[];
  /** Recommended lighting preset and FX-kit sky. */
  lightPreset: LightPresetName;
  fxSky: TimeOfDay;
  /** Opacity of the scene vignette (stronger in dark scenes). */
  vignette: number;
};

export const PALETTES = {
  judeanLimestone: {
    name: 'Judean Limestone Daylight',
    use: 'Jerusalem streets, Temple courts, Bethlehem/Bethany villages, Judean hill terraces, trials and daytime teaching in Judea.',
    sky: {zenith: '#3F7FC4', mid: '#86B6DE', horizon: '#E4EEF2'},
    light: {key: '#FFF4DC', fill: '#BFD3E6', shadow: '#5B5A63', ambient: '#D8D3C8', bloom: '#FFF8E8'},
    haze: '#C9C6BC',
    stone: {lit: '#EADCC0', mid: '#D3BF9C', shade: '#9C8A72', edge: '#6E604F'},
    ground: {soil: '#B9875E', plant: '#6F7A4A', plantLit: '#9AA46A', contact: '#2B2620'},
    textiles: ['#E9DFC8', '#CDBB98', '#8A6E4F', '#5A4636', '#7D3A2C', '#4F5F7A'],
    accent: ['#C9A227', '#7A1F1F'],
    lightPreset: 'harshNoon',
    fxSky: 'day',
    vignette: 0.18,
  },
  galileanGoldenHour: {
    name: 'Galilean Golden Hour',
    use: 'Sea of Galilee shores, Capernaum, the Sermon on the Mount, feeding of the 5,000, Emmaus road, village life in late light.',
    sky: {zenith: '#4C77B2', mid: '#A9B8C6', horizon: '#FBDDA6'},
    light: {key: '#FFD58E', fill: '#8FA2C4', shadow: '#4A3F4A', ambient: '#C9AE86', bloom: '#FFE3AE'},
    haze: '#C8AE8E',
    stone: {lit: '#6E6862', mid: '#4C4844', shade: '#2E2C2B', edge: '#1C1B1A'}, // black basalt walls (Capernaum)
    ground: {soil: '#A87A4E', plant: '#6B7340', plantLit: '#C2B35E', contact: '#241E18'},
    textiles: ['#EADBB8', '#C9AF84', '#9A6B45', '#6B4A33', '#A04A2E', '#4E6A7E'],
    accent: ['#2E6E86', '#E8A54B'], // lake teal + lamp amber
    lightPreset: 'goldenHour',
    fxSky: 'golden',
    vignette: 0.2,
  },
  romanMarbleTerracotta: {
    name: 'Roman Marble & Terracotta',
    use: 'Caesarea Maritima, Rome, Antioch, Corinth: forums, colonnades, the praetorium, Roman houses, Paul in the cities.',
    sky: {zenith: '#3E78BE', mid: '#8EBBE0', horizon: '#EAF1F4'},
    light: {key: '#FFF6E6', fill: '#C4D2E0', shadow: '#5A5660', ambient: '#DCD6CE', bloom: '#FFFBF0'},
    haze: '#C4C8C8',
    stone: {lit: '#F2EEE6', mid: '#DCD5C8', shade: '#A9A194', edge: '#6F6A62'}, // white marble / travertine
    ground: {soil: '#8A8478', plant: '#5E6C3E', plantLit: '#8E9A5C', contact: '#24221F'},
    textiles: ['#F1ECE0', '#E3D6BC', '#8E2A22', '#5C2A4A', '#B9894A', '#3C4E66'],
    accent: ['#B5532E', '#5B2A4E'], // tegula terracotta + porphyry purple (emperors/officials only)
    lightPreset: 'harshNoon',
    fxSky: 'day',
    vignette: 0.16,
  },
  templeGoldPurple: {
    name: 'Temple Gold & Royal Purple',
    use: "Inside Solomon's/Herod's Temple, the High Priest's vestments, royal courts (David, Solomon), the glory-cloud moments.",
    sky: {zenith: '#2A1E2E', mid: '#4A3446', horizon: '#9C7A5A'}, // dim interior ceiling → lit wall
    light: {key: '#FFD98A', fill: '#6A4E7A', shadow: '#1E1620', ambient: '#5E4A44', bloom: '#FFE6A8'},
    haze: '#8C6E5A',
    stone: {lit: '#E6C46A', mid: '#C9A227', shade: '#7A5A1E', edge: '#3E2C10'}, // gold overlay
    ground: {soil: '#B8A07A', plant: '#4E5A2E', plantLit: '#7E8A44', contact: '#140F0C'},
    textiles: ['#F4EFE2', '#2E4E9A', '#5B2A6E', '#9E1F2A', '#E0BE4A'], // fine linen, tekhelet blue, purple, scarlet, gold thread
    accent: ['#5B2A6E', '#E0BE4A'],
    lightPreset: 'torchlight',
    fxSky: 'golden',
    vignette: 0.34,
  },
  candlelitUpperRoom: {
    name: 'Candlelit Upper Room',
    use: 'The Last Supper, Pentecost interior before dawn, night teaching in a house, Nicodemus by night, monastery cells.',
    sky: {zenith: '#120D0A', mid: '#2B1D12', horizon: '#5A3A22'},
    light: {key: '#F2C46D', fill: '#3A3048', shadow: '#130E0C', ambient: '#3E2C1E', bloom: '#FFD48A'},
    haze: '#4A3424',
    stone: {lit: '#C9A57A', mid: '#8E6E4E', shade: '#4A3626', edge: '#24180F'}, // plastered limestone in lamplight
    ground: {soil: '#5E4632', plant: '#3E3A22', plantLit: '#6A5E34', contact: '#0C0806'},
    textiles: ['#E9DFC8', '#B89A6E', '#7A1F1F', '#1F3A5F', '#4E3A2A'],
    accent: ['#E8A54B', '#7A1F1F'],
    lightPreset: 'torchlight',
    fxSky: 'night',
    vignette: 0.45,
  },
  catacombTorchlight: {
    name: 'Catacomb Torchlight',
    use: 'Roman catacombs, rock-cut tombs (before the Resurrection reveal), caves (the Nativity cave), cisterns, prisons.',
    sky: {zenith: '#0E0B09', mid: '#241A13', horizon: '#4E3622'},
    light: {key: '#FFB45E', fill: '#2A2E3E', shadow: '#0A0807', ambient: '#2E2218', bloom: '#FFC676'},
    haze: '#3A2A1E',
    stone: {lit: '#A48462', mid: '#6E5640', shade: '#3A2C20', edge: '#1A130D'}, // brown-grey volcanic tufa
    ground: {soil: '#4E3C2C', plant: '#2E2A1C', plantLit: '#4E4628', contact: '#080605'},
    textiles: ['#D9CBB0', '#8E7656', '#5A3A2A', '#2E3A4E'],
    accent: ['#FF9A3A', '#C9A227'],
    lightPreset: 'torchlight',
    fxSky: 'night',
    vignette: 0.55,
  },
  desertTwilight: {
    name: 'Desert Twilight',
    use: 'Judean wilderness, Sinai, Abraham under the stars, shepherds by night, Gethsemane by moonlight, Jericho road at dusk.',
    sky: {zenith: '#141C46', mid: '#4A3E78', horizon: '#E8A27A'},
    light: {key: '#C9D6F2', fill: '#E89A7A', shadow: '#1A1A30', ambient: '#4E4A6A', bloom: '#E8EEFF'},
    haze: '#6E6488',
    stone: {lit: '#C8B8A6', mid: '#8E7E78', shade: '#4A4258', edge: '#262236'}, // chalk/limestone at dusk
    ground: {soil: '#7A6458', plant: '#4A5040', plantLit: '#6E7458', contact: '#100E18'},
    textiles: ['#CFC4B4', '#8C7A68', '#4E4036', '#2A2A40', '#6E2E2A'],
    accent: ['#F2C46D', '#E8ECF6'], // a single fire/lamp + moon/stars
    lightPreset: 'moonlight',
    fxSky: 'blueHour',
    vignette: 0.38,
  },
} satisfies Record<string, HistoricalPalette>;

export type PaletteName = keyof typeof PALETTES;

/** CSS custom properties for a palette, e.g. `style={paletteCSSVars('judeanLimestone')}` on a container, then
    `var(--lore-stone-lit)` in nested styles. Names: --lore-sky-zenith, --lore-light-key, --lore-stone-mid, --lore-ground-soil,
    --lore-haze, --lore-accent-0, --lore-textile-2, … */
export const paletteCSSVars = (name: PaletteName): Record<string, string> => {
  const p: HistoricalPalette = PALETTES[name];
  const v: Record<string, string> = {'--lore-haze': p.haze};
  const groups = {sky: p.sky, light: p.light, stone: p.stone, ground: p.ground} as Record<string, Record<string, string>>;
  for (const [g, obj] of Object.entries(groups)) for (const [k, c] of Object.entries(obj)) v[`--lore-${g}-${k}`] = c;
  p.accent.forEach((c, i) => (v[`--lore-accent-${i}`] = c));
  p.textiles.forEach((c, i) => (v[`--lore-textile-${i}`] = c));
  return v;
};

/** Pick a crowd tunic/mantle colour deterministically (seeded) so crowds vary but stay in period. */
export const crowdTextile = (name: PaletteName, i: number) => {
  const t = PALETTES[name].textiles;
  return t[(i * 7 + 3) % t.length];
};
