<script lang="ts">
import { VILLAGER_TRADES } from "../data/villagerTrades.js";
import legacyNpcs from "../data/npcLegacy.json";
import storyItems from "../data/storyItems.json";
import guideMobs from "../data/guideMobs.json";

export interface GuideMobEntry {
  name: string;
  region: string;
  stats: string;
  to: string;
}

const npcs = new Map<string, { name: string; region: string; coords: string; anchor: string }>(
  VILLAGER_TRADES.npcs.map(npc => [npc.id, npc]),
);
for (const { id, name, coords, recipes } of legacyNpcs) {
  const [region, key] = id.split("/");
  npcs.set(id, { name, coords, region, anchor: `${recipes ? "npc" : "chat"}-${region}-${key}` });
}
const items: Record<string, { name: string; icon?: string }> = storyItems;
const mobs: Record<string, GuideMobEntry> = guideMobs;
const mobsByAnchor = new Map(
  Object.entries(mobs).map(([id, entry]) => [id.replace(/[^a-zA-Z0-9_-]/g, "_"), entry]),
);
</script>

<script setup lang="ts">
import { computed } from "vue";
import McMapLink from "./McMapLink.vue";

const props = defineProps<{ npc?: string; item?: string; mob?: string; label?: string }>();
const person = computed(() => props.npc && npcs.get(props.npc));
const entry = computed(() => props.item ? items[props.item] : undefined);
const monster = computed(() => {
  if (!props.mob) return undefined;
  return mobs[props.mob] || mobsByAnchor.get(props.mob.replace(/^mob-/, ""));
});
</script>

<template>
  <McMapLink
    v-if="person" kind="npc" :name="person.name"
    :region="VILLAGER_TRADES.regions[person.region]?.name" :coords="person.coords"
    :to="`/npcs/${person.region}.html#${person.anchor}`"
  ><slot>{{ label || person.name }}</slot></McMapLink>
  <McMapLink
    v-else-if="monster" kind="mob" :name="monster.name"
    :region="monster.region" :stats="monster.stats"
    :to="monster.to"
  ><slot>{{ label || monster.name }}</slot></McMapLink>
  <McMapLink
    v-else-if="item && /^\/(items|equipments)\//.test(item)" kind="item"
    :name="entry?.name || label || (item.startsWith('/equipments/') ? '装备' : '道具')"
    :icon="entry?.icon" :to="item"
  ><slot>{{ label || entry?.name }}</slot></McMapLink>
  <span v-else><slot>{{ label }}</slot></span>
</template>
