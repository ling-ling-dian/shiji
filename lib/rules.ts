import { daysBetween } from "./dates";
import type { CareAction, CareEvent, DayForecast, Specimen } from "./types";

export type CardTone = "normal" | "weather" | "urgent";

export type Card = {
  specimenId: string;
  tone: CardTone;
  kicker: string;
  title: string;
  detail: string;
  primary: { action: CareAction; label: string };
  secondary: { action: "snooze"; label: string; subject: CareAction };
};

const windLimit = 10.8;

export function seasonOf(month: number): "summer" | "winter" | "mild" {
  if (month >= 6 && month <= 8) return "summer";
  if (month === 12 || month <= 2) return "winter";
  return "mild";
}

export function isOutdoor(location: Specimen["location"]) {
  return location === "balcony" || location === "outdoor";
}

export function isWet(day: DayForecast) {
  const codeIsWet = (day.code >= 51 && day.code <= 67) || (day.code >= 71 && day.code <= 77) || (day.code >= 80 && day.code <= 86) || day.code >= 95;
  return day.precipMm >= 1 || codeIsWet || (day.precipProb >= 70 && day.precipMm >= 0.2);
}

export function intervalFor(specimen: Specimen, month: number, heat: boolean) {
  const species = specimen.species;
  let days = species.intervalDays;
  const season = seasonOf(month);
  if (season === "summer") days *= species.summerFactor;
  if (season === "winter") days *= species.winterFactor;
  if (specimen.tightness === "dry_fast") days *= 0.8;
  if (specimen.tightness === "dry_slow") days *= 1.25;
  if (heat && species.heatSensitive && species.kind === "plant" && species.summerFactor < 1) days *= 0.75;
  return Math.max(1, Math.round(days));
}

export function seasonGuide(month: number) {
  const season = seasonOf(month);
  if (season === "summer") {
    return {
      title: "夏天",
      notes: [
        { label: "勤一点", text: "绿萝、月季、三角梅，正午不浇" },
        { label: "反过来", text: "多肉少浇，先通风" },
        { label: "少喂", text: "鱼，吃完就停" },
      ],
    };
  }
  if (season === "winter") {
    return {
      title: "冬天",
      notes: [
        { label: "少浇", text: "月季休眠，多肉近乎断水" },
        { label: "看温度", text: "怕冻的，接近下限收回来" },
        { label: "少喂", text: "鱼，冷水里消化慢" },
      ],
    };
  }
  return {
    title: "春秋",
    notes: [
      { label: "照间隔", text: "浇水和喂食按每盆自己的天数" },
      { label: "只改室外", text: "雨、风、降温动阳台和露天" },
      { label: "室内照常", text: "下雨也不停浇绿萝" },
    ],
  };
}

export function weatherFacts(today: DayForecast | null, yesterday: DayForecast | null) {
  if (!today) return ["天气没取到，室外先按间隔"];
  const facts: string[] = [];
  if (today.windMs >= windLimit) facts.push("风大，阳台和露天收进来");
  if (isWet(today) && yesterday && isWet(yesterday)) facts.push("连着下雨，室外别浇");
  else if (isWet(today)) facts.push("有雨，室外这次跳过");
  if (today.tempMax >= 35) facts.push("很热，喜湿的阳台勤一点");
  if (today.tempMin <= 7) facts.push("偏冷，怕冻的阳台单独提醒");
  if (facts.length === 0) facts.push("没有风雨要改计划");
  return facts;
}

export function explainWeather(today: DayForecast | null, yesterday: DayForecast | null, month: number) {
  const lines: string[] = [];
  if (!today) {
    lines.push("还没有今天的天气，先按间隔提醒，不改室外计划。");
  } else {
    const rain = isWet(today);
    const wind = today.windMs >= windLimit;
    if (wind) lines.push("今天风大：阳台和露天的植物要收进来，或把盆固定好。");
    if (rain && yesterday && isWet(yesterday)) {
      lines.push("雨已经连着下：阳台和露天先别浇，并看盆托里有没有积水。");
    } else if (rain) {
      lines.push("今天下雨或下雪：阳台和露天这一次浇水改为跳过。室内照常。");
    }
    if (today.tempMax >= 35) lines.push("今天很热：喜湿的阳台植物间隔缩短，正午不浇。多肉反过来要少浇。");
    if (today.tempMin <= 7) lines.push("今天偏冷：怕冻又放在阳台的植物，会单独提醒防寒。");
    if (lines.length === 0) lines.push("今天没有风雨需要改计划。浇水和喂食按各自的间隔。");
  }
  const season = seasonOf(month);
  if (season === "summer") lines.push("现在是夏天：绿萝、月季、三角梅更勤，多肉更懒，鱼少喂。");
  if (season === "winter") lines.push("现在是冬天：月季和多肉少浇，怕冻的看最低温，鱼少喂。");
  return lines;
}

function happened(events: CareEvent[], specimenId: string, action: CareAction, day: string, subject?: string) {
  return events.some((event) => {
    if (event.specimenId !== specimenId || event.action !== action || event.happenedOn !== day) return false;
    if (action === "snooze") return event.subject === subject;
    return true;
  });
}

function lastOn(events: CareEvent[], specimenId: string, action: CareAction) {
  let last: string | null = null;
  for (const event of events) {
    if (event.specimenId === specimenId && event.action === action && (last === null || event.happenedOn > last)) {
      last = event.happenedOn;
    }
  }
  return last;
}

function careSentence(since: number | null, interval: number, verb: string, extra: string[]) {
  const base =
    since === null
      ? `还没有${verb}记录。合适间隔大约 ${interval} 天。`
      : `距上次${verb} ${since} 天，合适间隔大约 ${interval} 天。`;
  return [base, ...extra].join("");
}

function card(specimen: Specimen, tone: CardTone, title: string, detail: string, action: CareAction, label: string): Card {
  return {
    specimenId: specimen.id,
    tone,
    kicker: `${specimen.nickname} · ${placeName(specimen)}`,
    title,
    detail,
    primary: { action, label },
    secondary: { action: "snooze", label: "明天再说", subject: action },
  };
}

const routines = [
  ["fertilize", "施肥"],
  ["mist", "喷雾"],
  ["repot", "换盆"],
  ["prune", "修剪"],
] as const;

function routineDays(species: Specimen["species"], action: (typeof routines)[number][0]) {
  if (action === "fertilize") return species.fertilizeDays;
  if (action === "mist") return species.mistDays;
  if (action === "repot") return species.repotDays;
  return species.pruneDays;
}

function routineInterval(days: number, month: number) {
  if (days <= 0) return 0;
  const season = seasonOf(month);
  if (season === "winter") return Math.round(days * 1.5);
  if (season === "summer") return Math.max(1, Math.round(days * 0.85));
  return days;
}

function pushRoutines(cards: Card[], specimen: Specimen, input: { today: string; month: number; events: CareEvent[] }) {
  if (specimen.species.kind !== "plant") return;
  for (const [action, label] of routines) {
    const interval = routineInterval(routineDays(specimen.species, action), input.month);
    if (interval <= 0) continue;
    if (happened(input.events, specimen.id, action, input.today) || happened(input.events, specimen.id, "snooze", input.today, action)) continue;
    const last = lastOn(input.events, specimen.id, action);
    const since = last === null ? daysBetween(specimen.createdOn, input.today) : daysBetween(last, input.today);
    if (since < interval) continue;
    cards.push(card(specimen, "normal", `该${label}了`, `大约 ${interval} 天一次。`, action, `${label}了`));
  }
}

export function careProgress(specimen: Specimen, events: CareEvent[], month: number, today: string, heat: boolean) {
  const fish = specimen.species.kind === "fish";
  const interval = intervalFor(specimen, month, heat);
  const last = lastOn(events, specimen.id, fish ? "feed" : "water");
  const verb = fish ? "喂" : "浇";
  if (!last) return `还没${verb}过 · ${interval} 天一次`;
  const since = daysBetween(last, today);
  const left = interval - since;
  const when = since === 0 ? "今天" : `${since} 天前`;
  if (left > 0) return `${when}${verb}过 · 还剩 ${left} 天`;
  return `${when}${verb}过 · 到日子了`;
}

function placeName(specimen: Specimen) {
  if (specimen.location === "indoor") return "室内";
  if (specimen.location === "window") return "靠窗";
  if (specimen.location === "balcony") return "阳台";
  return "露天";
}

export function buildCards(input: {
  today: string;
  month: number;
  hour: number;
  specimens: Specimen[];
  events: CareEvent[];
  todayWeather: DayForecast | null;
  yesterdayWeather: DayForecast | null;
}) {
  const cards: Card[] = [];
  const weather = input.todayWeather;
  const rain = weather ? isWet(weather) : false;
  const streak = rain && input.yesterdayWeather ? isWet(input.yesterdayWeather) : false;
  const wind = weather ? weather.windMs >= windLimit : false;
  const heat = weather ? weather.tempMax >= 35 : false;
  const noon = input.hour >= 11 && input.hour < 16;

  for (const specimen of input.specimens) {
    const outdoor = isOutdoor(specimen.location);
    const species = specimen.species;
    let sheltered = false;

    if (species.kind === "plant" && outdoor && wind && !happened(input.events, specimen.id, "bring_in", input.today) && !happened(input.events, specimen.id, "snooze", input.today, "bring_in")) {
      const extra = rain ? "今天还有降水，收进来也能避免淋湿。" : "收到室内，或移到背风的地方。";
      cards.push(
        card(
          specimen,
          "urgent",
          "今天风大，收进来",
          `阵风大约 ${weather?.windMs.toFixed(1)} 米/秒。${extra}`,
          "bring_in",
          "已经收好",
        ),
      );
      sheltered = true;
    } else if (
      species.kind === "plant" &&
      outdoor &&
      rain &&
      species.rainShelter &&
      !happened(input.events, specimen.id, "bring_in", input.today) &&
      !happened(input.events, specimen.id, "snooze", input.today, "bring_in")
    ) {
      cards.push(card(specimen, "urgent", `今天有雨，${species.name}别淋着`, "淋湿之后很容易烂。今天不要浇，遮雨或搬进来。", "bring_in", "已经收好"));
      sheltered = true;
    }

    if (
      species.kind === "plant" &&
      outdoor &&
      weather &&
      weather.tempMin <= species.tempMin + 2 &&
      !happened(input.events, specimen.id, "protect", input.today) &&
      !happened(input.events, specimen.id, "snooze", input.today, "protect")
    ) {
      cards.push(
        card(
          specimen,
          "urgent",
          "今晚偏冷，要防寒",
          `预报最低 ${Math.round(weather.tempMin)}℃。${species.name} 低于 ${species.tempMin}℃ 左右就要防寒，搬到室内或避风处。`,
          "protect",
          "已经遮好",
        ),
      );
    }

    if (species.kind === "fish") {
      if (happened(input.events, specimen.id, "feed", input.today) || happened(input.events, specimen.id, "snooze", input.today, "feed")) continue;
      const interval = intervalFor(specimen, input.month, false);
      const last = lastOn(input.events, specimen.id, "feed");
      const since = last === null ? null : daysBetween(last, input.today);
      if (since !== null && since < interval) continue;
      const extra = seasonOf(input.month) === "summer" ? ["夏天少喂，两三分钟能吃完就停。"] : seasonOf(input.month) === "winter" ? ["冬天少喂，水温低时消化变慢。"] : [];
      cards.push(card(specimen, "normal", "今天该喂了", careSentence(since, interval, "喂食", extra), "feed", "喂了"));
      continue;
    }

    const waterClosed =
      happened(input.events, specimen.id, "water", input.today) ||
      happened(input.events, specimen.id, "skip", input.today) ||
      happened(input.events, specimen.id, "snooze", input.today, "water") ||
      happened(input.events, specimen.id, "snooze", input.today, "skip");
    if (!waterClosed) {
      const interval = intervalFor(specimen, input.month, heat && outdoor);
      const last = lastOn(input.events, specimen.id, "water");
      const since = last === null ? null : daysBetween(last, input.today);
      if (since === null || since >= interval) {
        if (outdoor && rain) {
          if (!sheltered) {
            const extra = streak ? ["雨已经连着下，浇之前先把盆托里的水倒掉。"] : ["雨停了再看土干不干。"];
            cards.push(card(specimen, "weather", "今天有雨，这一次先别浇", careSentence(since, interval, "浇水", extra), "skip", "确认跳过"));
          }
        } else {
          const extra: string[] = [];
          if (noon && heat && outdoor && species.summerFactor < 1) extra.push("现在接近正午，先别浇，傍晚再说。");
          cards.push(card(specimen, "normal", "今天可以浇水", careSentence(since, interval, "浇水", extra), "water", "浇了"));
        }
      }
    }
    pushRoutines(cards, specimen, input);
  }

  const rank: Record<CardTone, number> = { urgent: 0, weather: 1, normal: 2 };
  return cards.sort((a, b) => rank[a.tone] - rank[b.tone] || a.kicker.localeCompare(b.kicker, "zh"));
}
