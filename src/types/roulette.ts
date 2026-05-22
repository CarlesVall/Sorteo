import type { Entry } from './entries';

export type RouletteDrawMode = 'single-spin' | 'multiple-spins';

export type RouletteConfig = {
  winnerCount: number;
  drawMode: RouletteDrawMode;
  allowRepeatedWinners: boolean;
  disableMultipleSpinAnimation: boolean;
  spinDurationSeconds: number;
};

export type RouletteResult = {
  winners: Entry[];
  createdAt: string;
  config: RouletteConfig;
};
