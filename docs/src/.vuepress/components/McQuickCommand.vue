<script setup lang="ts">
import { ref } from "vue";

const props = defineProps<{ command: string; label: string; iconOnly?: boolean }>();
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
    :class="{ 'quick-copy--icon': iconOnly }"
    :aria-label="iconOnly ? (result || '复制') + ' ' + command : undefined"
    aria-live="polite" @click="copy" @blur="result = ''">
    <svg v-if="iconOnly" aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"
      fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path v-if="result" d="m4 12 5 5L20 6" />
      <g v-else>
        <rect x="8" y="8" width="13" height="13" rx="2" />
        <path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1" />
      </g>
    </svg>
    <template v-else>{{ result || "复制" + label }}</template>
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
.quick-copy--icon {
  display: inline-grid;
  place-items: center;
  vertical-align: middle;
  width: 1.65rem;
  height: 1.65rem;
  margin-inline: .15rem;
  padding: 0;
  color: var(--vp-c-text);
  border-radius: .35rem;
  background: color-mix(in srgb, currentColor 7%, transparent);
}
.quick-copy--icon:is(:hover, :focus-visible) {
  color: var(--vp-c-accent);
  background: color-mix(in srgb, currentColor 15%, transparent);
}
</style>
