<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { usePageData } from "vuepress/client";
import { prefs } from "../preferences.js";
import { READING_KEY, readingGroups, readProgress, type ReadingEntry } from "./readingProgress.js";

const page = usePageData<{ readingCatalog?: ReadingEntry[] }>();
const read = ref(new Set<string>());
const error = ref(false);
const mounted = ref(false);
const expanded = ref<Record<string, boolean>>({});
const groups = computed(() => Object.entries(readingGroups).map(([id, label]) => {
  const entries = (page.value.readingCatalog ?? []).filter(entry => entry.group === id);
  return { id, label, entries, done: entries.filter(entry => read.value.has(entry.path)).length };
}));

function refresh(event?: StorageEvent) {
  if (event?.key && event.key !== READING_KEY) return;
  try {
    read.value = readProgress(localStorage);
    error.value = false;
  } catch {
    error.value = true;
  }
}

onMounted(() => {
  mounted.value = true;
  refresh();
  window.addEventListener("storage", refresh);
});
onUnmounted(() => window.removeEventListener("storage", refresh));
</script>

<template>
  <section class="pl-reading" aria-label="阅读成就">
    <div class="pl-reading-head">
      <strong>阅读成就</strong>
      <label v-if="mounted"><input v-model="prefs.readingAchievements" type="checkbox"> 记录并提示首次浏览</label>
    </div>
    <small v-if="error" role="alert">无法读取本机阅读记录，已保留原数据。</small>
    <template v-else>
      <small>各族共享，仅保存在本机。阅读成就独立于角色存档，不计入资历点。</small>
      <details
        v-for="group in groups"
        :key="group.id"
        @toggle="expanded[group.id] = ($event.currentTarget as HTMLDetailsElement).open"
      >
        <summary>
          {{ group.label }}
          <span>{{ group.done }} / {{ group.entries.length }}</span>
          <progress :value="group.done" :max="group.entries.length" :aria-label="group.label" />
        </summary>
        <div v-if="expanded[group.id]" class="pl-reading-list">
          <RouterLink v-for="entry in group.entries" :key="entry.path" :to="entry.path">
            <span :aria-label="read.has(entry.path) ? '已达成' : '未达成'">{{ read.has(entry.path) ? '✓' : '○' }}</span>
            {{ entry.title }}
          </RouterLink>
        </div>
      </details>
    </template>
  </section>
</template>

<style scoped>
.pl-reading {
  min-width: 0;
  padding-top: 0.6rem;
  border-top: 1px solid var(--vp-c-border, #cbd5e1);
  font-size: 0.88rem;
}
.pl-reading-head {
  display: flex;
  gap: 0.5rem 1rem;
  align-items: center;
  flex-wrap: wrap;
}
.pl-reading small {
  display: block;
  margin: 0.25rem 0;
  color: var(--vp-c-text-mute, inherit);
}
.pl-reading details {
  margin: 0;
  padding: 0;
  background: transparent;
}
.pl-reading summary {
  cursor: pointer;
  padding: 0.25rem 0;
}
.pl-reading summary span {
  display: inline-block;
  width: 5rem;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
.pl-reading progress {
  width: min(42%, 16rem);
  height: 0.45rem;
  appearance: none;
  border: 0;
  border-radius: 1rem;
  overflow: hidden;
  vertical-align: middle;
  background: var(--vp-c-border, #cbd5e1);
}
.pl-reading progress::-webkit-progress-bar { background: transparent; }
.pl-reading progress::-webkit-progress-value { background: var(--vp-c-accent, #b64027); }
.pl-reading progress::-moz-progress-bar { background: var(--vp-c-accent, #b64027); }
.pl-reading-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  gap: 0.45rem 1rem;
  max-height: 15rem;
  overflow: auto;
  padding-block: 0.5rem;
}
</style>
