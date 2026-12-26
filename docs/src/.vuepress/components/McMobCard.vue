<script lang="ts">
export interface MobCommandEntry {
  chat: string | null;
  block: string;
  source: string;
  chatNote?: string;
}

let mobCmdCachePromise: Promise<Record<string, MobCommandEntry>> | null = null;

function loadMobCommandsOnce(): Promise<Record<string, MobCommandEntry>> {
  if (!mobCmdCachePromise) {
    mobCmdCachePromise = import("../data/mobCommands.json")
      .then((m) => m.default as Record<string, MobCommandEntry>)
      .catch((err) => {
        mobCmdCachePromise = null;
        throw err;
      });
  }
  return mobCmdCachePromise;
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, useSlots, watch } from "vue";
import { LOOT_TABLES, type LootItemDef } from "../data/lootTables.js";
import {
  MOBS_BY_ID,
  type MobArmorSlot,
  type MobBossSkill,
  type MobDef,
  type MobEntityType,
  type MobLandmarkRef,
  type MobSpawnRule,
  type MobTrait,
  type MobWeaponVisual,
} from "../data/mobs.js";
import { useAdvancedTips } from "../preferences.js";
import { useMapLink } from "./useMapLink.js";
import McMobModel from "./McMobModel.vue";
import McTexture from "./McTexture.vue";
import { useItemName } from "./useItemName.js";

export interface InlineMobDrop {
  name: string;
  icon?: string;
  url?: string;
  prob?: string;
  count?: string;
  cond?: string;
}

const props = withDefaults(
  defineProps<{
    /** 预设怪物 ID（来自 .vuepress/data/mobs.ts，如 "east/bossspider"） */
    mobId?: string;
    /** 自定义内联模式或覆盖字段 */
    name?: string;
    entity?: MobEntityType;
    isBoss?: boolean;
    hp?: number;
    armor?: number;
    toughness?: number;
    damage?: string | number;
    damageBreakdown?: string;
    size?: number | null;
    armorVisual?: Partial<Record<"head" | "chest" | "legs" | "feet", MobArmorSlot>> | null;
    weapon?: MobWeaponVisual | null;
    lootId?: string;
    drops?: InlineMobDrop[];
    traits?: MobTrait[];
    bossSkills?: MobBossSkill[];
    notes?: string[];
    note?: string;
    spawners?: [number, number, number][];
    spawnType?: "spawner" | "summon";
    spawnRule?: MobSpawnRule | null;
    landmarks?: MobLandmarkRef[];
  }>(),
  {
    mobId: "",
    name: "",
    entity: undefined,
    isBoss: undefined,
    hp: undefined,
    armor: undefined,
    toughness: undefined,
    damage: undefined,
    damageBreakdown: "",
    size: undefined,
    armorVisual: undefined,
    weapon: undefined,
    lootId: "",
    drops: undefined,
    traits: undefined,
    bossSkills: undefined,
    notes: undefined,
    note: "",
    spawners: undefined,
    spawnType: undefined,
    spawnRule: undefined,
    landmarks: undefined,
  },
);

const ENTITY_ZH: Record<MobEntityType, string> = {
  zombie: "僵尸",
  husk: "尸壳",
  drowned: "溺尸",
  skeleton: "骷髅",
  wither_skeleton: "凋灵骷髅",
  spider: "蜘蛛",
  cave_spider: "洞穴蜘蛛",
  blaze: "烈焰人",
  magma_cube: "岩浆怪",
  slime: "史莱姆",
  ghast: "恶魂",
  creeper: "苦力怕",
  endermite: "末影螨",
  silverfish: "蠹虫",
  guardian: "守卫者",
  elder_guardian: "远古守卫者",
  wither: "凋灵",
  rabbit: "杀手兔",
};

const slots = useSlots();
const advancedTips = useAdvancedTips();
const itemName = useItemName();

const preset = computed<MobDef | null>(() => (props.mobId ? MOBS_BY_ID[props.mobId] ?? null : null));

const displayName = computed(() => props.name || preset.value?.name || "未知怪物");
const entityType = computed<MobEntityType>(() => props.entity || preset.value?.entity || "zombie");
const entityLabel = computed(() => ENTITY_ZH[entityType.value] || entityType.value);
const isBossFlag = computed(() => props.isBoss ?? preset.value?.isBoss ?? false);

const hpVal = computed(() => props.hp ?? preset.value?.hp ?? 20);
const armorVal = computed(() => props.armor ?? preset.value?.armor ?? 0);
const toughnessVal = computed(() => props.toughness ?? preset.value?.toughness ?? 0);
const damageDisplay = computed(() => {
  if (props.damage !== undefined && props.damage !== "") return String(props.damage);
  return preset.value?.damageText || "—";
});
const damageBreakdownText = computed(
  () => props.damageBreakdown || preset.value?.damageBreakdown || "",
);

const traitList = computed<MobTrait[]>(() => props.traits ?? preset.value?.traits ?? []);
const bossSkillList = computed<MobBossSkill[]>(
  () => props.bossSkills ?? preset.value?.bossSkills ?? [],
);
const resolvedSpawnRule = computed<MobSpawnRule | null>(
  () => props.spawnRule ?? preset.value?.spawnRule ?? null,
);
const mapLink = useMapLink();
const landmarkList = computed(() =>
  (props.landmarks ?? preset.value?.landmarks ?? []).map(lm => ({ ...lm, link: mapLink(lm.url) })),
);

const spawnRuleSummary = computed(() => {
  const r = resolvedSpawnRule.value;
  if (!r) return "";
  const parts = [
    `触发 ${r.triggerRange} 格`,
    `间隔 ${r.minDelaySec}~${r.maxDelaySec} 秒`,
    `单次 ${r.spawnCount} 只`,
  ];
  if (r.limitNote) parts.push(r.limitNote);
  return parts.join(" · ");
});

const modelArmor = computed(() => props.armorVisual ?? preset.value?.armorVisual ?? null);
const modelWeapon = computed(() => props.weapon ?? preset.value?.weapon ?? null);
const modelSize = computed(() => props.size ?? preset.value?.size ?? null);

// 掉落物解析
interface ResolvedDrop {
  key: string;
  name: string;
  icon: string;
  url?: string;
  probText: string;
  tier: "guaranteed" | "high" | "mid" | "rare";
  countText: string;
  conds: string[];
}

function formatProb(p: number): string {
  if (p <= 0) return "0%";
  const pct = p * 100;
  if (pct >= 99.95) return "100%";
  if (pct >= 10) return `${pct.toFixed(1).replace(/\.0$/, "")}%`;
  if (pct >= 1) return `${pct.toFixed(2).replace(/\.?0+$/, "")}%`;
  return `${pct.toFixed(2)}%`;
}

function probTier(p: number): "guaranteed" | "high" | "mid" | "rare" {
  if (p >= 0.999) return "guaranteed";
  if (p >= 0.3) return "high";
  if (p >= 0.05) return "mid";
  return "rare";
}

const resolvedLootId = computed(() => props.lootId || preset.value?.lootId || "");

const lootSource = computed(() => {
  if (!resolvedLootId.value) return null;
  return LOOT_TABLES.sources.find((s) => s.id === resolvedLootId.value) ?? null;
});

const dropList = computed<ResolvedDrop[]>(() => {
  const inlineSource = props.drops?.length ? props.drops : preset.value?.inlineDrops;
  if (inlineSource && inlineSource.length) {
    return inlineSource.map((d, i) => ({
      key: `inline-${i}`,
      name: d.name,
      icon: d.icon || "",
      url: d.url,
      probText: d.prob || "",
      tier: d.prob === "100%" ? "guaranteed" : "mid",
      countText: d.count || "",
      conds: d.cond ? [d.cond] : [],
    }));
  }
  const src = lootSource.value;
  if (!src) return [];
  return src.drops.map((entry, idx) => {
    const [itemIdx, prob, minC, maxC, conds] = entry;
    const item: LootItemDef | undefined = LOOT_TABLES.items[itemIdx];
    const countText = minC === maxC ? (minC > 1 ? `×${minC}` : "") : `×${minC}~${maxC}`;
    return {
      key: `${src.id}-${idx}`,
      name: item?.n || `#${itemIdx}`,
      icon: item?.i || "",
      url: item?.u,
      probText: formatProb(prob),
      tier: probTier(prob),
      countText,
      conds: conds || [],
    };
  });
});

const DROP_PREVIEW_LIMIT = 6;
const DROP_COLLAPSE_THRESHOLD = 8;
const dropsExpanded = ref(false);
const hasMoreDrops = computed(() => dropList.value.length > DROP_COLLAPSE_THRESHOLD);
const visibleDrops = computed(() =>
  dropsExpanded.value || !hasMoreDrops.value
    ? dropList.value
    : dropList.value.slice(0, DROP_PREVIEW_LIMIT),
);

// 备注信息（过滤已由上方战斗特性标签覆盖的重复短句，保留装备/来源/机制与手写补充）
const REDUNDANT_NOTE_PATTERNS = [
  /^非亡灵生物$/,
  /^亡灵生物（/,
  /^近战攻击附带(中毒|凋零|饥饿)效果/,
  /^高移速（/,
  /^击退抗性 \d+%$/,
  /^护甲韧性 /,
  /^常驻效果：/,
];

const noteItems = computed<string[]>(() => {
  const list: string[] = [];
  if (props.notes) {
    list.push(...props.notes);
  } else if (preset.value?.notes?.length) {
    for (const n of preset.value.notes) {
      if (traitList.value.length && REDUNDANT_NOTE_PATTERNS.some((re) => re.test(n))) {
        continue;
      }
      list.push(n);
    }
  }
  if (props.note) {
    list.push(props.note);
  }
  return list;
});

const hasNoteSlot = computed(() => Boolean(slots.note || slots.default));

// 刷新地点（刷怪笼坐标）
const spawnList = computed<[number, number, number][]>(
  () => props.spawners ?? preset.value?.spawners ?? [],
);
const resolvedSpawnType = computed(() => props.spawnType ?? preset.value?.spawnType ?? "spawner");

const SPAWN_PREVIEW_LIMIT = 12;
const SPAWN_COLLAPSE_THRESHOLD = 14;
const spawnsExpanded = ref(false);
const hasMoreSpawns = computed(() => spawnList.value.length > SPAWN_COLLAPSE_THRESHOLD);
const visibleSpawns = computed(() =>
  spawnsExpanded.value || !hasMoreSpawns.value
    ? spawnList.value
    : spawnList.value.slice(0, SPAWN_PREVIEW_LIMIT),
);

const copiedCoordKey = ref<string | null>(null);
let copyTimer: ReturnType<typeof setTimeout> | null = null;

function fallbackCopyText(text: string): boolean {
  if (typeof document === "undefined") return false;
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

async function copyCoord(c: [number, number, number]): Promise<void> {
  const key = `${c[0]},${c[1]},${c[2]}`;
  const text = advancedTips.value ? `/tp @s ${c[0]} ${c[1]} ${c[2]}` : `${c[0]} ${c[1]} ${c[2]}`;
  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    copied = fallbackCopyText(text);
  }
  if (copied) {
    copiedCoordKey.value = key;
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copiedCoordKey.value = null;
    }, 1500);
  }
}

// 高级提示：按需懒加载怪物召唤指令面板 & 战利品发放指令复制
const cmdPanelOpen = ref(false);
const cmdLoading = ref(false);
const cmdLoadError = ref(false);
const cmdRecords = shallowRef<Record<string, MobCommandEntry> | null>(null);
const cmdMode = ref<"chat" | "block">("chat");
const cmdFeedback = ref("");
const cmdInputRef = ref<HTMLInputElement | null>(null);
const lootCopied = ref(false);
let cmdFeedbackTimer: ReturnType<typeof setTimeout> | null = null;
let lootCopyTimer: ReturnType<typeof setTimeout> | null = null;

const currentCmdEntry = computed<MobCommandEntry>(() => {
  if (props.mobId && cmdRecords.value?.[props.mobId]) {
    return cmdRecords.value[props.mobId];
  }
  const fallback = `summon minecraft:${entityType.value} ~ ~1 ~`;
  return {
    chat: `/${fallback}`,
    block: fallback,
    source: props.mobId ? `pld:${props.mobId}` : "自定义内联",
  };
});

const hasChatCmd = computed(() => Boolean(currentCmdEntry.value.chat));

const activeSummonCommand = computed(() => {
  if (cmdMode.value === "chat" && currentCmdEntry.value.chat) {
    return currentCmdEntry.value.chat;
  }
  return currentCmdEntry.value.block;
});

function setCmdFeedback(msg: string): void {
  cmdFeedback.value = msg;
  if (cmdFeedbackTimer) clearTimeout(cmdFeedbackTimer);
  cmdFeedbackTimer = setTimeout(() => {
    cmdFeedback.value = "";
  }, 2000);
}

async function copyActiveCommand(): Promise<void> {
  const text = activeSummonCommand.value;
  if (!text) return;
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    ok = fallbackCopyText(text);
  }
  if (ok) {
    setCmdFeedback(cmdMode.value === "chat" && hasChatCmd.value ? "已复制聊天栏指令" : "已复制命令方块指令");
  } else {
    cmdInputRef.value?.focus();
    cmdInputRef.value?.select();
    setCmdFeedback("已选中指令，请按 Ctrl+C 复制");
  }
}

async function toggleCmdPanel(): Promise<void> {
  if (cmdPanelOpen.value) {
    cmdPanelOpen.value = false;
    return;
  }
  cmdPanelOpen.value = true;
  if (!cmdRecords.value && props.mobId) {
    cmdLoading.value = true;
    cmdLoadError.value = false;
    try {
      cmdRecords.value = await loadMobCommandsOnce();
    } catch {
      cmdLoadError.value = true;
    } finally {
      cmdLoading.value = false;
    }
  }
  cmdMode.value = currentCmdEntry.value.chat ? "chat" : "block";
  if (!cmdLoadError.value) {
    await copyActiveCommand();
  }
}

function selectCmdMode(mode: "chat" | "block"): void {
  if (mode === "chat" && !hasChatCmd.value) return;
  cmdMode.value = mode;
  void copyActiveCommand();
}

async function copyLootCommand(): Promise<void> {
  if (!resolvedLootId.value) return;
  const text = `/loot give @s loot ${resolvedLootId.value}`;
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    ok = fallbackCopyText(text);
  }
  if (ok) {
    lootCopied.value = true;
    if (lootCopyTimer) clearTimeout(lootCopyTimer);
    lootCopyTimer = setTimeout(() => {
      lootCopied.value = false;
    }, 1600);
  }
}

watch(advancedTips, (val) => {
  if (!val) cmdPanelOpen.value = false;
});

onBeforeUnmount(() => {
  if (copyTimer) {
    clearTimeout(copyTimer);
    copyTimer = null;
  }
  if (cmdFeedbackTimer) {
    clearTimeout(cmdFeedbackTimer);
    cmdFeedbackTimer = null;
  }
  if (lootCopyTimer) {
    clearTimeout(lootCopyTimer);
    lootCopyTimer = null;
  }
});
</script>

<template>
  <section class="pl-mob-card" :class="{ 'is-boss': isBossFlag }">
    <!-- 左上角：怪物名称 -->
    <header class="pl-mob-card__header">
      <div class="pl-mob-card__title-wrap">
        <span v-if="isBossFlag" class="pl-mob-card__badge pl-mob-card__badge--boss">BOSS</span>
        <div class="pl-mob-card__name">{{ displayName }}</div>
        <span class="pl-mob-card__entity">{{ entityLabel }}</span>
        <button
          v-if="advancedTips"
          type="button"
          class="pl-mob-card__tech-id pl-mob-card__tech-btn"
          :class="{ 'is-active': cmdPanelOpen }"
          :aria-expanded="cmdPanelOpen"
          title="点击展开并复制生成此怪物的指令"
          @click="toggleCmdPanel"
        >
          minecraft:{{ entityType }}<template v-if="mobId"> · {{ mobId }}</template>
        </button>
      </div>
      <button
        v-if="advancedTips && resolvedLootId"
        type="button"
        class="pl-mob-card__tech-id pl-mob-card__tech-btn"
        :class="{ 'is-copied': lootCopied }"
        :title="`点击复制 /loot give @s loot ${resolvedLootId}`"
        @click="copyLootCommand"
      >
        {{ lootCopied ? "已复制 /loot 指令" : resolvedLootId }}
      </button>
    </header>

    <!-- 高级提示：按需展开的怪物生成指令栏 -->
    <div v-if="advancedTips && cmdPanelOpen" class="pl-mob-card__cmd-panel">
      <div v-if="cmdLoading" class="pl-mob-card__cmd-meta">正在加载召唤指令…</div>
      <div v-else-if="cmdLoadError" class="pl-mob-card__cmd-meta">指令数据加载失败，请刷新重试。</div>
      <template v-else>
        <div class="pl-mob-card__cmd-bar">
          <div class="pl-mob-card__cmd-modes" role="tablist" aria-label="指令执行方式">
            <button
              type="button"
              class="pl-mob-card__cmd-mode"
              :class="{ 'is-active': cmdMode === 'chat' && hasChatCmd }"
              :disabled="!hasChatCmd"
              :title="hasChatCmd ? '适用于聊天栏直接输入（≤256 字符）' : '完整 NBT 超过聊天栏 256 字符上限，请使用命令方块'"
              @click="selectCmdMode('chat')"
            >
              {{ hasChatCmd ? "聊天栏（≤256 字符）" : "聊天栏（超长）" }}
            </button>
            <button
              type="button"
              class="pl-mob-card__cmd-mode"
              :class="{ 'is-active': cmdMode === 'block' || !hasChatCmd }"
              title="完整实体 NBT 召唤指令，适用于命令方块（无视 20 格数量上限）"
              @click="selectCmdMode('block')"
            >
              命令方块（完整 NBT）
            </button>
          </div>
          <div class="pl-mob-card__cmd-actions">
            <span v-if="cmdFeedback" class="pl-mob-card__cmd-feedback">{{ cmdFeedback }}</span>
            <button type="button" class="pl-mob-card__cmd-copy" @click="copyActiveCommand">
              复制指令
            </button>
          </div>
        </div>
        <input
          ref="cmdInputRef"
          type="text"
          readonly
          class="pl-mob-card__cmd-input"
          :value="activeSummonCommand"
          aria-label="生成此怪物的 Minecraft 指令"
          @focus="($event.target as HTMLInputElement)?.select()"
        />
        <div class="pl-mob-card__cmd-meta">
          <span>来源：<code>{{ currentCmdEntry.source }}</code></span>
          <span v-if="cmdMode === 'chat' && hasChatCmd && currentCmdEntry.chatNote">
            · {{ currentCmdEntry.chatNote }}
          </span>
          <span v-else>· 生成于命令方块上方 1 格（<code>~ ~1 ~</code>），无视数量上限</span>
        </div>
      </template>
    </div>

    <!-- 中部主体：左 3D 模型 + 右 信息/掉落/备注 -->
    <div class="pl-mob-card__body">
      <!-- 左侧：3D 模型 -->
      <div class="pl-mob-card__model-col">
        <McMobModel
          :entity="entityType"
          :armor-visual="modelArmor"
          :weapon="modelWeapon"
          :size="modelSize"
          :width="210"
          :height="230"
          :label="`${displayName} 3D 模型`"
        />
      </div>

      <!-- 右侧：依次为 基本信息、掉落物、备注/补充信息 -->
      <div class="pl-mob-card__info-col">
        <!-- 1. 基本信息（血量、护甲、伤害） -->
        <div class="pl-mob-card__section">
          <div class="pl-mob-card__section-title">基本信息</div>
          <div class="pl-mob-card__stats">
            <div class="pl-mob-stat pl-mob-stat--hp">
              <span class="pl-mob-stat__label">
                <img src="/assets/panling/items/derived/hud_heart_full.png" alt="血量" class="pl-mob-stat__icon" />
                血量
              </span>
              <span class="pl-mob-stat__value">{{ hpVal }}</span>
            </div>
            <div class="pl-mob-stat pl-mob-stat--armor">
              <span class="pl-mob-stat__label">
                <img src="/assets/panling/items/derived/hud_armor_full.png" alt="护甲" class="pl-mob-stat__icon" />
                护甲
              </span>
              <span class="pl-mob-stat__value">
                {{ armorVal }}<small v-if="toughnessVal > 0">（韧性 {{ toughnessVal }}）</small>
              </span>
            </div>
            <div class="pl-mob-stat pl-mob-stat--dmg">
              <span class="pl-mob-stat__label">
                <img src="/assets/panling/minecraft/textures/mob_effect/strength.png" alt="伤害" class="pl-mob-stat__icon" />
                伤害
              </span>
              <span class="pl-mob-stat__value">
                {{ damageDisplay }}
                <small v-if="damageBreakdownText" class="pl-mob-stat__sub">{{ damageBreakdownText }}</small>
              </span>
            </div>
          </div>
          <!-- 战斗特性快捷标签 -->
          <div v-if="traitList.length" class="pl-mob-card__traits">
            <span
              v-for="(t, ti) in traitList"
              :key="ti"
              class="pl-mob-trait"
              :class="`is-${t.tone}`"
            >
              {{ t.label }}
            </span>
          </div>
        </div>

        <!-- Boss 专属技能 / 机制 -->
        <div v-if="bossSkillList.length" class="pl-mob-card__section">
          <div class="pl-mob-card__section-title">Boss 专属技能 / 机制</div>
          <div class="pl-mob-card__skills">
            <div v-for="(sk, si) in bossSkillList" :key="si" class="pl-mob-skill">
              <span class="pl-mob-skill__name">{{ sk.name }}</span>
              <span class="pl-mob-skill__desc">{{ sk.desc }}</span>
            </div>
          </div>
        </div>

        <!-- 2. 掉落物 -->
        <div class="pl-mob-card__section">
          <div class="pl-mob-card__section-head">
            <span class="pl-mob-card__section-title">
              掉落物
              <span v-if="dropList.length" class="pl-mob-card__count">（{{ dropList.length }} 条）</span>
            </span>
          </div>

          <div v-if="dropList.length" class="pl-mob-card__drops">
            <div v-for="d in visibleDrops" :key="d.key" class="pl-mob-drop">
              <McTexture v-if="d.icon" :src="d.icon" :alt="itemName(d.name)" class="pl-mob-drop__icon" />
              <RouterLink v-if="d.url" :to="d.url" class="pl-mob-drop__name">
                {{ itemName(d.name) }}
              </RouterLink>
              <span v-else class="pl-mob-drop__name">{{ itemName(d.name) }}</span>
              <span v-if="d.countText" class="pl-mob-drop__count">{{ d.countText }}</span>
              <span
                v-if="d.probText"
                class="pl-mob-drop__prob"
                :class="`is-${d.tier}`"
              >
                {{ d.probText }}
              </span>
              <span v-for="(c, ci) in d.conds" :key="ci" class="pl-mob-drop__cond">{{ c }}</span>
            </div>
            <button
              v-if="hasMoreDrops"
              type="button"
              class="pl-mob-card__toggle-btn"
              @click="dropsExpanded = !dropsExpanded"
            >
              {{ dropsExpanded ? "收起掉落物" : `展开全部 ${dropList.length} 条掉落记录` }}
            </button>
          </div>
          <p v-else class="pl-mob-card__empty">无独立击杀掉落</p>
        </div>

        <!-- 3. 备注 / 补充信息 -->
        <div class="pl-mob-card__section">
          <div class="pl-mob-card__section-title">备注 / 补充信息</div>
          <div v-if="hasNoteSlot" class="pl-mob-card__custom-note">
            <slot name="note"><slot /></slot>
          </div>
          <ul v-if="noteItems.length" class="pl-mob-card__notes">
            <li v-for="(n, idx) in noteItems" :key="idx">{{ n }}</li>
          </ul>
          <p v-else-if="!hasNoteSlot" class="pl-mob-card__empty">暂无补充说明</p>
        </div>
      </div>
    </div>

    <!-- 最下面：刷新地点（刷怪笼坐标） -->
    <footer class="pl-mob-card__footer">
      <div class="pl-mob-card__section-head">
        <span class="pl-mob-card__section-title">
          {{ resolvedSpawnType === "spawner" ? "刷新地点" : "刷新地点（副本机制召唤坐标）" }}
          <span v-if="spawnList.length" class="pl-mob-card__count">（共 {{ spawnList.length }} 处）</span>
        </span>
        <span v-if="spawnRuleSummary" class="pl-mob-card__rule">
          {{ spawnRuleSummary }}
        </span>
        <span v-else-if="spawnList.length" class="pl-mob-card__copy-hint">
          点击坐标复制{{ advancedTips ? " /tp 指令" : "" }}
        </span>
      </div>

      <!-- 最近地标提示 -->
      <div v-if="landmarkList.length" class="pl-mob-card__landmarks">
        <span class="pl-mob-card__landmarks-label">主要分布：</span>
        <component
          v-for="lm in landmarkList"
          :key="lm.url + lm.name"
          :is="lm.link.href ? 'a' : 'RouterLink'"
          v-bind="lm.link"
          class="pl-mob-landmark"
          :title="`查看地图地标「${lm.name}」（最近约 ${lm.dist} 格）`"
        >
          {{ lm.name }}附近
          <span class="pl-mob-landmark__meta">{{ lm.count }} 处</span>
        </component>
      </div>

      <div v-if="spawnList.length" class="pl-mob-card__spawns">
        <button
          v-for="c in visibleSpawns"
          :key="`${c[0]},${c[1]},${c[2]}`"
          type="button"
          class="pl-mob-coord"
          :class="{ 'is-copied': copiedCoordKey === `${c[0]},${c[1]},${c[2]}` }"
          :title="advancedTips ? `点击复制 /tp @s ${c[0]} ${c[1]} ${c[2]}` : `点击复制坐标 ${c[0]} ${c[1]} ${c[2]}`"
          @click="copyCoord(c)"
        >
          <span v-if="copiedCoordKey === `${c[0]},${c[1]},${c[2]}`">已复制</span>
          <span v-else>({{ c[0] }}, {{ c[1] }}, {{ c[2] }})</span>
        </button>
        <button
          v-if="hasMoreSpawns"
          type="button"
          class="pl-mob-card__toggle-btn"
          @click="spawnsExpanded = !spawnsExpanded"
        >
          {{ spawnsExpanded ? "收起坐标" : `展开全部 ${spawnList.length} 处坐标` }}
        </button>
      </div>
      <p v-else class="pl-mob-card__empty">
        {{ resolvedSpawnType === "spawner" ? "暂未录入刷怪笼坐标" : "由副本阶段机制动态召唤（无固定刷怪笼）" }}
      </p>
    </footer>
  </section>
</template>

<style scoped lang="scss">
.pl-mob-card {
  margin: 1.1rem 0 1.4rem;
  border-radius: 12px;
  border: 1px solid var(--vp-c-border, rgba(148, 163, 184, 0.3));
  background: var(--vp-c-bg-elv, #ffffff);
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
  overflow: hidden;

  &.is-boss {
    border-color: rgba(217, 119, 6, 0.45);
    box-shadow: 0 3px 14px rgba(217, 119, 6, 0.1);
  }
}

.pl-mob-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 16px;
  border-bottom: 1px solid var(--vp-c-border, rgba(148, 163, 184, 0.22));
  background: rgba(148, 163, 184, 0.06);

  .is-boss & {
    background: linear-gradient(90deg, rgba(245, 158, 11, 0.13), rgba(245, 158, 11, 0.02));
  }
}

.pl-mob-card__title-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.pl-mob-card__name {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 1.12rem;
  font-weight: 700;
  line-height: 1.3;
  color: var(--vp-c-text, #1e293b);
}

.pl-mob-card__badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;

  &--boss {
    background: #d97706;
    color: #fff;
  }
}

.pl-mob-card__entity {
  padding: 1px 8px;
  border-radius: 6px;
  font-size: 12px;
  background: rgba(100, 116, 139, 0.12);
  color: var(--vp-c-text-mute, #475569);
}

.pl-mob-card__tech-id {
  font-family: var(--vp-font-mono, ui-monospace, monospace);
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 5px;
  border: 1px solid rgba(59, 130, 246, 0.25);
  background: rgba(59, 130, 246, 0.1);
  color: #2563eb;
}

.pl-mob-card__tech-btn {
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;

  &:hover,
  &.is-active {
    background: rgba(59, 130, 246, 0.18);
    border-color: rgba(37, 99, 235, 0.55);
  }

  &.is-copied {
    border-color: #16a34a;
    background: rgba(22, 163, 74, 0.14);
    color: #15803d;
  }
}

.pl-mob-card__cmd-panel {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--vp-c-border, rgba(148, 163, 184, 0.22));
  background: rgba(59, 130, 246, 0.04);
}

.pl-mob-card__cmd-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.pl-mob-card__cmd-modes {
  display: inline-flex;
  gap: 5px;
  flex-wrap: wrap;
}

.pl-mob-card__cmd-mode {
  padding: 2px 9px;
  font-size: 11.5px;
  border-radius: 5px;
  border: 1px solid var(--vp-c-border, rgba(148, 163, 184, 0.35));
  background: var(--vp-c-bg, #ffffff);
  color: var(--vp-c-text, #334155);
  cursor: pointer;

  &.is-active {
    border-color: var(--vp-c-accent, #2563eb);
    background: rgba(59, 130, 246, 0.12);
    color: var(--vp-c-accent, #1d4ed8);
    font-weight: 600;
  }

  &:disabled {
    opacity: 0.48;
    cursor: not-allowed;
  }
}

.pl-mob-card__cmd-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.pl-mob-card__cmd-feedback {
  font-size: 11.5px;
  font-weight: 600;
  color: #15803d;
}

.pl-mob-card__cmd-copy {
  padding: 2px 10px;
  font-size: 11.5px;
  font-weight: 600;
  border-radius: 5px;
  border: 1px solid rgba(37, 99, 235, 0.4);
  background: var(--vp-c-accent, #2563eb);
  color: #ffffff;
  cursor: pointer;

  &:hover {
    filter: brightness(1.06);
  }
}

.pl-mob-card__cmd-input {
  width: 100%;
  box-sizing: border-box;
  padding: 5px 8px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-border, rgba(148, 163, 184, 0.35));
  background: var(--vp-c-bg, #ffffff);
  color: var(--vp-c-text, #0f172a);
  font-family: var(--vp-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
}

.pl-mob-card__cmd-meta {
  font-size: 11.5px;
  color: var(--vp-c-text-mute, #64748b);
  line-height: 1.45;

  code {
    font-size: 11px;
    padding: 0 4px;
  }
}

.pl-mob-card__body {
  display: grid;
  grid-template-columns: 224px minmax(0, 1fr);
  gap: 16px;
  padding: 14px 16px;
  align-items: stretch;
}

.pl-mob-card__model-col {
  width: 100%;
  height: 100%;
  display: flex;
}

.pl-mob-card__info-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.pl-mob-card__section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pl-mob-card__section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.pl-mob-card__section-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--vp-c-text-mute, #475569);
  letter-spacing: 0.02em;
}

.pl-mob-card__count {
  font-weight: 500;
  opacity: 0.85;
}

.pl-mob-card__stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.pl-mob-stat {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-border, rgba(148, 163, 184, 0.22));
  background: rgba(148, 163, 184, 0.05);

  &--hp {
    border-left: 3px solid #ef4444;
  }

  &--armor {
    border-left: 3px solid #3b82f6;
  }

  &--dmg {
    border-left: 3px solid #f59e0b;
  }
}

.pl-mob-stat__label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  color: var(--vp-c-text-mute, #64748b);
}

.pl-mob-stat__icon {
  width: 14px !important;
  height: 14px !important;
  image-rendering: pixelated;
  flex-shrink: 0;
}

.pl-mob-stat__value {
  font-size: 16px;
  font-weight: 700;
  line-height: 1.25;
  color: var(--vp-c-text, #0f172a);
  word-break: break-word;

  small {
    font-size: 11px;
    font-weight: 500;
    color: var(--vp-c-text-mute, #64748b);
  }
}

.pl-mob-stat__sub {
  display: block;
  margin-top: 1px;
  line-height: 1.3;
}

.pl-mob-card__traits {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 2px;
}

.pl-mob-trait {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.4;

  &.is-danger {
    background: rgba(239, 68, 68, 0.13);
    color: #dc2626;
  }
  &.is-warn {
    background: rgba(245, 158, 11, 0.15);
    color: #b45309;
  }
  &.is-accent {
    background: rgba(139, 92, 246, 0.14);
    color: #6d28d9;
  }
  &.is-info {
    background: rgba(59, 130, 246, 0.12);
    color: #1d4ed8;
  }
}

.pl-mob-card__skills {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pl-mob-skill {
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid rgba(217, 119, 6, 0.35);
  background: rgba(245, 158, 11, 0.08);
  font-size: 12.5px;
  line-height: 1.5;
}

.pl-mob-skill__name {
  display: inline-block;
  margin-right: 6px;
  padding: 0 6px;
  border-radius: 4px;
  font-weight: 700;
  font-size: 12px;
  background: rgba(217, 119, 6, 0.18);
  color: #b45309;
}

.pl-mob-skill__desc {
  color: var(--vp-c-text, #334155);
}

.pl-mob-card__rule {
  font-size: 11.5px;
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(100, 116, 139, 0.1);
  color: var(--vp-c-text-mute, #475569);
}

.pl-mob-card__landmarks {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.pl-mob-card__landmarks-label {
  color: var(--vp-c-text-mute, #64748b);
  font-weight: 600;
}

.pl-mob-landmark {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 6px;
  border: 1px solid rgba(59, 130, 246, 0.28);
  background: rgba(59, 130, 246, 0.07);
  color: var(--vp-c-accent, #2563eb);
  text-decoration: none;
  font-weight: 500;

  &:hover {
    background: rgba(59, 130, 246, 0.14);
    text-decoration: underline;
  }
}

.pl-mob-landmark__meta {
  font-size: 11px;
  opacity: 0.8;
}

.pl-mob-card__drops {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}

.pl-mob-drop {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 7px;
  font-size: 12.5px;
  border: 1px solid var(--vp-c-border, rgba(148, 163, 184, 0.25));
  background: rgba(148, 163, 184, 0.05);
}

.pl-mob-drop__icon {
  width: 18px !important;
  height: 18px !important;
  image-rendering: pixelated;
  flex-shrink: 0;
}

.pl-mob-drop__name {
  font-weight: 500;
  color: var(--vp-c-text, #1e293b);
  text-decoration: none;

  &[href]:hover {
    color: var(--vp-c-accent, #2563eb);
    text-decoration: underline;
  }
}

.pl-mob-drop__count {
  font-size: 11.5px;
  color: var(--vp-c-text-mute, #64748b);
}

.pl-mob-drop__prob {
  font-size: 11px;
  font-weight: 600;
  padding: 0 5px;
  border-radius: 4px;

  &.is-guaranteed {
    background: rgba(22, 163, 74, 0.14);
    color: #15803d;
  }
  &.is-high {
    background: rgba(37, 99, 235, 0.12);
    color: #1d4ed8;
  }
  &.is-mid {
    background: rgba(217, 119, 6, 0.14);
    color: #b45309;
  }
  &.is-rare {
    background: rgba(147, 51, 234, 0.14);
    color: #7e22ce;
  }
}

.pl-mob-drop__cond {
  font-size: 11px;
  color: var(--vp-c-text-mute, #64748b);
  padding: 0 4px;
  border-radius: 4px;
  background: rgba(148, 163, 184, 0.14);
}

.pl-mob-card__notes {
  margin: 0;
  padding-left: 1.15rem;
  font-size: 13px;
  line-height: 1.55;
  color: var(--vp-c-text, #334155);

  li + li {
    margin-top: 2px;
  }
}

.pl-mob-card__custom-note {
  font-size: 13px;
  line-height: 1.55;
}

.pl-mob-card__empty {
  margin: 0;
  font-size: 12.5px;
  color: var(--vp-c-text-mute, #64748b);
}

.pl-mob-card__footer {
  padding: 11px 16px 13px;
  border-top: 1px solid var(--vp-c-border, rgba(148, 163, 184, 0.22));
  background: rgba(148, 163, 184, 0.04);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pl-mob-card__copy-hint {
  font-size: 11.5px;
  color: var(--vp-c-text-mute, #64748b);
}

.pl-mob-card__spawns {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}

.pl-mob-coord {
  padding: 3px 8px;
  border-radius: 6px;
  font-family: var(--vp-font-mono, ui-monospace, monospace);
  font-size: 12px;
  border: 1px solid var(--vp-c-border, rgba(148, 163, 184, 0.3));
  background: var(--vp-c-bg, #ffffff);
  color: var(--vp-c-text, #334155);
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;

  &:hover {
    border-color: var(--vp-c-accent, #3b82f6);
    color: var(--vp-c-accent, #2563eb);
  }

  &.is-copied {
    border-color: #16a34a;
    background: rgba(22, 163, 74, 0.12);
    color: #15803d;
  }
}

.pl-mob-card__toggle-btn {
  padding: 3px 9px;
  border-radius: 6px;
  font-size: 12px;
  border: 1px dashed var(--vp-c-border, rgba(148, 163, 184, 0.45));
  background: transparent;
  color: var(--vp-c-accent, #2563eb);
  cursor: pointer;

  &:hover {
    background: rgba(59, 130, 246, 0.08);
  }
}

@media (max-width: 720px) {
  .pl-mob-card__body {
    grid-template-columns: 1fr;
    align-items: start;
  }

  .pl-mob-card__model-col {
    height: auto;
  }

  .pl-mob-card__stats {
    grid-template-columns: 1fr;
  }
}

:root[data-theme="dark"] .pl-mob-card {
  background: var(--vp-c-bg-elv, #1b1f2a);
  border-color: rgba(148, 163, 184, 0.2);

  &.is-boss {
    border-color: rgba(245, 158, 11, 0.5);
  }
}

:root[data-theme="dark"] .pl-mob-card__tech-id {
  background: rgba(96, 165, 250, 0.16);
  border-color: rgba(96, 165, 250, 0.3);
  color: #93c5fd;

  &.is-copied {
    background: rgba(34, 197, 94, 0.2);
    border-color: rgba(34, 197, 94, 0.45);
    color: #86efac;
  }
}

:root[data-theme="dark"] .pl-mob-card__cmd-panel {
  background: rgba(30, 41, 59, 0.45);
}

:root[data-theme="dark"] .pl-mob-card__cmd-mode,
:root[data-theme="dark"] .pl-mob-card__cmd-input {
  background: rgba(15, 23, 42, 0.72);
  border-color: rgba(148, 163, 184, 0.26);
  color: #e2e8f0;
}

:root[data-theme="dark"] .pl-mob-card__cmd-mode.is-active {
  border-color: #60a5fa;
  background: rgba(59, 130, 246, 0.24);
  color: #bfdbfe;
}

:root[data-theme="dark"] .pl-mob-card__cmd-feedback {
  color: #86efac;
}

:root[data-theme="dark"] .pl-mob-trait {
  &.is-danger {
    background: rgba(239, 68, 68, 0.22);
    color: #fca5a5;
  }
  &.is-warn {
    background: rgba(245, 158, 11, 0.22);
    color: #fcd34d;
  }
  &.is-accent {
    background: rgba(167, 139, 250, 0.22);
    color: #ddd6fe;
  }
  &.is-info {
    background: rgba(59, 130, 246, 0.22);
    color: #93c5fd;
  }
}

:root[data-theme="dark"] .pl-mob-skill {
  border-color: rgba(245, 158, 11, 0.38);
  background: rgba(245, 158, 11, 0.11);
}

:root[data-theme="dark"] .pl-mob-skill__name {
  background: rgba(245, 158, 11, 0.25);
  color: #fde68a;
}

:root[data-theme="dark"] .pl-mob-landmark {
  border-color: rgba(96, 165, 250, 0.32);
  background: rgba(59, 130, 246, 0.14);
  color: #93c5fd;
}

:root[data-theme="dark"] .pl-mob-drop__prob {
  &.is-guaranteed {
    background: rgba(34, 197, 94, 0.2);
    color: #86efac;
  }
  &.is-high {
    background: rgba(59, 130, 246, 0.22);
    color: #93c5fd;
  }
  &.is-mid {
    background: rgba(245, 158, 11, 0.22);
    color: #fcd34d;
  }
  &.is-rare {
    background: rgba(168, 85, 247, 0.22);
    color: #d8b4fe;
  }
}

:root[data-theme="dark"] .pl-mob-coord {
  background: rgba(15, 23, 42, 0.6);
  border-color: rgba(148, 163, 184, 0.25);
  color: #e2e8f0;

  &.is-copied {
    background: rgba(34, 197, 94, 0.2);
    color: #86efac;
  }
}
</style>
