import type { PluginObject } from "vuepress";
import { hdTexture, texturePreview } from "../hdTextures.js";

export default {
  name: "panling-hd-textures",
  extendsMarkdown(md) {
    const render = md.renderer.rules.image!;
    md.renderer.rules.image = (tokens, index, options, env, self) => {
      const src = tokens[index].attrGet("src");
      const html = render(tokens, index, options, env, self);
      // 保留主题生成的 alt、懒加载、图注等属性，只替换已收录的图标。
      return src && (hdTexture(src) || texturePreview(src) !== src)
        ? html.replace(/<img\b([^>]*?)\s*\/?>/, "<McTexture$1 />")
        : html;
    };
  },
} satisfies PluginObject;
