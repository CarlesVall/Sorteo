import type { Entry } from '../types/entries';
import type { RouletteConfig } from '../types/roulette';
import type { TeamConfig } from '../types/teams';

export function validateRoulette(entries: Entry[], config: RouletteConfig): string[] {
  const errors: string[] = [];

  if (entries.length < 2) {
    errors.push('Anade al menos 2 opciones.');
  }

  if (config.winnerCount < 1) {
    errors.push('El numero de ganadores debe ser como minimo 1.');
  }

  if (!config.allowRepeatedWinners && config.winnerCount > entries.length) {
    errors.push('Hay mas ganadores que opciones. Reduce ganadores o permite ganadores repetidos.');
  }

  return errors;
}

export function validateTeams(entries: Entry[], config: TeamConfig): string[] {
  const errors: string[] = [];

  if (entries.length < 2) {
    errors.push('Anade al menos 2 participantes.');
  }

  if (config.mode === 'number-of-teams') {
    if (config.teamCount < 2) {
      errors.push('La cantidad de equipos debe ser como minimo 2.');
    }
  } else {
    if (config.customTeamSizes.length < 1) {
      errors.push('Define al menos un equipo.');
    }

    if (config.customTeamSizes.some((size) => size < 1)) {
      errors.push('Los tamaños de equipo deben ser mayores que 0.');
    }

    const totalSeats = config.customTeamSizes.reduce((total, size) => total + size, 0);
    if (!config.allowUnassigned && totalSeats < entries.length) {
      errors.push('No hay plazas suficientes para todos los participantes.');
    }
  }

  return errors;
}
