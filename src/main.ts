import { invoke } from "@tauri-apps/api/core";
import { OllamaManager, OllamaModel } from './ollama';

// Types pour les résultats de recherche
interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  icon?: string;
  result_type: 'app' | 'file' | 'command' | 'ai';
  action?: string;
  metadata?: Record<string, any>;
}

// État de l'application
class LauncherState {
  private searchInput: HTMLInputElement;
  private resultsList: HTMLElement;
  private resultCount: HTMLElement;
  private ollamaStatus: HTMLElement;
  private ollamaManager: OllamaManager;
  private selectedIndex: number = -1;
  private results: SearchResult[] = [];

  constructor() {
    this.searchInput = document.getElementById('search-input') as HTMLInputElement;
    this.resultsList = document.getElementById('results-list') as HTMLElement;
    this.resultCount = document.getElementById('result-count') as HTMLElement;
    this.ollamaStatus = document.getElementById('ollama-status') as HTMLElement;
    this.ollamaManager = new OllamaManager();
    
    this.initializeEventListeners();
    this.showEmptyState();
    this.checkOllamaStatus();
  }

  private initializeEventListeners(): void {
    // Recherche en temps réel
    this.searchInput.addEventListener('input', (e) => {
      const query = (e.target as HTMLInputElement).value.trim();
      this.handleSearch(query);
    });

    // Navigation au clavier
    this.searchInput.addEventListener('keydown', (e) => {
      this.handleKeyNavigation(e);
    });

    // Focus automatique
    this.searchInput.focus();

    // Raccourcis clavier globaux
    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey) {
        if (e.key === 'k') {
          e.preventDefault();
          this.searchInput.focus();
          this.searchInput.select();
        }
      }
    });

    // Configuration Ollama
    const configShortcut = document.getElementById('config-shortcut');
    if (configShortcut) {
      configShortcut.addEventListener('click', () => {
        this.showOllamaConfig();
      });
    }

    // Fermer la modal de configuration
    const closeConfigModal = document.getElementById('close-config-modal');
    if (closeConfigModal) {
      closeConfigModal.addEventListener('click', () => {
        this.hideOllamaConfig();
      });
    }

    // Télécharger un modèle
    const downloadModelBtn = document.getElementById('download-model-btn');
    if (downloadModelBtn) {
      downloadModelBtn.addEventListener('click', () => {
        this.downloadModel();
      });
    }
  }

  // Méthodes pour gérer Ollama
  private async checkOllamaStatus(): Promise<void> {
    try {
      const status = await this.ollamaManager.checkStatus();
      this.updateOllamaStatus(status);
    } catch (error) {
      console.error('Erreur lors de la vérification Ollama:', error);
      this.updateOllamaStatus({ available: false, models: [], error: 'Erreur de connexion' });
    }
  }

  private updateOllamaStatus(status: { available: boolean; models: OllamaModel[]; error?: string }): void {
    if (status.available) {
      this.ollamaStatus.textContent = `🤖 IA: Ollama (${status.models.length} modèles)`;
      this.ollamaStatus.style.background = '#10b981';
    } else {
      this.ollamaStatus.textContent = '🤖 IA: Simulation';
      this.ollamaStatus.style.background = '#6b7280';
    }
  }

  private showOllamaConfig(): void {
    const modal = document.getElementById('ollama-config-modal');
    if (modal) {
      modal.style.display = 'flex';
      this.loadOllamaConfig();
    }
  }

  private hideOllamaConfig(): void {
    const modal = document.getElementById('ollama-config-modal');
    if (modal) {
      modal.style.display = 'none';
    }
  }

  private async loadOllamaConfig(): Promise<void> {
    const statusIndicator = document.getElementById('status-indicator');
    const statusText = document.getElementById('status-text');
    const modelsList = document.getElementById('models-list');

    if (!statusIndicator || !statusText || !modelsList) return;

    // Vérifier le statut
    try {
      const status = await this.ollamaManager.checkStatus();
      
      if (status.available) {
        statusIndicator.textContent = '🟢';
        statusText.textContent = 'Ollama est disponible';
        this.renderModelsList(status.models);
      } else {
        statusIndicator.textContent = '🔴';
        statusText.textContent = status.error || 'Ollama non disponible';
        modelsList.innerHTML = '<div class="loading">Ollama non disponible</div>';
      }
    } catch (error) {
      statusIndicator.textContent = '🔴';
      statusText.textContent = 'Erreur de connexion';
      modelsList.innerHTML = '<div class="loading">Erreur de connexion</div>';
    }
  }

  private renderModelsList(models: OllamaModel[]): void {
    const modelsList = document.getElementById('models-list');
    if (!modelsList) return;

    if (models.length === 0) {
      modelsList.innerHTML = '<div class="loading">Aucun modèle installé</div>';
      return;
    }

    modelsList.innerHTML = models.map(model => `
      <div class="model-item">
        <div class="model-info">
          <div class="model-name">${model.name}</div>
          <div class="model-details">
            ${this.ollamaManager.formatModelSize(model.size)} • 
            ${this.ollamaManager.formatDate(model.modified_at)}
          </div>
        </div>
        <div class="model-actions">
          <button class="btn-danger" onclick="launcherState.deleteModel('${model.name}')">
            Supprimer
          </button>
        </div>
      </div>
    `).join('');
  }

  private async downloadModel(): Promise<void> {
    const modelNameInput = document.getElementById('model-name-input') as HTMLInputElement;
    const downloadBtn = document.getElementById('download-model-btn') as HTMLButtonElement;
    const progressDiv = document.getElementById('download-progress') as HTMLElement;

    if (!modelNameInput || !downloadBtn || !progressDiv) return;

    const modelName = modelNameInput.value.trim();
    if (!modelName) {
      alert('Veuillez entrer un nom de modèle');
      return;
    }

    downloadBtn.disabled = true;
    progressDiv.style.display = 'block';

    try {
      await this.ollamaManager.pullModel(modelName);
      alert(`Modèle ${modelName} téléchargé avec succès !`);
      modelNameInput.value = '';
      await this.loadOllamaConfig(); // Recharger la liste
    } catch (error) {
      alert(`Erreur lors du téléchargement: ${error}`);
    } finally {
      downloadBtn.disabled = false;
      progressDiv.style.display = 'none';
    }
  }

  public async deleteModel(modelName: string): Promise<void> {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le modèle ${modelName} ?`)) {
      return;
    }

    try {
      await this.ollamaManager.deleteModel(modelName);
      alert(`Modèle ${modelName} supprimé avec succès !`);
      await this.loadOllamaConfig(); // Recharger la liste
    } catch (error) {
      alert(`Erreur lors de la suppression: ${error}`);
    }
  }

  private async handleSearch(query: string): Promise<void> {
    if (query.length === 0) {
      this.showEmptyState();
      return;
    }

    if (query.length < 2) {
      return;
    }

    this.selectedIndex = -1;

    try {
      // Recherche réelle avec les fonctions Tauri
      const [appResults, fileResults] = await Promise.all([
        invoke('search_applications', { query }),
        invoke('search_files', { query })
      ]);

      // Combiner les résultats
      const allResults = [...(appResults as SearchResult[]), ...(fileResults as SearchResult[])];

      // Ajouter des suggestions IA si approprié
      if (query.includes('?') || query.toLowerCase().includes('comment') || 
          query.toLowerCase().includes('quoi') || query.toLowerCase().includes('pourquoi')) {
        allResults.push({
          id: 'ai-suggestion',
          title: `Demander à l'IA: "${query}"`,
          subtitle: 'Obtenir une réponse intelligente',
          icon: '🤖',
          result_type: 'ai',
          action: `ai:${query}`,
          metadata: { query }
        });
      }

      this.results = allResults.slice(0, 10); // Limiter à 10 résultats
      this.renderResults();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Erreur lors de la recherche:', error);
      this.showErrorState('Erreur lors de la recherche');
    }
  }


  private renderResults(): void {
    if (this.results.length === 0) {
      this.showEmptyState();
      return;
    }

    this.resultsList.innerHTML = '';
    this.resultCount.textContent = `${this.results.length} résultat${this.results.length > 1 ? 's' : ''}`;

    this.results.forEach((result, index) => {
      const resultElement = this.createResultElement(result, index);
      this.resultsList.appendChild(resultElement);
    });
  }

  private createResultElement(result: SearchResult, index: number): HTMLElement {
    const element = document.createElement('div');
    element.className = 'result-item';
    element.dataset.index = index.toString();

    element.innerHTML = `
      <div class="result-icon">${result.icon || '📄'}</div>
      <div class="result-content">
        <div class="result-title">${result.title}</div>
        <div class="result-subtitle">${result.subtitle}</div>
      </div>
      <div class="result-actions">
        <span class="result-action">↵ Ouvrir</span>
      </div>
    `;

    // Gestion des clics
    element.addEventListener('click', () => {
      this.executeResult(result);
    });

    return element;
  }

  private handleKeyNavigation(e: KeyboardEvent): void {
    if (this.results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        this.selectedIndex = Math.min(this.selectedIndex + 1, this.results.length - 1);
        this.updateSelection();
        break;
      
      case 'ArrowUp':
        e.preventDefault();
        this.selectedIndex = Math.max(this.selectedIndex - 1, -1);
        this.updateSelection();
        break;
      
      case 'Enter':
        e.preventDefault();
        if (this.selectedIndex >= 0 && this.selectedIndex < this.results.length) {
          this.executeResult(this.results[this.selectedIndex]);
        }
        break;
      
      case 'Escape':
        this.searchInput.blur();
        break;
    }
  }

  private updateSelection(): void {
    // Retirer la sélection précédente
    const previousSelected = this.resultsList.querySelector('.result-item.selected');
    if (previousSelected) {
      previousSelected.classList.remove('selected');
    }

    // Ajouter la nouvelle sélection
    if (this.selectedIndex >= 0) {
      const selectedElement = this.resultsList.querySelector(`[data-index="${this.selectedIndex}"]`);
      if (selectedElement) {
        selectedElement.classList.add('selected');
        selectedElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  private async executeResult(result: SearchResult): Promise<void> {
    // eslint-disable-next-line no-console
    console.log('Exécution du résultat:', result);
    
    this.showExecutionFeedback(result);
    
    try {
      switch (result.result_type) {
        case 'app': {
          await invoke('launch_application', { path: result.metadata?.path || '' });
          break;
        }
        case 'file': {
          await invoke('open_file', { path: result.metadata?.path || '' });
          break;
        }
        case 'command': {
          const commandResult = await invoke('execute_command', { command: result.metadata?.command || '' });
          this.showCommandResult(commandResult as string);
          break;
        }
        case 'ai': {
          const aiResult = await invoke('handle_ai_query', { query: result.metadata?.query || '' });
          this.showAIResult(aiResult as string);
          break;
        }
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Erreur lors de l\'exécution:', error);
      this.showErrorState(`Erreur lors de l'exécution: ${error}`);
    }
  }

  private showCommandResult(result: string): void {
    const feedback = document.createElement('div');
    feedback.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: var(--accent-color);
      color: white;
      padding: 12px 20px;
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg);
      z-index: 1000;
      animation: fadeIn 0.3s ease;
      max-width: 300px;
    `;
    feedback.textContent = result;
    
    document.body.appendChild(feedback);
    
    setTimeout(() => {
      feedback.remove();
    }, 3000);
  }

  private showAIResult(result: string): void {
    // Créer une modal pour afficher la réponse IA
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
      animation: fadeIn 0.3s ease;
    `;

    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
      background: var(--bg-primary);
      border-radius: var(--radius-lg);
      padding: 24px;
      max-width: 500px;
      max-height: 400px;
      overflow-y: auto;
      box-shadow: var(--shadow-lg);
      border: 1px solid var(--border-color);
    `;

    modalContent.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <h3 style="margin: 0; color: var(--text-primary);">🤖 Réponse IA</h3>
        <button id="close-modal" style="background: none; border: none; font-size: 20px; cursor: pointer; color: var(--text-muted);">×</button>
      </div>
      <div style="color: var(--text-primary); line-height: 1.6;">${result}</div>
    `;

    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    // Gestion de la fermeture
    const closeModal = () => {
      modal.remove();
    };

    modalContent.querySelector('#close-modal')?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    // Fermeture avec Escape
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
        document.removeEventListener('keydown', handleEscape);
      }
    };
    document.addEventListener('keydown', handleEscape);
  }

  private showExecutionFeedback(result: SearchResult): void {
    // Feedback visuel temporaire
    const feedback = document.createElement('div');
    feedback.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: var(--success-color);
      color: white;
      padding: 12px 20px;
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg);
      z-index: 1000;
      animation: fadeIn 0.3s ease;
    `;
    feedback.textContent = `Ouverture de ${result.title}...`;
    
    document.body.appendChild(feedback);
    
    setTimeout(() => {
      feedback.remove();
    }, 2000);
  }

  private showEmptyState(): void {
    this.resultsList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <div class="empty-state-title">Rechercher</div>
        <div class="empty-state-subtitle">Tapez pour rechercher des applications, fichiers ou poser une question</div>
      </div>
    `;
    this.resultCount.textContent = '0 résultats';
  }

  private showErrorState(message: string): void {
    this.resultsList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">⚠️</div>
        <div class="empty-state-title">Erreur</div>
        <div class="empty-state-subtitle">${message}</div>
      </div>
    `;
    this.resultCount.textContent = 'Erreur';
  }
}

// Initialisation de l'application
window.addEventListener("DOMContentLoaded", () => {
  new LauncherState();
});
