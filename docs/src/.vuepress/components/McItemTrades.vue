<script setup lang="ts">
import { computed, reactive } from "vue";
import { VILLAGER_TRADES, type NpcTradeDef } from "../data/villagerTrades.js";
import McTradeRow, { type ResolvedTradeRow } from "./McTradeRow.vue";

const props = defineProps<{
  itemIds: string[];
}>();

interface NpcRef {
  id: string;
  name: string;
  regionName: string;
  coords: string;
  url: string;
}

interface GroupedTrade {
  key: string;
  row: ResolvedTradeRow;
  npcs: NpcRef[];
}

function buildGroups(pairs: [number, number][]): GroupedTrade[] {
  const items = VILLAGER_TRADES.items;
  const npcs = VILLAGER_TRADES.npcs;
  const regions = VILLAGER_TRADES.regions;
  const map = new Map<string, GroupedTrade>();

  for (const [nIdx, rIdx] of pairs) {
    const npc: NpcTradeDef | undefined = npcs[nIdx];
    if (!npc) continue;
    const rec = npc.recipes[rIdx];
    if (!rec) continue;
    const [b1, b1c, b2, b2c, sl, slc, isQ] = rec;
    const key = `${b1}:${b1c}|${b2}:${b2c}|${sl}:${slc}`;
    let grp = map.get(key);
    if (!grp) {
      grp = {
        key,
        row: {
          buy: items[b1],
          buyCount: b1c,
          buyB: b2 >= 0 ? items[b2] : null,
          buyBCount: b2c,
          sell: items[sl],
          sellCount: slc,
          isQuest: isQ === 1,
        },
        npcs: [],
      };
      map.set(key, grp);
    }
    if (!grp.npcs.some((x) => x.id === npc.id)) {
      const regName = regions[npc.region]?.name ?? npc.region;
      grp.npcs.push({
        id: npc.id,
        name: npc.name,
        regionName: regName,
        coords: npc.coords,
        url: `/npcs/${npc.region}.html#${npc.anchor}`,
      });
    }
  }
  return Array.from(map.values());
}

const obtainGroups = computed<GroupedTrade[]>(() => {
  const pairs: [number, number][] = [];
  for (const id of props.itemIds) {
    const entry = VILLAGER_TRADES.byItem[id];
    if (entry?.o?.length) pairs.push(...entry.o);
  }
  return buildGroups(pairs);
});

const spendGroups = computed<GroupedTrade[]>(() => {
  const pairs: [number, number][] = [];
  for (const id of props.itemIds) {
    const entry = VILLAGER_TRADES.byItem[id];
    if (entry?.s?.length) pairs.push(...entry.s);
  }
  return buildGroups(pairs);
});

const hasAny = computed(() => obtainGroups.value.length > 0 || spendGroups.value.length > 0);

const INITIAL_LIMIT = 5;
const NPC_CHIP_LIMIT = 4;

const expandedSections = reactive<{ obtain: boolean; spend: boolean }>({
  obtain: false,
  spend: false,
});
const expandedNpcKeys = reactive<Record<string, boolean>>({});
</script>

<template>
  <div v-if="hasAny" class="mc-item-trades">
    <section v-if="obtainGroups.length" class="mc-item-trades__section">
      <h3 class="mc-item-trades__heading">NPC 兑换获取（{{ obtainGroups.length }}）</h3>
      <div class="mc-item-trades__list">
        <div
          v-for="grp in expandedSections.obtain ? obtainGroups : obtainGroups.slice(0, INITIAL_LIMIT)"
          :key="`o-${grp.key}`"
          class="mc-item-trades__entry"
        >
          <McTradeRow :row="grp.row" />
          <div class="mc-item-trades__npcs">
            <RouterLink
              v-for="npc in expandedNpcKeys[`o-${grp.key}`] ? grp.npcs : grp.npcs.slice(0, NPC_CHIP_LIMIT)"
              :key="npc.id"
              :to="npc.url"
              class="mc-item-trades__chip"
            >
              <span>{{ npc.regionName }} · {{ npc.name }}</span>
              <span v-if="npc.coords" class="mc-item-trades__coords">({{ npc.coords }})</span>
            </RouterLink>
            <button
              v-if="grp.npcs.length > NPC_CHIP_LIMIT"
              type="button"
              class="mc-item-trades__more-chip"
              @click="expandedNpcKeys[`o-${grp.key}`] = !expandedNpcKeys[`o-${grp.key}`]"
            >
              {{ expandedNpcKeys[`o-${grp.key}`] ? "收起" : `+${grp.npcs.length - NPC_CHIP_LIMIT} 个 NPC` }}
            </button>
          </div>
        </div>
      </div>
      <button
        v-if="obtainGroups.length > INITIAL_LIMIT"
        type="button"
        class="mc-item-trades__toggle"
        @click="expandedSections.obtain = !expandedSections.obtain"
      >
        {{ expandedSections.obtain ? "收起交易列表" : `展开其余 ${obtainGroups.length - INITIAL_LIMIT} 条兑换` }}
      </button>
    </section>

    <section v-if="spendGroups.length" class="mc-item-trades__section">
      <h3 class="mc-item-trades__heading">NPC 交易用途（{{ spendGroups.length }}）</h3>
      <div class="mc-item-trades__list">
        <div
          v-for="grp in expandedSections.spend ? spendGroups : spendGroups.slice(0, INITIAL_LIMIT)"
          :key="`s-${grp.key}`"
          class="mc-item-trades__entry"
        >
          <McTradeRow :row="grp.row" />
          <div class="mc-item-trades__npcs">
            <RouterLink
              v-for="npc in expandedNpcKeys[`s-${grp.key}`] ? grp.npcs : grp.npcs.slice(0, NPC_CHIP_LIMIT)"
              :key="npc.id"
              :to="npc.url"
              class="mc-item-trades__chip"
            >
              <span>{{ npc.regionName }} · {{ npc.name }}</span>
              <span v-if="npc.coords" class="mc-item-trades__coords">({{ npc.coords }})</span>
            </RouterLink>
            <button
              v-if="grp.npcs.length > NPC_CHIP_LIMIT"
              type="button"
              class="mc-item-trades__more-chip"
              @click="expandedNpcKeys[`s-${grp.key}`] = !expandedNpcKeys[`s-${grp.key}`]"
            >
              {{ expandedNpcKeys[`s-${grp.key}`] ? "收起" : `+${grp.npcs.length - NPC_CHIP_LIMIT} 个 NPC` }}
            </button>
          </div>
        </div>
      </div>
      <button
        v-if="spendGroups.length > INITIAL_LIMIT"
        type="button"
        class="mc-item-trades__toggle"
        @click="expandedSections.spend = !expandedSections.spend"
      >
        {{ expandedSections.spend ? "收起交易列表" : `展开其余 ${spendGroups.length - INITIAL_LIMIT} 条用途` }}
      </button>
    </section>
  </div>
</template>

<style scoped lang="scss">
.mc-item-trades {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-block: 12px 18px;

  &__heading {
    margin: 0 0 8px;
    font-size: 15px;
    font-weight: 600;
    color: var(--vp-c-text, #3c3c43);
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  &__entry {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 10px;
    background: var(--vp-c-bg-alt, #f6f6f7);
  }

  &__npcs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding-inline: 2px;
  }

  &__chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 999px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font-size: 12px;
    line-height: 1.4;
    text-decoration: none;
    transition: border-color 0.15s, color 0.15s, background-color 0.15s;

    &:hover {
      border-color: var(--vp-c-accent, tomato);
      color: var(--vp-c-accent, tomato);
      background: var(--vp-c-control-hover, rgba(142, 150, 170, 0.16));
    }
  }

  &__coords {
    color: var(--vp-c-text-mute, #666);
    font-family: var(--vp-font-mono, monospace);
    font-size: 11px;
  }

  &__more-chip,
  &__toggle {
    padding: 3px 10px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 6px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font-size: 12px;
    cursor: pointer;
    transition: border-color 0.15s, background-color 0.15s;

    &:hover {
      border-color: var(--vp-c-accent, tomato);
      background: var(--vp-c-control-hover, rgba(142, 150, 170, 0.16));
    }
  }

  &__toggle {
    align-self: flex-start;
    margin-top: 8px;
  }
}
</style>
