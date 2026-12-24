import { nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { defineClientConfig, useRouter } from "vuepress/client";
import { prefs } from "../preferences.js";
import {
  detectBrowserChineseVariant,
  resolveLanguagePreference,
  type ResolvedChineseVariant,
} from "./chinese-variant-core.ts";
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
    const browserVariant = ref<ResolvedChineseVariant>(detectBrowserChineseVariant());
    let version = 0;
    let stopWatch: (() => void) | null = null;
    let removeAfterEach: (() => void) | null = null;

    function getTargetVariant(): ResolvedChineseVariant {
      return prefs.language === "auto"
        ? browserVariant.value
        : resolveLanguagePreference(prefs.language);
    }

    function handleLanguageChange() {
      browserVariant.value = detectBrowserChineseVariant();
    }

    async function applyLanguage(target: ResolvedChineseVariant) {
      const token = ++version;
      if (target !== "zh-TW") {
        controller.disable();
        return;
      }

      try {
        const convert = await loadTraditionalConverter();
        if (token !== version || getTargetVariant() !== "zh-TW") return;
        controller.enable(convert);
      } catch (error) {
        // 加载失败时重置缓存，允许下次切换重试。
        converterPromise = null;
        console.error("[panling-chinese-variant] 加载繁简转换模块失败：", error);
      }
    }

    // 仅在根应用完成首次水合挂载后再操作 DOM，避免 SSR 水合不一致。
    onMounted(() => {
      browserVariant.value = detectBrowserChineseVariant();
      window.addEventListener("languagechange", handleLanguageChange);

      stopWatch = watch(
        getTargetVariant,
        (target) => {
          void applyLanguage(target);
        },
        { immediate: true },
      );

      removeAfterEach = router.afterEach(() => {
        if (getTargetVariant() === "zh-TW") {
          void nextTick(() => controller.syncTitle());
        }
      });
    });

    onUnmounted(() => {
      window.removeEventListener("languagechange", handleLanguageChange);
      stopWatch?.();
      removeAfterEach?.();
      controller.disable();
    });
  },
});
