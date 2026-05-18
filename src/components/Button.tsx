import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: ButtonVariant;
};

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-[#c1122f] text-[#fff3c4] hover:bg-[#8f1024] focus-visible:outline-[#fff3c4]',
  secondary: 'bg-[#0b6b4f] text-[#fffdf2] ring-1 ring-[#d4af37] hover:bg-[#0f7a57] focus-visible:outline-[#064d38]',
  ghost: 'bg-transparent text-[#064d38] hover:bg-[#e7f0df] focus-visible:outline-[#c1122f]',
  danger: 'bg-[#8f1024] text-[#fff3c4] hover:bg-[#640a18] focus-visible:outline-[#fff3c4]',
};

export function Button({ children, className = '', variant = 'primary', ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
