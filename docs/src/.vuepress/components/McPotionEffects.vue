<script setup lang="ts">
import { computed, ref } from "vue";
import { useAdvancedTips } from "../preferences.js";
import {
  EFFECT_META,
  POTION_CATEGORY_LABELS,
  POTION_ORDER,
  POTIONS,
  type EffectPolarity,
  type PotionCategory,
  type PotionDef,
  type PotionEffectEntry,
  type PotionUsage,
} from "../data/potions.js";

const advanced = useAdvancedTips();
const props = withDefaults(
  defineProps<{
    /** 丹药 ID（对应 potions.ts 中的键名，如 yd1、td2、fd11） */
    potionId?: string;
    /** single: 单丹药详情卡片；overview: 图鉴总览速查表 */
    mode?: "single" | "overview";
    /** 自定义标题（仅 single 模式） */
    title?: string;
    /** 自定义效果列表（未传 potionId 时可内联使用） */
    effects?: PotionEffectEntry[];
    /** 自定义使用方式（内联模式） */
    usage?: PotionUsage;
    /** 自定义职业限制（内联模式） */
    jobLimit?: string;
    /** 自定义液体颜色（内联模式） */
    color?: string;
    /** 自定义补充说明 */
    note?: string;
  }>(),
  {
    potionId: "",
    mode: "single",
    title: "",
    effects: undefined,
    usage: undefined,
    jobLimit: undefined,
    color: undefined,
    note: "",
  },
);

interface ResolvedEffect {
  key: string;
  id: string;
  name: string;
  level: number;
  levelLabel: string;
  fullName: string;
  icon: string;
  polarity: EffectPolarity;
  isInstant: boolean;
  clockText: string;
  humanDuration: string;
  durationTicks: number;
  description: string;
}

const ROMAN_NUMERALS: [number, string][] = [
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

function toRoman(num: number): string {
  if (num <= 0) return "";
  let n = Math.floor(num);
  let out = "";
  for (const [val, sym] of ROMAN_NUMERALS) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

function formatClock(ticks: number): string {
  const totalSec = Math.max(0, Math.round(ticks / 20));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatHumanDuration(ticks: number): string {
  const totalSec = Math.max(0, Math.round(ticks / 20));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins > 0 && secs > 0) return `${mins} 分 ${secs} 秒`;
  if (mins > 0) return `${mins} 分钟`;
  return `${secs} 秒`;
}

function resolveEffects(entries: PotionEffectEntry[]): ResolvedEffect[] {
  return entries.map((entry, idx) => {
    const meta = EFFECT_META[entry.id];
    const level = Math.max(1, entry.amplifier + 1);
    const ticks = entry.duration ?? 1;
    if (!meta) {
      const levelLabel = toRoman(level);
      const isInstant = ticks <= 1;
      return {
        key: `${entry.id}-${entry.amplifier}-${idx}`,
        id: entry.id,
        name: advanced.value ? entry.id : "未知状态效果",
        level,
        levelLabel,
        fullName: advanced.value ? `${entry.id} ${levelLabel}`.trim() : "未知状态效果",
        icon: "/assets/panling/minecraft/textures/mob_effect/luck.png",
        polarity: "neutral",
        isInstant,
        clockText: isInstant ? "瞬时" : formatClock(ticks),
        humanDuration: isInstant ? "立即生效" : formatHumanDuration(ticks),
        durationTicks: ticks,
        description: entry.detail ?? "未知状态效果",
      };
    }
    const levelLabel = meta.levelAgnostic && level === 1 ? "" : toRoman(level);
    const fullName = levelLabel ? `${meta.name} ${levelLabel}` : meta.name;
    const isInstant = Boolean(meta.instant) || ticks <= 1;

    return {
      key: `${entry.id}-${entry.amplifier}-${idx}`,
      id: entry.id,
      name: meta.name,
      level,
      levelLabel,
      fullName,
      icon: meta.icon,
      polarity: meta.polarity,
      isInstant,
      clockText: isInstant ? "瞬时" : formatClock(ticks),
      humanDuration: isInstant ? "立即生效" : formatHumanDuration(ticks),
      durationTicks: ticks,
      description: (advanced.value && entry.advancedDetail) || entry.detail || meta.describe(level, ticks),
    };
  });
}

// ==================== Single Mode ====================
const potion = computed<PotionDef | null>(() =>
  props.potionId ? (POTIONS[props.potionId] ?? null) : null,
);

const singleEffects = computed<ResolvedEffect[]>(() => {
  const list = props.effects ?? potion.value?.effects ?? [];
  return resolveEffects(list);
});

const singleUsage = computed<PotionUsage>(() => props.usage ?? potion.value?.usage ?? "drink");
const singleJobLimit = computed<string | undefined>(() => props.jobLimit ?? potion.value?.jobLimit);
const singleColor = computed<string>(() => props.color ?? potion.value?.color ?? "#f82423");
const singleTier = computed<string>(() => potion.value?.tier ?? "");
const singleHiddenTooltip = computed<boolean>(() => Boolean(potion.value?.hiddenTooltip));
const displayTitle = computed<string>(() => props.title || "丹药效果");

const singleNotes = computed<string[]>(() => {
  const notes: string[] = [];
  const custom = props.note || potion.value?.note;
  if (custom) notes.push(custom);
  if (singleUsage.value === "splash") {
    notes.push(
      "喷溅型药剂投掷后对落点范围内目标生效，距离溅射中心越远效果与持续时间会相应衰减；非炼丹师在非 PVP 区域持有会被自动清除。",
    );
  }
  if (singleHiddenTooltip.value && advanced.value) {
    notes.push("该丹药游戏内启用了 HideFlags 隐藏原版药水词条，以上数值取自数据包实际生效配置。");
  }
  return notes;
});

// ==================== Overview Mode ====================
type FilterTab = "all" | PotionCategory;

const activeCategory = ref<FilterTab>("all");
const searchQuery = ref("");

interface OverviewRow {
  potion: PotionDef;
  effects: ResolvedEffect[];
  searchBlob: string;
}

const allOverviewRows = computed<OverviewRow[]>(() =>
  POTION_ORDER.map((id) => POTIONS[id])
    .filter((p): p is PotionDef => Boolean(p))
    .map((p) => {
      const resolved = resolveEffects(p.effects);
      const blob = [
        p.name,
        p.id,
        p.tier,
        p.usage === "splash" ? "喷溅 投掷" : "饮用",
        p.jobLimit ?? "全职业",
        p.note ?? "",
        ...resolved.flatMap((e) => [e.fullName, e.name, e.description, e.clockText, e.humanDuration]),
      ]
        .join(" ")
        .toLowerCase();
      return { potion: p, effects: resolved, searchBlob: blob };
    }),
);

const categoryTabs = computed<{ key: FilterTab; label: string; count: number }[]>(() => {
  const counts: Record<PotionCategory, number> = { normal: 0, yao: 0, fa: 0, shu: 0 };
  for (const row of allOverviewRows.value) {
    counts[row.potion.category] += 1;
  }
  return [
    { key: "all", label: "全部", count: allOverviewRows.value.length },
    { key: "normal", label: POTION_CATEGORY_LABELS.normal, count: counts.normal },
    { key: "yao", label: POTION_CATEGORY_LABELS.yao, count: counts.yao },
    { key: "fa", label: POTION_CATEGORY_LABELS.fa, count: counts.fa },
    { key: "shu", label: POTION_CATEGORY_LABELS.shu, count: counts.shu },
  ];
});

const filteredRows = computed<OverviewRow[]>(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return allOverviewRows.value.filter((row) => {
    if (activeCategory.value !== "all" && row.potion.category !== activeCategory.value) {
      return false;
    }
    if (q && !row.searchBlob.includes(q)) {
      return false;
    }
    return true;
  });
});
</script>

<template>
  <!-- ==================== Overview Mode ==================== -->
  <div v-if="mode === 'overview'" class="mc-potion-overview">
    <div class="mc-potion-overview__controls">
      <div class="mc-potion-overview__tabs" role="tablist" aria-label="丹药分类筛选">
        <button
          v-for="tab in categoryTabs"
          :key="tab.key"
          type="button"
          role="tab"
          :aria-selected="activeCategory === tab.key"
          class="mc-potion-overview__tab"
          :class="{ 'is-active': activeCategory === tab.key }"
          @click="activeCategory = tab.key"
        >
          <span>{{ tab.label }}</span>
          <span class="mc-potion-overview__count">{{ tab.count }}</span>
        </button>
      </div>

      <div class="mc-potion-overview__search">
        <input
          v-model="searchQuery"
          type="search"
          class="mc-potion-overview__input"
          placeholder="搜索丹药名或效果（如：力量、治疗、抗性、解毒）"
          aria-label="搜索丹药或效果"
        />
      </div>
    </div>

    <div v-if="filteredRows.length" class="mc-potion-overview__list">
      <div
        v-for="row in filteredRows"
        :key="row.potion.id"
        class="mc-potion-overview__item"
      >
        <div class="mc-potion-overview__head">
          <RouterLink :to="row.potion.url" class="mc-potion-overview__link">
            <img
              :src="row.potion.icon"
              :alt="row.potion.name"
              class="mc-potion-overview__icon"
              no-view
            />
            <span class="mc-potion-overview__name">{{ row.potion.name }}</span>
          </RouterLink>

          <div class="mc-potion-badges">
            <span
              class="mc-potion-badge"
              :class="row.potion.usage === 'splash' ? 'mc-potion-badge--splash' : 'mc-potion-badge--drink'"
            >
              {{ row.potion.usage === "splash" ? "喷溅" : "饮用" }}
            </span>
            <span v-if="row.potion.jobLimit" class="mc-potion-badge mc-potion-badge--limit">
              限{{ row.potion.jobLimit }}
            </span>
          </div>
        </div>

        <div class="mc-potion-overview__chips">
          <div
            v-for="eff in row.effects"
            :key="eff.key"
            class="mc-potion-chip"
            :class="`mc-potion-chip--${eff.polarity}`"
            :title="`${eff.fullName}（${eff.humanDuration}）：${eff.description}`"
          >
            <img :src="eff.icon" :alt="eff.name" class="mc-potion-chip__icon" no-view />
            <span class="mc-potion-chip__name">{{ eff.fullName }}</span>
            <span class="mc-potion-chip__dur">{{ eff.clockText }}</span>
            <span class="mc-potion-chip__desc">{{ eff.description }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="mc-potion-overview__empty">
      {{ searchQuery.trim() ? `未找到匹配「${searchQuery.trim()}」的丹药或效果。` : "当前分类暂无丹药数据。" }}
    </div>
  </div>

  <!-- ==================== Single Mode ==================== -->
  <div v-else-if="singleEffects.length" class="mc-potion-effects">
    <div class="mc-potion-effects__header">
      <div class="mc-potion-effects__title-wrap">
        <span
          class="mc-potion-effects__swatch"
          :style="{ backgroundColor: singleColor }"
          aria-hidden="true"
        />
        <span class="mc-potion-effects__title">{{ displayTitle }}</span>
        <span v-if="singleTier" class="mc-potion-effects__tier">{{ singleTier }}</span>
      </div>

      <div class="mc-potion-badges">
        <span
          class="mc-potion-badge"
          :class="singleUsage === 'splash' ? 'mc-potion-badge--splash' : 'mc-potion-badge--drink'"
        >
          {{ singleUsage === "splash" ? "喷溅投掷" : "饮用" }}
        </span>
        <span
          class="mc-potion-badge"
          :class="singleJobLimit ? 'mc-potion-badge--limit' : 'mc-potion-badge--all'"
        >
          {{ singleJobLimit ? `限${singleJobLimit}` : "全职业可用" }}
        </span>
        <span v-if="singleHiddenTooltip" class="mc-potion-badge mc-potion-badge--hidden">
          隐藏原版词条
        </span>
      </div>
    </div>

    <ul class="mc-potion-effects__list">
      <li
        v-for="eff in singleEffects"
        :key="eff.key"
        class="mc-potion-effect"
        :class="`mc-potion-effect--${eff.polarity}`"
      >
        <div class="mc-potion-effect__icon-wrap">
          <img
            :src="eff.icon"
            :alt="eff.name"
            class="mc-potion-effect__icon"
            no-view
          />
        </div>

        <div class="mc-potion-effect__body">
          <div class="mc-potion-effect__name-row">
            <span class="mc-potion-effect__name">{{ eff.fullName }}</span>
            <span
              class="mc-potion-effect__polarity"
              :class="`mc-potion-effect__polarity--${eff.polarity}`"
            >
              {{ eff.polarity === "harmful" ? "负面" : eff.polarity === "neutral" ? "状态" : "增益" }}
            </span>
          </div>
          <p class="mc-potion-effect__desc">{{ eff.description }}</p>
        </div>

        <div
          class="mc-potion-effect__duration"
          :class="{ 'is-instant': eff.isInstant }"
          :title="eff.isInstant ? '瞬时生效' : `持续 ${eff.humanDuration}` + (advanced ? `（${eff.durationTicks} ticks）` : '')"
        >
          <span class="mc-potion-effect__clock">{{ eff.clockText }}</span>
          <span class="mc-potion-effect__human">{{ eff.humanDuration }}</span>
        </div>
      </li>
    </ul>

    <div v-if="singleNotes.length" class="mc-potion-effects__notes">
      <p v-for="(n, idx) in singleNotes" :key="idx" class="mc-potion-effects__note">
        {{ n }}
      </p>
    </div>
  </div>
</template>

<style scoped lang="scss">
// ==================== Shared Badges ====================
.mc-potion-badges {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
}

.mc-potion-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;

  &--drink {
    color: #0e6b7c;
    background: rgba(14, 107, 124, 0.11);
  }

  &--splash {
    color: #7c3aed;
    background: rgba(124, 58, 237, 0.11);
  }

  &--all {
    color: var(--vp-c-text-mute, #666);
    background: var(--vp-c-bg-elv, #fff);
    border: 1px solid var(--vp-c-divider, #e2e2e3);
  }

  &--limit {
    color: #9a5700;
    background: rgba(217, 130, 43, 0.15);
  }

  &--hidden {
    color: #6b7280;
    background: rgba(107, 114, 128, 0.12);
  }
}

:root[data-theme="dark"] {
  .mc-potion-badge {
    &--drink {
      color: #67e8f9;
      background: rgba(103, 232, 249, 0.14);
    }

    &--splash {
      color: #c4b5fd;
      background: rgba(196, 181, 253, 0.16);
    }

    &--limit {
      color: #ffd06a;
      background: rgba(255, 208, 106, 0.16);
    }

    &--hidden {
      color: #cbd5e1;
      background: rgba(148, 163, 184, 0.16);
    }
  }
}

// ==================== Single Mode Card ====================
.mc-potion-effects {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-block: 10px 18px;
  padding: 13px 14px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-radius: 12px;
  background: var(--vp-c-bg-alt, #f6f6f7);
  color: var(--vp-c-text, #3c3c43);
  max-width: 640px;

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  &__title-wrap {
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }

  &__swatch {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.12);
    flex-shrink: 0;
  }

  &__title {
    font-size: 13px;
    font-weight: 700;
    color: var(--vp-c-text, #3c3c43);
  }

  &__tier {
    font-size: 11px;
    color: var(--vp-c-text-mute, #666);
    font-weight: 500;
  }

  &__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  &__notes {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-top: 6px;
    border-top: 1px dashed var(--vp-c-divider, #e2e2e3);
  }

  &__note {
    margin: 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--vp-c-text-mute, #666);
  }
}

.mc-potion-effect {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  padding: 9px 11px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-left-width: 3px;
  border-radius: 9px;
  background: var(--vp-c-bg-elv, #fff);

  &--beneficial {
    border-left-color: #3b7ddd;
  }

  &--harmful {
    border-left-color: #dc4c4c;
  }

  &--neutral {
    border-left-color: #8b95a5;
  }

  &__icon-wrap {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 7px;
    background: var(--vp-c-bg-alt, #f6f6f7);
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    flex-shrink: 0;
  }

  &__icon {
    width: 22px;
    height: 22px;
    display: block;
    object-fit: contain;
    image-rendering: pixelated;
    pointer-events: none;
    user-select: none;
  }

  &__body {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__name-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  &__name {
    font-size: 14px;
    font-weight: 700;
    line-height: 1.25;
    color: var(--vp-c-text, #3c3c43);
  }

  &--beneficial &__name {
    color: #2756a8;
  }

  &--harmful &__name {
    color: #b82e33;
  }

  &__polarity {
    font-size: 10px;
    font-weight: 600;
    padding: 1px 5px;
    border-radius: 4px;
    line-height: 1.3;

    &--beneficial {
      color: #2756a8;
      background: rgba(59, 125, 221, 0.11);
    }

    &--harmful {
      color: #b82e33;
      background: rgba(220, 76, 76, 0.12);
    }

    &--neutral {
      color: #5b6472;
      background: rgba(139, 149, 165, 0.14);
    }
  }

  &__desc {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.45;
    color: var(--vp-c-text-mute, #5e5e66);
  }

  &__duration {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    padding: 4px 9px;
    border-radius: 7px;
    background: var(--vp-c-bg-alt, #f6f6f7);
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    text-align: right;
    white-space: nowrap;

    &.is-instant {
      background: rgba(255, 99, 71, 0.08);
      border-color: rgba(255, 99, 71, 0.25);
    }
  }

  &__clock {
    font-family: var(--vp-font-mono, monospace);
    font-size: 13px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1.2;
    color: var(--vp-c-text, #3c3c43);
  }

  &__duration.is-instant &__clock {
    color: var(--vp-c-accent, #ff6347);
  }

  &__human {
    font-size: 11px;
    line-height: 1.25;
    color: var(--vp-c-text-mute, #666);
  }
}

:root[data-theme="dark"] {
  .mc-potion-effects__swatch {
    box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.18);
  }

  .mc-potion-effect {
    &--beneficial {
      border-left-color: #6ea8fe;
    }

    &--harmful {
      border-left-color: #ff7b7b;
    }

    &--beneficial .mc-potion-effect__name {
      color: #8ab8ff;
    }

    &--harmful .mc-potion-effect__name {
      color: #ff9494;
    }

    &__polarity {
      &--beneficial {
        color: #8ab8ff;
        background: rgba(110, 168, 254, 0.16);
      }

      &--harmful {
        color: #ff9494;
        background: rgba(255, 123, 123, 0.16);
      }

      &--neutral {
        color: #cbd5e1;
        background: rgba(148, 163, 184, 0.16);
      }
    }
  }
}

// ==================== Overview Mode ====================
.mc-potion-overview {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-block: 12px 20px;

  &__controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  &__tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  &__tab {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 8px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    transition: border-color 0.15s, background-color 0.15s, color 0.15s;

    &:hover {
      border-color: var(--vp-c-accent, #ff6347);
    }

    &.is-active {
      border-color: var(--vp-c-accent, #ff6347);
      background: var(--vp-c-accent, #ff6347);
      color: #fff;

      .mc-potion-overview__count {
        background: rgba(255, 255, 255, 0.24);
        color: #fff;
      }
    }
  }

  &__count {
    padding: 0 5px;
    border-radius: 999px;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    background: var(--vp-c-bg-alt, #f0f0f2);
    color: var(--vp-c-text-mute, #666);
  }

  &__search {
    flex: 1 1 220px;
    max-width: 320px;
  }

  &__input {
    width: 100%;
    box-sizing: border-box;
    padding: 6px 10px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 8px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font-size: 13px;
    outline: none;
    transition: border-color 0.15s;

    &:focus {
      border-color: var(--vp-c-accent, #ff6347);
    }
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__item {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 10px;
    background: var(--vp-c-bg-alt, #f6f6f7);
    transition: border-color 0.15s;

    &:hover {
      border-color: var(--vp-c-border, #c2c2c4);
    }
  }

  &__head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  &__link {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    text-decoration: none;
    color: var(--vp-c-text, #3c3c43);
    font-weight: 700;
    font-size: 14px;

    &:hover .mc-potion-overview__name {
      color: var(--vp-c-accent, #ff6347);
      text-decoration: underline;
      text-underline-offset: 3px;
    }
  }

  &__icon {
    width: 24px;
    height: 24px;
    display: block;
    object-fit: contain;
    image-rendering: pixelated;
    pointer-events: none;
    user-select: none;
    flex-shrink: 0;
  }

  &__chips {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  &__empty {
    padding: 24px 16px;
    text-align: center;
    border: 1px dashed var(--vp-c-divider, #e2e2e3);
    border-radius: 10px;
    font-size: 13px;
    color: var(--vp-c-text-mute, #666);
  }
}

.mc-potion-chip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 5px 9px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-left-width: 3px;
  border-radius: 7px;
  background: var(--vp-c-bg-elv, #fff);
  font-size: 12.5px;
  line-height: 1.4;

  &--beneficial {
    border-left-color: #3b7ddd;
  }

  &--harmful {
    border-left-color: #dc4c4c;
  }

  &--neutral {
    border-left-color: #8b95a5;
  }

  &__icon {
    width: 16px;
    height: 16px;
    display: block;
    object-fit: contain;
    image-rendering: pixelated;
    pointer-events: none;
    user-select: none;
    flex-shrink: 0;
  }

  &__name {
    font-weight: 700;
    white-space: nowrap;
  }

  &--beneficial &__name {
    color: #2756a8;
  }

  &--harmful &__name {
    color: #b82e33;
  }

  &__dur {
    padding: 1px 6px;
    border-radius: 5px;
    background: var(--vp-c-bg-alt, #f6f6f7);
    font-family: var(--vp-font-mono, monospace);
    font-size: 11.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--vp-c-text, #3c3c43);
    white-space: nowrap;
  }

  &__desc {
    color: var(--vp-c-text-mute, #5e5e66);
    font-size: 12px;
  }
}

:root[data-theme="dark"] {
  .mc-potion-chip {
    &--beneficial {
      border-left-color: #6ea8fe;

      .mc-potion-chip__name {
        color: #8ab8ff;
      }
    }

    &--harmful {
      border-left-color: #ff7b7b;

      .mc-potion-chip__name {
        color: #ff9494;
      }
    }
  }
}

@media (max-width: 540px) {
  .mc-potion-effect {
    grid-template-columns: auto minmax(0, 1fr);

    &__duration {
      grid-column: 1 / -1;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      text-align: left;
    }
  }
}
</style>
