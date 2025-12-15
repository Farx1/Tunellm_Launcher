# Script d'installation automatique d'Ollama pour Windows
# Exécuter en tant qu'administrateur

Write-Host "=== Installation d'Ollama pour Tunellm Launcher ===" -ForegroundColor Green

# Vérifier si Ollama est déjà installé
try {
    $ollamaVersion = ollama --version 2>$null
    if ($ollamaVersion) {
        Write-Host "Ollama est déjà installé: $ollamaVersion" -ForegroundColor Yellow
        Write-Host "Voulez-vous continuer quand même ? (y/N)" -ForegroundColor Yellow
        $continue = Read-Host
        if ($continue -ne "y" -and $continue -ne "Y") {
            Write-Host "Installation annulée." -ForegroundColor Red
            exit 0
        }
    }
} catch {
    Write-Host "Ollama n'est pas installé, procédons à l'installation..." -ForegroundColor Green
}

# URL de téléchargement d'Ollama pour Windows
$ollamaUrl = "https://ollama.ai/download/windows"
$tempDir = $env:TEMP
$installerPath = Join-Path $tempDir "ollama-windows-amd64.exe"

Write-Host "Téléchargement d'Ollama..." -ForegroundColor Blue
try {
    # Télécharger Ollama
    Invoke-WebRequest -Uri $ollamaUrl -OutFile $installerPath -UseBasicParsing
    Write-Host "Téléchargement terminé." -ForegroundColor Green
    
    # Exécuter l'installateur
    Write-Host "Installation d'Ollama..." -ForegroundColor Blue
    Start-Process -FilePath $installerPath -ArgumentList "/S" -Wait
    
    # Nettoyer le fichier temporaire
    Remove-Item $installerPath -Force
    
    Write-Host "Installation terminée !" -ForegroundColor Green
    
} catch {
    Write-Host "Erreur lors de l'installation: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Veuillez télécharger Ollama manuellement depuis https://ollama.ai/download" -ForegroundColor Yellow
    exit 1
}

# Ajouter Ollama au PATH si nécessaire
$ollamaPath = "C:\Users\$env:USERNAME\AppData\Local\Programs\Ollama"
if (Test-Path $ollamaPath) {
    $currentPath = [Environment]::GetEnvironmentVariable("PATH", "User")
    if ($currentPath -notlike "*$ollamaPath*") {
        Write-Host "Ajout d'Ollama au PATH..." -ForegroundColor Blue
        [Environment]::SetEnvironmentVariable("PATH", "$currentPath;$ollamaPath", "User")
        $env:PATH += ";$ollamaPath"
    }
}

# Vérifier l'installation
Write-Host "Vérification de l'installation..." -ForegroundColor Blue
try {
    $version = ollama --version
    Write-Host "Ollama installé avec succès: $version" -ForegroundColor Green
} catch {
    Write-Host "Erreur lors de la vérification. Redémarrez votre terminal et essayez 'ollama --version'" -ForegroundColor Yellow
}

# Démarrer Ollama
Write-Host "Démarrage du service Ollama..." -ForegroundColor Blue
try {
    Start-Process -FilePath "ollama" -ArgumentList "serve" -WindowStyle Hidden
    Start-Sleep -Seconds 3
    
    # Tester la connexion
    $response = Invoke-WebRequest -Uri "http://localhost:11434/api/tags" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "Service Ollama démarré avec succès !" -ForegroundColor Green
    } else {
        Write-Host "Service Ollama démarré mais non accessible." -ForegroundColor Yellow
    }
} catch {
    Write-Host "Erreur lors du démarrage d'Ollama: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Vous pouvez démarrer Ollama manuellement avec: ollama serve" -ForegroundColor Yellow
}

# Proposer de télécharger Llama 2
Write-Host "`nVoulez-vous télécharger le modèle Llama 2 maintenant ? (y/N)" -ForegroundColor Cyan
$downloadLlama = Read-Host

if ($downloadLlama -eq "y" -or $downloadLlama -eq "Y") {
    Write-Host "Téléchargement de Llama 2 (cela peut prendre plusieurs minutes)..." -ForegroundColor Blue
    Write-Host "Taille approximative: 3.8 GB" -ForegroundColor Yellow
    
    try {
        ollama pull llama2
        Write-Host "Llama 2 téléchargé avec succès !" -ForegroundColor Green
        Write-Host "Vous pouvez maintenant utiliser l'IA avancée dans Tunellm Launcher." -ForegroundColor Green
    } catch {
        Write-Host "Erreur lors du téléchargement de Llama 2: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "Vous pouvez télécharger le modèle plus tard avec: ollama pull llama2" -ForegroundColor Yellow
    }
}

Write-Host "`n=== Installation terminée ===" -ForegroundColor Green
Write-Host "Pour utiliser Ollama:" -ForegroundColor Cyan
Write-Host "1. Ouvrez Tunellm Launcher" -ForegroundColor White
Write-Host "2. Cliquez sur l'icône ⚙️ dans la barre de statut" -ForegroundColor White
Write-Host "3. Vérifiez que le statut Ollama est vert (🟢)" -ForegroundColor White
Write-Host "4. Posez des questions à l'IA en tapant des phrases avec '?'" -ForegroundColor White

Write-Host "`nCommandes utiles:" -ForegroundColor Cyan
Write-Host "- ollama serve          : Démarrer le service" -ForegroundColor White
Write-Host "- ollama list           : Lister les modèles installés" -ForegroundColor White
Write-Host "- ollama pull <modèle>  : Télécharger un modèle" -ForegroundColor White
Write-Host "- ollama rm <modèle>    : Supprimer un modèle" -ForegroundColor White
