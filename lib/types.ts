export const locations = ["indoor", "window", "balcony", "outdoor"] as const;
export const tightnesses = ["normal", "dry_fast", "dry_slow"] as const;
export const careActions = ["water", "skip", "feed", "bring_in", "protect", "snooze"] as const;

export type Location = (typeof locations)[number];
export type Tightness = (typeof tightnesses)[number];
export type CareAction = (typeof careActions)[number];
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
};

export type Specimen = {
  id: string;
  nickname: string;
  location: Location;
  tightness: Tightness;
  createdOn: string;
  species: Species;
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

export function isLocation(value: string): value is Location {
  return locations.some((item) => item === value);
}

export function isTightness(value: string): value is Tightness {
  return tightnesses.some((item) => item === value);
}

export function isCareAction(value: string): value is CareAction {
  return careActions.some((item) => item === value);
}
