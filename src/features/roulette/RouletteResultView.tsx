import { EmptyState } from '../../components/EmptyState';
import { EntryAvatar } from '../../components/EntryAvatar';
import type { RouletteResult } from '../../types/roulette';

type RouletteResultViewProps = {
  result: RouletteResult | null;
  drawMode: string;
  isSpinning: boolean;
  completedSpins: number;
  totalSpins: number;
};

export function RouletteResultView({
  result,
  drawMode,
  isSpinning,
  completedSpins,
  totalSpins,
}: RouletteResultViewProps) {
  if (isSpinning && (!result || result.winners.length === 0)) {
    return (
      <EmptyState
        title="Girando ruleta"
        description={`La tirada en curso terminara antes de mostrar ganador (${completedSpins}/${totalSpins}).`}
      />
    );
  }

  if (!result) {
    return <EmptyState title="Sin resultado" description="Ejecuta un sorteo para ver los ganadores." />;
  }

  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-lg font-black text-[#111111]">
          {isSpinning && drawMode === 'multiple-spins' ? 'Resultados parciales' : 'Resultado'}
        </h2>
      </div>
      <ol className="grid gap-2">
        {result.winners.map((winner, index) => (
          <li
            key={`${winner.id}-${index}`}
            className="flex items-center gap-3 rounded-md border border-[#d4af37]/70 bg-[#e7f0df] p-3"
          >
            <EntryAvatar entry={winner} className="size-11" />
            <span>
              <span className="text-sm font-semibold text-[#064d38]">
                {drawMode === 'multiple-spins' ? `Tirada ${index + 1}` : 'Ganador'}
              </span>
              <span className="mt-1 block text-lg font-black text-[#111111]">{winner.name}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
