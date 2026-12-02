# BlenderMCP ("MCP for Blender") — set-up walkthrough (Windows)

BlenderMCP lets Claude look at and build inside your open Blender: it can add objects, change materials, take viewport
screenshots and download free CC0 assets from Poly Haven. It is third-party software (github.com/ahujasid/blender-mcp,
MIT licence); the add-on runs a small server on your own computer (port 9876, localhost only).

Already done by `setup/setup_windows.ps1`: uv installed, `addon.py` downloaded to `tools\blender-mcp\addon.py`,
`claude mcp add blender uvx mcp-for-blender` (for Claude Code in a terminal).

## 1. Install Blender 5.2 LTS (once)
Paste into PowerShell:
```
powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\OneDrive\Documents\Desktop\ApostolicFaith3D\setup\install_blender.ps1"
```

## 2. Install the add-on in Blender (once)
1. Start **Blender 5.2 LTS** from the Start menu.
2. Top menu **Edit → Preferences…** → left column **Add-ons**.
3. Top-right of that page, click the small **down-arrow (˅)** → **Install from Disk…**
4. Go to `Documents\Desktop\ApostolicFaith3D\tools\blender-mcp\`, pick **addon.py**, click **Install from Disk**.
5. In the list, tick the box next to **Interface: MCP for Blender** (type "MCP" in the search box if you can't see it).
6. Close the Preferences window (Blender saves it automatically).

## 3. Turn it on (each time you want Claude to use Blender)
1. Hover the mouse over the big 3D view and press **N** — a side panel opens on the right.
2. Click the tab **MCP for Blender** on the edge of that panel.
3. Under **Asset Libraries**, tick **Poly Haven** (free CC0 HDRIs, textures, models — no account needed).
4. Under **AI Model Generation**, make sure **Hyper3D Rodin is OFF** (unticked). Leave the other AI generators off too
   (we only use CC0 assets — BLENDER_PRO_PIPELINE.md Part 0.1.4).
5. Click **Connect to MCP server**. It should change to **"Connected on localhost:9876"**.

## 4. Let the Claude app reach it (once)
For Claude in the **desktop app / claude.ai chat** to use Blender, the app needs a `blender` entry in its settings file.
`setup_windows.ps1` asks "Add it now? Type Y" — answer **Y**. (If you closed that window, just run setup_windows.ps1 again.)
Then **fully quit Claude** (right-click its icon in the system tray, bottom-right → Quit) and open it again.

## Rules we follow with it
* Only one Blender MCP connection at a time (Claude Desktop OR Claude Code, not both).
* Save your Blender file before asking Claude to run code in it.
* Poly Haven downloads can freeze Blender for a moment — ask for 1k/2k textures for tests, 4k only for hero close-ups.
* Live building + screenshots happen through BlenderMCP; final renders always run headless from the scripts in
  `blender/scripts/` so they are repeatable.
* Every downloaded asset gets a line in `blender/LICENSES.md` (CC0 only).
