# ClaimLens - Test Runner Script
# Run this with: .\test.ps1

$pythonPath = "$env:USERPROFILE\Miniconda3\envs\claimlens\python.exe"

Write-Host "🧪 Running ClaimLens tests..." -ForegroundColor Cyan

if (-not (Test-Path $pythonPath)) {
    Write-Host "❌ Python environment not found!" -ForegroundColor Red
    exit 1
}

Write-Host "Running pytest..." -ForegroundColor Yellow
& $pythonPath -m pytest -v
