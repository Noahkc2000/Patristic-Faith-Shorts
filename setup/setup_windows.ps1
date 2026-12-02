<#
  Apostolic Faith Animated - one-time Windows setup (BLENDER_PRO_PIPELINE.md Part 0)

  HOW TO RUN (paste this one line into PowerShell; Start menu -> type "PowerShell" -> Enter):
    powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\OneDrive\Documents\Desktop\ApostolicFaith3D\setup\setup_windows.ps1"

  What it does (each step prints what it is doing; Windows may ask "Allow changes?" - click Yes):
    1. Writes a hardware report (OS, CPU, RAM, GPU + VRAM, free disk) to setup\machine_report.txt
    2. Installs Git (if missing), Blender 5.2 LTS and uv with winget (Microsoft's built-in installer)
    3. Puts the GitHub project into this folder (git clone)
    4. Lists which GPU backends Blender's Cycles can use (OptiX / CUDA / HIP / oneAPI)
    5. BlenderMCP: downloads addon.py, runs "claude mcp add" (if Claude Code is installed) and, only if you
       type Y, adds the "blender" server to the Claude desktop app's config (a .bak copy is kept)
  It never deletes anything. Safe to run again.
#>
$ErrorActionPreference = 'Continue'
$Root    = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)   # ...\ApostolicFaith3D
$Repo    = 'https://github.com/Noahkc2000/Patristic-Faith-Shorts'
$Report  = Join-Path $Root 'setup\machine_report.txt'
New-Item -ItemType Directory -Force -Path (Join-Path $Root 'setup') | Out-Null
function Say($m)  { Write-Host "`n==> $m" -ForegroundColor Cyan }
function Log($m)  { Write-Host $m; Add-Content -Path $Report -Value $m -Encoding UTF8 }
function Refresh-Path { $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User') }

Set-Content -Path $Report -Value "MACHINE REPORT  $(Get-Date -Format 'yyyy-MM-dd HH:mm')" -Encoding UTF8

# ---------------------------------------------------------------- 1. hardware
Say 'Step 1/5: checking your hardware'
$os  = Get-CimInstance Win32_OperatingSystem
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$ram = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB, 1)
Log "OS:   $($os.Caption) $($os.Version) build $($os.BuildNumber) ($($os.OSArchitecture))"
Log "CPU:  $($cpu.Name.Trim())  - $($cpu.NumberOfCores) cores / $($cpu.NumberOfLogicalProcessors) threads"
Log "RAM:  $ram GB"
# Win32_VideoController caps VRAM at 4 GB, so read the real size from the registry
$gpuKeys = Get-ChildItem 'HKLM:\SYSTEM\ControlSet001\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}' -ErrorAction SilentlyContinue |
           Where-Object { $_.PSChildName -match '^\d{4}$' }
$seen = @{}
foreach ($k in $gpuKeys) {
  $p = Get-ItemProperty $k.PSPath -ErrorAction SilentlyContinue
  if (-not $p.DriverDesc -or $seen[$p.DriverDesc]) { continue }
  $seen[$p.DriverDesc] = $true
  $bytes = $p.'HardwareInformation.qwMemorySize'
  if (-not $bytes) { $bytes = $p.'HardwareInformation.MemorySize' }
  if ($bytes -is [byte[]]) { $bytes = [BitConverter]::ToUInt64(($bytes + (New-Object byte[] 8))[0..7], 0) }
  $vram = if ($bytes) { '{0:N1} GB' -f ($bytes / 1GB) } else { 'unknown (shared memory)' }
  Log "GPU:  $($p.DriverDesc)  - VRAM $vram  - driver $($p.DriverVersion) ($($p.DriverDate))"
}
Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | ForEach-Object {
  Log ("DISK: {0} free {1:N0} GB of {2:N0} GB" -f $_.DeviceID, ($_.FreeSpace/1GB), ($_.Size/1GB))
}
Log "FOLDER: $Root"
if ($Root -match 'OneDrive') { Log 'NOTE: this folder is inside OneDrive (renders will sync to the cloud; see CLAUDE.md note).' }

# ---------------------------------------------------------------- 2. installs
Say 'Step 2/5: installing Git, Blender 5.2 LTS and uv (this can take a few minutes)'
if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
  Log 'ERROR: winget is missing. Install "App Installer" from the Microsoft Store, then run this script again.'
} else {
  $wg = @('--accept-package-agreements','--accept-source-agreements','--silent','-e')
  if (-not (Get-Command git -ErrorAction SilentlyContinue)) { winget install --id Git.Git @wg; Refresh-Path }

  # Blender 5.2 LTS: try the LTS package id first, then the newest 5.2.x of the main package
  $blenderOk = $false
  winget show --id BlenderFoundation.Blender.LTS.5.2 -e --accept-source-agreements *> $null
  if ($LASTEXITCODE -eq 0) { winget install --id BlenderFoundation.Blender.LTS.5.2 @wg; $blenderOk = ($LASTEXITCODE -eq 0) }
  if (-not $blenderOk) {
    $v = (winget show --id BlenderFoundation.Blender -e --versions --accept-source-agreements) -match '^\s*5\.2\.\d+\s*$' |
         ForEach-Object { [version]$_.Trim() } | Sort-Object -Descending | Select-Object -First 1
    if ($v) { winget install --id BlenderFoundation.Blender --version "$v" @wg; $blenderOk = ($LASTEXITCODE -eq 0) }
  }
  if (-not $blenderOk) { Log 'WARNING: winget could not install Blender 5.2 LTS. Download it from https://www.blender.org/download/lts/5-2/' }

  if (-not (Get-Command uv -ErrorAction SilentlyContinue)) { winget install --id astral-sh.uv @wg }
  Refresh-Path
}
$blenderExe = (Get-ChildItem "$env:ProgramFiles\Blender Foundation\Blender 5.2*\blender.exe" -ErrorAction SilentlyContinue |
               Sort-Object FullName -Descending | Select-Object -First 1).FullName
if ($blenderExe) {
  $bv = (& $blenderExe --version 2>$null | Select-Object -First 1)
  Log "BLENDER: $bv  ($blenderExe)"
} else { Log 'BLENDER: not found in Program Files' }
$uvx = (Get-Command uvx -ErrorAction SilentlyContinue).Source
if (-not $uvx) { $uvx = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Links\uvx.exe","$env:USERPROFILE\.local\bin\uvx.exe" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName }
Log "UV:   $(if ($uvx) { (& $uvx --version) + "  ($uvx)" } else { 'not found' })"

# ---------------------------------------------------------------- 3. project
Say 'Step 3/5: putting the GitHub project into this folder'
if (Get-Command git -ErrorAction SilentlyContinue) {
  Push-Location $Root
  if (-not (Test-Path (Join-Path $Root '.git'))) {
    git init -q; git remote add origin $Repo
  }
  git fetch -q origin
  $branch = (git remote show origin | Select-String 'HEAD branch' | ForEach-Object { ($_ -split ':')[1].Trim() })
  if (-not $branch) { $branch = 'main' }
  git checkout -q -f -B $branch "origin/$branch"
  git branch -q --set-upstream-to "origin/$branch" $branch 2>$null
  Log "GIT:  $(git log -1 --format='%h %s')"
  Pop-Location
} else { Log 'GIT: not installed - project not cloned' }

# ---------------------------------------------------------------- 4. Cycles GPU check
Say 'Step 4/5: asking Blender which GPU backends it can use'
if ($blenderExe) {
  $py = @'
import bpy
p = bpy.context.preferences.addons["cycles"].preferences
out = []
for kind in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
    try:
        p.compute_device_type = kind
    except TypeError:
        continue
    p.refresh_devices()
    devs = [d.name for d in p.devices if d.type == kind]
    if devs:
        out.append(kind + ": " + ", ".join(devs))
print("CYCLES_GPU: " + (" | ".join(out) if out else "none (CPU only)"))
'@
  $tmp = Join-Path $env:TEMP 'afa_cycles_check.py'; [IO.File]::WriteAllText($tmp, $py, (New-Object Text.UTF8Encoding $false))
  $line = (& $blenderExe -b --factory-startup --python $tmp 2>$null) | Select-String 'CYCLES_GPU'
  Log "$line"
}

# ---------------------------------------------------------------- 5. BlenderMCP
Say 'Step 5/5: BlenderMCP (github.com/ahujasid/blender-mcp, now called "MCP for Blender")'
$addonDir = Join-Path $Root 'tools\blender-mcp'
New-Item -ItemType Directory -Force -Path $addonDir | Out-Null
try {
  Invoke-WebRequest 'https://raw.githubusercontent.com/ahujasid/blender-mcp/main/addon.py' -OutFile (Join-Path $addonDir 'addon.py') -UseBasicParsing
  Log "ADDON: downloaded to $addonDir\addon.py"
} catch { Log "ADDON: download failed ($($_.Exception.Message))" }

if (Get-Command claude -ErrorAction SilentlyContinue) {
  claude mcp add blender -- uvx mcp-for-blender
  Log 'CLAUDE CODE: ran "claude mcp add blender uvx mcp-for-blender"'
} else { Log 'CLAUDE CODE: CLI not installed (skipped "claude mcp add")' }

$cfgPath = Join-Path $env:APPDATA 'Claude\claude_desktop_config.json'
Write-Host "`nThe Claude desktop app needs a 'blender' entry in its settings file so Claude can drive Blender from your chats." -ForegroundColor Yellow
Write-Host "File: $cfgPath  (a backup copy is saved first)" -ForegroundColor Yellow
$ans = Read-Host 'Add it now? Type Y and press Enter (anything else skips)'
if ($ans -match '^[Yy]') {
  New-Item -ItemType Directory -Force -Path (Split-Path $cfgPath) | Out-Null
  $cfg = if (Test-Path $cfgPath) { Copy-Item $cfgPath "$cfgPath.bak" -Force; Get-Content $cfgPath -Raw | ConvertFrom-Json } else { [pscustomobject]@{} }
  if (-not $cfg.PSObject.Properties['mcpServers']) { $cfg | Add-Member mcpServers ([pscustomobject]@{}) }
  $cmd = if ($uvx) { $uvx } else { 'uvx' }
  $entry = [pscustomobject]@{ command = $cmd; args = @('mcp-for-blender') }
  if ($cfg.mcpServers.PSObject.Properties['blender']) { $cfg.mcpServers.blender = $entry } else { $cfg.mcpServers | Add-Member blender $entry }
  [IO.File]::WriteAllText($cfgPath, ($cfg | ConvertTo-Json -Depth 10), (New-Object Text.UTF8Encoding $false))   # no BOM
  Log "CLAUDE DESKTOP: added 'blender' server ($cmd mcp-for-blender); backup at $cfgPath.bak"
} else { Log 'CLAUDE DESKTOP: skipped by user' }

Say 'ALL DONE. Go back to the Claude chat and type: setup finished'
Write-Host "Report saved to $Report"
Read-Host 'Press Enter to close'
