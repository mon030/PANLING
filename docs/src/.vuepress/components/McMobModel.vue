<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { MobArmorSlot, MobEntityType, MobWeaponVisual } from "../data/mobs.js";
import { prefs } from "../preferences.js";

const props = withDefaults(
  defineProps<{
    entity: MobEntityType;
    armorVisual?: Partial<Record<"head" | "chest" | "legs" | "feet", MobArmorSlot>> | null;
    weapon?: MobWeaponVisual | null;
    size?: number | null;
    width?: number;
    height?: number;
    label?: string;
  }>(),
  {
    armorVisual: null,
    weapon: null,
    size: null,
    width: 210,
    height: 230,
    label: "3D 怪物模型",
  },
);

const ENTITY_TEX: Partial<Record<MobEntityType, string>> = {
  zombie: "/assets/panling/minecraft/textures/entity/zombie/zombie.png",
  husk: "/assets/panling/minecraft/textures/entity/zombie/husk.png",
  drowned: "/assets/panling/minecraft/textures/entity/zombie/drowned.png",
  skeleton: "/assets/panling/minecraft/textures/entity/skeleton/skeleton.png",
  wither_skeleton: "/assets/panling/minecraft/textures/entity/skeleton/wither_skeleton.png",
  spider: "/assets/panling/minecraft/textures/entity/spider/spider.png",
  cave_spider: "/assets/panling/minecraft/textures/entity/spider/cave_spider.png",
  blaze: "/assets/panling/minecraft/textures/entity/blaze.png",
  magma_cube: "/assets/panling/minecraft/textures/entity/slime/magmacube.png",
  slime: "/assets/panling/minecraft/textures/entity/slime/slime.png",
  ghast: "/assets/panling/minecraft/textures/entity/ghast/ghast.png",
  endermite: "/assets/panling/minecraft/textures/entity/endermite.png",
  silverfish: "/assets/panling/minecraft/textures/entity/silverfish.png",
  guardian: "/assets/panling/minecraft/textures/entity/guardian.png",
  elder_guardian: "/assets/panling/minecraft/textures/entity/guardian_elder.png",
  wither: "/assets/panling/minecraft/textures/entity/wither/wither.png",
  rabbit: "/assets/panling/minecraft/textures/entity/rabbit/caerbannog.png",
};

const WEAPON_TEX: Record<string, string> = {
  bamboo: "/assets/panling/minecraft/textures/item/bamboo.png",
  bow: "/assets/panling/minecraft/textures/item/bow.png",
  carrot_on_a_stick: "/assets/panling/items/derived/dagger.png",
  diamond_axe: "/assets/panling/minecraft/textures/item/diamond_axe.png",
  diamond_hoe: "/assets/panling/minecraft/textures/item/diamond_hoe.png",
  diamond_sword: "/assets/panling/minecraft/textures/item/diamond_sword.png",
  golden_axe: "/assets/panling/minecraft/textures/item/golden_axe.png",
  golden_hoe: "/assets/panling/minecraft/textures/item/golden_hoe.png",
  golden_sword: "/assets/panling/minecraft/textures/item/golden_sword.png",
  iron_sword: "/assets/panling/minecraft/textures/item/iron_sword.png",
  stone_sword: "/assets/panling/minecraft/textures/item/stone_sword.png",
  wooden_sword: "/assets/panling/minecraft/textures/item/wooden_sword.png",
};

const BLOCK_HEAD_TEX: Record<string, string> = {
  diamond_block: "/assets/panling/minecraft/textures/block/diamond_block.png",
  lime_terracotta: "/assets/panling/minecraft/textures/block/lime_terracotta.png",
  end_stone: "/assets/panling/minecraft/textures/block/end_stone.png",
  bedrock: "/assets/panling/minecraft/textures/block/bedrock.png",
  jack_o_lantern: "/assets/panling/minecraft/textures/block/jack_o_lantern.png",
  carved_pumpkin: "/assets/panling/minecraft/textures/block/carved_pumpkin.png",
};

const stageRef = ref<HTMLDivElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const snapshotUrl = ref<string | null>(null);
const fatalError = ref<string | null>(null);
const isDragging = ref(false);
const autoRotate = ref(false);
/** 仅在交互（拖拽/滚轮/开启旋转）时挂载实时 WebGL 画布，静态态展示高清快照，彻底杜绝多卡 WebGL 上下文耗尽 */
const liveGlMounted = ref(false);
const canvasKey = ref(0);
const isLoading = ref(true);

const effectiveAutoRotate = computed(
  () => autoRotate.value && prefs.rotate && !prefs.reducedMotion,
);

let yaw = 0.52;
let pitch = 0.2;
let zoom = 1.0;
let lastX = 0;
let lastY = 0;
let rafId = 0;
let animTime = 0;
let glCleanup: (() => void) | null = null;
let requestRedraw: (() => void) | null = null;
let io: IntersectionObserver | null = null;
let isVisible = false;
let unmounted = false;
let idleReleaseTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleIdleRelease(): void {
  if (idleReleaseTimer) clearTimeout(idleReleaseTimer);
  if (effectiveAutoRotate.value || isDragging.value) return;
  idleReleaseTimer = setTimeout(() => {
    if (!effectiveAutoRotate.value && !isDragging.value && liveGlMounted.value) {
      disposeLiveGl(true);
    }
  }, 1800);
}

async function resetView(): Promise<void> {
  yaw = 0.52;
  pitch = 0.2;
  zoom = 1.0;
  if (liveGlMounted.value) {
    requestRedraw?.();
    scheduleIdleRelease();
  } else {
    await renderStaticSnapshot();
  }
}

async function toggleRotate(): Promise<void> {
  autoRotate.value = !autoRotate.value;
  if (effectiveAutoRotate.value) {
    if (idleReleaseTimer) clearTimeout(idleReleaseTimer);
    await ensureLiveGl();
    requestRedraw?.();
  } else {
    scheduleIdleRelease();
  }
}

// ---------------------------------------------------------------------------
// 4x4 矩阵工具
// ---------------------------------------------------------------------------
function mat4Identity(): Float32Array {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      o[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return o;
}

function mat4Perspective(fovy: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(fovy / 2);
  const nf = 1 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[10] = (far + near) * nf;
  m[11] = -1;
  m[14] = 2 * far * near * nf;
  return m;
}

function mat4Translate(x: number, y: number, z: number): Float32Array {
  const m = mat4Identity();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}

function mat4RotateX(rad: number): Float32Array {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const m = mat4Identity();
  m[5] = c;
  m[6] = s;
  m[9] = -s;
  m[10] = c;
  return m;
}

function mat4RotateY(rad: number): Float32Array {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const m = mat4Identity();
  m[0] = c;
  m[2] = -s;
  m[8] = s;
  m[10] = c;
  return m;
}

// ---------------------------------------------------------------------------
// Minecraft Box 几何构建（标准 UV 展开，坐标单位：像素，16px = 1 格）
// ---------------------------------------------------------------------------
interface MeshBuilder {
  pos: number[];
  norm: number[];
  uv: number[];
  idx: number[];
}

function createBuilder(): MeshBuilder {
  return { pos: [], norm: [], uv: [], idx: [] };
}

interface BoxOpts {
  cx: number;
  cy: number;
  cz: number;
  w: number;
  h: number;
  d: number;
  u: number;
  v: number;
  tw: number;
  th: number;
  inflate?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  px?: number;
  py?: number;
  pz?: number;
  uw?: number;
  uh?: number;
  ud?: number;
}

function rotatePoint(
  x: number,
  y: number,
  z: number,
  px: number,
  py: number,
  pz: number,
  rx: number,
  ry: number,
  rz: number,
): [number, number, number] {
  let dx = x - px;
  let dy = y - py;
  let dz = z - pz;
  if (rx) {
    const c = Math.cos(rx);
    const s = Math.sin(rx);
    const ny = dy * c - dz * s;
    const nz = dy * s + dz * c;
    dy = ny;
    dz = nz;
  }
  if (ry) {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    const nx = dx * c + dz * s;
    const nz = -dx * s + dz * c;
    dx = nx;
    dz = nz;
  }
  if (rz) {
    const c = Math.cos(rz);
    const s = Math.sin(rz);
    const nx = dx * c - dy * s;
    const ny = dx * s + dy * c;
    dx = nx;
    dy = ny;
  }
  return [dx + px, dy + py, dz + pz];
}

function addMcBox(b: MeshBuilder, o: BoxOpts): void {
  const inf = o.inflate ?? 0;
  const hw = o.w / 2 + inf;
  const hh = o.h / 2 + inf;
  const hd = o.d / 2 + inf;
  const x0 = o.cx - hw;
  const x1 = o.cx + hw;
  const y0 = o.cy - hh;
  const y1 = o.cy + hh;
  const z0 = o.cz - hd;
  const z1 = o.cz + hd;

  const uw = o.uw ?? o.w;
  const uh = o.uh ?? o.h;
  const ud = o.ud ?? o.d;
  const { u, v, tw, th } = o;

  const rx = o.rx ?? 0;
  const ry = o.ry ?? 0;
  const rz = o.rz ?? 0;
  const px = o.px ?? o.cx;
  const py = o.py ?? o.cy;
  const pz = o.pz ?? o.cz;

  const faces: Array<{
    verts: [number, number, number][];
    norm: [number, number, number];
    uvRect: [number, number, number, number];
  }> = [
    {
      verts: [[x0, y1, z1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1]],
      norm: [0, 0, 1],
      uvRect: [u + ud, v + ud, u + ud + uw, v + ud + uh],
    },
    {
      verts: [[x1, y1, z0], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0]],
      norm: [0, 0, -1],
      uvRect: [u + ud + uw + ud, v + ud, u + ud + uw + ud + uw, v + ud + uh],
    },
    {
      verts: [[x1, y1, z1], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0]],
      norm: [1, 0, 0],
      uvRect: [u + ud + uw, v + ud, u + ud + uw + ud, v + ud + uh],
    },
    {
      verts: [[x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]],
      norm: [-1, 0, 0],
      uvRect: [u, v + ud, u + ud, v + ud + uh],
    },
    {
      verts: [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]],
      norm: [0, 1, 0],
      uvRect: [u + ud, v, u + ud + uw, v + ud],
    },
    {
      verts: [[x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]],
      norm: [0, -1, 0],
      uvRect: [u + ud + uw, v + ud, u + ud + uw + uw, v],
    },
  ];

  for (const f of faces) {
    const base = b.pos.length / 3;
    const [rnX, rnY, rnZ] = rotatePoint(f.norm[0], f.norm[1], f.norm[2], 0, 0, 0, rx, ry, rz);
    const [u0, v0, u1, v1] = f.uvRect;
    const uvs: [number, number][] = [
      [u0 / tw, v0 / th],
      [u0 / tw, v1 / th],
      [u1 / tw, v1 / th],
      [u1 / tw, v0 / th],
    ];
    for (let i = 0; i < 4; i++) {
      const [vx, vy, vz] = rotatePoint(f.verts[i][0], f.verts[i][1], f.verts[i][2], px, py, pz, rx, ry, rz);
      b.pos.push(vx, vy, vz);
      b.norm.push(rnX, rnY, rnZ);
      b.uv.push(uvs[i][0], uvs[i][1]);
    }
    b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
}

// ---------------------------------------------------------------------------
// 17 种生物几何体构建器
// ---------------------------------------------------------------------------
interface MobMeshSpec {
  body: MeshBuilder;
  camDist: number;
  centerY: number;
  humanoidArmor?: boolean;
  armorScale?: number;
  handAnchor?: { x: number; y: number; z: number; rx: number };
}

function buildMobMesh(entity: MobEntityType, sizeProp: number | null): MobMeshSpec {
  const b = createBuilder();

  if (entity === "zombie" || entity === "husk" || entity === "drowned") {
    const sc = entity === "husk" ? 1.06 : 1.0;
    const tw = 64;
    const th = 64;
    addMcBox(b, { cx: 0, cy: 28 * sc, cz: 0, w: 8 * sc, h: 8 * sc, d: 8 * sc, u: 0, v: 0, tw, th, uw: 8, uh: 8, ud: 8 });
    if (entity === "drowned") {
      addMcBox(b, { cx: 0, cy: 28 * sc, cz: 0, w: 8 * sc, h: 8 * sc, d: 8 * sc, u: 32, v: 0, tw, th, uw: 8, uh: 8, ud: 8, inflate: 0.45 });
    }
    addMcBox(b, { cx: 0, cy: 18 * sc, cz: 0, w: 8 * sc, h: 12 * sc, d: 4 * sc, u: 16, v: 16, tw, th, uw: 8, uh: 12, ud: 4 });
    addMcBox(b, {
      cx: -6 * sc, cy: 18 * sc, cz: 0, w: 4 * sc, h: 12 * sc, d: 4 * sc,
      u: 40, v: 16, tw, th, uw: 4, uh: 12, ud: 4,
      px: -6 * sc, py: 22 * sc, pz: 0, rx: -1.35,
    });
    const leftArmU = entity === "drowned" ? 32 : 40;
    const leftArmV = entity === "drowned" ? 48 : 16;
    addMcBox(b, {
      cx: 6 * sc, cy: 18 * sc, cz: 0, w: 4 * sc, h: 12 * sc, d: 4 * sc,
      u: leftArmU, v: leftArmV, tw, th, uw: 4, uh: 12, ud: 4,
      px: 6 * sc, py: 22 * sc, pz: 0, rx: -1.35,
    });
    addMcBox(b, { cx: -2 * sc, cy: 6 * sc, cz: 0, w: 4 * sc, h: 12 * sc, d: 4 * sc, u: 0, v: 16, tw, th, uw: 4, uh: 12, ud: 4 });
    const leftLegU = entity === "drowned" ? 16 : 0;
    const leftLegV = entity === "drowned" ? 48 : 16;
    addMcBox(b, { cx: 2 * sc, cy: 6 * sc, cz: 0, w: 4 * sc, h: 12 * sc, d: 4 * sc, u: leftLegU, v: leftLegV, tw, th, uw: 4, uh: 12, ud: 4 });

    return {
      body: b,
      camDist: 56 * sc,
      centerY: 16 * sc,
      humanoidArmor: true,
      armorScale: sc,
      handAnchor: { x: -6 * sc, y: 21 * sc, z: 10 * sc, rx: -0.2 },
    };
  }

  if (entity === "skeleton" || entity === "wither_skeleton") {
    const sc = entity === "wither_skeleton" ? 1.2 : 1.0;
    const tw = 64;
    const th = 32;
    addMcBox(b, { cx: 0, cy: 28 * sc, cz: 0, w: 8 * sc, h: 8 * sc, d: 8 * sc, u: 0, v: 0, tw, th, uw: 8, uh: 8, ud: 8 });
    addMcBox(b, { cx: 0, cy: 18 * sc, cz: 0, w: 8 * sc, h: 12 * sc, d: 4 * sc, u: 16, v: 16, tw, th, uw: 8, uh: 12, ud: 4 });
    const armRx = entity === "skeleton" ? -1.35 : -0.45;
    addMcBox(b, {
      cx: -5 * sc, cy: 18 * sc, cz: 0, w: 2 * sc, h: 12 * sc, d: 2 * sc,
      u: 40, v: 16, tw, th, uw: 2, uh: 12, ud: 2,
      px: -5 * sc, py: 22 * sc, pz: 0, rx: armRx,
    });
    addMcBox(b, {
      cx: 5 * sc, cy: 18 * sc, cz: 0, w: 2 * sc, h: 12 * sc, d: 2 * sc,
      u: 40, v: 16, tw, th, uw: 2, uh: 12, ud: 2,
      px: 5 * sc, py: 22 * sc, pz: 0, rx: entity === "skeleton" ? -1.1 : 0.15,
    });
    addMcBox(b, { cx: -2 * sc, cy: 6 * sc, cz: 0, w: 2 * sc, h: 12 * sc, d: 2 * sc, u: 0, v: 16, tw, th, uw: 2, uh: 12, ud: 2 });
    addMcBox(b, { cx: 2 * sc, cy: 6 * sc, cz: 0, w: 2 * sc, h: 12 * sc, d: 2 * sc, u: 0, v: 16, tw, th, uw: 2, uh: 12, ud: 2 });

    return {
      body: b,
      camDist: 56 * sc,
      centerY: 16 * sc,
      humanoidArmor: true,
      armorScale: sc,
      handAnchor:
        entity === "skeleton"
          ? { x: -5 * sc, y: 21 * sc, z: 10 * sc, rx: -0.15 }
          : { x: -5 * sc, y: 15 * sc, z: 5 * sc, rx: -0.5 },
    };
  }

  if (entity === "spider" || entity === "cave_spider") {
    const sc = entity === "cave_spider" ? 0.72 : 1.0;
    const tw = 64;
    const th = 32;
    addMcBox(b, { cx: 0, cy: 9 * sc, cz: 8 * sc, w: 8 * sc, h: 8 * sc, d: 8 * sc, u: 32, v: 4, tw, th, uw: 8, uh: 8, ud: 8 });
    addMcBox(b, { cx: 0, cy: 9 * sc, cz: 1 * sc, w: 6 * sc, h: 6 * sc, d: 6 * sc, u: 0, v: 0, tw, th, uw: 6, uh: 6, ud: 6 });
    addMcBox(b, { cx: 0, cy: 9 * sc, cz: -8 * sc, w: 10 * sc, h: 8 * sc, d: 12 * sc, u: 0, v: 12, tw, th, uw: 10, uh: 8, ud: 12 });
    const yAngles = [0.7, 0.25, -0.25, -0.7];
    const zPos = [4, 2, 0, -2];
    for (let i = 0; i < 4; i++) {
      addMcBox(b, {
        cx: 11 * sc, cy: 8 * sc, cz: zPos[i] * sc, w: 16 * sc, h: 2 * sc, d: 2 * sc,
        u: 18, v: 0, tw, th, uw: 16, uh: 2, ud: 2,
        px: 3 * sc, py: 8 * sc, pz: zPos[i] * sc, rz: -0.45, ry: yAngles[i],
      });
      addMcBox(b, {
        cx: -11 * sc, cy: 8 * sc, cz: zPos[i] * sc, w: 16 * sc, h: 2 * sc, d: 2 * sc,
        u: 18, v: 0, tw, th, uw: 16, uh: 2, ud: 2,
        px: -3 * sc, py: 8 * sc, pz: zPos[i] * sc, rz: 0.45, ry: -yAngles[i],
      });
    }
    return { body: b, camDist: 44 * sc, centerY: 8 * sc };
  }

  if (entity === "blaze") {
    const tw = 64;
    const th = 32;
    // Head
    addMcBox(b, { cx: 0, cy: 25, cz: 0, w: 8, h: 8, d: 8, u: 0, v: 0, tw, th });
    // 12 rods: 上层火棒放在四角 (π/4) 且略低于头部，避免遮挡正脸
    const rings = [
      { r: 9.2, y: 18.5, offset: Math.PI / 4 },
      { r: 7.2, y: 12.5, offset: 0.35 },
      { r: 5.2, y: 6.5, offset: 1.15 },
    ];
    for (const ring of rings) {
      for (let i = 0; i < 4; i++) {
        const a = ring.offset + (i * Math.PI) / 2;
        addMcBox(b, {
          cx: Math.cos(a) * ring.r,
          cy: ring.y,
          cz: Math.sin(a) * ring.r,
          w: 2, h: 8, d: 2, u: 0, v: 16, tw, th,
        });
      }
    }
    return { body: b, camDist: 52, centerY: 16 };
  }

  if (entity === "magma_cube") {
    const tw = 64;
    const th = 32;
    const sc = sizeProp && sizeProp > 4 ? 1.35 : sizeProp === 1 ? 0.75 : 1.0;
    // Lava core
    addMcBox(b, { cx: 0, cy: 8 * sc, cz: 0, w: 8 * sc, h: 8 * sc, d: 8 * sc, u: 0, v: 16, tw, th, uw: 4, uh: 4, ud: 4 });
    // 官方 LavaSlimeModel 8 层切片从上到下排列 (i=0 顶层, i=2/3 眼睛层, i=7 底层)
    for (let i = 0; i < 8; i++) {
      const y = (15 - i * 2) * sc;
      const uOff = i === 2 || i === 3 ? 24 : 0;
      const vOff = i === 2 ? 10 : i === 3 ? 19 : i;
      addMcBox(b, {
        cx: 0, cy: y, cz: 0,
        w: 16 * sc, h: 2 * sc, d: 16 * sc,
        u: uOff, v: vOff, tw, th, uw: 8, uh: 1, ud: 8,
      });
    }
    return { body: b, camDist: 42 * sc, centerY: 8 * sc };
  }

  if (entity === "slime") {
    const tw = 64;
    const th = 32;
    const sc = sizeProp && sizeProp > 3 ? 1.3 : sizeProp === 0 ? 0.72 : 1.0;
    // Inner cube (u=0, v=16, 6x6x6)
    addMcBox(b, { cx: 0, cy: 8 * sc, cz: 0, w: 12 * sc, h: 12 * sc, d: 12 * sc, u: 0, v: 16, tw, th, uw: 6, uh: 6, ud: 6 });
    // Outer shell (u=0, v=0, 8x8x8) — 盘灵沼精为镂空像素外层，直接不透明裁剪渲染
    addMcBox(b, { cx: 0, cy: 8 * sc, cz: 0, w: 16 * sc, h: 16 * sc, d: 16 * sc, u: 0, v: 0, tw, th, uw: 8, uh: 8, ud: 8 });
    return { body: b, camDist: 40 * sc, centerY: 8 * sc };
  }

  if (entity === "ghast") {
    const tw = 64;
    const th = 32;
    // 盘灵恶魂贴图（金乌妖鸟）移除了触手 UV 区域，直接居中渲染 16x16x16 主体
    addMcBox(b, { cx: 0, cy: 12, cz: 0, w: 16, h: 16, d: 16, u: 0, v: 0, tw, th });
    return { body: b, camDist: 42, centerY: 12 };
  }

  if (entity === "creeper") {
    const tw = 64;
    const th = 32;
    addMcBox(b, { cx: 0, cy: 22, cz: 0, w: 8, h: 8, d: 8, u: 0, v: 0, tw, th });
    addMcBox(b, { cx: 0, cy: 12, cz: 0, w: 8, h: 12, d: 4, u: 16, v: 16, tw, th });
    addMcBox(b, { cx: -2, cy: 3, cz: 4, w: 4, h: 6, d: 4, u: 0, v: 16, tw, th });
    addMcBox(b, { cx: 2, cy: 3, cz: 4, w: 4, h: 6, d: 4, u: 0, v: 16, tw, th });
    addMcBox(b, { cx: -2, cy: 3, cz: -4, w: 4, h: 6, d: 4, u: 0, v: 16, tw, th });
    addMcBox(b, { cx: 2, cy: 3, cz: -4, w: 4, h: 6, d: 4, u: 0, v: 16, tw, th });
    return { body: b, camDist: 48, centerY: 13 };
  }

  if (entity === "endermite") {
    const tw = 64;
    const th = 32;
    const segs: [number, number, number, number, number, number][] = [
      [4, 3, 2, 4.5, 0, 0],
      [6, 4, 5, 1.0, 0, 5],
      [3, 3, 1, -2.0, 0, 14],
      [1, 2, 1, -3.5, 0, 18],
    ];
    for (const [w, h, d, cz, u, v] of segs) {
      addMcBox(b, { cx: 0, cy: h / 2, cz, w, h, d, u, v, tw, th });
    }
    return { body: b, camDist: 22, centerY: 2.5 };
  }

  if (entity === "rabbit") {
    const tw = 64;
    const th = 32;
    // Head + Nose + Ears
    addMcBox(b, { cx: 0, cy: 9.5, cz: 4.5, w: 5, h: 4, d: 5, u: 32, v: 0, tw, th });
    addMcBox(b, { cx: 0, cy: 9.0, cz: 7.2, w: 1, h: 1, d: 1, u: 32, v: 9, tw, th });
    addMcBox(b, { cx: -1.5, cy: 14.0, cz: 3.5, w: 2, h: 5, d: 1, u: 52, v: 0, tw, th, rz: -0.08 });
    addMcBox(b, { cx: 1.5, cy: 14.0, cz: 3.5, w: 2, h: 5, d: 1, u: 58, v: 0, tw, th, rz: 0.08 });
    // Tilted body + Tail
    addMcBox(b, { cx: 0, cy: 6.2, cz: -1.0, w: 6, h: 5, d: 10, u: 0, v: 0, tw, th, rx: -0.32 });
    addMcBox(b, { cx: 0, cy: 5.5, cz: -6.5, w: 3, h: 3, d: 2, u: 52, v: 6, tw, th });
    // Front legs & rear haunches
    addMcBox(b, { cx: -2.2, cy: 3.5, cz: 2.8, w: 2, h: 7, d: 2, u: 0, v: 15, tw, th, rx: -0.15 });
    addMcBox(b, { cx: 2.2, cy: 3.5, cz: 2.8, w: 2, h: 7, d: 2, u: 8, v: 15, tw, th, rx: -0.15 });
    addMcBox(b, { cx: -2.5, cy: 2.5, cz: -3.5, w: 2, h: 4, d: 5, u: 16, v: 15, tw, th });
    addMcBox(b, { cx: 2.5, cy: 2.5, cz: -3.5, w: 2, h: 4, d: 5, u: 30, v: 15, tw, th });
    return { body: b, camDist: 30, centerY: 7.5 };
  }

  if (entity === "silverfish") {
    const tw = 64;
    const th = 32;
    const segs: [number, number, number, number, number, number][] = [
      [3, 2, 2, 7.5, 0, 0],
      [4, 3, 2, 5.5, 0, 4],
      [6, 4, 3, 3.0, 0, 9],
      [3, 3, 3, 0.0, 0, 16],
      [2, 2, 3, -3.0, 0, 22],
      [2, 1, 2, -5.5, 11, 0],
      [1, 1, 2, -7.5, 13, 4],
    ];
    for (const [w, h, d, cz, u, v] of segs) {
      addMcBox(b, { cx: 0, cy: h / 2, cz, w, h, d, u, v, tw, th });
    }
    addMcBox(b, { cx: 0, cy: 4, cz: 3, w: 10, h: 8, d: 3, u: 20, v: 0, tw, th });
    addMcBox(b, { cx: 0, cy: 2.5, cz: -3, w: 6, h: 4, d: 3, u: 20, v: 11, tw, th });
    return { body: b, camDist: 30, centerY: 3.5 };
  }

  if (entity === "guardian" || entity === "elder_guardian") {
    const sc = entity === "elder_guardian" ? 1.25 : 1.0;
    const tw = 64;
    const th = 64;
    addMcBox(b, { cx: 0, cy: 12 * sc, cz: 0, w: 12 * sc, h: 12 * sc, d: 16 * sc, u: 0, v: 0, tw, th, uw: 12, uh: 12, ud: 16 });
    addMcBox(b, { cx: -7 * sc, cy: 12 * sc, cz: 0, w: 2 * sc, h: 12 * sc, d: 12 * sc, u: 0, v: 28, tw, th, uw: 2, uh: 12, ud: 12 });
    addMcBox(b, { cx: 7 * sc, cy: 12 * sc, cz: 0, w: 2 * sc, h: 12 * sc, d: 12 * sc, u: 0, v: 28, tw, th, uw: 2, uh: 12, ud: 12, ry: Math.PI });
    addMcBox(b, { cx: 0, cy: 19 * sc, cz: 0, w: 12 * sc, h: 2 * sc, d: 12 * sc, u: 16, v: 40, tw, th, uw: 12, uh: 2, ud: 12 });
    addMcBox(b, { cx: 0, cy: 5 * sc, cz: 0, w: 12 * sc, h: 2 * sc, d: 12 * sc, u: 16, v: 40, tw, th, uw: 12, uh: 2, ud: 12 });
    addMcBox(b, { cx: 0, cy: 12 * sc, cz: 8.2 * sc, w: 2 * sc, h: 2 * sc, d: 1 * sc, u: 8, v: 0, tw, th, uw: 2, uh: 2, ud: 1 });
    addMcBox(b, { cx: 0, cy: 12 * sc, cz: -11 * sc, w: 4 * sc, h: 4 * sc, d: 8 * sc, u: 40, v: 0, tw, th, uw: 4, uh: 4, ud: 8 });
    addMcBox(b, { cx: 0, cy: 12 * sc, cz: -17.5 * sc, w: 3 * sc, h: 3 * sc, d: 7 * sc, u: 0, v: 54, tw, th, uw: 3, uh: 3, ud: 7 });
    addMcBox(b, { cx: 0, cy: 12 * sc, cz: -23 * sc, w: 2 * sc, h: 2 * sc, d: 6 * sc, u: 41, v: 32, tw, th, uw: 2, uh: 2, ud: 6 });
    addMcBox(b, { cx: 0, cy: 12 * sc, cz: -28 * sc, w: 1 * sc, h: 9 * sc, d: 9 * sc, u: 25, v: 19, tw, th, uw: 1, uh: 9, ud: 9 });
    const spikes: [number, number, number, number, number][] = [
      [0, 20.5, 6.5, 0.785, 0], [0, 20.5, -6.5, -0.785, 0],
      [0, 3.5, 6.5, -0.785, 0], [0, 3.5, -6.5, 0.785, 0],
      [8.5, 20.5, 0, 0, -0.785], [-8.5, 20.5, 0, 0, 0.785],
      [8.5, 3.5, 0, 0, 0.785], [-8.5, 3.5, 0, 0, -0.785],
      [8.5, 12, 6.5, 1.57, -0.785], [-8.5, 12, 6.5, 1.57, 0.785],
      [8.5, 12, -6.5, -1.57, -0.785], [-8.5, 12, -6.5, -1.57, 0.785],
    ];
    for (const [sx, sy, sz, rx, rz] of spikes) {
      addMcBox(b, {
        cx: sx * sc, cy: sy * sc, cz: sz * sc,
        w: 2 * sc, h: 7 * sc, d: 2 * sc,
        u: 0, v: 0, tw, th, uw: 2, uh: 9, ud: 2, rx, rz,
      });
    }
    return { body: b, camDist: 56 * sc, centerY: 12 * sc };
  }

  // Wither
  const tw = 64;
  const th = 64;
  addMcBox(b, { cx: 0, cy: 28, cz: 0, w: 8, h: 8, d: 8, u: 0, v: 0, tw, th });
  addMcBox(b, { cx: -9, cy: 25, cz: 0, w: 6, h: 6, d: 6, u: 32, v: 0, tw, th });
  addMcBox(b, { cx: 9, cy: 25, cz: 0, w: 6, h: 6, d: 6, u: 32, v: 0, tw, th });
  addMcBox(b, { cx: 0, cy: 22, cz: 0, w: 20, h: 3, d: 3, u: 0, v: 16, tw, th });
  addMcBox(b, { cx: 0, cy: 15, cz: 0, w: 3, h: 12, d: 3, u: 0, v: 22, tw, th });
  for (let i = 0; i < 3; i++) {
    addMcBox(b, { cx: 0, cy: 19 - i * 3, cz: 1, w: 11, h: 2, d: 2, u: 24, v: 22, tw, th });
  }
  addMcBox(b, { cx: 0, cy: 7, cz: -1.5, w: 3, h: 6, d: 3, u: 12, v: 22, tw, th, rx: 0.35 });
  return { body: b, camDist: 56, centerY: 18 };
}

function buildArmorLayerMesh(
  layer: 1 | 2,
  slots: Array<"head" | "chest" | "legs" | "feet">,
  sc: number,
  armRx: number,
): MeshBuilder {
  const b = createBuilder();
  const tw = 64;
  const th = 32;
  if (layer === 1) {
    if (slots.includes("head")) {
      addMcBox(b, { cx: 0, cy: 28 * sc, cz: 0, w: 8 * sc, h: 8 * sc, d: 8 * sc, u: 0, v: 0, tw, th, uw: 8, uh: 8, ud: 8, inflate: 0.65 * sc });
    }
    if (slots.includes("chest")) {
      addMcBox(b, { cx: 0, cy: 18 * sc, cz: 0, w: 8 * sc, h: 12 * sc, d: 4 * sc, u: 16, v: 16, tw, th, uw: 8, uh: 12, ud: 4, inflate: 0.65 * sc });
      addMcBox(b, {
        cx: -6 * sc, cy: 18 * sc, cz: 0, w: 4 * sc, h: 12 * sc, d: 4 * sc,
        u: 40, v: 16, tw, th, uw: 4, uh: 12, ud: 4, inflate: 0.55 * sc,
        px: -6 * sc, py: 22 * sc, pz: 0, rx: armRx,
      });
      addMcBox(b, {
        cx: 6 * sc, cy: 18 * sc, cz: 0, w: 4 * sc, h: 12 * sc, d: 4 * sc,
        u: 40, v: 16, tw, th, uw: 4, uh: 12, ud: 4, inflate: 0.55 * sc,
        px: 6 * sc, py: 22 * sc, pz: 0, rx: armRx,
      });
    }
    if (slots.includes("feet")) {
      addMcBox(b, { cx: -2 * sc, cy: 4 * sc, cz: 0, w: 4 * sc, h: 8 * sc, d: 4 * sc, u: 0, v: 20, tw, th, uw: 4, uh: 8, ud: 4, inflate: 0.65 * sc });
      addMcBox(b, { cx: 2 * sc, cy: 4 * sc, cz: 0, w: 4 * sc, h: 8 * sc, d: 4 * sc, u: 0, v: 20, tw, th, uw: 4, uh: 8, ud: 4, inflate: 0.65 * sc });
    }
  } else if (slots.includes("legs")) {
    addMcBox(b, { cx: 0, cy: 14 * sc, cz: 0, w: 8 * sc, h: 4 * sc, d: 4 * sc, u: 16, v: 24, tw, th, uw: 8, uh: 4, ud: 4, inflate: 0.4 * sc });
    addMcBox(b, { cx: -2 * sc, cy: 6 * sc, cz: 0, w: 4 * sc, h: 12 * sc, d: 4 * sc, u: 0, v: 16, tw, th, uw: 4, uh: 12, ud: 4, inflate: 0.4 * sc });
    addMcBox(b, { cx: 2 * sc, cy: 6 * sc, cz: 0, w: 4 * sc, h: 12 * sc, d: 4 * sc, u: 0, v: 16, tw, th, uw: 4, uh: 12, ud: 4, inflate: 0.4 * sc });
  }
  return b;
}

function buildWeaponMesh(
  img: HTMLImageElement,
  weaponId: string,
  anchor: { x: number; y: number; z: number; rx: number },
): MeshBuilder {
  const b = createBuilder();
  const gridW = Math.min(32, Math.max(8, img.naturalWidth || 16));
  const gridH = Math.min(32, Math.max(8, img.naturalHeight || 16));
  const cv = document.createElement("canvas");
  cv.width = gridW;
  cv.height = gridH;
  const ctx = cv.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0, gridW, gridH);
  const data = ctx.getImageData(0, 0, gridW, gridH).data;
  const isOpaque = (px: number, py: number): boolean => {
    if (px < 0 || py < 0 || px >= gridW || py >= gridH) return false;
    return data[(py * gridW + px) * 4 + 3] >= 120;
  };

  const isBow = weaponId === "bow";
  const toWorld = (u: number, v: number, d: number): [number, number, number] => {
    const ly = 1 - v;
    if (isBow) {
      const scale = 13.5;
      const thick = 0.85;
      const dx = (u - 0.42) * scale;
      const dy = (ly - 0.58) * scale;
      const z = (-dx + dy) * 0.7071;
      const y = (dx + dy) * 0.7071;
      return [anchor.x + d * thick, anchor.y + y, anchor.z + 1.2 + z];
    }
    const scale = 13.2;
    const thick = 0.85;
    const piv = 0.2;
    const lx = (u - piv) * scale;
    const lyy = (ly - piv) * scale;
    const zRaw = lyy;
    const yRaw = lx;
    const pitchAng = 0.22;
    const z = zRaw * Math.cos(pitchAng) + yRaw * Math.sin(pitchAng);
    const y = -zRaw * Math.sin(pitchAng) + yRaw * Math.cos(pitchAng);
    return [anchor.x + d * thick, anchor.y - 0.8 + y, anchor.z - 0.6 + z];
  };

  const pushQuad = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number],
    uv0: [number, number],
    uv1: [number, number],
    uv2: [number, number],
    uv3: [number, number],
    norm: [number, number, number],
  ): void => {
    const base = b.pos.length / 3;
    const pts = [p0, p1, p2, p3];
    const uvs = [uv0, uv1, uv2, uv3];
    for (let i = 0; i < 4; i++) {
      b.pos.push(pts[i][0], pts[i][1], pts[i][2]);
      b.norm.push(norm[0], norm[1], norm[2]);
      b.uv.push(uvs[i][0], uvs[i][1]);
    }
    b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  pushQuad(toWorld(0, 0, 0.5), toWorld(0, 1, 0.5), toWorld(1, 1, 0.5), toWorld(1, 0, 0.5), [0, 0], [0, 1], [1, 1], [1, 0], [1, 0, 0]);
  pushQuad(toWorld(1, 0, -0.5), toWorld(1, 1, -0.5), toWorld(0, 1, -0.5), toWorld(0, 0, -0.5), [1, 0], [1, 1], [0, 1], [0, 0], [-1, 0, 0]);

  for (let py = 0; py < gridH; py++) {
    for (let px = 0; px < gridW; px++) {
      if (!isOpaque(px, py)) continue;
      const u0 = px / gridW;
      const u1 = (px + 1) / gridW;
      const v0 = py / gridH;
      const v1 = (py + 1) / gridH;
      const uvC: [number, number] = [(px + 0.5) / gridW, (py + 0.5) / gridH];

      if (!isOpaque(px, py - 1)) {
        pushQuad(toWorld(u0, v0, -0.5), toWorld(u0, v0, 0.5), toWorld(u1, v0, 0.5), toWorld(u1, v0, -0.5), uvC, uvC, uvC, uvC, [0, 1, 0]);
      }
      if (!isOpaque(px, py + 1)) {
        pushQuad(toWorld(u0, v1, 0.5), toWorld(u0, v1, -0.5), toWorld(u1, v1, -0.5), toWorld(u1, v1, 0.5), uvC, uvC, uvC, uvC, [0, -1, 0]);
      }
      if (!isOpaque(px - 1, py)) {
        pushQuad(toWorld(u0, v0, -0.5), toWorld(u0, v1, -0.5), toWorld(u0, v1, 0.5), toWorld(u0, v0, 0.5), uvC, uvC, uvC, uvC, [0, 0, -1]);
      }
      if (!isOpaque(px + 1, py)) {
        pushQuad(toWorld(u1, v0, 0.5), toWorld(u1, v1, 0.5), toWorld(u1, v1, -0.5), toWorld(u1, v0, -0.5), uvC, uvC, uvC, uvC, [0, 0, 1]);
      }
    }
  }
  return b;
}

function makeCreeperCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 32;
  const ctx = c.getContext("2d")!;
  const greens = ["#4ca63c", "#58b646", "#3d8d30", "#68c754", "#2f7424"];
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 64; x++) {
      ctx.fillStyle = greens[(x * 37 + y * 17) % greens.length];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.fillStyle = "#111111";
  ctx.fillRect(9, 10, 2, 2);
  ctx.fillRect(13, 10, 2, 2);
  ctx.fillRect(11, 12, 2, 3);
  ctx.fillRect(10, 13, 1, 3);
  ctx.fillRect(13, 13, 1, 3);
  return c;
}

// ---------------------------------------------------------------------------
// 贴图加载缓存与皮革染色
// ---------------------------------------------------------------------------
const imgCache = new Map<string, Promise<HTMLImageElement>>();

function buildBlockHeadMesh(sc: number): MeshBuilder {
  const b = createBuilder();
  const s = 8.8 * sc;
  const hs = s / 2;
  const cy = 28 * sc;
  const x0 = -hs;
  const x1 = hs;
  const y0 = cy - hs;
  const y1 = cy + hs;
  const z0 = -hs;
  const z1 = hs;
  const faces: Array<{ verts: [number, number, number][]; norm: [number, number, number] }> = [
    { verts: [[x0, y1, z1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1]], norm: [0, 0, 1] },
    { verts: [[x1, y1, z0], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0]], norm: [0, 0, -1] },
    { verts: [[x1, y1, z1], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0]], norm: [1, 0, 0] },
    { verts: [[x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]], norm: [-1, 0, 0] },
    { verts: [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], norm: [0, 1, 0] },
    { verts: [[x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]], norm: [0, -1, 0] },
  ];
  const uvs: [number, number][] = [[0, 0], [0, 1], [1, 1], [1, 0]];
  for (const f of faces) {
    const base = b.pos.length / 3;
    for (let i = 0; i < 4; i++) {
      b.pos.push(f.verts[i][0], f.verts[i][1], f.verts[i][2]);
      b.norm.push(f.norm[0], f.norm[1], f.norm[2]);
      b.uv.push(uvs[i][0], uvs[i][1]);
    }
    b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  return b;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  const cached = imgCache.get(url);
  if (cached) return cached;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => {
      imgCache.delete(url);
      reject(new Error(`贴图加载失败: ${url}`));
    };
    img.src = url;
  });
  imgCache.set(url, p);
  return p;
}

function tintLeatherCanvas(baseImg: HTMLImageElement, overlayImg: HTMLImageElement | null, hex: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = baseImg.width;
  c.height = baseImg.height;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(baseImg, 0, 0);
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) || 160;
  const g = parseInt(clean.slice(2, 4), 16) || 101;
  const b = parseInt(clean.slice(4, 6), 16) || 64;
  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] > 0) {
      d[i] = Math.round((d[i] * r) / 255);
      d[i + 1] = Math.round((d[i + 1] * g) / 255);
      d[i + 2] = Math.round((d[i + 2] * b) / 255);
    }
  }
  ctx.putImageData(imgData, 0, 0);
  if (overlayImg) ctx.drawImage(overlayImg, 0, 0);
  return c;
}

// ---------------------------------------------------------------------------
// 着色器与渲染层准备
// ---------------------------------------------------------------------------
const VS_SRC = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute vec2 aUv;
uniform mat4 uMvp;
uniform mat4 uModel;
varying vec3 vNorm;
varying vec2 vUv;
void main() {
  vNorm = mat3(uModel) * aNorm;
  vUv = aUv;
  gl_Position = uMvp * vec4(aPos, 1.0);
}`;

const FS_SRC = `
precision mediump float;
uniform sampler2D uTex;
uniform float uAlpha;
varying vec3 vNorm;
varying vec2 vUv;
void main() {
  vec4 col = texture2D(uTex, vUv);
  if (col.a < 0.1) discard;
  vec3 n = normalize(vNorm);
  float diff = max(dot(n, normalize(vec3(0.55, 0.85, 0.65))), 0.0);
  float fill = max(dot(n, normalize(vec3(-0.5, -0.3, -0.4))), 0.0) * 0.25;
  float light = 0.56 + diff * 0.48 + fill;
  gl_FragColor = vec4(col.rgb * light, col.a * uAlpha);
}`;

interface PreparedLayer {
  mesh: MeshBuilder;
  texSrc: HTMLImageElement | HTMLCanvasElement;
  alpha: number;
}

async function prepareLayers(): Promise<{ spec: MobMeshSpec; layers: PreparedLayer[] }> {
  const spec = buildMobMesh(props.entity, props.size);
  const layers: PreparedLayer[] = [];

  const bodySrc: HTMLImageElement | HTMLCanvasElement =
    props.entity === "creeper" ? makeCreeperCanvas() : await loadImage(ENTITY_TEX[props.entity]!);
  layers.push({ mesh: spec.body, texSrc: bodySrc, alpha: 1.0 });

  if (spec.humanoidArmor && props.armorVisual) {
    const sc = spec.armorScale ?? 1.0;
    const armRx = props.entity === "wither_skeleton" ? -0.45 : -1.35;
    const slots = ["head", "chest", "legs", "feet"] as const;
    for (const slot of slots) {
      const av = props.armorVisual[slot];
      if (!av) continue;
      if (slot === "head" && av.item && BLOCK_HEAD_TEX[av.item]) {
        try {
          const blkImg = await loadImage(BLOCK_HEAD_TEX[av.item]);
          layers.push({ mesh: buildBlockHeadMesh(sc), texSrc: blkImg, alpha: 1.0 });
        } catch {
          // non-fatal
        }
        continue;
      }
      if (!av.material) continue;
      const mat = av.material === "netherite" ? "diamond" : av.material === "turtle" ? "iron" : av.material;
      const layer: 1 | 2 = slot === "legs" ? 2 : 1;
      try {
        const baseImg = await loadImage(`/assets/panling/minecraft/textures/models/armor/${mat}_layer_${layer}.png`);
        let texSrc: HTMLImageElement | HTMLCanvasElement = baseImg;
        if (mat === "leather") {
          const ovImg = await loadImage(`/assets/panling/minecraft/textures/models/armor/leather_layer_${layer}_overlay.png`).catch(() => null);
          texSrc = tintLeatherCanvas(baseImg, ovImg, av.tint || "#A06540");
        }
        layers.push({ mesh: buildArmorLayerMesh(layer, [slot], sc, armRx), texSrc, alpha: 1.0 });
      } catch {
        // non-fatal
      }
    }
  }

  if (spec.handAnchor && props.weapon?.id && WEAPON_TEX[props.weapon.id]) {
    try {
      const wImg = await loadImage(WEAPON_TEX[props.weapon.id]);
      layers.push({ mesh: buildWeaponMesh(wImg, props.weapon.id, spec.handAnchor), texSrc: wImg, alpha: 1.0 });
    } catch {
      // non-fatal
    }
  }

  return { spec, layers };
}

// ---------------------------------------------------------------------------
// 共享离屏 WebGL 快照渲染器（全页共用 1 个上下文，0 上下文泄漏，杜绝 ☹）
// ---------------------------------------------------------------------------
let sharedSnapCanvas: HTMLCanvasElement | null = null;
let sharedSnapGl: WebGLRenderingContext | null = null;
let sharedSnapProg: WebGLProgram | null = null;
let snapQueue: Promise<void> = Promise.resolve();

function getSharedSnapshotGl(w: number, h: number): {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  prog: WebGLProgram;
} | null {
  if (!sharedSnapCanvas || !sharedSnapGl || sharedSnapGl.isContextLost()) {
    sharedSnapCanvas = document.createElement("canvas");
    sharedSnapGl = sharedSnapCanvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    if (!sharedSnapGl) return null;
    const gl = sharedSnapGl;
    const vs = gl.createShader(gl.VERTEX_SHADER)!;
    gl.shaderSource(vs, VS_SRC);
    gl.compileShader(vs);
    const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
    gl.shaderSource(fs, FS_SRC);
    gl.compileShader(fs);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    sharedSnapProg = prog;
  }
  if (sharedSnapCanvas.width !== w || sharedSnapCanvas.height !== h) {
    sharedSnapCanvas.width = w;
    sharedSnapCanvas.height = h;
  }
  return { canvas: sharedSnapCanvas, gl: sharedSnapGl, prog: sharedSnapProg! };
}

function drawLayersOnce(
  gl: WebGLRenderingContext,
  prog: WebGLProgram,
  widthPx: number,
  heightPx: number,
  spec: MobMeshSpec,
  layers: PreparedLayer[],
  curYaw: number,
  curPitch: number,
  curZoom: number,
  bob: number,
): void {
  const aPos = gl.getAttribLocation(prog, "aPos");
  const aNorm = gl.getAttribLocation(prog, "aNorm");
  const aUv = gl.getAttribLocation(prog, "aUv");
  const uMvp = gl.getUniformLocation(prog, "uMvp");
  const uModel = gl.getUniformLocation(prog, "uModel");
  const uTex = gl.getUniformLocation(prog, "uTex");
  const uAlpha = gl.getUniformLocation(prog, "uAlpha");

  gl.viewport(0, 0, widthPx, heightPx);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const aspect = widthPx / heightPx;
  const proj = mat4Perspective(0.62, aspect, 0.5, 400);
  const view = mat4Translate(0, 0, -(spec.camDist / curZoom));
  const model = mat4Multiply(
    mat4RotateX(curPitch),
    mat4Multiply(mat4RotateY(curYaw), mat4Translate(0, -spec.centerY + bob, 0)),
  );
  const mvp = mat4Multiply(proj, mat4Multiply(view, model));

  gl.useProgram(prog);
  gl.uniformMatrix4fv(uMvp, false, mvp);
  gl.uniformMatrix4fv(uModel, false, model);
  gl.uniform1i(uTex, 0);

  for (const layer of layers) {
    const mb = layer.mesh;
    if (!mb.idx.length) continue;
    const posBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mb.pos), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

    const normBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mb.norm), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(aNorm);
    gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);

    const uvBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mb.uv), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

    const idxBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mb.idx), gl.STATIC_DRAW);

    const tex = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer.texSrc);

    gl.uniform1f(uAlpha, layer.alpha);
    gl.drawElements(gl.TRIANGLES, mb.idx.length, gl.UNSIGNED_SHORT, 0);

    gl.deleteBuffer(posBuf);
    gl.deleteBuffer(normBuf);
    gl.deleteBuffer(uvBuf);
    gl.deleteBuffer(idxBuf);
    gl.deleteTexture(tex);
  }
}

async function renderStaticSnapshot(): Promise<void> {
  isLoading.value = true;
  let prepared: { spec: MobMeshSpec; layers: PreparedLayer[] };
  try {
    prepared = await prepareLayers();
  } catch (err) {
    if (!unmounted) {
      fatalError.value = err instanceof Error ? err.message : "贴图加载失败";
      isLoading.value = false;
    }
    return;
  }
  if (unmounted) return;

  const task = snapQueue.then(() => {
    if (unmounted) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(props.width * dpr);
    const h = Math.round(props.height * dpr);
    const ctx = getSharedSnapshotGl(w, h);
    if (!ctx) {
      fatalError.value = "当前浏览器不支持 WebGL";
      isLoading.value = false;
      return;
    }
    drawLayersOnce(ctx.gl, ctx.prog, w, h, prepared.spec, prepared.layers, yaw, pitch, zoom, 0);
    try {
      snapshotUrl.value = ctx.canvas.toDataURL("image/png");
    } catch {
      fatalError.value = "渲染快照失败";
    }
    isLoading.value = false;
  });
  snapQueue = task.catch(() => {});
  await task;
}

// ---------------------------------------------------------------------------
// 交互态实时 WebGL 画布（仅拖拽/缩放/旋转时挂载，空闲 1.8s 自动拍快照并释放）
// ---------------------------------------------------------------------------
interface DrawCall {
  posBuf: WebGLBuffer;
  normBuf: WebGLBuffer;
  uvBuf: WebGLBuffer;
  idxBuf: WebGLBuffer;
  count: number;
  tex: WebGLTexture;
  alpha: number;
}

let liveGlInitPromise: Promise<void> | null = null;

async function ensureLiveGl(): Promise<void> {
  if (glCleanup) return;
  if (liveGlInitPromise) return liveGlInitPromise;
  const run = async () => {
    liveGlMounted.value = true;
    await nextTick();
    if (unmounted) return;

  const canvas = canvasRef.value;
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(props.width * dpr);
  canvas.height = Math.round(props.height * dpr);

  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, preserveDrawingBuffer: true });
  if (!gl || gl.isContextLost()) {
    liveGlMounted.value = false;
    return;
  }

  let disposed = false;
  let prepared: { spec: MobMeshSpec; layers: PreparedLayer[] };
  try {
    prepared = await prepareLayers();
  } catch {
    liveGlMounted.value = false;
    return;
  }
  if (disposed || unmounted) return;

  const compile = (type: number, src: string): WebGLShader => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, VS_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FS_SRC);
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const aPos = gl.getAttribLocation(prog, "aPos");
  const aNorm = gl.getAttribLocation(prog, "aNorm");
  const aUv = gl.getAttribLocation(prog, "aUv");
  const uMvp = gl.getUniformLocation(prog, "uMvp");
  const uModel = gl.getUniformLocation(prog, "uModel");
  const uTex = gl.getUniformLocation(prog, "uTex");
  const uAlpha = gl.getUniformLocation(prog, "uAlpha");

  const draws: DrawCall[] = [];
  for (const layer of prepared.layers) {
    const mb = layer.mesh;
    if (!mb.idx.length) continue;
    const posBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mb.pos), gl.STATIC_DRAW);

    const normBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mb.norm), gl.STATIC_DRAW);

    const uvBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mb.uv), gl.STATIC_DRAW);

    const idxBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mb.idx), gl.STATIC_DRAW);

    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer.texSrc);

    draws.push({ posBuf, normBuf, uvBuf, idxBuf, count: mb.idx.length, tex, alpha: layer.alpha });
  }

  const renderFrame = (ts?: number) => {
    if (disposed) return;
    if (typeof ts === "number" && effectiveAutoRotate.value && !isDragging.value && isVisible) {
      yaw += 0.009;
      animTime = ts * 0.002;
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const aspect = canvas.width / canvas.height;
    const proj = mat4Perspective(0.62, aspect, 0.5, 400);
    const bob =
      effectiveAutoRotate.value && (props.entity === "blaze" || props.entity === "ghast" || props.entity === "wither")
        ? Math.sin(animTime * 1.5) * 0.9
        : 0;
    const view = mat4Translate(0, 0, -(prepared.spec.camDist / zoom));
    const model = mat4Multiply(
      mat4RotateX(pitch),
      mat4Multiply(mat4RotateY(yaw), mat4Translate(0, -prepared.spec.centerY + bob, 0)),
    );
    const mvp = mat4Multiply(proj, mat4Multiply(view, model));

    gl.useProgram(prog);
    gl.uniformMatrix4fv(uMvp, false, mvp);
    gl.uniformMatrix4fv(uModel, false, model);
    gl.uniform1i(uTex, 0);

    for (const d of draws) {
      gl.uniform1f(uAlpha, d.alpha);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, d.tex);

      gl.bindBuffer(gl.ARRAY_BUFFER, d.posBuf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, d.normBuf);
      gl.enableVertexAttribArray(aNorm);
      gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, d.uvBuf);
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, d.idxBuf);
      gl.drawElements(gl.TRIANGLES, d.count, gl.UNSIGNED_SHORT, 0);
    }

    if (effectiveAutoRotate.value && isVisible && !disposed) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = 0;
    }
  };

  requestRedraw = () => {
    if (disposed) return;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(renderFrame);
  };

  renderFrame(performance.now());

  glCleanup = () => {
    if (disposed) return;
    disposed = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    try {
      snapshotUrl.value = canvas.toDataURL("image/png");
    } catch {
      // ignore
    }
    for (const d of draws) {
      gl.deleteBuffer(d.posBuf);
      gl.deleteBuffer(d.normBuf);
      gl.deleteBuffer(d.uvBuf);
      gl.deleteBuffer(d.idxBuf);
      gl.deleteTexture(d.tex);
    }
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    glCleanup = null;
    requestRedraw = null;
  };
  };
  liveGlInitPromise = run().finally(() => {
    liveGlInitPromise = null;
  });
  return liveGlInitPromise;
}

function disposeLiveGl(unmountCanvas: boolean): void {
  if (idleReleaseTimer) {
    clearTimeout(idleReleaseTimer);
    idleReleaseTimer = null;
  }
  glCleanup?.();
  if (unmountCanvas && liveGlMounted.value) {
    liveGlMounted.value = false;
    // 下次交互挂载全新 canvas DOM，绝不复用已 loseContext 的旧节点
    canvasKey.value += 1;
  }
}

async function onPointerDown(e: PointerEvent): Promise<void> {
  isDragging.value = true;
  lastX = e.clientX;
  lastY = e.clientY;
  (e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId);
  if (idleReleaseTimer) clearTimeout(idleReleaseTimer);
  await ensureLiveGl();
}

function onPointerMove(e: PointerEvent): void {
  if (!isDragging.value) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;
  yaw += dx * 0.012;
  pitch = Math.max(-1.1, Math.min(1.1, pitch + dy * 0.012));
  requestRedraw?.();
}

function onPointerUp(e: PointerEvent): void {
  isDragging.value = false;
  (e.currentTarget as HTMLElement)?.releasePointerCapture?.(e.pointerId);
  scheduleIdleRelease();
}

async function onWheel(e: WheelEvent): Promise<void> {
  // 未激活交互或未按 Ctrl/Cmd 时放行页面正常滚动，避免在长图鉴页滚轮浏览时误卡在模型框内
  if (!liveGlMounted.value && !isDragging.value && !e.ctrlKey && !e.metaKey) {
    return;
  }
  e.preventDefault();
  zoom = Math.max(0.65, Math.min(1.85, zoom - e.deltaY * 0.001));
  if (idleReleaseTimer) clearTimeout(idleReleaseTimer);
  await ensureLiveGl();
  requestRedraw?.();
  scheduleIdleRelease();
}

watch(effectiveAutoRotate, (val) => {
  if (val && isVisible) {
    void ensureLiveGl().then(() => requestRedraw?.());
  } else if (!val) {
    scheduleIdleRelease();
  }
});

watch(
  () => [props.entity, props.armorVisual, props.weapon, props.size],
  () => {
    disposeLiveGl(true);
    snapshotUrl.value = null;
    if (isVisible) {
      void renderStaticSnapshot();
    }
  },
  { deep: true },
);

onMounted(() => {
  if (!stageRef.value || typeof IntersectionObserver === "undefined") {
    isVisible = true;
    void renderStaticSnapshot();
    return;
  }
  io = new IntersectionObserver(
    (entries) => {
      const visible = entries.some((en) => en.isIntersecting);
      isVisible = visible;
      if (visible) {
        if (!snapshotUrl.value && !liveGlMounted.value) {
          void renderStaticSnapshot();
        } else if (effectiveAutoRotate.value) {
          void ensureLiveGl().then(() => requestRedraw?.());
        }
      } else {
        disposeLiveGl(true);
      }
    },
    { rootMargin: "160px 0px" },
  );
  io.observe(stageRef.value);
});

onBeforeUnmount(() => {
  unmounted = true;
  io?.disconnect();
  io = null;
  disposeLiveGl(true);
});
</script>

<template>
  <div
    ref="stageRef"
    class="pl-mob-model"
    :class="{ 'is-dragging': isDragging }"
    :style="{ minHeight: `${height}px` }"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
    @wheel="onWheel"
  >
    <div v-if="fatalError" class="pl-mob-model__error">
      <span>{{ fatalError }}</span>
    </div>
    <template v-else>
      <div class="pl-mob-model__viewport" :style="{ width: `${width}px`, height: `${height}px` }">
        <div class="pl-mob-model__shadow" aria-hidden="true" />
        <canvas
          v-if="liveGlMounted"
          :key="canvasKey"
          ref="canvasRef"
          class="pl-mob-model__canvas"
          :style="{ width: `${width}px`, height: `${height}px` }"
          :aria-label="label"
        />
        <img
          v-else-if="snapshotUrl"
          :src="snapshotUrl"
          :alt="label"
          class="pl-mob-model__snapshot"
          :width="width"
          :height="height"
          draggable="false"
        />
        <div v-else-if="isLoading" class="pl-mob-model__loading">加载中…</div>
      </div>

      <span class="pl-mob-model__hint">拖拽旋转 · 滚轮缩放</span>
      <div class="pl-mob-model__controls" @pointerdown.stop>
        <button
          type="button"
          class="pl-mob-model__btn"
          :class="{ 'is-active': effectiveAutoRotate }"
          :title="effectiveAutoRotate ? '暂停旋转' : '自动旋转'"
          @click="toggleRotate"
        >
          {{ effectiveAutoRotate ? "暂停" : "旋转" }}
        </button>
        <button type="button" class="pl-mob-model__btn" title="重置视角" @click="resetView">
          重置
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.pl-mob-model {
  position: relative;
  display: flex;
  flex: 1;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  padding-bottom: 18px;
  box-sizing: border-box;
  border-radius: 10px;
  background:
    radial-gradient(circle at 50% 44%, rgba(99, 102, 241, 0.11), transparent 68%),
    linear-gradient(180deg, rgba(148, 163, 184, 0.05), rgba(148, 163, 184, 0.12));
  border: 1px solid var(--vp-c-border, rgba(148, 163, 184, 0.24));
  overflow: hidden;
  user-select: none;
  touch-action: none;
  cursor: grab;

  &.is-dragging {
    cursor: grabbing;
  }
}

.pl-mob-model__viewport {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
}

.pl-mob-model__shadow {
  position: absolute;
  bottom: 18px;
  left: 50%;
  width: 92px;
  height: 18px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(15, 23, 42, 0.16), transparent 72%);
  pointer-events: none;
}

.pl-mob-model__canvas,
.pl-mob-model__snapshot {
  position: relative;
  z-index: 1;
  display: block;
  max-width: 100%;
  object-fit: contain;
  pointer-events: none;
}

.pl-mob-model__hint {
  position: absolute;
  left: 8px;
  bottom: 8px;
  z-index: 2;
  font-size: 10.5px;
  color: var(--vp-c-text-mute, #64748b);
  opacity: 0;
  transition: opacity 0.18s ease;
  pointer-events: none;

  .pl-mob-model:hover & {
    opacity: 0.85;
  }
}

.pl-mob-model__controls {
  position: absolute;
  right: 8px;
  bottom: 7px;
  z-index: 2;
  display: flex;
  gap: 4px;
  opacity: 0.82;
  transition: opacity 0.15s ease;

  .pl-mob-model:hover & {
    opacity: 1;
  }
}

.pl-mob-model__btn {
  padding: 2px 7px;
  font-size: 11px;
  line-height: 1.4;
  border-radius: 5px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(255, 255, 255, 0.88);
  color: #334155;
  cursor: pointer;

  &:hover,
  &.is-active {
    background: #ffffff;
    border-color: var(--vp-c-accent, #3b82f6);
    color: var(--vp-c-accent, #2563eb);
  }
}

.pl-mob-model__loading,
.pl-mob-model__error {
  position: relative;
  z-index: 1;
  padding: 16px;
  font-size: 12px;
  color: var(--vp-c-text-mute, #64748b);
  text-align: center;
}

:root[data-theme="dark"] .pl-mob-model {
  background:
    radial-gradient(circle at 50% 38%, rgba(129, 140, 248, 0.16), transparent 68%),
    linear-gradient(180deg, rgba(15, 23, 42, 0.35), rgba(2, 6, 23, 0.55));
  border-color: rgba(148, 163, 184, 0.2);
}

:root[data-theme="dark"] .pl-mob-model__shadow {
  background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.45), transparent 72%);
}

:root[data-theme="dark"] .pl-mob-model__btn {
  background: rgba(15, 23, 42, 0.82);
  color: #e2e8f0;
  border-color: rgba(148, 163, 184, 0.3);

  &:hover,
  &.is-active {
    background: rgba(30, 41, 59, 0.95);
    color: #93c5fd;
  }
}
</style>
