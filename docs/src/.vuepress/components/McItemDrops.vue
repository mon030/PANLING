<script setup lang="ts">
import { computed, ref } from "vue";
import { LOOT_TABLES } from "../data/lootTables.js";
import { MOB_URL_BY_LOOT_ID } from "../data/mobs.js";

const props = defineProps<{
  itemIds: string[];
}>();

interface ItemDropEntry {
  key: string;
  sourceName: string;
  cat: string;
  catName: string;
  url: string;
  itemName: string;
  showItemName: boolean;
  prob: number;
  probText: string;
  tier: "guaranteed" | "high" | "mid" | "rare";
  countText: string;
  conds: string[];
}

function formatProb(p: number): string {
  const pct = p * 100;
  if (pct >= 99.995) return "100%";
  if (pct >= 10) return `${Number(pct.toFixed(1))}%`;
  if (pct >= 1) return `${Number(pct.toFixed(2))}%`;
  return `${Number(pct.toFixed(3))}%`;
}

function probTier(p: number): ItemDropEntry["tier"] {
  if (p >= 0.9999) return "guaranteed";
  if (p >= 0.2) return "high";
  if (p >= 0.05) return "mid";
  return "rare";
}

const entries = computed<ItemDropEntry[]>(() => {
  const sources = LOOT_TABLES.sources;
  const items = LOOT_TABLES.items;
  const cats = LOOT_TABLES.categories;
  const out: ItemDropEntry[] = [];
  const seen = new Set<string>();
  const multi = props.itemIds.length > 1;

  for (const id of props.itemIds) {
    const pairs = LOOT_TABLES.byItem[id];
    if (!pairs?.length) continue;
    for (const [sIdx, dIdx] of pairs) {
      const src = sources[sIdx];
      if (!src) continue;
      const drop = src.drops[dIdx];
      if (!drop) continue;
      const [itemIdx, prob, lo, hi, conds] = drop;
      const key = `${sIdx}:${dIdx}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        key,
        sourceName: src.name,
        cat: src.cat,
        catName: cats[src.cat]?.name ?? src.cat,
        url: MOB_URL_BY_LOOT_ID[src.id] ?? `/loots/${src.cat}.html#${src.anchor}`,
        itemName: items[itemIdx]?.n ?? id,
        showItemName: multi,
        prob,
        probText: formatProb(prob),
        tier: probTier(prob),
        countText: lo === hi ? `×${lo}` : `×${lo}~${hi}`,
        conds,
      });
    }
  }
  out.sort((a, b) => b.prob - a.prob || a.sourceName.localeCompare(b.sourceName, "zh-CN"));
  return out;
});

const INITIAL_LIMIT = 6;
const expanded = ref(false);
</script>

<template>
  <div v-if="entries.length" class="mc-item-drops">
    <div class="mc-item-drops__list">
      <div
        v-for="e in expanded ? entries : entries.slice(0, INITIAL_LIMIT)"
        :key="e.key"
        class="mc-item-drops__row"
      >
        <div class="mc-item-drops__left">
          <span class="mc-item-drops__cat" :class="`is-cat-${e.cat}`">{{ e.catName }}</span>
          <RouterLink :to="e.url" class="mc-item-drops__src">{{ e.sourceName }}</RouterLink>
          <span v-if="e.showItemName" class="mc-item-drops__item">（{{ e.itemName }}）</span>
          <span class="mc-item-drops__cnt">{{ e.countText }}</span>
          <span v-for="(c, ci) in e.conds" :key="ci" class="mc-item-drops__cond">{{ c }}</span>
        </div>

        <div class="mc-item-drops__prob" :class="`is-${e.tier}`">
          <span class="mc-item-drops__bar">
            <span class="mc-item-drops__fill" :style="{ width: `${Math.max(4, Math.min(100, e.prob * 100))}%` }" />
          </span>
          <span class="mc-item-drops__pct">{{ e.probText }}</span>
        </div>
      </div>
    </div>

    <button
      v-if="entries.length > INITIAL_LIMIT"
      type="button"
      class="mc-item-drops__toggle"
      @click="expanded = !expanded"
    >
      {{ expanded ? "收起掉落来源" : `展开其余 ${entries.length - INITIAL_LIMIT} 个掉落来源` }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.mc-item-drops {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-block: 10px 18px;

  &__list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  &__row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 12px;
    padding: 7px 10px;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 8px;
    background: var(--vp-c-bg-alt, #f6f6f7);
    color: var(--vp-c-text, #3c3c43);
    font-size: 13px;
  }

  &__left {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  &__cat {
    font-size: 11px;
    line-height: 1.25;
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--vp-c-bg-elv, #fff);
    border: 1px solid var(--vp-c-border, #c2c2c4);
    color: var(--vp-c-text-mute, #666);

    &.is-cat-east,
    &.is-cat-south,
    &.is-cat-west,
    &.is-cat-north {
      font-weight: 500;
    }

    // 龙鳞之森（东方青龙 · 木）
    &.is-cat-east {
      background: rgba(34, 197, 94, 0.08);
      border-color: rgba(22, 163, 74, 0.24);
      color: #1f7a44;
    }

    // 焱砂大漠（南方朱雀 · 火）
    &.is-cat-south {
      background: rgba(239, 68, 68, 0.07);
      border-color: rgba(220, 38, 38, 0.22);
      color: #b43c3c;
    }

    // 虎爪山脉（西方白虎 · 金）
    &.is-cat-west {
      background: rgba(234, 179, 8, 0.09);
      border-color: rgba(202, 138, 4, 0.26);
      color: #9a6b12;
    }

    // 玄水湖泊（北方玄武 · 水）
    &.is-cat-north {
      background: rgba(14, 165, 233, 0.08);
      border-color: rgba(2, 132, 199, 0.24);
      color: #156d9c;
    }
  }

  &__src {
    font-weight: 600;
    color: var(--vp-c-text, #3c3c43);
    text-decoration: underline;
    text-decoration-color: var(--vp-c-border, #c2c2c4);
    text-underline-offset: 2px;

    &:hover {
      color: var(--vp-c-accent, tomato);
    }
  }

  &__item {
    font-size: 12px;
    color: var(--vp-c-text-mute, #666);
  }

  &__cnt {
    font-size: 12px;
    font-weight: 600;
    color: var(--vp-c-text-mute, #666);
    font-variant-numeric: tabular-nums;
  }

  &__cond {
    font-size: 11px;
    line-height: 1.25;
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--vp-c-control, rgba(142, 150, 170, 0.14));
    color: var(--vp-c-text-mute, #666);
  }

  &__prob {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
    flex-shrink: 0;
  }

  &__bar {
    width: 60px;
    height: 6px;
    border-radius: 999px;
    background: var(--vp-c-control, rgba(142, 150, 170, 0.2));
    overflow: hidden;
  }

  &__fill {
    display: block;
    height: 100%;
    border-radius: 999px;
  }

  &__pct {
    min-width: 52px;
    text-align: right;
    font-weight: 600;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }

  &__prob.is-guaranteed {
    .mc-item-drops__fill { background: #2ea043; }
    .mc-item-drops__pct { color: #2ea043; }
  }

  &__prob.is-high {
    .mc-item-drops__fill { background: #3b82f6; }
    .mc-item-drops__pct { color: #3b82f6; }
  }

  &__prob.is-mid {
    .mc-item-drops__fill { background: #d97706; }
    .mc-item-drops__pct { color: #d97706; }
  }

  &__prob.is-rare {
    .mc-item-drops__fill { background: #a855f7; }
    .mc-item-drops__pct { color: #a855f7; }
  }

  &__toggle {
    align-self: flex-start;
    padding: 3px 10px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 6px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font-size: 12px;
    cursor: pointer;

    &:hover {
      border-color: var(--vp-c-accent, tomato);
      background: var(--vp-c-control-hover, rgba(142, 150, 170, 0.16));
    }
  }
}

:root[data-theme="dark"] {
  .mc-item-drops__cat.is-cat-east {
    background: rgba(34, 197, 94, 0.14);
    border-color: rgba(74, 222, 128, 0.32);
    color: #86efac;
  }

  .mc-item-drops__cat.is-cat-south {
    background: rgba(239, 68, 68, 0.15);
    border-color: rgba(248, 113, 113, 0.34);
    color: #fca5a5;
  }

  .mc-item-drops__cat.is-cat-west {
    background: rgba(234, 179, 8, 0.14);
    border-color: rgba(250, 204, 21, 0.32);
    color: #fcd34d;
  }

  .mc-item-drops__cat.is-cat-north {
    background: rgba(14, 165, 233, 0.15);
    border-color: rgba(56, 189, 248, 0.34);
    color: #7dd3fc;
  }

  .mc-item-drops__prob.is-guaranteed .mc-item-drops__pct { color: #56d364; }
  .mc-item-drops__prob.is-high .mc-item-drops__pct { color: #60a5fa; }
  .mc-item-drops__prob.is-mid .mc-item-drops__pct { color: #fbbf24; }
  .mc-item-drops__prob.is-rare .mc-item-drops__pct { color: #c084fc; }
}
</style>
