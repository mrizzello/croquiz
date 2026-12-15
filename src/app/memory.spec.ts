import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { MemoryService, drawWords, parseMemory, playableThemes } from './memory';

// n mots « <prefix>1..n » pour le thème donné, au format du fichier.
function themeLines(theme: string, n: number, prefix = theme): string {
  return Array.from({ length: n }, (_, i) => `${prefix}${i + 1};${theme}`).join('\n');
}

describe('parseMemory', () => {
  it('parses « Mot;Thème » lines and skips incomplete ones', () => {
    expect(parseMemory('Chat;Animaux\n\n Pomme ; Nourriture \nOrphelin\n;Vide')).toEqual([
      { text: 'Chat', theme: 'Animaux' },
      { text: 'Pomme', theme: 'Nourriture' },
    ]);
  });
});

describe('playableThemes', () => {
  it('keeps file order and drops themes with fewer than 12 words', () => {
    const entries = parseMemory(
      [themeLines('B', 12), themeLines('Court', 11), themeLines('A', 13)].join('\n'),
    );
    expect(playableThemes(entries)).toEqual(['B', 'A']);
  });
});

describe('drawWords', () => {
  const entries = parseMemory([themeLines('A', 15), themeLines('B', 12)].join('\n'));

  it('draws 12 distinct words from the chosen theme', () => {
    const words = drawWords(entries, 'A');
    expect(words.length).toBe(12);
    expect(new Set(words).size).toBe(12);
    expect(words.every((w) => w.startsWith('A'))).toBe(true);
  });

  it('draws 12 distinct words from all themes without a theme', () => {
    const words = drawWords(entries, null);
    expect(words.length).toBe(12);
    expect(new Set(words).size).toBe(12);
  });

  it('returns nothing for an unknown theme', () => {
    expect(drawWords(entries, 'Inconnu')).toEqual([]);
  });
});

describe('MemoryService', () => {
  it('loads assets/memory.txt and exposes playable themes', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const service = TestBed.inject(MemoryService);
    const http = TestBed.inject(HttpTestingController);

    http.expectOne('assets/memory.txt').flush(themeLines('Animaux', 12));
    expect(service.themes()).toEqual(['Animaux']);
    expect(service.draw('Animaux').length).toBe(12);
    http.verify();
  });
});
