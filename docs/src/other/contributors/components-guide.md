---
title: "全局组件使用指南与 Demo"
index: true
order: 2
icon: solar:widget-5-bold-duotone
editLink: false
category:
  - 其他内容
  - 创作指南
---

本指南面向盘灵古域 Wiki 创作者与维护者，整理了本站已在 `.vuepress/client.ts` 中全局注册的全部 **24 个自定义全局组件**（含 20 个面向创作者直写的内容组件与 4 个由插件自动注入的底层组件），以及内置的 **Minecraft Lore 渲染语法**、**剧情双主题彩色文本类** 与 **音频播放器**。所有组件均可直接在任意 Markdown 页面中使用，无需手动 `import`，并已适配亮色与暗色主题。

## 组件速查总览

| 组件 / 语法 | 适用场景 | 数据来源 |
| --- | --- | --- |
| `<McForgeRecipe />` | 装备锻造台 4 槽位可视化配方（支持预设分组与自定义内联） | `.vuepress/data/forgeRecipes.ts` / 自定义 |
| `<McAlchemyRecipe />` | 炼丹炉 5 槽位可视化配方（支持预设丹药与自定义内联） | `.vuepress/data/alchemyRecipes.ts` / 自定义 |
| `<McPotionEffects />` | 丹药状态效果卡片与全丹药分类/搜索速查表 | `.vuepress/data/potions.ts` / 自定义 |
| `<McFireworkViewer />` | 3D 烟花粒子绽放模拟与六族试放台（可选 Web Audio 音效） | `.vuepress/data/fireworks.ts` |
| `<McEquipmentCalc />` | 装备搭配与面板属性计算器（含 3D 穿戴、附灵、种族与试炼/任务增益） | `.vuepress/data/equipments.ts` |
| `<McMaterialPlanner />` | 材料刷取规划器（按职业/等级/装备推荐刷点、特定时长掉落与换装缺口倒推） | `.vuepress/data/mobs.ts`、`lootTables.ts`、`equipments.ts` |
| `<McMapLink />` | 剧情/攻略行内地名超链接与悬停坐标提示卡片，点击直达 `/maps/` 对应锚点（或 3D 地图） | `.vuepress/data/mapLocations.ts` / 自定义 |
| `<McGuideLink />` | 在剧情、攻略与图鉴正文中显示物品、装备、NPC 或怪物的悬浮提示卡片链接 | `.vuepress/data/villagerTrades.ts`、`storyItems.json`、`guideMobs.json` |
| `<McMobCard />` | 怪物图鉴详情卡片（3D 生物模型、血甲攻与战斗特性、Boss 技能、掉落物、刷怪笼坐标） | `.vuepress/data/mobs.ts`、`lootTables.ts` |
| `<McGuideRoute />` | 攻略实景路线 SVG 容器（支持点击放大灯箱与起点脉冲高亮） | 页面内联 `<svg>` |
| `<McHeartRoute />` | 蚩尤试炼「心之关」九间房随机传送路线记录与最短路径推导器 | 内置房间拓扑规则 |
| `<McAdvancementViewer />` | 游戏进度树、搜索总表、种族存档追踪与自定义节点编辑器 | `.vuepress/data/advancements.json` |
| `<McArmorViewer />` | WebGL 3D 玩家防具试穿展示（支持分部位勾选、混搭与皮革染色/头颅） | 资源包防具与头颅贴图 |
| `<McModelViewer />` | WebGL 3D 武器 / 物品 JSON 模型交互预览 | 资源包 3D JSON 模型 |
| `<McFoodStats />` | 食物饱食度（盘灵包子）与饱和度（AppleSkin 金边）图标 | 资源包 HUD 贴图 |
| `<McNpcTrades />` | 展示单个 NPC 的全部村民交易配方 | `.vuepress/data/villagerTrades.ts` |
| `<McItemTrades />` | 在物品/装备页按 `itemIds` 反向展示交易获取与消耗途径 | `.vuepress/data/villagerTrades.ts` |
| `<McStoryTrades />` | 在剧情页按 `storyId` 反向展示对应 NPC 与剧情书交易链 | `.vuepress/data/villagerTrades.ts` |
| `<McLootTable />` | 展示单个怪物、动物、钓鱼（含钓竿模拟）或宝箱（含子池折叠）的战利品掉落表 | `.vuepress/data/lootTables.ts` |
| `<McItemDrops />` | 在物品/装备页按 `itemIds` 反向展示所有掉落来源与概率 | `.vuepress/data/lootTables.ts` |
| `~~~minecraft-lore` | 按原版 `§` 颜色与格式码渲染物品描述框 | 内置插件 `minecraft-lore.ts` |
| `<AudioPlayer />` | 播放盘灵古域 `.ogg` 背景音乐、音效与剧情/村民配音 | `@vuepress/plugin-media`（Video.js） |

---

## 1. 装备锻造台 `<McForgeRecipe />`

用于展示游戏内「装备锻造台」的 **元素 / 核心 / 部位材料 → 成品** 配方。支持两种用法：直接引用全站预设配方分组（`group-id`），或手动传入自定义内联对象（适用于攻略示例、新版本草稿等）。

### 参数说明

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `group-id` | `string` | 预设模式必填 | 对应 `forgeRecipes.ts` 的分组 ID，如 `armor:tier6:water`、`weapon:sword5`、`legend:sword6`、`feather:feather4_1`、`armor:qianlian` |
| `title` | `string` | 否 | 标题（预设模式下可覆盖默认标题） |
| `note` | `string` | 否 | 底部补充说明文字 |
| `:element` | `InlineForgeSlot \| null` | 内联模式 | 左上「元素」槽位：`{ name, icon, count?, url? }` |
| `:core` | `InlineForgeSlot \| null` | 内联模式 | 左中「核心」槽位：`{ name, icon, count?, url? }` |
| `:material` | `InlineForgeSlot \| null` | 内联模式 | 左下「部位材料」槽位，留空可省略或传 `null` |
| `:result` | `InlineForgeSlot` | 内联模式必填 | 右侧「成品」槽位：`{ name, icon, count?, url? }` |

### 用法 A：引用预设配方分组

```html
<McForgeRecipe group-id="armor:tier6:water" />
```

**交互 Demo（可切换职业与防具部位，点击材料图标或名称可跳转）：**

<McForgeRecipe group-id="armor:tier6:water" />

### 用法 B：自定义内联配方

当需要展示尚未录入数据索引的自定义或教学配方时，直接传入槽位对象：

```html
<McForgeRecipe
  title="自定义锻造台配方 Demo"
  :element="{ name: '精炼金元素', icon: '/assets/panling/minecraft/textures/item/emerald.png', count: 20, url: '/items/common/element/refined/rmetal.html' }"
  :core="{ name: '飞仙剑雏形[金钟]', icon: '/assets/panling/minecraft/textures/item/phantom_membrane.png', count: 1, url: '/items/common/wcorep/wcorep501.html' }"
  :material="null"
  :result="{ name: '昆仑飞仙剑[金钟]', icon: '/assets/panling/minecraft/textures/item/iron_sword.png', count: 1, url: '/equipments/weapon/warrior/sword5.html' }"
  note="这是自定义内联配方示例，部位材料栏留空时自动不显示图标。"
/>
```

**交互 Demo：**

<McForgeRecipe
  title="自定义锻造台配方 Demo"
  :element="{ name: '精炼金元素', icon: '/assets/panling/minecraft/textures/item/emerald.png', count: 20, url: '/items/common/element/refined/rmetal.html' }"
  :core="{ name: '飞仙剑雏形[金钟]', icon: '/assets/panling/minecraft/textures/item/phantom_membrane.png', count: 1, url: '/items/common/wcorep/wcorep501.html' }"
  :material="null"
  :result="{ name: '昆仑飞仙剑[金钟]', icon: '/assets/panling/minecraft/textures/item/iron_sword.png', count: 1, url: '/equipments/weapon/warrior/sword5.html' }"
  note="这是自定义内联配方示例，部位材料栏留空时自动不显示图标。"
/>

---

## 2. 炼丹炉 `<McAlchemyRecipe />`

用于展示盘灵古域炼丹炉的 **5 格漏斗顺序（「药引、金、木、水、火、土」）→ 丹药成品** 配方。同样支持预设丹药 ID 与自定义内联两种写法。

### 参数说明

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `recipe-id` | `string` | 预设模式必填 | 对应 `alchemyRecipes.ts` 的丹药 ID，如 `fd11`、`sd11`、`yd31` 等；含多档位产出时自动显示切换按钮 |
| `title` | `string` | 否 | 自定义标题（默认 `炼丹炉配方`） |
| `note` | `string` | 否 | 底部备注文字 |
| `:slots` | `(InlineAlchemySlot \| null)[]` | 内联模式必填 | 最多 5 格输入槽位数组，每格为 `{ name, icon, count?, url? }` 或 `null` |
| `:result` | `InlineAlchemySlot` | 内联模式必填 | 成品对象 `{ name, icon, count?, url? }` |

### 用法 A：引用预设丹药配方

```html
<McAlchemyRecipe recipe-id="fd11" />
```

**交互 Demo（支持切换不同批量档位）：**

<McAlchemyRecipe recipe-id="fd11" />

### 用法 B：自定义内联炼丹配方

```html
<McAlchemyRecipe
  title="自定义炼丹配方 Demo"
  :slots="[
    { name: '初级药引', icon: '/assets/panling/minecraft/textures/item/poisonous_potato.png', count: 1, url: '/items/common/yy/yy1.html' },
    { name: '木元素', icon: '/assets/panling/minecraft/textures/item/bone.png', count: 5, url: '/items/common/element/normal/wood.html' },
    { name: '土元素', icon: '/assets/panling/minecraft/textures/item/magma_cream.png', count: 5, url: '/items/common/element/normal/earth.html' },
    null,
    null,
  ]"
  :result="{ name: '辟谷丹(初级[药])', icon: '/assets/panling/items/derived/potion_f82423.png', count: 2, url: '/items/function/potion/yd41.html' }"
  note="槽位从左到右按游戏内漏斗格 #1~#5 排列。"
/>
```

**交互 Demo：**

<McAlchemyRecipe
  title="自定义炼丹配方 Demo"
  :slots="[
    { name: '初级药引', icon: '/assets/panling/minecraft/textures/item/poisonous_potato.png', count: 1, url: '/items/common/yy/yy1.html' },
    { name: '木元素', icon: '/assets/panling/minecraft/textures/item/bone.png', count: 5, url: '/items/common/element/normal/wood.html' },
    { name: '土元素', icon: '/assets/panling/minecraft/textures/item/magma_cream.png', count: 5, url: '/items/common/element/normal/earth.html' },
    null,
    null,
  ]"
  :result="{ name: '辟谷丹(初级[药])', icon: '/assets/panling/items/derived/potion_f82423.png', count: 2, url: '/items/function/potion/yd41.html' }"
  note="槽位从左到右按游戏内漏斗格 #1~#5 排列。"
/>

---

## 3. 3D 防具试穿预览 `<McArmorViewer />`

基于 WebGL 以玩家皮肤作为人物模型，实时渲染防具穿戴效果，支持鼠标拖拽旋转、暂停/继续自动旋转、缩放、重置视角以及勾选分开查看各个部位。

### 参数说明

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `material` | `'leather' \| 'iron' \| 'gold' \| 'chainmail' \| 'diamond'` | `'diamond'` | 防具材质种类（与 `head-texture` 二选一） |
| `tint` | `string` | `""` | 皮革染色十六进制色值（如 `#B02E26`），仅在 `material="leather"` 时生效 |
| `head-texture` | `string` | `""` | 自定义头颅/面具皮肤贴图 URL（`64×64` 或 `64×32` 玩家/僵尸头贴图，含外层帽檐/面具层） |
| `:slot-styles` | `Partial<Record<'head' \| 'chest' \| 'legs' \| 'feet', ArmorSlotVisual \| null>>` | `undefined` | 混搭模式：按部位分别指定 `{ material?, tint?, headTexture? }`，传 `null` 表示该部位不穿戴 |
| `:hide-toggles` | `boolean` | `false` | 隐藏底部部位勾选栏（适合在配装器中由外部控制穿戴时使用） |
| `label` | `string` | `"3D 穿戴预览"` | 组件标题文字 |
| `default-slots` | `string` | `"head,chest,legs,feet"` | 初始默认穿戴的部位（逗号分隔） |
| `available-slots` | `string` | `"head,chest,legs,feet"` | 允许勾选的部位（单件防具可只写单个部位如 `"head"`） |
| `:width` / `:height` | `number` | `240` / `300` | 画布尺寸（CSS 像素） |

> **排重约定**：同一页面中若多个职业共用完全相同的 3D 贴图（例如六阶七星圣兽防具均为 `diamond`），全页只需展示一次 `<McArmorViewer />`。

### Markdown 写法

```html
<!-- 标准金属套装 -->
<McArmorViewer material="iron" label="战士版（紫金套装）" />

<!-- 染色皮革防具（支持限定默认或可选部位） -->
<McArmorViewer
  material="leather"
  tint="#B02E26"
  default-slots="head,chest"
  label="二阶战士皮革套装（染色 Demo）"
/>
```

**交互 Demo：**

<McArmorViewer material="iron" label="战士版（紫金套装）" />

<McArmorViewer
  material="leather"
  tint="#B02E26"
  default-slots="head,chest"
  label="二阶战士皮革套装（染色与默认部位 Demo）"
/>

---

## 4. 3D 武器 / 物品模型预览 `<McModelViewer />`

用于渲染资源包中带有 `elements` 立方体几何定义的 Minecraft 3D JSON 模型，也支持像[纪念版限定玩偶](/loots/animals_fishing.md#loot-gashapon1)这样继承父模型、单独指定贴图的物品。

### 参数说明

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `model` | `string` | **必填** | 模型 JSON 的绝对 URL（位于 `/assets/panling/...`） |
| `poster` | `string` | 可选 | 模型加载中或浏览器无法渲染时显示的图片 |
| `:auto-rotate` | `boolean` | `true` | 是否开始时自动旋转 |
| `label` | `string` | `"3D 模型预览"` | 底部标题 |
| `:tilt-z` | `number` | `-35` | 绕 Z 轴初始倾斜角度（度） |
| `:initial-yaw` | `number` | `0.6` | 初始水平旋转弧度 |
| `:initial-pitch` | `number` | `0.25` | 初始俯仰弧度 |
| `:size` | `number` | `260` | 画布边长（CSS 像素） |

### Markdown 写法

```html
<McModelViewer
  model="/assets/panling/panling/models/item/stick.json"
  label="如意金箍棒（3D 模型）"
  :tilt-z="-38"
  :initial-yaw="0.6"
  :initial-pitch="0.25"
/>
```

**交互 Demo（拖拽旋转 / 滚轮或按钮缩放）：**

<McModelViewer
  model="/assets/panling/panling/models/item/stick.json"
  label="如意金箍棒（3D 模型）"
  :tilt-z="-38"
  :initial-yaw="0.6"
  :initial-pitch="0.25"
/>

---

## 5. 食物饱食度与饱和度 `<McFoodStats />`

使用盘灵古域材质包中的「包子」饱食度与 AppleSkin 金边饱和度图标展示食物属性，通常置于食物图鉴大图正下方。

### 参数说明

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `:hunger` | `number` | **必填** | 回复饱食度数值（每 2 点 = 1 个完整包子，奇数末尾自动渲染半个包子） |
| `:saturation` | `number` | 可选 | 回复饱和度数值；传入后在第二行显示金边饱和度图标与具体数值 |

### Markdown 写法

```html
<McFoodStats :hunger="6" :saturation="9.6" />
```

**交互 Demo：**

<McFoodStats :hunger="6" :saturation="9.6" />

---

## 6. 村民 / NPC 交易组件 `<McNpcTrades />` 与 `<McItemTrades />`

交易数据由数据包 `pld/functions/npcs/` 自动解析并汇总在 `.vuepress/data/villagerTrades.ts`，所有物品均带图标与双向站内跳转。

### 6.1 展示单个 NPC 的交易表 `<McNpcTrades />`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `npc-id` | `string` | 是 | NPC 唯一标识（对应 `villagerTrades.ts` 中的 `npcs[].id`，格式如 `middle/tong4`） |
| `hide-id` | `boolean` | 否 | 已在标题旁放置 ID 时，隐藏交易表自带的 ID |

图鉴在 NPC 名称右侧使用 `<McNpcCoords coords="182 47 202" label="坐标" />`。点击徽标默认复制 `182 47 202`，开启「高级提示」后只复制 `/tp @s 182 47 202`。

开启「高级提示」后，点击 NPC ID 即可复制对应的生成指令。将指令粘贴到脉冲命令方块，激活一次，NPC 会出现在上方一格。图鉴使用 `<McNpcTips npc-id="middle/chat01" />` 把 ID 放在名称旁，分阶段的交易则放在各阵法名称旁。

```html
<McNpcTrades npc-id="middle/tong4" />
```

**交互 Demo（盘灵大陆 · 丹药铺小二）：**

<McNpcTrades npc-id="middle/tong4" />

### 6.2 在物品页反向查询交易 `<McItemTrades />`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `:item-ids` | `string[]` | 是 | 与页面 frontmatter 一致的 `itemIds` 数组；自动区分为「获取途径」与「作为交易材料」，同配方多 NPC 自动折叠 |

```html
<McItemTrades :item-ids="['rmetal']" />
```

**交互 Demo（精炼金元素的全部交易获取与消耗）：**

<McItemTrades :item-ids="['rmetal']" />

### 6.3 在剧情页反向展示 NPC 剧情书交易 `<McStoryTrades />`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `story-id` | `string` | 是 | 剧情文件相对 `stories/` 的路径（不含 `.md`，如 `ren/main/05`、`sidestory/Sunday`） |

```html
<McStoryTrades story-id="ren/main/05" />
```

**交互 Demo（人族主线 05 · 李公公的委托）：**

<McStoryTrades story-id="ren/main/05" />

---

## 7. 战利品掉落组件 `<McLootTable />` 与 `<McItemDrops />`

掉落数据由 `panlingdata/pld/loot_tables/` 与原版动物/钓鱼战利品表递归计算生成 `.vuepress/data/lootTables.ts`，自动按综合概率分级着色（必掉 / 高 / 中 / 稀有）并展示数量范围与触发条件。

### 7.1 展示单个战利品表 `<McLootTable />`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `source-id` | `string` | 是 | 掉落源 ID（对应 `lootTables.ts` 中的 `sources[].id`，如 `pld:chests/goldchests/instance1`） |

```html
<McLootTable source-id="pld:chests/goldchests/instance1" />
```

**交互 Demo（始皇陵 · 金宝箱）：**

<McLootTable source-id="pld:chests/goldchests/instance1" />

### 7.2 在物品/装备页反向查询掉落 `<McItemDrops />`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `:item-ids` | `string[]` | 是 | 物品 `itemIds` 数组；支持同时传入多个 ID（如套装多件或相关物品），自动按掉落概率降序排列 |

```html
<McItemDrops :item-ids="['fish', 'salmon']" />
```

**交互 Demo（生鱼与生鲑鱼的钓鱼掉落概率）：**

<McItemDrops :item-ids="['fish', 'salmon']" />

---

## 8. 地图坐标超链接与悬停提示 `<McMapLink />`

用于在剧情文档、任务攻略或任意正文中为地名添加行内超链接：鼠标悬停（或键盘聚焦）时弹出气泡卡片显示**地标名、所属规范区域与 `X Y Z` 坐标**，点击直达 `/maps/` 对应坐标锚点。

### 参数说明

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `loc-id` | `string` | 预设模式必填 | 对应 `mapLocations.ts` 的地标键，如 `east:龙须镇`、`ImperialCity:月老庙`、`ImperialCity:养心殿/御膳房`、`Penglai:北边渡口（前往圣山）` |
| `label` / 默认插槽 | `string` | 否 | 正文显示文字（如剧情原文称呼与地标名不同时可用插槽自定义，留空则显示规范地标名） |
| `name` / `region` / `coords` / `to` | `string` | 内联模式 | 可覆盖预设字段，或不传 `loc-id` 直接自定义任意坐标提示链接 |

### Markdown 写法

```html
你可以先从<McMapLink loc-id="ImperialCity">皇城</McMapLink>前往东边的<McMapLink loc-id="east:龙须镇">龙须镇</McMapLink>，
也可前往<McMapLink loc-id="ImperialCity:月老庙">皇宫后院月老小庙</McMapLink>或<McMapLink loc-id="Penglai:北边渡口（前往圣山）">北边的小船</McMapLink>。

<!-- 自定义内联坐标示例 -->
<McMapLink name="隐藏宝箱" region="虎爪山脉" coords="-331.5 110 102.5" to="/maps/west.html#白虎迷宫入口">白虎迷阵入口</McMapLink>
```

**交互 Demo（将鼠标悬停在绿色地名上即可查看坐标气泡，点击可跳转）：**

你可以先从<McMapLink loc-id="ImperialCity">皇城</McMapLink>前往东边的<McMapLink loc-id="east:龙须镇">龙须镇</McMapLink>，也可前往<McMapLink loc-id="ImperialCity:月老庙">皇宫后院月老小庙</McMapLink>或<McMapLink loc-id="Penglai:北边渡口（前往圣山）">北边的小船</McMapLink>；自定义内联写法示例：<McMapLink name="隐藏宝箱" region="虎爪山脉" coords="-331.5 110 102.5" to="/maps/west.html#白虎迷宫入口">白虎迷阵入口</McMapLink>。

---

### 8.1 书文与攻略中的物品、NPC 与怪物 `<McGuideLink />`

用 `item` 指定物品或装备图鉴的站内 `.html` 地址，用 `npc` 指定交易索引中的 NPC ID，或用 `mob` 指定怪物索引中的怪物 ID（如 `instance5/boss_37_silverfish`）。三个属性只选一个。悬停时分别展示物品像素图标、NPC 所属区域与坐标，或怪物的 Boss 标记与血甲攻属性摘要。

```md
~~~story-page 1
用五条§9<McGuideLink item="/items/common/fish/salmon.html">生鲑鱼</McGuideLink>§0向§4§n<McGuideLink npc="penglai/tong1c">太上老君</McGuideLink>§0换取秘术。
~~~

圣山震雷阵眼需击杀双角上的<McGuideLink mob="instance5/boss_37_silverfish">靐</McGuideLink>，艮山阵眼需进入白虎柱击杀<McGuideLink mob="instance5/boss_39_slime">芔</McGuideLink>。
```

用五条<McGuideLink item="/items/common/fish/salmon.html">生鲑鱼</McGuideLink>向<McGuideLink npc="penglai/tong1c">太上老君</McGuideLink>换取秘术；圣山震雷阵眼需击杀双角上的<McGuideLink mob="instance5/boss_37_silverfish">靐</McGuideLink>，艮山阵眼需进入白虎柱击杀<McGuideLink mob="instance5/boss_39_slime">芔</McGuideLink>。

在书页内，地名和图鉴标签要写在同一行，格式码放在标签外。多品阶道具可链接到分类页，任务物品可使用 `/items/task/story.html#newchange` 这样的条目地址。新增或修改 `<McGuideLink>` 后请运行 `python docs/scripts/sync-story-books.py --write` 校验目标有效性并同步 `storyItems.json` 与 `guideMobs.json`。

## 9. 丹药状态效果 `<McPotionEffects />`

用于展示丹药生效状态（图标、等级、持续时间、正/负面标签与盘灵专属机制说明），支持单丹药卡片、自定义内联与全丹药分类/搜索速查表三种用法。

### 参数说明

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `potion-id` | `string` | `""` | 预设丹药 ID（对应 `potions.ts`，如 `td2`、`yd53`、`fd11`） |
| `mode` | `'single' \| 'overview'` | `'single'` | `single` 为单丹药卡片，`overview` 为全站 38 种丹药分类搜索速查表 |
| `title` / `note` | `string` | `""` | 覆盖单丹药卡片标题或底部补充说明 |
| `:effects` / `usage` / `job-limit` / `color` | 内联模式参数 | — | 不传 `potion-id` 时可直接内联传入自定义状态效果数组与药剂元信息 |

### Markdown 写法

```html
<!-- 单丹药效果卡片 -->
<McPotionEffects potion-id="td2" />

<!-- 丹药图鉴总览速查表 -->
<McPotionEffects mode="overview" />
```

**交互 Demo（中级疗愈丹）：**

<McPotionEffects potion-id="td2" />

---

## 10. 3D 烟花粒子模拟 `<McFireworkViewer />`

基于 Canvas 2D 透视投影与原版烟花算法，还原盘灵古域 6 款烟花从升空到多层绽放的轨迹、拖尾、闪烁与淡化效果；支持鼠标拖拽旋转视角、滚轮缩放、夜空/黄昏背景切换与可选 Web Audio 合成音效。

### 参数说明

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `firework-id` | `string` | `'firework_all'` | 烟花预设 ID（`firework_all` / `firework_ren` / `firework_shen` / `firework_xian` / `firework_yao` / `firework_zhan`） |
| `mode` | `'single' \| 'showcase'` | `'single'` | `single` 为单烟花预览，`showcase` 为支持六族切换与一键齐放的试放台 |
| `label` | `string` | 自动生成 | 自定义标题 |
| `:height` | `number` | `360` / `420` | 画布高度（CSS 像素） |
| `:show-specs` | `boolean` | `true` | 是否在底部展示每层绽放的颜色、形状与特效分解条 |

### Markdown 写法

```html
<McFireworkViewer firework-id="firework_shen" />
```

**交互 Demo（神族灵气，点击画布可发射、拖拽可旋转视角）：**

<McFireworkViewer firework-id="firework_shen" />

---

## 11. 装备搭配与效果计算器 `<McEquipmentCalc />`

集成全站 338 件防具、25 件武器、防具/武器附灵、七星词缀、时装附灵、五种族庇佑、圣兽试炼、支线任务奖励与试炼祝福的实时面板属性计算器，并内置 `<McArmorViewer />` 3D 实时混搭穿戴预览与盘灵 HUD 血甲攻条。

### Markdown 写法

```html
<McEquipmentCalc />
```

> 完整交互页请见 [武器&装备图鉴](/equipments/)，此处提供内联 Demo：

<McEquipmentCalc />

---

## 12. 物品 Lore 渲染 `minecraft-lore`

使用三个波浪线 `~~~minecraft-lore` 代码块，即可直接粘贴游戏内原始 `§` 颜色与样式码（支持 `§0`~`§f`、`§l` 粗体、`§o` 斜体、`§n` 下划线、`§m` 删除线、`§r` 重置），编译期自动渲染为亮/暗主题适配的游戏描述框。

### Markdown 写法

````markdown
~~~minecraft-lore
§c稀有度:★★★★★★
§6限制职业:[战]  §6限制等级:§e50
§7§o传说中齐天大圣孙悟空使用的兵器
§8==========§2§l§n武器属性§8===========
§f近战伤害 +22.8  §f攻击速度 2.0
§c[斗战] §b最终生命 +30% 横扫攻击
~~~
````

**渲染效果 Demo：**

~~~minecraft-lore
§c稀有度:★★★★★★
§6限制职业:[战]  §6限制等级:§e50
§7§o传说中齐天大圣孙悟空使用的兵器
§8==========§2§l§n武器属性§8===========
§f近战伤害 +22.8  §f攻击速度 2.0
§c[斗战] §b最终生命 +30% 横扫攻击
~~~

---

## 13. 音频播放器 `<AudioPlayer />`

全站通过主题的 `plugins.media.videojsAudio` 启用 `@vuepress/plugin-media` 提供的 `AudioPlayer`（Video.js 驱动），用于播放盘灵古域资源包内的 `.ogg` 原音文件。

> **迁移说明**：旧版 `<VidStack />` 已随 `vuepress-theme-hope` rc.112 移除，不再渲染。组件没有标题属性，曲名、时长等信息写在上方的标题或列表中。

### Markdown 写法

```html
<AudioPlayer src="/assets/panling/minecraft/sounds/custom/bgm/penglai.ogg" />
```

可选属性：`loop`（循环）、`muted`（静音）、`autoplay`（自动播放，浏览器通常会拦截）、`width`、`height`。

**交互 Demo：**

<AudioPlayer src="/assets/panling/minecraft/sounds/custom/bgm/penglai.ogg" />

---

## 创作者编写规范速览

1. **资源路径统一**：所有图片、模型、音频文件均位于 `docs/src/.vuepress/public/assets/panling/` 下，在 Markdown 与组件属性中一律写以 `/assets/panling/` 开头的绝对路径。
2. **数据准确性**：物品中文名称与描述请严格对照资源包 `zh_cn.json` 与数据包 NBT，不要凭记忆修改官方译名或数值。
3. **明暗主题自检**：新增内容后建议在本地 `pnpm docs:dev` 下同时检查亮色与暗色主题的对比度，并在提交 PR 前执行 `pnpm docs:build` 确认构建无报错。
4. **查阅现有 ID**：需要查询可用的 `group-id`、`recipe-id`、`npc-id` 或 `source-id` 时，可直接检索 `docs/src/.vuepress/data/` 下对应的 `.ts` 数据文件。
