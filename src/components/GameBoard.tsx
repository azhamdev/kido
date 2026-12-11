import { motion } from 'framer-motion';
import type { Direction, ExecutionState, LevelMap } from '../types/coding';
import type { KikoLook } from '../levels/cosmetics';
import { Character } from './Character';
import { Collectible } from './Collectible';
import { FinishMarker } from './FinishMarker';
import { Obstacle } from './Obstacle';
import { Tile } from './Tile';

interface GameBoardProps {
  readonly level: LevelMap;
  readonly state: ExecutionState;
  readonly look: KikoLook;
}

const FACING_ANGLE: Record<Direction, number> = {
  east: 0,
  south: 90,
  west: 180,
  north: -90,
};

export function GameBoard({ level, state, look }: GameBoardProps) {
  const { width, height } = level.grid;
  const activeStep =
    state.currentStepIndex >= 0 ? state.steps[state.currentStepIndex] : undefined;
  const isJumping = activeStep?.events.includes('jump') ?? false;
  const isBumping = activeStep?.events.includes('bump') ?? false;
  const collected = new Set(state.collectedCollectibleIds);
  const trail = state.trace
    .filter((entry) => entry.status === 'completed')
    .slice(-8);

  return (
    <div
      className="relative w-full overflow-hidden rounded-[2rem] border-[6px] border-white bg-kido-sky shadow-card"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <div
        className="grid h-full w-full"
        style={{
          gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${height}, minmax(0, 1fr))`,
        }}
      >
        {level.grid.tiles.map((row, y) =>
          row.map((tile, x) => {
            const isFinish =
              level.finish.position.x === x && level.finish.position.y === y;
            const obstacles = level.obstacles.filter(
              (obstacle) =>
                obstacle.position.x === x && obstacle.position.y === y,
            );
            const collectibles = level.collectibles.filter(
              (collectible) =>
                collectible.position.x === x &&
                collectible.position.y === y &&
                !collected.has(collectible.id),
            );

            return (
              <div key={`${x}-${y}`} className="relative">
                <Tile type={tile} variant={(x + y) % 2} />

                {isFinish && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <FinishMarker />
                  </div>
                )}

                {obstacles.map((obstacle) => (
                  <div
                    key={obstacle.id}
                    className="pointer-events-none absolute inset-0 flex items-end justify-center"
                  >
                    <Obstacle kind={obstacle.kind} className="h-[88%] w-[88%]" />
                  </div>
                ))}

                {collectibles.map((collectible) => (
                  <motion.div
                    key={collectible.id}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    animate={{ y: [0, -4, 0] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: (x + y) * 0.12,
                      ease: 'easeInOut',
                    }}
                  >
                    <Collectible
                      kind={collectible.kind}
                      className="h-[72%] w-[72%] drop-shadow-md"
                    />
                  </motion.div>
                ))}
              </div>
            );
          }),
        )}
      </div>

      {trail.map((entry, index) => (
        <div
          key={`trail-${entry.stepIndex}`}
          className="pointer-events-none absolute"
          style={{
            left: `${(entry.characterAfter.position.x * 100) / width}%`,
            top: `${(entry.characterAfter.position.y * 100) / height}%`,
            width: `${100 / width}%`,
            height: `${100 / height}%`,
            opacity: 0.14 + index * 0.025,
          }}
        >
          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
        </div>
      ))}

      <motion.div
        className="pointer-events-none absolute z-20 p-1"
        style={{
          width: `${100 / width}%`,
          height: `${100 / height}%`,
        }}
        initial={false}
        animate={{
          left: `${(state.character.position.x * 100) / width}%`,
          top: `${(state.character.position.y * 100) / height}%`,
        }}
        transition={{ type: 'spring', stiffness: 240, damping: 24 }}
      >
        <motion.div
          className="h-full w-full"
          animate={
            isJumping
              ? {
                  rotate: FACING_ANGLE[state.character.facing],
                  y: [0, -12, 0],
                }
              : isBumping
                ? {
                    rotate: FACING_ANGLE[state.character.facing],
                    x: [0, -5, 5, 0],
                  }
                : {
                    rotate: FACING_ANGLE[state.character.facing],
                    x: 0,
                    y: 0,
                  }
          }
          transition={{
            rotate: { duration: 0.25 },
            y: { duration: 0.45 },
            x: { duration: 0.3 },
          }}
        >
          <Character look={look} className="h-full w-full drop-shadow-lg" />
        </motion.div>
      </motion.div>
    </div>
  );
}
