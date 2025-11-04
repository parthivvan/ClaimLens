# ClaimLens Frontend - Create Project Structure
# This script creates all necessary folders for the project

Write-Host "📁 Creating Project Structure..." -ForegroundColor Cyan
Write-Host "==============================`n" -ForegroundColor Cyan

$frontendPath = Join-Path $PSScriptRoot "src"

$folders = @(
    "components",
    "components\ui",
    "components\layout",
    "components\forms",
    "components\shared",
    "pages",
    "pages\auth",
    "pages\customer",
    "pages\admin",
    "services",
    "hooks",
    "types",
    "utils",
    "config",
    "assets",
    "assets\images",
    "assets\icons"
)

foreach ($folder in $folders) {
    $fullPath = Join-Path $frontendPath $folder
    if (!(Test-Path $fullPath)) {
        New-Item -ItemType Directory -Path $fullPath -Force | Out-Null
        Write-Host "✓ Created: $folder" -ForegroundColor Green
    } else {
        Write-Host "○ Already exists: $folder" -ForegroundColor Yellow
    }
}

Write-Host "`n✅ Project structure created successfully!" -ForegroundColor Green
Write-Host "`n📋 Next: Run .\phase2-start.ps1 to begin Phase 2 (Authentication)" -ForegroundColor Yellow
