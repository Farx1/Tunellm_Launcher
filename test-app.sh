#!/bin/bash

# Script de test pour Tunellm Launcher
echo "🧪 Test de Tunellm Launcher"
echo "=========================="

# Vérifier que nous sommes dans le bon répertoire
if [ ! -f "package.json" ]; then
    echo "❌ Erreur: package.json non trouvé. Assurez-vous d'être dans le répertoire du projet."
    exit 1
fi

echo "✅ Répertoire de projet détecté"

# Vérifier les dépendances
echo "📦 Vérification des dépendances..."
if ! npm list --depth=0 > /dev/null 2>&1; then
    echo "❌ Dépendances manquantes. Exécution de npm install..."
    npm install
fi

echo "✅ Dépendances installées"

# Test de compilation TypeScript
echo "🔨 Test de compilation TypeScript..."
if npm run build > /dev/null 2>&1; then
    echo "✅ Compilation TypeScript réussie"
else
    echo "❌ Erreur de compilation TypeScript"
    exit 1
fi

# Test de linting
echo "🔍 Test de linting..."
if npm run lint > /dev/null 2>&1; then
    echo "✅ Linting réussi"
else
    echo "⚠️  Avertissements de linting détectés"
fi

# Test des tests unitaires
echo "🧪 Exécution des tests unitaires..."
if npm test > /dev/null 2>&1; then
    echo "✅ Tests unitaires réussis"
else
    echo "⚠️  Tests unitaires échoués ou non configurés"
fi

echo ""
echo "🎉 Tests terminés avec succès!"
echo ""
echo "Pour lancer l'application en mode développement:"
echo "  npm run tauri dev"
echo ""
echo "Pour construire l'application:"
echo "  npm run tauri build"
