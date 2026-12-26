<script setup lang="ts">
import { prefs, useAdvancedTips } from "../preferences.js";
import { onBeforeUnmount, onMounted, ref } from "vue";

const advancedTips = useAdvancedTips();

interface FaceDef {
  uv?: [number, number, number, number];
  texture: string;
  rotation?: number;
}

interface ElementDef {
  from: [number, number, number];
  to: [number, number, number];
  rotation?: {
    origin: [number, number, number];
    axis: "x" | "y" | "z";
    angle: number;
    rescale?: boolean;
  };
  faces: Partial<Record<"north" | "south" | "east" | "west" | "up" | "down", FaceDef>>;
}

interface McModelJson {
  display?: { thirdperson_lefthand?: { scale: number[]; translation: number[] } };
  parent?: string;
  textures?: Record<string, string>;
  elements?: ElementDef[];
}

async function loadModel(url: string, signal: AbortSignal): Promise<McModelJson> {
  const visited = new Set<string>();
  let textures: Record<string, string> = {};
  while (!visited.has(url)) {
    visited.add(url);
    const resp = await fetch(url, { signal });
    if (!resp.ok) throw new Error(`HTTP ${resp.status} · ${url}`);
    const model: McModelJson = await resp.json();
    // Child textures override the slots used by the parent's faces.
    textures = { ...model.textures, ...textures };
    if (model.elements?.length || !model.parent) {
      return { ...model, textures };
    }
    const [namespace, path] = model.parent.includes(":")
      ? model.parent.split(":")
      : ["minecraft", model.parent];
    url = `/assets/panling/${namespace}/models/${path}.json`;
  }
  throw new Error(`模型循环引用：${url}`);
}

const props = withDefaults(
  defineProps<{
    model: string;
    wetSpongeOffhand?: boolean;
    poster?: string;
    autoRotate?: boolean;
    label?: string;
    tiltZ?: number;
    initialYaw?: number;
    initialPitch?: number;
    size?: number;
  }>(),
  {
    autoRotate: true,
    label: "3D 模型预览",
    tiltZ: -35,
    initialYaw: 0.6,
    initialPitch: 0.25,
    size: 260,
  },
);

const canvasRef = ref<HTMLCanvasElement | null>(null);
const rotating = ref(props.autoRotate);
const ready = ref(false);
const loadError = ref<string | null>(null);
const isDragging = ref(false);

let rafId = 0;
let render: FrameRequestCallback | undefined;
let visible = true;
let releaseGl: (() => void) | undefined;
let observer: IntersectionObserver | undefined;
const controller = new AbortController();
let yaw = props.initialYaw;
let pitch = props.initialPitch;
let zoom = 1.0;
let lastX = 0;
let lastY = 0;

function requestRender(): void {
  if (visible && render && !rafId) rafId = requestAnimationFrame(render);
}

function resetView(): void {
  yaw = props.initialYaw;
  pitch = props.initialPitch;
  zoom = 1.0;
  requestRender();
}

function toggleRotate(): void {
  rotating.value = !rotating.value;
  requestRender();
}

function adjustZoom(delta: number): void {
  zoom = Math.min(2.4, Math.max(0.5, zoom + delta));
  requestRender();
}

function resolveTextureUrl(refName: string, textures: Record<string, string>): string {
  let cur = refName;
  let guard = 0;
  while (cur.startsWith("#") && guard < 10) {
    const key = cur.slice(1);
    if (!textures[key]) break;
    cur = textures[key];
    guard++;
  }
  let ns = "minecraft";
  let rel = cur;
  const idx = cur.indexOf(":");
  if (idx !== -1) {
    ns = cur.slice(0, idx);
    rel = cur.slice(idx + 1);
  }
  return `/assets/panling/${ns}/textures/${rel}.png`;
}

function rotatePoint(
  p: [number, number, number],
  rot?: ElementDef["rotation"],
): [number, number, number] {
  if (!rot || !rot.angle) return p;
  const [ox, oy, oz] = rot.origin;
  let x = p[0] - ox;
  let y = p[1] - oy;
  let z = p[2] - oz;
  const rad = (rot.angle * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  if (rot.axis === "x") {
    const ny = y * c - z * s;
    const nz = y * s + z * c;
    y = ny;
    z = nz;
  } else if (rot.axis === "y") {
    const nx = x * c + z * s;
    const nz = -x * s + z * c;
    x = nx;
    z = nz;
  } else if (rot.axis === "z") {
    const nx = x * c - y * s;
    const ny = x * s + y * c;
    x = nx;
    y = ny;
  }
  return [x + ox, y + oy, z + oz];
}

// 站内 Len__kun 使用旧版 64×32 皮肤，左右肢体共用贴图。
function playerParts(): ElementDef[] {
  function part(x: number, y: number, w: number, h: number, d: number,
                u: number, v: number, inflate = 0): ElementDef {
    const face = (a: number, b: number, width: number, height: number): FaceDef => ({
      texture: "#player",
      uv: [a / 4, b / 2, (a + width) / 4, (b + height) / 2],
    });
    return {
      from: [x - w / 2 - inflate, y - inflate, -d / 2 - inflate],
      to: [x + w / 2 + inflate, y + h + inflate, d / 2 + inflate],
      faces: {
        up: face(u + d, v, w, d), down: face(u + d + w, v, w, d),
        west: face(u, v + d, d, h), south: face(u + d, v + d, w, h),
        east: face(u + d + w, v + d, d, h), north: face(u + 2 * d + w, v + d, w, h),
      },
    };
  }
  return [
    part(0, 24, 8, 8, 8, 0, 0), part(0, 24, 8, 8, 8, 32, 0, 0.5),
    part(0, 12, 8, 12, 4, 16, 16),
    ...[-1, 1].flatMap(side => [
      part(side * 6, 12, 4, 12, 4, 40, 16),
      part(side * 2, 0, 4, 12, 4, 0, 16),
    ]),
  ];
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

function mat4RotateZ(rad: number): Float32Array {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const out = new Float32Array(16);
  out[0] = c;
  out[1] = s;
  out[4] = -s;
  out[5] = c;
  out[10] = 1;
  out[15] = 1;
  return out;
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
  pitch = Math.max(-1.45, Math.min(1.45, pitch + dy * 0.012));
  requestRender();
}

function onPointerUp(e: PointerEvent): void {
  isDragging.value = false;
  requestRender();
  (e.currentTarget as HTMLElement)?.releasePointerCapture?.(e.pointerId);
}

function onWheel(e: WheelEvent): void {
  e.preventDefault();
  adjustZoom(e.deltaY > 0 ? -0.12 : 0.12);
}

onMounted(async () => {
  rotating.value = props.autoRotate && prefs.rotate && !prefs.reducedMotion;
  const canvas = canvasRef.value;
  if (!canvas) return;

  const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) {
    loadError.value = "当前浏览器不支持 WebGL 3D 渲染";
    return;
  }

  releaseGl = () => gl.getExtension("WEBGL_lose_context")?.loseContext();
  let data: McModelJson;
  try {
    data = await loadModel(props.model, controller.signal);
  } catch (err) {
    if (controller.signal.aborted) return;
    loadError.value = `无法加载模型：${String(err)}`;
    return;
  }
  if (controller.signal.aborted) return;

  const elements = data.elements ?? [];
  const texturesMap = data.textures ?? {};
  if (props.wetSpongeOffhand && data.display?.thirdperson_lefthand) {
    // 湿海绵的 [90, 180, 0] 抵消持物旋转。左手握点相对脚底为 (6, 12, 2)。
    const { scale, translation: [tx, ty, tz] } = data.display.thirdperson_lefthand;
    const center = [6 + tx, 12 + tz, 2 + ty];
    for (const el of elements) {
      for (const point of [el.from, el.to]) {
        for (let i = 0; i < 3; i++) point[i] = center[i] + (point[i] - 8) * scale[i];
      }
    }
    elements.unshift(...playerParts());
  }
  if (!elements.length) {
    loadError.value = "模型不包含 3D 元素";
    return;
  }

  // Group geometry by resolved texture URL
  interface Batch {
    url: string;
    verts: number[]; // x, y, z, u, v, shade
    buffer?: WebGLBuffer | null;
    texture?: WebGLTexture | null;
    count?: number;
  }
  const batches = new Map<string, Batch>();

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  const SHADE: Record<string, number> = {
    up: 1.0,
    north: 0.88,
    south: 0.88,
    east: 0.74,
    west: 0.74,
    down: 0.6,
  };

  for (const el of elements) {
    const [x1, y1, z1] = el.from;
    const [x2, y2, z2] = el.to;

    const faceDefs: Record<
      "north" | "south" | "east" | "west" | "up" | "down",
      { corners: [number, number, number][]; defaultUv: [number, number, number, number] }
    > = {
      north: {
        corners: [
          [x2, y2, z1],
          [x2, y1, z1],
          [x1, y1, z1],
          [x1, y2, z1],
        ],
        defaultUv: [16 - x2, 16 - y2, 16 - x1, 16 - y1],
      },
      south: {
        corners: [
          [x1, y2, z2],
          [x1, y1, z2],
          [x2, y1, z2],
          [x2, y2, z2],
        ],
        defaultUv: [x1, 16 - y2, x2, 16 - y1],
      },
      east: {
        corners: [
          [x2, y2, z2],
          [x2, y1, z2],
          [x2, y1, z1],
          [x2, y2, z1],
        ],
        defaultUv: [16 - z2, 16 - y2, 16 - z1, 16 - y1],
      },
      west: {
        corners: [
          [x1, y2, z1],
          [x1, y1, z1],
          [x1, y1, z2],
          [x1, y2, z2],
        ],
        defaultUv: [z1, 16 - y2, z2, 16 - y1],
      },
      up: {
        corners: [
          [x1, y2, z1],
          [x1, y2, z2],
          [x2, y2, z2],
          [x2, y2, z1],
        ],
        defaultUv: [x1, z1, x2, z2],
      },
      down: {
        corners: [
          [x1, y1, z2],
          [x1, y1, z1],
          [x2, y1, z1],
          [x2, y1, z2],
        ],
        defaultUv: [x1, 16 - z2, x2, 16 - z1],
      },
    };

    for (const [dir, face] of Object.entries(el.faces) as [
      keyof typeof faceDefs,
      FaceDef | undefined,
    ][]) {
      if (!face) continue;
      const spec = faceDefs[dir];
      const corners = spec.corners.map((c) => rotatePoint(c, el.rotation));
      for (const [cx, cy, cz] of corners) {
        if (cx < minX) minX = cx;
        if (cy < minY) minY = cy;
        if (cz < minZ) minZ = cz;
        if (cx > maxX) maxX = cx;
        if (cy > maxY) maxY = cy;
        if (cz > maxZ) maxZ = cz;
      }

      const [u1, v1, u2, v2] = (face.uv ?? spec.defaultUv).map((v) => v / 16);
      let uvs: [number, number][] = [
        [u1, v1],
        [u1, v2],
        [u2, v2],
        [u2, v1],
      ];
      const steps = (((face.rotation ?? 0) / 90) % 4 + 4) % 4;
      for (let s = 0; s < steps; s++) {
        uvs = [uvs[3], uvs[0], uvs[1], uvs[2]];
      }

      const url = props.wetSpongeOffhand && face.texture === "#player"
        ? "/assets/panling/items/derived/skin_len__kun.png"
        : resolveTextureUrl(face.texture, texturesMap);
      let batch = batches.get(url);
      if (!batch) {
        batch = { url, verts: [] };
        batches.set(url, batch);
      }

      const shade = SHADE[dir] ?? 0.85;
      const indices = [0, 1, 2, 0, 2, 3];
      for (const idx of indices) {
        const [vx, vy, vz] = corners[idx];
        const [tu, tv] = uvs[idx];
        batch.verts.push(vx, vy, vz, tu, tv, shade);
      }
    }
  }

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const cz = (minZ + maxZ) / 2;
  const radius =
    Math.hypot(maxX - minX, maxY - minY, maxZ - minZ) * 0.5 || 8;

  // Center vertices around origin
  for (const batch of batches.values()) {
    for (let i = 0; i < batch.verts.length; i += 6) {
      batch.verts[i] -= cx;
      batch.verts[i + 1] -= cy;
      batch.verts[i + 2] -= cz;
    }
  }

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
    gl!.shaderSource(sh, src);
    gl!.compileShader(sh);
    return sh;
  }

  const prog = gl.createProgram()!;
  gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, vsSource));
  gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fsSource));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const locPos = gl.getAttribLocation(prog, "aPos");
  const locUv = gl.getAttribLocation(prog, "aUv");
  const locShade = gl.getAttribLocation(prog, "aShade");
  const locMvp = gl.getUniformLocation(prog, "uMvp");
  const locTex = gl.getUniformLocation(prog, "uTex");

  const loadTex = ({ url, verts }: Batch): Promise<WebGLTexture> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (controller.signal.aborted) return reject(controller.signal.reason);
        // 静水贴图是纵向动画条，只取第一帧。
        if (props.wetSpongeOffhand && url.endsWith("/water_still.png")) {
          const frameHeight = img.width / img.height;
          for (let i = 4; i < verts.length; i += 6) verts[i] *= frameHeight;
        }
        const tex = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        resolve(tex);
      };
      img.onerror = () => reject(new Error(`Texture load failed: ${url}`));
      img.src = url;
    });

  try {
    for (const batch of batches.values()) {
      batch.texture = await loadTex(batch);
      if (controller.signal.aborted) return;
      batch.buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, batch.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(batch.verts), gl.STATIC_DRAW);
      batch.count = batch.verts.length / 6;
    }
  } catch (err) {
    if (controller.signal.aborted) return;
    loadError.value = `贴图加载失败：${String(err)}`;
    return;
  }

  gl.enable(gl.DEPTH_TEST);
  if (props.wetSpongeOffhand) {
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  gl.clearColor(0, 0, 0, 0);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(props.size * dpr);
  canvas.height = Math.round(props.size * dpr);
  gl.viewport(0, 0, canvas.width, canvas.height);

  const tiltZRad = (props.tiltZ * Math.PI) / 180;
  let lastTime = performance.now();

  render = (now) => {
    rafId = 0;
    if (!visible) return;
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    if (rotating.value && !isDragging.value) {
      yaw += dt * 0.7;
      requestRender();
    }

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const proj = mat4Perspective((38 * Math.PI) / 180, 1, 0.1, 200);
    const dist = (radius * 3.15) / zoom;
    let mvp = mat4Multiply(proj, mat4Translate(0, 0, -dist));
    mvp = mat4Multiply(mvp, mat4RotateX(pitch));
    mvp = mat4Multiply(mvp, mat4RotateY(yaw));
    mvp = mat4Multiply(mvp, mat4RotateZ(tiltZRad));

    gl.uniformMatrix4fv(locMvp, false, mvp);
    gl.uniform1i(locTex, 0);

    for (const batch of batches.values()) {
      if (!batch.buffer || !batch.texture || !batch.count) continue;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, batch.texture);
      gl.bindBuffer(gl.ARRAY_BUFFER, batch.buffer);
      const stride = 6 * 4;
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(locUv);
      gl.vertexAttribPointer(locUv, 2, gl.FLOAT, false, stride, 3 * 4);
      gl.enableVertexAttribArray(locShade);
      gl.vertexAttribPointer(locShade, 1, gl.FLOAT, false, stride, 5 * 4);
      gl.drawArrays(gl.TRIANGLES, 0, batch.count);
    }

    ready.value = true;
  };

  if (typeof IntersectionObserver !== "undefined") {
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      requestRender();
    });
    observer.observe(canvas);
  }
  requestRender();
});

onBeforeUnmount(() => {
  controller.abort();
  render = undefined;
  observer?.disconnect();
  if (rafId) cancelAnimationFrame(rafId);
  releaseGl?.();
});
</script>

<template>
  <div class="mc-model-viewer">
    <div class="mc-model-viewer__stage" :style="{ width: `${size}px` }">
      <img v-if="poster && !ready" :src="poster" :alt="label" class="mc-model-viewer__poster" no-view />
      <canvas
        v-if="!loadError"
        ref="canvasRef"
        class="mc-model-viewer__canvas"
        :class="{ 'is-dragging': isDragging }"
        :aria-label="label"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @wheel="onWheel"
      />
      <div v-else-if="!poster" class="mc-model-viewer__error">{{ advancedTips ? loadError : loadError?.split("：")[0] }}</div>
      <span v-if="ready || poster" class="mc-model-viewer__badge" :title="advancedTips && loadError || undefined">
        {{ loadError ? "静态预览" : ready ? "3D 模型 · 拖拽旋转" : "正在加载模型…" }}
      </span>
    </div>
    <div class="mc-model-viewer__controls">
      <span class="mc-model-viewer__label">{{ label }}</span>
      <div v-if="!loadError" class="mc-model-viewer__btns">
        <button type="button" @click="toggleRotate">
          {{ rotating ? "暂停旋转" : "自动旋转" }}
        </button>
        <button type="button" @click="adjustZoom(0.2)" aria-label="放大">+</button>
        <button type="button" @click="adjustZoom(-0.2)" aria-label="缩小">-</button>
        <button type="button" @click="resetView">重置</button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.mc-model-viewer {
  box-sizing: border-box;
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
    max-width: 100%;
    aspect-ratio: 1;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: radial-gradient(circle at center, rgba(128, 128, 128, 0.14), transparent 72%);
    overflow: hidden;
    touch-action: none;
  }

  &__poster {
    position: absolute;
    width: 100%;
    pointer-events: none;
  }

  &__canvas {
    width: 100%;
    height: 100%;
    display: block;
    cursor: grab;

    &.is-dragging {
      cursor: grabbing;
    }
  }

  &__badge {
    position: absolute;
    left: 8px;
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

  &__controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    font-size: 12px;
  }

  &__label {
    color: var(--vp-c-text, #3c3c43);
    font-weight: 500;
  }

  &__btns {
    display: inline-flex;
    gap: 4px;

    button {
      padding: 2px 8px;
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
}
</style>
