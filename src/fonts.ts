import '@fontsource/montserrat/800.css';
import '@fontsource/cinzel/700.css';
import '@fontsource/cinzel/900.css';
import '@fontsource/eb-garamond/500.css';
import '@fontsource/eb-garamond/500-italic.css';
import '@fontsource/patrick-hand/400.css';
import '@fontsource/permanent-marker/400.css';
import '@fontsource/fredoka/700.css'; // Stickman channel logo (OFL)
import '@fontsource/caveat/700.css'; // Stickman channel logo script (OFL)
import {continueRender, delayRender} from 'remotion';

// Wait until every font has loaded before Remotion takes a frame
const handle = delayRender('Loading fonts');
Promise.all([
  document.fonts.load("800 90px 'Montserrat'"),
  document.fonts.load("700 90px 'Cinzel'"),
  document.fonts.load("900 90px 'Cinzel'"),
  document.fonts.load("500 60px 'EB Garamond'"),
  document.fonts.load("500 60px 'EB Garamond'", 'ὁμοούσιος ὁμοιούσιος τῷ Πατρί'),   // Greek + polytonic (greek-ext) subsets
  document.fonts.load("italic 500 60px 'EB Garamond'"),
  document.fonts.load("400 70px 'Patrick Hand'"),
  document.fonts.load("400 70px 'Permanent Marker'"),
  document.fonts.load("700 90px 'Fredoka'"),
  document.fonts.load("700 90px 'Caveat'"),
])
  .then(() => continueRender(handle))
  .catch(() => continueRender(handle));
