<script setup lang="ts">
import { computed } from "vue";
import { parseMcText } from "./advancementUtils.js";

const props = withDefaults(defineProps<{
  text: string;
  surface?: "mc" | "wiki";
  defaultColor?: string;
}>(), {
  surface: "mc",
  defaultColor: "#ffffff",
});

// On light wiki tables, bright Minecraft colors like §f (white) or §e (yellow) need contrast adjustment
// while inside dark Minecraft windows we preserve exact in-game hex colors.
const WIKI_LIGHT_REMAP: Record<string, string> = {
  "#ffffff": "var(--vp-c-text, #1f2937)",
  "#ffff55": "#b45309",
  "#55ffff": "#0284c7",
  "#55ff55": "#15803d",
  "#ffaa00": "#c2410c",
  "#aaaaaa": "#6b7280",
  "#ff55ff": "#a21caf",
  "#ff5555": "#dc2626",
  "#5555ff": "#2563eb",
};

const lines = computed(() => parseMcText(props.text, props.defaultColor));

function runColor(hex: string) {
  if (props.surface === "mc") return hex;
  return WIKI_LIGHT_REMAP[hex.toLowerCase()] ?? hex;
}
</script>

<template>
  <span class="mc-fmt" :class="`mc-fmt-${surface}`">
    <template v-for="(line, li) in lines" :key="li">
      <br v-if="li > 0">
      <span
        v-for="(run, ri) in line"
        :key="ri"
        :style="{
          color: runColor(run.color),
          fontWeight: run.bold ? '700' : undefined,
          fontStyle: run.italic ? 'italic' : undefined,
          textDecoration: [run.underline ? 'underline' : '', run.strikethrough ? 'line-through' : ''].filter(Boolean).join(' ') || undefined,
        }"
      >{{ run.text }}</span>
    </template>
  </span>
</template>

<style scoped>
.mc-fmt {
  white-space: pre-wrap;
  word-break: break-word;
}

.mc-fmt-mc {
  text-shadow: 1.5px 1.5px 0 rgba(0, 0, 0, 0.85);
}

/* In dark mode, keep Minecraft's luminous colors crisp in wiki tables too */
:root[data-theme="dark"] .mc-fmt-wiki,
:root.dark .mc-fmt-wiki {
  filter: brightness(1.15);
}
</style>
