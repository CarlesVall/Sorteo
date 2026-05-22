import type { RouletteConfig, RouletteDrawMode } from '../../types/roulette';

type RouletteConfigFormProps = {
  config: RouletteConfig;
  onChange: (config: RouletteConfig) => void;
};

export function RouletteConfigForm({ config, onChange }: RouletteConfigFormProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-black text-[#111111]">Configuracion</h2>
        <p className="mt-1 text-sm text-[#064d38]">Define el modo de tirada y sus reglas.</p>
      </div>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-semibold text-[#064d38]">Modo de sorteo</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {drawModes.map((mode) => (
            <label
              key={mode.value}
              className={`rounded-md border p-3 text-sm transition ${
                config.drawMode === mode.value
                  ? 'border-[#c1122f] bg-[#0b6b4f] text-[#fffdf2]'
                  : 'border-[#d4af37]/60 bg-[#fffdf2]'
              }`}
            >
              <input
                className="mr-2"
                type="radio"
                name="drawMode"
                value={mode.value}
                checked={config.drawMode === mode.value}
                onChange={() =>
                  onChange({
                    ...config,
                    drawMode: mode.value,
                    winnerCount: mode.value === 'single-spin' ? 1 : Math.max(1, config.winnerCount),
                  })
                }
              />
              <span className={`font-semibold ${config.drawMode === mode.value ? 'text-[#fffdf2]' : 'text-[#111111]'}`}>
                {mode.label}
              </span>
              <span className={`mt-1 block ${config.drawMode === mode.value ? 'text-[#d4af37]' : 'text-[#064d38]'}`}>
                {mode.description}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-1 text-sm font-semibold text-[#064d38]">
        Duracion del giro
        <span className="grid grid-cols-[1fr_auto] overflow-hidden rounded-md border border-[#d4af37]/70 bg-[#fffdf2] focus-within:border-[#c1122f] focus-within:ring-2 focus-within:ring-[#d4af37]/40">
          <input
            type="number"
            min={1}
            max={15}
            step={0.1}
            className="min-h-11 bg-transparent px-3 text-[#111111] outline-none"
            value={config.spinDurationSeconds}
            onChange={(event) =>
              onChange({
                ...config,
                spinDurationSeconds: clampSpinDuration(Number(event.target.value)),
              })
            }
          />
          <span className="grid min-h-11 place-items-center border-l border-[#d4af37]/60 px-3 text-[#064d38]">
            segundos
          </span>
        </span>
      </label>
      {config.drawMode === 'multiple-spins' ? (
        <div className="space-y-3">
          <label className="grid gap-1 text-sm font-semibold text-[#064d38]">
            Numero de ganadores
            <input
              type="number"
              min={1}
              className="min-h-11 rounded-md border border-[#d4af37]/70 bg-[#fffdf2] px-3 text-[#111111] outline-none transition focus:border-[#c1122f] focus:ring-2 focus:ring-[#d4af37]/40"
              value={config.winnerCount}
              onChange={(event) =>
                onChange({
                  ...config,
                  winnerCount: Math.max(1, Number(event.target.value)),
                })
              }
            />
          </label>
          <label className="flex items-start gap-3 rounded-md border border-[#d4af37]/60 bg-[#e7f0df] p-3 text-sm">
            <input
              className="mt-1"
              type="checkbox"
              checked={config.disableMultipleSpinAnimation}
              onChange={(event) => onChange({ ...config, disableMultipleSpinAnimation: event.target.checked })}
            />
            <span>
              <span className="block font-semibold text-[#111111]">Desactivar animacion</span>
              <span className="text-[#064d38]">Oculta el pop-up entre tiradas multiples.</span>
            </span>
          </label>
          <label className="flex items-start gap-3 rounded-md border border-[#d4af37]/60 bg-[#e7f0df] p-3 text-sm">
            <input
              className="mt-1"
              type="checkbox"
              checked={config.allowRepeatedWinners}
              onChange={(event) => onChange({ ...config, allowRepeatedWinners: event.target.checked })}
            />
            <span>
              <span className="block font-semibold text-[#111111]">Permitir ganadores repetidos</span>
              <span className="text-[#064d38]">Activalo si una opcion puede ganar mas de una vez.</span>
            </span>
          </label>
        </div>
      ) : (
        <p className="rounded-md border border-[#d4af37]/60 bg-[#fffdf2] p-3 text-sm font-semibold text-[#064d38]">
          Una tirada siempre selecciona un unico ganador.
        </p>
      )}
    </div>
  );
}

const drawModes: Array<{
  value: RouletteDrawMode;
  label: string;
  description: string;
}> = [
  {
    value: 'single-spin',
    label: 'Una tirada',
    description: 'Una extraccion con un unico ganador.',
  },
  {
    value: 'multiple-spins',
    label: 'Multiples tiradas',
    description: 'Muestra una secuencia, una tirada por ganador.',
  },
];

function clampSpinDuration(duration: number): number {
  if (!Number.isFinite(duration)) {
    return 1;
  }

  return Math.min(15, Math.max(1, duration));
}
