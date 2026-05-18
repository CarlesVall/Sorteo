import { describe, expect, it } from 'vitest';
import { generateTeams } from '../lib/random';
import { validateTeams } from '../lib/validation';
import type { Entry } from '../types/entries';

const entries: Entry[] = Array.from({ length: 10 }, (_, index) => ({
  id: String(index + 1),
  name: `Persona ${index + 1}`,
}));

describe('team generation logic', () => {
  it('assigns every participant in number-of-teams mode', () => {
    const result = generateTeams(entries, {
      mode: 'number-of-teams',
      teamCount: 3,
      customTeamSizes: [],
      allowUnassigned: false,
    });

    expect(result.teams.flatMap((team) => team.members)).toHaveLength(10);
    expect(result.unassigned).toHaveLength(0);
  });

  it('creates balanced team sizes', () => {
    const result = generateTeams(entries, {
      mode: 'number-of-teams',
      teamCount: 3,
      customTeamSizes: [],
      allowUnassigned: false,
    });
    const sizes = result.teams.map((team) => team.members.length);

    expect(sizes).toEqual([4, 3, 3]);
  });

  it('respects custom team sizes', () => {
    const result = generateTeams(entries, {
      mode: 'custom-team-sizes',
      teamCount: 2,
      customTeamSizes: [3, 4],
      allowUnassigned: true,
    });

    expect(result.teams.map((team) => team.members.length)).toEqual([3, 4]);
  });

  it('places overflow participants in unassigned when allowed', () => {
    const result = generateTeams(entries, {
      mode: 'custom-team-sizes',
      teamCount: 2,
      customTeamSizes: [3, 3],
      allowUnassigned: true,
    });

    expect(result.unassigned).toHaveLength(4);
  });

  it('validates overflow participants when unassigned is disabled', () => {
    const errors = validateTeams(entries, {
      mode: 'custom-team-sizes',
      teamCount: 2,
      customTeamSizes: [3, 3],
      allowUnassigned: false,
    });

    expect(errors).toContain('No hay plazas suficientes para todos los participantes.');
  });
});
