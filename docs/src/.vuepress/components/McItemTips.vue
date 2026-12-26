<script setup lang="ts">
import { computed, ref, shallowRef, watch } from "vue";
import { prefs } from "../preferences.js";
import {
  canCustomize, customizeEquipment, defaultSettings, equipmentOptions, loadEquipmentData,
  type EquipmentData,
} from "./equipmentCommand.js";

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
const equipment = shallowRef<EquipmentData>();
const equipmentFailed = ref(false);
const settings = ref(defaultSettings());
const customizable = computed(() => !!item.value && canCustomize(item.value.command));
watch(customizable, async (enabled) => {
  if (!enabled || equipment.value) return;
  equipmentFailed.value = false;
  try {
    equipment.value = await loadEquipmentData();
  } catch {
    equipmentFailed.value = true;
  }
});
const options = computed(() => customizable.value && item.value && equipment.value
  ? equipmentOptions(current.value.id, item.value, settings.value, equipment.value)
  : undefined);
const variant = computed(() => options.value?.variant ?? item.value);
const selectedEnchant = computed(() => options.value?.enchants.find((e) => e.number === settings.value.enchant));
const rawCommand = computed(() => options.value && equipment.value
  ? customizeEquipment(options.value, settings.value, equipment.value)
  : item.value?.command ?? "");
const modified = computed(() => rawCommand.value !== (options.value?.forged ?? item.value)?.command);
const long = computed(() => rawCommand.value.length > 256);
const validTarget = computed(() => mode.value === "chat" ||
  (mode.value === "block" && !target.value) || /^[A-Za-z0-9_]{1,16}$/.test(target.value));
const command = computed(() => {
  const text = rawCommand.value;
  if (mode.value === "chat") return text;
  if (!validTarget.value) return "";
  return text.slice(1).replace(" @s ", ` ${target.value || "@p"} `);
});
watch(() => props.ids, () => { selected.value = 0; });
watch(current, () => { settings.value = defaultSettings(); });
watch(() => settings.value.forged, () => {
  settings.value.awake = 0;
  settings.value.traits = [];
});
watch(() => options.value?.maxLevel, (max) => {
  if (max) settings.value.level = Math.min(settings.value.level, max);
});
watch(long, (value) => {
  if (value && mode.value === "chat") mode.value = "block";
}, { immediate: true });
watch([current, command, mode], () => { feedback.value = ""; });

function changeTrait(slot: number, event: Event) {
  const id = Number((event.target as HTMLSelectElement).value);
  if (id) settings.value.traits[slot] = id;
  else settings.value.traits.splice(slot);
}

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
      <div>{{ item.name }}<template v-if="item.itemId"> · <code>{{ item.itemId }}</code></template> · <code>{{ item.base }}</code>
        <template v-if="variant?.model !== undefined"> · CustomModelData <code>{{ variant.model }}</code></template>
      </div>
      <details>
        <summary>复制命令获取该物品</summary>
        <div class="command">
          <fieldset v-if="options" class="equipment">
            <legend>自定义装备</legend>
            <label v-if="options.forged">武器形态
              <select v-model="settings.forged">
                <option :value="true">锻造版 · 可强化</option>
                <option :value="false">解封版 · 可觉醒</option>
              </select>
            </label>
            <label v-if="options.stages">觉醒程度
              <select v-model="settings.awake">
                <option :value="0">未觉醒</option>
                <option v-for="(_, index) in options.stages" :key="index" :value="index + 1">
                  {{ ['一星', '二星', '三星 · 完全觉醒'][index] }}
                </option>
              </select>
            </label>
            <label v-if="options.prefixes.length">{{ options.honor ? "时装附灵" : "七星词缀" }}
              <select v-model="settings.prefix">
                <option value="">无</option>
                <option v-for="p in options.prefixes" :key="p.id" :value="p.id">{{ p.name }} · {{ p.summary }}</option>
              </select>
            </label>
            <div v-if="options.maxLevel" class="enchant">
              <label>附灵
                <select v-model="settings.enchant">
                  <option :value="0">无附灵</option>
                  <option v-for="e in options.enchants" :key="e.id" :value="e.number">{{ e.name }}</option>
                </select>
              </label>
              <label v-if="selectedEnchant">附灵等级
                <select v-model="settings.level">
                  <option v-for="lv in selectedEnchant.levels.slice(0, options.maxLevel)" :key="lv.lvl" :value="lv.lvl">
                    {{ lv.label }} · {{ lv.summary }}
                  </option>
                </select>
              </label>
              <small v-else>最高{{ "壹贰叁"[options.maxLevel - 1] }}级</small>
            </div>
            <template v-if="options.traits.length">
              <strong>武器词条 · {{ settings.traits.length }} / {{ options.traits.length }} 锻</strong>
              <label v-for="(pool, slot) in options.traits" :key="slot">第{{ "一二三四"[slot] }}锻
                <select :value="settings.traits[slot] ?? 0" :disabled="slot > settings.traits.length" @change="changeTrait(slot, $event)">
                  <option value="0">{{ slot < settings.traits.length - 1 ? "清空此锻及后续词条" : "未强化" }}</option>
                  <option v-for="t in pool" :key="t.id" :value="t.id"
                    :disabled="settings.traits.includes(t.id) && settings.traits[slot] !== t.id">
                    {{ t.slot4Only ? "四锻专属 · " : "" }}{{ t.name }} · {{ t.summary }}
                  </option>
                </select>
              </label>
            </template>
            <button v-if="modified" type="button" @click="settings = defaultSettings()">恢复基础装备</button>
          </fieldset>
          <small v-else-if="customizable">{{ equipmentFailed ? "装备参数加载失败，仍可复制基础命令。" : "正在加载装备参数…" }}</small>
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
          <div><button type="button" :disabled="!command || (customizable && !options && !equipmentFailed)" @click="copy">复制命令</button>
            <span role="status">{{ feedback }}</span>
          </div>
          <small>Java 1.20.1 · {{ modified ? "自定义装备" : "基础物品" }} ×1 · pld/{{ variant?.source }}</small>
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
.equipment {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-width: 0;
  margin: 0;
  padding: 0.6rem 0.8rem 0.8rem;
  gap: 0.6rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 0.4rem;
}
legend { padding-inline: 0.35rem; font-weight: 600; }
.equipment button { justify-self: start; }
.enchant { display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; }
.enchant label { min-width: 0; }
select:disabled { cursor: default; opacity: 0.6; }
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
