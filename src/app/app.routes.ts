import { Routes } from '@angular/router';
import { Game } from './game/game';
import { Score } from './score/score';
import { Memory } from './memory/memory';
import { MemoryGrid } from './memory-grid/memory-grid';

export const routes: Routes = [
  { path: '', component: Game },
  { path: 'score', component: Score },
  { path: 'memory', component: Memory },
  { path: 'memory-grid', component: MemoryGrid },
  { path: '**', redirectTo: '' },
];
