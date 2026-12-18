<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { prefs } from "../preferences.js";
import {
  busy, cacheInfo, clearCache, installPrompt, online, registration,
  standalone, status, supported, waiting,
  installed, pack, packAction, removePack, packUpdating, checking, checkUpdate, applyUpdate, updateError,
  latestVersion, fetchLatestVersion,
} from "../pwa/client.js";

declare const __APP_COMMIT__: string;
declare const __APP_COMMIT_FULL__: string;

const REPO_COMMIT_BASE = "https://github.com/mon030/PANLING/commit/";
const appCommit = typeof __APP_COMMIT__ === "string" ? __APP_COMMIT__ : "";
const appCommitFull = typeof __APP_COMMIT_FULL__ === "string" ? __APP_COMMIT_FULL__ : "";
const commitHref = (full: string, short: string) => {
  const sha = full || short;
  return /^[0-9a-f]{7,40}$/i.test(sha) ? REPO_COMMIT_BASE + sha : "";
};

const message = ref("");
const info = ref({ articles: [] as string[], count: 0 });
const pending = ref(false);
const reload = () => location.reload();
const downloading = computed(() => pack.value.state === "downloading");
const locked = computed(() => busy.value || pending.value || checking.value || downloading.value || packUpdating.value);
const size = computed(() => (pack.value.bytes / 1024 / 1024).toFixed(1));
const showPwaVersions = computed(() => standalone.value || installed.value);
const installedCommit = computed(() => pack.value.commit || appCommit);
const installedCommitFull = computed(() => pack.value.commitFull || (pack.value.commit ? "" : appCommitFull));
const hasNewCommit = computed(() =>
  Boolean(latestVersion.value.commit && installedCommit.value && latestVersion.value.commit !== installedCommit.value),
);
onMounted(() => {
  packAction("packStatus");
  void fetchLatestVersion();
});

async function run(action: () => Promise<void>) {
  message.value = "";
  pending.value = true;
  try {
    await action();
  } catch {
    message.value = "未能完成操作，请检查网络和浏览器权限后重试。";
  } finally {
    pending.value = false;
  }
}

async function install() {
  const prompt = installPrompt.value;
  if (!prompt) return;
  installPrompt.value = undefined;
  await prompt.prompt();
  const { outcome } = await prompt.userChoice;
  message.value = outcome === "accepted" ? "已提交安装请求。" : "已取消安装。";
}

async function refresh() {
  info.value = await cacheInfo();
}

watch([status, busy], () => {
  if (supported.value && !busy.value) void run(refresh);
}, { immediate: true });

async function clear() {
  if (!confirm("清除读过的攻略和图鉴缓存？首页、设置页和个人偏好会保留。")) return;
  await clearCache();
  await refresh();
  message.value = "已清除阅读缓存。";
}

async function manualCheck() {
  await checkUpdate(true);
  if (!updateError.value && !registration.value?.installing && !waiting.value) {
    message.value = "已是最新版本。";
  }
}

async function deletePack() {
  if (confirm("删除完整离线包？按需保存的阅读缓存会保留。")) await removePack();
}

function toggleOffline(event: Event) {
  const input = event.target as HTMLInputElement;
  if (!input.checked && !confirm("关闭离线阅读并删除本站攻略的全部离线缓存？已安装的应用和个人偏好会保留。")) {
    input.checked = true;
    return;
  }
  prefs.offline = input.checked;
}
</script>

<template>
  <div class="pl-settings">
    <div class="app-info">
      <img src="/assets/icon/chrome-192.png" alt="" width="48" height="48">
      <div><strong>盘灵古域攻略站</strong>
        <small aria-live="polite">{{ online ? "在线" : "离线" }} · {{ standalone ? "独立应用" : installed ? "已安装，请从应用图标打开" : "浏览器访问" }}</small>
      </div>
      <button v-if="installPrompt && !standalone && !installed" :disabled="pending" type="button" @click="run(install)">安装应用</button>
    </div>
    <div v-if="appCommit || showPwaVersions" class="version-info">
      <div class="version-row">
        <span>当前网页版本</span>
        <a v-if="commitHref(appCommitFull, appCommit)" :href="commitHref(appCommitFull, appCommit)" target="_blank" rel="noopener noreferrer"><code>{{ appCommit }}</code></a>
        <code v-else>{{ appCommit || "未知" }}</code>
      </div>
      <template v-if="showPwaVersions">
        <div class="version-row">
          <span>已安装版本</span>
          <a v-if="commitHref(installedCommitFull, installedCommit)" :href="commitHref(installedCommitFull, installedCommit)" target="_blank" rel="noopener noreferrer"><code>{{ installedCommit }}</code></a>
          <code v-else>{{ installedCommit || "未知" }}</code>
        </div>
        <div class="version-row">
          <span>最新版本</span>
          <span v-if="checking">正在检查…</span>
          <span v-else-if="latestVersion.commit" class="version-latest">
            <a v-if="commitHref(latestVersion.commitFull, latestVersion.commit)" :href="commitHref(latestVersion.commitFull, latestVersion.commit)" target="_blank" rel="noopener noreferrer"><code>{{ latestVersion.commit }}</code></a>
            <code v-else>{{ latestVersion.commit }}</code>
            <small :class="{ 'is-update': hasNewCommit }">{{ hasNewCommit ? "有新版本" : "已是最新" }}</small>
          </span>
          <small v-else>{{ online ? "未获取" : "离线未检查" }}</small>
        </div>
      </template>
    </div>
    <details>
      <summary>如何安装或卸载应用？</summary>
      <p>在 Chrome 或 Edge 中，点击安装按钮或在浏览器菜单中选择「安装应用」。iPhone 和 iPad 请用 Safari 打开本站，选择「分享」→「添加到主屏幕」。</p>
      <p>安装入口由浏览器提供。如果已安装、正在使用隐私模式或浏览器不支持，可能看不到按钮。卸载请使用设备或浏览器的应用管理菜单。</p>
    </details>

    <label>
      <span>离线阅读<small aria-live="polite">{{ status }}</small></span>
      <input type="checkbox" role="switch" :disabled="!supported || locked"
        :checked="supported && prefs.offline" @change="toggleOffline">
    </label>
    <template v-if="supported && prefs.offline">
      <label>缓存图鉴图片与模型
        <input v-model="prefs.media" type="checkbox" role="switch" :disabled="busy || pending">
      </label>
      <small>自动保存首页、设置页和读过的攻略。图片开关和「清除阅读缓存」不影响完整离线包。</small>
      <section v-if="standalone && pack.total" class="offline-pack" aria-label="完整离线包">
        <strong>完整离线包 · 约 {{ size }} MiB</strong>
        <small>包含本站页面、图片、模型、音乐和配音。评论、外部搜索和外链仍需联网。</small>
        <small>新版自动同步变动文件，完成后切换。更新期间需额外存储空间。</small>
        <div v-if="downloading || pack.state === 'paused'">
          <progress aria-label="全站下载进度" :value="pack.done" :max="pack.total" />
          {{ pack.done }} / {{ pack.total }} 个文件
        </div>
        <span v-if="pack.state === 'ready'">已下载全部内容 · {{ pack.total }} 个文件</span>
        <small v-if="pack.error" role="status">{{ pack.error }}</small>
        <div class="actions">
          <button v-if="downloading" type="button" @click="packAction('pause')">暂停下载</button>
          <button v-else-if="pack.state !== 'ready'" type="button" :disabled="locked || !online || !!waiting || !!registration?.installing"
            @click="packAction('download')">{{ pack.done ? "继续下载" : "下载全部内容" }}</button>
          <button v-if="!downloading && pack.done" type="button" :disabled="locked || !!waiting" @click="run(deletePack)">删除离线包</button>
        </div>
      </section>
      <small v-else-if="!standalone">安装后从应用图标打开，即可下载全部内容。</small>
      <small>打开站点时自动检查更新，新版就绪后在页面内提示。</small>
      <div class="actions">
        <button v-if="waiting" type="button" @click="applyUpdate">更新并刷新</button>
        <button v-else-if="registration" type="button" :disabled="locked || !online || !!registration.installing" @click="run(manualCheck)">{{ checking ? "正在检查…" : "检查更新" }}</button>
        <button v-else type="button" :disabled="busy || !online" @click="reload">重新加载</button>
        <button type="button" :disabled="locked" @click="run(refresh)">刷新统计</button>
        <button type="button" :disabled="locked || !info.count" @click="run(clear)">清除阅读缓存</button>
      </div>
      <small v-if="packUpdating" role="status">正在同步离线包…</small>
      <small v-if="updateError" role="status">{{ updateError }}</small>
      <details>
        <summary>阅读缓存 · {{ info.articles.length }} 篇攻略，共 {{ info.count }} 个文件</summary>
        <small v-if="!info.articles.length">联网阅读攻略后，点击「刷新统计」查看。</small>
        <ul v-else>
          <li v-for="path in info.articles" :key="path"><a :href="path">{{ decodeURI(path) }}</a></li>
        </ul>
      </details>
    </template>
    <p v-if="message" role="status">{{ message }}</p>
  </div>
</template>

<style scoped>
.app-info {
  display: flex;
  gap: 0.85rem;
  align-items: center;
  flex-wrap: wrap;
}
.app-info div { flex: 1 1 auto; }
.app-info img { border-radius: 12px; }
.version-info {
  display: grid;
  gap: 0.35rem;
  padding: 0.7rem 0.9rem;
  background: var(--vp-c-bg-alt);
  border-radius: 10px;
  font-size: 0.92rem;
}
.version-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.version-latest {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}
.version-latest .is-update {
  color: #b64027;
  font-weight: 600;
}
.actions { display: flex; gap: 0.6rem; flex-wrap: wrap; }
.offline-pack { display: grid; gap: 0.5rem; padding: 1rem; background: var(--vp-c-bg-alt); border-radius: 10px; }
.offline-pack progress { width: 100%; accent-color: #b64027; }
summary { cursor: pointer; }
ul { max-height: 16rem; overflow: auto; overflow-wrap: anywhere; }
</style>
