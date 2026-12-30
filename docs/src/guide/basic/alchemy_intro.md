---
title: 炼丹入门
index: true
icon: cuida:medicine-outline
editLink: false
author: "丹药铺掌柜"
category:
  - 基础教程
  - 游戏指南
prev: false
next: ./alchemy_guide
---

## 初级逢木回春露 {#第一炉先做逢木回春露}

投掷用的治疗药在城里的炼丹房制作。在野外给队友回血，也可以一手持<McGuideLink item="/equipments/weapon/alchemist/furnace3.html">炼丹炉</McGuideLink>，另一手持普通木元素，右键施放[即时元素炼化](./alchemy_skill.md)。

1 份初级药引和 5 个普通木元素可炼出 16 瓶初级逢木回春露，限炼丹师使用。教学书中的「逢木回春泉」和背包里的「逢木回春露」指的是同一种药。

## 材料来源 {#一、去哪里找材料}

- <McGuideLink item="/items/common/yy/yy1.html">初级药引</McGuideLink>有几率从龙鳞之森的骷髅身上掉落。也可带上<McGuideLink item="/items/common/medicinal_liquor.html">神秘的药酒</McGuideLink>，到皇城收购市集找<McGuideLink npc="middle/tong14">古董收购员</McGuideLink>，用 2 份药酒换 1 份初级药引。
- <McGuideLink item="/items/common/element/normal/wood.html">普通木元素</McGuideLink>可在[龙须镇附近](./longxutown.md)打僵尸、骷髅或蜘蛛获得。精炼前需预留本配方所需的普通木元素。

## 炼丹炉摆法 {#二、五个格子怎么放}

到<McMapLink loc-id="ImperialCity:丹药铺">皇城丹药铺</McMapLink>附设的炼丹房，打开标有「炼丹炉」的容器。从左往右，第一格放初级药引 × 1，第二格放木元素 × 5，后三格留空。

<McAlchemyRecipe recipe-id="fd11" />

药引后面的元素按**金 → 木 → 水 → 火 → 土**排列，跳过配方中未使用的属性，**中间不留空格**。炼制<McGuideLink item="/items/function/potion/yd1.html">万灵丹-速</McGuideLink>只用金和水，前三格依次放初级药引 × 1、金 × 5、水 × 5。

## 开炉与取药 {#三、按下按钮后怎么判断成功}

![皇城炼丹房，炼丹炉在蓝白地毯中央，石按钮位于炉后两根红柱之间的木墙上](https://i.111666.best/image/zATlpBE7hYLgh63c1Zro77.jpeg)

关闭容器界面，按炉前的「开始炼丹」按钮。看到「炼丹完成！」后，重新开炉取药。材料仍在原位时，按下面几项检查。

1. 核对药引品阶和元素用量。5 个木元素可搭配初级药引，使用中级药引时，5 个木元素不足以炼出成品。
2. 每次只放一炉的量，整组 64 个木元素要按配方拆分。
3. 只用普通元素，同种元素放在一格，取走上一炉的成品。配方不匹配时材料不会消耗，可以取出重放。

## 丹药品阶与双倍配方 {#四、升级和双倍怎么选}

每炉只放 1 份药引。炼制逢木回春露时，10 个木元素搭配初级药引可按双倍配方炼制，搭配<McGuideLink item="/items/common/yy/yy2.html">中级药引</McGuideLink>则按普通配方炼制。

| 逢木回春露 | 普通配方 | 双倍配方 |
| --- | --- | --- |
| <McGuideLink item="/items/function/potion/fd11.html">初级</McGuideLink> | 木 × 5 → 16 瓶 | 木 × 10 → 32 瓶 |
| <McGuideLink item="/items/function/potion/fd12.html">中级</McGuideLink> | 木 × 10 → 24 瓶 | 木 × 20 → 48 瓶 |
| <McGuideLink item="/items/function/potion/fd13.html">高级</McGuideLink> | 木 × 15 → 32 瓶 | 木 × 30 → 64 瓶 |

只有**逢木回春露、封喉**支持双倍。万灵丹的速、跃两种配方和洛神丹只用初级药引。起死回生泉、见血封喉各有专用的究极药引。其余药方和每炉产量见[炼丹集注](./alchemy_guide.md)。

游戏内教学书见[《炼丹入门》与《丹药集注》原文](/stories/other/alchemy.md)。

<div class="pl-advanced">

::: info 五格漏斗配方匹配机制

炼丹炉实为五格漏斗（`minecraft:hopper`）。按下按钮后，`pld:system/ld/ldmain1` 先将漏斗克隆至上方 7 格作为对照副本，统计非空格数 `ld_count` 后遍历 `#pld:ld_recipes` 严格校验 `Slot:0b`～`4b` 的物品 ID 与精确堆叠数 `Count`（多放材料、拆成多格或中间留空均不会命中任何配方，原物品保持不变）；比对副本检测到漏斗内容被替换为成品后即判定 `ldsuccess=1`，并授予进度 `pld:experience/job/2/ld`。

:::

</div>
