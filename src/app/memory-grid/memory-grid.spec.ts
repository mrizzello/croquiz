import { TestBed } from '@angular/core/testing';

import { MemoryGrid } from './memory-grid';

describe('MemoryGrid', () => {
  it('renders 12 numbered empty cells', async () => {
    const fixture = TestBed.createComponent(MemoryGrid);
    await fixture.whenStable();
    const cells = (fixture.nativeElement as HTMLElement).querySelectorAll('.cell');
    expect(cells.length).toBe(12);
    expect([...cells].map((c) => c.textContent?.trim())).toEqual(
      Array.from({ length: 12 }, (_, i) => String(i + 1)),
    );
  });
});
