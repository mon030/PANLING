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
      text: "战役",
      icon: "ph:sword-duotone",
      prefix: "guide/advanced/campaign/",
      link: "guide/advanced/campaign/",
      children: [{ text: "战役玩法介绍", link: "" }, "rebellion", "demons", "tower"],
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
