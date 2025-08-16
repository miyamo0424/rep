import { describe, it, expect } from 'vitest';
import { requiredXp } from '../lib/xp';

describe('requiredXp', () => {
  it('calculates for n=1..5', () => {
    expect(requiredXp(1)).toBe(Math.round(100 * Math.pow(1, 1.5)));
    expect(requiredXp(2)).toBe(Math.round(100 * Math.pow(2, 1.5)));
    expect(requiredXp(3)).toBe(Math.round(100 * Math.pow(3, 1.5)));
    expect(requiredXp(4)).toBe(Math.round(100 * Math.pow(4, 1.5)));
    expect(requiredXp(5)).toBe(Math.round(100 * Math.pow(5, 1.5)));
  });
});
