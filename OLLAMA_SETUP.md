# Installation d'Ollama pour Tunellm Launcher

## Qu'est-ce qu'Ollama ?

Ollama est un outil qui permet d'exécuter des modèles de langage (LLM) localement sur votre machine. Il supporte de nombreux modèles comme Llama 2, Code Llama, Mistral, etc.

## Installation

### Windows

1. Téléchargez Ollama depuis [ollama.ai](https://ollama.ai/download)
2. Exécutez l'installateur
3. Ouvrez PowerShell ou Command Prompt
4. Testez l'installation :
   ```powershell
   ollama --version
   ```

### macOS

```bash
# Installation via Homebrew
brew install ollama

# Ou téléchargez depuis le site officiel
# https://ollama.ai/download
```

### Linux

```bash
# Installation via curl
curl -fsSL https://ollama.ai/install.sh | sh

# Ou via le gestionnaire de paquets
# Ubuntu/Debian
sudo apt install ollama

# Arch Linux
sudo pacman -S ollama
```

## Démarrage d'Ollama

Après l'installation, démarrez le service Ollama :

```bash
ollama serve
```

Le service sera disponible sur `http://localhost:11434`

## Téléchargement de modèles

### Modèles recommandés pour Tunellm Launcher

1. **Llama 2** (modèle généraliste) :
   ```bash
   ollama pull llama2
   ```

2. **Code Llama** (spécialisé pour le code) :
   ```bash
   ollama pull codellama
   ```

3. **Mistral** (modèle compact et efficace) :
   ```bash
   ollama pull mistral
   ```

4. **Phi-3** (modèle Microsoft compact) :
   ```bash
   ollama pull phi3
   ```

### Lister les modèles disponibles

```bash
ollama list
```

### Supprimer un modèle

```bash
ollama rm <nom-du-modèle>
```

## Configuration dans Tunellm Launcher

1. Ouvrez Tunellm Launcher
2. Cliquez sur l'icône ⚙️ dans la barre de statut
3. Vérifiez que le statut Ollama est vert (🟢)
4. Si Ollama n'est pas détecté, assurez-vous qu'il est en cours d'exécution

## Dépannage

### Ollama ne démarre pas

- Vérifiez que le port 11434 n'est pas utilisé par une autre application
- Redémarrez le service Ollama
- Vérifiez les logs : `ollama logs`

### Modèle ne se télécharge pas

- Vérifiez votre connexion internet
- Assurez-vous d'avoir suffisamment d'espace disque (les modèles peuvent faire plusieurs GB)
- Essayez de télécharger un modèle plus petit comme `phi3`

### Tunellm Launcher ne détecte pas Ollama

- Vérifiez que Ollama est en cours d'exécution (`ollama serve`)
- Vérifiez que le port 11434 est accessible
- Redémarrez Tunellm Launcher

## Ressources

- [Documentation Ollama](https://ollama.ai/docs)
- [Modèles disponibles](https://ollama.ai/library)
- [Communauté Ollama](https://github.com/ollama/ollama)
