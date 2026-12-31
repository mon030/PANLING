<script setup lang="ts">
import { computed } from "vue";
import { VILLAGER_TRADES } from "../data/villagerTrades.js";
import legacyNpcs from "../data/npcLegacy.json";
import McTradeRow, { type ResolvedTradeRow } from "./McTradeRow.vue";

const props = defineProps<{
  npcId: string;
  hideId?: boolean;
}>();

const npc = computed(() => VILLAGER_TRADES.npcs.find((n) => n.id === props.npcId));
interface LegacyRecipe {
  buy: string;
  count: number;
  buyB?: string;
  countB?: number;
  sell: string;
  name: string;
  story?: string;
  item?: string;
}
const legacy = computed<LegacyRecipe[] | undefined>(() => legacyNpcs.find(n => n.id === props.npcId)?.recipes);
const icons: Record<string, string> = {
  chest: "items/derived/adv_chest.png",
  written_book: "minecraft/textures/item/written_book.png",
  horse_spawn_egg: "minecraft/textures/item/spawn_egg.png",
  lead: "items/legacy/lead.png",
};

const rows = computed<ResolvedTradeRow[]>(() => {
  const items = VILLAGER_TRADES.items;
  if (legacy.value) {
    const payment = (id: string) => items.find(item => item.id === id)!;
    return legacy.value.map(r => ({
      buy: payment(r.buy),
      buyCount: r.count,
      buyB: r.buyB ? payment(r.buyB) : null,
      buyBCount: r.countB,
      sell: {
        n: r.name,
        i: "/assets/panling/" + (icons[r.sell] ?? `items/legacy/${r.sell}.svg`),
        u: r.story ? `/stories/${r.story}.html` : r.item,
      },
      sellCount: 1,
    }));
  }
  if (!npc.value) return [];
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
  <McNpcTips v-if="!hideId && rows.length" :npc-id="npcId" />
  <div v-if="rows.length" class="mc-npc-trades">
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
