import type { Entry } from '../types/entries';

export function normalizeEntries(value: unknown): Entry[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (item): item is { id: string; name: string; avatarUrl?: unknown; savedEntryId?: unknown } =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as { id?: unknown }).id === 'string' &&
        typeof (item as { name?: unknown }).name === 'string',
    )
    .map((entry) => ({
      id: entry.id,
      name: entry.name,
      avatarUrl: typeof entry.avatarUrl === 'string' && entry.avatarUrl.trim() ? entry.avatarUrl.trim() : undefined,
      savedEntryId:
        typeof entry.savedEntryId === 'string' && entry.savedEntryId.trim() ? entry.savedEntryId.trim() : undefined,
    }));
}

export function normalizeLocalEntries(value: unknown): Entry[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (item): item is { id?: unknown; name: string; avatarUrl?: unknown } =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as { name?: unknown }).name === 'string' &&
        Boolean((item as { name: string }).name.trim()),
    )
    .map((entry) => {
      const name = entry.name.trim();
      const id = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : name;

      return {
        id,
        name,
        avatarUrl: typeof entry.avatarUrl === 'string' && entry.avatarUrl.trim() ? entry.avatarUrl.trim() : undefined,
      };
    });
}
