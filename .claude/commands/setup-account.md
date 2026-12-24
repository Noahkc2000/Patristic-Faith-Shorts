---
description: Set up this Claude account (or a fresh cloud environment) for the channel — tools, sound library, API keys, checks
---

The owner has opened this project in a NEW Claude account or environment and wants everything ready to make videos.
The owner is a beginner: explain each step in one plain sentence as you go. Their own steps are in docs/NEW_ACCOUNT_SETUP.md.
Do the steps in order. Don't stop at the first failure: note it, carry on, and report everything at the end.

1. **Project access.** Run `git remote -v` and `git status`. Then test saving: create the branch `setup-check-<date>`, commit an
   empty commit ("setup check"), push it, then delete the remote branch (`git push origin --delete …`). If the push is
   refused, read the `github.access` documentation page and tell the owner exactly what to fix (usually: connect GitHub
   with access to Patristic-Faith-Shorts, or accept the collaborator invite).
2. **Tools.** `npm install`; `pip install --break-system-packages numpy scipy pillow` (only what's missing); for the motion-lab tools
   `pip install --break-system-packages mediapipe` + `apt-get install -y libegl1 libgles2` (qa_motion, ref_motion);
   check `ffmpeg -version` (install with apt if missing); `bash tools/get_rhubarb.sh`;
   `pip install --break-system-packages bpy==5.2.5` (pinned Blender 5.2 LTS; see CLAUDE.md "3D STANDARD").
   Check: `python3 -c "import bpy; print(bpy.app.version_string)"`.
3. **Sound library.** `bash tools/get_sfx_library.sh` (FilmCow, ~2 GB, never committed).
   Stickman channel: `bash tools/get_stick_assets.sh` (every Poly Haven model/texture/HDRI the Blender rooms use + the
   painted rug; git-ignored, so a new container starts without them). The finished room plates are committed in public/stickman/.
4. **API keys.** Call get_environment. If there is no network secret for `api.elevenlabs.io`, say in your message which key you
   need and why, then call request_credential (host `api.elevenlabs.io`, header_name `xi-api-key`, display_name
   "ElevenLabs API key"). Do the same for `generativelanguage.googleapis.com` (Authorization: Bearer, display_name
   "Google AI Studio (Gemini) API key"), but say that this one is optional (AI images only). Never ask for a key in chat.
   Test each one cheaply: ElevenLabs `curl -s https://api.elevenlabs.io/v1/user -H "xi-api-key: proxy-injected"` (the proxy fills
   in the key); Gemini `curl -s https://generativelanguage.googleapis.com/v1beta/openai/models -H "Authorization: Bearer
   proxy-injected"`. A 401/403 right after saving can take about a minute to clear, so retry once.
   AI images: NOT USING AI BACKGROUNDS FOR NOW. (owner, 2026-12-05) Enabling Gemini billing needs a $30 non-refundable prepay (credits expire after 1 year). Don't ask the owner to enable billing again unless they bring it up.
   If the owner later says "billing is on": pay only "Prepay – AI Studio", never the Cloud "Postpay" box.
   Image models available: gemini-3.1-flash-image, gemini-3-pro-image, gemini-2.5-flash-image. (List of 2026-12-01: check it before use.)
5. **Proof render.** `npx remotion still MangerThumb2 out/setup_check.png --frame=0`, look at it, and send it with SendUserFile.
6. **Save the set-up.** If get_environment shows `has_setup_script: false`, propose a setup script with update_environment
   (or create_environment when the description says so) containing only the install commands from step 2 that worked
   here (run from the folder that holds the repo, guarded with `if [ -d <repo> ]`). The sound library stays a per-session
   download (step 3), not part of the script.
7. **Report.** Give a checklist of every step (✅ worked / ⚠️ needs the owner, with the exact thing to click / ⏭ skipped and why),
   then say: "You're ready. Start a new video with `/engage <idea>`."
   Don't commit anything else, and don't change CLAUDE.md, the skill or LESSONS.md during setup.
