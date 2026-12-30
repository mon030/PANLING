<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, reactive, ref, watch } from "vue";
import { defaults, prefs, readTabs, saveTabs, storageError } from "../preferences.js";
import { mapViews } from "../blueMap.js";
import McMapLink from "./McMapLink.vue";

defineProps<{ section: "reading" | "player" | "preview" }>();

const SCHEME_KEY = "vuepress-theme-hope-scheme";
type Scheme = "auto" | "light" | "dark";

function readScheme(): Scheme {
  try {
    const value = localStorage.getItem(SCHEME_KEY);
    if (value === "light" || value === "dark" || value === "auto") return value;
  } catch {
    storageError.value = true;
  }
  return "auto";
}

function writeScheme(value: Scheme) {
  try {
    const oldValue = localStorage.getItem(SCHEME_KEY);
    if (oldValue !== value) {
      localStorage.setItem(SCHEME_KEY, value);
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: SCHEME_KEY,
          oldValue,
          newValue: value,
          storageArea: localStorage,
        }),
      );
    }
  } catch {
    storageError.value = true;
  }
  const dark = value === "dark" || (value === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

const scheme = ref<Scheme>(readScheme());
watch(scheme, (value) => writeScheme(value));

function syncScheme() {
  const current = readScheme();
  if (scheme.value !== current) scheme.value = current;
}

onMounted(() => {
  window.addEventListener("storage", syncScheme);
  window.addEventListener("vueuse-storage", syncScheme);
});

onUnmounted(() => {
  window.removeEventListener("storage", syncScheme);
  window.removeEventListener("vueuse-storage", syncScheme);
});

const tabs = reactive(readTabs());
const reading = [
  ["wide", "加宽桌面正文"],
  ["comments", "显示评论区"],
  ["metadata", "显示页末编辑和更新信息"],
  ["pageNav", "显示上一篇与下一篇"],
  ["backToTop", "显示返回顶部按钮"],
] as const;

async function reset() {
  if (!confirm("恢复阅读、角色和图鉴的默认设置？离线缓存和应用设置将保留。")) return;
  Object.assign(prefs, defaults, { offline: prefs.offline, media: prefs.media });
  scheme.value = "auto";
  saveTabs({ Races: "", Jobs: "" });
  await nextTick();
  location.reload();
}
</script>

<template>
  <div class="pl-settings">
    <template v-if="section === 'reading'">
      <p v-if="storageError" role="alert">浏览器限制了本地存储，部分更改可能无法保留。</p>
      <label>外观
        <select v-model="scheme">
          <option value="auto">跟随系统</option><option value="light">浅色</option><option value="dark">深色</option>
        </select>
      </label>
      <label>
        <span>文字简繁<small>刷新页面后完全生效</small></span>
        <select v-model="prefs.language" aria-label="文字简繁">
          <option value="auto">自动选择</option>
          <option value="zh-CN" data-no-zh-convert>简体中文</option>
          <option value="zh-TW" data-no-zh-convert>繁體中文</option>
        </select>
      </label>
      <label>
        <span>阅读字体<small>部分字体需要下载，加载可能需要一些时间。</small></span>
        <select v-model="prefs.font" aria-label="阅读字体">
          <option value="default">系统黑体（默认）</option>
          <option value="serif">经典宋体</option>
          <option value="wenkai">霞鹜文楷</option>
        </select>
      </label>
      <label>正文字号
        <select v-model="prefs.size"><option v-for="size in ['小', '标准', '大', '特大']" :key="size" :value="size">{{ size }}</option></select>
      </label>
      <label>段落行距
        <select v-model="prefs.spacing"><option v-for="spacing in ['紧凑', '标准', '宽松']" :key="spacing" :value="spacing">{{ spacing }}</option></select>
      </label>
      <label>
        <span>攻略成就提示<small>浏览与游戏成就对应的攻略时，在右上角展示原版提示。每项成就只提示一次，不改变角色进度。</small></span>
        <input v-model="prefs.readingAchievements" type="checkbox" role="switch" aria-label="攻略成就提示">
      </label>
      <label>
        <span>高级提示<small>显示内部 ID、触发详情和资源路径，支持复制物品、进度、音效及 NPC 传送与生成指令。</small></span>
        <input v-model="prefs.advancedTips" type="checkbox" role="switch" aria-label="高级提示">
      </label>
      <label>
        <span>用 3D 地图打开坐标<small>开启后，点击攻略地名可在新标签页打开云·盘灵。</small></span>
        <input v-model="prefs.blueMap" type="checkbox" role="switch" aria-label="用 3D 地图打开坐标">
      </label>
      <template v-if="prefs.blueMap">
        <label>预览视角
          <select v-model="prefs.mapView" aria-label="预览视角">
            <option v-for="(name, view) in mapViews" :key="view" :value="view">{{ name }}</option>
          </select>
        </label>
        <small>试试看，点击<McMapLink loc-id="ImperialCity">皇城</McMapLink>预览当前视角。</small>
      </template>
      <label v-for="[key, name] in reading" :key="key">
        {{ name }}<input v-model="prefs[key]" type="checkbox" role="switch">
      </label>
      <small>隐藏评论区只影响显示，评论服务仍可能加载。</small>
    </template>

    <template v-else-if="section === 'player'">
      <label>种族
        <select v-model="tabs.Races" @change="saveTabs(tabs)">
          <option value="">页面默认</option>
          <option v-for="race in ['人族', '仙族', '神族', '妖族', '战神族']" :key="race" :value="race">{{ race }}</option>
        </select>
      </label>
      <label>职业
        <select v-model="tabs.Jobs" @change="saveTabs(tabs)">
          <option value="">页面默认</option>
          <option v-for="job in ['战士', '弓箭手', '炼丹师']" :key="job" :value="job">{{ job }}</option>
        </select>
      </label>
      <label>计算器初始等级
        <select v-model="prefs.level"><option v-for="n in 11" :key="n" :value="(n - 1) * 10">{{ (n - 1) * 10 }} 级</option></select>
      </label>
      <label>默认启用附灵<input v-model="prefs.enchant" type="checkbox" role="switch"></label>
      <label>默认展开部位明细<input v-model="prefs.breakdown" type="checkbox" role="switch"></label>
    </template>

    <template v-else-if="section === 'preview'">
      <label>
        <span>高清材质<small><slot name="textures" /></small></span>
        <input v-model="prefs.hdTextures" type="checkbox" role="switch" aria-label="高清材质">
      </label>
      <div class="texture-preview">
        <McTexture src="/assets/panling/minecraft/textures/item/diamond_chestplate.png" alt="九黎战铠" no-view />
        <McTexture src="/assets/panling/minecraft/textures/item/bread.png" alt="包子" no-view />
        <McTexture src="/assets/panling/minecraft/textures/item/brick.png" alt="古老的长生锁" no-view />
        <small aria-live="polite">{{ prefs.hdTextures ? "高清" : "原版" }}预览</small>
      </div>
      <label>减少动态效果<input v-model="prefs.reducedMotion" type="checkbox" role="switch"></label>
      <label>自动旋转装备与物品模型<input v-model="prefs.rotate" :disabled="prefs.reducedMotion" type="checkbox" role="switch"></label>
      <label>自动播放并循环烟花<input v-model="prefs.fireworks" :disabled="prefs.reducedMotion" type="checkbox" role="switch"></label>
      <small>减少动态效果会缩短页面过渡，并暂停模型和烟花的自动播放。仍可在图鉴中手动操作。</small>
      <button type="button" @click="reset">恢复阅读、角色与图鉴默认设置</button>
    </template>
  </div>
</template>

<style scoped>
.texture-preview {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  flex-wrap: wrap;
}
.texture-preview img {
  width: 64px;
  height: 64px;
  image-rendering: pixelated;
}
</style>
