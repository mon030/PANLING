<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { ALCHEMY_RECIPES, type AlchemyItemDef, type AlchemySlotRef } from "../data/alchemyRecipes.js";

export interface InlineAlchemySlot {
  name: string;
  icon: string;
  count?: number;
  url?: string;
}

const props = defineProps<{
  recipeId?: string;
  title?: string;
  slots?: (InlineAlchemySlot | null)[];
  result?: InlineAlchemySlot | null;
  note?: string;
}>();

interface ResolvedSlot {
  name: string;
  icon: string;
  count: number;
  url?: string;
}

const SLOT_LEFTS = ["25.42%", "35.42%", "45.62%", "55.83%", "65.83%"];

const group = computed(() => (props.recipeId ? ALCHEMY_RECIPES.groups[props.recipeId] ?? null : null));

const activeTab = ref("");

watch(
  group,
  (g) => {
    activeTab.value = g?.tabs?.[0] ?? "";
  },
  { immediate: true },
);

const activeVariant = computed(() => {
  const g = group.value;
  if (!g || !g.variants.length) return null;
  return g.variants.find((v) => !g.tabs.length || v.tab === activeTab.value) ?? g.variants[0];
});

function resolveRef(r: AlchemySlotRef | null | undefined): ResolvedSlot | null {
  if (!r) return null;
  const it: AlchemyItemDef | undefined = ALCHEMY_RECIPES.items[r[0]];
  if (!it) return null;
  return { name: it.n, icon: it.i, count: r[1], url: it.u };
}

function normalizeInline(s: InlineAlchemySlot | null | undefined): ResolvedSlot | null {
  if (!s) return null;
  return { name: s.name, icon: s.icon, count: s.count ?? 1, url: s.url };
}

const resolvedSlots = computed<(ResolvedSlot | null)[]>(() => {
  if (activeVariant.value) {
    return activeVariant.value.slots.map((r) => resolveRef(r));
  }
  const arr: (ResolvedSlot | null)[] = [null, null, null, null, null];
  if (props.slots) {
    for (let i = 0; i < 5; i++) {
      arr[i] = normalizeInline(props.slots[i]);
    }
  }
  return arr;
});

const resolvedResult = computed<ResolvedSlot | null>(() =>
  activeVariant.value ? resolveRef(activeVariant.value.re) : normalizeInline(props.result),
);

const filledSlots = computed(() =>
  resolvedSlots.value
    .map((slot, idx) => (slot ? { idx: idx + 1, slot } : null))
    .filter((x): x is { idx: number; slot: ResolvedSlot } => x !== null),
);

const displayTitle = computed(() => props.title || "炼丹炉配方");
</script>

<template>
  <div v-if="resolvedResult && filledSlots.length" class="mc-alchemy-recipe">
    <div class="mc-alchemy-recipe__top">
      <span class="mc-alchemy-recipe__title">{{ displayTitle }}</span>
      <div v-if="group && group.tabs.length" class="mc-alchemy-recipe__tabs">
        <button
          v-for="t in group.tabs"
          :key="t"
          type="button"
          class="mc-alchemy-recipe__btn"
          :class="{ 'is-active': activeTab === t }"
          @click="activeTab = t"
        >
          {{ t }}
        </button>
      </div>
    </div>

    <div class="mc-alchemy-recipe__stage">
      <img
        src="/assets/panling/items/derived/alchemy_ui_hd.png"
        alt="炼丹炉界面"
        class="mc-alchemy-recipe__bg"
        no-view
      />

      <template v-for="(slot, i) in resolvedSlots" :key="i">
        <component
          :is="slot.url ? 'RouterLink' : 'div'"
          v-if="slot"
          :to="slot.url || undefined"
          class="mc-alchemy-slot"
          :class="{ 'is-link': !!slot.url }"
          :style="{ left: SLOT_LEFTS[i] }"
          :title="`第 ${i + 1} 格：${slot.name} ×${slot.count}`"
        >
          <McTexture :src="slot.icon" :alt="slot.name" class="mc-alchemy-slot__img" no-view />
          <span v-if="slot.count > 1" class="mc-alchemy-slot__count">{{ slot.count }}</span>
        </component>
      </template>
    </div>

    <div class="mc-alchemy-recipe__summary">
      <span v-for="(entry, idx) in filledSlots" :key="entry.idx" class="mc-alchemy-recipe__part">
        <span v-if="idx > 0" class="mc-alchemy-recipe__plus">+</span>
        <span class="mc-alchemy-recipe__chip">
          <span class="mc-alchemy-recipe__idx">#{{ entry.idx }}</span>
          <component
            :is="entry.slot.url ? 'RouterLink' : 'span'"
            :to="entry.slot.url || undefined"
            class="mc-alchemy-recipe__item"
            :class="{ 'is-link': !!entry.slot.url }"
          >
            {{ entry.slot.name }}
          </component>
          <span class="mc-alchemy-recipe__qty">×{{ entry.slot.count }}</span>
        </span>
      </span>

      <span class="mc-alchemy-recipe__arrow" aria-hidden="true">→</span>

      <span class="mc-alchemy-recipe__chip mc-alchemy-recipe__chip--result">
        <McTexture :src="resolvedResult.icon" :alt="resolvedResult.name" class="mc-alchemy-recipe__res-icon" no-view />
        <component
          :is="resolvedResult.url ? 'RouterLink' : 'span'"
          :to="resolvedResult.url || undefined"
          class="mc-alchemy-recipe__item"
          :class="{ 'is-link': !!resolvedResult.url }"
        >
          {{ resolvedResult.name }}
        </component>
        <span class="mc-alchemy-recipe__qty">×{{ resolvedResult.count }}</span>
      </span>
    </div>

    <p v-if="note" class="mc-alchemy-recipe__note">{{ note }}</p>
  </div>
</template>

<style scoped lang="scss">
.mc-alchemy-recipe {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-block: 14px 20px;
  padding: 14px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-radius: 12px;
  background: var(--vp-c-bg-alt, #f6f6f7);
  color: var(--vp-c-text, #3c3c43);
  max-width: 640px;

  &__top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
  }

  &__title {
    font-size: 13px;
    font-weight: 600;
    color: var(--vp-c-text, #3c3c43);
  }

  &__tabs {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  &__btn {
    padding: 3px 9px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 6px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font-size: 12px;
    cursor: pointer;
    transition: border-color 0.15s, background-color 0.15s, color 0.15s;

    &:hover {
      border-color: var(--vp-c-accent, tomato);
    }

    &.is-active {
      border-color: var(--vp-c-accent, tomato);
      background: var(--vp-c-accent, tomato);
      color: #fff;
    }
  }

  &__stage {
    position: relative;
    width: 100%;
    max-width: 580px;
    aspect-ratio: 960 / 290;
    user-select: none;
  }

  &__bg {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    pointer-events: none;
  }

  &__summary {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    font-size: 12px;
  }

  &__part {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  &__plus {
    color: var(--vp-c-text-mute, #666);
    font-weight: 700;
  }

  &__arrow {
    color: var(--vp-c-accent, tomato);
    font-weight: 700;
    font-size: 14px;
  }

  &__chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 8px;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 6px;
    background: var(--vp-c-bg-elv, #fff);

    &--result {
      border-color: var(--vp-c-accent, tomato);
    }
  }

  &__idx {
    font-size: 11px;
    color: var(--vp-c-text-mute, #666);
    font-family: var(--vp-font-mono, monospace);
  }

  &__res-icon {
    width: 18px;
    height: 18px;
    display: block;
    object-fit: contain;
    image-rendering: pixelated;
    pointer-events: none;
  }

  &__item {
    color: var(--vp-c-text, #3c3c43);
    font-weight: 600;
    text-decoration: none;

    &.is-link {
      text-decoration: underline;
      text-decoration-color: var(--vp-c-border, #c2c2c4);
      text-underline-offset: 2px;

      &:hover {
        color: var(--vp-c-accent, tomato);
      }
    }
  }

  &__qty {
    color: var(--vp-c-text-mute, #666);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  &__note {
    margin: 0;
    font-size: 12px;
    color: var(--vp-c-text-mute, #666);
    text-align: center;
  }
}

.mc-alchemy-slot {
  position: absolute;
  top: 47.5%;
  width: 8.54%;
  height: 28.28%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  text-decoration: none;
  transition: transform 0.14s ease, filter 0.14s ease, box-shadow 0.14s ease;

  &.is-link {
    cursor: pointer;

    &:hover {
      transform: translateY(-2px) scale(1.08);
      box-shadow: 0 0 0 2px var(--vp-c-accent, tomato);
      background: rgba(255, 190, 120, 0.12);
      z-index: 2;
    }
  }

  &__img {
    width: 78%;
    height: 78%;
    display: block;
    object-fit: contain;
    image-rendering: pixelated;
    filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.72));
    pointer-events: none;
  }

  &__count {
    position: absolute;
    right: 2px;
    bottom: 1px;
    padding: 0 4px;
    border-radius: 3px;
    font-size: 11px;
    font-weight: 700;
    line-height: 1.25;
    font-variant-numeric: tabular-nums;
    color: #fff;
    background: rgba(0, 0, 0, 0.8);
    text-shadow: 0 1px 1px #000;
    pointer-events: none;
  }
}
</style>
