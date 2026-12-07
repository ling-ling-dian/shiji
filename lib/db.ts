import mysql from "mysql2/promise";
import { shanghaiStamp } from "./dates";
import type { Account, CareAction, CareEvent, City, Difficulty, Kind, LightLevel, Location, Pot, Settings, Species, Specimen, Tightness, WeatherSnapshot } from "./types";

type SpeciesRow = {
  id: string;
  name: string;
  kind: Kind;
  summary: string;
  light_need: string;
  water_note: string;
  temp_note: string;
  humidity_note: string;
  summer_note: string;
  winter_note: string;
  hazard_note: string;
  toxic_note: string;
  problem_note: string;
  interval_days: number;
  summer_factor: number;
  winter_factor: number;
  temp_min: number;
  heat_sensitive: number;
  rain_shelter: number;
  sort_order: number;
  fertilize_days: number;
  mist_days: number;
  repot_days: number;
  prune_days: number;
  light_level: LightLevel;
  difficulty: Difficulty;
  pet_safe: number;
};

type SpecimenRow = SpeciesRow & {
  specimen_id: string;
  nickname: string;
  location: Location;
  tightness: Tightness;
  pot: Pot;
  spot_light: LightLevel;
  room: string;
  photo: string | null;
  created_at: string;
};

const globalPool = globalThis as unknown as { shijiPool?: mysql.Pool };

function pool() {
  if (!globalPool.shijiPool) {
    const url = new URL(process.env.DATABASE_URL ?? "");
    if (!url.hostname) throw new Error("数据库还没初始化");
    globalPool.shijiPool = mysql.createPool({
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: url.pathname.replace(/^\//, ""),
      waitForConnections: true,
      connectionLimit: 5,
      dateStrings: true,
      charset: "utf8mb4",
    });
  }
  return globalPool.shijiPool;
}

async function rows<T>(sql: string, params: unknown[] = []) {
  const [result] = await pool().query(sql, params);
  return result as T[];
}

function mapSpecies(row: SpeciesRow): Species {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    summary: row.summary,
    lightNeed: row.light_need,
    waterNote: row.water_note,
    tempNote: row.temp_note,
    humidityNote: row.humidity_note,
    summerNote: row.summer_note,
    winterNote: row.winter_note,
    hazardNote: row.hazard_note,
    toxicNote: row.toxic_note,
    problemNote: row.problem_note,
    intervalDays: Number(row.interval_days),
    summerFactor: Number(row.summer_factor),
    winterFactor: Number(row.winter_factor),
    tempMin: Number(row.temp_min),
    heatSensitive: Boolean(row.heat_sensitive),
    rainShelter: Boolean(row.rain_shelter),
    sortOrder: Number(row.sort_order),
    fertilizeDays: Number(row.fertilize_days),
    mistDays: Number(row.mist_days),
    repotDays: Number(row.repot_days),
    pruneDays: Number(row.prune_days),
    lightLevel: row.light_level,
    difficulty: row.difficulty,
    petSafe: Boolean(row.pet_safe),
  };
}

const speciesColumns = `id, name, kind, summary, light_need, water_note, temp_note, humidity_note, summer_note, winter_note, hazard_note, toxic_note, problem_note, interval_days, summer_factor, winter_factor, temp_min, heat_sensitive, rain_shelter, sort_order, fertilize_days, mist_days, repot_days, prune_days, light_level, difficulty, pet_safe`;

export async function findAccountByName(name: string) {
  const result = await rows<{ id: number; name: string; password_hash: string | null }>("SELECT id, name, password_hash FROM accounts WHERE name = ?", [name]);
  const row = result[0];
  if (!row) return null;
  return { id: Number(row.id), name: row.name, passwordHash: row.password_hash };
}

export async function insertAccount(name: string, passwordHash: string) {
  const result = await rows<{ nextId: number }>("SELECT COALESCE(MAX(id), 0) + 1 AS nextId FROM accounts");
  const id = Number(result[0]?.nextId ?? 1);
  await pool().execute("INSERT INTO accounts (id, name, password_hash) VALUES (?, ?, ?)", [id, name, passwordHash]);
  return id;
}

export async function setPassword(id: number, passwordHash: string) {
  await pool().execute("UPDATE accounts SET password_hash = ? WHERE id = ?", [passwordHash, id]);
}

export async function insertSession(token: string, accountId: number) {
  await pool().execute("INSERT INTO sessions (token, account_id, created_at) VALUES (?, ?, ?)", [token, accountId, shanghaiStamp()]);
}

export async function deleteSession(token: string) {
  await pool().execute("DELETE FROM sessions WHERE token = ?", [token]);
}

export async function accountByToken(token: string): Promise<Account | null> {
  const result = await rows<Account>("SELECT a.id, a.name FROM sessions s JOIN accounts a ON a.id = s.account_id WHERE s.token = ?", [token]);
  const row = result[0];
  return row ? { id: Number(row.id), name: row.name } : null;
}

export async function listCities(accountId: number): Promise<City[]> {
  const result = await rows<{ id: string; name: string; latitude: number; longitude: number; current: number }>(
    "SELECT id, name, latitude, longitude, current FROM cities WHERE account_id = ? ORDER BY current DESC, created_at",
    [accountId],
  );
  return result.map((row) => ({
    id: row.id,
    name: row.name,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    current: Boolean(row.current),
  }));
}

export async function getSettings(accountId: number): Promise<Settings> {
  const cities = await listCities(accountId);
  const current = cities.find((city) => city.current) ?? cities[0];
  if (!current) throw new Error("数据库还没初始化");
  return { city: current.name, latitude: current.latitude, longitude: current.longitude };
}

export async function addCity(accountId: number, name: string, latitude: number, longitude: number) {
  const existing = await rows<{ id: string }>("SELECT id FROM cities WHERE account_id = ? AND name = ?", [accountId, name]);
  if (existing[0]) {
    await selectCity(accountId, existing[0].id);
    return;
  }
  await pool().execute("UPDATE cities SET current = 0 WHERE account_id = ?", [accountId]);
  await pool().execute(
    "INSERT INTO cities (id, account_id, name, latitude, longitude, current, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)",
    [crypto.randomUUID(), accountId, name, latitude, longitude, shanghaiStamp()],
  );
}

export async function selectCity(accountId: number, id: string) {
  const found = await rows<{ id: string }>("SELECT id FROM cities WHERE id = ? AND account_id = ?", [id, accountId]);
  if (!found[0]) return;
  await pool().execute("UPDATE cities SET current = 0 WHERE account_id = ?", [accountId]);
  await pool().execute("UPDATE cities SET current = 1 WHERE id = ? AND account_id = ?", [id, accountId]);
}

export async function saveSettings(accountId: number, city: string, latitude: number, longitude: number) {
  await addCity(accountId, city, latitude, longitude);
}

export async function listSpecies() {
  const result = await rows<SpeciesRow>(`SELECT ${speciesColumns} FROM species ORDER BY sort_order`);
  return result.map(mapSpecies);
}

export async function getSpecies(id: string) {
  const result = await rows<SpeciesRow>(`SELECT ${speciesColumns} FROM species WHERE id = ?`, [id]);
  return result[0] ? mapSpecies(result[0]) : null;
}

export async function listSpecimens(accountId: number) {
  const result = await rows<SpecimenRow>(
    `SELECT s.id AS specimen_id, s.nickname, s.location, s.tightness, s.pot, s.spot_light, s.room, s.photo, s.created_at, ${speciesColumns.split(", ").map((column) => `sp.${column}`).join(", ")}
     FROM specimens s JOIN species sp ON sp.id = s.species_id
     WHERE s.account_id = ?
     ORDER BY s.created_at`,
    [accountId],
  );
  return result.map(mapSpecimen);
}

export async function getSpecimen(id: string, accountId: number) {
  const result = await rows<SpecimenRow>(
    `SELECT s.id AS specimen_id, s.nickname, s.location, s.tightness, s.pot, s.spot_light, s.room, s.photo, s.created_at, ${speciesColumns.split(", ").map((column) => `sp.${column}`).join(", ")}
     FROM specimens s JOIN species sp ON sp.id = s.species_id
     WHERE s.id = ? AND s.account_id = ?`,
    [id, accountId],
  );
  return result[0] ? mapSpecimen(result[0]) : null;
}

function mapSpecimen(row: SpecimenRow): Specimen {
  return {
    id: row.specimen_id,
    nickname: row.nickname,
    location: row.location,
    tightness: row.tightness,
    pot: row.pot,
    spotLight: row.spot_light,
    room: row.room,
    photo: row.photo,
    createdOn: row.created_at.slice(0, 10),
    species: mapSpecies(row),
  };
}

export async function listEvents(accountId: number) {
  const result = await rows<{ specimen_id: string; action: CareAction; happened_on: string; subject: string | null }>(
    `SELECT e.specimen_id, e.action, e.happened_on, e.subject
     FROM care_events e JOIN specimens s ON s.id = e.specimen_id
     WHERE s.account_id = ?`,
    [accountId],
  );
  return result.map(mapEvent);
}

export async function listEventsFor(specimenId: string) {
  const result = await rows<{ specimen_id: string; action: CareAction; happened_on: string; subject: string | null }>(
    "SELECT specimen_id, action, happened_on, subject FROM care_events WHERE specimen_id = ? ORDER BY happened_on DESC, created_at DESC LIMIT 8",
    [specimenId],
  );
  return result.map(mapEvent);
}

function mapEvent(row: { specimen_id: string; action: CareAction; happened_on: string; subject: string | null }): CareEvent {
  return {
    specimenId: row.specimen_id,
    action: row.action,
    happenedOn: String(row.happened_on).slice(0, 10),
    subject: row.subject,
  };
}

export async function addSpecimen(input: {
  speciesId: string;
  nickname: string;
  location: Location;
  tightness: Tightness;
  pot: Pot;
  spotLight: LightLevel;
  room: string;
  accountId: number;
}) {
  await pool().execute(
    "INSERT INTO specimens (id, species_id, nickname, location, tightness, pot, spot_light, room, account_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [crypto.randomUUID(), input.speciesId, input.nickname, input.location, input.tightness, input.pot, input.spotLight, input.room, input.accountId, shanghaiStamp()],
  );
}

export async function updateSpecimen(input: {
  id: string;
  location: Location;
  tightness: Tightness;
  pot: Pot;
  spotLight: LightLevel;
  room: string;
  accountId: number;
}) {
  await pool().execute("UPDATE specimens SET location = ?, tightness = ?, pot = ?, spot_light = ?, room = ? WHERE id = ? AND account_id = ?", [
    input.location,
    input.tightness,
    input.pot,
    input.spotLight,
    input.room,
    input.id,
    input.accountId,
  ]);
}

export async function setSpecimenPhoto(id: string, photo: string, accountId: number) {
  await pool().execute("UPDATE specimens SET photo = ? WHERE id = ? AND account_id = ?", [photo, id, accountId]);
}

export async function deleteSpecimen(id: string, accountId: number) {
  await pool().execute("DELETE FROM specimens WHERE id = ? AND account_id = ?", [id, accountId]);
}

export async function addEvent(specimenId: string, action: CareAction, subject: string | null) {
  await pool().execute(
    "INSERT INTO care_events (id, specimen_id, action, subject, happened_on, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [crypto.randomUUID(), specimenId, action, action === "snooze" ? subject : null, shanghaiStamp().slice(0, 10), shanghaiStamp()],
  );
}

export async function listNotes(specimenId: string) {
  const result = await rows<{ id: string; body: string; photo: string | null; happened_on: string }>(
    "SELECT id, body, photo, happened_on FROM notes WHERE specimen_id = ? ORDER BY happened_on DESC, created_at DESC LIMIT 20",
    [specimenId],
  );
  return result.map((row) => ({ id: row.id, body: row.body, photo: row.photo, happenedOn: String(row.happened_on).slice(0, 10) }));
}

export async function addNote(specimenId: string, body: string, photo: string | null) {
  await pool().execute("INSERT INTO notes (id, specimen_id, body, photo, happened_on, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
    crypto.randomUUID(),
    specimenId,
    body,
    photo,
    shanghaiStamp().slice(0, 10),
    shanghaiStamp(),
  ]);
}

export async function listWishlist(accountId: number) {
  const result = await rows<{ species_id: string }>("SELECT species_id FROM wishlist WHERE account_id = ? ORDER BY created_at DESC", [accountId]);
  return result.map((row) => row.species_id);
}

export async function addWish(accountId: number, speciesId: string) {
  await pool().execute("INSERT IGNORE INTO wishlist (account_id, species_id, created_at) VALUES (?, ?, ?)", [accountId, speciesId, shanghaiStamp()]);
}

export async function removeWish(accountId: number, speciesId: string) {
  await pool().execute("DELETE FROM wishlist WHERE account_id = ? AND species_id = ?", [accountId, speciesId]);
}

export async function readWeatherCache() {
  const result = await rows<{ payload: WeatherSnapshot | string }>("SELECT payload FROM weather_cache WHERE id = 1");
  const payload = result[0]?.payload;
  if (!payload) return null;
  return typeof payload === "string" ? (JSON.parse(payload) as WeatherSnapshot) : payload;
}

export async function writeWeatherCache(snapshot: WeatherSnapshot) {
  await pool().execute(
    `INSERT INTO weather_cache (id, payload, fetched_at) VALUES (1, ?, ?) AS new
     ON DUPLICATE KEY UPDATE payload = new.payload, fetched_at = new.fetched_at`,
    [JSON.stringify(snapshot), shanghaiStamp()],
  );
}
