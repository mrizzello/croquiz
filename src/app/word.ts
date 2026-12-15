import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

export type Level = 'easy' | 'middle' | 'difficult';

export interface WordEntry {
  text: string;
  level: Level;
}

const LEVEL_BY_CODE: Record<string, Level> = {
  '1': 'easy',
  '2': 'middle',
  '3': 'difficult',
};

// Fisher-Yates (aka Knuth) Shuffle
export function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Format d'une ligne : « mot;code » (code 1/2/3, défaut : middle).
export function parseWords(text: string): WordEntry[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const [word, code] = line.split(';');
      return { text: word.trim(), level: LEVEL_BY_CODE[code?.trim()] ?? 'middle' };
    });
}

@Injectable({
  providedIn: 'root',
})
export class WordService {
  private http = inject(HttpClient);

  readonly entries = toSignal(
    this.http.get('assets/words.txt', { responseType: 'text' }).pipe(map(parseWords)),
    { initialValue: [] as WordEntry[] },
  );
}
