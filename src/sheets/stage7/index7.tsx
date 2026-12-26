/* STAGE 7: a small entry point with only the stage 7 comps, for fast stills (tools/stills_lite.mjs). The same comps are
   registered in src/Root.tsx. */
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Stage7Comps} from './Stage7Comps';

registerRoot(() => <>{Stage7Comps(Composition)}</>);
