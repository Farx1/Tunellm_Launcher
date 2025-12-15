# Tunellm Launcher

Un launcher intelligent multiplateforme avec intégration LLM, équivalent à Raycast.

## ⚠️ Statut du Projet

**🚧 Application en développement actif**

Cette application est actuellement en phase de développement. Veuillez noter que :

- ⚠️ **L'interface utilisateur n'est pas encore fonctionnelle** - L'application peut être lancée mais l'interface nécessite encore du travail
- ✅ **Benchmarks de performance complétés** - Les tests de performance ont été réalisés et documentés (voir [BENCHMARK_ANALYSIS.md](./BENCHMARK_ANALYSIS.md))
- 🔨 **Architecture de base en place** - Le backend Rust et la structure frontend sont opérationnels
- 📊 **Modèle de benchmark établi** - Suite de tests de performance complète disponible dans `src/test/launcher.bench.ts`

Pour plus de détails sur les performances, consultez le [rapport d'analyse des benchmarks](./BENCHMARK_ANALYSIS.md).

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
- [x] **Phase 1.5** : Benchmarks de performance et analyse
- [ ] **Phase 2** : Finalisation de l'interface utilisateur
- [ ] **Phase 3** : Intégration LLM (Ollama + APIs cloud)
- [ ] **Phase 4** : Système de plugins
- [ ] **Phase 5** : Bêta-test et lancement

### 📊 Benchmarks

Les benchmarks de performance ont été complétés avec succès. Consultez :
- [Rapport d'analyse des benchmarks](./BENCHMARK_ANALYSIS.md)
- [Tests de benchmark](./src/test/launcher.bench.ts)

**Résultats clés :**
- ⚡ Recherche : 89k-114k opérations/seconde
- 🎨 Rendu : 232k opérations/seconde pour 10 résultats
- 🔤 Opérations de chaînes : jusqu'à 9.9M opérations/seconde

## 🤝 Contribution

Les contributions sont les bienvenues ! Consultez notre [guide de contribution](CONTRIBUTING.md) pour plus de détails.

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 🔗 Liens

- [Documentation](https://docs.tunellm.dev)
- [Discord](https://discord.gg/tunellm)
- [Twitter](https://twitter.com/tunellm)