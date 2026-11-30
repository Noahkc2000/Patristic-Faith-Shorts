# Running this project on your own computer

1. Install **Node.js** (the "LTS" version) from https://nodejs.org
2. Install **Git** from https://git-scm.com (or use GitHub Desktop)
3. Download the project:  `git clone https://github.com/Noahkc2000/Patristic-Faith-Shorts.git`
4. Open a terminal in that folder and run:  `npm install`
5. Start the visual preview:  `npm run studio`  (opens in your browser; pick a composition on the left, press play)
6. Render a video:  `npx remotion render Episode1 out/episode1.mp4`
7. To use the tools that call ElevenLabs, make a file named `.env` containing `ELEVENLABS_API_KEY=your_key`.

Note: your own clips, voiceovers and music are not in the repo (kept private). Put them in `public/ark/`
(`c1.mp4`…`c6.mp4`, `voice.mp3`) or `public/clips/` to render the clip-based videos.
Compositions that need no files: Episode1 (uses its own audio), ArkCode (needs public/ark/voice.mp3), and all the *Sheet tests.
