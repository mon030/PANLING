import { navbar } from "vuepress-theme-hope";

export default navbar([
  "/",
  {
    text: "指南",
    icon: "solar:book-bookmark-bold-duotone",
    prefix: "/guide/",
    children: [
      {
        text: "新手入门",
        prefix: "basic/",
        children: [
          { text: "地图与资源包安装", icon: "grommet-icons:install", link: "install" },
          "start",
          "race-job",
          "economy",
          "recovery",
          "alchemy_intro",
          { text: "全部基础指南", icon: "solar:compass-bold-duotone", link: "" },
        ],
      },
      {
        text: "练级与装备",
        prefix: "advanced/",
        children: [
          "leveling",
          "gear",
          "enhancement",
          "refining",
          "enchanting",
          "element-refining",
          { text: "全部进阶指南", icon: "solar:flame-bold-duotone", link: "" },
        ],
      },
      {
        text: "副本与挑战",
        prefix: "advanced/",
        children: [
          "instances/",
          "blessing/",
          { text: "战役玩法介绍", icon: "ph:sword-duotone", link: "campaign/" },
          "race/",
        ],
      },
    ],
  },
  {
    text: "图鉴",
    icon: "solar:library-bold-duotone",
    children: [
      {
        text: "物品与掉落",
        children: [
          "/items/",
          { text: "武器与装备图鉴", icon: "solar:shield-star-bold-duotone", link: "/equipments/#装备目录" },
          "/mobs/",
          "/loots/",
        ],
      },
      {
        text: "地图与剧情",
        children: [
          { text: "地图与坐标", icon: "solar:map-bold-duotone", link: "/maps/" },
          "/npcs/",
          "/npcs/chat/",
          "/stories/",
        ],
      },
    ],
  },
  {
    text: "工具",
    icon: "solar:widget-5-bold-duotone",
    children: [
      {
        text: "玩家工具",
        children: [
          { text: "配装计算器", icon: "solar:shield-star-bold-duotone", link: "/equipments/#装备搭配与效果计算器" },
          "/items/planner",
          { text: "进度与成就", icon: "solar:cup-bold-duotone", link: "/other/achievement" },
        ],
      },
      {
        text: "管理员工具",
        prefix: "/guide/advanced/op/",
        children: [
          { text: "OP 指令与工具书", icon: "mdi:console", link: "" },
          "custom-equipment",
          "custom-item",
        ],
      },
    ],
  },
  "/other/download/",
  {
    text: "服务器列表",
    icon: "solar:server-minimalistic-bold-duotone",
    link: "https://servers.panling.link/",
  },
  "/portfolio",
  { text: "设置", icon: "mdi:cog-outline", link: "/other/setting.html" },
]);
