import type { PluginObject } from "vuepress";
import dataset from "../data/advancements.json" with { type: "json" };
import type { ToastNode } from "../components/advancementToast.js";
import type { AdvancementDataset } from "../components/advancementUtils.js";

// 只在构建时查成就页的内置节点。未对应到节点的页面不生成提示。
const nodes = new Map((dataset as AdvancementDataset).nodes
  .filter(node => node.showToast)
  .map(node => [node.id, node]));

const pages = new Map([
  ["stories/ren/rabbit", "exploration/side_ren"],
  ["stories/shen/lovers", "exploration/side_shen"],
  ["stories/yao/tree", "exploration/side_yao"],
  ["stories/xian/weaver", "exploration/side_xian"],
  ["stories/zhan/reunion", "exploration/side_zhan"],
  ["stories/sidestory/north", "exploration/main_north"],
  ["stories/sidestory/south", "exploration/main_south"],
  ["stories/sidestory/west", "exploration/main_west"],
  ["stories/sidestory/gravekeeper", "exploration/ex_doctor"],
  ["stories/sidestory/Sunday", "exploration/ex_sunday"],
  ["stories/sidestory/欢乐果园", "exploration/ex_murder"],
  ["stories/sidestory/三剑意任务", "exploration/ex_sword"],
  ["stories/sidestory/yuzhu", "exploration/ex_te32"],
  ["guide/basic/races", "exploration/race"],
  ["guide/basic/alchemy_intro", "experience/job/2/ld"],
  ["guide/basic/alchemy_guide", "experience/job/2/ld_book"],
  ["guide/basic/alchemy_skill", "experience/job/2/zf1"],
  ["guide/advanced/element-refining", "experience/job/2/zf3"],
  ["guide/advanced/arrowpack", "experience/job/1/arrowpack"],
  ["guide/advanced/shield", "experience/job/0/shield"],
  ["guide/advanced/instances/instance3_0", "instance3/finish"],
]);

for (const [index, race] of ["shen", "yao", "xian", "zhan", "ren"].entries()) {
  pages.set(`stories/${race}/hidden`, `truth/truth${index}`);
}
for (const race of ["ren", "shen", "zhan"]) {
  pages.set(`guide/advanced/blessing/${race}`, `other/test_${race}`);
}
for (const n of [1, 2, 3, 4, 5]) {
  pages.set(`guide/advanced/instances/instance${n}`, `instance${n}/finish`);
}

// 只匹配单件装备。传说胸甲、护腿的第一个物品 ID 与成就文件名不同。
const equipment = new Map([
  ["chestplate6", "pld:l6/chestplate61"],
  ["leggings6", "pld:l6/leggings61"],
]);
for (const id of nodes.keys()) {
  const match = /^pld:(?:experience\/job\/[012]|l6)\/(shield|arrowpack|(?:sword|axe|bow|crossbow|furnace|helmet|chestplate|leggings|boots)\d+)$/.exec(id);
  if (match) equipment.set(match[1], id);
}

export function pageAdvancement(file: string, itemIds?: unknown): ToastNode | undefined {
  if (!file.endsWith(".md")) return;
  const slug = file.replaceAll("\\", "/").slice(0, -3);
  const main = /^stories\/(ren|shen|xian|yao|zhan)\/main\/(\d{2}|end)$/.exec(slug);
  let id: string | undefined;
  if (main) {
    const stage = main[2] === "end" ? "finished" : "main" + Number(main[2]);
    id = `pld:mission/${main[1]}/main/${stage}`;
  } else if (slug.startsWith("equipments/")) {
    if (Array.isArray(itemIds)) id = equipment.get(itemIds[0]);
  } else {
    const mapped = pages.get(slug);
    if (mapped) id = "pld:" + mapped;
  }
  const node = id && nodes.get(id);
  if (!node) return;
  return { id: node.id, title: node.title, icon: node.icon, frame: node.frame };
}

export default {
  name: "panling-reading-advancements",
  extendsPage(page) {
    if (!page.filePathRelative) return;
    const node = pageAdvancement(page.filePathRelative, page.frontmatter.itemIds);
    if (node) page.data.pageAdvancement = node;
  },
} satisfies PluginObject;
