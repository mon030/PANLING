---
title: 真盘古
description: 圣山隐藏结局的触发条件、万仙灭神大阵的五处阵位、死士护送路线和失败后的重试方法。
index: true
order: 6
icon: ph:yin-yang-duotone
category:
  - 进阶指南
  - 游戏指南
  - 副本通关攻略
---

真盘古是[圣山](./instance5.md)之后的全服决战。按**金、木、水、火、土**的顺序布下五座小阵，每座阵都要先运送物资，再护送死士。土阵护送成功后，万仙灭神大阵就会启动。

## 触发条件 {#start}

组队前先按[五族隐藏任务](../truth.md)检查每位代表的完成提示。**至少 5 人，五族各一人。** 没有完成隐藏任务的队友也能参加，但无法替代本族代表。

第八次击破假盘古内核时，圣山战场内的神族、妖族、仙族、战神族和人族，**每族至少要有一名已完成本族[隐藏剧情](/stories/README.md#truth)的玩家**。此时不能有其他战役正在进行，当前存档须尚未通关真盘古。

满足条件后，队伍会留在圣山看终章剧情，跳过普通结局的奖励房。剧情结束时，**全服在线玩家**都会被传送到<McMapLink loc-id="Penglai:圣山内部/真盘古战备基地">真盘古战备基地</McMapLink>，没参加圣山战斗的人也会一起进场。

<div class="pl-advanced">

::: info 五族判定

五族分别检查 `finish_shen_hide`、`finish_yao_hide`、`finish_xian_hide`、`finish_zhan_hide` 和 `finish_ren_hide`。种族和对应的隐藏剧情完成标记必须在同一名玩家身上。`pvpevent` 大于等于 1 或 `final_battle_stage` 为 6 时不会触发决战。

:::

</div>

## 战备营与补给 {#camp}

进入<McMapLink loc-id="Penglai:圣山内部/真盘古战备基地">战备基地</McMapLink>后，找落点旁的白色立柱。柱子<McMapLink loc-id="Penglai:圣山内部/真盘古战备基地" name="北面按钮" coords="-342 208 -1441">北面</McMapLink>和<McMapLink loc-id="Penglai:圣山内部/真盘古战备基地" name="东面按钮" coords="-341 208 -1440">东面</McMapLink>各有一块告示牌，按任意一块牌子下方的石按钮都能重听计划。先换好回音玉、丹药和干粮，再去领布阵用的方块。

![战备营入口，左侧白色立柱上有重听计划的按钮，右侧是补给区](https://i.111666.best/image/uPkovKWUUTjl9O7isugTE6.jpeg)

::: details 重听计划的按钮和出发的踏板在哪里？

![战备营白色立柱的两面各有一块告示牌和一枚石按钮](https://i.111666.best/image/Om9BuWl8YR1CUwJ0aCYGSy.jpeg)

按键只会重听计划。要进场，从补给区往西北走下白色台阶，找尽头地面上的**红色圆环**。

![面朝盘古站在云台边缘，雪地中央的红色圆环就是出发踏板](https://i.111666.best/image/CHc6bk67illLudLe8ALs23.jpeg)

:::

| NPC | 兑换内容 |
| --- | --- |
| <McGuideLink npc="final_story/8">蓬莱岛主-梓决</McGuideLink> | 1 个<McGuideLink item="/items/function/npc_bubble.html">NPC对话泡泡</McGuideLink>换 1 枚当前属性的<McGuideLink item="/items/function/instance/zf_core.html">阵法核心</McGuideLink>或 1 个<McGuideLink item="/items/function/instance/zf_increase_block.html">阵法增幅块</McGuideLink> |
| <McGuideLink npc="final_story/12">仙族盟主</McGuideLink> | 1 个<McGuideLink item="/items/function/npc_bubble.html">NPC对话泡泡</McGuideLink>换 1 枚<McGuideLink item="/items/function/back_stone.html">回音玉</McGuideLink> |
| <McGuideLink npc="final_story/2">太上老君</McGuideLink> | 1 枚<McGuideLink item="/items/function/currency/copper.html">铜钱</McGuideLink>换 64 瓶封喉或 5 瓶混元一气丹（均为战役限定） |
| <McGuideLink npc="final_story/3">神农氏/陈大夫</McGuideLink> | 1 枚铜钱换 64 瓶逢木回春露或 10 瓶天神护体（均为战役限定） |
| <McGuideLink npc="final_story/11">人皇-轩辕霹</McGuideLink> | 1 枚铜钱换 48 个战役限定包子、烤地瓜、囍饼中的一种，或 32 份战役限定牛排、猪排中的一种 |
| <McGuideLink npc="final_story/9">战神族长</McGuideLink> | 1 枚铜钱换 64 支<McGuideLink item="/items/function/arrow.html">箭</McGuideLink>或 16 枚<McGuideLink item="/items/function/extinguish_charm.html">退火符</McGuideLink> |
| <McGuideLink npc="final_story/1">坚持原则的钱庄掌柜</McGuideLink> | 铜钱、<McGuideLink item="/items/function/currency/gold.html">金元宝</McGuideLink>与<McGuideLink item="/items/function/currency/silver.html">银票</McGuideLink>双向兑换（身上缺零散铜钱时先找他拆换） |

<McGuideLink item="/items/function/instance/final_battle_supplies.html">战役限定补给</McGuideLink>会在决战结束后回收。途中缺补给，右键使用回音玉，原地等约 **3 秒**返回战备营。走动、疾跑或潜行移动都会打断读条。阵亡后也会在战备营复活。

## 五行阵位 {#positions}

每阵的核心和增幅块合计要 **11 枚 NPC 对话泡泡**，回音玉另算。可让一人换核心，其他人分摊 10 个增幅块。泡泡不足时用[菜单书补领](../../basic/recovery.md#proof)，每次重置为 3 枚，先用完手里的再领。

1. 每阵准备 **1 枚对应属性的核心和 10 个增幅块**。到战备营西北侧的<McMapLink loc-id="Penglai:圣山内部/真盘古战备基地" name="战备营出发云台" coords="-361 199 -1462">云台</McMapLink>集合。等队友靠拢后再踩石质压力板，5 格内的玩家会一起传送到战场。
2. 找到信标光柱，把核心放在信标上方的透明玻璃上。下表悬停可查看每处落点与核心所在位置。
3. 看到「阵法核心已放置！可以开始搭建基础阵法。」后，从核心正上方开始，逐层往上叠增幅块。站在钻石块上无法正常起跳，可以从侧面接着放。看进度条确认数量，放满 10 个后等约 5 秒，全队会回到战备营。
4. 在云台重新集合，等负责清怪的人到齐再触发机关。这次进场就会开始[护送死士](#escort)。

![从战备营往云台看，白色平台边缘有一块红色方块](https://i.111666.best/image/x6nM0dLEJKX97dsUkGjG1P.jpeg)

::: details 看图搭金阵，核心和增幅块该放哪一格？

**先看脚下。** 沿白色光柱找到与地面齐平的方格。透明玻璃很难看清，瞄准方格的上表面放下金阵核心。

![金阵未放核心时的白色光柱，底部带方框的一格是放置面](https://i.111666.best/image/PGQEzn1Rse0I3Kz8xwwmoN.jpeg)

**再看颜色。** 第一格黄色玻璃是核心。等放置成功的提示出现，再把增幅块放在它的顶面。

![金阵核心放在地面玻璃正上方，光柱由白转黄](https://i.111666.best/image/HuTHrCb5T90DxroTsSFW4y.jpeg)

**继续向上叠。** 下图最底下一格是核心，上面三格是已经转色的增幅块，还差七块。队友分批送来时，以进度条为准。

![同一列的三块增幅块已变为和核心同色的黄色玻璃](https://i.111666.best/image/sQhjKVDzlenwE5ii6e87Y2.jpeg)

**看到红柱石亭就停手。** 这是布阵完成的样子。等传送回营，再次集合进场护送死士。

![金阵布好后的红柱石亭，屋顶升起白色光柱](https://i.111666.best/image/ePBezZZQgMl36zxLXojt5L.jpeg)

:::

| 阵法 | 玩家落点 | 核心位置 |
| --- | --- | --- |
| 金阵 | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="金/水/火阵落点" coords="-289 155 -1520">北侧主落点</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="金阵核心" coords="-303 152 -1474">金阵信标</McMapLink> |
| 木阵 | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="木阵落点" coords="-318 167 -1399">东北侧落点</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="木阵核心" coords="-387 167 -1363">木阵信标</McMapLink> |
| 水阵 | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="金/水/火阵落点" coords="-289 155 -1520">北侧主落点</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="水阵核心" coords="-381 103 -1479">下层水阵信标</McMapLink> |
| 火阵 | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="金/水/火阵落点" coords="-289 155 -1520">北侧主落点</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="火阵核心" coords="-382 107 -1528">下层火阵信标</McMapLink> |
| 土阵 | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="土阵落点" coords="-406 200 -1595">西北侧落点</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="土阵核心" coords="-359 215 -1557">土阵信标</McMapLink> |

核心和增幅块**放在背包里就会减速**，还会清除跳跃提升。携带核心会降低 200% 基础移动速度，并吸引部分怪物。每个增幅块降低 80% 基础移动速度，最多叠加 10 次。搬增幅块的人每趟拿 1 个，负责清怪的人不用领方块。

<div class="pl-advanced">

::: info 布阵计数

`final_battle_stage` 的 1～5 依次对应金、木、水、火、土。`final_battle_phase` 为 1 时布阵，为 2 时护送。进入护送阶段后，背包中多余的核心和增幅块会被清除。

核心按方块颜色和精确坐标判定。增幅块在对应阵位的检测区域内按放置次数计数，达到 `block_placed_need`（默认 10）时完成部署。核心正上方的钻石块会转成对应颜色的玻璃。

:::

</div>

## 护送死士 {#escort}

死士有 **200 点生命值**，看他头顶的心形标记判断剩余血量。屏幕上方的进度条显示护送进度。每隔 5 秒，系统检查他周围 **3 格内**的怪物。每只[混沌之灵](/mobs/final_battle.md#mob-final_battle_zombie)（僵尸）扣 5 点，其余六种[混沌怪物](/mobs/final_battle.md)每只扣 1 点，数量越多，扣血越快。怪物只要贴近死士就会扣血，不用等它出手。

留人跟在死士身边，优先清掉靠近他的混沌之灵。其余人沿路线提前清怪。护送途中还会在死士周围刷出新的混沌之灵，前面清过的路也要回头看。

![金阵起点，左侧手持金锄的混沌之灵正向右侧的紫发死士靠近](https://i.111666.best/image/Spqc3UhD8T5VrvAMCyAMsY.jpeg)

::: details 怎么认出死士？为什么挨打后还是满心？

![金阵起点的死士，紫发、绿领、双手交叠](https://i.111666.best/image/JI3VtwelZGuB5JW7WL8n1K.jpeg)

正常游玩时，死士头顶有一排红心。按 F1 隐藏界面也会隐藏红心。**每颗心代表 20 点生命的区间**，剩 181～200 点都显示十颗心。实测一只混沌之灵贴身时，结算一次从 200 降到 195，红心数量没变。看见怪物靠近就拦截，别等掉心。

:::

实景图按死士的移动点标线，白色圆点是起点，方块是终点或换层处。线条只表示死士的行进方向，玩家遇到高差时要另找落脚点。

**金、水、火三阵**从同一处出发。下图上北下南，金阵沿黄线往南走，水阵和火阵沿紫线往西，到紫色方块附近转入[下层](#lower)。

<McGuideRoute>
<svg viewBox="0 0 960 540" role="img" aria-label="金阵黄线向南，水火共用的紫线向西转入下层" style="display:block;width:100%;height:auto">
  <image href="https://i.111666.best/image/AdGwTlhWHUEIclnYi1f38a.jpeg" width="960" height="540"/>
  <polyline points="615,87 612,138 605,153 597,169 584,166 576,182 576,198 560,206 545,205 521,213 504,230 511,254 503,270 511,286 503,301 496,317 503,332 519,340 534,348 541,361 556,369 564,384 556,399 562,411 554,426 547,441" stroke="#18222a" stroke-width="11" fill="none" stroke-linejoin="round"/>
  <polyline points="615,87 612,138 605,153 597,169 584,166 576,182 576,198 560,206 545,205 521,213 504,230 511,254 503,270 511,286 503,301 496,317 503,332 519,340 534,348 541,361 556,369 564,384 556,399 562,411 554,426 547,441" stroke="#ffca28" stroke-width="6" fill="none" stroke-linejoin="round"/>
  <polyline points="615,87 578,99 553,107 536,119 529,115 513,131 496,131 488,148 488,153 472,170 464,172 447,180 431,188 423,213 407,221 408,262 392,286 392,318 394,324 379,348 381,354 371,379 361,389 337,389 320,392" stroke="#18222a" stroke-width="11" fill="none" stroke-linejoin="round"/>
  <polyline points="615,87 578,99 553,107 536,119 529,115 513,131 496,131 488,148 488,153 472,170 464,172 447,180 431,188 423,213 407,221 408,262 392,286 392,318 394,324 379,348 381,354 371,379 361,389 337,389 320,392" stroke="#e393ff" stroke-width="6" fill="none" stroke-linejoin="round"/>
  <path transform="translate(511 286) rotate(90)" d="M13 0L-9 -10V10Z" fill="#ffca28" stroke="#18222a" stroke-width="3"/>
  <rect x="537" y="431" width="20" height="20" fill="#ffca28" stroke="#18222a" stroke-width="4"/>
  <path transform="translate(431 188) rotate(126)" d="M13 0L-9 -10V10Z" fill="#e393ff" stroke="#18222a" stroke-width="3"/>
  <rect x="310" y="382" width="20" height="20" fill="#e393ff" stroke="#18222a" stroke-width="4"/>
  <circle data-route-start="" cx="615" cy="87" r="10" fill="white" stroke="#18222a" stroke-width="4"/>
</svg>
</McGuideRoute>

::: details 木阵与土阵的护送路线

**木阵**从右上方出发，往西南走，沿手臂经过中间的灰色区域。

<McGuideRoute>
<svg viewBox="0 0 960 540" role="img" aria-label="木阵从东北往西南的护送路线" style="display:block;width:100%;height:auto">
  <image href="https://i.111666.best/image/0k7wYsZ0d83mxBxT77nXde.jpeg" width="960" height="540"/>
  <polyline points="752,130 729,122 713,114 693,133 685,148 682,153 675,177 663,194 647,202 629,196 618,204 611,219 601,227 580,234 571,235 550,221 544,220 523,227 516,234 495,241 487,255 473,263 451,263 444,270 437,284 430,299 424,298 418,304 410,312 396,319 394,327 373,327 364,328 356,343 346,344 331,359 320,369 297,377 285,379 262,387 247,402 241,413 225,421 209,429" stroke="#18222a" stroke-width="11" fill="none" stroke-linejoin="round"/>
  <polyline points="752,130 729,122 713,114 693,133 685,148 682,153 675,177 663,194 647,202 629,196 618,204 611,219 601,227 580,234 571,235 550,221 544,220 523,227 516,234 495,241 487,255 473,263 451,263 444,270 437,284 430,299 424,298 418,304 410,312 396,319 394,327 373,327 364,328 356,343 346,344 331,359 320,369 297,377 285,379 262,387 247,402 241,413 225,421 209,429" stroke="#4bffb0" stroke-width="6" fill="none" stroke-linejoin="round"/>
  <path transform="translate(451 263) rotate(166)" d="M13 0L-9 -10V10Z" fill="#4bffb0" stroke="#18222a" stroke-width="3"/>
  <rect x="199" y="419" width="20" height="20" fill="#4bffb0" stroke="#18222a" stroke-width="4"/>
  <circle data-route-start="" cx="752" cy="130" r="10" fill="white" stroke="#18222a" stroke-width="4"/>
</svg>
</McGuideRoute>

**土阵**从左上方出发，沿手臂往东南走，终点在右下方。

<McGuideRoute>
<svg viewBox="0 0 960 540" role="img" aria-label="土阵从西北往东南的护送路线" style="display:block;width:100%;height:auto">
  <image href="https://i.111666.best/image/Cmlu7OTTLSrnOyrZEbveEM.jpeg" width="960" height="540"/>
  <polyline points="319,179 340,179 354,186 359,184 380,177 385,175 393,190 398,196 404,194 419,202 426,200 441,208 448,206 464,206 464,213 480,221 488,237 504,246 513,253 523,253 531,270 540,287 557,296 566,313 577,323 588,324 600,335 604,346 617,348 637,368 642,381 662,411 666,407 676,427 686,456 706,456 702,482" stroke="#18222a" stroke-width="11" fill="none" stroke-linejoin="round"/>
  <polyline points="319,179 340,179 354,186 359,184 380,177 385,175 393,190 398,196 404,194 419,202 426,200 441,208 448,206 464,206 464,213 480,221 488,237 504,246 513,253 523,253 531,270 540,287 557,296 566,313 577,323 588,324 600,335 604,346 617,348 637,368 642,381 662,411 666,407 676,427 686,456 706,456 702,482" stroke="#ffde7a" stroke-width="6" fill="none" stroke-linejoin="round"/>
  <path transform="translate(513 253) rotate(20)" d="M13 0L-9 -10V10Z" fill="#ffde7a" stroke="#18222a" stroke-width="3"/>
  <rect x="692" y="472" width="20" height="20" fill="#ffde7a" stroke="#18222a" stroke-width="4"/>
  <circle data-route-start="" cx="319" cy="179" r="10" fill="white" stroke="#18222a" stroke-width="4"/>
</svg>
</McGuideRoute>

:::

下表从死士出现时开始计时，途经点用来给走散的队友找路。**到终点后还要守 5 秒**，看到阵法成功建立的提示再离开。表内时长已算上这 5 秒。

| 阵法 | 死士起点 | 途经点 | 死士终点 | 护送时长 |
| --- | --- | --- | --- | --- |
| 金阵 | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="金阵死士起点" coords="-292 155 -1520">北侧起点</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="金阵途经点" coords="-302 154 -1487">南行中段</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="金阵死士终点" coords="-300 152 -1474">金阵旁</McMapLink> | 2 分 10 秒 |
| 木阵 | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="木阵死士起点" coords="-318 166 -1404">东北起点</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="木阵途经点" coords="-362 160 -1381">手臂灰区</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="木阵死士终点" coords="-387 167 -1366">木阵旁</McMapLink> | 3 分 40 秒 |
| 水阵 | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="水阵死士起点" coords="-292 155 -1520">北侧起点</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="下层接应点" coords="-365 100 -1469">下层接应点</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="水阵死士终点" coords="-378 103 -1479">水阵旁</McMapLink> | 3 分 3.6 秒 |
| 火阵 | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="火阵死士起点" coords="-292 155.02 -1520">北侧起点</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="火阵下层转向点" coords="-374 102 -1483">下层转向点</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="火阵死士终点" coords="-378 108 -1528">火阵旁</McMapLink> | 4 分 45 秒 |
| 土阵 | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="土阵死士起点" coords="-407 200 -1591">西北起点</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="土阵途经点" coords="-380 208 -1580">手臂中段</McMapLink> | <McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="土阵死士终点" coords="-362 215 -1557">土阵旁</McMapLink> | 3 分 5 秒 |

### 水阵与火阵的下层路线 {#lower}

两阵开场走同一段路。死士在第 2 分钟到达上层紫色方块处，约 5 秒后向西跃下。**不要照着死士的轨迹直接跳。** 提前分人去下层，守住<McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="接应点旁的黏液块" coords="-364 99 -1469">绿色平台</McMapLink>西边。水阵约在 2 分 13.6 秒到达接应点，火阵约在 2 分 20 秒到达。

![从上方看水阵与火阵的下层地形，画面下方可见三处绿色平台](https://i.111666.best/image/leRzekAyaXaqQ7VQgLEtq0.jpeg)

下图**上西、右北**。从白点沿紫色短线走过三个共用停靠点，在<McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="水火下层分岔点" coords="-368 101 -1470">紫色圆点</McMapLink>分岔。**水阵**跟蓝线继续向西，守到蓝色方块。**火阵**跟红线向右转，沿北侧长路一直护送到红色方块。

<McGuideRoute>
<svg viewBox="0 0 960 540" role="img" aria-label="水阵与火阵的下层实景，蓝线到水阵，红线向北延伸至火阵" style="display:block;width:100%;height:auto">
  <image href="https://i.111666.best/image/0EYaGhaJROUVxptIsIhn9K.jpeg" width="960" height="540"/>
  <polyline points="227,360 235,343 229,337" stroke="#18222a" stroke-width="11" fill="none" stroke-linejoin="round"/>
  <polyline points="227,360 235,343 229,337" stroke="#e393ff" stroke-width="6" fill="none" stroke-linejoin="round"/>
  <polyline points="229,337 246,328 271,320 288,303 305,295 309,296 334,287 360,287 371,287 382,286 405,287 420,279 436,288 453,270 480,261 507,261 517,289 528,299 545,298 575,299 607,299 647,299 662,300 682,290 712,280 732,250 763,250" stroke="#18222a" stroke-width="11" fill="none" stroke-linejoin="round"/>
  <polyline points="229,337 246,328 271,320 288,303 305,295 309,296 334,287 360,287 371,287 382,286 405,287 420,279 436,288 453,270 480,261 507,261 517,289 528,299 545,298 575,299 607,299 647,299 662,300 682,290 712,280 732,250 763,250" stroke="#ff6553" stroke-width="6" fill="none" stroke-linejoin="round"/>
  <polyline points="229,337 238,312 232,304 240,287 249,261 243,252 269,244 295,252" stroke="#18222a" stroke-width="11" fill="none" stroke-linejoin="round"/>
  <polyline points="229,337 238,312 232,304 240,287 249,261 243,252 269,244 295,252" stroke="#40dafa" stroke-width="6" fill="none" stroke-linejoin="round"/>
  <path transform="translate(453 270) rotate(-32)" d="M13 0L-9 -10V10Z" fill="#ff6553" stroke="#18222a" stroke-width="3"/>
  <rect x="753" y="240" width="20" height="20" fill="#ff6553" stroke="#18222a" stroke-width="4"/>
  <path transform="translate(249 261) rotate(-85)" d="M13 0L-9 -10V10Z" fill="#40dafa" stroke="#18222a" stroke-width="3"/>
  <rect x="285" y="242" width="20" height="20" fill="#40dafa" stroke="#18222a" stroke-width="4"/>
  <circle cx="229" cy="337" r="9" fill="#e393ff" stroke="#18222a" stroke-width="4"/>
  <circle data-route-start="" cx="227" cy="360" r="10" fill="white" stroke="#18222a" stroke-width="4"/>
</svg>
</McGuideRoute>

::: details 下层接应点与火阵途经点

![从东往西看下层接应点，黏液块外侧是悬崖，靠台阶的一侧可以站人](https://i.111666.best/image/uIZwqEMrlG2HCFqu0Kv5cH.jpeg)

面向西边的台阶，让绿色黏液块留在身后。先在平地接到死士，跟他上一级台阶，再按本轮阵法选方向。

死士从<McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="上层换层点" coords="-330 153 -1481">上层换层点</McMapLink>快速移向<McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="下层接应点" coords="-365 100 -1469">下层接应点</McMapLink>。火阵随后依次经过<McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="火阵下层南段" coords="-374 102 -1483">南段</McMapLink>、<McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="火阵下层中段" coords="-377 104 -1503">中段</McMapLink>和<McMapLink loc-id="Penglai:圣山内部/真盘古战斗" name="火阵下层北段" coords="-375 108 -1523">北段</McMapLink>。

:::

### 护送失败

出现「死士死亡，护送失败」后，战场内的玩家会被送回<McMapLink loc-id="Penglai:圣山内部/真盘古战备基地" name="护送失败返回点" coords="-347 206 -1450">战备营补给区</McMapLink>。**已搭好的阵法会保留**。补给后往西北下到云台，等队友到齐再踩压力板。死士会满血从本阵起点出发，不用再搬一次核心和增幅块。

<div class="pl-advanced">

::: info 死士生命值与路线

`npc_health` 初始为 200，降到 0 或以下时护送失败。每次扣血检查前，系统会随机选择死士周围八个方向之一，尝试召唤一只混沌之灵。

五阵依次有 26、44、38、57、37 个护送步骤。通常每步间隔 5 秒，水阵第 26、27 步之后分别只等 2.7 秒和 0.9 秒。按 20 TPS 计算，五阵一次通过的护送时间合计约 16 分 44 秒，另算布阵、补给和剧情时间。

:::

</div>

## 终章奖励 {#rewards}

土阵护送成功后，全队返回战备营，随后进入结局剧情。万仙灭神大阵会禁锢盘古的元神，玩家不用再打一场首领战。

剧情中，全服在线玩家会回到皇城，五个种族的友好度各增加 **20 点**，并收到天道所著的[《盘灵古域-真正的历史》](/stories/other/history.md#true_history)。背包没有空位时，书会通过邮件发放。

[返回副本目录](./README.md) · [圣山](./instance5.md) · [真盘古怪物图鉴](/mobs/final_battle.md)
