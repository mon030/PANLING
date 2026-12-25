import type { PluginObject } from "vuepress";
import { blueMapUrl } from "../blueMap.js";

export default {
  name: "panling-map-buttons",
  extendsMarkdown(md) {
    // 在标题锚点闭合后插入，避免嵌套链接或把按钮文字写入目录。
    const render = md.renderer.rules.heading_close;
    md.renderer.rules.heading_close = (tokens, index, options, env, self) => {
      const html = render ? render(tokens, index, options, env, self) : self.renderToken(tokens, index, options);
      const coords = tokens[index].meta?.mapCoords;
      return coords ? `<McMapButtons coords="${coords}" />${html}` : html;
    };
    md.core.ruler.before("inline", "panling-map-buttons", (state) => {
      if (state.inlineMode) return;
      const { tokens, env } = state;
      if (!env.filePathRelative?.replaceAll("\\", "/").startsWith("maps/")) return;
      let heading = -1;
      const locations = new Map<number, string[]>();
      for (const [index, token] of tokens.entries()) {
        if (token.type === "heading_open") heading = index;
        if (heading < 0 || token.type !== "fence" || token.info.trim().toUpperCase() !== "X,Y,Z") continue;
        const coords = token.content.trim().replace(/\s+/g, " ");
        if (coords.includes("/") || !blueMapUrl(coords, "perspective")) continue;
        const group = locations.get(heading) ?? [];
        group.push(coords);
        locations.set(heading, group);
      }
      for (const [index, group] of locations) {
        tokens[index].attrJoin("class", "pl-map-heading");
        const close = tokens[index + 2];
        close.meta = { ...close.meta, mapCoords: group.join("/") };
      }
    });
  },
} satisfies PluginObject;
