<script setup lang="ts">
import { nextTick, ref } from "vue";

const enlarged = ref(false);
const frame = ref<HTMLDivElement>();

async function toggle(event: MouseEvent) {
  const box = frame.value;
  if (!box) return;
  const rect = box.getBoundingClientRect();
  const start = box.querySelector("[data-route-start]")?.getBoundingClientRect();
  const focus = box.contains(event.target as Node)
    ? event.clientX
    : start ? start.left + start.width / 2 : rect.left + rect.width / 2;
  const fraction = (focus - rect.left) / rect.width;
  enlarged.value = !enlarged.value;
  await nextTick();
  box.scrollLeft = enlarged.value ? fraction * box.scrollWidth - box.clientWidth / 2 : 0;
}
</script>

<template>
  <div class="mc-route">
    <button type="button" :aria-pressed="enlarged" @click="toggle">
      {{ enlarged ? "还原路线图" : "放大路线图" }}
    </button>
    <span v-if="enlarged">可横向滚动查看</span>
    <div ref="frame" class="mc-route-frame" :tabindex="enlarged ? 0 : -1">
      <div :class="{ enlarged }" @click="toggle"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.mc-route {
  margin-block: 1rem;
  font-size: .9rem;
}
button {
  margin: 0 .75rem .5rem 0;
  padding: .45rem .75rem;
  border: 1px solid var(--vp-c-border);
  border-radius: .5rem;
  color: var(--vp-c-accent);
  background: var(--vp-c-bg-alt);
  font: inherit;
  cursor: pointer;
}
.mc-route-frame {
  overflow: auto;
  cursor: zoom-in;
}
.enlarged {
  width: max(60rem, 160%);
  cursor: zoom-out;
}
</style>
