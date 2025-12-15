import { invoke } from '@tauri-apps/api/core';

// Types pour Ollama
export interface OllamaModel {
  name: string;
  modified_at: string;
  size: number;
  digest: string;
  details?: {
    parent_model?: string;
    format?: string;
    family?: string;
    families?: string[];
    parameter_size?: string;
    quantization_level?: string;
  };
}

export interface OllamaConfig {
  baseUrl: string;
  defaultModel: string;
  timeoutSeconds: number;
}

export interface OllamaStatus {
  available: boolean;
  models: OllamaModel[];
  error?: string;
}

// Classe pour gérer Ollama côté frontend
export class OllamaManager {
  private config: OllamaConfig;

  constructor(config?: Partial<OllamaConfig>) {
    this.config = {
      baseUrl: 'http://localhost:11434',
      defaultModel: 'llama2',
      timeoutSeconds: 30,
      ...config
    };
  }

  // Vérifier le statut d'Ollama
  async checkStatus(): Promise<OllamaStatus> {
    try {
      const available = await invoke<boolean>('check_ollama_status');
      if (available) {
        const models = await invoke<OllamaModel[]>('list_ollama_models');
        return { available: true, models };
      } else {
        return { available: false, models: [] };
      }
    } catch (error) {
      return { 
        available: false, 
        models: [], 
        error: error instanceof Error ? error.message : 'Erreur inconnue' 
      };
    }
  }

  // Générer une réponse avec Ollama
  async generate(prompt: string, model?: string): Promise<string> {
    try {
      return await invoke<string>('generate_with_ollama', { 
        prompt, 
        model: model || this.config.defaultModel 
      });
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Erreur de génération');
    }
  }

  // Télécharger un modèle
  async pullModel(modelName: string): Promise<void> {
    try {
      await invoke('pull_ollama_model', { modelName });
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Erreur de téléchargement');
    }
  }

  // Supprimer un modèle
  async deleteModel(modelName: string): Promise<void> {
    try {
      await invoke('delete_ollama_model', { modelName });
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Erreur de suppression');
    }
  }

  // Obtenir la taille formatée d'un modèle
  formatModelSize(size: number): string {
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let unitIndex = 0;
    let formattedSize = size;

    while (formattedSize >= 1024 && unitIndex < units.length - 1) {
      formattedSize /= 1024;
      unitIndex++;
    }

    return `${formattedSize.toFixed(1)} ${units[unitIndex]}`;
  }

  // Obtenir la date formatée
  formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  }
}
