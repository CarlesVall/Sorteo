import { EmptyState } from '../../components/EmptyState';
import { EntryAvatar } from '../../components/EntryAvatar';
import type { TeamGenerationResult } from '../../types/teams';

type TeamResultViewProps = {
  result: TeamGenerationResult | null;
  isGenerating?: boolean;
};

export function TeamResultView({ result, isGenerating = false }: TeamResultViewProps) {
  if (!result) {
    return (
      <EmptyState
        title={isGenerating ? 'Mezclando equipos' : 'Sin equipos'}
        description={isGenerating ? 'Moviendo nombres entre equipos...' : 'Genera equipos para ver el reparto.'}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-black text-[#111111]">{isGenerating ? 'Mezclando...' : 'Resultado'}</h2>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {result.teams.map((team, index) => (
          <article
            key={team.id}
            className={`rounded-lg border border-[#d4af37]/70 p-4 ${
              index % 2 === 0 ? 'bg-[#fff8dc] text-[#111111]' : 'bg-[#f4fff7] text-[#111111]'
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className={`text-base font-black ${index % 2 === 0 ? 'text-[#c1122f]' : 'text-[#064d38]'}`}>
                {team.name}
              </h3>
              <span className="rounded-md border border-[#d4af37]/70 bg-[#fff3c4] px-2 py-1 text-xs font-black uppercase text-[#111111]">
                {team.members.length}
              </span>
            </div>
            <ul className="mt-3 grid gap-2">
              {team.members.map((member, memberIndex) => (
                <li
                  key={member.id}
                  className={`flex items-center gap-2 rounded-md bg-[#f7f3e3] px-3 py-2 text-sm font-semibold text-[#111111] ${
                    isGenerating ? 'team-member-generating' : ''
                  }`}
                  style={{ animationDelay: `${memberIndex * 55}ms` }}
                >
                  <EntryAvatar entry={member} className="size-7" />
                  <span className="min-w-0 break-words">{member.name}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      {result.unassigned.length > 0 ? (
        <div className="rounded-lg border border-[#d4af37] bg-[#fff8dc] p-4">
          <h3 className="font-black text-[#7a5a00]">Sin asignar</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {result.unassigned.map((member) => (
              <li
                key={member.id}
                className="flex items-center gap-2 rounded-md bg-[#f7f3e3] px-3 py-2 text-sm font-semibold text-[#7a5a00]"
              >
                <EntryAvatar entry={member} className="size-7" />
                <span className="min-w-0 break-words">{member.name}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
