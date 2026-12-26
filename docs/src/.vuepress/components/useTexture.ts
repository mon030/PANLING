import { computed, onMounted, ref, watch } from "vue";
import { hdTexture, texturePreview } from "../hdTextures.js";
import { prefs } from "../preferences.js";

export function useTexture(original: () => string) {
  // 静态 HTML 与首次水合都使用动画预览，挂载后才应用高清偏好。
  const mounted = ref(false);
  onMounted(() => { mounted.value = true; });
  const preview = computed(() =>
    (mounted.value && prefs.hdTextures && hdTexture(original())) || texturePreview(original()),
  );
  const failed = ref(false);
  watch(preview, () => { failed.value = false; });
  const image = computed(() => failed.value ? original() : preview.value);
  return { image, fallback: () => { failed.value = true; } };
}
