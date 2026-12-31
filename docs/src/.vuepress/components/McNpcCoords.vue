<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";
import { useAdvancedTips } from "../preferences.js";

const props = defineProps<{ coords: string; label: string }>();
const advanced = useAdvancedTips();
const prefix = computed(() => {
  if (props.label === "参考坐标") return "参考 ";
  if (props.label === "触发点" || props.label === "领取点") return props.label + " ";
  return "";
});
const value = computed(() => advanced.value ? `/tp @s ${props.coords}` : props.coords);
const action = computed(() => advanced.value ? "复制传送指令" : "复制坐标");
const copied = ref(false);
let timer: ReturnType<typeof setTimeout>;

function reset() {
  clearTimeout(timer);
  copied.value = false;
}
watch(value, reset);
onUnmounted(reset);

async function copy() {
  const text = value.value;
  reset();
  try {
    await navigator.clipboard.writeText(text);
    if (text !== value.value) return;
    copied.value = true;
    timer = setTimeout(reset, 1600);
  } catch {
    window.prompt("无法自动复制，请手动复制", text);
  }
}
</script>

<template>
  <button type="button" class="pl-chat-coords" :class="{ 'is-copied': copied }"
    :title="copied ? '已复制' : action + ' ' + value"
    :aria-label="action + '，' + label + ' ' + coords" @click="copy">
    {{ prefix }}{{ coords }}
    <span role="status">{{ copied ? "已复制" : "" }}</span>
  </button>
</template>

<style scoped>
[role="status"] {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
