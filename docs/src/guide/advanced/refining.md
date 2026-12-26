---
title: 装备洗炼
description: 熔铸闲置武器取得词条洗炼石，指定位置重洗武器特性，或用对应部位的七星洗炼石更换六阶防具前缀。
index: true
order: 6
icon: solar:refresh-circle-bold-duotone
editLink: false
category:
  - 进阶指南
  - 游戏指南
---

洗炼只更换指定的特性或前缀，保留原装备。武器按词条位置选石，六阶七星防具按部位选石。两种洗炼都在<McMapLink loc-id="ImperialCity:铁匠铺">皇城铁匠铺</McMapLink>等地的装备锻造台上进行。

::: warning 熔铸会消耗整把武器
熔铸时，「核心」格中的武器会被消耗。洗炼主力武器前，**取走熔铸材料，确认「部位材料」格为空**。已有洗炼石的，见[洗炼步骤](#weapon)。
:::

## 熔铸武器 {#熔铸闲置武器-取得洗炼石}

找<McGuideLink npc="middle/te23">铁匠铺掌柜</McGuideLink>，用 **1 枚<McGuideLink item="/items/function/currency/copper.html">铜钱</McGuideLink>**买 1 份<McGuideLink item="/items/function/convert_material.html">熔铸材料</McGuideLink>。清空锻造台，把闲置武器放进左中「核心」，熔铸材料放进左下「部位材料」，左上「元素」留空。按下按钮后，从右侧取走洗炼石。

| 熔铸的武器 | 得到的洗炼石 | 能更换的位置 |
| --- | --- | --- |
| 二阶 | <McGuideLink item="/items/common/refine/refine_stone1.html">词条洗炼石·一</McGuideLink> | 第 1 条 |
| 三阶 | <McGuideLink item="/items/common/refine/refine_stone2.html">词条洗炼石·二</McGuideLink> | 第 2 条 |
| 四阶 | <McGuideLink item="/items/common/refine/refine_stone3.html">词条洗炼石·三</McGuideLink> | 第 3 条 |
| 五阶 | <McGuideLink item="/items/common/refine/refine_stone4.html">词条洗炼石·四</McGuideLink> | 第 4 条 |

熔铸所得的洗炼石数量为武器锻数加 1。未强化的<McGuideLink item="/equipments/weapon/warrior/axe3.html">赤铜剑</McGuideLink>熔出 1 枚「二」，二锻赤铜剑熔出 3 枚「二」。初始三阶炼丹炉不能熔铸，六阶武器也没有对应的熔铸产物。

五阶武器最多只能强化到三锻。熔铸五阶武器所得的「四」可用于洗炼六阶武器的第四条特性，前提是该武器已达四锻。

## 武器词条洗炼 {#weapon}

洗炼石的编号对应「强化特性」从上往下的顺序，与武器品阶无关。二锻赤铜剑用**词条洗炼石·二**只更换第二条，第一条保留。没有第二条特性时，需先[强化武器](./enhancement.md)。

<McForgeRecipe
  title="只更换二锻赤铜剑的第二条特性"
  :element="{ name: '词条洗炼石·二', icon: '/assets/panling/items/derived/fire_charge.webp', url: '/items/common/refine/refine_stone2.html' }"
  :core="{ name: '二锻赤铜剑', icon: '/assets/panling/panling/textures/item/axe3.png', url: '/equipments/weapon/warrior/axe3.html' }"
  :result="{ name: '洗炼后的二锻赤铜剑', icon: '/assets/panling/panling/textures/item/axe3.png', url: '/equipments/weapon/warrior/axe3.html' }"
  note="部位材料留空。第一条特性、锻数和已有附灵保留。"
/>

1. 左上「元素」放 **1 枚**对应编号的洗炼石，左中「核心」放目标武器，左下和成品格留空。
2. 按下按钮，从右侧取回武器。指定位置会换成一条随机特性，不与已有词条重复。可洗出的特性见<McGuideLink item="/equipments/weapon/enhance_affixes.html">武器强化特性词条</McGuideLink>。
3. 核对新词条。每次洗炼消耗 1 枚洗炼石，直接覆盖旧词条。更换「利刃」「强弓」等附灵效果要用[附灵石](./enchanting.md)。

## 更换六阶七星防具前缀 {#stars}

<McGuideLink item="/equipments/armor/tier6/">六阶七星圣兽防具</McGuideLink>在锻造时随机获得一个前缀。各部位的七星洗炼石由对应副本的旅行收藏家兑换，每枚需 **16 个对应的副本信物**。

| 洗炼石 | 所需信物 | 旅行收藏家 |
| --- | --- | --- |
| <McGuideLink item="/items/common/refine/refine_stone_legend0.html">七星洗炼石·帽</McGuideLink> | <McGuideLink item="/items/common/instance/instance1_collection.html">皇陵信物</McGuideLink> × 16 | <McGuideLink npc="east/trader_instance1">始皇陵</McGuideLink> |
| <McGuideLink item="/items/common/refine/refine_stone_legend1.html">七星洗炼石·衣</McGuideLink> | <McGuideLink item="/items/common/instance/instance2_collection.html">燃火种</McGuideLink> × 16 | <McGuideLink npc="south/trader_instance2">火焰魔王巢穴</McGuideLink> |
| <McGuideLink item="/items/common/refine/refine_stone_legend2.html">七星洗炼石·裤</McGuideLink> | <McGuideLink item="/items/common/instance/instance3_collection.html">太极碎星</McGuideLink> × 16 | <McGuideLink npc="west/trader_instance3">镇妖塔</McGuideLink> |
| <McGuideLink item="/items/common/refine/refine_stone_legend3.html">七星洗炼石·鞋</McGuideLink> | <McGuideLink item="/items/common/instance/instance4_collection.html">余泪</McGuideLink> × 16 | <McGuideLink npc="west/trader_instance4">哭声回荡山谷</McGuideLink> |

把 **1 枚对应部位的七星洗炼石**放进「元素」，六阶七星防具放进「核心」，「部位材料」留空。按下按钮后，装备保留原有部位、职业、五行和附灵，换成另一个七星前缀。

<McGuideLink item="/equipments/armor/armorskill.html#legend_prefixes">七种传说词缀</McGuideLink>中，每次洗炼都会排除当前前缀，其余六种出现的概率相同。从「天枢」洗到减伤 8% 的「天璇」，单次概率为 **1/6（约 16.7%）**，连续洗六次也不保证出现。

<div class="pl-advanced">

::: info 熔铸产出与洗炼去重实现

武器熔铸（`dzweapon/convert`）读取 `Slot:3b` 武器的 `rare`（`2`～`5` 对应词条洗炼石一～四）与当前锻数 `enhance_lvl`，直接生成 `enhance_lvl + 1` 枚对应洗炼石并移除原武器。

武器词条洗炼（`dzweapon/refine`）先读取其余槽位的 `enhance*_id` 建立排除标记，再按原武器的 `rare`、`limit`、`branch` 与洗炼石指定的槽位编号（洗第 4 槽时 `dzenhance_lvl=4`，可抽出 `36`～`41` 红色特性）重新抽取并覆写对应 Lore 行。七星防具洗炼（`dzlegend/refine`）读取防具当前的 `legend_id`（`0`～`6`），排除旧值后从其余 6 种词缀中等概率抽取并更新 `legend_id`。

:::

</div>
