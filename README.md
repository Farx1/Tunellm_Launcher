# Tunellm Launcher

Un launcher intelligent multiplateforme avec intégration LLM, équivalent à Raycast.

## 🚀 Fonctionnalités

- **Lancement d'applications** : Recherche et lancement rapide d'applications
- **Recherche de fichiers** : Indexation et recherche intelligente de fichiers
- **Intégration LLM** : Support pour Ollama (local) et APIs cloud (OpenAI, Anthropic)
- **Système de plugins** : Architecture extensible pour les contributions communautaires
- **Multiplateforme** : Windows, Linux, macOS

## 🛠️ Technologies

- **Frontend** : TypeScript, Vite, CSS moderne
- **Backend** : Rust avec Tauri
- **LLM** : Ollama (local), OpenAI API, Anthropic Claude
- **Build** : Tauri bundler pour distribution multiplateforme

## 📦 Installation

### Prérequis

- Node.js 18+
- Rust 1.70+
- Visual Studio Build Tools (Windows)

### Développement

```bash
# Cloner le projet
git clone https://github.com/your-username/tunellm-launcher.git
cd tunellm-launcher

# Installer les dépendances
npm install

# Lancer en mode développement
npm run tauri dev
```

### Build

```bash
# Build pour la plateforme actuelle
npm run tauri build

# Build pour toutes les plateformes
npm run tauri build -- --target x86_64-pc-windows-msvc
npm run tauri build -- --target x86_64-unknown-linux-gnu
npm run tauri build -- --target x86_64-apple-darwin
```

## 🎯 Roadmap

- [x] **Phase 1** : Setup initial et fonctionnalités de base
- [ ] **Phase 2** : Intégration LLM (Ollama + APIs cloud)
- [ ] **Phase 3** : Système de plugins
- [ ] **Phase 4** : Bêta-test et lancement

## 🤝 Contribution

Les contributions sont les bienvenues ! Consultez notre [guide de contribution](CONTRIBUTING.md) pour plus de détails.

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 🔗 Liens

- [Documentation](https://docs.tunellm.dev)
- [Discord](https://discord.gg/tunellm)
- [Twitter](https://twitter.com/tunellm)