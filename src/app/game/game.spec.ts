import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Router, provideRouter } from '@angular/router';

import { Game } from './game';

describe('Game', () => {
  let component: Game;
  let fixture: ComponentFixture<Game>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Game],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Game);
    component = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('assets/words.txt').flush('Chaise;1\nMontre;1\nBoussole;2\nDragon;3');
    http
      .expectOne('assets/memory.txt')
      .flush(Array.from({ length: 12 }, (_, i) => `Mot${i};Animaux`).join('\n'));
    await fixture.whenStable();
  });

  it('does not start without a selection', () => {
    component.start();
    expect(component.play()).toBe(false);
  });

  it('plays only the words of the selected levels, then finishes', () => {
    component.toggleSelect('easy');
    component.start();

    expect(component.play()).toBe(true);
    expect([...component.words()].sort()).toEqual(['Chaise', 'Montre']);
    expect(component.cursor()).toBe(0);

    component.next();
    expect(component.cursor()).toBe(1);
    expect(component.finished()).toBe(false);

    component.next();
    expect(component.finished()).toBe(true);

    component.prev();
    expect(component.finished()).toBe(false);
    expect(component.cursor()).toBe(1);

    component.prev();
    component.prev();
    expect(component.cursor()).toBe(0);
  });

  it('toggles a level off', () => {
    component.toggleSelect('middle');
    component.toggleSelect('middle');
    expect(component.hasSelection()).toBe(false);
  });

  it('asks for confirmation before leaving a game in progress', () => {
    component.toggleSelect('easy');
    component.start();
    component.next();

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    component.home();
    expect(component.play()).toBe(true);

    confirmSpy.mockReturnValue(true);
    component.home();
    expect(component.play()).toBe(false);
    confirmSpy.mockRestore();
  });

  it('handles keyboard shortcuts', () => {
    component.toggleSelect('difficult');
    component.toggleSelect('middle');
    component.start();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(component.cursor()).toBe(1);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(component.cursor()).toBe(0);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(component.play()).toBe(false);
  });

  it('lists the Memory Drawing themes and opens the words screen with the chosen theme', async () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const labels = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('mat-list-option'),
    ].map((o) => o.textContent?.trim());
    expect(labels).toContain('Sans thème (mélange)');
    expect(labels).toContain('Animaux');

    component.openMemoryWords();
    expect(navigate).toHaveBeenLastCalledWith(['/memory'], { queryParams: {} });

    component.selectTheme('Animaux');
    component.openMemoryWords();
    expect(navigate).toHaveBeenLastCalledWith(['/memory'], { queryParams: { theme: 'Animaux' } });

    component.selectTheme('');
    component.openMemoryWords();
    expect(navigate).toHaveBeenLastCalledWith(['/memory'], { queryParams: {} });
  });
});
