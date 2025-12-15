import { bench, describe } from 'vitest';
import { OllamaManager } from '../ollama';

// Mock data for testing
const mockSearchResults = Array.from({ length: 100 }, (_, i) => ({
  id: `result-${i}`,
  title: `Application ${i}`,
  subtitle: `/Applications/App${i}.app`,
  icon: '💻',
  result_type: 'app' as const,
  action: `launch:/Applications/App${i}.app`,
  metadata: { path: `/Applications/App${i}.app` }
}));

const mockQueries = [
  'test',
  'chrome',
  'visual studio',
  'terminal',
  'finder',
  'spotify',
  'slack',
  'discord',
  'photoshop',
  'document'
];

// Simulate search function
function simulateSearch(query: string, results: typeof mockSearchResults) {
  const lowerQuery = query.toLowerCase();
  return results.filter(r => 
    r.title.toLowerCase().includes(lowerQuery) ||
    r.subtitle.toLowerCase().includes(lowerQuery)
  ).slice(0, 10);
}

// Simulate DOM rendering
function renderResults(results: typeof mockSearchResults) {
  return results.map(r => `
    <div class="result-item">
      <div class="result-icon">${r.icon}</div>
      <div class="result-content">
        <div class="result-title">${r.title}</div>
        <div class="result-subtitle">${r.subtitle}</div>
      </div>
    </div>
  `).join('');
}

describe('Launcher Performance Benchmarks', () => {
  describe('Search Performance', () => {
    bench('search - short query (3 chars)', () => {
      simulateSearch('tes', mockSearchResults);
    });

    bench('search - medium query (6 chars)', () => {
      simulateSearch('chrome', mockSearchResults);
    });

    bench('search - long query (12 chars)', () => {
      simulateSearch('visual studio', mockSearchResults);
    });

    bench('search - multiple queries', () => {
      mockQueries.forEach(query => {
        simulateSearch(query, mockSearchResults);
      });
    });
  });

  describe('Rendering Performance', () => {
    const smallResults = mockSearchResults.slice(0, 5);
    const mediumResults = mockSearchResults.slice(0, 10);
    const largeResults = mockSearchResults.slice(0, 50);

    bench('render - 5 results', () => {
      renderResults(smallResults);
    });

    bench('render - 10 results', () => {
      renderResults(mediumResults);
    });

    bench('render - 50 results', () => {
      renderResults(largeResults);
    });
  });

  describe('String Operations', () => {
    bench('toLowerCase - single string', () => {
      'Visual Studio Code'.toLowerCase();
    });

    bench('includes - string matching', () => {
      const query = 'test';
      mockSearchResults.forEach(r => {
        r.title.toLowerCase().includes(query);
      });
    });

    bench('slice - array operations', () => {
      mockSearchResults.slice(0, 10);
    });

    bench('filter - array filtering', () => {
      mockSearchResults.filter(r => r.title.includes('App'));
    });
  });

  describe('Ollama Manager Operations', () => {
    const ollamaManager = new OllamaManager();

    bench('OllamaManager instantiation', () => {
      new OllamaManager();
    });

    bench('formatModelSize - small size', () => {
      ollamaManager.formatModelSize(1024);
    });

    bench('formatModelSize - large size', () => {
      ollamaManager.formatModelSize(1024 * 1024 * 1024 * 5); // 5GB
    });

    bench('formatDate - date formatting', () => {
      ollamaManager.formatDate(new Date().toISOString());
    });
  });

  describe('Array Operations', () => {
    bench('Array.push - 100 items', () => {
      const arr: typeof mockSearchResults = [];
      for (let i = 0; i < 100; i++) {
        arr.push(mockSearchResults[i]);
      }
    });

    bench('Array.concat - 100 items', () => {
      let arr: typeof mockSearchResults = [];
      for (let i = 0; i < 100; i++) {
        arr = arr.concat([mockSearchResults[i]]);
      }
    });

    bench('Array spread - 100 items', () => {
      let arr: typeof mockSearchResults = [];
      for (let i = 0; i < 100; i++) {
        arr = [...arr, mockSearchResults[i]];
      }
    });

    bench('Array.map - transform results', () => {
      mockSearchResults.map(r => ({
        ...r,
        title: r.title.toUpperCase()
      }));
    });
  });

  describe('Object Operations', () => {
    bench('object spread - shallow copy', () => {
      mockSearchResults.map(r => ({ ...r }));
    });

    bench('object property access', () => {
      mockSearchResults.forEach(r => {
        const title = r.title;
        const subtitle = r.subtitle;
        const type = r.result_type;
      });
    });
  });

  describe('Memory Operations', () => {
    bench('create result objects - 100 items', () => {
      Array.from({ length: 100 }, (_, i) => ({
        id: `result-${i}`,
        title: `Application ${i}`,
        subtitle: `/Applications/App${i}.app`,
        icon: '💻',
        result_type: 'app' as const,
        metadata: {}
      }));
    });
  });
});

