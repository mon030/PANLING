import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import type { PluginObject } from "vuepress";
import { getGitCommit } from "./gitCommit.js";

// 只预存入口与设置页的实际构建依赖。其余攻略和图鉴按访问缓存。
export default {
  name: "panling-pwa",
  define() {
    const gitCommit = getGitCommit();
    return {
      __APP_COMMIT__: gitCommit.short,
      __APP_COMMIT_FULL__: gitCommit.full,
    };
  },
  async onGenerated(app) {
    const core = new Set([
      "/", "/other/setting.html", "/manifest.webmanifest",
      "/images/logo.png", "/logo.svg", "/assets/icon/chrome-192.png",
    ]);
    const worker = await readFile(app.dir.source(".vuepress/pwa/worker.js"), "utf8");
    // 离线包只包含构建后的站内内容，排除 SW、自身清单、系统文件和源码映射。
    const files: Record<string, string> = {};
    const jsTexts = new Map<string, string>();
    let bytes = 0;
    const paths = (await readdir(app.dir.dest(), { recursive: true })).sort();
    for (const path of paths) {
      const relative = path.replaceAll("\\", "/");
      if (relative === "service-worker.js" || relative === "offline-index.json") continue;
      if (!/\.(html|js|css|json|webmanifest|png|webp|jpe?g|avif|svg|ico|gif|mcmeta|ogg|mp3|wav|m4a|mp4|webm|woff2?|ttf)$/i.test(relative)
          && !/^assets\/.+\.txt$/.test(relative)) continue;
      const url = "/" + relative.split("/").map(encodeURIComponent).join("/").replace(/(^|\/)index\.html$/, "$1");
      // Hope 会在设置页挂载后加载图片预览和评论组件，HTML 里没有对应的 preload。
      if (/^assets\/(?:photoswipe\.esm|component)-[\w-]+\.js$/.test(relative)) core.add(url);
      const file = await readFile(app.dir.dest(path));
      const revision = createHash("sha256").update(file).digest("hex");
      files[url] = revision;
      if (relative.endsWith(".html")) {
        const html = file.toString("utf8");
        const meta = `<meta name="panling-rev" content="${revision}">`;
        const stamped = /<\/head>/i.test(html)
          ? html.replace(/<\/head>/i, `    ${meta}\n  $&`)
          : html;
        const output = Buffer.from(stamped, "utf8");
        if (stamped !== html) {
          await writeFile(app.dir.dest(path), output);
        }
        bytes += output.length;
      } else {
        bytes += file.length;
      }
      if (/^\/assets\/[^/]+\.js$/.test(url)) {
        jsTexts.set(url, file.toString("utf8"));
      }
      if (url === "/" || url === "/other/setting.html") {
        for (const match of file.toString().matchAll(/(?:href|src)="(\/assets\/[^"/]+\.(?:js|css))"/g)) {
          core.add(match[1]);
        }
      }
    }

    // 解析异步全局组件（defineAsyncComponent / AudioPlayer / ChartJS 等）的传递依赖包映射，
    // 供 Service Worker 在按需访问与版本升级迁移时成套缓存新版 HTML + JS/CSS + 异步组件。
    const directDeps = (entryUrl: string): string[] => {
      if (/^\/assets\/app-[\w-]+\.js$/.test(entryUrl)) return [];
      const code = jsTexts.get(entryUrl);
      if (!code) return [];
      const deps = new Set<string>();
      for (const m of code.matchAll(/(?:from|import)\s*\(?["'`]\.\/([^"'`]+\.(?:js|css))["'`]/g)) {
        const target = `/assets/${m[1]}`;
        if (files[target] && !core.has(target)) deps.add(target);
      }
      for (const m of code.matchAll(/["'`]assets\/([^"'`]+\.(?:js|css))["'`]/g)) {
        const target = `/assets/${m[1]}`;
        if (files[target] && !core.has(target)) deps.add(target);
      }
      return [...deps];
    };

    const collectClosure = (seeds: string[]): string[] => {
      const visited = new Set<string>();
      const queue = [...seeds];
      while (queue.length) {
        const cur = queue.shift()!;
        if (visited.has(cur) || core.has(cur) || !files[cur]) continue;
        visited.add(cur);
        for (const dep of directDeps(cur)) {
          if (!visited.has(dep)) queue.push(dep);
        }
      }
      return [...visited];
    };

    const asyncChunks: Record<string, string[]> = {};
    // AudioPlayer（@vuepress/plugin-media）由 app 动态加载 Video.js 分包
    const videojsSeeds: string[] = [];
    const chartSeeds: string[] = [];
    const itemCmdSeeds: string[] = [];

    for (const url of jsTexts.keys()) {
      const mcMatch = /^\/assets\/(Mc[A-Za-z0-9]+)-[\w-]+\.js$/.exec(url);
      if (mcMatch) {
        const compName = mcMatch[1];
        asyncChunks[compName] = collectClosure([...(asyncChunks[compName] ?? []), url]);
        continue;
      }
      if (/^\/assets\/videojs-[\w-]+\.js$/.test(url)) {
        videojsSeeds.push(url);
      } else if (/^\/assets\/auto-[\w-]+\.js$/.test(url)) {
        chartSeeds.push(url);
      } else if (/^\/assets\/itemCommands-[\w-]+\.js$/.test(url)) {
        itemCmdSeeds.push(url);
      }
    }
    if (videojsSeeds.length) asyncChunks.AudioPlayer = collectClosure(videojsSeeds);
    if (chartSeeds.length) asyncChunks.ChartJS = collectClosure(chartSeeds);
    if (itemCmdSeeds.length) asyncChunks.__itemCommands = collectClosure(itemCmdSeeds);

    const gitCommit = getGitCommit();
    const version = createHash("sha256")
      .update(worker)
      .update(JSON.stringify([...core]))
      .update(JSON.stringify(asyncChunks))
      .update(JSON.stringify(files))
      .digest("hex")
      .slice(0, 12);
    const pack = {
      version,
      commit: gitCommit.short,
      commitFull: gitCommit.full,
      bytes,
      total: Object.keys(files).length,
    };
    await writeFile(app.dir.dest("offline-index.json"), JSON.stringify({ ...pack, files }));
    await writeFile(
      app.dir.dest("service-worker.js"),
      `const PACK = ${JSON.stringify(pack)};\nconst CORE = ${JSON.stringify([...core])};\nconst ASYNC = ${JSON.stringify(asyncChunks)};\n${worker}`,
    );
  },
} satisfies PluginObject;
