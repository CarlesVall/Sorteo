import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';

type LayoutProps = {
  children: ReactNode;
};

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div
      className={`min-h-screen ${
        isHome ? 'bg-[#064d38]' : 'bg-[radial-gradient(circle_at_20%_0%,#0f7a57_0%,#064d38_52%,#033629_100%)]'
      }`}
    >
      {!isHome && <Navbar />}
      <main className={isHome ? 'min-h-screen w-full' : 'mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8'}>
        {children}
      </main>
    </div>
  );
}
