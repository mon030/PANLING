---
title: 人族专属支线
description: 在龙须镇接走小兔子，沿脚印找到树洞，将笼子交还兔子妖王。另列井下刘子骥的位置和草药寨密室的开启方法。
index: true
order: 1
icon: solar:home-2-bold-duotone
category:
  - 进阶指南
  - 游戏指南
  - 种族专属支线
---

| 任务 | 接取条件 | 主要奖励 |
| --- | --- | --- |
| [送小兔子回家](#side) | 人族 | 人参 10 个、生命上限 +2、护甲韧性 +1 |
| [始终不曾出现的神](#truth) | 本族主线通关，资历点 300、本族好感 50 | 生命上限 +2 |

## 送小兔子回家 {#side}

沿<McMapLink loc-id="east:龙须镇">龙须镇</McMapLink>北面的湖岸走到红花旁。穿粉衣的<McGuideLink npc="east/re1">路边的小妹妹</McGuideLink><McQuickCommand command="533 33 41" label="坐标" icon-only />有两项交易。用 1 枚<McGuideLink item="/items/task/proof/zm4.html">人族证明</McGuideLink>换取<McGuideLink item="/items/task/story.html#re1">装着小兔子的笼子</McGuideLink>。另花 1 枚证明可换剧情书[《帮小兔子回家》](/stories/ren/rabbit.md#re1)。

![龙须镇湖边的石板路，路边的小妹妹站在红花旁](https://i.111666.best/image/uLdqP6jUNMi99j09Ubx0fv.jpeg)

::: warning 进树洞后不要杀兔子
在村里杀死一只兔子就会激怒兔子妖王。随后会被传到<McGuideLink mob="east/ex_ren_rabbit">兔子村庄守卫</McGuideLink>面前，此后无法再进树洞。这条路线仍会授予「兔子仙境」成就和首次成就的 20 资历点，但无法获得人参、属性和好感奖励。
:::

### 沿小动物的脚印找树洞

1. 从龙鳞之森东侧的<McMapLink loc-id="east:山神庙">山神庙</McMapLink>往北，到写着<McMapLink loc-id="east" name="「往森林入口」的路牌" coords="851 59 -82">「往森林入口」的路牌</McMapLink>处，向西走约 13 格。
2. 右键<McMapLink loc-id="east" name="「???」告示牌" coords="838 57 -82">「???」告示牌</McMapLink><McQuickCommand command="838 57 -82" label="坐标" icon-only />，看到「地上似乎有小动物踩过的痕迹…」后，再往西走两格，向南钻进树叶间的缺口。
3. 顺坡下到树根旁，往右看树干东面的红圈。走上<McMapLink loc-id="east" name="树洞入口" coords="835 53 -75">树洞入口</McMapLink><McQuickCommand command="835 53 -75" label="坐标" icon-only />的踏板，落到下方的村庄。

### 交还笼子

往西走到村里的石室。两支火把之间是粉色头发的兔子妖王。面向妖王，把笼子丢进<McMapLink loc-id="east" name="右侧地面的漏斗" coords="805 25 -70">右侧地面的漏斗</McMapLink><McQuickCommand command="805 25 -70" label="坐标" icon-only />，传出树洞即完成任务。

![兔子妖王站在两支火把之间，画面右下方是交还笼子的漏斗](https://i.111666.best/image/DJqhkMAT2MYuGkLd9IAdFy.jpeg)

获得 10 个<McGuideLink item="/items/common/yy/yy40.html">人参</McGuideLink>，生命上限 +2、护甲韧性 +1，人族好感 +14、妖族好感 +10。首次取得「兔子仙境」成就，资历点 +20。

<div class="pl-advanced">

::: info 树洞进出与杀兔分支判定

树洞入口踏板（`835 53 -75` 半径 `2` 格）调用 `pld:system/ex_ren/into_hole`，要求 `race=4` 且未处于 `ex_ren ≥ 1`，进洞时将 `re_kill_bunny`（`minecraft.killed:minecraft.rabbit`）清零。

树洞区域（`796 18 -99` 起 `dx=41, dy=27, dz=57`）一旦检测到 `re_kill_bunny ≥ 1`，即触发 `pld:system/ex_ren/kill_rabbit`：将 `ex_ren` 设为 `2`（永久阻断再次进洞），传往 `843 32 -55`（附近 `10` 格有玩家时生成 4 只 `RabbitType:99` 杀手兔守卫）并仅授予 `pld:exploration/side_ren`。正常向漏斗 `805 24 -70` 首格投入 `panling:re1` 时执行 `re_finish`：将 `ex_ren` 设为 `1`，发放奖励并增加 `racefriend4 +14`、`racefriend1 +10`。

:::

</div>

## 始终不曾出现的神 {#truth}

达到[真相任务开启条件](./README.md#requirements)后，回<McMapLink loc-id="ren">人族领地</McMapLink>。每到一站，用 1 枚人族证明换对话书，靠近 NPC 打开书，点击交谈。全程共需 4 枚。

![雪山之间的人族村庄，木桥连接两侧的聚落](https://i.111666.best/image/NobCesCKm7u6XFvEBCB3KC.jpeg)

从村中的<McMapLink loc-id="ren:女娲试炼/井口">井口</McMapLink><McQuickCommand command="1732 124 176" label="坐标" icon-only />[下井](../blessing/ren.md#从人族村庄下井)。落水后向西上岸，在瀑布左边的石阶上找紫衣的<McGuideLink npc="ren/rh1">刘子骥</McGuideLink><McQuickCommand command="1713 49 159" label="坐标" icon-only />。交谈后离开即可，无需进入女娲试炼。

![井下水潭与瀑布，刘子骥站在岸边的石阶上](https://i.111666.best/image/ytV4qLBF7TUVoDv0thm0Vi.jpeg)

1. 到蜀山找<McGuideLink npc="xian/xianmain2">仙族盟主</McGuideLink>，对话结束后从皇城西门前往<McMapLink loc-id="west:陈大夫的草药寨">草药寨</McMapLink>。
2. 与<McGuideLink npc="west/teshen">陈大夫</McGuideLink>交谈，从更新后的书中领取<McGuideLink item="/items/task/story.html#ren_hide_key">密室的钥匙</McGuideLink>。绕到柜台后方，把钥匙投入<McMapLink loc-id="west:陈大夫的草药寨" name="书架与白墙之间的漏斗" coords="-117 46 140">书架与白墙之间的漏斗</McMapLink><McQuickCommand command="-117 46 140" label="坐标" icon-only />。
3. 进密室后向<McGuideLink npc="west/rh4">神农氏</McGuideLink>换书交谈。等书本更新，按按钮离开，获得「真相：人」、20 资历点和 2 点生命上限。

<div class="pl-scene-pair">

![草药寨正门与陈大夫的柜台](https://i.111666.best/image/EIYKE28tYeYUxuYE4aBSQW.jpeg)

![柜台后方，书架与白墙之间的钥匙投入口](https://i.111666.best/image/JN0YqXg99XWr1iAlAeQ1Io.jpeg)

</div>

<div class="pl-advanced">

::: info 人族真相阶段与交谈坐标

`trigger_ren_hide` 取值 `1`～`4` 依次校验玩家位于刘子骥（`1713 49 159`）、仙族盟主（`3337 109 941`）、陈大夫（`-119 46 139`）、神农氏（`-112 33 133`）半径 `5` 格内，将 `process_ren_hide` 依次推进至 `2`、`4`、`6`、`8`。`process_ren_hide=6` 时启用 `trigger_ren_hide_item=1` 领取 `panling:ren_hide_key`；漏斗 `-117 45 140` 检出钥匙后，将 `-117 46 140` 半径 `4` 格内满足 `race=4, process_ren_hide ≥ 6` 且未完成的最近玩家传入密室并清空漏斗。

:::

</div>

[人族真相剧情](/stories/ren/hidden.md) · [五族任务一览](./README.md)
