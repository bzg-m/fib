import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: [
      { find: '@fib144/engine', replacement: path.resolve(__dirname, '../engine/src') },
      { find: /^@fib144\/engine\/(.*)/, replacement: path.resolve(__dirname, '../engine/src/$1') }
    ]
  },
  test: {
    environment: 'jsdom',
    globals: true
  }
});
