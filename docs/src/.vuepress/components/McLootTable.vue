<script setup lang="ts">
import { useItemName } from "./useItemName.js";
import { computed, ref } from "vue";
import { LOOT_TABLES, type LootItemDef } from "../data/lootTables.js";

const props = defineProps<{
  sourceId: string;
}>();
const itemName = useItemName();

interface FishingRodOption {
  id: string;
  name: string;
  url: string;
  lure: number;
  luck: number;
  enchantText: string;
  waitText: string;
}

const FISHING_RODS: FishingRodOption[] = [
  {
    id: "fishing_rod1",
    name: "一般钓竿",
    url: "/equipments/fishingrod/fishing_rod1.html",
    lure: 0,
    luck: 0,
    enchantText: "无附魔",
    waitText: "5~30 秒",
  },
  {
    id: "fishing_rod2",
    name: "快速咬饵钓竿",
    url: "/equipments/fishingrod/fishing_rod2.html",
    lure: 2,
    luck: 0,
    enchantText: "饵钓 II",
    waitText: "5~20 秒",
  },
  {
    id: "fishing_rod0",
    name: "顾小汉的旧钓竿",
    url: "/equipments/fishingrod/fishing_rod0.html",
    lure: 1,
    luck: 1,
    enchantText: "饵钓 I · 海之眷顾 I",
    waitText: "5~25 秒",
  },
  {
    id: "fishing_rod4",
    name: "高级钓竿",
    url: "/equipments/fishingrod/fishing_rod4.html",
    lure: 2,
    luck: 1,
    enchantText: "饵钓 II · 海之眷顾 I",
    waitText: "5~20 秒",
  },
  {
    id: "fishing_rod3",
    name: "好运钓竿",
    url: "/equipments/fishingrod/fishing_rod3.html",
    lure: 0,
    luck: 2,
    enchantText: "海之眷顾 II",
    waitText: "5~30 秒",
  },
  {
    id: "fishing_rod5",
    name: "愿者上钩",
    url: "/equipments/fishingrod/fishing_rod5.html",
    lure: 3,
    luck: 3,
    enchantText: "饵钓 III · 海之眷顾 III",
    waitText: "5~15 秒",
  },
];

const FISH_POOL_NAMES = new Set(["生鱼", "生鲑鱼", "神秘的药酒", "奇特的鱼"]);

const isFishing = computed(() => props.sourceId === "minecraft:gameplay/fishing");
const selectedRodId = ref<string>("fishing_rod1");
const openWater = ref<boolean>(true);

const activeRod = computed<FishingRodOption>(
  () => FISHING_RODS.find((r) => r.id === selectedRodId.value) ?? FISHING_RODS[0],
);

interface DropRow {
  key: string;
  item: LootItemDef;
  iconStack?: string[];
  iconLayout?: "grid4" | "dual";
  prob: number;
  probText: string;
  tier: "guaranteed" | "high" | "mid" | "rare";
  countText: string;
  conds: string[];
  subPool?: {
    key: string;
    toggleLabel: string;
    summary?: string;
    children: DropRow[];
  };
}

const ELEMENT_NAMES = new Set(["金元素", "木元素", "水元素", "火元素", "土元素"]);
const ENCHANT_STONE_GROUP_NAMES = new Set(["附灵石·武器", "附灵石·防具"]);

const expandedSubPools = ref<Record<string, boolean>>({});

function toggleSubPool(key: string): void {
  expandedSubPools.value = {
    ...expandedSubPools.value,
    [key]: !expandedSubPools.value[key],
  };
}

function formatProb(p: number): string {
  if (p <= 0) return "0%";
  const pct = p * 100;
  if (pct >= 99.995) return "100%";
  if (pct >= 1) return `${Number(pct.toFixed(2))}%`;
  return `${Number(pct.toFixed(3))}%`;
}

function probTier(p: number): DropRow["tier"] {
  if (p >= 0.9999) return "guaranteed";
  if (p >= 0.2) return "high";
  if (p >= 0.05) return "mid";
  return "rare";
}

const source = computed(() => LOOT_TABLES.sources.find((s) => s.id === props.sourceId) ?? null);
const selectedFigure = ref(0);

function buildSubPoolChildren(subSourceId: string, parentProb: number): DropRow[] {
  const subSrc = LOOT_TABLES.sources.find((s) => s.id === subSourceId);
  if (!subSrc) return [];
  const items = LOOT_TABLES.items;
  return subSrc.drops.map(([idx, subProb, lo, hi, conds], ci) => {
    const finalProb = parentProb * subProb;
    return {
      key: `${subSourceId}:${idx}:${ci}`,
      item: items[idx],
      prob: finalProb,
      probText: formatProb(finalProb),
      tier: probTier(finalProb),
      countText: lo === hi ? (lo > 1 ? `×${lo}` : "") : `×${lo}~${hi}`,
      conds: [...conds, `池内 ${formatProb(subProb)}`],
    };
  });
}

const rows = computed<DropRow[]>(() => {
  if (!source.value) return [];
  const items = LOOT_TABLES.items;

  if (!isFishing.value) {
    const baseDrops = source.value.drops;

    // 铜宝箱：将 5 种元素折叠为可展开的「五行元素」子池行
    if (props.sourceId === "pld:chests/copperchests/instance1") {
      const normalRows: DropRow[] = [];
      let elemProbSum = 0;
      let elemLo = Number.POSITIVE_INFINITY;
      let elemHi = 0;

      baseDrops.forEach(([idx, prob, lo, hi, conds], i) => {
        const item = items[idx];
        if (ELEMENT_NAMES.has(item.n)) {
          elemProbSum += prob;
          elemLo = Math.min(elemLo, lo);
          elemHi = Math.max(elemHi, hi);
          return;
        }
        normalRows.push({
          key: `${item.n}-${i}`,
          item,
          prob,
          probText: formatProb(prob),
          tier: probTier(prob),
          countText: lo === hi ? (lo > 1 ? `×${lo}` : "") : `×${lo}~${hi}`,
          conds,
        });
      });

      if (elemProbSum > 0) {
        const children = buildSubPoolChildren("pld:chests/copperchests/element", elemProbSum);
        normalRows.push({
          key: "subpool:elements",
          item: {
            n: "五行元素",
            i: "/assets/panling/minecraft/textures/item/emerald.png",
          },
          iconStack: [
            "/assets/panling/minecraft/textures/item/emerald.png",
            "/assets/panling/minecraft/textures/item/bone.png",
            "/assets/panling/minecraft/textures/item/string.png",
            "/assets/panling/minecraft/textures/item/blaze_rod.png",
          ],
          iconLayout: "grid4",
          prob: elemProbSum,
          probText: formatProb(elemProbSum),
          tier: probTier(elemProbSum),
          countText: elemLo === elemHi ? (elemLo > 1 ? `×${elemLo}` : "") : `×${elemLo}~${elemHi}`,
          conds: ["5 种元素随机"],
          subPool: {
            key: `${props.sourceId}:elements`,
            toggleLabel: `查看 ${children.length} 种元素`,
            summary: `单次开启有 ${formatProb(elemProbSum)} 进入元素池，池内 5 种元素等概率随机（各占池内 20%）`,
            children,
          },
        });
      }

      normalRows.sort((a, b) => b.prob - a.prob || a.item.n.localeCompare(b.item.n, "zh-CN"));
      return normalRows;
    }

    // 金宝箱：将武器/防具叁级附灵石合并为可展开的「附灵石 [叁]」子池行
    if (props.sourceId.startsWith("pld:chests/goldchests/instance")) {
      const normalRows: DropRow[] = [];
      let enchantProbSum = 0;
      let weaponProb = 0;
      let armorProb = 0;

      baseDrops.forEach(([idx, prob, lo, hi, conds], i) => {
        const item = items[idx];
        if (ENCHANT_STONE_GROUP_NAMES.has(item.n)) {
          enchantProbSum += prob;
          if (item.n === "附灵石·武器") weaponProb += prob;
          if (item.n === "附灵石·防具") armorProb += prob;
          return;
        }
        normalRows.push({
          key: `${item.n}-${i}`,
          item,
          prob,
          probText: formatProb(prob),
          tier: probTier(prob),
          countText: lo === hi ? (lo > 1 ? `×${lo}` : "") : `×${lo}~${hi}`,
          conds,
        });
      });

      if (enchantProbSum > 0) {
        const children = buildSubPoolChildren("pld:chests/goldchests/enchant_stone", enchantProbSum);
        normalRows.push({
          key: "subpool:enchant_stone",
          item: {
            n: "附灵石 [叁]",
            i: "/assets/panling/panling/textures/item/enchant_stone_weapon.png",
          },
          iconStack: [
            "/assets/panling/panling/textures/item/enchant_stone_weapon.png",
            "/assets/panling/panling/textures/item/enchant_stone_armor.png",
          ],
          iconLayout: "dual",
          prob: enchantProbSum,
          probText: formatProb(enchantProbSum),
          tier: probTier(enchantProbSum),
          countText: "",
          conds: ["8 种词条随机"],
          subPool: {
            key: `${props.sourceId}:enchant_stone`,
            toggleLabel: `查看 ${children.length} 种附灵石`,
            summary: `单次开启有 ${formatProb(enchantProbSum)} 进入附灵石池（武器类 5 种合计 ${formatProb(weaponProb)} · 防具类 3 种合计 ${formatProb(armorProb)}）`,
            children,
          },
        });
      }

      normalRows.sort((a, b) => b.prob - a.prob || a.item.n.localeCompare(b.item.n, "zh-CN"));
      return normalRows;
    }

    return baseDrops.map(([idx, prob, lo, hi, conds], i) => ({
      key: `${items[idx].n}-${i}`,
      item: items[idx],
      prob,
      probText: formatProb(prob),
      tier: probTier(prob),
      countText: lo === hi ? (lo > 1 ? `×${lo}` : "") : `×${lo}~${hi}`,
      conds,
    }));
  }

  const luck = activeRod.value.luck;
  const wf = Math.max(0, 85 - luck);
  const wj = Math.max(0, 10 - 2 * luck);
  const wt = openWater.value ? Math.max(0, 5 + 2 * luck) : 0;
  const tot = wf + wj + wt || 1;

  const list = source.value.drops.map(([idx, baseProb, lo, hi, conds], i) => {
    const item = items[idx];
    let prob = baseProb;
    if (conds.includes("需开阔水域")) {
      prob = openWater.value ? (baseProb / 0.05) * (wt / tot) : 0;
    } else if (FISH_POOL_NAMES.has(item.n)) {
      prob = (baseProb / 0.85) * (wf / tot);
    } else {
      prob = (baseProb / 0.1) * (wj / tot);
    }
    return {
      key: `${item.n}-${i}`,
      item,
      prob,
      probText: formatProb(prob),
      tier: probTier(prob),
      countText: lo === hi ? (lo > 1 ? `×${lo}` : "") : `×${lo}~${hi}`,
      conds,
    };
  });

  list.sort((a, b) => b.prob - a.prob || a.item.n.localeCompare(b.item.n, "zh-CN"));
  return list;
});

const figure = computed(() => {
  if (props.sourceId !== "pld:gashapon1") return;
  const row = rows.value[selectedFigure.value];
  const preview = row?.item.preview;
  if (preview) return { ...preview, poster: row.item.i };
});
</script>

<template>
  <div v-if="figure" class="mc-figurines">
    <McModelViewer
      :key="figure.model"
      :model="figure.model"
      :poster="figure.poster"
      :label="figure.label"
      :auto-rotate="false"
      :tilt-z="0"
      :initial-yaw="-2.7"
      :initial-pitch="0.15"
    />
    <div class="mc-figurines__choices" role="group" aria-label="选择玩偶预览">
      <button
        v-for="(r, index) in rows"
        :key="r.key"
        type="button"
        :aria-pressed="index === selectedFigure"
        :title="itemName(r.item.n)"
        @click="selectedFigure = index"
      >
        <McTexture :src="r.item.i" alt="" no-view />
        <span>{{ r.item.preview?.label }}{{ r.countText }}</span>
        <small>{{ r.probText }}</small>
      </button>
    </div>
  </div>
  <div v-else-if="source && rows.length" class="mc-loot-table">
    <div v-if="isFishing" class="mc-loot-fishing-bar">
      <div class="mc-loot-fishing-bar__rods" role="tablist" aria-label="选择钓竿">
        <button
          v-for="rod in FISHING_RODS"
          :key="rod.id"
          type="button"
          role="tab"
          class="mc-loot-fishing-bar__btn"
          :class="{ 'is-active': selectedRodId === rod.id }"
          :aria-selected="selectedRodId === rod.id"
          @click="selectedRodId = rod.id"
        >
          <McTexture
            src="/assets/panling/minecraft/textures/item/fishing_rod.png"
            alt=""
            class="mc-loot-fishing-bar__icon"
            no-view
          />
          <span>{{ rod.name }}</span>
        </button>
      </div>

      <div class="mc-loot-fishing-bar__meta">
        <RouterLink :to="activeRod.url" class="mc-loot-fishing-bar__link">
          {{ activeRod.name }} ↗
        </RouterLink>
        <span class="mc-loot-fishing-bar__tag">{{ activeRod.enchantText }}</span>
        <span class="mc-loot-fishing-bar__tag">咬钩 {{ activeRod.waitText }}</span>
        <label class="mc-loot-fishing-bar__chk">
          <input v-model="openWater" type="checkbox" />
          <span>开阔水域</span>
        </label>
      </div>
    </div>

    <div
      v-for="r in rows"
      :key="r.key"
      class="mc-loot-entry"
      :class="{ 'is-expanded': !!(r.subPool && expandedSubPools[r.subPool.key]) }"
    >
      <div
        class="mc-loot-row"
        :class="{
          'is-zero': r.prob <= 0,
          'is-expandable': !!r.subPool,
          'is-expanded': !!(r.subPool && expandedSubPools[r.subPool.key]),
        }"
        @click="r.subPool && toggleSubPool(r.subPool.key)"
      >
        <div class="mc-loot-row__left">
          <component
            :is="r.item.u ? 'RouterLink' : 'span'"
            :to="r.item.u || undefined"
            class="mc-loot-slot"
            :class="{ 'is-link': !!r.item.u }"
            :title="itemName(r.item.n)"
            @click="(e: MouseEvent) => { if (r.item.u) e.stopPropagation(); }"
          >
            <span class="mc-loot-slot__box" :class="r.iconLayout ? `is-${r.iconLayout}` : undefined">
              <template v-if="r.iconStack && r.iconStack.length">
                <McTexture
                  v-for="(src, si) in r.iconStack"
                  :key="si"
                  :src="src"
                  alt=""
                  class="mc-loot-slot__subimg"
                  no-view
                />
              </template>
              <McTexture v-else :src="r.item.i" :alt="itemName(r.item.n)" class="mc-loot-slot__img" no-view />
              <span v-if="r.countText" class="mc-loot-slot__count">{{ r.countText.replace('×', '') }}</span>
            </span>
            <span class="mc-loot-slot__name">{{ itemName(r.item.n) }}</span>
          </component>

          <span v-if="r.countText" class="mc-loot-row__cnt">{{ r.countText }}</span>

          <span v-for="(c, ci) in r.conds" :key="ci" class="mc-loot-row__cond">{{ c }}</span>

          <button
            v-if="r.subPool"
            type="button"
            class="mc-loot-row__toggle"
            :aria-expanded="!!expandedSubPools[r.subPool.key]"
            @click.stop="toggleSubPool(r.subPool.key)"
          >
            <span>{{ expandedSubPools[r.subPool.key] ? "收起详情" : r.subPool.toggleLabel }}</span>
            <span class="mc-loot-row__chev" aria-hidden="true">▾</span>
          </button>
        </div>

        <div class="mc-loot-row__prob" :class="`is-${r.tier}`">
          <span class="mc-loot-row__bar">
            <span
              class="mc-loot-row__fill"
              :style="{ width: r.prob <= 0 ? '0%' : `${Math.max(4, Math.min(100, r.prob * 100))}%` }"
            />
          </span>
          <span class="mc-loot-row__pct">{{ r.probText }}</span>
        </div>
      </div>

      <div
        v-if="r.subPool && expandedSubPools[r.subPool.key]"
        class="mc-loot-subpool"
      >
        <div v-if="r.subPool.summary" class="mc-loot-subpool__summary">
          {{ r.subPool.summary }}
        </div>
        <div
          v-for="child in r.subPool.children"
          :key="child.key"
          class="mc-loot-row mc-loot-row--child"
        >
          <div class="mc-loot-row__left">
            <component
              :is="child.item.u ? 'RouterLink' : 'span'"
              :to="child.item.u || undefined"
              class="mc-loot-slot"
              :class="{ 'is-link': !!child.item.u }"
              :title="itemName(child.item.n)"
            >
              <span class="mc-loot-slot__box mc-loot-slot__box--sm">
                <McTexture :src="child.item.i" :alt="itemName(child.item.n)" class="mc-loot-slot__img" no-view />
                <span v-if="child.countText" class="mc-loot-slot__count">{{ child.countText.replace('×', '') }}</span>
              </span>
              <span class="mc-loot-slot__name">{{ itemName(child.item.n) }}</span>
            </component>

            <span v-if="child.countText" class="mc-loot-row__cnt">{{ child.countText }}</span>

            <span v-for="(c, ci) in child.conds" :key="ci" class="mc-loot-row__cond">{{ c }}</span>
          </div>

          <div class="mc-loot-row__prob" :class="`is-${child.tier}`">
            <span class="mc-loot-row__bar">
              <span
                class="mc-loot-row__fill"
                :style="{ width: child.prob <= 0 ? '0%' : `${Math.max(4, Math.min(100, child.prob * 100))}%` }"
              />
            </span>
            <span class="mc-loot-row__pct">{{ child.probText }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.mc-figurines {
  container-type: inline-size;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-block: 12px 20px;

  &__choices {
    flex: 1 1 320px;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(94px, 100%), 1fr));
    gap: 6px;

    button {
      display: grid;
      justify-items: center;
      align-content: center;
      gap: 3px;
      padding: 6px 2px;
      border: 1px solid var(--vp-c-divider, #ddd);
      border-radius: 8px;
      background: var(--vp-c-bg-alt, #f6f6f7);
      color: inherit;
      font-size: 12px;
      cursor: pointer;

      &:hover, &[aria-pressed="true"] {
        border-color: var(--vp-c-accent, tomato);
      }

      &[aria-pressed="true"] {
        box-shadow: inset 0 0 0 1px var(--vp-c-accent, tomato);
        background: var(--vp-c-accent-soft, #ff63471a);
      }
    }

    img {
      width: 56px;
      height: 56px;
    }

    small {
      color: var(--vp-c-text-mute, #666);
      font-size: 11px;
    }
  }

  // Keep the preview and the last row of choices close on narrow pages.
  @container (max-width: 617px) {
    :deep(.mc-model-viewer) {
      margin-block: 0;
    }

    :deep(.mc-model-viewer__stage) {
      max-width: min(100%, 28svh);
    }

    &__choices {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 4px;

      button {
        gap: 2px;
        padding: 4px 1px;
        font-size: 11px;
        line-height: 1.2;
        text-wrap: balance;
        overflow-wrap: anywhere;
      }

      img {
        width: 40px;
        height: 40px;
      }
    }
  }
}

.mc-loot-table {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-block: 8px 18px;
}

.mc-loot-fishing-bar {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  margin-bottom: 2px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-radius: 10px;
  background: var(--vp-c-bg-alt, #f6f6f7);

  &__rods {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  &__btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 7px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font-size: 12.5px;
    font-weight: 500;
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

  &__icon {
    width: 16px;
    height: 16px;
    display: block;
    image-rendering: pixelated;
    pointer-events: none;
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--vp-c-text-mute, #666);
  }

  &__link {
    font-weight: 600;
    color: var(--vp-c-accent, tomato);
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  &__tag {
    padding: 1px 7px;
    border-radius: 4px;
    background: var(--vp-c-bg-elv, #fff);
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    color: var(--vp-c-text, #3c3c43);
  }

  &__chk {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
    color: var(--vp-c-text, #3c3c43);
    cursor: pointer;
    user-select: none;

    input {
      margin: 0;
      accent-color: var(--vp-c-accent, tomato);
      cursor: pointer;
    }
  }
}

.mc-loot-entry {
  display: flex;
  flex-direction: column;
}

.mc-loot-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  padding: 6px 10px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-radius: 8px;
  background: var(--vp-c-bg-elv, #fff);
  color: var(--vp-c-text, #3c3c43);
  font-size: 13px;
  transition: opacity 0.15s ease, border-color 0.15s ease, background-color 0.15s ease;

  &.is-zero {
    opacity: 0.45;
  }

  &.is-expandable {
    cursor: pointer;
    user-select: none;

    &:hover {
      border-color: var(--vp-c-accent, tomato);
    }

    &:focus-visible {
      outline: 2px solid var(--vp-c-accent, tomato);
      outline-offset: 1px;
    }
  }

  &.is-expanded {
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
    border-color: var(--vp-c-accent, tomato);
  }

  &--child {
    padding: 5px 10px;
    border-radius: 6px;
    background: var(--vp-c-bg-elv, #fff);
    font-size: 12.5px;
  }

  &__toggle {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 999px;
    background: var(--vp-c-bg-alt, #f6f6f7);
    color: var(--vp-c-accent, tomato);
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.3;
    cursor: pointer;
    transition: border-color 0.15s ease, background-color 0.15s ease;

    &:hover {
      border-color: var(--vp-c-accent, tomato);
      background: var(--vp-c-control-hover, rgba(142, 150, 170, 0.18));
    }
  }

  &__chev {
    display: inline-block;
    font-size: 11px;
    transition: transform 0.18s ease;
  }

  &.is-expanded &__chev {
    transform: rotate(180deg);
  }

  &__left {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    min-width: 0;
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
    width: 64px;
    height: 6px;
    border-radius: 999px;
    background: var(--vp-c-control, rgba(142, 150, 170, 0.2));
    overflow: hidden;
  }

  &__fill {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: var(--vp-c-accent, tomato);
    transition: width 0.2s ease;
  }

  &__pct {
    min-width: 52px;
    text-align: right;
    font-weight: 600;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }

  &__prob.is-guaranteed {
    .mc-loot-row__fill { background: #2ea043; }
    .mc-loot-row__pct { color: #2ea043; }
  }

  &__prob.is-high {
    .mc-loot-row__fill { background: #3b82f6; }
    .mc-loot-row__pct { color: #3b82f6; }
  }

  &__prob.is-mid {
    .mc-loot-row__fill { background: #d97706; }
    .mc-loot-row__pct { color: #d97706; }
  }

  &__prob.is-rare {
    .mc-loot-row__fill { background: #a855f7; }
    .mc-loot-row__pct { color: #a855f7; }
  }
}

:root[data-theme="dark"] {
  .mc-loot-row__prob.is-guaranteed .mc-loot-row__pct { color: #56d364; }
  .mc-loot-row__prob.is-high .mc-loot-row__pct { color: #60a5fa; }
  .mc-loot-row__prob.is-mid .mc-loot-row__pct { color: #fbbf24; }
  .mc-loot-row__prob.is-rare .mc-loot-row__pct { color: #c084fc; }
}

.mc-loot-subpool {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 8px 10px 10px 14px;
  border: 1px solid var(--vp-c-accent, tomato);
  border-top: none;
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  background: var(--vp-c-bg-alt, #f6f6f7);

  &__summary {
    font-size: 12px;
    line-height: 1.45;
    color: var(--vp-c-text-mute, #666);
    padding-bottom: 2px;
  }
}

.mc-loot-slot {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--vp-c-text, #3c3c43);
  text-decoration: none;
  border-radius: 6px;
  padding: 2px 6px 2px 2px;
  transition: background-color 0.15s, color 0.15s;

  &.is-link {
    &:hover {
      background: var(--vp-c-control-hover, rgba(142, 150, 170, 0.2));
      color: var(--vp-c-accent, tomato);
    }

    .mc-loot-slot__name {
      text-decoration: underline;
      text-decoration-color: var(--vp-c-border, #c2c2c4);
      text-underline-offset: 2px;
    }
  }

  &__box {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 5px;
    background: var(--vp-c-bg-alt, #f6f6f7);
    overflow: hidden;

    &--sm {
      width: 28px;
      height: 28px;

      .mc-loot-slot__img {
        width: 22px;
        height: 22px;
      }
    }

    &.is-grid4 {
      display: grid;
      grid-template-columns: repeat(2, 13px);
      grid-template-rows: repeat(2, 13px);
      place-items: center;
      place-content: center;
      gap: 1px;

      .mc-loot-slot__subimg {
        width: 13px;
        height: 13px;
        display: block;
        object-fit: contain;
        image-rendering: pixelated;
        pointer-events: none;
        user-select: none;
      }
    }

    &.is-dual {
      .mc-loot-slot__subimg {
        position: absolute;
        width: 20px;
        height: 20px;
        display: block;
        object-fit: contain;
        image-rendering: pixelated;
        pointer-events: none;
        user-select: none;

        &:first-child {
          top: 2px;
          left: 2px;
        }

        &:last-child {
          right: 2px;
          bottom: 2px;
        }
      }
    }
  }

  &__img {
    width: 26px;
    height: 26px;
    display: block;
    object-fit: contain;
    image-rendering: pixelated;
    pointer-events: none;
    user-select: none;
  }

  &__count {
    position: absolute;
    right: 1px;
    bottom: 0;
    padding: 0 3px;
    border-radius: 3px;
    font-size: 10px;
    font-weight: 700;
    line-height: 1.2;
    color: #fff;
    background: rgba(0, 0, 0, 0.72);
    pointer-events: none;
  }

  &__name {
    font-weight: 500;
    line-height: 1.3;
  }
}
</style>
