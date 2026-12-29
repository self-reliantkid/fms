import { createClient } from "@libsql/client";

export const db = createClient({ url: "file:fms.db" });

await db.execute(`
  CREATE TABLE IF NOT EXISTS farms (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    zone TEXT NOT NULL,
    soil_type TEXT NOT NULL
  ) STRICT
`);

await db.execute(`
  CREATE TABLE IF NOT EXISTS nodes (
    id TEXT PRIMARY KEY NOT NULL,
    farm_id INTEGER NOT NULL REFERENCES farms (id)
  ) STRICT
`);

await db.execute(`
  CREATE TABLE IF NOT EXISTS readings (
    id TEXT PRIMARY KEY NOT NULL,
    node_id TEXT NOT NULL REFERENCES nodes (id),
    time_measured TEXT NOT NULL,
    soil_moisture_percent REAL NOT NULL,
    air_temp_c REAL NOT NULL,
    humidity_percent REAL NOT NULL,
    light_lux REAL NOT NULL,
    soil_ph REAL NOT NULL
  ) STRICT  
`);