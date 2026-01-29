import { ref } from 'vue';
import { createNewGame, applyMove, spawnTile, SeededRng, hasWinningTile, MoveDirection } from '@fib144/engine';

export default function useGame(seedRng?: SeededRng) {
    const rng = seedRng ?? new SeededRng();
    const boardRef = ref(createNewGame(rng));
    const score = ref(0);
    const won = ref(false);
    const gameOver = ref(false);

    const restart = () => {
        // reset RNG for predictability if seed provided
        const newRng = seedRng ? new SeededRng((seedRng as any).seed ?? Date.now()) : new SeededRng();
        const nb = createNewGame(newRng);
        boardRef.value = nb;
        score.value = 0;
        won.value = false;
        gameOver.value = false;
    };

    const move = (dir: MoveDirection) => {
        // if already won, do not perform moves or spawn
        if (hasWinningTile(boardRef.value)) {
            won.value = true;
            return { moved: false } as any;
        }

        const res = applyMove(boardRef.value as any, dir);
        if (!res.moved) return res;

        boardRef.value = res.board;
        score.value += res.pointsGained;

        if (res.won) {
            won.value = true;
            return res;
        }

        const s = spawnTile(boardRef.value as any, rng);
        boardRef.value = s.board;
        if (!s.spawned) {
            // spawn failed because board full or already won
            // detect whether it's because of win
            if (hasWinningTile(boardRef.value)) {
                won.value = true;
            } else {
                gameOver.value = true;
            }
        }

        return res;
    };

    return { board: boardRef, score, restart, move, won, gameOver };
}
