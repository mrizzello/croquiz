import { Component, OnDestroy, computed, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { MaterialModule } from '../material.module';
import { MEMORY_COUNT, MemoryService } from '../memory';

const TICK_MS = 100;

@Component({
  selector: 'app-memory',
  imports: [MaterialModule, RouterLink],
  templateUrl: './memory.html',
  styleUrl: './memory.scss',
})
export class Memory implements OnDestroy {
  private memoryService = inject(MemoryService);
  private route = inject(ActivatedRoute);

  protected readonly intervals = [2, 3, 5, 10];
  protected readonly count = MEMORY_COUNT;

  readonly theme = toSignal(this.route.queryParamMap.pipe(map((p) => p.get('theme'))), {
    initialValue: null,
  });

  protected readonly loaded = computed(() => this.memoryService.entries().length > 0);

  // Tirés au chargement (ou si le thème change), puis retirés avant chaque nouvelle partie.
  readonly words = linkedSignal(() => this.memoryService.draw(this.theme()));

  // Signals : l'application est zoneless, l'horloge doit notifier la vue.
  readonly intervalSec = signal(3);
  readonly elapsedMs = signal(0);
  readonly running = signal(false);
  readonly started = signal(false);

  private timer: ReturnType<typeof setInterval> | undefined;
  private lastTick = 0;

  private readonly intervalMs = computed(() => this.intervalSec() * 1000);
  private readonly totalMs = computed(() => this.intervalMs() * this.words().length);

  readonly finished = computed(
    () => this.started() && this.words().length > 0 && this.elapsedMs() >= this.totalMs(),
  );

  // Index du mot en cours (-1 avant le démarrage).
  readonly currentIndex = computed(() => {
    if (!this.started()) return -1;
    return Math.min(this.words().length - 1, Math.floor(this.elapsedMs() / this.intervalMs()));
  });

  // Avancement vers le mot suivant (ou vers la fin pour le dernier mot), en %.
  readonly nextProgress = computed(() => {
    if (!this.started()) return 0;
    if (this.finished()) return 100;
    return ((this.elapsedMs() % this.intervalMs()) / this.intervalMs()) * 100;
  });

  readonly secondsToNext = computed(() =>
    Math.ceil((this.intervalMs() - (this.elapsedMs() % this.intervalMs())) / 1000),
  );

  isLit(i: number): boolean {
    return i <= this.currentIndex();
  }

  isCurrent(i: number): boolean {
    return !this.finished() && i === this.currentIndex();
  }

  start(): void {
    if (this.running() || this.finished() || !this.words().length) return;
    this.started.set(true);
    this.running.set(true);
    this.lastTick = Date.now();
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }

  pause(): void {
    if (!this.running()) return;
    this.tick();
    this.clearTimer();
  }

  // Regrise tous les mots, les remélange et relance la séquence.
  restart(): void {
    this.reset();
    this.start();
  }

  setIntervalSec(sec: number): void {
    // Changer l'intervalle remet la séquence au départ (nouvelle partie).
    this.intervalSec.set(sec);
    this.reset();
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  private reset(): void {
    // Une partie entamée est remplacée par une nouvelle : nouveau tirage (mélange).
    if (this.started()) {
      this.words.set(this.memoryService.draw(this.theme()));
    }
    this.clearTimer();
    this.elapsedMs.set(0);
    this.started.set(false);
  }

  private tick(): void {
    const now = Date.now();
    this.elapsedMs.update((e) => Math.min(this.totalMs(), e + (now - this.lastTick)));
    this.lastTick = now;
    if (this.finished()) {
      this.clearTimer();
    }
  }

  private clearTimer(): void {
    this.running.set(false);
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }
}
