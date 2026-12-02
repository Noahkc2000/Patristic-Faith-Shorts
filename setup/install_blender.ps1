<#
  Install Blender 5.2 LTS (portable, no admin rights needed) + check which GPU Cycles can use.

  HOW TO RUN (paste into PowerShell):
    powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\OneDrive\Documents\Desktop\ApostolicFaith3D\setup\install_blender.ps1"

  It downloads the newest 5.2.x "Windows portable (.zip)" from download.blender.org (the official Blender server),
  unpacks it to  %LOCALAPPDATA%\Programs\Blender Foundation\Blender 5.2  , adds a Start-menu shortcut "Blender 5.2 LTS",
  and appends the version + Cycles GPU check to setup\machine_report.txt.  Safe to run again.
#>
$ErrorActionPreference = 'Stop'
$Root   = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Report = Join-Path $Root 'setup\machine_report.txt'
$Dest   = Join-Path $env:LOCALAPPDATA 'Programs\Blender Foundation\Blender 5.2'
function Log($m) { Write-Host $m; Add-Content -Path $Report -Value $m -Encoding UTF8 }
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

Write-Host "`n==> Finding the newest Blender 5.2 LTS release" -ForegroundColor Cyan
$index = (Invoke-WebRequest 'https://download.blender.org/release/Blender5.2/' -UseBasicParsing).Content
$zips = [regex]::Matches($index, 'blender-(5\.2\.\d+)-windows-x64\.zip') | ForEach-Object { $_.Groups[1].Value } | Sort-Object { [version]$_ } -Unique
$ver = $zips | Select-Object -Last 1
if (-not $ver) { throw 'Could not find a Blender 5.2 Windows zip on download.blender.org' }
$zipName = "blender-$ver-windows-x64.zip"
$url = "https://download.blender.org/release/Blender5.2/$zipName"
$tmp = Join-Path $env:TEMP $zipName

$exe = Join-Path $Dest 'blender.exe'
if ((Test-Path $exe) -and ((& $exe --version 2>$null | Select-Object -First 1) -match [regex]::Escape($ver))) {
  Write-Host "Blender $ver is already installed."
} else {
  Write-Host "==> Downloading $zipName (about 400 MB)" -ForegroundColor Cyan
  $ProgressPreference = 'SilentlyContinue'                     # makes Invoke-WebRequest much faster
  Invoke-WebRequest $url -OutFile $tmp -UseBasicParsing
  # check the download against Blender's published SHA-256
  try {
    $sums = (Invoke-WebRequest "https://download.blender.org/release/Blender5.2/blender-$ver.sha256" -UseBasicParsing).Content
    $want = ([regex]::Match($sums, "([0-9a-f]{64})\s+\*?$([regex]::Escape($zipName))")).Groups[1].Value
    $have = (Get-FileHash $tmp -Algorithm SHA256).Hash.ToLower()
    if ($want -and $want -ne $have) { throw "Checksum mismatch for $zipName" }
    if ($want) { Write-Host 'Checksum OK.' }
  } catch { if ($_.Exception.Message -like 'Checksum mismatch*') { throw } else { Write-Host '(checksum file not found - skipped)' } }
  Write-Host '==> Unpacking' -ForegroundColor Cyan
  $unz = Join-Path $env:TEMP "blender-$ver-unzip"
  if (Test-Path $unz) { Remove-Item $unz -Recurse -Force }
  Expand-Archive $tmp -DestinationPath $unz
  $inner = Get-ChildItem $unz -Directory | Select-Object -First 1
  New-Item -ItemType Directory -Force -Path (Split-Path $Dest) | Out-Null
  if (Test-Path $Dest) { Rename-Item $Dest "$Dest.old-$(Get-Date -Format yyyyMMddHHmmss)" }
  Move-Item $inner.FullName $Dest
  Remove-Item $tmp -Force
}

# Start-menu shortcut
$lnk = Join-Path ([Environment]::GetFolderPath('Programs')) 'Blender 5.2 LTS.lnk'
$sh = New-Object -ComObject WScript.Shell
$s = $sh.CreateShortcut($lnk); $s.TargetPath = $exe; $s.WorkingDirectory = $Dest; $s.Save()

Log "BLENDER: $((& $exe --version 2>$null | Select-Object -First 1))  ($exe)"

Write-Host "`n==> Asking Blender which GPU backends Cycles can use" -ForegroundColor Cyan
$py = @'
import bpy
p = bpy.context.preferences.addons["cycles"].preferences
out = []
for kind in ("OPTIX", "CUDA", "HIP", "ONEAPI"):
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
$tmpPy = Join-Path $env:TEMP 'afa_cycles_check.py'
[IO.File]::WriteAllText($tmpPy, $py, (New-Object Text.UTF8Encoding $false))
$ErrorActionPreference = 'Continue'
$line = (& $exe -b --factory-startup --python $tmpPy 2>$null) | Select-String 'CYCLES_GPU'
Log "$line"
Write-Host "`nDONE. Start Blender from the Start menu: 'Blender 5.2 LTS'. Then go back to the Claude chat." -ForegroundColor Green
Read-Host 'Press Enter to close'
