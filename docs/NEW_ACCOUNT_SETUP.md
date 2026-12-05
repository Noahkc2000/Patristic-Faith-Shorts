# Setting up a second Claude account for the channel

This takes about 15–20 minutes. You do the clicking (steps 1–5). Then you type one command and Claude does the rest (step 6).

Your skills, rules, lessons and code are all in the GitHub project **Noahkc2000/Patristic-Faith-Shorts**, so the new
account gets everything automatically once it can open that project. Nothing has to be copied by hand.

---

## What YOU have to do (Claude can't do these)

### Step 1: Sign in to the new account
Open **claude.ai** (or the Claude app) and sign in with the NEW account.

### Step 2: Decide which GitHub login the new account will use
- **Easiest:** connect the SAME GitHub login you already use (Noahkc2000). Then it can save to the project straight away.
- **Using a different GitHub login?** First, signed in to GitHub as **Noahkc2000**, open the project → **Settings** →
  **Collaborators** → **Add people** → type the other login → it gets an email invite → accept it.
  (Without this it can read the project but can't save anything.)

### Step 3: Connect GitHub to the new Claude account
In the new account: open **Claude Code** (claude.ai/code) → it asks to connect GitHub → click **Connect** → sign in to
GitHub → when GitHub asks which repositories to allow, pick **Patristic-Faith-Shorts** → **Install / Save**.

### Step 4: Have your two keys ready (you'll paste them into a secure form in step 6, NOT into the chat)
- **ElevenLabs key** (voiceovers): elevenlabs.io → your profile → **API Keys**. It needs the
  **Text to Speech** and **Speech to Text** permissions.
- **Google AI Studio key** (AI images, optional): aistudio.google.com → **Get API key**.

You can make NEW keys for the second account. That's safer than reusing the old ones, and you can delete them any time.

### Step 5: Start a session on the project
In Claude Code, start a new session and choose the repository **Patristic-Faith-Shorts**.
Leave the environment as **Default**.

### Step 6: Type this command
```
/setup-account
```
Claude then does everything in the next section. Two small forms will pop up asking for your keys. Paste each key there,
never in the chat.

### Step 7 (optional): Blender on your laptop
Only if you want the new account to control the Blender on your laptop (most videos don't need it):
open the Claude desktop app signed in as the NEW account → **Settings → Extensions → Advanced settings → Install
extension** → pick `setup/mcp-for-blender-1.0.2.mcpb` from the project. Then in Blender press **N** → "MCP for Blender"
tab → **Connect**. Full steps are in `setup/BLENDERMCP.md`.

---

## What CLAUDE does by itself after `/setup-account`
1. Checks that it can read the project AND save to it (a tiny test save).
2. Installs the video tools: Remotion (`npm install`), Python helpers, ffmpeg, Rhubarb lip sync, and 3D Blender (`bpy`).
3. Downloads the FilmCow sound-effects library (free, about 2 GB).
4. Asks you for the ElevenLabs and Google keys through the secure form, then tests that each one works.
5. Renders a test thumbnail to prove that everything draws correctly.
6. Offers to save a "setup script" so every future session starts with the tools already installed. You click **Allow**.
7. Gives you a checklist showing what worked and what still needs you.

## Good to know
- **Past chats don't move over.** Everything important from them is already written into the project files
  (CLAUDE.md, the skill, LESSONS.md), which the new account reads every time.
- **Finished videos aren't in GitHub** (they're too big). Keep the copies you downloaded from the chats.
  Voiceovers ARE in the project, so either account can re-render a video.
- **Don't work on the same video in both accounts at the same time.** They save to the same project and could
  overwrite each other. Working on different videos at the same time is fine.
- **Corrections you give either account** get saved to the project, so the other account learns them too.
