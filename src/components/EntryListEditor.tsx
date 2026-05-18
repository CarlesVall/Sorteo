import { Link } from 'react-router-dom';
import { useMemo, useState } from 'react';
import type { Entry } from '../types/entries';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { EntryAvatar } from './EntryAvatar';

type EntryListEditorProps = {
  entries: Entry[];
  onChange: (entries: Entry[]) => void;
  title: string;
  singularLabel: string;
  placeholder: string;
  savedEntries?: Entry[];
};

export function EntryListEditor({
  entries,
  onChange,
  title,
  singularLabel,
  placeholder,
  savedEntries = [],
}: EntryListEditorProps) {
  const [singleValue, setSingleValue] = useState('');
  const [bulkValue, setBulkValue] = useState('');

  const duplicateNames = useMemo(() => {
    const counts = entries.reduce<Record<string, number>>((acc, entry) => {
      const key = entry.name.trim().toLowerCase();
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts)
      .filter(([, count]) => count > 1)
      .map(([name]) => name);
  }, [entries]);

  const usedSavedEntryIds = useMemo(() => {
    return new Set(entries.map((entry) => entry.savedEntryId).filter((value): value is string => Boolean(value)));
  }, [entries]);

  function addEntries(names: string[]) {
    const cleanNames = names.map((name) => name.trim()).filter(Boolean);

    if (cleanNames.length === 0) {
      return;
    }

    onChange([
      ...entries,
      ...cleanNames.map((name) => ({
        id: createId(),
        name,
      })),
    ]);
  }

  function addSavedEntry(entry: Entry) {
    if (usedSavedEntryIds.has(entry.id)) {
      return;
    }

    onChange([
      ...entries,
      {
        id: createId(),
        name: entry.name,
        avatarUrl: entry.avatarUrl,
        savedEntryId: entry.id,
      },
    ]);
  }

  function updateEntry(id: string, name: string) {
    onChange(entries.map((entry) => (entry.id === id ? { ...entry, name } : entry)));
  }

  function removeEntry(id: string) {
    onChange(entries.filter((entry) => entry.id !== id));
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-black text-[#111111]">{title}</h2>
        <p className="mt-1 text-sm text-[#064d38]">{entries.length} elementos en la lista</p>
      </div>

      <section className="rounded-lg border border-[#d4af37]/70 bg-[#e7f0df] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-black uppercase text-[#111111]">Fichas guardadas</h3>
          <Link
            to="/fichas"
            className="rounded-md border border-[#d4af37] bg-[#0b6b4f] px-3 py-2 text-sm font-black uppercase text-[#fffdf2] transition hover:bg-[#0f7a57]"
          >
            Gestionar fichas
          </Link>
        </div>
        {savedEntries.length > 0 ? (
          <ul className="mt-3 grid gap-2">
            {savedEntries.map((entry) => {
                const alreadyAdded = usedSavedEntryIds.has(entry.id);
                return (
                <li
                  key={entry.id}
                  className="grid gap-2 rounded-md border border-[#d4af37]/60 bg-[#fff8dc] p-2 sm:grid-cols-[auto_1fr_auto] sm:items-center"
                >
                  <EntryAvatar entry={entry} className="size-10" />
                  <span className="break-words text-sm font-black text-[#111111]">{entry.name}</span>
                  <Button type="button" onClick={() => addSavedEntry(entry)} disabled={alreadyAdded}>
                    {alreadyAdded ? 'Agregada' : 'Agregar'}
                  </Button>
                </li>
                );
              })}
          </ul>
        ) : (
          <p className="mt-3 rounded-md border border-dashed border-[#d4af37] bg-[#fff8dc] p-3 text-sm font-semibold text-[#064d38]">
            Todavia no hay fichas. Crea algunas para agregarlas rapido aqui.
          </p>
        )}
      </section>

      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <label className="grid gap-1 text-sm font-semibold text-[#064d38]">
          Anadir {singularLabel}
          <input
            className="min-h-11 rounded-md border border-[#d4af37]/70 bg-[#fffdf2] px-3 text-[#111111] outline-none transition focus:border-[#c1122f] focus:ring-2 focus:ring-[#d4af37]/40"
            value={singleValue}
            onChange={(event) => setSingleValue(event.target.value)}
            placeholder={placeholder}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                addEntries([singleValue]);
                setSingleValue('');
              }
            }}
          />
        </label>
        <Button
          className="self-end"
          type="button"
          onClick={() => {
            addEntries([singleValue]);
            setSingleValue('');
          }}
        >
          Anadir
        </Button>
      </div>

      <label className="grid gap-1 text-sm font-semibold text-[#064d38]">
        Pegar varios, uno por linea
        <textarea
          className="min-h-24 resize-y rounded-md border border-[#d4af37]/70 bg-[#fffdf2] px-3 py-2 text-[#111111] outline-none transition focus:border-[#c1122f] focus:ring-2 focus:ring-[#d4af37]/40"
          value={bulkValue}
          onChange={(event) => setBulkValue(event.target.value)}
          placeholder={'Ana\nCarlos\nMaria'}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            addEntries(bulkValue.split(/\r?\n/));
            setBulkValue('');
          }}
        >
          Anadir lineas
        </Button>
        <Button type="button" variant="ghost" onClick={() => onChange([])} disabled={entries.length === 0}>
          Limpiar lista
        </Button>
      </div>

      {duplicateNames.length > 0 ? (
        <p className="rounded-md border border-[#d4af37] bg-[#fff8dc] px-3 py-2 text-sm font-medium text-[#7a5a00]">
          Posibles duplicados: {duplicateNames.join(', ')}
        </p>
      ) : null}

      {entries.length === 0 ? (
        <EmptyState title="Lista vacia" description="Anade nombres manualmente o pega varias lineas." />
      ) : (
        <ul className="grid gap-2">
          {entries.map((entry, index) => (
            <li
              key={entry.id}
              className="grid gap-2 rounded-md border border-[#d4af37]/60 bg-[#e7f0df] p-2 sm:grid-cols-[auto_auto_1fr_auto] sm:items-center"
            >
              <span className="grid size-8 place-items-center rounded-md bg-[#0b6b4f] text-sm font-black text-[#fffdf2] ring-1 ring-[#d4af37]">
                {index + 1}
              </span>
              <EntryAvatar entry={entry} className="size-10" />
              <label className="sr-only" htmlFor={`entry-${entry.id}`}>
                Editar {entry.name}
              </label>
              <input
                id={`entry-${entry.id}`}
                className="min-h-10 rounded-md border border-[#d4af37]/70 bg-[#fffdf2] px-3 text-[#111111] outline-none transition focus:border-[#c1122f] focus:ring-2 focus:ring-[#d4af37]/40"
                value={entry.name}
                onChange={(event) => updateEntry(entry.id, event.target.value)}
              />
              <Button type="button" variant="ghost" onClick={() => removeEntry(entry.id)}>
                Eliminar
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function createId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
