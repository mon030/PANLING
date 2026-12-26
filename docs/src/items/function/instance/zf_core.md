---
title: "阵法核心"
index: true
order: 6
icon: solar:widget-5-bold-duotone
editLink: false
category:
  - 道具图鉴
  - 功能道具图鉴
  - 副本与试炼道具
itemIds:
  - zf_core_metal
  - zf_core_wood
  - zf_core_water
  - zf_core_fire
  - zf_core_earth
---

| 阵法核心-金 | 阵法核心-木 | 阵法核心-水 | 阵法核心-火 | 阵法核心-土 |
| :---: | :---: | :---: | :---: | :---: |
| ![阵法核心-金](/assets/panling/minecraft/textures/block/yellow_stained_glass.png) | ![阵法核心-木](/assets/panling/minecraft/textures/block/lime_stained_glass.png) | ![阵法核心-水](/assets/panling/minecraft/textures/block/blue_stained_glass.png) | ![阵法核心-火](/assets/panling/minecraft/textures/block/red_stained_glass.png) | ![阵法核心-土](/assets/panling/minecraft/textures/block/brown_stained_glass.png) |

## 基本信息

- **产出副本**：[真盘古](../../../mobs/final_battle.md)（万仙灭神大阵 · 金 / 木 / 水 / 火 / 土五阶段）
- **获取方式**：在<McMapLink loc-id="Penglai:圣山内部/真盘古战备基地">真盘战备营</McMapLink>与<McGuideLink npc="final_story/8">蓬莱岛主-梓决</McGuideLink>对话，按当前所处的五行阶段以 1 个<McGuideLink item="/items/function/npc_bubble.html">NPC对话泡泡</McGuideLink>兑换对应属性的阵法核心。
- **机制用途**：
  - **携带惩罚**：背包内持有任意阵法核心时，玩家基础移动速度降低 **200%**（无法自主走动，需借助击退、队友掩护或特定位移手段）、持续清除跳跃提升效果，并强制吸引战场怪物仇恨。
  - **布阵方式**：仅可放置在各阶段战场铁块基座中央的透明玻璃<span class="pl-advanced">（`minecraft:glass`）</span>阵法点位上；核心就位后，再由队友在其正上方堆叠 10 格<McGuideLink item="/items/function/instance/zf_increase_block.html">阵法增幅块</McGuideLink>即可激活本阶段大阵。非阵法放置阶段或战役结束时系统会自动回收所有核心。

<div class="pl-advanced">

持有任意 `panling:zf_core_*` 时，`core_debuff` 添加属性修饰符 `generic.movement_speed -2 multiply_base` 并持续清除 `jump_boost`；同时 `threat` 定时在带 `core_attracted` 标签的怪物头顶生成 `Owner` 指向持核玩家的雪球，强制吸引怪物仇恨。

</div>

## 描述

### 阵法核心-金

~~~minecraft-lore
§7§o具有强大仙力的阵法核心
§7§o蕴含丰富的金元素力量
§c携带：移动速度降低200%,跳跃能力降低,唯一
§c携带：会吸引怪物的仇恨
§a可放置在：阵法点位
§c放置：正上方玩家无法跳跃
§c[限制]§b战役结束后回收
~~~

### 阵法核心-木

~~~minecraft-lore
§7§o具有强大仙力的阵法核心
§7§o蕴含丰富的木元素力量
§c携带：移动速度降低200%,跳跃能力降低,唯一
§c携带：会吸引怪物的仇恨
§a可放置在：阵法点位
§c放置：正上方玩家无法跳跃
§c[限制]§b战役结束后回收
~~~

### 阵法核心-水

~~~minecraft-lore
§7§o具有强大仙力的阵法核心
§7§o蕴含丰富的水元素力量
§c携带：移动速度降低200%,跳跃能力降低,唯一
§c携带：会吸引怪物的仇恨
§a可放置在：阵法点位
§c放置：正上方玩家无法跳跃
§c[限制]§b战役结束后回收
~~~

### 阵法核心-火

~~~minecraft-lore
§7§o具有强大仙力的阵法核心
§7§o蕴含丰富的火元素力量
§c携带：移动速度降低200%,跳跃能力降低,唯一
§c携带：会吸引怪物的仇恨
§a可放置在：阵法点位
§c放置：正上方玩家无法跳跃
§c[限制]§b战役结束后回收
~~~

### 阵法核心-土

~~~minecraft-lore
§7§o具有强大仙力的阵法核心
§7§o蕴含丰富的土元素力量
§c携带：移动速度降低200%,跳跃能力降低,唯一
§c携带：会吸引怪物的仇恨
§a可放置在：阵法点位
§c放置：正上方玩家无法跳跃
§c[限制]§b战役结束后回收
~~~

## NPC 交易

<McItemTrades :item-ids="['zf_core_metal', 'zf_core_wood', 'zf_core_water', 'zf_core_fire', 'zf_core_earth']" />
