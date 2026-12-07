import type { CareAction, Difficulty, Kind, LightLevel, Location, Pot, Tightness } from "./types";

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
  fertilize: "施肥",
  mist: "喷雾",
  repot: "换盆",
  prune: "修剪",
};

export const potLabel: Record<Pot, string> = {
  small: "小盆",
  medium: "中盆",
  large: "大盆",
};

export const lightLabel: Record<LightLevel, string> = {
  bright: "明亮",
  medium: "散射",
  shade: "偏阴",
};

export const difficultyLabel: Record<Difficulty, string> = {
  easy: "好养",
  medium: "一般",
  fussy: "挑一点",
};

export function pourText(pot: Pot, kind: Kind) {
  if (kind === "fish") return "喂到两三分钟能吃完";
  if (pot === "small") return "表土浇湿就够，大约一杯";
  if (pot === "large") return "分两次浇透，底孔出水再停";
  return "浇透，底孔刚出水就停";
}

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
