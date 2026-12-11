import { motion } from 'framer-motion';
import type { StarRating } from '../types/coding';

interface RatingStarsProps {
  readonly value: StarRating;
  readonly className?: string;
  readonly starClassName?: string;
  readonly animated?: boolean;
}

const STAR_PATH =
  'M12 2.4l2.9 6.1 6.7.8-4.9 4.5 1.3 6.6-6-3.4-6 3.4 1.3-6.6-4.9-4.5 6.7-.8L12 2.4z';

function Star({ filled }: { readonly filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={STAR_PATH}
        fill={filled ? '#FFC93C' : '#FFFFFF'}
        stroke={filled ? '#D18A00' : '#C7D4E3'}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RatingStars({
  value,
  className = '',
  starClassName = 'h-6 w-6',
  animated = false,
}: RatingStarsProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 ${className}`}
      role="img"
      aria-label={`${value} dari 3 bintang`}
    >
      {[0, 1, 2].map((index) => {
        const filled = index < value;
        if (!animated) {
          return (
            <span key={index} className={starClassName}>
              <Star filled={filled} />
            </span>
          );
        }
        return (
          <motion.span
            key={index}
            className={starClassName}
            initial={{ scale: 0, rotate: -24, opacity: 0 }}
            animate={{ scale: filled ? 1 : 0.82, rotate: 0, opacity: 1 }}
            transition={{
              delay: 0.16 + index * 0.13,
              type: 'spring',
              stiffness: 320,
              damping: 18,
            }}
          >
            <Star filled={filled} />
          </motion.span>
        );
      })}
    </span>
  );
}
