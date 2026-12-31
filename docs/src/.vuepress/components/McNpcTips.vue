<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";
import { useAdvancedTips } from "../preferences.js";

const props = defineProps<{ npcId: string }>();
const advanced = useAdvancedTips();
const command = ref("");
const failed = ref(false);
const copied = ref(false);
const retry = ref(0);
let timer: ReturnType<typeof setTimeout>;

// 提前加载当前地区，以便在用户点击时同步发起剪贴板写入。
watch([advanced, () => props.npcId, retry], async ([enabled, id], _, onCleanup) => {
  command.value = "";
  failed.value = copied.value = false;
  if (!enabled) return;
  let cancelled = false;
  onCleanup(() => { cancelled = true; });
  try {
    const region = id.split("/")[0];
    const records: Record<string, string> = (await import(`../data/npcCommands/${region}.json`)).default;
    if (cancelled) return;
    command.value = records[id] ?? "";
    failed.value = !command.value;
  } catch {
    if (!cancelled) failed.value = true;
  }
}, { immediate: true });
onUnmounted(() => clearTimeout(timer));

const hint = computed(() => {
  if (failed.value) return "指令加载失败，点击重试";
  if (!command.value) return "正在加载生成指令";
  if (props.npcId === "middle/armstand3") return "复制盔甲架生成指令，对话和兑换依赖原地图";
  if (props.npcId === "middle/armstand4") return "复制仅含名称的盔甲架生成指令，对话依赖原地图";
  if (props.npcId === "middle/armstand5") return "复制盔甲架生成指令，对话和奉茶依赖原地图";
  if (props.npcId === "middle/armstand7") return "复制黑熊盔甲架生成指令，范围对话由原地图的命令方块触发";
  if (props.npcId === "middle/armstand8") return "复制阿城的盔甲架生成指令，不含对话触发指令";
  if (command.value.startsWith("summon armor_stand ")) return "复制盔甲架生成指令，对话由原地图的命令方块触发";
  if (props.npcId.startsWith("final_battle/")) return "复制死士生成指令，不启动护送";
  if (props.npcId.startsWith("final_story/8")) return "复制本阵商人的生成指令，不改变战役进度";
  return "点击复制生成指令，粘贴到脉冲命令方块后激活一次";
});

async function copy() {
  if (failed.value) {
    retry.value++;
    return;
  }
  const text = command.value;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    if (text !== command.value) return;
    copied.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => { copied.value = false; }, 1600);
  } catch {
    window.prompt("无法自动复制，请手动复制生成指令", text);
  }
}
</script>

<template>
  <button v-if="advanced" type="button" class="pl-advanced npc-id"
    :title="hint" :aria-label="`NPC ID ${npcId}，${hint}`"
    :disabled="!command && !failed" @click="copy">
    {{ npcId }}<span v-if="failed"> · 重试</span>
    <span role="status">{{ copied ? "已复制生成指令" : "" }}</span>
  </button>
</template>

<style scoped>
.npc-id {
  position: relative;
  pointer-events: auto;
  max-width: 100%;
  padding: 0.15rem 0.45rem;
  border: 1px solid transparent;
  border-radius: 0.35rem;
  background: var(--vp-c-bg-alt);
  color: var(--vp-c-text-2);
  font: 500 0.82rem/1.45 var(--vp-font-mono, monospace);
  overflow-wrap: anywhere;
  cursor: pointer;
}
.npc-id:is(:hover, :focus-visible) {
  border-color: var(--vp-c-accent);
  color: var(--vp-c-accent);
}
.npc-id:disabled { cursor: progress; }
[role="status"]:not(:empty) {
  position: absolute;
  z-index: 1;
  inset-block-end: calc(100% + 0.3rem);
  inset-inline-start: 0;
  padding: 0.2rem 0.5rem;
  border-radius: 0.35rem;
  background: var(--vp-c-text);
  color: var(--vp-c-bg);
  white-space: nowrap;
  pointer-events: none;
}
</style>
