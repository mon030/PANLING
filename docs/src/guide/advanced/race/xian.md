---
title: 仙族专属支线
description: 从织女家到虎爪山脉，辨认水牛精洞口，交付彩带并牵牛过鹊桥。另列藏书阁蓝图的鉴定方法和破庙秘卷投入口。
index: true
order: 2
icon: solar:cloud-sun-2-bold-duotone
category:
  - 进阶指南
  - 游戏指南
  - 种族专属支线
---

| 任务 | 接取条件 | 主要奖励 |
| --- | --- | --- |
| [得了相思病的织女](#side) | 仙族 | 银票 1 张、生命上限 +2、击退抗性 +20% |
| [制作四圣兽的可能性？](#truth) | 本族主线通关，资历点 300、本族好感 50 | 生命上限 +2 |

## 得了相思病的织女 {#side}

在蜀山沿石板路往东，找门边挂灯笼、红瓦白墙的<McMapLink loc-id="xian:织女家">织女家</McMapLink>。进门右键<McGuideLink npc="xian/xe1">织女</McGuideLink><McQuickCommand command="3336 68 1034" label="坐标" icon-only />，用 1 枚<McGuideLink item="/items/task/proof/zm2.html">仙族证明</McGuideLink>换取<McGuideLink item="/items/task/story.html#xe">织女的彩带</McGuideLink>。要读[委托原文](/stories/xian/weaver.md#xe1)可再用 1 枚证明换书。

![石板路尽头的织女家，门前有灯笼和白墙](https://i.111666.best/image/sSQqZzD5kiJ7Qq1r0budow.jpeg)

### 从第二个水池下潜

沿[金矿小镇到水池的路线](../../basic/west.md#从虎子处去水池)走到<McMapLink loc-id="west:白虎迷宫入口" name="大水池" coords="-833 148 -142">大水池</McMapLink><McQuickCommand command="-833 148 -142" label="坐标" icon-only />。沿池边往西偏南走约 18 格，找到两侧各嵌一块亮石的小水池。

![两块亮石夹着水牛精洞口，下潜处在水池中央](https://i.111666.best/image/A69tObS7vpXoS4TReLJydT.jpeg)

从<McMapLink loc-id="west:水牛精" name="两块亮石之间" coords="-851 145 -134">两块亮石之间</McMapLink><McQuickCommand command="-851 145 -134" label="坐标" icon-only />下潜到高度 136，向东游出水道。沿坡往下走到牛旁，将彩带丢进<McMapLink loc-id="west:水牛精" name="地上的漏斗" coords="-845 134 -138">地上的漏斗</McMapLink><McQuickCommand command="-845 134 -138" label="坐标" icon-only />。

![水道下方的石洞，牛旁边是投放彩带的漏斗](https://i.111666.best/image/cJcJGd7R1j532Xq2is00AX.jpeg)

### 带走水牛精

传入洞内后，可用 1 枚仙族证明向<McGuideLink npc="west/xe3">水牛精</McGuideLink>换取[《不肯就范的水牛》](/stories/xian/weaver.md#xe2)。按右边金块上的「对不起 请乖乖被我抓走吧！」按钮<McQuickCommand command="-849 122 -136" label="坐标" icon-only />，约 1 秒后进入下一间石室。

![水牛精右侧金块上的告示牌和按钮](https://i.111666.best/image/OJ1xKDCZaVwfjl1K3Gpikk.jpeg)

击败 1 只<McGuideLink mob="west/ex_xian_buffalo">发抖的水牛精</McGuideLink>。它只有 10 点生命，不移动，也不掉落任务道具。**击败后再按石室内的按钮**<McQuickCommand command="-851 103 -142" label="坐标" icon-only />，拿到拴绳并传到<McMapLink loc-id="west:水牛精/鹊桥">鹊桥</McMapLink>。

### 牵牛过鹊桥

手持拴绳右键桥头的黑牛。沿挂红灯笼的白色拱门往北走，过桥时放慢脚步，等牛跟上。

![鹊桥起点的黑牛，沿白色拱门和红灯笼向前走](https://i.111666.best/image/Tns0VryIynq1QUtZ4UjV9C.jpeg)

把牛牵上桥尽头的平台，确认牛也到了织女身边，再按<McMapLink loc-id="west:水牛精/鹊桥" name="织女身后的按钮" coords="-851 91 -209">织女身后的按钮</McMapLink><McQuickCommand command="-851 91 -209" label="坐标" icon-only />「将水牛精交给织女」。如果牛还在桥上，单独按按钮无法交付。多人同行时让交任务的人站得最近。交付时背包里的拴绳会一并收走。

![鹊桥尽头的织女和交付水牛精的按钮](https://i.111666.best/image/zx2ye4oFOAP9SGsV0RTytc.jpeg)

在平台上等约 16 秒，对话结束后会自动传出。获得 1 张<McGuideLink item="/items/function/currency/silver.html">银票</McGuideLink>，生命上限 +2、击退抗性 +20%，仙族好感 +14、妖族好感 +10。首次取得「牵线搭桥」成就，资历点 +20。

<div class="pl-advanced">

::: info 水牛精战斗室与鹊桥交付判定

漏斗 `-845 133 -138` 首格检出 `panling:xe` 时将 `5` 格内未完成的仙族玩家（`race=2`）传入洞内。战斗室出口按钮校验 `-853 102 -142`（`dx=4, dy=5, dz=7`）内无 `zombie` 实体后发放原版拴绳（`lead`），并在鹊桥起点 `-853 91 -162` 生成带无敌标签的 `cow`（`pl.npc.name.xe5`）。

鹊桥终点按钮要求 `-858 90 -210`（`dx=14, dy=6, dz=14`）范围内存在 `cow` 实体才触发 `pld:system/ex_xian/cow_arrive`：移除牛与距离 `-851 91 -209` 半径 `20` 格内最近玩家的拴绳，将该玩家 `ex_xiantick` 设为 `320`（每刻减 1，每 40 刻输出一段对话，共 16 秒），归零时将 `ex_xian` 设为 `1`，增加 `racefriend2 +14`、`racefriend1 +10`。

:::

</div>

## 制作四圣兽的可能性？ {#truth}

达到[真相任务开启条件](./README.md#requirements)后，在蜀山山壁旁找红柱、橙色重檐的高塔。过木桥进底层找<McGuideLink npc="xian/xh1">藏书阁管理员</McGuideLink><McQuickCommand command="3180 95 889" label="坐标" icon-only />。全程共需 5 枚仙族证明，每站换一本对话书，站在 NPC 身边打开书，点击交谈。

![山壁旁的藏书阁，木桥通往塔底](https://i.111666.best/image/j3O0NAxqzBwuNTct8MSZ97.jpeg)

1. 与管理员交谈后，从书中领取<McGuideLink item="/items/task/story.html#xian_hide_item1">未鉴定的设计蓝图</McGuideLink>。**把蓝图放在背包里**，到<McMapLink loc-id="xian:仙器铺&锻造房" name="仙器铺的鉴定位置" coords="3241 67 881">仙器铺的鉴定位置</McMapLink><McQuickCommand command="3241 67 881" label="坐标" icon-only />找<McGuideLink npc="xian/xh2">戒忍上仙</McGuideLink>。鉴定时会收走蓝图。
2. 依次找<McGuideLink npc="xian/xh3">管理员-墨仙</McGuideLink>、<McGuideLink npc="xian/xianmain2">仙族盟主</McGuideLink>交谈。从盟主的对话书中领取<McGuideLink item="/items/task/story.html#xian_hide_key">四圣兽计划的秘卷</McGuideLink>。
3. 到玄水湖泊找正门右侧木柱断裂的<McMapLink loc-id="north:破庙">破庙</McMapLink>。将秘卷投入<McMapLink loc-id="north:破庙" name="庙内漏斗" coords="-321 115 -424">庙内漏斗</McMapLink><McQuickCommand command="-321 115 -424" label="坐标" icon-only />。
4. 进房向<McGuideLink npc="north/xh5">雨竹</McGuideLink>换书交谈。等书本更新，按按钮离开，获得「真相：仙」、20 资历点和 2 点生命上限。

<div class="pl-scene-pair">

![破庙正门右侧的木柱已断](https://i.111666.best/image/Ml7Jn8agxs2rCl0wHKzeDl.jpeg)

![紫发 NPC 身后、花盆旁的秘卷投入口](https://i.111666.best/image/I6uvnNpRKfwmyJlZJwHJvo.jpeg)

</div>

<div class="pl-advanced">

::: info 仙族真相阶段、蓝图校验与破庙投入口

`trigger_xian_hide` 取值 `1`～`5` 依次校验玩家位于藏书阁管理员（`3180 95 889`）、戒忍上仙鉴定点（`3241 67 881`）、墨仙（`3225 60 941`）、仙族盟主（`3337 109 941`）、雨竹（`-335 97 -446`）半径 `5` 格内，将 `process_xian_hide` 依次推进至 `2`、`4`、`6`、`8`、`10`。

第二阶段额外要求背包内存在 `panling:xian_hide_item1`，并在第 3 句台词时自动回收蓝图；`process_xian_hide=2` 时可通过 `trigger_xian_hide_item=1` 补领蓝图，`=8` 时通过 `trigger_xian_hide_item=2` 领取 `panling:xian_hide_key`。破庙漏斗下方连接投掷器 `-321 114 -424`（与雨竹支线共用 `pld:system/te16_check`），首格检出秘卷后将满足 `race=2, process_xian_hide ≥ 8` 的玩家传入房内。

:::

</div>

[仙族真相剧情](/stories/xian/hidden.md) · [五族任务一览](./README.md)
