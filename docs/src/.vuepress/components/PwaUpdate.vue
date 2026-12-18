<script setup lang="ts">
import { shallowRef } from "vue";
import { applyUpdate, waiting } from "../pwa/client.js";

const dismissed = shallowRef<ServiceWorker>();
</script>

<template>
  <aside v-if="waiting && dismissed !== waiting" class="pl-update" role="status">
    <strong>攻略站有新版本</strong>
    <button type="button" @click="applyUpdate">立即刷新</button>
    <button type="button" @click="dismissed = waiting">稍后</button>
  </aside>
</template>

<style scoped>
.pl-update {
  position: fixed;
  z-index: 120;
  inset-inline-end: 1rem;
  bottom: calc(1rem + env(safe-area-inset-bottom));
  max-width: calc(100vw - 4rem);
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
  padding: 0.85rem;
  border-radius: 0.8rem;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  box-shadow: 0 4px 24px #0002;
}
button {
  cursor: pointer;
  padding: 0.55rem;
  border-radius: 0.45rem;
  background: var(--vp-c-bg-alt);
  color: inherit;
  border: 0;
}
button:first-of-type { color: white; background: #b64027; }
</style>
