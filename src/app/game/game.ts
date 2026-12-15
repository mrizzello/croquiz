import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { Router } from '@angular/router';
import { MaterialModule } from '../material.module';
import { MemoryService } from '../memory';
import { Level, WordService, shuffle } from '../word';

const LEVELS: { value: Level; label: string }[] = [
  { value: 'easy', label: 'Facile' },
  { value: 'middle', label: 'Moyen' },
  { value: 'difficult', label: 'Difficile' },
];

@Component({
  selector: 'app-game',
  imports: [MaterialModule],
  templateUrl: './game.html',
  styleUrl: './game.scss',
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-in', style({ opacity: 1 })),
      ]),
    ]),
    trigger('wordSwap', [
      transition('* => *', [
        style({ opacity: 0, transform: 'translateY(24px)' }),
        animate('200ms ease-out', style({ opacity: 1, transform: 'none' })),
      ]),
    ]),
  ],
})
export class Game {
  private wordService = inject(WordService);
  private router = inject(Router);
  protected readonly memoryService = inject(MemoryService);

  // Valeur de l'option « Sans thème » (une valeur null n'est pas fiable dans mat-list-option).
  protected readonly NO_THEME = '';

  // Niveaux ayant au moins un mot, avec leur nombre de mots.
  protected readonly levels = computed(() => {
    const entries = this.wordService.entries();
    return LEVELS.map((l) => ({
      ...l,
      count: entries.filter((e) => e.level === l.value).length,
    })).filter((l) => l.count > 0);
  });

  readonly selected = signal<ReadonlySet<Level>>(new Set());
  readonly hasSelection = computed(() => this.selected().size > 0);

  readonly words = signal<string[]>([]);
  readonly play = signal(false);
  readonly finished = signal(false);
  readonly cursor = signal(0);

  protected readonly progress = computed(() =>
    this.words().length ? ((this.cursor() + 1) / this.words().length) * 100 : 0,
  );

  toggleSelect(level: Level): void {
    this.selected.update((s) => {
      const next = new Set(s);
      if (next.has(level)) {
        next.delete(level);
      } else {
        next.add(level);
      }
      return next;
    });
  }

  start(): void {
    if (!this.hasSelection()) {
      return;
    }
    const selected = this.selected();
    const tmp = this.wordService
      .entries()
      .filter((e) => selected.has(e.level))
      .map((e) => e.text);
    this.words.set(shuffle(tmp));
    this.cursor.set(0);
    this.finished.set(false);
    this.play.set(true);
  }

  prev(): void {
    if (this.finished()) {
      this.finished.set(false);
    } else if (this.cursor() > 0) {
      this.cursor.update((c) => c - 1);
    }
  }

  next(): void {
    if (this.cursor() < this.words().length - 1) {
      this.cursor.update((c) => c + 1);
    } else {
      this.finished.set(true);
    }
  }

  home(): void {
    if (this.cursor() > 0 && !this.finished() && !confirm('Quitter la partie en cours ?')) {
      return;
    }
    this.play.set(false);
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (!this.play()) {
      return;
    }
    switch (event.key) {
      case 'ArrowLeft':
        this.prev();
        break;
      case 'ArrowRight':
        if (!this.finished()) {
          this.next();
        }
        break;
      case 'Escape':
        this.home();
        break;
    }
  }

  openScoreWindow(): void {
    // Routage par hash : fonctionne sous le base-href de GitHub Pages sans passer par 404.html.
    window.open(location.pathname + '#/score', '_blank');
  }

  selectTheme(theme: string): void {
    this.memoryService.selectedTheme.set(theme === this.NO_THEME ? null : theme);
  }

  openMemoryWords(): void {
    const theme = this.memoryService.selectedTheme();
    this.router.navigate(['/memory'], { queryParams: theme ? { theme } : {} });
  }

  openMemoryGrid(): void {
    window.open(location.pathname + '#/memory-grid', '_blank');
  }
}
