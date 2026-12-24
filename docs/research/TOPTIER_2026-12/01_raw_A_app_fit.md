# Raw notes A: how a 9:16 Short is fitted in the YouTube app

Desk research, 2026-12-24. Public pages only. No phone was tested by us. (Later the same day: the table built from
these notes was made final at 09:13 PST; where a line below was corrected it says so in its own place.) Source pixels = pixels of the 1080 x 1920
video. Confidence words: certain, strong, debated, weak, our guess. Sources are paraphrased unless in quote marks.

## Question 1: is the picture cut at the sides in the app?
**Answer: yes on iPhone. The app fills the area from the top of the screen down to the tab bar, shows the full
height, and cuts about 48 to 56 source pixels (4.4 to 5.2 %) off EACH side, depending on the model. [strong]**

- It is about HALF of what the mobile web player cuts (43 CSS px on 393 x 852 = about 97 source px a side), because
  in the app the picture stops at the tab bar and so is scaled up less. A tool that uses the web number for the app
  hides twice as much as the app does. [strong]
- Not "certain": YouTube itself does not say it anywhere we found, and we have no test of our own on an iPhone.
### Direct measurements (what the sources SAY)
1. **iPhone 16 Pro, YouTube for iOS, measured 2026-10-21. The best evidence found.** [strong]
   - https://github.com/astrojams1/skills/pull/80 (opened and merged 2026-10-21; file `references/safe-zone.md`,
     `assets/zones.json`).
   - Method: an untouched 1206 x 2622 screenshot of a playing Short was matched by computer to the source frame.
     Result: scale 1.238, offset -66, -4, match score 0.997.
   - Their words: "the full height shows, 54 px of each side is cropped".
   - Also: 2,377 of the 2,622 screen rows hold video, and the rest is the tab bar.
   - Limits: one phone, one screenshot, the uploader's own view. The screenshot is not published, only the numbers.
     The page was written with an AI coding tool. Android was not measured.
2. **iPhone 17 Pro, October 2026.** [strong]
   - https://fooh.com/tools/safe-zones/youtube-shorts ("UI as of October 2026"; official values checked 2026-10-26).
   - Says 9:16 fills the screen, the screen is taller than 9:16, and about 53 px are cut off each side.
   - Method page: https://fooh.com/support/general-support/checking-safe-zones (undated): screenshots from one
     iPhone 17 Pro, re-checked every quarter. It does not explain how the 53 px was worked out.
   - Same screen size as the 16 Pro (402 x 874 points), so 53 and 54 are two readings of the same case.
3. **iPhone 14, August 2025: a test picture uploaded as a Short, with the app screenshot published.** [strong]
   - https://note.com/ichiro2077/n/ncd3bd27324a9?hl=en (2025-08-17, Japanese, machine translated).
   - Method: a 1080 x 1920 test image with a red border; screenshots on an iPhone 14 (1170 x 2532) and on an Android
     emulator set to a 9:16 screen (1440 x 2560).
   - Says: on the iPhone the left and right edges are cut off; on the 9:16 screen the top and bottom are cut instead.
     Protects 5 %, or 48 px, at each side.
   - What WE saw in the published screenshot: the red band is there at the top and bottom of the iPhone picture and
     completely gone at both sides; the picture runs from the top edge to the tab bar. On the 9:16 screen the red
     side bands ARE visible. So the rule is "fill the area" (cover), not "always cut the sides". [strong]
   - What WE measured on it: scale about 1.18 to 1.19, which gives 43 to 48 source px a side. [our guess]
### Weaker support
4. **Reference phone 393 x 852 (iPhone 15/16), December 2026.** [weak as a measurement]
   - https://github.com/thiernoyunus/openOpusClip/pull/205 (2026-12-19).
   - Says apps fill the area above the tab bar and about 20 points, about 50 px of a 1080 export, go at each side.
   - Its YouTube layer was built from YouTube's June 2026 blog pictures, not from a phone. Agrees with the sums below.
5. **https://www.markstudios.com/tools/safe-zone-checker** (measured 2026-10-10): assumes the same fit, a 9:16 frame
   filling the screen above the tab bar with the sides cropped on a 19.5:9 iPhone. No amount given. [weak]
6. **A creator's report, 2026-11-03:** https://note.com/magic_turtle9466/n/n6f2e416a3777 (iPhone, model not given).
   A Short looked right in the Photos app and lost its left and right edges on YouTube; adding side margins fixed it.
   A beginner's story, and the first export was not 9:16; it still cut slightly at 9:16. [weak]
### The sums, model by model [our guess, checked against rows 1 to 3]
The video height on the 16 Pro (2,377 rows less the 4 above the edge) leaves 83 points at the bottom, which is the
usual iPhone tab bar with its home-bar strip. With V = screen height - 83 points and W = screen width:
cut at each side in source px = (1080 - 1920 x W / V) / 2.

| iPhone (points) | cut each side, source px | share of width | on the screen |
|---|---|---|---|
| 12, 13, 14 (390 x 844) | 48 | 4.4 % | 19 points |
| 14 Pro, 15, 16 (393 x 852) | 49 | 4.6 % | 20 points |
| 16 Pro, 17, 17 Pro (402 x 874) | 52 (measured 53 and 54) | 4.8 % | 21.5 points |
| Air (420 x 912) | 54 | 5.0 % | 23 points |
| 14 Plus, 15 Plus, 16 Plus, 15 Pro Max (430 x 932) | 54 | 5.0 % | 24 points |
| 16 Pro Max, 17 Pro Max (440 x 956) | 56 | 5.2 % | 25.5 points |

- One safe number for the tool: 56 source px at each side for iPhone; 60 leaves a little room.
- An old 16:9 iPhone (SE) should lose a little at the top and bottom and nothing at the sides, by row 3's 9:16 test.
### Android
- https://winberg.ie/tools/youtube-safe-zones/ (measured 2026-10-13 in the Android app and on the mobile player on four
  phone screens; page dated 2026-12-24). Says the sides are cropped, by up to about a tenth each side in the mobile
  player and LESS in the app. Gives no number for the app and does not name the phone. The iPhone was not measured.
  [strong that the app crops on that phone; the amount is unknown]
- The same page says some screens and layouts letterbox instead: the whole width shows and the buttons move. [debated]
- https://support.google.com/pixelphone/thread/388378476 (2025-11-17): a Pixel 9 owner says Shorts do NOT fill the
  screen; the question is marked by 27 others. So on some Android phones there are bars. [debated]
- https://serastudio.app/insights/shorts-caption-safe-zone (measured 2026-09-05, one Samsung, 1080 x 2340): the tab bar
  sits outside the video. It says nothing about the sides, so we cannot use it for the cut. [strong for the tab bar]
### What YouTube and Google say
- Nothing found that says a 9:16 Short loses its sides in the app. The Help Center, the blog and the Google Ads pages
  that came up in the searches do not give a number.
- https://support.google.com/youtube/thread/479018790 (2026-11-24, reply 2026-11-27, Android, vivo Y39): a community
  member, not staff, says the player zooms a SQUARE video to fill the tall space and the sides are cut. It is about
  square uploads, so it is only indirect support. [weak]
### Settings that could change it
- **"Zoom to fill screen"** (YouTube app, Settings, General).
  - https://www.howtogeek.com/751014/how-to-make-youtube-videos-always-fill-your-phone-screen/ (2021-09-16): it exists
    on iPhone and makes videos fill the screen; Shorts are not mentioned. [strong for ordinary videos]
  - A Google Pixel product expert (the 2025-11-17 thread above) says to turn it ON when Shorts do not fill the screen;
    https://www.alphr.com/youtube-shorts-zoomed-in/ (2023-02-06) says to turn it OFF when Shorts look zoomed in.
    Neither shows a before and after. Whether it touches Shorts at all: [debated]. On iPhone: not found.
- **Pinch to zoom.** https://support.google.com/youtube/answer/12820428 (undated) covers full-screen videos and live
  streams in the app and does not mention Shorts. The Pixel expert suggests trying it on a Short. [debated]
- **A "fit" button in the Shorts player:** none found.
- None of the three measurements says how this setting stood on the phone.
### Did it change at some date?
- No change found. The August 2025 test (old player) and the October 2026 measurements (after the June 2026 redesign)
  show the same fit: filled down to the tab bar, sides cut. [strong for iPhone]

## Question 2: layout changes since July 2026
- Nothing official dated October to December 2026 was found about the Shorts player itself.
- CORRECTED 2026-12-24 (checked again against both pages, see `01_PHONE_TRUTH_RESEARCH.md` A2): only reading 1 names a back
  arrow, and it is a Short seen by its OWNER ("The owner's own view adds rows that viewers do not see"); reading 2's
  drawing has a cast icon, search and the dots and NO back arrow. The line as first written:
  The October 2026 iPhone readings (rows 1 and 2) still show: back, search and menu at the top; like, comment, save,
  share, remix and the sound picture on the right; channel row, title, then the progress bar. [strong]
- https://miraflow.ai/blog/youtube-shorts-clear-screen-2x-speed-redesign-2026 (2026-08-31) lists the summer changes:
  clear screen, 2x speed, a heart for the like, no dislike button. Nothing on the fit or a moved search icon. [weak]
- https://web.matrixnews.in/news/s5iy2xqjtsp2c/youtube-users-report-another-wave-of-interface-changes (2026-12-23,
  read as a search extract): users report new menus and larger Shorts thumbnails, no comment from YouTube. This is
  about thumbnails, not the player. [weak]
- An optional related-video pill above the title is included in row 2's layout; it makes the covered bottom taller.

## Question 3: sound with the iPhone on silent
- Apple's developer page says an app using the "playback" audio category keeps playing with the switch on silent:
  https://developer.apple.com/documentation/avfaudio/avaudiosession/category-swift.struct/playback (undated). [certain]
- Apple's user guide says audio apps such as Music and many games still play in Silent mode, whether set by the switch,
  the Action button or Control Center: https://support.apple.com/en-me/guide/iphone/iph81c7fd7d1/ios (iOS 27).
  [certain]
- That the YouTube app uses this category, so that a Short is heard on a silenced iPhone: [our guess], very likely.
  Search extracts of Apple forum replies say silent mode does not mute media, YouTube included, but those threads now
  redirect to Apple's front page and could not be read. One blog says the opposite. No direct test of a Short found.
- The phone's media volume can still be at zero, and the viewer can mute a Short in the player.

## Question 4: captions (CC) in the app's Shorts player
- https://support.google.com/youtube/answer/100078?co=GENIE.Platform%3DiOS (undated) explains on, off, size, style and
  language on iPhone. It says nothing about where captions sit or about moving them, and never mentions Shorts.
  [certain]
- https://clipcraft.ai/blog/youtube-shorts-captions (undated, search extract): automatic captions sit small near the
  bottom, close to the title. No screenshot or phone named. [weak]
- https://youtubedownload.minitool.com/news/how-to-turn-off-captions-on-youtube-shorts.html (undated, search extract):
  on a COMPUTER the captions can be dragged. Nothing about the phone app. [weak]
- The exact place in the app, and whether a viewer can move them there: not found.

## Question 5: how people hold the phone while watching short video
- No study found that measures distance or one-handed use for vertical short video.
- General phone use, 237 people: about 36.8 cm on average; 36.1 cm sitting, 37.4 cm standing (search extract; the
  exact paper was not opened, so check before quoting). [weak]
- https://pubmed.ncbi.nlm.nih.gov/21499163/ (search extract, the page would not open):
  36.2 cm for texts, 32.2 cm for web pages. [weak]

## Looked for and NOT found
- Any sentence by YouTube staff on how the app fits a 9:16 Short on a taller phone.
- A published grid test on an iPhone 15 or later with the screenshot shown.
- A measurement on a Plus or Pro Max iPhone, or a number for any Android phone in the app.
- Reddit threads: the site refuses our tools, so r/youtube, r/NewTubers and the others were NOT checked.
- A number that contradicts the iPhone cut. Many "Shorts size" blogs say 1080 x 1920 shows with no cropping, but none
  that we opened tested it on a phone.

## Search phrases used (shortened)
Shorts app crops left and right sides 9:16 iPhone 19.5:9 | Shorts zoomed in cropped sides tall phone | Shorts safe
zone measured test grid screenshot iPhone 15 16 Pro | Help Community Shorts cropped on sides (Google sites only) |
Shorts player "aspect fill" OR "center crop" measured iOS Android 20:9 | Shorts letterbox black bars tall phone
Android | "Zoom to fill screen" Shorts pinch to zoom | the side-cut question in Japanese | Shorts player update
November December 2026 | Shorts player interface change test (news sites) | silent mode mute Shorts iPhone ring
switch | Shorts captions CC position move | Shorts CC overlap title phone app | smartphone viewing distance short
video one-handed

## The test that would settle the rest
Play one Short with a numbered ruler along its left and right edges on the owner's own iPhone, take a screenshot,
and read the first number that is visible. Do it once more with "Zoom to fill screen" switched the other way and with
CC on.
