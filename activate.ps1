# ClaimLens - Conda Environment Activation Script
# Run this script with: .\activate.ps1

Write-Host "🚀 Activating ClaimLens conda environment..." -ForegroundColor Cyan

# Method 1: Try using conda command if initialized
try {
    & conda activate claimlens
    Write-Host "✅ Environment 'claimlens' activated!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Python version:" -ForegroundColor Yellow
    python --version
    Write-Host ""
    Write-Host "To run the app:" -ForegroundColor Yellow
    Write-Host "  python app.py" -ForegroundColor White
    Write-Host ""
    Write-Host "To run tests:" -ForegroundColor Yellow
    Write-Host "  python -m pytest" -ForegroundColor White
}
catch {
    # Method 2: Fallback - use direct path
    Write-Host "⚠️  Conda not initialized. Using direct path method..." -ForegroundColor Yellow
    
    $condaPath = "$env:USERPROFILE\Miniconda3\envs\claimlens\python.exe"
    
    if (Test-Path $condaPath) {
        Write-Host "✅ Python found at: $condaPath" -ForegroundColor Green
        Write-Host ""
        Write-Host "To run commands, use:" -ForegroundColor Yellow
        Write-Host "  & '$condaPath' app.py" -ForegroundColor White
        Write-Host "  & '$condaPath' -m pytest" -ForegroundColor White
        Write-Host ""
        Write-Host "TIP: Restart PowerShell to enable 'conda' command" -ForegroundColor Cyan
    }
    else {
        Write-Host "❌ Environment not found. Please create it first." -ForegroundColor Red
    }
}
