# ClaimLens - Database Seed Script
# Run this with: .\seed.ps1

$pythonPath = "$env:USERPROFILE\Miniconda3\envs\claimlens\python.exe"

Write-Host "🌱 Seeding ClaimLens database..." -ForegroundColor Cyan

if (-not (Test-Path $pythonPath)) {
    Write-Host "❌ Python environment not found!" -ForegroundColor Red
    exit 1
}

Write-Host "Running seed_data.py..." -ForegroundColor Yellow
& $pythonPath seed_data.py
