import { describe, it, expect } from 'vitest';
import useGame from '../src/composables/useGame';
import { SeededRng, MoveDirection } from '../../engine/src';

describe('useGame composable', () => {
  it('spawns after a successful move', () => {
    const rng = new SeededRng(42);
    const game = useGame(rng);
    // set a single tile that will move (no merge) so spawn should add one
    game.board.value = [
      [null,5,null,null],
      [null,null,null,null],
      [null,null,null,null],
      [null,null,null,null]
    ];
    const res = game.move(MoveDirection.Left);
    expect(res.moved).toBe(true);
    const nonEmpty = game.board.value.flat().filter(x => x !== null);
    expect(nonEmpty.length).toBe(2);
    // original tile preserved, spawned tile is 1 or 2
    expect(nonEmpty).toContain(5);
    expect(nonEmpty.some(v => v === 1 || v === 2)).toBe(true);
  });

  it('does not spawn when board is full', () => {
    const rng = new SeededRng(7);
    const game = useGame(rng);
    const full = Array.from({ length: 4 }, () => [5,5,5,5]);
    game.board.value = full as any;
    const res = game.move(MoveDirection.Left);
    expect(res.moved).toBe(false);
    // board should remain unchanged
    expect(game.board.value).toEqual(full);
  });

  it('does not spawn when game already won', () => {
    const rng = new SeededRng(9);
    const game = useGame(rng);
    const boardWithWin = [
      [144, null, null, null],
      [null, null, null, null],
      [null, null, null, null],
      [null, null, null, null]
    ];
    game.board.value = boardWithWin as any;
    const res = game.move(MoveDirection.Left);
    expect(res.moved).toBe(false);
    expect(game.won.value).toBe(true);
  });
  
  it('merges two consecutive tiles and spawns a 1/2 tile', () => {
    const rng = new SeededRng(101);
    const game = useGame(rng);
    // use 3 and 5 which should merge to 8 when moving right
    game.board.value = [
      [3,5,null,null],
      [null,null,null,null],
      [null,null,null,null],
      [null,null,null,null]
    ];
    const res = game.move(MoveDirection.Right);
    expect(res.moved).toBe(true);
    const nonEmpty = game.board.value.flat().filter(x => x !== null);
    // should have the merged 8 and one spawned tile (1 or 2)
    expect(nonEmpty.length).toBe(2);
    expect(nonEmpty).toContain(8);
    expect(nonEmpty.some(v => v === 1 || v === 2)).toBe(true);
  });
});
