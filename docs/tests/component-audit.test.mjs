import assert from "node:assert/strict";
import * as store from "../src/.vuepress/components/advancementStore.ts";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { blueMapUrl } from "../src/.vuepress/blueMap.ts";
import { MAP_LOCATIONS } from "../src/.vuepress/data/mapLocations.ts";
import * as catalog from "../src/.vuepress/data/equipments.ts";
import {
  canCustomize, customizeEquipment, defaultSettings, equipmentOptions,
} from "../src/.vuepress/components/equipmentCommand.ts";

import {
  applyRaceProgressDelta,
  computeRaceStats,
  computeTabStatsMap,
  createEmptyCompletedByRace,
  getDescendantNodeIds,
  getNodesForRace,
  loadAdvancementStateFromStorage,
  removeCustomNodeState,
  resolveOwnerRaceForTab,
  saveSelectedRaceOnly,
  STORAGE_CUSTOM_KEY,
  STORAGE_PROGRESS_KEY,
  STORAGE_RACE_KEY,
  upsertCustomNodeState,
  validateAdvancementImport,
  writeStorageTransaction,
} from "../src/.vuepress/components/advancementStore.ts";
import { parseMcText, stripMcText } from "../src/.vuepress/components/advancementUtils.ts";
import {
  matchEquipmentPreset,
  remapLoadoutForJob,
} from "../src/.vuepress/components/equipmentPresetUtils.ts";
import {
  ARMOR_ITEMS,
  WEAPON_ENHANCES,
  WEAPON_ITEMS,
  getWeaponEnhanceMax,
  isWeaponEnhanceEligible,
} from "../src/.vuepress/data/equipments.ts";

import {
  createTextConverter,
  detectBrowserChineseVariant,
  resolveLanguagePreference,
} from "../src/.vuepress/plugins/chinese-variant-core.ts";
import { convertToTraditional } from "../src/.vuepress/plugins/chinese-variant-converter.ts";
import { LOOT_TABLES } from "../src/.vuepress/data/lootTables.ts";
import { MOBS_BY_ID, MOBS_DATA, MOB_URL_BY_LOOT_ID } from "../src/.vuepress/data/mobs.ts";
import { VILLAGER_TRADES } from "../src/.vuepress/data/villagerTrades.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataset = JSON.parse(
  await readFile(resolve(__dirname, "../src/.vuepress/data/advancements.json"), "utf8"),
);
const mobCommands = JSON.parse(
  await readFile(resolve(__dirname, "../src/.vuepress/data/mobCommands.json"), "utf8"),
);
const workerSource = await readFile(
  resolve(__dirname, "../src/.vuepress/pwa/worker.js"),
  "utf8",
);

const armorById = new Map(ARMOR_ITEMS.map((a) => [a.id, a]));
const weaponById = new Map(WEAPON_ITEMS.map((w) => [w.id, w]));

function createMemoryStorage(options = {}) {
  const map = new Map(Object.entries(options.initial ?? {}));
  let writeCount = 0;
  const totalSize = () => {
    let n = 0;
    for (const [k, v] of map.entries()) n += k.length + v.length;
    return n;
  };
  return {
    map,
    getItem(key) {
      if (options.disabled) {
        throw Object.assign(new Error("Storage disabled"), { name: "SecurityError" });
      }
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      if (options.disabled) {
        throw Object.assign(new Error("Storage disabled"), { name: "SecurityError" });
      }
      writeCount++;
      const str = String(value);
      const existingLen = map.has(key) ? key.length + map.get(key).length : 0;
      const projectedTotal = totalSize() - existingLen + key.length + str.length;
      if (
        (options.failOnWrite && writeCount === options.failOnWrite) ||
        (options.maxTotalChars && projectedTotal > options.maxTotalChars)
      ) {
        throw Object.assign(new Error("Quota exceeded"), {
          name: "QuotaExceededError",
          code: 22,
        });
      }
      map.set(key, str);
    },
    removeItem(key) {
      if (options.disabled) {
        throw Object.assign(new Error("Storage disabled"), { name: "SecurityError" });
      }
      map.delete(key);
    },
  };
}

test("R1: reject missing, null, partial and unknown archive data before replacement", () => {
  const valid = { version: 1, selectedRace: "ren", completedByRace: createEmptyCompletedByRace(dataset), customNodes: [] };
  assert.equal(validateAdvancementImport(valid, dataset).ok, true);
  for (const bad of [
    { version: 1, customNodes: [] },
    { version: 1, completedByRace: null, customNodes: null },
    { ...valid, completedByRace: null }, { ...valid, customNodes: null },
    { ...valid, completedByRace: { ren: [] } },
    { ...valid, completedByRace: { ...valid.completedByRace, ren: ["unknown"] } },
    { ...valid, selectedRace: undefined },
  ]) assert.equal(validateAdvancementImport(bad, dataset).ok, false);
});

test("R2: overlapping tabs queue the entire read/modify/write, not just the final write", async () => {
  const storage = createMemoryStorage();
  const order = [];
  const queues = new Map();
  const locks = { request(name, callback) {
    const result = (queues.get(name) ?? Promise.resolve()).then(callback);
    queues.set(name, result);
    return result;
  }};
  const a = "pld:mission/ren/root", b = "pld:experience/root";
  let second;
  const update = (id) => store.withArchiveLock(() => {
    const snapshot = loadAdvancementStateFromStorage(storage, dataset);
    order.push("read " + id);
    if (id === a) second = update(b);
    const result = applyRaceProgressDelta(storage, snapshot, "ren", { add: [id] });
    order.push("write " + id);
    return result;
  }, locks);
  assert.equal((await update(a)).ok, true);
  assert.equal((await second).ok, true);
  assert.deepEqual(order, ["read " + a, "write " + a, "read " + b, "write " + b]);
  assert.deepEqual(JSON.parse(storage.getItem(STORAGE_PROGRESS_KEY)).ren, [a, b]);
});

test("R3: normal edits never overwrite a damaged archive before explicit recovery", () => {
  for (const original of ['{"ren":["pld:mission/shen/main/root"]}', '{"ren":["missing"]}', '{bad']) {
    const storage = createMemoryStorage({ initial: { [STORAGE_PROGRESS_KEY]: original } });
    const res = applyRaceProgressDelta(storage, loadAdvancementStateFromStorage(storage, dataset), "ren", { add: ["pld:mission/ren/root"] });
    assert.equal(res.ok, false);
    const after = loadAdvancementStateFromStorage(storage, dataset);
    assert.equal(storage.getItem(STORAGE_PROGRESS_KEY), original);
    assert.equal(after.corruptReport.rawSnapshot.progress, original);
  }
});

test("R4: persistent write failure leaves a recoverable snapshot until explicit recovery", () => {
  const original = JSON.stringify({ ren: ["pld:mission/ren/root"] });
  for (const failFrom of [2, 3]) {
    const storage = createMemoryStorage({ initial: { [STORAGE_PROGRESS_KEY]: original, [STORAGE_CUSTOM_KEY]: "[]" } });
    const set = storage.setItem;
    let writes = 0;
    storage.setItem = (k, v) => {
      if (++writes >= failFrom) throw new Error("persistent storage failure");
      set(k, v);
    };
    const res = writeStorageTransaction(storage, {
      [STORAGE_PROGRESS_KEY]: "{}", [STORAGE_CUSTOM_KEY]: '[{"id":"n","tabId":"experience","title":"title"}]',
    });
    assert.equal(res.ok, false);
    assert.notEqual(storage.getItem(STORAGE_PROGRESS_KEY), null);
    const loaded = loadAdvancementStateFromStorage(storage, dataset);
    assert.deepEqual(loaded.completedByRace.ren, ["pld:mission/ren/root"]);
    if (failFrom === 3) {
      assert.doesNotMatch(res.message, /完整保留/);
      assert.equal(loaded.corruptReport.rawSnapshot.progress, original);
      storage.setItem = set;
      assert.equal(store.restorePendingWrite(storage).ok, true);
      assert.equal(storage.getItem(STORAGE_PROGRESS_KEY), original);
      assert.equal(loadAdvancementStateFromStorage(storage, dataset).corruptReport, null);
    }
  }
});

test("P1-01: multi-tab race switching and concurrent delta updates never overwrite or resurrect progress", () => {
  const sharedStorage = createMemoryStorage();

  // Tab A checks human root node
  const step1 = applyRaceProgressDelta(sharedStorage, loadAdvancementStateFromStorage(sharedStorage, dataset), "ren", {
    add: ["pld:mission/ren/root"],
  });
  assert.equal(step1.ok, true);

  // Tab B (holding stale empty in-memory progress) switches race to shen
  const raceSwitch = saveSelectedRaceOnly(sharedStorage, "shen");
  assert.equal(raceSwitch.ok, true);
  assert.equal(sharedStorage.getItem(STORAGE_RACE_KEY), "shen");

  // Human root progress must remain intact!
  const afterSwitch = JSON.parse(sharedStorage.getItem(STORAGE_PROGRESS_KEY));
  assert.deepEqual(afterSwitch.ren, ["pld:mission/ren/root"]);

  // Tab B (still with stale memory) checks another human node -> both nodes preserved
  const step2 = applyRaceProgressDelta(sharedStorage, loadAdvancementStateFromStorage(sharedStorage, dataset), "ren", {
    add: ["pld:experience/root"],
  });
  assert.equal(step2.ok, true);
  assert.deepEqual(
    new Set(JSON.parse(sharedStorage.getItem(STORAGE_PROGRESS_KEY)).ren),
    new Set(["pld:mission/ren/root", "pld:experience/root"]),
  );

  // Tab A unchecks pld:mission/ren/root; Tab B (with stale memory containing root) checks a 3rd node
  const uncheckRes = applyRaceProgressDelta(sharedStorage, loadAdvancementStateFromStorage(sharedStorage, dataset), "ren", {
    remove: ["pld:mission/ren/root"],
  });
  assert.equal(uncheckRes.ok, true);

  const step3 = applyRaceProgressDelta(sharedStorage, loadAdvancementStateFromStorage(sharedStorage, dataset), "ren", {
    add: ["pld:exploration/root"],
  });
  assert.equal(step3.ok, true);
  const finalRen = JSON.parse(sharedStorage.getItem(STORAGE_PROGRESS_KEY)).ren;
  assert.equal(finalRen.includes("pld:mission/ren/root"), false, "unchecked node must not resurrect");
  assert.deepEqual(new Set(finalRen), new Set(["pld:experience/root", "pld:exploration/root"]));
});

test("P1-02: shared validator rejects malformed imports and loadState salvages corrupt localStorage", () => {
  // Exact audit reproduction payload (numeric title)
  const auditRepro = {
    version: 1,
    selectedRace: "ren",
    completedByRace: { ren: [] },
    customNodes: [{ id: "sample", tabId: "mission_ren", title: 123 }],
  };
  const r1 = validateAdvancementImport(auditRepro, dataset);
  assert.equal(r1.ok, false);
  assert.match(r1.error, /标题/);

  // Defensive stripMcText / parseMcText never throw on numeric input
  assert.equal(stripMcText(123), "123");
  assert.equal(parseMcText(123)[0][0].text, "123");

  // Reject bad version, bad race, non-string completed ID, cross-race exclusive ID, duplicate ID, cross-tab parent, cycle
  assert.equal(validateAdvancementImport({ version: 2, completedByRace: {} }, dataset).ok, false);
  assert.equal(
    validateAdvancementImport({ version: 1, selectedRace: "alien", completedByRace: {} }, dataset).ok,
    false,
  );
  assert.equal(
    validateAdvancementImport({ version: 1, completedByRace: { ren: [999] } }, dataset).ok,
    false,
  );
  assert.equal(
    validateAdvancementImport(
      { version: 1, completedByRace: { ren: ["pld:mission/shen/main/root"] } },
      dataset,
    ).ok,
    false,
  );
  assert.equal(
    validateAdvancementImport(
      {
        version: 1,
        completedByRace: {},
        customNodes: [{ id: "pld:experience/root", tabId: "experience", title: "冲突" }],
      },
      dataset,
    ).ok,
    false,
  );
  assert.equal(
    validateAdvancementImport(
      {
        version: 1,
        completedByRace: {},
        customNodes: [
          { id: "custom:cross", tabId: "experience", parent: "pld:mission/ren/root", title: "跨页" },
        ],
      },
      dataset,
    ).ok,
    false,
  );
  assert.equal(
    validateAdvancementImport(
      {
        version: 1,
        completedByRace: {},
        customNodes: [
          { id: "custom:c1", tabId: "experience", parent: "custom:c2", title: "环1" },
          { id: "custom:c2", tabId: "experience", parent: "custom:c1", title: "环2" },
        ],
      },
      dataset,
    ).ok,
    false,
  );

  // Valid round-trip export -> import
  const validPayload = {
    version: 1,
    selectedRace: "xian",
    completedByRace: {
      ren: ["pld:mission/ren/root"],
      shen: [],
      xian: ["pld:mission/xian/root", "custom:ok"],
      yao: [],
      zhan: [],
    },
    customNodes: [
      {
        id: "custom:ok",
        tabId: "experience",
        parent: "pld:experience/root",
        title: "§e测试节点",
        description: "§f有效描述",
        frame: "challenge",
        hidden: false,
        glint: true,
        points: 25,
      },
    ],
  };
  const validRes = validateAdvancementImport(validPayload, dataset);
  assert.equal(validRes.ok, true);
  assert.equal(validRes.data.selectedRace, "xian");
  assert.equal(validRes.data.customNodes.length, 1);
  assert.deepEqual(validRes.data.completedByRace.xian, ["pld:mission/xian/root", "custom:ok"]);

  // Pre-existing corrupt localStorage: page still opens, salvages good node, preserves raw snapshot
  const rawBadCustom = JSON.stringify([
    { id: "sample_bad", tabId: "mission_ren", title: 123 },
    { id: "sample_good", tabId: "experience", parent: "pld:experience/root", title: "好节点" },
  ]);
  const corruptStorage = createMemoryStorage({
    initial: {
      [STORAGE_RACE_KEY]: "ren",
      [STORAGE_CUSTOM_KEY]: rawBadCustom,
      [STORAGE_PROGRESS_KEY]: JSON.stringify({ ren: ["sample_good", 456] }),
    },
  });
  const loaded = loadAdvancementStateFromStorage(corruptStorage, dataset);
  assert.notEqual(loaded.corruptReport, null);
  assert.equal(loaded.customNodes.length, 1);
  assert.equal(loaded.customNodes[0].id, "sample_good");
  assert.deepEqual(loaded.completedByRace.ren, ["sample_good"]);
  assert.equal(corruptStorage.getItem(STORAGE_CUSTOM_KEY), rawBadCustom, "raw backup untouched until repaired");
});

test("P1-03: storage transaction rolls back partial writes on QuotaExceededError and handles disabled storage", () => {
  const storage = createMemoryStorage({
    initial: {
      [STORAGE_PROGRESS_KEY]: JSON.stringify({ ren: ["pld:mission/ren/root"] }),
      [STORAGE_CUSTOM_KEY]: JSON.stringify([]),
      [STORAGE_RACE_KEY]: "ren",
    },
    failOnWrite: 3, // journal and first value succeed, second value throws QuotaExceededError
  });

  const res = writeStorageTransaction(storage, {
    [STORAGE_PROGRESS_KEY]: JSON.stringify({ ren: ["pld:experience/root"] }),
    [STORAGE_CUSTOM_KEY]: JSON.stringify([{ id: "huge", icon: "x".repeat(1000) }]),
    [STORAGE_RACE_KEY]: "shen",
  });

  assert.equal(res.ok, false);
  assert.equal(res.reason, "quota");
  // Must have rolled back the 1st write so original archive is 100% intact
  assert.deepEqual(JSON.parse(storage.getItem(STORAGE_PROGRESS_KEY)), {
    ren: ["pld:mission/ren/root"],
  });
  assert.deepEqual(JSON.parse(storage.getItem(STORAGE_CUSTOM_KEY)), []);
  assert.equal(storage.getItem(STORAGE_RACE_KEY), "ren");

  // Also test real byte-quota overflow (e.g. 5,000-char limit exceeded by large icon payload)
  const quotaStorage = createMemoryStorage({
    initial: {
      [STORAGE_PROGRESS_KEY]: JSON.stringify({ ren: ["pld:mission/ren/root"] }),
      [STORAGE_CUSTOM_KEY]: JSON.stringify([]),
      [STORAGE_RACE_KEY]: "ren",
    },
    maxTotalChars: 2000,
  });
  const resOverflow = writeStorageTransaction(quotaStorage, {
    [STORAGE_PROGRESS_KEY]: JSON.stringify({ ren: ["pld:mission/ren/root", "pld:experience/root"] }),
    [STORAGE_CUSTOM_KEY]: JSON.stringify([{ id: "custom:big", icon: "data:image/png;base64," + "A".repeat(4000) }]),
    [STORAGE_RACE_KEY]: "xian",
  });
  assert.equal(resOverflow.ok, false);
  assert.equal(resOverflow.reason, "quota");
  assert.deepEqual(JSON.parse(quotaStorage.getItem(STORAGE_PROGRESS_KEY)), {
    ren: ["pld:mission/ren/root"],
  });
  assert.equal(quotaStorage.getItem(STORAGE_RACE_KEY), "ren");

  // Disabled storage
  const disabledStorage = createMemoryStorage({ disabled: true });
  assert.equal(loadAdvancementStateFromStorage(disabledStorage, dataset).corruptReport.unreadable, true);
  const resDisabled = writeStorageTransaction(disabledStorage, {
    [STORAGE_RACE_KEY]: "ren",
  });
  assert.equal(resDisabled.ok, false);
  assert.equal(resDisabled.reason, "unavailable");
});

test("P2-05 & P2-06 & P3-11: race totals stay invariant, exclusive tabs map to owning race, hidden nodes included in tab total", () => {
  // Human race total is 156 (whereas total dataset has 218 across all 5 race main quests)
  assert.equal(dataset.nodes.length, 218);
  const renNodes = getNodesForRace(dataset.nodes, dataset, "ren");
  assert.equal(renNodes.length, 156);

  // Exclusive main quest tab while viewing as ren maps to shen, whereas common tab maps to ren
  assert.equal(resolveOwnerRaceForTab(dataset, "mission_shen", "ren"), "shen");
  assert.equal(resolveOwnerRaceForTab(dataset, "experience", "ren"), "ren");

  const storage = createMemoryStorage();

  // Complete all of mission_shen while selectedRace is ren
  const shenNodes = dataset.nodes.filter((n) => n.tabId === "mission_shen");
  assert.equal(shenNodes.length, 14);
  const owner = resolveOwnerRaceForTab(dataset, "mission_shen", "ren");
  const r1 = applyRaceProgressDelta(storage, loadAdvancementStateFromStorage(storage, dataset), owner, {
    add: shenNodes.map((n) => n.id),
  });
  assert.equal(r1.ok, true);
  assert.equal(r1.completedByRace.ren.length, 0, "ren archive must not receive shen nodes");
  assert.equal(r1.completedByRace.shen.length, 14, "shen archive receives all 14 shen nodes");

  const sets = Object.fromEntries(
    dataset.races.map((r) => [r.id, new Set(r1.completedByRace[r.id])]),
  );
  const renStats = computeRaceStats(dataset.nodes, dataset, "ren", sets);
  assert.equal(renStats.total, 156);
  assert.equal(renStats.done, 0);

  const tabStats = computeTabStatsMap(dataset.nodes, dataset, "ren", sets);
  assert.equal(tabStats.mission_shen.done, 14);
  assert.equal(tabStats.mission_shen.total, 14);

  // P2-06: experience tab has 55 nodes (including 3 hidden nodes)
  const expNodes = dataset.nodes.filter((n) => n.tabId === "experience");
  const expHidden = expNodes.filter((n) => n.hidden);
  assert.equal(expNodes.length, 55);
  assert.equal(expHidden.length, 3);
  assert.equal(tabStats.experience.total, 55);
});

test("P2-07: custom node rename migrates all-race completions & children, rejects duplicates/cycles, delete cleans completions", () => {
  const empty = createEmptyCompletedByRace(dataset);

  // 1. Create parent custom:a in experience
  const createA = upsertCustomNodeState(
    {
      editingNodeId: null,
      id: "custom:a",
      tabId: "experience",
      parent: "pld:experience/root",
      title: "节点A",
      description: "描述A",
      frame: "task",
      hidden: false,
      glint: false,
      icon: "/assets/panling/minecraft/textures/item/emerald.png",
      points: 10,
      requirement: "条件A",
    },
    [],
    empty,
    dataset,
  );
  assert.equal(createA.ok, true);

  // 2. Create child custom:child pointing to custom:a
  const createChild = upsertCustomNodeState(
    {
      editingNodeId: null,
      id: "custom:child",
      tabId: "experience",
      parent: "custom:a",
      title: "子节点",
      description: "",
      frame: "goal",
      hidden: false,
      glint: false,
      icon: "/assets/panling/minecraft/textures/item/emerald.png",
      points: 5,
      requirement: "条件子",
    },
    createA.customNodes,
    createA.completedByRace,
    dataset,
  );
  assert.equal(createChild.ok, true);

  // Mark custom:a completed in ren and yao
  const completedWithA = {
    ...createChild.completedByRace,
    ren: ["custom:a"],
    yao: ["custom:a"],
  };

  // Reject setting custom:a's parent to its own descendant custom:child
  assert.equal(getDescendantNodeIds(createChild.customNodes, "custom:a").has("custom:child"), true);
  const badCycle = upsertCustomNodeState(
    {
      editingNodeId: "custom:a",
      id: "custom:a",
      tabId: "experience",
      parent: "custom:child",
      title: "节点A",
      description: "",
      frame: "task",
      hidden: false,
      glint: false,
      icon: "/assets/panling/minecraft/textures/item/emerald.png",
      points: 10,
      requirement: "",
    },
    createChild.customNodes,
    completedWithA,
    dataset,
  );
  assert.equal(badCycle.ok, false);

  // Reject renaming custom:a to existing ID custom:child
  const badDup = upsertCustomNodeState(
    {
      editingNodeId: "custom:a",
      id: "custom:child",
      tabId: "experience",
      parent: "pld:experience/root",
      title: "节点A",
      description: "",
      frame: "task",
      hidden: false,
      glint: false,
      icon: "/assets/panling/minecraft/textures/item/emerald.png",
      points: 10,
      requirement: "",
    },
    createChild.customNodes,
    completedWithA,
    dataset,
  );
  assert.equal(badDup.ok, false);

  // Rename custom:a -> custom:b
  const renamed = upsertCustomNodeState(
    {
      editingNodeId: "custom:a",
      id: "custom:b",
      tabId: "experience",
      parent: "pld:experience/root",
      title: "节点B",
      description: "",
      frame: "task",
      hidden: false,
      glint: false,
      icon: "/assets/panling/minecraft/textures/item/emerald.png",
      points: 10,
      requirement: "",
    },
    createChild.customNodes,
    completedWithA,
    dataset,
  );
  assert.equal(renamed.ok, true);
  assert.deepEqual(renamed.completedByRace.ren, ["custom:b"]);
  assert.deepEqual(renamed.completedByRace.yao, ["custom:b"]);
  assert.equal(
    renamed.customNodes.find((n) => n.id === "custom:child")?.parent,
    "custom:b",
  );

  // Delete custom:b -> cleans completions across all races & re-parents custom:child to root
  const afterDelete = removeCustomNodeState(
    "custom:b",
    renamed.customNodes,
    renamed.completedByRace,
    dataset,
  );
  assert.deepEqual(afterDelete.completedByRace.ren, []);
  assert.deepEqual(afterDelete.completedByRace.yao, []);
  assert.equal(
    afterDelete.customNodes.find((n) => n.id === "custom:child")?.parent,
    "pld:experience/root",
  );
});

test("P2-08: equipment calculator reverse-matches presets accurately across job switches and empty builds", () => {
  // 1. Default full t6_metal warrior matches t6_metal
  const fullWarrior = {
    head: "t6_metal_warrior_head",
    chest: "t6_metal_warrior_chest",
    legs: "t6_metal_warrior_legs",
    feet: "t6_metal_warrior_feet",
  };
  assert.equal(matchEquipmentPreset(fullWarrior, "sword6", "warrior"), "t6_metal");

  // 2. Audit repro: unequip helmet -> custom -> switch to archer -> STILL custom!
  const missingHead = { ...fullWarrior, head: "" };
  assert.equal(matchEquipmentPreset(missingHead, "sword6", "warrior"), "custom");
  const archerMissingHead = remapLoadoutForJob(missingHead, "sword6", "archer", armorById, weaponById);
  assert.equal(archerMissingHead.armorIds.head, "");
  assert.equal(archerMissingHead.armorIds.chest, "t6_metal_archer_chest");
  assert.equal(archerMissingHead.weaponId, "bow6");
  assert.equal(
    matchEquipmentPreset(archerMissingHead.armorIds, archerMissingHead.weaponId, "archer"),
    "custom",
  );

  // 3. Full set round-trip across warrior -> archer -> alchemist -> warrior preserves preset
  let curArmor = {
    head: "t6_wood_warrior_head",
    chest: "t6_wood_warrior_chest",
    legs: "t6_wood_warrior_legs",
    feet: "t6_wood_warrior_feet",
  };
  let curWeapon = "sword6";
  for (const nextJob of ["archer", "alchemist", "warrior"]) {
    const mapped = remapLoadoutForJob(curArmor, curWeapon, nextJob, armorById, weaponById);
    curArmor = mapped.armorIds;
    curWeapon = mapped.weaponId;
    assert.equal(matchEquipmentPreset(curArmor, curWeapon, nextJob), "t6_wood");
  }

  // 4. Empty ("clear") config round-trip across jobs keeps weapon empty and stays "clear"
  const emptyArmor = { head: "", chest: "", legs: "", feet: "" };
  const mappedClear = remapLoadoutForJob(emptyArmor, "", "archer", armorById, weaponById);
  assert.equal(mappedClear.weaponId, "");
  assert.equal(matchEquipmentPreset(mappedClear.armorIds, mappedClear.weaponId, "archer"), "clear");

  // 5. Empty armor with weapon still equipped is "custom", not "clear"
  assert.equal(matchEquipmentPreset(emptyArmor, "bow6", "archer"), "custom");
});

test("P2-09: PWA Service Worker migrates on-demand cached articles + async component chunks across upgrades and rolls back interrupted installs", async () => {
  class MockCache {
    constructor() {
      this.entries = new Map();
    }
    async match(req) {
      const url = typeof req === "string" ? req : req.url;
      const pathname = new URL(url, "https://panling.local").pathname;
      const hit = this.entries.get(pathname);
      return hit ? hit.clone() : undefined;
    }
    async put(req, res) {
      const url = typeof req === "string" ? req : req.url;
      const pathname = new URL(url, "https://panling.local").pathname;
      this.entries.set(pathname, res.clone());
    }
    async delete(path) {
      return this.entries.delete(path);
    }
    async addAll(reqs) {
      for (const r of reqs) {
        const res = await currentFetch(r);
        if (!res.ok) throw new Error("addAll failed");
        await this.put(r, res);
      }
    }
    async keys() {
      return [...this.entries.keys()].map((p) => new Request("https://panling.local" + p));
    }
  }

  class MockCacheStorage {
    constructor() {
      this.store = new Map();
    }
    async open(name) {
      if (!this.store.has(name)) this.store.set(name, new MockCache());
      return this.store.get(name);
    }
    async has(name) {
      return this.store.has(name);
    }
    async delete(name) {
      return this.store.delete(name);
    }
    async keys() {
      return [...this.store.keys()];
    }
    async match(req, opts = {}) {
      if (opts.cacheName) {
        const c = this.store.get(opts.cacheName);
        return c ? c.match(req) : undefined;
      }
      for (const c of this.store.values()) {
        const m = await c.match(req);
        if (m) return m;
      }
      return undefined;
    }
  }

  const caches = new MockCacheStorage();
  let serverOnline = true;
  let serverFiles = {};

  async function currentFetch(input) {
    if (!serverOnline) throw new TypeError("Failed to fetch (offline)");
    const rawUrl = typeof input === "string" ? input : input.url;
    const u = new URL(rawUrl, "https://panling.local");
    if (!(u.pathname in serverFiles)) {
      return new Response("Not Found", { status: 404 });
    }
    const body = serverFiles[u.pathname];
    const type = u.pathname.endsWith(".html") || u.pathname.endsWith("/")
      ? "text/html; charset=utf-8"
      : u.pathname.endsWith(".css")
        ? "text/css"
        : "application/javascript";
    const res = new Response(body, { status: 200, headers: { "Content-Type": type } });
    Object.defineProperty(res, "url", { value: u.href });
    return res;
  }

  class BrowserRequest extends Request {
    constructor(input, init) {
      const resolved =
        typeof input === "string" ? new URL(input, "https://panling.local").href : input;
      super(resolved, init);
    }
  }

  function bootWorker(version, coreList, asyncMap, total = 5) {
    const listeners = {};
    const selfObj = {
      location: new URL("https://panling.local/service-worker.js"),
      clients: {
        matchAll: async () => [],
        claim: async () => {},
      },
      skipWaiting: async () => {},
      addEventListener(type, fn) {
        listeners[type] = fn;
      },
    };
    const context = vm.createContext({
      self: selfObj,
      caches,
      fetch: currentFetch,
      URL,
      Request: BrowserRequest,
      Response,
      Headers,
      AbortController,
      crypto: globalThis.crypto,
      TextEncoder,
      TextDecoder,
      Uint8Array,
      PACK: { version, bytes: 1000, total },
      CORE: coreList,
      ASYNC: asyncMap,
    });
    vm.runInContext(workerSource, context);
    return {
      async install() {
        let p;
        listeners.install({ waitUntil: (pr) => { p = pr; } });
        await p;
      },
      async activate() {
        let p;
        listeners.activate({ waitUntil: (pr) => { p = pr; } });
        await p;
      },
      async message(data) {
        let p;
        listeners.message({ data, waitUntil: (pr) => { p = pr; } });
        await p;
      },
      async fetchNavigate(pathname) {
        let p;
        const req = new Request("https://panling.local" + pathname);
        Object.defineProperty(req, "mode", { value: "navigate" });
        listeners.fetch({
          request: req,
          respondWith: (pr) => { p = pr; },
        });
        return await p;
      },
      async fetchAsset(pathname) {
        let p;
        const req = new Request("https://panling.local" + pathname);
        listeners.fetch({
          request: req,
          respondWith: (pr) => { p = pr; },
        });
        return await p;
      },
    };
  }

  // Build V1
  serverFiles = {
    "/": '<!doctype html><link href="/assets/style-v1.css" rel="stylesheet"><script src="/assets/app-v1.js"></script>',
    "/other/setting.html": '<!doctype html><script src="/assets/app-v1.js"></script>',
    "/assets/style-v1.css": "body{color:#111}",
    "/assets/app-v1.js": "console.log('app v1')",
    "/other/achievement.html":
      '<!doctype html><link rel="stylesheet" href="/assets/style-v1.css"><script type="module" src="/assets/app-v1.js"></script><link rel="modulepreload" href="/assets/achievement-v1.js">',
    "/assets/achievement-v1.js": "const c = resolve(`McAdvancementViewer`); export default c;",
    "/assets/McAdvancementViewer-v1.js": "export const viewer = 'v1-viewer';",
  };
  const swV1 = bootWorker(
    "v1",
    ["/", "/other/setting.html", "/assets/style-v1.css", "/assets/app-v1.js"],
    { McAdvancementViewer: ["/assets/McAdvancementViewer-v1.js"] },
  );
  await swV1.install();
  await swV1.activate();
  await swV1.message({ type: "visit", paths: ["/other/achievement.html"] });

  // Verify V1 works offline
  serverOnline = false;
  const v1OfflinePage = await swV1.fetchNavigate("/other/achievement.html");
  assert.equal(v1OfflinePage.status, 200);

  // Simulate interrupted V2 install (offline mid-install) -> fails cleanly without polluting caches or breaking V1
  const swV2Broken = bootWorker(
    "v2broken",
    ["/", "/other/setting.html", "/assets/style-v2.css", "/assets/app-v2.js"],
    { McAdvancementViewer: ["/assets/McAdvancementViewer-v2.js"] },
  );
  await assert.rejects(() => swV2Broken.install());
  assert.equal(await caches.has("panling-wiki-core-v2broken"), false);
  assert.equal(await caches.has("panling-wiki-pages-v2broken"), false);
  assert.equal(await caches.has("panling-wiki-pages-v1"), true);

  // Now go online on /other/setting.html and deploy V2 with new bundle hashes
  serverOnline = true;
  serverFiles = {
    "/": '<!doctype html><link href="/assets/style-v2.css" rel="stylesheet"><script src="/assets/app-v2.js"></script>',
    "/other/setting.html": '<!doctype html><script src="/assets/app-v2.js"></script>',
    "/assets/style-v2.css": "body{color:#222}",
    "/assets/app-v2.js": "console.log('app v2')",
    "/other/achievement.html":
      '<!doctype html><link rel="stylesheet" href="/assets/style-v2.css"><script type="module" src="/assets/app-v2.js"></script><link rel="modulepreload" href="/assets/achievement-v2.js">',
    "/assets/achievement-v2.js": "const c = resolve(`McAdvancementViewer`); export default 'v2-page';",
    "/assets/McAdvancementViewer-v2.js": "export const viewer = 'v2-viewer';",
  };
  const swV2 = bootWorker(
    "v2",
    ["/", "/other/setting.html", "/assets/style-v2.css", "/assets/app-v2.js"],
    { McAdvancementViewer: ["/assets/McAdvancementViewer-v2.js"] },
  );
  await swV2.install();
  await swV2.activate();

  // Old v1 caches cleaned up, no infinite retention
  assert.equal(await caches.has("panling-wiki-core-v1"), false);
  assert.equal(await caches.has("panling-wiki-pages-v1"), false);

  // Go OFFLINE immediately from setting page without ever opening achievement.html online in V2!
  serverOnline = false;
  const v2OfflinePage = await swV2.fetchNavigate("/other/achievement.html");
  assert.equal(v2OfflinePage.status, 200, "migrated page must return 200 offline, not 503");
  assert.match(await v2OfflinePage.text(), /achievement-v2\.js/);

  const v2PageChunk = await swV2.fetchAsset("/assets/achievement-v2.js");
  assert.equal(v2PageChunk.status, 200);
  assert.match(await v2PageChunk.text(), /v2-page/);

  const v2AsyncComp = await swV2.fetchAsset("/assets/McAdvancementViewer-v2.js");
  assert.equal(v2AsyncComp.status, 200);
  assert.match(await v2AsyncComp.text(), /v2-viewer/);

  // R5: a page is first read after installation, while the next worker waits.
  serverOnline = true;
  const swLate = bootWorker("late", ["/", "/other/setting.html", "/assets/app-v2.js"], {});
  await swLate.install();
  const oldPages = await caches.open("panling-wiki-pages-v2");
  await oldPages.put("/equipments/", new Response('<script src="/assets/late-old.js"></script>'));
  await oldPages.put("/assets/late-old.js", new Response("old route"));
  serverOnline = false;
  await swLate.activate();
  assert.match(await (await swLate.fetchNavigate("/equipments/")).text(), /late-old/);
  assert.equal(await (await swLate.fetchAsset("/assets/late-old.js")).text(), "old route");
  assert.match(await (await swLate.fetchAsset("/assets/style-v2.css")).text(), /#222/);
  serverOnline = true;
  serverFiles["/equipments/"] = '<script src="/assets/late-new.js"></script>';
  await swLate.message({ type: "retryMigration" });
  serverOnline = false;
  assert.match(await (await swLate.fetchNavigate("/equipments/")).text(), /late-old/);
  serverFiles["/assets/late-new.js"] = "new route";
  serverOnline = true;
  await swLate.message({ type: "visit", paths: ["/equipments/"] });
  serverOnline = false;
  assert.match(await (await swLate.fetchNavigate("/equipments/")).text(), /late-new/);
  assert.equal(await (await swLate.fetchAsset("/assets/late-new.js")).text(), "new route");
  assert.equal(await caches.has("panling-wiki-pages-v2"), false);
  assert.equal(await caches.has("panling-wiki-core-v2"), false);

  // Test Full Offline Pack update failure: old pack stays usable and partial new pack is deleted
  const sha256Hex = async (str) => {
    const buf = new TextEncoder().encode(str);
    const digest = new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", buf));
    return Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("");
  };
  const fullV2Index = {
    version: "late",
    bytes: 100,
    total: 2,
    files: {
      "/": await sha256Hex(serverFiles["/"]),
      "/other/setting.html": await sha256Hex(serverFiles["/other/setting.html"]),
    },
  };
  const fullCacheV2 = await caches.open("panling-wiki-full-late");
  await fullCacheV2.put("/", new Response(serverFiles["/"], { status: 200 }));
  await fullCacheV2.put("/other/setting.html", new Response(serverFiles["/other/setting.html"], { status: 200 }));
  await fullCacheV2.put("/offline-index.json", Response.json(fullV2Index));

  // Offline when V3 tries to install & update full pack -> V3 install fails, full-v3 deleted, full-v2 still serves!
  serverOnline = false;
  const swV3FullFail = bootWorker("v3", ["/", "/other/setting.html"], {}, 2);
  await assert.rejects(() => swV3FullFail.install());
  assert.equal(await caches.has("panling-wiki-full-v3"), false);
  assert.equal(await caches.has("panling-wiki-full-late"), true);
  const stillServedFromOldPack = await swLate.fetchNavigate("/");
  assert.equal(stillServedFromOldPack.status, 200);
});

test("PWA full offline pack tolerates CDN HTML injection, rejects mismatched/truncated HTML, and handles Pretty URL redirects", async () => {
  const storeMap = new Map();
  const caches = {
    async open(name) {
      if (!storeMap.has(name)) storeMap.set(name, new Map());
      const bucket = storeMap.get(name);
      return {
        async put(req, res) {
          const key = new URL(typeof req === "string" ? req : req.url, "https://panling.local").pathname;
          bucket.set(key, res.clone());
        },
        async match(req) {
          const key = new URL(typeof req === "string" ? req : req.url, "https://panling.local").pathname;
          const hit = bucket.get(key);
          return hit ? hit.clone() : undefined;
        },
        async keys() {
          return [...bucket.keys()].map((k) => new Request("https://panling.local" + k));
        },
        async delete(req) {
          const key = new URL(typeof req === "string" ? req : req.url, "https://panling.local").pathname;
          return bucket.delete(key);
        },
      };
    },
    async has(name) { return storeMap.has(name); },
    async keys() { return [...storeMap.keys()]; },
    async delete(name) { return storeMap.delete(name); },
    async match(req, opts = {}) {
      const names = opts.cacheName ? [opts.cacheName] : [...storeMap.keys()];
      for (const n of names) {
        if (!storeMap.has(n)) continue;
        const hit = await (await this.open(n)).match(req);
        if (hit) return hit;
      }
      return undefined;
    },
  };

  const sha256Hex = async (str) => {
    const buf = new TextEncoder().encode(str);
    const digest = new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", buf));
    return Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("");
  };

  const raw404 = "<!doctype html><html><head><title>404</title></head><body>404</body></html>";
  const rawHome = "<!doctype html><html><head><title>Home</title></head><body>Home</body></html>";
  const rawSetting = "<!doctype html><html><head><title>Setting</title></head><body>Setting</body></html>";
  const jsBody = "console.log('ok');";

  const rev404 = await sha256Hex(raw404);
  const revHome = await sha256Hex(rawHome);
  const revSetting = await sha256Hex(rawSetting);
  const revJs = await sha256Hex(jsBody);

  const cfInject = "<script>(function(){window.__CF$cv$params={r:'abc',t:'123'};})();</script>";
  const stampAndInject = (raw, rev) =>
    raw.replace("</head>", `<meta name="panling-rev" content="${rev}"></head>`).replace("</body>", cfInject + "</body>");

  const indexPayload = {
    version: "cf1",
    bytes: 512,
    total: 4,
    files: {
      "/404.html": rev404,
      "/": revHome,
      "/other/setting.html": revSetting,
      "/assets/app-cf1.js": revJs,
    },
  };

  let serverOnline = true;
  let serveMap = {
    "/offline-index.json": { body: JSON.stringify(indexPayload), type: "application/json" },
    "/404.html": { body: stampAndInject(raw404, rev404), type: "text/html; charset=utf-8", redirectedTo: "/404" },
    "/": { body: stampAndInject(rawHome, revHome), type: "text/html; charset=utf-8" },
    "/other/setting.html": { body: stampAndInject(rawSetting, revSetting), type: "text/html; charset=utf-8", redirectedTo: "/other/setting" },
    "/assets/app-cf1.js": { body: jsBody, type: "application/javascript" },
  };

  async function mockFetch(input) {
    if (!serverOnline) throw new TypeError("Failed to fetch");
    const u = new URL(typeof input === "string" ? input : input.url, "https://panling.local");
    const entry = serveMap[u.pathname];
    if (!entry) return new Response("Not Found", { status: 404 });
    const res = new Response(entry.body, { status: 200, headers: { "Content-Type": entry.type } });
    Object.defineProperty(res, "url", { value: new URL(entry.redirectedTo || u.pathname, "https://panling.local").href });
    Object.defineProperty(res, "redirected", { value: Boolean(entry.redirectedTo) });
    return res;
  }

  class BrowserRequest extends Request {
    constructor(input, init) {
      super(typeof input === "string" ? new URL(input, "https://panling.local").href : input, init);
    }
  }

  const messages = [];
  const listeners = {};
  const context = vm.createContext({
    self: {
      location: new URL("https://panling.local/service-worker.js"),
      clients: {
        matchAll: async () => [{ postMessage: (msg) => messages.push(msg) }],
        claim: async () => {},
      },
      skipWaiting: async () => {},
      addEventListener(type, fn) { listeners[type] = fn; },
    },
    caches,
    fetch: mockFetch,
    URL,
    Request: BrowserRequest,
    Response,
    Headers,
    AbortController,
    crypto: globalThis.crypto,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    PACK: { version: "cf1", commit: "328c166", commitFull: "328c166b9d0e3684902f2d8a287df9400ca71f05", bytes: 512, total: 4 },
    CORE: ["/", "/other/setting.html"],
    ASYNC: {},
  });
  vm.runInContext(workerSource, context);

  let p;
  listeners.install({ waitUntil: (pr) => { p = pr; } });
  await p;
  listeners.activate({ waitUntil: (pr) => { p = pr; } });
  await p;

  // 1. Full offline pack succeeds even when Cloudflare injects dynamic scripts and 308-redirects .html
  listeners.message({ data: { type: "download" }, waitUntil: (pr) => { p = pr; } });
  await p;
  assert.equal(messages.at(-1)?.state, "ready");
  assert.equal(messages.at(-1)?.done, 4);
  assert.equal(messages.at(-1)?.commit, "328c166");
  assert.equal(messages.at(-1)?.commitFull, "328c166b9d0e3684902f2d8a287df9400ca71f05");

  // 2. Offline navigation works for both /other/setting.html and Pretty URL /other/setting, with redirected === false
  serverOnline = false;
  for (const path of ["/other/setting.html", "/other/setting", "/404"]) {
    const req = new Request("https://panling.local" + path);
    Object.defineProperty(req, "mode", { value: "navigate" });
    listeners.fetch({ request: req, respondWith: (pr) => { p = pr; } });
    const res = await p;
    assert.equal(res.status, 200, `${path} should serve 200 offline`);
    assert.equal(res.redirected, false, `${path} cached response must not be redirected`);
  }

  // 3. Mismatched HTML revision or truncated HTML or tampered JS must still be rejected
  serverOnline = true;
  await caches.delete("panling-wiki-full-cf1");
  serveMap["/404.html"] = {
    body: stampAndInject(raw404, "0".repeat(64)),
    type: "text/html; charset=utf-8",
  };
  listeners.message({ data: { type: "download" }, waitUntil: (pr) => { p = pr; } });
  await p;
  assert.equal(messages.at(-1)?.state, "paused");
  assert.match(messages.at(-1)?.error || "", /文件版本不一致/);

  await caches.delete("panling-wiki-full-cf1");
  serveMap["/404.html"] = {
    body: `<!doctype html><html><head><meta name="panling-rev" content="${rev404}"></head><body>truncated`,
    type: "text/html; charset=utf-8",
  };
  listeners.message({ data: { type: "download" }, waitUntil: (pr) => { p = pr; } });
  await p;
  assert.equal(messages.at(-1)?.state, "paused");
  assert.match(messages.at(-1)?.error || "", /文件版本不一致/);

  await caches.delete("panling-wiki-full-cf1");
  serveMap["/404.html"] = { body: stampAndInject(raw404, rev404), type: "text/html; charset=utf-8" };
  serveMap["/assets/app-cf1.js"] = { body: "console.log('tampered');", type: "application/javascript" };
  listeners.message({ data: { type: "download" }, waitUntil: (pr) => { p = pr; } });
  await p;
  assert.equal(messages.at(-1)?.state, "paused");
  assert.match(messages.at(-1)?.error || "", /文件版本不一致/);
});

test("Weapon enhance affixes cover all 42 IDs and enforce slot/tier/branch rules", () => {
  const ids = WEAPON_ENHANCES.map((e) => e.id).sort((a, b) => a - b);
  assert.equal(ids.length, 42);
  assert.deepEqual(ids, Array.from({ length: 42 }, (_, i) => i + 1));

  assert.equal(getWeaponEnhanceMax(weaponById.get("sword1")), 0);
  assert.equal(getWeaponEnhanceMax(weaponById.get("dagger")), 0);
  assert.equal(getWeaponEnhanceMax(weaponById.get("furnace3")), 0);
  assert.equal(getWeaponEnhanceMax(weaponById.get("sword2")), 1);
  assert.equal(getWeaponEnhanceMax(weaponById.get("sword3")), 2);
  assert.equal(getWeaponEnhanceMax(weaponById.get("furnace4")), 2);
  assert.equal(getWeaponEnhanceMax(weaponById.get("sword4")), 3);
  assert.equal(getWeaponEnhanceMax(weaponById.get("furnace5")), 3);
  assert.equal(getWeaponEnhanceMax(weaponById.get("sword6")), 4);
  assert.equal(getWeaponEnhanceMax(weaponById.get("bow6")), 4);
  assert.equal(getWeaponEnhanceMax(weaponById.get("furnace6")), 4);

  const byId = new Map(WEAPON_ENHANCES.map((e) => [e.id, e]));
  const bow6 = weaponById.get("bow6");
  const bow5 = weaponById.get("bow5");
  const crossbow5 = weaponById.get("crossbow5");
  const sword6 = weaponById.get("sword6");

  // 杀气箭 (#38): only bow6 slot 4 (index 3)
  assert.equal(isWeaponEnhanceEligible(byId.get(38), bow6, 3), true);
  assert.equal(isWeaponEnhanceEligible(byId.get(38), bow6, 2), false);
  assert.equal(isWeaponEnhanceEligible(byId.get(38), bow5, 2), false);
  assert.equal(isWeaponEnhanceEligible(byId.get(38), sword6, 3), false);

  // 重整 (#18) crossbow-only vs 精准 (#19) bow-only
  assert.equal(isWeaponEnhanceEligible(byId.get(18), crossbow5, 0), true);
  assert.equal(isWeaponEnhanceEligible(byId.get(18), bow5, 0), false);
  assert.equal(isWeaponEnhanceEligible(byId.get(19), bow6, 0), true);
  assert.equal(isWeaponEnhanceEligible(byId.get(19), crossbow5, 0), false);
});

const equipmentData = {
  catalog,
  stacks: JSON.parse(await readFile(resolve(__dirname, "../src/.vuepress/data/equipmentCommands.json"), "utf8")),
};
const commands = JSON.parse(await readFile(resolve(__dirname, "../src/.vuepress/data/itemCommands.json"), "utf8"));

function equipmentCommand(id, changes = {}) {
  const settings = { ...defaultSettings(), ...changes };
  const options = equipmentOptions(id, commands[id][0], settings, equipmentData);
  return customizeEquipment(options, settings, equipmentData);
}

test("六阶武器默认锻造版，其余保留原命令，各阶段附灵与附灵石一致", () => {
  for (const id of ["sword1", "furnace3", "sealed_sword6", "helmet1", "gold"]) {
    assert.equal(canCustomize(commands[id][0].command), false, id);
  }
  assert.equal(Object.keys(equipmentData.stacks.awakened).length, 15);
  for (const [id, [entry]] of Object.entries(commands)) {
    if (!canCustomize(entry.command)) continue;
    const forged = equipmentData.stacks.forged[id];
    assert.equal(equipmentCommand(id), (forged ?? entry).command, id);
    const variants = [{}];
    if (entry.command.includes("awake:0")) {
      for (const awake of [0, 1, 2, 3]) {
        variants.push({ forged: false, awake });
        const text = equipmentCommand(id, { forged: false, awake });
        assert.ok(text.includes("awake:" + awake) && text.includes("pl.lore.awake" + awake), id);
        assert.ok(text.includes("pl.lore.awaken" + Number(awake === 3)), id);
      }
    }
    for (const variant of variants) {
      const opts = equipmentOptions(id, entry, { ...defaultSettings(), ...variant }, equipmentData);
      for (const { number } of opts.enchants) {
        for (let level = 1; level <= opts.maxLevel; level++) {
          const code = `${opts.weapon ? 1 : 2}${level}0${number}`;
          const stone = commands["enchant_stone_" + code][0].command;
          assert.ok(stone.includes(`lvl:${level},enchant_id:${number}`), code);
          const text = equipmentCommand(id, { ...variant, enchant: number, level });
          assert.ok(text.includes(`enchant_id:${number},enchant_lvl:${level}`), id);
          assert.ok(text.includes("pl.item.lore.enchant_stoned" + code), id);
          assert.doesNotMatch(text, /pl\.enchant\.canenchant|undefined/, id);
          assert.ok(text.endsWith("} 1") && text.length < 32500, id);
          for (const [, json] of text.matchAll(/'([^']+)'/g)) JSON.parse(json);
        }
      }
    }
  }
});

test("解封与锻造形态分开，强化连续去重并按分支和槽位限制", () => {
  const awake = equipmentCommand("bow6", { forged: false, awake: 1, traits: [12], enchant: 2, level: 3 });
  assert.match(awake, /awake:1/);
  assert.match(awake, /enchant_id:2,enchant_lvl:2/);
  assert.doesNotMatch(awake, /enhance_lvl/);
  const forged = equipmentCommand("bow6", { traits: [12, 19, 35, 38], enchant: 2, level: 3 });
  assert.match(forged, /is_bow:1b,CustomModelData:60/);
  assert.match(forged, /enhance_lvl:4,enhance_lvl_max:4/);
  assert.match(forged, /enhance1_id:12,enhance2_id:19,enhance3_id:35,enhance4_id:38/);
  assert.match(forged, /pl.lore.enhance.lvl4/);
  assert.match(forged, /pl.lore.enhance.38/);
  assert.doesNotMatch(forged, /unlock_tag|awake:/);
  assert.doesNotMatch(equipmentCommand("bow6", { forged: true, traits: [38] }), /enhance1_id/);
  assert.doesNotMatch(equipmentCommand("crossbow4", { traits: [19], enchant: 1 }), /enhance1_id|enchant_id/);
  assert.match(equipmentCommand("sword4", { traits: [1, 1, 5] }), /enhance_lvl:1,/);
  const furnace = equipmentCommand("furnace6", { forged: true, traits: [30, 32], enchant: 3, level: 3 });
  assert.match(furnace, /fire_aspect",lvl:2s.*knockback",lvl:2s/);
  assert.match(furnace, /movement_speed",Amount:0.15/);
  assert.equal(equipmentCommand("furnace6", { forged: false, awake: 3, enchant: 4 }).match(/AttributeModifiers:/g).length, 1);
});

test("七星词缀与附灵共存，时装只写入自己的前缀", () => {
  const helmet = equipmentCommand("helmet60.0", { prefix: "legend_0", enchant: 1, level: 3 });
  assert.match(helmet, /pl.item.name.legend_0.*pl.item.lore.legend_0.*pl.item.lore.enchant_stoned2301/);
  assert.match(helmet, /legend_id:0,enchant_id:1,enchant_lvl:3/);
  const head = equipmentCommand("honor_head7", { prefix: "honor_head_prefix2", enchant: 1 });
  assert.match(head, /zombie_head.*enchanted:2.*pl.item.name.honor_head_prefix2.*pl.item.lore.honor_head_prefix2c/);
  assert.doesNotMatch(head, /enchant_id|honor_head_can_enchant/);
});

test("Advancement player copy hides internal IDs while keeping technical summaries", () => {
  for (const node of dataset.nodes) {
    assert.doesNotMatch(
      node.requirement,
      /(book_|leadingpaper|panling:|[a-z]{3,}_[a-z0-9_]+)/,
      `internal ID leaked in requirement of ${node.id}: ${node.requirement}`,
    );
  }
  for (const icon of dataset.iconCatalog) {
    assert.doesNotMatch(
      icon.label,
      /[A-Za-z_]/,
      `non-Chinese label in iconCatalog: ${icon.label} (${icon.src})`,
    );
  }
  const rm1 = dataset.nodes.find((n) => n.id === "pld:mission/ren/main/main1");
  assert.match(rm1.requirement, /《新手上路》/);
  assert.match(rm1.criteriaSummary, /panling:book_rm1/);
  const rm0 = dataset.nodes.find((n) => n.id === "pld:mission/ren/main/main0");
  assert.match(rm0.requirement, /小仁的推荐函/);
  const sm11 = dataset.nodes.find((n) => n.id === "pld:mission/shen/main/main11");
  assert.match(sm11.requirement, /对应剧情书卷/);
  assert.match(sm11.criteriaSummary, /panling:book_sm11/);
});

test("Chinese variant converter prioritizes datapack overrides and falls back to offline cn->tw", () => {
  const custom = createTextConverter(convertToTraditional, {
    exact: {
      "新手疗愈丹": "新手治癒靈丹",
    },
    phrases: [
      ["盘灵古域", "盤靈古域特版"],
      ["盘灵", "盤靈短詞"],
    ],
  });

  // 1. 精确匹配优先并保留首尾空白
  assert.equal(custom("  新手疗愈丹\n"), "  新手治癒靈丹\n");
  // 2. 词组最长匹配优先，未命中片段回退本地 OpenCC cn->tw
  assert.equal(custom("欢迎来到盘灵古域攻略站，这里有盘灵装备"), "歡迎來到盤靈古域特版攻略站，這裡有盤靈短詞裝備");
  // 3. 纯本地 OpenCC 台湾正体转换（含语境消歧）
  assert.equal(convertToTraditional("里面有着设置、头发与发现"), "裡面有著設置、頭髮與發現");
  // 4. 非汉字内容原样返回
  assert.equal(convertToTraditional("/give @p minecraft:diamond_sword 1"), "/give @p minecraft:diamond_sword 1");
});

test("Browser language auto-detection selects Traditional for Hant/TW/HK/MO and Simplified otherwise", () => {
  assert.equal(detectBrowserChineseVariant(["zh-TW"]), "zh-TW");
  assert.equal(detectBrowserChineseVariant(["zh_HK"]), "zh-TW");
  assert.equal(detectBrowserChineseVariant(["zh-MO"]), "zh-TW");
  assert.equal(detectBrowserChineseVariant(["zh-Hant"]), "zh-TW");
  assert.equal(detectBrowserChineseVariant(["en-US", "zh-Hant-TW", "zh-CN"]), "zh-TW");

  assert.equal(detectBrowserChineseVariant(["zh-CN", "zh-TW"]), "zh-CN");
  assert.equal(detectBrowserChineseVariant(["zh-SG"]), "zh-CN");
  assert.equal(detectBrowserChineseVariant(["zh-Hans-HK"]), "zh-CN");
  assert.equal(detectBrowserChineseVariant(["en-US", "ja-JP"]), "zh-CN");
  assert.equal(detectBrowserChineseVariant([]), "zh-CN");

  assert.equal(resolveLanguagePreference("auto", ["zh-TW"]), "zh-TW");
  assert.equal(resolveLanguagePreference("auto", ["zh-CN"]), "zh-CN");
  assert.equal(resolveLanguagePreference("zh-CN", ["zh-TW"]), "zh-CN");
  assert.equal(resolveLanguagePreference("zh-TW", ["zh-CN"]), "zh-TW");
});

test("Mob bestiary dataset covers all 904 spawners, translates equipment names, and links monster loot tables", () => {
  assert.ok(MOBS_DATA.mobs.length >= 140, `expected >= 140 mobs, got ${MOBS_DATA.mobs.length}`);

  const ids = new Set();
  const lootSourceIds = new Set(LOOT_TABLES.sources.map((s) => s.id));
  let totalSpawners = 0;

  for (const mob of MOBS_DATA.mobs) {
    assert.ok(!ids.has(mob.id), `duplicate mob id: ${mob.id}`);
    ids.add(mob.id);
    assert.ok(mob.hp > 0, `mob ${mob.id} has non-positive hp: ${mob.hp}`);
    assert.ok(MOBS_DATA.categories[mob.cat], `unknown mob category ${mob.cat} on ${mob.id}`);

    if (mob.spawnType === "spawner") {
      assert.ok(mob.spawners.length > 0, `spawner mob ${mob.id} has 0 spawner coordinates`);
      totalSpawners += mob.spawners.length;
    }
    if (mob.lootId) {
      assert.ok(lootSourceIds.has(mob.lootId), `mob ${mob.id} references missing lootId ${mob.lootId}`);
      assert.ok(MOB_URL_BY_LOOT_ID[mob.lootId]?.startsWith("/mobs/"), `unmapped lootId ${mob.lootId}`);
    }
    for (const lm of mob.landmarks) {
      assert.ok(lm.url.startsWith("/maps/"), `invalid landmark url on ${mob.id}: ${lm.url}`);
    }
    for (const note of mob.notes) {
      const stripped = note.replace(/Size=\d+/g, "").replace(/RabbitType=\d+/g, "");
      assert.doesNotMatch(
        stripped,
        /\b(diamond_block|lime_terracotta|end_stone|bedrock|bamboo|carrot_on_a_stick|nether_brick)\b/,
        `untranslated item ID leaked in note of ${mob.id}: ${note}`,
      );
    }
  }

  assert.equal(totalSpawners, 904, "spawner total must match all 904 panlingdata spawners");

  // 金乌妖鸟应为普通副本怪（非 Boss）且显示实际生成血量 300
  const ghast1 = MOBS_BY_ID["instance4/ghast1"];
  assert.ok(ghast1);
  assert.equal(ghast1.isBoss, false);
  assert.equal(ghast1.hp, 300);

  // 幼年沼精 Size=0 接触伤害应为 0（原版 Slime.isDealsDamage 规则）
  const babySlime = MOBS_DATA.mobs.find((m) => m.name === "幼年沼精");
  assert.ok(babySlime);
  assert.equal(babySlime.hp, 1);
  assert.equal(babySlime.damage, 0);

  // 全部怪物类战利品表均已指向 /mobs/
  const monsterCats = new Set(["east", "south", "west", "north", "instance1", "instance2", "instance3", "instance4", "instance5"]);
  for (const src of LOOT_TABLES.sources) {
    if (monsterCats.has(src.cat)) {
      assert.ok(
        MOB_URL_BY_LOOT_ID[src.id]?.startsWith("/mobs/"),
        `monster loot table ${src.id} (${src.cat}) missing /mobs/ redirect target`,
      );
    }
  }

  // 全部 143 种怪物均具备命令方块召唤指令，且聊天栏指令严格 <= 256 字符、不含 kill @s
  for (const mob of MOBS_DATA.mobs) {
    const cmd = mobCommands[mob.id];
    assert.ok(cmd, `missing mobCommands entry for ${mob.id}`);
    assert.match(cmd.block, /^summon minecraft:[a-z_]+ ~ ~1 ~ \{.*\}$/, `invalid block summon on ${mob.id}`);
    if (cmd.chat !== null) {
      assert.ok(cmd.chat.startsWith("/summon "), `chat command must start with /summon on ${mob.id}`);
      assert.ok(cmd.chat.length <= 256, `chat command exceeds 256 chars (${cmd.chat.length}) on ${mob.id}`);
      assert.doesNotMatch(cmd.chat, /kill\s+@s/, `chat command must not kill player on ${mob.id}`);
    }
  }
  assert.match(mobCommands["south/bosshusk"].chat, /"south","bosspigman"/);
  const emp = MOBS_DATA.mobs.find((m) => m.name === "强力的 始皇帝亡魂");
  assert.ok(emp);
  assert.doesNotMatch(mobCommands[emp.id].block, /Passengers\s*:/);
});

test("P0-17: dungeon & trial items link cleanly across lootTables, villagerTrades, and itemCommands", async () => {
  const itemCommands = JSON.parse(
    await readFile(resolve(__dirname, "../src/.vuepress/data/itemCommands.json"), "utf8"),
  );

  // 副本掉落道具与退火符严格区分并均具有效 URL 与反向索引
  const expectedLootIds = [
    ["instance3_0", "/items/function/instance/gouyu.html"],
    ["instance3_1", "/items/function/instance/gouyu.html"],
    ["in3_0_black", "/items/function/instance/yin_yang_wool.html"],
    ["in3_0_white", "/items/function/instance/yin_yang_wool.html"],
    ["bird_tear", "/items/function/instance/bird_tear.html"],
    ["instance5_dirt", "/items/function/instance/xirang.html"],
    ["instance5_snowball", "/items/function/instance/knockback_charm.html"],
  ];
  for (const [id, url] of expectedLootIds) {
    const entry = LOOT_TABLES.items.find((it) => it.id === id);
    assert.ok(entry, `missing LOOT_TABLES item for ${id}`);
    assert.equal(entry.u, url);
    assert.ok((LOOT_TABLES.byItem[id]?.length ?? 0) > 0, `missing LOOT_TABLES.byItem[${id}]`);
  }
  assert.equal(LOOT_TABLES.byItem.extinguish_charm, undefined, "extinguish_charm must not inherit instance5_snowball drop");

  // 真盘古战备营道具均接入 villagerTrades 反向索引
  for (const id of [
    "back_stone",
    "zf_core_metal",
    "zf_core_wood",
    "zf_core_water",
    "zf_core_fire",
    "zf_core_earth",
    "zf_increase_block",
    "final_battle_fd13",
    "final_battle_fd23",
    "final_battle_sd13",
    "final_battle_yd33",
  ]) {
    assert.ok((VILLAGER_TRADES.byItem[id]?.o?.length ?? 0) > 0, `missing VILLAGER_TRADES.byItem[${id}]`);
    assert.ok(itemCommands[id]?.length === 1, `missing itemCommands[${id}]`);
  }

  // 副本与试炼道具生成指令完整收录
  for (const id of [
    "instance3_0",
    "instance3_1",
    "bird_tear",
    "instance5_dirt",
    "instance5_snowball",
    "ren_test_bless",
    "shen_test_bless",
    "shen_test_bless0",
    "zhan_test_bless",
  ]) {
    assert.ok(itemCommands[id]?.length === 1, `missing itemCommands[${id}]`);
  }
});

test("云·盘灵视角使用目标坐标，自由飞行相机高两格", () => {
  const coords = "179 43 63";
  const prefix = "https://map.panling.link/#world:";
  assert.equal(blueMapUrl(coords, "perspective"), prefix + "179:43:63:120:0:0.5:0:0:perspective");
  assert.equal(blueMapUrl(coords, "flat"), prefix + "179:43:63:120:0:0:0:1:flat");
  assert.equal(blueMapUrl(coords, "free"), prefix + "179:45:63:0:0:1.57:0:0:free");
});

test("保留负数与小数，选取首组坐标，无效坐标保留原链接", () => {
  assert.match(blueMapUrl(" -331.5  110 102.5 / 0 0 0", "flat"), /#world:-331\.5:110:102\.5:/);
  for (const coords of ["", "1 2", "1 2 3 4", "1 ~ 3", "1 2 NaN"]) {
    assert.equal(blueMapUrl(coords, "flat"), undefined);
  }
});

test("地图索引中各地点的每组坐标均可定位", () => {
  for (const loc of Object.values(MAP_LOCATIONS)) {
    if (!loc.u.includes("#")) continue;
    for (const coords of loc.c.split("/")) assert.ok(blueMapUrl(coords, "perspective"), loc.u);
  }
});
