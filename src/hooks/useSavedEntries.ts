import { useCallback, useEffect, useMemo, useState } from 'react';
import { normalizeEntries, normalizeLocalEntries } from '../lib/entries';
import { storageKeys } from '../lib/storage';
import type { Entry } from '../types/entries';
import { useLocalStorage } from './useLocalStorage';

const localSavedEntriesPath = `${import.meta.env.BASE_URL}data/fichas-locales.json`;

type UseSavedEntriesResult = {
  savedEntries: Entry[];
  setSavedEntries: (entries: Entry[]) => void;
  localEntryIds: Set<string>;
};

export function useSavedEntries(): UseSavedEntriesResult {
  const [storedSavedEntries, setStoredSavedEntries] = useLocalStorage<unknown>(storageKeys.savedEntries, []);
  const [localSavedEntries, setLocalSavedEntries] = useState<Entry[]>([]);

  useEffect(() => {
    let isCurrent = true;

    async function loadLocalEntries() {
      try {
        const response = await fetch(localSavedEntriesPath, { cache: 'no-store' });

        if (!response.ok) {
          return;
        }

        const entries = normalizeLocalEntries(await response.json());

        if (isCurrent) {
          setLocalSavedEntries(entries);
        }
      } catch {
        // The local file is optional. Missing or invalid JSON simply means no repo-backed entries.
      }
    }

    loadLocalEntries();

    return () => {
      isCurrent = false;
    };
  }, []);

  const localEntryIds = useMemo(() => new Set(localSavedEntries.map((entry) => entry.id)), [localSavedEntries]);
  const browserSavedEntries = useMemo(() => normalizeEntries(storedSavedEntries), [storedSavedEntries]);

  const savedEntries = useMemo(
    () => [
      ...localSavedEntries,
      ...browserSavedEntries.filter((entry) => !localEntryIds.has(entry.id)),
    ],
    [browserSavedEntries, localEntryIds, localSavedEntries],
  );

  const setSavedEntries = useCallback(
    (entries: Entry[]) => {
      setStoredSavedEntries(entries.filter((entry) => !localEntryIds.has(entry.id)));
    },
    [localEntryIds, setStoredSavedEntries],
  );

  return { savedEntries, setSavedEntries, localEntryIds };
}
