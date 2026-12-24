---
title: "阴阳阵眼羊毛"
index: true
order: 2
icon: ph:yarn-duotone
editLink: false
category:
  - 道具图鉴
  - 功能道具图鉴
  - 副本与试炼道具
itemIds:
  - in3_0_black
  - in3_0_white
---

| 黑色羊毛（阴） | 白色羊毛（阳） |
| :---: | :---: |
| ![黑色羊毛](/assets/panling/minecraft/textures/block/black_wool.png) | ![白色羊毛](/assets/panling/minecraft/textures/block/white_wool.png) |

## 基本信息

- **产出副本**：[镇妖塔](../../../mobs/instance3.md)（地下末层「无极」· 战神蚩尤 Boss 战）
- **获取方式**：
  - **黑色羊毛**：蚩尤释放「定轨阴阳」时召唤的[阵法玄儡-阴](../../../mobs/instance3.md#loot-instance3_in3_0_black)被击杀后 100% 掉落（×1<span class="pl-advanced">，携带内部标记 `{instance:30}`</span>）。
  - **白色羊毛**：同期召唤的[阵法玄儡-阳](../../../mobs/instance3.md#loot-instance3_in3_0_white)被击杀后 100% 掉落（×1<span class="pl-advanced">，携带内部标记 `{instance:31}`</span>）。
- **机制用途**：
  - 「定轨阴阳」30 秒结算读条期间，南北两处太极鱼眼（北鱼眼 `2834.5, 31, -858.5`、南鱼眼 `2834.5, 31, -838.5`，判定半径 4.5 格）会检测带标记的羊毛掉落物：黑色羊毛会将鱼眼染为**基岩（阴）**，白色羊毛会将鱼眼染为**末地石（阳）**。
  - **破阵要点**：玩家拾取带标记羊毛后会被系统自动清除，因此需先将**阵法玄儡-阳**拉至北鱼眼（`-859`）击杀染为末地石，将**阵法玄儡-阴**拉至南鱼眼（`-839`）击杀染为基岩，再根据 Boss 提示站入安全色鱼眼内规避全屏秒杀并破除蚩尤的无敌护盾。

## 掉落来源

<McItemDrops :item-ids="['in3_0_black', 'in3_0_white']" />
