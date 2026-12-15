import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';

const modules = [
  MatButtonModule,
  MatDividerModule,
  MatIconModule,
  MatListModule,
  MatProgressBarModule,
];

@NgModule({
  imports: modules,
  exports: modules,
})
export class MaterialModule {}
