---
title: "战役限定补给"
index: true
order: 8
icon: solar:medical-kit-bold-duotone
editLink: false
category:
  - 道具图鉴
  - 功能道具图鉴
  - 副本与试炼道具
itemIds:
  - final_battle_fd13
  - final_battle_fd23
  - final_battle_sd13
  - final_battle_yd33
  - final_battle_baozi
  - final_battle_baked_potato
  - final_battle_xibing
  - final_battle_cooked_beef
  - final_battle_cooked_porkchop
---

| 战役限定喷溅丹药 | 战役限定饮用丹药 | 包子 | 烤地瓜 | 囍饼 | 牛排 | 猪排 |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| ![喷溅丹药](/assets/panling/minecraft/textures/item/splash_potion.png) | ![饮用丹药](/assets/panling/minecraft/textures/item/potion.png) | ![包子](/assets/panling/minecraft/textures/item/bread.png) | ![烤地瓜](/assets/panling/minecraft/textures/item/baked_potato.png) | ![囍饼](/assets/panling/minecraft/textures/item/pumpkin_pie.png) | ![牛排](/assets/panling/minecraft/textures/item/cooked_beef.png) | ![猪排](/assets/panling/minecraft/textures/item/cooked_porkchop.png) |

## 基本信息

- **产出副本**：[真盘古](../../../mobs/final_battle.md)（真盘战备营）
- **获取方式**：在<McMapLink loc-id="Penglai:圣山内部/真盘古战备基地">真盘战备营</McMapLink>使用 1 枚<McGuideLink item="/items/function/currency/copper.html">铜钱</McGuideLink>即可向<McGuideLink npc="final_story/2">太上老君</McGuideLink>、<McGuideLink npc="final_story/3">神农氏/陈大夫</McGuideLink>与<McGuideLink npc="final_story/11">人皇-轩辕霹</McGuideLink>大批量换取补给。
- **使用限制**：所有带有 `[战役限定]` 标记<span class="pl-advanced">（`final_battle:1`）</span>的丹药与食物仅限在真盘古决战期间使用，战役结束后离开战备区时会被系统统一回收。

## 补给明细

### 战役限定丹药

| 名称 | 兑换 NPC | 单次兑换量 | 职业限制 | 药水效果 |
| --- | --- | :---: | :---: | --- |
| **逢木回春露(高级\[法\])\[战役限定\]** | <McGuideLink npc="final_story/3">神农氏/陈大夫</McGuideLink> | 64 瓶 / 1 铜钱 | 仅炼丹师 | 喷溅：瞬间治疗 IV + 生命恢复 IV（10 秒），效果同<McGuideLink item="/items/function/potion/fd13.html">逢木回春露(高级)</McGuideLink> |
| **天神护体(高级\[法\])\[战役限定\]** | <McGuideLink npc="final_story/3">神农氏/陈大夫</McGuideLink> | 10 瓶 / 1 铜钱 | 仅炼丹师 | 喷溅：伤害吸收 IV（10 分钟）+ 力量 III（5 分钟），效果同<McGuideLink item="/items/function/potion/fd23.html">天神护体(高级)</McGuideLink> |
| **封喉(高级\[术\])\[战役限定\]** | <McGuideLink npc="final_story/2">太上老君</McGuideLink> | 64 瓶 / 1 铜钱 | 仅炼丹师 | 喷溅：瞬间伤害 VI（对非亡灵造成高额魔法伤害），效果同<McGuideLink item="/items/function/potion/sd13.html">封喉(高级)</McGuideLink> |
| **混元一气丹(高级\[药\])\[战役限定\]** | <McGuideLink npc="final_story/2">太上老君</McGuideLink> | 5 瓶 / 1 铜钱 | 全职业可用 | 饮用：抗性提升 I + 防火 I + 伤害吸收 I（均持续 25 分钟），效果同<McGuideLink item="/items/function/potion/yd33.html">混元一气丹(高级)</McGuideLink> |

### 战役限定干粮

均在<McGuideLink npc="final_story/11">人皇-轩辕霹</McGuideLink>处以 **1 枚铜钱** 兑换：

| 名称 | 单次兑换量 | 饱食度 / 饱和度 | 对应常规食物 |
| --- | :---: | :---: | --- |
| **包子\[战役限定\]** | 48 个 | 5 点饱食度 / 6.0 饱和度 | <McGuideLink item="/items/food/baozi.html">包子(5)</McGuideLink> |
| **烤地瓜\[战役限定\]** | 48 个 | 5 点饱食度 / 6.0 饱和度 | <McGuideLink item="/items/food/baked_potato.html">烤地瓜(5)</McGuideLink> |
| **囍饼\[战役限定\]** | 48 个 | 8 点饱食度 / 4.8 饱和度 | <McGuideLink item="/items/food/xibing.html">囍饼(8)</McGuideLink> |
| **牛排\[战役限定\]** | 32 个 | 8 点饱食度 / 12.8 饱和度 | 原版熟牛排 |
| **猪排\[战役限定\]** | 32 个 | 8 点饱食度 / 12.8 饱和度 | 原版熟猪排 |

## 描述

### 炼丹师限定喷溅丹药（逢木回春露 / 天神护体 / 封喉）

~~~minecraft-lore
§6限制职业:[丹]
§c[限制]§b战役结束后回收
~~~

### 混元一气丹与战役限定干粮

~~~minecraft-lore
§c[限制]§b战役结束后回收
~~~

## NPC 交易

<McItemTrades :item-ids="['final_battle_fd13', 'final_battle_fd23', 'final_battle_sd13', 'final_battle_yd33', 'final_battle_baozi', 'final_battle_baked_potato', 'final_battle_xibing', 'final_battle_cooked_beef', 'final_battle_cooked_porkchop']" />
