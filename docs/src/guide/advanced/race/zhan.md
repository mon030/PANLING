---
title: 战神族专属支线
description: 从公孙小少爷手中取得发钗，经月老庙进入公孙王府。列出武师和护卫、职业奖励及千丝谷忘尘家的钥匙用法。
index: true
order: 5
icon: solar:shield-bold-duotone
category:
  - 进阶指南
  - 游戏指南
  - 种族专属支线
---

| 任务 | 接取条件 | 主要奖励 |
| --- | --- | --- |
| [离家出走的小少爷](#side) | 战神族 | 银票 2 张、护甲 +2、[职业加成](#reward) |
| [神族四兽的恐怖](#truth) | 本族主线通关，资历点 300、本族好感 50 | 生命上限 +2 |

## 离家出走的小少爷 {#side}

从皇城南门往焱砂大漠走，在进入沙漠前的草地上找<McMapLink loc-id="south:公孙小少爷">灰色尖顶的木亭</McMapLink>。穿紫衣的<McGuideLink npc="south/ze1">公孙小少爷</McGuideLink><McQuickCommand command="-52 51 325" label="坐标" icon-only />就在亭内。用 1 枚<McGuideLink item="/items/task/proof/zm3.html">战神族证明</McGuideLink>换取<McGuideLink item="/items/task/story.html#ze">娘亲的发钗</McGuideLink>。想读完剧情，可再花 1 枚证明换[《离家出走的小少爷》](/stories/zhan/reunion.md#ze1)，带去月老庙。

![林边草地上的灰顶凉亭，公孙小少爷站在亭内](https://i.111666.best/image/aWR6pjJAh7CFwT7AY1FzyK.jpeg)

### 将发钗交给蚀日

回皇城的<McMapLink loc-id="ImperialCity:月老庙">月老庙</McMapLink>。从两棵树之间上台阶，走到<McGuideLink npc="middle/zhanmain5">月老庙管理人-蚀日</McGuideLink>身后。将发钗丢进「将东西交给蚀日」牌子下的<McMapLink loc-id="ImperialCity:月老庙" name="漏斗" coords="272 46 -187">漏斗</McMapLink><McQuickCommand command="272 46 -187" label="坐标" icon-only />。

![月老庙前的树木和嵌着亮石的台阶](https://i.111666.best/image/qbEvUsO32MZSwxzYHtdr8A.jpeg)

进屋后可用上一本书向<McGuideLink npc="middle/ze2">蚀日</McGuideLink>换[《蚀日的委托》](/stories/zhan/reunion.md#ze2)。走到「和蚀日交谈完毕后 由此离开」的牌子旁，**踩踏板离开**<McQuickCommand command="276 24 -178" label="坐标" icon-only />，再去公孙王府。

### 击退王府武师和护卫

<McMapLink loc-id="ImperialCity:公孙王府">公孙王府</McMapLink>正门有灰瓦、红柱和成对的灯笼。走到木门前<McQuickCommand command="283 44 -7" label="坐标" icon-only />稍候，自动传入院中开战，无需钥匙。院内同时有四名敌人，单人挑战建议升到 30 级，穿四阶装备，备好疗伤丹。

![公孙王府正门，在红柱之间的木门前等候传送](https://i.111666.best/image/MKcjNhP2XTShotKWurUiT2.jpeg)

| 敌人 | 数量 | 每名生命值 | 攻击方式 |
| --- | --- | --- | --- |
| <McGuideLink mob="trials/ex_zhan_ze_zombie">公孙王府武师</McGuideLink> | 2 | 75 | 铁斧近战，攻击力 13 |
| <McGuideLink mob="trials/ex_zhan_ze_skeleton">公孙王府护卫</McGuideLink> | 2 | 50 | 弓箭远射，伤害约 6 点 |

先与武师拉开距离，避开护卫的箭。清场后不用捡任务物品。面向内院红门，按左侧「击退武师后 按下按钮 和公孙老爷谈谈吧」旁的按钮<McQuickCommand command="280 45 -23" label="坐标" icon-only />。

进屋后可用《蚀日的委托》向<McGuideLink npc="middle/ze3">公孙老爷</McGuideLink>换[《父子重逢》](/stories/zhan/reunion.md#ze3)。按出口按钮<McQuickCommand command="293 44 -26" label="坐标" icon-only />离开即完成任务，无需再回凉亭。

### 王府奖励 {#reward}

护甲 +2，战神族好感 +14、人族好感 +10。首次取得「父子重逢」成就，资历点 +20。结算提示写着 1 张<McGuideLink item="/items/function/currency/silver.html">银票</McGuideLink>，另有 1 张直接放入背包，离开前留出空位。

| 职业 | 额外加成 |
| --- | --- |
| 战士 | 近战攻击 +1.5 |
| 弓箭手 | 箭矢强度 +1 |
| 炼丹师 | 阵法强度 +1 |

<div class="pl-advanced">

::: info 王府战斗触发、清场判定与双银票来源

月老庙漏斗 `272 45 -187` 首格检出 `panling:ze` 后传入屋内，必须踩出口踏板执行 `pld:system/ex_zhan/leave_ze2` 将 `ex_zhan_battle` 设为 `1`（直接回城离开不会置位），公孙王府正门（`280 44 -10` 起 `dx=7, dy=7, dz=4`）才会对 `race=3, ex_zhan_battle=1` 的玩家触发 `in_battle`。

`in_battle` 在院内生成 2 只 `zombie`（武师）与 2 只 `skeleton`（护卫），但内院按钮 `out_battle` 校验场地（`279 44 -23` 起 `dx=9, dy=7, dz=12`）时写为 `type=zombified_piglin` 与 `type=skeleton`，实际仅检测 2 名远程护卫是否清除，通过后将 `ex_zhan_battle` 设为 `2`。结算函数 `pld:system/ex_zhan/reward` 在调用 `reward/check`（按空槽发放或邮寄 1 张银票）后，又额外执行了一次 `give @s ... panling:silver_ticket`，因此实得 2 张银票；同时将 `ex_zhan` 设为 `1`，增加 `racefriend3 +14`、`racefriend4 +10`，并按职业设置 `attack_damage1_exzhan=15`、`archer_damage1_exzhan=10` 或 `exzhan_zf_str=1`。

:::

</div>

## 神族四兽的恐怖 {#truth}

达到[真相任务开启条件](./README.md#requirements)后，回战神驻地，沿石板大道穿过拱门，登上台阶进入<McMapLink loc-id="zhan:战神族议事厅">议事厅</McMapLink>。在石座之间找<McGuideLink npc="zhan/zhanmain2">族长</McGuideLink><McQuickCommand command="3264 20 -148" label="坐标" icon-only />。每站用 1 枚战神族证明换一本对话书，靠近 NPC 打开书，点击交谈。全程共需 4 枚。

<div class="pl-scene-pair">

![战神驻地的石板大道，拱门和台阶通往议事厅](https://i.111666.best/image/TSWwvh7YTqbzejV3iKKEQO.jpeg)

![议事厅内的成排石座和族长](https://i.111666.best/image/jfGHoiu87Bkh45vWx65xZM.jpeg)

</div>

1. 到<McMapLink loc-id="shen">昆仑</McMapLink>，沿台阶进红柱敞厅找<McGuideLink npc="shen/zh2">九幽</McGuideLink><McQuickCommand command="3259 115 375" label="坐标" icon-only />。
2. 到焱砂大漠的<McMapLink loc-id="south:千丝谷">千丝谷</McMapLink>，过木桥找门前挂着两对红灯笼的屋子。和门外蓝发的<McGuideLink npc="qiansi/zh3">忘尘</McGuideLink>交谈，从书中领取<McGuideLink item="/items/task/story.html#zhan_hide_key">谷主忘尘家的钥匙</McGuideLink>。

<div class="pl-scene-pair">

![千丝谷挂红灯笼的忘尘居所，门前地板中央是钥匙投入口](https://i.111666.best/image/O2n4L2oDwFod6tXr0cRGkh.jpeg)

![忘尘站在屋外，正门前的木地板中嵌着漏斗](https://i.111666.best/image/v2nYVKy0nm3dZ3xkixktTd.jpeg)

</div>

将钥匙丢进<McMapLink loc-id="south:千丝谷/谷主-忘尘居所" name="门前的漏斗" coords="-678 138 351">门前的漏斗</McMapLink><McQuickCommand command="-678 138 351" label="坐标" icon-only />。[神族送玉佩](./shen.md#side)也用这个漏斗。战神族交钥匙后，进屋向<McGuideLink npc="qiansi/zh4">曾经的尘嚣天君</McGuideLink>换书交谈。等书本更新，按按钮离开，获得「真相：战神」、20 资历点和 2 点生命上限。

<div class="pl-advanced">

::: info 战神族真相阶段与交谈坐标

`trigger_zhan_hide` 取值 `1`～`4` 依次校验玩家位于战神族族长（`3264 20 -148`）、昆仑九幽（`3259 115 375`）、屋外忘尘（`-678 139 354`）、屋内尘嚣天君（`-678 139 346`）半径 `5` 格内，将 `process_zhan_hide` 依次推进至 `2`、`4`、`6`、`8`。`process_zhan_hide=6` 时启用 `trigger_zhan_hide_item=1` 领取 `panling:zhan_hide_key`；忘尘家门前投掷器 `-678 137 351` 首格检出钥匙后，将 `-678 138 351` 半径 `4` 格内满足 `race=3, process_zhan_hide ≥ 6` 且未完成的最近玩家传入屋内。

:::

</div>

[战神族真相剧情](/stories/zhan/hidden.md) · [五族任务一览](./README.md)
