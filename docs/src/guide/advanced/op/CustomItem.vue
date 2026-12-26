<script setup lang="ts">
import { computed, ref, watch } from "vue";
import McTexture from "../../../.vuepress/components/McTexture.vue";
import { texturePreview } from "../../../.vuepress/hdTextures.js";
import gallery from "../../../.vuepress/data/propGallery.json" with { type: "json" };
import { skins, newItem, generate, positions, fits, statuses, attributes, feathers, type Skin } from "./customItem.js";

const plan = ref(newItem());
const result = computed(() => generate(plan.value));
const galleryMode = ref(false);
const query = ref("");
const group = ref("");
const page = ref(0);
const pageSize = 18;
const inspected = ref("");
const notice = ref("");
const copied = ref("");
const imageUrl = (path: string) => "/assets/panling/" + path;
const skinKey = (s: Skin) => s.base + ":" + s.model + ":" + s.color;
const description = (s: Skin) => "minecraft:" + s.base + (s.model ? " · 模型 " + s.model : "") + (s.color ? " · 染色 " + s.color : "");
const folders: Record<string, string> = {
  block: "方块", item: "物品", gui: "界面", entity: "实体", particle: "粒子", mob_effect: "状态",
  painting: "画", models: "模型", misc: "杂项", environment: "环境", colormap: "色图",
};
const folder = (path: string) => folders[path.split("/textures/")[1]?.split("/")[0]] || "其他";
const skinGroup = (skin: Skin) => {
  if (/_helmet$|_chestplate$|_leggings$|_boots$/.test(skin.base)) return "防具";
  if (skin.base.endsWith("_spawn_egg")) return "刷怪蛋";
  if (skin.image.includes("figurine_")) return "玩偶";
  if (skin.model) return "自定义模型";
  return folder(skin.image) === "方块" ? "方块" : "其他物品";
};
const byPath = new Map<string, Skin[]>();
for (const skin of skins) {
  for (const path of skin.sources) {
    if (!byPath.has(path)) byPath.set(path, []);
    byPath.get(path)!.push(skin);
  }
}
const related = computed(() => byPath.get(inspected.value) ?? []);
const galleryRows = gallery.map(path => ({
  path, group: folder(path), name: path.split("/").pop()!, skin: undefined,
  search: [path, ...(byPath.get(path) ?? []).map(s => s.name + " " + s.base + " " + s.search)].join(" ").toLowerCase(),
}));
const itemRows = skins.map(s => ({
  path: s.image, group: skinGroup(s), name: s.name, skin: s,
  search: [s.name, description(s), s.search, s.image].join(" ").toLowerCase(),
}));
const rows = computed(() => galleryMode.value ? galleryRows : itemRows.filter(row => fits(row.skin, plan.value.position)));
const groups = computed(() => [...new Set(rows.value.map(row => row.group))]);
const filtered = computed(() => rows.value.filter(row => (!group.value || row.group === group.value)
  && row.search.includes(query.value.trim().toLowerCase())));
const visible = computed(() => filtered.value.slice(page.value * pageSize, (page.value + 1) * pageSize));
const pages = computed(() => Math.ceil(filtered.value.length / pageSize));
const bag = computed(() => plan.value.position === "inventory");

watch([query, group], () => { page.value = 0; inspected.value = ""; });
watch(galleryMode, resetSearch);
watch(result, () => { copied.value = ""; });
function resetSearch() {
  query.value = group.value = inspected.value = "";
  page.value = 0;
}
function choose(skin: Skin) {
  notice.value = "";
  plan.value.skin = skin;
  galleryMode.value = false;
}
function changePosition() {
  const p = plan.value;
  notice.value = "";
  if (!fits(p.skin, p.position)) {
    p.skin = skins.find(s => fits(s, p.position))!;
    notice.value = "已切换为可穿戴的" + p.skin.name + "，可在上方更换。";
  }
  resetSearch();
}
function example(id: string) {
  const p = newItem();
  p.target = plan.value.target;
  if (id === "bag") {
    p.position = "inventory";
    p.skin = skins.find(s => s.base === "feather")!;
    p.name = "归鸿羽";
    p.lore = "一羽随身，行路如风。";
    p.feather = 5;
    p.attributes = {};
  } else if (id === "boots") {
    p.position = "feet";
    p.skin = skins.find(s => s.base === "diamond_boots")!;
    p.name = "踏云履";
    p.lore = "步履轻盈，落地无声。";
    p.attributes = { movement_speed: 15 };
    p.statuses = { slow_falling: 1 };
  }
  plan.value = p;
  galleryMode.value = false;
  changePosition();
}
function toggle(values: Record<string, number | string>, key: string) {
  if (key in values) delete values[key];
  else values[key] = 1;
}
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    copied.value = text;
  } catch {
    copied.value = "failed";
  }
}
</script>

<template>
  <section class="props" aria-label="自定义物品与道具">
    <div class="row examples">
      <strong>试用示例</strong>
      <button @click="example('hand')">副手 · 听风玉</button>
      <button @click="example('boots')">脚部 · 踏云履</button>
      <button @click="example('bag')">背包 · 归鸿羽</button>
    </div>
    <div class="panel">
      <div class="row spread">
        <strong>1　选择外观</strong>
        <label><input v-model="galleryMode" type="checkbox"> 查看全部贴图</label>
      </div>
      <div class="row">
        <input v-model="query" class="grow" type="search" aria-label="搜索外观" placeholder="中文名、物品 ID 或贴图路径">
        <select v-model="group" aria-label="外观分类">
          <option value="">{{ galleryMode ? "全部贴图" : "全部可领取" }}</option>
          <option v-for="g in groups" :key="g">{{ g }}</option>
        </select>
      </div>
      <small v-if="!galleryMode && ['chest', 'legs', 'feet'].includes(plan.position)">当前只列出对应防具栏可穿戴的外观。切换生效位置可恢复完整列表。</small>
      <div class="tiles">
        <button v-for="row in visible" :key="row.skin ? skinKey(row.skin) : row.path"
          :title="row.skin ? row.name + ' · ' + description(row.skin) : row.path"
          :aria-pressed="row.skin ? skinKey(row.skin) === skinKey(plan.skin) : inspected === row.path"
          @click="row.skin ? choose(row.skin) : inspected = row.path">
          <McTexture v-if="row.skin" class="icon" :src="imageUrl(row.path)" alt="" />
          <img v-else class="raw" :src="texturePreview(imageUrl(row.path))" alt="">
          <span>{{ row.name }}</span>
          <small v-if="!row.skin">{{ byPath.has(row.path) ? "有对应物品" : "仅浏览" }}</small>
        </button>
      </div>
      <div class="row spread">
        <small aria-live="polite">{{ filtered.length }} {{ galleryMode ? "张贴图" : "种外观" }}</small>
        <div v-if="pages > 1" class="row">
          <button :disabled="!page" @click="page--">上一页</button>
          <select v-model="page" aria-label="转到页码">
            <option v-for="n in pages" :key="n" :value="n - 1">{{ n }} / {{ pages }}</option>
          </select>
          <button :disabled="page + 1 >= pages" @click="page++">下一页</button>
        </div>
        <button v-if="!filtered.length" @click="resetSearch">清空筛选</button>
      </div>
      <div v-if="galleryMode && inspected" class="inspect">
        <a :href="imageUrl(inspected)" target="_blank" rel="noopener"><img :src="texturePreview(imageUrl(inspected))" alt="查看原图"></a>
        <div>
          <code>assets/{{ inspected.replace(/^original\//, '') }}</code>
          <button @click="copy('assets/' + inspected.replace(/^original\//, ''))">{{ copied.startsWith('assets/') ? "已复制" : "复制路径" }}</button>
          <small v-if="!related.length">没有独立物品映射，无法用指令单独领取此贴图。</small>
          <div v-else class="links">
            <button v-for="skin in related" :key="skinKey(skin)" :disabled="!fits(skin, plan.position)" @click="choose(skin)">
              {{ fits(skin, plan.position) ? '选用' : '槽位不符' }} · {{ skin.name }} · {{ description(skin) }}
            </button>
          </div>
        </div>
      </div>
      <small v-else-if="galleryMode">点击贴图查看原图和关联物品。仅浏览的贴图不能单独领取。</small>
    </div>

    <div class="panel">
      <strong>2　名称与描述</strong>
      <div class="editor">
        <div class="fields">
          <label>名称<input v-model="plan.titleColor" type="color" aria-label="名称颜色"></label>
          <input v-model="plan.name" aria-label="物品名称" maxlength="48" :placeholder="plan.skin.name">
          <label>描述<input v-model="plan.loreColor" type="color" aria-label="描述颜色"></label>
          <textarea v-model="plan.lore" aria-label="物品描述" maxlength="500" rows="3" placeholder="每行一条描述"></textarea>
          <label><input v-model="plan.showEffects" type="checkbox"> 在描述后附上生效条件和效果</label>
        </div>
        <div class="preview">
          <McTexture :src="imageUrl(plan.skin.image)" class="icon" :alt="plan.skin.name" />
          <div>
            <b :style="{ color: plan.titleColor }">{{ plan.name.trim() || plan.skin.name }}</b>
            <div :style="{ color: plan.loreColor }">{{ plan.lore }}</div>
            <template v-if="plan.showEffects">
              <div v-for="line in result.summary" :key="line">{{ line }}</div>
            </template>
          </div>
        </div>
      </div>
      <small>已选 {{ plan.skin.name }} · {{ description(plan.skin) }}</small>
    </div>

    <div class="panel">
      <strong>3　生效位置与效果</strong>
      <div class="row">
        <button v-for="p in positions" :key="p.id" :aria-pressed="plan.position === p.id"
          @click="plan.position = p.id; changePosition()">{{ p.name }}</button>
      </div>
      <small v-if="notice" role="status">{{ notice }}</small>
      <small v-if="result.hat" class="warn">此物品不能直接穿戴。领取指令只在头部为空时放入，摘下后需重新执行指令才能戴上。</small>
      <template v-if="bag">
        <label class="row">盘灵羽毛被动
          <select v-model="plan.feather">
            <option v-for="(name, i) in feathers" :key="i" :value="i">{{ i > 1 ? '大陆移速 +30% 和 ' : '' }}{{ name }}</option>
          </select>
        </label>
        <small>背包模式暂停手持和防具属性。选用羽毛被动后，原包会将道具视为羽毛，每秒检查一次。</small>
      </template>
      <template v-else>
        <b>物品属性 · 无需循环方块</b>
        <div class="options">
          <div v-for="a in attributes" :key="a.id">
            <label><input type="checkbox" :checked="a.id in plan.attributes" @change="toggle(plan.attributes, a.id)"> {{ a.name }}</label>
            <template v-if="a.id in plan.attributes">
              <input v-model.number="plan.attributes[a.id]" type="number" min="1" :max="a.max" :aria-label="a.name + '加成'">
              {{ a.percent ? '%' : '点' }}
            </template>
          </div>
        </div>
        <small v-if="plan.position === 'either'">任一只手均可生效。双手各持一件时属性叠加，每种状态需要两条检测指令。</small>
      </template>
      <b>持续状态 · 需要循环方块</b>
      <div class="options">
        <div v-for="s in statuses" :key="s.id">
          <label><input type="checkbox" :checked="s.id in plan.statuses" @change="toggle(plan.statuses, s.id)"> {{ s.name }}</label>
          <select v-if="!s.single && s.id in plan.statuses" v-model="plan.statuses[s.id]" :aria-label="s.name + '等级'">
            <option v-for="n in 5" :key="n" :value="n">{{ n }} 级</option>
          </select>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="row spread">
        <strong>4　生成指令</strong>
        <input v-model="plan.target" aria-label="领取玩家" placeholder="玩家名，留空为最近玩家 @p">
      </div>
      <div v-if="result.error" class="warn" role="alert">{{ result.error }}</div>
      <template v-else-if="result.give && result.loops">
        <div class="row spread">
          <b>一次领取 · 脉冲命令方块</b>
          <button class="primary" @click="copy(result.give!)">{{ copied === result.give ? '已复制' : '复制领取指令' }}</button>
        </div>
        <textarea readonly :value="result.give" rows="4" aria-label="领取指令" @focus="($event.target as HTMLTextAreaElement).select()"></textarea>
        <small v-if="!result.loops.length">执行上面这一条即可，无需循环命令方块。</small>
        <template v-else>
          <b>持续检测 · 另放 {{ result.loops.length }} 个循环命令方块</b>
          <small>每个方块粘贴一条，设为「无条件、保持开启」，放在持续加载的区块。适用于所有持有此道具的玩家。</small>
          <div v-for="loop in result.loops" :key="loop.name">
            <div class="row spread">
              {{ loop.name }}
              <button @click="copy(loop.command)">{{ copied === loop.command ? '已复制' : '复制检测指令' }}</button>
            </div>
            <textarea readonly :value="loop.command" rows="3" :aria-label="loop.name" @focus="($event.target as HTMLTextAreaElement).select()"></textarea>
          </div>
        </template>
      </template>
      <small v-if="copied === 'failed'" role="status">无法访问剪贴板，请选中文字手动复制。</small>
    </div>
  </section>
</template>

<style scoped>
.props {
  --line: var(--vp-c-divider, #9ba7a94d);
  --accent: var(--vp-c-accent, #19866c);
  --tint: color-mix(in srgb, var(--accent) 10%, transparent);
  font-size: .92rem;
  line-height: 1.5;
  margin: 1rem 0;
  overflow-wrap: anywhere;
}
.panel, .fields, .options, .tiles, .editor { display: grid; gap: .6rem; min-width: 0; }
.panel { padding: 1rem; border: 1px solid var(--line); border-radius: .9rem; margin-top: .85rem; grid-template-columns: minmax(0,1fr); }
.props strong { font-size: 1.06rem; }
.props small { display: block; color: var(--vp-c-text-mute, #78838b); font-size: .86rem; }
.props :is(button, input:not([type=checkbox]), textarea, select) {
  box-sizing: border-box; min-width: 0; max-width: 100%; border: 1px solid var(--line);
  border-radius: .5rem; font: inherit; color: inherit; background: var(--vp-c-bg, #fff); padding: .4rem .55rem;
}
.props :is(button,select,label,input[type=color]) { cursor: pointer; }
.props :is(button,select,input,textarea):enabled:hover { border-color: var(--accent); }
.props button[aria-pressed=true] { border-color: var(--accent); background: var(--tint); color: var(--accent); }
.props button.primary { background: var(--accent); color: var(--vp-c-white, white); }
.props button:disabled { opacity: .45; cursor: not-allowed; }
.props input[type=checkbox] { accent-color: var(--accent); margin: 0; vertical-align: middle; }
.props input[type=color] { padding: .1rem; width: 2.2rem; }
.props input[type=number] { width: 4.5rem; }
.props textarea { resize: vertical; width: 100%; }
.props textarea[readonly] { font: .82rem/1.45 monospace; overflow-wrap: anywhere; }
.row, .options > div, .fields label, .inspect { display: flex; align-items: center; flex-wrap: wrap; gap: .45rem; }
.spread, .fields label { justify-content: space-between; }
.grow, .inspect > div { flex: 1 1 12rem; min-width: 0; }
.tiles { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: .35rem; }
.tiles button { padding: .35rem; font-size: .8rem; }
.tiles :is(span,small) { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .78rem; }
.props :is(.icon,.raw) { display: block; margin: .1rem auto; width: 2.5rem; height: 2.5rem; object-fit: cover; object-position: top; image-rendering: pixelated; }
.props .raw { object-fit: contain; object-position: center; }
.inspect img { display: block; width: 8rem; height: 8rem; object-fit: contain; image-rendering: pixelated; }
.inspect code { white-space: normal; user-select: all; }
.links { max-height: 10rem; overflow: auto; }
.links button { margin: .2rem; font-size: .8rem; }
.editor { grid-template-columns: repeat(2, minmax(0,1fr)); }
.fields label:last-child { justify-content: flex-start; }
.preview {
  display: flex; align-items: flex-start; gap: .85rem; padding: 1rem; background: #160e21;
  border: 2px solid #633993; border-radius: .6rem; color: #55ff55; white-space: pre-wrap;
}
.preview .icon { margin: 0; width: 3.75rem; height: 3.75rem; flex: none; }
.preview b { font-size: 1.05rem; }
.options { grid-template-columns: repeat(auto-fit,minmax(min(100%,12rem),1fr)); gap: .3rem; }
.options > div { min-height: 2.3rem; background: var(--tint); border-radius: .5rem; padding: .25rem .5rem; }
.options label { flex: 1; }
.props .warn { color: var(--vp-c-warning, #b86108); }
@media (max-width: 640px) {
  .editor { grid-template-columns: minmax(0,1fr); }
  .tiles { grid-template-columns: repeat(3,minmax(0,1fr)); }
  .panel { padding: .65rem; }
  .examples strong { width: 100%; }
}
</style>
