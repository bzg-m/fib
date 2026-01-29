<script setup lang="ts">
import { PropType } from 'vue';
import { Cell } from '@fib144/engine';
const props = defineProps<{ board: Cell[][] }>();
</script>

<template>
  <div class="grid">
    <div v-for="(row, r) in props.board" :key="r" class="row">
      <div v-for="(cell, c) in row" :key="c" class="cell" :class="{'empty': cell===null}">
        <span v-if="cell !== null">{{ cell }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.grid { display:grid; grid-template-rows: repeat(4, 1fr); gap:8px; background:#bbada0; padding:8px; border-radius:6px }
.row { display:flex; gap:8px }
.cell { width:80px; height:80px; display:flex; align-items:center; justify-content:center; background: #cdc1b4; border-radius:4px; font-weight:700 }
.cell.empty { background: rgba(255,255,255,0.2) }
</style>
