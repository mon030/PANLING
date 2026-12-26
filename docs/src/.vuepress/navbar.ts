import { navbar } from "vuepress-theme-hope";

export default navbar([
  "/",
  "/other/download/",
  "/portfolio",
  {
    text: "指南",
    icon: "solar:book-bookmark-bold-duotone",
    prefix: "/guide/",
    children: [
      {
        text: "基础指南",
        icon: "solar:compass-bold-duotone",
        prefix: "basic/",
        children: [
          "install",
          "start",
          "economy",
          "recovery",
          "alchemy_intro",
          { text: "全部基础指南", icon: "solar:arrow-right-linear", link: "" },
        ],
      },
      {
        text: "进阶指南",
        icon: "solar:flame-bold-duotone",
        prefix: "advanced/",
        children: [
          "leveling",
          "gear",
          "enhancement",
          "refining",
          "enchanting",
          "element-refining",
          { text: "副本通关攻略", icon: "ph:castle-turret-duotone", link: "instances/" },
          { text: "战役玩法介绍", icon: "ph:sword-duotone", link: "campaign/" },
          "truth",
          { text: "管理员工具书", icon: "solar:document-text-bold-duotone", link: "op/" },
          { text: "自定义武器装备", icon: "ph:sword-duotone", link: "op/custom-equipment" },
          { text: "自定义物品与道具", icon: "ph:package-duotone", link: "op/custom-item" },
          { text: "全部进阶指南", icon: "solar:arrow-right-linear", link: "" },
        ],
      },
      {
        text: "试炼祝福",
        icon: "solar:shield-star-bold-duotone",
        prefix: "advanced/blessing/",
        children: ["shen", "zhan", "ren"],
      },
      {
        text: "战役",
        icon: "ph:sword-duotone",
        prefix: "advanced/campaign/",
        children: [{ text: "战役玩法介绍", link: "" }, "rebellion", "demons", "tower"],
      },
    ],
  },
  {
    text: "图鉴",
    icon: "solar:library-bold-duotone",
    children: [
      {
        text: "资料图鉴",
        children: [
          { text: "装备与配装计算器", icon: "solar:shield-star-bold-duotone", link: "/equipments/" },
          { text: "道具图鉴", icon: "solar:backpack-bold-duotone", link: "/items/" },
          { text: "材料刷取规划器", icon: "solar:calculator-bold-duotone", link: "/items/planner.html" },
          { text: "NPC 交易", icon: "solar:shop-bold-duotone", link: "/npcs/" },
          { text: "怪物图鉴", icon: "solar:ghost-bold-duotone", link: "/mobs/" },
          { text: "宝箱与特殊掉落", icon: "solar:box-bold-duotone", link: "/loots/" },
          { text: "地图与坐标", icon: "solar:map-point-bold-duotone", link: "/maps/" },
        ],
      },
      {
        text: "剧情与工具",
        children: [
          { text: "剧情记录", icon: "solar:book-2-bold-duotone", link: "/stories/" },
          { text: "进度与成就", icon: "solar:cup-star-bold-duotone", link: "/other/achievement.html" },
        ],
      },
    ],
  },
  {
    text: "服务器列表",
    icon: "solar:server-minimalistic-bold-duotone",
    link: "https://servers.panling.link/",
  },
  { text: "设置", icon: "mdi:cog-outline", link: "/other/setting.html" },
]);
