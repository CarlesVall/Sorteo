import { EntryAvatar } from '../../components/EntryAvatar';

type WinnerPopupProps = {
  winnerName: string;
  winnerAvatarUrl?: string;
  spinLabel?: string;
};

export function WinnerPopup({ winnerName, winnerAvatarUrl, spinLabel }: WinnerPopupProps) {
  if (!winnerName) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[9999] grid place-items-center p-4">
      <div className="absolute inset-0 bg-[#064d38]/45 backdrop-blur-[1.5px]" />
      <div className="roulette-pop relative w-full max-w-md overflow-hidden rounded-lg border border-[#d4af37] bg-[#f7f3e3] p-6 text-center shadow-[0_24px_70px_rgba(6,18,35,0.42)]">
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          {confettiPieces.map((piece, index) => (
            <span
              key={index}
              className="confetti-piece absolute top-[-1.5rem] block h-3 w-2 rounded-sm"
              style={{
                left: `${piece.left}%`,
                background: piece.color,
                animationDelay: `${piece.delay}s`,
                animationDuration: `${piece.duration}s`,
                transform: `rotate(${piece.rotate}deg)`,
              }}
            />
          ))}
        </div>
        {spinLabel ? (
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[#c1122f]">{spinLabel}</p>
        ) : null}
        <p className={spinLabel ? 'mt-2 text-lg font-black text-[#111111]' : 'text-lg font-black text-[#111111]'}>
          Enhorabuena
        </p>
        <div className="mt-4 flex justify-center">
          <EntryAvatar entry={{ name: winnerName, avatarUrl: winnerAvatarUrl }} className="size-28" />
        </div>
        <h3 className="mt-4 break-words text-3xl font-black text-[#c1122f]">{winnerName}</h3>
      </div>
    </div>
  );
}

const confettiPalette = ['#C1122F', '#0B6B4F', '#D4AF37', '#FFF3C4', '#21A66F', '#8F1024'];

const confettiPieces = Array.from({ length: 36 }, (_, index) => ({
  left: (index * 17) % 100,
  delay: (index % 9) * 0.05,
  duration: 0.95 + (index % 5) * 0.15,
  rotate: (index * 37) % 360,
  color: confettiPalette[index % confettiPalette.length],
}));
