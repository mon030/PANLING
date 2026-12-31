---
title: 种族专属支线
description: 五族各有一条专属支线和一条隐藏真相任务。按种族查询接取人、所需信物、属性奖励、好感兑换与真相开启条件。
index: true
order: 9
icon: solar:route-bold-duotone
category:
  - 进阶指南
  - 游戏指南
---

每族有一条专属支线和一条隐藏真相任务。两者互不作为前置，属性奖励可以叠加。本族好感不足时，可先完成专属支线。

## 专属支线 {#side}

| 种族 | 任务 | 接取人 | 属性奖励 |
| --- | --- | --- | --- |
| 人族 | [送小兔子回家](./ren.md#side) | 龙须镇 · 路边的小妹妹 | 生命上限 +2、护甲韧性 +1 |
| 仙族 | [得了相思病的织女](./xian.md#side) | 蜀山 · 织女 | 生命上限 +2、击退抗性 +20% |
| 妖族 | [神木妖精的愿望](./yao.md#side) | 龙鳞之森 · 神木妖精 | 生命上限 +2、移动速度 +5% |
| 神族 | [下落不明的爱人](./shen.md#side) | 蓬莱岛 · 芊无 | 生命上限 +2、护甲韧性 +1 |
| 战神族 | [离家出走的小少爷](./zhan.md#side) | 城南凉亭 · 公孙小少爷 | 护甲 +2，另有[职业加成](./zhan.md#reward) |

五条支线均无职业或等级限制。神族需先集齐四圣兽祝福，才能乘船到蓬莱岛。右键接取人，用 **1 枚本族证明换信物**。想看剧情可另花 1 枚换书，保留上一册用于后续换书。证明不足时可从[菜单书补领](../../basic/recovery.md#proof)。

交付时靠近漏斗，丢入 **1 件指定信物**。信物会消耗，普通同名物品无法代替。多人同行时各自准备信物，轮流靠近，等前一人传走再投。背包留出空位，装满时可到邮件中查收常规物品奖励。

每条支线的奖励只能领取一次。完成后，本族好感增加 14 点、另一族好感增加 10 点。首次获得对应成就时增加 **20 资历点**，进度说明显示为 10 点。人族在树洞内杀兔会错过交付奖励，详见[树洞禁忌](./ren.md#side)。

<div class="pl-advanced">

::: info 专属支线标记、属性修饰符与转世保留

五族专属支线完成时分别将 `ex_shen`、`ex_yao`、`ex_xian`、`ex_zhan`、`ex_ren` 设为 `1`，并授予 `pld:exploration/side_shen`～`side_ren`（奖励函数各加 `achievement_point +20`）。常规物品奖励经 `pld:system/test_inv/invmain` 检查背包空槽：`inv_remain ≥ 1` 时直接发放，`inv_remain = 0` 时转入天道邮件。

`pld:system/attribute/misson` 按当前 `race` 与 `ex_*` 匹配维护原版属性修饰符（UUID `0-0-0-2-0`～`0-0-0-2-4`）。转世不会重置 `ex_*`，重选回对应种族时自动恢复；唯独战神族的职业加成计分板（`attack_damage1_exzhan=15`、`archer_damage1_exzhan=10`、`exzhan_zf_str=1`）仅校验 `ex_zhan=1` 与当前 `job`，转世为其他种族后仍按当前职业生效。

:::

</div>

## 隐藏真相任务 {#truth}

参加[真盘古决战](../instances/final_battle.md#start)至少需要 **5 人，五族各一人**。每位代表都要以当前种族完成本族隐藏任务。即使转世后做完五条线，进场时也只能代表当前种族。

| 种族 | 任务 | 首次交谈 | 本族证明 |
| --- | --- | --- | --- |
| 人族 | [始终不曾出现的神](./ren.md#truth) | 刘子骥 | 4 枚 |
| 仙族 | [制作四圣兽的可能性？](./xian.md#truth) | 藏书阁管理员 | 5 枚 |
| 妖族 | [丹药与妖族内丹的必然性？](./yao.md#truth) | 炼丹铺掌柜 | 5 枚 |
| 神族 | [妖族究竟从何而来？](./shen.md#truth) | 燃灯 | 4 枚 |
| 战神族 | [神族四兽的恐怖](./zhan.md#truth) | 族长 | 4 枚 |

### 开启条件 {#requirements}

第一次找本族 NPC 交谈前，先核对三项条件。下表是地图的默认要求。

| 条件 | 检查方法 |
| --- | --- |
| 本族主线已完成 | 在游戏进度中找「暂告段落」和本族名称。缺少时先完成[蓬莱岛对话](../../basic/penglai.md#岛上主线)，以本族身份进入并打通[圣山](../instances/instance5.md)。 |
| 资历点至少 300 | 可查[成就与资历点](/other/achievement.md)，优先完成还没拿过奖励的成就。 |
| 本族好感至少 50 | 到皇城凤花楼的<McMapLink loc-id="ImperialCity:风花楼/种族友好度查询">查询处</McMapLink>查看本族数值。低于 50 时，按下表补足。 |

### 提升本族好感

向本族的补给 NPC 换取**友好证明**，到凤花楼的<McMapLink loc-id="ImperialCity:风花楼/种族友好度兑换">兑换处</McMapLink>逐枚投入。每枚增加对应种族 5 点好感，等提示出现后再投下一枚。例如当前 38 点，换 3 枚就能达到 53 点。风评档位、跨族驱逐阈值与野外货币来源见[种族好感度与风评](../affinity.md)。

面向墙边的盆栽，左侧漏斗用于查询风评，右侧挂有告示牌的漏斗用于投入友好证明。

![凤花楼盆栽前的两处漏斗，左侧查询风评，右侧投入友好证明](https://i.111666.best/image/x8vOvWPt1kaQdqBu6VbX0A.jpeg)

| 种族 | 找谁兑换 | 每枚友好证明的价格 |
| --- | --- | --- |
| <McGuideLink item="/items/task/proof/yh4.html">人族的友好证明</McGuideLink> | <McGuideLink npc="ren/supply4">补给品管理人-简方</McGuideLink> | 1 <McGuideLink item="/items/function/currency/money4.html">银元</McGuideLink> |
| <McGuideLink item="/items/task/proof/yh2.html">仙族的友好证明</McGuideLink> | <McGuideLink npc="xian/supply2">凌霄阁阁主-罗元上仙</McGuideLink> | 1 <McGuideLink item="/items/function/currency/money2.html">飞仙璧</McGuideLink> |
| <McGuideLink item="/items/task/proof/yh1.html">妖族的友好证明</McGuideLink> | <McGuideLink npc="yao/supply1">补给品管理人-胡离</McGuideLink> | 1 <McGuideLink item="/items/function/currency/money1.html">灵木枝</McGuideLink> |
| <McGuideLink item="/items/task/proof/yh0.html">神族的友好证明</McGuideLink> | <McGuideLink npc="shen/supply0">供品管理人-霍贾</McGuideLink> | 1 <McGuideLink item="/items/function/currency/money0.html">神性</McGuideLink> |
| <McGuideLink item="/items/task/proof/yh3.html">战神族的友好证明</McGuideLink> | <McGuideLink npc="zhan/supply3">补给品管理人-何声量</McGuideLink> | 1 <McGuideLink item="/items/function/currency/money3.html">战神令</McGuideLink> |

### 交谈和领取道具 {#talk}

1. 每到一站，用 **1 枚本族种族证明**换取写有「与……对话」的书。证明用完可从[菜单书补领](../../basic/recovery.md#proof)，补领时本族证明和 NPC 对话泡泡会各重置为 3 个。凤花楼用的友好证明不能代替它。
2. 靠近 NPC，打开书，点击书里的交谈选项。触发位置只覆盖 NPC 附近约 5 格。等聊天栏的对话结束、任务书更新后再走。
3. 需要领取关键道具时，打开更新后的任务书，点击对应的领取选项。道具要随身带到下一站。
4. 到最后一站的入口时，按物品说明将道具投入漏斗。组队时由做任务的人靠近投入口，逐人进入。进房后还要再换一本对话书。

### 完成判定与重试 {#finish}

**按房间里的按钮离开，看到得知真相和生命值提升的提示后，才算完成。** 完成后取得本族真相成就、20 资历点和 2 点生命上限，状态栏显示「背负真相」。同一族的真相奖励只能领取一次；生命加成和状态仅在当前种族生效，转世回该族时恢复。五族代表核对完进度，再一起进入[圣山](../../basic/sacred-mountain.md#party)。

| 遇到的情况 | 处理方法 |
| --- | --- |
| 提示离 NPC 太远，手里的对话书消失 | 回到 NPC 身边，用种族证明重新换书，再点击交谈。 |
| 对话完成但没拿到钥匙 | 打开更新后的任务书，查看领取选项。已消耗的道具需要再领时，用原来的领取选项。 |
| 仙族在戒忍上仙处无法继续 | 核对背包里的蓝图，走到仙器铺的<McMapLink loc-id="xian:仙器铺&锻造房" name="鉴定位置" coords="3241 67 881">鉴定位置</McMapLink>附近再交谈。 |
| 退出房间时提示先交谈 | 完成房内 NPC 的最后一段对话，等书本更新，再按按钮。 |

<div class="pl-advanced">

::: info 开启判据、阶段触发器与结算属性

首次交谈调用各族 `check_criteria`，依次校验 `achievement_point ≥ #system ach_pt_need_<race>`（默认 `300`）、本族主线通关进度 `pld:mission/<race>/main/finished=true`，以及本族友好度 `racefriend* ≥ #system race_fd_need_<race>`（默认 `50`）。

任务阶段记在 `process_<race>_hide`（每段对话进行中为奇数，对话结束推进为偶数，中途离开 NPC 半径 `5` 格则中断并回退至上一偶数）。书中交谈与领取按钮分别调用触发器 `trigger_<race>_hide` 与 `trigger_<race>_hide_item`。最终按按钮离房时执行 `reward`：添加 `generic.max_health +2` 属性修饰符（UUID `0-0-1-1-0`～`0-0-1-1-4`，由 `pld:system/attribute/misson` 按当前 `race` 维持），将 `finish_<race>_hide` 设为 `1`（圣山触发真盘古的五族代表判据，同时由 `pld:ticks/player/1s` 在本族身份下每秒赋予 `unluck` 显示「背负真相」），并授予 `pld:truth/truth0`～`truth4`（依次对应神、妖、仙、战神、人，首次达成各加 `achievement_point +20`）。

:::

</div>
