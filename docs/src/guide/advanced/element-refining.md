---
title: 即时元素炼化
description: 炼丹师如何取得普通、精炼和浓缩元素，使用炼丹炉施放十五种五行阵法，查看各阵法的范围、效果与冷却时间。
index: true
order: 3
icon: solar:jar-of-pills-2-bold-duotone
editLink: false
category:
  - 进阶指南
  - 游戏指南
---

炼丹师一手持炉，另一手持元素，右键施阵，主副手可以互换。初始的三阶炉能用普通元素和精炼元素。使用浓缩元素前需通过[太上老君的试炼](./laojun-trial.md)。

| 元素 | 最低要求 | 基础冷却 | 成功施放所得经验 |
| --- | --- | --- | --- |
| [普通元素](#五行阵法效果) | 三阶炼丹炉 | 约 2.5 秒 | 5 点 |
| [精炼元素](#refined) | 三阶炼丹炉 | 约 8 秒 | 10 点 |
| [浓缩元素](#concentrated) | 通过试炼，40 级，五阶丹炉 | 约 30 秒 | 20 点 |

**同一属性的三种元素共用冷却。** 用浓缩木元素治疗后，冷却期间普通木阵也无法施放，仍可切换土元素为队友加盾。装备的阵法冷却缩减能缩短这段时间。

## 准备丹炉和元素

- **炼丹炉**　用<McGuideLink item="/items/task/story.html#newchange">新手装备兑换券</McGuideLink>在[本族兑换点](../basic/supplies.md)换取<McGuideLink item="/equipments/weapon/alchemist/furnace3.html">三阶炼丹炉</McGuideLink>。兑换券用完后，可在<McMapLink loc-id="ImperialCity:铁匠铺">皇城铁匠铺</McMapLink>找<McGuideLink npc="middle/tong2">武器销售员</McGuideLink>购买，售价 20 枚<McGuideLink item="/items/function/currency/copper.html">铜钱</McGuideLink>。
- **普通元素**　野外收集的<McGuideLink item="/items/common/element/normal/">普通五行元素</McGuideLink>可直接施阵。更换属性时，找皇城的<McGuideLink npc="middle/tong12">元素回收员</McGuideLink>，用 3 个同种普通元素和 1 枚铜钱换 1 张<McGuideLink item="/items/function/ticket/element_tick.html">元素兑换券</McGuideLink>，再兑换所需属性的普通元素 3 个。
- **教学书（可选）**　到<McMapLink loc-id="ImperialCity:丹药铺">皇城丹药铺</McMapLink>找<McGuideLink npc="middle/te25">炼丹铺掌柜</McGuideLink>，用 1 个<McGuideLink item="/items/function/npc_bubble.html">NPC 对话泡泡</McGuideLink>换取[《即时元素炼化》](../../stories/other/element-refining.md#te40)。

## 第一次施放

把炼丹炉放在副手，主手拿一个**普通木元素**，按右键就能治疗自己和附近的队友。成功施放通常消耗 1 个手持的元素，触发武器的免消耗效果时会保留该元素。

离开职业教学区后，首次成功施放普通元素阵法可解锁成就「基本功」，获得 10 点资历。教学区内的施放不计入该成就。

## 普通元素的五行阵法效果 {#五行阵法效果}

除了金元素攻击单个目标，木、水、火、土都作用于自身周围 **5 格内最近的 5 名玩家**，包括自己。组队时先靠近需要帮助的队友再施放。

| 普通元素 | 阵法 | 效果 |
| --- | --- | --- |
| <McGuideLink item="/items/common/element/normal/metal.html">金</McGuideLink> | 蚀骨刺 | 攻击范围内最近的一只怪物，基础伤害为阵法强度的 250%。三阶炉范围为 5 格，四阶及以上为 10 格。 |
| <McGuideLink item="/items/common/element/normal/wood.html">木</McGuideLink> | 若木露 | 立即给予瞬间治疗 II，随后提供 5～15 秒的生命恢复。 |
| <McGuideLink item="/items/common/element/normal/water.html">水</McGuideLink> | 活水泉 | 清除中毒和凋零。范围内无人需要解除这两种效果时，不消耗水元素。 |
| <McGuideLink item="/items/common/element/normal/fire.html">火</McGuideLink> | 引火烛 | 提供 10～30 秒的防火效果，适合在接近火焰或熔岩前施放。 |
| <McGuideLink item="/items/common/element/normal/earth.html">土</McGuideLink> | 厚土御 | 提供伤害吸收 I～IV，持续最多 30 分钟。受到伤害时优先消耗额外的生命值。 |

木、火的持续时间和土的护盾等级随阵法强度提高。教学书把木、火阵法写作「若木吟」「引火种」，施放时显示的是「若木露」「引火烛」。书中说金元素随机选敌，实际会选最近的怪物。

## 精炼元素与元素弹射技法 {#refined}

### 元素精炼与换回 {#在哪里精炼}

<McMapLink loc-id="ImperialCity:铁匠铺">皇城铁匠铺</McMapLink>的<McGuideLink npc="middle/tong8">元素精炼师</McGuideLink>提供双向兑换。5 个同属性普通元素可兑换 1 个精炼元素，1 个精炼元素也可换回 5 个对应属性的普通元素。

本族领地的精炼比例相同。人族找<McGuideLink npc="ren/renmain3">铁匠铺掌柜</McGuideLink>，妖族找<McGuideLink npc="yao/yaomain3">铁匠铺掌柜</McGuideLink>，仙族找<McGuideLink npc="xian/xianmain3">仙器铺掌柜</McGuideLink>，战神族找<McGuideLink npc="zhan/zhanmain3">战备资源部负责人</McGuideLink>，神族找<McGuideLink npc="shen/shenmain3">资源中心负责人</McGuideLink>。

### 精炼阵法效果

把手中的普通元素换成精炼元素，持炉右键施放。首次成功施放可解锁 **「元素学徒」**，获得 **10 点资历**。

| 精炼元素 | 阵法 | 效果 |
| --- | --- | --- |
| <McGuideLink item="/items/common/element/refined/rmetal.html">金</McGuideLink> | 蚀骨穿心箭 | 攻击正前方宽 3 格、长 5 格范围内的怪物。基础伤害为阵法强度的 500%，目标生命值不高于一半时伤害翻倍。 |
| <McGuideLink item="/items/common/element/refined/rwood.html">木</McGuideLink> | 补气还元帖 | 用苏生线连接自己与 8 格内最近的一名队友，持续约 10 秒。双方每 2 秒获得一次瞬间治疗，并获得抗性提升和饱和，周围 3 格内的其他玩家获得生命恢复。相距超过 8 格会断线。 |
| <McGuideLink item="/items/common/element/refined/rwater.html">水</McGuideLink> | 活水驱毒泉 | 为 10 格内最近的 3 名玩家（含自己）提供 20 秒防火和抗毒，期间持续清除中毒。 |
| <McGuideLink item="/items/common/element/refined/rfire.html">火</McGuideLink> | 炎帝激烈印 | 自身阵法强度提高 20%，持续约 10 秒。身边掉落 3 枚<McGuideLink item="/items/function/zf_fire_mark.html">烈火印</McGuideLink>，约 10 秒后消失。拾取者对应职业的攻击属性提高 20%，每多拾取一枚延长约 5 秒，增幅不叠加。 |
| <McGuideLink item="/items/common/element/refined/rearth.html">土</McGuideLink> | 厚土震岩荡 | 为 5 格内最近的 5 名玩家（含自己）提供可吸收 8 点伤害的护盾，持续 30 秒。三段震荡波从施法处向外扩至 5 格，命中造成阵法强度 100% 的伤害，并眩晕非副本首领约 2 秒。 |

精炼木元素需要队友才能连线，单人回血用普通木元素。[《炼丹炉的另一种用法》](../../stories/other/element-refining.md#te6)中的「沙尘迷眼界」在施放时显示为「厚土震岩荡」。

## 浓缩元素与元素炼化大法 {#concentrated}

### 找药童兑换结晶

通过[太上老君的试炼](./laojun-trial.md)后，到<McMapLink loc-id="other:太上老君试炼之池">试炼之池下层</McMapLink>找<McGuideLink npc="penglai/tong2c">药童</McGuideLink>。药童收取**同属性的普通元素**和<McGuideLink item="/items/common/fish/salmon.html">生鲑鱼</McGuideLink>，金、木、水、火、土都能换，出发前无需先精炼。

| 交给药童 | 获得 | 每个结晶消耗的普通元素 |
| --- | --- | --- |
| 48 个普通元素和 1 条生鲑鱼 | 1 个同属性浓缩元素 | 48 个 |
| 64 个普通元素和 2 条生鲑鱼 | 2 个同属性浓缩元素 | 32 个 |

一次换两个结晶，第二种配方能省 **32 个普通元素**。[《秘术-元素炼化大法》](../../stories/other/element-mastery.md#te31)可另用 5 条生鲑鱼向旁边的<McGuideLink npc="penglai/tong1c">太上老君</McGuideLink>兑换。

### 浓缩阵法效果

40 级起可以使用五阶<McGuideLink item="/equipments/weapon/alchemist/furnace5.html">七煞鼎</McGuideLink>，50 级起也可以使用六阶<McGuideLink item="/equipments/weapon/alchemist/furnace6.html">混元神鼎</McGuideLink>。另一只手拿浓缩元素，按右键施阵。首次成功施放可解锁 **「元素使者」**，获得 **15 点资历**。

**金阵看丹炉品阶，其他四阵看阵法强度。** 五阶炉的金阵半径为 20 格，六阶炉为 50 格。木、水、火、土阵以自身为中心，阵法强度低于 35 时半径为 20 格，达到 35 后扩大到 50 格。下表最后一列列出强化后的变化。

| 浓缩元素 | 阵法 | 20 格范围的效果 | 扩大到 50 格后的变化 |
| --- | --- | --- | --- |
| <McGuideLink item="/items/common/element/concentrated/armetal.html">金</McGuideLink> | 蚀骨旋风 | 对范围内所有怪物造成阵法强度 600% 的基础伤害。 | 伤害倍率不变，覆盖更多目标。 |
| <McGuideLink item="/items/common/element/concentrated/arwood.html">木</McGuideLink> | 生机领域 | 群体瞬间治疗 VI，给予 5 秒生命恢复 III、1 秒饱和和 60 秒生命提升 III，同时清除负面效果。 | 瞬间治疗升至 VII，生命恢复升至 IV，饱和延长至 2 秒，生命提升改为 IV、持续 120 秒。**净化仍限 20 格内**。 |
| <McGuideLink item="/items/common/element/concentrated/arwater.html">水</McGuideLink> | 毒潮汹涌 | 玩家在 60 秒内持续清除中毒和凋零。怪物受到 10 秒中毒 X 和凋零 X。 | 玩家抗毒延长至 120 秒，额外清除缓慢、虚弱和饥饿。怪物的中毒和凋零延长至 30 秒。 |
| <McGuideLink item="/items/common/element/concentrated/arfire.html">火</McGuideLink> | 祝融结界 | 玩家获得 120 秒防火，以及 60 秒力量 II 和速度 I。 | 防火延长至 200 秒，力量升至 IV，速度升至 II。 |
| <McGuideLink item="/items/common/element/concentrated/arearth.html">土</McGuideLink> | 气脉封锁 | 玩家获得 30 分钟伤害吸收 IV 和 120 秒抗性提升 I。周围生物受到 120 秒虚弱 X 和缓慢 X。 | 伤害吸收升至 V，抗性提升升至 II。虚弱和缓慢延长至 240 秒。 |

队友中了多种负面效果时，让他们靠到 **20 格内**再放生机领域。它能一次清除中毒、凋零、虚弱、饥饿、反胃和缓慢。如果敌人会反复施毒，再用毒潮汹涌持续抗毒。

<div class="pl-advanced">

::: info 五行冷却计分板与阵法强度档位

金、木、水、火、土分别使用个人冷却计分项 `zf_cool_metal`、`zf_cool_wood`、`zf_cool_water`、`zf_cool_fire`、`zf_cool_earth`（每刻减 1）。普通、精炼、浓缩阵法的基础冷却分别为 `50`、`160`、`600` 刻，施放时按阵法冷却缩减 `zf_cool_reduce` 折算实际刻数，并按不消耗率 `zf_consume_reduce` 掷骰决定是否保留手持元素。

手持丹炉品阶记在 `zf_hold_ldl`（主手为正、副手为负，绝对值 `1`～`4` 依次对应三至六阶丹炉）；阵法强度 `zf_str` 先以十分之一点为单位汇总基础值与百分比乘区，末尾整除 `10`。浓缩金阵仅按 `|zf_hold_ldl|` 为 `3` 或 `4` 区分 20 格与 50 格半径；浓缩木、水、火、土阵则在 `zf_str ≥ 35` 时切换为 50 格强化档位。

:::

</div>
