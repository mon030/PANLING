import { defineUserConfig } from "vuepress";

import minecraftLore from "./plugins/minecraft-lore.js";
import advancedTips from "./plugins/advanced-tips.js";
import mapButtons from "./plugins/map-buttons.js";
import hdTextures from "./plugins/hd-textures.js";
import chineseVariant from "./plugins/chinese-variant.js";
import pwa from "./plugins/pwa.js";
import readingAdvancements from "./plugins/reading-advancements.js";
import theme from "./theme.js";

export default defineUserConfig({
  base: "/",
  pagePatterns: ["**/*.md", "!.vuepress", "!node_modules"],

  lang: "zh-CN",
  title: "盘灵古域攻略站",
  description: "盘灵古域WIKI&攻略站",

  theme,
  plugins: [minecraftLore, advancedTips, mapButtons, hdTextures, chineseVariant, readingAdvancements, pwa],
  shouldPrefetch: false,
  head: [
    ["link", { rel: "manifest", href: "/manifest.webmanifest" }],
    ["link", { rel: "icon", href: "/favicon.ico" }],
    ["link", { rel: "apple-touch-icon", href: "/assets/icon/apple-touch-icon.png" }],
    ["meta", { name: "theme-color", content: "#b64027" }],
    ["meta", { name: "apple-mobile-web-app-title", content: "盘灵攻略" }],
  ],
});
