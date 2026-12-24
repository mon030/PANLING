---
title: 回荡着哭声的山谷
description: 妖鸟之门、山神祭坛，以及哭霸战中元神与远古深海水魂的击杀顺序。
index: true
order: 4
icon: solar:cloud-rain-bold-duotone
category:
  - 进阶指南
  - 游戏指南
  - 副本通关攻略
---


## 进谷准备
**40 级**可进，哭霸的巢穴最多进 **5 人**。

首通可以组 **3～5 人**，防具四阶以上，负责打元神的弓箭手优先换五阶弓。下水的人带[洛神丹](/items/function/potion/yd2.md)，「洛神祝福」和「飞鱼」各持续 10 分钟。第一轮水下没有远古深海水魂，等要下水再喝。

打算去山神祭坛的玩家，想拿最高档生命恢复可以每人留一份[囍饼](/items/food/xibing.md)或[岩烤肉](/items/food/food3.md)（5 分钟生命恢复 II）；想拿长效护盾则可以准备[兔肉煲](/items/food/rabbit_stew.md)、[高级贡蜜](/items/food/honey.md)或任意一种[酒](/items/food/wine/README.md)（100 分钟伤害吸收 III）。


从<McMapLink loc-id="north:哭声回荡的山谷/入口">山谷入口</McMapLink> 进入回荡着哭声的山谷

![入口](https://i.111666.best/image/eRnUkWsqyCmF9IR7CS7qdo.png)

![山谷入口后的雪道](https://i.111666.best/image/dM56vmBmeUTVJrVjQSnpzU.jpeg)



## 妖鸟之门与山神祭坛 {#valley}

#### 妖鸟之门

往北走到 `1200 84 1421` 附近，传送到 `990 67 1545`。击杀金乌妖鸟有 50% 概率掉落[妖鸟之泪](/items/function/instance/bird_tear.md)，每人留一枚。

![击杀金乌妖鸟后有概率掉落妖鸟之泪](https://i.111666.best/image/51YXKav5lK67pVrmM59xqP.png)

到<McMapLink loc-id="north:哭声回荡的山谷/妖鸟之门">妖鸟之门</McMapLink>，把泪投进 <McMapLink loc-id="north:哭声回荡的山谷/妖鸟之门" name="漏斗" coords="991 67 1478">漏斗</McMapLink>。**一次只投一枚**，每次只传送门前 5 格内最近的一人，漏斗里多投的也会被清空。

#### 山神祭坛

传送到后，可以先往右边(东)去<McMapLink loc-id="north:哭声回荡的山谷/山神祭坛">山神祭坛</McMapLink>。把食物丢进漏斗喂给山神，每人每次进本只有一次投食机会。

![山神祭坛](https://i.111666.best/image/nPC7QXMuQBkKnpfN1MFGso.png)
山神祭坛可以跳过。多人投食时轮流靠近漏斗，投食后效果就开始计时，别在祭坛旁等太久。

| 投给山神的食物 | 获得效果 | 持续时间 |
| --- | --- | --- |
| [酥油松茸片](/items/food/food1.md)、[六种茶](/items/food/tea/README.md)（冻顶乌龙、庐山云雾、云海大红袍、湖心龙井、君山银针、瀑布仙茗） | 生命恢复 I | 2 分 30 秒 |
| [包子](/items/food/baozi.md)、[烤地瓜](/items/food/baked_potato.md)、[蜂蜜烤地瓜](/items/food/food4.md)、[烤鱼](/items/food/cooked_cod.md)、[碳烤鱼](/items/food/job2food1.md)、[佛跳墙](/items/food/ftq.md)、[万春羹](/items/food/food2.md) | 生命恢复 I | 3 分 20 秒 |
| [琼浆鲑鱼](/items/food/food0.md)、[秘制·碳烤鲑鱼](/items/food/job2food2.md)、[碳烤兔肉](/items/food/job1food1.md) | 生命恢复 II | 3 分 20 秒 |
| [囍饼](/items/food/xibing.md)、[岩烤肉](/items/food/food3.md) | 生命恢复 II | 5 分钟 |
| [兔肉煲](/items/food/rabbit_stew.md)、[高级贡蜜](/items/food/honey.md)、[四种酒](/items/food/wine/README.md)（绍兴酒、烧刀子、茅台、二锅头）及其他未列出的普通物品 | 伤害吸收 III | 100 分钟 |


#### 路线选择

在山谷入口后的雪道有三条岔路，一条为前往山神祭坛，往左边是跑酷路线，往右边是怪海路线。
建议选择右边的怪海路线，往前往上冲刺即可。

![路线选择](https://i.111666.best/image/lIae1L3pBU4LYFmBtmJOyH.png)

![跑酷路线](https://i.111666.best/image/cjjyq1EIwYAdSWtuVMqaY1.png)

![怪海路线](https://i.111666.best/image/ftfprV1mipFcSWoj3JY8J7.png)

漏在外面的人不能中途补进。战场清空后重新进场，哭霸恢复到 7 格进度。



<div class="pl-advanced">

::: info 祭坛判定

祭坛以 `1259 80 1398` 为中心，选取 5 格内最近且 `instance4_mouth=1` 的玩家，先扣掉投食机会，再按漏斗内物品的原版基底 ID 判定 `instance4_food` 权重（`1`：`apple`/`dried_kelp`/`melon_slice`；`2`：`bread`/`baked_potato`/`cooked_cod`/`mushroom_stew`；`3`：`cooked_chicken`/`cooked_mutton`/`cooked_rabbit`/`cooked_salmon`；`4`：`cooked_beef`/`cooked_porkchop`/`pumpkin_pie`/`golden_carrot`；未命中上述 ID 且非惩罚物时保持为 `0`，给予 6000 秒 `absorption` 等级 2）。效果给离祭坛最近的合资格玩家，和谁丢下物品无关。普通箭（`minecraft:arrow`）会触发瞬间伤害 II，[剧毒-鹤顶丹](/items/function/potion/killpotion.md)（`panling:killpotion`）会触发瞬间伤害 XXI。

:::

</div>

## 妖鸟之王-哭霸

哭霸有 **7 格**进度，每轮 **120 秒**。开场先打空中的[金乌妖鸟的元神](/mobs/instance4.md#mob-instance4_boss_29_ghast)。第二轮起，水下 `944 59 1225` 还会刷出远古深海水魂，分一个人下水找它。每过一轮，场外水位上升 2 格。远古深海水魂和元神各有 500 点生命值，别等天上的元神全死了才下潜。

![哭露与元神的战场](https://i.111666.best/image/4Z2thBxYpFD4p6iX1vVW0B.png)
| 场上剩余目标 | 结果 |
| --- | --- |
| 元神和远古深海水魂都已清光 | 直接过轮，不用等倒计时 |
| 时间到，剩 1 只元神，场内没有远古深海水魂 | 过轮 |
| 时间到，剩 2 只元神 | 补回 1 只并回满元神血量，本轮重打 |
| 时间到，剩 3 只元神 | 元神回满血，哭霸恢复一格，水位回落，最多回到开场状态 |
| 时间到，剩 0～1 只元神，远古深海水魂还活着 | 远古深海水魂回血，重新召唤元神 |

快到时间时，天上只剩一只就先帮水下的队友。认准[远古深海水魂](/mobs/instance4.md#mob-instance4_boss_26_elder_guardian)，普通深海水魂不影响过轮。

<div class="pl-advanced">

::: info 水位与过轮判定

`instance4_bosshp` 从 7 减到 1 时，场地依次淹到 Y=61、63、65、67、69、71。开场时水下还没有远古深海水魂，进度回到 7 时也会回落到开场水位。

`instance4_tick` 每轮从 2400 刻倒数。`instance4_bird` 统计场内恶魂数量，远古深海水魂单独按 `elder_guardian` 检查。元神清零且远古深海水魂不在场时立即过轮，剩一只元神则要等到倒计时归零。

:::

</div>

## 通关奖励 {#rewards}

通关后传送到<McMapLink loc-id="north:哭声回荡的山谷/哭霸奖励房">奖励房</McMapLink>。要开[金宝箱](/loots/chests.md#loot-chests_goldchests_instance4)，先用[金钥匙](/items/function/key/goldkey.md)开箱，再按按钮领奖离开。

每次结算可得[余泪](/items/common/instance/instance4_collection.md) 2 枚、[五阶装备原核](/items/common/acorep/acore5.md) 1 枚、水元素 20 枚。首次领奖解锁「浸透泪水的哭声」，另得[化玉血珀·鞋](/items/common/forge/core_iron_armor_boots.md) 1 枚，资历点增加 15 点，无需开箱。

常规奖励要留 3 格背包空位，首次领奖多留 1 格。空位不足时通过邮件发放。领奖后回到<McMapLink loc-id="north:哭声回荡的山谷" name="山谷传送点" coords="-668.5 108 -637.5">山谷传送点</McMapLink>。

[返回副本目录](./README.md) · [怪物与掉落](/mobs/instance4.md)
