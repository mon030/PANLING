---
title: 老猎户特制的箭袋
description: 在龙须镇找到退休的老猎户，换取弓箭手专用箭袋，学会存箭、取箭和自动补箭。
index: true
order: 2
icon: solar:backpack-bold-duotone
editLink: false
category:
  - 进阶指南
  - 游戏指南
---

弓箭手的<McGuideLink item="/equipments/armor/arrowpack.html">老猎户特制的箭袋</McGuideLink>最多能装 **640 支箭（10 组）**。将装有箭矢的箭袋放在背包中，开启自动补箭后，战斗中也能补充箭矢。

## 箭袋兑换 {#去龙须镇换箭袋}

1. 备好 1 张<McGuideLink item="/items/function/currency/silver.html">银票</McGuideLink>。用<McGuideLink item="/items/function/currency/gold.html">金元宝</McGuideLink>兑换时，到皇城找<McGuideLink npc="middle/rentong7">钱庄掌柜</McGuideLink>，每张银票需 10 个金元宝。
2. 从皇城东门出发，沿火把指引前往<McMapLink loc-id="east:龙须镇">龙须镇</McMapLink>。抵达后前往**二层**，找<McGuideLink npc="east/east04">退休的老猎户</McGuideLink>，用银票换取箭袋。老猎户的故事见[茶馆情报](../../stories/other/tea/tea1.md)。

![老猎户传送点](https://i.111666.best/image/kDGFqk9HP6tEHrUIdggs1k.jpeg)

弓箭手首次获得箭袋时，会解锁成就 **「箭袋是个好东西」**，获得 **10 点资历**。系统菜单里也会解锁【开启/关闭自动补充箭支】。

## 存箭和取箭

存取时先松开潜行键。每次存取 **32 支**，一整组箭分两次存入。

| 操作 | 主手 | 副手 | 右键后的效果 |
| --- | --- | --- | --- |
| 存箭 | 至少 32 支<McGuideLink item="/items/function/arrow.html">箭</McGuideLink> | 箭袋 | 存入 32 支。主手这组不足 32 支时，先合并箭支。 |
| 取箭 | 箭袋 | 不限 | 取出 32 支。主手拿着箭袋时，快捷栏上方会显示袋内余量。 |

## 自动补箭

主手持箭袋，**潜行时按右键**切换自动补箭，也可在系统菜单里切换。看到「自动补充箭支已开启」后，把箭袋放回背包。

背包里的散箭剩 **16 支或更少**、袋内至少还有 32 支时，箭袋会自动补出 32 支。若触发时剩余 16 支，补充后共有 48 支。

散箭剩 **0 支**时，背包里还要有 **1 个空格**。满背包时先腾出一格，再检查袋内余量。

<div class="pl-advanced">

::: info 箭袋余量计分板与自动补箭判定

袋内箭矢数量保存在玩家个人的 `arrowinpack` 计分项中（上限 `640`），而非写入箭袋物品本身的 NBT；因此更换另一只箭袋仍沿用原余量，也无法通过转交箭袋转移箭支。

自动补箭开关记在 `arrowpack_auto`（`1` 为开启）。`pld:system/arrowpack/arrowpack_5ticks_player` 每 4 刻检查一次：当 `job=1`、背包内含 `panling:arrowpack`、`arrowinpack ≥ 32` 且身上 `minecraft:arrow` 总数 `arrowcount ≤ 16` 时触发补箭；若 `arrowcount=0`，还需 `inv_remain ≥ 1`（背包与快捷栏 36 格内至少留有 1 格空位）才会发放 32 支箭。

:::

</div>
