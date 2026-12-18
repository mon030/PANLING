import type { PluginObject } from "vuepress";
import { getDirname, path } from "vuepress/utils";

const __dirname = getDirname(import.meta.url);

export default {
  name: "panling-chinese-variant",
  clientConfigFile: path.resolve(__dirname, "./chinese-variant-client.ts"),
} satisfies PluginObject;
