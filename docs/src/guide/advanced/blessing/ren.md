---
title: 女娲试炼
description: 人族村庄下井路线、五行关卡、木之关反弹、水之关绿线走法、火之关倒计时和女娲守护的效果。
index: true
order: 3
icon: solar:leaf-bold-duotone
editLink: false
category:
  - 进阶指南
  - 游戏指南
  - 试炼祝福
---

在人族村庄下井，通过金、木、水、火、土五关，可解锁<McGuideLink item="/items/function/instance/ren_test_bless.html" label="祝福-女娲守护">女娲守护</McGuideLink>。**30 级**可进，五族、各职业均可单人挑战。无需交付物品或先做主线。

## 女娲守护

激活后，主手或副手拿着结晶右键使用【谷息】，获得 **5 秒饱和 III**，迅速补充饥饿值和饱和度，冷却 **5 分钟**。

【适应力】随种族庇佑生效，不用把结晶拿在手中。

| 种族 | 额外效果 |
| --- | --- |
| 人族 | 生命提升 III，最大生命值增加 12 点（6 颗心） |
| 神族、仙族、妖族、战神族 | 抗性提升 I，通常减伤 20% |

人族本身有抗性提升 I，神族本身有生命提升 III。两族选择女娲守护或[盘古命脉](./shen.md)都能同时获得这两项效果，区别在于结晶的用法。

<div class="pl-advanced">

::: info 谷息效果与冷却

右键使用胡萝卜钓竿基底的 `panling:ren_test_bless` 触发 `pld:system/test_bless/ren/main`，赋予 5 秒 `saturation` 等级 2（饱和 III），并将共用冷却 `bless_cool` 设为 `1500`（按每 4 刻减 1 合 5 分钟）。被动效果由 `pld:test/raceeffect_check` 在 `raceeffect=1` 且 `test_bless_act=4` 期间维持。

:::

</div>

## 试炼准备

推荐 **30 级、[四阶武器和防具](../gear.md#armor)**。火之关有击退和远程攻击，防具可穿两件<McGuideLink item="/equipments/armor/tier4/earth.html">四阶土系</McGuideLink>，每 10 秒获得 8 点护盾。另带几枚<McGuideLink item="/items/function/relifestone.html">重生石</McGuideLink>，供跳台失足或溺水后重返大厅。

缺补给可做[沙漠中的恶霸](/stories/sidestory/desert.md#te20)。向<McGuideLink npc="south/te20">被抢劫的富商-王员外</McGuideLink>交 16 个<McGuideLink item="/items/task/te1.html">王员外被抢走的货物</McGuideLink>，换 5 枚<McGuideLink item="/items/function/potion/td2.html">中级疗愈丹</McGuideLink>。

## 从人族村庄下井

从皇城的<McMapLink loc-id="ImperialCity:种族村庄传送点" name="人族村庄传送踏板" coords="220 49 31">人族传送踏板</McMapLink>进入村庄。向东走到<McMapLink loc-id="ren:女娲试炼/井口" name="钱庄与女娲试炼岔口" coords="1729 161 174">钱庄路牌</McMapLink>，向右转入南侧通道。

![人族村庄岔路，钱庄直行，女娲试炼右转](https://i.111666.best/image/hj3CFtT1zGDCwkCekYNkvk.jpg)

沿石阶下行，向东绕过弯道，再沿向北的长阶走到<McMapLink loc-id="ren:女娲试炼/井口">井口</McMapLink>。从两名守卫之间走到井沿，对准井中央跳下。

![两名守卫身后的石井，井边放有末影箱](https://i.111666.best/image/2yDJf81GHoOOVodgpAgwG2.jpg)

落水后向北上岸，沿路直走到大殿中央，踩<McMapLink loc-id="ren:女娲试炼/入口" name="女娲试炼入场踏板">红圈踏板</McMapLink>。要回村庄，走水池南边标有「返回井口」的通道。

![井底大殿中央的红圈踏板](https://i.111666.best/image/940macsn6vjlWTjmAAJzn4.jpg)

[入场](../../../stories/other/trials.md#te12)会清除已有状态，暂停种族庇佑和试炼祝福的被动效果，缓降也会被清除。到<McMapLink loc-id="ren:女娲试炼/试炼">选关大厅</McMapLink>后转身朝东，五条路从左到右依次为金、木、水、火、土。任选一路踩踏板进入。通过后自动返回大厅，本轮已过的关卡不能再进。

## 金之关

走北路。从起点向北沿玻璃板直走，尽头向左下到低一格的横板，再向右折回北面。贴着石壁绕行，沿高低错落的玻璃板向上走。最后一段向南，踩<McMapLink loc-id="ren:女娲试炼/试炼" name="金之关终点" coords="1669 31 -272">玻璃板尽头的踏板</McMapLink>。

![金之关起点，沿玻璃板直走后向左转](https://i.111666.best/image/0oDUd4Kwnm4Y2UYpysKAwF.jpg)

## 木之关

走东北路。面向南，从高台落到下方第一块绿色黏液平台。**落地时松开潜行键**，借反弹继续向南，贴住前方土墙上的梯子爬到顶。

![木之关第一块黏液平台，借反弹攀上前方的梯子](https://i.111666.best/image/NPWpe2cjhQg5Sk6mtM5w0r.jpg)

越过第一道墙后继续向南，跳到拐角的黏液平台上，转向西。平台高度交错，向西经过几块绿垫后，借反弹抓住<McMapLink loc-id="ren:女娲试炼/试炼" name="西侧高墙的梯子" coords="1767 116 -285">高墙上的梯子</McMapLink>。转向北，经过斜放的长条绿垫，再向东借反弹攀上最后一架梯子，登上<McMapLink loc-id="ren:女娲试炼/试炼" name="木之关终点" coords="1785 65 -313">终点平台</McMapLink>。

## 水之关

走正东的路。落地后先往东，再向北找地面上由萤石围成的方口。潜到<McMapLink loc-id="ren:女娲试炼/试炼" name="水下岔口" coords="1752 33 -231">彩色羊毛岔口</McMapLink>，选南侧的绿色通道。下表从岔口开始，方向均按地图方位。

![水之关第一处岔路，左侧绿线向南，右侧红线向西](https://i.111666.best/image/21d52oF8Zs2n7gGFyIXMg5.jpg)

| 位置 | 走法 |
| --- | --- |
| 绿线入口 | 向南，转西，再向南，沿右侧通道折向西，绕到红石矿石下方的竖井 |
| 第一处下潜 | 下潜至 Y 29 左右，向东游，在弯道转北，向右靠近竖井再下潜 |
| 第二处下潜 | 到 Y 26 左右沿长通道向东，尽头向南再转东 |
| 出口 | 在<McMapLink loc-id="ren:女娲试炼/试炼" name="最后一处下潜点" coords="1764 26 -220">竖井</McMapLink>下潜至 Y 22 左右，向东顺着水道下行，出水后踩<McMapLink loc-id="ren:女娲试炼/试炼" name="水之关终点" coords="1776 19 -220">踏板</McMapLink> |

## 火之关

走东南路。留在<McMapLink loc-id="ren:女娲试炼/试炼" name="火之关石台中央" coords="1764 26 -168">石台中央</McMapLink>附近，存活 **5 分 10 秒**即可过关。每击杀一只试炼怪物，自己的倒计时额外减少 5 秒。无需清场。倒计时归零时需在中心 20 格以内，被击退后及时回到台中。死亡后重新进入火之关，倒计时从头开始。

![火之关圆形石台，外围分布八处刷怪点](https://i.111666.best/image/20MtkiP35fCaXZap6GmHR6.jpg)

| 怪物 | 生命值 | 刷新位置 | 攻击特点 |
| --- | ---: | --- | --- |
| <McGuideLink mob="test_ren/skeleton">试炼木偶</McGuideLink> | 35 | 东、西各 1 处 | 弓带力量 XII、冲击 III，优先击杀 |
| <McGuideLink mob="test_ren/wither_skeleton">试炼黑偶</McGuideLink> | 80 | 西南、东北各 1 处 | 攻击 11，金剑带击退 II |
| <McGuideLink mob="test_ren/zombie">试炼金偶</McGuideLink> | 52 | 四周共 4 处 | 护甲 2，持石剑，攻击 12 |

各刷怪点独立刷新，每次 1 只，间隔约 5～30 秒。黑偶、金偶的刷新点周围 20 格内已有 10 只以上怪物时暂停生成，木偶仍能刷新。

<div class="pl-advanced">

::: info 关卡标记与火之关计时

金、木、水、火、土五关通过时分别置位 `ren_test_metal`、`ren_test_wood`、`ren_test_water`、`ren_test_fire`、`ren_test_earth`。

火之关入场将个人 `test_firetick` 设为 `1550`（每 4 刻减 1，合 310 秒），每次击杀试炼怪物（`test_firecheck`）额外扣 `25`（5 秒），倒计时归零时须位于 `1764 26 -168` 半径 `20` 格内才判定过关。东西两侧试炼木偶刷怪笼的 `MaxNearbyEntities` 上限高于场内常规驻留量，而黑偶与金偶刷怪笼限制 20 格内最多 10 只同类实体。

:::

</div>

## 土之关

走南路。从原木台向西南跳，沿西壁向南逐级攀升。绕到南壁后向东跳，经过单根原木组成的长排，再沿东壁向北。最后几级向西回到大平台，踩<McMapLink loc-id="ren:女娲试炼/试炼" name="土之关终点" coords="1697 47 -197">北侧踏板</McMapLink>。

![土之关起点，沿原木向左前方逐级跳高](https://i.111666.best/image/Y30WlwXBQkwEoWLQGGhjdZ.jpg)

## 领取祝福

五关全部通过后，沿大厅中央的亮带向西走，踩石阶前的<McMapLink loc-id="ren:女娲试炼/试炼" name="女娲试炼领奖踏板" coords="1679 25 -232">红圈踏板</McMapLink>，结算后回到人族村庄井口。

![女娲试炼大厅西侧，沿亮带走到石阶前的红圈踏板](https://i.111666.best/image/h0PJYrRtQGEHeKdc87u0pG.jpg)

首次结算解锁祝福，获得 **15 点资历**。三项试炼全部完成再得 **20 点资历**。结算后五关进度重置，再次通关可得 1 枚<McGuideLink item="/items/function/currency/money4.html" label="银元">银元</McGuideLink>和 2 份<McGuideLink item="/items/food/food4.html" label="蜂蜜烤地瓜">蜂蜜烤地瓜</McGuideLink>。背包不足两格时，奖励改由邮件发放。

首次通关时会自动激活祝福并发放结晶。若切换仍在冷却，等冷却结束后打开[菜单书](../../basic/recovery.md#menu)，在「切换试炼祝福」下选【女娲】手动激活。遗失后点【点击领取试炼道具】补领。与[盘古命脉](./shen.md)和[战神之力](./zhan.md)可分别解锁，**同时只能激活一种**。

每次激活后约 60 秒才能再次切换，切换时会收回原有结晶。三种祝福共用技能冷却，切换或补领都不会重置冷却。参加战役期间，技能冷却暂停。

结算后，[本族风评](../../basic/recovery.md#种族风评对复活的影响)高于 0 才会恢复种族庇佑和祝福的被动效果。普通死亡和重新登录都保留已解锁的祝福。[投胎转世](../../basic/recovery.md#死亡惩罚)会清除试炼祝福。

## 死亡与中途离场

死亡后在试炼内重生，已过的关卡仍然有效。卡在无法脱身的位置时，可使用<McGuideLink item="/items/function/potion/killpotion.html">剧毒-鹤顶丹</McGuideLink>回到重生室，该道具会使角色死亡。

向「使用重生石」告示牌下的<McMapLink loc-id="ren:女娲试炼/试炼" name="返回试炼之地" coords="1662 25 -225">漏斗</McMapLink>投入 **1 枚**<McGuideLink item="/items/function/relifestone.html">重生石</McGuideLink>，回满生命并返回选关大厅。漏斗会清空投入的所有物品，多人挑战时请逐人投放。

按重生室另一侧的<McMapLink loc-id="ren:女娲试炼/试炼" name="离开试炼之地" coords="1662 26 -235">离开按钮</McMapLink>可中途退出。已通过的关卡保留，三项试炼共用 **10 分钟**的重进冷却，离线期间不计时。正常结算没有这项限制。
