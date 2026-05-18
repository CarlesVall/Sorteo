import type { ReactNode } from 'react';

type CardProps = {
  children: ReactNode;
  className?: string;
};

export function Card({ children, className = '' }: CardProps) {
  return (
    <section className={`rounded-lg border border-[#d4af37]/70 bg-[#fffdf2] p-5 shadow-[8px_8px_0_#0b6b4f] ${className}`}>
      {children}
    </section>
  );
}
