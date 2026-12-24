# Compress the project demo videos for the web (npm run videos). Needs ffmpeg:
#   winget install Gyan.FFmpeg.Essentials
# Put a new recording at public/assets/projects/<project>/demo.mp4 and run it.
# Originals are moved to <repo>/video-originals/<project>.mp4 (git-ignored) and kept untouched.
# Output: public/assets/projects/<project>/demo.mp4, max 1920 px wide, H.264, no sound, fast start.
# Parts listed in scripts/video-cuts.json are left out.
# One project only: powershell -File scripts/compress-videos.ps1 -Only what2wear
# Anything still over 45 MB is redone with stronger compression.
param([string]$Repo = (Split-Path $PSScriptRoot -Parent), [string[]]$Only)

$ErrorActionPreference = 'Stop'
$bin = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages" -Recurse -Filter ffmpeg.exe | Select-Object -First 1 -ExpandProperty FullName
$originals = Join-Path $Repo 'video-originals'
New-Item -ItemType Directory -Force $originals | Out-Null
$limitMB = 45
$cuts = Get-Content (Join-Path $PSScriptRoot 'video-cuts.json') -Raw | ConvertFrom-Json

# The ffmpeg filter that leaves out the listed parts of a video and closes the gaps.
function Get-CutFilter([string]$name) {
  if (-not $cuts.$name) { return '' }
  $parts = $cuts.$name | ForEach-Object { "between(t,$($_[0]),$($_[1]))" }
  "select='not($($parts -join '+'))',setpts=N/30/TB,"
}

function Encode([string]$in, [string]$out, [int]$crf, [int]$width, [string]$cut) {
  & $bin -y -hide_banner -loglevel error -i $in `
    -vf "fps=30,${cut}scale='min($width,iw)':-2" -r 30 `
    -c:v libx264 -preset slow -crf $crf -pix_fmt yuv420p `
    -an -movflags +faststart $out
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed for $in" }
}

Get-ChildItem (Join-Path $Repo 'public\assets\projects') -Directory | Where-Object { -not $Only -or $Only -contains $_.Name } | ForEach-Object {
  $video = Join-Path $_.FullName 'demo.mp4'
  if (-not (Test-Path $video)) { return }
  $name = $_.Name
  $original = Join-Path $originals "$name.mp4"
  if (-not (Test-Path $original)) { Move-Item $video $original }   # keep the original once

  $attempts = @(@{crf = 26; width = 1920}, @{crf = 30; width = 1920}, @{crf = 30; width = 1600}, @{crf = 32; width = 1280})
  foreach ($a in $attempts) {
    Encode $original $video $a.crf $a.width (Get-CutFilter $name)
    $mb = (Get-Item $video).Length / 1MB
    "{0,-28} crf {1} width {2} -> {3,6:N1} MB" -f $name, $a.crf, $a.width, $mb
    if ($mb -le $limitMB) { break }
  }
}
'DONE'
