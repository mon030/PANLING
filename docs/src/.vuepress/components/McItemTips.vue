<script setup lang="ts">
import { computed, ref, shallowRef, watch } from "vue";
import { prefs } from "../preferences.js";

interface ItemCommand {
  name: string;
  base: string;
  itemId: string;
  model?: number;
  source: string;
  command: string;
}

const props = defineProps<{ ids: string }>();
const records = shallowRef<Record<string, ItemCommand[]>>();
const failed = ref(false);
const selected = ref(0);
const feedback = ref("");
const target = ref("");
const mode = ref("chat");
const input = ref<HTMLTextAreaElement>();

// 普通模式不下载命令和 NBT 索引。
watch(() => prefs.advancedTips, async (enabled) => {
  if (!enabled || records.value) return;
  failed.value = false;
  try {
    records.value = (await import("../data/itemCommands.json")).default;
  } catch {
    failed.value = true;
  }
}, { immediate: true });

const choices = computed(() => props.ids.split(",").flatMap<{ id: string; item?: ItemCommand }>((id) => {
  const items = records.value?.[id];
  return items?.length ? items.map((item) => ({ id, item })) : [{ id, item: undefined }];
}));
const current = computed(() => choices.value[selected.value]);
const item = computed(() => current.value?.item);
const long = computed(() => (item.value?.command.length ?? 0) > 256);
const validTarget = computed(() => mode.value === "chat" ||
  (mode.value === "block" && !target.value) || /^[A-Za-z0-9_]{1,16}$/.test(target.value));
const command = computed(() => {
  const text = item.value?.command ?? "";
  if (mode.value === "chat") return text;
  if (!validTarget.value) return "";
  return text.slice(1).replace(" @s ", ` ${target.value || "@p"} `);
});
watch(() => props.ids, () => { selected.value = 0; });
watch(long, (value) => {
  if (value && mode.value === "chat") mode.value = "block";
}, { immediate: true });
watch([current, target, mode], () => { feedback.value = ""; });

async function copy() {
  const text = command.value;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    if (text === command.value) feedback.value = "命令已复制。";
  } catch {
    input.value?.focus();
    input.value?.select();
    feedback.value = "已选中，请手动复制。";
  }
}
</script>

<template>
  <aside v-if="prefs.advancedTips" class="item-tips pl-advanced" aria-label="高级提示">
    <strong>高级提示 · <code>{{ current.id }}</code></strong>
    <label v-if="choices.length > 1">
      选择条目
      <select v-model="selected">
        <option v-for="(choice, index) in choices" :key="index" :value="index">
          {{ choice.item ? choice.item.name + " · " : "" }}{{ choice.id }}
        </option>
      </select>
    </label>
    <small v-if="failed">命令加载失败，请联网刷新。</small>
    <template v-else-if="item">
      <div>{{ item.name }} · <code>{{ item.itemId }}</code> · <code>{{ item.base }}</code>
        <template v-if="item.model !== undefined"> · CustomModelData <code>{{ item.model }}</code></template>
      </div>
      <details>
        <summary>复制命令获取该物品</summary>
        <div class="command">
          <label>执行位置
            <select v-model="mode">
              <option value="chat" :disabled="long">聊天栏{{ long ? "（超长）" : " · @s" }}</option>
              <option value="block">命令方块</option>
              <option value="console">服务器控制台</option>
            </select>
          </label>
          <label v-if="mode !== 'chat'">目标玩家
            <input v-model.trim="target" maxlength="16" :placeholder="mode === 'block' ? '最近的玩家 @p' : '必填游戏名'" autocomplete="off">
          </label>
          <small v-if="!validTarget" role="alert">请输入游戏名（字母、数字、下划线）。</small>
          <textarea ref="input" :value="command" readonly rows="3" aria-label="物品获取命令" @focus="input?.select()" />
          <div><button type="button" :disabled="!command" @click="copy">复制命令</button>
            <span role="status">{{ feedback }}</span>
          </div>
          <small>Java 1.20.1 · 基础物品 ×1 · pld/{{ item.source }}</small>
        </div>
      </details>
    </template>
    <small v-else-if="records">暂无独立获取命令。</small>
    <small v-else>正在加载物品信息…</small>
  </aside>
</template>

<style scoped>
.item-tips, .command { display: grid; gap: 0.6rem; grid-template-columns: minmax(0, 1fr); }
.item-tips {
  margin-block: 1rem;
  padding: 1rem 1.2rem;
  border-inline-start: 4px solid var(--vp-c-accent);
  border-radius: 0.45rem;
  background: var(--vp-c-bg-alt);
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.command { margin-top: 0.75rem; }
summary, button, select { cursor: pointer; }
summary { font-weight: 600; }
small { color: var(--vp-c-text-mute); }
label { display: flex; align-items: center; flex-wrap: wrap; gap: 0.5rem; }
select, input, textarea, button {
  max-width: 100%;
  box-sizing: border-box;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  border-radius: 0.4rem;
  padding: 0.5rem;
  color: inherit;
}
textarea { width: 100%; resize: vertical; font: 0.9rem/1.5 monospace; }
button { font-weight: 600; margin-right: 0.6rem; padding-inline: 1rem; }
button:hover { border-color: var(--vp-c-accent); }
</style>
