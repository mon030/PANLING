---
title: 站点设置
description: 安装盘灵古域攻略站，管理离线缓存、阅读偏好、角色、高清材质与图鉴预览。
index: false
icon: mdi:cog-outline
editLink: false
author: "Len"
pageInfo: false
pageview: false
comment: false
---

<script setup>
import PwaSettings from "../.vuepress/components/PwaSettings.vue"
import SiteSettings from "../.vuepress/components/SiteSettings.vue"
</script>

更改会自动保存在当前浏览器中。不同设备、浏览器及独立安装的应用可能各自保存一份设置。

## 应用与离线阅读

<ClientOnly>
  <PwaSettings />
</ClientOnly>

## 阅读与导航

<ClientOnly>
  <SiteSettings section="reading" />
</ClientOnly>

## 角色与装备

种族和职业与[种族介绍](../guide/basic/races.md)、[职业介绍](../guide/basic/jobs.md)的选项卡同步，也会在下次打开装备计算器时使用。

<ClientOnly>
  <SiteSettings section="player" />
</ClientOnly>

原攻略适配版本为 Minecraft 1.20.1、数据包 1.1.0b。其他版本请查看[下载资源](./download/README.md)。

## 图鉴与动效

<ClientOnly>
  <SiteSettings section="preview">
    <template #textures>部分材质获得高清重绘。</template>
  </SiteSettings>
</ClientOnly>



