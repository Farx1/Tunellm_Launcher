#!/bin/bash

# Script d'installation automatique d'Ollama pour Linux/macOS
# Usage: ./install-ollama.sh

set -e

echo "=== Installation d'Ollama pour Tunellm Launcher ==="

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Fonction pour afficher les messages colorés
print_message() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

# Vérifier si Ollama est déjà installé
if command -v ollama &> /dev/null; then
    OLLAMA_VERSION=$(ollama --version)
    print_message $YELLOW "Ollama est déjà installé: $OLLAMA_VERSION"
    read -p "Voulez-vous continuer quand même ? (y/N): " continue_install
    if [[ ! $continue_install =~ ^[Yy]$ ]]; then
        print_message $RED "Installation annulée."
        exit 0
    fi
else
    print_message $GREEN "Ollama n'est pas installé, procédons à l'installation..."
fi

# Détecter le système d'exploitation
OS=""
ARCH=""

if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS="linux"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    OS="macos"
else
    print_message $RED "Système d'exploitation non supporté: $OSTYPE"
    exit 1
fi

# Détecter l'architecture
ARCH=$(uname -m)
if [[ "$ARCH" == "x86_64" ]]; then
    ARCH="amd64"
elif [[ "$ARCH" == "arm64" ]] || [[ "$ARCH" == "aarch64" ]]; then
    ARCH="arm64"
else
    print_message $RED "Architecture non supportée: $ARCH"
    exit 1
fi

print_message $BLUE "Système détecté: $OS-$ARCH"

# Installation selon le système
if [[ "$OS" == "macos" ]]; then
    # macOS - utiliser Homebrew si disponible
    if command -v brew &> /dev/null; then
        print_message $BLUE "Installation via Homebrew..."
        brew install ollama
    else
        print_message $BLUE "Homebrew non trouvé, téléchargement direct..."
        curl -fsSL https://ollama.ai/install.sh | sh
    fi
elif [[ "$OS" == "linux" ]]; then
    # Linux - script d'installation officiel
    print_message $BLUE "Installation via le script officiel..."
    curl -fsSL https://ollama.ai/install.sh | sh
fi

# Vérifier l'installation
print_message $BLUE "Vérification de l'installation..."
if command -v ollama &> /dev/null; then
    OLLAMA_VERSION=$(ollama --version)
    print_message $GREEN "Ollama installé avec succès: $OLLAMA_VERSION"
else
    print_message $RED "Erreur lors de l'installation d'Ollama"
    exit 1
fi

# Démarrer Ollama en arrière-plan
print_message $BLUE "Démarrage du service Ollama..."
ollama serve &
OLLAMA_PID=$!

# Attendre que le service démarre
sleep 3

# Tester la connexion
print_message $BLUE "Test de connexion au service Ollama..."
if curl -s http://localhost:11434/api/tags > /dev/null; then
    print_message $GREEN "Service Ollama démarré avec succès !"
else
    print_message $YELLOW "Service Ollama démarré mais non accessible."
fi

# Proposer de télécharger Llama 2
echo ""
print_message $CYAN "Voulez-vous télécharger le modèle Llama 2 maintenant ? (y/N)"
read -p "> " download_llama

if [[ $download_llama =~ ^[Yy]$ ]]; then
    print_message $BLUE "Téléchargement de Llama 2 (cela peut prendre plusieurs minutes)..."
    print_message $YELLOW "Taille approximative: 3.8 GB"
    
    if ollama pull llama2; then
        print_message $GREEN "Llama 2 téléchargé avec succès !"
        print_message $GREEN "Vous pouvez maintenant utiliser l'IA avancée dans Tunellm Launcher."
    else
        print_message $RED "Erreur lors du téléchargement de Llama 2"
        print_message $YELLOW "Vous pouvez télécharger le modèle plus tard avec: ollama pull llama2"
    fi
fi

# Instructions d'utilisation
echo ""
print_message $GREEN "=== Installation terminée ==="
print_message $CYAN "Pour utiliser Ollama:"
print_message $NC "1. Ouvrez Tunellm Launcher"
print_message $NC "2. Cliquez sur l'icône ⚙️ dans la barre de statut"
print_message $NC "3. Vérifiez que le statut Ollama est vert (🟢)"
print_message $NC "4. Posez des questions à l'IA en tapant des phrases avec '?'"

echo ""
print_message $CYAN "Commandes utiles:"
print_message $NC "- ollama serve          : Démarrer le service"
print_message $NC "- ollama list           : Lister les modèles installés"
print_message $NC "- ollama pull <modèle>  : Télécharger un modèle"
print_message $NC "- ollama rm <modèle>    : Supprimer un modèle"

# Nettoyer le processus en arrière-plan
if [[ -n $OLLAMA_PID ]]; then
    kill $OLLAMA_PID 2>/dev/null || true
fi

print_message $GREEN "Installation terminée avec succès !"
