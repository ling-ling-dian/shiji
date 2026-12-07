export const locations = ["indoor", "window", "balcony", "outdoor"] as const;
export const tightnesses = ["normal", "dry_fast", "dry_slow"] as const;
export const careActions = ["water", "skip", "feed", "bring_in", "protect", "snooze", "fertilize", "mist", "repot", "prune"] as const;
export const pots = ["small", "medium", "large"] as const;
export const lightLevels = ["bright", "medium", "shade"] as const;
export const difficulties = ["easy", "medium", "fussy"] as const;

export type Location = (typeof locations)[number];
export type Tightness = (typeof tightnesses)[number];
export type CareAction = (typeof careActions)[number];
export type Pot = (typeof pots)[number];
export type LightLevel = (typeof lightLevels)[number];
export type Difficulty = (typeof difficulties)[number];
export type Kind = "plant" | "fish";

export type Species = {
  id: string;
  name: string;
  kind: Kind;
  summary: string;
  lightNeed: string;
  waterNote: string;
  tempNote: string;
  humidityNote: string;
  summerNote: string;
  winterNote: string;
  hazardNote: string;
  toxicNote: string;
  problemNote: string;
  intervalDays: number;
  summerFactor: number;
  winterFactor: number;
  tempMin: number;
  heatSensitive: boolean;
  rainShelter: boolean;
  sortOrder: number;
  fertilizeDays: number;
  mistDays: number;
  repotDays: number;
  pruneDays: number;
  lightLevel: LightLevel;
  difficulty: Difficulty;
  petSafe: boolean;
};

export type Specimen = {
  id: string;
  nickname: string;
  location: Location;
  tightness: Tightness;
  pot: Pot;
  spotLight: LightLevel;
  room: string;
  photo: string | null;
  createdOn: string;
  species: Species;
};

export type Note = {
  id: string;
  body: string;
  photo: string | null;
  happenedOn: string;
};

export type CareEvent = {
  specimenId: string;
  action: CareAction;
  happenedOn: string;
  subject: string | null;
};

export type DayForecast = {
  date: string;
  code: number;
  tempMax: number;
  tempMin: number;
  precipMm: number;
  precipProb: number;
  windMs: number;
};

export type WeatherSnapshot = {
  city: string;
  fetchedAt: string;
  days: DayForecast[];
};

export type Settings = {
  city: string;
  latitude: number;
  longitude: number;
};

export type Account = {
  id: number;
  name: string;
};

export type City = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  current: boolean;
};

export function isLocation(value: string): value is Location {
  return locations.some((item) => item === value);
}

export function isTightness(value: string): value is Tightness {
  return tightnesses.some((item) => item === value);
}

export function isCareAction(value: string): value is CareAction {
  return careActions.some((item) => item === value);
}

export function isPot(value: string): value is Pot {
  return pots.some((item) => item === value);
}

export function isLightLevel(value: string): value is LightLevel {
  return lightLevels.some((item) => item === value);
}
