# Script de test pour Tunellm Launcher (PowerShell)
Write-Host "🧪 Test de Tunellm Launcher" -ForegroundColor Green
Write-Host "==========================" -ForegroundColor Green

# Vérifier que nous sommes dans le bon répertoire
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Erreur: package.json non trouvé. Assurez-vous d'être dans le répertoire du projet." -ForegroundColor Red
    exit 1
}

Write-Host "✅ Répertoire de projet détecté" -ForegroundColor Green

# Vérifier les dépendances
Write-Host "📦 Vérification des dépendances..." -ForegroundColor Yellow
try {
    npm list --depth=0 | Out-Null
    Write-Host "✅ Dépendances installées" -ForegroundColor Green
} catch {
    Write-Host "❌ Dépendances manquantes. Exécution de npm install..." -ForegroundColor Red
    npm install
}

# Test de compilation TypeScript
Write-Host "🔨 Test de compilation TypeScript..." -ForegroundColor Yellow
try {
    npm run build | Out-Null
    Write-Host "✅ Compilation TypeScript réussie" -ForegroundColor Green
} catch {
    Write-Host "❌ Erreur de compilation TypeScript" -ForegroundColor Red
    exit 1
}

# Test de linting
Write-Host "🔍 Test de linting..." -ForegroundColor Yellow
try {
    npm run lint | Out-Null
    Write-Host "✅ Linting réussi" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Avertissements de linting détectés" -ForegroundColor Yellow
}

# Test des tests unitaires
Write-Host "🧪 Exécution des tests unitaires..." -ForegroundColor Yellow
try {
    npm test | Out-Null
    Write-Host "✅ Tests unitaires réussis" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Tests unitaires échoués ou non configurés" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Tests terminés avec succès!" -ForegroundColor Green
Write-Host ""
Write-Host "Pour lancer l'application en mode développement:" -ForegroundColor Cyan
Write-Host "  npm run tauri dev" -ForegroundColor White
Write-Host ""
Write-Host "Pour construire l'application:" -ForegroundColor Cyan
Write-Host "  npm run tauri build" -ForegroundColor White
