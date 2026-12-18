import { ref, shallowRef, watch } from "vue";
import { prefs } from "../preferences.js";

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const prefix = "panling-wiki-";
const media = prefix + "media";
const script = "/service-worker.js";
export const installPrompt = shallowRef<InstallEvent>();
export const standalone = ref(false);
export const online = ref(true);
export const supported = ref(false);
export const status = ref("正在检测");
export const registration = shallowRef<ServiceWorkerRegistration>();
export const waiting = shallowRef<ServiceWorker>();
export const busy = ref(false);
export const installed = ref(false);
export const checking = ref(false);
export const pack = ref({
  version: "", commit: "", commitFull: "", total: 0, bytes: 0, done: 0, error: "",
  state: "empty" as "empty" | "downloading" | "ready" | "paused",
});
export const latestVersion = ref({
  version: "", commit: "", commitFull: "",
});
export const packUpdating = ref(false);
export const updateError = ref("");

export async function fetchLatestVersion() {
  if (import.meta.env.DEV || !online.value) return;
  try {
    const res = await fetch("/offline-index.json", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (typeof data?.version === "string") {
      latestVersion.value = {
        version: data.version,
        commit: typeof data.commit === "string" ? data.commit : "",
        commitFull: typeof data.commitFull === "string" ? data.commitFull : "",
      };
    }
  } catch {
    // 忽略离线或临时网络异常
  }
}

export function packAction(type: "download" | "pause" | "packStatus") {
  const reg = registration.value;
  if (!prefs.offline || !reg?.active) return;
  if (type !== "packStatus" && !standalone.value) return;
  if (type === "download" && (!online.value || reg.installing || reg.waiting)) return;
  reg.active.postMessage({ type });
}

export async function removePack() {
  for (const name of await caches.keys()) {
    if (name.startsWith(prefix + "full-")) await caches.delete(name);
  }
  packAction("packStatus");
}

let lastCheck = 0;
export async function checkUpdate(manual = false) {
  const reg = registration.value;
  if (!reg?.active || !online.value || checking.value || reg.installing || reg.waiting ||
      pack.value.state === "downloading" || (!manual && Date.now() - lastCheck < 3600000)) return;
  checking.value = true;
  updateError.value = "";
  lastCheck = Date.now();
  try {
    await Promise.all([reg.update(), fetchLatestVersion()]);
  } catch {
    updateError.value = "检查更新失败，请稍后重试。";
  } finally {
    checking.value = false;
  }
}

export function applyUpdate() {
  if (!waiting.value || pack.value.state === "downloading") return;
  navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true });
  waiting.value.postMessage({ type: "activate" });
}

export async function clearCache(all = false) {
  for (const name of await caches.keys()) {
    if (name.startsWith(prefix) && (all || (name === media || name.startsWith(prefix + "pages-")))) {
      if (!all && name.startsWith(prefix + "pages-")) {
        const pending = await caches.match("/__panling_pending_migration", { cacheName: name });
        if (pending) {
          for (const source of (await pending.json()).sources) {
            if (source.startsWith(prefix + "core-")) await caches.delete(source);
          }
        }
      }
      await caches.delete(name);
    }
  }
  if (!all && prefs.media) await caches.open(media);
}

export async function cacheInfo() {
  const articleSet = new Set<string>();
  const fileSet = new Set<string>();
  for (const name of await caches.keys()) {
    if (!name.startsWith(prefix) || name.startsWith(prefix + "full-")) continue;
    const cache = await caches.open(name);
    for (const request of await cache.keys()) {
      const path = new URL(request.url).pathname;
      fileSet.add(path);
      if (name.startsWith(prefix + "pages-") && /(?:\/|\.html)$/.test(path)) {
        articleSet.add(path);
      }
    }
  }
  return { articles: [...articleSet], count: fileSet.size };
}

export function visit(path: string, initial = false) {
  const worker = registration.value?.active;
  if (!prefs.offline || !worker || !online.value || pack.value.state === "ready") return;
  const paths = [path];
  // 首次安装时，本页部分资源已在 Service Worker 接管之前加载。
  if (initial && performance.getEntriesByType) {
    for (const entry of performance.getEntriesByType("resource")) {
      const url = new URL(entry.name);
      if (url.origin === location.origin && !url.search && url.pathname.startsWith("/assets/")) {
        paths.push(url.pathname);
      }
    }
  }
  worker.postMessage({ type: "visit", paths });
}

// 同一标签页注销后立即注册，浏览器可能复用旧进程，不会再次触发 install。
async function ensureCore(worker: ServiceWorker) {
  const names = await caches.keys();
  for (const name of names) {
    if (name.startsWith(prefix + "core-") &&
      await caches.match("/other/setting.html", { cacheName: name })) return;
  }
  status.value = "正在恢复离线资源";
  await new Promise<void>((resolve, reject) => {
    const { port1, port2 } = new MessageChannel();
    const timeout = setTimeout(() => {
      port1.close();
      reject();
    }, 15000);
    port1.onmessage = ({ data }) => {
      clearTimeout(timeout);
      port1.close();
      if (data) resolve();
      else reject();
    };
    worker.postMessage({ type: "restore" }, [port2]);
  });
}

function observe(reg: ServiceWorkerRegistration) {
  function updateState() {
    if (registration.value !== reg) return;
    waiting.value = reg.waiting ?? undefined;
    status.value = reg.waiting ? "新版已就绪" : reg.installing ?
      (reg.active ? "正在下载新版" : "正在准备离线资源") :
      reg.active ? "已启用" : "安装失败，请联网后重试";
  }
  function track() {
    const worker = reg.installing;
    let activated = false;
    worker?.addEventListener("statechange", () => {
      if (worker.state === "redundant" && !activated && registration.value === reg) {
        // 失败的安装进程可能在最后一条进度消息送达前就被浏览器回收。
        updateError.value = pack.value.state === "ready" ? "离线包更新失败，已保留旧版。" :
          "本次更新未完成，请稍后重试。";
        packUpdating.value = false;
        packAction("packStatus");
      }
      if (worker.state === "activated") {
        activated = true;
        packAction("packStatus");
        void fetchLatestVersion();
      }
      if (worker.state === "installed") {
        void fetchLatestVersion();
      }
      updateState();
    });
    updateState();
  }
  reg.addEventListener("updatefound", track);
  track();
}

async function configure() {
  if (!supported.value) return;
  busy.value = true;
  try {
    const sw = navigator.serviceWorker;
    const existing = await sw.getRegistration("/");
    const current = existing?.active ?? existing?.waiting ?? existing?.installing;
    if (current && current.scriptURL !== new URL(script, location.origin).href) {
      status.value = "已有其他离线服务，未做更改";
      return;
    }
    if (!prefs.offline) {
      if (existing) await existing.unregister();
      registration.value = waiting.value = undefined;
      pack.value = { ...pack.value, version: "", commit: "", commitFull: "", done: 0, state: "empty", error: "" };
      await clearCache(true);
      status.value = "已关闭";
      return;
    }
    if (prefs.media) await caches.open(media);
    else await caches.delete(media);
    const reg = existing ?? await sw.register(script, { updateViaCache: "none" });
    if (registration.value !== reg) {
      if (reg.active) await ensureCore(reg.active);
      registration.value = reg;
      observe(reg);
      if (reg.active) {
        visit(location.pathname, true);
        packAction("packStatus");
        void checkUpdate();
      }
    }
  } catch {
    status.value = "操作失败，请检查网络与浏览器存储权限";
  } finally {
    busy.value = false;
  }
}

export function setupPwa() {
  const mode = matchMedia("(display-mode: standalone)");
  standalone.value = mode.matches || !!(navigator as Navigator & { standalone?: boolean }).standalone;
  mode.addEventListener?.("change", () => {
    standalone.value = mode.matches;
    packAction("packStatus");
  });
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt.value = event as InstallEvent;
  });
  window.addEventListener("appinstalled", () => {
    installPrompt.value = undefined;
    installed.value = true;
  });
  online.value = navigator.onLine;
  window.addEventListener("online", () => {
    online.value = true;
    if (!registration.value) void configure();
    else {
      registration.value.active?.postMessage({ type: "retryMigration" });
      void checkUpdate();
    }
  });
  window.addEventListener("offline", () => { online.value = false; });

  if (import.meta.env.DEV) {
    status.value = "开发预览，生产构建后可用";
    return;
  }
  supported.value = window.isSecureContext && "serviceWorker" in navigator && "caches" in window;
  if (!supported.value) {
    status.value = "需要 HTTPS 和支持离线存储的浏览器";
    return;
  }
  navigator.serviceWorker.addEventListener("message", (event) => {
    const reg = registration.value;
    if (!reg || event.data?.type !== "pack") return;
    if (event.source === reg.installing || event.source === reg.waiting) {
      packUpdating.value = event.data.state === "downloading";
      if (event.data.error) updateError.value = event.data.error;
      return;
    }
    if (event.source === reg.active) pack.value = event.data;
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) void checkUpdate();
  });
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    visit(location.pathname, true);
    packAction("packStatus");
  });
  watch([() => prefs.offline, () => prefs.media], configure, { immediate: true });
}
