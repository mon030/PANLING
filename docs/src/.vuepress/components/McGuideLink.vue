<script lang="ts">
import { VILLAGER_TRADES } from "../data/villagerTrades.js";
import storyItems from "../data/storyItems.json";

const npcs = new Map(VILLAGER_TRADES.npcs.map(npc => [npc.id, npc]));
const items: Record<string, { name: string; icon?: string }> = storyItems;
</script>

<script setup lang="ts">
import { computed } from "vue";
import McMapLink from "./McMapLink.vue";

const props = defineProps<{ npc?: string; item?: string; label?: string }>();
const person = computed(() => props.npc && npcs.get(props.npc));
const entry = computed(() => props.item ? items[props.item] : undefined);
</script>

<template>
  <McMapLink
    v-if="person" kind="npc" :name="person.name"
    :region="VILLAGER_TRADES.regions[person.region]?.name" :coords="person.coords"
    :to="`/npcs/${person.region}.html#${person.anchor}`"
  ><slot>{{ label || person.name }}</slot></McMapLink>
  <McMapLink
    v-else-if="item && /^\/(items|equipments)\//.test(item)" kind="item"
    :name="entry?.name || label || (item.startsWith('/equipments/') ? '装备' : '道具')"
    :icon="entry?.icon" :to="item"
  ><slot>{{ label || entry?.name }}</slot></McMapLink>
  <span v-else><slot>{{ label }}</slot></span>
</template>
