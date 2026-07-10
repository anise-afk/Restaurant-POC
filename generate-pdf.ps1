# Generate MUST POC Walkthrough PDF using Microsoft Edge or Chrome (headless)
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$htmlPath = Join-Path $projectRoot "walkthrough.html"
$pdfPath = Join-Path $projectRoot "docs\MUST-POC-Walkthrough.pdf"
$docsDir = Join-Path $projectRoot "docs"

if (-not (Test-Path $docsDir)) {
  New-Item -ItemType Directory -Path $docsDir | Out-Null
}

if (-not (Test-Path $htmlPath)) {
  Write-Error "walkthrough.html not found at $htmlPath"
  exit 1
}

$edgePaths = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "${env:ProgramFiles}\Microsoft\Edge\Application\msedge.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles}\Google\Chrome\Application\chrome.exe"
)

$browser = $edgePaths | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $browser) {
  Write-Error "Neither Edge nor Chrome found. Open walkthrough.html and use Print > Save as PDF instead."
  exit 1
}

# Use file URI with forward slashes for reliable headless loading
$resolved = (Resolve-Path $htmlPath).Path -replace '\\', '/'
$fileUri = "file:///$($resolved -replace ' ', '%20')"

Write-Host "Generating PDF from walkthrough.html..."
Write-Host "Browser: $browser"
Write-Host "Output:  $pdfPath"

& $browser `
  --headless=new `
  --disable-gpu `
  --no-sandbox `
  --no-pdf-header-footer `
  --virtual-time-budget=10000 `
  --print-to-pdf="$pdfPath" `
  "$fileUri" 2>&1 | Out-Null

Start-Sleep -Seconds 2

if (Test-Path $pdfPath) {
  $size = (Get-Item $pdfPath).Length
  Write-Host "PDF created successfully ($([math]::Round($size / 1KB, 1)) KB)"
} else {
  Write-Error "PDF generation failed. Open walkthrough.html and use Ctrl+P > Save as PDF."
  exit 1
}
