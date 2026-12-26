<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { usePageData } from "vuepress/client";
import { prefs } from "../preferences.js";
import { withArchiveLock } from "./advancementStore.js";
import { activeToasts, dismissToast, fireToast } from "./advancementToast.js";
import { FRAME_DEFAULTS } from "./advancementUtils.js";
import { readingGroups, unlockReading, type ReadingAward } from "./readingProgress.js";
import McFormattedText from "./McFormattedText.vue";

const mounted = ref(false);
const page = usePageData<{ readingAward?: ReadingAward }>();

onMounted(() => {
  mounted.value = true;
  // 以静态页面为单位，切换锚点和查询参数都不会重新触发。
  watch(() => page.value.path, async (path) => {
    activeToasts.value = [];
    const award = page.value.readingAward;
    if (!award || !prefs.readingAchievements) return;
    try {
      const unlocked = await withArchiveLock(() =>
        page.value.path === path && prefs.readingAchievements && unlockReading(localStorage, path),
      );
      if (!unlocked || page.value.path !== path) return;
      fireToast({
        ...award,
        header: readingGroups[award.group] + " · 阅读成就达成！",
        headerColor: FRAME_DEFAULTS[award.frame].headerColor,
      });
    } catch {
      // 存储受限或记录损坏时不覆盖旧数据，也不影响正文。
    }
  }, { immediate: true });
});
</script>

<template>
  <Teleport v-if="mounted" to="body">
    <div class="mc-toast-stack" aria-live="polite">
      <button
        v-for="t in activeToasts"
        :key="t.uid"
        type="button"
        class="mc-toast-banner"
        :class="{ 'is-leaving': t.leaving }"
        title="点击关闭提示"
        @click="dismissToast(t.uid)"
      >
        <McTexture
          class="mc-toast-icon"
          no-view
          :src="t.icon"
          alt=""
          draggable="false"
        />
        <span class="mc-toast-text">
          <span class="mc-toast-header" :style="{ color: t.headerColor }">
            <McFormattedText :text="t.header" surface="mc" :default-color="t.headerColor" />
          </span>
          <span class="mc-toast-title">
            <McFormattedText :text="t.title" surface="mc" default-color="#ffffff" />
          </span>
        </span>
      </button>
    </div>
  </Teleport>
</template>

<!-- Global styles for Teleported Minecraft Floating Toasts -->
<style>
.mc-toast-stack {
  position: fixed;
  top: 72px;
  right: 16px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
}

.mc-toast-banner {
  box-sizing: border-box;
  text-align: left;
  font: inherit;
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: min(300px, calc(100vw - 32px));
  max-width: min(420px, calc(100vw - 32px));
  padding: 9px 14px 9px 12px;
  background: #212121;
  border: 2px solid #000000;
  border-radius: 4px;
  box-shadow:
    inset 0 0 0 2px #555555,
    inset 0 0 0 4px #181818,
    0 10px 24px rgba(0, 0, 0, 0.55);
  cursor: pointer;
  animation: mc-toast-slide-in 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.mc-toast-banner.is-leaving {
  animation: mc-toast-slide-out 0.3s ease-in forwards;
}

@media (prefers-reduced-motion: reduce) {
  .mc-toast-stack .mc-toast-banner { animation: none; }
}
.pl-reduce-motion .mc-toast-banner { animation: none; }

.mc-toast-icon {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  object-fit: contain;
  image-rendering: pixelated;
}

.mc-toast-text {
  min-width: 0;
  display: grid;
  gap: 2px;
  line-height: 1.3;
}

.mc-toast-header {
  font-size: 0.84rem;
  font-weight: 700;
}

.mc-toast-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #ffffff;
  overflow-wrap: anywhere;
}

@keyframes mc-toast-slide-in {
  from {
    opacity: 0;
    transform: translateX(115%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes mc-toast-slide-out {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(115%);
  }
}
</style>
