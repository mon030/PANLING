<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import McArmorViewer, { type ArmorSlotVisual } from "../../../.vuepress/components/McArmorViewer.vue";
import McTexture from "../../../.vuepress/components/McTexture.vue";
import McFormattedText from "../../../.vuepress/components/McFormattedText.vue";
import { JOBS, ELEMENT_SET_BONUSES, type ArmorSlot } from "../../../.vuepress/data/equipments.js";
import { materials, patterns, inlays, embellishments, extras } from "./workshopExtras.js";
import { abilityDefaults, hasAction, hasPulse, skillChoices, syncAbility, timingLabel, triggerLabel } from "./workshopSkills.js";
import { effects, hostile, instant, maxEffects, newEffect, particles, sounds } from "./workshopEffects.js";
import {
  blank, build, choices, configure, conflicts, getItem, newPlan, normalize, preview, readPlan,
  slotOf, slots, entry, wear, namespace, makePack, quantityCommand, type Item, type Slot, type Entry,
} from "./workshop.js";

const plan = ref(newPlan());
const selected = ref(0);
const row = computed(() => plan.value.entries[selected.value]);
const active = computed(() => row.value.slot);
const ns = computed(() => namespace(plan.value.functionName));
const functionMessage = ref("");
const listBox = ref<HTMLElement>();
const removed = ref<{ row: Entry; index: number }>();
const job = ref("all");
const query = ref("");
const target = ref("");
const mode = ref("block");
const message = ref("");
const planText = ref("");
const planMessage = ref("");
const saveState = ref("正在读取草稿");
const output = ref<HTMLTextAreaElement>();
const piece = computed(() => row.value.piece);
const free = computed(() => plan.value.free);
const results = computed(() => plan.value.entries.map((r, i) => ({
  id: r.slot, row: r, label: (i + 1) + " · " + slots.find(s => s.id === r.slot)?.label,
  result: build(r.piece, r.slot, free.value, ns.value),
})));
const worn = computed(() => results.value.filter(s => s.row.worn && s.result));
const current = computed(() => results.value[selected.value]?.result);
const extended = computed(() => {
  if (!free.value || !current.value) return false;
  const p = current.value.piece;
  const original = configure(p, false);
  return !!original && (p.traits.some((id, n) => !original.traits[n]?.some(t => t.id === id)) ||
    (p.enchant && p.level > original.maxLevel) || (p.prefix && !original.prefixes.some(t => t.id === p.prefix)));
});
const lines = computed(() => current.value ? preview(current.value.command) : []);
const count = computed(() => results.value.filter(s => s.result).length);
const total = computed(() => results.value.reduce((sum, s) => sum +
  (s.result && s.row.included && Number.isInteger(s.row.count) ? s.row.count : 0), 0));
const invalidCount = computed(() => plan.value.entries.some(r => !Number.isInteger(r.count) || r.count < 1 || r.count > 64));
const jobName = (item: Item) => JOBS.find(j => j.id === item.job)?.name ?? "通用";
const label = (i: Item) => [i.tier ? i.tier + "阶" : "时装", jobName(i), i.name,
  "skillName" in i ? i.skillName : ""].filter(Boolean).join(" · ");
const filtered = computed(() => choices.filter(i => slotOf(i) === active.value &&
  (job.value === "all" || i.job === "all" || job.value === i.job) &&
  (label(i) + i.id).toLowerCase().includes(query.value.trim().toLowerCase())));
const selectedEnchant = computed(() => current.value?.enchants.find(e => e.number === piece.value.enchant));
const skillOptions = computed(() => current.value?.weapon ? [current.value.weapon, ...current.value.skins] : []);
const statLabel = computed(() => current.value?.weapon
  ? JOBS.find(j => j.id === current.value?.weapon?.job)?.atkLabel : "护甲");
const invalidStat = computed(() => results.value.some(s =>
  !!s.row.piece.stat && !s.result?.piece.stat));
const invalidBonuses = computed(() => results.value.flatMap(({ row, label, result }) => {
  if (!result) return [];
  return result.controls.fields.filter(f => row.piece.extra.bonuses[f.id] &&
    result.piece.extra.bonuses[f.id] === undefined).map(f => label + " · " + f.title + " 请输入 " + f.min + " 到 " + f.max + " 的整数");
}));
const invalid = computed(() => invalidCount.value || invalidStat.value || invalidBonuses.value.length > 0);
const sets = Object.values(ELEMENT_SET_BONUSES);
const setCounts = computed(() => sets.map((set, n) => {
  const parts = worn.value.filter(s => s.result?.command.includes("set_bonus_id:" + n + ","));
  return { set, n: parts.length, tier: Math.min(...parts.map(s => s.result!.item.tier)) };
}).filter(s => s.n > 0));
const mismatch = computed(() => !JOBS.some((job, n) => worn.value.every(({ result }) =>
  !result || (result.abilities.jobs ? result.binding.allowed.includes(n)
    : result.item.job === "all" || result.item.job === job.id))));
const skillIndex = ref(0);
const skillList = computed(() => piece.value.abilities);
const ability = computed(() => skillList.value[skillIndex.value] ?? skillList.value[0]);
watch(() => [piece.value.jobs.join(","), skillList.value.map(a => a.trigger).join(",")], () => {
  const options = current.value?.abilities;
  if (!options?.enabled) return;
  for (const a of skillList.value) syncAbility(a, options);
});
function appendSkill(duplicate = false) {
  const next = duplicate ? JSON.parse(JSON.stringify(ability.value)) : abilityDefaults(active.value !== "weapon");
  if (duplicate && next.name) next.name = next.name.slice(0, 15) + "·副本";
  if (current.value) syncAbility(next, current.value.abilities);
  skillList.value.push(next);
  skillIndex.value = skillList.value.length - 1;
}
function moveSkill(step: number) {
  const list = skillList.value;
  const from = skillIndex.value;
  const to = from + step;
  if (!list[to]) return;
  [list[from], list[to]] = [list[to], list[from]];
  skillIndex.value = to;
}
function removeSkill() {
  const list = skillList.value;
  if (list.length === 1) list[0] = abilityDefaults(active.value !== "weapon");
  else list.splice(skillIndex.value, 1);
  skillIndex.value = Math.min(skillIndex.value, list.length - 1);
}
const visual = computed(() => {
  const armor: Partial<Record<ArmorSlot, ArmorSlotVisual>> = {};
  for (const { id, result } of worn.value) {
    if (id === "weapon" || !result) continue;
    const raw = result.command;
    const material = raw.match(/minecraft:(leather|iron|golden|chainmail|diamond)_/)?.[1];
    const color = raw.match(/\bcolor:(\d+)/)?.[1];
    if (material) armor[id] = {
      material: (material === "golden" ? "gold" : material) as ArmorSlotVisual["material"],
      tint: result.piece.dye || (color ? "#" + Number(color).toString(16).padStart(6, "0") : undefined),
    };
    else armor[id] = { headTexture: result.item.id === "honor_head7"
      ? "/assets/panling/minecraft/textures/entity/zombie/zombie.png"
      : "/assets/panling/items/derived/skull_" + result.item.id + ".png" };
  }
  const r = worn.value.find(s => s.id === "weapon")?.result;
  const w = r?.skin ?? r?.weapon;
  return { armor, held: w ? { id: w.id, kind: w.weaponKind, texture: w.icon } : null };
});
const command = computed(() => {
  if (!current.value || invalid.value) return "";
  if (current.value.binding.runtime && (!row.value.included || !ns.value)) return "";
  const raw = quantityCommand(current.value.command, row.value.count);
  if (mode.value === "function") return raw.slice(1);
  if (target.value ? !/^[a-zA-Z0-9_]{1,16}$/.test(target.value) : mode.value === "console") return "";
  return raw.slice(1).replace(" @s ", " " + (target.value || "@p") + " ");
});
watch([command, ns, total], () => { message.value = ""; functionMessage.value = ""; });
watch(selected, () => {
  query.value = "";
  listBox.value?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest" });
}, { flush: "post" });
watch(active, () => { query.value = ""; });
watch(() => piece.value.enchant, () => {
  if (active.value === "weapon") return;
  const p = piece.value;
  if (p.enchant === 1) delete p.extra.bonuses.protection;
  if (p.enchant === 3) delete p.extra.bonuses.projectile;
});

function switchMode(next: boolean) {
  if (free.value === next) return;
  skillIndex.value = 0;
  plan.value.free = next;
  for (const r of plan.value.entries) r.piece = normalize(r.piece, r.slot, next);
}
function edit(index: number) {
  skillIndex.value = 0;
  selected.value = index;
  wear(plan.value, row.value);
}
function append(slot: Slot) {
  const candidates = choices.filter(i => slotOf(i) === slot && (job.value === "all" || i.job === job.value));
  const first = candidates.find(i => !plan.value.entries.some(r => r.piece.id === i.id)) ?? candidates[0];
  const next = entry(slot, blank(first?.id));
  if (plan.value.entries.length === 1 && !row.value.piece.id) plan.value.entries[0] = next;
  else plan.value.entries.push(next);
  edit(plan.value.entries.length - 1);
  query.value = "";
}
function duplicate() {
  const copy: Entry = JSON.parse(JSON.stringify(row.value));
  copy.included = true;
  plan.value.entries.splice(selected.value + 1, 0, copy);
  edit(selected.value + 1);
}
function move(offset: number) {
  const list = plan.value.entries;
  const at = selected.value;
  const dest = at + offset;
  if (!list[dest]) return;
  [list[at], list[dest]] = [list[dest], list[at]];
  selected.value = dest;
}
function removeCurrent() {
  const list = plan.value.entries;
  const slot = active.value;
  removed.value = { row: row.value, index: selected.value };
  list.splice(selected.value, 1);
  if (!list.length) list.push(entry(slot));
  const next = list.find(r => r.slot === slot);
  if (next) wear(plan.value, next);
  edit(Math.min(selected.value, list.length - 1));
}
function undoRemoval() {
  if (!removed.value) return;
  const { index, row: previous } = removed.value;
  const list = plan.value.entries;
  if (list.length === 1 && !list[0].piece.id) list.pop();
  list.splice(index, 0, previous);
  edit(index);
  removed.value = undefined;
}
function select(id: string) {
  skillIndex.value = 0;
  row.value.piece = blank(id);
}
function value(event: Event) {
  return (event.target as HTMLSelectElement).value;
}
function changeStage(stage: string) {
  const p = { ...piece.value, forged: stage === "forge", awake: Number(stage) || 0 };
  row.value.piece = normalize(p, active.value, free.value);
  skillIndex.value = Math.min(skillIndex.value, skillList.value.length - 1);
}
function changeSkill(id: string) {
  const skin = piece.value.skin || piece.value.id;
  const sameJob = current.value?.item.job === getItem(id)?.job;
  row.value.piece = normalize({ ...piece.value, id, skin, forged: true, awake: 0,
    stat: sameJob ? piece.value.stat : "", traits: sameJob ? piece.value.traits : [] }, "weapon", true);
  skillIndex.value = Math.min(skillIndex.value, skillList.value.length - 1);
}
function clearExtra() {
  Object.assign(piece.value, { extra: extras(), skin: "", dye: "", stat: "" });
}
function moveEffect(index: number, step: number) {
  const list = ability.value.effects;
  const next = index + step;
  if (list[next]) [list[index], list[next]] = [list[next], list[index]];
}
function frostExample() {
  const a = ability.value;
  a.effects.push(newEffect("damage"), { ...newEffect("slowness"), strength: 2 }, newEffect("instant_health"));
  if (!a.name) a.name = "霜环回春";
  if (!a.particle) Object.assign(a, { particle: "snowflake", shape: "ring", spread: 5 });
  if (!a.sound) a.sound = "block.amethyst_block.chime";
}
function armorExample() {
  piece.value.abilities = [
    { ...abilityDefaults(true), name: "轻身", effects: [newEffect("speed")] },
    { ...abilityDefaults(true), name: "冰甲", trigger: "hurt", cooldown: 12,
      effects: [newEffect("resistance"), newEffect("slowness")], particle: "snowflake", shape: "ring", spread: 5 },
    { ...abilityDefaults(true), name: "回春", trigger: "low", health: 35, cooldown: 30,
      effects: [newEffect("instant_health")], particle: "heart", sound: "block.amethyst_block.chime" },
  ];
  skillIndex.value = 0;
}
function setTrait(index: number, id: number) {
  if (id) piece.value.traits[index] = id;
  else piece.value.traits.splice(index);
}
function pick<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randomize() {
  const item = pick(filtered.value);
  if (!item) return;
  const p = blank(item.id);
  const o = configure(p, free.value);
  if (!o) return;
  p.name = pick(["流火", "霜华", "听雪", "折月", "归云"]) + "·" + item.name.split("[")[0];
  p.color = pick(["#ffcc55", "#65e8cd", "#db96ff", "#ff8877"]);
  p.skin = pick(o.skins)?.id ?? "";
  p.prefix = pick(o.prefixes)?.id ?? "";
  p.enchant = pick(o.enchants)?.number ?? 0;
  p.level = o.maxLevel || 1;
  if (free.value) {
    p.extra.quality = pick(["传世", "绝品", "神铸", "奇珍"]);
    p.extra.bold = true;
    if (o.controls.material) {
      p.extra.pattern = pick(patterns)[0];
      p.extra.inlay = pick(inlays)[0];
    }
    const field = pick(o.controls.fields.filter(f => f.attribute));
    if (field) p.extra.bonuses[field.id] = String(1 + Math.floor(Math.random() * Math.min(12, field.max)));
  }
  for (const pool of o.traits) {
    const t = pick(pool.filter(t => !p.traits.some(n => conflicts(n, t.id))));
    if (!t) break;
    p.traits.push(t.id);
  }
  skillIndex.value = 0;
  row.value.piece = p;
}
async function copy() {
  try {
    await navigator.clipboard.writeText(command.value);
    message.value = "已复制当前装备指令";
  } catch {
    output.value?.select();
    message.value = "请手动复制选中的指令";
  }
}
async function copyFunction() {
  try {
    await navigator.clipboard.writeText("/function " + ns.value + ":give");
    functionMessage.value = "领取指令已复制";
  } catch { functionMessage.value = "请手动选择上方领取指令复制"; }
}
async function download() {
  try {
    if (invalid.value || !ns.value || !total.value) return;
    const pack = await makePack(plan.value);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([new Uint8Array(pack.zip)], { type: "application/zip" }));
    a.download = pack.file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    message.value = "已生成 " + pack.file + "，安装后用 " + pack.command + " 领取。";
  } catch { message.value = "打包失败，请重试或逐件复制指令。"; }
}

const storageKey = "panling:workshop:v1";
const draftKey = storageKey + ":draft";
const favoriteKey = storageKey + ":favorites";
const saved = ref<string[]>([]);
const favorites = ref<string[]>([]);
const ready = ref(false);
function readList(key: string): string[] {
  const values = JSON.parse(localStorage.getItem(key) ?? "[]");
  return Array.isArray(values) ? values.filter(v => typeof v === "string") : [];
}
onMounted(() => {
  try {
    saved.value = readList(storageKey);
    favorites.value = readList(favoriteKey);
    const text = localStorage.getItem(draftKey);
    if (text) {
      const draft = JSON.parse(text);
      plan.value = readPlan(JSON.stringify(draft.plan));
      selected.value = Number.isInteger(draft.selected) && plan.value.entries[draft.selected]
        ? draft.selected : Math.max(0, plan.value.entries.findIndex(r => r.slot === draft.slot));
      if (Number.isInteger(draft.skillIndex) && skillList.value[draft.skillIndex]) skillIndex.value = draft.skillIndex;
    }
    saveState.value = text ? "已恢复上次编辑" : "自动保存到本机";
    ready.value = true;
  } catch { saveState.value = "本地数据读取失败，可使用方案码"; }
});
watch([plan, selected, skillIndex], () => {
  if (!ready.value) return;
  if (invalid.value) { saveState.value = "请修正无效数值以保存草稿"; return; }
  try {
    localStorage.setItem(draftKey, JSON.stringify({ plan: plan.value, selected: selected.value, skillIndex: skillIndex.value }));
    saveState.value = "草稿已保存到本机";
  } catch { saveState.value = "草稿保存失败，请复制方案码"; }
}, { deep: true });

function updateShelf(key: string, text: string, remove = false) {
  try {
    const list = readList(key).filter(v => v !== text);
    if (!remove) list.unshift(text);
    localStorage.setItem(key, JSON.stringify(list));
    if (key === storageKey) saved.value = list;
    else favorites.value = list;
    planMessage.value = remove ? "已从本机移除" : key === storageKey ? "装备清单已保存" : "当前单件已收藏";
  } catch { planMessage.value = "保存失败，请复制方案码。"; }
}
function save() {
  updateShelf(storageKey, JSON.stringify(plan.value));
}
function favorite() {
  const one = newPlan();
  one.free = free.value;
  one.entries = [{ ...row.value, included: true, worn: true }];
  updateShelf(favoriteKey, JSON.stringify(one));
}
function equip(text: string) {
  try {
    const other = readPlan(text);
    const additions = other.entries.filter(r => r.piece.id);
    if (!additions.length) throw Error();
    if (other.free) plan.value.free = true;
    const list = plan.value.entries;
    if (list.length === 1 && !list[0].piece.id) list.pop();
    const start = list.length;
    for (const r of additions) {
      if (list.some(i => i.slot === r.slot && i.worn)) r.worn = false;
      list.push(r);
    }
    edit(start);
    planMessage.value = "已追加 " + additions.length + " 项，原清单保留";
  } catch { planMessage.value = "无法读取这件收藏"; }
}
function summary(text: string) {
  try {
    const { entries, free, title } = readPlan(text);
    const names = entries.filter(r => r.piece.id).map(r => r.piece.name || getItem(r.piece.id)?.name);
    return (title ? title + " · " : "") + (free ? "自由 · " : "常规 · ") +
      names.slice(0, 3).join(" / ") + (names.length > 3 ? " 等 " + names.length + " 项" : "");
  } catch { return "无法读取的方案"; }
}
function restore(text: string) {
  try {
    plan.value = readPlan(text);
    skillIndex.value = 0;
    selected.value = Math.max(0, plan.value.entries.findIndex(r => r.worn));
    removed.value = undefined;
    job.value = "all";
    query.value = "";
    planMessage.value = "已载入方案，并按当前规则校验可用效果。";
  } catch { planMessage.value = "方案无效，请检查是否复制完整。"; }
}
</script>

<template>
  <section class="workshop" aria-label="自定义武器装备">
    <div class="row top">
      <div class="modes">
        <button :aria-pressed="!free" @click="switchMode(false)">常规模式</button>
        <button :aria-pressed="free" @click="switchMode(true)">自由模式</button>
      </div>
      <small>{{ saveState }}</small>
    </div>
    <div class="row library">
      <input v-model="plan.title" maxlength="40" placeholder="方案名称，如「白虎 · 速攻」" aria-label="方案名称">
      <button class="primary" @click="save" :disabled="!count || invalid">保存方案</button>
      <button @click="favorite" :disabled="!current || invalid">收藏单件</button>
    </div>
    <details>
      <summary>我的装备库 · {{ saved.length }} 套方案 · {{ favorites.length }} 件收藏 · 分享</summary>
      <p class="hint">保存在本浏览器、当前站点。保存同名的新搭配会保留旧版。跨设备或清除浏览器数据前，请复制方案码备份。</p>
      <strong>清单方案</strong>
      <small> · 点击名称载入，点追加可合并到当前清单。</small>
      <div v-for="text in saved" :key="text" class="row saved">
        <button @click="restore(text)">{{ summary(text) }}</button>
        <button @click="equip(text)">追加</button>
        <button @click="updateShelf(storageKey, text, true)">删除</button>
      </div>
      <p v-if="!saved.length" class="hint">给搭配起名，点击「保存方案」即可收录。</p>
      <strong>单件收藏</strong>
      <small> · 点击追加到清单，自由装备会启用自由模式。</small>
      <div v-for="text in favorites" :key="text" class="row saved">
        <button @click="equip(text)">{{ summary(text) }}</button>
        <button @click="updateShelf(favoriteKey, text, true)">移除</button>
      </div>
      <textarea v-model="planText" rows="3" placeholder="生成方案码后全选复制，或在这里粘贴其他方案码" aria-label="方案码"></textarea>
      <div class="row">
        <button @click="planText = JSON.stringify(plan)" :disabled="!count || invalid">生成方案码</button>
        <button @click="restore(planText)" :disabled="!planText">载入方案码</button>
      </div>
    </details>
    <span role="status">{{ planMessage }}</span>
    <p class="hint">{{ free ? "切回常规会移除清单内所有装备的自由设置，建议先保存方案。" : "按原型的锻位、职业、武器类型和附灵上限选择。" }}</p>
    <div class="row top">
      <strong>装备清单 · {{ count }} 项</strong>
      <div class="row">
        <button @click="plan.entries.forEach(r => r.included = true)">全选</button>
        <button @click="plan.entries.forEach(r => r.included = false)">全不选</button>
      </div>
    </div>
    <p class="hint">点击加号可反复添加同类装备。点击清单行编辑并试穿，勾选要导出的装备。</p>
    <div class="slots">
      <button v-for="s in slots" :key="s.id" @click="append(s.id)">＋ {{ s.label }}</button>
    </div>
    <div ref="listBox" class="inventory" aria-label="装备清单">
      <div v-for="(s, index) in results" :key="index" class="entry">
        <input v-model="s.row.included" type="checkbox" :aria-label="'导出第 ' + (index + 1) + ' 项'" :disabled="!s.result">
        <button :aria-pressed="index === selected" @click="edit(index)">
          <McTexture v-if="s.result" :src="(s.result.skin ?? s.result.item).icon" no-view alt="" />
          <span class="entry-title">
            <strong>{{ s.row.piece.name || s.result?.item.name || "待选择" }}</strong>
            <small>{{ s.label }} · {{ s.result?.item.name }}{{ s.row.worn && s.result ? " · 试穿中" : "" }}</small>
          </span>
        </button>
        <input v-model.number="s.row.count" type="number" min="1" max="64" step="1" :aria-label="'第 ' + (index + 1) + ' 项数量'" title="发放数量（1–64）">
      </div>
    </div>
    <div class="row actions">
      <button @click="duplicate" :disabled="!current">复制为新装备</button>
      <button @click="move(-1)" :disabled="selected === 0">上移</button>
      <button @click="move(1)" :disabled="selected === results.length - 1">下移</button>
      <button @click="removeCurrent" :disabled="!current">移除本件</button>
      <button v-if="removed" @click="undoRemoval">撤销移除</button>
    </div>
    <div v-if="setCounts.length" class="row sets">
      <span v-for="s in setCounts" :key="s.set.id" :title="s.set.twoPiece.desc">
        {{ s.set.beast }} · {{ s.n }} / 4
        {{ s.n === 4 && s.tier >= 5 ? "传说四件" : s.n === 4 && s.tier >= 4 ? "四件效果" : s.n >= 2 ? "两件效果" : "" }}
      </span>
    </div>
    <div class="bench">
      <div class="controls">
        <strong>编辑第 {{ selected + 1 }} 项 · {{ slots.find(s => s.id === active)?.label }}</strong>
        <div class="row filters">
          <select v-model="job" aria-label="按职业筛选">
            <option value="all">全部职业</option>
            <option v-for="j in JOBS" :key="j.id" :value="j.id">{{ j.name }}</option>
          </select>
          <input v-model="query" type="search" placeholder="搜索装备或技能" aria-label="搜索装备或技能">
        </div>
        <label>装备原型 · {{ filtered.length }} 件
          <select :value="piece.id" @change="select(value($event))">
            <option v-if="!current" value="">请选择原型</option>
            <option v-if="current && !filtered.includes(current.item)" :value="piece.id">当前 · {{ current.item.name }}</option>
            <option v-for="i in filtered" :key="i.id" :value="i.id">{{ label(i) }}</option>
          </select>
        </label>
        <div class="row">
          <button @click="randomize" :disabled="!filtered.length">随机生成</button>
          <button v-if="piece.id" @click="select(piece.id)">重置本件</button>
        </div>
        <template v-if="current">
          <label v-if="current.forged || current.stages">装备形态
            <select :value="current.forged && piece.forged ? 'forge' : String(piece.awake)" @change="changeStage(value($event))">
              <option v-if="current.forged" value="forge">锻造版 · 可强化</option>
              <option v-for="n in 4" :key="n" :value="String(n - 1)">神器 · {{ n === 1 ? "未觉醒" : "觉醒 " + (n - 1) }}</option>
            </select>
          </label>
          <template v-if="free && current.skins.length">
            <label>原型技能
              <select :value="piece.id" @change="changeSkill(value($event))">
                <option v-for="w in skillOptions" :key="w.id" :value="w.id">{{ w.skillName }} · {{ w.name }}</option>
              </select>
            </label>
            <small>更换原型会保留兼容外观。想保留原技能并添加其他技能，请编辑下方的自定义技能。</small>
            <label>武器外观
              <select v-model="piece.skin">
                <option value="">原型外观</option>
                <option v-for="w in current.skins" :key="w.id" :value="w.id">{{ w.name }}</option>
              </select>
            </label>
          </template>
          <small v-if="current.locked" class="warn">原型说明标注武器技未激活，请查看觉醒条件。</small>
          <small v-if="current.legacyBow" class="warn">解封版逐日缺少转为弓的标记，可能无法射击。建议使用锻造版。</small>
          <div v-if="free && current.abilities.jobs" class="group">
            <strong>可用职业 · {{ current.binding.allowed.map(n => JOBS[n].name).join(" / ") }}</strong>
            <div class="row">
              <button :aria-pressed="!piece.jobs.length" @click="piece.jobs = []">跟随原型</button>
              <button :aria-pressed="piece.jobs.length === 3" @click="piece.jobs = [0, 1, 2]">不限职业</button>
            </div>
            <div class="row">
              <label v-for="(j, n) in JOBS" :key="j.id" class="check">
                <input type="checkbox" v-model="piece.jobs" :value="n">{{ j.name }}
              </label>
            </div>
            <small>可多选，清空后跟随原型。双职业需要配套数据包，穿戴防具或手持未激活的武器时自动匹配。</small>
            <small v-if="current.weapon && piece.jobs.length" class="warn">职业设置只改变激活限制和联动资格。原型技能仍有职业条件，炼丹师没有普通武器激活格，只能使用附加联动。</small>
          </div>
          <details v-if="free && current.abilities.enabled" open class="tuning skills">
            <summary>自定义技能 · 已配置 {{ current.binding.casts.length }} 个</summary>
            <div class="group">
              <small>每个技能独立判定、独立冷却。相同触发方式下，满足条件的技能按列表顺序施放。</small>
              <template v-if="current.abilities.armor">
                <small>仅在对应防具栏{{ current.abilities.jobs ? "穿戴并激活" : "穿戴" }}时生效。卸下后停止触发和续期，自身状态通常在 1 秒内消退，生命恢复最多约 3 秒。</small>
                <button v-if="skillList.length === 1 && !hasAction(ability) && !ability.name" @click="armorExample">试配三技能 · 轻身、冰甲、回春</button>
              </template>
              <div class="skill-list">
                <button v-for="(a, i) in skillList" :key="i" :aria-pressed="i === skillIndex" @click="skillIndex = i">
                  <strong>{{ i + 1 }} · {{ a.name || "未命名技能" }}</strong>
                  <small>{{ triggerLabel(a, current.abilities.ranged) }} · {{ timingLabel(a) }} · {{ !hasAction(a) ? "待配置" : a.skills.length + a.effects.length ? (a.skills.length ? a.skills.length + " 原包 / " : "") + a.effects.length + " 效果" : "仅声光" }}</small>
                </button>
              </div>
              <div class="row">
                <button class="primary" @click="appendSkill()">＋ 添加技能</button>
                <button @click="appendSkill(true)">复制技能</button>
                <button @click="moveSkill(-1)" :disabled="!skillIndex" aria-label="上移技能">↑</button>
                <button @click="moveSkill(1)" :disabled="skillIndex === skillList.length - 1" aria-label="下移技能">↓</button>
                <button @click="removeSkill">{{ skillList.length > 1 ? "移除技能" : "清空技能" }}</button>
              </div>
              <strong>编辑技能 {{ skillIndex + 1 }}</strong>
              <label>技能名称<input v-model="ability.name" maxlength="18" placeholder="如「霜环回春」"></label>
              <label>触发方式
                <select v-model="ability.trigger">
                  <option v-if="current.abilities.armor" value="worn">穿戴时持续生效</option>
                  <option v-else value="linked" :disabled="current.abilities.ranged && !current.abilities.archerOnly">
                    {{ current.abilities.ranged ? "潜行射箭" : "潜行右键" }}
                  </option>
                  <option v-if="!current.abilities.armor" value="double">双击潜行</option>
                  <option v-if="current.abilities.canHit" value="hit">战士近战命中怪物</option>
                  <option value="hurt">受到伤害时</option>
                  <option v-if="current.abilities.armor" value="low">生命降至指定比例时</option>
                </select>
              </label>
              <template v-if="ability.trigger === 'low'">
                <label>生命阈值 · {{ ability.health }}%
                  <input v-model.number="ability.health" type="range" min="1" max="99">
                </label>
                <small>穿戴时已经处于低血量也会检查一次。生命恢复到阈值以上后，再次降至阈值才会重新判定。冷却中或条件未满足时跳过本次。</small>
              </template>
              <small v-if="ability.trigger === 'worn'">状态效果会持续续期。范围伤害、瞬间治疗、粒子和音效按间隔重复释放。</small>
              <label v-if="ability.trigger !== 'worn' || hasPulse(ability)">{{ ability.trigger === "worn" ? "释放间隔" : "独立冷却" }} · {{ ability.cooldown }} 秒
                <input type="range" v-model.number="ability.cooldown" min="1" max="300">
              </label>
              <small v-if="current.abilities.ranged">弓技需要弓箭手专用的「潜行射箭」。更换触发方式或开放其他职业会移除弓技。</small>
              <small v-else-if="current.binding.melee">近战命中仅限战士专用武器。开放其他职业时，近战命中会改为双击潜行。</small>
              <details v-if="ability.trigger !== 'worn'" class="subpanel">
                <summary>附加条件 · {{ ability.chance }}% 概率{{ ability.health < 100 ? " · 生命 ≤ " + ability.health + "%" : "" }}{{ ability.nearby ? " · " + ability.nearby + " 格内有怪物" : "" }}</summary>
                <div class="group">
                  <label v-if="ability.trigger !== 'low'">生命值不高于 {{ ability.health }}%{{ ability.health === 100 ? "（不限）" : "" }}
                    <input v-model.number="ability.health" type="range" min="1" max="100">
                  </label>
                  <label>附近有怪物
                    <select v-model="ability.nearby">
                      <option :value="0">不限</option>
                      <option v-for="n in 16" :key="n" :value="n">{{ n }} 格内</option>
                    </select>
                  </label>
                  <label>触发概率 · {{ ability.chance }}%
                    <input v-model.number="ability.chance" type="range" min="1" max="100">
                  </label>
                  <small>所有条件均满足才释放本技能，未触发不消耗冷却。原型技能不受影响。</small>
                </div>
              </details>
              <strong v-if="!current.abilities.armor">联动原包技能 · 可多选</strong>
              <label v-for="w in skillChoices(current.abilities, ability.trigger)" :key="w.id" class="check">
                <input type="checkbox" v-model="ability.skills" :value="w.id">
                <span>{{ w.skillName }} <small>{{ w.name }}</small></span>
              </label>
              <strong>技能效果 · {{ ability.effects.length }} / {{ maxEffects }}</strong>
              <button v-if="!ability.effects.length" @click="frostExample">试用霜环回春 · 范围伤害＋减速＋治疗</button>
              <small>按列表顺序释放，范围以自身为中心。相同的状态效果按游戏规则刷新或覆盖。</small>
              <div v-for="(e, i) in ability.effects" :key="i" class="group effect">
                <div class="row top">
                  <strong>效果 {{ i + 1 }} · {{ hostile(e.id) ? "周围怪物" : "自身" }}</strong>
                  <div class="row">
                    <button :aria-label="'上移效果 ' + (i + 1)" :disabled="!i" @click="moveEffect(i, -1)">↑</button>
                    <button :aria-label="'下移效果 ' + (i + 1)" :disabled="i === ability.effects.length - 1" @click="moveEffect(i, 1)">↓</button>
                    <button :aria-label="'移除效果 ' + (i + 1)" @click="ability.effects.splice(i, 1)">移除</button>
                  </div>
                </div>
                <select v-model="e.id" :aria-label="'效果类型 ' + (i + 1)">
                  <option v-for="[id, name] of effects" :key="id" :value="id">{{ name }}</option>
                </select>
                <div class="row">
                  <label v-if="e.id === 'damage'">基础伤害
                    <select v-model="e.damage"><option v-for="n in 100" :key="n" :value="n">{{ n }} 点</option></select>
                  </label>
                  <label v-else>效果等级<select v-model="e.strength"><option v-for="n in 5" :key="n" :value="n">{{ n }} 级</option></select></label>
                  <label v-if="!instant(e.id) && ability.trigger !== 'worn'">持续时间<select v-model="e.duration"><option v-for="n in 60" :key="n" :value="n">{{ n }} 秒</option></select></label>
                  <label v-if="hostile(e.id)">作用半径
                    <select v-model="e.radius"><option v-for="n in 16" :key="n" :value="n">{{ n }} 格</option></select>
                  </label>
                </div>
                <small v-if="e.id === 'damage'">实际伤害由盘灵结算，会受到护甲、附魔与抗性影响。</small>
              </div>
              <button :disabled="ability.effects.length >= maxEffects" @click="ability.effects.push(newEffect(ability.trigger === 'worn' ? 'speed' : 'damage'))">＋ 添加效果</button>
              <div class="row">
                <label>粒子效果
                  <select v-model="ability.particle">
                    <option value="">无粒子</option>
                    <option v-for="[id, name] of particles" :key="id" :value="id">{{ name }}</option>
                  </select>
                </label>
                <label>施放音效
                  <select v-model="ability.sound">
                    <option value="">无音效</option>
                    <option v-for="[id, name] of sounds" :key="id" :value="id">{{ name }}</option>
                  </select>
                </label>
              </div>
              <div v-if="ability.particle" class="row">
                <label>粒子形状<select v-model="ability.shape"><option value="burst">扩散</option><option value="ring">环形</option></select></label>
                <label>粒子范围<select v-model="ability.spread"><option v-for="n in 16" :key="n" :value="n">{{ n }} 格</option></select></label>
              </div>
              <template v-if="ability.sound">
                <div class="row">
                  <label>音量 · {{ ability.volume }}%<input type="range" min="10" max="100" v-model.number="ability.volume"></label>
                  <label>音高 · {{ ability.pitch }}%<input type="range" min="50" max="200" v-model.number="ability.pitch"></label>
                </div>
                <label class="check"><input type="checkbox" v-model="ability.audible">16 格内玩家也能听见</label>
              </template>
              <small v-if="!hasAction(ability)">请至少选择一项{{ current.abilities.armor ? "" : "原包技能、" }}效果、粒子或音效。空白技能只保存到方案中。</small>
              <small>{{ current.abilities.armor ? "卸下再穿不会重置冷却" : "主手持有时生效" }}，PVP 期间停用。同配置的装备副本共用该玩家的技能冷却。</small>
            </div>
          </details>
          <template v-if="free && current.controls.material">
            <label>防具材质
              <select v-model="piece.extra.material" @change="piece.dye = ''">
                <option value="">原型材质</option>
                <option v-for="[k, title] of materials" :key="k" :value="k">{{ title }}</option>
              </select>
            </label>
            <div class="row">
              <label>盔甲纹饰
                <select v-model="piece.extra.pattern">
                  <option value="">无纹饰</option>
                  <option v-for="[k, title] of patterns" :key="k" :value="k">{{ title }}</option>
                </select>
              </label>
              <label v-if="piece.extra.pattern">镶嵌材料
                <select v-model="piece.extra.inlay">
                  <option v-for="[k, title] of inlays" :key="k" :value="k">{{ title }}</option>
                </select>
              </label>
            </div>
            <small v-if="piece.extra.pattern">纹饰写入游戏物品，试穿仅显示材质和染色。</small>
          </template>
          <div v-if="current.tint" class="row name">
            <label>皮革染色<input type="color" :value="piece.dye || current.tint" @input="piece.dye = value($event)"></label>
            <button @click="piece.dye = ''" :disabled="!piece.dye">还原染色</button>
          </div>
          <label v-if="free && current.controls.set">套装归属
            <select v-model="piece.extra.set">
              <option value="">原型 · {{ sets[Number(current.controls.set)].beast }}</option>
              <option v-for="(s, n) in sets" :key="s.id" :value="String(n)">{{ s.name }} · {{ s.beast }} {{ s.twoPiece.title }}</option>
            </select>
            <small>{{ sets[Number(piece.extra.set || current.controls.set)].twoPiece.desc }}</small>
          </label>
          <label v-if="free && current.controls.level">激活等级
            <select v-model="piece.extra.required">
              <option value="">原型 · {{ current.controls.level }} 级</option>
              <option v-for="n in [0, 10, 20, 30, 40, 50]" :key="n" :value="String(n)">{{ n ? n + " 级" : "无等级限制" }}</option>
            </select>
          </label>
          <label v-if="current.original">基础{{ statLabel }} · 原值 {{ current.original }}
            <input v-model="piece.stat" inputmode="decimal" placeholder="留空保留原值，最多一位小数">
          </label>
          <label v-if="current.prefixes.length">{{ current.honor ? "时装附灵" : "七星词缀" }}
            <select v-model="piece.prefix">
              <option value="">无</option>
              <option v-for="e in current.prefixes" :key="e.id" :value="e.id">{{ e.name }} · {{ e.summary }}</option>
            </select>
          </label>
          <div v-if="current.traits.length" class="group">
            <strong>强化词条 · {{ piece.traits.length }} / {{ current.traits.length }} 锻</strong>
            <label v-for="(pool, n) in current.traits" :key="n" class="trait">
              <span>{{ n + 1 }} 锻</span>
              <select :value="piece.traits[n] || 0" :disabled="n > piece.traits.length" @change="setTrait(n, Number(value($event)))">
                <option value="0">{{ n < piece.traits.length - 1 ? "清除此锻及后续" : "未强化" }}</option>
                <option v-for="t in pool" :key="t.id" :value="t.id"
                  :disabled="piece.traits.some((id, k) => k !== n && conflicts(id, t.id))">{{ t.name }} · {{ t.summary }}</option>
              </select>
            </label>
          </div>
          <div v-if="current.enchants.length" class="row enchants">
            <label>附灵
              <select v-model="piece.enchant">
                <option :value="0">无附灵</option>
                <option v-for="e in current.enchants" :key="e.id" :value="e.number">{{ e.name }}</option>
              </select>
            </label>
            <label v-if="selectedEnchant">等级
              <select v-model="piece.level">
                <option v-for="n in current.maxLevel" :key="n" :value="n">{{ selectedEnchant.levels[n - 1].label }}</option>
              </select>
            </label>
          </div>
          <small v-if="selectedEnchant">{{ selectedEnchant.levels[piece.level - 1]?.summary }}</small>
          <details v-if="free" class="tuning" open>
            <summary>额外属性 · {{ current.controls.fields.length }} 项</summary>
            <p class="hint">填写增减量，留空沿用原型。保护类附魔与同类附灵择一，选附灵会清除同类加成。</p>
            <div class="fields">
              <label v-for="f of current.controls.fields" :key="f.id">
                {{ f.title }}{{ f.unit ? " (" + f.unit + ")" : "" }}
                <input v-model="piece.extra.bonuses[f.id]" inputmode="text" :placeholder="f.min + ' 至 ' + f.max" maxlength="5">
              </label>
            </div>
            <button @click="clearExtra">重置外观与自定义属性</button>
          </details>
          <small v-if="extended" class="warn">本件超出常规锻造或附灵范围。再次加工可能覆盖效果，请在存档副本中试装。</small>
          <div class="row name">
            <label>自定义名称<input v-model="piece.name" maxlength="40" :placeholder="current.item.name"></label>
            <input v-model="piece.color" type="color" aria-label="名称颜色" title="自定义名称颜色">
          </div>
          <template v-if="free">
            <div class="row">
              <label>品质前缀<input v-model="piece.extra.quality" maxlength="12" placeholder="如「天工」"></label>
              <label class="check"><input v-model="piece.extra.bold" type="checkbox"> 名称加粗</label>
            </div>
            <label>描述颜色
              <select v-model="piece.extra.accent">
                <option v-for="[k, title] of embellishments" :key="k" :value="k">{{ title }}</option>
              </select>
            </label>
          </template>
          <label>装备描述 · 最多 4 行，每行 60 字
            <textarea v-model="piece.lore" rows="2" placeholder="写下题词或落款，原有技能说明会保留"></textarea>
          </label>
          <small v-if="piece.lore.split('\n').length > 4 || piece.lore.split('\n').some(l => l.length > 60)" class="warn">
            超过行数和字数限制的部分不会写入装备。
          </small>
        </template>
        <p v-else class="hint">从上方选择一件装备，或在筛选结果中随机生成。</p>
      </div>
      <div class="preview">
        <McArmorViewer :slot-styles="visual.armor" :held-weapon="visual.held" :hide-toggles="true" :width="210" :height="238" label="整套试穿" />
        <template v-if="current">
          <div class="tooltip" tabindex="0" aria-label="物品描述预览">
            <div v-for="(line, n) in lines" :key="n">
              <McFormattedText :text="line" :default-color="n === 0 && (piece.name || piece.extra.bold || piece.extra.quality) ? piece.color : '#ffffff'" />
            </div>
          </div>
          <a :href="current.item.url">查看原型攻略 · {{ current.item.name }}</a>
        </template>
      </div>
    </div>
    <p v-if="mismatch" class="warn">试穿的装备有不同职业限制，同一角色可能无法同时激活。</p>
    <p v-if="invalidCount" class="warn">每项发放数量请填写 1 至 64 的整数。</p>
    <p v-if="invalidStat" class="warn">请检查各部位的基础属性，输入 0 到 999.9 之间的数值，最多一位小数。</p>
    <p v-for="msg in invalidBonuses" :key="msg" class="warn">{{ msg }}</p>
    <div class="delivery">
      <strong>单件指令 · 第 {{ selected + 1 }} 项 × {{ row.count }}</strong>
      <template v-if="current">
        <small v-if="current.binding.runtime" class="warn">本件需要配套数据包。请勾选本件，填写有效函数后缀并安装下方导出的 ZIP。单件指令只发物品。</small>
        <div class="row">
          <label>执行位置<select v-model="mode">
            <option value="block">命令方块</option>
            <option value="console">服务器控制台</option>
            <option value="function">函数文件 · @s</option>
          </select></label>
          <label v-if="mode !== 'function'">目标玩家
            <input v-model.trim="target" maxlength="16" :placeholder="mode === 'block' ? '留空为最近玩家 @p' : '必填游戏名'">
          </label>
        </div>
        <small v-if="!command && !invalid" class="warn">请填写游戏名，只能用英文字母、数字和下划线。</small>
        <textarea ref="output" :value="command" rows="3" aria-label="当前装备指令" readonly @focus="output?.select()"></textarea>
        <button class="primary" :disabled="!command" @click="copy">复制当前装备指令</button>
        <small>长指令请勿直接粘贴到聊天栏。</small>
      </template>
      <strong>清单数据包 · 勾选共 {{ total }} 件</strong>
      <div class="row">
        <label>函数名称后缀
          <input v-model.trim="plan.functionName" maxlength="48" placeholder="例如 baihu 或 gift_01" autocomplete="off" spellcheck="false">
        </label>
        <button @click="plan.functionName = 'kit_' + Date.now().toString(36)">生成新后缀</button>
      </div>
      <code v-if="ns" class="function">/function {{ ns }}:give</code>
      <small v-else class="warn">请输入 1 至 48 个小写英文字母、数字、下划线或短横线。</small>
      <div class="row">
        <button class="primary" :disabled="!total || invalid || !ns" @click="download">导出 {{ total }} 件数据包</button>
        <button :disabled="!ns" @click="copyFunction">复制领取指令</button>
      </div>
      <small>不同名称的数据包可共存。领取时仅发给执行函数的玩家，背包放不下的物品可能掉落在地上。</small>
      <span role="status">{{ functionMessage }}</span>
      <span role="status">{{ message }}</span>
    </div>
  </section>
</template>

<style scoped>
.workshop {
  --line: var(--vp-c-divider, #9ba7a94d);
  --tint: color-mix(in srgb, var(--vp-c-accent, #19866c) 9%, transparent);
  --accent: var(--vp-c-accent, #19866c);
  font-size: .92rem;
  line-height: 1.55;
  margin: 1rem 0;
}
.workshop :is(button, input, select, textarea) {
  box-sizing: border-box;
  min-width: 0;
  padding: .48rem .6rem;
  border: 1px solid var(--line);
  border-radius: .55rem;
  color: inherit;
  background: var(--vp-c-bg, #fff);
  font: inherit;
}
.workshop :is(input, select, textarea) { width: 100%; }
.workshop :is(button, select, summary) { cursor: pointer; }
.workshop :disabled { opacity: .48; cursor: not-allowed; }
.workshop :is(button, select, input, textarea):enabled:hover { border-color: var(--accent); }
.workshop button[aria-pressed=true] { background: var(--tint); border-color: var(--accent); color: var(--accent); font-weight: 700; }
.workshop button.primary { color: white; background: #117354; border-color: transparent; }
.workshop label, .group, .controls, .delivery, .preview { display: grid; min-width: 0; gap: .35rem; align-content: start; }
.controls, .preview, .delivery { gap: .8rem; }
.row, .modes { display: flex; flex-wrap: wrap; align-items: center; gap: .45rem; }
.row label, .filters input, .saved button:first-child { flex: 1 1 8rem; }
.saved { margin-block: .6rem; }
.saved button:first-child { text-align: start; overflow-wrap: anywhere; }
.top { justify-content: space-between; }
.library { margin-top: .75rem; }
.library input { flex: 1 1 12rem; }
.workshop label.check { display: flex; align-items: center; flex: none; }
.check input[type=checkbox] { width: auto; }
.fields { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: .6rem; margin-bottom: .75rem; }
.fields label { font-size: .84rem; }
.sets { margin: 0 0 1rem; }
.sets span { padding: .25rem .6rem; border-radius: .5rem; background: var(--tint); }
.workshop details.tuning { margin-top: 0; background: var(--tint); }
.skills .group { margin-top: .65rem; gap: .65rem; }
.skill-list { display: grid; min-width: 0; gap: .35rem; }
.skill-list button { display: grid; gap: .12rem; text-align: start; overflow-wrap: anywhere; }
.skill-list small { font-weight: 400; }
.skills .effect, .workshop details.subpanel {
  margin: 0; padding: .7rem; border: 1px solid var(--line); border-radius: .65rem;
  background: var(--vp-c-bg, #fff);
}
.skills .effect button { padding: .2rem .48rem; }
.skills input, .check input { accent-color: var(--accent); }
.workshop .check input { flex: none; width: 1rem; height: 1rem; }
.workshop summary { font-weight: 600; }
.workshop .filters select { width: auto; }
.workshop .name { align-items: end; }
.workshop input[type=color] { width: 2.65rem; height: 2.5rem; padding: .18rem; }
.workshop .trait { grid-template-columns: 2.2rem minmax(0, 1fr); align-items: center; }
.hint, small { color: var(--vp-c-text-mute, #78828b); font-size: .86rem; }
.warn { color: var(--vp-c-warning, #b66b1a); }
.slots { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: .4rem; margin-bottom: 1rem; }
.slots button { font-weight: 600; }
.inventory { display: grid; gap: .4rem; max-height: 16rem; overflow: auto; padding: .2rem; }
.entry { display: grid; grid-template-columns: 1.35rem minmax(0,1fr) 4.5rem; align-items: center; gap: .55rem; }
.entry input[type=checkbox] { height: 1.1rem; margin: 0; accent-color: var(--accent); }
.entry button { display: flex; text-align: left; gap: .7rem; align-items: center; }
.entry img { width: 2rem; height: 2rem; object-fit: contain; image-rendering: pixelated; pointer-events: none; }
.entry-title { display: grid; min-width: 0; overflow-wrap: anywhere; }
.entry-title small { font-weight: 400; }
.actions { margin: .65rem 0 1rem; }
.function, .delivery span { overflow-wrap: anywhere; white-space: normal; }
.bench { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 1.2rem; }
.preview { grid-template-columns: minmax(0, 1fr); }
@media (min-width: 721px) and (min-height: 840px) {
  .preview { position: sticky; top: 7rem; align-self: start; }
  .preview .tooltip { max-height: min(30rem, 100vh - 32rem); }
}
.preview :deep(.mc-armor-viewer) { margin: 0; flex-direction: column; align-items: center; padding: .6rem; }
.preview :deep(.mc-armor-viewer__panel) { width: 100%; flex: none; min-width: 0; }
.tooltip {
  background: #120e20; color: #fff; border: 2px solid #523285; border-radius: .5rem;
  box-shadow: inset 0 0 0 2px #201337; padding: .8rem; font-size: .81rem; line-height: 1.55;
  overflow-wrap: anywhere; max-height: 32rem; overflow: auto; text-shadow: 1px 1px #000;
}
.tooltip > div { min-height: .75rem; }
.tooltip > div:first-child { font-size: 1rem; margin-bottom: .25rem; }
.delivery, .workshop details { margin-top: 1rem; border: 1px solid var(--line); border-radius: .8rem; padding: .9rem; }
.delivery { background: var(--tint); grid-template-columns: minmax(0, 1fr); }
.workshop textarea { resize: vertical; overflow-wrap: anywhere; }
.delivery textarea, details textarea { font: .8rem/1.5 monospace; }
details textarea { margin-block: .65rem; }
@media (max-width: 720px) {
  .bench { grid-template-columns: minmax(0, 1fr); }
  .slots button { padding-inline: .1rem; }
  .slots { gap: .2rem; }
}
</style>
