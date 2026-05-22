import type { Entry } from '../types/entries';
import type { RouletteConfig } from '../types/roulette';
import type { Team, TeamConfig, TeamGenerationResult } from '../types/teams';

type RandomSource = () => number;

const UINT32_RANGE = 0x100000000;

export function randomIndex(length: number): number {
  return secureRandomInt(length);
}

export function shuffleEntries(entries: Entry[], random?: RandomSource): Entry[] {
  const shuffled = [...entries];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = getRandomInt(index + 1, random);
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
}

export function drawWinners(
  entries: Entry[],
  config: RouletteConfig,
  random?: RandomSource,
): Entry[] {
  if (entries.length === 0 || config.winnerCount < 1) {
    return [];
  }

  if (config.allowRepeatedWinners) {
    return Array.from({ length: config.winnerCount }, () => {
      const index = getRandomInt(entries.length, random);
      return entries[index];
    });
  }

  return shuffleEntries(entries, random).slice(0, Math.min(config.winnerCount, entries.length));
}

export function generateTeams(
  entries: Entry[],
  config: TeamConfig,
  random?: RandomSource,
): TeamGenerationResult {
  const pool = shuffleEntries(entries, random);

  if (config.mode === 'custom-team-sizes') {
    return generateCustomTeams(pool, config);
  }

  return generateBalancedTeams(pool, config);
}

function generateBalancedTeams(entries: Entry[], config: TeamConfig): TeamGenerationResult {
  const teamCount = Math.max(0, config.teamCount);
  const teams: Team[] = Array.from({ length: teamCount }, (_, index) => ({
    id: cryptoId(),
    name: `Equipo ${index + 1}`,
    members: [],
  }));

  entries.forEach((entry, index) => {
    teams[index % teamCount]?.members.push(entry);
  });

  return {
    teams,
    unassigned: [],
    createdAt: new Date().toISOString(),
    config,
  };
}

function generateCustomTeams(entries: Entry[], config: TeamConfig): TeamGenerationResult {
  const teams: Team[] = config.customTeamSizes.map((size, index) => ({
    id: cryptoId(),
    name: `Equipo ${index + 1}`,
    members: entries.splice(0, Math.max(0, size)),
  }));

  return {
    teams,
    unassigned: entries,
    createdAt: new Date().toISOString(),
    config,
  };
}

function cryptoId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getRandomInt(maxExclusive: number, random?: RandomSource): number {
  if (!Number.isSafeInteger(maxExclusive) || maxExclusive < 1) {
    throw new RangeError('Random range must be a positive safe integer.');
  }

  if (random) {
    return Math.min(maxExclusive - 1, Math.floor(random() * maxExclusive));
  }

  return secureRandomInt(maxExclusive);
}

function secureRandomInt(maxExclusive: number): number {
  if (!Number.isSafeInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > UINT32_RANGE) {
    throw new RangeError('Random range must be between 1 and 2^32.');
  }

  const cryptoApi = typeof globalThis.crypto === 'object' ? globalThis.crypto : undefined;

  if (!cryptoApi || typeof cryptoApi.getRandomValues !== 'function') {
    return Math.floor(Math.random() * maxExclusive);
  }

  const limit = Math.floor(UINT32_RANGE / maxExclusive) * maxExclusive;
  const buffer = new Uint32Array(1);

  do {
    cryptoApi.getRandomValues(buffer);
  } while (buffer[0] >= limit);

  return buffer[0] % maxExclusive;
}
