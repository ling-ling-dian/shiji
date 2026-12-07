const zone = "Asia/Shanghai";

export function todayISO(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function shiftISO(day: string, delta: number) {
  return todayISO(new Date(Date.parse(`${day}T00:00:00+08:00`) + delta * 86_400_000));
}

export function daysBetween(from: string, to: string) {
  const start = Date.parse(`${from}T00:00:00+08:00`);
  const end = Date.parse(`${to}T00:00:00+08:00`);
  return Math.round((end - start) / 86_400_000);
}

function part(now: Date, type: "month" | "hour") {
  const options =
    type === "month"
      ? { timeZone: zone, month: "numeric" as const }
      : { timeZone: zone, hour: "numeric" as const, hourCycle: "h23" as const };
  const value = new Intl.DateTimeFormat("en-US", options)
    .formatToParts(now)
    .find((item) => item.type === type)?.value;
  return Number(value);
}

export function shanghaiMonth(now = new Date()) {
  return part(now, "month");
}

export function shanghaiHour(now = new Date()) {
  return part(now, "hour");
}

export function shanghaiStamp(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "00";
  return `${value("year")}-${value("month")}-${value("day")} ${value("hour")}:${value("minute")}:${value("second")}`;
}

export function formatClock(iso: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return `${value("month")}月${value("day")}日 ${value("hour")}:${value("minute")}`;
}
