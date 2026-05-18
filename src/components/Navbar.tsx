import { Link } from 'react-router-dom';

export function Navbar() {
  return (
    <header className="bg-transparent">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-2 px-4 py-4 sm:px-6">
        <Link
          to="/"
          className="rounded-md border border-[#d4af37] bg-[#fffdf2] px-4 py-2 text-sm font-black uppercase text-[#064d38] shadow-[4px_4px_0_#0b6b4f] transition hover:-translate-y-0.5 hover:bg-[#fff3c4]"
        >
          Inicio
        </Link>
        <Link
          to="/roulette"
          className="rounded-md border border-[#d4af37] bg-[#c1122f] px-4 py-2 text-sm font-black uppercase text-[#fff3c4] shadow-[4px_4px_0_#0b6b4f] transition hover:-translate-y-0.5 hover:bg-[#8f1024]"
        >
          Ruleta
        </Link>
        <Link
          to="/teams"
          className="rounded-md border border-[#d4af37] bg-[#0b6b4f] px-4 py-2 text-sm font-black uppercase text-[#fffdf2] shadow-[4px_4px_0_#0b6b4f] transition hover:-translate-y-0.5 hover:bg-[#0f7a57]"
        >
          Equipos
        </Link>
        <Link
          to="/fichas"
          className="rounded-md border border-[#d4af37] bg-[#fff3c4] px-4 py-2 text-sm font-black uppercase text-[#111111] shadow-[4px_4px_0_#0b6b4f] transition hover:-translate-y-0.5 hover:bg-[#fffdf2]"
        >
          Fichas
        </Link>
      </div>
    </header>
  );
}
