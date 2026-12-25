import type { PluginObject } from "vuepress";

// 仅标记已知的图鉴字段。坐标、指令和锻造槽位也用行内代码，不能按样式统一隐藏。
const columns = new Set(["音效 ID", "音效事件", "文件", "字幕键", "战利品表 ID", "成就 ID", "ID"]);
const metadata = /^\*\*(?:音效 ID|战利品表|文件)\*\*：`[^`\n]+`(?:｜|$)/;
const parenthetical = /（`(?:(?:sealed_)?(?:helmet|chestplate|leggings|boots|acorep)\d+(?:\.\d+)?|weight|random_chance|rolls)`）/g;
const advanced = '<span class="pl-advanced">$&</span>';

export default {
  name: "panling-advanced-tips",
  extendsMarkdown(md) {
    md.core.ruler.before("inline", "panling-advanced-tips", (state) => {
      if (state.inlineMode) return;
      const { tokens, env, Token } = state;
      if (!/^(items|equipments|loots)\//.test(env.filePathRelative?.replaceAll("\\", "/") ?? "")) return;
      const hiddenColumns = new Set<number>();
      let column = 0;
      for (const [index, token] of tokens.entries()) {
        if (token.type === "table_open") hiddenColumns.clear();
        if (token.type === "tr_open") column = 0;
        if (token.type === "th_open" || token.type === "td_open") {
          if (token.type === "th_open") {
            const title = tokens[index + 1].content.trim();
            if (columns.has(title)) hiddenColumns.add(column);
          }
          if (hiddenColumns.has(column)) token.attrJoin("class", "pl-advanced");
          column++;
        }
        if (token.type !== "inline") continue;

        token.content = token.content.replace(parenthetical, advanced);
        if (tokens[index - 1]?.type !== "paragraph_open") continue;
        const item = tokens[index - 2];
        if (item?.type !== "list_item_open") continue;
        const field = token.content.match(metadata)?.[0];
        if (!field) continue;
        if (field === token.content) {
          // 纯 ID 行连同项目符号一起隐藏。
          item.attrJoin("class", "pl-advanced");
          if (tokens[index - 3]?.type === "bullet_list_open" && tokens[index + 3]?.type === "bullet_list_close") {
            tokens[index - 3].attrJoin("class", "pl-advanced");
          }
        } else {
          const event = field.match(/^\*\*音效 ID\*\*：`([a-z0-9_.]+)`/);
          const button = event ? ` <McQuickCommand label="播放命令" command="/playsound minecraft:${event[1]} master @s" />` : "";
          token.content = token.content.replace(metadata, `<span class="pl-advanced">${field.slice(0, -1)}${button}｜</span>`);
        }
      }

      const ids = env.frontmatter?.itemIds;
      if (Array.isArray(ids) && ids.length && ids.every((id) => /^[\w.-]+$/.test(id))) {
        const panel = new Token("html_block", "", 0);
        panel.content = `<ClientOnly><McItemTips ids="${ids.join(",")}" /></ClientOnly>\n`;
        tokens.unshift(panel);
      }
    });
  },
} satisfies PluginObject;
