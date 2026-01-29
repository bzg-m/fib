import { FibValue } from './constants';

export type Cell = FibValue | null;

export type Board = Cell[][]; // 4x4 grid

export enum MoveDirection {
  Up = 'up',
  Down = 'down',
  Left = 'left',
  Right = 'right'
}

export interface MoveResult {
  board: Board;
  moved: boolean;
  pointsGained: number;
  won: boolean;
}
