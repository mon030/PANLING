<script setup lang="ts">
defineProps<{ command: string }>();
</script>

<template>
  <span class="op-command">
    <code>{{ command }}</code>
    <McQuickCommand :key="command" :command="command" label="指令" />
  </span>
</template>

<style scoped>
.op-command {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.25rem;
}
.op-command code {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: all;
}
</style>
