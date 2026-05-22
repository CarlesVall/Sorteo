import type { Entry } from '../../types/entries';

type RouletteWheelProps = {
  entries: Entry[];
  activeName: string;
  isSpinning: boolean;
  shouldAnimate: boolean;
  rotationDeg: number;
  spinDurationMs: number;
};

export function RouletteWheel({
  entries,
  activeName,
  isSpinning,
  shouldAnimate,
  rotationDeg,
  spinDurationMs,
}: RouletteWheelProps) {
  const renderEntries = entries.length > 0 ? entries : [{ id: 'empty', name: 'Sin opciones' }];
  const angleStep = 360 / renderEntries.length;
  const gradient = `conic-gradient(${renderEntries
    .map((_, index) => {
      const start = index * angleStep;
      const end = (index + 1) * angleStep;
      return `${wheelPalette[index % wheelPalette.length]} ${start}deg ${end}deg`;
    })
    .join(', ')})`;
  const radius = renderEntries.length <= 6 ? 41 : renderEntries.length <= 12 ? 39 : 35;

  return (
    <div className="grid place-items-center p-2 md:p-3">
      <div className="relative mt-8 w-full max-w-[42rem]">
        <div className="absolute left-1/2 top-[-2.35rem] z-20 -translate-x-1/2">
          <span className="mx-auto block h-5 w-1 rounded-full bg-[#064d38]" />
          <span className="mx-auto block h-0 w-0 border-x-[15px] border-t-[22px] border-x-transparent border-t-[#064d38]" />
        </div>
        <div
          className="relative grid aspect-square w-full place-items-center rounded-full border-[14px] border-[#f7f3e3] shadow-[0_16px_42px_rgba(18,11,11,0.32)]"
          style={{
            background: gradient,
            transform: `rotate(${rotationDeg}deg)`,
            transition:
              isSpinning && shouldAnimate
                ? `transform ${spinDurationMs}ms cubic-bezier(0.12, 0.82, 0.18, 1)`
                : 'none',
          }}
          aria-label="Ruleta visual"
        >
          <div className="absolute inset-0 rounded-full ring-2 ring-[#fff3c4]/60" />
          {renderEntries.map((entry, index) => {
            const angle = angleStep * index + angleStep / 2;
            const radians = ((angle - 90) * Math.PI) / 180;
            const x = 50 + radius * Math.cos(radians);
            const y = 50 + radius * Math.sin(radians);
            return (
              <span
                key={`${entry.id}-${index}`}
                className="absolute max-w-[6rem] -translate-x-1/2 -translate-y-1/2 text-center text-[10px] font-black uppercase tracking-[0.04em] text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] sm:max-w-[7rem] sm:text-xs"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                }}
              >
                <span>{entry.name}</span>
              </span>
            );
          })}
        </div>
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="grid size-40 place-items-center rounded-full border-8 border-[#f7f3e3] bg-[#fffdf2] p-4 text-center shadow-inner shadow-[#111111]/20 sm:size-44">
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#064d38]">Ganador</span>
            <span className="mt-2 max-w-32 break-words text-base font-black text-[#111111] sm:text-xl">
              {isSpinning ? 'Girando...' : activeName || (entries.length > 0 ? entries[0].name : 'Listo')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const wheelPalette = [
  '#D7263D',
  '#1FA66A',
  '#D4AF37',
  '#2EC27E',
  '#E64646',
  '#0F7A57',
  '#F4C542',
  '#63D297',
];
