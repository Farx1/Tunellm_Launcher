import { invoke } from "@tauri-apps/api/core";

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
  private selectedIndex: number = -1;
  private results: SearchResult[] = [];
  private isSearching: boolean = false;

  constructor() {
    this.searchInput = document.getElementById('search-input') as HTMLInputElement;
    this.resultsList = document.getElementById('results-list') as HTMLElement;
    this.resultCount = document.getElementById('result-count') as HTMLElement;
    
    this.initializeEventListeners();
    this.showEmptyState();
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
  }

  private async handleSearch(query: string): Promise<void> {
    if (query.length === 0) {
      this.showEmptyState();
      return;
    }

    if (query.length < 2) {
      return;
    }

    this.isSearching = true;
    this.selectedIndex = -1;

    try {
      // Recherche réelle avec les fonctions Tauri
      const [appResults, fileResults] = await Promise.all([
        invoke('search_applications', { query }),
        invoke('search_files', { query })
      ]);

      // Combiner les résultats
      const allResults = [...appResults, ...fileResults];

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
      console.error('Erreur lors de la recherche:', error);
      this.showErrorState('Erreur lors de la recherche');
    } finally {
      this.isSearching = false;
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
    console.log('Exécution du résultat:', result);
    
    this.showExecutionFeedback(result);
    
    try {
      switch (result.result_type) {
        case 'app':
          await invoke('launch_application', { path: result.metadata?.path || '' });
          break;
        case 'file':
          await invoke('open_file', { path: result.metadata?.path || '' });
          break;
        case 'command':
          const commandResult = await invoke('execute_command', { command: result.metadata?.command || '' });
          this.showCommandResult(commandResult as string);
          break;
        case 'ai':
          const aiResult = await invoke('handle_ai_query', { query: result.metadata?.query || '' });
          this.showAIResult(aiResult as string);
          break;
      }
    } catch (error) {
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
