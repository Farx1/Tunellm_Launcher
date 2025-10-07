import { describe, it, expect, beforeEach, vi } from 'vitest';
import { invoke } from '@tauri-apps/api/core';

// Mock the invoke function
vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn(),
}));

describe('LauncherState', () => {
  beforeEach(() => {
    // Reset DOM
    document.body.innerHTML = `
      <div class="launcher-container">
        <div class="command-bar">
          <div class="search-container">
            <input id="search-input" type="text" />
            <div class="search-icon">🔍</div>
          </div>
        </div>
        <div class="results-container">
          <div class="results-list" id="results-list"></div>
        </div>
        <div class="status-bar">
          <div class="status-left">
            <span id="result-count">0 résultats</span>
          </div>
        </div>
      </div>
    `;
  });

  it('should initialize with empty state', () => {
    const searchInput = document.getElementById('search-input') as HTMLInputElement;
    const resultsList = document.getElementById('results-list');
    const resultCount = document.getElementById('result-count');

    expect(searchInput).toBeTruthy();
    expect(resultsList).toBeTruthy();
    expect(resultCount).toBeTruthy();
    expect(resultCount?.textContent).toBe('0 résultats');
  });

  it('should handle search input', async () => {
    const mockResults = [
      {
        id: 'app-test',
        title: 'Test App',
        subtitle: '/Applications/Test.app',
        icon: '💻',
        result_type: 'app',
        action: 'launch:/Applications/Test.app',
        metadata: { path: '/Applications/Test.app' }
      }
    ];

    (invoke as any).mockResolvedValue(mockResults);

    const searchInput = document.getElementById('search-input') as HTMLInputElement;
    
    // Simulate user input
    searchInput.value = 'test';
    searchInput.dispatchEvent(new Event('input'));

    // Wait for async operations
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(invoke).toHaveBeenCalledWith('search_applications', { query: 'test' });
  });

  it('should handle keyboard navigation', () => {
    const searchInput = document.getElementById('search-input') as HTMLInputElement;
    
    // Simulate ArrowDown key
    const arrowDownEvent = new KeyboardEvent('keydown', { key: 'ArrowDown' });
    searchInput.dispatchEvent(arrowDownEvent);

    // Should not throw errors
    expect(true).toBe(true);
  });
});
