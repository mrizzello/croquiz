import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { WordService, parseWords, shuffle } from './word';

describe('parseWords', () => {
  it('parses words and level codes, defaulting to middle', () => {
    expect(parseWords('Chaise;1\n\n Boussole ; 2 \nDragon;3\nInconnu')).toEqual([
      { text: 'Chaise', level: 'easy' },
      { text: 'Boussole', level: 'middle' },
      { text: 'Dragon', level: 'difficult' },
      { text: 'Inconnu', level: 'middle' },
    ]);
  });
});

describe('shuffle', () => {
  it('keeps the same elements without mutating the input', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
    expect([...result].sort()).toEqual(input);
  });
});

describe('WordService', () => {
  it('loads entries from assets/words.txt', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const service = TestBed.inject(WordService);
    const http = TestBed.inject(HttpTestingController);

    expect(service.entries()).toEqual([]);
    http.expectOne('assets/words.txt').flush('Chaise;1\nDragon;3');
    expect(service.entries()).toEqual([
      { text: 'Chaise', level: 'easy' },
      { text: 'Dragon', level: 'difficult' },
    ]);
    http.verify();
  });
});
