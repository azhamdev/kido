import type {
  ActionBlock,
  ActionBlockType,
  Block,
  BlockId,
  BlockType,
  CharacterState,
  FlattenedStep,
  LevelMap,
  Program,
  RepeatBlock,
  RepeatCount,
  StepEventType,
} from '../types/coding';
import { MAX_REPEAT_NESTING_DEPTH, REPEAT_MAX, REPEAT_MIN } from './blockCatalog';
import { turnLeft, turnRight } from './direction';
import {
  collectibleAt,
  isFinish,
  isInside,
  isWalkable,
  stepPosition,
} from './grid';

export interface ProgramValidation {
  readonly valid: boolean;
  readonly blockCount: number;
  readonly errors: readonly string[];
}

export function createActionBlock(type: ActionBlockType, id: BlockId): ActionBlock {
  return { id, type };
}

export function createRepeatBlock(
  id: BlockId,
  iterations: RepeatCount = 2,
): RepeatBlock {
  return { id, type: 'REPEAT', iterations, body: [] };
}

export function clampRepeatCount(value: number): RepeatCount {
  const rounded = Math.round(value);
  return Math.min(REPEAT_MAX, Math.max(REPEAT_MIN, rounded)) as RepeatCount;
}

export function countBlocks(program: Program): number {
  let total = 0;
  const walk = (blocks: readonly Block[]): void => {
    for (const block of blocks) {
      total += 1;
      if (block.type === 'REPEAT') {
        walk(block.body);
      }
    }
  };
  walk(program.blocks);
  return total;
}

export function hasBlockType(program: Program, type: BlockType): boolean {
  const walk = (blocks: readonly Block[]): boolean =>
    blocks.some((block) => {
      if (block.type === type) {
        return true;
      }
      return block.type === 'REPEAT' ? walk(block.body) : false;
    });
  return walk(program.blocks);
}

export function getMaxRepeatNestingDepth(program: Program): number {
  let maximum = 0;
  const walk = (blocks: readonly Block[], depth: number): void => {
    for (const block of blocks) {
      if (block.type === 'REPEAT') {
        const nextDepth = depth + 1;
        maximum = Math.max(maximum, nextDepth);
        walk(block.body, nextDepth);
      }
    }
  };
  walk(program.blocks, 0);
  return maximum;
}

export function findBlockPath(program: Program, id: BlockId): readonly Block[] {
  const walk = (blocks: readonly Block[], trail: readonly Block[]): Block[] | null => {
    for (const block of blocks) {
      const nextTrail = [...trail, block];
      if (block.id === id) {
        return nextTrail;
      }
      if (block.type === 'REPEAT') {
        const found = walk(block.body, nextTrail);
        if (found !== null) {
          return found;
        }
      }
    }
    return null;
  };
  return walk(program.blocks, []) ?? [];
}

export function findBlock(program: Program, id: BlockId): Block | undefined {
  const path = findBlockPath(program, id);
  return path.length > 0 ? path[path.length - 1] : undefined;
}

export function getRepeatNestingLevel(program: Program, id: BlockId): number {
  return findBlockPath(program, id).filter((block) => block.type === 'REPEAT').length;
}

export function appendBlock(
  program: Program,
  block: Block,
  parentRepeatId?: BlockId,
): Program {
  if (parentRepeatId === undefined) {
    return { blocks: [...program.blocks, block] };
  }

  let inserted = false;
  const update = (blocks: readonly Block[]): readonly Block[] =>
    blocks.map((current) => {
      if (current.id === parentRepeatId && current.type === 'REPEAT') {
        inserted = true;
        return { ...current, body: [...current.body, block] };
      }
      if (current.type === 'REPEAT') {
        return { ...current, body: update(current.body) };
      }
      return current;
    });

  const blocks = update(program.blocks);
  return inserted ? { blocks } : program;
}

export function removeBlock(program: Program, id: BlockId): Program {
  const update = (blocks: readonly Block[]): readonly Block[] =>
    blocks
      .filter((block) => block.id !== id)
      .map((block) =>
        block.type === 'REPEAT' ? { ...block, body: update(block.body) } : block,
      );

  return { blocks: update(program.blocks) };
}

export function updateRepeatCount(
  program: Program,
  id: BlockId,
  iterations: RepeatCount,
): Program {
  const update = (blocks: readonly Block[]): readonly Block[] =>
    blocks.map((block) => {
      if (block.id === id && block.type === 'REPEAT') {
        return { ...block, iterations };
      }
      if (block.type === 'REPEAT') {
        return { ...block, body: update(block.body) };
      }
      return block;
    });

  return { blocks: update(program.blocks) };
}

function invalidRepeatExists(program: Program): boolean {
  const walk = (blocks: readonly Block[]): boolean =>
    blocks.some((block) => {
      if (block.type !== 'REPEAT') {
        return false;
      }
      if (block.iterations < REPEAT_MIN || block.iterations > REPEAT_MAX) {
        return true;
      }
      return walk(block.body);
    });
  return walk(program.blocks);
}

export function validateProgram(program: Program, level: LevelMap): ProgramValidation {
  const blockCount = countBlocks(program);
  const errors: string[] = [];

  if (blockCount === 0) {
    errors.push('Tambahkan blok dulu, ya.');
  }
  if (blockCount > level.maxBlockBudget) {
    errors.push(`Blok melebihi batas ${level.maxBlockBudget}.`);
  }
  if (getMaxRepeatNestingDepth(program) > MAX_REPEAT_NESTING_DEPTH) {
    errors.push('Blok Ulangi terlalu dalam.');
  }
  if (invalidRepeatExists(program)) {
    errors.push('Jumlah Ulangi harus 1 sampai 10.');
  }

  return { valid: errors.length === 0, blockCount, errors };
}

interface SimulationState {
  character: CharacterState;
  collected: Set<string>;
  finished: boolean;
}

function collectAt(
  level: LevelMap,
  state: SimulationState,
  position: { readonly x: number; readonly y: number },
  events: StepEventType[],
): string | undefined {
  const item = collectibleAt(level, position);
  if (item === undefined || state.collected.has(item.id)) {
    return undefined;
  }
  state.collected.add(item.id);
  events.push('collect');
  return item.id;
}

export function flattenProgram(
  program: Program,
  level: LevelMap,
): readonly FlattenedStep[] {
  const steps: FlattenedStep[] = [];
  const state: SimulationState = {
    character: {
      position: { ...level.start.position },
      facing: level.start.facing,
    },
    collected: new Set<string>(),
    finished: false,
  };

  const pushAction = (block: ActionBlock, depth: number, path: readonly number[]): void => {
    if (state.finished) {
      return;
    }

    const events: StepEventType[] = [];
    let nextCharacter: CharacterState = state.character;
    let collectedCollectibleId: string | undefined;

    switch (block.type) {
      case 'MOVE_FORWARD': {
        const target = stepPosition(state.character.position, state.character.facing);
        if (isWalkable(level, target)) {
          nextCharacter = {
            position: target,
            facing: state.character.facing,
          };
          events.push('move');
          collectedCollectibleId = collectAt(level, state, target, events);
          if (isFinish(level, target)) {
            events.push('finish');
          }
        } else {
          events.push('bump');
        }
        break;
      }
      case 'JUMP': {
        const target = stepPosition(state.character.position, state.character.facing, 2);
        if (isWalkable(level, target)) {
          nextCharacter = {
            position: target,
            facing: state.character.facing,
          };
          events.push('jump');
          collectedCollectibleId = collectAt(level, state, target, events);
          if (isFinish(level, target)) {
            events.push('finish');
          }
        } else {
          events.push('bump');
        }
        break;
      }
      case 'TURN_LEFT': {
        nextCharacter = {
          position: state.character.position,
          facing: turnLeft(state.character.facing),
        };
        events.push('turn');
        break;
      }
      case 'TURN_RIGHT': {
        nextCharacter = {
          position: state.character.position,
          facing: turnRight(state.character.facing),
        };
        events.push('turn');
        break;
      }
      case 'INTERACT': {
        events.push('interact');
        const target = stepPosition(state.character.position, state.character.facing);
        if (isInside(level, target)) {
          collectedCollectibleId = collectAt(level, state, target, events);
        }
        break;
      }
    }

    steps.push({
      index: steps.length,
      blockId: block.id,
      blockType: block.type,
      depth,
      iterationPath: [...path],
      character: nextCharacter,
      events,
      collectedCollectibleId,
    });

    state.character = nextCharacter;
    if (events.includes('finish')) {
      state.finished = true;
    }
  };

  const walk = (block: Block, depth: number, path: readonly number[]): void => {
    if (state.finished) {
      return;
    }
    if (block.type === 'REPEAT') {
      const iterations = Math.min(
        REPEAT_MAX,
        Math.max(REPEAT_MIN, Math.floor(block.iterations)),
      );
      for (let index = 0; index < iterations && !state.finished; index += 1) {
        for (const child of block.body) {
          if (state.finished) {
            break;
          }
          walk(child, depth + 1, [...path, index]);
        }
      }
      return;
    }
    pushAction(block, depth, path);
  };

  for (const block of program.blocks) {
    if (state.finished) {
      break;
    }
    walk(block, 0, []);
  }

  return steps;
}
