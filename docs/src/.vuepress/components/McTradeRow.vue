<script setup lang="ts">
import { useItemName } from "./useItemName.js";
import type { TradeItemDef } from "../data/villagerTrades.js";

export interface ResolvedTradeRow {
  buy: TradeItemDef;
  buyCount: number;
  buyB?: TradeItemDef | null;
  buyBCount?: number;
  sell: TradeItemDef;
  sellCount: number;
  isQuest?: boolean;
}

defineProps<{
  row: ResolvedTradeRow;
}>();
const itemName = useItemName();
</script>

<template>
  <div class="mc-trade-row" :class="{ 'is-quest': row.isQuest }">
    <div class="mc-trade-row__inputs">
      <component
        :is="row.buy.u ? 'RouterLink' : 'span'"
        :to="row.buy.u || undefined"
        class="mc-trade-slot"
        :class="{ 'is-link': !!row.buy.u }"
        :title="itemName(row.buy.n)"
      >
        <span class="mc-trade-slot__box">
          <McTexture :src="row.buy.i" :alt="itemName(row.buy.n)" class="mc-trade-slot__img" no-view />
          <span v-if="row.buyCount > 1" class="mc-trade-slot__count">{{ row.buyCount }}</span>
        </span>
        <span class="mc-trade-slot__name">{{ itemName(row.buy.n) }}</span>
      </component>

      <template v-if="row.buyB">
        <span class="mc-trade-row__plus">+</span>
        <component
          :is="row.buyB.u ? 'RouterLink' : 'span'"
          :to="row.buyB.u || undefined"
          class="mc-trade-slot"
          :class="{ 'is-link': !!row.buyB.u }"
          :title="itemName(row.buyB.n)"
        >
          <span class="mc-trade-slot__box">
            <McTexture :src="row.buyB.i" :alt="itemName(row.buyB.n)" class="mc-trade-slot__img" no-view />
            <span v-if="(row.buyBCount ?? 1) > 1" class="mc-trade-slot__count">{{ row.buyBCount }}</span>
          </span>
          <span class="mc-trade-slot__name">{{ itemName(row.buyB.n) }}</span>
        </component>
      </template>
    </div>

    <span class="mc-trade-row__arrow" aria-hidden="true">→</span>

    <div class="mc-trade-row__output">
      <component
        :is="row.sell.u ? 'RouterLink' : 'span'"
        :to="row.sell.u || undefined"
        class="mc-trade-slot mc-trade-slot--result"
        :class="{ 'is-link': !!row.sell.u }"
        :title="itemName(row.sell.n)"
      >
        <span class="mc-trade-slot__box">
          <McTexture :src="row.sell.i" :alt="itemName(row.sell.n)" class="mc-trade-slot__img" no-view />
          <span v-if="row.sellCount > 1" class="mc-trade-slot__count">{{ row.sellCount }}</span>
        </span>
        <span class="mc-trade-slot__name">{{ itemName(row.sell.n) }}</span>
      </component>
      <span v-if="row.isQuest" class="mc-trade-row__tag">任务</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.mc-trade-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
  padding: 7px 10px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-radius: 8px;
  background: var(--vp-c-bg-elv, #fff);
  color: var(--vp-c-text, #3c3c43);
  font-size: 13px;

  &.is-quest {
    border-style: dashed;
  }

  &__inputs,
  &__output {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  &__plus {
    color: var(--vp-c-text-mute, #666);
    font-weight: 700;
    user-select: none;
  }

  &__arrow {
    color: var(--vp-c-accent, tomato);
    font-weight: 700;
    font-size: 16px;
    line-height: 1;
    user-select: none;
  }

  &__tag {
    font-size: 11px;
    line-height: 1.2;
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--vp-c-control, rgba(142, 150, 170, 0.14));
    color: var(--vp-c-text-mute, #666);
    user-select: none;
  }
}

.mc-trade-slot {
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

    .mc-trade-slot__name {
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
    width: 34px;
    height: 34px;
    flex-shrink: 0;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 5px;
    background: var(--vp-c-bg-alt, #f6f6f7);
    box-shadow: inset 1px 1px 2px rgba(0, 0, 0, 0.12);
  }

  &__img {
    width: 28px;
    height: 28px;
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
    font-size: 11px;
    font-weight: 700;
    line-height: 1.25;
    font-variant-numeric: tabular-nums;
    color: #fff;
    background: rgba(0, 0, 0, 0.72);
    text-shadow: 0 1px 1px #000;
    pointer-events: none;
  }

  &__name {
    font-weight: 500;
    line-height: 1.3;
  }

  &--result &__name {
    font-weight: 600;
  }
}
</style>
