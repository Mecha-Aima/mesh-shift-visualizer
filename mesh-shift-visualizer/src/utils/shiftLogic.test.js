import {
  applyColShift,
  applyRowShift,
  buildInitialGrid,
  meshSteps,
  ringSteps,
  sqrtP,
} from './shiftLogic';
import { describe, expect, it } from 'vitest';

describe('shiftLogic', () => {
  it('returns integer sqrt for valid p values', () => {
    expect(sqrtP(4)).toBe(2);
    expect(sqrtP(9)).toBe(3);
    expect(sqrtP(16)).toBe(4);
    expect(sqrtP(64)).toBe(8);
  });

  it('builds initial grid with index/data identity', () => {
    const grid = buildInitialGrid(9);
    expect(grid).toHaveLength(9);
    grid.forEach((cell, i) => {
      expect(cell.index).toBe(i);
      expect(cell.data).toBe(i);
    });
  });

  it('matches PRD worked example states for p=16 q=5', () => {
    const initial = buildInitialGrid(16);
    const stage1 = applyRowShift(initial, 16, 5);
    const stage2 = applyColShift(stage1, 16, 5);

    expect(stage1.map((x) => x.data)).toEqual([
      3, 0, 1, 2, 7, 4, 5, 6, 11, 8, 9, 10, 15, 12, 13, 14,
    ]);

    expect(stage2.map((x) => x.data)).toEqual([
      15, 12, 13, 14, 3, 0, 1, 2, 7, 4, 5, 6, 11, 8, 9, 10,
    ]);
  });

  it('keeps physical indices fixed after shifts', () => {
    const initial = buildInitialGrid(25);
    const stage1 = applyRowShift(initial, 25, 7);
    const stage2 = applyColShift(stage1, 25, 7);

    stage1.forEach((cell, i) => expect(cell.index).toBe(i));
    stage2.forEach((cell, i) => expect(cell.index).toBe(i));
  });

  it('computes mesh and ring step formulas', () => {
    expect(meshSteps(16, 5)).toBe(2);
    expect(ringSteps(16, 5)).toBe(5);
    expect(meshSteps(64, 63)).toBe(14);
    expect(ringSteps(64, 63)).toBe(1);
  });

  it('can differ from strict ring permutation when rs > 0', () => {
    const p = 16;
    const q = 5;
    const initial = buildInitialGrid(p);
    const stage1 = applyRowShift(initial, p, q);
    const stage2 = applyColShift(stage1, p, q);

    const strictRing = Array.from({ length: p }, (_, i) => (i - q + p) % p);
    expect(stage2.map((x) => x.data)).not.toEqual(strictRing);
  });
});
