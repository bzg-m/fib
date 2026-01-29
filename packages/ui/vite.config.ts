import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig({
    plugins: [vue()],
    resolve: {
        alias: [
            { find: '@fib144/engine', replacement: path.resolve(__dirname, '../engine/src') },
            { find: /^@fib144\/engine\/(.*)/, replacement: path.resolve(__dirname, '../engine/src') + '/$1' }
        ]
    }
});
