<script setup lang="ts">
import { computed } from "vue";
import { VILLAGER_TRADES } from "../data/villagerTrades.js";
import McTradeRow, { type ResolvedTradeRow } from "./McTradeRow.vue";

const props = defineProps<{
  npcId: string;
  hideId?: boolean;
}>();

const npc = computed(() => VILLAGER_TRADES.npcs.find((n) => n.id === props.npcId) ?? null);

const rows = computed<ResolvedTradeRow[]>(() => {
  if (!npc.value) return [];
  const items = VILLAGER_TRADES.items;
  return npc.value.recipes.map(([b1, b1c, b2, b2c, sl, slc, isQ]) => ({
    buy: items[b1],
    buyCount: b1c,
    buyB: b2 >= 0 ? items[b2] : null,
    buyBCount: b2c,
    sell: items[sl],
    sellCount: slc,
    isQuest: isQ === 1,
  }));
});
</script>

<template>
  <McNpcTips v-if="npc && !hideId" :npc-id="npc.id" />
  <div v-if="npc && rows.length" class="mc-npc-trades">
    <McTradeRow v-for="(row, idx) in rows" :key="idx" :row="row" />
  </div>
</template>

<style scoped lang="scss">
.mc-npc-trades {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-block: 8px 18px;
}
</style>
