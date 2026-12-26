---
title: 蚩尤试炼
description: 战神族隐居地入口、心之关九间房的按钮图案与传送路线、失明路段、体之关倒计时、矿车开门和战神之力回血条件。
index: true
order: 2
icon: solar:sword-bold-duotone
editLink: false
category:
  - 进阶指南
  - 游戏指南
  - 试炼祝福
---

蚩尤试炼在战神族隐居地，五关全部通过后可解锁<McGuideLink item="/items/function/instance/zhan_test_bless.html" label="祝福-战神之力">战神之力</McGuideLink>。**30 级**可进，五族、各职业均可单人挑战。无需完成指定主线，也不收入场费。

## 战神之力

激活后，种族庇佑生效期间，【战神律动】提供力量 I。触发【嗜血心眼】还要一手拿祝福结晶，另一手拿已激活的武器。命中怪物时回复 **4 点生命值（2 颗心）**。

| 攻击方式 | 持握要求 | 冷却 |
| --- | --- | --- |
| 近战 | 结晶搭配已激活的武器，炼丹师也可搭配初始丹炉 | 4 秒 |
| 远程 | 箭矢等投射物命中时仍要拿着结晶和已激活的武器 | 8 秒 |

两种攻击共用冷却。例如远程命中并回血后，改用近战也要等满 8 秒。

<div class="pl-advanced">

::: info 嗜血心眼持握与命中判定

近战（进度 `pld:system/test_bless/zhan0`）与投射物命中（`zhan1`）分别调用 `pld:system/test_bless/zhan/check0` 与 `check1`：要求 `test_bless_act=3`、未处于 `bless_cool` 冷却，且主副手之一为 `panling:zhan_test_bless`、另一手物品带 `act:1, type:1`（已激活武器）。近战 `check0` 额外兼容炼丹师（`job=2`）持 `CustomModelData:1, type:1` 的初始丹炉，远程 `check1` 未设该兼容分支。触发时给予 `instant_health 1 0`（4 点生命），并将 `bless_cool` 设为 `20`（近战 4 秒）或 `40`（远程 8 秒）。

:::

</div>

## 试炼准备

推荐 **30 级、[四阶武器和防具](../gear.md#armor)**。体之关需在不断刷新的傀儡中存活，穿两件<McGuideLink item="/equipments/armor/tier4/earth.html">四阶土系防具</McGuideLink>可每 10 秒获得 8 点护盾。另带<McGuideLink item="/items/function/potion/td2.html">中级疗愈丹</McGuideLink>和几枚<McGuideLink item="/items/function/relifestone.html">重生石</McGuideLink>。

缺丹药可先做[上仙的烦恼](/stories/sidestory/errands.md#texian)，用 20 份<McGuideLink item="/items/task/texian.html">上仙被抢走的文献</McGuideLink>向<McGuideLink npc="south/texian">篆元真人</McGuideLink>换 5 枚中级疗愈丹。

## 前往战神族隐居地

从皇城往西，到<McMapLink loc-id="west:战神族传送门">战神族传送门</McMapLink>，沿通道下到<McMapLink loc-id="west:战神族传送门" name="前往战神族的踏板" coords="-30 26 150">地下踏板</McMapLink>。进入领地后往北走，到<McMapLink loc-id="zhan:蚩尤试炼/入口" name="蚩尤试炼指路牌" coords="3161 38 -197">「蚩尤试炼」路牌</McMapLink>处向西上阶，踩两名守卫之间的<McMapLink loc-id="zhan:蚩尤试炼/入口" name="入场踏板" coords="3138 45 -197">红圈踏板</McMapLink>。

![两名守卫之间的红圈踏板通往蚩尤试炼](https://i.111666.best/image/UC9iJAznWwHgHDYXgb90D9.jpg)

[进入试炼](../../../stories/other/trials.md#te14)会清除已有状态，暂停种族庇佑和试炼祝福的被动效果，缓降也会被清除。到<McMapLink loc-id="zhan:蚩尤试炼/试炼">选关大厅</McMapLink>后转身朝东，从左到右依次是心、力、体、技、速。任选一路踩踏板进入，通过后自动回大厅。本轮已过的关卡不能再进。

## 心之关

从选关大厅向北走，踩<McMapLink loc-id="zhan:蚩尤试炼/试炼" name="心之关入口" coords="2871 25 -204">入口踏板</McMapLink>进入元素房。每间房有四个按钮，按下后传送到下一间。按钮上方的图案只用来认路，无需携带或交付物品。

**只有树木房能到花草房，只有花草房能通关。** 从起点出发，最短路线只需按五次按钮。

- 元素房 → 挂画房或证明房 → 钱币房 → 树木房 → 花草房 → 通关
- 元素房 → 钥匙房或葫芦房 → 食物房 → 树木房 → 花草房 → 通关

![心之关的元素房，四角有火焰，按物品展示框下方的按钮传送](https://i.111666.best/image/9fciJKsp279RBoroEdwfGS.jpg)

### 心之关路线记录

每次传送后，先选刚按下的图案，再选到达的房间。沿已知路线折返时，可直接点「已按……，到达……」确认这一步。中途开始记录或被队友传走时，点「调整位置」选当前房间。

<McHeartRoute />

::: details 推荐路线的依据

- **已知路线**沿本轮记录折返。若已能确定通关路线，优先显示按键次数最少的一条。
- **排除推定**表示其他三个按钮的去向都已确定，只剩一个去向。花草房按组排除，例如「兰」通往证明房后，其他按钮也不会再通往挂画房、钥匙房或葫芦房。
- **建议试按**表示尚不能确定去向。工具优先带路到能抵达且更接近出口的房间，再按北、东、南、西的顺序推荐未试过的按钮。实际按了其他按钮也能照常记录。

:::

### 房间与按钮图案

下表按墙上的图案为房间取简称。面朝北时，右侧为东，背后为南，左侧为西。房间之间传送时朝向不变。

<div class="pl-heart-walls">

| 房间 | 北墙 | 东墙 | 南墙 | 西墙 |
| --- | --- | --- | --- | --- |
| 元素 | <McGuideLink item="/items/common/element/normal/wood.html">木元素</McGuideLink> | <McGuideLink item="/items/common/element/normal/fire.html">火元素</McGuideLink> | <McGuideLink item="/items/common/element/normal/metal.html">金元素</McGuideLink> | <McGuideLink item="/items/common/element/normal/water.html">水元素</McGuideLink> |
| 挂画 | <img src="/assets/panling/minecraft/textures/painting/aztec2.png" alt="北墙挂画" width="40" height="40" style="image-rendering:pixelated"> | <img src="/assets/panling/minecraft/textures/painting/wasteland.png" alt="东墙挂画" width="40" height="40" style="image-rendering:pixelated"> | <img src="/assets/panling/minecraft/textures/painting/bomb.png" alt="南墙挂画" width="40" height="40" style="image-rendering:pixelated"> | <img src="/assets/panling/minecraft/textures/painting/plant.png" alt="西墙挂画" width="40" height="40" style="image-rendering:pixelated"> |
| 证明 | <McGuideLink item="/items/task/proof/zm4.html">人族证明</McGuideLink> | <McGuideLink item="/items/task/proof/zm0.html">神族证明</McGuideLink> | <McGuideLink item="/items/task/proof/zm2.html">仙族证明</McGuideLink> | <McGuideLink item="/items/task/proof/zm1.html">妖族证明</McGuideLink> |
| 钥匙 | <McGuideLink item="/items/function/key/goldkey.html">金钥匙</McGuideLink> | <McGuideLink item="/items/function/key/silverkey.html">银钥匙</McGuideLink> | <McGuideLink item="/items/function/key/copperkey.html">铜钥匙</McGuideLink> | <McGuideLink item="/items/function/convert_material.html">熔铸材料</McGuideLink> |
| 葫芦 | 红葫芦 | 黑葫芦 | 木葫芦 | 金葫芦 |
| 钱币 | <McGuideLink item="/items/function/convert_material.html">熔铸材料</McGuideLink> | <McGuideLink item="/items/function/currency/copper.html">铜钱</McGuideLink> | <McGuideLink item="/items/function/currency/gold.html">金元宝</McGuideLink> | <McGuideLink item="/items/function/currency/silver.html">银票</McGuideLink> |
| 食物 | <McGuideLink item="/items/food/xibing.html">囍饼</McGuideLink> | <McGuideLink item="/items/food/baozi.html">包子</McGuideLink> | <McGuideLink item="/items/food/food2.html">万春羹</McGuideLink><br><McGuideLink item="/items/food/ftq.html">佛跳墙</McGuideLink> | 猪排 |
| 树木 | 松 | 柏 | 柳 | 榕 |
| 花草 | 梅 | 兰 | 菊 | 竹 |

</div>

钥匙房西墙和钱币房北墙都有熔铸材料，记路线时要写明房间。食物房南墙的汤碗是万春羹和佛跳墙共用的图案，对应同一个按钮。

### 试路与折返

从大厅进入心之关时，九间房的按钮去向会为每位玩家单独打乱。**同一次挑战中，回到起点或重访房间都不会改变按钮的去向。** 每间房的四个按钮各通往一个不同的目的地。

1. 在元素房任选一个按钮，记下图案和到达的房间。每到一间新房，按北、东、南、西的顺序试按钮，重访时跳过已试过的岔路。若从挂画房到了钥匙房，可直接改走食物房这条路。
2. 进入钱币房或食物房后，记下通往树木房的按钮。若回到元素房，沿已知路线折返，在还没找到出路的房间换一个按钮。
3. 在树木房找到通往花草房的按钮。若本轮按「柏」到了花草房，便记下「树木·柏 → 花草」。以后回到树木房，直接按「柏」。
4. 在花草房依次排除走过的按钮。例如按「梅」回到起点，沿记录返回花草房后只试兰、菊、竹。若三个不同的按钮都没能通关，剩下的一个必定通关。

按对后，系统提示“恭喜通过「蚩尤试炼-心之关」”，随后自动返回选关大厅。

::: details 九间房的全部去向

每行列出本轮四个按钮的去向，排列顺序与墙面方向无关。括号中为房间中心的 X、Z 坐标。

| 房间（X，Z） | 建筑特征 | 四个按钮的去向 |
| --- | --- | --- |
| 元素（2882，−216） | 四角有火焰 | 挂画、证明、钥匙、葫芦 |
| 挂画（2868，−216） | 地狱砖墙角 | **钱币**、证明、钥匙、葫芦 |
| 证明（2854，−216） | 四角有青金石矿石 | **钱币**、挂画、钥匙、葫芦 |
| 钥匙（2854，−230） | 蓝色立柱 | **食物**、挂画、证明、葫芦 |
| 葫芦（2854，−244） | 灰色玻璃 | **食物**、挂画、证明、钥匙 |
| 钱币（2868，−244） | 煤矿石柱 | **树木**、元素、钥匙、葫芦 |
| 食物（2882，−244） | 木板柱 | **树木**、元素、挂画、证明 |
| 树木（2882，−230） | 四角有树叶 | **花草**、元素、钱币、食物 |
| 花草（2868，−230） | 四角有红花 | **通关**、元素、挂画／证明／钥匙／葫芦之一、钱币／食物之一 |

:::

::: warning 多人挑战
一人按下按钮时，站在房间中央的队友也会被传送。每人按自己的路线判定，同按一个按钮可能到达不同房间。建议错开入场，各自记录路线。
:::

<div class="pl-advanced">

::: info 心之关随机映射计分板

每次从大厅进入心之关时，`pld:test/zhan/heart/radom_room` 为该玩家独立生成 `test_room0_0`～`test_room8_3` 共 36 个计分项：`room0`～`room8` 依次对应元素、挂画、证明、钥匙、葫芦、钱币、食物、树木、花草，后缀 `0`～`3` 依次对应北、东、南、西墙按钮，取值 `0`～`8` 为目标房间编号、`9` 为通关。按钮对房间中心范围内的所有玩家执行对应的 `roomX_Y` 函数，但每人按自身计分板数值落向各自的目标房间。

:::

</div>

## 力之关

走东北路。入场后处于失明状态，面朝北。沿黑曜石路中间前进，避开地上的岩浆。第一处岩浆在路中间，从旁边绕过，随路向右转。转弯处可潜行探边，走到<McMapLink loc-id="zhan:蚩尤试炼/试炼" name="力之关终点" coords="2916 48 -287">金块上的踏板</McMapLink>后解除失明。

![力之关起点向北的弯道，图中未开启失明效果](https://i.111666.best/image/EDrDm0rzIqdMqIwmCP2hyc.jpg)

## 体之关

走正东的路。留在<McMapLink loc-id="zhan:蚩尤试炼/试炼" name="体之关平台中央" coords="2930 27 -197">白色平台中央</McMapLink>附近，存活 **5 分 10 秒**即可通过。每击杀一只傀儡，自己的倒计时额外减少 5 秒。无需清场。倒计时归零时要在中心 20 格内，退到边缘看不到倒计时就往中间走。死亡后重新进入体之关，倒计时从头开始。

![体之关的白色平台，四周都有傀儡出现](https://i.111666.best/image/RP3sdNOBdxiQPbrXmFSimu.jpg)

| 傀儡 | 生命值 | 刷新位置 | 应对 |
| --- | ---: | --- | --- |
| <McGuideLink mob="test_zhan/spider">八爪傀儡</McGuideLink> | 78 | 四周共 4 处 | 攻击 7，防止被数只围住 |
| <McGuideLink mob="test_zhan/wither_skeleton">焦火傀儡</McGuideLink> | 52 | 西南、东北各 1 处 | 攻击 7，金剑带火焰附加 I，优先击杀 |
| <McGuideLink mob="test_zhan/magma_cube">巨石傀儡</McGuideLink> | 80 | 东、西各 1 处 | 攻击 5，护甲 12，带抗性提升 III，可绕开 |

八处刷怪点各自刷新，每处一次 1 只，间隔约 5～30 秒。刷怪点周围 20 格内已有 10 只以上怪物时，该处暂停生成。

## 技之关

走东南路。沿洞壁的红石矿石跳台向下走。先走到起点南侧边缘，向右前方跳到低两格的双格平台，再沿南壁绕向东侧。后半段沿东壁向北，最后落在大片红石矿石上，踩<McMapLink loc-id="zhan:蚩尤试炼/试炼" name="技之关终点" coords="2923 25 -163">北侧踏板</McMapLink>。

![技之关沿洞壁向下的红石矿石跳台](https://i.111666.best/image/9Aag3euSSAqQ36ALFNVEEz.jpg)

## 速之关

走南路。入场后，<McGuideLink item="/items/function/feather/feather1.html">新芽之羽</McGuideLink>、<McGuideLink item="/items/function/feather/feather2.html">轻盈之羽</McGuideLink>和<McGuideLink item="/items/function/feather/feather3.html">神速羽毛</McGuideLink>的移速加成会消失。先看清南侧的跑道，按下起点西侧的<McMapLink loc-id="zhan:蚩尤试炼/试炼" name="召车按钮" coords="2832 10 -159">石按钮</McMapLink>放出矿车，随即转向南沿跑道冲刺。绕过蛛网，跳过岩浆，沿弯道折回北侧的双铁门。

![速之关起点，黑色方块旁的石按钮用于召车](https://i.111666.best/image/XRQqMmLdQO4i9GtMRPgF5A.jpg)

矿车经过门旁的探测铁轨时铁门开启。穿过门后踩<McMapLink loc-id="zhan:蚩尤试炼/试炼" name="速之关终点" coords="2852 16 -161">通道尽头的踏板</McMapLink>。错过开门时机需重新放车。

![速之关终点前的双铁门](https://i.111666.best/image/eFlAx4OtBuTJ4gusMoPBcp.jpg)

::: warning 多人轮流放车
再次按下召车按钮会清除附近 300 格内的矿车。前一人还在跑道上时，等他通过铁门再按。
:::

<div class="pl-advanced">

::: info 关卡标记、体之关计时与召车指令

心、力、体、技、速五关通过时分别置位 `zhan_test_heart`、`zhan_test_power`、`zhan_test_body`、`zhan_test_skill`、`zhan_test_speed`。

体之关入场将个人 `test_bodytick` 设为 `1550`（每 4 刻减 1，合 310 秒），每次击杀计入 `test_bodycheck` 额外扣 `25`（5 秒），归零时须位于 `2930 27 -197` 半径 `20` 格内才触发过关。速之关依靠试炼期 `feather_mainland=-1` 暂停背包羽毛移速加成；召车函数 `pld:test/zhan/speed/summon` 先执行 `kill @e[type=minecraft:minecart,distance=..300]`，再于 `2828 14 -159` 生成新矿车。

:::

</div>

## 领取祝福

五关都通过后，从大厅中央向西走，踩<McMapLink loc-id="zhan:蚩尤试炼/试炼" name="蚩尤试炼领奖踏板" coords="2862 25 -184">领奖踏板</McMapLink>，结算后回到隐居地入口。

首次结算解锁祝福，获得 **15 点资历**。三项试炼全部完成再得 **20 点资历**。结算后五关进度重置，再次通关可得 1 枚<McGuideLink item="/items/function/currency/money3.html" label="战神令">战神令</McGuideLink>和 2 份<McGuideLink item="/items/food/food3.html" label="岩烤肉">岩烤肉</McGuideLink>。背包不足两格时，奖励改由邮件发放。

首次通关时会自动激活祝福并发放结晶。若切换仍在冷却，等冷却结束后打开[菜单书](../../basic/recovery.md#menu)，在「切换试炼祝福」下选【蚩尤】手动激活。遗失后点【点击领取试炼道具】补领。与[盘古命脉](./shen.md)和[女娲守护](./ren.md)可分别解锁，**同时只能激活一种**。

每次激活后约 60 秒才能再次切换，切换时会收回原有结晶。三种祝福共用技能冷却，切换或补领都不会重置冷却。参加战役期间，技能冷却暂停。

结算后，[本族风评](../../basic/recovery.md#种族风评对复活的影响)高于 0 才会恢复种族庇佑和祝福的被动效果。普通死亡和重新登录都保留已解锁的祝福。[投胎转世](../../basic/recovery.md#死亡惩罚)会清除试炼祝福。

## 死亡与中途离场

死亡后在试炼内重生，已过的关卡仍然有效。卡在无法脱身的位置时，可使用<McGuideLink item="/items/function/potion/killpotion.html">剧毒-鹤顶丹</McGuideLink>回到重生室，该道具会使角色死亡。

向「使用重生石」告示牌下的<McMapLink loc-id="zhan:蚩尤试炼/试炼" name="返回试炼之地" coords="2848 25 -180">漏斗</McMapLink>投入 **1 枚**<McGuideLink item="/items/function/relifestone.html">重生石</McGuideLink>，回满生命并返回选关大厅。漏斗会清空投入的所有物品，多人挑战时请逐人投放。

按重生室另一侧的<McMapLink loc-id="zhan:蚩尤试炼/试炼" name="离开试炼之地" coords="2848 26 -190">离开按钮</McMapLink>可中途退出。已通过的关卡保留，三项试炼共用 **10 分钟**的重进冷却，离线期间不计时。正常结算没有这项限制。
