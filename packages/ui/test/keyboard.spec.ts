import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import useGame from '../src/composables/useGame';
import { SeededRng, MoveDirection } from '@fib144/engine';
import { nextTick } from 'vue';

describe('keyboard controls', () => {
    it('pressing ArrowRight triggers move on provided game instance', async () => {
        const rng = new SeededRng(123);
        const game = useGame(rng);
        // prepare a deterministic board where 3 and 5 will merge when moving right
        game.board.value = [
            [3, 5, null, null],
            [null, null, null, null],
            [null, null, null, null],
            [null, null, null, null]
        ];

        const TestComp: any = {
            props: ['game'],
            template: '<div />',
            mounted() {
                window.addEventListener('keydown', this.onKey as any);
            },
            unmounted() {
                window.removeEventListener('keydown', this.onKey as any);
            },
            methods: {
                onKey(e: KeyboardEvent) {
                    if (e.key === 'ArrowRight') (this as any).game.move(MoveDirection.Right);
                }
            }
        };

        mount(TestComp as any, { props: { game } });
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
        await nextTick();

        const nonEmpty = game.board.value.flat().filter(x => x !== null);
        // merged value 8 should exist and a spawned 1 or 2
        expect(nonEmpty).toContain(8);
        expect(nonEmpty.some(v => v === 1 || v === 2)).toBe(true);
    });
});
