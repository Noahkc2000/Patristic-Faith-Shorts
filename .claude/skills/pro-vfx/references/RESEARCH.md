# Pro VFX — research (2026-12-16)

What top studios/channels do, why it reads "pro", how often, and how we build it. Sources at the end of each section.

## 1. Light
- **Motivated light that lands on things** (Klaus/KLAS, Arcane, Rembrandt chiaroscuro): one key source per shot; the
  faces and floor near it change. Klaus's look = 2D drawings lit by a volumetric-style light pass (key, rim, shadow shapes).
  → `LightPool`, `lampFlicker`, CharacterRig `light`, `LightWrapG`.
  80.lv Klaus look dev · beforesandafters.com/2019/11/14/heres-what-made-the-2d-animation-in-klaus-look-3d/ ·
  cartoonbrew.com/feature-film/how-klaus-draws-on-centuries-old-artistic-principles-to-push-2d-animation-forward-182325.html
- **God rays** = light scattering in haze; they need a source partly occluded and a dark-ish background; low opacity,
  slow drift. → `GodRays`. borisfx.com/documentation/sapphire/ae/rays/ · provideocoalition.com/?p=9320
- **Light wrap** (comp standard): blurred background light bleeds over the edge of a foreground element facing the light,
  so it sits IN the plate. → `LightWrapG`. learn.foundry.com/nuke/14.1/content/reference_guide/draw_nodes/lightwrap.html ·
  borisfx.com/documentation/silhouette-2027.0/Silhouette-2027/Nodes-Light%20Wrap.html
- **Halation vs bloom**: halation = tight red-orange glow round the brightest highlights (film's anti-halation layer);
  bloom = wide neutral glow of pixels above a threshold. Both only on the top ~5 % of values.
  → `Halation`. blog.dehancer.com/articles/halation/ · mixinglight.com/color-tutorial/emulating-film-halation-in-davinci-resolve ·
  dev.epicgames.com/documentation/en-us/unreal-engine/bloom-in-unreal-engine · docs.unity3d.com/Packages/com.unity.postprocessing@3.4/manual/Bloom.html
- **Divine light in Christian art**: icons show heaven as a segment of sky at the top with rays descending (Sendler,
  *The Icon*); the Prince of Egypt shows God as light/fire/sound, never a face (SIGGRAPH, UMB cinema studies).
  → `GodRays holyHead`, `DivineBloom`, holy `Flame`. archive.org (Sendler) · blogs.umb.edu/cinemastudies/2022/05/12/god-in-the-prince-of-egypt

## 2. Particles and elements
- Gilland, *Elemental Magic*: FX are about energy and its cause; fire rises, accelerates, breaks off at the tips; smoke
  slows and spreads; everything on arcs. oreilly.com/library/view/elemental-magic/9780240811635/
- **Three depth layers** (far small sharp slow / mid / near few big blurred fast) — the multiplane idea (Disney) applied
  to particles. en.wikipedia.org/wiki/Multiplane_camera · petapixel.com/2025/04/04/how-disneys-multiplane-camera-achieved-the-illusion-of-depth
- **Hand-drawn FX on twos (12 fps)** in Arcane, Spider-Verse, Wolfwalkers: effects step while the camera stays smooth.
  → `Flame onTwos`, `stepped()`. redsharknews.com/why-netflixs-arcane-looks-so-good-how-fortiche-ramped-up-the-animation-pipeline ·
  blog.frame.io/2021/05/03/made-in-frame-wolfwalkers/ · creativebloq.com/features/how-into-the-spider-verse-got-its-mind-blowing-look

## 3. Compositing depth
- Atmospheric haze between depth bands (colour of the sky), foreground occluders passing the lens, bokeh of near lights,
  heat distortion above fire. → `DepthHaze`, `ForegroundFrame`, `BokehField`, `HeatHaze`.
  nofilmschool.com/disney-multiplane-camera · beforesandafters.com/2020/12/16/wolfwalkers-and-the-art-of-staging-shots/

## 4. Transitions (crossfades stay banned)
- **Match cut**: shape/motion rhymes across the cut and momentum continues. → `MatchCut`. Www.Wikipedia.org/wiki/Match_cut
- **Whip pan** hides the cut in motion blur (already: `WhipCut`, `LoopWhip`). nofilmschool.com/2017/09/5-steps-create-perfect-whip-pan-transition
- **Ink / paint wipe** (BibleProject-style painterly world changes; Adobe ink luma-matte transition). → `InkWipe`.
  helpx.adobe.com/si/premiere-pro/how-to/ink-transition.html · bibleproject.com/articles/translating-biblical-patterns-to-animation-how-to-read-the-bible
- **Light leak** hides a cut at the brightest frame. → `LightLeakCut`. remotion.dev/docs/light-leaks · en.wikipedia.org/wiki/Light_leak

## 5. Impact
- **Trauma shake** (Eiserloh, GDC "Math for Game Programmers: Juicing Your Cameras"): shake = trauma², smooth noise not
  random jitter, trauma decays linearly. → `traumaShake`/`Shake`. bevy.org/examples/camera/2d-screen-shake/
- **Hitstop / impact frames** (1–3 frames of high-contrast image on contact). → `ImpactFlash`.
  80.lv/articles/learn-how-to-add-accents-to-your-animations-with-impact-frames · gamejuice.pages.dev/articles/hit-stop-frame-trick
- **Smear frames / stepped echoes** instead of motion blur (Spider-Verse). → `SmearEcho`. Www.Wikipedia.org/wiki/Smear_frame
- **Shockwave** = refracting ring. → `Shockwave`. react-postprocessing.docs.pmnd.rs/effects/shockwave
- **Chromatic aberration**: small (≤ 2–10 px), at edges and on impacts only. borisfx.com/blog/chromatic-aberration-effect-explained/

## 6. Finishing
- **Grain**: luminance-weighted, fine, changes every frame (already in SceneWrapper 3.5 %).
  petapixel.com/2022/11/12/why-adding-film-grain-to-digital-photos-is-trickier-than-you-may-think
- **Colour script** (Pixar, Lou Romano): plan colour per story beat for the whole film. → `GradeArc`.
  gamedeveloper.com/art/how-color-scripting-conveyed-the-emotional-arcs-of-beast-breaker ·
  getpocket.com/explore/item/how-pixar-uses-hyper-colors-to-hack-your-brain
- **Grade as ASC CDL + split-tone with midtone protection** so skin keeps its hue → `Grade` + `skinCheck` (hue ≤ 5°,
  saturation ≤ 10 %, our CLAUDE.md §7 rule).

## 7. Text
- Kinetic type: one key word per beat, scale-in with overshoot, a sheen pass; Scripture cards unrolled as objects.
  → `KineticSlam`, `SheenText`, `ScrollUnroll`. nofilmschool.com/how-create-vox-style-map-animations-after-effects
