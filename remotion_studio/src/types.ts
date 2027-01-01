// The shape of public/x3d/<video>/build.json (written by tools/x3d_sync.py). Remotion only READS this file.
export type Word = {word: string; start: number; end: number};

export type Callout = {
  point?: string;            // a tracked point from the shot's track.json (follows the 3D object)
  xy?: [number, number];     // …or a fixed spot (0..1 of the picture)
  text: string;              // 1–2 words
  at?: number;               // seconds into the shot
  dur?: number;              // seconds on screen (default 1.6)
  side?: 'left' | 'right';
  rise?: number;
  color?: string;            // ring/line accent (default the video accent)
};

export type Gauge = {
  label: string; unit?: string;
  keys: [number, number][];  // [seconds into shot, value]
  max: number; min?: number; red?: number; decimals?: number;
  pos?: [number, number];    // centre, 0..1 of the frame (default: telemetry strip / top-left)
  r?: number;                // dial radius in px (default 70 in the telemetry strip, 110 elsewhere)
};

export type Readout = {label: string; unit?: string; keys: [number, number][]; decimals?: number};

export type Countdown = {from: number; at?: number; every?: number};

export type Track = {start: number; points: Record<string, [number, number, number][]>};

export type Shot = {
  shot: string; dir: string;
  start: number; end: number;     // timeline frames
  in: number; out: number;        // render frames used
  speed: number;
  enter: 'none' | 'cut' | 'whip' | 'flash' | 'smash';
  layout: 'full' | 'telemetry' | 'split' | 'pip';
  second: {dir: string; frames: number; label?: string} | null;
  callouts: Callout[]; gauges: Gauge[]; readouts: Readout[]; countdown: Countdown | null;
  shake: number[];
  track: Track | null;
};

export type Cue = {at: number; src: string; db: number; why: string; dur?: number};

export type Build = {
  video: string; fps: number; width: number; height: number; duration: number;
  accent: string; loop: 'whip' | 'none';
  voice: string | null; words: Word[]; bed: string | null;
  shots: Shot[]; cues: Cue[];
  captions?: {wordGap?: number; size?: number};   // opt-in, from spec.json "captions"
};
