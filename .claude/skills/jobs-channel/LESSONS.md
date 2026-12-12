# Jobs channel — LESSONS (owner corrections and what we learned; add a dated line every time)

* [2026-12-12] Channel created from the Twistale reference study (jobs_channel/research/TWISTALE_ANALYSIS.md). Owner's
  priorities: our OWN character looks (never copied), everything separate from the other channels, every useful craft
  lesson from the Christian channel brought over (references/FROM_CHRISTIAN_CHANNEL.md), and above all CRISP, believable
  movement — talking, working, moving and facial expressions (references/CRISP_MOTION.md). Storytelling for all ages.

## 2026-12-12 — rig v1 built (src/jobs/rig/) — awaiting the owner's approval of the sheets
- Two-pass ink renderer (src/jobs/rig/Ink.tsx): a thick ink underlay of every part + fills with a thin inner line gives
  the bible's variable line for free. Line widths are SCREEN px (non-scaling strokes, × scale^0.45) — scaled strokes made
  close-up outlines 15 px thick.
- Arms/legs use 3D two-bone IK then project (Human.tsx `ik3`): a forward reach FORESHORTENS instead of folding. On a
  body turned even 18°, a forward target slides INWARD on the near-camera arm → "hand on hip". Aim presenting hands with
  more `out` (≈0.6) and less `fwd`; elbow pole = down-and-back ([side·0.22, 0.6, −1]) — never a sideways pole (chicken wing).
- Resting hands in front view are drawn edge-on (`edge` ≈ 0.62) — a full palm hanging at the thigh read as a claw.
- Faces: noses are an ink stroke + soft shade in front/3/4 and join the silhouette only in profile (|sin θ| > 0.7); a
  closed nose blob read as a loop/hole. Irises ≈ 80 % of the eye width (small irises looked startled).
- Hairlines need an irregular fringe (`fringe` points in Hair.tsx); a straight hairline read as a beanie/helmet.
- Animals: near legs are drawn BEFORE the body (leg tops hidden), the neck before the body, then thin muscle hints on the
  body; merged one-piece legs (no seam) unless the species has socks. Planted walk: `quadWalk().speed` moves the animal.
- Human walks stop on a DOUBLE-SUPPORT frame (phase ≈ 0.56) with a closing step — no sliding settle.
- Motion test JobsMotionTest: tools/qa_motion.py PASS (no pops, jitter, dead holds, un-eased camera).
- Open: Ada's pigtails read a little like floppy ears; Nell's bun small at sheet size; hands at wide-shot size are simple.
