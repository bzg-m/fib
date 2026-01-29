<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import Grid from './components/Grid.vue';
import useGame from './composables/useGame';
import { MoveDirection } from '@fib144/engine';

const game = useGame();
const board = game.board;
const score = game.score;
const restart = game.restart;

function handleKey(e: KeyboardEvent) {
  const key = e.key;
  let dir: MoveDirection | undefined;
  if (key === 'ArrowLeft' || key === 'a' || key === 'A') dir = MoveDirection.Left;
  else if (key === 'ArrowRight' || key === 'd' || key === 'D') dir = MoveDirection.Right;
  else if (key === 'ArrowUp' || key === 'w' || key === 'W') dir = MoveDirection.Up;
  else if (key === 'ArrowDown' || key === 's' || key === 'S') dir = MoveDirection.Down;

  if (dir) {
    e.preventDefault();
    game.move(dir);
  }
}

onMounted(() => window.addEventListener('keydown', handleKey));
onUnmounted(() => window.removeEventListener('keydown', handleKey));
</script>

<template>
  <div class="app">
    <header>
      <h1>fib144</h1>
      <div class="score">Score: {{ score }}</div>
    </header>
    <Grid :board="board" />
    <footer>
      <button @click="restart">Restart</button>
    </footer>
  </div>
</template>

<style scoped>
.app { max-width: 420px; margin: 32px auto; font-family: sans-serif; }
header { display:flex; justify-content:space-between; align-items:center; }
.score { font-weight:700 }
footer { margin-top:16px }
</style>
