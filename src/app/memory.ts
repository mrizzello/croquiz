import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { shuffle } from './word';

export const MEMORY_COUNT = 12;

export interface MemoryEntry {
  text: string;
  theme: string;
}

// Format d'une ligne : « Mot;Thème ».
export function parseMemory(text: string): MemoryEntry[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const [word, theme] = line.split(';');
      return { text: word.trim(), theme: theme?.trim() ?? '' };
    })
    .filter((e) => e.text && e.theme);
}

// Thèmes distincts, dans l'ordre du fichier, ayant au moins MEMORY_COUNT mots.
export function playableThemes(entries: MemoryEntry[]): string[] {
  const counts = new Map<string, number>();
  for (const e of entries) {
    counts.set(e.theme, (counts.get(e.theme) ?? 0) + 1);
  }
  return [...counts].filter(([, n]) => n >= MEMORY_COUNT).map(([theme]) => theme);
}

// 12 mots distincts du thème, ou de tous les thèmes si theme est null.
export function drawWords(entries: MemoryEntry[], theme: string | null): string[] {
  const pool = entries.filter((e) => theme === null || e.theme === theme).map((e) => e.text);
  return shuffle([...new Set(pool)]).slice(0, MEMORY_COUNT);
}

@Injectable({
  providedIn: 'root',
})
export class MemoryService {
  private http = inject(HttpClient);

  readonly entries = toSignal(
    this.http.get('assets/memory.txt', { responseType: 'text' }).pipe(map(parseMemory)),
    { initialValue: [] as MemoryEntry[] },
  );

  readonly themes = computed(() => playableThemes(this.entries()));

  // Choix fait sur l'accueil (null = sans thème).
  readonly selectedTheme = signal<string | null>(null);

  draw(theme: string | null): string[] {
    return drawWords(this.entries(), theme);
  }
}
