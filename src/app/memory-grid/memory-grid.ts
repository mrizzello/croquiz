import { Component } from '@angular/core';
import { MEMORY_COUNT } from '../memory';

@Component({
  selector: 'app-memory-grid',
  templateUrl: './memory-grid.html',
  styleUrl: './memory-grid.scss',
})
export class MemoryGrid {
  // Cases vides numérotées : le dessin se fait avec l'outil d'annotation de l'écran.
  protected readonly cells = Array.from({ length: MEMORY_COUNT }, (_, i) => i + 1);
}
