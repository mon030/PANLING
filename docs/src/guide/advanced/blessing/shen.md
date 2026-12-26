---
title: 盘古试炼
description: 昆仑盘古试炼入口、山川玻璃栈道、日月二十题答案、林之关迷宫路线、星辰落水点和盘古命脉的用法。
index: true
order: 1
icon: solar:sun-bold-duotone
editLink: false
category:
  - 进阶指南
  - 游戏指南
  - 试炼祝福
---

通过昆仑的五道关卡，在大厅西侧按下按钮，首次结算可获得<McGuideLink item="/items/function/instance/shen_test_bless.html" label="祝福-盘古命脉">盘古命脉</McGuideLink>。**30 级**可进，五族、各职业均可单人挑战。无需先做主线或交付物品。全程没有战斗，建议带几枚<McGuideLink item="/items/function/relifestone.html">重生石</McGuideLink>。

## 盘古命脉

把「祝福-盘古命脉[启]」放在主手或副手，受到致死伤害时触发【命脉续接】，抵挡一次死亡。触发后结晶变为「熄」，冷却 **8 分钟**。冷却结束时若仍激活盘古命脉，会重新获得「启」，需再次拿到手中。

【生机】随种族庇佑生效，无需手持结晶。

| 种族 | 额外效果 |
| --- | --- |
| 神族 | 抗性提升 I，通常减伤 20% |
| 人族、仙族、妖族、战神族 | 生命提升 III，最大生命值增加 12 点（6 颗心） |

神族原有生命提升 III，人族原有抗性提升 I。这两族选盘古命脉或[女娲守护](./ren.md)都能同时获得这两项效果。

<div class="pl-advanced">

::: info 免死结晶形态切换

未处于冷却时发放不死图腾基底的 `panling:shen_test_bless`（`[启]`）。原版图腾免死触发进度 `pld:system/test_bless/shen` 后，`bless_cool` 设为 `2400`（8 分钟），系统清除背包内剩余的 `[启]` 并替换为胡萝卜钓竿基底的 `[熄]`（`CustomModelData:10`）；当 `bless_cool` 归零且 `test_bless_act=0` 时自动回收 `[熄]` 并补发 `[启]`。

:::

</div>

## 前往昆仑

从皇城的<McMapLink loc-id="ImperialCity:种族村庄传送点" name="神族传送踏板" coords="229 49 37">神族传送踏板</McMapLink>前往<McMapLink loc-id="shen">昆仑</McMapLink>，沿山路到<McMapLink loc-id="shen:盘古试炼/入口">盘古试炼入口</McMapLink>。从两名神族村庄守卫之间进去，踩旗帜前的<McMapLink loc-id="shen:盘古试炼/入口" name="盘古试炼入场踏板" coords="3270 99 260">红圈踏板</McMapLink>。

![两名神族村庄守卫之间，旗帜前的红圈踏板通往盘古试炼](https://i.111666.best/image/qAlNsXlGeeGuj92k0n6An5.jpg)

进入<McMapLink loc-id="shen:盘古试炼">选关大厅</McMapLink>时面朝西。转身面向东，五条路从左到右依次通往山川、日月、林、星辰、海。踩各路尽头的踏板选关，顺序不限。通过一关后自动回到大厅，已过的关卡本轮不能再进。

::: warning 入场后清除状态效果
[试炼期间](../../../stories/other/trials.md#te13)暂停种族庇佑和试炼祝福的被动效果。仙族不能依靠跳跃提升越过缺口，缓降效果也会被清除。
:::

## 山川之关

走北路。落在独立石块上后面向北，先沿玻璃板走两格，再右转上阶。沿外侧的玻璃板绕行，转弯前先看清下一块玻璃的高度。遇到蛛网时等脚下站稳再跳。

![山川之关，沿玻璃板绕向长有树木的浮岛](https://i.111666.best/image/2qfsNyAQLI4dnZ16s4lqLE.jpg)

绕到浮岛后，上到树旁的草地，在岛的东北侧找<McMapLink loc-id="shen:盘古试炼" name="山川之关终点" coords="2883 33 275">树叶下的踏板</McMapLink>。

## 日月之关

走东北路。面向题板，**左边是「是」，右边是「否」**。答对升到下一层，第 10 题答对后换到另一座塔。两座塔中答错任意一题都会回到第 1 题。组队时分开踩板，避免把旁边的玩家传走。

![日月之关第一题，左侧为「是」，右侧为「否」](https://i.111666.best/image/uRQDQestYA9KAyzdnEyXvY.jpg)

<div class="pl-sun-quiz">

| 题号 | 题意 | 答案 |
| --- | --- | :---: |
| 1 | 盘古开天辟地 | 是 |
| 2 | 女娲因孤独造人 | 否 |
| 3 | 仙族由人族飞升而成 | 是 |
| 4 | 四圣兽中有烛龙 | 否 |
| 5 | 神族拥有永恒的生命 | 是 |
| 6 | 妖、仙两族没有古神试炼 | 是 |
| 7 | 蓬莱在皇城南方 | 否 |
| 8 | 世外桃源确实存在 | 是 |
| 9 | 太上老君是神族最厉害的炼丹师 | 是 |
| 10 | 药引共有三种 | 否 |

| 题号 | 题意 | 答案 |
| --- | --- | :---: |
| 11 | 镇妖塔顶层叫乾之天 | 否 |
| 12 | 始皇陵在南方沙漠 | 否 |
| 13 | 出生后不能再改变种族 | 否 |
| 14 | 钓鱼能钓到防具核心 | 是 |
| 15 | 重华镜的四兽传送点都在祭坛内部 | 否 |
| 16 | 战神族不主动攻击就能隐身 | 否 |
| 17 | 人族寿命最短 | 是 |
| 18 | 仙族拥有最大的图书馆 | 否 |
| 19 | 妖族居住地最贫瘠 | 否 |
| 20 | 盘古开天辟地后彻底死亡 | 否 |

</div>

## 林之关

走正东的路。落地后到<McMapLink loc-id="shen:盘古试炼" name="白桦迷宫起点" coords="2945 8 314">白桦木通道</McMapLink>，向西挪一格，转向南走到火把前，再向西转。迷宫出口在西侧，中段要先向东折返一段。

![林之关起点，沿白桦木墙之间的通道走向火把](https://i.111666.best/image/MgCtaoaPSMgAVBoExJHBQ5.jpg)

图中上北下南。从右上角绿点出发，沿青线和白色箭头走到左侧红点。走到南侧长廊后，在 **X 2929、Z 351** 处向西走 12 格，再向北走 4 格。

<McGuideRoute>
<svg viewBox="0 0 1000 900" role="img" aria-label="林之关迷宫实拍路线图。北朝上，从右上角起点沿青线向南，经南侧长廊折返，到达左侧终点。" style="display:block;width:100%;height:auto">
  <image href="/assets/panling/guide/forest-maze.webp" width="1000" height="900"/>
  <g transform="translate(500 450) scale(.96329) translate(-422.5 -337.5)">
    <defs>
      <polyline id="forest-trail" points="790,60 775,60 775,225 640,225 640,315 505,315 505,180 355,180 355,195 340,195 340,240 385,240 385,435 550,435 550,615 370,615 370,555 205,555 205,255 175,255 175,285 70,285 70,345 115,345 115,405 55,405"/>
    </defs>
    <g fill="none" stroke-linejoin="round" stroke-linecap="round">
      <use href="#forest-trail" stroke="#062e42" stroke-width="8"/>
      <use href="#forest-trail" stroke="#46f5fa" stroke-width="4.5"/>
    </g>
    <path d="M775 148.5l-7 -11l14 0z M701.5 225l11 -7l0 14z M640 276l-7 -11l14 0z M566.5 315l11 -7l0 14z M505 241.5l7 11l-14 0z M424 180l11 -7l0 14z M385 343.5l-7 -11l14 0z M473.5 435l-11 7l0 -14z M550 531l-7 -11l14 0z M454 615l11 -7l0 14z M370 579l7 11l-14 0z M281.5 555l11 -7l0 14z M205 468l7 11l-14 0z M205 330l7 11l-14 0z M116.5 285l11 -7l0 14z M70 321l-7 -11l14 0z M115 381l-7 -11l14 0z M79 405l11 -7l0 14z" fill="#fff" stroke="#062e42" stroke-width="1.8" stroke-linejoin="round"/>
    <g stroke="#fff" stroke-width="3">
      <circle data-route-start="" cx="790" cy="60" r="10" fill="#0b984a"/>
      <circle cx="55" cy="405" r="10" fill="#e34032"/>
    </g>
  </g>
  <g fill="#fff" font-size="22" font-weight="bold" text-anchor="middle">
    <rect x="812" y="104" width="85" height="43" rx="10" fill="#075f3b"/>
    <text x="854.5" y="133">起点</text>
    <rect x="79" y="545" width="85" height="43" rx="10" fill="#9e2f24"/>
    <text x="121.5" y="574">终点</text>
    <rect x="44" y="46" width="86" height="44" rx="10" fill="#102e3c"/>
    <text x="87" y="76">↑ 北</text>
  </g>
</svg>
</McGuideRoute>

::: details 林之关方格路线图（每小格为 1 格）

<McGuideRoute>
<svg viewBox="0 0 850 680" role="img" aria-label="林之关路线图，北朝上。从右上角的绿点沿线走到左侧红点。每个小格代表一格。" style="display:block;width:100%;height:auto">
  <defs>
    <pattern id="forest-grid" width="15" height="15" x="10" y="0" patternUnits="userSpaceOnUse">
      <path d="M15 0H0V15" fill="none" stroke="#d3dfdb" stroke-width="1.5"/>
    </pattern>
  </defs>
  <rect width="850" height="680" rx="16" fill="#f6faf7"/>
  <rect x="25" y="30" width="795" height="615" fill="url(#forest-grid)"/>
  <polyline points="790,60 775,60 775,225 640,225 640,315 505,315 505,180 355,180 355,195 340,195 340,240 385,240 385,435 550,435 550,615 370,615 370,555 205,555 205,255 175,255 175,285 70,285 70,345 115,345 115,405 55,405" fill="none" stroke="#166e79" stroke-width="8" stroke-linejoin="round"/>
  <path d="M763 132h24l-12 18z M559 327v-24l-18 12z M475 423v24l18-12z M193 397h24l-12-18z" fill="#123e4a"/>
  <circle data-route-start="" cx="790" cy="60" r="11" fill="#168549"/>
  <circle cx="55" cy="405" r="11" fill="#c54128"/>
  <g font-size="22" font-weight="bold" fill="#163e40">
    <text x="550" y="66">起点　2945，314</text>
    <text x="38" y="451">终点</text>
    <text x="38" y="481">2896，337</text>
    <text x="52" y="87">↑ 北</text>
    <text x="52" y="127">每小格为 1 格</text>
    <text x="540" y="650">2929，351</text>
  </g>
</svg>
</McGuideRoute>

:::

最后一段向东走 3 格，转向南走 4 格，再向西走到<McMapLink loc-id="shen:盘古试炼" name="林之关终点" coords="2896 8 337">终点踏板</McMapLink>。

## 星辰之关

走东南路。站在十字形玻璃台上，向西北看。下方的金矿石会挡住落点，目标是底部的水池。

![星辰之关的十字玻璃台和下方的金矿石环](https://i.111666.best/image/ZALs4tGEOTmsqO7HGWu0Zo.jpg)

从玻璃台西北角落下，调整到 **X 2914.5、Z 374.5** 附近，沿水池正中央垂直下落。这条直线上没有金矿石。落水后潜到池底，踩<McMapLink loc-id="shen:盘古试炼" name="星辰之关池底" coords="2914 13 374">水下踏板</McMapLink>。

## 海之关

走南路。起点正南是大片水面，<McMapLink loc-id="shen:盘古试炼" name="海之关终点" coords="2871 3 401">终点石台</McMapLink>在对岸。面向南，先向左跳上高一格的基岩，沿东侧踏石绕行。最后从终点西侧的<McMapLink loc-id="shen:盘古试炼" name="最后一块基岩" coords="2868 2 400">基岩</McMapLink>跳上石台。

![海之关起点，水面上的基岩踏石向两侧延伸](https://i.111666.best/image/LUmt77mwT4Mgi0MUOIr06Q.jpg)

## 领取祝福

五关都通过后，从大厅中央沿亮带向西走，按木墙底部的<McMapLink loc-id="shen:盘古试炼" name="盘古试炼领奖按钮" coords="2869 25 337">石按钮</McMapLink>，结算后回到昆仑入口。

![盘古试炼大厅西侧，领奖按钮在木墙底部的亮块上](https://i.111666.best/image/1x2wJGPPFjcRcOqfJDNMQZ.jpg)

首次结算解锁祝福，获得 **15 点资历**。三项试炼全部完成再得 **20 点资历**。结算后五关进度重置，再次通关可得 1 枚<McGuideLink item="/items/function/currency/money0.html" label="神性">神性</McGuideLink>和 2 份<McGuideLink item="/items/food/food0.html" label="琼浆鲑鱼">琼浆鲑鱼</McGuideLink>。背包不足两格时，奖励改由邮件发放。

首次通关时会自动激活祝福并发放结晶。若切换仍在冷却，等冷却结束后打开[菜单书](../../basic/recovery.md#menu)，在「切换试炼祝福」下选【盘古】手动激活。遗失后点【点击领取试炼道具】补领。与[战神之力](./zhan.md)和[女娲守护](./ren.md)可分别解锁，**同时只能激活一种**。

每次激活后约 60 秒才能再次切换，切换时会收回原有结晶。三种祝福共用技能冷却，切换或补领都不会重置冷却。参加战役期间，技能冷却暂停。

结算后，[本族风评](../../basic/recovery.md#种族风评对复活的影响)高于 0 才会恢复种族庇佑和祝福的被动效果。普通死亡和重新登录都保留已解锁的祝福。[投胎转世](../../basic/recovery.md#死亡惩罚)会清除试炼祝福。

## 死亡与中途离场

死亡后在试炼内重生，已过的关卡仍然有效。卡在无法脱身的位置时，可使用<McGuideLink item="/items/function/potion/killpotion.html">剧毒-鹤顶丹</McGuideLink>回到重生室，该道具会使角色死亡。

向「使用重生石」告示牌下的<McMapLink loc-id="shen:盘古试炼" name="返回试炼之地" coords="2851 25 339">漏斗</McMapLink>投入 **1 枚**<McGuideLink item="/items/function/relifestone.html">重生石</McGuideLink>，回满生命并返回选关大厅。漏斗会清空投入的所有物品，多人挑战时请逐人投放。

按重生室另一侧的<McMapLink loc-id="shen:盘古试炼" name="离开试炼之地" coords="2851 26 329">离开按钮</McMapLink>可中途退出。已通过的关卡保留，三项试炼共用 **10 分钟**的重进冷却，离线期间不计时。正常结算没有这项限制。

盘古试炼内下线，重新登录时可能被送往奈何桥。需要中断挑战时，建议从重生室按按钮离开。

<div class="pl-advanced">

::: info 关卡标记与下线传往奈何桥的原因

山川、日月、林、星辰、海五关通过时分别将 `shen_test_mont`、`shen_test_sun`、`shen_test_forest`、`shen_test_star`、`shen_test_sea` 设为 `1`，结算时统一清零。

女娲与蚩尤试炼入场均会将 `in_test_check` 设为 `1`；唯独盘古试炼的 `pld:test/shen/inallow` 在将 `feather_mainland` 设为 `-1` 的同时，误写了 `scoreboard players reset @s in_test_check`。玩家在试炼内下线重登时，`pld:system/online/check` 检测到 `feather_mainland=-1` 且无 `in_test_check=1`，会触发异常状态保护并将其送往奈何桥。

:::

</div>
