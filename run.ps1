# ClaimLens - Quick Run Script (No conda activation needed)
# Run this with: .\run.ps1

$pythonPath = "$env:USERPROFILE\Miniconda3\envs\claimlens\python.exe"

Write-Host "🚀 Starting ClaimLens application..." -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path $pythonPath)) {
    Write-Host "❌ Python environment not found!" -ForegroundColor Red
    Write-Host "Please run setup first: .\setup.ps1" -ForegroundColor Yellow
    exit 1
}

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  Warning: .env file not found!" -ForegroundColor Yellow
    Write-Host "Please create .env with required variables:" -ForegroundColor Yellow
    Write-Host "  - MONGODB_URI" -ForegroundColor White
    Write-Host "  - GEMINI_API_KEY" -ForegroundColor White
    Write-Host "  - JWT_SECRET" -ForegroundColor White
    Write-Host ""
}

Write-Host "Starting Flask server..." -ForegroundColor Green
& $pythonPath app.py
