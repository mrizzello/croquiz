import { Routes } from '@angular/router';
import { Game } from './game/game';
import { Score } from './score/score';

export const routes: Routes = [
  { path: '', component: Game },
  { path: 'score', component: Score },
  { path: '**', redirectTo: '' },
];
