import { ref } from "vue";
import { FRAME_DEFAULTS, type AdvancementFrame, type AdvancementNode } from "./advancementUtils.js";

export type ToastNode = Pick<AdvancementNode, "id" | "title" | "icon" | "frame">;

export function triggerMcToastFromNode({ frame, title, icon }: ToastNode) {
  const { header, headerColor } = FRAME_DEFAULTS[frame] ?? FRAME_DEFAULTS.task;
  fireToast({ frame, title, icon, header, headerColor });
}

// Floating Minecraft Toast queue
interface ActiveToast {
  uid: number;
  frame: AdvancementFrame;
  header: string;
  headerColor: string;
  title: string;
  icon: string;
  leaving: boolean;
}
export const activeToasts = ref<ActiveToast[]>([]);
let toastUid = 1;

// Floating Minecraft Toast system
export function fireToast(opts: Omit<ActiveToast, "uid" | "leaving">) {
  const uid = toastUid++;
  activeToasts.value.push({ ...opts, uid, leaving: false });
  if (activeToasts.value.length > 4) {
    activeToasts.value.shift();
  }
  window.setTimeout(() => dismissToast(uid), 4200);
}

export function dismissToast(uid: number) {
  const item = activeToasts.value.find((t) => t.uid === uid);
  if (!item || item.leaving) return;
  item.leaving = true;
  window.setTimeout(() => {
    activeToasts.value = activeToasts.value.filter((t) => t.uid !== uid);
  }, 320);
}
