import type { Entry } from '../types/entries';
import type { RouletteConfig } from '../types/roulette';
import type { Team, TeamConfig, TeamGenerationResult } from '../types/teams';

type RandomSource = () => number;

const defaultRandom: RandomSource = () => Math.random();

export function shuffleEntries(entries: Entry[], random: RandomSource = defaultRandom): Entry[] {
  const shuffled = [...entries];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
}

export function drawWinners(
  entries: Entry[],
  config: RouletteConfig,
  random: RandomSource = defaultRandom,
): Entry[] {
  if (entries.length === 0 || config.winnerCount < 1) {
    return [];
  }

  if (config.allowRepeatedWinners) {
    return Array.from({ length: config.winnerCount }, () => {
      const index = Math.floor(random() * entries.length);
      return entries[index];
    });
  }

  return shuffleEntries(entries, random).slice(0, Math.min(config.winnerCount, entries.length));
}

export function generateTeams(
  entries: Entry[],
  config: TeamConfig,
  random: RandomSource = defaultRandom,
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
