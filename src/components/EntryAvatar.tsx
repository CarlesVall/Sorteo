import { useState } from 'react';
import type { Entry } from '../types/entries';

type EntryAvatarProps = {
  entry: Pick<Entry, 'name' | 'avatarUrl'>;
  className?: string;
};

export function EntryAvatar({ entry, className = 'size-10' }: EntryAvatarProps) {
  const [hasError, setHasError] = useState(false);
  const initial = entry.name.trim().charAt(0).toUpperCase() || '?';

  if (entry.avatarUrl && !hasError) {
    return (
      <img
        src={entry.avatarUrl}
        alt=""
        className={`${className} rounded-full border-2 border-[#d4af37] object-cover bg-[#f7f3e3]`}
        onError={() => setHasError(true)}
      />
    );
  }

  return (
    <span
      className={`${className} grid place-items-center rounded-full border-2 border-[#d4af37] bg-[#0b6b4f] text-sm font-black text-[#fffdf2]`}
    >
      {initial}
    </span>
  );
}
