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
  ]);
}

await server.execute(
  "INSERT INTO settings (id, city, latitude, longitude) VALUES (1, '上海', 31.23, 121.47) ON DUPLICATE KEY UPDATE id = id",
);

await server.end();
console.log(`shiji ready, ${species.length} species`);
