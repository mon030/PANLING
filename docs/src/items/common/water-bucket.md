---
title: 水桶
index: true
icon: tabler:bucket-droplet
editLink: false
category:
  - 道具图鉴
  - 收集材料图鉴
itemIds:
  - wet_sponge
---

![湿海绵（水桶）](/assets/panling/items/derived/wet_sponge.png)

盘灵资源包把**湿海绵**做成了一个装满水的木桶。右手拿着时是个小桶，换到左手后，桶会大到把整个人都装进去。

## 副手效果

默认用右手的玩家，手持湿海绵按 **F** 换到副手，再按 **F5** 切到第三人称就能看到。若主手设为左手，直接拿在主手即可。

<McModelViewer
  model="/assets/panling/minecraft/models/block/wet_sponge.json"
  poster="/assets/panling/items/derived/wet_sponge.png"
  label="湿海绵 · 左手持有时的外观"
  wet-sponge-offhand
  :tilt-z="0"
  :initial-yaw="0.65"
  :initial-pitch="0.78"
  :size="340"
/>

<div class="pl-advanced">

资源包模型 `minecraft/models/block/wet_sponge.json` 将第三人称右手缩放设为 `0.42`，而将 `thirdperson_lefthand` 的缩放放大为 `[2, 2, 2.0005]` 并平移 `[-6, -2, 4]`。该效果仅依赖原版 `minecraft:wet_sponge` 方块模型，无需自定义 NBT。

</div>
