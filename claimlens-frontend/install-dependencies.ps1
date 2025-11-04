# ClaimLens Frontend - Complete Dependency Installation
# Run this script to install all required packages

Write-Host "📦 ClaimLens Frontend - Installing Dependencies" -ForegroundColor Cyan
Write-Host "===============================================`n" -ForegroundColor Cyan

$frontendPath = $PSScriptRoot
Set-Location $frontendPath

Write-Host "📁 Working directory: $frontendPath`n" -ForegroundColor Yellow

# Step 1: Core dependencies
Write-Host "Step 1/5: Installing core dependencies..." -ForegroundColor Green
npm install react-router-dom axios jwt-decode zustand
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install core dependencies" -ForegroundColor Red
    exit 1
}

# Step 2: Form handling
Write-Host "`nStep 2/5: Installing form handling libraries..." -ForegroundColor Green
npm install react-hook-form @hookform/resolvers zod
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install form libraries" -ForegroundColor Red
    exit 1
}

# Step 3: UI libraries
Write-Host "`nStep 3/5: Installing UI libraries..." -ForegroundColor Green
npm install recharts react-dropzone react-hot-toast lucide-react
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install UI libraries" -ForegroundColor Red
    exit 1
}

# Step 4: Tailwind utilities
Write-Host "`nStep 4/5: Installing Tailwind utilities..." -ForegroundColor Green
npm install class-variance-authority clsx tailwind-merge
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install Tailwind utilities" -ForegroundColor Red
    exit 1
}

# Step 5: Dev dependencies
Write-Host "`nStep 5/5: Installing dev dependencies..." -ForegroundColor Green
npm install -D tailwindcss postcss autoprefixer @types/node
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dev dependencies" -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ All Dependencies Installed Successfully!" -ForegroundColor Green
Write-Host "==========================================`n" -ForegroundColor Green

Write-Host "📊 Installed Packages:" -ForegroundColor Yellow
Write-Host "  ✓ react-router-dom  - Routing"
Write-Host "  ✓ axios             - HTTP client"
Write-Host "  ✓ jwt-decode        - JWT decoding"
Write-Host "  ✓ zustand           - State management"
Write-Host "  ✓ react-hook-form   - Form handling"
Write-Host "  ✓ zod               - Schema validation"
Write-Host "  ✓ recharts          - Charts"
Write-Host "  ✓ react-dropzone    - File upload"
Write-Host "  ✓ react-hot-toast   - Notifications"
Write-Host "  ✓ lucide-react      - Icons"
Write-Host "  ✓ tailwindcss       - Styling"
Write-Host "  ✓ @types/node       - Node types"

Write-Host "`n🚀 Ready to Start Development!" -ForegroundColor Green
Write-Host "================================`n" -ForegroundColor Green

Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host "1. Start development server: npm run dev"
Write-Host "2. Open browser: http://localhost:3000"
Write-Host "3. Begin Phase 2: Authentication setup`n"

Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "  - README.md              - Project overview"
Write-Host "  - SETUP_GUIDE.md         - Detailed setup guide"
Write-Host "  - PHASE1_COMPLETE.md     - Phase 1 summary"
Write-Host "  - FRONTEND_IMPLEMENTATION_PLAN.md - Full plan`n"

Write-Host "💡 Tip: Read PHASE1_COMPLETE.md for what's next!" -ForegroundColor Yellow
