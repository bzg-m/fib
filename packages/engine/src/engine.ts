import { GRID_SIZE, FIB_SEQUENCE, SPAWN_PROBABILITY_ONE, WIN_VALUE } from './constants';
import { Board, Cell, MoveDirection, MoveResult } from './types';
import { FibValue } from './constants';
import { SeededRng } from './rng';

function emptyBoard(): Board {
    return Array.from({ length: GRID_SIZE }, () => Array.from({ length: GRID_SIZE }, () => null));
}

function cloneBoard(b: Board): Board {
    return b.map(row => row.slice());
}

function fibIndex(value: number): number {
    return FIB_SEQUENCE.indexOf(value as any);
}

export function hasWinningTile(board: Board): boolean {
    return board.some(row => row.some(cell => cell === WIN_VALUE));
}

function areConsecutive(a: FibValue, b: FibValue): boolean {
    if (a === 1 && b === 1) return true; // special-case
    const ia = fibIndex(a as number);
    const ib = fibIndex(b as number);
    return Math.abs(ia - ib) === 1;
}

function mergeValue(a: FibValue, b: FibValue): FibValue {
    // `a` is the tile closer to the direction of motion (we normalize order before calling).
    if (a === 1 && b === 1) return 2 as FibValue;
    // if first element (a) is larger -> direction points to larger -> sum
    if (a > b) return ((a + b) as unknown) as FibValue;
    // otherwise result is larger - smaller
    return ((b - a) as unknown) as FibValue;
}

function collapseLine(line: Cell[]): { line: Cell[]; points: number } {
    const values = line.filter((c): c is FibValue => c !== null);
    const result: (FibValue | null)[] = [];
    let points = 0;
    let i = 0;
    while (i < values.length) {
        if (i + 1 < values.length && areConsecutive(values[i], values[i + 1])) {
            // values are in movement order (first element is closer to movement)
            const merged = mergeValue(values[i], values[i + 1]);
            result.push(merged);
            points += merged as number;
            i += 2;
        } else {
            result.push(values[i]);
            i += 1;
        }
    }
    while (result.length < GRID_SIZE) result.push(null);
    return { line: result as Cell[], points };
}

export function applyMove(board: Board, dir: MoveDirection): MoveResult {
    const out = cloneBoard(board);
    let moved = false;
    let points = 0;

    const processRow = (rowIdx: number) => {
        const row = out[rowIdx];
        if (dir === MoveDirection.Left) {
            const { line, points: p } = collapseLine(row);
            for (let c = 0; c < GRID_SIZE; c++) {
                if (out[rowIdx][c] !== line[c]) moved = true;
                out[rowIdx][c] = line[c];
            }
            points += p;
        } else if (dir === MoveDirection.Right) {
            const reversed = row.slice().reverse();
            const { line, points: p } = collapseLine(reversed);
            const final = line.slice().reverse();
            for (let c = 0; c < GRID_SIZE; c++) {
                if (out[rowIdx][c] !== final[c]) moved = true;
                out[rowIdx][c] = final[c];
            }
            points += p;
        }
    };

    const processCol = (colIdx: number) => {
        const col = out.map(r => r[colIdx]);
        if (dir === MoveDirection.Up) {
            const { line, points: p } = collapseLine(col);
            for (let r = 0; r < GRID_SIZE; r++) {
                if (out[r][colIdx] !== line[r]) moved = true;
                out[r][colIdx] = line[r];
            }
            points += p;
        } else if (dir === MoveDirection.Down) {
            const reversed = col.slice().reverse();
            const { line, points: p } = collapseLine(reversed);
            const final = line.slice().reverse();
            for (let r = 0; r < GRID_SIZE; r++) {
                if (out[r][colIdx] !== final[r]) moved = true;
                out[r][colIdx] = final[r];
            }
            points += p;
        }
    };

    if (dir === MoveDirection.Left || dir === MoveDirection.Right) {
        for (let r = 0; r < GRID_SIZE; r++) processRow(r);
    } else {
        for (let c = 0; c < GRID_SIZE; c++) processCol(c);
    }

    // detect win using configured win value
    const wonNow = hasWinningTile(out);

    return { board: out, moved, pointsGained: points, won: wonNow };
}

export function createNewGame(rng?: SeededRng): Board {
    const b = emptyBoard();
    const r = rng ?? new SeededRng();
    // use spawnTile to place the initial tile
    const { board: nb } = spawnTile(b, r);
    return nb;
}

export function spawnTile(board: Board, rng?: SeededRng): { board: Board; spawned: boolean; value?: number; position?: { r: number; c: number } } {
    const r = rng ?? new SeededRng();
    // If the board already contains the winning tile, consider the game over and don't spawn.
    if (hasWinningTile(board)) {
        return { board: cloneBoard(board), spawned: false };
    }

    const empties: { r: number; c: number }[] = [];
    for (let i = 0; i < GRID_SIZE; i++) {
        for (let j = 0; j < GRID_SIZE; j++) {
            if (board[i][j] === null) empties.push({ r: i, c: j });
        }
    }
    if (empties.length === 0) return { board: cloneBoard(board), spawned: false };
    const pick = empties[r.nextInt(empties.length)];
    const val = r.next() < SPAWN_PROBABILITY_ONE ? 1 : 2;
    const nb = cloneBoard(board);
    nb[pick.r][pick.c] = val as any;
    return { board: nb, spawned: true, value: val, position: pick };
}
