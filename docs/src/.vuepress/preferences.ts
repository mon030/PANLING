import { computed, onMounted, reactive, ref, watch } from "vue";
import { mapViews, type MapView } from "./blueMap.js";

const key = "panling:preferences";
const tabKey = "VUEPRESS_TAB_STORE";
const WENKAI_CSS_ID = "pl-font-wenkai";
const WENKAI_CSS_HREF = "https://cdn.jsdelivr.net/npm/lxgw-wenkai-screen-webfont@1.7.0/style.min.css";

function ensureWenkaiFont() {
  if (typeof document === "undefined" || document.getElementById(WENKAI_CSS_ID)) return;
  const link = document.createElement("link");
  link.id = WENKAI_CSS_ID;
  link.rel = "stylesheet";
  link.href = WENKAI_CSS_HREF;
  link.crossOrigin = "anonymous";
  document.head.appendChild(link);
}

export const defaults = {
  language: "auto" as "auto" | "zh-CN" | "zh-TW",
  font: "default" as "default" | "serif" | "wenkai",
  size: "标准",
  spacing: "标准",
  wide: false,
  advancedTips: false,
  readingAchievements: true,
  blueMap: false,
  mapView: "free" as MapView,
  hdTextures: false,
  comments: true,
  metadata: true,
  pageNav: true,
  backToTop: true,
  reducedMotion: false,
  rotate: true,
  fireworks: true,
  level: 50,
  enchant: true,
  breakdown: false,
  offline: true,
  media: true,
};
export const prefs = reactive({ ...defaults });
export const storageError = ref(false);

// 服务端和首次水合均使用普通显示，挂载后再读取本机的显示偏好。
export function useAdvancedTips() {
  const mounted = ref(false);
  onMounted(() => { mounted.value = true; });
  return computed(() => mounted.value && prefs.advancedTips);
}

function read(key: string) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "{}");
    if (value && typeof value === "object" && !Array.isArray(value)) return value;
  } catch {
    storageError.value = true;
  }
  return {};
}

function write(key: string, data: object) {
  try {
    const newValue = JSON.stringify(data);
    const oldValue = localStorage.getItem(key);
    if (oldValue === newValue) return;
    localStorage.setItem(key, newValue);
    // 通知当前标签页中已经挂载的 VuePress Tabs。
    if (key === tabKey) {
      window.dispatchEvent(new StorageEvent("storage", { key, oldValue, newValue, storageArea: localStorage }));
    }
  } catch {
    storageError.value = true;
  }
}

export function readTabs() {
  const { Races = "", Jobs = "" } = read(tabKey);
  return { Races, Jobs };
}

export function saveTabs(tabs: ReturnType<typeof readTabs>) {
  write(tabKey, { ...read(tabKey), ...tabs });
}

function loadPreferences() {
  const saved = read(key);
  for (const [name, fallback] of Object.entries(defaults)) {
    if (typeof saved[name] !== typeof fallback) saved[name] = fallback;
    Object.assign(prefs, { [name]: saved[name] });
  }
  if (!["auto", "zh-CN", "zh-TW"].includes(prefs.language)) prefs.language = defaults.language;
  if (!Object.hasOwn(mapViews, prefs.mapView)) prefs.mapView = defaults.mapView;
  if (!["default", "serif", "wenkai"].includes(prefs.font)) prefs.font = defaults.font;
  if (!["小", "标准", "大", "特大"].includes(prefs.size)) prefs.size = defaults.size;
  if (!["紧凑", "标准", "宽松"].includes(prefs.spacing)) prefs.spacing = defaults.spacing;
  if (!Number.isInteger(prefs.level) || prefs.level < 0 || prefs.level > 100) prefs.level = defaults.level;
}

export function setupPreferences() {
  loadPreferences();
  window.addEventListener("storage", (event) => {
    if (event.key === key) loadPreferences();
  });
  watch(prefs, () => {
    const root = document.documentElement;
    if (prefs.font === "default") delete root.dataset.plFont;
    else root.dataset.plFont = prefs.font;
    if (prefs.font === "wenkai") ensureWenkaiFont();
    root.style.setProperty("--pl-size", ({ 小: "90%", 标准: "100%", 大: "112%", 特大: "125%" })[prefs.size]);
    root.style.setProperty("--pl-spacing", ({ 紧凑: "1.45", 标准: "1.75", 宽松: "2.1" })[prefs.spacing]);
    root.classList.toggle("pl-wide", prefs.wide);
    root.classList.toggle("pl-advanced-tips", prefs.advancedTips);
    root.classList.toggle("pl-hide-comments", !prefs.comments);
    root.classList.toggle("pl-hide-meta", !prefs.metadata);
    root.classList.toggle("pl-hide-nav", !prefs.pageNav);
    root.classList.toggle("pl-hide-top", !prefs.backToTop);
    root.classList.toggle("pl-reduce-motion", prefs.reducedMotion);
    write(key, prefs);
  }, { immediate: true });
}
