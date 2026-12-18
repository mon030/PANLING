// CORE、PACK 与 ASYNC 由 VuePress 在构建结束时注入。
const VERSION = PACK.version;
const ASYNC_MAP = typeof ASYNC !== "undefined" ? ASYNC : {};
const prefix = "panling-wiki-";
const core = prefix + "core-" + VERSION;
const pages = prefix + "pages-" + VERSION;
const media = prefix + "media";
const packPrefix = prefix + "full-";
const full = packPrefix + VERSION;
const indexPath = "/offline-index.json";
const pendingPath = "/__panling_pending_migration";
let retryJob;
let job;
let controller;
let done = 0;

// 清单最后写入。暂停、断网或更新失败时，半成品不会接管请求。
async function complete(name) {
  return !!await caches.match(indexPath, { cacheName: name });
}

async function notify(state, error = "") {
  const message = { type: "pack", ...PACK, state, done, error };
  for (const client of await self.clients.matchAll({ type: "window", includeUncontrolled: true })) {
    client.postMessage(message);
  }
}

function verifyHtml(data, response, revision) {
  if (!/text\/html/i.test(response.headers.get("Content-Type") || "")) return false;
  const html = new TextDecoder().decode(data);
  if (!/<\/html>\s*$/i.test(html)) return false;
  const contentPattern = new RegExp(`\\bcontent\\s*=\\s*(?:["']${revision}["']|${revision}(?=[\\s/>]))`, "i");
  for (const tag of html.matchAll(/<meta\b[^>]*>/gi)) {
    const meta = tag[0];
    if (/\bname\s*=\s*(?:["']panling-rev["']|panling-rev(?=[\s/>]))/i.test(meta) && contentPattern.test(meta)) {
      return true;
    }
  }
  return false;
}

async function toCleanResponse(response) {
  if (!response.redirected) return response;
  const data = await response.arrayBuffer();
  const headers = new Headers(response.headers);
  headers.delete("content-encoding");
  headers.delete("vary");
  headers.set("content-length", String(data.byteLength));
  return new Response(data, { status: response.status, statusText: response.statusText, headers });
}

function pageCandidates(path) {
  if (isPage(path)) return [path];
  if (/\/[^/]+\.[^/]+$/.test(path)) return [path];
  return [path, path + ".html", path + "/"];
}

async function matchCached(path, options, navigate = false) {
  const candidates = navigate ? pageCandidates(path) : [path];
  for (const candidate of candidates) {
    const hit = await caches.match(candidate, options);
    if (hit) return hit;
  }
}

async function matchInCache(cache, path, navigate = false) {
  const candidates = navigate ? pageCandidates(path) : [path];
  for (const candidate of candidates) {
    const hit = await cache.match(candidate);
    if (hit) return hit;
  }
}

async function readFile(path, revision, signal) {
  const response = await fetch(path, { cache: "no-store", signal });
  if (response.status !== 200 || new URL(response.url).origin !== self.location.origin ||
      /no-store/i.test(response.headers.get("Cache-Control") || "")) {
    throw new Error("无法下载 " + path);
  }
  const data = await response.arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  const hash = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
  if (hash !== revision && !(isPage(path) && verifyHtml(data, response, revision))) {
    throw new Error("文件版本不一致，请检查更新后重试。");
  }
  // 静态托管可能把 .html 重定向到无扩展名地址，离线导航需返回非重定向响应。
  const headers = new Headers(response.headers);
  headers.delete("content-encoding");
  headers.delete("vary");
  headers.set("content-length", String(data.byteLength));
  return new Response(data, { headers });
}

async function download(previous) {
  controller = new AbortController();
  const { signal } = controller;
  done = 0;
  await notify("downloading");
  const response = await fetch(indexPath, { cache: "no-store", signal });
  if (!response.ok) throw new Error("离线清单加载失败。");
  const index = await response.json();
  if (index.version !== VERSION || Object.keys(index.files).length !== PACK.total) {
    throw new Error("发现新版本，请先检查更新。");
  }
  const cache = await caches.open(full);
  const existing = new Set((await cache.keys()).map((key) => new URL(key.url).pathname));
  const old = previous && await caches.open(previous);
  const oldIndex = old && await (await old.match(indexPath)).json();
  const tasks = Object.entries(index.files).filter(([path]) => !existing.has(path));
  done = PACK.total - tasks.length;
  let next = 0;
  async function consume() {
    while (next < tasks.length && !signal.aborted) {
      const [path, revision] = tasks[next++];
      if (!path.startsWith("/") || new URL(path, self.location.origin).origin !== self.location.origin) {
        throw new Error("无效的站内地址。");
      }
      const reused = oldIndex?.files[path] === revision && await old.match(path);
      const file = reused || await readFile(path, revision, signal);
      await cache.put(path, file);
      if (++done % 25 === 0) await notify("downloading");
    }
  }
  const workers = Array.from({ length: 6 }, consume);
  try {
    await Promise.all(workers);
    signal.throwIfAborted();
    if (done !== PACK.total) throw new Error("离线包不完整。");
    await cache.put(indexPath, Response.json(index));
  } catch (error) {
    controller.abort();
    await Promise.allSettled(workers);
    throw error;
  }
}

function startDownload(previous) {
  if (job) return job;
  job = download(previous).then(() => notify("ready")).catch(async (error) => {
    const reason = error.name === "QuotaExceededError" ? "存储空间不足。" :
      error.name === "AbortError" ? "已暂停。" : "下载中断，可继续下载。";
    await notify("paused", previous ? "离线包更新失败，已保留旧版。" :
      error.constructor === Error ? error.message : reason);
    if (previous) {
      await caches.delete(full);
      throw error;
    }
  }).finally(() => { job = controller = undefined; });
  return job;
}

const isPage = (path) => path.endsWith("/") || path.endsWith(".html");
const isBundle = (path) => /^\/assets\/[^/]+\.(js|css)$/.test(path);
const isMedia = (path) =>
  /^\/(assets|images|icons)\/.+\.(png|webp|jpg|jpeg|gif|svg|avif|json)$/i.test(path);

async function cacheCore() {
  const cache = await caches.open(core);
  await Promise.all(CORE.map(async (path) => {
    const response = await fetch(new Request(path, { cache: "reload" }));
    if (!response.ok || new URL(response.url).origin !== self.location.origin) {
      throw new Error("无法缓存核心资源 " + path);
    }
    await cache.put(path, await toCleanResponse(response));
  }));
}

// 收集旧版按需阅读缓存中的已读攻略路径，升级时重新拉取配套的新版 HTML 与脚本依赖。
async function collectPreviousVisitedPages() {
  const visitedPages = new Set();
  let hadItemCommands = false;
  for (const name of await caches.keys()) {
    if (!name.startsWith(prefix + "pages-") || name === pages) continue;
    const oldCache = await caches.open(name);
    for (const req of await oldCache.keys()) {
      const pathname = new URL(req.url).pathname.replace(/\/index\.html$/, "/");
      if (isPage(pathname) && !CORE.includes(pathname)) {
        visitedPages.add(pathname);
      } else if (/^\/assets\/itemCommands-[\w-]+\.js$/.test(pathname)) {
        hadItemCommands = true;
      }
    }
  }
  return { visitedPages: [...visitedPages], hadItemCommands };
}

// 成套缓存单篇攻略 HTML 及其直接/传递依赖的当前版本 JS、CSS 与异步组件包。
async function cachePageAndDeps(pagesCache, rawPath, options = {}) {
  const { reload = false, includeItemCommands = false } = options;
  const path = rawPath.replace(/\/index\.html$/, "/");
  if (CORE.includes(path) || !isPage(path)) return;

  let html = "";
  let htmlResponse;
  const existingPage = !reload && await pagesCache.match(path);
  if (existingPage) {
    html = await existingPage.text();
  } else {
    const response = await fetch(reload ? new Request(path, { cache: "reload" }) : path);
    if (reload && response.status === 404) return;
    if (!response.ok || new URL(response.url).origin !== self.location.origin ||
        response.headers.get("Cache-Control")?.includes("no-store")) {
      throw new Error("无法缓存页面 " + path);
    }
    const clean = await toCleanResponse(response);
    html = await clean.clone().text();
    htmlResponse = clean;
  }

  const queue = [];
  const seen = new Set(CORE);
  for (const m of html.matchAll(/(?:href|src)=["'](\/assets\/[^"'?]+\.(?:js|css))["']/g)) {
    if (!seen.has(m[1])) queue.push(m[1]);
  }

  while (queue.length > 0) {
    const assetPath = queue.shift();
    if (!assetPath || seen.has(assetPath)) continue;
    seen.add(assetPath);

    let code = "";
    const existingAsset = !reload && await pagesCache.match(assetPath);
    if (existingAsset) {
      if (assetPath.endsWith(".js")) code = await existingAsset.text();
    } else {
      const res = await fetch(reload ? new Request(assetPath, { cache: "reload" }) : assetPath);
      if (!res.ok || res.redirected || res.headers.get("Cache-Control")?.includes("no-store")) {
        throw new Error("无法缓存脚本资源 " + assetPath);
      }
      if (assetPath.endsWith(".js")) code = await res.clone().text();
      await pagesCache.put(assetPath, res);
    }

    if (code && !/^\/assets\/app-[\w-]+\.js$/.test(assetPath)) {
      for (const m of code.matchAll(/(?:from|import)\s*\(?["'`]\.\/([^"'`]+\.(?:js|css))["'`]/g)) {
        const dep = "/assets/" + m[1];
        if (!seen.has(dep)) queue.push(dep);
      }
      for (const m of code.matchAll(/["'`]assets\/([^"'`]+\.(?:js|css))["'`]/g)) {
        const dep = "/assets/" + m[1];
        if (!seen.has(dep)) queue.push(dep);
      }
      for (const [compName, chunks] of Object.entries(ASYNC_MAP)) {
        if (!Array.isArray(chunks)) continue;
        if (compName === "__itemCommands") {
          if (includeItemCommands && /["'`]McItemTips["'`]/.test(code)) {
            for (const c of chunks) if (!seen.has(c)) queue.push(c);
          }
        } else if (new RegExp("[\"'`]" + compName + "[\"'`]").test(code)) {
          for (const c of chunks) if (!seen.has(c)) queue.push(c);
        }
      }
    }
  }
  // The HTML is the commit marker. Never replace a working page with a partial migration.
  if (htmlResponse) await pagesCache.put(path, htmlResponse);
}

async function pendingMigration() {
  const marker = await caches.match(pendingPath, { cacheName: pages });
  return marker && marker.json();
}

async function previousFile(path, pending) {
  if (!pending || (!isBundle(path) && !pending.paths.includes(path))) return;
  for (const name of pending.sources) {
    const file = await caches.match(path, { cacheName: name });
    if (file) return file;
  }
}

// Only remove the versions recorded at activation. Another update may already be waiting.
function scheduleMigration() {
  retryJob ??= retryMigration().finally(() => { retryJob = undefined; });
  return retryJob;
}

async function retryMigration() {
  const pending = await pendingMigration();
  if (!pending || !await caches.has(core)) return;
  const target = await caches.open(pages);
  const remaining = [];
  for (const path of pending.paths) {
    try {
      await cachePageAndDeps(target, path, { reload: true, includeItemCommands: pending.hadItemCommands });
    } catch {
      remaining.push(path);
    }
  }
  if (remaining.length) {
    await target.put(pendingPath, Response.json({ ...pending, paths: remaining }));
    return;
  }
  for (const name of pending.sources) await caches.delete(name);
  await target.delete(pendingPath);
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    try {
      // 仅已主动下载过完整离线包的设备同步新版。安装失败时浏览器保留原 SW。
      for (const name of await caches.keys()) {
        if (name.startsWith(packPrefix) && name !== full && await complete(name)) {
          await startDownload(name);
          // 复用校验过的入口文件，删除离线包后仍可访问首页和设置页。
          const from = await caches.open(full);
          const to = await caches.open(core);
          await Promise.all(CORE.map(async (path) => to.put(path, await from.match(path))));
          return;
        }
      }
      await cacheCore();

      // 将按需阅读模式下已保存的攻略迁移至新版缓存，保证 HTML 与 JS/CSS/异步组件版本一致。
      const { visitedPages, hadItemCommands } = await collectPreviousVisitedPages();
      if (visitedPages.length > 0) {
        const pagesCache = await caches.open(pages);
        let cursor = 0;
        const workerCount = Math.min(4, visitedPages.length);
        await Promise.all(Array.from({ length: workerCount }, async () => {
          while (cursor < visitedPages.length) {
            const pagePath = visitedPages[cursor++];
            await cachePageAndDeps(pagesCache, pagePath, {
              reload: true,
              includeItemCommands: hadItemCommands,
            });
          }
        }));
      }
    } catch (error) {
      // 安装或迁移中断时清理当前未激活版本的半成品缓存，保留旧版可用且不留残余垃圾。
      await Promise.all([
        caches.delete(core),
        caches.delete(pages),
        caches.delete(full),
      ]);
      throw error;
    }
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const outdated = (await caches.keys()).filter(name =>
      name.startsWith(prefix) && ![core, pages, media, full].includes(name));
    const keep = new Set();
    if (!await complete(full)) {
      const { visitedPages, hadItemCommands } = await collectPreviousVisitedPages();
      if (visitedPages.length) {
        const target = await caches.open(pages);
        const paths = [];
        for (const path of visitedPages) {
          if (await target.match(path)) continue;
          try {
            await cachePageAndDeps(target, path, { reload: true, includeItemCommands: hadItemCommands });
          } catch {
            paths.push(path);
          }
        }
        if (paths.length) {
          // The previous page can reference both route chunks and its old core runtime.
          const sources = outdated.filter(name =>
            name.startsWith(prefix + "pages-") || name.startsWith(prefix + "core-")).reverse();
          for (const name of sources) keep.add(name);
          await target.put(pendingPath, Response.json({ paths, sources, hadItemCommands }));
        }
      }
    }
    for (const name of outdated) {
      if (!keep.has(name)) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

// 音频播放器常使用单段 Range 请求来定位进度。
async function partial(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return response;
  const blob = await response.blob();
  const start = match[1] ? Number(match[1]) : Math.max(0, blob.size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), blob.size - 1) : blob.size - 1;
  if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + blob.size } });
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": blob.type || "audio/ogg",
      "Accept-Ranges": "bytes",
      "Content-Length": String(end - start + 1),
      "Content-Range": "bytes " + start + "-" + end + "/" + blob.size,
    },
  });
}

async function serve(url, request = url) {
  const path = url.pathname.replace(/\/index\.html$/, "/");
  const navigate = request.mode === "navigate";
  // 注销之后旧标签页可能仍由本脚本控制，不再重建缓存。
  if (!await caches.has(core)) return fetch(request);
  if (await complete(full)) {
    const file = await matchCached(path, { cacheName: full }, navigate);
    if (file) {
      const range = request.headers?.get("range");
      return range ? partial(file, range) : file;
    }
  }
  const pageReq = isPage(path) || (navigate && !/\/[^/]+\.[^/]+$/.test(path));
  if (request.headers?.has("range") || (!pageReq && !isMedia(path) &&
      !isBundle(path) && !CORE.includes(path))) return fetch(request);
  const coreHit = CORE.includes(path) || (navigate && pageCandidates(path).some((c) => CORE.includes(c)));
  const name = coreHit ? core : isMedia(path) ? media : pages;
  if (name === media && !await caches.has(media)) return fetch(request);
  const cache = await caches.open(name);
  const saved = await matchInCache(cache, path, navigate);
  if (saved && isBundle(path)) return saved;
  if (!saved && name === pages) {
    const pending = await pendingMigration();
    for (const candidate of navigate ? pageCandidates(path) : [path]) {
      const fallback = await previousFile(candidate, pending);
      if (fallback) return fallback;
    }
  }

  try {
    const response = await fetch(request);
    if (saved && response.status >= 500) return saved;
    const sameOrigin = !response.url || new URL(response.url).origin === self.location.origin;
    // 离线入口 HTML 必须始终与当前版本的 JS、CSS 成套使用。
    if (name !== core && response.ok && sameOrigin && (!response.redirected || pageReq) && !url.search &&
        !response.headers.get("Cache-Control")?.includes("no-store")) {
      const resolvedPath = response.url ? new URL(response.url).pathname : "";
      const cacheKey = isPage(path) || !pageReq ? path :
        resolvedPath.endsWith("/") ? path + "/" :
        /text\/html/i.test(response.headers.get("Content-Type") || "") ? path + ".html" : path;
      // 配额不足时保留网络响应。
      await toCleanResponse(response.clone())
        .then((clean) => cache.put(cacheKey, clean))
        .catch(() => {});
    }
    return response;
  } catch (error) {
    if (saved) return saved;
    if (!pageReq) throw error;
    return new Response(`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <title>离线阅读 · 盘灵古域攻略站</title>
      <main style="max-width:32em;margin:15vh auto;padding:1em;font:1rem/1.8 system-ui">
      <h1>这篇攻略尚未缓存</h1><p>联网后刷新本页，或从设置中打开已保存的攻略。</p>
      <a href="/other/setting.html">查看离线页面</a>　<a href="/">返回首页</a></main></html>`,
      { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin ||
      request.cache === "only-if-cached") return;
  const path = url.pathname;
  if ((request.mode === "navigate" && !path.startsWith("/cdn-cgi/")) ||
      path.startsWith("/assets/") || isMedia(path) || CORE.includes(path) || path === "/favicon.ico") {
    event.respondWith(serve(url, request));
  }
});

// VuePress 站内跳转仅加载页面模块，另存静态 HTML 以便离线时直接打开。
self.addEventListener("message", (event) => {
  if (event.data?.type === "download") {
    event.waitUntil(startDownload());
  } else if (event.data?.type === "pause") {
    controller?.abort();
  } else if (event.data?.type === "packStatus") {
    event.waitUntil((async () => {
      const ready = await complete(full);
      if (!job) done = ready ? PACK.total : await caches.has(full) ? (await (await caches.open(full)).keys()).length : 0;
      event.source.postMessage({ type: "pack", ...PACK, done,
        state: job ? "downloading" : ready ? "ready" : done ? "paused" : "empty" });
    })());
  } else if (event.data?.type === "activate") {
    event.waitUntil(self.skipWaiting());
  } else if (event.data?.type === "restore") {
    event.waitUntil(cacheCore().then(
      () => event.ports[0].postMessage(true),
      () => event.ports[0].postMessage(false),
    ));
  } else if (event.data?.type === "retryMigration") {
    event.waitUntil(scheduleMigration());
  } else if (event.data?.type === "visit") {
    event.waitUntil(complete(full).then(async (ready) => {
      if (ready) return;
      const pagesCache = await caches.open(pages);
      const pending = await pendingMigration();
      // A restored page may still run the old client, which only sends visit.
      if (pending) await scheduleMigration();
      await Promise.all(event.data.paths.map(async (path) => {
        const url = new URL(path, self.location.origin);
        if (url.origin !== self.location.origin || CORE.includes(url.pathname)) return;
        const pagePath = isPage(url.pathname) ? url.pathname :
          !/\/[^/]+\.[^/]+$/.test(url.pathname) && !url.pathname.startsWith("/cdn-cgi/") ? url.pathname + ".html" : "";
        if (pagePath && !CORE.includes(pagePath)) {
          if (!pending?.paths.includes(pagePath)) {
            await cachePageAndDeps(pagesCache, pagePath, { reload: false }).catch(() => {});
          }
        } else if (isBundle(url.pathname) || isMedia(url.pathname)) {
          const targetCache = isMedia(url.pathname) ? media : pages;
          if (targetCache === media && !await caches.has(media)) return;
          if (!await caches.match(url.pathname, { cacheName: targetCache })) {
            await serve(url).catch(() => {});
          }
        }
      }));
    }));
  }
});
