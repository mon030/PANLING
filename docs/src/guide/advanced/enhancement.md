---
title: 装备强化
description: 用赤铜剑演示武器强化，按职业查每一锻的材料和上限，了解防具升阶、换元素与七星锻造。
index: true
order: 5
icon: mdi:hammer-wrench
editLink: false
category:
  - 进阶指南
  - 游戏指南
---

想给武器多加一条随机特性，就用同款雏形**强化**。想提高防具品阶或换一套五行效果，去看[防具升阶与重锻](#armor)。如果已经有了词条，只想换掉其中一条，用[装备洗炼](./refining.md)更合适。

## 第一次强化武器

以战士的<McGuideLink item="/equipments/weapon/warrior/axe3.html">赤铜剑［破军］</McGuideLink>为例。假设你已经有一把未强化的赤铜剑，到<McMapLink loc-id="ImperialCity:铁匠铺">皇城铁匠铺</McMapLink>准备下一锻的材料。

1. 找<McGuideLink npc="middle/tong10">武器锻造师</McGuideLink>，用 1 个<McGuideLink item="/items/common/forge/wcore3.html">赤铜锭</McGuideLink>和 20 枚<McGuideLink item="/items/function/currency/copper.html">铜钱</McGuideLink>换 1 个<McGuideLink item="/items/common/wcorep/wcorep300.html">赤铜剑雏形</McGuideLink>。注意别换成同阶的<McGuideLink item="/items/common/wcorep/wcorep301.html">战锤雏形</McGuideLink>。
2. 找<McGuideLink npc="middle/tong8">元素精炼师</McGuideLink>，用 20 个普通<McGuideLink item="/items/common/element/normal/earth.html">土元素</McGuideLink>换 4 个<McGuideLink item="/items/common/element/refined/rearth.html">精炼土元素</McGuideLink>。已有精炼土元素就可以直接去锻造室。
3. 打开装备锻造台，清空成品格。按下图摆好三格，按下按钮，从右侧取回赤铜剑，查看物品说明中的「强化特性」。

<McForgeRecipe
  title="赤铜剑从未强化升到一锻"
  :element="{ name: '精炼土元素', icon: '/assets/panling/minecraft/textures/item/magma_cream.png', count: 4, url: '/items/common/element/refined/rearth.html' }"
  :core="{ name: '赤铜剑雏形[破军]', icon: '/assets/panling/minecraft/textures/item/phantom_membrane.png', url: '/items/common/wcorep/wcorep300.html' }"
  :material="{ name: '赤铜剑[破军]', icon: '/assets/panling/panling/textures/item/axe3.png', url: '/equipments/weapon/warrior/axe3.html' }"
  :result="{ name: '一锻赤铜剑', icon: '/assets/panling/panling/textures/item/axe3.png', url: '/equipments/weapon/warrior/axe3.html' }"
  note="再用相同的雏形和元素强化一次，就能升到二锻。"
/>

::: warning 别漏放原武器
左上「元素」放指定数量的材料，左中「核心」放 1 个同款雏形，**左下「部位材料」放要强化的武器**。如果左下留空，配方就会做出一把新武器，雏形和元素也会消耗。
:::

## 每一锻要准备多少材料

每次强化都要重新准备 **1 个同品阶、同职业、同分支的雏形**。下表列出每次另外要放进「元素」格的材料与该武器的强化上限。二至五阶用[精炼元素](./element-refining.md#refined)，六阶用<McGuideLink item="/items/common/instance/instance5_collection.html">圣兽徽记</McGuideLink>。

| 武器品阶 | 战士 | 弓箭手 | 炼丹师 |
| --- | --- | --- | --- |
| 二阶 | 木 × 2，一锻 | 木 × 2，一锻 | — |
| 三阶 | 土 × 4，二锻 | 火 × 4，二锻 | 初始炼丹炉不能强化 |
| 四阶 | 木 × 10，三锻 | 土 × 10，三锻 | 木 × 10，二锻 |
| 五阶 | 金 × 20，三锻 | 木 × 20，三锻 | 火 × 20，三锻 |
| 六阶 | 圣兽徽记 × 16，四锻 | 圣兽徽记 × 16，四锻 | 圣兽徽记 × 16，四锻 |

一阶武器不能强化。强化只增加锻数，武器品阶保持不变。比如把已有的赤铜剑从零锻升到二锻，一共要 **2 个赤铜剑雏形和 8 个精炼土元素**。

### 雏形在哪里换

皇城武器锻造师出售二至五阶的<McGuideLink item="/items/common/wcorep/">武器雏形</McGuideLink>。每个二阶雏形要 10 枚铜钱。三阶要 1 个赤铜锭和 20 枚铜钱，四阶要 1 个<McGuideLink item="/items/common/forge/wcore4.html">玄铁锭</McGuideLink>和 8 个<McGuideLink item="/items/function/currency/gold.html">金元宝</McGuideLink>，五阶要 1 个<McGuideLink item="/items/common/forge/wcore5.html">灵玉简</McGuideLink>和 4 张<McGuideLink item="/items/function/currency/silver.html">银票</McGuideLink>。<McGuideLink item="/equipments/weapon/alchemist/furnace4.html">锁魂炉</McGuideLink>和<McGuideLink item="/equipments/weapon/alchemist/furnace5.html">七煞鼎</McGuideLink>对应的材料分别叫<McGuideLink item="/items/common/wcorep/wcorep420.html">锁魂链</McGuideLink>和<McGuideLink item="/items/common/wcorep/wcorep520.html">七煞丹</McGuideLink>。

六阶雏形找圣山的<McGuideLink npc="penglai/trader_legend_forge">神匠·无名</McGuideLink>，用 1 个<McGuideLink item="/items/common/forge/core_iron_weapon.html">九转镔铁</McGuideLink>和 16 张银票换取。锻造台还要另外放 16 枚圣兽徽记。

### 强化后能得到什么

每一锻随机增加一条与已有特性不重复的词条。可出现的词条随武器品阶、职业和分支变化，完整列表与六阶四锻专属红色特性见<McGuideLink item="/equipments/weapon/enhance_affixes.html">武器强化特性词条</McGuideLink>。例如战士的「力击」使近战额外造成 1.5 点伤害，弓箭手的「张弓」提高 1 点最终箭矢强度，炼丹师的「回流」增加 5% 阵法冷却缩减。材料匹配且未满锻时，随机的是词条内容。

如果按下按钮没出成品，先清空右侧成品格，再检查雏形分支、元素种类和数量是否完全一致，最后核对当前锻数。满锻后仍可[洗炼指定词条](./refining.md)或[附灵](./enchanting.md)。

## 防具升阶与重锻 {#armor}

普通五行防具用**防具锻核**升阶。在<McGuideLink npc="middle/tong9">装备锻造师</McGuideLink>处换取目标品阶的<McGuideLink item="/items/common/acorep/">锻核</McGuideLink>，按下表放材料。元素格只放一种精炼元素，它决定成品的<McGuideLink item="/equipments/armor/armorskill.html">五行套装效果</McGuideLink>。

| 目标品阶 | 元素 | 核心 | 部位材料 |
| --- | --- | --- | --- |
| 二阶 | 1 个 | 对应职业的二阶锻核 | 初心者或二阶防具 |
| 三阶 | 2 个 | 三阶锻核 | 二阶或三阶防具 |
| 四阶 | 8 个 | 四阶锻核 | 三阶或四阶防具 |
| 五阶 | 20 个 | 五阶锻核 | 四阶或五阶防具 |

放头盔就得到头盔，放胸甲就得到胸甲。二阶由锻核决定职业，三至五阶继承原防具的职业和已有附灵。想把三阶木系胸甲换成三阶金系，放入原胸甲、三阶锻核和 2 个精炼金元素即可。

升到<McGuideLink item="/equipments/armor/tier6/">六阶七星防具</McGuideLink>时，「部位材料」放五阶圣兽防具，「核心」放对应部位的化玉血珀，「元素」放 16 个对应秘境信物。头、衣、裤、鞋依次对应<McGuideLink item="/items/common/instance/instance1_collection.html">皇陵信物</McGuideLink>、<McGuideLink item="/items/common/instance/instance2_collection.html">燃火种</McGuideLink>、<McGuideLink item="/items/common/instance/instance3_collection.html">太极碎星</McGuideLink>、<McGuideLink item="/items/common/instance/instance4_collection.html">余泪</McGuideLink>。成品随机获得一个[可洗炼的七星前缀](./refining.md#stars)。

另见[铁匠铺锻造设备使用说明](../../stories/other/smithing.md#te23)和[传说装备的觉醒锻造](../../stories/other/smithing.md#legend)。
