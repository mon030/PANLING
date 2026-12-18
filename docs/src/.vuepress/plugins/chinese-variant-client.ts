import { nextTick, onMounted, onUnmounted, watch } from "vue";
import { defineClientConfig, useRouter } from "vuepress/client";
import { prefs } from "../preferences.js";
import { createChineseVariantDomController } from "./chinese-variant-dom.js";

let converterPromise: Promise<(text: string) => string> | null = null;

function loadTraditionalConverter(): Promise<(text: string) => string> {
  if (!converterPromise) {
    converterPromise = import("./chinese-variant-converter.js").then(
      (mod) => mod.convertToTraditional,
    );
  }
  return converterPromise;
}

export default defineClientConfig({
  setup() {
    if (typeof window === "undefined") return;

    const router = useRouter();
    const controller = createChineseVariantDomController(document);
    let version = 0;
    let stopWatch: (() => void) | null = null;
    let removeAfterEach: (() => void) | null = null;

    async function applyLanguage(language: string) {
      const token = ++version;
      if (language !== "zh-TW") {
        controller.disable();
        return;
      }

      try {
        const convert = await loadTraditionalConverter();
        if (token !== version || prefs.language !== "zh-TW") return;
        controller.enable(convert);
      } catch (error) {
        // 加载失败时重置缓存，允许下次切换重试。
        converterPromise = null;
        console.error("[panling-chinese-variant] 加载繁简转换模块失败：", error);
      }
    }

    // 仅在根应用完成首次水合挂载后再操作 DOM，避免 SSR 水合不一致。
    onMounted(() => {
      stopWatch = watch(
        () => prefs.language,
        (language) => {
          void applyLanguage(language);
        },
        { immediate: true },
      );

      removeAfterEach = router.afterEach(() => {
        if (prefs.language === "zh-TW") {
          void nextTick(() => controller.syncTitle());
        }
      });
    });

    onUnmounted(() => {
      stopWatch?.();
      removeAfterEach?.();
      controller.disable();
    });
  },
});
