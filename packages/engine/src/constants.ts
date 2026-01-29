export const GRID_SIZE = 4;

export const FIB_SEQUENCE = [1,2,3,5,8,13,21,34,55,89,144] as const;

export type FibValue = typeof FIB_SEQUENCE[number];

export const SPAWN_PROBABILITY_ONE = 0.9; // 90% for 1, 10% for 2

export const WIN_VALUE: FibValue = FIB_SEQUENCE[FIB_SEQUENCE.length - 1];
