// Caption + HUD font for the 3D explainer channel: Montserrat Black (900). Loaded before any frame is taken.
import '@fontsource/montserrat/900.css';
import {continueRender, delayRender} from 'remotion';

export const CAPTION_FONT = "'Montserrat', 'Inter', sans-serif";
export const MONO_FONT = "ui-monospace, Menlo, Consolas, 'DejaVu Sans Mono', monospace";

const handle = delayRender('x3d fonts');
document.fonts.load("900 90px 'Montserrat'").then(() => continueRender(handle)).catch(() => continueRender(handle));
