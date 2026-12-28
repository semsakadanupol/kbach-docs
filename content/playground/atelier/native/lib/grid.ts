import type { Project } from '../data/projects';

/** A card's cell: its row and column from 0, and how many rows and columns it takes. */
export interface Cell {
  row: number;
  col: number;
  tall: number;
  wide: number;
}

/**
 * Where each card goes in a grid of so many columns: the first room after the card before it, as a
 * CSS grid places them (a phone has no grid layout). In one column every card is one cell.
 */
export function gridPlaces(projects: Project[], columns: number): { places: Cell[]; rows: number } {
  const taken = new Set<string>();
  const places: Cell[] = [];
  let at = 0;
  let rows = 0;
  for (const { size } of projects) {
    const wide = columns > 1 && size === 'wide' ? 2 : 1;
    const tall = columns > 1 && size === 'tall' ? 2 : 1;
    const cellsAt = (row: number, col: number) =>
      Array.from({ length: wide * tall }, (_, i) => [row + Math.floor(i / wide), col + (i % wide)]);
    for (; ; at++) {
      const row = Math.floor(at / columns);
      const col = at % columns;
      const cells = cellsAt(row, col).map(String);
      if (col + wide > columns || cells.some((cell) => taken.has(cell))) continue;
      cells.forEach((cell) => taken.add(cell));
      places.push({ row, col, tall, wide });
      rows = Math.max(rows, row + tall);
      break;
    }
  }
  return { places, rows };
}
