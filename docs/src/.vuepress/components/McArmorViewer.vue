<script setup lang="ts">
import { prefs, useAdvancedTips } from "../preferences.js";
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";

const advancedTips = useAdvancedTips();

type ArmorSlot = "head" | "chest" | "legs" | "feet";
type ArmorMaterial = "leather" | "iron" | "gold" | "chainmail" | "diamond";
export type HeldWeaponKind = "sword" | "axe" | "bow" | "crossbow" | "furnace" | "dagger";

export interface ArmorSlotVisual {
  material?: ArmorMaterial;
  tint?: string;
  headTexture?: string;
}

export interface HeldWeaponVisual {
  texture: string;
  kind: HeldWeaponKind;
  id?: string;
}

const props = withDefaults(
  defineProps<{
    material?: ArmorMaterial;
    tint?: string;
    headTexture?: string;
    /** 混搭模式：按部位分别指定材质/染色/头颅贴图；传 null 表示该部位不穿戴 */
    slotStyles?: Partial<Record<ArmorSlot, ArmorSlotVisual | null>>;
    /** 主手武器 3D 上手展示（按像素自动挤出厚度） */
    heldWeapon?: HeldWeaponVisual | null;
    hideToggles?: boolean;
    label?: string;
    defaultSlots?: string;
    availableSlots?: string;
    width?: number;
    height?: number;
  }>(),
  {
    material: "diamond",
    tint: "",
    headTexture: "",
    slotStyles: undefined,
    heldWeapon: null,
    hideToggles: false,
    label: "3D 穿戴预览",
    defaultSlots: "head,chest,legs,feet",
    availableSlots: "head,chest,legs,feet",
    width: 240,
    height: 300,
  },
);

const SLOT_LABELS: Record<ArmorSlot, string> = {
  head: "头部",
  chest: "胸甲",
  legs: "护腿",
  feet: "靴子",
};

const ALL_SLOTS: ArmorSlot[] = ["head", "chest", "legs", "feet"];

const availList = computed<ArmorSlot[]>(() => {
  const parts = props.availableSlots
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is ArmorSlot => ALL_SLOTS.includes(s as ArmorSlot));
  return parts.length ? parts : ALL_SLOTS;
});

function parseSlotList(raw: string): Set<ArmorSlot> {
  return new Set(
    raw
      .split(",")
      .map((s) => s.trim())
      .filter((s): s is ArmorSlot => ALL_SLOTS.includes(s as ArmorSlot)),
  );
}

const initialSet = computed(() => parseSlotList(props.defaultSlots));

const activeSlots = reactive<Record<ArmorSlot, boolean>>({
  head: initialSet.value.has("head"),
  chest: initialSet.value.has("chest"),
  legs: initialSet.value.has("legs"),
  feet: initialSet.value.has("feet"),
});

watch(initialSet, (set) => {
  for (const s of ALL_SLOTS) activeSlots[s] = set.has(s);
  triggerRender?.();
});

function toggleSlot(slot: ArmorSlot): void {
  activeSlots[slot] = !activeSlots[slot];
  triggerRender?.();
}

const canvasRef = ref<HTMLCanvasElement | null>(null);
const stageRef = ref<HTMLDivElement | null>(null);
const autoRotate = ref(true);
/** 致命错误（不支持 WebGL / 皮肤加载失败）：无法渲染，直接替换画布 */
const fatalError = ref<string | null>(null);
/** 非致命错误（某个部位贴图加载失败）：仅叠加提示，下次贴图同步成功后自动清除 */
const textureError = ref<string | null>(null);
const isDragging = ref(false);

let rafId = 0;
let triggerRender: (() => void) | null = null;
let yaw = 0.42;
let pitch = 0.14;
let zoom = 1.0;
let lastX = 0;
let lastY = 0;

function resetView(): void {
  yaw = 0.42;
  pitch = 0.14;
  zoom = 1.0;
  for (const s of ALL_SLOTS) {
    activeSlots[s] = initialSet.value.has(s);
  }
  triggerRender?.();
}

function toggleRotate(): void {
  autoRotate.value = !autoRotate.value;
  triggerRender?.();
}

function adjustZoom(delta: number): void {
  const next = Math.min(2.2, Math.max(0.55, zoom + delta));
  if (next !== zoom) {
    zoom = next;
    triggerRender?.();
  }
}

function onPointerDown(e: PointerEvent): void {
  isDragging.value = true;
  lastX = e.clientX;
  lastY = e.clientY;
  (e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId);
}

function onPointerMove(e: PointerEvent): void {
  if (!isDragging.value) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;
  yaw += dx * 0.012;
  pitch = Math.max(-1.35, Math.min(1.35, pitch + dy * 0.012));
  triggerRender?.();
}

function onPointerUp(e: PointerEvent): void {
  isDragging.value = false;
  (e.currentTarget as HTMLElement)?.releasePointerCapture?.(e.pointerId);
  if (autoRotate.value) triggerRender?.();
}

function onWheel(e: WheelEvent): void {
  e.preventDefault();
  adjustZoom(e.deltaY > 0 ? -0.12 : 0.12);
}

// Push a Minecraft UV-mapped box into verts array (x, y, z, u, v, shade)
function pushMcBox(
  verts: number[],
  x1: number,
  y1: number,
  z1: number,
  x2: number,
  y2: number,
  z2: number,
  inflate: number,
  u: number,
  v: number,
  w: number,
  h: number,
  d: number,
  texW: number,
  texH: number,
  mirror = false,
): void {
  const bx1 = x1 - inflate;
  const by1 = y1 - inflate;
  const bz1 = z1 - inflate;
  const bx2 = x2 + inflate;
  const by2 = y2 + inflate;
  const bz2 = z2 + inflate;

  const uvRect = (
    ru1: number,
    rv1: number,
    ru2: number,
    rv2: number,
    flipU: boolean,
  ): [number, number, number, number] => {
    const a = (flipU ? ru2 : ru1) / texW;
    const b = rv1 / texH;
    const c = (flipU ? ru1 : ru2) / texW;
    const e = rv2 / texH;
    return [a, b, c, e];
  };

  // Minecraft standard 6-face UV rects
  const uvTop = uvRect(u + d, v, u + d + w, v + d, mirror);
  const uvBottom = uvRect(u + d + w, v + d, u + d + 2 * w, v, mirror);
  const uvRightRaw = uvRect(u, v + d, u + d, v + d + h, mirror);
  const uvFront = uvRect(u + d, v + d, u + d + w, v + d + h, mirror);
  const uvLeftRaw = uvRect(u + d + w, v + d, u + d + w + d, v + d + h, mirror);
  const uvBack = uvRect(u + 2 * d + w, v + d, u + 2 * d + 2 * w, v + d + h, mirror);

  const uvRight = mirror ? uvLeftRaw : uvRightRaw;
  const uvLeft = mirror ? uvRightRaw : uvLeftRaw;

  const pushQuad = (
    c0: [number, number, number],
    c1: [number, number, number],
    c2: [number, number, number],
    c3: [number, number, number],
    uv: [number, number, number, number],
    shade: number,
  ) => {
    const [u1, v1, u2, v2] = uv;
    const pts: [number, number, number, number, number][] = [
      [c0[0], c0[1], c0[2], u1, v1],
      [c1[0], c1[1], c1[2], u1, v2],
      [c2[0], c2[1], c2[2], u2, v2],
      [c3[0], c3[1], c3[2], u2, v1],
    ];
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const p = pts[i];
      verts.push(p[0], p[1], p[2], p[3], p[4], shade);
    }
  };

  // Front (+Z)
  pushQuad([bx1, by2, bz2], [bx1, by1, bz2], [bx2, by1, bz2], [bx2, by2, bz2], uvFront, 0.94);
  // Back (-Z)
  pushQuad([bx2, by2, bz1], [bx2, by1, bz1], [bx1, by1, bz1], [bx1, by2, bz1], uvBack, 0.86);
  // Right (-X)
  pushQuad([bx1, by2, bz1], [bx1, by1, bz1], [bx1, by1, bz2], [bx1, by2, bz2], uvRight, 0.78);
  // Left (+X)
  pushQuad([bx2, by2, bz2], [bx2, by1, bz2], [bx2, by1, bz1], [bx2, by2, bz1], uvLeft, 0.78);
  // Top (+Y)
  pushQuad([bx1, by2, bz1], [bx1, by2, bz2], [bx2, by2, bz2], [bx2, by2, bz1], uvTop, 1.0);
  // Bottom (-Y)
  pushQuad([bx1, by1, bz2], [bx1, by1, bz1], [bx2, by1, bz1], [bx2, by1, bz2], uvBottom, 0.62);
}

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[0 * 4 + row] * b[col * 4 + 0] +
        a[1 * 4 + row] * b[col * 4 + 1] +
        a[2 * 4 + row] * b[col * 4 + 2] +
        a[3 * 4 + row] * b[col * 4 + 3];
    }
  }
  return out;
}

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4Translate(x: number, y: number, z: number): Float32Array {
  const out = new Float32Array(16);
  out[0] = 1;
  out[5] = 1;
  out[10] = 1;
  out[15] = 1;
  out[12] = x;
  out[13] = y;
  out[14] = z;
  return out;
}

function mat4RotateX(rad: number): Float32Array {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const out = new Float32Array(16);
  out[0] = 1;
  out[5] = c;
  out[6] = s;
  out[9] = -s;
  out[10] = c;
  out[15] = 1;
  return out;
}

function mat4RotateY(rad: number): Float32Array {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const out = new Float32Array(16);
  out[0] = c;
  out[2] = -s;
  out[5] = 1;
  out[8] = s;
  out[10] = c;
  out[15] = 1;
  return out;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${url}`));
    img.src = url;
  });
}

function parseHexColor(hex: string): [number, number, number] {
  let clean = hex.replace("#", "").trim();
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    clean = clean
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (!/^[0-9a-f]{6}$/i.test(clean)) return [255, 255, 255];
  const num = parseInt(clean, 16);
  return [(num >> 16) & 0xff, (num >> 8) & 0xff, num & 0xff];
}

function compositeLeather(
  baseImg: HTMLImageElement,
  overlayImg: HTMLImageElement,
  tintHex: string,
): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = baseImg.naturalWidth;
  cv.height = baseImg.naturalHeight;
  const ctx = cv.getContext("2d")!;
  ctx.drawImage(baseImg, 0, 0);
  if (tintHex) {
    const [tr, tg, tb] = parseHexColor(tintHex);
    const imgData = ctx.getImageData(0, 0, cv.width, cv.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 0) {
        d[i] = Math.round((d[i] * tr) / 255);
        d[i + 1] = Math.round((d[i + 1] * tg) / 255);
        d[i + 2] = Math.round((d[i + 2] * tb) / 255);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }
  ctx.drawImage(overlayImg, 0, 0, cv.width, cv.height);
  return cv;
}

let cleanupWatch: (() => void) | null = null;
let disposed = false;
let isVisible = true;
let intersectionObserver: IntersectionObserver | null = null;
let releaseGl: (() => void) | null = null;

onMounted(async () => {
  autoRotate.value = prefs.rotate && !prefs.reducedMotion;
  const canvas = canvasRef.value;
  if (!canvas) return;
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) {
    fatalError.value = "当前浏览器不支持 WebGL 3D 渲染";
    return;
  }

  // 跟踪本实例创建的全部 GPU 资源，卸载时统一释放，避免 SPA 切页耗尽 WebGL 上下文配额
  const glTextures: WebGLTexture[] = [];
  const glBuffers: WebGLBuffer[] = [];
  const glShaders: WebGLShader[] = [];
  let glProgram: WebGLProgram | null = null;
  releaseGl = () => {
    for (const t of glTextures) gl.deleteTexture(t);
    for (const b of glBuffers) gl.deleteBuffer(b);
    for (const s of glShaders) gl.deleteShader(s);
    if (glProgram) gl.deleteProgram(glProgram);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };

  let lastTime = 0;
  let renderFn: ((now: number) => void) | null = null;
  const requestRender = () => {
    if (disposed || !isVisible || rafId || !renderFn) return;
    rafId = requestAnimationFrame(renderFn);
  };
  triggerRender = requestRender;

  if (typeof IntersectionObserver !== "undefined" && stageRef.value) {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries.some((entry) => entry.isIntersecting);
        if (nextVisible === isVisible) return;
        isVisible = nextVisible;
        if (!isVisible) {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
          lastTime = 0;
        } else {
          requestRender();
        }
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(stageRef.value);
  }

  const skinUrl = "/assets/panling/items/derived/skin_len__kun.png";
  const armorBase = "/assets/panling/minecraft/textures/models/armor";

  const createTex = (src: TexImageSource): WebGLTexture => {
    const tex = gl.createTexture()!;
    glTextures.push(tex);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  };

  const imgCache = new Map<string, Promise<HTMLImageElement>>();
  const getImg = (url: string) => {
    let p = imgCache.get(url);
    if (!p) {
      p = loadImage(url);
      // 失败的请求不缓存，允许后续切换时重试
      p.catch(() => imgCache.delete(url));
      imgCache.set(url, p);
    }
    return p;
  };

  let texSkin: WebGLTexture;
  try {
    const skinImg = await getImg(skinUrl);
    if (disposed) return;
    texSkin = createTex(skinImg);
  } catch (err) {
    if (!disposed) fatalError.value = `皮肤加载失败：${String(err)}`;
    return;
  }

  // Build player skin geometry (Len__kun: 64x32 legacy skin, slim 3px arms)
  // Center character vertically around y = 16 -> shift all Y by -16
  const makeBuffer = (verts: number[]) => {
    for (let i = 1; i < verts.length; i += 6) {
      verts[i] -= 16;
    }
    const buf = gl.createBuffer()!;
    glBuffers.push(buf);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    return { buf, count: verts.length / 6 };
  };

  const skinVerts: number[] = [];
  pushMcBox(skinVerts, -4, 24, -4, 4, 32, 4, 0, 0, 0, 8, 8, 8, 64, 32, false);
  pushMcBox(skinVerts, -4, 24, -4, 4, 32, 4, 0.45, 32, 0, 8, 8, 8, 64, 32, false);
  pushMcBox(skinVerts, -4, 12, -2, 4, 24, 2, 0, 16, 16, 8, 12, 4, 64, 32, false);
  pushMcBox(skinVerts, -7, 12, -2, -4, 24, 2, 0, 40, 16, 3, 12, 4, 64, 32, false);
  pushMcBox(skinVerts, 4, 12, -2, 7, 24, 2, 0, 40, 16, 3, 12, 4, 64, 32, true);
  pushMcBox(skinVerts, -4, 0, -2, 0, 12, 2, 0, 0, 16, 4, 12, 4, 64, 32, false);
  pushMcBox(skinVerts, 0, 0, -2, 4, 12, 2, 0, 0, 16, 4, 12, 4, 64, 32, true);
  const meshSkin = makeBuffer(skinVerts);

  const headArmorVerts: number[] = [];
  pushMcBox(headArmorVerts, -4, 24, -4, 4, 32, 4, 0.95, 0, 0, 8, 8, 8, 64, 32, false);
  pushMcBox(headArmorVerts, -4, 24, -4, 4, 32, 4, 1.45, 32, 0, 8, 8, 8, 64, 32, false);
  const meshHeadArmor = makeBuffer(headArmorVerts);

  const makeSkullMesh = (texH: number) => {
    const v: number[] = [];
    pushMcBox(v, -4, 24, -4, 4, 32, 4, 0.78, 0, 0, 8, 8, 8, 64, texH, false);
    pushMcBox(v, -4, 24, -4, 4, 32, 4, 1.28, 32, 0, 8, 8, 8, 64, texH, false);
    return makeBuffer(v);
  };
  const meshSkull64 = makeSkullMesh(64);
  const meshSkull32 = makeSkullMesh(32);

  const chestVerts: number[] = [];
  pushMcBox(chestVerts, -4, 12, -2, 4, 24, 2, 0.95, 16, 16, 8, 12, 4, 64, 32, false);
  pushMcBox(chestVerts, -7.8, 12, -2, -3.8, 24, 2, 0.82, 40, 16, 4, 12, 4, 64, 32, false);
  pushMcBox(chestVerts, 3.8, 12, -2, 7.8, 24, 2, 0.82, 40, 16, 4, 12, 4, 64, 32, true);
  const meshChest = makeBuffer(chestVerts);

  const legsVerts: number[] = [];
  pushMcBox(legsVerts, -4, 12, -2, 4, 24, 2, 0.5, 16, 16, 8, 12, 4, 64, 32, false);
  pushMcBox(legsVerts, -4, 0, -2, 0, 12, 2, 0.5, 0, 16, 4, 12, 4, 64, 32, false);
  pushMcBox(legsVerts, 0, 0, -2, 4, 12, 2, 0.5, 0, 16, 4, 12, 4, 64, 32, true);
  const meshLegs = makeBuffer(legsVerts);

  const feetVerts: number[] = [];
  pushMcBox(feetVerts, -4, 0, -2, 0, 12, 2, 0.95, 0, 16, 4, 12, 4, 64, 32, false);
  pushMcBox(feetVerts, 0, 0, -2, 4, 12, 2, 0.95, 0, 16, 4, 12, 4, 64, 32, true);
  const meshFeet = makeBuffer(feetVerts);

  // Build 3D pixel-extruded handheld weapon mesh positioned in the player's right hand
  const buildWeaponMesh = (
    img: HTMLImageElement,
    kind: HeldWeaponKind,
    weaponId?: string,
  ): { buf: WebGLBuffer; count: number } => {
    const gridW = Math.min(32, Math.max(8, img.naturalWidth));
    const gridH = Math.min(32, Math.max(8, img.naturalHeight));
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

    // Transform item UV (u in [0..1] left->right, v in [0..1] top->bottom) + depth d in [-0.5..+0.5]
    // into player model space (before the -16 Y shift applied by makeBuffer).
    // Player right hand center: x = -5.5, y = 13.5, z = 1.6 (facing +Z).
    const toWorld = (u: number, v: number, d: number): [number, number, number] => {
      const ly = 1 - v;
      if (kind === "bow") {
        const scale = 13.8;
        const thick = 0.85;
        const dx = (u - 0.42) * scale;
        const dy = (ly - 0.58) * scale;
        const z = (-dx + dy) * 0.7071;
        const y = (dx + dy) * 0.7071;
        return [-5.5 + d * thick, 13.8 + y, 2.6 + z];
      }
      if (kind === "crossbow") {
        const scale = 12.6;
        const thick = 0.9;
        const dx = (u - 0.56) * scale;
        const dy = (ly - 0.44) * scale;
        const zRaw = (-dx + dy) * 0.7071;
        const x = (dx + dy) * 0.7071;
        const tilt = 0.18;
        const z = zRaw * Math.cos(tilt) - d * thick * Math.sin(tilt);
        const y = zRaw * Math.sin(tilt) + d * thick * Math.cos(tilt);
        return [-5.5 + x, 13.6 + y, 3.0 + z];
      }
      if (kind === "furnace") {
        const scale = 9.2;
        const thick = 1.35;
        const sx = (u - 0.5) * scale;
        const sy = (ly - 0.28) * scale;
        const sz = d * thick;
        const ang = -0.35;
        const rx = sx * Math.cos(ang) + sz * Math.sin(ang);
        const rz = -sx * Math.sin(ang) + sz * Math.cos(ang);
        return [-5.5 + rx, 13.5 + sy, 3.8 + rz];
      }
      if (kind === "dagger") {
        // dagger.png is drawn vertically: handle at (u=0.5, ly=0.18), blade tip straight up (ly=0.92)
        const scale = 10.6;
        const thick = 0.8;
        const dx = (u - 0.5) * scale;
        const dy = (ly - 0.18) * scale;
        // Pitch forward (~52 deg) so the handle sits squarely inside the fist and the blade points forward-upward
        const pitchAng = 0.92;
        const z = dx * Math.cos(pitchAng) + dy * Math.sin(pitchAng);
        const y = -dx * Math.sin(pitchAng) + dy * Math.cos(pitchAng);
        return [-5.5 + d * thick, 13.0 + y, 0.8 + z];
      }
      // sword, axe (standard Minecraft handheld diagonal: handle bottom-left, tip top-right,
      // cutting edge / axe blade on top-left -> swap axes so top-left faces FORWARD +Z like MC handheld.json)
      const isStick = weaponId === "sword6";
      const scale = isStick ? 15.8 : 13.8;
      const thick = isStick ? 1.05 : 0.85;
      const piv = isStick ? 0.36 : 0.2;
      const lx = (u - piv) * scale;
      const lyy = (ly - piv) * scale;
      // Reflect across main diagonal (zRaw = lyy, yRaw = lx): keeps handle->tip at +45 deg (+Z,+Y)
      // while flipping top-left axe blade / curved edge to face FORWARD (+Z)
      const zRaw = lyy;
      const yRaw = lx;
      const pitchAng = 0.22;
      const z = zRaw * Math.cos(pitchAng) + yRaw * Math.sin(pitchAng);
      const y = -zRaw * Math.sin(pitchAng) + yRaw * Math.cos(pitchAng);
      return [-5.5 + d * thick, 13.0 + y, 0.8 + z];
    };

    const verts: number[] = [];
    const pushQuad = (
      p0: [number, number, number],
      p1: [number, number, number],
      p2: [number, number, number],
      p3: [number, number, number],
      uv0: [number, number],
      uv1: [number, number],
      uv2: [number, number],
      uv3: [number, number],
      shade: number,
    ) => {
      const pts: [number, number, number, number, number][] = [
        [p0[0], p0[1], p0[2], uv0[0], uv0[1]],
        [p1[0], p1[1], p1[2], uv1[0], uv1[1]],
        [p2[0], p2[1], p2[2], uv2[0], uv2[1]],
        [p3[0], p3[1], p3[2], uv3[0], uv3[1]],
      ];
      for (const i of [0, 1, 2, 0, 2, 3]) {
        const pt = pts[i];
        verts.push(pt[0], pt[1], pt[2], pt[3], pt[4], shade);
      }
    };

    // Front (+0.5) and back (-0.5) full-res textured quads
    pushQuad(
      toWorld(0, 0, 0.5),
      toWorld(0, 1, 0.5),
      toWorld(1, 1, 0.5),
      toWorld(1, 0, 0.5),
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 0],
      0.96,
    );
    pushQuad(
      toWorld(1, 0, -0.5),
      toWorld(1, 1, -0.5),
      toWorld(0, 1, -0.5),
      toWorld(0, 0, -0.5),
      [1, 0],
      [1, 1],
      [0, 1],
      [0, 0],
      0.86,
    );

    // 3D extruded pixel boundary edges
    for (let py = 0; py < gridH; py++) {
      for (let px = 0; px < gridW; px++) {
        if (!isOpaque(px, py)) continue;
        const u0 = px / gridW;
        const u1 = (px + 1) / gridW;
        const v0 = py / gridH;
        const v1 = (py + 1) / gridH;
        const uvC: [number, number] = [(px + 0.5) / gridW, (py + 0.5) / gridH];

        if (!isOpaque(px, py - 1)) {
          pushQuad(
            toWorld(u0, v0, -0.5),
            toWorld(u0, v0, 0.5),
            toWorld(u1, v0, 0.5),
            toWorld(u1, v0, -0.5),
            uvC,
            uvC,
            uvC,
            uvC,
            0.98,
          );
        }
        if (!isOpaque(px, py + 1)) {
          pushQuad(
            toWorld(u0, v1, 0.5),
            toWorld(u0, v1, -0.5),
            toWorld(u1, v1, -0.5),
            toWorld(u1, v1, 0.5),
            uvC,
            uvC,
            uvC,
            uvC,
            0.66,
          );
        }
        if (!isOpaque(px - 1, py)) {
          pushQuad(
            toWorld(u0, v0, -0.5),
            toWorld(u0, v1, -0.5),
            toWorld(u0, v1, 0.5),
            toWorld(u0, v0, 0.5),
            uvC,
            uvC,
            uvC,
            uvC,
            0.8,
          );
        }
        if (!isOpaque(px + 1, py)) {
          pushQuad(
            toWorld(u1, v0, 0.5),
            toWorld(u1, v1, 0.5),
            toWorld(u1, v1, -0.5),
            toWorld(u1, v0, -0.5),
            uvC,
            uvC,
            uvC,
            uvC,
            0.8,
          );
        }
      }
    }

    return makeBuffer(verts);
  };

  // Per-slot texture cache
  interface ResolvedSlotRender {
    tex: WebGLTexture;
    mesh: { buf: WebGLBuffer; count: number };
  }
  const texCache = new Map<string, Promise<ResolvedSlotRender>>();

  const resolveSlotVisual = (
    slot: ArmorSlot,
    vis: ArmorSlotVisual | null | undefined,
  ): Promise<ResolvedSlotRender | null> => {
    if (!vis) return Promise.resolve(null);
    if (slot === "head" && vis.headTexture) {
      const key = `skull:${vis.headTexture}`;
      let p = texCache.get(key);
      if (!p) {
        p = getImg(vis.headTexture).then((img) => {
          const texH = Math.round(64 * (img.naturalHeight / img.naturalWidth)) || 64;
          return {
            tex: createTex(img),
            mesh: texH <= 40 ? meshSkull32 : meshSkull64,
          };
        });
        p.catch(() => texCache.delete(key));
        texCache.set(key, p);
      }
      return p;
    }
    const mat = vis.material || "diamond";
    const layer = slot === "legs" ? 2 : 1;
    const tint = mat === "leather" ? vis.tint || "#A06540" : "";
    const key = `armor:${mat}:${layer}:${tint}:${slot}`;
    let p = texCache.get(key);
    if (!p) {
      const mesh =
        slot === "head"
          ? meshHeadArmor
          : slot === "chest"
            ? meshChest
            : slot === "legs"
              ? meshLegs
              : meshFeet;
      p = (async () => {
        const baseImg = await getImg(`${armorBase}/${mat}_layer_${layer}.png`);
        let src: TexImageSource = baseImg;
        if (mat === "leather") {
          const ovImg = await getImg(`${armorBase}/leather_layer_${layer}_overlay.png`);
          src = compositeLeather(baseImg, ovImg, tint);
        }
        return { tex: createTex(src), mesh };
      })();
      p.catch(() => texCache.delete(key));
      texCache.set(key, p);
    }
    return p;
  };

  const slotRenders: Record<ArmorSlot, ResolvedSlotRender | null> = {
    head: null,
    chest: null,
    legs: null,
    feet: null,
  };
  let weaponRender: ResolvedSlotRender | null = null;
  const weaponCache = new Map<string, Promise<ResolvedSlotRender>>();

  const resolveWeaponVisual = (
    vis: HeldWeaponVisual | null | undefined,
  ): Promise<ResolvedSlotRender | null> => {
    if (!vis?.texture) return Promise.resolve(null);
    const key = `weapon:${vis.texture}:${vis.kind}:${vis.id || ""}`;
    let p = weaponCache.get(key);
    if (!p) {
      p = getImg(vis.texture).then((img) => {
        if (disposed) throw new Error("disposed");
        return {
          tex: createTex(img),
          mesh: buildWeaponMesh(img, vis.kind, vis.id),
        };
      });
      p.catch(() => weaponCache.delete(key));
      weaponCache.set(key, p);
    }
    return p;
  };

  const getVisualConfig = (): Record<ArmorSlot, ArmorSlotVisual | null> => {
    if (props.slotStyles) {
      return {
        head: props.slotStyles.head ?? null,
        chest: props.slotStyles.chest ?? null,
        legs: props.slotStyles.legs ?? null,
        feet: props.slotStyles.feet ?? null,
      };
    }
    if (props.headTexture) {
      return {
        head: { headTexture: props.headTexture },
        chest: null,
        legs: null,
        feet: null,
      };
    }
    const base: ArmorSlotVisual = { material: props.material, tint: props.tint };
    return { head: base, chest: base, legs: base, feet: base };
  };

  let syncToken = 0;
  const syncSlotTextures = async () => {
    const token = ++syncToken;
    const cfg = getVisualConfig();
    try {
      const [h, c, l, f, w] = await Promise.all([
        resolveSlotVisual("head", cfg.head),
        resolveSlotVisual("chest", cfg.chest),
        resolveSlotVisual("legs", cfg.legs),
        resolveSlotVisual("feet", cfg.feet),
        resolveWeaponVisual(props.heldWeapon),
      ]);
      if (token !== syncToken || disposed) return;
      slotRenders.head = h;
      slotRenders.chest = c;
      slotRenders.legs = l;
      slotRenders.feet = f;
      weaponRender = w;
      textureError.value = null;
      requestRender();
    } catch (err) {
      if (token === syncToken && !disposed) textureError.value = `材质加载失败：${String(err)}`;
    }
  };

  // 首批贴图加载期间也要响应换装，由 syncToken 保留最后一次选择。
  const stopTexWatch = watch(
    () => [props.material, props.tint, props.headTexture, props.slotStyles, props.heldWeapon],
    () => {
      syncSlotTextures();
    },
    { deep: true },
  );
  const stopSizeWatch = watch(
    () => [props.width, props.height],
    () => {
      requestRender();
    },
  );
  const stopPrefWatch = watch(
    () => [prefs.rotate, prefs.reducedMotion],
    () => {
      autoRotate.value = prefs.rotate && !prefs.reducedMotion;
      requestRender();
    },
  );
  cleanupWatch = () => {
    stopTexWatch();
    stopSizeWatch();
    stopPrefWatch();
  };
  await syncSlotTextures();
  if (disposed) return;

  const vsSource = `
    attribute vec3 aPos;
    attribute vec2 aUv;
    attribute float aShade;
    uniform mat4 uMvp;
    varying vec2 vUv;
    varying float vShade;
    void main() {
      vUv = aUv;
      vShade = aShade;
      gl_Position = uMvp * vec4(aPos, 1.0);
    }
  `;

  const fsSource = `
    precision mediump float;
    uniform sampler2D uTex;
    varying vec2 vUv;
    varying float vShade;
    void main() {
      vec4 col = texture2D(uTex, vUv);
      if (col.a < 0.1) discard;
      gl_FragColor = vec4(col.rgb * vShade, col.a);
    }
  `;

  function compileShader(type: number, src: string): WebGLShader {
    const sh = gl!.createShader(type)!;
    glShaders.push(sh);
    gl!.shaderSource(sh, src);
    gl!.compileShader(sh);
    return sh;
  }

  const prog = gl.createProgram()!;
  glProgram = prog;
  gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, vsSource));
  gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fsSource));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const locPos = gl.getAttribLocation(prog, "aPos");
  const locUv = gl.getAttribLocation(prog, "aUv");
  const locShade = gl.getAttribLocation(prog, "aShade");
  const locMvp = gl.getUniformLocation(prog, "uMvp");
  const locTex = gl.getUniformLocation(prog, "uTex");

  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  const syncCanvasSize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(props.width * dpr);
    const h = Math.round(props.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };
  syncCanvasSize();

  const drawMesh = (mesh: { buf: WebGLBuffer; count: number }, tex: WebGLTexture) => {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buf);
    const stride = 6 * 4;
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(locUv);
    gl.vertexAttribPointer(locUv, 2, gl.FLOAT, false, stride, 3 * 4);
    gl.enableVertexAttribArray(locShade);
    gl.vertexAttribPointer(locShade, 1, gl.FLOAT, false, stride, 5 * 4);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  };

  renderFn = (now: number) => {
    rafId = 0;
    if (disposed || !isVisible) {
      lastTime = 0;
      return;
    }
    const shouldAnimate = autoRotate.value && !isDragging.value;
    if (shouldAnimate) {
      const dt = lastTime > 0 ? Math.min((now - lastTime) / 1000, 0.1) : 0;
      lastTime = now;
      yaw += dt * 0.55;
    } else {
      lastTime = 0;
    }

    syncCanvasSize();
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const aspect = props.width / props.height;
    const proj = mat4Perspective((36 * Math.PI) / 180, aspect, 0.1, 200);
    const dist = (weaponRender ? 66 : 62) / zoom;
    let mvp = mat4Multiply(proj, mat4Translate(0, 0, -dist));
    mvp = mat4Multiply(mvp, mat4RotateX(pitch));
    mvp = mat4Multiply(mvp, mat4RotateY(yaw));

    gl.uniformMatrix4fv(locMvp, false, mvp);
    gl.uniform1i(locTex, 0);

    drawMesh(meshSkin, texSkin);
    if (activeSlots.legs && slotRenders.legs) drawMesh(slotRenders.legs.mesh, slotRenders.legs.tex);
    if (activeSlots.feet && slotRenders.feet) drawMesh(slotRenders.feet.mesh, slotRenders.feet.tex);
    if (activeSlots.chest && slotRenders.chest) drawMesh(slotRenders.chest.mesh, slotRenders.chest.tex);
    if (activeSlots.head && slotRenders.head) drawMesh(slotRenders.head.mesh, slotRenders.head.tex);
    if (weaponRender) drawMesh(weaponRender.mesh, weaponRender.tex);

    if (shouldAnimate) {
      requestRender();
    }
  };

  requestRender();
});

onBeforeUnmount(() => {
  disposed = true;
  triggerRender = null;
  if (cleanupWatch) cleanupWatch();
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
  intersectionObserver?.disconnect();
  releaseGl?.();
  releaseGl = null;
});
</script>

<template>
  <div class="mc-armor-viewer">
    <div
      ref="stageRef"
      class="mc-armor-viewer__stage"
      :style="{ width: `${width}px`, height: `${height}px` }"
    >
      <canvas
        v-if="!fatalError"
        ref="canvasRef"
        class="mc-armor-viewer__canvas"
        :class="{ 'is-dragging': isDragging }"
        :style="{ width: `${width}px`, height: `${height}px` }"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @wheel="onWheel"
      />
      <div v-else class="mc-armor-viewer__error">{{ advancedTips ? fatalError : fatalError?.split("：")[0] }}</div>
      <span v-if="textureError && !fatalError" class="mc-armor-viewer__warn">{{ advancedTips ? textureError : "材质加载失败" }}</span>
      <span class="mc-armor-viewer__badge">拖拽旋转</span>
    </div>

    <div class="mc-armor-viewer__panel">
      <div class="mc-armor-viewer__header">
        <span class="mc-armor-viewer__label">{{ label }}</span>
        <div class="mc-armor-viewer__view-btns">
          <button type="button" @click="toggleRotate">
            {{ autoRotate ? "暂停" : "旋转" }}
          </button>
          <button type="button" @click="adjustZoom(0.2)" aria-label="放大">+</button>
          <button type="button" @click="adjustZoom(-0.2)" aria-label="缩小">-</button>
          <button type="button" @click="resetView">重置</button>
        </div>
      </div>

      <div v-if="!hideToggles" class="mc-armor-viewer__toggles">
        <label v-for="s in availList" :key="`chk-${s}`" class="mc-armor-viewer__chk">
          <input
            type="checkbox"
            :checked="activeSlots[s]"
            @change="toggleSlot(s)"
          />
          <span>{{ SLOT_LABELS[s] }}</span>
        </label>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.mc-armor-viewer {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-block: 12px;
  padding: 12px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-radius: 12px;
  background: var(--vp-c-bg-alt, #f6f6f7);
  color: var(--vp-c-text, #3c3c43);
  max-width: 100%;

  &__stage {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    border-radius: 8px;
    background: radial-gradient(circle at center, rgba(128, 128, 128, 0.16), transparent 74%);
    overflow: hidden;
    touch-action: none;
  }

  &__canvas {
    display: block;
    cursor: grab;

    &.is-dragging {
      cursor: grabbing;
    }
  }

  &__badge {
    position: absolute;
    right: 8px;
    bottom: 6px;
    font-size: 11px;
    line-height: 1.2;
    padding: 2px 6px;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 4px;
    color: var(--vp-c-text-mute, #666);
    background: var(--vp-c-bg-soft, rgba(255, 255, 255, 0.9));
    pointer-events: none;
    user-select: none;
  }

  &__error {
    padding: 16px;
    font-size: 13px;
    color: var(--vp-c-text-mute, #666);
    text-align: center;
  }

  &__warn {
    position: absolute;
    left: 6px;
    right: 6px;
    top: 6px;
    padding: 3px 6px;
    border-radius: 4px;
    font-size: 11px;
    line-height: 1.3;
    color: #b82e33;
    background: rgba(255, 235, 235, 0.92);
    pointer-events: none;
  }

  &__panel {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
    font-size: 12px;
  }

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  &__label {
    color: var(--vp-c-text, #3c3c43);
    font-weight: 600;
  }

  &__view-btns {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 4px;

    button {
      padding: 2px 7px;
      border: 1px solid var(--vp-c-border, #c2c2c4);
      border-radius: 6px;
      background: var(--vp-c-bg-elv, #fff);
      color: var(--vp-c-text, #3c3c43);
      font-size: 12px;
      cursor: pointer;
      transition: border-color 0.15s, background-color 0.15s, color 0.15s;

      &:hover {
        border-color: var(--vp-c-accent, #3eaf7c);
        background: var(--vp-c-control-hover, rgba(142, 150, 170, 0.16));
      }
    }
  }

  &__toggles {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    padding-top: 2px;
  }

  &__chk {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--vp-c-text, #3c3c43);
    cursor: pointer;
    user-select: none;

    input {
      margin: 0;
      accent-color: var(--vp-c-accent, #3eaf7c);
      cursor: pointer;
    }
  }
}
</style>
