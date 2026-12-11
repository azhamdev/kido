import type { BlockIconKey } from '../engine';

interface BlockIconProps {
  readonly icon: BlockIconKey;
  readonly className?: string;
}

export function BlockIcon({ icon, className }: BlockIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {icon === 'forward' && (
        <>
          <path d="M12 32h40" />
          <path d="M40 20l12 12-12 12" />
        </>
      )}
      {icon === 'left' && (
        <>
          <path d="M52 18c-22 0-32 8-32 26" />
          <path d="M10 34l10 10 10-10" />
        </>
      )}
      {icon === 'right' && (
        <>
          <path d="M12 18c22 0 32 8 32 26" />
          <path d="M54 34L44 44 34 34" />
        </>
      )}
      {icon === 'jump' && (
        <>
          <path d="M14 48c4-24 32-24 36 0" />
          <path d="M40 38l10 10 10-10" />
        </>
      )}
      {icon === 'interact' && (
        <>
          <path d="M32 8l4.8 15.2L52 28l-15.2 4.8L32 48l-4.8-15.2L12 28l15.2-4.8L32 8z" />
          <path d="M50 48l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5z" />
        </>
      )}
      {icon === 'repeat' && (
        <>
          <path d="M18 20a18 18 0 0 1 34 6" />
          <path d="M44 14l8 12-14 2" />
          <path d="M46 44a18 18 0 0 1-34-6" />
          <path d="M20 50l-8-12 14-2" />
        </>
      )}
    </svg>
  );
}
