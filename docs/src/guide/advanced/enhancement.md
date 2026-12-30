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

武器每强化一锻，随机增加一条特性，品阶不变。[装备洗炼](./refining.md)可更换指定的武器词条。调整防具品阶或五行属性的材料及步骤见[防具升阶与重锻](#armor)。

## 武器强化流程 {#第一次强化武器}

战士的<McGuideLink item="/equipments/weapon/warrior/axe3.html">赤铜剑［破军］</McGuideLink>从零锻升至一锻需消耗赤铜剑雏形和精炼土元素。携带原剑前往<McMapLink loc-id="ImperialCity:铁匠铺">皇城铁匠铺</McMapLink>兑换材料。

1. 在<McGuideLink npc="middle/tong10">武器锻造师</McGuideLink>处用 1 个<McGuideLink item="/items/common/forge/wcore3.html">赤铜锭</McGuideLink>和 20 枚<McGuideLink item="/items/function/currency/copper.html">铜钱</McGuideLink>换 1 个<McGuideLink item="/items/common/wcorep/wcorep300.html">赤铜剑雏形</McGuideLink>。同阶的<McGuideLink item="/items/common/wcorep/wcorep301.html">战锤雏形</McGuideLink>不能用来强化赤铜剑。
2. 在<McGuideLink npc="middle/tong8">元素精炼师</McGuideLink>处用 20 个普通<McGuideLink item="/items/common/element/normal/earth.html">土元素</McGuideLink>换 4 个<McGuideLink item="/items/common/element/refined/rearth.html">精炼土元素</McGuideLink>。材料齐全后前往锻造室。入口在铁匠铺的石阶上，门前并排有三个红圈。

   <div class="pl-scene-pair">

   ![铁匠铺内通往锻造室的石阶](https://i.111666.best/image/bouwM6cYlV0ZwOpYtOsq1S.jpeg)

   ![红砖炉旁带铁锤图案的锻造台，按钮在红色方块上](https://i.111666.best/image/MG0vdOmLaVgKHWuWQt0E7f.jpeg)

   </div>

3. 打开装备锻造台，清空右侧成品格，按图放入材料和原剑。按下按钮，取回赤铜剑，查看物品说明中的「强化特性」。

<McForgeRecipe
  title="赤铜剑从未强化升到一锻"
  :element="{ name: '精炼土元素', icon: '/assets/panling/minecraft/textures/item/magma_cream.png', count: 4, url: '/items/common/element/refined/rearth.html' }"
  :core="{ name: '赤铜剑雏形[破军]', icon: '/assets/panling/minecraft/textures/item/phantom_membrane.png', url: '/items/common/wcorep/wcorep300.html' }"
  :material="{ name: '赤铜剑[破军]', icon: '/assets/panling/panling/textures/item/axe3.png', url: '/equipments/weapon/warrior/axe3.html' }"
  :result="{ name: '一锻赤铜剑', icon: '/assets/panling/panling/textures/item/axe3.png', url: '/equipments/weapon/warrior/axe3.html' }"
  note="再用相同的雏形和元素强化一次，就能升到二锻。"
/>

::: warning 材料放置与消耗
左上「元素」格放入指定数量的强化材料，左中「核心」格放入 1 个同款雏形，**左下「部位材料」格放入原武器**。左下格留空时，锻造台会消耗雏形和元素，制成一把新武器。
:::

## 每锻用料与强化上限 {#每一锻要准备多少材料}

每锻消耗 1 个雏形，**品阶、职业和分支须与原武器一致**。二至五阶另需[精炼元素](./element-refining.md#refined)，六阶另需<McGuideLink item="/items/common/instance/instance5_collection.html">圣兽徽记</McGuideLink>。表中数量为每锻用量，锻数为该武器的上限。

| 武器品阶 | 战士 | 弓箭手 | 炼丹师 |
| --- | --- | --- | --- |
| 二阶 | 木 × 2，一锻 | 木 × 2，一锻 | — |
| 三阶 | 土 × 4，二锻 | 火 × 4，二锻 | 初始炼丹炉不能强化 |
| 四阶 | 木 × 10，三锻 | 土 × 10，三锻 | 木 × 10，二锻 |
| 五阶 | 金 × 20，三锻 | 木 × 20，三锻 | 火 × 20，三锻 |
| 六阶 | 圣兽徽记 × 16，四锻 | 圣兽徽记 × 16，四锻 | 圣兽徽记 × 16，四锻 |

一阶武器不能强化。赤铜剑从零锻升至二锻，共需 2 个赤铜剑雏形和 8 个精炼土元素。

### 雏形兑换 {#雏形在哪里换}

二至五阶的<McGuideLink item="/items/common/wcorep/">武器雏形</McGuideLink>在皇城武器锻造师处兑换。

| 品阶 | 每个雏形所需材料 |
| --- | --- |
| 二阶 | 10 枚铜钱 |
| 三阶 | 1 个赤铜锭、20 枚铜钱 |
| 四阶 | 1 个<McGuideLink item="/items/common/forge/wcore4.html">玄铁锭</McGuideLink>、8 个<McGuideLink item="/items/function/currency/gold.html">金元宝</McGuideLink> |
| 五阶 | 1 个<McGuideLink item="/items/common/forge/wcore5.html">灵玉简</McGuideLink>、4 张<McGuideLink item="/items/function/currency/silver.html">银票</McGuideLink> |

炼丹师强化<McGuideLink item="/equipments/weapon/alchemist/furnace4.html">锁魂炉</McGuideLink>和<McGuideLink item="/equipments/weapon/alchemist/furnace5.html">七煞鼎</McGuideLink>时，对应的雏形分别为<McGuideLink item="/items/common/wcorep/wcorep420.html">锁魂链</McGuideLink>和<McGuideLink item="/items/common/wcorep/wcorep520.html">七煞丹</McGuideLink>。

六阶雏形由圣山的<McGuideLink npc="penglai/trader_legend_forge">神匠·无名</McGuideLink>兑换，每个需 1 个<McGuideLink item="/items/common/forge/core_iron_weapon.html">九转镔铁</McGuideLink>和 16 张银票。强化时另在锻造台放入 16 枚圣兽徽记。

### 强化特性 {#强化后能得到什么}

材料匹配且武器未满锻时，每锻随机增加一条特性，不会与已有词条重复。可获得的特性取决于武器品阶、职业和分支，完整列表及六阶四锻专属的红色特性见<McGuideLink item="/equipments/weapon/enhance_affixes.html">武器强化特性词条</McGuideLink>。

战士的「力击」使近战额外造成 1.5 点伤害，弓箭手的「张弓」提高 1 点最终箭矢强度，炼丹师的「回流」增加 5% 阵法冷却缩减。

未生成成品时，检查右侧成品格是否已清空、武器是否已满锻，并核对雏形分支、元素种类和数量。满锻后仍可[洗炼指定词条](./refining.md)或[附灵](./enchanting.md)。

## 防具升阶与重锻 {#armor}

普通五行防具升阶或重锻时，在<McGuideLink npc="middle/tong9">装备锻造师</McGuideLink>处换取目标品阶的防具<McGuideLink item="/items/common/acorep/">锻核</McGuideLink>。「元素」格只放一种精炼元素，成品的<McGuideLink item="/equipments/armor/armorskill.html">五行套装效果</McGuideLink>由该元素决定。

| 目标品阶 | 元素 | 核心 | 部位材料 |
| --- | --- | --- | --- |
| 二阶 | 1 个 | 对应职业的二阶锻核 | 初心者或二阶防具 |
| 三阶 | 2 个 | 三阶锻核 | 二阶或三阶防具 |
| 四阶 | 8 个 | 四阶锻核 | 三阶或四阶防具 |
| 五阶 | 20 个 | 五阶锻核 | 四阶或五阶防具 |

升阶和重锻都保留原部位。二阶防具的职业由锻核决定，三至五阶沿用原防具的职业和附灵。

同阶重锻可以更换五行属性。将三阶木系胸甲、三阶锻核和 2 个精炼金元素按上表放入锻造台，成品仍是三阶胸甲，属性改为金系。

锻造<McGuideLink item="/equipments/armor/tier6/">六阶七星防具</McGuideLink>时，「部位材料」放五阶圣兽防具，「核心」放对应部位的化玉血珀，「元素」放 16 个对应的秘境信物。

| 防具部位 | 秘境信物 |
| --- | --- |
| 头 | <McGuideLink item="/items/common/instance/instance1_collection.html">皇陵信物</McGuideLink> |
| 衣 | <McGuideLink item="/items/common/instance/instance2_collection.html">燃火种</McGuideLink> |
| 裤 | <McGuideLink item="/items/common/instance/instance3_collection.html">太极碎星</McGuideLink> |
| 鞋 | <McGuideLink item="/items/common/instance/instance4_collection.html">余泪</McGuideLink> |

成品随机获得一个[可洗炼的七星前缀](./refining.md#stars)。

另见[铁匠铺锻造设备使用说明](../../stories/other/smithing.md#te23)和[传说装备的觉醒锻造](../../stories/other/smithing.md#legend)。

<div class="pl-advanced">

::: info 锻造台槽位编号与词条抽取判定

装备锻造台实为九宫格发射器（`minecraft:dispenser`）：左上「元素」、左中「核心」、左下「部位材料」与右侧「成品」分别对应 `Slot:0b`、`Slot:3b`、`Slot:6b`、`Slot:5b`（仅当 `Slot:5b` 为空时才会执行 `#pld:dzmain` 配方）。

武器强化（`pld:system/dz/dzweapon/enhance`）校验 `Slot:3b` 雏形与 `Slot:6b` 原武器的 `rare`（品阶）、`limit`（职业）、`branch`（分支）一致且 `enhance_lvl < enhance_lvl_max`，按权重抽取不与已有 `enhance1_id`～`enhance4_id` 重复的词条；仅当目标锻数 `dzenhance_lvl=4`（六阶四锻）时才将编号 `36`～`41` 的红色特性纳入抽取池。炼丹师丹炉的点燃、击退类特性由 `limit2_enhance` 直接写入原版 `Enchantments`。

:::

</div>
