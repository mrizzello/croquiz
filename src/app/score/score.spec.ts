import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Score } from './score';

describe('Score', () => {
  let component: Score;
  let fixture: ComponentFixture<Score>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Score],
    }).compileComponents();

    fixture = TestBed.createComponent(Score);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('adds and removes points, never below 0', () => {
    component.addPoint(1);
    component.addPoint(1);
    component.addPoint(2);
    component.removePoint(2);
    component.removePoint(2);
    expect(component.team1Score()).toBe(2);
    expect(component.team2Score()).toBe(0);
  });

  it('counts down and stops at 0', () => {
    vi.useFakeTimers();
    component.startTimer();
    expect(component.timerRunning()).toBe(true);

    vi.advanceTimersByTime(10_000);
    expect(component.timer()).toBe(50);

    vi.advanceTimersByTime(60_000);
    expect(component.timer()).toBe(0);
    expect(component.timerRunning()).toBe(false);
  });

  it('renders the countdown while running', async () => {
    vi.useFakeTimers();
    const display = () =>
      (fixture.nativeElement as HTMLElement).querySelector('.timer-display')?.textContent?.trim();
    expect(display()).toBe('01:00');
    component.startTimer();
    vi.advanceTimersByTime(3_000);
    await fixture.whenStable();
    expect(display()).toBe('00:57');
  });

  it('turns red in the last seconds', () => {
    expect(component.barColor()).toBe('rgb(63, 81, 181)');
    component.timer.set(5);
    expect(component.barColor()).toBe('rgb(244, 67, 54)');
  });

  it('formats time and resets all', () => {
    expect(component.formatTime(65)).toBe('01:05');
    component.addPoint(1);
    component.timer.set(12);
    component.resetAll();
    expect(component.team1Score()).toBe(0);
    expect(component.timer()).toBe(60);
  });
});
