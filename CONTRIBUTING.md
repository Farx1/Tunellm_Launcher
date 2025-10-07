# Guide de Contribution

Merci de votre intérêt pour contribuer à Tunellm Launcher ! Ce guide vous aidera à comprendre comment contribuer efficacement au projet.

## 🚀 Démarrage Rapide

### Prérequis

- Node.js 18+
- Rust 1.70+
- Git
- Visual Studio Build Tools (Windows) ou Xcode Command Line Tools (macOS)

### Installation pour le Développement

```bash
# Cloner le projet
git clone https://github.com/your-username/tunellm-launcher.git
cd tunellm-launcher

# Installer les dépendances
npm install

# Lancer en mode développement
npm run tauri dev
```

## 📋 Types de Contributions

### 🐛 Signaler des Bugs

1. Vérifiez que le bug n'a pas déjà été signalé
2. Créez une issue avec le template "Bug Report"
3. Incluez :
   - Description détaillée du problème
   - Étapes pour reproduire
   - Comportement attendu vs réel
   - Captures d'écran si applicable
   - Informations système (OS, version)

### ✨ Proposer des Fonctionnalités

1. Créez une issue avec le template "Feature Request"
2. Décrivez clairement la fonctionnalité souhaitée
3. Expliquez pourquoi elle serait utile
4. Proposez une implémentation si possible

### 🔧 Contributions de Code

1. **Fork** le projet
2. Créez une branche pour votre fonctionnalité (`git checkout -b feature/AmazingFeature`)
3. **Commit** vos changements (`git commit -m 'Add some AmazingFeature'`)
4. **Push** vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une **Pull Request**

## 🏗️ Architecture du Projet

```
tunellm-launcher/
├── src/                    # Frontend (TypeScript)
│   ├── main.ts            # Logique principale
│   ├── styles.css         # Styles CSS
│   └── assets/           # Ressources statiques
├── src-tauri/            # Backend (Rust)
│   ├── src/
│   │   ├── main.rs       # Point d'entrée
│   │   └── lib.rs        # Logique métier
│   ├── Cargo.toml        # Dépendances Rust
│   └── tauri.conf.json  # Configuration Tauri
└── docs/                 # Documentation
```

## 🎯 Standards de Code

### TypeScript/JavaScript

- Utilisez TypeScript strict
- Suivez les conventions ESLint
- Documentez les fonctions complexes
- Écrivez des tests unitaires

### Rust

- Suivez les conventions Rust (`cargo fmt`, `cargo clippy`)
- Documentez les fonctions publiques
- Gérez les erreurs avec `Result<T, E>`
- Écrivez des tests unitaires

### CSS

- Utilisez les variables CSS définies
- Privilégiez Flexbox/Grid
- Supportez le thème sombre
- Rendez responsive

## 🧪 Tests

### Frontend

```bash
npm test
```

### Backend

```bash
cargo test
```

### Tests E2E

```bash
npm run test:e2e
```

## 📝 Processus de Review

1. **Code Review** : Toutes les PR sont revues par au moins un mainteneur
2. **Tests** : Les tests doivent passer
3. **Documentation** : Mettez à jour la documentation si nécessaire
4. **Changelog** : Ajoutez une entrée au CHANGELOG.md

## 🏷️ Convention de Branches

- `main` : Branche principale stable
- `develop` : Branche de développement
- `feature/*` : Nouvelles fonctionnalités
- `bugfix/*` : Corrections de bugs
- `hotfix/*` : Corrections urgentes

## 📦 Build et Distribution

### Build Local

```bash
# Build pour la plateforme actuelle
npm run tauri build

# Build pour toutes les plateformes
npm run tauri build -- --target x86_64-pc-windows-msvc
npm run tauri build -- --target x86_64-unknown-linux-gnu
npm run tauri build -- --target x86_64-apple-darwin
```

### Distribution

Les builds sont automatiquement créés via GitHub Actions et publiés dans les Releases.

## 🤝 Code de Conduite

Nous nous engageons à fournir un environnement accueillant et inclusif. Veuillez :

- Être respectueux et bienveillant
- Accepter les critiques constructives
- Se concentrer sur ce qui est le mieux pour la communauté
- Montrer de l'empathie envers les autres membres

## 📞 Support

- **Discord** : [Rejoindre le serveur](https://discord.gg/tunellm)
- **Issues** : [GitHub Issues](https://github.com/your-username/tunellm-launcher/issues)
- **Email** : support@tunellm.dev

## 🙏 Reconnaissance

Merci à tous les contributeurs qui rendent ce projet possible !

---

*Dernière mise à jour : [Date actuelle]*
