# Generates the starter Listening recordings with neural voices (Kokoro, via sherpa-onnx). Run from the project folder:
#   .\scripts\generate-audio.ps1
# First run downloads ~320 MB (voice model) and installs a few Python packages into tools\venv. It is safe to re-run.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$python = $null
foreach ($candidate in @('py -3', 'python', 'python3')) {
  try { $v = & cmd /c "$candidate --version 2>&1"; if ($v -match 'Python 3\.(9|1\d)') { $python = $candidate; break } } catch {}
}
if (-not $python) { throw 'Python 3.9+ was not found. Install it from https://www.python.org/downloads/ (tick "Add python.exe to PATH"), then run this script again.' }

$venv = Join-Path $root 'tools\venv'
if (-not (Test-Path "$venv\Scripts\python.exe")) {
  Write-Host 'Creating Python environment…'
  & cmd /c "$python -m venv `"$venv`""
}
$py = "$venv\Scripts\python.exe"
& $py -m pip install --quiet --upgrade pip
& $py -m pip install --quiet "sherpa-onnx==1.12.40" numpy soundfile

$modelDir = Join-Path $root 'tools\voices\kokoro-en-v0_19'
if (-not (Test-Path "$modelDir\model.onnx")) {
  New-Item -ItemType Directory -Force (Join-Path $root 'tools\voices') | Out-Null
  $archive = Join-Path $root 'tools\voices\kokoro-en-v0_19.tar.bz2'
  Write-Host 'Downloading the voice model (about 320 MB)…'
  Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-en-v0_19.tar.bz2' -OutFile $archive
  tar -xjf $archive -C (Join-Path $root 'tools\voices')
  Remove-Item $archive
}

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
  Write-Warning 'ffmpeg was not found, so WAV files (about 6x larger) will be written instead of MP3. Install it with: winget install Gyan.FFmpeg'
}
& $py (Join-Path $root 'scripts\generate_audio.py') --model-dir $modelDir @args
Write-Host 'Done. Restart npm run dev if it is running. Recordings uploaded by an administrator are never touched.'
