<script setup lang="ts">
import { computed } from "vue";
import { firstMapCoords } from "../blueMap.js";
import { prefs } from "../preferences.js";
import { copyText } from "./clipboard.js";
import { useMapLink } from "./useMapLink.js";
import { MAP_LOCATIONS, type MapLocationDef } from "../data/mapLocations.js";

const props = defineProps<{
  /** Preset location key in MAP_LOCATIONS (e.g. "east:龙须镇") */
  locId?: string;
  /** Optional visible text override (falls back to default slot, then landmark name) */
  label?: string;
  /** Custom inline mode: landmark name */
  name?: string;
  /** Custom inline mode: region badge */
  region?: string;
  /** Custom inline mode: X Y Z coordinates */
  coords?: string;
  /** Optional combat/attribute summary line (used by monster links) */
  stats?: string;
  /** Custom inline mode: target route URL */
  to?: string;
  kind?: "npc" | "item" | "mob";
  icon?: string;
}>();

const resolved = computed<MapLocationDef | null>(() => {
  if (props.locId) {
    const base = MAP_LOCATIONS[props.locId];
    if (base) {
      return {
        n: props.name || base.n,
        r: props.region || base.r,
        c: props.coords || base.c,
        u: props.to || base.u,
      };
    }
  }
  if (props.name || props.to) {
    return {
      n: props.name || props.label || "",
      r: props.region || "",
      c: props.coords || "",
      u: props.to || "/maps/",
    };
  }
  return null;
});

const mapLink = useMapLink();
const link = computed(() => resolved.value && mapLink(resolved.value.u, resolved.value.c));
const coords = computed(() => firstMapCoords(resolved.value?.c || "")?.join(" "));

function copyCoords() {
  const value = coords.value;
  if (value) void copyText(prefs.advancedTips ? `/tp @s ${value}` : value);
}

let press: { x: number; y: number; start: number; menu: boolean } | undefined;

function onContextMenu(event: MouseEvent) {
  if (!coords.value) return;
  event.preventDefault();
  // 触屏可能先触发系统菜单，统一在松手时复制，避免重复写入。
  if (press) press.menu = true;
  else copyCoords();
}

function startPress(event: TouchEvent) {
  const touch = event.touches[0];
  press = coords.value && event.touches.length === 1
    ? { x: touch.clientX, y: touch.clientY, start: event.timeStamp, menu: false }
    : undefined;
}

function movePress(event: TouchEvent) {
  if (!press) return;
  const touch = event.touches[0];
  if (event.touches.length !== 1 || Math.hypot(touch.clientX - press.x, touch.clientY - press.y) > 10) {
    press = undefined;
  }
}

function endPress(event: TouchEvent) {
  const current = press;
  press = undefined;
  if (!current || event.touches.length || (!current.menu && event.timeStamp - current.start < 500)) return;
  event.preventDefault();
  copyCoords();
}

function alignTip(event: Event) {
  const wrapper = event.currentTarget as HTMLElement;
  const tip = wrapper.querySelector<HTMLElement>(".mc-map-link__tip");
  if (!tip) return;
  const rect = wrapper.getBoundingClientRect();
  const center = rect.left + rect.width / 2;
  const inset = tip.offsetWidth / 2 + 8;
  const target = Math.max(inset, Math.min(center, document.documentElement.clientWidth - inset));
  wrapper.style.setProperty("--tip-shift", `${target - center}px`);
}

const nativeTitle = computed(() => {
  const loc = resolved.value;
  if (!loc) return "";
  const parts = [loc.n];
  if (loc.r && loc.r !== loc.n) parts.push(`（${loc.r}）`);
  if (props.stats) parts.push(`属性：${props.stats}`);
  if (loc.c) parts.push(`坐标：${loc.c}`);
  return parts.join(" ");
});
</script>

<template>
  <span v-if="resolved" class="mc-map-link" :class="kind && 'mc-map-link--' + kind"
    @mouseenter="alignTip" @focusin="alignTip">
    <component
      :is="link?.href ? 'a' : 'RouterLink'"
      v-bind="link"
      class="mc-map-link__anchor"
      :class="{ 'is-copyable': coords }"
      :title="nativeTitle"
      @contextmenu="onContextMenu"
      @touchstart.passive="startPress"
      @touchmove.passive="movePress"
      @touchcancel="press = undefined"
      @touchend="endPress"
    >
      <McTexture v-if="icon" :src="icon" alt="" class="mc-map-link__icon" no-view />
      <svg v-else-if="kind" class="mc-map-link__pin" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
        <path v-if="kind === 'npc'" d="M8 1a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM1.5 15a6.5 6 0 0 1 13 0Z" />
        <path v-else-if="kind === 'mob'" d="M1 1h2.6l7.7 7.7 1.5-1.5 1.1 1.1-1.9 1.9 2.5 2.5-1.8 1.8-2.5-2.5-1.9 1.9-1.1-1.1 1.5-1.5L1 3.6ZM15 1v2.6l-7.7 7.7 1.5 1.5-1.1 1.1-1.9-1.9-2.5 2.5-1.8-1.8 2.5-2.5-1.9-1.9 1.1-1.1 1.5 1.5L12.4 1Z" />
        <path v-else d="M8 0 15 4 8 8 1 4ZM1 5.5 7.3 9v7L1 12.5ZM15 5.5 8.7 9v7l6.3-3.5Z" />
      </svg>
      <svg v-else
        class="mc-map-link__pin"
        viewBox="0 0 16 16"
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M8 1.5A4.5 4.5 0 0 0 3.5 6c0 3.05 3.65 7.42 4.1 7.95a.53.53 0 0 0 .8 0C8.85 13.42 12.5 9.05 12.5 6A4.5 4.5 0 0 0 8 1.5Zm0 6.25A1.75 1.75 0 1 1 8 4.25a1.75 1.75 0 0 1 0 3.5Z"
        />
      </svg>
      <span class="mc-map-link__text"><slot>{{ label || resolved.n }}</slot></span>
    </component>

    <span class="mc-map-link__tip" role="tooltip">
      <span class="mc-map-link__tip-head">
        <span class="mc-map-link__tip-name">{{ resolved.n }}</span>
        <span v-if="resolved.r && resolved.r !== resolved.n" class="mc-map-link__tip-region">{{ resolved.r }}</span>
      </span>
      <span v-if="stats" class="mc-map-link__tip-coords">
        <span class="mc-map-link__tip-axis">属性</span>
        <code>{{ stats }}</code>
      </span>
      <span v-if="resolved.c" class="mc-map-link__tip-coords">
        <span class="mc-map-link__tip-axis">X Y Z</span>
        <code>{{ resolved.c }}</code>
      </span>
      <span class="mc-map-link__tip-hint">{{ link?.href ? "在 3D 地图中查看" : kind === "npc" ? "查看 NPC 图鉴" : kind === "mob" ? "查看怪物图鉴" : kind === "item" ? "查看物品图鉴" : "点击前往地图查看" }} ↗</span>
    </span>
  </span>
  <span v-else><slot>{{ label }}</slot></span>
</template>

<style scoped lang="scss">
.mc-map-link {
  position: relative;
  display: inline-block;
  vertical-align: baseline;

  &__anchor {
    display: inline-flex;
    align-items: baseline;
    gap: 2px;
    color: #0e8a4a;
    font-style: italic;
    font-weight: 500;
    text-decoration: underline;
    text-decoration-style: dashed;
    text-decoration-color: rgba(14, 138, 74, 0.55);
    text-underline-offset: 3px;
    transition: color 0.15s ease, text-decoration-color 0.15s ease;

    &.is-copyable {
      -webkit-touch-callout: none;
      -webkit-user-select: none;
      user-select: none;
    }

    &:hover,
    &:focus-visible {
      color: #096b38;
      text-decoration-style: solid;
      text-decoration-color: currentColor;
      outline: none;
    }
  }

  &__pin {
    width: 0.88em;
    height: 0.88em;
    flex-shrink: 0;
    transform: translateY(0.12em);
    opacity: 0.85;
  }

  &__icon {
    width: 1.1em;
    height: 1.1em;
    image-rendering: pixelated;
    align-self: center;
    object-fit: contain;
  }

  &__tip {
    position: absolute;
    left: calc(50% + var(--tip-shift, 0px));
    bottom: calc(100% + 8px);
    // Keep coordinates above the sticky page outline (99), below the navbar (175).
    z-index: 110;
    display: none;
    flex-direction: column;
    gap: 4px;
    min-width: 175px;
    width: max-content;
    max-width: min(280px, 100vw - 52px);
    padding: 8px 11px;
    border: 1px solid var(--vp-c-border, #d0d7de);
    border-radius: 8px;
    background: var(--vp-c-bg-elv, #ffffff);
    color: var(--vp-c-text, #2c3e50);
    font-style: normal;
    font-weight: 400;
    font-size: 12px;
    line-height: 1.4;
    white-space: normal;
    overflow-wrap: anywhere;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transform: translate(-50%, 4px);
    transition: opacity 0.16s ease, transform 0.16s ease, visibility 0.16s ease;

    &::after {
      content: "";
      position: absolute;
      left: calc(50% - var(--tip-shift, 0px));
      top: 100%;
      width: 8px;
      height: 8px;
      border-right: 1px solid var(--vp-c-border, #d0d7de);
      border-bottom: 1px solid var(--vp-c-border, #d0d7de);
      background: var(--vp-c-bg-elv, #ffffff);
      transform: translate(-50%, -4px) rotate(45deg);
    }
  }

  &:hover &__tip,
  &:focus-within &__tip {
    display: flex;
    opacity: 1;
    visibility: visible;
    transform: translate(-50%, 0);
  }

  &__tip-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  &__tip-name {
    font-weight: 700;
    color: var(--vp-c-text, #2c3e50);
  }

  &__tip-region {
    padding: 1px 6px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    color: #0e8a4a;
    background: rgba(14, 138, 74, 0.12);
  }

  &__tip-coords {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;

    code {
      padding: 1px 5px;
      border-radius: 4px;
      background: var(--vp-c-bg-alt, #f3f4f6);
      color: var(--vp-c-text, #2c3e50);
      font-family: var(--font-family-code, ui-monospace, monospace);
      font-size: 11.5px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
  }

  &__tip-axis {
    font-size: 10px;
    font-weight: 600;
    color: var(--vp-c-text-mute, #666);
    letter-spacing: 0.04em;
  }

  &__tip-hint {
    font-size: 11px;
    color: var(--vp-c-text-mute, #666);
  }
}

:root[data-theme="dark"] .mc-map-link {
  &__anchor {
    color: #4ade80;
    text-decoration-color: rgba(74, 222, 128, 0.5);

    &:hover,
    &:focus-visible {
      color: #86efac;
    }
  }

  &__tip {
    background: #1e222a;
    border-color: #363d4a;
    color: #e5e7eb;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);

    &::after {
      background: #1e222a;
      border-color: #363d4a;
    }
  }

  &__tip-name {
    color: #f3f4f6;
  }

  &__tip-region {
    color: #4ade80;
    background: rgba(74, 222, 128, 0.16);
  }

  &__tip-coords code {
    background: #2b313d;
    color: #f3f4f6;
  }

  &__tip-axis,
  &__tip-hint {
    color: #9ca3af;
  }
}
.mc-map-link--npc { --guide-color: #ac3948; }
.mc-map-link--item { --guide-color: #355bc1; }
.mc-map-link--mob { --guide-color: #84369e; }
:root[data-theme="dark"] .mc-map-link--npc { --guide-color: #ff999f; }
:root[data-theme="dark"] .mc-map-link--item { --guide-color: #9ebdff; }
:root[data-theme="dark"] .mc-map-link--mob { --guide-color: #d8b4fe; }

.mc-map-link:is(.mc-map-link--npc, .mc-map-link--item, .mc-map-link--mob) {
  max-width: 100%;
  .mc-map-link__anchor {
    max-width: 100%;
    font-style: normal;
    color: var(--guide-color);
    text-decoration-color: currentColor;
    &:hover, &:focus-visible {
      color: var(--guide-color);
      text-decoration-color: currentColor;
    }
  }
  .mc-map-link__tip { text-align: start; }
}
</style>
