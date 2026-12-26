<script setup lang="ts">
import { computed } from "vue";
import { useTexture } from "./useTexture.js";
import type { AdvancementFrame } from "./advancementUtils.js";

const props = withDefaults(defineProps<{
  icon: string;
  frame?: AdvancementFrame;
  obtained?: boolean;
  glint?: boolean;
  size?: number;
  alt?: string;
}>(), {
  frame: "task",
  obtained: false,
  glint: false,
  size: 52,
  alt: "",
});

const { image: resolvedSrc, fallback } = useTexture(() => props.icon);

const palette = computed(() => {
  if (props.obtained) {
    return {
      outer: "#1d1404",
      hi: "#ffe875",
      mid: "#f0a928",
      lo: "#a8640b",
      inner: "#8c5311",
      bg: "#5e380b",
    };
  }
  return {
    outer: "#141414",
    hi: "#a6a6a6",
    mid: "#6d6d6d",
    lo: "#3b3b3b",
    inner: "#2f2f2f",
    bg: "#262626",
  };
});
</script>

<template>
  <span
    class="mc-adv-frame"
    :class="[`is-${frame}`, { 'is-obtained': obtained, 'is-glint': glint }]"
    :style="{ width: `${size}px`, height: `${size}px` }"
  >
    <!-- Pixel-accurate 26x26 Minecraft advancement frame -->
    <svg
      class="mc-adv-frame-bg"
      viewBox="0 0 26 26"
      shape-rendering="crispEdges"
      aria-hidden="true"
    >
      <!-- TASK: Square frame (26x26 with 1px notched corners) -->
      <template v-if="frame === 'task'">
        <path
          :fill="palette.outer"
          d="M2 0h22v1h1v1h1v22h-1v1h-1v1H2v-1H1v-1H0V2h1V1h1V0z"
        />
        <path
          :fill="palette.mid"
          d="M2 1h22v1h1v22h-1v1H2v-1H1V2h1V1z"
        />
        <!-- top/left highlight -->
        <path :fill="palette.hi" d="M2 1h21v1H2V1zM1 2h1v21H1V2z" />
        <!-- bottom/right shadow -->
        <path :fill="palette.lo" d="M2 24h22v1H2v-1zM24 2h1v22h-1V2z" />
        <!-- inner recess -->
        <rect x="3" y="3" width="20" height="20" :fill="palette.inner" />
        <rect x="4" y="4" width="18" height="18" :fill="palette.bg" />
      </template>

      <!-- GOAL: Rounded octagonal frame -->
      <template v-else-if="frame === 'goal'">
        <path
          :fill="palette.outer"
          d="M5 0h16v1h2v1h1v1h1v2h1v16h-1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2v-1H1v-2H0V5h1V3h1V2h1V1h2V0z"
        />
        <path
          :fill="palette.mid"
          d="M5 1h16v1h2v1h1v2h1v16h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2V1z"
        />
        <path :fill="palette.hi" d="M5 1h16v1H5V1zM3 2h2v1H3V2zM2 3h1v2H2V3zM1 5h1v16H1V5z" />
        <path :fill="palette.lo" d="M5 24h16v1H5v-1zM21 23h2v1h-2v-1zM23 21h1v2h-1v-2zM24 5h1v16h-1V5z" />
        <path
          :fill="palette.inner"
          d="M6 3h14v1h2v2h1v14h-1v2h-2v1H6v-1H4v-2H3V6h1V4h2V3z"
        />
        <path
          :fill="palette.bg"
          d="M6 4h14v1h1v1h1v14h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1V4z"
        />
      </template>

      <!-- CHALLENGE: Ornate spiked star frame -->
      <template v-else>
        <path
          :fill="palette.outer"
          d="M11 0h4v1h2v1h3V1h3v2h2v3h-1v3h1v2h1v4h-1v2h-1v3h1v3h-2v2h-3v-1h-3v1h-2v1h-4v-1H9v-1H6v1H3v-2H1v-3h1v-3H1v-2H0v-4h1V9h1V6H1V3h2V1h3v1h3V1h2V0z"
        />
        <path
          :fill="palette.mid"
          d="M11 1h4v1h2v1h3V2h2v2h2v2h-1v3h1v2h1v4h-1v2h-1v3h1v2h-2v2h-2v-1h-3v1h-2v1h-4v-1H9v-1H6v1H4v-2H2v-2h1v-3H2v-2H1v-4h1V9h1V6H2V4h2V2h2v1h3V2h2V1z"
        />
        <path :fill="palette.hi" d="M11 1h4v1h-4V1zM4 2h2v1H4V2zM2 4h1v2H2V4zM1 11h1v4H1v-4z" />
        <path :fill="palette.lo" d="M11 24h4v1h-4v-1zM20 23h2v1h-2v-1zM23 20h1v2h-1v-2zM24 11h1v4h-1v-4z" />
        <rect x="4" y="4" width="18" height="18" :fill="palette.inner" />
        <rect x="5" y="5" width="16" height="16" :fill="palette.bg" />
      </template>
    </svg>

    <img
      v-if="resolvedSrc"
      class="mc-adv-frame-icon"
      no-view
      :src="resolvedSrc"
      :alt="alt"
      loading="lazy"
      draggable="false"
      @error="fallback"
    >
    <span v-if="glint" class="mc-adv-glint" aria-hidden="true" />
  </span>
</template>

<style scoped>
.mc-adv-frame {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  user-select: none;
  vertical-align: middle;
}

.mc-adv-frame-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
  pointer-events: none;
}

.mc-adv-frame-icon {
  position: relative;
  z-index: 1;
  width: 61.5%;
  height: 61.5%;
  object-fit: contain;
  image-rendering: pixelated;
  pointer-events: none;
  filter: drop-shadow(0 1px 0 rgba(0, 0, 0, 0.45));
}

.mc-adv-glint {
  position: absolute;
  inset: 18%;
  z-index: 2;
  border-radius: 2px;
  pointer-events: none;
  mix-blend-mode: screen;
  background: linear-gradient(
    125deg,
    transparent 20%,
    rgba(192, 132, 252, 0.55) 48%,
    rgba(232, 121, 249, 0.25) 56%,
    transparent 80%
  );
  background-size: 220% 220%;
  animation: mc-glint-sweep 2.8s linear infinite;
}

@keyframes mc-glint-sweep {
  0% { background-position: 120% 120%; }
  100% { background-position: -80% -80%; }
}
</style>
