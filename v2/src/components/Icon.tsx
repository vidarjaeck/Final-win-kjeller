import type { ReactNode } from 'react';

export type IconName =
  | 'glass'
  | 'home'
  | 'cellar'
  | 'add'
  | 'ai'
  | 'heart'
  | 'arrow'
  | 'moon'
  | 'sun'
  | 'close'
  | 'find'
  | 'check'
  | 'more';

const PATHS: Record<IconName, ReactNode> = {
  glass: <path d="M6 2h12l1 7a7 7 0 0 1-14 0zM5 8q4-2 7 0t7 0M12 16v6m-5 0h10" />,
  home: <path d="M3 10l9-8 9 8v11h-7v-7h-4v7H3z" />,
  cellar: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M3 12h18M12 3v18" />
    </>
  ),
  add: <path d="M12 4v16M4 12h16" />,
  ai: <path d="M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3ZM19 2v6m-3-3h6" />,
  heart: <path d="M12 21 3 12C-2 4 8 0 12 7c4-7 14-3 9 5Z" />,
  arrow: <path d="M3 12h17m-6-6 6 6-6 6" />,
  moon: <path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" />
    </>
  ),
  close: <path d="m5 5 14 14M19 5 5 19" />,
  find: (
    <>
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 6 6" />
    </>
  ),
  check: <path d="m4 12 5 5L20 6" />,
  more: <path d="M4 5h16M4 12h16M4 19h16" />,
};

export function Icon({ name, className = 'icon' }: { name: IconName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
