import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildCards, intervalFor } from "./rules.ts";
import type { DayForecast, Specimen, Species } from "./types.ts";


function species(overrides: Partial<Species> & Pick<Species, "id" | "kind">): Species {
  return {
    name: "测试",
    summary: "",
    lightNeed: "",
    waterNote: "",
    tempNote: "",
    humidityNote: "",
    summerNote: "",
    winterNote: "",
    hazardNote: "",
    toxicNote: "",
    problemNote: "",
    intervalDays: 7,
    summerFactor: 1,
    winterFactor: 1,
    tempMin: 0,
    heatSensitive: false,
    rainShelter: false,
    sortOrder: 1,
    fertilizeDays: 0,
    mistDays: 0,
    repotDays: 0,
    pruneDays: 0,
    lightLevel: "medium",
    difficulty: "easy",
    petSafe: true,
    ...overrides,
  };
}

function specimen(overrides: Partial<Specimen> & Pick<Specimen, "id" | "location" | "species">): Specimen {
  return {
    nickname: "小盆",
    tightness: "normal",
    pot: "medium",
    spotLight: "medium",
    room: "",
    photo: null,
    createdOn: "2026-12-01",
    ...overrides,
  };
}

function day(overrides: Partial<DayForecast> = {}): DayForecast {
  return {
    date: "2026-12-07",
    code: 0,
    tempMax: 18,
    tempMin: 8,
    precipMm: 0,
    precipProb: 0,
    windMs: 3,
    ...overrides,
  };
}

const pothos = species({ id: "lvluo", kind: "plant", name: "绿萝", intervalDays: 7, summerFactor: 0.8, winterFactor: 1.6, tempMin: 10, heatSensitive: true });
const rose = species({ id: "yueji", kind: "plant", name: "月季", intervalDays: 2, summerFactor: 0.85, winterFactor: 3, tempMin: -5, heatSensitive: true });
const succulent = species({ id: "duorou", kind: "plant", name: "多肉", intervalDays: 14, summerFactor: 1.4, winterFactor: 2.5, tempMin: 5, heatSensitive: true, rainShelter: true });
const bougainvillea = species({ id: "sanjiaomei", kind: "plant", name: "三角梅", intervalDays: 3, tempMin: 5, heatSensitive: true });
const fish = species({ id: "yugang", kind: "fish", name: "鱼缸", intervalDays: 1 });

describe("interval", () => {
  it("shortens summer pothos to about 6 days", () => {
    const item = specimen({ id: "a", location: "indoor", species: pothos });
    assert.equal(intervalFor(item, 7, false), 6);
  });

  it("lengthens winter rose and succulent", () => {
    assert.equal(intervalFor(specimen({ id: "a", location: "balcony", species: rose }), 12, false), 6);
    assert.equal(intervalFor(specimen({ id: "b", location: "balcony", species: succulent }), 1, false), 35);
  });

  it("does not water succulents more often just because it is hot", () => {
    const item = specimen({ id: "a", location: "balcony", species: succulent });
    assert.equal(intervalFor(item, 7, true), intervalFor(item, 7, false));
  });
});

describe("today cards", () => {
  const today = "2026-12-07";

  it("still asks to water an indoor plant when it rains", () => {
    const cards = buildCards({
      today,
      month: 12,
      hour: 9,
      specimens: [specimen({ id: "p", location: "indoor", species: pothos })],
      events: [],
      todayWeather: day({ code: 61, precipMm: 8 }),
      yesterdayWeather: null,
    });
    assert.equal(cards.length, 1);
    assert.equal(cards[0].primary.action, "water");
  });

  it("turns a due balcony rose into a skip, and mentions the saucer after two wet days", () => {
    const cards = buildCards({
      today,
      month: 12,
      hour: 9,
      specimens: [specimen({ id: "r", location: "balcony", species: rose })],
      events: [{ specimenId: "r", action: "water", happenedOn: "2026-12-01", subject: null }],
      todayWeather: day({ code: 61, precipMm: 6 }),
      yesterdayWeather: day({ date: "2026-12-06", code: 63, precipMm: 4 }),
    });
    assert.equal(cards[0].primary.action, "skip");
    assert.match(cards[0].detail, /盆托/);
  });

  it("shelters an outdoor succulent in rain even when watering is not due", () => {
    const cards = buildCards({
      today,
      month: 12,
      hour: 9,
      specimens: [specimen({ id: "s", location: "balcony", species: succulent })],
      events: [{ specimenId: "s", action: "water", happenedOn: "2026-12-06", subject: null }],
      todayWeather: day({ precipMm: 5, code: 61 }),
      yesterdayWeather: null,
    });
    assert.equal(cards.length, 1);
    assert.equal(cards[0].primary.action, "bring_in");
    assert.match(cards[0].title, /别淋着/);
  });

  it("brings balcony plants in when the wind is strong, and leaves indoor plants", () => {
    const cards = buildCards({
      today,
      month: 12,
      hour: 9,
      specimens: [
        specimen({ id: "out", location: "balcony", species: rose }),
        specimen({ id: "in", location: "indoor", species: rose }),
      ],
      events: [],
      todayWeather: day({ windMs: 12 }),
      yesterdayWeather: null,
    });
    assert.deepEqual(
      cards.filter((item) => item.primary.action === "bring_in").map((item) => item.specimenId),
      ["out"],
    );
    assert.equal(cards.filter((item) => item.specimenId === "in" && item.primary.action === "water").length, 1);
  });

  it("keeps feeding the fish in the rain", () => {
    const cards = buildCards({
      today,
      month: 7,
      hour: 9,
      specimens: [specimen({ id: "f", location: "indoor", species: fish })],
      events: [],
      todayWeather: day({ code: 61, precipMm: 20, windMs: 15, tempMax: 36 }),
      yesterdayWeather: null,
    });
    assert.equal(cards.length, 1);
    assert.equal(cards[0].primary.action, "feed");
    assert.match(cards[0].detail, /夏天少喂/);
  });

  it("hides only the snoozed action", () => {
    const cards = buildCards({
      today,
      month: 12,
      hour: 9,
      specimens: [specimen({ id: "r", location: "balcony", species: rose })],
      events: [{ specimenId: "r", action: "snooze", happenedOn: today, subject: "water" }],
      todayWeather: day({ windMs: 12 }),
      yesterdayWeather: null,
    });
    assert.equal(cards.length, 1);
    assert.equal(cards[0].primary.action, "bring_in");
  });

  it("warns a cold-sensitive balcony plant and not a hardy rose", () => {
    const cards = buildCards({
      today,
      month: 12,
      hour: 18,
      specimens: [
        specimen({ id: "b", location: "balcony", species: bougainvillea }),
        specimen({ id: "r", location: "balcony", species: rose }),
      ],
      events: [
        { specimenId: "b", action: "water", happenedOn: today, subject: null },
        { specimenId: "r", action: "water", happenedOn: today, subject: null },
      ],
      todayWeather: day({ tempMin: 6 }),
      yesterdayWeather: null,
    });
    assert.equal(cards.length, 1);
    assert.equal(cards[0].specimenId, "b");
    assert.equal(cards[0].primary.action, "protect");
  });

  it("asks to fertilize on its own interval even when watering can wait", () => {
    const plant = species({ id: "lvluo", kind: "plant", fertilizeDays: 14 });
    const cards = buildCards({
      today,
      month: 12,
      hour: 9,
      specimens: [specimen({ id: "p", location: "indoor", species: plant, createdOn: "2026-10-01" })],
      events: [{ specimenId: "p", action: "water", happenedOn: "2026-12-06", subject: null }],
      todayWeather: day(),
      yesterdayWeather: null,
    });
    assert.equal(cards.some((card) => card.primary.action === "water"), false);
    assert.equal(cards.some((card) => card.primary.action === "fertilize"), true);
  });
});
