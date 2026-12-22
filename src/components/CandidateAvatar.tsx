import { useEffect, useState } from 'react';
import { getInitials } from '../utils/storage';

interface CandidateAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CandidateAvatarProps['size']>, string> = {
  sm: 'h-10 w-10 text-xs rounded-lg',
  md: 'h-14 w-14 text-sm rounded-xl',
  lg: 'h-20 w-20 text-lg rounded-2xl',
  xl: 'h-28 w-28 text-2xl rounded-2xl',
};

const PALETTES = [
  'bg-[#2F5D7C]/12 text-[#1E3A52] dark:bg-[#2F5D7C]/35 dark:text-slate-100',
  'bg-[#E89B5B]/18 text-[#7C4418] dark:bg-[#E89B5B]/25 dark:text-[#FCD9B6]',
  'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-100',
];

function pickPalette(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash + name.charCodeAt(i)) % PALETTES.length;
  }
  return PALETTES[hash];
}

export function CandidateAvatar({
  name,
  avatarUrl,
  size = 'md',
  className = '',
}: CandidateAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const sizeCls = SIZE_CLASSES[size];

  if (avatarUrl && !imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt={`Foto kandidat ${name}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`shrink-0 object-cover object-top ring-1 ring-slate-200/80 dark:ring-slate-700 ${sizeCls} ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={`Inisial ${name}`}
      className={`flex shrink-0 items-center justify-center font-semibold tracking-tight ring-1 ring-slate-200/80 dark:ring-slate-700 ${sizeCls} ${pickPalette(name)} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
