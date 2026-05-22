import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EntryListEditor } from '../../components/EntryListEditor';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useSavedEntries } from '../../hooks/useSavedEntries';
import { randomIndex } from '../../lib/random';
import { storageKeys } from '../../lib/storage';
import { validateRoulette } from '../../lib/validation';
import type { Entry } from '../../types/entries';
import type { RouletteConfig, RouletteResult } from '../../types/roulette';
import { RouletteConfigForm } from './RouletteConfigForm';
import { RouletteResultView } from './RouletteResultView';
import { RouletteWheel } from './RouletteWheel';
import { WinnerPopup } from './WinnerPopup';

const DEFAULT_SPIN_DURATION_SECONDS = 2.4;
const CELEBRATION_DURATION_MS = 1800;
const MIN_SPIN_DURATION_SECONDS = 1;
const MAX_SPIN_DURATION_SECONDS = 15;

const initialConfig: RouletteConfig = {
  winnerCount: 1,
  drawMode: 'single-spin',
  allowRepeatedWinners: false,
  disableMultipleSpinAnimation: false,
  spinDurationSeconds: DEFAULT_SPIN_DURATION_SECONDS,
};

export function RoulettePage() {
  const [storedEntries, setStoredEntries] = useLocalStorage<unknown>(storageKeys.rouletteEntries, []);
  const { savedEntries } = useSavedEntries();
  const [storedConfig, setStoredConfig] = useLocalStorage<unknown>(storageKeys.rouletteConfig, initialConfig);
  const [storedResult, setStoredResult] = useLocalStorage<unknown>(storageKeys.rouletteResult, null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [activeName, setActiveName] = useState('');
  const [wheelRotation, setWheelRotation] = useState(0);
  const [temporaryWheelEntries, setTemporaryWheelEntries] = useState<Entry[] | null>(null);
  const [spinProgress, setSpinProgress] = useState({ completed: 0, total: 0 });
  const [celebration, setCelebration] = useState({
    visible: false,
    winnerName: '',
    winnerAvatarUrl: '',
    spinLabel: '',
  });
  const runDrawRef = useRef<() => void>(() => undefined);
  const celebrationTimeoutRef = useRef<number | null>(null);
  const entries = useMemo(() => normalizeEntries(storedEntries), [storedEntries]);
  const config = useMemo(() => normalizeRouletteConfig(storedConfig), [storedConfig]);
  const result = useMemo(() => normalizeRouletteResult(storedResult), [storedResult]);

  const effectiveConfig = useMemo(
    () => (config.drawMode === 'single-spin' ? { ...config, winnerCount: 1 } : config),
    [config],
  );
  const shouldShowCelebration =
    effectiveConfig.drawMode !== 'multiple-spins' || !effectiveConfig.disableMultipleSpinAnimation;
  const wheelEntries = temporaryWheelEntries ?? entries;
  const errors = useMemo(() => validateRoulette(entries, effectiveConfig), [entries, effectiveConfig]);
  const spinDurationMs = Math.round(effectiveConfig.spinDurationSeconds * 1000);

  useEffect(() => {
    return () => {
      if (celebrationTimeoutRef.current !== null) {
        window.clearTimeout(celebrationTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    function handleGlobalDrawShortcut(event: KeyboardEvent) {
      const isDrawShortcut = event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar';

      if (
        !isDrawShortcut ||
        event.defaultPrevented ||
        event.repeat ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        !hasFreeDocumentFocus(document.activeElement)
      ) {
        return;
      }

      event.preventDefault();
      runDrawRef.current();
    }

    window.addEventListener('keydown', handleGlobalDrawShortcut);

    return () => {
      window.removeEventListener('keydown', handleGlobalDrawShortcut);
    };
  }, []);

  function showCelebration(winner: Entry, spinLabel?: string) {
    if (celebrationTimeoutRef.current !== null) {
      window.clearTimeout(celebrationTimeoutRef.current);
    }

    setCelebration({
      visible: true,
      winnerName: winner.name,
      winnerAvatarUrl: winner.avatarUrl ?? '',
      spinLabel: spinLabel ?? '',
    });

    celebrationTimeoutRef.current = window.setTimeout(() => {
      setCelebration((current) => ({ ...current, visible: false }));
      celebrationTimeoutRef.current = null;
    }, CELEBRATION_DURATION_MS);
  }

  async function runDraw() {
    if (errors.length > 0 || isSpinning) {
      return;
    }

    const spinCount = effectiveConfig.drawMode === 'multiple-spins' ? effectiveConfig.winnerCount : 1;
    const removeWinnersFromWheel =
      effectiveConfig.drawMode === 'multiple-spins' && !effectiveConfig.allowRepeatedWinners;
    setIsSpinning(true);
    setActiveName('');
    setStoredResult(null);
    setSpinProgress({ completed: 0, total: spinCount });
    setTemporaryWheelEntries(removeWinnersFromWheel ? entries : null);

    const availableEntries = [...entries];
    const winners: Entry[] = [];
    let nextRotation = wheelRotation;
    const startedAt = new Date().toISOString();

    for (let spinIndex = 0; spinIndex < spinCount; spinIndex += 1) {
      const spinPool = effectiveConfig.allowRepeatedWinners ? entries : availableEntries;
      if (spinPool.length === 0) {
        break;
      }

      if (removeWinnersFromWheel) {
        setTemporaryWheelEntries([...spinPool]);
      }

      const poolWinnerIndex = randomIndex(spinPool.length);
      const spinWinner = spinPool[poolWinnerIndex];
      nextRotation = calculateTargetRotation(spinPool.length, poolWinnerIndex, nextRotation);
      setWheelRotation(nextRotation);

      await delay(spinDurationMs);

      winners.push(spinWinner);
      setActiveName(spinWinner.name);
      setSpinProgress({ completed: spinIndex + 1, total: spinCount });
      if (shouldShowCelebration) {
        showCelebration(
          spinWinner,
          effectiveConfig.drawMode === 'multiple-spins' ? `Tirada ${spinIndex + 1}` : undefined,
        );
      }

      if (!effectiveConfig.allowRepeatedWinners) {
        const removeIndex = availableEntries.findIndex((entry) => entry.id === spinWinner.id);
        if (removeIndex >= 0) {
          availableEntries.splice(removeIndex, 1);
        }
        if (removeWinnersFromWheel && spinIndex < spinCount - 1) {
          setTemporaryWheelEntries([...availableEntries]);
        }
      }

      if (effectiveConfig.drawMode === 'multiple-spins') {
        setStoredResult({
          winners: [...winners],
          createdAt: startedAt,
          config: effectiveConfig,
        });
      }

      if (shouldShowCelebration && effectiveConfig.drawMode === 'multiple-spins' && spinIndex < spinCount - 1) {
        await delay(CELEBRATION_DURATION_MS);
      }
    }

    if (effectiveConfig.drawMode === 'single-spin') {
      const finalWinners = winners.length > 0 ? [winners[0]] : [];
      setStoredResult({
        winners: finalWinners,
        createdAt: startedAt,
        config: effectiveConfig,
      });
      setActiveName(finalWinners[0]?.name ?? '');
    }

    setIsSpinning(false);
    setTemporaryWheelEntries(null);
  }

  runDrawRef.current = () => {
    void runDraw();
  };

  return (
    <div className="space-y-6">
      {celebration.visible ? (
        <WinnerPopup
          winnerName={celebration.winnerName}
          winnerAvatarUrl={celebration.winnerAvatarUrl}
          spinLabel={celebration.spinLabel}
        />
      ) : null}

      <Card className="overflow-hidden border-[#d4af37] bg-[radial-gradient(circle_at_top,#fffdf2_0%,#e7f0df_52%,#b9d8c7_100%)]">
        <div className="flex flex-col items-center gap-6">
          <div className="w-full max-w-[46rem]">
            <RouletteWheel
              entries={wheelEntries}
              activeName={activeName}
              isSpinning={isSpinning}
              shouldAnimate={true}
              rotationDeg={wheelRotation}
              spinDurationMs={spinDurationMs}
            />
          </div>
          <div className="w-full max-w-[30rem]">
            <Button
              className="w-full py-3 text-base font-black"
              type="button"
              onClick={runDraw}
              disabled={errors.length > 0 || isSpinning}
            >
              {isSpinning ? 'Sorteando...' : 'Realizar sorteo'}
            </Button>
            {errors.length > 0 ? (
              <ul className="mt-4 grid gap-2 rounded-md border border-[#c1122f] bg-[#fff1f2] p-3 text-sm font-semibold text-[#b11226]">
                {errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            ) : null}
            <div className="mt-4">
              <RouletteResultView
                result={result}
                drawMode={effectiveConfig.drawMode}
                isSpinning={isSpinning}
                completedSpins={spinProgress.completed}
                totalSpins={spinProgress.total}
              />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <EntryListEditor
            entries={entries}
            onChange={setStoredEntries}
            savedEntries={savedEntries}
            title="Opciones"
            singularLabel="opcion"
            placeholder="Nombre de la opcion"
          />
        </Card>
        <Card>
          <RouletteConfigForm config={config} onChange={setStoredConfig} />
        </Card>
      </div>
    </div>
  );
}

function calculateTargetRotation(entryCount: number, winnerIndex: number, currentRotation: number): number {
  if (entryCount < 1) {
    return currentRotation;
  }

  const segmentAngle = 360 / entryCount;
  const segmentCenter = winnerIndex * segmentAngle + segmentAngle / 2;
  const absoluteTarget = -segmentCenter;
  const currentNormalized = normalizeAngle(currentRotation);
  const delta = normalizeAngle(absoluteTarget - currentNormalized);
  const fullTurns = 2 * 360;

  return currentRotation + fullTurns + delta;
}

function normalizeAngle(angle: number): number {
  const normalized = angle % 360;
  return normalized < 0 ? normalized + 360 : normalized;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function hasFreeDocumentFocus(activeElement: Element | null): boolean {
  return activeElement === null || activeElement === document.body || activeElement === document.documentElement;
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

function normalizeRouletteConfig(value: unknown): RouletteConfig {
  if (typeof value !== 'object' || value === null) {
    return initialConfig;
  }

  const drawMode = (value as { drawMode?: unknown }).drawMode;
  const winnerCount = (value as { winnerCount?: unknown }).winnerCount;
  const allowRepeatedWinners = (value as { allowRepeatedWinners?: unknown }).allowRepeatedWinners;
  const disableMultipleSpinAnimation = (value as { disableMultipleSpinAnimation?: unknown })
    .disableMultipleSpinAnimation;
  const spinDurationSeconds = (value as { spinDurationSeconds?: unknown }).spinDurationSeconds;

  return {
    drawMode: drawMode === 'multiple-spins' ? 'multiple-spins' : 'single-spin',
    winnerCount: typeof winnerCount === 'number' && Number.isFinite(winnerCount) ? Math.max(1, winnerCount) : 1,
    allowRepeatedWinners: allowRepeatedWinners === true,
    disableMultipleSpinAnimation: disableMultipleSpinAnimation === true,
    spinDurationSeconds:
      typeof spinDurationSeconds === 'number' && Number.isFinite(spinDurationSeconds)
        ? clampNumber(spinDurationSeconds, MIN_SPIN_DURATION_SECONDS, MAX_SPIN_DURATION_SECONDS)
        : DEFAULT_SPIN_DURATION_SECONDS,
  };
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeRouletteResult(value: unknown): RouletteResult | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }

  const winners = normalizeEntries((value as { winners?: unknown }).winners);
  const createdAt = (value as { createdAt?: unknown }).createdAt;
  const config = normalizeRouletteConfig((value as { config?: unknown }).config);

  return {
    winners,
    createdAt: typeof createdAt === 'string' ? createdAt : new Date().toISOString(),
    config,
  };
}
