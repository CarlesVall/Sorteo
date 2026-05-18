import { useState } from 'react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { EntryAvatar } from '../../components/EntryAvatar';
import { ImageUploadButton } from '../../components/ImageUploadButton';
import { useSavedEntries } from '../../hooks/useSavedEntries';

export function SavedEntriesPage() {
  const { savedEntries, setSavedEntries, localEntryIds } = useSavedEntries();
  const [name, setName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  function addSavedEntry() {
    const cleanName = name.trim();

    if (!cleanName) {
      return;
    }

    setSavedEntries([
      ...savedEntries,
      {
        id: createId(),
        name: cleanName,
        avatarUrl: cleanAvatarUrl(avatarUrl),
      },
    ]);
    setName('');
    setAvatarUrl('');
  }

  function updateEntryName(id: string, nextName: string) {
    if (localEntryIds.has(id)) {
      return;
    }

    setSavedEntries(savedEntries.map((entry) => (entry.id === id ? { ...entry, name: nextName } : entry)));
  }

  function updateEntryAvatar(id: string, nextAvatarUrl: string) {
    if (localEntryIds.has(id)) {
      return;
    }

    setSavedEntries(
      savedEntries.map((entry) =>
        entry.id === id ? { ...entry, avatarUrl: cleanAvatarUrl(nextAvatarUrl) } : entry,
      ),
    );
  }

  function removeEntry(id: string) {
    if (localEntryIds.has(id)) {
      return;
    }

    setSavedEntries(savedEntries.filter((entry) => entry.id !== id));
  }

  return (
    <div className="space-y-6">
      <Card className="border-[#d4af37] bg-[radial-gradient(circle_at_top,#fffdf2_0%,#e7f0df_52%,#b9d8c7_100%)]">
        <div className="grid gap-4 lg:grid-cols-[auto_1fr_auto_auto] lg:items-end">
          <div className="grid justify-items-center gap-2">
            <EntryAvatar entry={{ name, avatarUrl }} className="size-16" />
          </div>
          <label className="grid gap-1 text-sm font-semibold text-[#064d38]">
            Nombre
            <input
              className="min-h-11 rounded-md border border-[#d4af37]/70 bg-[#fffdf2] px-3 text-[#111111] outline-none transition focus:border-[#c1122f] focus:ring-2 focus:ring-[#d4af37]/40"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Nombre de la ficha"
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addSavedEntry();
                }
              }}
            />
          </label>
          <ImageUploadButton label={avatarUrl ? 'Cambiar imagen' : 'Subir imagen'} onImage={setAvatarUrl} />
          <Button type="button" onClick={addSavedEntry}>
            Guardar ficha
          </Button>
        </div>
        {avatarUrl ? (
          <div className="mt-3">
            <Button type="button" variant="ghost" onClick={() => setAvatarUrl('')}>
              Quitar imagen
            </Button>
          </div>
        ) : null}
      </Card>

      <Card>
        {savedEntries.length === 0 ? (
          <EmptyState title="Sin fichas" description="Crea tus participantes u opciones habituales aqui." />
        ) : (
          <ul className="grid gap-3">
            {savedEntries.map((entry) => {
              const isLocalEntry = localEntryIds.has(entry.id);

              return (
                <li
                  key={entry.id}
                  className="grid gap-3 rounded-lg border border-[#d4af37]/70 bg-[#e7f0df] p-3 md:grid-cols-[auto_1fr_auto_auto_auto] md:items-center"
                >
                  <EntryAvatar entry={entry} className="size-14" />
                  <label className="grid gap-1 text-sm font-semibold text-[#064d38]">
                    Nombre
                    <input
                      className="min-h-10 rounded-md border border-[#d4af37]/70 bg-[#fffdf2] px-3 text-[#111111] outline-none transition disabled:bg-[#cfe3d6] disabled:text-[#415047] focus:border-[#c1122f] focus:ring-2 focus:ring-[#d4af37]/40"
                      value={entry.name}
                      disabled={isLocalEntry}
                      onChange={(event) => updateEntryName(entry.id, event.target.value)}
                    />
                  </label>
                  {isLocalEntry ? (
                    <span className="inline-flex min-h-10 items-center justify-center rounded-md border border-[#d4af37] bg-[#fff8dc] px-3 py-2 text-sm font-black uppercase text-[#064d38]">
                      Local
                    </span>
                  ) : (
                    <ImageUploadButton
                      label={entry.avatarUrl ? 'Cambiar imagen' : 'Subir imagen'}
                      onImage={(nextAvatarUrl) => updateEntryAvatar(entry.id, nextAvatarUrl)}
                    />
                  )}
                  {!isLocalEntry && entry.avatarUrl ? (
                    <Button type="button" variant="ghost" onClick={() => updateEntryAvatar(entry.id, '')}>
                      Quitar imagen
                    </Button>
                  ) : null}
                  {!isLocalEntry ? (
                    <Button type="button" variant="ghost" onClick={() => removeEntry(entry.id)}>
                      Eliminar
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}

function cleanAvatarUrl(value: string | undefined) {
  const cleanValue = value?.trim();

  return cleanValue ? cleanValue : undefined;
}

function createId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
