<script setup lang="ts">
import { ref } from "vue";

const props = defineProps<{ command: string; label: string }>();
const result = ref("");

async function copy() {
  try {
    await navigator.clipboard.writeText(props.command);
    result.value = "已复制";
  } catch {
    result.value = props.command;
  }
}
</script>

<template>
  <button v-if="!result.startsWith('/')" type="button" class="quick-copy" :title="command"
    aria-live="polite" @click="copy" @blur="result = ''">
    {{ result || "复制" + label }}
  </button>
  <code v-else>{{ command }}</code>
</template>

<style scoped>
.quick-copy {
  margin-inline: 0.35rem;
  border: 0;
  background: transparent;
  color: var(--vp-c-accent);
  cursor: pointer;
  font-size: 0.9em;
}
.quick-copy:hover { text-decoration: underline; }
</style>
