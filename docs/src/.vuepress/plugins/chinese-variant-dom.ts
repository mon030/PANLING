type TextConverter = (text: string) => string;

interface TextRecord {
  orig: string;
  converted: string;
}

const SKIP_ALL_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "TEMPLATE",
  "IFRAME",
  "CANVAS",
  "CODE",
  "PRE",
  "KBD",
  "SAMP",
]);

const SKIP_TEXT_SUBTREE_TAGS = new Set([
  ...SKIP_ALL_TAGS,
  "TEXTAREA",
]);

const CONVERTIBLE_ATTRS = ["title", "placeholder", "aria-label", "alt"] as const;
const BUTTON_INPUT_TYPES = new Set(["button", "submit", "reset"]);

function isNoConvertElement(el: Element): boolean {
  if (el.hasAttribute("data-no-zh-convert")) return true;
  if (el.classList?.contains("pl-no-zh-convert")) return true;
  const editable = el.getAttribute("contenteditable");
  if (editable !== null && editable !== "false") return true;
  return false;
}

function shouldSkipElementAll(el: Element | null): boolean {
  let cur: Element | null = el;
  while (cur) {
    if (SKIP_ALL_TAGS.has(cur.tagName) || isNoConvertElement(cur)) return true;
    cur = cur.parentElement;
  }
  return false;
}

function shouldSkipTextNode(node: Text): boolean {
  let cur: Element | null = node.parentElement;
  while (cur) {
    if (SKIP_TEXT_SUBTREE_TAGS.has(cur.tagName) || isNoConvertElement(cur)) return true;
    cur = cur.parentElement;
  }
  return false;
}

function getConvertibleAttributes(el: Element): readonly string[] {
  if (el.tagName === "INPUT") {
    const type = (el.getAttribute("type") || "text").toLowerCase();
    if (BUTTON_INPUT_TYPES.has(type)) {
      return [...CONVERTIBLE_ATTRS, "value"];
    }
  }
  return CONVERTIBLE_ATTRS;
}

export interface ChineseVariantDomController {
  enable(converter: TextConverter): void;
  disable(): void;
  syncTitle(): void;
  isActive(): boolean;
}

export function createChineseVariantDomController(doc: Document = document): ChineseVariantDomController {
  const textRecords = new WeakMap<Text, TextRecord>();
  const attrRecords = new WeakMap<Element, Map<string, TextRecord>>();
  const activeTexts = new Set<Text>();
  const activeElements = new Set<Element>();
  const lockedOptions = new Set<HTMLOptionElement>();

  let active = false;
  let converter: TextConverter | null = null;
  let titleRecord: TextRecord | null = null;
  let bodyObserver: MutationObserver | null = null;
  let headObserver: MutationObserver | null = null;

  const pendingNodes = new Set<Node>();
  const pendingAttrElements = new Set<Element>();
  let flushScheduled = false;

  function convertTextNode(node: Text) {
    if (!active || !converter) return;
    if (shouldSkipTextNode(node)) return;
    const current = node.nodeValue ?? "";
    if (!current) return;

    const existing = textRecords.get(node);
    if (existing && current === existing.converted) {
      activeTexts.add(node);
      return;
    }

    const next = converter(current);
    if (next === current) return;

    // 若 <option> 未显式声明 value 属性，先锁定其原始文本作为 value，避免转换显示文字后导致 select/v-model 失配。
    const parentEl = node.parentElement;
    if (parentEl && parentEl.tagName === "OPTION" && !parentEl.hasAttribute("value")) {
      const opt = parentEl as HTMLOptionElement;
      opt.setAttribute("value", opt.textContent ?? current);
      lockedOptions.add(opt);
    }

    textRecords.set(node, { orig: current, converted: next });
    activeTexts.add(node);
    node.nodeValue = next;
  }

  function convertElementAttrs(el: Element) {
    if (!active || !converter) return;
    if (shouldSkipElementAll(el)) return;

    const attrs = getConvertibleAttributes(el);
    let recordMap = attrRecords.get(el);

    for (const attr of attrs) {
      const current = el.getAttribute(attr);
      if (!current) continue;

      const existing = recordMap?.get(attr);
      if (existing && current === existing.converted) {
        activeElements.add(el);
        continue;
      }

      const next = converter(current);
      if (next === current) continue;

      if (!recordMap) {
        recordMap = new Map();
        attrRecords.set(el, recordMap);
      }
      recordMap.set(attr, { orig: current, converted: next });
      activeElements.add(el);
      el.setAttribute(attr, next);
    }
  }

  function convertSubtree(root: Node) {
    if (!active || !converter) return;

    if (root.nodeType === Node.TEXT_NODE) {
      convertTextNode(root as Text);
      return;
    }

    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) {
      return;
    }

    if (root.nodeType === Node.ELEMENT_NODE) {
      const el = root as Element;
      if (shouldSkipElementAll(el)) return;
      convertElementAttrs(el);
      if (SKIP_TEXT_SUBTREE_TAGS.has(el.tagName)) return;
    }

    const walker = doc.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const el = node as Element;
            if (SKIP_ALL_TAGS.has(el.tagName) || isNoConvertElement(el)) {
              return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      },
    );

    let current: Node | null = walker.nextNode();
    while (current) {
      if (current.nodeType === Node.TEXT_NODE) {
        convertTextNode(current as Text);
      } else if (current.nodeType === Node.ELEMENT_NODE) {
        convertElementAttrs(current as Element);
      }
      current = walker.nextNode();
    }
  }

  function syncTitle() {
    if (!active || !converter) return;
    const current = doc.title;
    if (!current) return;
    if (titleRecord && current === titleRecord.converted) return;
    const next = converter(current);
    if (next === current) return;
    titleRecord = { orig: current, converted: next };
    doc.title = next;
  }

  function scheduleFlush() {
    if (flushScheduled || !active) return;
    flushScheduled = true;
    queueMicrotask(() => {
      flushScheduled = false;
      if (!active) {
        pendingNodes.clear();
        pendingAttrElements.clear();
        return;
      }

      const nodes = [...pendingNodes];
      const attrEls = [...pendingAttrElements];
      pendingNodes.clear();
      pendingAttrElements.clear();

      for (const node of nodes) {
        if (node.isConnected) convertSubtree(node);
      }
      for (const el of attrEls) {
        if (el.isConnected) convertElementAttrs(el);
      }
      syncTitle();
    });
  }

  function startObservers() {
    if (typeof MutationObserver === "undefined") return;

    if (!bodyObserver && doc.body) {
      bodyObserver = new MutationObserver((mutations) => {
        if (!active) return;
        for (const m of mutations) {
          if (m.type === "characterData") {
            pendingNodes.add(m.target);
          } else if (m.type === "attributes") {
            if (m.target.nodeType === Node.ELEMENT_NODE) {
              pendingAttrElements.add(m.target as Element);
            }
          } else if (m.type === "childList") {
            for (const added of m.addedNodes) {
              pendingNodes.add(added);
            }
          }
        }
        if (pendingNodes.size || pendingAttrElements.size) {
          scheduleFlush();
        }
      });

      bodyObserver.observe(doc.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: [...CONVERTIBLE_ATTRS, "value"],
      });
    }

    if (!headObserver && doc.head) {
      headObserver = new MutationObserver(() => {
        if (active) syncTitle();
      });
      headObserver.observe(doc.head, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }
  }

  function stopObservers() {
    bodyObserver?.disconnect();
    bodyObserver = null;
    headObserver?.disconnect();
    headObserver = null;
    pendingNodes.clear();
    pendingAttrElements.clear();
    flushScheduled = false;
  }

  function restoreAll() {
    for (const node of activeTexts) {
      const record = textRecords.get(node);
      if (record && node.isConnected && node.nodeValue === record.converted) {
        node.nodeValue = record.orig;
      }
      textRecords.delete(node);
    }
    activeTexts.clear();

    for (const opt of lockedOptions) {
      if (opt.isConnected) {
        opt.removeAttribute("value");
      }
    }
    lockedOptions.clear();

    for (const el of activeElements) {
      const recordMap = attrRecords.get(el);
      if (recordMap && el.isConnected) {
        for (const [attr, record] of recordMap.entries()) {
          if (el.getAttribute(attr) === record.converted) {
            el.setAttribute(attr, record.orig);
          }
        }
      }
      attrRecords.delete(el);
    }
    activeElements.clear();

    if (titleRecord) {
      if (doc.title === titleRecord.converted) {
        doc.title = titleRecord.orig;
      }
      titleRecord = null;
    }
  }

  return {
    enable(nextConverter: TextConverter) {
      converter = nextConverter;
      active = true;
      doc.documentElement.lang = "zh-TW";
      doc.documentElement.dataset.zhVariant = "zh-TW";
      syncTitle();
      if (doc.body) convertSubtree(doc.body);
      startObservers();
    },

    disable() {
      if (!active) {
        doc.documentElement.lang = "zh-CN";
        delete doc.documentElement.dataset.zhVariant;
        return;
      }
      active = false;
      stopObservers();
      restoreAll();
      doc.documentElement.lang = "zh-CN";
      delete doc.documentElement.dataset.zhVariant;
    },

    syncTitle,

    isActive() {
      return active;
    },
  };
}
