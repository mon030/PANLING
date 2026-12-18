<script setup lang="ts">
import { computed } from "vue";
import { VILLAGER_TRADES } from "../data/villagerTrades.js";
import McTradeRow, { type ResolvedTradeRow } from "./McTradeRow.vue";

const props = defineProps<{
  storyId: string;
}>();

interface StoryTradeEntry {
  key: string;
  npcName: string;
  regionName: string;
  coords: string;
  npcUrl: string;
  row: ResolvedTradeRow;
}

const entries = computed<StoryTradeEntry[]>(() => {
  const pairs = VILLAGER_TRADES.byStory?.[props.storyId];
  if (!pairs?.length) return [];

  const items = VILLAGER_TRADES.items;
  const npcs = VILLAGER_TRADES.npcs;
  const regions = VILLAGER_TRADES.regions;

  const out: StoryTradeEntry[] = [];
  for (const [nIdx, rIdx] of pairs) {
    const npc = npcs[nIdx];
    if (!npc) continue;
    const rec = npc.recipes[rIdx];
    if (!rec) continue;
    const [b1, b1c, b2, b2c, sl, slc, isQ] = rec;
    const reg = regions[npc.region];
    out.push({
      key: `${nIdx}-${rIdx}`,
      npcName: npc.name,
      regionName: reg?.name ?? npc.region,
      coords: npc.coords,
      npcUrl: `/npcs/${npc.region}.html#${npc.anchor}`,
      row: {
        buy: items[b1],
        buyCount: b1c,
        buyB: b2 >= 0 ? items[b2] : null,
        buyBCount: b2c,
        sell: items[sl],
        sellCount: slc,
        isQuest: isQ === 1,
      },
    });
  }
  return out;
});
</script>

<template>
  <div v-if="entries.length" class="mc-story-trades">
    <div v-for="entry in entries" :key="entry.key" class="mc-story-trades__item">
      <div class="mc-story-trades__npc">
        <RouterLink :to="entry.npcUrl" class="mc-story-trades__npc-link">
          <span class="mc-story-trades__npc-name">{{ entry.npcName }}</span>
          <span class="mc-story-trades__npc-region">{{ entry.regionName }}</span>
          <code v-if="entry.coords" class="mc-story-trades__npc-coords">{{ entry.coords }}</code>
          <span class="mc-story-trades__npc-arrow" aria-hidden="true">↗</span>
        </RouterLink>
      </div>
      <McTradeRow :row="entry.row" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.mc-story-trades {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-block: 10px 20px;

  &__item {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px 12px;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 10px;
    background: var(--vp-c-bg-alt, #f6f6f7);
  }

  &__npc {
    display: flex;
    align-items: center;
  }

  &__npc-link {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    text-decoration: none;
    color: var(--vp-c-text, #2c3e50);
    transition: color 0.15s ease;

    &:hover {
      color: var(--vp-c-accent, tomato);
    }
  }

  &__npc-name {
    font-weight: 700;
  }

  &__npc-region {
    padding: 1px 7px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    background: var(--vp-c-bg-elv, #fff);
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    color: var(--vp-c-text-mute, #666);
  }

  &__npc-coords {
    padding: 1px 5px;
    border-radius: 4px;
    font-size: 11.5px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text-mute, #666);
    font-variant-numeric: tabular-nums;
  }

  &__npc-arrow {
    font-size: 12px;
    opacity: 0.7;
  }
}
</style>
