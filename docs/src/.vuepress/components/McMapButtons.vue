<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { blueMapUrl } from "../blueMap.js";
import { defaults, prefs } from "../preferences.js";

const props = defineProps<{ coords: string }>();
const mounted = ref(false);
onMounted(() => { mounted.value = true; });
const links = computed(() => props.coords.split("/").map(coords => ({
  coords,
  href: blueMapUrl(coords, mounted.value && prefs.blueMap ? prefs.mapView : defaults.mapView),
})));
</script>

<template>
  <span class="pl-map-buttons">
    <a v-for="(link, index) in links" :key="index" :href="link.href" target="_blank" rel="noopener noreferrer"
      :title="`在云·盘灵查看 ${link.coords}`" :aria-label="`在 3D 地图查看坐标 ${link.coords}（新标签页）`">
      3D 地图{{ links.length > 1 ? ` ${index + 1}` : "" }}
    </a>
  </span>
</template>

<style>
.pl-map-heading {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: .35rem;
}
.pl-map-buttons {
  display: inline-flex;
  gap: .4rem;
  margin-inline-start: auto;
}
.pl-map-buttons a {
  display: inline-flex;
  align-items: center;
  gap: .2rem;
  padding: .25rem .55rem;
  border: 1px solid currentColor;
  border-radius: .45rem;
  font: 500 .82rem/1.45 system-ui, sans-serif;
  white-space: nowrap;
}
.pl-map-buttons a:hover, .pl-map-buttons a:focus-visible {
  background: color-mix(in srgb, currentColor 12%, transparent);
}
</style>
