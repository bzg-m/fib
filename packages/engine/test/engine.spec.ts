import { describe, it, expect } from 'vitest';
import { createNewGame, applyMove, spawnTile } from '../src/engine';
import { MoveDirection } from '../src/types';
import { SeededRng } from '../src/rng';

describe('engine basics', () => {
    it('creates new game with one tile', () => {
        const b = createNewGame();
        const nonEmpty = b.flat().filter(x => x !== null);
        expect(nonEmpty.length).toBe(1);
    });

    it('merges 1 and 1 to 2 when left', () => {
        const board = [
            [1, 1, null, null],
            [null, null, null, null],
            [null, null, null, null],
            [null, null, null, null]
        ];
        const res = applyMove(board as any, MoveDirection.Left);
        expect(res.board[0][0]).toBe(2);
        expect(res.pointsGained).toBe(2);
    });

    it('3 left of 5 moving left merges to 2 (difference)', () => {
        const board = [
            [3, 5, null, null],
            [null, null, null, null],
            [null, null, null, null],
            [null, null, null, null]
        ];
        const res = applyMove(board as any, MoveDirection.Left);
        expect(res.board[0][0]).toBe(2);
    });

    it('3 left of 5 moving right merges to 8 (sum)', () => {
        const board = [
            [3, 5, null, null],
            [null, null, null, null],
            [null, null, null, null],
            [null, null, null, null]
        ];
        const res = applyMove(board as any, MoveDirection.Right);
        expect(res.board[0][3]).toBe(8);
    });

    it('triple consecutive merges only farthest along direction (left)', () => {
        const board = [
            [2, 3, 5, null],
            [null, null, null, null],
            [null, null, null, null],
            [null, null, null, null]
        ];
        const res = applyMove(board as any, MoveDirection.Left);
        // 2 and 3 merge (farthest along left) -> 1, 5 remains
        expect(res.board[0][0]).toBe(1);
        expect(res.board[0][1]).toBe(5);
    });

    it('four consecutive merge into two pairs (left)', () => {
        const board = [
            [2, 3, 5, 8],
            [null, null, null, null],
            [null, null, null, null],
            [null, null, null, null]
        ];
        const res = applyMove(board as any, MoveDirection.Left);
        // (2,3) -> 1 ; (5,8) -> 3  => [1,3,null,null]
        expect(res.board[0][0]).toBe(1);
        expect(res.board[0][1]).toBe(3);
        expect(res.pointsGained).toBe(4);
    });

    it('rightward triple merges the two farthest-right', () => {
        const board = [
            [3, 5, 8, null],
            [null, null, null, null],
            [null, null, null, null],
            [null, null, null, null]
        ];
        const res = applyMove(board as any, MoveDirection.Right);
        // 5 and 8 merge into 13, 3 moves to the left of it
        expect(res.board[0][3]).toBe(13);
        expect(res.board[0][2]).toBe(3);
    });

    it('vertical merge can create 144 and signal win', () => {
        const board = [
            [55, null, null, null],
            [89, null, null, null],
            [null, null, null, null],
            [null, null, null, null]
        ];
        const res = applyMove(board as any, MoveDirection.Down);
        // 55 above 89 moving down -> merge to 144 at bottom
        const col = res.board.map(r => r[0]);
        expect(col[3]).toBe(144);
        expect(res.won).toBe(true);
        expect(res.pointsGained).toBe(144);
    });

    it('no-move when board full and no merges', () => {
        const board = Array.from({ length: 4 }, () => [5, 5, 5, 5]);
        const res = applyMove(board as any, MoveDirection.Left);
        expect(res.moved).toBe(false);
    });

    it('spawnTile places a 1 or 2 on an empty cell', () => {
        const empty = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => null));
        const rng = new SeededRng(12345);
        const s = spawnTile(empty as any, rng);
        expect(s.spawned).toBe(true);
        const nonEmpty = s.board.flat().filter((x: any) => x !== null);
        expect(nonEmpty.length).toBe(1);
        expect([1, 2]).toContain(nonEmpty[0]);
    });

    it('applyMove then spawn results in new tile when a move occurred', () => {
        const rngSeed = new SeededRng(42);
        let board = [
            [1, 1, null, null],
            [null, null, null, null],
            [null, null, null, null],
            [null, null, null, null]
        ];
        const res = applyMove(board as any, MoveDirection.Left);
        expect(res.moved).toBe(true);
        const s = spawnTile(res.board, rngSeed);
        expect(s.spawned).toBe(true);
        const nonEmpty = s.board.flat().filter((x: any) => x !== null);
        expect(nonEmpty.length).toBe(2);
    });

    it('spawnTile returns spawned:false on full board', () => {
        const full = Array.from({ length: 4 }, () => [1,3,5,8]);
        const s = spawnTile(full as any, new SeededRng(7));
        expect(s.spawned).toBe(false);
    });

    it('spawnTile returns spawned:false when board contains 144 (won)', () => {
        const boardWithWin = [
            [144, null, null, null],
            [null, null, null, null],
            [null, null, null, null],
            [null, null, null, null]
        ];
        const s = spawnTile(boardWithWin as any, new SeededRng(9));
        expect(s.spawned).toBe(false);
    });
});
