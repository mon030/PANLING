import type { PluginObject } from "vuepress";
import dataset from "../data/advancements.json" with { type: "json" };
import type { ReadingAward, ReadingEntry } from "../components/readingProgress.js";

// 只在构建端查进度表。普通攻略页只携带自己的一条提示。
const nodes = new Map(dataset.nodes.map(node => [node.id, node]));
const item = "/assets/panling/minecraft/textures/item/";
const guideNodes = new Map([
  ["basic/races", "exploration/race"],
  ["basic/jobs", "experience/job/root"],
  ["basic/alchemy_intro", "experience/job/2/ld"],
  ["basic/alchemy_guide", "experience/job/2/ld_book"],
  ["basic/alchemy_skill", "experience/job/2/zf1"],
  ["advanced/element-refining", "experience/job/2/zf3"],
  ["advanced/arrowpack", "experience/job/1/arrowpack"],
  ["advanced/shield", "experience/job/0/shield"],
]);

export function readingAward(path: string, pageTitle: string, content: string): ReadingAward | undefined {
  const match = /^\/(stories|equipments|guide)\/(.+)\.html$/.exec(path);
  if (!match || !pageTitle || /(?:^|\/)index$/.test(match[2])) return;
  const [, section, slug] = match;
  const group = section as ReadingEntry["group"];
  let title = pageTitle;
  let frame: ReadingAward["frame"] = "task";
  let icon: string;
  if (group === "stories") {
    const [, race, chapter] = /^(\w+)\/main\/(\d+|end)$/.exec(slug) ?? [];
    const owner = dataset.races.find(r => r.id === race);
    const stage = chapter === "end" ? "finished" : "main" + Number(chapter);
    const node = owner && nodes.get(`pld:mission/${race}/main/${stage}`);
    if (owner && node) {
      title = chapter === "end" ? node.title : owner.name + " · " + node.title;
      if (chapter === "end") frame = "challenge";
    }
    icon = node?.icon ?? item + "written_book.png";
  } else if (group === "equipments") {
    const id = slug.split("/").pop();
    const job = ["warrior", "archer", "alchemist"].indexOf(slug.split("/")[1]);
    const node = nodes.get(`pld:experience/job/${job}/${id}`);
    if (node) title = node.title.includes(pageTitle) ? node.title : node.title + " · " + pageTitle.replace(/\[.+\]$/, "");
    if (slug.startsWith("armor/legend/") || nodes.has("pld:l6/" + id)) frame = "challenge";
    icon = content.match(/^!\[[^\]]*\]\((\/assets\/panling\/[^\s)]+\.(?:png|webp))\)/m)?.[1]
      ?? node?.icon ?? item + "diamond_chestplate.png";
  } else {
    const instance = /^advanced\/instances\/(instance[1-5])(?:_0)?$/.exec(slug);
    const trial = /^advanced\/blessing\/(ren|shen|zhan)$/.exec(slug);
    const id = instance ? instance[1] + "/finish" : trial ? "other/test_" + trial[1] : guideNodes.get(slug);
    const node = id ? nodes.get("pld:" + id) : undefined;
    if (node && !pageTitle.includes(node.title)) title = node.title + " · " + pageTitle;
    if (slug === "basic/start") title = "初入盘灵 · " + pageTitle;
    frame = instance || trial ? "challenge" : "goal";
    icon = node?.icon ?? item + (slug.startsWith("advanced/") ? "enchanted_book.png" : "book.png");
  }
  return { path, group, title, icon, frame };
}

export default {
  name: "panling-reading-advancements",
  extendsPage(page) {
    if (!page.filePathRelative || page.filePathRelative.endsWith("README.md")) return;
    const award = readingAward(page.path, page.title, page.content);
    if (award) page.data.readingAward = award;
  },
  onInitialized(app) {
    const viewer = app.pages.find(p => p.path === "/other/achievement.html");
    if (!viewer) return;
    const entries: ReadingEntry[] = [];
    for (const page of app.pages) {
      const award = page.data.readingAward as ReadingAward | undefined;
      if (award) entries.push({ path: award.path, group: award.group, title: award.title });
    }
    viewer.data.readingCatalog = entries.sort((a, b) => a.path.localeCompare(b.path));
  },
} satisfies PluginObject;
