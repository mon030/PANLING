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
      text: "试炼祝福",
      icon: "solar:shield-star-bold-duotone",
      link: "guide/advanced/blessing/",
      prefix: "guide/advanced/blessing/",
      children: ["shen", "zhan", "ren"],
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
