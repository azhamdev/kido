/**
 * Authoritative shared domain contracts for Kido.
 *
 * This module is pure TypeScript: it must not import React, DOM APIs, browser globals,
 * or any other project layer. Every layer of the application may import these types.
 */

// ---------------------------------------------------------------------------
// Geometry and orientation
// ---------------------------------------------------------------------------

/** Cardinal direction the character faces on the grid. */
export type Direction = 'north' | 'east' | 'south' | 'west';

/** Integer cell coordinates. `x` grows right, `y` grows down. */
export interface GridPosition {
  readonly x: number;
  readonly y: number;
}

/** Grid dimensions measured in tiles. */
export interface GridSize {
  readonly width: number;
  readonly height: number;
}

// ---------------------------------------------------------------------------
// Blocks
// ---------------------------------------------------------------------------

/** Identifier for one block instance inside a program. */
export type BlockId = string;

/** Blocks that make the character do something immediately. */
export type ActionBlockType =
  | 'MOVE_FORWARD'
  | 'TURN_LEFT'
  | 'TURN_RIGHT'
  | 'JUMP'
  | 'INTERACT';

/** Blocks that control the execution of nested blocks. */
export type ControlBlockType = 'REPEAT';

/** Any block type a child can place in a program. */
export type BlockType = ActionBlockType | ControlBlockType;

/**
 * Safe REPEAT iteration counts. The literal union is the type-level enforcement of the
 * `1..10` bound defined in AGENTS.md.
 */
export type RepeatCount = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

/** Inclusive numeric bounds for REPEAT iteration counts. */
export interface RepeatIterationBounds {
  readonly min: 1;
  readonly max: 10;
}

/** Maximum depth of REPEAT nesting the engine accepts. */
export type MaxRepeatNestingDepth = 1 | 2 | 3;

/** Fields shared by every block. */
interface BaseBlock {
  readonly id: BlockId;
  readonly type: BlockType;
}

/** An action block executed in a single engine step. */
export interface ActionBlock extends BaseBlock {
  readonly type: ActionBlockType;
}

/** A REPEAT block whose body runs `iterations` times, in order. */
export interface RepeatBlock extends BaseBlock {
  readonly type: 'REPEAT';
  readonly iterations: RepeatCount;
  readonly body: readonly Block[];
}

/** Every block in the child's horizontal program. */
export type Block = ActionBlock | RepeatBlock;

/** A complete program, stored left to right in execution order. */
export interface Program {
  readonly blocks: readonly Block[];
}

// ---------------------------------------------------------------------------
// Level grid
// ---------------------------------------------------------------------------

/** Static terrain of a grid cell. Entities such as collectibles live separately. */
export type TileType =
  | 'ground'
  | 'wall'
  | 'water'
  | 'void';

/**
 * Row-major tile grid. `tiles[y][x]` is the tile at column `x`, row `y`.
 * The outer and inner array lengths must equal `height` and `width` respectively.
 */
export interface TileGrid {
  readonly width: number;
  readonly height: number;
  readonly tiles: readonly (readonly TileType[])[];
}

/** Collectible variants available to level authors. */
export type CollectibleKind = 'star' | 'coin' | 'gem';

/** A pickup the character may collect by entering its cell. */
export interface Collectible {
  readonly id: string;
  readonly kind: CollectibleKind;
  readonly position: GridPosition;
}

/** Obstacle variants available to level authors. */
export type ObstacleKind = 'rock' | 'cactus' | 'puddle';

/** A blocker the character cannot enter. */
export interface Obstacle {
  readonly id: string;
  readonly kind: ObstacleKind;
  readonly position: GridPosition;
}

/** Character placement at the start of a level. */
export interface CharacterStart {
  readonly position: GridPosition;
  readonly facing: Direction;
}

/** The cell the character must reach to complete the level. */
export interface FinishTarget {
  readonly position: GridPosition;
}

/** A complete, playable level definition. */
export interface LevelMap {
  readonly id: string;
  readonly name: string;
  readonly story: string;
  readonly hint: string;
  readonly successMessage: string;
  readonly chapterId: string;
  readonly grid: TileGrid;
  readonly start: CharacterStart;
  readonly finish: FinishTarget;
  readonly collectibles: readonly Collectible[];
  readonly obstacles: readonly Obstacle[];
  /** Maximum number of blocks allowed in the program, counting nested blocks. */
  readonly maxBlockBudget: number;
  /**
   * Block count at or below which the level awards its third star. This is the
   * mastery target, always less than or equal to `maxBlockBudget`.
   */
  readonly parBlockCount: number;
  /** When true, every collectible must be gathered before reaching the finish. */
  readonly requireAllCollectibles: boolean;
}

// ---------------------------------------------------------------------------
// Scoring
// ---------------------------------------------------------------------------

/**
 * Star rating for a completed run:
 * 0 = not completed, 1 = finished, 2 = finished with every collectible,
 * 3 = also finished within `parBlockCount`.
 */
export type StarRating = 0 | 1 | 2 | 3;

/** Outcome of evaluating one run against a level's star goals. */
export interface LevelStarResult {
  readonly stars: StarRating;
  readonly completed: boolean;
  readonly collectedAll: boolean;
  readonly withinPar: boolean;
  readonly blockCount: number;
}

// ---------------------------------------------------------------------------
// Execution
// ---------------------------------------------------------------------------

/** Lifecycle of one program run. */
export type RunStatus =
  | 'idle'
  | 'running'
  | 'paused'
  | 'success'
  | 'failure'
  | 'cancelled';

/** Lifecycle of one step within a run. */
export type StepStatus =
  | 'pending'
  | 'active'
  | 'completed'
  | 'failed'
  | 'skipped';

/** Observable result of executing one action block. */
export type StepEventType =
  | 'move'
  | 'turn'
  | 'jump'
  | 'interact'
  | 'bump'
  | 'collect'
  | 'finish';

/** Character pose at a point in time. */
export interface CharacterState {
  readonly position: GridPosition;
  readonly facing: Direction;
}

/**
 * One fully expanded action step. REPEAT blocks are flattened away, so the queue contains
 * only action blocks in the exact order they will run.
 */
export interface FlattenedStep {
  /** Zero-based position in the flattened queue. */
  readonly index: number;
  /** The action block that produces this step. */
  readonly blockId: BlockId;
  readonly blockType: ActionBlockType;
  /** Nesting depth of the source block; `0` for top-level blocks. */
  readonly depth: number;
  /** Index path through enclosing REPEAT bodies, outermost first. */
  readonly iterationPath: readonly number[];
  /** Character pose expected after this step executes. */
  readonly character: CharacterState;
  /** Observable events produced by this step. */
  readonly events: readonly StepEventType[];
  /** Collectible gathered by this step, if any. */
  readonly collectedCollectibleId?: string;
}

/** One recorded step in the visual execution trace. */
export interface ExecutionTraceEntry {
  readonly stepIndex: number;
  readonly blockId: BlockId;
  readonly blockType: ActionBlockType;
  readonly status: StepStatus;
  readonly characterBefore: CharacterState;
  readonly characterAfter: CharacterState;
  readonly events: readonly StepEventType[];
}

/** Complete, renderable state of an execution run. */
export interface ExecutionState {
  readonly status: RunStatus;
  /** Flattened action queue for the current program. */
  readonly steps: readonly FlattenedStep[];
  /** Entries recorded so far, in execution order. */
  readonly trace: readonly ExecutionTraceEntry[];
  /** Index of the currently executing step, or `-1` before the first step. */
  readonly currentStepIndex: number;
  /** Current character pose; starts at the level's start pose. */
  readonly character: CharacterState;
  /** IDs of collectibles gathered during this run. */
  readonly collectedCollectibleIds: readonly string[];
  /** Human-readable reason when `status` is `failure` or `cancelled`. */
  readonly message?: string;
}

/** Configurable behavior of one execution run. */
export interface ExecutionOptions {
  /** Delay between steps in milliseconds. The default is `600`. */
  readonly stepDelayMs: number;
  /** Whether synthesized sound effects are enabled. */
  readonly soundEnabled: boolean;
  /** Whether block names are spoken aloud. */
  readonly speechEnabled: boolean;
  /** Speech locale used by the Web Speech API. */
  readonly speechLanguage: 'id-ID';
}

/** Result of executing one step, returned by the engine. */
export interface StepExecutionResult {
  readonly state: ExecutionState;
  readonly entry: ExecutionTraceEntry;
}
