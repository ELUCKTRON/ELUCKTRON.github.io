# Compress the project demo videos for the web (npm run videos). Needs ffmpeg:
#   winget install Gyan.FFmpeg.Essentials
# Put a new recording at public/assets/projects/<project>/demo.mp4 and run it.
# Originals are moved to <repo>/video-originals/<project>.mp4 (git-ignored) and kept untouched.
# Output: public/assets/projects/<project>/demo.mp4, max 1920 px wide, H.264, AAC, fast start.
# Anything still over 45 MB is redone with stronger compression.
param([string]$Repo = (Split-Path $PSScriptRoot -Parent))

$ErrorActionPreference = 'Stop'
$bin = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages" -Recurse -Filter ffmpeg.exe | Select-Object -First 1 -ExpandProperty FullName
$originals = Join-Path $Repo 'video-originals'
New-Item -ItemType Directory -Force $originals | Out-Null
$limitMB = 45

function Encode([string]$in, [string]$out, [int]$crf, [int]$width) {
  & $bin -y -hide_banner -loglevel error -i $in `
    -vf "scale='min($width,iw)':-2" -r 30 `
    -c:v libx264 -preset slow -crf $crf -pix_fmt yuv420p `
    -c:a aac -b:a 96k -movflags +faststart $out
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed for $in" }
}

Get-ChildItem (Join-Path $Repo 'public\assets\projects') -Directory | ForEach-Object {
  $video = Join-Path $_.FullName 'demo.mp4'
  if (-not (Test-Path $video)) { return }
  $name = $_.Name
  $original = Join-Path $originals "$name.mp4"
  if (-not (Test-Path $original)) { Move-Item $video $original }   # keep the original once

  $attempts = @(@{crf = 26; width = 1920}, @{crf = 30; width = 1920}, @{crf = 30; width = 1600}, @{crf = 32; width = 1280})
  foreach ($a in $attempts) {
    Encode $original $video $a.crf $a.width
    $mb = (Get-Item $video).Length / 1MB
    "{0,-28} crf {1} width {2} -> {3,6:N1} MB" -f $name, $a.crf, $a.width, $mb
    if ($mb -le $limitMB) { break }
  }
}
'DONE'
