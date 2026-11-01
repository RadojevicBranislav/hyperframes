# Set up the ClaudeAnimationBase kit inside a video project.
#   powershell -File setup-clawd.ps1 -Project video-projects\<name> -Duration 30.0333 [-Scene tv] [-Bpm 120]
# Clones https://github.com/JohnHeibel/ClaudeAnimationBase into <Project>\clawd-base (pinned to the commit this skill
# was written against), installs its npm deps, writes src/config.js, copies the example scene as the starting point and
# points studio.html at it. Prints the browser path to pass to render.mjs as --chrome=.
param(
  [Parameter(Mandatory = $true)][string]$Project,
  [Parameter(Mandatory = $true)][double]$Duration,   # exact length of the cut speaker video in seconds (frames / 30)
  [string]$Scene = 'scene',                           # new scene file name, src/scenes/<Scene>.js
  [int]$Bpm = 120,
  [string]$Commit = '0ac8bf2'
)
$ErrorActionPreference = 'Stop'
$skill = Split-Path -Parent $PSScriptRoot
$base = Join-Path $Project 'clawd-base'

if (-not (Test-Path $base)) {
  git clone https://github.com/JohnHeibel/ClaudeAnimationBase.git $base
  git -C $base checkout $Commit
}
Push-Location $base
try {
  if (-not (Test-Path 'node_modules')) { npm install }
  $cfg = "const PROJECT = { duration: $Duration, bpm: $Bpm, offset: 0 };"
  # read/write as UTF-8 without BOM (Windows PowerShell 5.1 Get-Content/Set-Content would use ANSI)
  $utf8 = New-Object System.Text.UTF8Encoding($false)
  $cfgPath = Join-Path (Get-Location) 'src/config.js'
  [IO.File]::WriteAllText($cfgPath, ([IO.File]::ReadAllText($cfgPath) -replace 'const PROJECT = \{[^}]*\};', $cfg), $utf8)

  $dest = "src/scenes/$Scene.js"
  if (-not (Test-Path $dest)) { Copy-Item (Join-Path $skill 'assets/scenes/tv-example.js') $dest }
  $htmlPath = Join-Path (Get-Location) 'studio.html'
  [IO.File]::WriteAllText($htmlPath, ([IO.File]::ReadAllText($htmlPath) -replace 'src/scenes/[\w\-]+\.js', "src/scenes/$Scene.js"), $utf8)
} finally { Pop-Location }

$browsers = @(
  'C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe',
  'C:\Program Files\Google\Chrome\Application\chrome.exe'
) | Where-Object { Test-Path $_ }
Write-Host "kit ready: $base  (scene src/scenes/$Scene.js, duration $Duration s)"
Write-Host "render with:  node render.mjs --chrome=`"$($browsers | Select-Object -First 1)`" --fps=30 ..."
