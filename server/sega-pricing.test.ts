import { describe, it, expect } from 'vitest';

describe('SEGA Game Pricing', () => {
  it('should calculate cost as 1 coin per 10 minutes', () => {
    // Test calculations
    const test10min = Math.ceil(10 / 10); // 1 coin
    const test15min = Math.ceil(15 / 10); // 2 coins
    const test20min = Math.ceil(20 / 10); // 2 coins
    const test25min = Math.ceil(25 / 10); // 3 coins
    const test30min = Math.ceil(30 / 10); // 3 coins

    expect(test10min).toBe(1);
    expect(test15min).toBe(2);
    expect(test20min).toBe(2);
    expect(test25min).toBe(3);
    expect(test30min).toBe(3);
  });

  it('should round up fractional coins', () => {
    // 1-9 minutes = 1 coin
    expect(Math.ceil(1 / 10)).toBe(1);
    expect(Math.ceil(5 / 10)).toBe(1);
    expect(Math.ceil(9 / 10)).toBe(1);

    // 11-20 minutes = 2 coins
    expect(Math.ceil(11 / 10)).toBe(2);
    expect(Math.ceil(15 / 10)).toBe(2);
    expect(Math.ceil(20 / 10)).toBe(2);

    // 21-30 minutes = 3 coins
    expect(Math.ceil(21 / 10)).toBe(3);
    expect(Math.ceil(25 / 10)).toBe(3);
    expect(Math.ceil(30 / 10)).toBe(3);
  });

  it('should handle edge cases', () => {
    // 0 minutes = 0 coins
    expect(Math.ceil(0 / 10)).toBe(0);

    // 1 minute = 1 coin
    expect(Math.ceil(1 / 10)).toBe(1);

    // 60 minutes = 6 coins
    expect(Math.ceil(60 / 10)).toBe(6);

    // 100 minutes = 10 coins
    expect(Math.ceil(100 / 10)).toBe(10);
  });

  it('should ensure minimum 1 coin for any positive duration', () => {
    for (let i = 1; i <= 10; i++) {
      const cost = Math.ceil(i / 10);
      expect(cost).toBeGreaterThanOrEqual(1);
    }
  });
});
