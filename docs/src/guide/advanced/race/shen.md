---
title: 神族专属支线
description: 在蓬莱岛向芊无换半枚玉佩，送到千丝谷忘尘家。另列包打听的剧情书交易和昆仑燃灯的真相任务。
index: true
order: 4
icon: solar:sun-bold-duotone
category:
  - 进阶指南
  - 游戏指南
  - 种族专属支线
---

| 任务 | 接取条件 | 主要奖励 |
| --- | --- | --- |
| [下落不明的爱人](#side) | 神族，能前往蓬莱 | 金元宝 11 枚、生命上限 +2、护甲韧性 +1 |
| [妖族究竟从何而来？](#truth) | 本族主线通关，资历点 300、本族好感 50 | 生命上限 +2 |

## 下落不明的爱人 {#side}

集齐四圣兽祝福后[乘船前往蓬莱](../../basic/penglai.md#北方渡口)。从岛上渡口往西北走，在太上君府东侧找浅色拱顶的两层木屋。沿门前的木阶进屋，找名为「<McGuideLink npc="penglai/se1">愁眉不展的神族女性</McGuideLink>」的芊无<McQuickCommand command="356 38 -708" label="坐标" icon-only />。

![芊无所在的木屋，门前木阶两侧有浅色原木扶手](https://i.111666.best/image/K84FHBOpgX4QfMEZY01SfY.jpeg)

用 1 枚<McGuideLink item="/items/task/proof/zm0.html">神族证明</McGuideLink>换取<McGuideLink item="/items/task/story.html#se1">半枚玉佩</McGuideLink>，玉佩上刻着「尘嚣」。带着玉佩可以直接去千丝谷，想读完四本剧情书则先走下面的路线。

::: details 打听尘嚣天君的下落（另需 1 枚神族证明和 1 枚金元宝）

| 地点与 NPC | 交付 | 换得 |
| --- | --- | --- |
| 蓬莱岛的芊无 | 神族证明 1 枚 | [《下落不明的爱人》](/stories/shen/lovers.md#se1) |
| 昆仑的<McGuideLink npc="shen/se2">包打听</McGuideLink> | 上一本书和 1 枚<McGuideLink item="/items/function/currency/gold.html">金元宝</McGuideLink> | [《打听尘嚣天君的下落》](/stories/shen/lovers.md#se2) |
| <McMapLink loc-id="south:温泉客栈">温泉客栈</McMapLink>的<McGuideLink npc="south/se3">默默喝酒的男子</McGuideLink> | 上一本书 | [《隐姓埋名的尘嚣》](/stories/shen/lovers.md#se3) |
| 千丝谷屋内的<McGuideLink npc="qiansi/se4">忘尘</McGuideLink> | 上一本书 | [《噩梦的结束》](/stories/shen/lovers.md#se4) |

金元宝用于向包打听换书。保留半枚玉佩，进忘尘家时再交。
:::

### 将玉佩交给忘尘

从温泉客栈后方的温泉沿石板路前往<McMapLink loc-id="south:千丝谷">千丝谷</McMapLink>。过木桥找两边各挂两盏红灯笼的<McMapLink loc-id="south:千丝谷/谷主-忘尘居所">谷主居所</McMapLink>。门外站着蓝发的忘尘。走到门前，将玉佩丢进<McMapLink loc-id="south:千丝谷/谷主-忘尘居所" name="木地板中央的漏斗" coords="-678 138 351">木地板中央的漏斗</McMapLink><McQuickCommand command="-678 138 351" label="坐标" icon-only />。

![千丝谷木桥尽头，忘尘居所的浅色屋顶和两对红灯笼](https://i.111666.best/image/7rDwOq1IJd75EHVk1ipDCo.jpeg)

进屋后找<McGuideLink npc="qiansi/se4">曾经的尘嚣天君-忘尘</McGuideLink>。如需换取最后一本书，在离开前完成交易。按「和忘尘交谈完后由此离开」下方的按钮，回到屋外。

获得 11 枚金元宝，生命上限 +2、护甲韧性 +1，神族好感 +14、战神族好感 +10。首次获得「噩梦的结束」成就，资历点 +20。

<div class="pl-advanced">

::: info 忘尘居所共用投入口判定

忘尘家门前漏斗下方连接投掷器 `-678 137 351`，由 `pld:system/ex_shen/check` 统一检测首格物品并清空容器：检出 `panling:se1` 时将未完成的神族玩家（`race=0`）传入屋内 `-698 143 354`；检出 `panling:zhan_hide_key` 时则分流至战神族隐藏任务。按下屋内离开按钮执行 `pld:system/ex_shen/reward`，将 `ex_shen` 设为 `1`，发放 11 枚金元宝并增加 `racefriend0 +14`、`racefriend3 +10`。

:::

</div>

## 妖族究竟从何而来？ {#truth}

满足[开启条件](./README.md#requirements)后，依次用神族证明换取 4 本对话书。每站靠近 NPC 打开书，点击交谈，等对话结束再离开。

在<McMapLink loc-id="shen">昆仑</McMapLink>沿石板路找有金色顶棚和两只大木轮的车驾，<McGuideLink npc="shen/sh1">燃灯</McGuideLink><McQuickCommand command="3318 115 354" label="坐标" icon-only />就在车上。

<div class="pl-scene-pair">

![昆仑金顶建筑群与通往丹塔的石板路](https://i.111666.best/image/2nKo6HN0X4ehYixq604Y01.jpeg)

![路旁有两只大木轮的金顶车驾，燃灯在车内](https://i.111666.best/image/3CTYV29sSOOLQrHSADKnFj.jpeg)

</div>

到叶灵谷的<McMapLink loc-id="yao:妖族图书馆">图书馆</McMapLink>，上到长柜台所在的一层，找<McGuideLink npc="yao/yaomain5">图书馆管理员</McGuideLink><McQuickCommand command="2742 53 867" label="坐标" icon-only />。书名中写作「图书管理员」。

![叶灵谷图书馆长柜台后方的管理员](https://i.111666.best/image/S1KnznKe9vu2RhFimzvPgf.jpeg)

前往焱砂大漠的<McMapLink loc-id="south:大石碑">大石碑</McMapLink>，向<McGuideLink npc="south/texian">篆元真人</McGuideLink>换《与篆元上仙对话...》。交谈后从书中领取<McGuideLink item="/items/task/story.html#shen_hide_key">胡椒粉</McGuideLink>。面向石碑有方格纹的一面，沿碑脚往右走到沙坡，投入碑旁的<McMapLink loc-id="south:大石碑" name="漏斗" coords="121 48 811">漏斗</McMapLink><McQuickCommand command="121 48 811" label="坐标" icon-only />。

![焱砂大漠大石碑，胡椒粉投入口在碑面右下角](https://i.111666.best/image/ewBVG8jSS80eCnwKW5yoGX.jpeg)

进房与<McGuideLink npc="south/sh4">石碑的精魄</McGuideLink>换书交谈。等书本更新，按按钮离开，获得「真相：神」、20 资历点和 2 点生命上限。

<div class="pl-advanced">

::: info 神族真相阶段与交谈坐标

神族对话与补领触发器在 `tick` 函数中额外校验 `race=0`。`trigger_shen_hide` 取值 `1`～`4` 依次要求玩家位于昆仑燃灯（`3318 115 354`）、妖族图书馆管理员（`2742 53 867`）、篆元真人（`121 49 805`）、石碑的精魄（`123 32 814`）半径 `5` 格内，将 `process_shen_hide` 依次推进至 `2`、`4`、`6`、`8`。`process_shen_hide=6` 时启用 `trigger_shen_hide_item=1` 领取 `panling:shen_hide_key`；漏斗 `121 47 811` 检出胡椒粉后，将 `121 48 811` 半径 `4` 格内满足 `race=0, process_shen_hide ≥ 6` 且未完成的最近玩家传入石碑内部。

:::

</div>

[神族真相剧情](/stories/shen/hidden.md) · [五族任务一览](./README.md)
