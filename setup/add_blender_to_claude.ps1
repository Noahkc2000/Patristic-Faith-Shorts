<#
  Connect the Claude desktop app to Blender (BlenderMCP / "MCP for Blender") - the one step of setup_windows.ps1 that
  needs your OK. It adds a "blender" entry to the Claude app's settings file and keeps a .bak copy of the old file.

  HOW TO RUN (paste into PowerShell):
    powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\OneDrive\Documents\Desktop\ApostolicFaith3D\setup\add_blender_to_claude.ps1"
  Then fully quit Claude (system tray icon, bottom-right -> right-click -> Quit) and open it again.
#>
$ErrorActionPreference = 'Stop'
$Root    = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Report  = Join-Path $Root 'setup\machine_report.txt'
# The Microsoft Store version of Claude keeps its settings inside its own package folder, not in %APPDATA%\Claude
$store = Get-ChildItem "$env:LOCALAPPDATA\Packages\Claude_*\LocalCache\Roaming\Claude" -Directory -ErrorAction SilentlyContinue | Select-Object -First 1
$cfgPath = if ($store) { Join-Path $store.FullName 'claude_desktop_config.json' } else { Join-Path $env:APPDATA 'Claude\claude_desktop_config.json' }
Write-Host "Claude settings file: $cfgPath"
$uvx = (Get-Command uvx -ErrorAction SilentlyContinue).Source
if (-not $uvx) { $uvx = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Links\uvx.exe","$env:USERPROFILE\.local\bin\uvx.exe" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName }
if (-not $uvx) { throw 'uvx not found - run setup_windows.ps1 first (it installs uv).' }

New-Item -ItemType Directory -Force -Path (Split-Path $cfgPath) | Out-Null
if (Test-Path $cfgPath) {
  Copy-Item $cfgPath "$cfgPath.bak" -Force
  $raw = Get-Content $cfgPath -Raw
  $cfg = if ($raw.Trim()) { $raw | ConvertFrom-Json } else { [pscustomobject]@{} }
} else { $cfg = [pscustomobject]@{} }
if (-not $cfg.PSObject.Properties['mcpServers']) { $cfg | Add-Member mcpServers ([pscustomobject]@{}) }
$entry = [pscustomobject]@{ command = $uvx; args = @('mcp-for-blender') }
if ($cfg.mcpServers.PSObject.Properties['blender']) { $cfg.mcpServers.blender = $entry } else { $cfg.mcpServers | Add-Member blender $entry }
[IO.File]::WriteAllText($cfgPath, ($cfg | ConvertTo-Json -Depth 10), (New-Object Text.UTF8Encoding $false))   # no BOM
$msg = "CLAUDE DESKTOP: added 'blender' server ($uvx mcp-for-blender); backup at $cfgPath.bak"
Add-Content -Path $Report -Value $msg -Encoding UTF8
Write-Host $msg -ForegroundColor Green
Write-Host "Now fully quit Claude from the system tray (bottom-right icon -> Quit) and open it again." -ForegroundColor Yellow
Read-Host 'Press Enter to close'
