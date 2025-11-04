# ClaimLens Frontend - Automated Setup Script
# Run this script to complete Phase 1 setup

Write-Host "🚀 ClaimLens Frontend - Phase 1 Setup" -ForegroundColor Cyan
Write-Host "======================================`n" -ForegroundColor Cyan

$frontendPath = "C:\Users\Parthiv Vanapalli\Desktop\ClaimLens 2 4-11-2025(2.50 am)\ClaimLens-main\claimlens-frontend"

# Navigate to frontend directory
Set-Location $frontendPath
Write-Host "📁 Working directory: $frontendPath`n" -ForegroundColor Yellow

# Step 1: Install core dependencies
Write-Host "📦 Step 1/5: Installing core dependencies..." -ForegroundColor Green
npm install react-router-dom axios jwt-decode zustand

# Step 2: Install form handling
Write-Host "`n📦 Step 2/5: Installing form handling libraries..." -ForegroundColor Green
npm install react-hook-form @hookform/resolvers zod

# Step 3: Install UI libraries
Write-Host "`n📦 Step 3/5: Installing UI libraries..." -ForegroundColor Green
npm install recharts react-dropzone react-hot-toast lucide-react

# Step 4: Install Tailwind CSS utilities
Write-Host "`n📦 Step 4/5: Installing Tailwind utilities..." -ForegroundColor Green
npm install class-variance-authority clsx tailwind-merge

# Step 5: Install dev dependencies
Write-Host "`n📦 Step 5/5: Installing dev dependencies..." -ForegroundColor Green
npm install -D tailwindcss postcss autoprefixer @types/node

# Initialize Tailwind CSS
Write-Host "`n🎨 Initializing Tailwind CSS..." -ForegroundColor Green
npx tailwindcss init -p

Write-Host "`n✅ Phase 1 Setup Complete!" -ForegroundColor Green
Write-Host "=========================`n" -ForegroundColor Green

Write-Host "📋 Next Steps:" -ForegroundColor Yellow
Write-Host "1. Configure Tailwind CSS (run: .\phase1-configure.ps1)"
Write-Host "2. Set up project structure"
Write-Host "3. Create environment variables"
Write-Host "`nOr run the automated configuration: .\phase1-configure.ps1`n"
