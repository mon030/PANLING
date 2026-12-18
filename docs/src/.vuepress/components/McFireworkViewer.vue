<script setup lang="ts">
import { prefs, useAdvancedTips } from "../preferences.js";
import { hdTexture } from "../hdTextures.js";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  FIREWORK_ORDER,
  FIREWORK_PRESETS,
  FIREWORK_SHAPE_LABELS,
  type FireworkExplosionDef,
  type FireworkPreset,
} from "../data/fireworks.js";

const props = withDefaults(
  defineProps<{
    /** 单烟花模式传入烟花 ID，如 firework_all */
    fireworkId?: string;
    /** single: 单烟花详情预览；showcase: 总览页六族试放台 */
    mode?: "single" | "showcase";
    /** 自定义标题 */
    label?: string;
    /** 画布高度（像素） */
    height?: number;
    /** 是否展示底部参数分解条 */
    showSpecs?: boolean;
  }>(),
  {
    fireworkId: "firework_all",
    mode: "single",
    label: "",
    height: 0,
    showSpecs: true,
  },
);

const isShowcase = computed(() => props.mode === "showcase");
const stageHeight = computed(() => (props.height > 0 ? props.height : isShowcase.value ? 420 : 360));

const selectedId = ref<string>(
  FIREWORK_PRESETS[props.fireworkId] ? props.fireworkId : FIREWORK_ORDER[0],
);

watch(
  () => props.fireworkId,
  (val) => {
    if (val && FIREWORK_PRESETS[val]) {
      selectedId.value = val;
    }
  },
);

const allPresets = computed<FireworkPreset[]>(() =>
  FIREWORK_ORDER.map((id) => FIREWORK_PRESETS[id]).filter((p): p is FireworkPreset => Boolean(p)),
);

const activePreset = computed<FireworkPreset>(
  () => FIREWORK_PRESETS[selectedId.value] ?? FIREWORK_PRESETS.firework_all,
);

const displayLabel = computed(() => {
  if (props.label) return props.label;
  return isShowcase.value ? `烟花试放台 · ${activePreset.value.name}` : `${activePreset.value.name} · 绽放模拟`;
});

const stageRef = ref<HTMLDivElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const advanced = useAdvancedTips();
const autoLoop = ref(true);
const skyTheme = ref<"night" | "dusk">("night");
const soundEnabled = ref(false);
const isDragging = ref(false);

// ============================================================================
// RGB & Color Utilities
// ============================================================================
interface Rgb {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): Rgb {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16) || 0;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function luminance(c: Rgb): number {
  return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
}

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function randInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive);
}

function randGaussian(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

// ============================================================================
// Minecraft Java Edition Shape Vertex Tables
// ============================================================================
const STAR_COORDS: [number, number][] = [
  [0.0, 1.0],
  [0.3455, 0.309],
  [0.9511, 0.309],
  [0.3795918367346939, -0.12653061224489795],
  [0.6122448979591837, -0.8040816326530612],
  [0.0, -0.35918367346938773],
];

const CREEPER_COORDS: [number, number][] = [
  [0.0, 0.2],
  [0.2, 0.2],
  [0.2, 0.6],
  [0.6, 0.6],
  [0.6, 0.2],
  [0.2, 0.2],
  [0.2, 0.0],
  [0.4, 0.0],
  [0.4, -0.6],
  [0.2, -0.6],
  [0.2, -0.4],
  [0.0, -0.4],
];

// ============================================================================
// Optional Web Audio Synthesizer (Zero External Assets, Muted by Default)
// ============================================================================
let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function ensureAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  if (!noiseBuffer && audioCtx) {
    const length = audioCtx.sampleRate * 1.2;
    const buf = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buf;
  }
  return audioCtx;
}

function playLaunchSound(): void {
  if (!soundEnabled.value) return;
  const ctx = ensureAudio();
  if (!ctx || !noiseBuffer) return;

  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(650, now);
  filter.frequency.exponentialRampToValueAtTime(2100, now + 0.36);
  filter.Q.value = 2.4;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.45);
}

function playBlastSound(isLarge: boolean): void {
  if (!soundEnabled.value) return;
  const ctx = ensureAudio();
  if (!ctx || !noiseBuffer) return;

  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(isLarge ? 520 : 880, now);
  filter.frequency.exponentialRampToValueAtTime(isLarge ? 110 : 180, now + (isLarge ? 0.46 : 0.3));

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(isLarge ? 0.24 : 0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + (isLarge ? 0.48 : 0.32));

  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.52);

  // Subtle low punch oscillator
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(isLarge ? 135 : 175, now);
  osc.frequency.exponentialRampToValueAtTime(36, now + 0.2);
  oscGain.gain.setValueAtTime(isLarge ? 0.15 : 0.09, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  osc.connect(oscGain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}

function playTwinkleSound(): void {
  if (!soundEnabled.value) return;
  const ctx = ensureAudio();
  if (!ctx || !noiseBuffer) return;

  const base = ctx.currentTime;
  const pops = 5;
  for (let i = 0; i < pops; i++) {
    const t = base + i * 0.045 + Math.random() * 0.035;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 2400 + Math.random() * 1800;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.055, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.042);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t);
    src.stop(t + 0.05);
  }
}

function toggleSound(): void {
  soundEnabled.value = !soundEnabled.value;
  if (soundEnabled.value) {
    ensureAudio();
  }
}

// ============================================================================
// Simulation Entities (20 TPS Fixed Step + Sub-Tick Interpolation)
// ============================================================================
interface RocketEntity {
  preset: FireworkPreset;
  x: number;
  y: number;
  z: number;
  px: number;
  py: number;
  pz: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  lifetime: number;
}

interface ExplosionStarter {
  x: number;
  y: number;
  z: number;
  explosions: FireworkExplosionDef[];
  life: number;
  twinkleScheduled: boolean;
}

interface SparkParticle {
  x: number;
  y: number;
  z: number;
  px: number;
  py: number;
  pz: number;
  vx: number;
  vy: number;
  vz: number;
  r: number;
  g: number;
  b: number;
  fadeR: number | null;
  fadeG: number | null;
  fadeB: number | null;
  age: number;
  maxAge: number;
  trail: boolean;
  flicker: boolean;
  isTrailChild: boolean;
  sizeScale: number;
  phase: number;
}

interface FlashParticle {
  x: number;
  y: number;
  z: number;
  r: number;
  g: number;
  b: number;
  age: number;
  maxAge: number;
}

interface BgStar {
  nx: number;
  ny: number;
  size: number;
  alpha: number;
  phase: number;
}

const rockets: RocketEntity[] = [];
const starters: ExplosionStarter[] = [];
const sparks: SparkParticle[] = [];
const flashes: FlashParticle[] = [];
const pendingSalvo: { delayTicks: number; preset: FireworkPreset; x: number; z: number }[] = [];

const bgStars: BgStar[] = Array.from({ length: 64 }, () => ({
  nx: Math.random(),
  ny: Math.random() * 0.72,
  size: Math.random() < 0.25 ? 2 : 1,
  alpha: 0.25 + Math.random() * 0.55,
  phase: Math.random() * Math.PI * 2,
}));

// Camera State
const DEFAULT_YAW = 0.0;
const DEFAULT_PITCH = 0.06;
let yaw = DEFAULT_YAW;
let pitch = DEFAULT_PITCH;
let zoom = 1.0;
let lastPointerX = 0;
let lastPointerY = 0;
let pointerDownX = 0;
let pointerDownY = 0;
let didDrag = false;

let wakeLoop: (() => void) | null = null;

function hasLiveEntities(): boolean {
  return (
    rockets.length > 0 ||
    starters.length > 0 ||
    pendingSalvo.length > 0 ||
    sparks.length > 0 ||
    flashes.length > 0
  );
}

function resetView(): void {
  yaw = DEFAULT_YAW;
  pitch = DEFAULT_PITCH;
  zoom = 1.0;
  wakeLoop?.();
}

function adjustZoom(delta: number): void {
  const next = Math.min(2.0, Math.max(0.55, zoom + delta));
  if (next !== zoom) {
    zoom = next;
    wakeLoop?.();
  }
}

function toggleLoop(): void {
  autoLoop.value = !autoLoop.value;
  if (autoLoop.value) wakeLoop?.();
}

function toggleSky(): void {
  skyTheme.value = skyTheme.value === "night" ? "dusk" : "night";
  wakeLoop?.();
}

// ============================================================================
// Textures & Tinted Pixel Sprite Cache
// ============================================================================
const sparkImages: (HTMLImageElement | null)[] = new Array(8).fill(null);
let flashImage: HTMLImageElement | null = null;
let rocketImage: HTMLImageElement | null = null;
const tintedCache = new Map<string, HTMLCanvasElement>();
const haloCache = new Map<string, HTMLCanvasElement>();
let disposed = false;

function loadTexture(src: string, onLoad: (img: HTMLImageElement) => void): void {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    if (!disposed) onLoad(img);
  };
  img.src = src;
}

function getHaloSprite(r: number, g: number, b: number, isDarkRim: boolean): HTMLCanvasElement | null {
  const key = isDarkRim
    ? "rim"
    : `${Math.min(255, Math.max(0, Math.round(r / 16) * 16))}_${Math.min(255, Math.max(0, Math.round(g / 16) * 16))}_${Math.min(255, Math.max(0, Math.round(b / 16) * 16))}`;
  const cached = haloCache.get(key);
  if (cached) return cached;

  if (haloCache.size > 160) {
    const firstKey = haloCache.keys().next().value;
    if (firstKey !== undefined) haloCache.delete(firstKey);
  }

  const off = document.createElement("canvas");
  off.width = 32;
  off.height = 32;
  const octx = off.getContext("2d");
  if (!octx) return null;

  const grad = octx.createRadialGradient(16, 16, 0, 16, 16, 16);
  if (isDarkRim) {
    grad.addColorStop(0, "rgba(180, 200, 235, 0.28)");
    grad.addColorStop(1, "rgba(180, 200, 235, 0)");
  } else {
    const [cr, cg, cb] = key.split("_");
    grad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, 1)`);
    grad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
  }
  octx.fillStyle = grad;
  octx.fillRect(0, 0, 32, 32);

  haloCache.set(key, off);
  return off;
}

function getTintedSpark(frame: number, r: number, g: number, b: number): HTMLCanvasElement | null {
  const img = sparkImages[frame];
  if (!img) return null;

  const qr = Math.round(r / 16) * 16;
  const qg = Math.round(g / 16) * 16;
  const qb = Math.round(b / 16) * 16;
  const cr = Math.min(255, Math.max(0, qr));
  const cg = Math.min(255, Math.max(0, qg));
  const cb = Math.min(255, Math.max(0, qb));
  const key = `${frame}_${cr}_${cg}_${cb}`;

  const cached = tintedCache.get(key);
  if (cached) return cached;

  if (tintedCache.size > 480) {
    const firstKey = tintedCache.keys().next().value;
    if (firstKey !== undefined) tintedCache.delete(firstKey);
  }

  const off = document.createElement("canvas");
  off.width = img.width || 16;
  off.height = img.height || 16;
  const octx = off.getContext("2d");
  if (!octx) return null;

  octx.imageSmoothingEnabled = false;
  octx.drawImage(img, 0, 0);
  octx.globalCompositeOperation = "multiply";
  octx.fillStyle = `rgb(${cr},${cg},${cb})`;
  octx.fillRect(0, 0, off.width, off.height);
  octx.globalCompositeOperation = "destination-in";
  octx.drawImage(img, 0, 0);
  octx.globalCompositeOperation = "source-over";

  tintedCache.set(key, off);
  return off;
}

// ============================================================================
// Firework Spawning & Minecraft Explosion Algorithms
// ============================================================================
const MAX_SPARKS = 2600;

function launchRocket(preset: FireworkPreset, offsetX = 0, offsetZ = 0): void {
  const flight = Math.max(1, preset.flight || 1);
  // Minecraft Flight:1 range (20..31 ticks), centered around 22..26 ticks so ascent & bloom frame cleanly
  const lifetime = 10 * (flight + 1) + 2 + randInt(3) + randInt(3);
  rockets.push({
    preset,
    x: offsetX,
    y: 0.4,
    z: offsetZ,
    px: offsetX,
    py: 0.4,
    pz: offsetZ,
    vx: randGaussian() * 0.0012,
    vy: 0.05,
    vz: randGaussian() * 0.0012,
    age: 0,
    lifetime,
  });
  playLaunchSound();
  wakeLoop?.();
}

function launchActive(): void {
  const jitterX = rockets.length > 0 ? randRange(-3.2, 3.2) : randRange(-0.8, 0.8);
  const jitterZ = rockets.length > 0 ? randRange(-2.0, 2.0) : randRange(-0.6, 0.6);
  launchRocket(activePreset.value, jitterX, jitterZ);
}

function selectAndLaunch(id: string): void {
  if (!FIREWORK_PRESETS[id]) return;
  selectedId.value = id;
  launchRocket(FIREWORK_PRESETS[id], randRange(-1.2, 1.2), randRange(-0.8, 0.8));
}

function launchAllSalvo(): void {
  const list = allPresets.value;
  const spread = 18.0;
  list.forEach((preset, idx) => {
    const t = list.length > 1 ? idx / (list.length - 1) - 0.5 : 0;
    pendingSalvo.push({
      delayTicks: idx * 5,
      preset,
      x: t * spread + randRange(-0.5, 0.5),
      z: randRange(-1.8, 1.8),
    });
  });
  wakeLoop?.();
}

let sparkCursor = 0;

function pushSpark(p: SparkParticle): void {
  if (sparks.length >= MAX_SPARKS) {
    // 环形覆盖最旧粒子，避免 O(N) 的 Array.shift()
    sparks[sparkCursor % MAX_SPARKS] = p;
    sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
    return;
  }
  sparks.push(p);
}

function createExplosionSpark(
  x: number,
  y: number,
  z: number,
  vx: number,
  vy: number,
  vz: number,
  colors: Rgb[],
  fadeColors: Rgb[],
  trail: boolean,
  flicker: boolean,
  sizeScale = 1.0,
): void {
  const col = colors[randInt(colors.length)] ?? { r: 255, g: 255, b: 255 };
  const fade = fadeColors.length > 0 ? fadeColors[randInt(fadeColors.length)] : null;
  pushSpark({
    x,
    y,
    z,
    px: x,
    py: y,
    pz: z,
    vx,
    vy,
    vz,
    r: col.r,
    g: col.g,
    b: col.b,
    fadeR: fade ? fade.r : null,
    fadeG: fade ? fade.g : null,
    fadeB: fade ? fade.b : null,
    age: 0,
    maxAge: 46 + randInt(12),
    trail,
    flicker,
    isTrailChild: false,
    sizeScale,
    phase: randInt(4),
  });
}

function createBallExplosion(
  x: number,
  y: number,
  z: number,
  speed: number,
  gridSize: number,
  colors: Rgb[],
  fadeColors: Rgb[],
  trail: boolean,
  flicker: boolean,
): void {
  for (let i = -gridSize; i <= gridSize; i++) {
    for (let j = -gridSize; j <= gridSize; j++) {
      for (let k = -gridSize; k <= gridSize; k++) {
        const dx = j + (Math.random() - Math.random()) * 0.5;
        const dy = i + (Math.random() - Math.random()) * 0.5;
        const dz = k + (Math.random() - Math.random()) * 0.5;
        const len = Math.sqrt(dx * dx + dy * dy + dz * dz) / speed + randGaussian() * 0.05;
        if (len <= 0.001) continue;
        createExplosionSpark(
          x,
          y,
          z,
          dx / len,
          dy / len,
          dz / len,
          colors,
          fadeColors,
          trail,
          flicker,
          gridSize >= 3 ? 1.08 : 0.96,
        );
        if (i !== -gridSize && i !== gridSize && j !== -gridSize && j !== gridSize) {
          k += gridSize * 2 - 1;
        }
      }
    }
  }
}

function createShapeExplosion(
  x: number,
  y: number,
  z: number,
  speed: number,
  shape: [number, number][],
  colors: Rgb[],
  fadeColors: Rgb[],
  trail: boolean,
  flicker: boolean,
  keepShape: boolean,
): void {
  const startX = shape[0][0];
  const startY = shape[0][1];
  createExplosionSpark(x, y, z, startX * speed, startY * speed, 0, colors, fadeColors, trail, flicker, 1.05);

  // Mild random 3D yaw so the star silhouette stays crisp from default angle while remaining true 3D
  const angle = keepShape ? 0 : randRange(-0.52, 0.52);
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);

  for (let side = 0; side < 2; side++) {
    const mirror = side === 0 ? 1 : -1;
    let prevX = shape[0][0];
    let prevY = shape[0][1];

    for (let idx = 1; idx < shape.length; idx++) {
      const curX = shape[idx][0];
      const curY = shape[idx][1];

      for (let step = 0.2; step <= 1.001; step += 0.2) {
        const rawX = (prevX + (curX - prevX) * step) * speed * mirror;
        const rawY = (prevY + (curY - prevY) * step) * speed;
        const vx = rawX * cosA + (keepShape ? 0 : randRange(-0.014, 0.014));
        const vy = rawY + (keepShape ? 0 : randRange(-0.014, 0.014));
        const vz = rawX * sinA + (keepShape ? 0 : randRange(-0.014, 0.014));
        createExplosionSpark(x, y, z, vx, vy, vz, colors, fadeColors, trail, flicker, 1.04);
      }

      prevX = curX;
      prevY = curY;
    }
  }

  // Fill slight starburst core rays for Minecraft Star density
  if (!keepShape) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const spd = speed * randRange(0.2, 0.45);
      const rx = Math.cos(a) * spd;
      const ry = Math.sin(a) * spd;
      createExplosionSpark(
        x,
        y,
        z,
        rx * cosA,
        ry,
        rx * sinA + randRange(-0.04, 0.04),
        colors,
        fadeColors,
        trail,
        flicker,
        0.9,
      );
    }
  }
}

function createBurstExplosion(
  x: number,
  y: number,
  z: number,
  colors: Rgb[],
  fadeColors: Rgb[],
  trail: boolean,
  flicker: boolean,
): void {
  const vxBase = randGaussian() * 0.05;
  const vzBase = randGaussian() * 0.05;
  for (let i = 0; i < 75; i++) {
    const vx = vxBase + randGaussian() * 0.15;
    const vy = Math.random() * 0.5;
    const vz = vzBase + randGaussian() * 0.15;
    createExplosionSpark(x, y, z, vx, vy, vz, colors, fadeColors, trail, flicker, 1.0);
  }
}

function triggerSingleExplosion(x: number, y: number, z: number, exp: FireworkExplosionDef): void {
  const colors = (exp.colors.length ? exp.colors : ["#FFFFFF"]).map(hexToRgb);
  const fadeColors = (exp.fadeColors ?? []).map(hexToRgb);

  // Center flash (tint gently toward primary color, keep luminous for dark bursts)
  const primary = colors[0];
  const flashCol =
    luminance(primary) < 0.15
      ? { r: 225, g: 235, b: 255 }
      : {
          r: Math.round(primary.r * 0.55 + 255 * 0.45),
          g: Math.round(primary.g * 0.55 + 255 * 0.45),
          b: Math.round(primary.b * 0.55 + 255 * 0.45),
        };
  flashes.push({
    x,
    y,
    z,
    r: flashCol.r,
    g: flashCol.g,
    b: flashCol.b,
    age: 0,
    maxAge: 5,
  });

  playBlastSound(exp.type === 1);

  switch (exp.type) {
    case 1: // Large Ball
      createBallExplosion(x, y, z, 0.5, 3, colors, fadeColors, exp.trail, exp.flicker);
      break;
    case 2: // Star
      createShapeExplosion(x, y, z, 0.5, STAR_COORDS, colors, fadeColors, exp.trail, exp.flicker, false);
      break;
    case 3: // Creeper
      createShapeExplosion(x, y, z, 0.5, CREEPER_COORDS, colors, fadeColors, exp.trail, exp.flicker, true);
      break;
    case 4: // Burst
      createBurstExplosion(x, y, z, colors, fadeColors, exp.trail, exp.flicker);
      break;
    case 0: // Small Ball
    default:
      createBallExplosion(x, y, z, 0.25, 2, colors, fadeColors, exp.trail, exp.flicker);
      break;
  }
}

// ============================================================================
// 20 TPS Fixed Simulation Step
// ============================================================================
let idleTicks = 0;
let showcaseCycleIndex = 0;

function stepSimulationTick(): void {
  // 1. Staggered salvo queue
  for (let i = pendingSalvo.length - 1; i >= 0; i--) {
    const item = pendingSalvo[i];
    if (item.delayTicks <= 0) {
      launchRocket(item.preset, item.x, item.z);
      pendingSalvo.splice(i, 1);
    } else {
      item.delayTicks--;
    }
  }

  // 2. Rockets ascending
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.px = r.x;
    r.py = r.y;
    r.pz = r.z;

    r.vx = Math.max(-0.08, Math.min(0.08, r.vx * 1.12));
    r.vz = Math.max(-0.08, Math.min(0.08, r.vz * 1.12));
    r.vy += 0.04;

    r.x += r.vx;
    r.y += r.vy;
    r.z += r.vz;
    r.age++;

    // Rocket ascending tail sparks (white/warm ember)
    if (r.age > 0) {
      for (let s = 0; s < 2; s++) {
        pushSpark({
          x: r.x + randRange(-0.08, 0.08),
          y: r.y - 0.25,
          z: r.z + randRange(-0.08, 0.08),
          px: r.x,
          py: r.y - 0.25,
          pz: r.z,
          vx: randGaussian() * 0.032,
          vy: -r.vy * 0.28 + randRange(-0.04, 0.02),
          vz: randGaussian() * 0.032,
          r: 255,
          g: s === 0 ? 255 : 238,
          b: s === 0 ? 255 : 196,
          fadeR: 215,
          fadeG: 215,
          fadeB: 225,
          age: 2,
          maxAge: 16 + randInt(7),
          trail: false,
          flicker: false,
          isTrailChild: true,
          sizeScale: 0.72,
          phase: 0,
        });
      }
    }

    if (r.age >= r.lifetime) {
      starters.push({
        x: r.x,
        y: r.y,
        z: r.z,
        explosions: r.preset.explosions,
        life: 0,
        twinkleScheduled: false,
      });
      rockets.splice(i, 1);
    }
  }

  // 3. Explosion starters (authentic Minecraft 2-tick stagger between layers)
  for (let i = starters.length - 1; i >= 0; i--) {
    const st = starters[i];
    if (st.life % 2 === 0) {
      const idx = st.life / 2;
      if (idx < st.explosions.length) {
        triggerSingleExplosion(st.x, st.y, st.z, st.explosions[idx]);
      }
    }
    if (!st.twinkleScheduled && st.life === 11) {
      const hasFlicker = st.explosions.some((e) => e.flicker);
      if (hasFlicker) {
        playTwinkleSound();
      }
      st.twinkleScheduled = true;
    }
    st.life++;
    if (st.life > st.explosions.length * 2 + 12) {
      starters.splice(i, 1);
    }
  }

  // 4. Flashes
  for (let i = flashes.length - 1; i >= 0; i--) {
    flashes[i].age++;
    if (flashes[i].age >= flashes[i].maxAge) {
      flashes.splice(i, 1);
    }
  }

  // 5. Sparks (air drag 0.91, gravity 0.004, FadeColors after half-life, Trail sub-sparks)
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.px = p.x;
    p.py = p.y;
    p.pz = p.z;

    p.x += p.vx;
    p.y += p.vy;
    p.z += p.vz;

    p.vx *= 0.91;
    p.vy *= 0.91;
    p.vz *= 0.91;
    p.vy -= 0.004;

    p.age++;

    // Minecraft SimpleAnimatedParticle fade color interpolation after half lifetime
    if (p.fadeR !== null && p.fadeG !== null && p.fadeB !== null && p.age > p.maxAge / 2) {
      p.r += (p.fadeR - p.r) * 0.2;
      p.g += (p.fadeG - p.g) * 0.2;
      p.b += (p.fadeB - p.b) * 0.2;
    }

    // Minecraft Trail: spawn fading stationary spark behind particle during first half of life
    if (p.trail && !p.isTrailChild && p.age < p.maxAge / 2 && (p.age + p.maxAge) % 2 === 0) {
      pushSpark({
        x: p.x,
        y: p.y,
        z: p.z,
        px: p.x,
        py: p.y,
        pz: p.z,
        vx: 0,
        vy: -0.002,
        vz: 0,
        r: p.r,
        g: p.g,
        b: p.b,
        fadeR: p.fadeR,
        fadeG: p.fadeG,
        fadeB: p.fadeB,
        age: Math.floor(p.maxAge * 0.42),
        maxAge: p.maxAge,
        trail: false,
        flicker: p.flicker,
        isTrailChild: true,
        sizeScale: p.sizeScale * 0.82,
        phase: p.phase,
      });
    }

    if (p.age >= p.maxAge) {
      sparks.splice(i, 1);
    }
  }

  // 6. Auto-loop scheduling when sky settles
  const activeCount = rockets.length + starters.length + pendingSalvo.length + sparks.length + flashes.length;
  if (autoLoop.value && activeCount === 0) {
    idleTicks++;
    if (idleTicks >= 14) {
      idleTicks = 0;
      if (isShowcase.value) {
        const list = allPresets.value;
        const preset = list[showcaseCycleIndex % list.length];
        showcaseCycleIndex++;
        if (preset) {
          selectedId.value = preset.id;
          launchRocket(preset, randRange(-1.5, 1.5), randRange(-0.8, 0.8));
        }
      } else {
        launchRocket(activePreset.value, randRange(-0.5, 0.5), randRange(-0.4, 0.4));
      }
    }
  } else {
    idleTicks = 0;
  }
}

// ============================================================================
// 3D Projection & Canvas Rendering
// ============================================================================
interface ProjectedPoint {
  sx: number;
  sy: number;
  depth: number;
  scale: number;
}

function project3D(
  wx: number,
  wy: number,
  wz: number,
  width: number,
  height: number,
): ProjectedPoint | null {
  const targetY = 10.5;
  const dx = wx;
  const dy = wy - targetY;
  const dz = wz;

  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const rx = dx * cosY - dz * sinY;
  const rz1 = dx * sinY + dz * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const ry = dy * cosP - rz1 * sinP;
  const rz = dy * sinP + rz1 * cosP;

  const camDist = (isShowcase.value ? 36.0 : 32.0) / zoom;
  const depth = camDist - rz;
  if (depth <= 1.2) return null;

  const focal = Math.min(width, height) * 1.15;
  const scale = focal / depth;
  return {
    sx: width * 0.5 + rx * scale,
    sy: height * 0.54 - ry * scale,
    depth,
    scale,
  };
}

function drawBackdrop(ctx: CanvasRenderingContext2D, width: number, height: number, timeSec: number): void {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  if (skyTheme.value === "night") {
    grad.addColorStop(0, "#0b1224");
    grad.addColorStop(0.55, "#152342");
    grad.addColorStop(0.86, "#1f3459");
    grad.addColorStop(1, "#131c2e");
  } else {
    grad.addColorStop(0, "#161734");
    grad.addColorStop(0.45, "#36254a");
    grad.addColorStop(0.8, "#6a4254");
    grad.addColorStop(1, "#2a1f30");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle pixel stars
  for (const star of bgStars) {
    const twinkle = 0.65 + 0.35 * Math.sin(timeSec * 1.8 + star.phase);
    ctx.fillStyle = `rgba(235, 245, 255, ${(star.alpha * twinkle * (skyTheme.value === "night" ? 1 : 0.55)).toFixed(3)})`;
    ctx.fillRect(Math.floor(star.nx * width), Math.floor(star.ny * height), star.size, star.size);
  }

  // Projected Minecraft ground horizon plane at y = 0
  const groundCenter = project3D(0, 0, 0, width, height);
  const horizonY = groundCenter ? Math.min(height - 14, Math.max(height * 0.72, groundCenter.sy)) : height * 0.88;

  const groundGrad = ctx.createLinearGradient(0, horizonY - 4, 0, height);
  groundGrad.addColorStop(0, skyTheme.value === "night" ? "rgba(15, 24, 40, 0.82)" : "rgba(30, 22, 36, 0.82)");
  groundGrad.addColorStop(1, skyTheme.value === "night" ? "rgba(8, 13, 24, 0.96)" : "rgba(18, 13, 24, 0.96)");
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // Subtle launch pad glow marker at (0, 0, 0)
  if (groundCenter) {
    ctx.strokeStyle = "rgba(160, 195, 255, 0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(width, horizonY);
    ctx.stroke();

    const padW = Math.max(18, groundCenter.scale * 1.4);
    const padH = Math.max(4, padW * 0.22);
    const padGrad = ctx.createRadialGradient(
      groundCenter.sx,
      groundCenter.sy,
      1,
      groundCenter.sx,
      groundCenter.sy,
      padW,
    );
    padGrad.addColorStop(0, "rgba(145, 195, 255, 0.35)");
    padGrad.addColorStop(1, "rgba(145, 195, 255, 0)");
    ctx.fillStyle = padGrad;
    ctx.beginPath();
    ctx.ellipse(groundCenter.sx, groundCenter.sy, padW, padH, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

interface RenderItem {
  depth: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

function renderFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  alpha: number,
  timeSec: number,
): void {
  drawBackdrop(ctx, width, height, timeSec);

  const queue: RenderItem[] = [];

  // 1. Rockets
  for (const r of rockets) {
    const ix = r.px + (r.x - r.px) * alpha;
    const iy = r.py + (r.y - r.py) * alpha;
    const iz = r.pz + (r.z - r.pz) * alpha;
    const proj = project3D(ix, iy, iz, width, height);
    if (!proj) continue;

    queue.push({
      depth: proj.depth,
      draw: (c) => {
        const size = Math.max(12, Math.min(28, proj.scale * 0.95));
        // Ascending rocket flame glow
        const glow = c.createRadialGradient(proj.sx, proj.sy + size * 0.25, 0, proj.sx, proj.sy + size * 0.25, size * 0.9);
        glow.addColorStop(0, "rgba(255, 240, 190, 0.85)");
        glow.addColorStop(0.5, "rgba(255, 160, 70, 0.35)");
        glow.addColorStop(1, "rgba(255, 120, 30, 0)");
        c.fillStyle = glow;
        c.beginPath();
        c.arc(proj.sx, proj.sy + size * 0.25, size * 0.9, 0, Math.PI * 2);
        c.fill();

        if (rocketImage) {
          c.save();
          c.translate(proj.sx, proj.sy);
          // firework_rocket.png points top-right (-45 deg), rotate to point straight up
          c.rotate(-Math.PI / 4);
          c.imageSmoothingEnabled = false;
          c.drawImage(rocketImage, -size * 0.5, -size * 0.5, size, size);
          c.restore();
        } else {
          c.fillStyle = "#fff5e0";
          c.fillRect(proj.sx - 2, proj.sy - 5, 4, 10);
        }
      },
    });
  }

  // 2. Explosion center flashes
  for (const f of flashes) {
    const proj = project3D(f.x, f.y, f.z, width, height);
    if (!proj) continue;
    const t = Math.min(1, (f.age + alpha) / f.maxAge);
    const radius = proj.scale * 3.8 * Math.sin((t * Math.PI) * 0.85 + 0.15);
    const opacity = Math.max(0, 0.65 * (1 - t));

    queue.push({
      depth: proj.depth - 0.1,
      draw: (c) => {
        c.save();
        c.globalAlpha = opacity;
        c.globalCompositeOperation = "lighter";
        if (flashImage) {
          const d = radius * 2.2;
          c.drawImage(flashImage, proj.sx - d * 0.5, proj.sy - d * 0.5, d, d);
        } else {
          const g = c.createRadialGradient(proj.sx, proj.sy, 0, proj.sx, proj.sy, radius);
          g.addColorStop(0, `rgba(${f.r}, ${f.g}, ${f.b}, 0.95)`);
          g.addColorStop(1, `rgba(${f.r}, ${f.g}, ${f.b}, 0)`);
          c.fillStyle = g;
          c.beginPath();
          c.arc(proj.sx, proj.sy, radius, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      },
    });
  }

  // 3. Spark particles
  for (const p of sparks) {
    // Flicker visibility gating in second half of life (matches Minecraft SparkParticle)
    const progress = (p.age + alpha) / p.maxAge;
    if (progress >= 1) continue;
    if (p.flicker && progress >= 0.5) {
      const flickStep = Math.floor(p.age + p.phase);
      if (flickStep % 4 >= 2) continue;
    }

    const ix = p.px + (p.x - p.px) * alpha;
    const iy = p.py + (p.y - p.py) * alpha;
    const iz = p.pz + (p.z - p.pz) * alpha;
    const proj = project3D(ix, iy, iz, width, height);
    if (!proj) continue;

    const frame = Math.min(7, Math.max(0, Math.floor(progress * 8)));
    const opacity = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;
    const size = Math.max(3, proj.scale * 0.72 * p.sizeScale);
    const col: Rgb = { r: Math.round(p.r), g: Math.round(p.g), b: Math.round(p.b) };
    const lum = luminance(col);

    queue.push({
      depth: proj.depth,
      draw: (c) => {
        c.save();
        c.globalAlpha = opacity;

        // Soft bloom halo for bright sparks; subtle twilight halo for pure black sparks so they stay crisp
        if (lum > 0.14) {
          c.globalCompositeOperation = "lighter";
          const haloR = size * (p.flicker && progress >= 0.5 ? 1.1 : 0.75);
          const haloSprite = getHaloSprite(col.r, col.g, col.b, false);
          if (haloSprite) {
            c.globalAlpha = opacity * (p.isTrailChild ? 0.22 : 0.34);
            c.drawImage(haloSprite, proj.sx - haloR, proj.sy - haloR, haloR * 2, haloR * 2);
            c.globalAlpha = opacity;
          }
          c.globalCompositeOperation = "source-over";
        } else {
          // Dark / black firework sparks (e.g. 人族烟花 & 战神狼烟) get a faint silvery edge against night sky
          const rimR = size * 0.62;
          const rimSprite = getHaloSprite(0, 0, 0, true);
          if (rimSprite) {
            c.drawImage(rimSprite, proj.sx - rimR, proj.sy - rimR, rimR * 2, rimR * 2);
          }
        }

        const sprite = getTintedSpark(frame, col.r, col.g, col.b);
        if (sprite) {
          c.imageSmoothingEnabled = false;
          c.drawImage(sprite, proj.sx - size * 0.5, proj.sy - size * 0.5, size, size);
        } else {
          c.fillStyle = `rgb(${col.r}, ${col.g}, ${col.b})`;
          const s = Math.max(2, size * 0.45);
          c.fillRect(proj.sx - s * 0.5, proj.sy - s * 0.5, s, s);
        }

        c.restore();
      },
    });
  }

  // Painter's algorithm: farthest first
  queue.sort((a, b) => b.depth - a.depth);
  for (const item of queue) {
    item.draw(ctx);
  }
}

// ============================================================================
// Pointer Interaction (Click to Launch, Drag to Orbit 3D, Wheel to Zoom)
// ============================================================================
function onPointerDown(e: PointerEvent): void {
  isDragging.value = true;
  didDrag = false;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;
  pointerDownX = e.clientX;
  pointerDownY = e.clientY;
  (e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId);
}

function onPointerMove(e: PointerEvent): void {
  if (!isDragging.value) return;
  const dx = e.clientX - lastPointerX;
  const dy = e.clientY - lastPointerY;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;

  if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 5) {
    didDrag = true;
  }
  if (didDrag) {
    yaw += dx * 0.01;
    pitch = Math.max(-0.65, Math.min(0.85, pitch + dy * 0.008));
    wakeLoop?.();
  }
}

function onPointerUp(e: PointerEvent): void {
  if (isDragging.value && !didDrag) {
    launchActive();
  }
  isDragging.value = false;
  (e.currentTarget as HTMLElement)?.releasePointerCapture?.(e.pointerId);
}

function onPointerCancel(e: PointerEvent): void {
  isDragging.value = false;
  didDrag = false;
  (e.currentTarget as HTMLElement)?.releasePointerCapture?.(e.pointerId);
}

function onWheel(e: WheelEvent): void {
  e.preventDefault();
  adjustZoom(e.deltaY > 0 ? -0.1 : 0.1);
}

// ============================================================================
// Lifecycle & Animation Loop
// ============================================================================
let rafId = 0;
let resizeObserver: ResizeObserver | null = null;
let intersectionObserver: IntersectionObserver | null = null;
let stopHeightWatch: (() => void) | null = null;
let isVisible = true;
let canvasCssWidth = 520;
let canvasCssHeight = 360;

onMounted(() => {
  autoLoop.value = prefs.fireworks && !prefs.reducedMotion;
  const canvas = canvasRef.value;
  const stage = stageRef.value;
  if (!canvas || !stage) return;

  // Load official resource pack particle & rocket textures
  for (let i = 0; i < 8; i++) {
    const idx = i;
    loadTexture(`/assets/panling/minecraft/textures/particle/spark_${idx}.png`, (img) => {
      sparkImages[idx] = img;
    });
  }
  loadTexture("/assets/panling/minecraft/textures/particle/flash.png", (img) => {
    flashImage = img;
  });
  const rocket = "/assets/panling/minecraft/textures/item/firework_rocket.png";
  watch(() => prefs.hdTextures, (enabled, _, onCleanup) => {
    const img = new Image();
    img.onload = () => { rocketImage = img; };
    img.onerror = () => {
      img.onerror = null;
      if (enabled) img.src = rocket;
    };
    img.src = (enabled && hdTexture(rocket)) || rocket;
    onCleanup(() => { img.onload = img.onerror = null; });
  }, { immediate: true });

  let lastDpr = Math.min(2, window.devicePixelRatio || 1);

  const syncSize = (): void => {
    const rect = stage.getBoundingClientRect();
    canvasCssWidth = Math.max(260, Math.floor(rect.width));
    canvasCssHeight = stageHeight.value;
    lastDpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(canvasCssWidth * lastDpr);
    canvas.height = Math.floor(canvasCssHeight * lastDpr);
    wakeLoop?.();
  };

  stopHeightWatch = watch(stageHeight, syncSize);

  syncSize();
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(stage);
  }
  if (typeof IntersectionObserver !== "undefined") {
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
        } else {
          wakeLoop?.();
        }
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(stage);
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const TICK_SEC = 0.05; // 20 TPS
  let lastTime = 0;
  let accumulator = 0;

  const loop = (now: number): void => {
    rafId = 0;
    if (disposed || !isVisible) {
      lastTime = 0;
      accumulator = 0;
      return;
    }

    const dt = lastTime > 0 ? Math.min(0.08, Math.max(0, (now - lastTime) / 1000)) : 0;
    lastTime = now;

    const shouldAdvance = autoLoop.value || hasLiveEntities();
    if (shouldAdvance) {
      accumulator += dt;
      let steps = 0;
      while (accumulator >= TICK_SEC && steps < 4) {
        stepSimulationTick();
        accumulator -= TICK_SEC;
        steps++;
      }
    } else {
      accumulator = 0;
    }

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (dpr !== lastDpr) {
      canvas.width = Math.floor(canvasCssWidth * dpr);
      canvas.height = Math.floor(canvasCssHeight * dpr);
      lastDpr = dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderFrame(ctx, canvasCssWidth, canvasCssHeight, accumulator / TICK_SEC, now * 0.001);

    // 关闭自动播放且无存活粒子/待发队列/拖拽交互时停止帧循环，节省后台 CPU/GPU
    if (autoLoop.value || hasLiveEntities() || isDragging.value) {
      rafId = requestAnimationFrame(loop);
    } else {
      lastTime = 0;
      accumulator = 0;
    }
  };

  wakeLoop = () => {
    if (disposed || !isVisible || rafId) return;
    rafId = requestAnimationFrame(loop);
  };

  if (autoLoop.value) {
    launchRocket(activePreset.value, 0, 0);
  } else {
    wakeLoop();
  }
});

onBeforeUnmount(() => {
  disposed = true;
  wakeLoop = null;
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
  stopHeightWatch?.();
  stopHeightWatch = null;
  resizeObserver?.disconnect();
  intersectionObserver?.disconnect();
  if (audioCtx) {
    void audioCtx.close();
    audioCtx = null;
    noiseBuffer = null;
  }
  rockets.length = 0;
  starters.length = 0;
  sparks.length = 0;
  flashes.length = 0;
  pendingSalvo.length = 0;
  tintedCache.clear();
  haloCache.clear();
});

const specLayers = computed(() =>
  activePreset.value.explosions.map((exp, idx) => {
    const fadeColors = (exp.fadeColors ?? []).filter(
      (fc, i) => fc.toUpperCase() !== (exp.colors[i] ?? exp.colors[0] ?? "").toUpperCase(),
    );
    return {
      idx: idx + 1,
      colors: exp.colors,
      fadeColors,
      shapeLabel: FIREWORK_SHAPE_LABELS[exp.type],
      trail: exp.trail,
      flicker: exp.flicker,
    };
  }),
);
</script>

<template>
  <div class="mc-firework-viewer" :class="{ 'is-showcase': isShowcase }">
    <!-- 总览页试放台切换栏 -->
    <div v-if="isShowcase" class="mc-firework-viewer__selector">
      <div class="mc-firework-viewer__pills">
        <button
          v-for="item in allPresets"
          :key="item.id"
          type="button"
          class="mc-firework-viewer__pill"
          :class="{ 'is-active': selectedId === item.id }"
          @click="selectAndLaunch(item.id)"
        >
          <span class="mc-firework-viewer__pill-dots" aria-hidden="true">
            <span
              v-for="(exp, idx) in item.explosions.slice(0, 4)"
              :key="idx"
              class="mc-firework-viewer__dot"
              :style="{ backgroundColor: exp.colors[0] }"
            />
          </span>
          <span>{{ item.name }}</span>
        </button>
      </div>
      <div class="mc-firework-viewer__salvo-wrap">
        <button type="button" class="mc-firework-viewer__salvo-btn" @click="launchAllSalvo">
          六族齐放
        </button>
        <RouterLink :to="activePreset.url" class="mc-firework-viewer__detail-link">
          查看「{{ activePreset.name }}」图鉴 →
        </RouterLink>
      </div>
    </div>

    <!-- 3D 粒子夜空画布 -->
    <div
      ref="stageRef"
      class="mc-firework-viewer__stage"
      :style="{ height: `${stageHeight}px` }"
    >
      <canvas
        ref="canvasRef"
        class="mc-firework-viewer__canvas"
        :class="{ 'is-dragging': isDragging }"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerCancel"
        @wheel="onWheel"
      />
    </div>

    <!-- 控制栏 -->
    <div class="mc-firework-viewer__controls">
      <div class="mc-firework-viewer__title-group">
        <span class="mc-firework-viewer__label">{{ displayLabel }}</span>
        <span class="mc-firework-viewer__meta">
          飞行时间 {{ activePreset.flight }} · {{ activePreset.explosions.length }} 层绽放
        </span>
      </div>
      <div class="mc-firework-viewer__btns">
        <button type="button" class="is-primary" @click="launchActive">发射</button>
        <button type="button" @click="toggleLoop">
          {{ autoLoop ? "暂停循环" : "自动循环" }}
        </button>
        <button type="button" @click="toggleSky">
          {{ skyTheme === "night" ? "夜空" : "黄昏" }}
        </button>
        <button
          type="button"
          :class="{ 'is-active': soundEnabled }"
          @click="toggleSound"
        >
          {{ soundEnabled ? "音效开" : "音效关" }}
        </button>
        <button type="button" aria-label="放大" @click="adjustZoom(0.18)">+</button>
        <button type="button" aria-label="缩小" @click="adjustZoom(-0.18)">-</button>
        <button type="button" @click="resetView">重置</button>
      </div>
    </div>

    <!-- 绽放层参数分解 -->
    <div v-if="showSpecs" class="mc-firework-viewer__specs">
      <div class="mc-firework-viewer__layers">
        <span
          v-for="layer in specLayers"
          :key="layer.idx"
          class="mc-firework-viewer__layer"
        >
          <span class="mc-firework-viewer__layer-idx">#{{ layer.idx }}</span>
          <span
            v-for="(c, ci) in layer.colors"
            :key="`c-${ci}`"
            class="mc-firework-viewer__swatch"
            :style="{ backgroundColor: c }"
            :title="advanced ? c : undefined"
          />
          <template v-if="layer.fadeColors.length">
            <span class="mc-firework-viewer__arrow">→</span>
            <span
              v-for="(fc, fi) in layer.fadeColors"
              :key="`f-${fi}`"
              class="mc-firework-viewer__swatch"
              :style="{ backgroundColor: fc }"
              :title="advanced ? `淡化至 ${fc}` : undefined"
            />
          </template>
          <span class="mc-firework-viewer__shape">{{ layer.shapeLabel }}</span>
          <span v-if="layer.trail" class="mc-firework-viewer__tag">拖尾</span>
          <span v-if="layer.flicker" class="mc-firework-viewer__tag is-flicker">闪烁</span>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.mc-firework-viewer {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  max-width: 600px;
  margin-block: 14px;
  padding: 12px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-radius: 12px;
  background: var(--vp-c-bg-alt, #f6f6f7);
  color: var(--vp-c-text, #3c3c43);
  box-sizing: border-box;

  &.is-showcase {
    max-width: 100%;
  }

  &__selector {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  &__pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  &__pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 999px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: border-color 0.15s, background-color 0.15s, color 0.15s;

    &:hover {
      border-color: var(--vp-c-accent, #3eaf7c);
    }

    &.is-active {
      border-color: var(--vp-c-accent, #3eaf7c);
      background: var(--vp-c-accent-soft, rgba(62, 175, 124, 0.14));
      color: var(--vp-c-accent, #3eaf7c);
    }
  }

  &__pill-dots {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }

  &__dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    border: 1px solid rgba(128, 128, 128, 0.45);
    display: inline-block;
  }

  &__salvo-wrap {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  &__salvo-btn {
    padding: 4px 12px;
    border: 1px solid var(--vp-c-accent, #3eaf7c);
    border-radius: 999px;
    background: var(--vp-c-accent, #3eaf7c);
    color: #fff;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.15s, transform 0.1s;

    &:hover {
      opacity: 0.9;
    }

    &:active {
      transform: scale(0.97);
    }
  }

  &__detail-link {
    font-size: 12px;
    font-weight: 500;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  &__stage {
    position: relative;
    width: 100%;
    border-radius: 8px;
    overflow: hidden;
    background: #0b1224;
    border: 1px solid rgba(120, 150, 210, 0.22);
    touch-action: none;
  }

  &__canvas {
    display: block;
    width: 100%;
    height: 100%;
    cursor: pointer;

    &.is-dragging {
      cursor: grabbing;
    }
  }

  &__controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 12px;
  }

  &__title-group {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 8px;
  }

  &__label {
    font-weight: 600;
    color: var(--vp-c-text, #3c3c43);
  }

  &__meta {
    font-size: 11px;
    color: var(--vp-c-text-mute, #666);
  }

  &__btns {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 4px;

    button {
      padding: 3px 8px;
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

      &.is-primary {
        border-color: var(--vp-c-accent, #3eaf7c);
        background: var(--vp-c-accent, #3eaf7c);
        color: #fff;
        font-weight: 500;

        &:hover {
          opacity: 0.9;
        }
      }

      &.is-active {
        border-color: var(--vp-c-accent, #3eaf7c);
        color: var(--vp-c-accent, #3eaf7c);
      }
    }
  }

  &__specs {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 6px;
    border-top: 1px dashed var(--vp-c-divider, #e2e2e3);
  }

  &__layers {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  &__layer {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 7px;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 6px;
    background: var(--vp-c-bg-elv, #fff);
    font-size: 11px;
    line-height: 1.4;
  }

  &__layer-idx {
    color: var(--vp-c-text-mute, #666);
    font-variant-numeric: tabular-nums;
  }

  &__swatch {
    width: 10px;
    height: 10px;
    border-radius: 2px;
    border: 1px solid rgba(128, 128, 128, 0.55);
    display: inline-block;
  }

  &__arrow {
    color: var(--vp-c-text-mute, #888);
    font-size: 10px;
  }

  &__shape {
    color: var(--vp-c-text, #3c3c43);
    font-weight: 500;
  }

  &__tag {
    padding: 0 4px;
    border-radius: 4px;
    font-size: 10px;
    background: rgba(100, 149, 237, 0.16);
    color: var(--vp-c-text, #3c3c43);

    &.is-flicker {
      background: rgba(245, 176, 65, 0.22);
    }
  }
}
</style>
