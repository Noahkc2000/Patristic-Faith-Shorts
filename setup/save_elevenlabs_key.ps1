# Saves the ElevenLabs API key on THIS PC only (never in the repo, never in chat).
# The key is typed hidden, stored in %USERPROFILE%\.secrets\elevenlabs.key and as the user variable ELEVENLABS_API_KEY.
$sec = Read-Host "Paste your ElevenLabs API key (it stays hidden), then press Enter" -AsSecureString
$key = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)).Trim()
if ($key.Length -lt 20) { Write-Host "That looks too short - run this again." -ForegroundColor Red; exit 1 }
if (-not $key.StartsWith("sk_")) { Write-Host "That is the key's ID, not the key. A real key starts with sk_ (ElevenLabs shows it only once, when you create the key). Make a new key and paste that." -ForegroundColor Red; exit 1 }
$dir = Join-Path $env:USERPROFILE ".secrets"
New-Item -ItemType Directory -Force $dir | Out-Null
Set-Content -Path (Join-Path $dir "elevenlabs.key") -Value $key -NoNewline -Encoding ascii
[Environment]::SetEnvironmentVariable("ELEVENLABS_API_KEY", $key, "User")
try {
  $r = Invoke-RestMethod -Uri "https://api.elevenlabs.io/v1/user/subscription" -Headers @{"xi-api-key" = $key}
  Write-Host ("Saved and working. Plan: {0}, characters left this month: {1}" -f $r.tier, ($r.character_limit - $r.character_count)) -ForegroundColor Green
} catch {
  Write-Host "Saved. (The quick check could not read your plan - that is fine if the key has no 'User' permission.)" -ForegroundColor Yellow
}
Write-Host "Done. You can close this tab and tell Claude 'key saved'."
