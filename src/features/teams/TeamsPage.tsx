import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EntryListEditor } from '../../components/EntryListEditor';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useSavedEntries } from '../../hooks/useSavedEntries';
import { generateTeams } from '../../lib/random';
import { storageKeys } from '../../lib/storage';
import { validateTeams } from '../../lib/validation';
import type { Entry } from '../../types/entries';
import type { TeamConfig, TeamGenerationResult } from '../../types/teams';
import { TeamConfigForm } from './TeamConfigForm';
import { TeamResultView } from './TeamResultView';

const initialConfig: TeamConfig = {
  mode: 'number-of-teams',
  teamCount: 2,
  customTeamSizes: [2, 2],
  allowUnassigned: true,
};

export function TeamsPage() {
  const [storedEntries, setStoredEntries] = useLocalStorage<unknown>(storageKeys.teamEntries, []);
  const { savedEntries } = useSavedEntries();
  const [storedConfig, setStoredConfig] = useLocalStorage<unknown>(storageKeys.teamConfig, initialConfig);
  const [storedResult, setStoredResult] = useLocalStorage<unknown>(storageKeys.teamResult, null);
  const [previewResult, setPreviewResult] = useState<TeamGenerationResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const generationTokenRef = useRef(0);
  const entries = useMemo(() => normalizeEntries(storedEntries), [storedEntries]);
  const config = useMemo(() => normalizeTeamConfig(storedConfig), [storedConfig]);
  const result = useMemo(() => normalizeTeamResult(storedResult), [storedResult]);
  const visibleResult = previewResult ?? result;

  const errors = useMemo(() => validateTeams(entries, config), [entries, config]);
  const customSeats = config.customTeamSizes.reduce((total, size) => total + size, 0);
  const hasShortCustomCapacity = config.mode === 'custom-team-sizes' && customSeats > entries.length;

  useEffect(() => {
    return () => {
      generationTokenRef.current += 1;
    };
  }, []);

  async function runGeneration() {
    if (errors.length > 0 || isGenerating) {
      return;
    }

    const token = generationTokenRef.current + 1;
    generationTokenRef.current = token;
    setIsGenerating(true);

    for (let step = 0; step < SHUFFLE_STEPS; step += 1) {
      if (generationTokenRef.current !== token) {
        return;
      }

      const draft = generateTeams(entries, config);
      setPreviewResult({
        ...draft,
        createdAt: new Date().toISOString(),
      });
      await delay(SHUFFLE_STEP_MS);
    }

    if (generationTokenRef.current !== token) {
      return;
    }

    const finalResult = generateTeams(entries, config);
    setStoredResult(finalResult);
    setPreviewResult(null);
    setIsGenerating(false);
  }

  return (
    <div className="space-y-6">
      <Card className="border-[#d4af37] bg-[radial-gradient(circle_at_top,#fffdf2_0%,#e7f0df_52%,#b9d8c7_100%)]">
        <div className="mx-auto w-full max-w-[24rem]">
          <Button
            type="button"
            onClick={runGeneration}
            disabled={errors.length > 0 || isGenerating}
            className="w-full py-2.5 text-sm font-black uppercase tracking-[0.04em] shadow-[6px_6px_0_#0b6b4f]"
          >
            {isGenerating ? 'Barajando...' : result ? 'Regenerar equipos' : 'Generar equipos'}
          </Button>
          {errors.length > 0 ? (
            <ul className="mt-4 grid gap-2 rounded-md border border-[#c1122f] bg-[#fff1f2] p-3 text-sm font-semibold text-[#b11226]">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </Card>

      <Card>
        <TeamResultView result={visibleResult} isGenerating={isGenerating} />
      </Card>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        <Card>
          <EntryListEditor
            entries={entries}
            onChange={setStoredEntries}
            savedEntries={savedEntries}
            title="Participantes"
            singularLabel="participante"
            placeholder="Nombre del participante"
          />
        </Card>
        <div className="space-y-5">
          <Card>
            <TeamConfigForm config={config} onChange={setStoredConfig} />
          </Card>
          <Card>
            <div className="rounded-lg border border-[#d4af37]/70 bg-[#e7f0df] p-4">
              <p className="text-sm font-semibold text-[#064d38]">Resumen</p>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-[#064d38]">Participantes</dt>
                  <dd className="text-xl font-black text-[#111111]">{entries.length}</dd>
                </div>
                <div>
                  <dt className="text-[#064d38]">Equipos</dt>
                  <dd className="text-xl font-black text-[#111111]">
                    {config.mode === 'number-of-teams' ? config.teamCount : config.customTeamSizes.length}
                  </dd>
                </div>
              </dl>
            </div>
            {hasShortCustomCapacity ? (
              <p className="mt-4 rounded-md border border-[#d4af37] bg-[#fff8dc] px-3 py-2 text-sm font-semibold text-[#7a5a00]">
                Hay mas plazas que participantes. Se crearan equipos parcialmente completos.
              </p>
            ) : null}
          </Card>
        </div>
      </div>
    </div>
  );
}

const SHUFFLE_STEPS = 8;
const SHUFFLE_STEP_MS = 120;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function normalizeEntries(value: unknown): Entry[] {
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

function normalizeTeamConfig(value: unknown): TeamConfig {
  if (typeof value !== 'object' || value === null) {
    return initialConfig;
  }

  const mode = (value as { mode?: unknown }).mode;
  const teamCount = (value as { teamCount?: unknown }).teamCount;
  const customTeamSizes = (value as { customTeamSizes?: unknown }).customTeamSizes;
  const allowUnassigned = (value as { allowUnassigned?: unknown }).allowUnassigned;

  return {
    mode: mode === 'custom-team-sizes' ? 'custom-team-sizes' : 'number-of-teams',
    teamCount: typeof teamCount === 'number' && Number.isFinite(teamCount) ? Math.max(1, teamCount) : 2,
    customTeamSizes: Array.isArray(customTeamSizes)
      ? customTeamSizes.map((size) => (typeof size === 'number' && Number.isFinite(size) ? Math.max(1, size) : 1))
      : [2, 2],
    allowUnassigned: allowUnassigned !== false,
  };
}

function normalizeTeamResult(value: unknown): TeamGenerationResult | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }

  const teams = (value as { teams?: unknown }).teams;
  const unassigned = (value as { unassigned?: unknown }).unassigned;
  const createdAt = (value as { createdAt?: unknown }).createdAt;
  const config = normalizeTeamConfig((value as { config?: unknown }).config);

  if (!Array.isArray(teams)) {
    return null;
  }

  return {
    teams: teams.map((team, index) => {
      const members = typeof team === 'object' && team !== null ? (team as { members?: unknown }).members : [];

      return {
        id:
          typeof team === 'object' && team !== null && typeof (team as { id?: unknown }).id === 'string'
            ? (team as { id: string }).id
            : `team-${index + 1}`,
        name:
          typeof team === 'object' && team !== null && typeof (team as { name?: unknown }).name === 'string'
            ? (team as { name: string }).name
            : `Equipo ${index + 1}`,
        members: normalizeEntries(members),
      };
    }),
    unassigned: normalizeEntries(unassigned),
    createdAt: typeof createdAt === 'string' ? createdAt : new Date().toISOString(),
    config,
  };
}
