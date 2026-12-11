import type { BadgeIconKey } from '../levels/badges';

interface BadgeIconProps {
  readonly icon: BadgeIconKey;
  readonly className?: string;
}

export function BadgeIcon({ icon, className }: BadgeIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {icon === 'flag' && (
        <>
          <path d="M16 8v48" />
          <path d="M16 12h32l-8 11 8 11H16" />
        </>
      )}
      {icon === 'gem' && (
        <>
          <path d="M18 10h28l12 16-26 28L6 26 18 10z" />
          <path d="M18 10l14 16 14-16M6 26h52M32 26v28" />
        </>
      )}
      {icon === 'star' && (
        <path d="M32 6l7.6 17.2L58 25.3 45 37l3.7 18.2L32 46.4 15.3 55.2 19 37 6 25.3l18.4-2.1L32 6z" />
      )}
      {icon === 'leaf' && (
        <>
          <path d="M14 50C14 28 28 14 50 14c0 22-14 36-36 36z" />
          <path d="M18 46L44 20" />
        </>
      )}
      {icon === 'repeat' && (
        <>
          <path d="M18 24a18 18 0 0132-6" />
          <path d="M44 12l8 10-13 2" />
          <path d="M46 40a18 18 0 01-32 6" />
          <path d="M20 52l-8-10 13-2" />
        </>
      )}
      {icon === 'crown' && (
        <>
          <path d="M12 46h40L56 20l-14 8-10-16-10 16-14-8 4 26z" />
          <path d="M12 46h40" />
        </>
      )}
    </svg>
  );
}
