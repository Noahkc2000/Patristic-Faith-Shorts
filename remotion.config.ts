import {Config} from '@remotion/cli/config';
import fs from 'fs';
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95); // crisp frames (the default 80 adds visible compression haze)
Config.setOverwriteOutput(true);
// In the cloud container Remotion uses a pre-installed browser; on your own computer it downloads its own.
const cloudBrowser = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (fs.existsSync(cloudBrowser)) Config.setBrowserExecutable(cloudBrowser);
