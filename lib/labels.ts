import type { CareAction, Location, Tightness } from "./types";

export const locationLabel: Record<Location, string> = {
  indoor: "室内",
  window: "靠窗",
  balcony: "阳台",
  outdoor: "露天",
};

export const tightnessLabel: Record<Tightness, string> = {
  normal: "正常",
  dry_fast: "干得快",
  dry_slow: "干得慢",
};

export const actionLabel: Record<CareAction, string> = {
  water: "浇水",
  skip: "跳过浇水",
  feed: "喂食",
  bring_in: "收进来",
  protect: "防寒",
  snooze: "明天再说",
};

export function eventLabel(action: CareAction, subject: string | null) {
  if (action === "snooze" && subject && subject in actionLabel) {
    return `推迟了${actionLabel[subject as CareAction]}`;
  }
  return actionLabel[action];
}

export function weatherLabel(code: number) {
  if (code === 0) return "晴";
  if (code <= 3) return "多云";
  if (code === 45 || code === 48) return "雾";
  if (code >= 51 && code <= 67) return "雨";
  if (code >= 71 && code <= 77) return "雪";
  if (code >= 80 && code <= 82) return "阵雨";
  if (code >= 85 && code <= 86) return "阵雪";
  if (code >= 95) return "雷雨";
  return "多云";
}

export function safeBack(value: string) {
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return value;
  return "/";
}
