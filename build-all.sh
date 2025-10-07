#!/bin/bash

# Script de build pour toutes les plateformes
# Usage: ./build-all.sh

set -e

echo "🚀 Building Tunellm Launcher for all platforms..."

# Vérifier les prérequis
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed"
    exit 1
fi

if ! command -v cargo &> /dev/null; then
    echo "❌ cargo is not installed"
    exit 1
fi

# Installer les dépendances
echo "📦 Installing dependencies..."
npm install

# Build pour Windows
echo "🪟 Building for Windows..."
npm run tauri build -- --target x86_64-pc-windows-msvc

# Build pour Linux
echo "🐧 Building for Linux..."
npm run tauri build -- --target x86_64-unknown-linux-gnu

# Build pour macOS (seulement sur macOS)
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "🍎 Building for macOS..."
    npm run tauri build -- --target x86_64-apple-darwin
else
    echo "⚠️  Skipping macOS build (not on macOS)"
fi

echo "✅ Build completed successfully!"
echo "📁 Check src-tauri/target/release/bundle/ for the built packages"
