import { sidebar } from "vuepress-theme-hope";

export default sidebar({
  "/": [
    "",
    {
      text: "服务器列表",
      icon: "solar:server-minimalistic-bold-duotone",
      link: "https://servers.panling.link/",
    },
    "portfolio",
    {
      text: "游戏指南",
      icon: "solar:book-bookmark-bold-duotone",
      prefix: "guide/",
      link: "guide/",
      children: ["basic/start", "basic/recovery", "advanced/leveling", "advanced/gear"],
    },
    {
      text: "剧情记录",
      icon: "solar:book-2-bold-duotone",
      prefix: "stories/",
      link: "stories/",
      children: "structure",
    },
    "maps/",
    "items/",
    "equipments/",
    "npcs/",
    "mobs/",
    "loots/",
    "other/achievement",
    "other/setting",
  ],
});
