---
title: "阵法增幅块"
index: true
order: 7
icon: solar:box-minimalistic-bold-duotone
editLink: false
category:
  - 道具图鉴
  - 功能道具图鉴
  - 副本与试炼道具
itemIds:
  - zf_increase_block
---

![阵法增幅块](/assets/panling/minecraft/textures/block/diamond_block.png)

## 基本信息

- **产出副本**：[真盘古](../../../mobs/final_battle.md)（万仙灭神大阵）
- **获取方式**：在<McMapLink loc-id="Penglai:圣山内部/真盘古战备基地">真盘战备营</McMapLink>与<McGuideLink npc="final_story/8">蓬莱岛主-梓决</McGuideLink>以 1 个<McGuideLink item="/items/function/npc_bubble.html">NPC对话泡泡</McGuideLink>领取（五个阶段均可无限领取）。
- **机制用途**：
  - **携带惩罚**：背包中每携带 1 个阵法增幅块，基础移动速度降低 **80%**（最多按 10 个叠加）并清除跳跃提升效果，单人一次不宜携带超过 1 个。
  - **搭建规则**：仅可放置在已安放的五色<McGuideLink item="/items/function/instance/zf_core.html">阵法核心</McGuideLink>或已放置的阵法增幅块上；站在阵法增幅块正上方时会因特殊跳跃修正而无法起跳，需从侧面或高处接力向上垂直叠满 **10 格**（放置后自动转化为对应五行染色玻璃柱），即可完成该阶段的五行阵搭建。非放置阶段或战役结束后自动回收。

<div class="pl-advanced">

`block_debuff` 统计背包内 `panling:zf_increase_block` 数量记入 `block_count`，按件数叠加最多 10 条 `-0.8 multiply_base` 的 `generic.movement_speed` 修饰符，并清除 `jump_boost`。

</div>

## 描述

~~~minecraft-lore
§7§o具有强大仙力的阵法增幅块
§7§o搭建五行阵的必要驱动
§c携带：移动速度降低80%/个,跳跃能力降低
§a可放置在：阵法核心、阵法增幅块
§c放置：正上方玩家无法跳跃
§c[限制]§b战役结束后回收
~~~

## NPC 交易

<McItemTrades :item-ids="['zf_increase_block']" />
