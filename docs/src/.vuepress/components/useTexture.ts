import { computed, onMounted, ref, watch } from "vue";
import { hdTexture } from "../hdTextures.js";
import { prefs } from "../preferences.js";

export function useTexture(original: () => string) {
  // 静态 HTML 与首次水合保留原图，挂载后才应用本机设置。
  const mounted = ref(false);
  onMounted(() => { mounted.value = true; });
  const hd = computed(() => mounted.value && prefs.hdTextures ? hdTexture(original()) : undefined);
  const failed = ref(false);
  watch(hd, () => { failed.value = false; });
  const image = computed(() => (!failed.value && hd.value) || original());
  return { image, fallback: () => { failed.value = true; } };
}
