import { readFileSync } from "node:fs";
import mysql from "mysql2/promise";
import { species } from "./seed-data.mjs";

function loadEnv() {
  const text = readFileSync(new URL("../.env", import.meta.url), "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    process.env[trimmed.slice(0, index)] = trimmed.slice(index + 1);
  }
}

loadEnv();

const url = new URL(process.env.DATABASE_URL);
const server = await mysql.createConnection({
  host: url.hostname,
  port: Number(url.port || 3306),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  multipleStatements: true,
});

await server.query(
  "CREATE DATABASE IF NOT EXISTS shiji CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci",
);
await server.query("USE shiji");
const schema = readFileSync(new URL("../sql/schema.sql", import.meta.url), "utf8");
await server.query(schema);

const alters = [
  "ALTER TABLE species ADD COLUMN fertilize_days INT NOT NULL DEFAULT 0",
  "ALTER TABLE species ADD COLUMN mist_days INT NOT NULL DEFAULT 0",
  "ALTER TABLE species ADD COLUMN repot_days INT NOT NULL DEFAULT 0",
  "ALTER TABLE species ADD COLUMN prune_days INT NOT NULL DEFAULT 0",
  "ALTER TABLE species ADD COLUMN light_level ENUM('bright','medium','shade') NOT NULL DEFAULT 'medium'",
  "ALTER TABLE species ADD COLUMN difficulty ENUM('easy','medium','fussy') NOT NULL DEFAULT 'easy'",
  "ALTER TABLE species ADD COLUMN pet_safe TINYINT NOT NULL DEFAULT 1",
  "ALTER TABLE specimens ADD COLUMN pot ENUM('small','medium','large') NOT NULL DEFAULT 'medium'",
  "ALTER TABLE specimens ADD COLUMN spot_light ENUM('bright','medium','shade') NOT NULL DEFAULT 'medium'",
  "ALTER TABLE specimens ADD COLUMN room VARCHAR(24) NOT NULL DEFAULT ''",
  "ALTER TABLE specimens ADD COLUMN photo VARCHAR(80) NULL",
  "ALTER TABLE care_events MODIFY action ENUM('water','skip','feed','bring_in','protect','snooze','fertilize','mist','repot','prune') NOT NULL",
];
for (const statement of alters) {
  try {
    await server.query(statement);
  } catch (error) {
    if (error?.errno !== 1060) throw error;
  }
}

const columns = [
  "id",
  "name",
  "kind",
  "summary",
  "light_need",
  "water_note",
  "temp_note",
  "humidity_note",
  "summer_note",
  "winter_note",
  "hazard_note",
  "toxic_note",
  "problem_note",
  "interval_days",
  "summer_factor",
  "winter_factor",
  "temp_min",
  "heat_sensitive",
  "rain_shelter",
  "sort_order",
  "fertilize_days",
  "mist_days",
  "repot_days",
  "prune_days",
  "light_level",
  "difficulty",
  "pet_safe",
];
const updates = columns.filter((column) => column !== "id").map((column) => `${column}=new.${column}`);
const sql = `INSERT INTO species (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")}) AS new ON DUPLICATE KEY UPDATE ${updates.join(", ")}`;

for (const item of species) {
  await server.execute(sql, [
    item.id,
    item.name,
    item.kind,
    item.summary,
    item.lightNeed,
    item.waterNote,
    item.tempNote,
    item.humidityNote,
    item.summerNote,
    item.winterNote,
    item.hazardNote,
    item.toxicNote,
    item.problemNote,
    item.intervalDays,
    item.summerFactor,
    item.winterFactor,
    item.tempMin,
    item.heatSensitive,
    item.rainShelter,
    item.sortOrder,
    item.fertilizeDays,
    item.mistDays,
    item.repotDays,
    item.pruneDays,
    item.lightLevel,
    item.difficulty,
    item.petSafe,
  ]);
}

await ensureAccount(server);
await server.end();
console.log(`shiji ready, ${species.length} species`);

async function ensureAccount(server) {
  await server.execute("INSERT INTO accounts (id, name) VALUES (1, '莳记') ON DUPLICATE KEY UPDATE id = id");
  const [countRows] = await server.query("SELECT COUNT(*) AS n FROM cities");
  if (Number(countRows[0].n) > 0) return;
  let city = "上海";
  let latitude = 31.23;
  let longitude = 121.47;
  try {
    const [settings] = await server.query("SELECT city, latitude, longitude FROM settings WHERE id = 1");
    if (settings[0]) {
      city = settings[0].city;
      latitude = Number(settings[0].latitude);
      longitude = Number(settings[0].longitude);
    }
  } catch {
    city = "上海";
  }
  await server.execute(
    "INSERT INTO cities (id, account_id, name, latitude, longitude, current, created_at) VALUES (?, 1, ?, ?, ?, 1, NOW())",
    [crypto.randomUUID(), city, latitude, longitude],
  );
  try {
    await server.query("DROP TABLE settings");
  } catch {
    return;
  }
}
