# Look, Tools and Voice Plan — research pass 5 (2026-12-11)

Owner asked: better and more accurate characters and animation; use Blender more or not; 2.5D multiplane layers vs 3D;
parallax camera moves; big improvements in Remotion / three.js / React Three Fiber; simple geometric silhouettes with warm
rim light, fog and painted textures (no hyper-realism, faster renders); what the owner should learn; and replacing Marcus
with the owner's own professional voice clone, sounding better. Sources at the end.

---

## 0. The short answers

| Question | Answer |
|---|---|
| Is your proposed look (simple shapes + warm rim light + fog + painted textures + parallax) a good signature? | **Yes, and most of it is already built** (painted-light kit, Stylized 3D, NatureKit). Test: composition `SignatureLookTest`. Make it the house look. |
| 2.5D flat PNG/SVG planes OR true 3D? | **Hybrid.** Keep 3D for sets the camera moves through (true parallax for free from one camera). Use flat painted planes only for things that are FAR (sky, distant ranges, city skylines) — that is exactly how the multiplane camera was used. |
| Should the camera drive parallax? | Yes — one real camera moving sideways (truck/crab) or forward (dolly) through layers at real depths. Never hand-tuned layer speeds that disagree with each other. |
| Use Blender more? | **More, but only as a workshop, not as the renderer.** Build and BAKE hero props and set pieces in Blender (shape, bevels, baked ambient-occlusion and painted texture) → export glTF → render live in three.js. No more slow Cycles plates per shot. |
| Biggest weak spot now? | **The characters**, no longer the backgrounds. In the test the set reads well, but the 2D rig looks like a flat sticker: small stiff arms, a straight-on body, no true 3/4 turn of the body. |
| Should you learn a tool? | One optional tool: **Rive** (free tier) for building characters with bones and mesh deformation — Remotion renders Rive files frame-accurately (`@remotion/rive`). Only worth it if you enjoy drawing; otherwise keep the code rig and let Claude improve it. Blender: learn the basics only to review/fix props (optional). |
| Replace Marcus with your voice? | **Test it on the next video.** Your own voice is a brand asset (nobody else has it, it builds trust, no disclosure needed for your own clone). Use different settings from the Stickman channel so the two channels don't sound identical. Samples: `out/voice_ab/`. |

---

## 1. The signature look ("Painted Stone")

What the test shows (`SignatureLookTest`, 5 s sideways truck through an open sandstone arcade at golden hour):
- **Works:** dressed-stone arcade made of simple blocks and arches with ink edges and a painted stone texture; you look
  THROUGH the arches to olives, hills and a hazy far range; colour fog makes distance; a column passes the lens; every
  layer moves at its true speed because there is ONE camera.
- **Still weak:** the olive canopies are lumpy ("broccoli" again at close range); the flagstones are a regular hex
  pattern (real courtyards are irregular rectangles); the golden sky is still blue at the top; the character is the
  flattest thing in the frame.

The recipe (every set, in this order — painted-light §2 layer stack already says most of this):
1. **Silhouette first:** 3–5 big simple shapes per shot (arch, wall block, step, hill, tree mass). Bevelled edges (a
   2–4 cm chamfer catches the rim light — this one change makes simple boxes look crafted).
2. **One warm low key light from behind/side** (golden 25–35° high) → bright rims on every edge, long shadows toward the
   camera; cool coloured fill in the shadows.
3. **Painted textures, big and soft:** sandstone, plaster, wood grain, parchment — large brush marks, low contrast
   (the `kind="painted" tex=…` materials). Detail densest at the focal point.
4. **Colour fog by distance** (warm near → pale haze far); far ranges as flat painted cut-outs.
5. **Foreground framing element** passing the lens on camera moves (branch, column, doorway edge).
6. **One living element** (dust in a light shaft, a lamp flame, leaves, a bird).

## 2. 2.5D multiplane vs 3D — when to use which

| Use | 2.5D flat planes (painted PNG/SVG on cards) | True 3D (three.js) |
|---|---|---|
| Sky, clouds, sun | ✅ always | — |
| Far mountains, city skyline, sea horizon | ✅ (cards at real depth) | optional |
| Middle ground the camera passes | ⚠️ only if the camera moves straight sideways | ✅ |
| Rooms, arcades, streets, tombs the camera turns in | ❌ (cards break when the camera rotates) | ✅ |
| Hero props held/used by people | ❌ | ✅ (Blender-baked glTF) |

Why: flat planes only look right while the camera slides parallel to them; the moment the camera rotates or pushes past
an object, the illusion breaks. Our scenes orbit and push in, so the sets themselves stay 3D. The "multiplane" idea is
still right for the BACK half of every shot, and we can add **painted cards inside the 3D scene** (a plane at z = −60 m
with a painted range on it) — which gives the hand-made look with zero render cost.

## 3. Characters — the biggest upgrade available

Today: one shared 2D rig (`Person`), storybook faces, IK arms, acting controller. It is consistent and reverent, but:
- the BODY is always square to the camera — only the face turns (true 3/4 heads exist, bodies don't);
- arms are thin tubes ending in small mitts, which read stiff at 1080×1920;
- no overlapping cloth secondary motion on long robes beyond the hem;
- characters are lit flat compared with the set.

Options, best value first:
1. **Body 3/4 turn in the code rig** (shoulders narrow and offset, the far arm partly behind the torso, robe folds
   angled) — biggest visual gain for conversations, no new tool. Claude can build it (opt-in, defaults unchanged).
2. **Thicker, tapered arms with visible elbows + 3-tone shading on robes** (light side, mid, shadow, plus a rim line
   in the key colour) — makes characters sit IN the painted light.
3. **Rive characters** (owner draws or approves art; bones + mesh deform give real head/body turns and squash in the
   cheeks): a bigger change, best tried on ONE recurring character first. Remotion plays Rive files in sync.
4. Full 3D characters (Blender toon) — not recommended now: big cost, and it loses the storybook look the channel has.

## 4. Blender — use it as the workshop

Do: model hero props and architecture pieces properly (correct shape, bevels, wear), bake AO + a painted texture into the
model, export glTF (`tools/blender_bake.py` → `<GLTFProp>` already exists), and build a **library** (doors, lamps,
jars, tables, boats, tombs, columns, arches, olive trees with real branch structure). Each piece is made ONCE and reused
in every video at real-time speed.
Don't: render whole shots in Cycles (slow, photoreal drift, no live camera changes).
Also useful: Blender's Grease Pencil for hand-drawn effects/smears baked to image sequences (optional, later).

## 5. Remotion / three.js improvements worth doing (ranked)

1. **Bevel + rim:** a shared bevelled box/arch so every block edge catches the key light (cheap, big gain).
2. **Irregular flagstones and dressed courses** generated per set (no repeating hex tiles).
3. **Better olive/terebinth trees:** trunk + branches baked in Blender, canopy as clumps of leaf cards (not spheres).
4. **Painted far cards:** a `PaintedBackdrop` plane at real depth for skies/ranges/skylines (multiplane inside 3D).
5. **Post effects in one pass** (react-postprocessing merges effects into one pass): soft bloom on the top 5 %
   highlights, gentle depth of field on far layers, film grain — kept subtle.
6. **Render speed:** WebGL needs `--gl=angle` on a GPU (owner PC) and `--gl=swangle` in the cloud (software, slow);
   long GPU renders in parts; static far layers pre-rendered to images. On the owner PC renders are many times faster.

## 6. Animals and objects — the gaps closed today

New: `.claude/skills/object-truth/references/ANIMAL_CARDS.md` — donkey, fat-tailed sheep, black goats, dromedary camel
(pace gait: same-side legs together; kneels front first, rises hind first), ox pairs under a neck yoke, rock dove flight
(power downstroke, body bobs, no pauses), fish (travelling body wave growing to the tail), lion, dog, flock behaviour.

## 7. Voice — making your professional clone sound like a narrator

Your PVC "Told By Noah-Me" is fine-tuned for Eleven v4 (checked today). On v4 the Style and Speed sliders don't apply;
**Stability** and **Similarity** do.
1. **Settings:** narrator test C used Stability 0.38 / Similarity 0.90 (a little more expressive, closer to your timbre);
   Stickman uses 0.50 / 0.75. Keep the Christian channel at a slower, lower read so the channels sound different.
2. **Write for the ear:** short sentences, "..." where you'd breathe, one stress word per sentence; v4 follows punctuation.
3. **Best quality: perform it yourself, then convert.** ElevenLabs Voice Changer keeps YOUR timing, pauses and emotion
   and outputs your clean pro voice (up to 5 min per clip, priced by duration). Record on a phone or mic in a quiet,
   soft room (closet with clothes), 15–20 cm from the mic, slightly off-axis, gain manual. This gives the most "real
   narrator" delivery, because pacing and emotion are what make a narrator, not the timbre.
4. **Polish chain** (`bash tools/voice_polish.sh in.mp3 out.wav`): high-pass 75 Hz → −2 dB at 250 Hz (boxiness) →
   +2 dB at 3.3 kHz (clarity) → +1.5 dB air above 9.5 kHz → gentle 2:1 compression → de-esser after compression →
   loudness. Light touch only.
5. **Improve the clone itself (optional):** more training audio recorded in ONE place, ONE mic, in the SAME calm
   storytelling style you want back (the clone copies the style of its training audio).
6. **Disclosure:** cloning your own voice for voice-overs needs no AI label (YouTube help page). AI music still does.

## 8. What the owner should learn (honest)

Nothing is required — the pipeline runs from code. In order of value if you want to:
1. **Voice performance** (30 min a week reading scripts aloud, then Voice Changer) — the biggest quality jump per hour.
2. **Basic Blender** (navigation, look at a prop, move/scale, export glTF) — to review and tweak library pieces.
3. **Rive** — only if you want to draw/own the character designs yourself.
4. Reading a retention graph (already have `tools/diagnose_retention.py`).

---

## Sources
- Multiplane camera: https://en.wikipedia.org/wiki/Multiplane_camera · parallax scrolling: https://en.wikipedia.org/wiki/Parallax_scrolling
- Toon Boom multiplane: https://docs.toonboom.com/help/harmony-25/advanced/staging/about-multiplane.html
- 2.5D parallax making-of: https://80.lv/articles/inside-the-making-of-2-5d-parallax-animation-for-music-artist
- Parallax/multiplane study guide: https://library.fiveable.me/2d-animation/unit-22/parallax-scrolling-multi-plane-techniques/study-guide/Mbdp6dUdC2ja2FmS
- Stylized post-processing (Moebius-style): https://blog.maximeheckel.com/posts/moebius-style-post-processing
- react-postprocessing: https://github.com/pmndrs/react-postprocessing · three.js OutlineEffect: https://threejs.org/docs/pages/OutlineEffect.html
- Blender glTF export (baked AO → occlusion map): https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html
- Baking lightmaps/AO for three.js: https://www.educative.io/courses/learn-threejs-for-computer-graphics/blender-to-bake-lightmaps-and-ambient-occlusion
- Blender Grease Pencil release notes: https://developer.blender.org/docs/release_notes/5.0/grease_pencil/ · NPR design: https://projects.blender.org/blender/blender/issues/120403
- Remotion + Rive: https://www.remotion.dev/docs/rive/ · Remotion GPU/WebGL: https://www.remotion.dev/docs/gpu · performance: https://www.remotion.dev/docs/performance · three: https://www.remotion.dev/docs/three
- ElevenLabs PVC: https://elevenlabs.io/docs/voices/voice-cloning/professional-voice-cloning · 7 tips: https://elevenlabs.io/blog/7-tips-for-creating-a-professional-grade-voice-clone-in-elevenlabs
- ElevenLabs Voice Changer: https://elevenlabs.io/docs/product-guides/playground/voice-changer · https://elevenlabs.io/blog/speech-to-speech/
- Mic technique: https://rode.com/en/user-guides/rodecaster-pro-ii/tips-on-microphone-technique · https://www.backstage.com/magazine/article/how-to-use-a-microphone-76931/ · https://www.sweetwater.com/insync/11-tips-better-voice-recording/
- Narration chain order: https://forum.audacityteam.org/t/effects-order-for-audiobook-narration/85217 · https://www.soundonsound.com/techniques/studio-one-working-speech
- YouTube AI disclosure (own voice clone exempt; AI music disclosed): https://support.google.com/youtube/answer/14328491
- Animal sources: see .claude/skills/object-truth/references/ANIMAL_CARDS.md
