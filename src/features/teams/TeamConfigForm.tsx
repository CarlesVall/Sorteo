import type { TeamConfig, TeamSizeMode } from '../../types/teams';
import { Button } from '../../components/Button';

type TeamConfigFormProps = {
  config: TeamConfig;
  onChange: (config: TeamConfig) => void;
};

export function TeamConfigForm({ config, onChange }: TeamConfigFormProps) {
  function updateSize(index: number, value: number) {
    onChange({
      ...config,
      customTeamSizes: config.customTeamSizes.map((size, sizeIndex) => (sizeIndex === index ? value : size)),
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-black text-[#111111]">Configuracion</h2>
        <p className="mt-1 text-sm text-[#064d38]">Elige reparto equilibrado o tamaños personalizados.</p>
      </div>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-semibold text-[#064d38]">Modo de creacion</legend>
        <div className="grid gap-2">
          {modes.map((mode) => (
            <label
              key={mode.value}
              className={`rounded-md border p-3 text-sm transition ${
                config.mode === mode.value
                  ? 'border-[#c1122f] bg-[#0b6b4f] text-[#fffdf2]'
                  : 'border-[#d4af37]/60 bg-[#fffdf2]'
              }`}
            >
              <input
                className="mr-2"
                type="radio"
                name="teamMode"
                checked={config.mode === mode.value}
                onChange={() => onChange({ ...config, mode: mode.value })}
              />
              <span className={`font-semibold ${config.mode === mode.value ? 'text-[#fffdf2]' : 'text-[#111111]'}`}>
                {mode.label}
              </span>
              <span className={`mt-1 block ${config.mode === mode.value ? 'text-[#d4af37]' : 'text-[#064d38]'}`}>
                {mode.description}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {config.mode === 'number-of-teams' ? (
        <label className="grid gap-1 text-sm font-semibold text-[#064d38]">
          Cantidad de equipos
          <input
            type="number"
            min={2}
            className="min-h-11 rounded-md border border-[#d4af37]/70 bg-[#fffdf2] px-3 text-[#111111] outline-none transition focus:border-[#c1122f] focus:ring-2 focus:ring-[#d4af37]/40"
            value={config.teamCount}
            onChange={(event) => onChange({ ...config, teamCount: Number(event.target.value) })}
          />
        </label>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-[#064d38]">Tamaños personalizados</span>
            <Button
              type="button"
              variant="secondary"
              onClick={() => onChange({ ...config, customTeamSizes: [...config.customTeamSizes, 2] })}
            >
              Añadir equipo
            </Button>
          </div>
          <div className="grid gap-2">
            {config.customTeamSizes.map((size, index) => (
              <div key={index} className="grid grid-cols-[1fr_auto] gap-2">
                <label className="grid gap-1 text-sm font-semibold text-[#064d38]">
                  Equipo {index + 1}
                  <input
                    type="number"
                    min={1}
                    className="min-h-11 rounded-md border border-[#d4af37]/70 bg-[#fffdf2] px-3 text-[#111111] outline-none transition focus:border-[#c1122f] focus:ring-2 focus:ring-[#d4af37]/40"
                    value={size}
                    onChange={(event) => updateSize(index, Number(event.target.value))}
                  />
                </label>
                <Button
                  className="self-end"
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    onChange({
                      ...config,
                      customTeamSizes: config.customTeamSizes.filter((_, sizeIndex) => sizeIndex !== index),
                    })
                  }
                >
                  Quitar
                </Button>
              </div>
            ))}
          </div>
          <label className="flex items-start gap-3 rounded-md border border-[#d4af37]/60 bg-[#e7f0df] p-3 text-sm">
            <input
              className="mt-1"
              type="checkbox"
              checked={config.allowUnassigned}
              onChange={(event) => onChange({ ...config, allowUnassigned: event.target.checked })}
            />
            <span>
              <span className="block font-semibold text-[#111111]">Permitir participantes sin asignar</span>
              <span className="text-[#064d38]">Los sobrantes quedaran separados del resultado.</span>
            </span>
          </label>
        </div>
      )}
    </div>
  );
}

const modes: Array<{
  value: TeamSizeMode;
  label: string;
  description: string;
}> = [
  {
    value: 'number-of-teams',
    label: 'Cantidad de equipos',
    description: 'Reparto equilibrado entre equipos.',
  },
  {
    value: 'custom-team-sizes',
    label: 'Tamaños personalizados',
    description: 'Define plazas por equipo y controla sobrantes.',
  },
];
