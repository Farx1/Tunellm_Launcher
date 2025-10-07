# Script de build pour toutes les plateformes (PowerShell)
# Usage: .\build-all.ps1

param(
    [switch]$SkipTests
)

Write-Host "🚀 Building Tunellm Launcher for all platforms..." -ForegroundColor Green

# Vérifier les prérequis
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ npm is not installed" -ForegroundColor Red
    exit 1
}

if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
    Write-Host "❌ cargo is not installed" -ForegroundColor Red
    exit 1
}

# Installer les dépendances
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
npm install

# Tests (optionnel)
if (-not $SkipTests) {
    Write-Host "🧪 Running tests..." -ForegroundColor Yellow
    npm test
}

# Build pour Windows
Write-Host "🪟 Building for Windows..." -ForegroundColor Yellow
npm run tauri build -- --target x86_64-pc-windows-msvc

Write-Host "✅ Build completed successfully!" -ForegroundColor Green
Write-Host "📁 Check src-tauri/target/release/bundle/ for the built packages" -ForegroundColor Cyan
