<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { FORGE_RECIPES, type ForgeItemDef, type ForgeSlotRef } from "../data/forgeRecipes.js";

export interface InlineForgeSlot {
  name: string;
  icon: string;
  count?: number;
  url?: string;
}

const props = defineProps<{
  groupId?: string;
  title?: string;
  element?: InlineForgeSlot | null;
  core?: InlineForgeSlot | null;
  material?: InlineForgeSlot | null;
  result?: InlineForgeSlot | null;
  note?: string;
}>();

interface ResolvedSlot {
  name: string;
  icon: string;
  count: number;
  url?: string;
}

const group = computed(() => (props.groupId ? FORGE_RECIPES.groups[props.groupId] ?? null : null));

const activeTab = ref("");
const activeSub = ref("");
const activeThird = ref("");

watch(
  group,
  (g) => {
    activeTab.value = g?.tabs?.[0] ?? "";
    activeSub.value = g?.subs?.[0] ?? "";
    activeThird.value = g?.thirds?.[0] ?? "";
  },
  { immediate: true },
);

const activeVariant = computed(() => {
  const g = group.value;
  if (!g || !g.variants.length) return null;
  return (
    g.variants.find(
      (v) =>
        (!g.tabs.length || v.tab === activeTab.value) &&
        (!g.subs.length || v.sub === activeSub.value) &&
        (!g.thirds?.length || v.trd === activeThird.value),
    ) ?? g.variants[0]
  );
});

function resolveRef(r: ForgeSlotRef | null | undefined): ResolvedSlot | null {
  if (!r) return null;
  const it: ForgeItemDef | undefined = FORGE_RECIPES.items[r[0]];
  if (!it) return null;
  return { name: it.n, icon: it.i, count: r[1], url: it.u };
}

function normalizeInline(s: InlineForgeSlot | null | undefined): ResolvedSlot | null {
  if (!s) return null;
  return { name: s.name, icon: s.icon, count: s.count ?? 1, url: s.url };
}

const slotElement = computed<ResolvedSlot | null>(() =>
  activeVariant.value ? resolveRef(activeVariant.value.el) : normalizeInline(props.element),
);
const slotCore = computed<ResolvedSlot | null>(() =>
  activeVariant.value ? resolveRef(activeVariant.value.co) : normalizeInline(props.core),
);
const slotMaterial = computed<ResolvedSlot | null>(() =>
  activeVariant.value ? resolveRef(activeVariant.value.ma) : normalizeInline(props.material),
);
const slotResult = computed<ResolvedSlot | null>(() =>
  activeVariant.value ? resolveRef(activeVariant.value.re) : normalizeInline(props.result),
);

const displayTitle = computed(() => props.title || group.value?.title || "");
const displayNote = computed(() => props.note || activeVariant.value?.note || "");

const summaryEntries = computed(() => {
  const list: { role: string; slot: ResolvedSlot }[] = [];
  if (slotElement.value) list.push({ role: "元素", slot: slotElement.value });
  if (slotCore.value) list.push({ role: "核心", slot: slotCore.value });
  if (slotMaterial.value) list.push({ role: "部位材料", slot: slotMaterial.value });
  return list;
});
</script>

<template>
  <div v-if="slotResult" class="mc-forge-recipe">
    <div
      v-if="displayTitle || (group && (group.tabs.length || group.subs.length || group.thirds?.length))"
      class="mc-forge-recipe__top"
    >
      <span v-if="displayTitle" class="mc-forge-recipe__title">{{ displayTitle }}</span>

      <div v-if="group && group.tabs.length" class="mc-forge-recipe__selector" role="tablist" aria-label="配方主分类">
        <button
          v-for="t in group.tabs"
          :key="`tab-${t}`"
          type="button"
          role="tab"
          :aria-selected="activeTab === t"
          class="mc-forge-recipe__btn"
          :class="{ 'is-active': activeTab === t }"
          @click="activeTab = t"
        >
          {{ t }}
        </button>
      </div>

      <div v-if="group && group.subs.length" class="mc-forge-recipe__selector" role="tablist" aria-label="配方子分类">
        <button
          v-for="s in group.subs"
          :key="`sub-${s}`"
          type="button"
          role="tab"
          :aria-selected="activeSub === s"
          class="mc-forge-recipe__btn"
          :class="{ 'is-active': activeSub === s }"
          @click="activeSub = s"
        >
          {{ s }}
        </button>
      </div>

      <div v-if="group && group.thirds?.length" class="mc-forge-recipe__selector" role="tablist" aria-label="配方细项">
        <button
          v-for="d in group.thirds"
          :key="`trd-${d}`"
          type="button"
          role="tab"
          :aria-selected="activeThird === d"
          class="mc-forge-recipe__btn"
          :class="{ 'is-active': activeThird === d }"
          @click="activeThird = d"
        >
          {{ d }}
        </button>
      </div>
    </div>

    <div class="mc-forge-recipe__stage">
      <img
        src="/assets/panling/items/derived/forge_ui_hd.png"
        alt="装备锻造台"
        class="mc-forge-recipe__bg"
        no-view
      />

      <!-- Slot 0: 元素 -->
      <component
        :is="slotElement?.url ? 'RouterLink' : 'div'"
        v-if="slotElement"
        :to="slotElement.url || undefined"
        class="mc-forge-slot mc-forge-slot--element"
        :class="{ 'is-link': !!slotElement.url }"
        :title="`元素：${slotElement.name} ×${slotElement.count}`"
      >
        <McTexture :src="slotElement.icon" :alt="slotElement.name" class="mc-forge-slot__img" no-view />
        <span v-if="slotElement.count > 1" class="mc-forge-slot__count">{{ slotElement.count }}</span>
      </component>

      <!-- Slot 3: 核心 -->
      <component
        :is="slotCore?.url ? 'RouterLink' : 'div'"
        v-if="slotCore"
        :to="slotCore.url || undefined"
        class="mc-forge-slot mc-forge-slot--core"
        :class="{ 'is-link': !!slotCore.url }"
        :title="`核心：${slotCore.name} ×${slotCore.count}`"
      >
        <McTexture :src="slotCore.icon" :alt="slotCore.name" class="mc-forge-slot__img" no-view />
        <span v-if="slotCore.count > 1" class="mc-forge-slot__count">{{ slotCore.count }}</span>
      </component>

      <!-- Slot 6: 部位材料 -->
      <component
        :is="slotMaterial?.url ? 'RouterLink' : 'div'"
        v-if="slotMaterial"
        :to="slotMaterial.url || undefined"
        class="mc-forge-slot mc-forge-slot--material"
        :class="{ 'is-link': !!slotMaterial.url }"
        :title="`部位材料：${slotMaterial.name} ×${slotMaterial.count}`"
      >
        <McTexture :src="slotMaterial.icon" :alt="slotMaterial.name" class="mc-forge-slot__img" no-view />
        <span v-if="slotMaterial.count > 1" class="mc-forge-slot__count">{{ slotMaterial.count }}</span>
      </component>

      <!-- Slot 5: 成品 -->
      <component
        :is="slotResult.url ? 'RouterLink' : 'div'"
        :to="slotResult.url || undefined"
        class="mc-forge-slot mc-forge-slot--result"
        :class="{ 'is-link': !!slotResult.url }"
        :title="`成品：${slotResult.name} ×${slotResult.count}`"
      >
        <McTexture :src="slotResult.icon" :alt="slotResult.name" class="mc-forge-slot__img" no-view />
        <span v-if="slotResult.count > 1" class="mc-forge-slot__count">{{ slotResult.count }}</span>
      </component>
    </div>

    <div class="mc-forge-recipe__legend">
      <span v-for="item in summaryEntries" :key="item.role" class="mc-forge-recipe__chip">
        <span class="mc-forge-recipe__role">{{ item.role }}</span>
        <component
          :is="item.slot.url ? 'RouterLink' : 'span'"
          :to="item.slot.url || undefined"
          class="mc-forge-recipe__item"
          :class="{ 'is-link': !!item.slot.url }"
        >
          {{ item.slot.name }}
        </component>
        <span class="mc-forge-recipe__qty">×{{ item.slot.count }}</span>
      </span>

      <span class="mc-forge-recipe__arrow" aria-hidden="true">→</span>

      <span class="mc-forge-recipe__chip mc-forge-recipe__chip--result">
        <span class="mc-forge-recipe__role">成品</span>
        <component
          :is="slotResult.url ? 'RouterLink' : 'span'"
          :to="slotResult.url || undefined"
          class="mc-forge-recipe__item"
          :class="{ 'is-link': !!slotResult.url }"
        >
          {{ slotResult.name }}
        </component>
        <span v-if="slotResult.count > 1" class="mc-forge-recipe__qty">×{{ slotResult.count }}</span>
      </span>
    </div>

    <p v-if="displayNote" class="mc-forge-recipe__note">{{ displayNote }}</p>
  </div>
</template>

<style scoped lang="scss">
.mc-forge-recipe {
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
  max-width: 620px;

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

  &__selector {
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
    max-width: 540px;
    aspect-ratio: 960 / 454;
    user-select: none;
  }

  &__bg {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    pointer-events: none;
  }

  &__legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    font-size: 12px;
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

  &__role {
    color: var(--vp-c-text-mute, #666);
    font-size: 11px;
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

  &__arrow {
    color: var(--vp-c-accent, tomato);
    font-weight: 700;
    font-size: 14px;
  }

  &__note {
    margin: 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--vp-c-text-mute, #666);
    text-align: center;
  }
}

.mc-forge-slot {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  border-radius: 3px;
  background: rgba(34, 36, 42, 0.84);
  box-sizing: border-box;
  text-decoration: none;
  transition: transform 0.14s ease, box-shadow 0.14s ease, background-color 0.14s ease;

  &.is-link {
    cursor: pointer;

    &:hover {
      background: rgba(46, 49, 58, 0.92);
      box-shadow: 0 0 0 2px var(--vp-c-accent, tomato);
      transform: scale(1.04);
      z-index: 2;
    }
  }

  &--element {
    left: 35.21%;
    top: 19.16%;
    width: 9.06%;
    height: 19.38%;
  }

  &--core {
    left: 35.21%;
    top: 39.87%;
    width: 9.06%;
    height: 19.82%;
  }

  &--material {
    left: 35.21%;
    top: 61.23%;
    width: 9.06%;
    height: 19.60%;
  }

  &--result {
    left: 55.52%;
    top: 40.31%;
    width: 9.17%;
    height: 19.38%;
    background: rgba(34, 42, 46, 0.56);
  }

  &__img {
    width: 82%;
    height: 82%;
    display: block;
    object-fit: contain;
    image-rendering: pixelated;
    pointer-events: none;
  }

  &__count {
    position: absolute;
    right: 3px;
    bottom: 2px;
    padding: 0 4px;
    border-radius: 3px;
    font-size: 11px;
    font-weight: 700;
    line-height: 1.25;
    font-variant-numeric: tabular-nums;
    color: #fff;
    background: rgba(0, 0, 0, 0.78);
    text-shadow: 0 1px 1px #000;
    pointer-events: none;
  }
}

@media (max-width: 480px) {
  .mc-forge-slot {
    padding: 3px;

    &__count {
      right: 1px;
      bottom: 1px;
      padding: 0 3px;
      font-size: 9.5px;
    }
  }
}
</style>
