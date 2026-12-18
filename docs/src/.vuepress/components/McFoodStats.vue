<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  hunger: number;
  saturation?: number;
}>();

const fullHunger = computed(() => Math.floor(Math.max(0, props.hunger) / 2));
const hasHalfHunger = computed(() => Math.max(0, props.hunger) % 2 === 1);

const satIcons = computed(() => {
  if (props.saturation == null || props.saturation <= 0) return { full: 0, half: false };
  const units = Math.round(props.saturation);
  const effective = Math.max(1, units);
  return {
    full: Math.floor(effective / 2),
    half: effective % 2 === 1,
  };
});

const formattedSat = computed(() => {
  if (props.saturation == null) return "";
  return Number.isInteger(props.saturation)
    ? String(props.saturation)
    : props.saturation.toFixed(1).replace(/\.0$/, "");
});
</script>

<template>
  <div class="mc-food-stats">
    <div class="mc-food-stats__card">
      <div class="mc-food-stats__row">
        <span class="mc-food-stats__label">饱食度</span>
        <span class="mc-food-stats__icons" :aria-label="`增加 ${hunger} 点饱食度`">
          <img
            v-for="n in fullHunger"
            :key="`hf-${n}`"
            src="/assets/panling/items/derived/hud_food_full.png"
            alt=""
            class="mc-food-stats__icon"
            no-view
          />
          <img
            v-if="hasHalfHunger"
            src="/assets/panling/items/derived/hud_food_half.png"
            alt=""
            class="mc-food-stats__icon"
            no-view
          />
        </span>
        <span class="mc-food-stats__value">+{{ hunger }}</span>
      </div>

      <div v-if="saturation != null && saturation > 0" class="mc-food-stats__row">
        <span class="mc-food-stats__label">饱和度</span>
        <span class="mc-food-stats__icons" :aria-label="`增加 ${formattedSat} 点饱和度`">
          <img
            v-for="n in satIcons.full"
            :key="`sf-${n}`"
            src="/assets/panling/items/derived/hud_food_sat_full.png"
            alt=""
            class="mc-food-stats__icon"
            no-view
          />
          <img
            v-if="satIcons.half"
            src="/assets/panling/items/derived/hud_food_sat_half.png"
            alt=""
            class="mc-food-stats__icon"
            no-view
          />
        </span>
        <span class="mc-food-stats__value mc-food-stats__value--sat">+{{ formattedSat }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.mc-food-stats {
  display: flex;
  justify-content: center;
  margin: -4px auto 16px;

  &__card {
    display: inline-flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px 14px;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 10px;
    background: var(--vp-c-bg-alt, #f6f6f7);
    color: var(--vp-c-text, #3c3c43);
    font-size: 13px;
    line-height: 1.2;
  }

  &__row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  &__label {
    color: var(--vp-c-text-mute, #666);
    font-weight: 500;
    min-width: 3em;
  }

  &__icons {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }

  &__icon {
    width: 22px;
    height: 22px;
    display: block;
    image-rendering: pixelated;
    pointer-events: none;
    user-select: none;
  }

  &__value {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--vp-c-text, #3c3c43);

    &--sat {
      color: #d9822b;
    }
  }
}

:root[data-theme="dark"] .mc-food-stats__value--sat {
  color: #ffb84d;
}
</style>
