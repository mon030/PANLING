import { ConverterFactory } from "opencc-js/core";
import fromCn from "opencc-js/from/cn";
import toTw from "opencc-js/to/tw";
import { ZH_TW_OVERRIDES } from "../data/zhTwOverrides.ts";
import { createTextConverter } from "./chinese-variant-core.ts";

/**
 * 按需异步加载的简转繁转换器（仅打包 cn -> tw 台湾正体字典，不强改游戏术语），
 * 并优先应用数据包繁体词典（ZH_TW_OVERRIDES）。
 */
const baseConvert = ConverterFactory(fromCn, toTw);

export const convertToTraditional = createTextConverter(baseConvert, ZH_TW_OVERRIDES);
