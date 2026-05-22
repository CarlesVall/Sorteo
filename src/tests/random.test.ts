import { afterEach, describe, expect, it, vi } from 'vitest';
import { drawWinners, randomIndex, shuffleEntries } from '../lib/random';
import type { Entry } from '../types/entries';

const entries: Entry[] = [
  { id: '1', name: 'Ana' },
  { id: '2', name: 'Carlos' },
  { id: '3', name: 'Maria' },
  { id: '4', name: 'Nora' },
];

describe('roulette random logic', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uses unbiased crypto-backed integer selection when available', () => {
    const values = [0xffffffff, 17];
    const getRandomValues = vi.fn((buffer: Uint32Array) => {
      buffer[0] = values.shift() ?? 0;
      return buffer;
    });

    vi.stubGlobal('crypto', { getRandomValues });

    expect(randomIndex(10)).toBe(7);
    expect(getRandomValues).toHaveBeenCalledTimes(2);
  });

  it('does not mutate the original list when shuffling', () => {
    const original = [...entries];
    const shuffled = shuffleEntries(entries, () => 0.1);

    expect(entries).toEqual(original);
    expect(shuffled).not.toBe(entries);
  });

  it('returns the requested winner count', () => {
    const winners = drawWinners(entries, {
      winnerCount: 2,
      drawMode: 'single-spin',
      allowRepeatedWinners: false,
      disableMultipleSpinAnimation: false,
      spinDurationSeconds: 2.4,
    });

    expect(winners).toHaveLength(2);
  });

  it('does not duplicate winners when repeated winners are disabled', () => {
    const winners = drawWinners(entries, {
      winnerCount: 4,
      drawMode: 'multiple-spins',
      allowRepeatedWinners: false,
      disableMultipleSpinAnimation: false,
      spinDurationSeconds: 2.4,
    });
    const ids = new Set(winners.map((winner) => winner.id));

    expect(ids.size).toBe(winners.length);
  });

  it('allows more winners than entries when repeated winners are enabled', () => {
    const winners = drawWinners(entries.slice(0, 2), {
      winnerCount: 5,
      drawMode: 'multiple-spins',
      allowRepeatedWinners: true,
      disableMultipleSpinAnimation: false,
      spinDurationSeconds: 2.4,
    });

    expect(winners).toHaveLength(5);
  });
});
