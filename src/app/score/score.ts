import { Component, OnDestroy, computed, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../material.module';

const DURATION = 60; // 1 minute en secondes

@Component({
  selector: 'app-score',
  imports: [ReactiveFormsModule, MaterialModule],
  templateUrl: './score.html',
  styleUrl: './score.scss',
})
export class Score implements OnDestroy {
  readonly duration = DURATION;

  // Signals : l'application est zoneless, le décompte du setInterval doit notifier la vue.
  readonly team1Score = signal(0);
  readonly team2Score = signal(0);
  readonly timer = signal(DURATION);
  readonly timerRunning = signal(false);
  private timerInterval: ReturnType<typeof setInterval> | undefined;

  teamNamesForm = new FormGroup({
    team1Name: new FormControl(''),
    team2Name: new FormControl(''),
  });

  ngOnDestroy(): void {
    this.stopTimer();
  }

  addPoint(team: number): void {
    (team === 1 ? this.team1Score : this.team2Score).update((s) => s + 1);
  }

  removePoint(team: number): void {
    (team === 1 ? this.team1Score : this.team2Score).update((s) => Math.max(0, s - 1));
  }

  startTimer(): void {
    if (!this.timerRunning()) {
      this.timerRunning.set(true);
      this.timerInterval = setInterval(() => {
        if (this.timer() > 0) {
          this.timer.update((t) => t - 1);
        } else {
          this.stopTimer();
        }
      }, 1000);
    }
  }

  stopTimer(): void {
    this.timerRunning.set(false);
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = undefined;
    }
  }

  resetTimer(): void {
    this.stopTimer();
    this.timer.set(DURATION);
  }

  // Indigo du thème jusqu'à 10 s, glisse vers le rouge entre 10 et 5 s, rouge ensuite
  readonly barColor = computed(() => {
    const t = Math.min(1, Math.max(0, (10 - this.timer()) / 5));
    const from = [0x3f, 0x51, 0xb5];
    const to = [0xf4, 0x43, 0x36];
    const [r, g, b] = from.map((c, i) => Math.round(c + (to[i] - c) * t));
    return `rgb(${r}, ${g}, ${b})`;
  });

  readonly barTrackColor = computed(() =>
    this.barColor().replace('rgb', 'rgba').replace(')', ', 0.2)'),
  );

  formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  resetAll(): void {
    this.team1Score.set(0);
    this.team2Score.set(0);
    this.resetTimer();
  }
}
