import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { Memory } from './memory';
import { MemoryService } from '../memory';

// n mots « <theme>1..n » pour le thème donné, au format du fichier.
function themeLines(theme: string, n: number): string {
  return Array.from({ length: n }, (_, i) => `${theme}${i + 1};${theme}`).join('\n');
}

describe('Memory', () => {
  let harness: RouterTestingHarness;
  let component: Memory;
  let fixture: ComponentFixture<unknown>;

  const items = () =>
    [...(fixture.nativeElement as HTMLElement).querySelectorAll('.words li')] as HTMLElement[];

  beforeEach(async () => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'memory', component: Memory }]),
      ],
    });
    harness = await RouterTestingHarness.create();
    component = await harness.navigateByUrl('/memory?theme=Animaux', Memory);
    fixture = harness.fixture;
    TestBed.inject(HttpTestingController)
      .expectOne('assets/memory.txt')
      .flush([themeLines('Animaux', 12), themeLines('Maison', 12)].join('\n'));
    harness.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('draws 12 words of the theme from the query param, all greyed', () => {
    expect(component.theme()).toBe('Animaux');
    expect(component.words().length).toBe(12);
    expect(component.words().every((w) => w.startsWith('Animaux'))).toBe(true);
    expect(items().length).toBe(12);
    expect(items().some((li) => li.classList.contains('lit'))).toBe(false);
  });

  it('lights one more word every interval and renders it', async () => {
    component.start();
    harness.detectChanges();
    expect(component.currentIndex()).toBe(0);
    expect(items()[0].classList).toContain('current');

    vi.advanceTimersByTime(3_000);
    await fixture.whenStable();
    expect(component.currentIndex()).toBe(1);
    expect(items()[0].classList).toContain('lit');
    expect(items()[0].classList).not.toContain('current');
    expect(items()[1].classList).toContain('current');
    expect(items()[2].classList).not.toContain('lit');
  });

  it('freezes on pause and resumes', () => {
    component.start();
    vi.advanceTimersByTime(4_000);
    component.pause();
    vi.advanceTimersByTime(20_000);
    expect(component.currentIndex()).toBe(1);

    component.start();
    vi.advanceTimersByTime(3_000);
    expect(component.currentIndex()).toBe(2);
  });

  it('finishes after 12 intervals of the 3 s default and stops', () => {
    expect(component.intervalSec()).toBe(3);
    component.start();
    vi.advanceTimersByTime(35_900);
    expect(component.finished()).toBe(false);
    vi.advanceTimersByTime(100);
    expect(component.finished()).toBe(true);
    expect(component.running()).toBe(false);
    expect(component.isLit(11)).toBe(true);
    expect(component.isCurrent(11)).toBe(false);
  });

  it('restart greys everything, reshuffles and relaunches', () => {
    const words = component.words();
    const draw = vi.spyOn(TestBed.inject(MemoryService), 'draw');
    component.start();
    vi.advanceTimersByTime(30_000);
    component.restart();
    expect(draw).toHaveBeenCalledWith('Animaux');
    expect([...component.words()].sort()).toEqual([...words].sort());
    expect(component.running()).toBe(true);
    expect(component.currentIndex()).toBe(0);
  });

  it('does not reshuffle when the interval changes before the first start', () => {
    const words = component.words();
    component.setIntervalSec(5);
    expect(component.words()).toEqual(words);
  });

  it('uses the chosen interval and resets when it changes', () => {
    component.start();
    vi.advanceTimersByTime(4_000);
    component.pause();
    component.setIntervalSec(2);
    expect(component.started()).toBe(false);

    component.start();
    vi.advanceTimersByTime(2_000);
    expect(component.currentIndex()).toBe(1);
  });
});

describe('Memory without theme', () => {
  it('mixes words from all themes', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'memory', component: Memory }]),
      ],
    });
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/memory', Memory);
    TestBed.inject(HttpTestingController)
      .expectOne('assets/memory.txt')
      .flush([themeLines('A', 6), themeLines('B', 6)].join('\n'));
    expect(component.theme()).toBeNull();
    expect([...component.words()].sort()).toEqual(
      [...Array.from({ length: 6 }, (_, i) => `A${i + 1}`), ...Array.from({ length: 6 }, (_, i) => `B${i + 1}`)].sort(),
    );
  });
});
